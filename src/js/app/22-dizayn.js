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
