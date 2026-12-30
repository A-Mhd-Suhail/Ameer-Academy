// The academy's name. Change it here and it changes everywhere: the sign, menu bar, footer and page titles.
const ACADEMY = "Ameer’s Academy";
// The line that runs across the landing page
const TICKER = ["Maths and Science tuition for CBSE, State Board, ICSE", "Class 1 to 12", "NEET", "JEE", "CSIR NET"];

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const BOARDS = { cbse: "CBSE", tn: "State Board" }, SUBJECTS = { maths: "Maths", science: "Science" };
const main = $("#main");
$$("[data-academy]").forEach(x => (x.textContent = ACADEMY));
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const cap = "Tamil Nadu State Board";
const COURSE_RE = /^(cbse|tn)-(1[0-2]|[1-9])-(maths|science)$/;

function toast(text, bad) {
  const t = $("#toast"); t.textContent = text; t.className = bad ? "show bad" : "show";
  clearTimeout(toast.t); toast.t = setTimeout(() => (t.className = ""), bad ? 7000 : 3000);
}
const parseCourse = id => { const m = COURSE_RE.exec(id); return m && { id, board: m[1], n: +m[2], subject: m[3] }; };
const courseName = c => `Class ${c.n} ${SUBJECTS[c.subject]}`;

// Built-in chapters plus the admin's added, renamed and removed ones
function chaptersOf(cid, withHidden) {
  const o = Store.courses[cid] || {}, hidden = new Set(o.hidden || []), out = [];
  let i = 0, no = 0, last;
  for (const [group, titles, carryOn] of window.CHAPTERS[cid]) {
    if (!carryOn) no = 0;
    for (const t of titles) { const id = `${cid}-${++i}`; out.push({ id, group, no: ++no, title: o.renamed?.[id] || t }); }
    last = group;
  }
  for (const a of o.added || []) {
    const same = out.filter(c => c.group === a.group), item = { id: a.id, group: a.group, title: a.title, no: (same.at(-1)?.no || 0) + 1, added: true };
    const at = out.findLastIndex(c => c.group === a.group);
    at < 0 ? out.push(item) : out.splice(at + 1, 0, item);
  }
  out.forEach(c => (c.hidden = hidden.has(c.id)));
  return withHidden ? out : out.filter(c => !c.hidden);
}
const groupsOf = list => [...new Set(list.map(c => c.group))].map(g => [g, list.filter(c => c.group === g)]);
const cls = s => s.toLowerCase();

// ---------- Drop-down menus: one for each board ----------
{
  const nav = $("#nav"), burger = $("#burger"), menus = [];
  const GROUPS = [["junior", "Class 1–9"], ["10", "Class 10"], ["11", "Class 11"], ["12", "Class 12"]];
  const mouse = e => e.pointerType === "mouse" && matchMedia("(min-width:821px)").matches;
  // In the phone menu the boards are stacked: closing one on the way to the other would move it from under the finger
  const stacked = el => burger.offsetParent && nav.contains(el);
  $$(".drop").forEach(drop => {
    const board = drop.dataset.board, btn = $(".dropbtn", drop), mega = $(".mega", drop), classes = $(".classes", drop), subjects = $(".wide", drop);
    let group = null, timer, intent, byMouse = false;
    const link = (n, s, big) => `<a class="${s}${big ? " big" : ""}" href="#${board}-${n}-${s}">${big ? SUBJECTS[s] : `<span class="sr">Class ${n} </span>${SUBJECTS[s]}`}</a>`;
    classes.innerHTML = GROUPS.map(([k, v]) => `<button data-key="${k}" aria-pressed="false">${v}</button>`).join("");
    function pick(key) {
      group = key;
      $$("button", classes).forEach(b => b.setAttribute("aria-pressed", b.dataset.key === key));
      subjects.innerHTML = !group ? "" : group === "junior"
        ? [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<div class="row"><b>Class ${n}</b>${link(n, "maths")}${link(n, "science")}</div>`).join("")
        : link(group, "maths", 1) + link(group, "science", 1);
    }
    const isOpen = () => !mega.hidden;
    function open() { clearTimeout(timer); if (isOpen()) return; menus.forEach(m => m.close()); pick(null); mega.hidden = false; btn.setAttribute("aria-expanded", "true"); }
    function close() { clearTimeout(timer); clearTimeout(intent); mega.hidden = true; btn.setAttribute("aria-expanded", "false"); }
    menus.push({ close });

    drop.addEventListener("pointerenter", e => mouse(e) && open());
    drop.addEventListener("pointerleave", e => { if (mouse(e)) { clearTimeout(intent); timer = setTimeout(close, 280); } });
    drop.addEventListener("pointermove", () => clearTimeout(timer));
    btn.addEventListener("pointerdown", e => (byMouse = mouse(e)));
    btn.addEventListener("click", () => { if (byMouse) open(); else isOpen() ? close() : open(); byMouse = false; if (stacked(btn) && isOpen()) btn.scrollIntoView({ block: "nearest" }); });
    // A short pause before switching lets the pointer cross to the subjects
    mega.addEventListener("pointerover", e => {
      const b = e.target.closest("button"); clearTimeout(intent);
      if (b && mouse(e)) intent = setTimeout(() => pick(b.dataset.key), 90);
    });
    mega.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (b) { clearTimeout(intent); pick(b.dataset.key); }
      else if (e.target.closest("a")) closeMenus();
    });
    drop.addEventListener("focusout", e => { if (e.relatedTarget && !drop.contains(e.relatedTarget) && !stacked(e.relatedTarget)) close(); });
    drop.addEventListener("keydown", e => {
      if (!isOpen()) return;
      if (e.key === "Escape") { close(); btn.focus(); return; }
      const at = document.activeElement;
      if (at === btn && e.key === "ArrowDown") { e.preventDefault(); $("button", classes).focus(); return; }
      if (!mega.contains(at)) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault(); const toSubjects = e.key === "ArrowRight";
        if (toSubjects && classes.contains(at)) { if (group !== at.dataset.key) pick(at.dataset.key); $("a", subjects).focus(); }
        if (!toSubjects && subjects.contains(at)) $("[aria-pressed=true]", classes).focus();
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault(); const f = $$("button,a", classes.contains(at) ? classes : subjects);
        f[(f.indexOf(at) + (e.key === "ArrowDown" ? 1 : f.length - 1)) % f.length].focus();
      }
    });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && isOpen()) close(); });
    document.addEventListener("pointerdown", e => { if (isOpen() && !drop.contains(e.target) && !stacked(e.target)) close(); });
  });
  const closeAll = () => menus.forEach(m => m.close());
  window.closeMenus = () => { closeAll(); nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); };
  burger.addEventListener("click", () => { const o = nav.classList.toggle("open"); burger.setAttribute("aria-expanded", o); if (!o) closeAll(); });
  $$("#nav > a").forEach(a => a.addEventListener("click", closeMenus));
}

// ---------- Home ----------
// Phone, WhatsApp and email always show. Address and timings show once they are saved.
function contactHTML() {
  const s = Store.settings, row = (k, v, href, ext) => v ? `<${href ? `a href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ""}` : "div"}><b>${k}</b><span>${esc(v)}</span></${href ? "a" : "div"}>` : "";
  const off = k => `<div class="off"><b>${k}</b><span>Coming soon</span></div>`;
  let wa = (s.whatsapp || "").replace(/\D/g, ""); if (wa.length === 10) wa = "91" + wa;
  return (row("Phone", s.phone, "tel:" + (s.phone || "").replace(/[^\d+]/g, "")) || off("Phone")) + (row("WhatsApp", s.whatsapp, "https://wa.me/" + wa, true) || off("WhatsApp"))
    + (row("Email", s.email, "mailto:" + s.email) || off("Email")) + row("Address", s.address) + row("Timings", s.hours);
}
function contactOpen(on) { const b = $("#contactbtn"); if (!b) return; b.setAttribute("aria-expanded", on); $("#contactbox").hidden = !on; if (on) $("#contactbox").focus(); }
document.addEventListener("pointerdown", e => { if (!e.target.closest(".reach")) contactOpen(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#contactbox:not([hidden])")) { contactOpen(false); $("#contactbtn").focus(); } });
$("#nav [data-nav=contact]").addEventListener("click", () => contactOpen(true));
function home() {
  main.innerHTML = `<section class="land">
    <canvas id="ink" aria-hidden="true"></canvas>
    <div class="name"><div class="sign"><h1><span class="sr">${esc(ACADEMY)}</span><svg viewBox="0 0 1000 340" aria-hidden="true"><path id="arch" d="M70 300A648 648 0 0 1 930 300" fill="none"/><g id="letters"></g></svg></h1>
      <p class="by"><span>by</span> Dr. M. Ameer Ali</p></div></div>
    <div class="ticker"><p class="sr">${esc(TICKER.join(", "))}</p><div class="run" aria-hidden="true">${`<div>${TICKER.map(t => `<span>${esc(t)}</span>`).join("")}</div>`.repeat(4)}</div></div>
    <div class="reach"><div id="contactbox" role="group" aria-label="Contact" tabindex="-1" hidden>${contactHTML()}</div>
      <button id="contactbtn" aria-expanded="false" aria-controls="contactbox">Contact</button><a class="adminlink" href="#admin">Admin</a></div>
  </section>`;
  $("#contactbtn").addEventListener("click", () => contactOpen($("#contactbox").hidden));
  ink($("#ink"));
  drawSign(); document.fonts?.load('100px "Rozha One"').then(drawSign, () => {});
}
// The name on its arch, one letter at a time so that each can jump. Sized so the name fills the arch, whatever its length
function drawSign() {
  const box = $("#letters"); if (!box) return;
  const arch = $("#arch"), total = arch.getTotalLength();
  box.innerHTML = `<text style="font-size:100px"></text>`;
  const t = box.firstChild, width = str => { t.textContent = str; return t.getComputedTextLength(); };
  const size = Math.min(170, total * .97 / width(ACADEMY) * 100), k = size / 100, start = (total - width(ACADEMY) * k) / 2;
  const letters = [...ACADEMY].map((c, i, all) => {
    const end = width(all.slice(0, i + 1).join("")) * k, w = width(c) * k, at = start + end - w / 2;
    const p = arch.getPointAtLength(at), q = arch.getPointAtLength(at - 1), n = arch.getPointAtLength(at + 1);
    return { c, i, x: p.x, y: p.y, turn: Math.atan2(n.y - q.y, n.x - q.x) * 180 / Math.PI };
  }).filter(l => l.c.trim());
  box.innerHTML = letters.map(l => `<g transform="translate(${l.x} ${l.y}) rotate(${l.turn})"><g class="lift"><text class="hop" text-anchor="middle" style="font-size:${size}px;animation-delay:${(.8 + l.i * .064).toFixed(3)}s">${esc(l.c)}</text></g></g>`).join("");
  $$(".lift", box).forEach((el, i) => (letters[i].el = el));
  // Letters near the pointer jump up and lean away from it
  const sign = $(".sign"), rest = () => letters.forEach(l => (l.el.style.transform = ""));
  const near = e => {
    const r = $("h1", sign).getBoundingClientRect(), f = 1000 / r.width, x = (e.clientX - r.left) * f, y = (e.clientY - r.top) * f;
    for (const l of letters) {
      const rad = l.turn * Math.PI / 180, dx = l.x + Math.sin(rad) * size * .35 - x, dy = l.y - Math.cos(rad) * size * .35 - y;
      const d = Math.max(0, 1 - Math.hypot(dx, dy) / 190), p = d * d * (3 - 2 * d);
      l.el.style.transform = p ? `translateY(${-46 * p}px) rotate(${Math.max(-1, Math.min(1, dx / 90)) * 7 * p}deg)` : "";
    }
  };
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  sign.onpointermove = near;
  sign.onpointerdown = e => { near(e); if (e.pointerType !== "mouse") setTimeout(rest, 420); };
  sign.onpointerleave = sign.onpointercancel = rest;
}
// Blue and yellow spreading slowly through clear water. The middle stays white so the name is easy to read
function ink(cv) {
  const gl = cv.getContext("webgl", { antialias: false }); if (!gl) return;
  const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;uniform vec2 r;uniform float t;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float f(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
    void main(){vec2 u=gl_FragCoord.xy/r,p=(gl_FragCoord.xy-.5*r)/min(r.x,r.y);float k=t*.035;
      vec2 q=vec2(f(p*1.3+vec2(0.,k)),f(p*1.3+vec2(5.2,1.3-k)));vec2 w=vec2(f(p*1.1+2.6*q+vec2(1.7,9.2+k)),f(p*1.1+2.6*q+vec2(8.3,2.8)));
      float d=f(p*1.2+2.4*w+vec2(0.,k*1.4));vec2 m=(u-vec2(.5,.52))*vec2(1.,1.15);float o=smoothstep(.2,.68,length(m)+(d-.5)*.55);
      float g=smoothstep(-.16,.16,m.x+m.y*.7+(q.x-.5)*.7);float e=o*smoothstep(.22,.62,d);
      vec3 b=mix(vec3(.55,.80,1.),vec3(.07,.30,.84),smoothstep(.35,.95,e+w.x*.25-.1)),y=mix(vec3(1.,.93,.62),vec3(1.,.79,.12),smoothstep(.25,.8,e));
      float s=smoothstep(.0,.3,abs(g-.5));vec3 c=mix(vec3(1.),mix(y,b,step(.5,g)),e*s);gl_FragColor=vec4(c,1.);}`));
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "p"), 2, gl.FLOAT, false, 0, 0);
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches, r = gl.getUniformLocation(pr, "r"), t = gl.getUniformLocation(pr, "t");
  let last = -99;
  const draw = now => {
    if (!cv.isConnected) return gl.getExtension("WEBGL_lose_context")?.loseContext();
    if (now - last > 32) { // half resolution, 30 frames a second: light on phones
      last = now; const w = Math.ceil(cv.clientWidth * .6), h = Math.ceil(cv.clientHeight * .6);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
      gl.uniform2f(r, w, h); gl.uniform1f(t, still ? 40 : 40 + now / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); cv.classList.add("on");
    }
    if (!still) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw); if (still) addEventListener("resize", () => cv.isConnected && draw(last + 99));
}

// ---------- Chapter list ----------
function status(id) { const [q, t, x] = Store.count(id); return q + t + x ? [q && plural(q, "question"), t && plural(t, "tip"), x && plural(x, "test question")].filter(Boolean).join(", ") : ""; }
function course(c) {
  const list = chaptersOf(c.id), groups = groupsOf(list), other = c.subject === "maths" ? "science" : "maths", b2 = c.board === "cbse" ? "tn" : "cbse";
  main.innerHTML = `
  <section class="head ${c.subject}"><div class="wrap">
    <p class="crumb"><a href="#home">Home</a> / ${BOARDS[c.board]}</p>
    <h1>${courseName(c)}</h1>
    <p>${c.board === "cbse" ? "CBSE, NCERT book" : cap}. ${plural(list.length, "chapter")}.</p>
    <p class="swap"><a href="#${c.board}-${c.n}-${other}">Class ${c.n} ${SUBJECTS[other]}</a><a href="#${b2}-${c.n}-${c.subject}">${BOARDS[b2]} ${SUBJECTS[c.subject]}</a></p>
  </div></section>
  <section class="wrap body">
    <div class="tools"><label class="sr" for="filter">Search chapters in this class</label><input id="filter" type="search" placeholder="Search these chapters" autocomplete="off">
      ${groups.length > 1 ? `<div class="chips" role="group" aria-label="Show">${["All", ...groups.map(g => g[0] || "More")].map((g, i) => `<button data-g="${i - 1}" aria-pressed="${!i}">${esc(g)}</button>`).join("")}</div>` : ""}</div>
    ${groups.map(([g, chs], i) => `<div class="group" data-i="${i}">${g ? `<h2>${esc(g)}</h2>` : ""}<ol class="chs">${chs.map(ch => {
      const s = status(ch.id);
      return `<li><a href="#${ch.id}"><b>${ch.no}</b><span>${esc(ch.title)}<small class="${s ? "" : "none"}">${s || "Notes coming soon"}</small></span></a></li>`;
    }).join("")}</ol></div>`).join("")}
    <p class="empty" id="none" hidden>No chapter here matches that. Clear the search to see them all.</p>
  </section>`;
  let g = -1;
  const apply = () => {
    const q = $("#filter").value.trim().toLowerCase(); let any = false;
    $$(".group").forEach(el => {
      let shown = 0;
      $$("li", el).forEach(li => { const ok = (g < 0 || +el.dataset.i === g) && $("span", li).firstChild.textContent.toLowerCase().includes(q); li.hidden = !ok; shown += ok; });
      el.hidden = !shown; any ||= shown > 0;
    });
    $("#none").hidden = any;
  };
  $("#filter").addEventListener("input", apply);
  $(".chips")?.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; g = +b.dataset.g; $$(".chips button").forEach(x => x.setAttribute("aria-pressed", x === b)); apply(); });
}

// ---------- One chapter ----------
async function chapter(c, id) {
  const list = chaptersOf(c.id), i = list.findIndex(x => x.id === id), ch = list[i];
  if (!ch) return missing();
  main.innerHTML = `<p class="loading">Loading chapter…</p>`;
  let d;
  try { d = await Store.chapter(id); } catch (e) { if (location.hash.slice(1) === id) main.innerHTML = `<p class="loading">${esc(e.message)}</p>`; return; }
  if (location.hash.slice(1) !== id) return;
  const qa = d.qa.filter(x => x.study && (x.q.trim() || x.a.trim())), tests = d.qa.filter(x => x.test), tips = d.tips.filter(t => t.trim());
  const nb = (x, w) => x ? `<a class="${w}" href="#${x.id}"><small>${w === "prev" ? "Previous" : "Next"} chapter</small>${esc(x.title)}</a>` : "<span></span>";
  main.innerHTML = `
  <section class="head ${c.subject}"><div class="wrap">
    <p class="crumb"><a href="#home">Home</a> / <a href="#${c.id}">${BOARDS[c.board]} ${courseName(c)}</a>${ch.group ? " / " + esc(ch.group) : ""}</p>
    <h1>${esc(ch.title)}</h1><p>Chapter ${ch.no}</p>
  </div></section>
  <section class="wrap body ${tips.length && qa.length ? "chapter" : ""}">
    ${tips.length ? `<aside><h2>Short tips</h2><ul class="tips">${tips.map(t => `<li>${esc(t)}</li>`).join("")}</ul></aside>` : ""}
    ${qa.length ? `<div class="questions"><div class="line"><h2>Questions and answers</h2><button class="btn line-btn" id="all">Show all answers</button></div>
      ${qa.map((x, n) => `<details class="qa"><summary><b>${n + 1}</b><span>${esc(x.q)}</span></summary><div class="ans">${x.a.trim() ? esc(x.a) : "The answer will be added soon."}</div></details>`).join("")}</div>` : ""}
    ${tests.length ? `<div class="testbox" id="test" tabindex="-1"></div>` : ""}
    ${!qa.length && !tips.length && !tests.length ? `<div class="empty"><h2>Notes for this chapter are coming soon</h2><p>Questions, answers and tips will appear here once they are added.</p><a class="btn" href="#${c.id}">See the other chapters</a></div>` : ""}
  </section>
  <nav class="wrap pager" aria-label="Chapters">${nb(list[i - 1], "prev")}${nb(list[i + 1], "next")}</nav>`;
  if (tests.length) testFor(id, d, tests);
  const all = $("#all");
  all?.addEventListener("click", () => { const open = all.textContent.startsWith("Show"); $$("details.qa", main).forEach(x => (x.open = open)); all.textContent = open ? "Hide all answers" : "Show all answers"; });
}
// The test: choose an option for each question, submit, see the marks
function testFor(id, d, tests) {
  const box = $("#test"), body = box.parentElement, n = tests.length, letter = j => "ABCD"[j];
  const top = () => { box.focus({ preventScroll: true }); box.scrollIntoView(); };
  function intro() {
    body.classList.remove("testing");
    box.innerHTML = `<div><h2>Test yourself</h2><p>Choose the right answer for each question. 1 mark each.</p></div><button class="btn" id="tstart">Test, ${plural(n, "question")}</button>`;
    $("#tstart").addEventListener("click", () => { paper(); top(); });
  }
  function paper() {
    let warned = false;
    body.classList.add("testing");
    box.innerHTML = `<div class="line"><h2>Test, ${plural(n, "question")}</h2><button class="link" id="tback">Back to the chapter</button></div>
      <div id="tscore" role="status"></div>
      <form id="tform">${tests.map((x, i) => `<fieldset class="tq"><legend><b>${i + 1}</b><span>${esc(x.q)}</span></legend>
        ${x.options.map((o, j) => o.trim() ? `<label class="opt"><input type="radio" name="t${i}" value="${j}"><b>${letter(j)}</b><span>${esc(o)}</span><em></em></label>` : "").join("")}<p class="res" hidden></p></fieldset>`).join("")}
        <p class="err" id="twarn" role="alert"></p><button class="btn" id="tsend">Submit test</button></form>`;
    $("#tback").addEventListener("click", () => { intro(); top(); });
    $("#tform").addEventListener("submit", async e => {
      e.preventDefault();
      const picks = tests.map((_, i) => +($(`[name=t${i}]:checked`, box)?.value ?? -1)), left = picks.filter(p => p < 0).length, b = $("#tsend"), form = e.target;
      if (left && !warned) { warned = true; $("#twarn").textContent = `${plural(left, "question")} not answered. Answer ${left === 1 ? "it" : "them"}, or press Submit test again to finish. Unanswered questions get no mark.`; return; }
      $("#twarn").textContent = ""; b.disabled = true; $$("input", form).forEach(x => (x.disabled = true));
      try { const r = await Store.mark(id, d, picks); if (form.isConnected) marked(r, picks); }
      catch (x) { if (form.isConnected) { $("#twarn").textContent = x.message; b.disabled = false; $$("input", form).forEach(x => (x.disabled = false)); } }
    });
  }
  function marked(r, picks) {
    $("#tscore").innerHTML = `<p class="score"><b>${r.score} out of ${plural(n, "mark")}</b></p>`;
    $$(".tq", box).forEach((f, i) => {
      const { ok, correct } = r.results[i], res = $(".res", f);
      f.classList.add(ok ? "ok" : "no"); res.hidden = false;
      res.textContent = ok ? "Correct" : `${picks[i] < 0 ? "Not answered" : "Wrong"}. The right answer is ${letter(correct)}.`;
      $$(".opt", f).forEach(l => {
        const v = +$("input", l).value;
        if (v === correct) { l.classList.add("right"); $("em", l).textContent = "Right answer"; }
        else if (v === picks[i]) { l.classList.add("wrong"); $("em", l).textContent = "Your answer"; }
      });
    });
    const b = $("#tsend"), again = document.createElement("button");
    again.type = "button"; again.className = "btn"; again.textContent = "Try again"; b.replaceWith(again);
    again.addEventListener("click", () => { paper(); top(); }); top();
  }
  intro();
}
function missing() { main.innerHTML = `<div class="wrap body empty"><h1>This page is not here</h1><p>The chapter may have been moved or removed.</p><a class="btn" href="#home">Go to the home page</a></div>`; }

// ---------- Pages ----------
let current = null;
function route() {
  const h = location.hash.slice(1) || "home";
  if (h === "main" && current) return main.focus();
  if (current === "admin" && h !== "admin" && window.Admin.blockLeaving(h)) return;
  closeMenus();
  const c = parseCourse(h), m = /^(.+)-(\d+|x[a-z0-9]+)$/.exec(h), pc = m && parseCourse(m[1]);
  const stay = h === "contact" && current === "home";
  current = ["contact", "main"].includes(h) ? "home" : h;
  if (!stay) {
    if (["home", "contact", "main"].includes(h)) home();
    else if (h === "admin") window.Admin.show();
    else if (c) course(c);
    else if (pc) chapter(pc, h);
    else missing();
  }
  document.body.classList.toggle("landing", current === "home");
  const t = c ? `${courseName(c)}, ${BOARDS[c.board]}` : pc ? chaptersOf(pc.id).find(x => x.id === h)?.title : h === "admin" ? "Admin" : "";
  document.title = (t ? t + " | " : "") + ACADEMY;
  $$("#nav [data-nav]").forEach(a => a.dataset.nav === h ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  $$(".drop").forEach(d => $(".dropbtn", d).classList.toggle("on", d.dataset.board === (c || pc)?.board));
  if (h === "contact") { const b = $("#contactbox"); b.closest(".reach").scrollIntoView({ block: "end" }); contactOpen(true); } else scrollTo(0, 0);
}
addEventListener("DOMContentLoaded", async () => { await Store.init(); addEventListener("hashchange", route); route(); });
