/* «To'la ekran» — darsni o'qish rejimi. Yashiriladi: sarlavha (mavzu, profil, tillar), pastki tablar, pastki yozuv;
 * ekranda faqat dars matni, surib o'qiladi. Telegram 8.0+ da Telegram'ning o'z yuqori chizig'i ham yo'qoladi
 * (WebApp.requestFullscreen); qo'llamasa yoki rad etsa — faqat ilovaning o'qish rejimi (tugma baribir ishlaydi).
 *   Kirish: dars sahifasida o'ng pastki burchakdagi ⛶ tugmasi (#fsBtn, tablar ustida).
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
  b.hidden = state.view !== "lesson";
  const k = full ? "off" : "on";
  if (b.dataset.k !== k) {
    b.dataset.k = k;
    b.innerHTML = FS_ICON[k];
  }
  b.title = t(FS_T[k]);
  b.setAttribute("aria-label", t(FS_T[k]));
  b.setAttribute("aria-pressed", String(full));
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

// ekrandagi birinchi ko'rinib turgan blok va uning ekran tepasidan masofasi (o'qilayotgan joyni saqlash uchun)
function fsAnchor() {
  for (const el of view.querySelectorAll("[data-a], .card, li, p, figure")) {
    const r = el.getBoundingClientRect();
    if (r.height && r.bottom > 0) return { el, top: r.top };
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
  if (e.key === "Escape" && full && !zvClose) setFull(false);
});
