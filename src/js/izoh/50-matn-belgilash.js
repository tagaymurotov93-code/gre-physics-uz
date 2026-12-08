/* Matnni belgilab izoh yozish. */

let sel = null,
  selTimer = null;
const selChip = document.createElement("button");
selChip.className = "iz-selchip";
selChip.hidden = true;
document.body.appendChild(selChip);
selChip.addEventListener("pointerdown", (e) => e.preventDefault());
selChip.addEventListener("click", () => {
  if (sel) {
    const s = sel;
    clearSel();
    openSheet(target(s.el, s.text));
  }
});

function clearSel() {
  sel = null;
  selChip.hidden = true;
  try {
    getSelection().removeAllRanges();
  } catch {}
}

document.addEventListener("selectionchange", () => {
  if (G.state.view !== "lesson" || sheetOpen()) return;
  const s = getSelection();
  if (!s || s.isCollapsed || !s.rangeCount) {
    clearTimeout(selTimer);
    selTimer = setTimeout(() => {
      if (getSelection().isCollapsed) {
        sel = null;
        selChip.hidden = true;
      }
    }, 700);
    return;
  }
  const r = s.getRangeAt(0);
  let n = r.commonAncestorContainer;
  if (n.nodeType !== 1) n = n.parentElement;
  const host = n && n.closest("[data-a]");
  if (!host || !G.view.contains(host)) return;
  const box = document.createElement("div");
  box.appendChild(r.cloneContents());
  const text = plain(box);
  if (!text) return;
  clearTimeout(selTimer);
  sel = { el: host, text };
  selChip.textContent = `💬 ${t(T.selBtn)}`;
  selChip.hidden = false;
});
