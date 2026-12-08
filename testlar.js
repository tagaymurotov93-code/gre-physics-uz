/* AVTOMATIK YIG'ILGAN FAYL — bu yerda tahrirlamang. Manba: src/js/testlar/ · yig'ish: miniapp/yig.bat · nazorat: 12de436156ea */
/*
 * GRE Practice Tests — full-length, timed practice exams (English only).
 * Views (registered through window.GRE.addView, see app.js):
 *   tests          — list of the 30 practice tests            (?sahifa=testlar, startapp=testlar)
 *   ptest + tid    — one test: start → exam → results → solutions  (?test=T01, startapp=testlar__T01)
 * Data: testlar/index.json, testlar/<ID>/test.json, testlar/<ID>/figures/*.png
 * State (localStorage, via GRE.store): gre:ptest:<ID> = {t0, a, f, i, fin, tf, timeUp}; gre:ptest:<ID>:hist = [attempts]
 * The interface of this module is always in English, whatever language the rest of the app uses.
 */
(() => {
"use strict";

/* ===== src/js/testlar/00-setup.js ===== */
/* Connection to window.GRE, topic names, raw-to-scaled score table. */

const G = window.GRE;
if (!G) return;
const $ = (s, r = document) => r.querySelector(s);
const esc = G.esc;
const R = (s) => G.rich(s, "en");
const LET = "ABCDE";
const VIEWS = ["tests", "ptest"];
const TOPORD = ["CM", "EM", "QM", "TS", "AT", "SP", "OW", "SR", "LAB"];
const TOPN = {
  CM: "Classical Mechanics",
  EM: "Electromagnetism",
  QM: "Quantum Mechanics",
  TS: "Thermodynamics & Statistical Mechanics",
  AT: "Atomic Physics",
  SP: "Specialized Topics",
  OW: "Optics & Wave Phenomena",
  SR: "Special Relativity",
  LAB: "Laboratory Methods",
};

// raw score (0…70) → approximate scaled score; same table as the course practice tests (B4)
const CONV = [
  280, 300, 310, 320, 330, 340, 350, 360, 370, 380, 390, 400, 410, 420, 430, 440, 450, 460, 470, 480, 490, 500, 510,
  520, 530, 540, 550, 560, 570, 580, 590, 600, 610, 620, 630, 640, 650, 660, 680, 690, 700, 710, 720, 740, 750, 760,
  780, 790, 800, 820, 830, 840, 860, 870, 880, 900, 910, 930, 940, 950, 970, 980, 990, 990, 990, 990, 990, 990, 990,
  990, 990,
];
const scaled = (ok, n) => CONV[Math.max(0, Math.min(70, Math.round((ok * 70) / (n || 70))))];

/* ===== src/js/testlar/10-constants.js ===== */
/* Table of Information data: constants, rotational inertia, prefixes. */

const CONST = [
  ["Rest mass of the electron", "m_e=9.11\\times10^{-31}\\ \\mathrm{kg}"],
  ["Rest energy of the electron", "m_ec^2=0.511\\ \\mathrm{MeV}"],
  ["Rest mass of the proton", "m_p=1.67\\times10^{-27}\\ \\mathrm{kg}"],
  ["Magnitude of the electron charge", "e=1.60\\times10^{-19}\\ \\mathrm{C}"],
  ["Avogadro's number", "N_A=6.02\\times10^{23}\\ \\mathrm{mol^{-1}}"],
  ["Universal gas constant", "R=8.31\\ \\mathrm{J/(mol\\cdot K)}"],
  ["Boltzmann's constant", "k=1.38\\times10^{-23}\\ \\mathrm{J/K}"],
  ["Speed of light", "c=3.00\\times10^{8}\\ \\mathrm{m/s}"],
  ["Planck's constant", "h=6.63\\times10^{-34}\\ \\mathrm{J\\cdot s}=4.14\\times10^{-15}\\ \\mathrm{eV\\cdot s}"],
  ["", "\\hbar=h/2\\pi,\\qquad hc=1240\\ \\mathrm{eV\\cdot nm}"],
  ["Vacuum permittivity", "\\varepsilon_0=8.85\\times10^{-12}\\ \\mathrm{C^2/(N\\cdot m^2)}"],
  ["Vacuum permeability", "\\mu_0=4\\pi\\times10^{-7}\\ \\mathrm{T\\cdot m/A}"],
  ["Universal gravitational constant", "G=6.67\\times10^{-11}\\ \\mathrm{m^3/(kg\\cdot s^2)}"],
  ["Acceleration due to gravity", "g=9.80\\ \\mathrm{m/s^2}"],
  ["Bohr radius", "a_0=5.29\\times10^{-11}\\ \\mathrm{m}"],
  ["Bohr magneton", "\\mu_B=9.27\\times10^{-24}\\ \\mathrm{J/T}"],
  ["Stefan–Boltzmann constant", "\\sigma=5.67\\times10^{-8}\\ \\mathrm{W/(m^2\\cdot K^4)}"],
  ["1 atmosphere", "1\\ \\mathrm{atm}=1.0\\times10^{5}\\ \\mathrm{N/m^2}"],
  ["1 electron volt", "1\\ \\mathrm{eV}=1.60\\times10^{-19}\\ \\mathrm{J}"],
  ["1 atomic mass unit", "1\\ \\mathrm{u}=1.66\\times10^{-27}\\ \\mathrm{kg}=931.5\\ \\mathrm{MeV}/c^2"],
];
const INERTIA = [
  ["Rod (about its center)", "\\tfrac{1}{12}M\\ell^2"],
  ["Disk (about its axis)", "\\tfrac12MR^2"],
  ["Sphere (about a diameter)", "\\tfrac25MR^2"],
];
const PREFIX = "f=10^{-15},\\ p=10^{-12},\\ n=10^{-9},\\ \\mu=10^{-6},\\ m=10^{-3},\\ k=10^{3},\\ M=10^{6},\\ G=10^{9}";

let timer = null,
  keyHandler = null;

/* ===== src/js/testlar/20-helpers.js ===== */
/* Timer, keyboard, saved state, formatting, grading. */

const stopTimer = () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
};

const setKeys = (f) => {
  if (keyHandler) document.removeEventListener("keydown", keyHandler);
  keyHandler = f;
  if (f) document.addEventListener("keydown", f);
};

const skey = (id) => `ptest:${id}`;
const hkey = (id) => `ptest:${id}:hist`;
const load = (id) => G.store.get(skey(id), null);
const save = (id, s) => G.store.set(skey(id), s);
const fmt = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000)),
    h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60),
    x = s % 60;
  return `${h}:${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")}`;
};

const date = (t) => {
  try {
    return new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return "";
  }
};

const vibrate = (k) => {
  try {
    G.haptic(k);
  } catch {}
};

// the exam/solution bar sticks just below the app header
const stickBar = () => {
  const h = $(".top");
  document.documentElement.style.setProperty("--pt-top", (h ? h.offsetHeight : 0) + "px");
};

async function getTest(id) {
  return G.getJSON(`testlar/${id}/test.json`);
}

const fig = (id, q) =>
  q.figure ? `<img class="fig" src="testlar/${id}/${q.figure}?v=${G.VER}" alt="Figure for question ${q.n}">` : "";

function grade(T, s) {
  const per = {};
  TOPORD.forEach((k) => {
    per[k] = [0, 0];
  });
  let ok = 0,
    bad = 0,
    nil = 0;
  T.questions.forEach((q) => {
    const c = s.a[q.id];
    (per[q.topic] = per[q.topic] || [0, 0])[1]++;
    if (c === undefined) nil++;
    else if (c === q.correct) {
      ok++;
      per[q.topic][0]++;
    } else bad++;
  });
  return { ok, bad, nil, per, n: T.questions.length };
}

/* ===== src/js/testlar/30-modal.js ===== */
/* Modal window (no browser dialogs inside Telegram) and the Table of Information. */

function modal(html, buttons) {
  const old = $("#ptModal");
  if (old) old.remove();
  const m = document.createElement("div");
  m.className = "pt-modal";
  m.id = "ptModal";
  m.innerHTML = `<div class="pt-mbox" role="dialog" aria-modal="true">${html}<div class="pt-mbtns">${buttons
    .map((b, i) => `<button class="btn ${b.ghost ? "ghost" : ""}" data-i="${i}">${esc(b.label)}</button>`)
    .join("")}</div></div>`;
  document.body.appendChild(m);
  const close = () => m.remove();
  m.addEventListener("click", (e) => {
    if (e.target === m) close();
  });
  m.querySelectorAll(".pt-mbtns button").forEach((b) =>
    b.addEventListener("click", () => {
      close();
      const f = buttons[+b.dataset.i].on;
      if (f) f();
    }),
  );
  return close;
}

function tableOfInfo() {
  const rows = CONST.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${G.tex(b, false)}</td></tr>`).join("");
  const inert = INERTIA.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${G.tex(b, false)}</td></tr>`).join("");
  modal(
    `<h3>Table of Information</h3><div class="pt-tbl"><table>${rows}</table>
      <h4>Rotational inertia about the center of mass</h4><table>${inert}</table>
      <h4>Prefixes</h4><p>${G.tex(PREFIX, false)}</p></div>`,
    [{ label: "Close" }],
  );
}

/* ===== src/js/testlar/50-list.js ===== */
/* List of practice tests. */

async function listView() {
  stopTimer();
  setKeys(null);
  G.header("GRE PHYSICS · PRACTICE", "Practice Tests");
  const v = G.view;
  const live = G.fresh();
  let idx;
  try {
    idx = await G.getJSON("testlar/index.json");
  } catch {
    if (!live()) return;
    v.innerHTML = `<div class="card err">Could not load the tests. Check your connection and try again.</div>`;
    return;
  }
  if (!live()) return;
  const ready = idx.tests.filter((t) => t.ready).length;
  v.innerHTML = `<section class="hero pt-hero"><div class="ht">GRE Physics Practice Tests</div>
        <div class="hs">${idx.planned} full-length tests in the format of the real exam. ${ready} ready, more coming soon.</div></section>
      <section class="card"><h2>How it works</h2><ul class="pt-ul">
        <li><b>70</b> five-choice questions, <b>2 hours</b>, no calculator — exactly like the GRE Physics Test.</li>
        <li>Questions follow the official topic weights: mechanics, electromagnetism, quantum and atomic physics, thermodynamics, optics, relativity, laboratory methods and specialized topics.</li>
        <li>Move freely between questions, change answers and mark questions for review. The timer keeps running even if you close the app.</li>
        <li>There is no penalty for wrong answers, so answer every question.</li>
        <li>After you press <b>Finish</b>, you see your score and which answers were right or wrong; then a full solution for every question.</li>
      </ul><button class="btn ghost wide" id="ptInfo">📋 Table of Information</button></section>
      <div class="pt-list">${idx.tests
        .filter((t) => t.ready)
        .map((t) => card(t))
        .join("")}</div>
      ${
        idx.tests.some((t) => !t.ready)
          ? `<section class="card"><h3 style="margin-top:0">Coming soon</h3>
        <div class="pt-soon">${idx.tests
          .filter((t) => !t.ready)
          .map((t) => `<span title="Practice Test ${t.n}">${t.n}</span>`)
          .join("")}</div></section>`
          : ""
      }`;
  $("#ptInfo").addEventListener("click", tableOfInfo);
  v.querySelectorAll(".pt-test[data-id]").forEach((b) =>
    b.addEventListener("click", () => G.go({ view: "ptest", tid: b.dataset.id })),
  );
}

function card(t) {
  const s = load(t.id),
    hist = G.store.get(hkey(t.id), []);
  let status = `<span class="chip">Not started</span>`;
  if (s && s.t0 && !s.fin) {
    const left = s.t0 + t.minutes * 60000 - Date.now();
    status =
      left > 0
        ? `<span class="chip pt-live">In progress · ${fmt(left)} left</span>`
        : `<span class="chip pt-live">Time is up — open to see results</span>`;
  } else if (hist.length) {
    const best = hist.reduce((m, h) => Math.max(m, h.ok), 0),
      last = hist[hist.length - 1];
    status = `<span class="chip ok">Last: ${last.ok}/${last.n} ≈ ${last.sc}</span>${hist.length > 1 ? ` <span class="chip">Best: ${best}/${last.n}</span>` : ""}`;
  }
  return `<button class="card pt-test" data-id="${t.id}"><div class="pt-tn">${t.n}</div><div class="pt-tb"><div class="pt-tt">Practice Test ${t.n}</div>
      <div class="muted">${t.questions} questions · ${t.minutes} minutes</div><div class="pt-st">${status}</div></div><span class="chev">›</span></button>`;
}

/* ===== src/js/testlar/60-test.js ===== */
/* One test: start, exam, finish, results, solutions. */

async function testView() {
  stopTimer();
  setKeys(null);
  const id = (G.state.tid || "T01").toUpperCase();
  G.header("GRE PHYSICS · PRACTICE", `Practice Test ${parseInt(id.slice(1), 10) || ""}`);
  let T;
  try {
    T = await getTest(id);
  } catch {
    G.view.innerHTML = `<div class="card err">Could not load this test. Check your connection and try again.</div>`;
    return;
  }
  if (G.state.view !== "ptest" || (G.state.tid || "T01").toUpperCase() !== id) return;
  const ui = { rf: "all" };
  const total = T.minutes * 60000;
  let s = load(id);
  const left = () => s.t0 + total - Date.now();

  const start = () => {
    const hist = G.store.get(hkey(id), []);
    G.view.innerHTML = `<section class="card pt-start"><h2>${esc(T.title)}</h2>
          <div class="pt-meta"><span><b>${T.questions.length}</b> questions</span><span><b>${T.minutes}</b> minutes</span><span><b>≈${(T.minutes / T.questions.length).toFixed(1)}</b> min per question</span></div>
          <ul class="pt-ul"><li>Choose one answer (A–E) for each question. You can change answers and use 🚩 <b>Mark</b> to flag questions you want to revisit.</li>
            <li>Use the numbered grid to jump to any question. Answered questions are shaded; marked ones have a dot.</li>
            <li>The timer starts when you press <b>Start test</b> and cannot be paused. When time runs out, the test is submitted automatically.</li>
            <li>No calculator. Physical constants are in the <b>Table of Information</b>.</li>
            <li>Results and solutions appear only after you press <b>Finish</b>.</li></ul>
          <button class="btn wide pt-big" id="ptGo">▶ Start test</button>
          <button class="btn ghost wide" id="ptInfo">📋 Table of Information</button></section>
        ${
          hist.length
            ? `<section class="card"><h3 style="margin-top:0">Previous attempts</h3><table class="pt-hist"><tr><th>Date</th><th>Score</th><th>Est. scaled</th><th>Time</th></tr>${hist
                .slice()
                .reverse()
                .map(
                  (h) =>
                    `<tr><td>${esc(date(h.d))}</td><td>${h.ok}/${h.n}</td><td>≈ ${h.sc}</td><td>${h.used} min</td></tr>`,
                )
                .join("")}</table></section>`
            : ""
        }`;
    $("#ptInfo").addEventListener("click", tableOfInfo);
    $("#ptGo").addEventListener("click", () => {
      s = { t0: Date.now(), a: {}, f: {}, i: 0 };
      save(id, s);
      vibrate("success");
      exam();
      window.scrollTo(0, 0);
    });
  };

  // ---- exam
  const nAns = () => T.questions.filter((q) => s.a[q.id] !== undefined).length;
  const nFlag = () => T.questions.filter((q) => s.f[q.id]).length;
  const tick = () => {
    const el = document.getElementById("ptTm");
    if (!el || G.state.view !== "ptest") {
      stopTimer();
      setKeys(null);
      return;
    }
    const l = left();
    el.textContent = fmt(l);
    el.classList.toggle("low", l < 5 * 60000);
    if (l <= 5 * 60000 && !s.warned) {
      s.warned = 1;
      save(id, s);
      vibrate("warning");
      toast("5 minutes left");
    }
    if (l <= 0) finish(true);
  };
  const exam = () => {
    if (left() <= 0) return finish(true);
    const N = T.questions.length;
    const k = Math.min(Math.max(s.i || 0, 0), N - 1),
      q = T.questions[k],
      ch = s.a[q.id];
    G.view.innerHTML = `<div class="pt-bar"><span class="pt-tm" id="ptTm">${fmt(left())}</span>
          <span class="pt-cnt"><b>${nAns()}</b>/${N}</span>
          <button class="btn ghost pt-sm" id="ptInfo" title="Table of Information">📋</button>
          <button class="btn pt-sm" id="ptFin">Finish</button></div>
        <section class="card pt-q"><div class="pt-qh"><span>Question <b>${k + 1}</b> of ${N}</span>${s.f[q.id] ? `<span class="pt-flag">🚩 Marked</span>` : ""}</div>
          ${q.lead ? `<div class="pt-lead">${R(q.lead)}</div>` : ""}
          <div class="pt-stem">${R(q.stem)}</div>${fig(id, q)}
          <div class="opts">${q.options.map((o, j) => `<button class="opt ${ch === j ? "sel" : ""}" data-k="${j}"><span class="l">${LET[j]}</span><span class="ot">${R(o)}</span></button>`).join("")}</div>
          <div class="pt-nav"><button class="btn ghost" id="ptPrev" ${k === 0 ? "disabled" : ""}>‹ Previous</button>
            <button class="btn ghost ${s.f[q.id] ? "on" : ""}" id="ptFlag">🚩 ${s.f[q.id] ? "Unmark" : "Mark"}</button>
            <button class="btn ${k === N - 1 ? "ghost" : ""}" id="ptNext">${k === N - 1 ? "Review ›" : "Next ›"}</button></div></section>
        <section class="card"><div class="pt-legend"><span><i class="a"></i>Answered</span><span><i></i>Not answered</span><span><i class="f"></i>Marked</span></div>
          <div class="pt-grid">${T.questions.map((x, j) => `<button data-j="${j}" class="${s.a[x.id] !== undefined ? "a" : ""} ${s.f[x.id] ? "f" : ""} ${j === k ? "cur" : ""}">${j + 1}</button>`).join("")}</div></section>`;
    G.zoomable(G.view);
    stickBar();
    const go = (j) => {
      s.i = j;
      save(id, s);
      exam();
      window.scrollTo(0, 0);
    };
    const pick = (j) => {
      if (s.a[q.id] === j) delete s.a[q.id];
      else s.a[q.id] = j;
      save(id, s);
      exam();
    };
    G.view.querySelectorAll(".opt").forEach((b) => b.addEventListener("click", () => pick(+b.dataset.k)));
    $("#ptPrev").addEventListener("click", () => go(k - 1));
    $("#ptNext").addEventListener("click", () => (k === N - 1 ? reviewAsk() : go(k + 1)));
    $("#ptFlag").addEventListener("click", () => {
      if (s.f[q.id]) delete s.f[q.id];
      else s.f[q.id] = 1;
      save(id, s);
      exam();
    });
    $("#ptInfo").addEventListener("click", tableOfInfo);
    $("#ptFin").addEventListener("click", reviewAsk);
    G.view.querySelectorAll(".pt-grid button").forEach((b) => b.addEventListener("click", () => go(+b.dataset.j)));
    setKeys((e) => {
      if ($("#ptModal") || e.ctrlKey || e.metaKey || e.altKey || /input|textarea/i.test((e.target || {}).tagName || ""))
        return;
      const kk = e.key.toUpperCase();
      if (LET.includes(kk) && kk.length === 1) {
        pick(LET.indexOf(kk));
        e.preventDefault();
      } else if (e.key === "ArrowRight" && k < N - 1) go(k + 1);
      else if (e.key === "ArrowLeft" && k > 0) go(k - 1);
      else if (kk === "M") $("#ptFlag").click();
    });
    stopTimer();
    timer = setInterval(tick, 1000);
  };
  const reviewAsk = () => {
    const blank = T.questions.length - nAns(),
      fl = nFlag();
    const firstBlank = T.questions.findIndex((q) => s.a[q.id] === undefined);
    modal(
      `<h3>Finish the test?</h3>
        <p>You have answered <b>${nAns()}</b> of ${T.questions.length} questions.${blank ? ` <b>${blank}</b> unanswered (scored as incorrect — there is no penalty for guessing).` : ""}${fl ? ` <b>${fl}</b> marked for review.` : ""}</p>
        <p class="muted">Time left: ${fmt(left())}. After finishing you cannot change your answers.</p>`,
      [
        {
          label: blank ? "Go to first unanswered" : "Return to the test",
          ghost: true,
          on: () => {
            if (blank) {
              s.i = firstBlank;
              save(id, s);
            }
            exam();
            window.scrollTo(0, 0);
          },
        },
        { label: "Finish test", on: () => finish(false) },
      ],
    );
  };
  const finish = (timeUp) => {
    stopTimer();
    setKeys(null);
    const m = $("#ptModal");
    if (m) m.remove();
    if (!s.fin) {
      s.fin = true;
      s.tf = Math.min(Date.now(), s.t0 + total);
      s.timeUp = !!timeUp;
      save(id, s);
      const g = grade(T, s);
      const hist = G.store.get(hkey(id), []);
      hist.push({
        d: s.tf,
        ok: g.ok,
        n: g.n,
        sc: scaled(g.ok, g.n),
        used: Math.round((s.tf - s.t0) / 60000),
        timeUp: s.timeUp,
      });
      G.store.set(hkey(id), hist.slice(-20));
      G.emit("ptest", id, g);
      vibrate("success");
    }
    results();
    window.scrollTo(0, 0);
  };

  // ---- results
  const results = () => {
    stopTimer();
    setKeys(null);
    const g = grade(T, s),
      N = g.n;
    const used = Math.round((s.tf - s.t0) / 60000);
    const pc = (x) => (x[1] ? Math.round((100 * x[0]) / x[1]) : 0);
    const bar = (name, x, cls) =>
      `<div class="pt-row"><span>${esc(name)}</span><b>${x[0]}/${x[1]}</b><div class="pt-track"><i class="${cls || ""}" style="width:${pc(x)}%"></i></div></div>`;
    const qa = [g.per.QM[0] + g.per.AT[0], g.per.QM[1] + g.per.AT[1]];
    const cell = (q, j) => {
      const c = s.a[q.id],
        cls = c === undefined ? "nil" : c === q.correct ? "ok" : "bad";
      return `<button data-j="${j}" class="${cls}${s.f[q.id] ? " f" : ""}" title="Question ${j + 1}"><span>${j + 1}</span><b>${c === undefined ? "–" : LET[c]}</b></button>`;
    };
    G.view.innerHTML = `${s.timeUp ? `<div class="card pt-warn">⏱ Time ran out — the test was submitted automatically.</div>` : ""}
        <section class="card pt-score"><div class="muted">Your score</div><div class="pt-raw">${g.ok}<small>/${N}</small></div>
          <div class="pt-three"><span class="ok"><b>${g.ok}</b>correct</span><span class="bad"><b>${g.bad}</b>incorrect</span><span><b>${g.nil}</b>omitted</span></div>
          <div class="pt-scale"><span>Estimated scaled score</span><b>≈ ${scaled(g.ok, N)}</b></div>
          <div class="muted pt-note">Approximate: based on the conversion for the official practice test; these practice tests are not calibrated by ETS. A raw score of about 40/70 corresponds to roughly 700.</div>
          <div class="muted">Time used: ${used} of ${T.minutes} min · ${(used / N).toFixed(1)} min per question</div></section>
        <section class="card"><h2>Your answers</h2><div class="muted">Each cell shows the question number and your answer. Tap a question to see the correct answer and its full solution.</div>
          <div class="pt-legend"><span><i class="ok"></i>Correct</span><span><i class="bad"></i>Incorrect</span><span><i class="nil"></i>Omitted</span><span><i class="f"></i>Marked</span></div>
          <div class="pt-ans">${T.questions.map(cell).join("")}</div>
          <button class="btn wide pt-big" id="ptSol">📖 View solutions</button>
          ${g.bad + g.nil ? `<button class="btn ghost wide" id="ptSolWrong">Review incorrect and omitted only (${g.bad + g.nil})</button>` : ""}</section>
        <section class="card"><h2>Subscores</h2>${bar("Classical Mechanics", g.per.CM)}${bar("Electromagnetism", g.per.EM, "g")}${bar("Quantum Mechanics & Atomic Physics", qa, "p")}
          <h3>By topic</h3>${TOPORD.filter((k) => g.per[k][1])
            .map((k) => bar(TOPN[k], g.per[k], "o"))
            .join("")}</section>
        <section class="card"><button class="btn ghost wide" id="ptAgain">↺ Retake this test</button>
          <button class="btn ghost wide" id="ptList" style="margin-top:8px">‹ All practice tests</button></section>`;
    G.view.querySelectorAll(".pt-ans button").forEach((b) =>
      b.addEventListener("click", () => {
        ui.rf = "all";
        solution(+b.dataset.j);
      }),
    );
    $("#ptSol").addEventListener("click", () => {
      ui.rf = "all";
      solution(0);
    });
    const sw = $("#ptSolWrong");
    if (sw)
      sw.addEventListener("click", () => {
        ui.rf = "wrong";
        solution(list()[0]);
      });
    $("#ptList").addEventListener("click", () => G.go({ view: "tests" }));
    $("#ptAgain").addEventListener("click", () =>
      modal(
        `<h3>Retake this test?</h3><p>Your current answers will be cleared. Your score is kept in the list of previous attempts.</p>`,
        [
          { label: "Cancel", ghost: true },
          {
            label: "Retake",
            on: () => {
              G.store.set(skey(id), null);
              s = null;
              start();
              window.scrollTo(0, 0);
            },
          },
        ],
      ),
    );
  };
  const list = () =>
    T.questions.map((q, j) => j).filter((j) => ui.rf === "all" || s.a[T.questions[j].id] !== T.questions[j].correct);

  // ---- solutions
  const solution = (k) => {
    const q = T.questions[k],
      ch = s.a[q.id],
      L = list(),
      pos = L.indexOf(k);
    const prev = L[pos - 1],
      next = L[pos + 1];
    const verdict =
      ch === undefined
        ? `<div class="verdict bad">Omitted · correct answer: ${LET[q.correct]}</div>`
        : ch === q.correct
          ? `<div class="verdict ok">✓ Correct — your answer: ${LET[ch]}</div>`
          : `<div class="verdict bad">✗ Your answer: ${LET[ch]} · correct answer: ${LET[q.correct]}</div>`;
    const why = Object.keys(q.why)
      .sort()
      .map((x) => `<li><b>(${x})${x === LET[ch] ? " · your answer" : ""}</b> ${R(q.why[x])}</li>`)
      .join("");
    G.view.innerHTML = `<div class="pt-bar"><button class="btn ghost pt-sm" id="ptRes">‹ Results</button>
          <span class="pt-cnt">${ui.rf === "wrong" ? `Incorrect/omitted ${pos + 1} of ${L.length}` : `Question ${k + 1} of ${T.questions.length}`}</span></div>
        <section class="card pt-q"><div class="pt-qh"><span>Question <b>${k + 1}</b> · ${esc(TOPN[q.topic] || "")}</span><span class="chip ${q.level}">${q.level}</span></div>
          ${q.lead ? `<div class="pt-lead">${R(q.lead)}</div>` : ""}
          <div class="pt-stem">${R(q.stem)}</div>${fig(id, q)}
          <div class="opts">${q.options.map((o, j) => `<button class="opt ${j === q.correct ? "ok" : j === ch ? "bad" : ""}" disabled><span class="l">${LET[j]}</span><span class="ot">${R(o)}</span>${j === q.correct ? `<span class="pt-tag ok">correct</span>` : j === ch ? `<span class="pt-tag bad">yours</span>` : ""}</button>`).join("")}</div>
          ${verdict}
          <h3>Solution</h3><ol class="pt-steps">${q.steps.map((x) => `<li>${R(x)}</li>`).join("")}</ol>
          ${q.key.map((x) => `<div class="rule">${R(x)}</div>`).join("")}
          <div class="pt-fast"><b>⚡ Fast approach</b><div>${R(q.fast)}</div></div>
          <div class="distr"><b>Why the other choices are wrong</b><ul>${why}</ul></div>
          <div class="pt-nav"><button class="btn ghost" id="rvPrev" ${prev === undefined ? "disabled" : ""}>‹ Previous</button>
            <button class="btn ${next === undefined ? "ghost" : ""}" id="rvNext">${next === undefined ? "Results ›" : "Next ›"}</button></div></section>`;
    G.zoomable(G.view);
    stickBar();
    $("#ptRes").addEventListener("click", () => {
      results();
      window.scrollTo(0, 0);
    });
    $("#rvPrev").addEventListener("click", () => {
      solution(prev);
      window.scrollTo(0, 0);
    });
    $("#rvNext").addEventListener("click", () => {
      if (next === undefined) results();
      else solution(next);
      window.scrollTo(0, 0);
    });
    setKeys((e) => {
      if ($("#ptModal")) return;
      if (e.key === "ArrowRight") $("#rvNext").click();
      else if (e.key === "ArrowLeft" && prev !== undefined) $("#rvPrev").click();
    });
  };

  if (s && s.fin) results();
  else if (s && s.t0) {
    if (left() <= 0) finish(true);
    else exam();
  } else start();
}

/* ===== src/js/testlar/99-start.js ===== */
/* Toast, view registration, language switch handling. */

function toast(text) {
  const t = document.createElement("div");
  t.className = "pt-toast";
  t.textContent = text;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

G.addView("tests", listView, () => ({ view: "home" }));
G.addView("ptest", testView, () => ({ view: "tests" }));
// English-only module: hide the language switch and mark the page language while inside it
G.on("view", (st) => {
  const inside = VIEWS.includes(st.view);
  const l = $(".langs");
  if (l) l.style.visibility = inside || G.mono() ? "hidden" : "";
  document.documentElement.lang = inside ? "en" : G.lang();
  if (!inside) {
    stopTimer();
    setKeys(null);
    const m = $("#ptModal");
    if (m) m.remove();
  }
});

if (VIEWS.includes(G.state.view)) G.render();
})();
