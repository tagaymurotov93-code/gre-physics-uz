/* One test: start, exam, finish, results, solutions.
 * The flow (timer, navigation, answers, finishing, solutions) is app.js G.timedTest (83-taymerli-test.js);
 * this file gives the pages, the texts and what is special to the practice tests (keyboard, 5-minute warning). */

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
  const N = T.questions.length;

  // ---- start
  const startHtml = () => {
    const hist = G.store.get(hkey(id), []);
    return `<section class="card pt-start"><h2>${esc(T.title)}</h2>
          <div class="pt-meta"><span><b>${N}</b> questions</span><span><b>${T.minutes}</b> minutes</span><span><b>≈${(T.minutes / N).toFixed(1)}</b> min per question</span></div>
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
  };
  const onStart = (x) => {
    $("#ptInfo").addEventListener("click", tableOfInfo);
    $("#ptGo").addEventListener("click", () => {
      vibrate("success");
      x.begin({ t0: Date.now(), a: {}, f: {}, i: 0 });
    });
  };

  // ---- exam
  const examHtml = (x, k, q, ch) => {
    const s = x.s;
    return `<div class="pt-bar"><span class="pt-tm" id="ptTm">${fmt(x.left())}</span>
          <span class="pt-cnt"><b>${x.nAns()}</b>/${N}</span>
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
          <div class="pt-grid">${T.questions.map((y, j) => `<button data-j="${j}" class="${s.a[y.id] !== undefined ? "a" : ""} ${s.f[y.id] ? "f" : ""} ${j === k ? "cur" : ""}">${j + 1}</button>`).join("")}</div></section>`;
  };
  // Table of Information and the keyboard: A–E answer, ← → move, M mark
  const onExam = (x, k) => {
    $("#ptInfo").addEventListener("click", tableOfInfo);
    setKeys((e) => {
      if ($("#ptModal") || e.ctrlKey || e.metaKey || e.altKey || /input|textarea/i.test((e.target || {}).tagName || ""))
        return;
      const kk = e.key.toUpperCase();
      if (LET.includes(kk) && kk.length === 1) {
        x.pick(LET.indexOf(kk));
        e.preventDefault();
      } else if (e.key === "ArrowRight" && k < N - 1) x.go(k + 1);
      else if (e.key === "ArrowLeft" && k > 0) x.go(k - 1);
      else if (kk === "M") $("#ptFlag").click();
    });
  };
  const onTick = (x, l) => {
    if (l <= 5 * 60000 && !x.s.warned) {
      x.s.warned = 1;
      x.save();
      vibrate("warning");
      toast("5 minutes left");
    }
  };
  const ask = (x, blank) => {
    const fl = x.nFlag();
    return {
      html: `<h3>Finish the test?</h3>
        <p>You have answered <b>${x.nAns()}</b> of ${N} questions.${blank ? ` <b>${blank}</b> unanswered (scored as incorrect — there is no penalty for guessing).` : ""}${fl ? ` <b>${fl}</b> marked for review.` : ""}</p>
        <p class="muted">Time left: ${fmt(x.left())}. After finishing you cannot change your answers.</p>`,
      back: ["Go to first unanswered", "Return to the test"],
      finish: "Finish test",
    };
  };
  const record = (x) => {
    const s = x.s,
      g = grade(T, s);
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
  };

  // ---- results
  const resultsHtml = (x) => {
    const s = x.s,
      g = grade(T, s);
    const used = Math.round((s.tf - s.t0) / 60000);
    const pc = (y) => (y[1] ? Math.round((100 * y[0]) / y[1]) : 0);
    const bar = (name, y, cls) =>
      `<div class="pt-row"><span>${esc(name)}</span><b>${y[0]}/${y[1]}</b><div class="pt-track"><i class="${cls || ""}" style="width:${pc(y)}%"></i></div></div>`;
    const qa = [g.per.QM[0] + g.per.AT[0], g.per.QM[1] + g.per.AT[1]];
    const cell = (q, j) => {
      const c = s.a[q.id],
        cls = c === undefined ? "nil" : c === q.correct ? "ok" : "bad";
      return `<button data-j="${j}" class="${cls}${s.f[q.id] ? " f" : ""}" title="Question ${j + 1}"><span>${j + 1}</span><b>${c === undefined ? "–" : LET[c]}</b></button>`;
    };
    return `${s.timeUp ? `<div class="card pt-warn">⏱ Time ran out — the test was submitted automatically.</div>` : ""}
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
  };
  const onResults = (x) => {
    $("#ptList").addEventListener("click", () => G.go({ view: "tests" }));
    $("#ptAgain").addEventListener("click", () =>
      modal(
        `<h3>Retake this test?</h3><p>Your current answers will be cleared. Your score is kept in the list of previous attempts.</p>`,
        [{ label: "Cancel", ghost: true }, { label: "Retake", on: () => x.reset(null) }],
      ),
    );
  };

  // ---- solutions
  const solutionHtml = (x, k, q, ch, { L, pos, prev, next }) => {
    const verdict =
      ch === undefined
        ? `<div class="verdict bad">Omitted · correct answer: ${LET[q.correct]}</div>`
        : ch === q.correct
          ? `<div class="verdict ok">✓ Correct — your answer: ${LET[ch]}</div>`
          : `<div class="verdict bad">✗ Your answer: ${LET[ch]} · correct answer: ${LET[q.correct]}</div>`;
    const why = Object.keys(q.why)
      .sort()
      .map((y) => `<li><b>(${y})${y === LET[ch] ? " · your answer" : ""}</b> ${R(q.why[y])}</li>`)
      .join("");
    return `<div class="pt-bar"><button class="btn ghost pt-sm" id="ptRes">‹ Results</button>
          <span class="pt-cnt">${x.rf === "wrong" ? `Incorrect/omitted ${pos + 1} of ${L.length}` : `Question ${k + 1} of ${N}`}</span></div>
        <section class="card pt-q"><div class="pt-qh"><span>Question <b>${k + 1}</b> · ${esc(TOPN[q.topic] || "")}</span><span class="chip ${q.level}">${q.level}</span></div>
          ${q.lead ? `<div class="pt-lead">${R(q.lead)}</div>` : ""}
          <div class="pt-stem">${R(q.stem)}</div>${fig(id, q)}
          <div class="opts">${q.options.map((o, j) => `<button class="opt ${j === q.correct ? "ok" : j === ch ? "bad" : ""}" disabled><span class="l">${LET[j]}</span><span class="ot">${R(o)}</span>${j === q.correct ? `<span class="pt-tag ok">correct</span>` : j === ch ? `<span class="pt-tag bad">yours</span>` : ""}</button>`).join("")}</div>
          ${verdict}
          <h3>Solution</h3><ol class="pt-steps">${q.steps.map((y) => `<li>${R(y)}</li>`).join("")}</ol>
          ${q.key.map((y) => `<div class="rule">${R(y)}</div>`).join("")}
          <div class="pt-fast"><b>⚡ Fast approach</b><div>${R(q.fast)}</div></div>
          <div class="distr"><b>Why the other choices are wrong</b><ul>${why}</ul></div>
          <div class="pt-nav"><button class="btn ghost" id="rvPrev" ${prev === undefined ? "disabled" : ""}>‹ Previous</button>
            <button class="btn ${next === undefined ? "ghost" : ""}" id="rvNext">${next === undefined ? "Results ›" : "Next ›"}</button></div></section>`;
  };
  const onSolution = (x, k, prev) =>
    setKeys((e) => {
      if ($("#ptModal")) return;
      if (e.key === "ArrowRight") $("#rvNext").click();
      else if (e.key === "ArrowLeft" && prev !== undefined) $("#rvPrev").click();
    });

  run = G.timedTest({
    Q: T.questions,
    total: T.minutes * 60000,
    load: () => load(id),
    save: (s) => save(id, s),
    fmt,
    low: 5 * 60000,
    stick: true,
    alive: () => G.state.view === "ptest",
    ids: {
      tm: "ptTm",
      fin: "ptFin",
      prev: "ptPrev",
      next: "ptNext",
      flag: "ptFlag",
      res: "ptRes",
      sol: "ptSol",
      wrong: "ptSolWrong",
    },
    grid: ".pt-grid button",
    cells: ".pt-ans button",
    html: { start: startHtml, exam: examHtml, results: resultsHtml, solution: solutionHtml },
    ask,
    onStart,
    onExam,
    onTick,
    onStop: () => setKeys(null),
    record,
    onResults,
    onSolution,
  });
  run.run();
}
