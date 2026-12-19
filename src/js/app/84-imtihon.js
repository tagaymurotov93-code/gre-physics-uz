/* Imtihon rejimi: boshlash kartasi, savollar, yakunlash, natijalar, yechimlarni ko'rish.
 * Mantiq (taymer, o'tish, javoblar, yakunlash) — 83-taymerli-test.js; bu yerda sahifalar va dars testiga xos qismlar. */

function exam(id, Q) {
  const key = `${id}:exam`;
  const tt = (k) => esc(t(XT[k]));
  const fmt = (ms) => {
    const s = Math.ceil(ms / 1000),
      h = Math.floor(s / 3600),
      m = Math.floor((s % 3600) / 60),
      x = s % 60;
    return `${h}:${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")}`;
  };
  let drawn = 0;
  const rendered = () => {
    if (drawn++) window.GRE.emit("render", state); // izoh tugmalari qayta chizilgan sahifaga
  };
  stopExamTimer();

  // ---- boshlash kartasi: imtihon yoki mashq rejimi
  const startCard = (x) => {
    const ex = x.s,
      going = ex.mode === "exam" && ex.t0 && !ex.fin;
    return `<section class="card"><h2>${tt("title")}</h2><p class="muted">${tt("intro")}</p>
        <button class="btn wide exmode" id="mExam"><b>⏱ ${going ? tt("cont") : tt("exam")}</b><span>${tt("examSub")}</span></button>
        <button class="btn ghost wide exmode" id="mPractice"><b>📘 ${tt("practice")}</b><span>${tt("practiceSub")}</span></button></section>`;
  };
  const onStart = (x) => {
    const ex = x.s,
      going = ex.mode === "exam" && ex.t0 && !ex.fin;
    $("#mExam").addEventListener("click", () => {
      if (!going) x.begin(Object.assign(ex, { mode: "exam", t0: Date.now(), a: {}, f: {}, i: 0, fin: false }));
      else {
        x.exam();
        x.top();
      }
    });
    $("#mPractice").addEventListener("click", () => {
      ex.mode = "practice";
      x.save();
      quiz(id);
      window.scrollTo(0, 0);
    });
    rendered();
  };

  // ---- savol sahifasi
  const page = (x, k, q, ch) => {
    const ex = x.s,
      a = sid(q.id);
    const grid = Q.map(
      (y, j) =>
        `<button data-j="${j}" class="${ex.a[y.id] !== undefined ? "a" : ""} ${ex.f[y.id] ? "f" : ""} ${j === k ? "cur" : ""}">${j + 1}</button>`,
    ).join("");
    return `<div class="exbar"><span class="tm" id="exTm">${fmt(x.left())}</span>
          <span class="muted">${x.nAns()}/${Q.length} ${tt("answered")}</span>
          <button class="btn" id="exFin">${tt("finish")}</button></div>
        <section class="card" data-a="${a}"><div class="muted">${esc(t(T.question))} ${k + 1} / ${Q.length}${ex.f[q.id] ? " · 🚩" : ""}</div>
          ${A(bi({ uz: q.question_uz, ru: q.question_ru, en: q.question_en }, "p"), a + "s")}
          ${q.figure ? `<img class="fig" data-a="${a}f" src="${base(id)}${q.figure}?v=${rvOf(id)}" alt="${q.id}">` : ""}
          <div class="opts">${q.options.map((o, j) => `<button class="opt ${ch === j ? "sel" : ""}" data-k="${j}"><span class="l">${LETTERS[j]}</span><span class="ot">${bi(biLoc(o.replace(/^\([A-E]\)\s*/, "")), "span")}</span></button>`).join("")}</div>
          <div class="exnav"><button class="btn ghost" id="exPrev" ${k === 0 ? "disabled" : ""}>${tt("prev")}</button>
            <button class="btn ghost" id="exFlag">🚩 ${ex.f[q.id] ? tt("unflag") : tt("flag")}</button>
            <button class="btn ghost" id="exNext" ${k === Q.length - 1 ? "disabled" : ""}>${tt("next")}</button></div>
        </section><section class="card"><div class="exgrid">${grid}</div></section>`;
  };
  // «Yakunlash»: ikkinchi bosishda (4 soniya ichida) yakunlanadi
  const onFin = (x, fb) => {
    if (fb.dataset.sure) return x.finish(false);
    fb.dataset.sure = "1";
    fb.textContent = t(XT.sure) + ` (${Q.length - x.nAns()} ${t(XT.blank)})`;
    setTimeout(() => {
      if (fb.isConnected) {
        delete fb.dataset.sure;
        fb.textContent = t(XT.finish);
      }
    }, 4000);
  };

  // ---- natijalar
  const results = (x) => {
    const ex = x.s;
    const ok = Q.filter((q) => ex.a[q.id] === q.correct).length;
    const per = {};
    TOPORD.forEach((k) => {
      per[k] = [0, 0];
    });
    Q.forEach((q) => {
      const k = q.topic;
      if (!per[k]) per[k] = [0, 0];
      per[k][1]++;
      if (ex.a[q.id] === q.correct) per[k][0]++;
    });
    const pc = (y) => (y[1] ? Math.round((100 * y[0]) / y[1]) : 0);
    const qa = [per.QM[0] + per.AT[0], per.QM[1] + per.AT[1]];
    const row = (name, y, col) => `<div class="extop"><span>${esc(name)}</span><b>${y[0]}/${y[1]} · ${pc(y)}%</b>
          <div class="bar"><i style="width:${pc(y)}%;background:${col}"></i></div></div>`;
    const used = Math.round(((ex.tf || Date.now()) - ex.t0) / 60000);
    return `<section class="card score">${ex.timeUp ? `<div class="verdict bad">${tt("timeUp")}</div>` : ""}
          <div class="n">${ok} / ${Q.length}</div><div class="muted">${tt("raw")}</div>
          <div style="margin-top:10px">${tt("scaled")}</div><div class="exscale">≈ ${CONV[Math.min(ok, 70)]}</div>
          <div class="muted">${tt("scaledNote")}</div><div class="muted" style="margin-top:6px">${tt("used")}: ${used} min</div></section>
        <section class="card"><h3 style="margin-top:0">${tt("subs")}</h3>
          ${row(t(TOPN.CM), per.CM, "var(--primary)")}${row(t(TOPN.EM), per.EM, "var(--ok)")}${row(t(XT.qmat), qa, "#6a1b9a")}
          <h3>${tt("byTopic")}</h3>${TOPORD.map((k) => row(t(TOPN[k]), per[k], "var(--accent)")).join("")}</section>
        <section class="card"><div class="muted">${tt("tapQ")}</div>
          <div class="exgrid">${Q.map((q, j) => {
            const c = ex.a[q.id];
            return `<button data-j="${j}" class="${c === undefined ? "nil" : c === q.correct ? "ok" : "bad"}">${j + 1}</button>`;
          }).join("")}</div>
          <p><button class="btn ghost wide" id="exAgain">${tt("again")}</button></p></section>`;
  };
  const onResults = (x) => {
    const ag = $("#exAgain");
    ag.addEventListener("click", () => {
      if (ag.dataset.sure) {
        x.reset(Object.assign(x.s, { mode: null, fin: false, t0: 0, a: {}, f: {}, i: 0 }), false);
        return;
      }
      ag.dataset.sure = "1";
      ag.textContent = "↺ " + t(XT.again) + "?";
    });
    rendered();
  };

  // ---- bitta savolning yechimi
  const review = (x, k, q, ch) => {
    const a = sid(q.id);
    const dist = q.distractors
      ? Object.keys(q.distractors)
          .map(
            (L) =>
              `<li data-a="${a}d${L}"><b>(${L})</b> ${bi({ uz: q.distractors[L], ru: (q.distractors_ru || {})[L], en: (q.distractors_en || {})[L] }, "span")}</li>`,
          )
          .join("")
      : "";
    return `<p><button class="btn ghost wide" id="exRes">‹ ${tt("toRes")}</button></p>
        <section class="card" data-a="${a}"><div class="muted">${esc(t(T.question))} ${k + 1} / ${Q.length} · ${esc(t(TOPN[q.topic] || {}))}</div>
          ${A(bi({ uz: q.question_uz, ru: q.question_ru, en: q.question_en }, "p"), a + "s")}
          ${q.figure ? `<img class="fig" data-a="${a}f" src="${base(id)}${q.figure}?v=${rvOf(id)}" alt="${q.id}">` : ""}
          <div class="opts">${q.options.map((o, j) => `<button class="opt ${j === q.correct ? "ok" : j === ch ? "bad" : ""}" data-k="${j}" disabled><span class="l">${LETTERS[j]}</span><span class="ot">${bi(biLoc(o.replace(/^\([A-E]\)\s*/, "")), "span")}</span></button>`).join("")}</div>
          <div class="sol"><div class="verdict ${ch === q.correct ? "ok" : "bad"}">${ch === undefined ? `${tt("yours")} — · ${esc(t(T.rightIs))} ${LETTERS[q.correct]}` : ch === q.correct ? esc(t(T.correct)) : `${tt("yours")} ${LETTERS[ch]} · ${esc(t(T.rightIs))} ${LETTERS[q.correct]}`}</div>
            ${steps(q.full_solution, "ul", q.rules, a)}
            ${dist ? `<div class="distr"><b>${esc(t(T.distr))}:</b><ul>${dist}</ul></div>` : ""}</div>
          <div class="exnav"><button class="btn ghost" id="rvPrev" ${k === 0 ? "disabled" : ""}>${tt("prev")}</button>
            <button class="btn ghost" id="rvNext" ${k === Q.length - 1 ? "disabled" : ""}>${tt("next")}</button></div></section>`;
  };

  examRun = timedTest({
    Q,
    total: EXAM_MIN * 60000,
    load: () => {
      const ex = store.get(key, { mode: null, a: {}, f: {}, i: 0 });
      ex.a = ex.a || {};
      ex.f = ex.f || {};
      ex.i = ex.i || 0;
      return ex;
    },
    save: (ex) => store.set(key, ex),
    started: (ex) => ex.mode === "exam" && !!ex.t0,
    fmt,
    low: 10 * 60000,
    ids: { tm: "exTm", fin: "exFin", prev: "exPrev", next: "exNext", flag: "exFlag", res: "exRes" },
    grid: ".exgrid button",
    cells: ".exgrid button",
    html: { start: startCard, exam: page, results, solution: review },
    onStart,
    onExam: rendered,
    onFin,
    // progress.js: har bir javob «birinchi javob» sifatida
    record: (x) =>
      Q.forEach((q, j) => {
        const c = x.s.a[q.id];
        if (c !== undefined) window.GRE.emit("answer", id, j, c, c === q.correct, Q.length);
      }),
    onResults,
    onSolution: rendered,
  });
  examRun.run();
}
