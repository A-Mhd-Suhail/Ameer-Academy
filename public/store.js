// Where the admin's updates are kept. Three homes, same functions:
//   server - the website's own server (server.js)
//   claude - the preview page on claude.ai, using its database
//   device - index.html opened as a plain file: this browser only
// Every question has the same fields, also those saved before tests existed (they are study questions)
const question = x => ({ q: x.q || "", a: x.a || "", study: x.study !== false, test: x.test === true, options: [0, 1, 2, 3].map(i => x.options?.[i] || ""), correct: x.correct ?? -1 });
const tally = c => [c.qa.filter(x => x.study !== false).length, c.tips.length, c.qa.filter(x => x.test).length];
const Store = {
  mode: "device", counts: {}, courses: {}, settings: {}, admin: false, chapters: null, db: null, problem: "",

  async init() {
    if (window.claude?.use) return this.initClaude();
    if (location.protocol.startsWith("http")) {
      try {
        const r = await fetch("api/index", { cache: "no-store" });
        const d = r.ok ? await r.json() : null;
        if (d?.site === "ameer-ali") {
          this.mode = "server";
          Object.assign(this, { counts: d.counts, courses: d.courses, settings: d.settings, admin: d.admin, problem: d.problem || "" });
          return;
        }
      } catch {}
      this.problem = "The website's server is not answering, so saved updates can't be loaded. Reload the page to try again.";
    }
    let d = {};
    try { d = JSON.parse(localStorage.getItem("ameer-data") || "{}"); } catch {}
    this.chapters = d.chapters || {}; this.courses = d.courses || {}; this.settings = d.settings?.site || {};
    this.recount();
  },
  async initClaude() {
    this.mode = "claude"; this.chapters = {};
    const late = new Promise((_, no) => setTimeout(() => no(new Error("late")), 6000));
    const all = async name => {
      const out = {}, s = await this.db.collection(name).limit(1000).get();
      s.docs.forEach(d => { out[d.id] = structuredClone(d.data()); });
      return out;
    };
    try {
      await Promise.race([late, (async () => {
        this.db = await window.claude.use("db");
        if (!this.db) throw new Error("none");
        const [c, k, s] = await Promise.all([all("chapters"), all("courses"), all("settings")]);
        this.chapters = c; this.courses = k; this.settings = s.site || {};
      })()]);
    } catch { this.db = null; this.problem = "Saved updates can't be loaded right now, so you are seeing the starter content. Reload the page to try again."; }
    this.recount();
  },
  recount() { this.counts = {}; for (const [id, c] of Object.entries(this.chapters)) this.counts[id] = tally(c); },

  // [study questions, tips, test questions] for a chapter
  count(id) { const s = window.STARTER[id]; return this.counts[id] || (s ? [s.qa.length, s.tips.length, 0] : [0, 0, 0]); },

  async chapter(id, forAdmin) {
    let saved = this.chapters?.[id];
    if (this.mode === "server" && this.counts[id]) {
      const r = await fetch("api/chapters/" + id, { cache: "no-store" });
      if (!r.ok) throw new Error("This chapter could not be loaded. Check your connection and reload the page.");
      saved = await r.json();
      // Without a sign-in the server leaves out the right answers. Editing that copy would lose them.
      if (forAdmin && saved && !saved.full) { this.admin = false; throw new Error("Your sign-in has ended. Sign in again."); }
    }
    if (this.db) {
      const s = await this.db.doc("chapters/" + id).get().catch(() => null);
      if (!s) throw new Error("This chapter could not be loaded. Check your connection and reload the page.");
      if (s.exists) saved = s.data();
    }
    const c = saved || window.STARTER[id] || { qa: [], tips: [] };
    return { at: c.at, qa: c.qa.map(question), tips: [...c.tips], starter: !saved && !!window.STARTER[id] };
  },

  // Marks a test. picks has one option index for each test question, -1 when not answered
  async mark(id, d, picks) {
    if (this.mode === "server") {
      let r;
      try { r = await fetch("api/test/" + id, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ at: d.at, answers: picks }) }); }
      catch { throw new Error("The test could not be marked. Check your connection and submit again."); }
      const out = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(out.error || "The test could not be marked. Submit it again.");
      return out;
    }
    const results = d.qa.filter(x => x.test).map((x, i) => ({ ok: picks[i] === x.correct, correct: x.correct }));
    return { score: results.filter(r => r.ok).length, results };
  },

  async save(kind, id, data) {
    if (this.mode === "server") {
      let r;
      try { r = await fetch(`api/${kind}/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }); }
      catch { throw new Error("Not saved. The website could not be reached. Check your connection and save again."); }
      if (r.status === 401) this.admin = false;
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || "Not saved. Try again.");
    } else if (this.mode === "claude") {
      if (!this.db) throw new Error("Not saved. The database is not available here. Reload the page and try again.");
      try { await this.db.doc(`${kind}/${id}`).set({ ...data, at: Date.now() }); }
      catch { throw new Error("Not saved. Only the page's owner and editors can save changes here."); }
    } else {
      if (this.problem) throw new Error("Not saved. " + this.problem);
      try {
        const d = JSON.parse(localStorage.getItem("ameer-data") || "{}");
        (d[kind] ??= {})[id] = data;
        localStorage.setItem("ameer-data", JSON.stringify(d));
      } catch { throw new Error("Not saved. This browser is blocking storage or it is full."); }
    }
    if (kind === "chapters") { this.counts[id] = tally(data); if (this.chapters) this.chapters[id] = structuredClone(data); }
    if (kind === "courses") this.courses[id] = structuredClone(data);
    if (kind === "settings") this.settings = { ...data };
  },

  async login(password) {
    if (this.mode === "server") {
      let r;
      try { r = await fetch("api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) }); }
      catch { throw new Error("The website could not be reached. Check your connection."); }
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || "Sign-in did not work. Try again.");
    } else if (this.problem) throw new Error(this.problem);
    else if (password !== "123") throw new Error("That password is not correct.");
    this.admin = true;
  },
  async logout() { this.admin = false; if (this.mode === "server") await fetch("api/logout", { method: "POST" }).catch(() => {}); },
};
