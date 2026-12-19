/* Hodisalarga ulash va ishga tushirish. */

G.on("render", () => {
  navButton();
  markers();
  checkPlace();
  refresh(false);
});

G.on("izoh", () => {
  const id = G.pendingIzoh;
  G.pendingIzoh = null;
  if (id) openMine(id);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (picking) stopPick();
    else if (sheetOpen()) closeSheet();
    else if (!panel.hidden) closeMine();
  }
});

// sahifa allaqachon chizilgan bo'lsa (skript kech yuklangan holat)
if (G.state.view === "lesson") {
  navButton();
  markers();
}

if (G.state.izoh) {
  const id = G.state.izoh;
  G.state.izoh = null;
  openMine(id);
}

if (G.pendingIzoh) G.emit("izoh");
// Telegram'dan qaytganda (ilova fonda turgan bo'lsa) — yangi javoblarni tekshirish
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refresh(false);
});

setTimeout(() => refresh(false), 1500);
