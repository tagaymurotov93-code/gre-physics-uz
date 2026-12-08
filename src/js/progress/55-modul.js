/* Modul sahifasi: dars holatlari. */

async function decorateModule() {
  await meta();
  G.view.querySelectorAll(".lrow.lesson[data-id]").forEach((row) => {
    const p = parts(row.dataset.id);
    if (!p.any || $(".pg-chip", row)) return;
    const num = $(".lnum", row);
    if (p.frac >= 1) {
      num.classList.add("pg-done");
      num.textContent = "✓";
    } else {
      num.classList.add("pg-part");
      num.setAttribute("style", `--p:${pct(p.frac)}`);
    }
    const head = $(".lhead", row);
    if (head)
      head.insertAdjacentHTML(
        "beforeend",
        `<span class="chip pg-chip ${p.frac >= 1 ? "ok" : ""}">${p.frac >= 1 ? "✓" : pct(p.frac) + "%"}</span>`,
      );
  });
}
