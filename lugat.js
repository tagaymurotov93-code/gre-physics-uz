/* AVTOMATIK YIG'ILGAN FAYL — bu yerda tahrirlamang. Manba: src/js/lugat/ · yig'ish: miniapp/yig.bat · nazorat: 5aa22dcb4b90 */
/* GRE Physics Uz — kurs bo'yicha umumiy lug'at va qidiruv.
 * Ma'lumot: darslar/lugat.json (tools/lugat_yig.py yig'adi; eksport.py har eksportda yangilaydi).
 * lugat.json da hali yo'q yangi darslar bo'lsa — ularning glossary.json i ish vaqtida qo'shiladi.
 * Bosh sahifada qidiruv tugmasi, "lugat" sahifasi: uz / ru / en bo'yicha qidirish, atamadan darsga o'tish.
 */
(() => {
"use strict";

/* ===== src/js/lugat/00-ulanish.js ===== */
/* window.GRE ga ulanish va matnlar. */

const G = window.GRE;
if (!G) return;
const $ = (s, el = document) => el.querySelector(s);
const L = () => G.lang();
const t = (o) => (o && (o[L()] ?? o.uz)) || "";
const esc = G.esc;

const T = {
  title: { uz: "Kurs lug'ati", ru: "Словарь курса", en: "Course glossary" },
  sTitle: { uz: "Qidiruv", ru: "Поиск", en: "Search" },
  sEntry: {
    uz: "Darslar, bo'limlar, tushunchalar va atamalar",
    ru: "Уроки, разделы, понятия и термины",
    en: "Lessons, sections, concepts and terms",
  },
  sPh: {
    uz: "Dars, mavzu yoki atama (uz / ru / en)…",
    ru: "Урок, тема или термин (uz / ru / en)…",
    en: "Lesson, topic or term (uz / ru / en)…",
  },
  gL: { uz: "Darslar", ru: "Уроки", en: "Lessons" },
  gS: { uz: "Nazariya bo'limlari", ru: "Разделы теории", en: "Theory sections" },
  gT: { uz: "Atamalar", ru: "Термины", en: "Terms" },
  concept: { uz: "maqsad", ru: "цель", en: "goal" },
  entry: {
    uz: (n) => `${n} ta atama · o'zbek, rus, ingliz tillarida`,
    ru: (n) => `${n} терминов · на узбекском, русском и английском`,
    en: (n) => `${n} terms · in Uzbek, Russian and English`,
  },
  ph: { uz: "Atama qidirish (uz / ru / en)…", ru: "Поиск термина (uz / ru / en)…", en: "Search terms (uz / ru / en)…" },
  total: { uz: (n) => `${n} ta atama`, ru: (n) => `${n} терминов`, en: (n) => `${n} terms` },
  found: { uz: (n) => `${n} ta topildi`, ru: (n) => `Найдено: ${n}`, en: (n) => `${n} found` },
  none: { uz: "Hech narsa topilmadi.", ru: "Ничего не найдено.", en: "Nothing found." },
  more: { uz: "Ko'proq ko'rsatish", ru: "Показать ещё", en: "Show more" },
  hint: {
    uz: "Dars kodini bossangiz — o'sha darsning lug'atida atama ochiladi.",
    ru: "Нажмите на код урока — термин откроется в словаре этого урока.",
    en: "Tap a lesson code to open the term in that lesson's glossary.",
  },
};

const tf = (o, ...a) => {
  const v = o[L()] ?? o.uz;
  return typeof v === "function" ? v(...a) : v;
};

/* ===== src/js/lugat/20-malumot.js ===== */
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

/* ===== src/js/lugat/50-bosh-sahifa.js ===== */
/* Bosh sahifadagi «Qidiruv» tugmasi (darslar, bo'limlar, tushunchalar va kurs lug'ati). */

G.on("view", async (st) => {
  if (st.view !== "home") return;
  const v = G.view;
  if ($("#lgEntry", v)) return;
  let n = "";
  try {
    const b = await G.getJSON("darslar/lugat.json");
    n = b.t.length;
  } catch {}
  if (G.state.view !== "home" || $("#lgEntry", v)) return;
  const html = `<button class="card lg-entry" id="lgEntry" type="button"><span class="lg-ic" aria-hidden="true">${window.GRE.icon ? window.GRE.icon("search") : "🔎"}</span>
      <span class="lg-tx"><b>${esc(t(T.sTitle))}</b><span class="muted">${esc(t(T.sEntry))}${n ? ` · ${esc(tf(T.total, n))}` : ""}</span></span><span class="chev">›</span></button>`;
  const mods = $(".mods", v);
  if (mods) mods.insertAdjacentHTML("beforebegin", html);
  else v.insertAdjacentHTML("beforeend", html);
  $("#lgEntry", v).addEventListener("click", () => G.go({ view: "lugat" }));
});

/* ===== src/js/lugat/60-lugat-sahifasi.js ===== */
/* Qidiruv sahifasi: darslar, nazariya bo'limlari, «Dars maqsadi» tushunchalari va kurs lug'ati.
 * So'rov bo'sh bo'lsa — kurs lug'ati ro'yxati (avvalgidek). */

let lastQ = "";
G.addView(
  "lugat",
  async () => {
    G.header("GRE PHYSICS · UZ", t(T.sTitle));
    const v = G.view;
    v.innerHTML = `<input class="search lg-q" type="search" enterkeyhint="search" autocomplete="off" placeholder="${esc(t(T.sPh))}">
      <div class="muted lg-n"></div><div id="srRes"></div><div class="card lg-list" id="lgList"><div class="muted">…</div></div>`;
    const live = G.fresh();
    const [{ terms, titles }, S] = await Promise.all([load(), loadSearch()]);
    if (!live()) return;
    const res = $("#srRes", v);
    const inp = $(".lg-q", v),
      box = $("#lgList", v),
      cnt = $(".lg-n", v);
    const lang = L();
    const key = (x) => norm(x[lang] || x.en).replace(/^[^0-9a-zа-я'ʻ]+/i, "");
    const sorted = terms
      .slice()
      .sort((a, b) => key(a).localeCompare(key(b), lang === "en" ? "en" : lang === "ru" ? "ru" : "uz"));
    let list = sorted,
      shown = 0;
    const PAGE = 50;

    const row = (x) => {
      const main = x[lang] || x.en;
      const chips = x.d
        .map(
          ([id, i]) =>
            `<button class="chip lg-d" data-id="${id}" data-i="${i}" title="${esc(t((titles[id] || {}).title || {}))}">${id}</button>`,
        )
        .join("");
      return `<div class="term lg-term"><div class="tm">${esc(main)}</div>
        ${lang !== "en" && x.en !== main ? `<div class="tr" lang="en">${esc(x.en)}</div>` : ""}
        ${lang === "uz" && x.ru ? `<div class="lg-ru">${esc(x.ru)}</div>` : ""}
        ${x.f ? `<div class="f">${G.tex(x.f, false)}</div>` : ""}
        ${x.def ? `<div class="df">${G.esc(x.def[G.lang()] || x.def.uz)}</div>` : ""}
        <div class="lg-ds">${chips}</div></div>`;
    };
    const paintMore = () => {
      const part = list.slice(shown, shown + PAGE);
      shown += part.length;
      const old = $("#lgMore", box);
      if (old) old.remove();
      box.insertAdjacentHTML(
        "beforeend",
        part.map(row).join("") +
          (shown < list.length
            ? `<button class="btn ghost wide" id="lgMore">${esc(t(T.more))} (${list.length - shown})</button>`
            : ""),
      );
      const m = $("#lgMore", box);
      if (m) m.addEventListener("click", paintMore);
    };
    // darslar va bo'limlar: hamma so'z topilsa; boshi mos kelgani yuqorida
    const tx = (o) => o[lang] || o.uz || o.en || "";
    const head = (o, n) => `<h3 class="sr-h">${esc(t(o))} <span class="muted">${n}</span></h3>`;
    const paintFound = (words, nq) => {
      if (!words.length) return (res.innerHTML = "");
      const hit = (x) => words.every((w) => x.h.includes(w));
      const first = (x) => (x.h.split(" | ").some((s) => s.startsWith(nq)) ? 0 : 1);
      const ls = S.lessons.filter(hit).sort((a, b) => first(a) - first(b));
      const ss = S.secs.filter(hit).sort((a, b) => first(a) - first(b) || (a.k === "h" ? 0 : 1) - (b.k === "h" ? 0 : 1));
      const secRow = (x) => {
        const L = titles[x.id];
        return `<button class="sr-row" data-id="${x.id}" data-a="${esc(x.a)}"><span class="chip">${x.id}</span>
          <span class="sr-t">${x.k === "k" ? "🎯 " : ""}${esc(tx(x))}<small class="muted">${esc(t((L || {}).title || {}))}</small></span><span class="chev">›</span></button>`;
      };
      const MAX = 12;
      res.innerHTML =
        (ls.length
          ? `<section class="card sr-grp">${head(T.gL, ls.length)}${ls
              .slice(0, 30)
              .map(
                (x) =>
                  `<button class="sr-row" data-id="${x.id}"><span class="chip">${x.id}</span><span class="sr-t">${esc(t(x.x.title))}</span><span class="chev">›</span></button>`,
              )
              .join("")}</section>`
          : "") +
        (ss.length
          ? `<section class="card sr-grp">${head(T.gS, ss.length)}${ss.slice(0, MAX).map(secRow).join("")}${
              ss.length > MAX ? `<button class="btn ghost wide" id="srMore">${esc(t(T.more))} (${ss.length - MAX})</button>` : ""
            }</section>`
          : "");
      const m = $("#srMore", res);
      if (m)
        m.addEventListener("click", () => {
          m.insertAdjacentHTML("beforebegin", ss.slice(MAX, 200).map(secRow).join(""));
          m.remove();
        });
      return ls.length + ss.length;
    };
    res.addEventListener("click", (e) => {
      const b = e.target.closest(".sr-row");
      if (!b) return;
      const id = b.dataset.id;
      G.go({ view: "lesson", id, tab: "nazariya", joy: b.dataset.a || null, mod: (titles[id] || {}).module });
    });

    const paint = (q) => {
      lastQ = q;
      const words = norm(q).split(" ").filter(Boolean);
      const nFound = paintFound(words, norm(q)) || 0;
      if (!words.length) list = sorted;
      else {
        const nq = norm(q);
        list = sorted.filter((x) => words.every((w) => x.h.includes(w) || x.hf.includes(w)));
        const rank = (x) => (key(x).startsWith(nq) ? 0 : x.h.split(" | ").some((s) => s.startsWith(nq)) ? 1 : 2);
        list.sort((a, b) => rank(a) - rank(b));
      }
      cnt.textContent = words.length ? tf(T.found, list.length + nFound) : `${tf(T.total, terms.length)} · ${t(T.hint)}`;
      box.hidden = words.length > 0 && !list.length && nFound > 0;
      box.innerHTML = list.length
        ? words.length
          ? head(T.gT, list.length)
          : ""
        : `<div class="muted">${esc(t(T.none))}</div>`;
      shown = 0;
      if (list.length) paintMore();
    };
    let tm = null;
    inp.addEventListener("input", () => {
      clearTimeout(tm);
      tm = setTimeout(() => paint(inp.value), 120);
    });
    box.addEventListener("click", (e) => {
      const b = e.target.closest(".lg-d");
      if (!b) return;
      const id = b.dataset.id;
      G.go({ view: "lesson", id, tab: "lugat", joy: "g" + b.dataset.i, mod: (titles[id] || {}).module });
    });
    inp.value = lastQ;
    paint(lastQ);
  },
  () => ({ view: "home" }),
);
})();
