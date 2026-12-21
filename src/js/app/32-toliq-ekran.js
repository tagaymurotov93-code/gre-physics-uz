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
// Tarjima yoqilgan bo'lsa «EN-UZ» qismi to'ldirilgan. Tarjima yo'q joyda (EN rejimi, faqat o'zbekcha modullar) — «A+».
function hdPaint() {
  const h = $("#hdAa");
  if (!h) return;
  const pair = lang !== "en" && !isMono(state) && !isSinf(state);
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
  tr.hidden = lang === "en" || isMono(state) || isSinf(state); // tarjima faqat uz/ru rejimida bor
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
