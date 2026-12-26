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
