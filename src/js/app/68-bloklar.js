/* Kontent bloklari (nazariya va «GRE haqida»): h2, p, li, formula, rasm, dars maqsadi, jadval, belgilar, havolalar.
 * Yangi blok turi shu yerga qo'shiladi (data-a ankeri bilan — izoh tizimi uchun). */

function blocks(list, figBase, rv = RVER) {
  let html = "",
    inList = false;
  const closeList = () => {
    if (inList) {
      html += "</ul>";
      inList = false;
    }
  };
  list.forEach((b, i) => {
    const a = "n" + i;
    if (b.t !== "li") closeList();
    if (b.t === "h1") return;
    else if (b.t === "h2") html += A(bi(b, "h2"), a);
    else if (b.t === "p") html += A(bi(b, "p"), a);
    else if (b.t === "note") html += A(bi(b, "p", "note"), a);
    else if (b.t === "li") {
      if (!inList) {
        html += `<ul class="blist">`;
        inList = true;
      }
      html += `<li data-a="${a}">${bi(b, "div")}</li>`;
    } else if (b.t === "m") html += `<div class="fm" data-a="${a}">${tex(b.m, true)}</div>`;
    else if (b.t === "fig")
      html += `<figure id="fig-${b.fig}" data-a="${a}" data-fig="${b.fig}"><img src="${figBase}${b.src[lang] || b.src.uz}?v=${rv}" alt="${esc(t(b.cap || {}) || b.fig)}">
          ${b.cap ? `<figcaption>${bi(b.cap, "span")}</figcaption>` : ""}</figure>`;
    else if (b.t === "goal")
      html += `<table class="goal" data-a="${a}"><caption>🎯 ${esc(t(T.goal))}${
        b.rows.some((r) => r.a) ? `<small>${esc(t(T.goalTap))}</small>` : ""
      }</caption>
        <thead><tr><th>${esc(t(T.goalK))}</th><th>${esc(t(T.goalV))}</th></tr></thead>
        <tbody>${b.rows
          .map(
            (r) =>
              `<tr${r.a ? ` data-go="${r.a}" tabindex="0" role="link"` : ""}><th scope="row">${bi(r.k)}</th><td>${bi(r.v)}</td></tr>`,
          )
          .join("")}</tbody></table>`;
    else if (b.t === "tbl")
      html += `<div class="tbl">${b.rows
        .map(
          (r, k) => `<div class="trow" data-a="${a}r${k}"><div class="tn">${bi(r, "div")}</div>
          <div class="tv">${r.m ? tex(r.m, false) : esc(r.v)}</div></div>`,
        )
        .join("")}</div>`;
    else if (b.t === "leg")
      html += `<div class="leg">${b.rows
        .map(
          (r, k) => `<div class="lgrow" data-a="${a}r${k}">
          <div class="lh"><span class="ls">${tex(r.s, false)}</span><span class="lu"><span class="muted">${esc(t(T.unitL))}:</span> ${tex(r.u, false)}</span></div>
          <div class="lm">${bi(r, "div")}</div><div class="lx">${bi({ uz: r.uu, ru: r.ur, en: r.ue }, "div")}</div></div>`,
        )
        .join("")}</div>`;
    else if (b.t === "links")
      html += `<div class="links">${b.items.map((x) => `<a class="btn ghost wide" href="${x.url}" target="_blank" rel="noopener">${esc(t(x))} ↗</a>`).join("")}</div>`;
  });
  closeList();
  return html;
}
