/* Dars sahifasi: o'qilgan joy, «Bajardim», oxirgi joydan davom ettirish. */

let obs = null,
  scrollFn = null;
function cleanupLesson() {
  if (obs) {
    obs.disconnect();
    obs = null;
  }
  if (scrollFn) {
    window.removeEventListener("scroll", scrollFn);
    scrollFn = null;
  }
}

function paintTabs(id) {
  const p = parts(id);
  document.querySelectorAll("#tabs button[data-t]").forEach((b) => {
    const k = b.dataset.t;
    let tick = $(".pg-tick", b);
    const on = p[k] >= 1;
    if (on && !tick) b.insertAdjacentHTML("beforeend", `<b class="pg-tick" aria-hidden="true">✓</b>`);
    else if (!on && tick) tick.remove();
  });
}

// bajarilish chizig'i (app.js, 36-chiziq.js): bo'limning bajarilgan qismi — nazariya foizi, ochilgan yechimlar, «Bajardim»
function lineSeed(id, tab) {
  const f = parts(id)[tab];
  if (G.lineBase && typeof f === "number") G.lineBase(f, `${id}:${tab}`);
}

const TOP = { nazariya: 'article.md [data-a^="n"]', masalalar: "section[data-a]", mustaqil: "ol.hw > li[data-a]" };
async function decorateLesson() {
  await meta();
  const { id, tab } = G.state;
  if (!info(id)) return;
  const e = les(id);
  active(id);
  doc.last = { id, tab, u: now() };
  save(id);
  paintTabs(id);
  lineSeed(id, tab);
  const v = G.view;

  // nazariya: qayergacha ko'rilgani
  if (tab === "nazariya") {
    const els = [...v.querySelectorAll(TOP.nazariya)];
    const num = (el) => parseInt(el.dataset.a.slice(1), 10) || 0;
    const total = Math.max(1, ...els.map(num));
    obs = new IntersectionObserver(
      (ents) => {
        let mx = -1;
        ents.forEach((x) => {
          if (x.isIntersecting) mx = Math.max(mx, num(x.target));
        });
        if (mx < 0) return;
        const n = Math.min(100, Math.round((100 * mx) / total));
        if (n > (e.n || 0)) {
          const was = e.n >= 95;
          e.n = n;
          active(id);
          save(id);
          if (!was && n >= 95) paintTabs(id);
          lineSeed(id, tab);
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    els.forEach((el) => obs.observe(el));
  }
  // mustaqil ish: "Bajardim"
  if (tab === "mustaqil" && !$("#pgHw", v)) {
    const lnav = $("#lessonNav", v); // "Oldingi / Keyingi" tugmalari eng pastda qolsin
    (lnav || v).insertAdjacentHTML(
      lnav ? "beforebegin" : "beforeend",
      `<section class="card pg-hw" id="pgHw"><div class="muted">${esc(t(T.hwAsk))}</div>
        <button class="btn wide ${e.h ? "pg-on" : ""}" id="pgHwBtn">${esc(t(e.h ? T.hwDoneOn : T.hwDone))}</button></section>`,
    );
    $("#pgHwBtn").addEventListener("click", (ev) => {
      e.h = e.h ? 0 : 1;
      active(id);
      save(id);
      ev.currentTarget.classList.toggle("pg-on", !!e.h);
      ev.currentTarget.textContent = t(e.h ? T.hwDoneOn : T.hwDone);
      if (e.h) G.haptic("success");
      paintTabs(id);
      lineSeed(id, tab);
    });
  }
  // oxirgi joy: o'qish paytida eslab qolinadi, keyingi kirishda "Davom ettirish" tugmasi
  const sel = TOP[tab];
  if (sel) {
    const saved = e.j[tab];
    const els = () => [...v.querySelectorAll(sel)];
    const startJoy = G.state.joy; // focusJoy hali ishlamagan bo'lishi mumkin
    if (
      saved &&
      !startJoy &&
      saved !== (els()[0] || {}).dataset?.a &&
      v.querySelector(`[data-a="${CSS.escape(saved)}"]`) &&
      !$("#pgHere", v)
    ) {
      v.insertAdjacentHTML("afterbegin", `<button class="pg-here" id="pgHere">↓ ${esc(t(T.contHere))}</button>`);
      $("#pgHere").addEventListener("click", (ev) => {
        ev.currentTarget.remove();
        const el = v.querySelector(`[data-a="${CSS.escape(saved)}"]`);
        if (el) {
          el.scrollIntoView({ block: "start" });
          window.scrollBy(0, -70);
          el.classList.remove("joyflash");
          void el.offsetWidth;
          el.classList.add("joyflash");
        }
      });
    }
    let tmr = null;
    scrollFn = () => {
      if (tmr) return;
      tmr = setTimeout(() => {
        tmr = null;
        if (G.state.view !== "lesson" || G.state.id !== id || G.state.tab !== tab) return;
        if (window.scrollY < 40) return;
        const el = els().find((x) => x.getBoundingClientRect().bottom > 80);
        if (el && e.j[tab] !== el.dataset.a) {
          e.j[tab] = el.dataset.a;
          const h = $("#pgHere", v);
          if (h) h.remove();
          save(id);
        }
      }, 700);
    };
    window.addEventListener("scroll", scrollFn, { passive: true });
  }
}
