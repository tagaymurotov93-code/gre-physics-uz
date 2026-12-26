/* AVTOMATIK YIG'ILGAN FAYL — bu yerda tahrirlamang. Manba: src/js/app/ · yig'ish: miniapp/yig.bat · nazorat: 4354df9f711e */
/* GRE Physics Uz — Telegram Mini App.
 * Ma'lumotlar: moduller.json (modullar, "GRE haqida"), darslar/index.json,
 *              darslar/<ID>/{theory, solved, quiz, homework, glossary}.json
 * Til qoidasi: UZ (yoki RU) tanlansa — har bir blok avval o'zbekcha (ruscha), ostida ko'k rangda inglizcha;
 *              EN tanlansa — faqat inglizcha.
 * Holat xotirada (URL "#" Telegram ma'lumotlari uchun band). Deep link: ?startapp=B0-L01 yoki ?dars=B0-L01&bolim=test
 * Aniq joy (izoh tizimi): ?startapp=B1-L11__masalalar__S05q3  yoki  ?dars=B1-L11&bolim=masalalar&joy=S05q3;
 *   izohni ochish: ?startapp=izoh__142. Har bir izohlanadigan blokda data-a="<joy>" (izoh.js ishlatadi):
 *   nazariya n<i> (jadval qatori n<i>r<k>), lug'at g<i>, masala S01 / S01s (shart) / S01f (rasm) / S01q<n> (qadam) / S01a (javob),
 *   (faqat o'zbekcha M9 moduli: B1U darslari, "Formulalar" bo'limi lugat o'rnida, sinov testlari — sinov.js)
 *   test Q01 / Q01s / Q01o<A-E> (variant) / Q01q<n> / Q01d<A-E> (tahlil), mustaqil H01.
 */
(() => {
"use strict";

/* ===== src/js/app/10-matnlar.js ===== */
/* Interfeys matnlari (T) va umumiy doimiylar. Har bir matn: { uz, ru, en }. */

const T = {
  modules: { uz: "Modullar", ru: "Модули", en: "Modules" },
  module: { uz: "modul", ru: "модуль", en: "module" },
  lessons: { uz: "dars", ru: "уроков", en: "lessons" },
  ready: { uz: "tayyor", ru: "готово", en: "ready" },
  planned: { uz: "rejada", ru: "в плане", en: "planned" },
  goal: { uz: "Dars maqsadi", ru: "Цель урока", en: "Lesson goals" },
  goalK: { uz: "Tushuncha", ru: "Понятие", en: "Concept" },
  goalV: { uz: "Nimaga kerak", ru: "Для чего нужно", en: "What it is for" },
  goalTap: {
    uz: "Tushunchani bosing — nazariyadagi bo'limi ochiladi",
    ru: "Нажмите на понятие — откроется его раздел",
    en: "Tap a concept to open its section",
  },
  goalRes: { uz: "Tushunchalar bo'yicha natija", ru: "Результат по понятиям", en: "Results by concept" },
  goalRev: { uz: "Takrorlash", ru: "Повторить", en: "Review" },
  goalOther: { uz: "Boshqa savollar", ru: "Другие вопросы", en: "Other questions" },
  goalDots: {
    uz: "Raqamni bossangiz, savol ochiladi.",
    ru: "Нажмите на номер, чтобы открыть вопрос.",
    en: "Tap a number to open the question.",
  },
  unitL: { uz: "birligi", ru: "единица", en: "unit" },
  soon: { uz: "Darslar tez orada qo'shiladi.", ru: "Уроки скоро появятся.", en: "Lessons are coming soon." },
  sequence: { uz: "Darslar ketma-ketligi", ru: "Последовательность уроков", en: "Lesson sequence" },
  subs: { uz: "Qism modullar — sinflar", ru: "Подмодули — классы", en: "Submodules — grades" },
  later: { uz: "tez orada", ru: "скоро", en: "coming soon" },
  tabs: {
    nazariya: { i: "📘", uz: "Nazariya", ru: "Теория", en: "Theory" },
    lugat: { i: "📖", uz: "Lug'at", ru: "Словарь", en: "Glossary" },
    formula: { i: "📐", uz: "Formulalar", ru: "Формулы", en: "Formulas" },
    masalalar: { i: "🧩", uz: "Masalalar", ru: "Задачи", en: "Problems" },
    test: { i: "🧠", uz: "Test", ru: "Тест", en: "Quiz" },
    mustaqil: { i: "📝", uz: "Mustaqil", ru: "Сам. работа", en: "Homework" },
  },
  show: { uz: "Yechimni ko'rsatish", ru: "Показать решение", en: "Show solution" },
  hide: { uz: "Yechimni yashirish", ru: "Скрыть решение", en: "Hide solution" },
  answer: { uz: "Javob", ru: "Ответ", en: "Answer" },
  basis: { uz: "Asos", ru: "Основа", en: "Basis" },
  diff: {
    easy: { uz: "oson", ru: "лёгкая", en: "easy" },
    medium: { uz: "o'rta", ru: "средняя", en: "medium" },
    hard: { uz: "qiyin", ru: "сложная", en: "hard" },
  },
  question: { uz: "Savol", ru: "Вопрос", en: "Question" },
  next: { uz: "Keyingi savol", ru: "Следующий вопрос", en: "Next question" },
  results: { uz: "Natijani ko'rish", ru: "Посмотреть результат", en: "See results" },
  correct: { uz: "To'g'ri!", ru: "Верно!", en: "Correct!" },
  wrong: { uz: "Noto'g'ri. To'g'ri javob:", ru: "Неверно. Правильный ответ:", en: "Wrong. Correct answer:" },
  rightIs: { uz: "To'g'ri javob:", ru: "Правильный ответ:", en: "Correct answer:" },
  restart: { uz: "Qaytadan yechish", ru: "Решить заново", en: "Try again" },
  of: { uz: "to'g'ri", ru: "верно", en: "correct" },
  review: {
    uz: "Savolni bosib, yechimini qayta ko'ring.",
    ru: "Нажмите на вопрос, чтобы снова посмотреть решение.",
    en: "Tap a question to review its solution.",
  },
  distr: { uz: "Noto'g'ri variantlar tahlili", ru: "Разбор неверных вариантов", en: "Why the other choices are wrong" },
  search: { uz: "Qidirish…", ru: "Поиск…", en: "Search…" },
  hwnote: {
    uz: "Yechimlar berilmaydi — javoblaringizni kanal izohlarida yozing.",
    ru: "Решения не приводятся — пишите ответы в комментариях канала.",
    en: "Solutions are not provided — post your answers in the channel comments.",
  },
  counts: {
    solved: { uz: "masala", ru: "задач", en: "problems" },
    quiz: { uz: "test", ru: "тестов", en: "quiz items" },
    homework: { uz: "mustaqil", ru: "сам. задач", en: "homework" },
    glossary: { uz: "atama", ru: "терминов", en: "terms" },
  },
  prevLesson: { uz: "Oldingi dars", ru: "Предыдущий урок", en: "Previous lesson" },
  nextLesson: { uz: "Keyingi dars", ru: "Следующий урок", en: "Next lesson" },
  prevMod: { uz: "Oldingi modul", ru: "Предыдущий модуль", en: "Previous module" },
  nextMod: { uz: "Keyingi modul", ru: "Следующий модуль", en: "Next module" },
  zvRot: { uz: "Burish", ru: "Повернуть", en: "Rotate" },
  zvClose: { uz: "Yopish", ru: "Закрыть", en: "Close" },
  zvHint: {
    uz: "Ikki barmoq yoki ikki marta bosish — kattalashtirish · ⟳ — burib ko'rish",
    ru: "Два пальца или двойное касание — увеличить · ⟳ — повернуть",
    en: "Pinch or double-tap to zoom · ⟳ to rotate",
  },
  zvKind: {
    S: { uz: "Masala", ru: "Задача", en: "Problem" },
    Q: { uz: "Test", ru: "Тест", en: "Question" },
    H: { uz: "Mustaqil masala", ru: "Задача для самостоятельной работы", en: "Homework problem" },
  },
  prevSinf: { uz: "Oldingi sinf", ru: "Предыдущий класс", en: "Previous grade" },
  nextSinf: { uz: "Keyingi sinf", ru: "Следующий класс", en: "Next grade" },
  loadErr: {
    uz: "Ma'lumotni yuklab bo'lmadi. Internetni tekshirib, qayta oching.",
    ru: "Не удалось загрузить данные. Проверьте интернет и откройте снова.",
    en: "Could not load data. Check your connection and reopen.",
  },
};

// javob va variantlardagi o'zbekcha so'zlar (boshqa tillar uchun)
const LOCAL = {
  ru: [
    ["kv. birlik", "кв. ед."],
    ["komplanar", "компланарны"],
    ["sharqdan shimolga", "к северу от востока"],
    ["$\\vec a$ va $\\vec b$ ga bog'liq", "зависит от $\\vec a$ и $\\vec b$"],
    ["yoki ", "или "],
  ],
  en: [
    ["kv. birlik", "sq. units"],
    ["komplanar", "coplanar"],
    ["sharqdan shimolga", "north of east"],
    ["$\\vec a$ va $\\vec b$ ga bog'liq", "depends on $\\vec a$ and $\\vec b$"],
    ["yoki ", "or "],
  ],
  uz: [],
};

const TAB_ORDER = ["nazariya", "lugat", "masalalar", "test", "mustaqil"];
const LETTERS = "ABCDE";
// Belgilash: bitta harfli vektor — \vec a (qisqa strelka, kichik harf), ikki nuqta — \overrightarrow{AB}
const KATEX_MACROS = {};

/* ===== src/js/app/20-holat.js ===== */
/* Saqlash (localStorage), tanlangan til, kengaytmalar uchun window.GRE hodisalari. */

const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem("gre:" + k);
      return v === null ? d : JSON.parse(v);
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem("gre:" + k, JSON.stringify(v));
    } catch {
      /* xotira yo'q */
    }
  },
};

let userLang = store.get("lang", "uz");
// matn o'lchami (Profil → «Matn o'lchami»): kartochkalar CSS zoom bilan kattalashadi — style.css: --fs
const FS = [0.9, 1, 1.12, 1.25];
function applyFs(i = store.get("fs", 1)) {
  const k = FS[i] ? i : 1;
  document.documentElement.style.setProperty("--fs", String(FS[k]));
  return k;
}
applyFs();
let lang = userLang;
// faqat o'zbekcha modul (M9, B1U darslari, sinov testlari): tanlangan tildan qat'i nazar o'zbekcha ko'rsatiladi
const isMono = (s) =>
  (s.view === "module" && s.mod === "M9") || (s.view === "lesson" && /^B1U-/.test(s.id || "")) ||
  (s.view === "sinov" && !/^K\d/i.test(s.sid || ""));
// «Sinflar bo'yicha» moduli (M10, K… darslari): o'zbekcha va ruscha; inglizcha — faqat tarjimasi tayyor darslarda
// (index.json da title.en bor — sinfEn, 50-marshrut.js), boshqa joyda EN tugmasi yashiriladi
const isSinf = (s) =>
  (s.view === "module" && s.mod === "M10") ||
  (s.view === "lesson" && /^K\d/.test(s.id || "")) ||
  (s.view === "sinov" && /^K\d/i.test(s.sid || "")); // sinf nazorat testlari (K6-N1…)
// joriy sahifada inglizcha tarjima yo'q: faqat o'zbekcha modul yoki inglizchasi tayyor bo'lmagan sinf sahifasi (render, 50-marshrut.js belgilaydi)
let noTr = false;
// K… dars kodidan qism modul (sinf): "K11A-L03" -> "11"; boshqa darslar -> null
const sinfOf = (id) => (/^K(\d+)/.exec(id || "") || [])[1] || null;
const cache = {};
const $ = (s, el = document) => el.querySelector(s);
const view = $("#view");
const t = (o) => (o && (o[lang] ?? o.uz)) || "";
const locIn = (s, L) => LOCAL[L].reduce((a, [x, y]) => a.split(x).join(y), s);
// qo'shimcha modullar (izoh.js) uchun umumiy interfeys: GRE.on("render", f), GRE.emit(...)
const hooks = {};
window.GRE = {
  on(ev, f) {
    (hooks[ev] = hooks[ev] || []).push(f);
  },
  emit(ev, ...a) {
    (hooks[ev] || []).forEach((f) => {
      try {
        f(...a);
      } catch (e) {
        console.error(e);
      }
    });
  },
};

// HTML qismining birinchi tegiga data-a="<joy>" qo'shadi
const A = (html, a) => html.replace(/^(\s*<[a-zA-Z0-9]+)/, `$1 data-a="${a}"`);
const sid = (id) => String(id).split("-").pop(); // "B1-L11-S05" -> "S05"

/* ===== src/js/app/22-dizayn.js ===== */
/* Dizayn v2 (2026-12-21): chiziqli SVG ikonkalar, yorug'/to'q mavzu, inglizcha tarjimani ko'rsatish/yashirish.
 *   Mavzu: localStorage gre:theme = "auto" | "light" | "dark" (Profil). "auto" — Telegram colorScheme, Telegram'dan
 *   tashqarida — tizim sozlamasi. Ranglar Telegram mavzusidan emas, ilovaning o'z palitrasidan (style/00-asos.css):
 *   har qanday Telegram mavzusida bir xil ko'rinish. Telegram'ning yuqori chizig'i va foni ham shu rangga bo'yaladi.
 *   Tarjima: localStorage gre:tr (standart false) — false bo'lsa html.tr-off, uz/ru rejimidagi ko'k inglizcha
 *   tarjima (.bi > .tr) yashiriladi. Matndagi qavs ichidagi atamalar joyida qoladi. */

const ICON_P = {
  nazariya: '<path d="M3 5h6a3 3 0 0 1 3 3v12a2.5 2.5 0 0 0-2.5-2.5H3z"/><path d="M21 5h-6a3 3 0 0 0-3 3v12a2.5 2.5 0 0 1 2.5-2.5H21z"/>',
  lugat: '<path d="M4 5h8M8 3v2M5.5 5c1 4 3.4 6.4 6.5 8M10.5 5c-1 4-3.4 6.4-6.5 8"/><path d="m12.5 21 4.2-9.5 4.3 9.5M14 17.5h5.4"/>',
  formula: '<path d="M18 7V4H6l6 8-6 8h12v-3"/>',
  masalalar: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.8h6V4M9 12.5l2 2 4-4.5"/>',
  test: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  mustaqil: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  fikr: '<path d="M4 5h16v11H9l-5 4z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
};
// ic("test") — 24×24 chiziqli ikonka (rang — matn rangi); s — o'lcham, px
function ic(k, s = 22) {
  return `<svg class="ic" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON_P[k] || ""}</svg>`;
}

const THEME_BG = { light: ["#FFFFFF", "#F4F6F9"], dark: ["#0E1628", "#0B1120"] }; // [sarlavha, fon] — 00-asos.css bilan bir xil
const themeMQ = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
function applyTheme(pref) {
  pref = ["auto", "light", "dark"].includes(pref) ? pref : store.get("theme", "auto");
  const w = window.Telegram && window.Telegram.WebApp;
  const sys = w && w.colorScheme ? w.colorScheme === "dark" : !!(themeMQ && themeMQ.matches);
  const dark = pref === "dark" || (pref === "auto" && sys);
  const h = document.documentElement;
  h.classList.toggle("dark", dark);
  h.style.colorScheme = dark ? "dark" : "light";
  const [top, bg] = THEME_BG[dark ? "dark" : "light"];
  try {
    if (w && w.initData && w.isVersionAtLeast && w.isVersionAtLeast("6.9")) {
      w.setHeaderColor(top);
      w.setBackgroundColor(bg);
      if (w.isVersionAtLeast("7.10") && w.setBottomBarColor) w.setBottomBarColor(top);
    }
  } catch {
    /* eski Telegram — faqat ilova ichidagi ranglar */
  }
  return pref;
}
applyTheme();
if (themeMQ && themeMQ.addEventListener) themeMQ.addEventListener("change", () => applyTheme());

function applyTr(on) {
  on = typeof on === "boolean" ? on : !!store.get("tr", false);
  document.documentElement.classList.toggle("tr-off", !on);
  return on;
}
applyTr();

/* ===== src/js/app/25-havolalar.js ===== */
/* Boshlang'ich sahifa: URL parametrlari va Telegram startapp havolalari. */

const qs = new URLSearchParams(location.search);
const state = qs.get("dars")
  ? { view: "lesson", id: qs.get("dars").toUpperCase(), tab: qs.get("bolim") || "nazariya", joy: qs.get("joy") || null }
  : { view: "home" };
// start_param: "B0-L01" | "B0_L01" | "B1-L11__masalalar__S05q3" | "izoh__142"
function parseStart(sp) {
  if (!sp) return null;
  const p = sp.split("__");
  if (p[0] === "izoh") return { izoh: p[1] };
  if (p[0] === "sinov") return { view: "sinov", sid: (p[1] || "S01").toUpperCase() }; // sinov testlari (sinov.js)
  if (p[0] === "admin") return { view: "admin" };
  if (p[0] === "sinf") return { view: "module", mod: "M10", sub: p[1] || null }; // «Sinflar bo'yicha»: sinf__9
  if (p[0] === "haqida") return { view: "guide" }; // "Mini App haqida"
  if (p[0] === "xatolar") return { view: "xatolar" }; // xatolar daftari (bot eslatmasidagi tugma)
  if (p[0] === "testlar") return p[1] ? { view: "ptest", tid: p[1].toUpperCase() } : { view: "tests" }; // GRE Practice Tests (testlar.js)
  return { view: "lesson", id: p[0].toUpperCase().replace(/_/g, "-"), tab: p[1] || "nazariya", joy: p[2] || null };
}

if (qs.get("izoh")) state.izoh = qs.get("izoh");
if (qs.get("sahifa") === "admin") state.view = "admin";
if (qs.get("sinf")) Object.assign(state, { view: "module", mod: "M10", sub: qs.get("sinf") });
if (qs.get("sahifa") === "haqida") state.view = "guide";
if (qs.get("sahifa") === "xatolar") state.view = "xatolar";
if (qs.get("sahifa") === "testlar") state.view = "tests";
if (qs.get("sinov")) Object.assign(state, { view: "sinov", sid: qs.get("sinov").toUpperCase() });
if (qs.get("test")) Object.assign(state, { view: "ptest", tid: qs.get("test").toUpperCase() });

/* ===== src/js/app/30-telegram.js ===== */
/* Telegram WebApp: ishga tushirish, «orqaga» tugmasi, vibratsiya. */

let tg = null;
function initTelegram() {
  const w = window.Telegram && window.Telegram.WebApp;
  if (!w || tg) return;
  tg = w;
  try {
    tg.ready();
    tg.expand();
    tg.BackButton.onClick(() => goBack());
    fsInitTg(); // «To'la ekran»: Telegram to'liq ekrani hodisalari (32-toliq-ekran.js)
    applyTheme(); // Telegram colorScheme endi ma'lum (22-dizayn.js)
    if (typeof tg.onEvent === "function") tg.onEvent("themeChanged", () => applyTheme());
    const sp = parseStart(tg.initDataUnsafe && tg.initDataUnsafe.start_param); // ?startapp=B0-L01
    if (sp && sp.izoh) {
      // bot xabaridagi "javobni ochish" — profil sahifasi ochiladi, ustida o'sha izoh (izoh.js)
      window.GRE.pendingIzoh = sp.izoh;
      if (extViews.profil && state.view === "home") go({ view: "profil" });
      else syncBack();
      window.GRE.emit("izoh");
    } else if (sp && state.view === "home") go(sp);
    else syncBack();
  } catch (e) {
    /* Telegram'dan tashqarida — oddiy sahifa */
  }
}

const tgScript = document.querySelector('script[src*="telegram-web-app"]');
if (tgScript) tgScript.addEventListener("load", initTelegram);
window.addEventListener("load", initTelegram);
// Vibratsiya: hamma joyda bitta yengil "tik" (Telegram'ning ko'p zarbali "error" signali ishlatilmaydi — natija rang bilan ko'rinadi).
// Profilda o'chiriladi: localStorage["gre:haptic"] = false (shu qurilma uchun)
const haptic = () => {
  try {
    if (tg && store.get("haptic", true)) tg.HapticFeedback.selectionChanged();
  } catch {}
};

/* ===== src/js/app/32-toliq-ekran.js ===== */
/* «To'la ekran» — darsni o'qish rejimi. Yashiriladi: sarlavha (mavzu, profil, tillar), pastki tablar, pastki yozuv;
 * ekranda faqat dars matni, surib o'qiladi. Telegram 8.0+ da Telegram'ning o'z yuqori chizig'i ham yo'qoladi
 * (WebApp.requestFullscreen); qo'llamasa yoki rad etsa — faqat ilovaning o'qish rejimi (tugma baribir ishlaydi).
 *   Kirish: sarlavhadagi «Aa» (#hdAa) → panelda «To'la ekran» (dizayn v2; avval — o'ng pastdagi ⛶ suzuvchi tugma).
 *   Chiqish: o'sha tugma (endi ⤡, ekran burchagida), Telegram «orqaga» tugmasi, Esc, darsdan chiqish (modul, bosh sahifa…).
 *   Darslar va bo'limlar orasida o'tganda rejim saqlanadi; ilova qayta ochilganda — oddiy rejim.
 *   Rejim almashganda o'qilayotgan joy ekranda siljimaydi.
 * CSS: style/14-toliq-ekran.css (html.full). Telegram xavfsiz hududlari: --tg-safe-area-inset-*, --tg-content-safe-area-inset-*
 * (telegram-web-app.js o'rnatadi); ba'zi Android 10 qurilmalarida ular 0 keladi — o'shanda --fs-top zaxira qiymati. */

let full = false;
let fsSwipes = false; // vertikal surish (Mini App'ni yopish) shu rejim uchun o'chirilganmi
const FS_T = {
  on: { uz: "To'la ekran", ru: "Полный экран", en: "Full screen" },
  off: { uz: "Oddiy rejim", ru: "Обычный режим", en: "Normal view" },
  size: { uz: "Matn o'lchami", ru: "Размер текста", en: "Text size" },
  tools: { uz: "Inglizcha tarjima va matn o'lchami", ru: "Английский перевод и размер текста", en: "Text size" },
  tr: { uz: "Inglizcha tarjima", ru: "Английский перевод", en: "English translation" },
  hint: {
    uz: "Oddiy rejimga qaytish — pastdagi ⤡ tugmasi",
    ru: "Вернуться в обычный режим — кнопка ⤡ внизу",
    en: "Back to normal view — the ⤡ button below",
  },
};
const FS_ICON = {
  on: `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>`,
  off: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>`,
};
const tgFsOk = () =>
  !!tg && typeof tg.requestFullscreen === "function" && (!tg.isVersionAtLeast || tg.isVersionAtLeast("8.0"));

// bitta suzuvchi tugma (#fsBtn, o'ng pastki burchak, faqat dars sahifasida): oddiy rejimda ⛶ — tablar ustida,
// to'la ekranda ⤡ — ekran burchagida. Sarlavhaga qo'yilmadi: uzun mavzu nomlari torayib, sarlavha balandlashib ketardi.
function fsButtons() {
  let b = $("#fsBtn");
  if (!b) {
    document.body.insertAdjacentHTML("beforeend", `<button class="fs-fab" id="fsBtn" type="button" hidden></button>`);
    b = $("#fsBtn");
    b.addEventListener("click", () => setFull(!full));
  }
  b.hidden = state.view !== "lesson" || !full; // dizayn v2: oddiy rejimda kirish — sarlavhadagi «Aa» panelida
  const k = full ? "off" : "on";
  if (b.dataset.k !== k) {
    b.dataset.k = k;
    b.innerHTML = FS_ICON[k];
  }
  b.title = t(FS_T[k]);
  b.setAttribute("aria-label", t(FS_T[k]));
  b.setAttribute("aria-pressed", String(full));
  aaButtons();
}

/* «Aa» — matn o'lchami dars ichida (oddiy va to'la ekranda): ⛶ ustidagi suzuvchi tugma, bosilganda yonida
 * A− · A · A+ · A++ paneli. Profil'dagi tanlov bilan bitta qiymat (gre:fs, applyFs); o'qilayotgan joy siljimaydi. */
const AA_L = ["A−", "A", "A+", "A++"];
function aaButtons() {
  let a = $("#fsAa");
  if (!a) {
    document.body.insertAdjacentHTML(
      "beforeend",
      `<button class="fs-fab fs-aa" id="fsAa" type="button" aria-haspopup="true" aria-expanded="false" hidden>Aa</button>` +
        `<div class="fs-size" id="fsSize" role="group" hidden><div class="fs-row">${AA_L.map((l, i) => `<button type="button" data-fs="${i}">${l}</button>`).join("")}</div>` +
        `<button type="button" class="fs-opt" id="fsTr" aria-pressed="false">${ic("globe", 18)}<span></span><i class="fs-sw" aria-hidden="true"></i></button>` +
        `<button type="button" class="fs-opt" id="fsGo">${ic("full", 18)}<span></span></button></div>`
    );
    // dizayn v2: oddiy rejimda «Aa» sarlavhada (suzuvchi tugmalar dars matni va test variantlari ustiga chiqmaydi)
    const langs = $(".top .langs");
    if (langs)
      langs.insertAdjacentHTML(
        "beforebegin",
        `<button class="hd-tool" id="hdAa" type="button" aria-haspopup="true" aria-expanded="false" hidden></button>`,
      );
    a = $("#fsAa");
    [a, $("#hdAa")].forEach((x) =>
      x && x.addEventListener("click", (e) => {
        e.stopPropagation();
        aaOpen($("#fsSize").hidden);
      }),
    );
    $("#fsSize").addEventListener("click", (e) => {
      e.stopPropagation();
      const x = e.target.closest("button[data-fs]");
      if (x) aaSet(+x.dataset.fs);
      else if (e.target.closest("#fsTr")) {
        const an = fsAnchor();
        const on = applyTr(!store.get("tr", false));
        store.set("tr", on);
        aaPaint();
        fsRestore(an);
        haptic();
      } else if (e.target.closest("#fsGo")) {
        aaOpen(false);
        setFull(!full);
      }
    });
    document.addEventListener("click", () => aaOpen(false));
  }
  const ls = state.view === "lesson";
  a.hidden = !ls || !full;
  const h = $("#hdAa");
  if (h) {
    hdPaint();
    h.hidden = !ls || full;
    h.title = t(FS_T.tools);
    h.setAttribute("aria-label", t(FS_T.tools));
  }
  a.title = t(FS_T.size);
  a.setAttribute("aria-label", t(FS_T.size));
  $("#fsSize").setAttribute("aria-label", t(FS_T.tools));
  if (!ls) aaOpen(false);
}
// sarlavhadagi tugma yozuvi: «EN-UZ A+» (RU rejimida «EN-RU A+») — tarjima va matn o'lchami bitta joyda.
// Tarjima yoqilgan bo'lsa «EN-UZ» qismi to'ldirilgan. Tarjima yo'q joyda (EN rejimi, faqat o'zbekcha modullar, inglizchasi tayyor bo'lmagan sinf darslari) — «A+».
function hdPaint() {
  const h = $("#hdAa");
  if (!h) return;
  const pair = lang !== "en" && !noTr;
  const on = !!store.get("tr", false);
  const k = `${pair ? lang : ""}|${on}`;
  if (h.dataset.k === k) return;
  h.dataset.k = k;
  h.innerHTML =
    (pair ? `<span class="hd-pair${on ? " on" : ""}">EN-${lang.toUpperCase()}</span>` : "") + `<span class="hd-sz">A+</span>`;
}
// panel yozuvlari va holati (til almashganda ham)
function aaPaint() {
  hdPaint();
  const p = $("#fsSize");
  if (!p) return;
  const k = store.get("fs", 1);
  p.querySelectorAll("button[data-fs]").forEach((x) => x.classList.toggle("on", +x.dataset.fs === k));
  const tr = $("#fsTr");
  tr.hidden = lang === "en" || noTr; // tarjima faqat uz/ru rejimida bor
  tr.setAttribute("aria-pressed", String(!!store.get("tr", false)));
  $("span", tr).textContent = t(FS_T.tr);
  const go = $("#fsGo");
  go.hidden = full; // to'la ekrandan chiqish — ⤡ tugmasi
  $("span", go).textContent = t(FS_T.on);
}
function aaOpen(on) {
  const p = $("#fsSize"),
    a = $("#fsAa");
  if (!p || !a) return;
  const h = $("#hdAa");
  const src = full ? a : h;
  on = !!on && !!src && !src.hidden;
  if (on) {
    aaPaint();
    // oddiy rejimda — sarlavha ostida o'ngda; to'la ekranda — «Aa» suzuvchi tugmasi yonida (CSS)
    p.classList.toggle("at-top", !full);
    p.style.top = full ? "" : `${Math.round($(".top").getBoundingClientRect().bottom + 6)}px`;
  }
  p.hidden = !on;
  a.setAttribute("aria-expanded", String(on && full));
  if (h) h.setAttribute("aria-expanded", String(on && !full));
}
function aaSet(i) {
  const an = fsAnchor();
  const k = applyFs(i);
  store.set("fs", k);
  $("#fsSize").querySelectorAll("button[data-fs]").forEach((x) => x.classList.toggle("on", +x.dataset.fs === k));
  fsRestore(an);
  haptic();
}

// Telegram to'liq ekranida tepadagi bo'sh joy: xavfsiz hudud + Telegram tugmalari; ular 0 bo'lsa — zaxira (Android 10)
function fsInsets() {
  const root = document.documentElement.style;
  const a = (tg && tg.safeAreaInset) || {},
    c = (tg && tg.contentSafeAreaInset) || {};
  const tgFull = !!(tg && tg.isFullscreen);
  root.setProperty("--fs-top", tgFull && !(a.top || 0) && !(c.top || 0) ? "56px" : "0px");
}

function fsToast(msg) {
  const el = document.createElement("div");
  el.className = "fs-toast";
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

// o'qilayotgan joy: ekran tepasiga yaqin turgan eng kichik blok (paragraf, ro'yxat qatori, sarlavha, rasm) va
// uning ekran tepasidan masofasi. Katta kartochka yaramaydi: matn o'lchami (zoom) o'zgarganda uning tepasi joyida
// qoladi, ichidagi matn esa suriladi.
const FS_BLOCK = "p, li, h1, h2, h3, h4, figure, tr, .katex-display, [data-a]";
function fsAnchor() {
  const top = $(".top"),
    y0 = Math.max(0, (top && top.offsetHeight && getComputedStyle(top).display !== "none" ? top.getBoundingClientRect().bottom : 0)) + 24;
  for (const y of [y0, y0 + 60, y0 + 140]) {
    let el = document.elementFromPoint(Math.round(innerWidth / 2), y);
    el = el && el.closest(FS_BLOCK);
    if (el && view.contains(el)) return { el, top: el.getBoundingClientRect().top };
  }
  for (const el of view.querySelectorAll(FS_BLOCK)) {
    const r = el.getBoundingClientRect();
    if (r.height && r.bottom > y0) return { el, top: r.top };
  }
  return null;
}
function fsRestore(a) {
  if (a && a.el.isConnected) window.scrollBy(0, a.el.getBoundingClientRect().top - a.top);
}

function setFull(on) {
  on = !!on;
  if (on === full) return;
  if (on && state.view !== "lesson") return;
  const a = fsAnchor();
  full = on;
  document.documentElement.classList.toggle("full", on);
  try {
    if (on && tgFsOk() && !tg.isFullscreen) tg.requestFullscreen();
    if (!on && tg && tg.isFullscreen && typeof tg.exitFullscreen === "function") tg.exitFullscreen();
    // o'qish paytida yuqoriga surilganda Mini App tasodifan yopilib qolmasin (Telegram 7.7+)
    if (on && tg && tg.isVerticalSwipesEnabled && typeof tg.disableVerticalSwipes === "function") {
      tg.disableVerticalSwipes();
      fsSwipes = true;
    } else if (!on && fsSwipes && typeof tg.enableVerticalSwipes === "function") {
      tg.enableVerticalSwipes();
      fsSwipes = false;
    }
  } catch {
    /* eski Telegram — faqat ilova rejimi */
  }
  fsInsets();
  fsButtons();
  if (typeof ttStick === "function") ttStick();
  fsRestore(a);
  setTimeout(() => fsRestore(a), 350); // Telegram to'liq ekrani yoqilgach o'lcham yana o'zgaradi
  syncBack();
  haptic();
  if (on && !store.get("fsHint", false)) {
    store.set("fsHint", true);
    fsToast(t(FS_T.hint));
  }
}

// har chizishda (render): darsdan chiqilsa — oddiy rejim; tugmalar holati
function fsSync() {
  if (full && state.view !== "lesson") setFull(false);
  fsButtons();
}

// initTelegram dan: Telegram to'liq ekrani tashqaridan o'zgarsa (rad etildi, tizim chiqardi) — holatni moslash
function fsInitTg() {
  if (!tg || typeof tg.onEvent !== "function") return;
  const sync = () => {
    fsInsets();
    if (full && tgFsOk() && !tg.isFullscreen && fsWasTgFull) setFull(false); // Telegram to'liq ekranidan chiqildi
    fsWasTgFull = !!tg.isFullscreen;
  };
  let fsWasTgFull = !!tg.isFullscreen;
  tg.onEvent("fullscreenChanged", sync);
  tg.onEvent("safeAreaChanged", fsInsets);
  tg.onEvent("contentSafeAreaChanged", fsInsets);
}

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || zvClose) return;
  const p = $("#fsSize");
  if (p && !p.hidden) return aaOpen(false);
  if (full) setFull(false);
});

/* ===== src/js/app/36-chiziq.js ===== */
/* Bajarilish chizig'i: oyna tepasidagi yashil chiziq (#pgLine) chapdan o'ngga to'lib, ochiq material
 * (dars bo'limi, test) hajmining qancha qismidan o'tilganini ko'rsatadi.
 *  • Test (dars testi, imtihon rejimi, GRE Practice Test, sinov testi): sahifaning o'zi beradi — G.line(javob berilgan, jami);
 *    yakunlangan test — to'liq chiziq; yechimlarni ko'rishda — ko'rilayotgan savolning o'rni.
 *  • O'qish (dars bo'limlari, «GRE haqida», «Mini App haqida»): sahifaning qayergacha ko'rilgani. Orqaga surilsa kamaymaydi,
 *    shu qurilmada eslab qolinadi: localStorage "gre:ln" = { "B0-L01:nazariya": 63, "about": 100, ... } (foiz).
 *    progress.js bo'limning bajarilgan qismini beradi — G.lineBase(ulush, kalit): nazariya foizi, ochilgan yechimlar,
 *    «Bajardim». Chiziq ikkalasining kattasini ko'rsatadi.
 *  • Boshqa sahifalarda ko'rinmaydi. render() boshida tozalanadi (lineReset), sahifa chizilgach o'qish rejimi yoqiladi
 *    (lineStart) — agar sahifa o'zi test rejimini tanlamagan bo'lsa.
 */

const READ_VIEWS = ["lesson", "about", "guide"];
const line = { mode: null, key: null, max: 0, base: 0, fn: null, tmr: [] };
let lineEl = null;

function lineBar() {
  if (!lineEl) {
    lineEl = document.createElement("div");
    lineEl.id = "pgLine";
    lineEl.hidden = true;
    lineEl.setAttribute("role", "progressbar");
    lineEl.setAttribute("aria-valuemin", "0");
    lineEl.setAttribute("aria-valuemax", "100");
    lineEl.innerHTML = "<i></i>";
    document.body.appendChild(lineEl);
  }
  return lineEl;
}

// ulush: 0…1; null — chiziqni yashirish
function linePaint(frac) {
  const el = lineBar();
  if (frac === null || !isFinite(frac)) {
    el.hidden = true;
    return;
  }
  const p = Math.round(1000 * Math.min(1, Math.max(0, frac))) / 10;
  el.hidden = false;
  el.firstChild.style.width = p + "%";
  el.classList.toggle("full", p >= 100);
  el.setAttribute("aria-valuenow", String(Math.round(p)));
}

const lineDraw = () => linePaint(Math.max(line.max, line.base));

function lineStop() {
  if (line.fn) {
    window.removeEventListener("scroll", line.fn);
    window.removeEventListener("resize", line.fn);
  }
  line.tmr.forEach(clearTimeout);
  line.fn = null;
  line.tmr = [];
}

// har bir sahifa chizilishidan oldin (render): oldingi sahifaning chizig'i animatsiyasiz nolga tushadi
function lineReset() {
  lineStop();
  Object.assign(line, { mode: null, key: null, max: 0, base: 0 });
  const el = lineBar(),
    i = el.firstChild;
  i.style.transition = "none";
  i.style.width = "0";
  void i.offsetWidth;
  i.style.transition = "";
  el.classList.remove("full");
  el.hidden = true;
}

// test rejimi: G.line(javob berilgan, jami); G.line(null) — chiziqni yashirish
function lineSet(done, total) {
  lineStop();
  line.mode = "test";
  linePaint(done === null || done === undefined || !total ? null : done / total);
}

// progress.js: dars bo'limining bajarilgan qismi (0…1); kalit — "<dars>:<bo'lim>"
function lineBase(frac, key) {
  if (line.mode !== "read" || (key && key !== line.key)) return;
  line.base = Math.min(1, Math.max(0, +frac || 0));
  lineDraw();
}

function lineSave() {
  const o = store.get("ln", {}),
    p = Math.round(100 * line.max);
  if (line.key && p > (o[line.key] || 0)) {
    o[line.key] = p;
    store.set("ln", o);
  }
}

// o'qish rejimi: sahifa chizilgach (render oxirida)
function lineStart() {
  if (line.mode || !READ_VIEWS.includes(state.view)) return;
  line.mode = "read";
  line.key = state.view === "lesson" ? `${state.id}:${TAB_ORDER.includes(state.tab) ? state.tab : "nazariya"}` : state.view;
  line.max = Math.min(1, (store.get("ln", {})[line.key] || 0) / 100);
  const key = line.key;
  let saveT = null;
  // settled: sahifa to'liq yuklangan deb hisoblanadi (ekranga sig'adigan qisqa sahifa — butunlay ko'rilgan)
  const calc = (settled) => {
    if (line.key !== key) return;
    const room = document.documentElement.scrollHeight - innerHeight;
    let f;
    if (room < 40) {
      const imgs = [...view.querySelectorAll("img")];
      if (!settled || !imgs.every((im) => im.complete)) return lineDraw(); // rasmlar hali yuklanmoqda
      f = 1;
    } else f = room - scrollY < 8 ? 1 : scrollY / room;
    if (f > line.max + 0.004) {
      line.max = Math.min(1, f);
      if (!saveT)
        saveT = setTimeout(() => {
          saveT = null;
          if (line.key === key) lineSave();
        }, 600);
    }
    lineDraw();
  };
  let raf = 0;
  line.fn = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      calc(false);
    });
  };
  window.addEventListener("scroll", line.fn, { passive: true });
  window.addEventListener("resize", line.fn, { passive: true });
  line.tmr = [1200, 3000, 6000].map((ms) => setTimeout(() => calc(true), ms));
  calc(false);
}

// ilova yopilayotganda (yoki fonga o'tganda) oxirgi joyni yo'qotmaslik
document.addEventListener("visibilitychange", () => {
  if (document.hidden && line.mode === "read") lineSave();
});

/* ===== src/js/app/40-formula-matn.js ===== */
/* Matn va formulalar: esc, tex (KaTeX), rich, bi (ikki tilli blok). */

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const MATH = /\$\$([\s\S]+?)\$\$|\$((?:[^$\\]|\\[\s\S])+?)\$/g;
function tex(src, display) {
  try {
    return katex.renderToString(src, {
      displayMode: display,
      throwOnError: false,
      strict: false,
      macros: { ...KATEX_MACROS },
    });
  } catch {
    return esc(src);
  }
}

// rasmga havola: [[F02]] -> "2-rasm" / "рис. 2" / "Fig. 2" (bosilganda rasmga o'tadi)
const FIGLBL = { uz: (n) => `${n}-rasm`, ru: (n) => `рис. ${n}`, en: (n) => `Fig. ${n}` };
// matn (+ **qalin**) va $..$ / $$..$$ formulalar -> HTML
function rich(text, L = lang) {
  if (text == null) return "";
  const parts = [];
  let s = String(text).replace(MATH, (m, d, i) => {
    parts.push([d ?? i, d !== undefined]);
    return `\u0000${parts.length - 1}\u0000`;
  });
  s = esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(
      /\[\[(F(\d+))\]\]/g,
      (m, id, n) => `<a class="figref" href="#fig-${id}" data-fig="${id}">${(FIGLBL[L] || FIGLBL.en)(+n)}</a>`,
    );
  return s.replace(/\u0000(\d+)\u0000/g, (m, n) => tex(parts[+n][0], parts[+n][1]));
}

// Ikki tilli blok: asosiy til + (uz/ru rejimida) ko'k rangdagi inglizcha tarjima
function bi(obj, tag = "div", cls = "") {
  if (!obj) return "";
  const main = obj[lang] ?? obj.uz ?? "";
  let html = `<${tag} class="${cls}">${rich(main, obj[lang] != null ? lang : "uz")}</${tag}>`;
  // sinf darslarida tarjima faqat inglizchasi tayyor bo'lsa ko'rsatiladi (noTr, 20-holat.js)
  if (lang !== "en" && obj.en && obj.en.trim() !== String(main).trim() && !noTr) {
    html += `<${tag} class="${cls} tr" lang="en">${rich(obj.en, "en")}</${tag}>`;
  }
  return `<div class="bi">${html}</div>`;
}

// o'zbekcha manbali qisqa matnni (variant, javob) har bir tilga moslash
const biLoc = (s) => ({ uz: s, ru: locIn(s, "ru"), en: locIn(s, "en") });

/* ===== src/js/app/45-yuklash-rasm.js ===== */
/* JSON yuklash, dars papkasi, kesh versiyasi, rasmni kattalashtirish va rasmga havolalar. */

// Yuklanmagan fayl keshda qolmaydi: keyingi urinishda qayta so'raladi.
let netFail = false; // oxirgi chizishdan beri tarmoq xatosi bo'lganmi (50-marshrut.js: internet qaytganda qayta chizadi)
async function getJSON(path) {
  if (!cache[path]) {
    const p = fetch(path, { cache: "no-cache" }).then((r) => {
      if (!r.ok) throw Object.assign(new Error(path), { status: r.status });
      return r.json().then((j) => {
        if (path === "darslar/index.json" && Array.isArray(j)) j.forEach((x) => x.rv && (RV[x.id] = x.rv));
        return j;
      });
    });
    cache[path] = p;
    p.catch((e) => {
      delete cache[path];
      if (!(e.status < 500)) netFail = true; // 404 kabi javoblar tarmoq xatosi emas
    });
  }
  return cache[path];
}

const base = (id) => `darslar/${id}/`;
// rasmlar ham yangi versiyada yuklansin (Telegram keshi eski rasmni ko'rsatmasligi uchun)
const VER = (document.querySelector('script[src^="app.js"]')?.src.match(/v=(\d+)/) || [])[1] || "";
// rasmlar versiyasi kod versiyasidan alohida: index.html dagi <meta name="rasm-v"> faqat rasmlar o'zgarganda yangilanadi
// (tools/rasm_siq.py, eksport.py) — kod yangilanganda o'quvchilar rasmlarni qayta yuklamaydi
const RVER = document.querySelector('meta[name="rasm-v"]')?.content || VER;
// dars rasmlari: har dars o'z versiyasi bilan (darslar/index.json → rv, tools/rasm_versiya.py) — yangi dars qo'shilganda
// boshqa darslar rasmlari qayta yuklanmaydi. index.json har dars sahifasidan oldin yuklanadi (getJSON quyida to'ldiradi).
const RV = {};
const rvOf = (id) => RV[id] || RVER;

function zoomable(root) {
  root.querySelectorAll("img").forEach((img) => {
    img.loading = "lazy";
    if (img.dataset.zm) return; // bir xil rasmga ikkinchi marta ulanmasin
    img.dataset.zm = "1";
    img.addEventListener("click", () => openViewer(img, root)); // kattalashtirish va burish oynasi (46-rasm-korish.js)
  });
}

// matndagi rasm havolasi: rasmga silliq o'tish va qisqa yoritish
document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest("a.figref");
  if (!a) return;
  e.preventDefault();
  const f = document.getElementById("fig-" + a.dataset.fig);
  if (!f) return;
  f.scrollIntoView({ behavior: "smooth", block: "center" });
  f.classList.remove("flash");
  void f.offsetWidth;
  f.classList.add("flash");
  haptic("success");
});

/* ===== src/js/app/46-rasm-korish.js ===== */
/* Rasmni kattalashtirib ko'rish oynasi — barcha rasmlar uchun (darslar, imtihon, xatolar daftari, sinov, GRE testlari).
   Imkoniyatlar: ikki barmoq / ikki marta bosish / g'ildirak bilan kattalashtirish (4× gacha) va surish; ⟳ — 90° burish;
   ‹ › yoki chapga-o'ngga surish — sahifadagi boshqa rasmlar; pastga surish, ✕, fon, Esc yoki Telegram «orqaga» — yopish.
   HD nusxa (darslar/<ID>/figures/hd/, tools/hd_rasmlar.py) faqat HD_LESSONS darslarida, rasm ochilganda yuklanadi;
   boshqa darslarda oddiy rasm kattalashtiriladi (HD so'rovi yuborilmaydi). */

// HD nusxasi bor darslar (sinov): K10-L00 — hamma rasmlar, K10-L01 — 1, 3, 5, 7-rasmlar (qolganlari oddiy)
const HD_LESSONS = ["K10-L00", "K10-L01"];
const hdSrc = (src) => {
  const m = /darslar\/([^/]+)\/figures\/[^/?]+\.png/.exec(src || "");
  return m && HD_LESSONS.includes(m[1]) ? src.replace("/figures/", "/figures/hd/") : null;
};
let zvClose = null; // oyna ochiq bo'lsa — uni yopuvchi funksiya (goBack shuni chaqiradi)

function zvCaption(img) {
  if (img.closest("figure")) return img.alt || "";
  const k = /-([SQH])(\d+)$/.exec(img.alt || "");
  return k ? `${t(T.zvKind[k[1]])} ${k[1]}${k[2]}` : img.alt || "";
}

function openViewer(img, root) {
  if (zvClose) zvClose();
  const list = [...root.querySelectorAll("img")].filter((x) => x.offsetParent !== null);
  if (!list.includes(img)) list.unshift(img);
  let cur = list.indexOf(img);
  const ov = document.createElement("div");
  ov.className = "zv";
  ov.setAttribute("role", "dialog");
  ov.setAttribute("aria-modal", "true");
  ov.innerHTML = `<div class="zv-stage"><img class="zv-img" alt="" draggable="false"></div>
    <div class="zv-top"><span class="zv-n"></span><span class="zv-sp"></span>
      <button class="zv-b zv-rot" type="button" aria-label="${esc(t(T.zvRot))}" title="${esc(t(T.zvRot))}">⟳</button>
      <button class="zv-b zv-x" type="button" aria-label="${esc(t(T.zvClose))}" title="${esc(t(T.zvClose))}">✕</button></div>
    <button class="zv-nav zv-prev" type="button" aria-label="${esc(t(T.prevLesson))}">‹</button>
    <button class="zv-nav zv-next" type="button" aria-label="${esc(t(T.nextLesson))}">›</button>
    <div class="zv-cap"></div><div class="zv-hint" hidden>${esc(t(T.zvHint))}</div>`;
  document.body.appendChild(ov);
  document.documentElement.classList.add("zv-open");
  const stage = $(".zv-stage", ov),
    zi = $(".zv-img", ov),
    cap = $(".zv-cap", ov),
    rotB = $(".zv-rot", ov);
  let s = 1,
    tx = 0,
    ty = 0,
    rot = 0,
    a = 16 / 9,
    w = 0,
    h = 0;

  // Telegram: rasm ochiq turganda pastga surish Mini App'ni yig'ib qo'ymasin
  let swipesWere = null;
  try {
    if (tg && tg.isVersionAtLeast && tg.isVersionAtLeast("7.7")) {
      swipesWere = tg.isVerticalSwipesEnabled;
      tg.disableVerticalSwipes();
    }
  } catch {}

  const box = () => {
    const r = stage.getBoundingClientRect();
    return { W: r.width, H: r.height, r };
  };
  const clampT = () => {
    const { W, H } = box();
    const ew = (rot ? h : w) * s,
      eh = (rot ? w : h) * s;
    const mx = Math.max(0, (ew - W) / 2),
      my = Math.max(0, (eh - H) / 2);
    tx = Math.min(mx, Math.max(-mx, tx));
    ty = Math.min(my, Math.max(-my, ty));
  };
  const paint = (anim) => {
    zi.classList.toggle("anim", !!anim);
    zi.style.transform = `translate(-50%,-50%) translate(${tx}px,${ty}px) rotate(${rot}deg) scale(${s})`;
  };
  const layout = () => {
    stage.style.bottom = cap.offsetHeight + "px";
    const { W, H } = box();
    const fw = rot ? H : W,
      fh = rot ? W : H; // burilganda rasm eni ekran balandligi bo'ylab yotadi
    w = Math.min(fw, fh * a);
    h = w / a;
    zi.style.width = w + "px";
    zi.style.height = h + "px";
    clampT();
    paint(false);
  };
  const zoomAt = (ns, px, py, anim) => {
    ns = Math.min(4, Math.max(1, ns));
    tx = px - ((px - tx) * ns) / s;
    ty = py - ((py - ty) * ns) / s;
    s = ns;
    if (s === 1) tx = ty = 0;
    clampT();
    paint(anim);
  };
  const reset = (anim) => {
    s = 1;
    tx = ty = 0;
    paint(anim);
  };

  const show = (i) => {
    cur = i;
    const src = list[i];
    reset(false);
    zi.style.opacity = "";
    cap.textContent = zvCaption(src);
    $(".zv-n", ov).textContent = list.length > 1 ? `${i + 1} / ${list.length}` : "";
    $(".zv-prev", ov).hidden = i === 0;
    $(".zv-next", ov).hidden = i === list.length - 1;
    const fit = () => {
      if (src.naturalWidth) a = src.naturalWidth / src.naturalHeight;
      layout();
      // keng rasm va tik ekran — burish tugmasini ajratib ko'rsatish
      rotB.classList.toggle("hint", !rot && a > 1.2 && innerHeight > innerWidth * 1.2);
    };
    zi.src = src.src;
    if (src.complete && src.naturalWidth) fit();
    else src.addEventListener("load", fit, { once: true }), (zi.onload = fit);
    const hd = hdSrc(src.src);
    if (hd) {
      const pre = new Image();
      pre.onload = () => {
        if (cur === i && zvClose) zi.src = hd;
      };
      pre.src = hd;
    }
  };
  const go = (d) => {
    const j = cur + d;
    if (j >= 0 && j < list.length) show(j);
    else paint(true);
  };

  // ---- barmoq / sichqoncha ----
  const P = new Map();
  let g = null,
    lastTap = 0,
    tapTimer = 0;
  const loc = (e) => {
    const { r } = box();
    return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 };
  };
  const onDown = (e) => {
    if (e.target.closest("button")) return;
    $(".zv-hint", ov).classList.add("off");
    ov.setPointerCapture && ov.setPointerCapture(e.pointerId);
    P.set(e.pointerId, loc(e));
    const pts = [...P.values()];
    if (pts.length === 2) {
      const [p, q] = pts;
      g = {
        pinch: true,
        d0: Math.hypot(p.x - q.x, p.y - q.y) || 1,
        s0: s,
        m0: { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 },
        t0: { x: tx, y: ty },
      };
    } else if (pts.length === 1) g = { p0: pts[0], t0: { x: tx, y: ty }, moved: false, at: Date.now(), onImg: e.target === zi };
  };
  const onMove = (e) => {
    if (!P.has(e.pointerId) || !g) return;
    P.set(e.pointerId, loc(e));
    const pts = [...P.values()];
    if (g.pinch && pts.length >= 2) {
      const [p, q] = pts;
      const ns = Math.min(4, Math.max(0.8, (g.s0 * Math.hypot(p.x - q.x, p.y - q.y)) / g.d0));
      const m = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
      tx = m.x - ((g.m0.x - g.t0.x) * ns) / g.s0;
      ty = m.y - ((g.m0.y - g.t0.y) * ns) / g.s0;
      s = ns;
      paint(false);
      return;
    }
    if (g.pinch) return;
    const dx = pts[0].x - g.p0.x,
      dy = pts[0].y - g.p0.y;
    if (Math.hypot(dx, dy) > 8) g.moved = true;
    if (!g.moved) return;
    if (s > 1.01) {
      tx = g.t0.x + dx;
      ty = g.t0.y + dy;
      clampT();
      paint(false);
    } else {
      // kattalashtirilmagan: chapga-o'ngga — boshqa rasm, pastga — yopish
      g.swipe = Math.abs(dx) > Math.abs(dy) ? "x" : dy > 0 ? "y" : null;
      tx = g.swipe === "x" ? dx : 0;
      ty = g.swipe === "y" ? dy : 0;
      zi.style.opacity = g.swipe === "y" ? String(Math.max(0.3, 1 - dy / 400)) : "";
      paint(false);
    }
  };
  const onUp = (e) => {
    if (!P.has(e.pointerId)) return;
    const p = P.get(e.pointerId);
    P.delete(e.pointerId);
    if (!g) return;
    if (g.pinch) {
      if (P.size === 0) {
        if (s < 1.02) reset(true);
        else {
          clampT();
          paint(true);
        }
        g = null;
      } else g = { p0: [...P.values()][0], t0: { x: tx, y: ty }, moved: true };
      return;
    }
    const st = g;
    g = null;
    if (st.moved) {
      if (s <= 1.01 && st.swipe === "x" && Math.abs(tx) > 60) return go(tx < 0 ? 1 : -1);
      if (s <= 1.01 && st.swipe === "y" && ty > 90) return close();
      if (s <= 1.01) {
        zi.style.opacity = "";
        reset(true);
      }
      return;
    }
    // bosish: ikki marta — kattalashtirish/qaytarish; bir marta — fonda yopish, rasmda panellarni yashirish
    const now = Date.now();
    if (now - lastTap < 300) {
      clearTimeout(tapTimer);
      lastTap = 0;
      if (s > 1.01) reset(true);
      else zoomAt(2.5, p.x, p.y, true);
      return;
    }
    lastTap = now;
    tapTimer = setTimeout(() => {
      if (st.onImg || s > 1.01) ov.classList.toggle("bare");
      else close();
    }, 280);
  };
  ov.addEventListener("pointerdown", onDown);
  ov.addEventListener("pointermove", onMove);
  ov.addEventListener("pointerup", onUp);
  ov.addEventListener("pointercancel", onUp);
  ov.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const p = loc(e);
      zoomAt(s * Math.exp(-e.deltaY * 0.0015), p.x, p.y, false);
    },
    { passive: false },
  );
  $(".zv-x", ov).addEventListener("click", () => close());
  $(".zv-prev", ov).addEventListener("click", () => go(-1));
  $(".zv-next", ov).addEventListener("click", () => go(1));
  rotB.addEventListener("click", () => {
    rot = rot ? 0 : 90;
    rotB.classList.remove("hint");
    rotB.classList.toggle("on", !!rot);
    s = 1;
    tx = ty = 0;
    zi.classList.add("anim");
    layout();
    paint(true);
  });
  const onKey = (e) => {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === "ArrowRight") go(1);
    else if (e.key === "r" || e.key === "R") rotB.click();
  };
  const onResize = () => layout();
  document.addEventListener("keydown", onKey);
  addEventListener("resize", onResize);

  function close() {
    if (!zvClose) return true;
    zvClose = null;
    clearTimeout(tapTimer);
    document.removeEventListener("keydown", onKey);
    removeEventListener("resize", onResize);
    document.documentElement.classList.remove("zv-open");
    try {
      if (swipesWere) tg.enableVerticalSwipes();
    } catch {}
    ov.remove();
    return true;
  }
  zvClose = close;
  // birinchi uch marta: qisqa ko'rsatma
  const n = store.get("zvHint", 0);
  if (n < 3) {
    store.set("zvHint", n + 1);
    const hn = $(".zv-hint", ov);
    hn.hidden = false;
    setTimeout(() => hn.classList.add("off"), 3500);
  }
  show(cur);
}

/* ===== src/js/app/50-marshrut.js ===== */
/* Sahifalar orasida o'tish: go, goBack, render; aniq joyga o'tish (focusJoy). */

function go(s) {
  Object.assign(state, s);
  render();
  syncBack();
  window.scrollTo(0, 0);
}

function goBack() {
  if (zvClose) return zvClose(); // kattalashtirilgan rasm ochiq — avval uni yopish
  if (full) return setFull(false); // «To'la ekran» — avval oddiy rejimga
  if (state.view === "lesson") go({ view: "module", mod: state.mod || "M1", sub: sinfOf(state.id) });
  else if (state.view === "module" && state.sub) go({ view: "module", sub: null }); // sinf -> «Sinflar bo'yicha»
  else if (state.viaGuide && ["module", "about", "tests"].includes(state.view))
    go({ view: "guide", viaGuide: false }); // qo'llanmadan ochilgan modul
  else if (extViews[state.view] && extViews[state.view].back) go(extViews[state.view].back());
  else go({ view: "home" });
}

function syncBack() {
  const deep = state.view !== "home";
  $("#back").hidden = !!tg || !deep;
  try {
    tg && (deep ? tg.BackButton.show() : tg.BackButton.hide());
  } catch {}
}

$("#back").addEventListener("click", goBack);
// darsda tillar ixcham: faqat tanlangan til ko'rinadi, bosilsa — uchalasi ochiladi (sarlavha nomi uchun joy)
document.querySelectorAll(".langs button").forEach((b) =>
  b.addEventListener("click", (e) => {
    const box = b.parentElement;
    if (document.documentElement.dataset.view === "lesson" && !box.classList.contains("open")) {
      e.stopPropagation();
      box.classList.add("open");
      return;
    }
    box.classList.remove("open");
    if (b.dataset.lang === lang && b.dataset.lang === userLang) return;
    userLang = lang = b.dataset.lang;
    store.set("lang", lang);
    paintLang();
    render();
  }),
);
document.addEventListener("click", () => {
  const box = $(".langs.open");
  if (box) box.classList.remove("open");
});
function paintLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll(".langs button").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
}

function header(kicker, title) {
  $("#kicker").textContent = kicker;
  const h = $("#title");
  h.textContent = title;
  h.classList.remove("open");
}
// darsda uzun sarlavha 3 qatorgacha qisqartiriladi (style/95-dizayn-v2.css); bosilsa to'liq ochiladi / yopiladi
$("#title").addEventListener("click", (e) => {
  if (state.view === "lesson") e.currentTarget.classList.toggle("open");
});

function fail() {
  view.innerHTML = `<div class="card err">${esc(t(T.loadErr))}</div>`;
  $(".err", view).addEventListener("click", () => render()); // xabarni bosish ham qayta urinadi
}

// internet qaytganda yoki ilovaga qaytilganda — yuklanmay qolgan sahifani qayta chizish
const retry = () => {
  if (netFail && !document.hidden) render();
};
window.addEventListener("online", retry);
document.addEventListener("visibilitychange", retry);

// Har bir chizishning raqami bor. Sahifa funksiyasi boshida `const live = fresh()` oladi va har bir `await` dan keyin
// `if (!live()) return;` qiladi: sekin yuklangan eski sahifa foydalanuvchi ochgan yangi sahifa ustiga chizilmaydi.
let renderNo = 0;
const fresh = () => {
  const n = renderNo;
  return () => n === renderNo;
};

// Admin panel (admin.js) faqat kerak bo'lganda yuklanadi — o'quvchilarga yuklanmaydi. Fayl o'zi ro'yxatdan o'tib,
// sahifani qayta chizadi (admin/80-testlar.js oxiri). Yuklanmasa — oddiy «yuklab bo'lmadi» kartasi.
let adminScript = null;
function loadAdmin() {
  if (adminScript) return;
  adminScript = document.createElement("script");
  adminScript.src = `admin.js?v=${VER}`;
  adminScript.onerror = () => {
    adminScript.remove();
    adminScript = null;
    if (state.view === "admin") {
      netFail = true;
      fail();
    }
  };
  document.body.appendChild(adminScript);
}

// qo'shimcha modullar o'z sahifasini qo'shishi mumkin: GRE.addView("profil", async () => {...}) (progress.js)
const extViews = {};
// sinf darsining inglizchasi tayyormi: eksport.py index.json ga title.en ni faqat tarjima qilingan darsga yozadi
async function sinfEn() {
  // sinf nazorat testi: inglizchasi bor bo'lsa, test.json da title.en bo'ladi (_nazorat/build.py)
  if (state.view === "sinov") {
    const T = await getJSON(`sinov/${(state.sid || "").toUpperCase()}/test.json`).catch(() => null);
    return !!(T && T.title && T.title.en);
  }
  if (state.view !== "lesson") return false;
  const idx = await getJSON("darslar/index.json").catch(() => []);
  return idx.some((x) => x.id === state.id && x.title && x.title.en);
}
async function render() {
  renderNo++;
  netFail = false;
  document.documentElement.dataset.view = state.view; // dizayn v2: darsda ixcham sarlavha (style/95-dizayn-v2.css)
  fsSync(); // «To'la ekran»: darsdan chiqilsa — oddiy rejim (32-toliq-ekran.js)
  lineReset(); // bajarilish chizig'i (36-chiziq.js)
  const live = fresh();
  const mono = isMono(state);
  const sinf = !mono && isSinf(state) && !(await sinfEn());
  if (!live()) return;
  lang = mono ? "uz" : sinf && userLang === "en" ? "uz" : userLang;
  noTr = mono || sinf || state.view === "sinov"; // testda ostma-ust tarjima yo'q, til tugmasi bilan almashtiriladi
  hdPaint();
  document.documentElement.lang = lang;
  $(".langs").style.visibility = mono ? "hidden" : "";
  const enB = $('.langs button[data-lang="en"]');
  if (enB) enB.hidden = sinf;
  document.querySelectorAll(".langs button").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
  try {
    if (extViews[state.view]) {
      $("#tabs").hidden = true;
      await extViews[state.view]();
    } else if (state.view === "home") await home();
    else if (state.view === "module") await moduleView(state.mod);
    else if (state.view === "about") await about();
    else if (state.view === "guide") await guideView();
    else if (state.view === "lesson") {
      await lesson(state.id, TAB_ORDER.includes(state.tab) ? state.tab : "nazariya");
      if (!live()) return;
      focusJoy();
      window.GRE.emit("render", state);
    } else {
      $("#tabs").hidden = true;
      view.innerHTML = `<div class="card muted">…</div>`;
      if (state.view === "admin") loadAdmin();
    } // kengaytma sahifa (admin.js) hali yuklanmagan
    if (!live()) return;
    lineStart(); // test sahifasi G.line(...) chaqirmagan bo'lsa — o'qish rejimi
    window.GRE.emit("view", state); // har qanday sahifa chizilgandan keyin (progress.js)
  } catch (e) {
    console.error(e);
    if (live()) fail();
  }
}

// aniq joyga o'tish (deep link yoki "Joyini ko'rsatish"): yopiq yechimni ochadi, blokni yoritadi
function focusJoy() {
  const a = state.joy;
  state.joy = null;
  if (!a) return;
  const el = view.querySelector(`[data-a="${CSS.escape(a)}"]`);
  if (!el) return;
  const sol = el.closest(".sol[hidden]");
  if (sol) {
    sol.hidden = false;
    const b = view.querySelector(`button[data-i="${sol.id.slice(3)}"]`);
    if (b) b.textContent = t(T.hide);
  }
  requestAnimationFrame(() => {
    el.scrollIntoView({ block: "center" });
    el.classList.remove("joyflash");
    void el.offsetWidth;
    el.classList.add("joyflash");
  });
  // yuqoridagi rasmlar keyin yuklanib sahifani surib yuborsa — blokni qayta markazga olib kelish
  [300, 800, 1600, 2600].forEach((ms) =>
    setTimeout(() => {
      if (!el.isConnected) return;
      const r = el.getBoundingClientRect();
      if (r.top < 60 || r.bottom > innerHeight - 80) el.scrollIntoView({ block: "center" });
    }, ms),
  );
}

/* ===== src/js/app/60-bosh-sahifa.js ===== */
/* Bosh sahifa: modullar kartalari. */

const openMod = (m, extra = {}) =>
  go({ ...(m.about ? { view: "about" } : m.tests ? { view: "tests" } : { view: "module", mod: m.id, sub: null }), ...extra });
async function home() {
  const live = fresh();
  $("#tabs").hidden = true;
  state.viaGuide = false;
  header("GRE PHYSICS · UZ", t(T.modules));
  const [M, idx] = await Promise.all([getJSON("moduller.json"), getJSON("darslar/index.json")]);
  // GRE Practice Tests module (testlar.js): English only, its own index
  const tix = M.modules.some((m) => m.tests) ? await getJSON("testlar/index.json").catch(() => null) : null;
  if (!live()) return;
  view.innerHTML =
    `<div class="hero">${bi(M.hero.title, "div", "ht")}${bi(M.hero.sub, "div", "hs")}</div><div class="mods">` +
    (M.guide
      ? `<button class="card gd-entry" id="gdEntry" type="button"><span class="mnum" aria-hidden="true">${ic("compass")}</span>
          <span class="gd-tx"><span class="mk">${esc(t(M.guide.kicker))}</span><b>${esc(t(M.guide.title))} <span class="gd-tag">(${esc(t(M.guide.tag))})</span></b><span class="muted">${esc(t(M.guide.sub))}</span></span><span class="chev">›</span></button>`
      : "") +
    M.modules
      .map((m) => {
        if (m.tests) {
          const ready = tix ? tix.tests.filter((x) => x.ready).length : 0;
          return `<button class="card mod" data-id="${m.id}" lang="en">
            <div class="mtop"><div class="mnum" aria-hidden="true">${String(m.n).padStart(2, "0")}</div><div class="mk">Module ${m.n}</div></div>
            <div class="mbody"><div class="mt">${esc(m.title.en)}</div><div class="mmeta"><span class="chip ${ready ? "ok" : ""}">${ready} ready</span>
            <span class="muted">${m.planned} tests planned</span></div></div></button>`;
        }
        const ready = idx.filter((L) => L.module === m.id).length;
        const meta = m.about
          ? ""
          : `<div class="mmeta"><span class="chip ${ready ? "ok" : ""}">${ready} ${esc(t(T.ready))}</span>
            <span class="muted">${m.planned} ${esc(t(T.lessons))} ${esc(t(T.planned))}</span></div>`;
        return `<button class="card mod" data-id="${m.id}">
            <div class="mtop"><div class="mnum" aria-hidden="true">${String(m.n).padStart(2, "0")}</div><div class="mk">${m.n}-${esc(t(T.module))}</div></div>
            <div class="mbody">${bi(m.title, "div", "mt")}${meta}</div></button>`;
      })
      .join("") +
    `</div>`;
  view
    .querySelectorAll(".mod")
    .forEach((b) => b.addEventListener("click", () => openMod(M.modules.find((x) => x.id === b.dataset.id))));
  if (M.guide) $("#gdEntry").addEventListener("click", () => go({ view: "guide" }));
}

/* ===== src/js/app/62-qollanma.js ===== */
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

/* ===== src/js/app/64-modul.js ===== */
/* Modul sahifasi: darslar ketma-ketligi.
   «Sinflar bo'yicha» (M10): qism modullar — plan'dagi `sub` li sarlavha yangi qism modulni (sinfni) boshlaydi,
   `sub` siz sarlavha — qism modul ichidagi bo'lim (masalan, 11-sinf: «Fizika», «Astronomiya»).
   state.sub bo'lmasa — qism modullar ro'yxati, bo'lsa — shu sinf darslari. Havola: ?startapp=sinf__9 */

function subGroups(plan) {
  const out = [];
  (plan || []).forEach((p) => {
    if (p.head && p.sub) out.push({ ...p, plan: [] });
    else if (out.length) out[out.length - 1].plan.push(p);
  });
  return out;
}

function lessonRows(plan, byId, mono) {
  let no = plan[0] && /-L00$/.test(plan[0].id) && mono ? -1 : 0; // M9: raqam dars kodi bilan bir xil (L00 — 0)
  return plan
    .map((p) => {
      if (p.head) {
        no = 0; // sarlavhadan keyin raqamlash 1 dan
        return `<div class="shead">${esc(t(p.head))}</div>`;
      }
      if (p.sinov)
        return `<${p.ready ? "button" : "div"} class="lrow ${p.ready ? "sinov" : "off"}" data-sid="${p.sinov}">
          <div class="lnum sn-num">✍</div><div class="lbody"><div class="lhead"><span class="code">${/^K/.test(p.sinov) ? esc(t({ uz: "NAZORAT", ru: "КОНТРОЛЬ" })) : "SINOV"}</span><span class="chip ${p.ready ? "ok" : ""}">${esc(t(p.ready ? T.ready : T.later))}</span></div>
          ${bi(p.title, "div", "lt")}${p.sub ? `<div class="stats"><span>${esc(typeof p.sub === "string" ? p.sub : t(p.sub))}</span></div>` : ""}</div>${p.ready ? '<div class="chev">›</div>' : ""}</${p.ready ? "button" : "div"}>`;
      const i = no++;
      const L = byId[p.id];
      const stats = L
        ? `<div class="stats">${Object.entries(L.counts)
            .map(([k, n]) => `<span>${n} ${esc(t(T.counts[k]))}</span>`)
            .join("")}</div>`
        : "";
      const chip = L
        ? `<span class="chip ok">${esc(t(T.ready))}</span>`
        : `<span class="chip">${esc(t(T.later))}</span>`;
      return `<${L ? "button" : "div"} class="lrow ${L ? "lesson" : "off"}" data-id="${p.id}">
          <div class="lnum">${i + 1}</div>
          <div class="lbody"><div class="lhead"><span class="code">${p.id}</span>${chip}</div>${bi(p.title, "div", "lt")}${stats}</div>
          ${L ? '<div class="chev">›</div>' : ""}</${L ? "button" : "div"}>`;
    })
    .join("");
}

const metaLine = (ready, planned) =>
  `<div class="mmeta"><span class="chip ${ready ? "ok" : ""}">${ready} ${esc(t(T.ready))}</span>
        <span class="muted">${planned} ${esc(t(T.lessons))} ${esc(t(T.planned))}</span></div>`;

async function moduleView(mid) {
  const live = fresh();
  $("#tabs").hidden = true;
  const [M, idx] = await Promise.all([getJSON("moduller.json"), getJSON("darslar/index.json")]);
  if (!live()) return;
  const m = M.modules.find((x) => x.id === mid) || M.modules[0];
  const lessons = idx.filter((L) => L.module === m.id);
  const byId = Object.fromEntries(lessons.map((L) => [L.id, L]));
  const groups = subGroups(m.plan);
  const g = groups.find((x) => x.sub === state.sub);
  if (groups.length && !g) return subIndex(m, groups, byId);
  const plan = g ? g.plan : m.plan && m.plan.length ? m.plan : lessons.map((L) => ({ id: L.id, title: L.title }));
  const rows = lessonRows(plan, byId, m.mono);
  let top;
  if (g) {
    const ids = g.plan.filter((p) => p.id).map((p) => p.id);
    header(`${m.n}-${t(T.module)} · ${t(m.title)}`, t(g.head));
    top =
      `<nav class="subnav" aria-label="${esc(t(T.subs))}">${groups
        .map((x) => `<button type="button" data-sub="${x.sub}" class="${x === g ? "on" : ""}">${esc(t(x.head))}</button>`)
        .join("")}</nav>` +
      `<section class="card">${bi(g.head, "h2")}${g.desc ? bi(g.desc, "p") : ""}${metaLine(ids.filter((x) => byId[x]).length, ids.length)}</section>`;
  } else {
    header(`${m.n}-${t(T.module)}`, t(m.title));
    top = `<section class="card">${bi(m.title, "h2")}${bi(m.desc, "p")}${metaLine(lessons.length, m.planned)}</section>`;
  }
  view.innerHTML =
    top +
    (plan.length
      ? `<section class="card seq"><h2>${esc(t(T.sequence))}</h2>${rows}</section>`
      : `<div class="card muted">${esc(t(T.soon))}</div>`);
  view
    .querySelectorAll(".lesson")
    .forEach((b) =>
      b.addEventListener("click", () => go({ view: "lesson", id: b.dataset.id, tab: "nazariya", mod: m.id })),
    );
  view
    .querySelectorAll("button.sinov")
    .forEach((b) => b.addEventListener("click", () => go({ view: "sinov", sid: b.dataset.sid })));
  view
    .querySelectorAll(".subnav button")
    .forEach((b) => b.addEventListener("click", () => go({ view: "module", mod: m.id, sub: b.dataset.sub })));
}

// «Sinflar bo'yicha»: qism modullar (sinflar) ro'yxati
function subIndex(m, groups, byId) {
  header(`${m.n}-${t(T.module)}`, t(m.title));
  const ready = Object.keys(byId).length;
  const rows = groups
    .map((g) => {
      const ids = g.plan.filter((p) => p.id).map((p) => p.id);
      const r = ids.filter((x) => byId[x]).length;
      const parts = g.plan.filter((p) => p.head).map((p) => t(p.head));
      return `<button class="lrow subm" type="button" data-sub="${g.sub}" data-ids="${ids.join(",")}">
          <div class="lnum">${esc(g.sub)}</div>
          <div class="lbody"><div class="lhead"><span class="chip ${r ? "ok" : ""}">${r} ${esc(t(T.ready))}</span>
          <span class="muted">${ids.length} ${esc(t(T.lessons))}${parts.length ? " · " + esc(parts.join(", ")) : ""}</span></div>
          ${bi(g.head, "div", "lt")}${g.desc ? `<div class="sdesc">${esc(t(g.desc))}</div>` : ""}</div>
          <div class="chev">›</div></button>`;
    })
    .join("");
  view.innerHTML =
    `<section class="card">${bi(m.title, "h2")}${bi(m.desc, "p")}${metaLine(ready, m.planned)}</section>` +
    `<section class="card seq"><h2>${esc(t(T.subs))}</h2>${rows}</section>`;
  view
    .querySelectorAll(".subm")
    .forEach((b) => b.addEventListener("click", () => go({ view: "module", mod: m.id, sub: b.dataset.sub })));
}

/* ===== src/js/app/66-gre-haqida.js ===== */
/* «GRE Physics haqida» sahifasi. */

async function about() {
  const live = fresh();
  $("#tabs").hidden = true;
  const M = await getJSON("moduller.json");
  if (!live()) return;
  const m = M.modules.find((x) => x.about);
  header(`${m.n}-${t(T.module)}`, t(m.title));
  view.innerHTML = `<article class="card md">${blocks(M.about, "")}</article>`;
}

/* ===== src/js/app/68-bloklar.js ===== */
/* Kontent bloklari (nazariya va «GRE haqida»): h2, p, li, formula, rasm, dars maqsadi, jadval, belgilar, havolalar.
 * Yangi blok turi shu yerga qo'shiladi (data-a ankeri bilan — izoh tizimi uchun). */

function blocks(list, figBase, rv = RVER) {
  let html = "",
    inList = false;
  const closeList = () => {
    if (inList) {
      html += "</ul>";
      inList = false;
    }
  };
  list.forEach((b, i) => {
    const a = "n" + i;
    if (b.t !== "li") closeList();
    if (b.t === "h1") return;
    else if (b.t === "h2") html += A(bi(b, "h2"), a);
    else if (b.t === "p") html += A(bi(b, "p"), a);
    else if (b.t === "note") html += A(bi(b, "p", "note"), a);
    else if (b.t === "li") {
      if (!inList) {
        html += `<ul class="blist">`;
        inList = true;
      }
      html += `<li data-a="${a}">${bi(b, "div")}</li>`;
    } else if (b.t === "m") html += `<div class="fm" data-a="${a}">${tex(b.m, true)}</div>`;
    else if (b.t === "fig")
      html += `<figure id="fig-${b.fig}" data-a="${a}" data-fig="${b.fig}"><img src="${figBase}${b.src[lang] || b.src.uz}?v=${rv}" alt="${esc(t(b.cap || {}) || b.fig)}">
          ${b.cap ? `<figcaption>${bi(b.cap, "span")}</figcaption>` : ""}</figure>`;
    else if (b.t === "goal")
      html += `<table class="goal" data-a="${a}"><caption>🎯 ${esc(t(T.goal))}${
        b.rows.some((r) => r.a) ? `<small>${esc(t(T.goalTap))}</small>` : ""
      }</caption>
        <thead><tr><th>${esc(t(T.goalK))}</th><th>${esc(t(T.goalV))}</th></tr></thead>
        <tbody>${b.rows
          .map(
            (r) =>
              `<tr${r.a ? ` data-go="${r.a}" tabindex="0" role="link"` : ""}><th scope="row">${bi(r.k)}</th><td>${bi(r.v)}</td></tr>`,
          )
          .join("")}</tbody></table>`;
    else if (b.t === "tbl")
      html += `<div class="tbl">${b.rows
        .map(
          (r, k) => `<div class="trow" data-a="${a}r${k}"><div class="tn">${bi(r, "div")}</div>
          <div class="tv">${r.m ? tex(r.m, false) : esc(r.v)}</div></div>`,
        )
        .join("")}</div>`;
    else if (b.t === "leg")
      html += `<div class="leg">${b.rows
        .map(
          (r, k) => `<div class="lgrow" data-a="${a}r${k}">
          <div class="lh"><span class="ls">${tex(r.s, false)}</span><span class="lu"><span class="muted">${esc(t(T.unitL))}:</span> ${tex(r.u, false)}</span></div>
          <div class="lm">${bi(r, "div")}</div><div class="lx">${bi({ uz: r.uu, ru: r.ur, en: r.ue }, "div")}</div></div>`,
        )
        .join("")}</div>`;
    else if (b.t === "links")
      html += `<div class="links">${b.items.map((x) => `<a class="btn ghost wide" href="${x.url}" target="_blank" rel="noopener">${esc(t(x))} ↗</a>`).join("")}</div>`;
  });
  closeList();
  return html;
}

/* ===== src/js/app/69-maqsad-natija.js ===== */
/* «Dars maqsadi» jadvali: qatorni bosish — bo'limga o'tish; test natijasi tushunchalar bo'yicha.
 * Ma'lumot: theory.json dagi goal bloki — rows[i].a (bo'lim sarlavhasi ankeri), rows[i].q (test savollari: "Q01", ...).
 * Natija test javoblaridan olinadi (store `${id}:quiz`), serverga hech narsa yuborilmaydi. */

// bo'lim sarlavhasiga o'tish (yuqoridagi qopqoq ostida qolmasligi uchun 70 px yuqoriroq). Yo'lda rasmlar yuklanib
// sahifani surib yuborishi mumkin — shuning uchun bir necha marta qayta tekislanadi (focusJoy dagidek).
function goalJump(a) {
  const el = view.querySelector(`[data-a="${CSS.escape(a)}"]`);
  if (!el) return;
  const put = () => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 70);
  put();
  el.classList.remove("joyflash");
  void el.offsetWidth;
  el.classList.add("joyflash");
  haptic();
  [150, 400, 900, 1600].forEach((ms) =>
    setTimeout(() => {
      const top = el.isConnected && el.getBoundingClientRect().top;
      if (top !== false && Math.abs(top - 70) > 30) put();
    }, ms),
  );
}
const goalRow = (e) => e.target.closest && e.target.closest("table.goal tr[data-go]");
document.addEventListener("click", (e) => {
  const tr = goalRow(e);
  if (!tr || !view.contains(tr)) return;
  const s = window.getSelection && getSelection();
  if (s && !s.isCollapsed && tr.contains(s.anchorNode)) return; // matn belgilanayotgan bo'lsa (izoh) — o'tmaymiz
  goalJump(tr.dataset.go);
});
document.addEventListener("keydown", (e) => {
  const tr = goalRow(e);
  if (tr && (e.key === "Enter" || e.key === " ")) {
    e.preventDefault();
    goalJump(tr.dataset.go);
  }
});

// har bir qator bo'yicha: n — savollar, done — javob berilgan, ok — to'g'ri; items — [{k, cls}]
function goalStats(g, Q, st) {
  const at = Object.fromEntries(Q.map((q, k) => [sid(q.id), k]));
  const one = (s) => {
    const k = at[s];
    if (k === undefined) return null;
    const q = Q[k],
      a = (st.a || {})[q.id];
    return { k, cls: a === undefined ? "nil" : a === q.correct ? "ok" : "bad" };
  };
  const sum = (items) => ({
    items,
    n: items.length,
    done: items.filter((x) => x.cls !== "nil").length,
    ok: items.filter((x) => x.cls === "ok").length,
  });
  const rows = g.rows.map((r) => sum((r.q || []).map(one).filter(Boolean)));
  const used = new Set(g.rows.flatMap((r) => r.q || []));
  const other = sum(Q.filter((q) => !used.has(sid(q.id))).map((q) => one(sid(q.id))));
  return { rows, other };
}
const goalCls = (s) => (s.ok === s.done ? "ok" : 2 * s.ok >= s.done ? "mid" : "bad");
const goalOf = (B) => {
  const g = (B || []).find((b) => b.t === "goal");
  return g && g.rows.some((r) => r.q && r.q.length) ? g : null;
};

// nazariya: jadvaldagi tushuncha yonida test natijasi (javob berilgan bo'lsa)
async function goalBadges(id, B) {
  const g = goalOf(B);
  const st = store.get(`${id}:quiz`, null);
  if (!g || !st || !Object.keys(st.a || {}).length) return;
  const live = fresh();
  const Q = await getJSON(`${base(id)}quiz.json`).catch(() => null);
  if (!live() || !Q) return;
  const S = goalStats(g, Q, st);
  view.querySelectorAll("table.goal tbody tr").forEach((tr, k) => {
    const s = S.rows[k];
    if (!s || !s.done || $(".gbadge", tr)) return;
    $("th", tr).insertAdjacentHTML(
      "beforeend",
      `<span class="gbadge ${goalCls(s)}">${s.ok === s.n ? "✓ " : ""}${s.ok}/${s.n}</span>`,
    );
  });
}

// test natijasi sahifasi: tushunchalar bo'yicha karta. openQ(k) — k-savolni ochadi
async function goalCard(id, Q, st, openQ) {
  const live = fresh();
  const B = await getJSON(`${base(id)}theory.json`).catch(() => null);
  const score = $(".card.score", view);
  if (!live() || !score || $("#goalRes", view)) return;
  const g = goalOf(B);
  if (!g) return;
  const S = goalStats(g, Q, st);
  const dots = (s) =>
    `<div class="gr-q">${s.items.map((x) => `<span class="${x.cls}" data-k="${x.k}">${x.k + 1}</span>`).join("")}</div>`;
  const row = (head, s, a) => {
    const c = goalCls(s);
    return `<div class="gr"><div class="gr-top"><div class="gr-k">${head}</div><b class="gr-n ${c}">${s.ok}/${s.n}</b></div>
      <div class="gr-bar"><i class="${c}" style="width:${Math.round((100 * s.ok) / Math.max(1, s.n))}%"></i></div>
      <div class="gr-foot">${dots(s)}${
        a ? `<button class="gr-go ${c === "ok" ? "" : "on"}" data-go="${a}">📘 ${esc(t(T.goalRev))} ›</button>` : ""
      }</div></div>`;
  };
  const html = g.rows.map((r, k) => (S.rows[k].n ? row(bi(r.k), S.rows[k], r.a) : "")).join("");
  score.insertAdjacentHTML(
    "afterend",
    `<section class="card goal-res" id="goalRes"><h3>🎯 ${esc(t(T.goalRes))}</h3>${html}${
      S.other.n ? row(`<span class="muted">${esc(t(T.goalOther))}</span>`, S.other, null) : ""
    }<div class="muted gr-hint">${esc(t(T.goalDots))}</div></section>`,
  );
  const box = $("#goalRes", view);
  box.querySelectorAll(".gr-q span").forEach((d) => d.addEventListener("click", () => openQ(+d.dataset.k)));
  box.querySelectorAll(".gr-go").forEach((b) =>
    b.addEventListener("click", () => go({ tab: "nazariya", joy: b.dataset.go })),
  );
}

/* ===== src/js/app/70-dars.js ===== */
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

/* ===== src/js/app/72-lugat.js ===== */
/* Dars: lug'at bo'limi. */

async function glossary(id) {
  const live = fresh();
  const g = await getJSON(`${base(id)}glossary.json`);
  if (!live()) return;
  const sinf = /^K\d/.test(id); // «Sinflar bo'yicha»: tarjima — ikkinchi til (uz ↔ ru; EN rejimida — uz)
  const alt = sinf ? (lang === "uz" ? "ru" : "uz") : "en";
  const nom = (s) => (sinf ? String(s).replace(/ \(\d+th grade\)$/, "") : s); // ichki kalit belgisi ko'rsatilmaydi
  view.innerHTML = `<input class="search" type="search" placeholder="${esc(t(T.search))}"><div class="card" id="gl"></div>`;
  const box = $("#gl");
  const paint = (q) => {
    const rows = g
      .map((x, i) => ({ ...x, i }))
      .filter((x) => !q || [x.en, x[lang], x[alt], x.def ? t(x.def) : ""].join(" ").toLowerCase().includes(q));
    box.innerHTML =
      rows
        .map(
          (x) => `<div class="term" data-a="g${x.i}">
          <div class="tm">${esc(nom(x[lang] || x.en))}</div>
          ${lang !== "en" || sinf ? `<div class="tr" lang="${alt}">${esc(x[alt] || "")}</div>` : ""}
          ${x.formula ? `<div class="f">${tex(x.formula, false)}</div>` : ""}
          ${x.def ? `<div class="df">${esc(t(x.def))}</div>` : ""}</div>`,
        )
        .join("") || `<div class="muted">—</div>`;
  };
  paint("");
  $(".search").addEventListener("input", (e) => {
    paint(e.target.value.trim().toLowerCase());
    window.GRE.emit("render", state);
  });
}

/* ===== src/js/app/73-javob-tekshirish.js ===== */
/* Dars: masalaga javob kiritish va tekshirish (6- va 7-sinf darslari).
 * Masalada `ans` bo'lsa ishlaydi: [{l: "V"|"", v: son, tol: ruxsat etilgan xato, u: "\\mathrm{cm^3}"}, …]
 * yoki raqamlar to'plami: [{set: [1, 3]}] («qaysilari …? 1) … 2) …» savollari uchun).
 * Javob to'g'ri bo'lsa ham, xato bo'lsa ham batafsil yechim ochiladi; xato bo'lsa — avval to'g'ri javob.
 * `figure_sol` — javobni ochib qo'yadigan chizma: faqat yechim bilan birga ko'rsatiladi.
 * Saqlash: gre:<DARS>:ans = { S01: { x: ["2,5"], ok: true } } — faqat qurilmada. */

const AT = {
  your: { uz: "Javobingiz", ru: "Ваш ответ", en: "Your answer" },
  check: { uz: "Tekshirish", ru: "Проверить", en: "Check" },
  again: { uz: "Qayta ishlash", ru: "Решить заново", en: "Try again" },
  empty: { uz: "Avval javobni son bilan kiriting.", ru: "Сначала введите ответ числом.", en: "Enter a number first." },
  right: { uz: "To'g'ri! Nima uchun shunday:", ru: "Верно! Почему это так:", en: "Correct! Here is why:" },
  bad: { uz: "Noto'g'ri. To'g'ri javob:", ru: "Неверно. Правильный ответ:", en: "Wrong. Correct answer:" },
  expl: { uz: "Batafsil izoh", ru: "Подробное объяснение", en: "Explanation" },
  dunno: { uz: "Bilmadim — izohni ko'rsatish", ru: "Не знаю — показать объяснение", en: "Show the explanation" },
  seen: { uz: "To'g'ri javob:", ru: "Правильный ответ:", en: "Correct answer:" },
  why: { uz: "Nima uchun bu javob to'g'ri?", ru: "Почему этот ответ верный?", en: "Why is this answer correct?" },
  stepsT: { uz: "Yechim qadamlari", ru: "Шаги решения", en: "Solution steps" },
  yourOpt: { uz: "Siz tanlagan variant:", ru: "Ваш вариант:", en: "Your choice:" },
  num: { uz: "raqam(lar)", ru: "номер(а)", en: "number(s)" },
  tip: {
    uz: "Masalani daftarda ishlang, javobni kiriting va tekshiring. Javobdan keyin batafsil izoh ochiladi.",
    ru: "Решите задачу в тетради, введите ответ и проверьте. После ответа откроется подробное объяснение.",
    en: "Solve the problem, enter your answer and check it. The explanation opens after you answer.",
  },
  sci: {
    uz: "Juda kichik yoki katta sonni 2*10^-5, 3*10^9 ko'rinishida yozing.",
    ru: "Очень малое или большое число пишите так: 2*10^-5, 3*10^9.",
    en: "Write a very small or large number as 2*10^-5, 3*10^9.",
  },
  score: { uz: "To'g'ri javoblar", ru: "Верных ответов", en: "Correct answers" },
};

// "2,5" "2.5" "1 200" "3/4" "−5" "4*10^-5" "4·10⁻⁵" -> son; tushunarsiz bo'lsa NaN
function parseNum(s) {
  const x = String(s)
    .trim()
    .replace(/[\s\u00a0]/g, "")
    .replace(/[⁻⁰¹²³⁴-⁹]+/g, (m) => "^" + [...m].map((c) => "-0123456789"["⁻⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)]).join(""))
    .replace(/[−–]/g, "-")
    .replace(",", ".")
    .replace(/^10\^\(?(-?\d+)\)?$/, "1e$1")
    .replace(/[*·×xх]10\^?\(?(-?\d+)\)?$/i, "e$1");
  if (/^-?\d+(\.\d+)?e[-+]?\d+$/i.test(x)) return +x;
  const f = /^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(x);
  if (f) return +f[2] ? +f[1] / +f[2] : NaN;
  return /^-?(\d+\.?\d*|\.\d+)$/.test(x) ? +x : NaN;
}
const parseSet = (s) => [...new Set(String(s).match(/\d/g) || [])].map(Number).sort((a, b) => a - b);
const ansFilled = (f, s) => (f.set ? parseSet(s).length > 0 : !Number.isNaN(parseNum(s)));
const ansOk = (f, s) =>
  f.set ? parseSet(s).join() === [...f.set].sort((a, b) => a - b).join() : Math.abs(parseNum(s) - f.v) <= (f.tol || 0) + 1e-9 * (Math.abs(f.v) || 1);

// juda kichik yoki juda katta son — standart ko'rinishda kiritish mumkin (telefonda to'liq klaviatura ochiladi)
const ansSci = (f) => !f.set && f.v !== 0 && (Math.abs(f.v) < 1e-3 || Math.abs(f.v) >= 1e7);
// minus, kasr («1/240») yoki 10 ning darajasi kerak bo'lishi mumkin — telefonda raqamli klaviaturada bu belgilar yo'q
const ansText = (p) => p.ans.some((f) => !f.set && (f.v < 0 || (f.v !== 0 && Math.abs(f.v) < 0.05) || Math.abs(f.v) >= 1e7));
const ansHtml = (p, a) => `<div class="ansbox" data-ans="${a}">
  <div class="ansf">${p.ans
    .map(
      (f, i) =>
        `<label class="ansr">${f.l ? `<span>${tex(f.l + "=", false)}</span>` : ""}<input type="text" inputmode="${ansText(p) ? "text" : f.set ? "numeric" : "decimal"}" autocomplete="off" maxlength="16" data-f="${i}" aria-label="${esc(t(AT.your))}" placeholder="${esc(f.set ? t(AT.num) : t(AT.your))}">${f.u ? `<span>${tex(locIn(f.u, lang), false)}</span>` : ""}</label>`,
    )
    .join("")}</div>${p.ans.some(ansSci) ? `<div class="muted anssci">${esc(t(AT.sci))}</div>` : ""}
  <div class="ansmsg" role="status" hidden></div>
  <button class="btn wide" data-go>${esc(t(AT.check))}</button>
  <button class="btn ghost wide" data-dunno>${esc(t(AT.dunno))}</button>
  <div class="ansout" hidden></div>
  <button class="btn ghost wide" data-again hidden>${esc(t(AT.again))}</button></div>`;

// bitta masala formasini ulaydi; onShow(ok) — yechim ochilganda (ok: true / false / null — javobsiz ko'rildi)
function ansWire(root, id, p, onShow) {
  const a = sid(p.id),
    key = `${id}:ans`,
    box = $(`[data-ans="${a}"]`, root);
  if (!box) return;
  const inp = [...box.querySelectorAll("input")],
    go = $("[data-go]", box),
    dn = $("[data-dunno]", box),
    ag = $("[data-again]", box),
    msg = $(".ansmsg", box),
    out = $(".ansout", box);
  const show = (ok) => {
    inp.forEach((el, i) => {
      el.disabled = true;
      el.classList.toggle("ok", ok !== null && ansOk(p.ans[i], el.value));
      el.classList.toggle("bad", ok !== null && !ansOk(p.ans[i], el.value));
    });
    msg.hidden = true;
    go.hidden = dn.hidden = true;
    ag.hidden = out.hidden = false;
    const right = `<span class="anstrue">${tex(locIn(p.answer, lang), false)}</span>`;
    out.innerHTML = `<div class="sol"><div class="verdict ${ok === false ? "bad" : "ok"}">${
      ok ? esc(t(AT.right)) : `${esc(t(ok === null ? AT.seen : AT.bad))} ${right}`
    }</div>
      ${ok ? "" : `<div class="muted">${esc(t(AT.expl))}:</div>`}
      ${p.figure_sol ? `<img class="fig" src="${base(id)}${p.figure_sol}?v=${rvOf(id)}" alt="${p.id}">` : ""}
      ${steps(p.solution, "ol", p.rules, a)}
      <div class="answer"><b>${esc(t(T.answer))}:</b> ${right}
        <div class="basis"><b>${esc(t(T.basis))}:</b> ${bi(p.basis, "span")}</div></div></div>`;
  };
  const save = (v) => {
    const st = store.get(key, {});
    if (v) st[a] = v;
    else delete st[a];
    store.set(key, st);
  };
  go.addEventListener("click", () => {
    const miss = inp.findIndex((el, i) => !ansFilled(p.ans[i], el.value));
    if (miss >= 0) {
      msg.textContent = t(AT.empty);
      msg.hidden = false;
      inp[miss].focus();
      return;
    }
    const ok = inp.every((el, i) => ansOk(p.ans[i], el.value));
    save({ x: inp.map((el) => el.value.trim()), ok });
    haptic(ok ? "success" : "error");
    show(ok);
    onShow(ok);
  });
  inp.forEach((el) => el.addEventListener("keydown", (e) => e.key === "Enter" && go.click()));
  dn.addEventListener("click", () => {
    save({ x: [], ok: null });
    show(null);
    onShow(null);
  });
  ag.addEventListener("click", () => {
    save(null);
    inp.forEach((el) => {
      el.disabled = false;
      el.value = "";
      el.classList.remove("ok", "bad");
    });
    out.innerHTML = "";
    out.hidden = ag.hidden = true;
    go.hidden = dn.hidden = false;
    onShow(undefined);
    inp[0].focus();
  });
  const old = store.get(key, {})[a];
  if (old) {
    inp.forEach((el, i) => (el.value = (old.x || [])[i] || ""));
    show(old.ok);
  }
}

/* ===== src/js/app/74-masalalar.js ===== */
/* Dars: yechim qadamlari (yashil ramka bilan) va yechilgan masalalar bo'limi. */

// yechim qadamlari: {uz:[...], ru:[...], en:[...]} parallel; har qadam: matn (+ $$formula$$)
// B1+: rules[i] — shu qadamda ishlatilgan qoida/ta'rif/formula (yashil ramka; uz/ru + ko'k inglizcha)
function steps(sol, tag = "ol", rules = null, pfx = "") {
  const split = (x) => {
    const k = x.indexOf("$$");
    return k < 0 ? [x, ""] : [x.slice(0, k).trim(), x.slice(k)];
  };
  const main = sol[lang] || sol.uz,
    en = sol.en || [];
  return `<${tag} class="steps">${main
    .map((s, i) => {
      const [txt, math] = split(s),
        [txtEn] = split(en[i] || "");
      const r = rules && rules[i];
      return `<li${pfx ? ` data-a="${pfx}q${i + 1}"` : ""}>${txt ? bi({ [lang]: txt, en: txtEn }, "div") : ""}${math ? `<div class="fm">${rich(math)}</div>` : ""}${r ? `<div class="rule">${bi(r, "div")}</div>` : ""}</li>`;
    })
    .join("")}</${tag}>`;
}

async function solved(id) {
  const live = fresh();
  const S = await getJSON(`${base(id)}solved.json`);
  if (!live()) return;
  const tip = S.some((s) => s.ans) ? `<div class="muted anstip">${esc(t(AT.tip))}</div>` : "";
  view.innerHTML = tip + S.map((s, i) => {
    const a = sid(s.id);
    return `<section class="card" data-a="${a}">
        <div class="row"><span class="code">${a}</span><span class="chip ${s.difficulty}">${esc(t(T.diff[s.difficulty]))}</span></div>
        ${A(bi(s.statement, "p"), a + "s")}
        ${s.figure ? `<img class="fig" data-a="${a}f" src="${base(id)}${s.figure}?v=${rvOf(id)}" alt="${s.id}">` : ""}
        ${s.ans ? `${ansHtml(s, a)}</section>` : `<button class="btn ghost wide" data-i="${i}">${esc(t(T.show))}</button>
        <div class="sol" id="sol${i}" hidden>
          ${steps(s.solution, "ol", s.rules, a)}
          <div class="answer" data-a="${a}a"><b>${esc(t(T.answer))}:</b> ${tex(locIn(s.answer, lang), false)}
            <div class="basis"><b>${esc(t(T.basis))}:</b> ${bi(s.basis, "span")}</div></div>
        </div></section>`}`;
  }).join("");
  zoomable(view);
  // javob kiritiladigan masalalar (6-sinf): 73-javob-tekshirish.js
  S.forEach((s, i) => {
    if (s.ans) ansWire(view, id, s, (ok) => ok !== undefined && window.GRE.emit("solution", id, i, S.length));
  });
  view.querySelectorAll("button[data-i]").forEach((b) =>
    b.addEventListener("click", () => {
      const box = $(`#sol${b.dataset.i}`);
      box.hidden = !box.hidden;
      b.textContent = t(box.hidden ? T.show : T.hide);
      if (!box.hidden) window.GRE.emit("solution", id, +b.dataset.i, S.length);
    }),
  );
}

/* ===== src/js/app/76-test.js ===== */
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

/* ===== src/js/app/80-imtihon-malumot.js ===== */
// Sinov testi: imtihon rejimi (B4-L03…L07)
// 120 daqiqalik taymer, javoblar oxirida tekshiriladi, savollar orasida erkin o'tish, belgilash, natija: xom ball, taxminiy shkala bali
// (ETS GR1775 jadvali), mavzular va subballar, so'ng har bir savolning yechimi. Holat: localStorage gre:<ID>:exam.
const EXAM_MIN = 120;
const CONV = [
  280, 300, 310, 320, 330, 340, 350, 360, 370, 380, 390, 400, 410, 420, 430, 440, 450, 460, 470, 480, 490, 500, 510,
  520, 530, 540, 550, 560, 570, 580, 590, 600, 610, 620, 630, 640, 650, 660, 680, 690, 700, 710, 720, 740, 750, 760,
  780, 790, 800, 820, 830, 840, 860, 870, 880, 900, 910, 930, 940, 950, 970, 980, 990, 990, 990, 990, 990, 990, 990,
  990, 990,
];
const TOPORD = ["CM", "EM", "QM", "TS", "AT", "SP", "OW", "SR", "LAB"];
const TOPN = {
  CM: { uz: "Klassik mexanika", ru: "Классическая механика", en: "Classical mechanics" },
  EM: { uz: "Elektromagnetizm", ru: "Электромагнетизм", en: "Electromagnetism" },
  QM: { uz: "Kvant mexanikasi", ru: "Квантовая механика", en: "Quantum mechanics" },
  TS: { uz: "Termodinamika, stat. fizika", ru: "Термодинамика, статфизика", en: "Thermodynamics, stat. physics" },
  AT: { uz: "Atom fizikasi", ru: "Атомная физика", en: "Atomic physics" },
  SP: { uz: "Maxsus mavzular", ru: "Специальные темы", en: "Special topics" },
  OW: { uz: "Optika va to'lqinlar", ru: "Оптика и волны", en: "Optics and waves" },
  SR: { uz: "Maxsus nisbiylik", ru: "Специальная относительность", en: "Special relativity" },
  LAB: { uz: "Laboratoriya metodlari", ru: "Лабораторные методы", en: "Laboratory methods" },
};

const XT = {
  title: { uz: "To'liq sinov testi", ru: "Полный пробный тест", en: "Full practice test" },
  intro: {
    uz: "70 savol, 120 daqiqa, kalkulyatorsiz. Noto'g'ri javob uchun ball ayirilmaydi — hech bir savolni bo'sh qoldirmang.",
    ru: "70 вопросов, 120 минут, без калькулятора. За неверный ответ баллы не снимаются — не оставляйте вопросов без ответа.",
    en: "70 questions, 120 minutes, no calculator. No penalty for wrong answers — leave no question blank.",
  },
  exam: { uz: "Imtihon rejimi", ru: "Экзаменационный режим", en: "Exam mode" },
  examSub: {
    uz: "Taymer, belgilash, javoblar oxirida tekshiriladi",
    ru: "Таймер, отметки, проверка в конце",
    en: "Timer, marking, checked at the end",
  },
  practice: { uz: "Mashq rejimi", ru: "Тренировочный режим", en: "Practice mode" },
  practiceSub: {
    uz: "Har savoldan keyin darhol yechim (testdan keyin)",
    ru: "Решение сразу после вопроса (после теста)",
    en: "Solution after each question (after the test)",
  },
  cont: { uz: "Davom etish", ru: "Продолжить", en: "Continue" },
  left: { uz: "qoldi", ru: "осталось", en: "left" },
  answered: { uz: "javob berilgan", ru: "отвечено", en: "answered" },
  flag: { uz: "Belgilash", ru: "Отметить", en: "Mark" },
  unflag: { uz: "Belgini olish", ru: "Снять отметку", en: "Unmark" },
  prev: { uz: "‹ Oldingi", ru: "‹ Назад", en: "‹ Previous" },
  next: { uz: "Keyingi ›", ru: "Далее ›", en: "Next ›" },
  finish: { uz: "Yakunlash", ru: "Завершить", en: "Finish" },
  sure: { uz: "Tasdiqlang: testni yakunlash", ru: "Подтвердите: завершить тест", en: "Confirm: finish the test" },
  blank: { uz: "javobsiz", ru: "без ответа", en: "blank" },
  timeUp: {
    uz: "Vaqt tugadi — test yakunlandi.",
    ru: "Время вышло — тест завершён.",
    en: "Time is up — the test is finished.",
  },
  raw: { uz: "to'g'ri javob", ru: "верных ответов", en: "correct answers" },
  scaled: { uz: "Taxminiy shkala bali", ru: "Ориентировочный шкальный балл", en: "Estimated scaled score" },
  scaledNote: {
    uz: "ETS GR1775 jadvali bo'yicha; bu test uchun ±30–50 ball aniqlikda.",
    ru: "По таблице ETS GR1775; для этого теста точность ±30–50 баллов.",
    en: "From the ETS GR1775 table; about ±30–50 points for this test.",
  },
  used: { uz: "Sarflangan vaqt", ru: "Затраченное время", en: "Time used" },
  subs: {
    uz: "Subballar (to'g'ri javoblar foizi)",
    ru: "Подбаллы (процент верных)",
    en: "Subscores (percent correct)",
  },
  qmat: {
    uz: "Kvant mexanikasi va atom fizikasi",
    ru: "Квантовая механика и атомная физика",
    en: "Quantum mechanics and atomic physics",
  },
  byTopic: { uz: "Mavzular bo'yicha", ru: "По темам", en: "By topic" },
  tapQ: {
    uz: "Savolni bosing — javobingiz va to'liq yechim.",
    ru: "Нажмите на вопрос — ваш ответ и полное решение.",
    en: "Tap a question for your answer and the full solution.",
  },
  toRes: { uz: "Natijalarga qaytish", ru: "К результатам", en: "Back to results" },
  again: { uz: "Testni qaytadan boshlash", ru: "Начать тест заново", en: "Restart the test" },
  yours: { uz: "Sizning javobingiz:", ru: "Ваш ответ:", en: "Your answer:" },
  backExam: { uz: "Imtihon rejimiga qaytish", ru: "Вернуться в экзаменационный режим", en: "Back to exam mode" },
};

/* ===== src/js/app/82-imtihon-uslub.js ===== */
/* Imtihon rejimi: joriy imtihonning taymerini to'xtatish (mashq rejimiga yoki boshqa darsga o'tganda).
 * Uslublari — css/style/33-imtihon.css; mantiqi — 83-taymerli-test.js. */

let examRun = null;
function stopExamTimer() {
  if (examRun) examRun.stop();
}

/* ===== src/js/app/83-taymerli-test.js ===== */
/* Taymerli test dvigateli — uchala test uchun umumiy mantiq:
 *   GRE Practice Tests (testlar.js), sinov testlari (sinov.js), dars ichidagi imtihon rejimi (84-imtihon.js).
 * Dvigatel boshqaradi: holat (saqlash), taymer, savollar orasida o'tish, javob tanlash/bekor qilish, 🚩 belgilash,
 * yakunlash (faqat bir marta), natija, yechimlarni ko'rish (hammasi yoki faqat xato/javobsiz), bajarilish chizig'i.
 * Test turi o'zi beradi: sahifalar HTML'i, matnlar, tugmalar id'lari va o'ziga xos qo'shimchalar (hook'lar).
 *
 * const run = timedTest(o); run.run();      (window.GRE.timedTest)
 *   o.Q — savollar ({ id, correct, ... }); o.total — vaqt (ms); o.load() → holat | null; o.save(holat)
 *   o.started(holat) — test boshlanganmi (standart: holat.t0 bor); o.fmt(ms) — taymer matni; o.low — taymer qizaradigan qoldiq (ms)
 *   o.ids — { tm, fin, prev, next, flag, res, sol?, wrong? } (yechimlarda doim rvPrev / rvNext)
 *   o.grid — savol raqamlari tugmalari, o.cells — natijadagi savol tugmalari (CSS selektor); o.stick — yopishqoq panel
 *   o.alive() — sahifa hali ochiqmi; o.html — { start, exam, results, solution }: (api, ...) → HTML
 *   o.ask(api, javobsiz) → { html, back: [javobsiz bor, yo'q], finish } — «Yakunlash» oynasi (bo'lmasa — o.onFin)
 *   hook'lar: onStart, onExam(api, k, q), onFin(api, tugma), onTick(api, qoldiq), onStop, record(api) — birinchi yakunlashda,
 *             onResults, onSolution(api, k, prev, next)
 * Holat: { t0, a: { savol: variant }, f: { savol: 1 }, i, fin, tf, timeUp, ... } — localStorage kalitlari o'zgarmagan.
 */

// tasdiqlash oynasi (Telegram ichida brauzer oynalari ishlatilmaydi); yopish funksiyasini qaytaradi
function ttModal(html, buttons) {
  const old = document.getElementById("ptModal");
  if (old) old.remove();
  const m = document.createElement("div");
  m.className = "pt-modal";
  m.id = "ptModal";
  m.innerHTML = `<div class="pt-mbox" role="dialog" aria-modal="true">${html}<div class="pt-mbtns">${buttons
    .map((b, i) => `<button class="btn ${b.ghost ? "ghost" : ""}" data-i="${i}">${esc(b.label)}</button>`)
    .join("")}</div></div>`;
  document.body.appendChild(m);
  const close = () => m.remove();
  m.addEventListener("click", (e) => {
    if (e.target === m) close();
  });
  m.querySelectorAll(".pt-mbtns button").forEach((b) =>
    b.addEventListener("click", () => {
      close();
      const f = buttons[+b.dataset.i].on;
      if (f) f();
    }),
  );
  return close;
}

// test paneli ilova sarlavhasi ostida yopishib turadi (--pt-top, testlar.css)
function ttStick() {
  const h = $(".top");
  document.documentElement.style.setProperty("--pt-top", (h ? h.offsetHeight : 0) + "px");
}

function timedTest(o) {
  const Q = o.Q,
    N = Q.length;
  let s = o.load(),
    rf = "all", // yechimlar: "all" — hammasi, "wrong" — faqat xato va javobsizlar
    cur = 0,
    timer = null;
  const started = o.started || ((x) => !!(x && x.t0));
  const save = () => o.save(s);
  const left = () => Math.max(0, s.t0 + o.total - Date.now());
  const nAns = () => Q.filter((q) => s.a[q.id] !== undefined).length;
  const nFlag = () => Q.filter((q) => s.f[q.id]).length;
  const list = () => Q.map((q, j) => j).filter((j) => rf === "all" || s.a[Q[j].id] !== Q[j].correct);
  const top = () => window.scrollTo(0, 0);
  const byId = (k) => (o.ids[k] ? document.getElementById(o.ids[k]) : null);
  const click = (el, f) => {
    if (el) el.addEventListener("click", f);
  };
  const stop = () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };
  const halt = () => {
    stop();
    if (o.onStop) o.onStop();
  };

  const api = {
    Q,
    N,
    get s() {
      return s;
    },
    get rf() {
      return rf;
    },
    fmt: o.fmt,
    left,
    nAns,
    nFlag,
    list,
    top,
    save,
    stop,
    run,
    begin,
    reset,
    exam,
    go,
    pick,
    flag,
    ask,
    finish,
    results,
    solution,
  };

  // yangi urinish: holatni yozib, birinchi savolni ochish
  function begin(ns) {
    s = ns;
    save();
    exam();
    top();
  }
  // qayta yechish: holat tozalanadi (natija urinishlar ro'yxatida qoladi)
  function reset(ns = null, scroll = true) {
    s = ns;
    save();
    start();
    if (scroll) top();
  }

  function start() {
    stop();
    lineSet(started(s) && !s.fin ? nAns() : 0, N);
    view.innerHTML = o.html.start(api);
    if (o.onStart) o.onStart(api);
  }

  function go(j) {
    s.i = j;
    save();
    exam();
    top();
  }
  // variantni tanlash; o'sha variant qayta bosilsa — javob bekor qilinadi
  function pick(j) {
    const id = Q[cur].id;
    if (s.a[id] === j) delete s.a[id];
    else s.a[id] = j;
    save();
    exam();
  }
  function flag() {
    const id = Q[cur].id;
    if (s.f[id]) delete s.f[id];
    else s.f[id] = 1;
    save();
    exam();
  }

  function exam() {
    if (left() <= 0) return finish(true);
    const k = (cur = Math.min(Math.max(s.i || 0, 0), N - 1)),
      q = Q[k];
    lineSet(nAns(), N);
    view.innerHTML = o.html.exam(api, k, q, s.a[q.id]);
    zoomable(view);
    if (o.stick) ttStick();
    view.querySelectorAll(".opt").forEach((b) => b.addEventListener("click", () => pick(+b.dataset.k)));
    click(byId("prev"), () => go(k - 1));
    click(byId("next"), () => (k === N - 1 ? ask() : go(k + 1)));
    click(byId("flag"), flag);
    const fb = byId("fin");
    click(fb, () => (o.onFin ? o.onFin(api, fb) : ask()));
    view.querySelectorAll(o.grid).forEach((b) => b.addEventListener("click", () => go(+b.dataset.j)));
    if (o.onExam) o.onExam(api, k, q);
    stop();
    timer = setInterval(tick, 1000);
  }

  function tick() {
    const el = byId("tm");
    if (!el || (o.alive && !o.alive())) return halt();
    const l = left();
    el.textContent = o.fmt(l);
    el.classList.toggle("low", l < o.low);
    if (o.onTick) o.onTick(api, l);
    if (l <= 0) finish(true);
  }

  function ask() {
    if (!o.ask) return;
    const blank = N - nAns(),
      x = o.ask(api, blank);
    ttModal(x.html, [
      {
        label: blank ? x.back[0] : x.back[1],
        ghost: true,
        on: () => {
          if (blank) {
            s.i = Q.findIndex((q) => s.a[q.id] === undefined); // birinchi javobsiz savol
            save();
          }
          exam();
          top();
        },
      },
      { label: x.finish, on: () => finish(false) },
    ]);
  }

  function finish(timeUp) {
    halt();
    const m = document.getElementById("ptModal");
    if (m) m.remove();
    if (!s.fin) {
      s.fin = true;
      s.tf = Math.min(Date.now(), s.t0 + o.total);
      s.timeUp = !!timeUp;
      save();
      if (o.record) o.record(api);
    }
    results();
    top();
  }

  function results() {
    halt();
    lineSet(1, 1); // test yakunlangan
    view.innerHTML = o.html.results(api);
    const show = (mode, j) => {
      rf = mode;
      solution(j === undefined ? list()[0] : j);
      top();
    };
    view.querySelectorAll(o.cells).forEach((b) => b.addEventListener("click", () => show("all", +b.dataset.j)));
    click(byId("sol"), () => show("all", 0));
    click(byId("wrong"), () => show("wrong"));
    if (o.onResults) o.onResults(api);
  }

  function solution(k) {
    const L = list(),
      pos = L.indexOf(k),
      prev = L[pos - 1],
      next = L[pos + 1];
    lineSet(pos + 1, L.length); // yechimlarni ko'rish: shu savolgacha
    view.innerHTML = o.html.solution(api, k, Q[k], s.a[Q[k].id], { L, pos, prev, next });
    zoomable(view);
    if (o.stick) ttStick();
    click(byId("res"), () => {
      results();
      top();
    });
    click(document.getElementById("rvPrev"), () => {
      solution(prev);
      top();
    });
    click(document.getElementById("rvNext"), () => {
      if (next === undefined) results();
      else solution(next);
      top();
    });
    if (o.onSolution) o.onSolution(api, k, prev, next);
  }

  function run() {
    if (s && s.fin) results();
    else if (started(s)) {
      if (left() <= 0) finish(true);
      else exam();
    } else start();
    return api;
  }

  return api;
}

/* ===== src/js/app/84-imtihon.js ===== */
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

/* ===== src/js/app/86-mustaqil.js ===== */
/* Dars: mustaqil ish bo'limi. */

async function homework(id) {
  const live = fresh();
  const H = await getJSON(`${base(id)}homework.json`);
  if (!live()) return;
  const own = H.some((h) => h.ans); // javob kiritiladigan mustaqil ish (6-sinf): 73-javob-tekshirish.js
  view.innerHTML = `<section class="card"><div class="muted" style="margin-bottom:6px">${esc(t(own ? AT.tip : T.hwnote))}</div>
      ${own ? `<div class="hwscore" id="hwScore"></div>` : ""}
      <ol class="hw">${H.map((h) => `<li data-a="${sid(h.id)}">${bi(h.statement, "div")}${h.figure ? `<img class="fig" data-a="${sid(h.id)}f" src="${base(id)}${h.figure}?v=${rvOf(id)}" alt="${h.id}">` : ""} <span class="chip ${h.difficulty}">${esc(t(T.diff[h.difficulty]))}</span>${h.ans ? ansHtml(h, sid(h.id)) : ""}</li>`).join("")}</ol></section>`;
  zoomable(view);
  if (own) {
    const score = () => {
      const st = store.get(`${id}:ans`, {});
      const n = H.filter((h) => st[sid(h.id)]).length,
        ok = H.filter((h) => (st[sid(h.id)] || {}).ok).length;
      $("#hwScore").textContent = `${t(AT.score)}: ${ok} / ${H.length}`;
      lineSet(n, H.length);
    };
    H.forEach((h) => h.ans && ansWire(view, id, h, score));
    score();
  }
  await lessonNav(id);
}

/* ===== src/js/app/88-dars-navigatsiya.js ===== */
// Oldingi / keyingi dars (mustaqil ish oxirida)
// Tartib: moduller.json dagi modullar ketma-ketligi, modul ichida `plan` tartibi; faqat tayyor (index.json dagi) darslar.
// Modul chegarasida qo'shni modulning birinchi/oxirgi tayyor darsiga o'tadi (tugmada "Keyingi modul" deb yoziladi).
// M9 (o'zbekcha) va M10 (sinflar bo'yicha) o'z ichida aylanadi; boshqa modullardan ularga o'tilmaydi
const grpL = (id) => (/^B1U-/.test(id) ? "mono" : /^K\d/.test(id) ? "sinf" : "");
const grpM = (m) => (m.mono ? "mono" : m.sinf ? "sinf" : "");
async function lessonSeq(id) {
  const own = grpL(id);
  const [M, idx] = await Promise.all([getJSON("moduller.json"), getJSON("darslar/index.json")]);
  const ready = Object.fromEntries(idx.map((L) => [L.id, L]));
  const seq = [];
  M.modules.forEach((m) => {
    if (m.about || grpM(m) !== own) return;
    const ids = (m.plan || []).map((p) => p.id).filter((x) => ready[x] && ready[x].module === m.id);
    idx.forEach((L) => {
      if (L.module === m.id && !ids.includes(L.id)) ids.push(L.id);
    });
    ids.forEach((x) => seq.push(ready[x]));
  });
  return seq;
}

async function lessonNav(id) {
  const live = fresh();
  const seq = await lessonSeq(id);
  const M = await getJSON("moduller.json");
  const pl = (M.modules.find((m) => (m.plan || []).some((p) => p.id === id)) || {}).plan || [];
  const snv = pl[pl.findIndex((p) => p.id === id) + 1];
  const test = pl.some((p) => p.id === id) && snv && snv.sinov && snv.ready ? snv : null; // M9: har 5 darsdan keyin; M10 (6-sinf): bob oxirida
  const i = seq.findIndex((L) => L.id === id);
  if (i < 0) return;
  const cur = seq[i],
    prev = seq[i - 1],
    next = seq[i + 1];
  const btn = (L, dir) => {
    if (!L) return `<div class="lnav-b off" aria-hidden="true"></div>`;
    const other = L.module !== cur.module;
    const sn = !other && sinfOf(L.id) !== sinfOf(cur.id); // «Sinflar bo'yicha»: keyingi sinfga o'tish
    const k =
      dir < 0
        ? `‹ ${t(other ? T.prevMod : sn ? T.prevSinf : T.prevLesson)}`
        : `${t(other ? T.nextMod : sn ? T.nextSinf : T.nextLesson)} ›`;
    return `<button class="lnav-b ${dir < 0 ? "prev" : "next"}" data-id="${L.id}" data-m="${L.module}">
          <span class="lnav-k">${esc(k)}</span><span class="code">${L.id}</span><span class="lnav-t">${esc(t(L.title))}</span></button>`;
  };
  if (!live()) return; // foydalanuvchi bu orada boshqa joyga o'tgan
  const old = $("#lessonNav");
  if (old) old.remove();
  const og = $("#snGo");
  if (og) og.remove();
  view.insertAdjacentHTML(
    "beforeend",
    `${test ? `<button class="btn wide sn-go" id="snGo">✍ ${esc(t(test.title))}</button>` : ""}<nav class="lnav" id="lessonNav">${btn(prev, -1)}${btn(next, 1)}</nav>`,
  );
  if (test) $("#snGo").addEventListener("click", () => go({ view: "sinov", sid: test.sinov }));
  view.querySelectorAll(".lnav-b[data-id]").forEach((b) =>
    b.addEventListener("click", () => {
      go({ view: "lesson", id: b.dataset.id, tab: "nazariya", mod: b.dataset.m, joy: null });
    }),
  );
}

/* ===== src/js/app/99-ishga-tushirish.js ===== */
/* window.GRE interfeysi (boshqa modullar ishlatadi) va birinchi chizish. */

Object.assign(window.GRE, {
  state,
  go,
  render,
  fresh,
  T,
  t,
  rich,
  bi,
  esc,
  tex,
  getJSON,
  base,
  store,
  haptic,
  view,
  VER,
  FS,
  applyFs, // matn o'lchami: G.applyFs(0…3)
  applyTheme, // mavzu: G.applyTheme("auto" | "light" | "dark") (22-dizayn.js)
  applyTr, // inglizcha tarjima: G.applyTr(true | false)
  icon: ic, // chiziqli ikonka: G.icon("fikr")
  setFull, // «To'la ekran»: G.setFull(true | false)
  isFull: () => full,
  RVER, // testlar va sinov rasmlari versiyasi (index.html: <meta name="rasm-v">)
  rv: rvOf, // dars rasmlari versiyasi: G.rv("B0-L01")
  sid,
  steps,
  biLoc,
  zoomable,
  header,
  LETTERS,
  TAB_ORDER,
  line: lineSet, // G.line(javob berilgan, jami) — test sahifalari (36-chiziq.js)
  lineBase, // G.lineBase(ulush, "<dars>:<bo'lim>") — progress.js
  timedTest, // taymerli test dvigateli (83-taymerli-test.js) — testlar.js, sinov.js
  modal: ttModal,
  addView(name, fn, back) {
    extViews[name] = fn;
    if (back) fn.back = back;
  },
  lang: () => lang,
  mono: () => isMono(state),
  tg: () => tg,
});

paintLang();
render();
syncBack();
})();
