/* Modul sahifasi: darslar ketma-ketligi. */

async function moduleView(mid) {
  const live = fresh();
  $("#tabs").hidden = true;
  const [M, idx] = await Promise.all([getJSON("moduller.json"), getJSON("darslar/index.json")]);
  if (!live()) return;
  const m = M.modules.find((x) => x.id === mid) || M.modules[0];
  header(`${m.n}-${t(T.module)}`, t(m.title));
  const lessons = idx.filter((L) => L.module === m.id);
  const byId = Object.fromEntries(lessons.map((L) => [L.id, L]));
  const plan = m.plan && m.plan.length ? m.plan : lessons.map((L) => ({ id: L.id, title: L.title }));
  let no = m.plan && m.plan[0] && /-L00$/.test(m.plan[0].id) && m.mono ? -1 : 0; // M9: raqam dars kodi bilan bir xil (L00 — 0)
  const rows = plan
    .map((p) => {
      if (p.head) {
        no = 0; // «Sinflar bo'yicha»: har bir sinf sarlavhasidan keyin raqamlash 1 dan
        return `<div class="shead">${esc(t(p.head))}</div>`;
      }
      if (p.sinov)
        return `<${p.ready ? "button" : "div"} class="lrow ${p.ready ? "sinov" : "off"}" data-sid="${p.sinov}">
          <div class="lnum sn-num">✍</div><div class="lbody"><div class="lhead"><span class="code">SINOV</span><span class="chip ${p.ready ? "ok" : ""}">${esc(t(p.ready ? T.ready : T.later))}</span></div>
          ${bi(p.title, "div", "lt")}${p.sub ? `<div class="stats"><span>${esc(p.sub)}</span></div>` : ""}</div>${p.ready ? '<div class="chev">›</div>' : ""}</${p.ready ? "button" : "div"}>`;
      const i = no++;
      const L = byId[p.id];
      const stats = L
        ? `<div class="stats">${Object.entries(L.counts)
            .map(([k, n]) => `<span>${n} ${esc(t(T.counts[k]))}</span>`)
            .join("")}</div>`
        : "";
      const chip = L
        ? `<span class="chip ok">${esc(t(T.ready))}</span>`
        : `<span class="chip">${esc(t(T.later))}</span>`;
      return `<${L ? "button" : "div"} class="lrow ${L ? "lesson" : "off"}" data-id="${p.id}">
          <div class="lnum">${i + 1}</div>
          <div class="lbody"><div class="lhead"><span class="code">${p.id}</span>${chip}</div>${bi(p.title, "div", "lt")}${stats}</div>
          ${L ? '<div class="chev">›</div>' : ""}</${L ? "button" : "div"}>`;
    })
    .join("");
  view.innerHTML =
    `<section class="card">${bi(m.title, "h2")}${bi(m.desc, "p")}
        <div class="mmeta"><span class="chip ${lessons.length ? "ok" : ""}">${lessons.length} ${esc(t(T.ready))}</span>
        <span class="muted">${m.planned} ${esc(t(T.lessons))} ${esc(t(T.planned))}</span></div></section>` +
    (plan.length
      ? `<section class="card seq"><h2>${esc(t(T.sequence))}</h2>${rows}</section>`
      : `<div class="card muted">${esc(t(T.soon))}</div>`);
  view
    .querySelectorAll(".lesson")
    .forEach((b) =>
      b.addEventListener("click", () => go({ view: "lesson", id: b.dataset.id, tab: "nazariya", mod: m.id })),
    );
  view
    .querySelectorAll("button.sinov")
    .forEach((b) => b.addEventListener("click", () => go({ view: "sinov", sid: b.dataset.sid })));
}
