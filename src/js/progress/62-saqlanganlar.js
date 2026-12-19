/* ⭐ Saqlanganlar: nazariya bo'limi, yechilgan masala, test savoli yoki mustaqil masalani saqlash.
 * Har elementning yonida ☆ tugmasi; Profil → «Saqlanganlar» ro'yxati, bosilsa aynan o'sha joy ochiladi (G.go + joy).
 * doc.f = [[dars, bo'lim, joy, vaqt, yorliq], ...] (eng yangisi boshida, ≤ 300); doc.fu — ro'yxat oxirgi o'zgargan vaqt.
 * Server bilan butun ro'yxat sinxronlanadi: qaysi qurilmada keyinroq o'zgargan bo'lsa, o'sha olinadi (35-birlashtirish.js). */

const FAV_MAX = 300;
const FAV_SEL = {
  nazariya: "article.md [data-a]", // faqat sarlavhalar (favHost): EN da h2, UZ/RU da div.bi > h2 + h2.tr
  masalalar: "section.card[data-a]",
  test: "section.card[data-a]",
  mustaqil: "ol.hw > li[data-a]",
};
const FAV_ICON = { nazariya: "📘", masalalar: "🧩", test: "❓", mustaqil: "✍️" };
const favList = () => (Array.isArray(doc.f) ? doc.f : (doc.f = []));
const favFind = (id, tab, joy) => favList().findIndex((x) => x[0] === id && x[1] === tab && x[2] === joy);

// ro'yxatda ko'rinadigan qisqa yorliq: element matnining boshi (formulalar ko'rinadigan shaklda)
function favLabel(el) {
  const c = el.cloneNode(true);
  c.querySelectorAll(".fv-btn, .katex-mathml, .row, img, .sol, button, [lang='en'], .tr").forEach((x) => x.remove());
  const s = (c.textContent || "").replace(/\s+/g, " ").trim();
  return s.length > 90 ? s.slice(0, 88).trim() + "…" : s;
}

function favMark(b, on) {
  b.textContent = on ? "★" : "☆";
  b.classList.toggle("on", on);
  b.setAttribute("aria-pressed", on ? "true" : "false");
  b.title = t(on ? T.favOff : T.favOn);
}

function favToggle(id, tab, joy, el, b) {
  const L = favList(),
    k = favFind(id, tab, joy);
  if (k >= 0) L.splice(k, 1);
  else {
    L.unshift([id, tab, joy, now(), favLabel(el)]);
    if (L.length > FAV_MAX) L.length = FAV_MAX;
  }
  doc.fu = now();
  favDirty = true;
  save();
  favMark(b, k < 0);
  G.haptic();
}

// dars sahifasida ☆ tugmalari (har chizishda: sahifa, test savoli almashganda)
function favPaint() {
  const { view: vw, id, tab } = G.state;
  if (vw !== "lesson" || !FAV_SEL[tab]) return;
  G.view.querySelectorAll(FAV_SEL[tab]).forEach((el) => {
    const joy = el.dataset.a;
    if (!/^[A-Za-z0-9]{1,16}$/.test(joy || "")) return;
    // tugma qayerga: sarlavhada — birinchi h2 matni oxiriga; kartochka va ro'yxatda — elementning o'ziga
    let slot = el;
    if (tab === "nazariya") {
      slot = el.tagName === "H2" ? el : el.classList.contains("bi") && el.querySelector(":scope > h2");
      if (!slot) return;
    }
    let b = slot.querySelector(":scope > .fv-btn");
    if (!b) {
      el.classList.add("fv-host");
      slot.insertAdjacentHTML("beforeend", `<button class="fv-btn" type="button"></button>`);
      b = slot.lastElementChild;
      b.addEventListener("click", (ev) => {
        ev.stopPropagation(); // izoh tizimining joy tanlashiga xalaqit bermasin
        favToggle(id, tab, joy, el, b);
      });
    }
    favMark(b, favFind(id, tab, joy) >= 0);
  });
}
G.on("view", favPaint);
G.on("render", favPaint);

// Profil: «Saqlanganlar» kartasi
let favAll = false; // «Ko'proq ko'rsatish» bosilgan
function favCard() {
  const L = favList();
  const tabName = (k) => t((G.T.tabs || {})[k] || {}) || k;
  const row = (x, i) => {
    const [id, tab, joy, , label] = x;
    const L1 = info(id);
    return `<div class="fv-row"><button class="fv-go" data-i="${i}"><span class="fv-ic">${FAV_ICON[tab] || "⭐"}</span>
      <span class="fv-tx"><span class="fv-lb">${esc(label || joy)}</span>
      <span class="muted">${id} · ${esc(tabName(tab))}${L1 ? ` · ${esc(t(L1.title))}` : ""}</span></span></button>
      <button class="fv-del" data-i="${i}" aria-label="${esc(t(T.favDel))}">✕</button></div>`;
  };
  const n = favAll ? L.length : Math.min(L.length, 20);
  return `<section class="card fv-card" id="pgFav"><h2>⭐ ${esc(t(T.favT))}${L.length ? ` <span class="muted">${L.length}</span>` : ""}</h2>
    ${
      L.length
        ? `<div class="fv-list">${L.slice(0, n).map(row).join("")}</div>${
            L.length > n ? `<button class="btn ghost wide" id="fvMore">${esc(t(T.favMore))} (${L.length - n})</button>` : ""
          }`
        : `<div class="muted">${esc(t(T.favNone))}</div>`
    }</section>`;
}
function favBind(root) {
  const box = $("#pgFav", root);
  if (!box) return;
  const redraw = () => {
    const tmp = document.createElement("div");
    tmp.innerHTML = favCard();
    box.replaceWith(tmp.firstElementChild);
    favBind(root);
  };
  box.addEventListener("click", (e) => {
    if (e.target.closest("#fvMore")) {
      favAll = true;
      return redraw();
    }
    const b = e.target.closest(".fv-go, .fv-del");
    const x = b && favList()[+b.dataset.i];
    if (!x) return;
    if (b.classList.contains("fv-del")) {
      favList().splice(+b.dataset.i, 1);
      doc.fu = now();
      favDirty = true;
      save();
      G.haptic();
      return redraw();
    }
    const [id, tab, joy] = x;
    G.go({ view: "lesson", id, tab, joy, mod: (info(id) || {}).module });
  });
}
