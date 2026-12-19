/* Modal window (shared with app.js — no browser dialogs inside Telegram) and the Table of Information. */

const modal = G.modal; // app.js (83-taymerli-test.js)

function tableOfInfo() {
  const rows = CONST.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${G.tex(b, false)}</td></tr>`).join("");
  const inert = INERTIA.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${G.tex(b, false)}</td></tr>`).join("");
  modal(
    `<h3>Table of Information</h3><div class="pt-tbl"><table>${rows}</table>
      <h4>Rotational inertia about the center of mass</h4><table>${inert}</table>
      <h4>Prefixes</h4><p>${G.tex(PREFIX, false)}</p></div>`,
    [{ label: "Close" }],
  );
}
