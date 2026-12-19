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
