/* Bosh sahifa: «Mening holatim» kartasi va modul kartalaridagi progress. */

async function decorateHome() {
  await meta();
  const v = G.view;
  if (G.state.view !== "home" || $("#pgCard", v)) return;
  const r = resumeTarget();
  const tt = totals();
  const fresh = !Object.keys(doc.L).length;
  let html;
  if (fresh) {
    const id = r ? r.id : IDX[0] && IDX[0].id;
    const I = info(id);
    // yangi foydalanuvchi: avval «Mini App haqida» — maqsadga mos yo'lni tanlaydi (qo'llanma bo'lmasa — birinchi dars)
    const guide = !!$("#gdEntry", v);
    html = guide
      ? `<section class="card pg-card" id="pgCard">
        <div class="pg-h"><span>${esc(t(T.status))}</span></div>
        <div class="muted">${esc(t(T.startGTxt))}</div>
        <button class="btn wide pg-go" data-guide="1">${G.icon ? G.icon("compass", 18) : "🧭"} ${esc(t(T.startG))}</button>
        ${I ? `<button class="pg-link pg-first" data-go="1">${esc(t(T.orFirst))}: ${esc(id)} · ${esc(t(I.title))} ›</button>` : ""}
      </section>`
      : `<section class="card pg-card" id="pgCard">
        <div class="pg-h"><span>${esc(t(T.status))}</span></div>
        <div class="muted">${esc(t(T.startTxt))}</div>
        ${I ? `<button class="btn wide pg-go" data-go="1">▶ ${esc(t(T.start))}: ${esc(id)} · ${esc(t(I.title))}</button>` : ""}
      </section>`;
  } else {
    const I = r && info(r.id);
    const p = r ? parts(r.id) : null;
    const label = r
      ? r.kind === "cont"
        ? `${t(T.cont)} — ${t(T.parts[r.tab] || T.parts.nazariya)}`
        : `${t(T.nextL)}`
      : "";
    html = `<section class="card pg-card" id="pgCard">
        <div class="pg-h"><span>${esc(t(T.status))}</span><button class="pg-link" data-prof="1">${esc(t(T.open))} ›</button></div>
        ${
          I
            ? `<div class="pg-cur"><span class="code">${esc(r.id)}</span> ${esc(t(I.title))}</div>
          ${r.kind === "cont" ? `${bar(p.frac)}<div class="muted pg-sub"><b class="pg-pc">${pct(p.frac)}%</b>${partsLine(r.id)}</div>` : ""}
          <button class="btn wide pg-go" data-go="1">▶ ${esc(label)}</button>`
            : ""
        }
        <div class="pg-mini">
          <div><b>${tt.done}<small>/${tt.ready}</small></b><span>${esc(t(T.done))}</span></div>
          <div><b>${tt.acc == null ? "—" : pct(tt.acc) + "%"}</b><span>${esc(t(T.acc))}</span></div>
          <div>${weekDots()}<span>${esc(t(T.week))}</span></div>
        </div></section>`;
  }
  const hero = $(".hero", v);
  if (fresh && hero) hero.insertAdjacentHTML("afterend", html);
  else v.insertAdjacentHTML("afterbegin", html);
  if (goneNote) {
    goneNote = false;
    $("#pgCard", v).insertAdjacentHTML(
      "beforebegin",
      `<section class="card pg-gone" id="pgGone" role="status"><b>${esc(t(T.privDoneT))}</b>
        <div class="muted">${esc(t(T.privDone))}</div>
        <button class="btn ghost wide" id="pgGoneOk">${esc(t(T.privOk))}</button></section>`,
    );
    $("#pgGoneOk", v).addEventListener("click", () => {
      const g = $("#pgGone");
      if (g) g.remove();
    });
  }
  const gd = $("#pgCard [data-guide]", v);
  if (gd) gd.addEventListener("click", () => G.go({ view: "guide" }));
  const go = $("#pgCard [data-go]", v);
  if (go) go.addEventListener("click", () => goResume(r || { id: IDX[0].id, tab: "nazariya" }));
  const pr = $("#pgCard [data-prof]", v);
  if (pr) pr.addEventListener("click", () => G.go({ view: "profil" }));
  // modul kartalarida progress chizig'i
  v.querySelectorAll(".mod[data-id]").forEach((b) => {
    const ids = IDX.filter((x) => x.module === b.dataset.id).map((x) => x.id);
    if (!ids.length || $(".pg-bar", b)) return;
    const f = ids.reduce((s, id) => s + parts(id).frac, 0) / ids.length;
    if (f > 0) ($(".mbody", b) || b).insertAdjacentHTML("beforeend", bar(f, "thin"));
  });
}

function partsLine(id) {
  const p = parts(id);
  return `<span class="pg-pts">${["nazariya", "masalalar", "test", "mustaqil"]
    .map((k) => `<span class="pg-pt ${p[k] >= 1 ? "on" : ""}">${p[k] >= 1 ? "✓ " : ""}${esc(t(T.parts[k]))}</span>`)
    .join("")}</span>`;
}
