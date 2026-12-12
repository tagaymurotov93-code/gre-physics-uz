/* AVTOMATIK YIG'ILGAN FAYL — bu yerda tahrirlamang. Manba: src/js/app/ · yig'ish: miniapp/yig.bat · nazorat: 35f966964680 */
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
let lang = userLang;
// faqat o'zbekcha modul (M9, B1U darslari, sinov testlari): tanlangan tildan qat'i nazar o'zbekcha ko'rsatiladi
const isMono = (s) =>
  (s.view === "module" && s.mod === "M9") || (s.view === "lesson" && /^B1U-/.test(s.id || "")) || s.view === "sinov";
// «Sinflar bo'yicha» moduli (M10, K… darslari): faqat o'zbekcha va ruscha (EN tugmasi yashiriladi)
const isSinf = (s) => (s.view === "module" && s.mod === "M10") || (s.view === "lesson" && /^K\d/.test(s.id || ""));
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
  if (p[0] === "haqida") return { view: "guide" }; // "Mini App haqida"
  if (p[0] === "testlar") return p[1] ? { view: "ptest", tid: p[1].toUpperCase() } : { view: "tests" }; // GRE Practice Tests (testlar.js)
  return { view: "lesson", id: p[0].toUpperCase().replace(/_/g, "-"), tab: p[1] || "nazariya", joy: p[2] || null };
}

if (qs.get("izoh")) state.izoh = qs.get("izoh");
if (qs.get("sahifa") === "admin") state.view = "admin";
if (qs.get("sahifa") === "haqida") state.view = "guide";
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
  // «Sinflar bo'yicha» (M10) sahifalarida inglizcha tarjima ko'rsatilmaydi (modul faqat uz/ru)
  if (lang !== "en" && obj.en && obj.en.trim() !== String(main).trim() && !isSinf(state)) {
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
      return r.json();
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

function zoomable(root) {
  root.querySelectorAll("img").forEach((img) => {
    img.loading = "lazy";
    img.addEventListener("click", () => {
      const z = $("#zoom");
      $("img", z).src = img.src;
      z.hidden = false;
    });
  });
}

$("#zoom").addEventListener("click", (e) => {
  e.currentTarget.hidden = true;
});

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

/* ===== src/js/app/50-marshrut.js ===== */
/* Sahifalar orasida o'tish: go, goBack, render; aniq joyga o'tish (focusJoy). */

function go(s) {
  Object.assign(state, s);
  render();
  syncBack();
  window.scrollTo(0, 0);
}

function goBack() {
  if (state.view === "lesson") go({ view: "module", mod: state.mod || "M1" });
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
document.querySelectorAll(".langs button").forEach((b) =>
  b.addEventListener("click", () => {
    userLang = lang = b.dataset.lang;
    store.set("lang", lang);
    paintLang();
    render();
  }),
);
function paintLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll(".langs button").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
}

function header(kicker, title) {
  $("#kicker").textContent = kicker;
  $("#title").textContent = title;
}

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

// qo'shimcha modullar o'z sahifasini qo'shishi mumkin: GRE.addView("profil", async () => {...}) (progress.js)
const extViews = {};
async function render() {
  renderNo++;
  netFail = false;
  const live = fresh();
  const mono = isMono(state);
  const sinf = !mono && isSinf(state);
  lang = mono ? "uz" : sinf && userLang === "en" ? "uz" : userLang;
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
    } // kengaytma sahifa (admin.js) hali yuklanmagan
    if (!live()) return;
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
  go({ ...(m.about ? { view: "about" } : m.tests ? { view: "tests" } : { view: "module", mod: m.id }), ...extra });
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
      ? `<button class="card gd-entry" id="gdEntry" type="button"><span class="mnum" aria-hidden="true">🧭</span>
          <span class="gd-tx"><span class="mk">${esc(t(M.guide.kicker))}</span><b>${esc(t(M.guide.title))} <span class="gd-tag">(${esc(t(M.guide.tag))})</span></b><span class="muted">${esc(t(M.guide.sub))}</span></span><span class="chev">›</span></button>`
      : "") +
    M.modules
      .map((m) => {
        if (m.tests) {
          const ready = tix ? tix.tests.filter((x) => x.ready).length : 0;
          return `<button class="card mod" data-id="${m.id}" lang="en">
            <div class="mtop"><div class="mnum">${m.icon}</div><div class="mk">Module ${m.n}</div></div>
            <div class="mbody"><div class="mt">${esc(m.title.en)}</div><div class="mmeta"><span class="chip ${ready ? "ok" : ""}">${ready} ready</span>
            <span class="muted">${m.planned} tests planned</span></div></div></button>`;
        }
        const ready = idx.filter((L) => L.module === m.id).length;
        const meta = m.about
          ? ""
          : `<div class="mmeta"><span class="chip ${ready ? "ok" : ""}">${ready} ${esc(t(T.ready))}</span>
            <span class="muted">${m.planned} ${esc(t(T.lessons))} ${esc(t(T.planned))}</span></div>`;
        return `<button class="card mod" data-id="${m.id}">
            <div class="mtop"><div class="mnum">${m.icon}</div><div class="mk">${m.n}-${esc(t(T.module))}</div></div>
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
  const name = (m) => t(g.rows[m.id].title || m.title);
  const byN = (n) => M.modules.find((m) => m.n === n);
  const num = (n) => `<button class="gd-n" data-n="${n}" aria-label="${esc(`${n}. ${name(byN(n))}`)}">${n}</button>`;
  const dl = (rows, key, cls = "") =>
    `<dl class="gd-dl ${cls}">${rows.map((r) => `<div><dt>${key(r)}</dt><dd>${rich(t(r))}</dd></div>`).join("")}</dl>`;
  view.innerHTML = `<section class="card gd"><p class="gd-intro">${esc(t(g.intro))}</p>
        <h2>${esc(t(g.goalsT))}</h2><p class="muted">${esc(t(g.goalsS))}</p>
        ${g.goals.map((x) => `<div class="gd-goal"><div>${esc(t(x))}</div><div class="gd-path${x.p.length > 6 ? " long" : ""}">${x.p.map(num).join('<i aria-hidden="true">→</i>')}</div></div>`).join("")}</section>
      <section class="card gd"><h2>${esc(t(g.tableT))}</h2>
        <table class="gd-tbl"><thead><tr><th>№</th><th>${esc(t(g.colA))}</th><th>${esc(t(g.colB))}</th></tr></thead><tbody>
        ${M.modules
          .map((m) => {
            const r = g.rows[m.id];
            const cnt = m.planned
              ? t(m.tests ? cntT(m.planned) : cntL(m.planned)) + (r.extra ? ` + ${t(r.extra)}` : "")
              : "";
            return `<tr><td>${num(m.n)}</td><td><button class="gd-name" data-n="${m.n}">${esc(name(m))}</button><div>${esc(t(r.x))}</div>
            <div class="gd-meta">${cnt ? `<span>${esc(cnt)}</span>` : ""}<span class="gd-l ${r.l}">${esc(t(g.langs[r.l]))}</span></div></td><td>${esc(t(r.w))}</td></tr>`;
          })
          .join("")}</tbody></table></section>
      <section class="card gd"><h2>${esc(t(g.diffT))}</h2>${dl(g.diff, (r) => esc(r.k))}</section>
      <section class="card gd"><h2>${esc(t(g.lessonT))}</h2>${dl(g.lesson, (r) => `${T.tabs[r.k].i} ${esc(t(T.tabs[r.k]))}`, "wide")}<p class="muted">${esc(t(g.lessonN))}</p></section>
      <section class="card gd"><h2>${esc(t(g.langT))}</h2>${dl(g.lang, (r) => esc(r.k))}<p class="muted">${esc(t(g.langN))}</p></section>`;
  view
    .querySelectorAll("[data-n]")
    .forEach((b) => b.addEventListener("click", () => openMod(byN(+b.dataset.n), { viaGuide: true })));
}

/* ===== src/js/app/64-modul.js ===== */
/* Modul sahifasi: darslar ketma-ketligi. */

async function moduleView(mid) {
  const live = fresh();
  $("#tabs").hidden = true;
  const [M, idx] = await Promise.all([getJSON("moduller.json"), getJSON("darslar/index.json")]);
  if (!live()) return;
  const m = M.modules.find((x) => x.id === mid) || M.modules[0];
  header(`${m.n}-${t(T.module)}`, t(m.title));
  const lessons = idx.filter((L) => L.module === m.id);
  const byId = Object.fromEntries(lessons.map((L) => [L.id, L]));
  const plan = m.plan && m.plan.length ? m.plan : lessons.map((L) => ({ id: L.id, title: L.title }));
  let no = m.plan && m.plan[0] && /-L00$/.test(m.plan[0].id) && m.mono ? -1 : 0; // M9: raqam dars kodi bilan bir xil (L00 — 0)
  const rows = plan
    .map((p) => {
      if (p.head) {
        no = 0; // «Sinflar bo'yicha»: har bir sinf sarlavhasidan keyin raqamlash 1 dan
        return `<div class="shead">${esc(t(p.head))}</div>`;
      }
      if (p.sinov)
        return `<${p.ready ? "button" : "div"} class="lrow ${p.ready ? "sinov" : "off"}" data-sid="${p.sinov}">
          <div class="lnum sn-num">✍</div><div class="lbody"><div class="lhead"><span class="code">SINOV</span><span class="chip ${p.ready ? "ok" : ""}">${esc(t(p.ready ? T.ready : T.later))}</span></div>
          ${bi(p.title, "div", "lt")}${p.sub ? `<div class="stats"><span>${esc(p.sub)}</span></div>` : ""}</div>${p.ready ? '<div class="chev">›</div>' : ""}</${p.ready ? "button" : "div"}>`;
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
  view.innerHTML =
    `<section class="card">${bi(m.title, "h2")}${bi(m.desc, "p")}
        <div class="mmeta"><span class="chip ${lessons.length ? "ok" : ""}">${lessons.length} ${esc(t(T.ready))}</span>
        <span class="muted">${m.planned} ${esc(t(T.lessons))} ${esc(t(T.planned))}</span></div></section>` +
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

function blocks(list, figBase) {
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
      html += `<figure id="fig-${b.fig}" data-a="${a}" data-fig="${b.fig}"><img src="${figBase}${b.src[lang] || b.src.uz}?v=${VER}" alt="${esc(t(b.cap || {}) || b.fig)}">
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
      `<button data-t="${k}" class="${k === tab ? "on" : ""}"><span class="i">${tb(k).i}</span>${esc(t(tb(k)))}</button>`,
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
  view.innerHTML = `<article class="card md">${blocks(B, base(id))}</article>`;
  zoomable(view);
  goalBadges(id, B); // «Dars maqsadi» jadvalida test natijasi (69-maqsad-natija.js)
}

// faqat o'zbekcha modul: lug'at o'rnida darsning asosiy formulalari va belgilari
async function formulas(id) {
  const live = fresh();
  const B = await getJSON(`${base(id)}formulalar.json`);
  if (!live()) return;
  view.innerHTML = `<article class="card md">${blocks(B, base(id))}</article>`;
}

/* ===== src/js/app/72-lugat.js ===== */
/* Dars: lug'at bo'limi. */

async function glossary(id) {
  const live = fresh();
  const g = await getJSON(`${base(id)}glossary.json`);
  if (!live()) return;
  const sinf = /^K\d/.test(id); // «Sinflar bo'yicha»: tarjima — ikkinchi til (uz ↔ ru), inglizcha emas
  const alt = sinf ? (lang === "ru" ? "uz" : "ru") : "en";
  view.innerHTML = `<input class="search" type="search" placeholder="${esc(t(T.search))}"><div class="card" id="gl"></div>`;
  const box = $("#gl");
  const paint = (q) => {
    const rows = g
      .map((x, i) => ({ ...x, i }))
      .filter((x) => !q || [x.en, x[lang], x[alt]].join(" ").toLowerCase().includes(q));
    box.innerHTML =
      rows
        .map(
          (x) => `<div class="term" data-a="g${x.i}">
          <div class="tm">${esc(x[lang] || x.en)}</div>
          ${lang !== "en" || sinf ? `<div class="tr" lang="${alt}">${esc(x[alt] || "")}</div>` : ""}
          ${x.formula ? `<div class="f">${tex(x.formula, false)}</div>` : ""}</div>`,
        )
        .join("") || `<div class="muted">—</div>`;
  };
  paint("");
  $(".search").addEventListener("input", (e) => {
    paint(e.target.value.trim().toLowerCase());
    window.GRE.emit("render", state);
  });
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
  view.innerHTML = S.map((s, i) => {
    const a = sid(s.id);
    return `<section class="card" data-a="${a}">
        <div class="row"><span class="code">${a}</span><span class="chip ${s.difficulty}">${esc(t(T.diff[s.difficulty]))}</span></div>
        ${A(bi(s.statement, "p"), a + "s")}
        ${s.figure ? `<img class="fig" data-a="${a}f" src="${base(id)}${s.figure}?v=${VER}" alt="${s.id}">` : ""}
        <button class="btn ghost wide" data-i="${i}">${esc(t(T.show))}</button>
        <div class="sol" id="sol${i}" hidden>
          ${steps(s.solution, "ol", s.rules, a)}
          <div class="answer" data-a="${a}a"><b>${esc(t(T.answer))}:</b> ${tex(locIn(s.answer, lang), false)}
            <div class="basis"><b>${esc(t(T.basis))}:</b> ${bi(s.basis, "span")}</div></div>
        </div></section>`;
  }).join("");
  zoomable(view);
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
        <section class="card" data-a="${a}">${A(bi(qObj(q), "p"), a + "s")}
          ${q.figure ? `<img class="fig" data-a="${a}f" src="${base(id)}${q.figure}?v=${VER}" alt="${q.id}">` : ""}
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
                : `<div class="verdict ${chosen === q.correct ? "ok" : "bad"}">${chosen === q.correct ? esc(t(T.correct)) : `${esc(t(T.wrong))} ${LETTERS[q.correct]}`}</div>`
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
/* Imtihon rejimi: taymerni to'xtatish va CSS uslublari. */

let examTimer = null;
function stopExamTimer() {
  if (examTimer) {
    clearInterval(examTimer);
    examTimer = null;
  }
}

(function examCss() {
  if (document.getElementById("examCss")) return;
  const st = document.createElement("style");
  st.id = "examCss";
  st.textContent = `.exbar{position:sticky;top:0;z-index:5;display:flex;gap:8px;align-items:center;justify-content:space-between;background:var(--bg);border-radius:12px;padding:8px 12px;margin:0 0 10px;box-shadow:0 1px 3px rgba(0,0,0,.08)}
.exbar .tm{font-variant-numeric:tabular-nums;font-weight:800;font-size:20px;color:var(--primary)}.exbar .tm.low{color:var(--bad)}
.opt.sel{border-color:var(--primary);background:color-mix(in srgb,var(--primary) 9%,var(--card))}.opt.sel .l{background:var(--primary);color:#fff}
.exnav{display:flex;gap:8px;margin-top:12px}.exnav .btn{flex:1}.exgrid{display:grid;grid-template-columns:repeat(10,1fr);gap:4px;margin-top:10px}
.exgrid button{border:1px solid var(--line);background:var(--card);border-radius:7px;font-size:12px;font-weight:700;padding:6px 0;color:var(--hint);cursor:pointer;position:relative}
.exgrid button.a{background:color-mix(in srgb,var(--primary) 14%,var(--card));color:var(--primary)}.exgrid button.cur{outline:2px solid var(--accent)}
.exgrid button.f::after{content:"";position:absolute;top:2px;right:2px;width:6px;height:6px;border-radius:50%;background:var(--accent)}
.exgrid button.ok{background:var(--ok);color:#fff;border-color:var(--ok)}.exgrid button.bad{background:var(--bad);color:#fff;border-color:var(--bad)}
.exgrid button.nil{background:var(--bg2);color:var(--hint)}.extop{display:grid;grid-template-columns:1fr auto;gap:4px 10px;align-items:center;margin:6px 0}
.extop .bar{grid-column:1/3;height:6px;border-radius:99px;background:var(--bg2);overflow:hidden}.extop .bar>i{display:block;height:100%}
.exmode{display:block;text-align:left;width:100%;margin:8px 0;padding:14px}.exmode b{display:block;font-size:16px}.exmode span{font-size:13px;opacity:.85}
.exscale{font-size:30px;font-weight:800;color:var(--accent)}`;
  document.head.appendChild(st);
})();

/* ===== src/js/app/84-imtihon.js ===== */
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

/* ===== src/js/app/86-mustaqil.js ===== */
/* Dars: mustaqil ish bo'limi. */

async function homework(id) {
  const live = fresh();
  const H = await getJSON(`${base(id)}homework.json`);
  if (!live()) return;
  view.innerHTML = `<section class="card"><div class="muted" style="margin-bottom:6px">${esc(t(T.hwnote))}</div>
      <ol class="hw">${H.map((h) => `<li data-a="${sid(h.id)}">${bi(h.statement, "div")}${h.figure ? `<img class="fig" data-a="${sid(h.id)}f" src="${base(id)}${h.figure}?v=${VER}" alt="${h.id}">` : ""} <span class="chip ${h.difficulty}">${esc(t(T.diff[h.difficulty]))}</span></li>`).join("")}</ol></section>`;
  zoomable(view);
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
  const pl = (M.modules.find((m) => m.mono) || {}).plan || [];
  const snv = pl[pl.findIndex((p) => p.id === id) + 1];
  const test = pl.some((p) => p.id === id) && snv && snv.sinov && snv.ready ? snv : null; // har 5 darsdan keyin
  const i = seq.findIndex((L) => L.id === id);
  if (i < 0) return;
  const cur = seq[i],
    prev = seq[i - 1],
    next = seq[i + 1];
  const btn = (L, dir) => {
    if (!L) return `<div class="lnav-b off" aria-hidden="true"></div>`;
    const other = L.module !== cur.module;
    const k = dir < 0 ? `‹ ${t(other ? T.prevMod : T.prevLesson)}` : `${t(other ? T.nextMod : T.nextLesson)} ›`;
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
  sid,
  steps,
  biLoc,
  zoomable,
  header,
  LETTERS,
  TAB_ORDER,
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
