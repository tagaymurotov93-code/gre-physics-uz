/* Dars: test bo'limi — bittadan savol, darhol tekshirish, natija. */

// «… to'g'ri? 1) … 2) …» — fikrlar alohida qatordan (dizayn v2). Faqat tinish belgisidan keyingi «N) » —
// formulalar ichidagi qavslarga tegmaydi; fikr belgisi kamida ikkita bo'lsa ishlaydi.
const stmtBreaks = (html) =>
  (html.match(/[.?!:;]\s+[1-9]\)\s/g) || []).length >= 2
    ? html.replace(/([.?!:;])\s+([1-9]\)\s)/g, '$1<br><span class="stmt">$2</span>')
    : html;

// `why` izohi bor darslar (6-sinf, 7-sinf…): javobdan keyin — to'g'ri javob matni; xato bo'lsa, tanlangan variant nega noto'g'riligi ham
function quizWhy(q, chosen) {
  const opt = (k) => bi(biLoc(q.options[k].replace(/^\([A-E]\)\s*/, "")), "span");
  const L = LETTERS[chosen];
  const bad = chosen !== q.correct;
  return `<div class="qwhy ${bad ? "bad" : "ok"}">
      <div><b>${esc(t(T.rightIs))} ${LETTERS[q.correct]}</b> — ${opt(q.correct)}</div>
      ${bad && q.distractors && q.distractors[L] ? `<div><b>${esc(t(AT.yourOpt))} ${L}</b> — ${bi({ uz: q.distractors[L], ru: (q.distractors_ru || {})[L], en: (q.distractors_en || {})[L] }, "span")}</div>` : ""}
      ${q.why ? `<div class="qw"><b>${esc(t(AT.why))}</b> ${bi(q.why, "span")}</div>` : ""}</div>
      <div class="muted qsteps">${esc(t(AT.stepsT))}:</div>`;
}

// ---- test: bittadan savol, darhol tekshirish, natija
async function quiz(id) {
  const live = fresh();
  const Q = await getJSON(`${base(id)}quiz.json`);
  if (!live()) return;
  const key = `${id}:quiz`;
  const st = store.get(key, { i: 0, a: {} });
  const qObj = (q) => ({ uz: q.question_uz, ru: q.question_ru, en: q.question_en });
  // deep link test savoliga olib kelsa — o'sha savol yechimi bilan "ko'rib chiqish" rejimida ochiladi (javob yozilmaydi)
  let peek = null;
  const jm = state.joy && state.joy.match(/^Q\d+/);
  if (jm) {
    const k = Q.findIndex((q) => sid(q.id) === jm[0]);
    if (k >= 0) {
      st.i = k;
      peek = Q[k].id;
    }
  }
  window.GRE.emit("quizload", id, Q, st);
  // sinov testi (≥50 savol, mavzu belgilari bilan): imtihon rejimi alohida (exam), mashq rejimi — quyidagi oddiy oqim
  const isExam = Q.length >= 50 && Q.some((q) => q.topic);
  stopExamTimer();
  if (isExam && !peek && store.get(`${id}:exam`, {}).mode !== "practice") return exam(id, Q);

  const paint = () => {
    if (st.i >= Q.length) return results();
    const q = Q[st.i];
    const a = sid(q.id);
    const chosen = st.a[q.id];
    const done = chosen !== undefined || peek === q.id;
    const pct = Math.round((100 * st.i) / Q.length);
    if (peek === q.id && chosen === undefined) window.GRE.emit("peek", id, st.i, Q.length);
    lineSet(Q.filter((x) => st.a[x.id] !== undefined).length, Q.length);
    const dist = q.distractors
      ? Object.keys(q.distractors)
          .map(
            (k) =>
              `<li data-a="${a}d${k}"><b>(${k})</b> ${bi({ uz: q.distractors[k], ru: (q.distractors_ru || {})[k], en: (q.distractors_en || {})[k] }, "span")}</li>`,
          )
          .join("")
      : "";
    view.innerHTML = `${isExam ? `<p><button class="btn ghost wide" id="toExam">⏱ ${esc(t(XT.backExam))}</button></p>` : ""}<div class="muted">${esc(t(T.question))} ${st.i + 1} / ${Q.length}${q.difficulty ? ` <span class="chip ${q.difficulty}">${esc(t(T.diff[q.difficulty]))}</span>` : ""}</div>
        <div class="progress"><i style="width:${pct}%"></i></div>
        <section class="card" data-a="${a}">${A(stmtBreaks(bi(qObj(q), "p")), a + "s")}
          ${q.figure ? `<img class="fig" data-a="${a}f" src="${base(id)}${q.figure}?v=${rvOf(id)}" alt="${q.id}">` : ""}
          <div class="opts">${q.options
            .map((o, k) => {
              const cls = done ? (k === q.correct ? "ok" : k === chosen ? "bad" : "") : "";
              return `<button class="opt ${cls}" data-k="${k}" data-a="${a}o${LETTERS[k]}" ${done ? "disabled" : ""}><span class="l">${LETTERS[k]}</span><span class="ot">${bi(biLoc(o.replace(/^\([A-E]\)\s*/, "")), "span")}</span></button>`;
            })
            .join("")}</div>
          ${
            done
              ? `<div class="sol">
            ${
              chosen === undefined
                ? `<div class="verdict ok">${esc(t(T.rightIs))} ${LETTERS[q.correct]}</div>`
                : `<div class="verdict ${chosen === q.correct ? "ok" : "bad"}">${chosen === q.correct ? esc(t(T.correct)) : `${esc(t(T.wrong))} ${LETTERS[q.correct]}`}</div>${q.why ? quizWhy(q, chosen) : ""}`
            }
            ${steps(q.full_solution, "ul", q.rules, a)}
            ${dist ? `<div class="distr"><b>${esc(t(T.distr))}:</b><ul>${dist}</ul></div>` : ""}
            <p><button class="btn wide" id="nx">${esc(t(st.i === Q.length - 1 ? T.results : T.next))}</button></p></div>`
              : ""
          }
        </section>`;
    zoomable(view);
    const te = $("#toExam");
    if (te)
      te.addEventListener("click", () => {
        const e = store.get(`${id}:exam`, {});
        e.mode = null;
        store.set(`${id}:exam`, e);
        quiz(id);
      });
    view.querySelectorAll(".opt:not([disabled])").forEach((b) =>
      b.addEventListener("click", () => {
        st.a[q.id] = +b.dataset.k;
        store.set(key, st);
        window.GRE.emit("answer", id, st.i, +b.dataset.k, +b.dataset.k === q.correct, Q.length);
        haptic(+b.dataset.k === q.correct ? "success" : "error");
        paint();
        // dizayn v2: natija va yechim boshi darhol ko'rinsin (pastki tablar ostida qolmasin)
        const vd = $(".sol .verdict");
        if (vd) {
          const r = vd.getBoundingClientRect();
          if (r.bottom > innerHeight - 96) {
            const still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
            window.scrollBy({ top: r.top - innerHeight * 0.3, behavior: still ? "auto" : "smooth" });
          }
        }
      }),
    );
    const nx = $("#nx");
    if (nx)
      nx.addEventListener("click", () => {
        st.i += 1;
        store.set(key, st);
        paint();
        window.scrollTo(0, 0);
      });
    if (drawn++) window.GRE.emit("render", state);
  };

  const results = () => {
    const ok = Q.filter((q) => st.a[q.id] === q.correct).length;
    lineSet(Q.filter((x) => st.a[x.id] !== undefined).length, Q.length);
    view.innerHTML = `<section class="card score">
          <div class="n">${ok} / ${Q.length}</div><div class="muted">${esc(t(T.of))}</div>
          <div class="dots">${Q.map((q, k) => `<span class="${st.a[q.id] === q.correct ? "ok" : "bad"}" data-k="${k}">${k + 1}</span>`).join("")}</div>
          <div class="muted">${esc(t(T.review))}</div>
          <p><button class="btn wide" id="rs">${esc(t(T.restart))}</button></p></section>`;
    view.querySelectorAll(".dots span").forEach((d) =>
      d.addEventListener("click", () => {
        st.i = +d.dataset.k;
        paint();
      }),
    );
    $("#rs").addEventListener("click", () => {
      st.i = 0;
      st.a = {};
      store.set(key, st);
      paint();
    });
    // tushunchalar bo'yicha natija (69-maqsad-natija.js); savol raqami bosilsa — o'sha savol
    goalCard(id, Q, st, (k) => {
      st.i = k;
      paint();
      window.scrollTo(0, 0);
    });
    if (drawn++) window.GRE.emit("render", state);
  };
  let drawn = 0;
  paint();
}
