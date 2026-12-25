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
