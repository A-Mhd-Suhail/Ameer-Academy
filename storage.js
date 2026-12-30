// Where saved content lives. On a computer: data/content.json. On Vercel: content.json in a private Vercel Blob store,
// because files written on Vercel do not last.
const fs = require("fs"), path = require("path");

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

function onVercel() {
  if (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN) return { ready: false, async read() { return empty(); } };
  const NAME = "content.json", blob = () => require("@vercel/blob");
  // An ordinary read can be up to a minute old and is free. A fresh one always has the latest save. Any failure
  // throws, so a storage problem is never mistaken for an empty website.
  async function load(fresh) {
    const r = await blob().get(NAME, { access: "private", useCache: !fresh });
    return r ? { db: { ...empty(), ...(await new Response(r.stream).json()) }, etag: r.blob.etag.replace(/^W\//, "") } : { db: empty() };
  }
  return {
    ready: true,
    async read(fresh) { return (await load(fresh)).db; },
    // Writes only if nobody else saved in between, otherwise reads again and retries, so no save is lost
    async save(kind, id, next) {
      for (let tries = 1; ; tries++) {
        const { db, etag } = await load(true);
        db[kind][id] = next;
        try {
          await blob().put(NAME, JSON.stringify(db), { access: "private", contentType: "application/json", ...(etag ? { ifMatch: etag, allowOverwrite: true } : { allowOverwrite: false }) });
          return;
        } catch (e) { if (tries === 4) throw e; await new Promise(r => setTimeout(r, 100 * tries * (1 + Math.random()))); }
      }
    },
  };
}

module.exports = { HOSTED, store: HOSTED ? onVercel() : onDisk() };
