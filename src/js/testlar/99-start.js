/* Toast, view registration, language switch handling. */

function toast(text) {
  const t = document.createElement("div");
  t.className = "pt-toast";
  t.textContent = text;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

G.addView("tests", listView, () => ({ view: "home" }));
G.addView("ptest", testView, () => ({ view: "tests" }));
// English-only module: hide the language switch and mark the page language while inside it
G.on("view", (st) => {
  const inside = VIEWS.includes(st.view);
  const l = $(".langs");
  if (l) l.style.visibility = inside || G.mono() ? "hidden" : "";
  document.documentElement.lang = inside ? "en" : G.lang();
  if (!inside) {
    stopTimer();
    setKeys(null);
    const m = $("#ptModal");
    if (m) m.remove();
  }
});

if (VIEWS.includes(G.state.view)) G.render();
