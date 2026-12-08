/* Modal window (no browser dialogs inside Telegram) and the Table of Information. */

function modal(html, buttons) {
  const old = $("#ptModal");
  if (old) old.remove();
  const m = document.createElement("div");
  m.className = "pt-modal";
  m.id = "ptModal";
  m.innerHTML = `<div class="pt-mbox" role="dialog" aria-modal="true">${html}<div class="pt-mbtns">${buttons
    .map((b, i) => `<button class="btn ${b.ghost ? "ghost" : ""}" data-i="${i}">${esc(b.label)}</button>`)
    .join("")}</div></div>`;
  document.body.appendChild(m);
  const close = () => m.remove();
  m.addEventListener("click", (e) => {
    if (e.target === m) close();
  });
  m.querySelectorAll(".pt-mbtns button").forEach((b) =>
    b.addEventListener("click", () => {
      close();
      const f = buttons[+b.dataset.i].on;
      if (f) f();
    }),
  );
  return close;
}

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
