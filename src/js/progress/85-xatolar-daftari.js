/* Xatolar daftari: xato qilingan testlarni qayta yechish. */

let review = null; // { list, k, fixed }
G.addView(
  "xatolar",
  async () => {
    const live = G.fresh();
    await meta();
    if (!live()) return;
    const v = G.view;
    G.header(t(T.profile).toUpperCase(), t(T.mist));
    if (!review) review = { list: mistakes(), k: 0, fixed: 0 };
    const R = review;
    if (R.k >= R.list.length) {
      v.innerHTML = `<section class="card score"><div class="n">${R.fixed} / ${R.list.length}</div>
        <div class="muted">${esc(tf(T.mistEnd, R.fixed, R.list.length))}</div>
        <p><button class="btn wide" id="pgBackP">${esc(t(T.toProfile))}</button></p></section>`;
      $("#pgBackP").addEventListener("click", () => {
        review = null;
        G.go({ view: "profil" });
      });
      return;
    }
    const it = R.list[R.k];
    const Q = await G.getJSON(`${G.base(it.id)}quiz.json`);
    if (!live()) return;
    const q = Q[it.i];
    if (!q) {
      R.k++;
      return G.render();
    }
    const a = G.sid(q.id);
    const qObj = { uz: q.question_uz, ru: q.question_ru, en: q.question_en };
    let chosen;
    const paint = () => {
      const done = chosen !== undefined;
      v.innerHTML = `<div class="muted">${esc(tf(T.mistItem, R.k + 1, R.list.length))} · <span class="code">${esc(it.id)} ${esc(a)}</span></div>
        <div class="progress"><i style="width:${pct(R.k / R.list.length)}%"></i></div>
        <section class="card">${G.bi(qObj, "p")}
          ${q.figure ? `<img class="fig" src="${G.base(it.id)}${q.figure}?v=${G.rv(it.id)}" alt="${esc(q.id)}">` : ""}
          <div class="opts">${q.options
            .map((o, k) => {
              const cls = done ? (k === q.correct ? "ok" : k === chosen ? "bad" : "") : "";
              return `<button class="opt ${cls}" data-k="${k}" ${done ? "disabled" : ""}><span class="l">${G.LETTERS[k]}</span><span class="ot">${G.bi(G.biLoc(o.replace(/^\([A-E]\)\s*/, "")), "span")}</span></button>`;
            })
            .join("")}</div>
          ${
            done
              ? `<div class="sol"><div class="verdict ${chosen === q.correct ? "ok" : "bad"}">${esc(t(chosen === q.correct ? T.fixed : T.again))}</div>
            ${G.steps(q.full_solution, "ul", q.rules)}
            <p><button class="btn wide" id="pgNx">${esc(t(R.k === R.list.length - 1 ? T.finish : T.next))}</button></p></div>`
              : ""
          }
        </section>`;
      G.zoomable(v);
      v.querySelectorAll(".opt:not([disabled])").forEach((b) =>
        b.addEventListener("click", () => {
          chosen = +b.dataset.k;
          if (chosen === q.correct) {
            const e = les(it.id);
            setFixed(e, it.i);
            R.fixed++;
            active(it.id);
            save(it.id);
            G.haptic("success");
          } else {
            active();
            save();
            G.haptic("error");
          }
          paint();
        }),
      );
      const nx = $("#pgNx");
      if (nx)
        nx.addEventListener("click", () => {
          R.k++;
          G.render();
          window.scrollTo(0, 0);
        });
    };
    paint();
  },
  () => {
    review = null;
    return { view: "profil" };
  },
);
