// Runs the website the way Vercel does: several separate copies that share nothing but a pretend Firebase.
// Run: npm test
const test = require("node:test"), assert = require("node:assert"), http = require("http"), path = require("path"), fs = require("fs"), os = require("os"), crypto = require("crypto");
const { spawn } = require("child_process");
const ROOT = path.join(__dirname, "..");

const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048, privateKeyEncoding: { type: "pkcs8", format: "pem" }, publicKeyEncoding: { type: "spki", format: "pem" } });
let saved = {}, writes = 0, down = false;
const fake = http.createServer((req, res) => {
  const parts = []; req.on("data", c => parts.push(c)); req.on("end", () => {
    const body = Buffer.concat(parts).toString(), answer = (status, v) => { res.writeHead(status, { "Content-Type": "application/json" }); res.end(JSON.stringify(v)); };
    if (down) return answer(403, {});
    if (req.url === "/token") {
      const [head, claim, sig] = new URLSearchParams(body).get("assertion").split(".");
      const good = crypto.verify("RSA-SHA256", Buffer.from(head + "." + claim), publicKey, Buffer.from(sig, "base64url"));
      return good ? answer(200, { access_token: "t" }) : answer(401, {});
    }
    if (req.headers.authorization !== "Bearer t") return answer(401, {});
    if (req.method === "GET" && req.url === "/content.json") return answer(200, writes ? saved : null);
    const [, kind, id] = /^\/content\/(\w+)\/([\w-]+)\.json$/.exec(req.url) || [];
    if (req.method !== "PUT" || !kind) return answer(404, {});
    writes++; (saved[kind] ||= {})[id] = JSON.parse(body); answer(200, saved[kind][id]);
  });
});
const procs = [];
async function start(env, port) {
  const base = { PATH: process.env.PATH, HOME: process.env.HOME, PORT: String(port) };
  const p = spawn(process.execPath, [path.join(ROOT, "server.js")], { env: { ...base, ...env }, stdio: ["ignore", "pipe", "pipe"] });
  procs.push(p);
  await new Promise((ok, no) => { p.stdout.once("data", ok); p.once("exit", c => no(new Error("stopped " + c))); });
  return async (method, route, body, cookie) => {
    const r = await fetch(`http://localhost:${port}/api/${route}`, { method, headers: { "Content-Type": "application/json", ...(cookie && { cookie }) }, body: body && JSON.stringify(body) });
    return { status: r.status, body: await r.json(), cookie: (r.headers.get("set-cookie") || "").split(";")[0] };
  };
}
let store;
test.before(async () => { await new Promise(r => fake.listen(0, r)); const u = `http://localhost:${fake.address().port}`; store = { VERCEL: "1", FIREBASE_DATABASE_URL: u, FIREBASE_SERVICE_ACCOUNT: JSON.stringify({ client_email: "site@example.test", private_key: privateKey, token_uri: u + "/token" }) }; });
test.after(() => { procs.forEach(p => p.kill()); fake.close(); });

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
  // a copy whose ordinary read is behind still has the newest test marked, and never sends the right option
  const full = JSON.parse(saved.chapters["cbse-10-maths-1"]);
  assert.equal((await b("POST", "test/cbse-10-maths-1", { at: full.at, answers: [1] })).body.score, 1);
  assert.equal((await b("GET", "chapters/cbse-10-maths-1")).body.qa[0].correct, undefined);
  // storage failing is reported, never taken for an empty site and written over
  const n = writes; down = true;
  assert.equal((await a("GET", "index", null, cookie)).status, 500);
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
