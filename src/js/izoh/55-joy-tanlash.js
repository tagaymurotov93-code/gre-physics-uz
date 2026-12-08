/* Joy tanlash rejimi (blokni bosib izoh yozish). */

let picking = false,
  hot = null;
const shade = document.createElement("div");
shade.className = "iz-shade";
shade.hidden = true;
document.body.appendChild(shade);
const bar = document.createElement("div");
bar.className = "iz-pickbar";
bar.hidden = true;
document.body.appendChild(bar);
function underPoint(x, y) {
  shade.style.pointerEvents = "none";
  const e = document.elementFromPoint(x, y);
  shade.style.pointerEvents = "";
  const a = e && e.closest && e.closest("[data-a]");
  return a && G.view.contains(a) ? a : null;
}

function setHot(a) {
  if (hot) hot.classList.remove("iz-hot");
  hot = a;
  if (hot) hot.classList.add("iz-hot");
}

shade.addEventListener("pointermove", (e) => {
  if (e.pointerType === "mouse") setHot(underPoint(e.clientX, e.clientY));
});

shade.addEventListener("click", (e) => {
  const a = underPoint(e.clientX, e.clientY);
  if (!a) return;
  setHot(a);
  G.haptic();
  setTimeout(() => {
    stopPick();
    openSheet(target(a));
  }, 120);
});

function startPick() {
  picking = true;
  document.body.classList.add("iz-picking");
  bar.innerHTML = `<div class="iz-hint">👆 ${esc(t(T.hint))}</div>
      <div class="iz-row"><button class="btn ghost" data-x="whole">${esc(t(T.whole))}</button><button class="btn ghost" data-x="cancel">${esc(t(T.cancel))}</button></div>`;
  bar.hidden = false;
  shade.hidden = false;
  bar.querySelector('[data-x="whole"]').onclick = () => {
    stopPick();
    openSheet(target(null));
  };
  bar.querySelector('[data-x="cancel"]').onclick = stopPick;
}

function stopPick() {
  picking = false;
  document.body.classList.remove("iz-picking");
  bar.hidden = true;
  shade.hidden = true;
  setHot(null);
}

function onFikr() {
  if (picking) return stopPick();
  if (sel && G.view.contains(sel.el)) {
    const s = sel;
    clearSel();
    return openSheet(target(s.el, s.text));
  }
  startPick();
}
