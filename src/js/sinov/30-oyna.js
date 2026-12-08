/* Tasdiqlash oynasi. */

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
  m.addEventListener("click", (e) => {
    if (e.target === m) m.remove();
  });
  m.querySelectorAll(".pt-mbtns button").forEach((b) =>
    b.addEventListener("click", () => {
      m.remove();
      const f = buttons[+b.dataset.i].on;
      if (f) f();
    }),
  );
}
