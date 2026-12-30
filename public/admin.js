window.Admin = (() => {
  const a = { board: "cbse", n: 10, subject: "maths", tab: "chapters", id: null, d: null, was: "", focus: null, goto: null };
  const cid = () => `${a.board}-${a.n}-${a.subject}`;
  const dirty = () => !!a.d && JSON.stringify(a.d) !== a.was;
  const CONTACT = ["phone", "whatsapp", "email", "address", "hours"];
  const contactNow = () => Object.fromEntries(CONTACT.map(k => [k, $("#c-" + k).value.trim()]));
  const contactDirty = () => !!$("#cf") && Object.entries(contactNow()).some(([k, v]) => v !== (Store.settings[k] || "").trim().replace(/\r\n?/g, "\n"));
  const draftKey = "ameer-draft";
  const dropDraft = () => { try { localStorage.removeItem(draftKey); } catch {} };
  const keepDraft = () => { try { dirty() ? localStorage.setItem(draftKey, JSON.stringify({ id: a.id, d: a.d })) : dropDraft(); } catch {} };
  const seg = (name, items, on) => `<div class="seg" role="group" aria-label="${name}">${items.map(([k, v]) => `<button data-set="${name}" data-v="${k}" aria-pressed="${String(k) === String(on)}">${v}</button>`).join("")}</div>`;

  function show() { Store.admin ? desk() : login(); }

  function login(msg) {
    main.innerHTML = `<section class="wrap login"><form id="lf"><h1>Admin</h1><p>Sign in to add questions, answers and short tips.</p>
      <label for="pw">Password</label><input id="pw" type="password" autocomplete="current-password" required>
      <p class="err" id="lerr" role="alert">${esc(msg || Store.problem)}</p><button class="btn">Sign in</button></form></section>`;
    $("#pw").focus();
    $("#lf").addEventListener("submit", async e => {
      e.preventDefault(); const b = $("#lf button"); b.disabled = true;
      try { await Store.login($("#pw").value); desk(); }
      catch (x) { $("#lerr").textContent = x.message; b.disabled = false; $("#pw").select(); }
    });
  }

  function desk() {
    const notice = Store.problem || (Store.mode === "device" ? "This page is opened as a file, so updates are kept in this browser only. Run the website's server to share them with students." : "");
    main.innerHTML = `<section class="wrap desk">
      <div class="deskhead"><h1>Admin</h1>${seg("tab", [["chapters", "Chapters"], ["contact", "Contact details"]], a.tab)}<button class="btn line-btn" id="out">Sign out</button></div>
      ${notice ? `<p class="notice">${esc(notice)}</p>` : ""}<div id="pane"></div></section>`;
    $("#out").addEventListener("click", () => leave(async () => { await Store.logout(); a.id = a.d = null; login("You are signed out."); }));
    a.tab === "contact" ? contactPane() : chaptersPane();
  }

  function contactPane() {
    const f = [["phone", "Phone number", "tel"], ["whatsapp", "WhatsApp number", "tel"], ["email", "Email", "email"], ["address", "Address", ""], ["hours", "Class timings", ""]];
    $("#pane").innerHTML = `<form class="card contactform" id="cf"><h2>Contact details</h2><p>These show at the bottom of the home page. Leave a box empty to hide it.</p>
      ${f.map(([k, l, t]) => `<label for="c-${k}">${l}</label>${t ? `<input id="c-${k}" type="${t}" value="${esc(Store.settings[k])}">` : `<textarea id="c-${k}" rows="2">${esc(Store.settings[k])}</textarea>`}`).join("")}
      <button class="btn">Save contact details</button></form>`;
    $("#cf").addEventListener("submit", async e => {
      e.preventDefault(); const b = $("#cf button"); b.disabled = true; await saveContact(); b.disabled = false;
    });
  }
  async function saveContact() {
    try { await Store.save("settings", "site", contactNow()); toast("Contact details saved"); return true; }
    catch (x) { failed(x); return false; }
  }

  function chaptersPane() {
    $("#pane").innerHTML = `<div class="pickers">${seg("board", Object.entries(BOARDS), a.board)}
      <div class="sel"><label for="cn">Class</label><select id="cn">${Array.from({ length: 12 }, (_, i) => `<option${i + 1 === +a.n ? " selected" : ""}>${i + 1}</option>`).join("")}</select></div>
      ${seg("subject", Object.entries(SUBJECTS), a.subject)}</div>
      <div class="cols${a.id ? " editing" : ""}"><div class="list card"><div id="clist"></div></div><div class="editor card" id="ed"></div></div>`;
    $("#cn").addEventListener("change", e => { const v = +e.target.value; e.target.value = a.n; leave(() => { a.n = v; a.id = a.d = null; chaptersPane(); }); });
    drawList(); drawEditor();
  }

  function drawList(q = "") {
    const all = chaptersOf(cid(), true), live = all.filter(c => !c.hidden), gone = all.filter(c => c.hidden), note = window.COURSE_NOTES[cid()];
    const done = live.filter(c => { return Store.count(c.id).some(Boolean); }).length;
    const names = [...new Set(all.map(c => c.group))];
    const extra = /-science$/.test(cid()) || names.some(n => /^Term/.test(n)) ? (names.some(n => /^Term/.test(n)) ? ["Term 1", "Term 2", "Term 3"].filter(t => !names.includes(t)) : []) : [];
    $("#clist").innerHTML = `<p class="prog"><b>${done} of ${live.length}</b> chapters have notes</p>
      ${note ? `<p class="notice">${esc(note)}</p>` : ""}
      <label class="sr" for="cq">Search chapters</label><input id="cq" type="search" placeholder="Search chapters" autocomplete="off">
      <div id="crow">${groupsOf(live).map(([g, l]) => `${g ? `<h3>${esc(g)}</h3>` : ""}${l.map(c => { const s = status(c.id); return `<button class="cbtn" data-open="${c.id}" aria-current="${c.id === a.id}"><b>${c.no}</b><span>${esc(c.title)}<small class="${s ? "" : "none"}">${s || "Empty"}</small></span></button>`; }).join("")}`).join("")}</div>
      <form id="addc"><h3>Add a chapter</h3><label class="sr" for="nt">New chapter name</label><input id="nt" placeholder="Chapter name" maxlength="200" required>
      ${names.length + extra.length > 1 ? `<label class="sr" for="ng">Section</label><select id="ng">${[...names, ...extra].map(g => `<option>${esc(g)}</option>`).join("")}</select>` : ""}
      <button class="btn line-btn">Add chapter</button></form>
      ${gone.length ? `<details class="gone"><summary>Removed chapters (${gone.length})</summary>${gone.map(c => `<p>${esc(c.title)} <button class="link" data-restore="${c.id}">Restore</button></p>`).join("")}</details>` : ""}`;
    $("#cq").addEventListener("input", e => { const v = e.target.value.trim().toLowerCase(); $$(".cbtn").forEach(b => (b.hidden = !$("span", b).firstChild.textContent.toLowerCase().includes(v))); });
    $("#addc").addEventListener("submit", async e => {
      e.preventDefault(); const title = $("#nt").value.trim(); if (!title) return;
      const group = $("#ng") ? $("#ng").value : names[0], id = `${cid()}-x${Date.now().toString(36)}`, b = $("#addc button"); b.disabled = true;
      if (await saveCourse(o => o.added.push({ id, title, group }), "Chapter added")) leave(() => open(id)); else b.disabled = false;
    });
  }
  async function saveCourse(change, msg) {
    const o = structuredClone({ added: [], renamed: {}, hidden: [], ...(Store.courses[cid()] || {}) }); delete o.at;
    change(o);
    try { await Store.save("courses", cid(), o); drawList(); if (msg) toast(msg); return true; } catch (x) { failed(x); return false; }
  }

  async function open(id) {
    a.id = id; a.d = null; drawList(); drawEditor();
    try {
      const c = await Store.chapter(id, true); if (a.id !== id) return;
      const title = chaptersOf(cid(), true).find(x => x.id === id).title;
      a.starter = c.starter; a.d = { title, qa: c.qa, tips: c.tips }; a.was = JSON.stringify(a.d);
      try { const k = JSON.parse(localStorage.getItem(draftKey) || "null"); if (k?.id === id && Array.isArray(k.d?.qa) && Array.isArray(k.d.tips)) { a.d = { ...k.d, qa: k.d.qa.map(question) }; if (dirty()) toast("Your unsaved changes are back"); } } catch {}
      drawEditor(); if (matchMedia("(max-width:900px)").matches) $("#ed").scrollIntoView();
    } catch (x) { if (a.id === id) { a.id = null; drawEditor(); } failed(x); }
  }

  const SYM = "² ³ √ π θ ° × ÷ ± ≤ ≥ ≠ ∠ △ ∥ ⊥ ₂ ₃ ₄ → ⇌ Ω α β λ Δ".split(" ");
  function drawEditor() {
    const ed = $("#ed"); if (!ed) return;
    $(".cols").classList.toggle("editing", !!a.id);
    if (!a.id) { ed.innerHTML = `<div class="empty"><h2>Choose a chapter</h2><p>Pick one from the list to add questions, answers and short tips.</p></div>`; return; }
    if (!a.d) { ed.innerHTML = `<p class="loading">Loading chapter…</p>`; return; }
    const tools = (k, i, n) => `<div class="mini"><button data-act="up" data-k="${k}" data-i="${i}" ${i ? "" : "disabled"} aria-label="Move up">Up</button><button data-act="down" data-k="${k}" data-i="${i}" ${i < n - 1 ? "" : "disabled"} aria-label="Move down">Down</button><button data-act="del" data-k="${k}" data-i="${i}" class="danger">Delete</button></div>`;
    ed.innerHTML = `
      <button class="link back" data-act="back">Back to chapter list</button>
      ${a.starter ? `<p class="notice">This is starter content. Check it, change what you like, then save.</p>` : ""}
      <label for="e-title">Chapter name</label><input id="e-title" maxlength="200" value="${esc(a.d.title)}">
      <div class="syms" aria-label="Insert a symbol">${SYM.map(s => `<button data-sym="${s}" aria-label="Insert ${s}">${s}</button>`).join("")}</div>
      <h2>Questions and answers</h2>
      ${a.d.qa.map((x, i) => `<div class="qcard"><div class="line"><b>Question ${i + 1}</b>${tools("qa", i, a.d.qa.length)}</div>
        <label class="sr" for="q-${i}">Question ${i + 1}</label><textarea id="q-${i}" data-k="q" data-i="${i}" rows="2" placeholder="Type the question">${esc(x.q)}</textarea>
        <div class="use" role="group" aria-label="Use question ${i + 1} for"><label><input type="checkbox" id="s-${i}" data-k="study" data-i="${i}"${x.study ? " checked" : ""}>Study question</label><label><input type="checkbox" id="x-${i}" data-k="test" data-i="${i}"${x.test ? " checked" : ""}>Test question</label></div>
        <div id="sbox-${i}"${x.study ? "" : " hidden"}><label for="a-${i}">Answer for study</label><textarea id="a-${i}" data-k="a" data-i="${i}" rows="3" placeholder="Type the answer. Press Enter for a new step.">${esc(x.a)}</textarea></div>
        <fieldset class="opts" id="xbox-${i}"${x.test ? "" : " hidden"}><legend>Test options. Fill at least two and select the correct one.</legend>
          ${x.options.map((o, j) => `<div class="optrow"><label><input type="radio" name="c-${i}" id="c-${i}-${j}" data-k="correct" data-i="${i}" data-j="${j}"${x.correct === j ? " checked" : ""} aria-label="Option ${"ABCD"[j]} is correct"><b>${"ABCD"[j]}</b></label><textarea id="o-${i}-${j}" data-k="o" data-i="${i}" data-j="${j}" rows="1" aria-label="Option ${"ABCD"[j]}" placeholder="Option ${"ABCD"[j]}">${esc(o)}</textarea></div>`).join("")}</fieldset></div>`).join("") || `<p class="hint">No questions yet.</p>`}
      <button class="btn line-btn" data-act="addq">Add a question</button>
      <h2>Short tips</h2>
      ${a.d.tips.map((t, i) => `<div class="tcard"><label class="sr" for="t-${i}">Tip ${i + 1}</label><textarea id="t-${i}" data-k="t" data-i="${i}" rows="1" placeholder="One short tip">${esc(t)}</textarea>${tools("tips", i, a.d.tips.length)}</div>`).join("") || `<p class="hint">No tips yet.</p>`}
      <button class="btn line-btn" data-act="addt">Add a tip</button>
      <p class="rm"><button class="link danger" data-act="remove">Remove this chapter from the website</button></p>
      <div class="savebar"><span id="st"></span><button class="btn line-btn" data-act="view">View as student</button><button class="btn" data-act="save">Save chapter</button></div>`;
    $$("textarea", ed).forEach(grow); state();
  }
  const grow = t => { if (!t.offsetParent) return; t.style.height = "auto"; t.style.height = t.scrollHeight + 4 + "px"; };
  const state = () => { const s = $("#st"); if (s) { s.textContent = dirty() ? "Changes not saved" : a.starter ? "Starter content" : "All changes saved"; s.className = dirty() ? "un" : ""; } };
  const changed = () => { state(); keepDraft(); };

  // An untouched card is skipped when saving. Anything half-filled is reported: [message, field]
  const blank = x => !x.test && !x.q.trim() && !x.a.trim() && !x.options.some(o => o.trim());
  function problem() {
    for (const [i, x] of a.d.qa.entries()) {
      const n = `Question ${i + 1}`; if (blank(x)) continue;
      if (!x.q.trim()) return [`${n} has no question text. Type the question first.`, `#q-${i}`];
      if (!x.study && !x.test) return [`${n}: tick Study question, Test question, or both.`, `#s-${i}`];
      if (!x.test) continue;
      if (x.options.filter(o => o.trim()).length < 2) return [`${n} is a test question. Fill at least two options.`, `#o-${i}-${Math.max(0, x.options.findIndex(o => !o.trim()))}`];
      if (x.correct < 0) return [`${n}: select which option is correct.`, `#c-${i}-0`];
      if (!x.options[x.correct].trim()) return [`${n}: the option selected as correct is empty. Fill it or select another.`, `#o-${i}-${x.correct}`];
    }
  }
  async function save() {
    if (!a.d || a.busy) return false;
    const id = a.id, course = cid(), title = a.d.title.trim();
    if (!title) { toast("Type a chapter name first.", true); $("#e-title").focus(); return false; }
    const snap = JSON.stringify(a.d);
    const bad = problem(); if (bad) { toast(bad[0], true); $(bad[1])?.focus(); return false; }
    const d = { qa: a.d.qa.filter(x => !blank(x)).map(x => {
      const keep = [0, 1, 2, 3].filter(j => x.options[j].trim()); // empty option boxes are dropped, so the correct one may move up
      return { q: x.q.trim(), a: x.a.trim(), study: x.study, test: x.test, options: keep.map(j => x.options[j].trim()), correct: keep.indexOf(x.correct) };
    }), tips: a.d.tips.map(t => t.trim()).filter(Boolean) };
    a.busy = true; const b = $("[data-act=save]"); if (b) { b.disabled = true; b.textContent = "Saving…"; }
    let ok = false;
    try {
      await Store.save("chapters", id, d);
      ok = title === chaptersOf(course, true).find(x => x.id === id).title || await saveCourse(o => { const m = o.added.find(x => x.id === id); m ? (m.title = title) : (o.renamed[id] = title); });
      if (ok) {
        a.starter = false; a.was = snap;
        if (JSON.stringify(a.d) === snap) { a.d = { title, qa: d.qa.map(question), tips: d.tips }; a.was = JSON.stringify(a.d); drawEditor(); }
        keepDraft(); drawList(); toast("Chapter saved");
      }
    } catch (x) { failed(x); }
    a.busy = false; const b2 = $("[data-act=save]"); if (b2) { b2.disabled = false; b2.textContent = "Save chapter"; }
    return ok;
  }
  function failed(x) { toast(x.message, true); if (!Store.admin) login(x.message + (dirty() ? " Your changes are kept." : "")); }

  // Ask before leaving a chapter with unsaved changes
  function leave(next) {
    const contact = contactDirty(); if (!contact && !dirty()) return next();
    let box = $("#ask"); if (!box) { box = document.createElement("dialog"); box.id = "ask"; document.body.append(box); }
    box.innerHTML = `<h2>Save your changes first?</h2><p>You have unsaved changes in ${contact ? "the contact details" : `“${esc(a.d.title)}”`}.</p><div><button class="btn" data-x="save">Save and continue</button><button class="btn line-btn" data-x="drop">Leave without saving</button><button class="link" data-x="stay">Keep editing</button></div>`;
    box.onclick = async e => {
      const x = e.target.dataset.x; if (!x) return; box.close();
      if (x === "save" && await (contact ? saveContact() : save())) next();
      if (x === "drop" && contact) { contactPane(); next(); }
      else if (x === "drop") { a.d = JSON.parse(a.was); dropDraft(); next(); }
    };
    box.showModal();
  }
  function blockLeaving(h) {
    if (!dirty() && !contactDirty()) { a.id = a.d = null; return false; }
    history.replaceState(null, "", "#admin");
    leave(() => { a.id = a.d = null; location.hash = h; });
    return true;
  }
  function removeChapter() {
    const id = a.id, t = a.d.title;
    let box = $("#ask"); if (!box) { box = document.createElement("dialog"); box.id = "ask"; document.body.append(box); }
    box.innerHTML = `<h2>Remove this chapter?</h2><p>Students will no longer see “${esc(t)}”. You can restore it later from Removed chapters.</p><div><button class="btn" data-x="yes">Remove chapter</button><button class="link" data-x="no">Keep it</button></div>`;
    box.onclick = async e => {
      const x = e.target.dataset.x; if (!x) return; box.close();
      if (x === "yes" && await saveCourse(o => { if (!o.hidden.includes(id)) o.hidden.push(id); }, "Chapter removed")) { dropDraft(); a.id = a.d = null; drawList(); drawEditor(); }
    };
    box.showModal();
  }

  main.addEventListener("focusin", e => { if (e.target.matches("#ed textarea, #e-title")) a.focus = e.target.id; });
  main.addEventListener("input", e => {
    const t = e.target; if (!t.closest("#ed") || !a.d) return;
    const { k, i } = t.dataset;
    if (t.id === "e-title") a.d.title = t.value; else if (k === "t") a.d.tips[i] = t.value;
    else if (k === "o") a.d.qa[i].options[t.dataset.j] = t.value;
    else if (k === "correct") a.d.qa[i].correct = +t.dataset.j;
    else if (k === "study" || k === "test") { a.d.qa[i][k] = t.checked; const b = $(`#${k === "study" ? "s" : "x"}box-${i}`); b.hidden = !t.checked; $$("textarea", b).forEach(grow); }
    else if (k) a.d.qa[i][k] = t.value; else return;
    if (t.tagName === "TEXTAREA") grow(t); changed();
  });
  main.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b || current !== "admin") return;
    const { set, v, open: o, restore, act, k, sym } = b.dataset, i = +b.dataset.i;
    if (set) return String(a[set]) === v ? 0 : leave(() => { a[set] = v; a.id = a.d = null; desk(); });
    if (o) return o === a.id ? 0 : leave(() => open(o));
    if (restore) return saveCourse(c => (c.hidden = c.hidden.filter(x => x !== restore)), "Chapter restored");
    if (sym) {
      const t = a.focus && document.getElementById(a.focus); if (!t) return toast("Click in a question, answer or tip first.");
      t.setRangeText(sym, t.selectionStart, t.selectionEnd, "end"); t.focus(); t.dispatchEvent(new Event("input", { bubbles: true })); return;
    }
    if (!act) return;
    if (act === "save") return save();
    if (act === "remove") return removeChapter();
    if (act === "back") return leave(() => { a.id = a.d = null; drawList(); drawEditor(); });
    if (act === "view") { const id = a.id; return leave(() => { a.id = a.d = null; location.hash = id; }); }
    let to;
    if (act === "addq") { a.d.qa.push(question({})); to = `#q-${a.d.qa.length - 1}`; }
    if (act === "addt") { a.d.tips.push(""); to = `#t-${a.d.tips.length - 1}`; }
    if (act === "del") {
      const [x] = a.d[k].splice(i, 1), id = a.id, arr = a.d[k];
      const t = $("#toast"); clearTimeout(toast.t); t.className = "show"; t.innerHTML = `Deleted <button>Undo</button>`; toast.t = setTimeout(() => (t.className = ""), 7000);
      $("button", t).onclick = () => { t.className = ""; if (a.id === id && a.d?.[k] === arr) { arr.splice(i, 0, x); drawEditor(); changed(); } };
    }
    if (act === "up" || act === "down") { const j = i + (act === "up" ? -1 : 1), l = a.d[k]; [l[i], l[j]] = [l[j], l[i]]; }
    a.focus = null; drawEditor(); changed(); if (to) $(to).focus();
  });
  return { show, blockLeaving };
})();
