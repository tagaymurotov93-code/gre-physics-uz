/* Sahifani ro'yxatga olish. */

G.addView("sinov", view, () => {
  const k = /^K(\d+)/.exec((G.state.sid || "").toUpperCase());
  return k ? { view: "module", mod: "M10", sub: k[1] } : { view: "module", mod: "M9" };
});
if (G.state.view === "sinov" || G.state.view === "module") G.render();
