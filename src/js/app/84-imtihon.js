/* Imtihon rejimi: boshlash kartasi, savollar, yakunlash, natijalar, yechimlarni ko'rish. */

function exam(id, Q) {
  const key = `${id}:exam`;
  const ex = store.get(key, { mode: null, a: {}, f: {}, i: 0 });
  ex.a = ex.a || {};
  ex.f = ex.f || {};
  ex.i = ex.i || 0;
  const save = () => store.set(key, ex);
  const tt = (k) => esc(t(XT[k]));
  const total = EXAM_MIN * 60000;
  const left = () => Math.max(0, ex.t0 + total - Date.now());
  const fmt = (ms) => {
    const s = Math.ceil(ms / 1000),
      h = Math.floor(s / 3600),
      m = Math.floor((s % 3600) / 60),
      x = s % 60;
    return `${h}:${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")}`;
  };
  const nAns = () => Q.filter((q) => ex.a[q.id] !== undefined).length;
  stopExamTimer();

  const startCard = () => {
    const going = ex.mode === "exam" && ex.t0 && !ex.fin;
    view.innerHTML = `<section class="card"><h2>${tt("title")}</h2><p class="muted">${tt("intro")}</p>
        <button class="btn wide exmode" id="mExam"><b>⏱ ${going ? tt("cont") : tt("exam")}</b><span>${tt("examSub")}</span></button>
        <button class="btn ghost wide exmode" id="mPractice"><b>📘 ${tt("practice")}</b><span>${tt("practiceSub")}</span></button></section>`;
    $("#mExam").addEventListener("click", () => {
      if (!going) {
        ex.mode = "exam";
        ex.t0 = Date.now();
        ex.a = {};
        ex.f = {};
        ex.i = 0;
        ex.fin = false;
        save();
      }
      paint();
      window.scrollTo(0, 0);
    });
    $("#mPractice").addEventListener("click", () => {
      ex.mode = "practice";
      save();
      quiz(id);
      window.scrollTo(0, 0);
    });
    if (drawn++) window.GRE.emit("render", state);
  };

  const tick = () => {
    const el = document.getElementById("exTm");
    if (!el) {
      stopExamTimer();
      return;
    }
    const l = left();
    el.textContent = fmt(l);
    el.classList.toggle("low", l < 10 * 60000);
    if (l <= 0) {
      stopExamTimer();
      finish(true);
    }
  };

  const paint = () => {
    if (left() <= 0) return finish(true);
    const k = Math.min(Math.max(ex.i, 0), Q.length - 1),
      q = Q[k],
      a = sid(q.id),
      ch = ex.a[q.id];
    const grid = Q.map(
      (x, j) =>
        `<button data-j="${j}" class="${ex.a[x.id] !== undefined ? "a" : ""} ${ex.f[x.id] ? "f" : ""} ${j === k ? "cur" : ""}">${j + 1}</button>`,
    ).join("");
    view.innerHTML = `<div class="exbar"><span class="tm" id="exTm">${fmt(left())}</span>
          <span class="muted">${nAns()}/${Q.length} ${tt("answered")}</span>
          <button class="btn" id="exFin">${tt("finish")}</button></div>
        <section class="card" data-a="${a}"><div class="muted">${esc(t(T.question))} ${k + 1} / ${Q.length}${ex.f[q.id] ? " · 🚩" : ""}</div>
          ${A(bi({ uz: q.question_uz, ru: q.question_ru, en: q.question_en }, "p"), a + "s")}
          ${q.figure ? `<img class="fig" data-a="${a}f" src="${base(id)}${q.figure}?v=${VER}" alt="${q.id}">` : ""}
          <div class="opts">${q.options.map((o, j) => `<button class="opt ${ch === j ? "sel" : ""}" data-k="${j}"><span class="l">${LETTERS[j]}</span><span class="ot">${bi(biLoc(o.replace(/^\([A-E]\)\s*/, "")), "span")}</span></button>`).join("")}</div>
          <div class="exnav"><button class="btn ghost" id="exPrev" ${k === 0 ? "disabled" : ""}>${tt("prev")}</button>
            <button class="btn ghost" id="exFlag">🚩 ${ex.f[q.id] ? tt("unflag") : tt("flag")}</button>
            <button class="btn ghost" id="exNext" ${k === Q.length - 1 ? "disabled" : ""}>${tt("next")}</button></div>
        </section><section class="card"><div class="exgrid">${grid}</div></section>`;
    zoomable(view);
    const go_ = (j) => {
      ex.i = j;
      save();
      paint();
      window.scrollTo(0, 0);
    };
    view.querySelectorAll(".opt").forEach((b) =>
      b.addEventListener("click", () => {
        const j = +b.dataset.k;
        if (ex.a[q.id] === j) delete ex.a[q.id];
        else ex.a[q.id] = j;
        save();
        paint();
      }),
    );
    $("#exPrev").addEventListener("click", () => go_(k - 1));
    $("#exNext").addEventListener("click", () => go_(k + 1));
    $("#exFlag").addEventListener("click", () => {
      if (ex.f[q.id]) delete ex.f[q.id];
      else ex.f[q.id] = 1;
      save();
      paint();
    });
    view.querySelectorAll(".exgrid button").forEach((b) => b.addEventListener("click", () => go_(+b.dataset.j)));
    const fb = $("#exFin");
    fb.addEventListener("click", () => {
      if (fb.dataset.sure) return finish(false);
      fb.dataset.sure = "1";
      fb.textContent = t(XT.sure) + ` (${Q.length - nAns()} ${t(XT.blank)})`;
      setTimeout(() => {
        if (fb.isConnected) {
          delete fb.dataset.sure;
          fb.textContent = t(XT.finish);
        }
      }, 4000);
    });
    stopExamTimer();
    examTimer = setInterval(tick, 1000);
    if (drawn++) window.GRE.emit("render", state);
  };

  const finish = (timeUp) => {
    stopExamTimer();
    if (!ex.fin) {
      ex.fin = true;
      ex.tf = Math.min(Date.now(), ex.t0 + total);
      ex.timeUp = !!timeUp;
      save();
      // progress.js: har bir javob «birinchi javob» sifatida
      Q.forEach((q, j) => {
        const c = ex.a[q.id];
        if (c !== undefined) window.GRE.emit("answer", id, j, c, c === q.correct, Q.length);
      });
    }
    results();
    window.scrollTo(0, 0);
  };

  const results = () => {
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
    const pc = (x) => (x[1] ? Math.round((100 * x[0]) / x[1]) : 0);
    const qa = [per.QM[0] + per.AT[0], per.QM[1] + per.AT[1]];
    const row = (name, x, col) => `<div class="extop"><span>${esc(name)}</span><b>${x[0]}/${x[1]} · ${pc(x)}%</b>
          <div class="bar"><i style="width:${pc(x)}%;background:${col}"></i></div></div>`;
    const used = Math.round(((ex.tf || Date.now()) - ex.t0) / 60000);
    view.innerHTML = `<section class="card score">${ex.timeUp ? `<div class="verdict bad">${tt("timeUp")}</div>` : ""}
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
    view.querySelectorAll(".exgrid button").forEach((b) => b.addEventListener("click", () => review(+b.dataset.j)));
    const ag = $("#exAgain");
    ag.addEventListener("click", () => {
      if (ag.dataset.sure) {
        ex.mode = null;
        ex.fin = false;
        ex.t0 = 0;
        ex.a = {};
        ex.f = {};
        ex.i = 0;
        save();
        startCard();
        return;
      }
      ag.dataset.sure = "1";
      ag.textContent = "↺ " + t(XT.again) + "?";
    });
    if (drawn++) window.GRE.emit("render", state);
  };

  const review = (k) => {
    const q = Q[k],
      a = sid(q.id),
      ch = ex.a[q.id];
    const dist = q.distractors
      ? Object.keys(q.distractors)
          .map(
            (L) =>
              `<li data-a="${a}d${L}"><b>(${L})</b> ${bi({ uz: q.distractors[L], ru: (q.distractors_ru || {})[L], en: (q.distractors_en || {})[L] }, "span")}</li>`,
          )
          .join("")
      : "";
    view.innerHTML = `<p><button class="btn ghost wide" id="exRes">‹ ${tt("toRes")}</button></p>
        <section class="card" data-a="${a}"><div class="muted">${esc(t(T.question))} ${k + 1} / ${Q.length} · ${esc(t(TOPN[q.topic] || {}))}</div>
          ${A(bi({ uz: q.question_uz, ru: q.question_ru, en: q.question_en }, "p"), a + "s")}
          ${q.figure ? `<img class="fig" data-a="${a}f" src="${base(id)}${q.figure}?v=${VER}" alt="${q.id}">` : ""}
          <div class="opts">${q.options.map((o, j) => `<button class="opt ${j === q.correct ? "ok" : j === ch ? "bad" : ""}" data-k="${j}" disabled><span class="l">${LETTERS[j]}</span><span class="ot">${bi(biLoc(o.replace(/^\([A-E]\)\s*/, "")), "span")}</span></button>`).join("")}</div>
          <div class="sol"><div class="verdict ${ch === q.correct ? "ok" : "bad"}">${ch === undefined ? `${tt("yours")} — · ${esc(t(T.rightIs))} ${LETTERS[q.correct]}` : ch === q.correct ? esc(t(T.correct)) : `${tt("yours")} ${LETTERS[ch]} · ${esc(t(T.rightIs))} ${LETTERS[q.correct]}`}</div>
            ${steps(q.full_solution, "ul", q.rules, a)}
            ${dist ? `<div class="distr"><b>${esc(t(T.distr))}:</b><ul>${dist}</ul></div>` : ""}</div>
          <div class="exnav"><button class="btn ghost" id="rvPrev" ${k === 0 ? "disabled" : ""}>${tt("prev")}</button>
            <button class="btn ghost" id="rvNext" ${k === Q.length - 1 ? "disabled" : ""}>${tt("next")}</button></div></section>`;
    zoomable(view);
    $("#exRes").addEventListener("click", () => {
      results();
      window.scrollTo(0, 0);
    });
    $("#rvPrev").addEventListener("click", () => {
      review(k - 1);
      window.scrollTo(0, 0);
    });
    $("#rvNext").addEventListener("click", () => {
      review(k + 1);
      window.scrollTo(0, 0);
    });
    if (drawn++) window.GRE.emit("render", state);
  };

  let drawn = 0;
  if (ex.fin) results();
  else if (ex.mode === "exam" && ex.t0) {
    if (left() <= 0) finish(true);
    else paint();
  } else startCard();
}
