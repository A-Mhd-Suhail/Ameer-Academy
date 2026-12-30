// Dr. M. Ameer Ali Tuition website. On a computer it needs only Node.js 18 or newer, no packages.
// Start:  node server.js      Settings: PORT, ADMIN_PASSWORD, DATA_DIR,
// FIREBASE_SERVICE_ACCOUNT, FIREBASE_DATABASE_URL
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const { HOSTED, store } = require("./storage.js");

const PORT = process.env.PORT || 3000;
// 123 is only for a computer. Online there is no admin sign-in until ADMIN_PASSWORD is set.
const PASSWORD = (process.env.ADMIN_PASSWORD || "").trim() ? process.env.ADMIN_PASSWORD : HOSTED ? null : "123";
const CLOSED = "Admin sign-in is closed until ADMIN_PASSWORD is set in the Vercel project's settings.";
const NO_STORAGE = "Saving is off because no storage is connected. Add FIREBASE_SERVICE_ACCOUNT and FIREBASE_DATABASE_URL in the Vercel project's settings, then redeploy.";
const PROBLEM = PASSWORD === null ? CLOSED : store.ready ? "" : NO_STORAGE;
const PUBLIC = path.join(__dirname, "public");
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon" };

const fails = new Map();
const HOURS = 3600e3;
const hash = s => crypto.createHash("sha256").update(String(s)).digest();
// The sign-in cookie is its end time plus a signature made with the password, so every copy of the server can check
// it without shared memory, and changing the password ends all sign-ins.
const sign = end => crypto.createHmac("sha256", hash("ameer-session:" + PASSWORD)).update(String(end)).digest("hex");
function isAdmin(req) {
  const [, end, mac] = /(?:^|;\s*)sid=(\d+)\.([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie || "") || [];
  return PASSWORD !== null && Number(end) > Date.now() && crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(sign(end)));
}
const client = req => (req.headers["x-forwarded-for"] || "").split(",").pop().trim() || req.socket.remoteAddress;

const COURSE = /^(cbse|tn)-(1[0-2]|[1-9])-(maths|science)$/;
const CHAPTER = /^(cbse|tn)-(1[0-2]|[1-9])-(maths|science)-(\d{1,3}|x[a-z0-9]{1,20})$/;
const str = (v, max) => (typeof v === "string" ? v.slice(0, max) : "");
const list = v => (Array.isArray(v) ? v : []);
const clean = {
  chapters: d => ({
    qa: list(d.qa).slice(0, 500).map(x => {
      const options = list(x?.options).slice(0, 4).map(o => str(o, 2000));
      return { q: str(x?.q, 5000), a: str(x?.a, 20000), study: x?.study !== false, test: x?.test === true, options, correct: options[x?.correct]?.trim() ? Number(x.correct) : -1 };
    }),
    tips: list(d.tips).slice(0, 200).map(t => str(t, 3000)), at: Date.now(),
  }),
  courses: d => ({
    added: list(d.added).slice(0, 200).map(x => ({ id: str(x?.id, 60), title: str(x?.title, 200), group: str(x?.group, 60) })).filter(x => CHAPTER.test(x.id) && x.title),
    renamed: Object.fromEntries(Object.entries(d.renamed || {}).filter(([k, v]) => CHAPTER.test(k) && typeof v === "string" && v).map(([k, v]) => [k, v.slice(0, 200)])),
    hidden: list(d.hidden).filter(x => CHAPTER.test(x)),
  }),
  settings: d => Object.fromEntries(["phone", "whatsapp", "email", "address", "hours"].map(k => [k, str(d[k], 500)])),
};
const validId = { chapters: id => CHAPTER.test(id), courses: id => COURSE.test(id), settings: id => id === "site" };

// Questions saved before tests existed have no study or test mark: they are study questions
const isStudy = x => x.study !== false;
const isTest = x => x.test === true && !!x.q.trim() && list(x.options).filter(o => o.trim()).length > 1 && !!x.options[x.correct]?.trim();
const tally = c => [c.qa.filter(isStudy).length, c.tips.length, c.qa.filter(isTest).length];
// What a student gets: never which option is right, and no typed answer for a question that is only in the test
const forStudent = c => ({ at: c.at, tips: c.tips, qa: c.qa.filter(x => isStudy(x) || isTest(x)).map(x => ({
  q: x.q, study: isStudy(x), test: isTest(x), ...(isStudy(x) && { a: x.a }), ...(isTest(x) && { options: x.options }),
})) });

function send(res, code, body, headers = {}) {
  res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers });
  res.end(JSON.stringify(body));
}
function readBody(req) {
  return new Promise((ok, no) => {
    const parts = []; let size = 0;
    req.on("data", c => { size += c.length; if (size <= 2e6) parts.push(c); });
    req.on("end", () => {
      if (size > 2e6) return no(Object.assign(new Error("This chapter is too large to save."), { code: 413 }));
      try { const v = JSON.parse(Buffer.concat(parts).toString("utf8") || "{}"); ok(v && typeof v === "object" ? v : {}); }
      catch { no(Object.assign(new Error("The request was not valid JSON."), { code: 400 })); }
    });
    req.on("error", no);
  });
}

let lastFresh = 0;
async function api(req, res, route) {
  const cookie = (v, age) => ({ "Set-Cookie": `sid=${v}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${req.headers["x-forwarded-proto"] === "https" ? "; Secure" : ""}` });
  if (req.method === "GET" && route === "index") {
    const admin = isAdmin(req), db = await store.read(admin), counts = {};
    for (const [id, c] of Object.entries(db.chapters)) counts[id] = tally(c);
    return send(res, 200, { site: "ameer-ali", counts, courses: db.courses, settings: db.settings.site || {}, admin, problem: PROBLEM });
  }
  const [kind, id] = route.split("/");
  if (req.method === "GET" && kind === "chapters" && validId.chapters(id)) {
    const admin = isAdmin(req), c = (await store.read(admin)).chapters[id];
    return send(res, 200, !c ? null : admin ? { ...c, full: true } : forStudent(c));
  }
  if (req.method === "POST" && kind === "test" && validId.chapters(id)) {
    const { at, answers } = await readBody(req);
    let c = (await store.read()).chapters[id];
    // The student may have a newer test than an ordinary read returns. Fresh reads are limited, so they can't be used up.
    if (at !== c?.at && Date.now() - lastFresh > 5000) { lastFresh = Date.now(); c = (await store.read(true)).chapters[id]; }
    const qs = (c?.qa || []).filter(isTest);
    if (!qs.length || at !== c.at) return send(res, 409, { error: "This test has just been changed. Reload the page and take the new one." });
    const results = qs.map((x, i) => ({ ok: list(answers)[i] === x.correct, correct: x.correct }));
    return send(res, 200, { score: results.filter(r => r.ok).length, results });
  }
  if (req.method === "POST" && route === "login") {
    if (PASSWORD === null) return send(res, 503, { error: CLOSED });
    const who = client(req), f = fails.get(who);
    if (f && f.until > Date.now() && f.n >= 10) return send(res, 429, { error: "Too many wrong passwords. Try again in 10 minutes." });
    const { password } = await readBody(req);
    if (!crypto.timingSafeEqual(hash(password), hash(PASSWORD))) {
      fails.set(who, { n: (f && f.until > Date.now() ? f.n : 0) + 1, until: Date.now() + HOURS / 6 });
      return send(res, 401, { error: "That password is not correct." });
    }
    fails.delete(who);
    const end = Date.now() + 12 * HOURS;
    return send(res, 200, { ok: true }, cookie(`${end}.${sign(end)}`, 43200));
  }
  if (req.method === "POST" && route === "logout") return send(res, 200, { ok: true }, cookie("", 0));
  if (req.method === "PUT" && Object.hasOwn(clean, kind) && validId[kind](id || "")) {
    if (!isAdmin(req)) return send(res, 401, { error: "Your sign-in has ended. Sign in again to save." });
    if (!store.ready) return send(res, 503, { error: "Not saved. " + NO_STORAGE });
    await store.save(kind, id, clean[kind](await readBody(req)));
    return send(res, 200, { ok: true });
  }
  send(res, 404, { error: "Not found." });
}

async function handler(req, res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  try {
    const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (url.startsWith("/api/")) return await api(req, res, url.slice(5));
    const file = path.join(PUBLIC, url === "/" ? "index.html" : url);
    if (!file.startsWith(PUBLIC + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain" }); return res.end("Page not found");
    }
    res.writeHead(200, { "Content-Type": (TYPES[path.extname(file)] || "application/octet-stream") + "; charset=utf-8", "Cache-Control": "no-cache" });
    fs.createReadStream(file).pipe(res);
  } catch (e) {
    if (typeof e.code !== "number" && !(e instanceof URIError)) console.error(e);
    if (!res.headersSent) send(res, typeof e.code === "number" ? e.code : e instanceof URIError ? 400 : 500, { error: typeof e.code === "number" ? e.message : "The server could not finish that. Nothing was changed." });
  }
}
module.exports = handler;
if (require.main === module) http.createServer(handler).listen(PORT, () => console.log(`Website running at http://localhost:${PORT}`));
