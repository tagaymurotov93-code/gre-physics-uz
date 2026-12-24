/* Kurs lug'ati ma'lumoti: lugat.json + hali kirmagan darslar; qidiruv indeksi (qidiruv.json, tools/qidiruv_yig.py). */

let DATA = null;
const norm = (s) =>
  String(s || "")
    .replace(/\u00ad/g, "")
    .toLowerCase()
    .replace(/[‘’ʻʼ`´]/g, "'")
    .replace(/ё/g, "е")
    .replace(/\s+/g, " ")
    .trim();
async function load() {
  if (DATA) return DATA;
  const idx = await G.getJSON("darslar/index.json");
  let base = { darslar: [], t: [] };
  try {
    base = await G.getJSON("darslar/lugat.json");
  } catch {
    /* fayl yo'q — hammasi ish vaqtida */
  }
  const terms = base.t.map((x) => ({ ...x, d: x.d.slice() }));
  const by = new Map(terms.map((x) => [norm(x.en), x]));
  const have = new Set(base.darslar || []);
  const missing = idx.filter((x) => !have.has(x.id));
  const extra = await Promise.all(
    missing.map((x) =>
      G.getJSON(`${G.base(x.id)}glossary.json`)
        .then((g) => [x.id, g])
        .catch(() => [x.id, []]),
    ),
  );
  extra.forEach(([id, g]) =>
    g.forEach((e, i) => {
      const k = norm(e.en);
      if (!k) return;
      let x = by.get(k);
      if (!x) {
        x = { en: e.en, uz: e.uz || "", ru: e.ru || "", f: e.formula || "", d: [] };
        by.set(k, x);
        terms.push(x);
      }
      if (e.def && !x.def) x.def = e.def;
      x.d.push([id, i]);
    }),
  );
  terms.forEach((x) => {
    x.h = norm([x.en, x.uz, x.ru].join(" | "));
    x.hf = norm(x.f);
  });
  const titles = Object.fromEntries(idx.map((x) => [x.id, x]));
  DATA = { terms, titles };
  return DATA;
}

// darslar va nazariya bo'limlari: index.json (nomlar) + qidiruv.json (sarlavhalar, «Dars maqsadi» tushunchalari)
let SDATA = null;
async function loadSearch() {
  if (SDATA) return SDATA;
  const idx = await G.getJSON("darslar/index.json");
  let q = { s: [] };
  try {
    q = await G.getJSON("darslar/qidiruv.json");
  } catch {
    /* indeks yo'q — faqat dars nomlari va atamalar */
  }
  const lessons = idx.map((x) => ({ id: x.id, x, h: norm([x.id, x.title.uz, x.title.ru, x.title.en].join(" | ")) }));
  const secs = q.s.map(([id, a, k, uz, ru, en]) => ({ id, a, k, uz, ru, en, h: norm([uz, ru, en].join(" | ")) }));
  SDATA = { lessons, secs };
  return SDATA;
}
