/* Sinov testi sahifasi: boshlash, savollar, yakunlash, natija, yechimlar.
 * Mantiq (taymer, o'tish, javoblar, yakunlash, yechimlar) — app.js G.timedTest (83-taymerli-test.js);
 * bu yerda sahifalar, matnlar va sinov testiga xos qismlar (darslar bo'yicha natija, darsga o'tish). */

async function view() {
  stop();
  const id = (G.state.sid || "S01").toUpperCase();
  const K = isK(id),
    W = TX[lng()],
    sinf = (/^K(\d+)/.exec(id) || [])[1],
    no = parseInt(id.split(/[SN]/).pop(), 10) || "";
  if (K) G.header(
      X({ uz: `${sinf}-SINF · NAZORAT TESTI`, ru: `${sinf} КЛАСС · КОНТРОЛЬНЫЙ ТЕСТ`, en: `GRADE ${sinf} · CHAPTER TEST` }),
      X({ uz: `${no}-nazorat testi`, ru: `Тест ${no}`, en: `Chapter test ${no}` }),
    );
  else G.header("MAKTAB FIZIKASI · SINOV", `${no}-sinov testi`);
  const home = K ? { view: "module", mod: "M10", sub: sinf } : { view: "module", mod: "M9" };
  let T, idx;
  try {
    [T, idx] = await Promise.all([G.getJSON(`sinov/${id}/test.json`), G.getJSON("darslar/index.json")]);
  } catch {
    G.view.innerHTML = `<div class="card err">${W.err}</div>`;
    return;
  }
  if (G.state.view !== "sinov" || (G.state.sid || "S01").toUpperCase() !== id) return;
  const Q = T.questions,
    N = Q.length;
  const name = (l) => X((idx.find((x) => x.id === l) || {}).title) || l;
  const fig = (q) =>
    q.figure ? `<img class="fig" src="sinov/${id}/${q.figure}?v=${G.RVER}" alt="${q.id} ${W.fig}">` : "";

  // takrorlash lug'ati (T.terms — sinf nazorat testlarida): boshlash va natija sahifalarida
  const o2 = lng() === "uz" ? "ru" : "uz"; // ikkinchi til: uz ostida ru, ru va en ostida uz
  const termsHtml = () =>
    T.terms
      ? `<details class="card sn-terms"><summary>${W.terms(T.terms.length)}</summary><p class="muted">${W.termsP}</p><dl>${T.terms
          .map((g) => `<dt>${esc(X(g))} <small>${esc(g[o2])}</small></dt><dd>${R(g.def)}${g.formula ? `<div class="sn-tf">${R(`$${g.formula}$`)}</div>` : ""}</dd>`)
          .join("")}</dl></details>`
      : "";

  // ---- boshlash
  const startHtml = () => {
    const hist = G.store.get(hkey(id), []);
    return `<section class="card pt-start"><h2>${esc(X(T.title))}</h2>
        <div class="pt-meta"><span><b>${N}</b> ${W.q}</span><span><b>${T.minutes}</b> ${W.min}</span><span><b>4</b> ${W.opts}</span></div>
        <p>${W.mix(Q.filter((q) => q.kind === "nazariya").length, Q.filter((q) => q.kind !== "nazariya").length, Q.some((q) => q.level === "easy") ? W.lv3 : W.lv2)}</p>
        <ul class="pt-ul">${T.lessons.map((l) => `<li>${esc(name(l))}</li>`).join("")}</ul>
        <ul class="pt-ul">${W.rules.map((y) => `<li>${y}</li>`).join("")}${K ? `<li>${W.grades}</li>` : ""}</ul>
        ${T.note ? `<p class="muted">${R(T.note)}</p>` : ""}
        <button class="btn wide pt-big" id="snStart">${W.start}</button></section>
        ${termsHtml()}
        ${
          hist.length
            ? `<section class="card"><h3 style="margin-top:0">${W.tries}</h3><table class="pt-hist"><tr>${W.th.map((y) => `<th>${y}</th>`).join("")}</tr>${hist
                .slice()
                .reverse()
                .map(
                  (h) =>
                    `<tr><td>${date(h.d)}</td><td>${h.ok}/${h.n}</td><td>${pct([h.ok, h.n])}%</td><td>${h.used} ${W.m}</td></tr>`,
                )
                .join("")}</table></section>`
            : ""
        }`;
  };
  const onStart = (x) =>
    $("#snStart").addEventListener("click", () => x.begin({ t0: Date.now(), a: {}, f: {}, i: 0 }));

  // ---- savollar
  const examHtml = (x, k, q, ch) => {
    const s = x.s;
    return `<div class="pt-bar"><span class="pt-tm" id="snTm">${fmt(x.left())}</span><span class="pt-cnt"><b>${x.nAns()}</b>/${N} ${W.ans}</span>
          <button class="btn pt-sm" id="snFin">${W.fin}</button></div>
        <section class="card pt-q"><div class="pt-qh"><span>${W.nth(k + 1, N)}</span>${s.f[q.id] ? `<span class="pt-flag">${W.flagged}</span>` : ""}</div>
          <div class="pt-stem">${R(q.stem)}</div>${fig(q)}
          <div class="opts">${q.options.map((o, j) => `<button class="opt ${ch === j ? "sel" : ""}" data-k="${j}"><span class="l">${LET[j]}</span><span class="ot">${R(o)}</span></button>`).join("")}</div>
          <div class="pt-nav"><button class="btn ghost" id="snPrev" ${k ? "" : "disabled"}>${W.prev}</button>
            <button class="btn ghost ${s.f[q.id] ? "on" : ""}" id="snFlag">🚩</button>
            <button class="btn" id="snNext">${k === N - 1 ? W.last : W.next}</button></div></section>
        ${T.note ? `<details class="card sn-note"><summary>${W.consts}</summary><p>${R(T.note)}</p></details>` : ""}
        <section class="card"><div class="pt-legend"><span><i class="a"></i>${W.leg[0]}</span><span><i></i>${W.leg[1]}</span><span><i class="f"></i>${W.leg[2]}</span></div>
          <div class="pt-grid">${Q.map((y, j) => `<button data-j="${j}" class="${s.a[y.id] !== undefined ? "a" : ""} ${s.f[y.id] ? "f" : ""} ${j === k ? "cur" : ""}">${j + 1}</button>`).join("")}</div></section>`;
  };
  const ask = (x, blank) => ({
    html: `<h3>${W.askH}</h3><p>${W.askP(N, x.nAns(), blank)}</p><p class="muted">${W.askT(fmt(x.left()))}</p>`,
    back: W.back,
    finish: W.fin,
  });
  const record = (x) => {
    const s = x.s;
    const h = G.store.get(hkey(id), []);
    h.push({
      d: s.tf,
      ok: Q.filter((q) => s.a[q.id] === q.correct).length,
      n: N,
      used: Math.max(1, Math.round((s.tf - s.t0) / 60000)),
    });
    G.store.set(hkey(id), h.slice(-20));
    G.haptic("success");
  };

  // ---- natija
  const resultsHtml = (x) => {
    const s = x.s;
    const per = {};
    T.lessons.forEach((l) => {
      per[l] = [0, 0];
    });
    let ok = 0,
      nil = 0;
    Q.forEach((q) => {
      const c = s.a[q.id];
      per[q.lesson][1]++;
      if (c === undefined) nil++;
      else if (c === q.correct) {
        ok++;
        per[q.lesson][0]++;
      }
    });
    const kind = (naz) => {
      const L = Q.filter((q) => (q.kind === "nazariya") === naz);
      return `${L.filter((q) => s.a[q.id] === q.correct).length}/${L.length}`;
    };
    const bad = N - ok - nil,
      p = pct([ok, N]);
    const lim = K ? [86, 71, 55] : [85, 70, 50],
      lv = lim.findIndex((y) => p >= y),
      verdict = W.verdict[lv < 0 ? 3 : lv],
      grade = lv < 0 ? 2 : 5 - lv; // taxminiy baho — faqat sinf nazorat testlarida
    return `${s.timeUp ? `<div class="card pt-warn">${W.timeUp}</div>` : ""}
        <section class="card pt-score"><div class="muted">${W.res}</div><div class="pt-raw">${ok}<small>/${N}</small></div>
          <div class="pt-three"><span class="ok"><b>${ok}</b>${W.three[0]}</span><span class="bad"><b>${bad}</b>${W.three[1]}</span><span><b>${nil}</b>${W.three[2]}</span></div>
          <div class="pt-scale"><span>${W.okAns}</span><b>${p}%</b></div>${K ? `<div class="pt-scale sn-grade"><span>${W.grade}</span><b>${grade}</b></div>` : ""}
          <p class="muted">${W.kinds(kind(true), kind(false))}</p><p>${verdict}</p></section>
        <section class="card"><h2>${W.yours}</h2><div class="muted">${W.yoursP}</div>
          <div class="pt-legend"><span><i class="ok"></i>${W.leg2[0]}</span><span><i class="bad"></i>${W.leg2[1]}</span><span><i class="nil"></i>${W.leg2[2]}</span></div>
          <div class="pt-ans">${Q.map((q, j) => {
            const c = s.a[q.id];
            return `<button data-j="${j}" class="${c === undefined ? "nil" : c === q.correct ? "ok" : "bad"}"><span>${j + 1}</span><b>${c === undefined ? "–" : LET[c]}</b></button>`;
          }).join("")}</div>
          <button class="btn wide pt-big" id="snSol">${W.sol}</button>
          ${ok < N ? `<button class="btn ghost wide" id="snBad">${W.wrong(N - ok)}</button>` : ""}</section>
        <section class="card"><h2>${W.byT}</h2><div class="muted">${W.byP}</div>
          ${T.lessons
            .map(
              (
                l,
              ) => `<button class="sn-les" data-l="${l}"><div class="pt-row"><span>${esc(name(l))}</span><b>${per[l][0]}/${per[l][1]}</b>
            <div class="pt-track"><i class="${pct(per[l]) >= 60 ? "g" : "o"}" style="width:${pct(per[l])}%"></i></div></div></button>`,
            )
            .join("")}</section>
        ${termsHtml()}
        <section class="card"><button class="btn ghost wide" id="snAgain">${W.again}</button>
          <button class="btn ghost wide" id="snMod" style="margin-top:8px">${W.list}</button></section>`;
  };
  const onResults = (x) => {
    G.view
      .querySelectorAll(".sn-les")
      .forEach((b) =>
        b.addEventListener("click", () =>
          G.go({ view: "lesson", id: b.dataset.l, tab: "nazariya", mod: home.mod, joy: null }),
        ),
      );
    $("#snMod").addEventListener("click", () => G.go(home));
    $("#snAgain").addEventListener("click", () =>
      modal(
        `<h3>${W.againH}</h3><p>${W.againP}</p>`,
        [{ label: W.cancel, ghost: true }, { label: W.againB, on: () => x.reset(null) }],
      ),
    );
  };

  // ---- yechimlar
  const solutionHtml = (x, k, q, ch, { L, pos, prev, next }) => {
    const v =
      ch === undefined
        ? `<div class="verdict bad">${W.vNil(LET[q.correct])}</div>`
        : ch === q.correct
          ? `<div class="verdict ok">${W.vOk}</div>`
          : `<div class="verdict bad">${W.vBad(LET[ch], LET[q.correct])}</div>`;
    return `<div class="pt-bar"><button class="btn ghost pt-sm" id="snRes">${W.toRes}</button><span class="pt-cnt">${pos + 1} / ${L.length}</span></div>
        <section class="card pt-q"><div class="pt-qh"><span>${W.nthL(k + 1)} · ${esc(name(q.lesson))}</span><span class="chip ${q.level}">${q.kind === "nazariya" ? W.theory + " · " : ""}${W.LEVEL[q.level]}</span></div>
          <div class="pt-stem">${R(q.stem)}</div>${fig(q)}
          <div class="opts">${q.options.map((o, j) => `<button class="opt ${j === q.correct ? "ok" : j === ch ? "bad" : ""}" disabled><span class="l">${LET[j]}</span><span class="ot">${R(o)}</span></button>`).join("")}</div>
          ${v}${q.nega ? `<div class="sn-nega"><h3>${W.why}</h3><p><b>${LET[q.correct]}</b> — ${R(q.nega)}</p></div>` : ""}
          ${q.steps.length ? `<h3>${q.nega ? W.calc : W.steps}</h3><ol class="pt-steps">${q.steps.map((y) => `<li>${R(y)}</li>`).join("")}</ol>` : ""}
          ${q.rule ? `<div class="rule">${R(q.rule)}</div>` : ""}
          <div class="distr"><b>${W.distr}</b><ul>${Object.keys(q.why)
            .sort()
            .map((y) => `<li><b>(${y})</b> ${R(q.why[y])}</li>`)
            .join("")}</ul></div>
          <div class="pt-nav"><button class="btn ghost" id="rvPrev" ${prev === undefined ? "disabled" : ""}>${W.prev}</button>
            <button class="btn" id="rvNext">${next === undefined ? W.resB : W.next}</button></div></section>`;
  };

  run = G.timedTest({
    Q,
    total: T.minutes * 60000,
    load: () => G.store.get(key(id), null),
    save: (s) => G.store.set(key(id), s),
    fmt,
    low: 5 * 60000,
    stick: true,
    alive: () => G.state.view === "sinov",
    ids: {
      tm: "snTm",
      fin: "snFin",
      prev: "snPrev",
      next: "snNext",
      flag: "snFlag",
      res: "snRes",
      sol: "snSol",
      wrong: "snBad",
    },
    grid: ".pt-grid button",
    cells: ".pt-ans button",
    html: { start: startHtml, exam: examHtml, results: resultsHtml, solution: solutionHtml },
    ask,
    onStart,
    record,
    onResults,
  });
  run.run();
}

// modul sahifasida sinov natijasi (eng yaxshisi)
G.on("view", (st) => {
  if (st.view !== "sinov") {
    stop();
    const m = $("#ptModal");
    if (m && st.view !== "ptest") m.remove();
  }
  if (st.view === "module")
    G.view.querySelectorAll("button.sinov[data-sid]").forEach((b) => {
      const h = G.store.get(hkey(b.dataset.sid), []);
      if (!h.length || $(".sn-best", b)) return;
      const best = h.reduce((m, x) => (x.ok > m.ok ? x : m), h[0]);
      $(".lhead", b).insertAdjacentHTML("beforeend", `<span class="chip ok sn-best">${best.ok}/${best.n}</span>`);
    });
});
