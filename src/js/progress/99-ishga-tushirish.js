/* Ishga tushirish va G.progress interfeysi (admin.js, xabar.js ishlatadi). */

paintHeader();
meta()
  .then(() => {
    // skript kech yuklangan bo'lsa — allaqachon chizilgan sahifani bezash
    if (G.state.view === "home" && $(".mods", G.view) && !$("#pgCard", G.view)) decorateHome();
    else if (G.state.view === "module" && $(".lrow", G.view)) decorateModule();
    migrateAll();
    Sync.pull();
  })
  .catch(() => {});
window.addEventListener("load", () => Sync.pull());
G.on("admin", () => {
  if (G.state.view === "profil") G.render();
});

G.progress = { doc: () => doc, parts, totals, mistakes, resumeTarget, info, order, meta, mods: () => MODS };
