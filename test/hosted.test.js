// Runs the website the way Vercel does: several separate copies that share nothing but a pretend Blob store.
// Run: npm install && npm test
const test = require("node:test"), assert = require("node:assert"), http = require("http"), path = require("path"), fs = require("fs"), os = require("os");
const { spawn } = require("child_process");
const ROOT = path.join(__dirname, "..");

// Stands in for Vercel Blob inside each copy: sends the package's requests to a local address
const HOOK = path.join(os.tmpdir(), `blob-hook-${process.pid}.js`);
fs.writeFileSync(HOOK, `const f = globalThis.fetch; globalThis.fetch = (u, o) => { u = new URL(u); return u.hostname.endsWith("blob.vercel-storage.com") ? f(process.env.FAKE_BLOB + "/read" + u.pathname + u.search, o) : f(u, o); };`);
let blob = null, stale = null, tag = 0, writes = 0, down = false;
const fake = http.createServer((req, res) => {
  const parts = []; req.on("data", c => parts.push(c)); req.on("end", () => {
    if (down) { res.writeHead(403); return res.end("{}"); }
    if (req.method === "GET") {
      const b = req.url.includes("cache=0") ? blob : stale; // ordinary reads may lag behind, as on Vercel
      if (!b) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { ETag: b.etag, "Content-Type": "application/json" }); return res.end(b.body);
    }
    const want = req.headers["x-if-match"], over = req.headers["x-allow-overwrite"] === "1";
    assert.equal(req.headers["x-vercel-blob-access"], "private");
    const fail = (status, code) => { res.writeHead(status, { "Content-Type": "application/json" }); res.end(JSON.stringify({ error: { code, message: code } })); };
    if (want && want !== blob?.etag) return fail(412, "precondition_failed");
    if (!want && !over && blob) return fail(400, "bad_request");
    writes++; blob = { body: Buffer.concat(parts), etag: `"${++tag}"` };
    res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ url: "https://x/content.json", pathname: "content.json", etag: blob.etag }));
  });
});
const procs = [];
async function start(env, port) {
  const base = { PATH: process.env.PATH, HOME: process.env.HOME, PORT: String(port) };
  const p = spawn(process.execPath, ["-r", HOOK, path.join(ROOT, "server.js")], { env: { ...base, ...env }, stdio: ["ignore", "pipe", "pipe"] });
  procs.push(p);
  await new Promise((ok, no) => { p.stdout.once("data", ok); p.once("exit", c => no(new Error("stopped " + c))); });
  return async (method, route, body, cookie) => {
    const r = await fetch(`http://localhost:${port}/api/${route}`, { method, headers: { "Content-Type": "application/json", ...(cookie && { cookie }) }, body: body && JSON.stringify(body) });
    return { status: r.status, body: await r.json(), cookie: (r.headers.get("set-cookie") || "").split(";")[0] };
  };
}
let store;
test.before(async () => { await new Promise(r => fake.listen(0, r)); const u = `http://localhost:${fake.address().port}`; store = { VERCEL: "1", FAKE_BLOB: u, VERCEL_BLOB_API_URL: u, BLOB_READ_WRITE_TOKEN: "vercel_blob_rw_abc_def" }; });
test.after(() => { procs.forEach(p => p.kill()); fake.close(); fs.rmSync(HOOK, { force: true }); });

const contact = phone => ({ phone, whatsapp: "", email: "", address: "", hours: "" });

test("nothing set up: pages work, sign-in is closed, 123 does not work", async () => {
  const s = await start({ VERCEL: "1" }, 4101), i = await s("GET", "index");
  assert.equal(i.status, 200); assert.match(i.body.problem, /ADMIN_PASSWORD/);
  const l = await s("POST", "login", { password: "123" });
  assert.equal(l.status, 503); assert.equal(l.cookie, "");
  assert.equal((await s("PUT", "settings/site", contact("1"))).status, 401);
  assert.equal((await (await start({ VERCEL: "1", ADMIN_PASSWORD: " " }, 4102))("POST", "login", { password: " " })).status, 503);
});
test("password but no storage: saving is refused and says why", async () => {
  const s = await start({ VERCEL: "1", ADMIN_PASSWORD: "test-pw" }, 4103), { cookie } = await s("POST", "login", { password: "test-pw" });
  const r = await s("PUT", "settings/site", contact("1"), cookie);
  assert.equal(r.status, 503); assert.match(r.body.error, /Not saved/);
  assert.match((await s("GET", "index")).body.problem, /storage/i);
});
test("sign-in and saves carry over between copies", async () => {
  const env = { ...store, ADMIN_PASSWORD: "test-pw" }, a = await start(env, 4104), b = await start(env, 4105);
  assert.equal((await a("POST", "login", { password: "123" })).status, 401);
  const { cookie } = await a("POST", "login", { password: "test-pw" });
  assert.equal((await b("GET", "index", null, cookie)).body.admin, true);
  assert.equal((await b("GET", "index", null, cookie.slice(0, -1) + (cookie.endsWith("0") ? "1" : "0"))).body.admin, false);
  assert.equal((await b("PUT", "settings/site", contact("555"), cookie)).status, 200);
  assert.equal((await a("GET", "index", null, cookie)).body.settings.phone, "555");
  assert.equal((await a("GET", "index")).body.problem, "");
  // two saves at the same moment through different copies: both are kept
  const q = t => ({ qa: [{ q: t, a: "a", study: true, test: true, options: ["x", "y"], correct: 1 }], tips: [] });
  const both = await Promise.all([a("PUT", "chapters/cbse-10-maths-1", q("one"), cookie), b("PUT", "chapters/cbse-10-maths-2", q("two"), cookie)]);
  assert.deepEqual(both.map(r => r.status), [200, 200]);
  assert.deepEqual(Object.keys((await a("GET", "index", null, cookie)).body.counts).sort(), ["cbse-10-maths-1", "cbse-10-maths-2"]);
  // a student whose ordinary read is behind can still have the newest test marked, and never sees the right option
  const full = JSON.parse(blob.body).chapters["cbse-10-maths-1"];
  assert.equal((await b("POST", "test/cbse-10-maths-1", { at: full.at, answers: [1] })).body.score, 1);
  stale = blob;
  assert.equal((await b("GET", "chapters/cbse-10-maths-1")).body.qa[0].correct, undefined);
  // storage failing is reported, never taken for an empty site and written over
  const n = writes; down = true;
  assert.equal((await a("GET", "index")).status, 500);
  assert.equal((await a("PUT", "settings/site", contact("9"), cookie)).status, 500);
  down = false; assert.equal(writes, n);
  assert.equal((await a("GET", "index", null, cookie)).body.settings.phone, "555");
});
test("on a computer: 123 works and saves go to the data folder", async () => {
  const DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "ameer-")), s = await start({ DATA_DIR }, 4106);
  const { cookie } = await s("POST", "login", { password: "123" });
  assert.equal((await s("PUT", "settings/site", contact("777"), cookie)).status, 200);
  assert.equal(JSON.parse(fs.readFileSync(path.join(DATA_DIR, "content.json"))).settings.site.phone, "777");
  assert.equal((await (await start({ DATA_DIR }, 4107))("GET", "index")).body.settings.phone, "777");
  assert.equal((await fetch("http://localhost:4106/")).status, 200);
});
