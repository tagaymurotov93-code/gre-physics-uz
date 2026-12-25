/* Dars: lug'at bo'limi. */

async function glossary(id) {
  const live = fresh();
  const g = await getJSON(`${base(id)}glossary.json`);
  if (!live()) return;
  const sinf = /^K\d/.test(id); // «Sinflar bo'yicha»: tarjima — ikkinchi til (uz ↔ ru; EN rejimida — uz)
  const alt = sinf ? (lang === "uz" ? "ru" : "uz") : "en";
  const nom = (s) => (sinf ? String(s).replace(/ \(\d+th grade\)$/, "") : s); // ichki kalit belgisi ko'rsatilmaydi
  view.innerHTML = `<input class="search" type="search" placeholder="${esc(t(T.search))}"><div class="card" id="gl"></div>`;
  const box = $("#gl");
  const paint = (q) => {
    const rows = g
      .map((x, i) => ({ ...x, i }))
      .filter((x) => !q || [x.en, x[lang], x[alt], x.def ? t(x.def) : ""].join(" ").toLowerCase().includes(q));
    box.innerHTML =
      rows
        .map(
          (x) => `<div class="term" data-a="g${x.i}">
          <div class="tm">${esc(nom(x[lang] || x.en))}</div>
          ${lang !== "en" || sinf ? `<div class="tr" lang="${alt}">${esc(x[alt] || "")}</div>` : ""}
          ${x.formula ? `<div class="f">${tex(x.formula, false)}</div>` : ""}
          ${x.def ? `<div class="df">${esc(t(x.def))}</div>` : ""}</div>`,
        )
        .join("") || `<div class="muted">—</div>`;
  };
  paint("");
  $(".search").addEventListener("input", (e) => {
    paint(e.target.value.trim().toLowerCase());
    window.GRE.emit("render", state);
  });
}
