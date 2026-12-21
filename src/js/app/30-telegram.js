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
