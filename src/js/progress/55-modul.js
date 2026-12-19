/* Modul sahifasi: dars holatlari. */

async function decorateModule() {
  await meta();
  decorateSubs();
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

// «Sinflar bo'yicha»: qism modul (sinf) qatorida — shu sinf darslarining o'rtacha progressi
async function decorateSubs() {
  await meta();
  G.view.querySelectorAll(".lrow.subm[data-ids]").forEach((row) => {
    if ($(".pg-bar", row)) return;
    const ids = row.dataset.ids.split(",").filter((id) => info(id));
    if (!ids.length) return;
    const f = ids.reduce((s, id) => s + parts(id).frac, 0) / ids.length;
    if (f > 0) ($(".lbody", row) || row).insertAdjacentHTML("beforeend", bar(f, "thin"));
  });
}
