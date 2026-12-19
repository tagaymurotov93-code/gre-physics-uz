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
