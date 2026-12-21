/* Dars sahifasi: pastki tablar, nazariya va formulalar bo'limi. */

async function lesson(id, tab) {
  const live = fresh();
  const [idx, M] = await Promise.all([getJSON("darslar/index.json"), getJSON("moduller.json")]);
  if (!live()) return;
  const L = idx.find((x) => x.id === id);
  if (!L) {
    go({ view: "home" });
    return;
  }
  state.mod = L.module;
  const m = M.modules.find((x) => x.id === L.module);
  header(`${L.id} · ${m ? t(m.title) : ""}`, t(L.title));
  const nav = $("#tabs");
  nav.hidden = false;
  const tb = (k) => T.tabs[k === "lugat" && m && m.mono ? "formula" : k];
  nav.innerHTML = TAB_ORDER.map(
    (k) =>
      `<button data-t="${k}" class="${k === tab ? "on" : ""}"><span class="i">${ic(k === "lugat" && m && m.mono ? "formula" : k)}</span>${esc(t(tb(k)))}</button>`,
  ).join("");
  nav.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => go({ tab: b.dataset.t })));
  view.innerHTML = `<div class="card muted">…</div>`;
  await {
    nazariya: theory,
    lugat: m && m.mono ? formulas : glossary,
    masalalar: solved,
    test: quiz,
    mustaqil: homework,
  }[tab](id);
}

async function theory(id) {
  const live = fresh();
  const B = await getJSON(`${base(id)}theory.json`);
  if (!live()) return;
  view.innerHTML = `<article class="card md">${blocks(B, base(id), rvOf(id))}</article>`;
  zoomable(view);
  goalBadges(id, B); // «Dars maqsadi» jadvalida test natijasi (69-maqsad-natija.js)
}

// faqat o'zbekcha modul: lug'at o'rnida darsning asosiy formulalari va belgilari
async function formulas(id) {
  const live = fresh();
  const B = await getJSON(`${base(id)}formulalar.json`);
  if (!live()) return;
  view.innerHTML = `<article class="card md">${blocks(B, base(id), rvOf(id))}</article>`;
}
