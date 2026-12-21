// "Mini App haqida" (moduller.json -> guide)
// Istisno: bu sahifa faqat tanlangan tilda chiqadi (ko'k inglizcha tarjimasiz). Havola: ?startapp=haqida
const ruN = (n, one, few, many) => {
  const a = n % 10,
    b = n % 100;
  return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
};

const cntL = (n) => ({ uz: `${n} ta dars`, ru: `${n} ${ruN(n, "урок", "урока", "уроков")}`, en: `${n} lessons` });
const cntT = (n) => ({ uz: `${n} ta test`, ru: `${n} ${ruN(n, "тест", "теста", "тестов")}`, en: `${n} tests` });
async function guideView() {
  const live = fresh();
  $("#tabs").hidden = true;
  const M = await getJSON("moduller.json");
  if (!live()) return;
  const g = M.guide;
  header("GRE PHYSICS · UZ", t(g.title));
  $("#title").insertAdjacentHTML("beforeend", ` <small class="gd-tag">(${esc(t(g.tag))})</small>`);
  const name = (m) => t((g.rows[m.id] || {}).title || m.title);
  const byN = (n) => M.modules.find((m) => m.n === n);
  const num = (n) => `<button class="gd-n" data-n="${n}" aria-label="${esc(`${n}. ${name(byN(n))}`)}">${n}</button>`;
  const dl = (rows, key, cls = "") =>
    `<dl class="gd-dl ${cls}">${rows.map((r) => `<div><dt>${key(r)}</dt><dd>${rich(t(r))}</dd></div>`).join("")}</dl>`;
  // yo'riqnoma bo'limlari (2026-12-21): kalit — matn yoki {uz,ru,en}, ixtiyoriy ikonka (22-dizayn.js ic)
  const kl = (r) => (r.ic ? `<span class="gd-ic">${ic(r.ic, 18)}</span>` : "") + esc(typeof r.k === "string" ? r.k : t(r.k));
  const sec = (title, rows) =>
    title && rows ? `<section class="card gd"><h2>${esc(t(title))}</h2>${dl(rows, kl, "stack")}</section>` : "";
  view.innerHTML = `<section class="card gd"><p class="gd-intro">${esc(t(g.intro))}</p>
        ${g.how ? `<h2>${esc(t(g.howT))}</h2>${dl(g.how, (r) => esc(r.k))}` : ""}</section>
      <section class="card gd"><h2>${esc(t(g.goalsT))}</h2><p class="muted">${esc(t(g.goalsS))}</p>
        ${g.goals.map((x) => `<div class="gd-goal"><div>${esc(t(x))}</div><div class="gd-path${x.p.length > 6 ? " long" : ""}">${x.p.map(num).join('<i aria-hidden="true">→</i>')}</div></div>`).join("")}</section>
      <section class="card gd"><h2>${esc(t(g.tableT))}</h2>
        <table class="gd-tbl"><thead><tr><th>№</th><th>${esc(t(g.colA))}</th><th>${esc(t(g.colB))}</th></tr></thead><tbody>
        ${M.modules
          .map((m) => {
            const r = g.rows[m.id] || { l: "mix", x: m.desc || {}, w: {} }; // yangi modulga qator yozilmagan bo'lsa ham sahifa ochiladi
            const cnt = m.planned
              ? t(m.tests ? cntT(m.planned) : cntL(m.planned)) + (r.extra ? ` + ${t(r.extra)}` : "")
              : "";
            return `<tr><td>${num(m.n)}</td><td><button class="gd-name" data-n="${m.n}">${esc(name(m))}</button><div>${esc(t(r.x))}</div>
            <div class="gd-meta">${cnt ? `<span>${esc(cnt)}</span>` : ""}<span class="gd-l ${r.l}">${esc(t(g.langs[r.l]))}</span></div></td><td>${esc(t(r.w))}</td></tr>`;
          })
          .join("")}</tbody></table></section>
      <section class="card gd"><h2>${esc(t(g.diffT))}</h2>${dl(g.diff, (r) => esc(r.k))}</section>
      <section class="card gd"><h2>${esc(t(g.lessonT))}</h2>${dl(g.lesson, (r) => `<span class="gd-ic">${ic(r.k, 18)}</span>${esc(t(T.tabs[r.k]))}`, "wide")}<p class="muted">${esc(t(g.lessonN))}</p></section>
      ${sec(g.inT, g.inL)}${sec(g.appT, g.appL)}
      <section class="card gd"><h2>${esc(t(g.langT))}</h2>${dl(g.lang, (r) => esc(r.k))}<p class="muted">${esc(t(g.langN))}</p></section>`;
  view
    .querySelectorAll("[data-n]")
    .forEach((b) => b.addEventListener("click", () => openMod(byN(+b.dataset.n), { viaGuide: true })));
}
