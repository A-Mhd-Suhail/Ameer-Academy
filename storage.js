// Where saved content lives. With the two Firebase settings: the Firebase Realtime Database. Without them, on a
// computer: data/content.json. Online there is nowhere else to save, so saving stays off.
const fs = require("fs"), path = require("path"), crypto = require("crypto");

const HOSTED = !!(process.env.VERCEL || process.env.VERCEL_ENV || process.env.AWS_LAMBDA_FUNCTION_NAME || __dirname.startsWith("/var/task"));
const empty = () => ({ chapters: {}, courses: {}, settings: {} });

function onDisk() {
  const DIR = process.env.DATA_DIR || path.join(__dirname, "data"), FILE = path.join(DIR, "content.json");
  fs.mkdirSync(DIR, { recursive: true });
  // A damaged file stops the start on purpose, so it is never overwritten with an empty one.
  const db = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : empty();
  return {
    ready: true,
    async read() { return db; },
    async save(kind, id, next) {
      const before = db[kind][id];
      db[kind][id] = next;
      try {
        const tmp = FILE + ".tmp";
        fs.writeFileSync(tmp, JSON.stringify(db));
        if (fs.existsSync(FILE)) fs.copyFileSync(FILE, FILE + ".bak");
        fs.renameSync(tmp, FILE);
      } catch (e) {
        if (before === undefined) delete db[kind][id]; else db[kind][id] = before;
        throw e;
      }
    },
  };
}

// The key is a Google service account. It is read from settings only and must never be in this repository.
function firebaseKey() {
  const url = (process.env.FIREBASE_DATABASE_URL || "").trim().replace(/\/+$/, ""), raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  // What is wrong is named for the admin, never the value itself
  if (!url || !raw) return { wrong: [!url && "FIREBASE_DATABASE_URL", !raw && "FIREBASE_SERVICE_ACCOUNT"].filter(Boolean).join(" and ") + " is missing" };
  try {
    const key = JSON.parse(raw);
    crypto.createPrivateKey(key.private_key);
    if (key.client_email) return { url, key };
  } catch {}
  return { wrong: "FIREBASE_SERVICE_ACCOUNT is not the whole key file" };
}

function onFirebase({ url, key }) {
  const TOKEN_URI = key.token_uri || "https://oauth2.googleapis.com/token";
  const b64 = v => Buffer.from(JSON.stringify(v)).toString("base64url");
  let token, tokenEnds = 0, cached, cachedAt = 0;
  async function call(address, options) {
    const r = await fetch(address, { ...options, signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`Firebase answered ${r.status}: ${(await r.text()).slice(0, 200)}`);
    return r.json();
  }
  async function auth() {
    if (Date.now() < tokenEnds) return token;
    const now = Math.floor(Date.now() / 1000);
    const claim = b64({ alg: "RS256", typ: "JWT" }) + "." + b64({ iss: key.client_email, aud: TOKEN_URI, iat: now, exp: now + 3600,
      scope: "https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email" });
    const assertion = claim + "." + crypto.sign("RSA-SHA256", Buffer.from(claim), key.private_key).toString("base64url");
    const r = await call(TOKEN_URI, { method: "POST", body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }) });
    tokenEnds = Date.now() + 50 * 60e3;
    return (token = r.access_token);
  }
  const db = async (where, options = {}) => call(`${url}/${where}.json`, { ...options, headers: { Authorization: "Bearer " + await auth() } });
  return {
    ready: true,
    // Each item is kept as JSON text, because the database drops empty lists. An ordinary read can be up to a
    // minute old. A failure throws, so a storage problem is never mistaken for an empty website.
    async read(fresh) {
      if (!fresh && Date.now() - cachedAt < 60e3) return cached;
      const saved = await db("content") || {}, all = empty();
      for (const kind of Object.keys(all)) for (const [id, text] of Object.entries(saved[kind] || {})) all[kind][id] = JSON.parse(text);
      cachedAt = Date.now();
      return (cached = all);
    },
    // Writes this one item only, so saves of different items never overwrite each other
    async save(kind, id, next) {
      await db(`content/${kind}/${id}`, { method: "PUT", body: JSON.stringify(JSON.stringify(next)) });
      cachedAt = 0;
    },
  };
}

const firebase = firebaseKey();
const off = { ready: false, wrong: firebase.wrong, async read() { return empty(); } };
module.exports = { HOSTED, store: firebase.key ? onFirebase(firebase) : HOSTED ? off : onDisk() };
