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
