/* Modul sahifasi: darslar ketma-ketligi.
   «Sinflar bo'yicha» (M10): qism modullar — plan'dagi `sub` li sarlavha yangi qism modulni (sinfni) boshlaydi,
   `sub` siz sarlavha — qism modul ichidagi bo'lim (masalan, 11-sinf: «Fizika», «Astronomiya»).
   state.sub bo'lmasa — qism modullar ro'yxati, bo'lsa — shu sinf darslari. Havola: ?startapp=sinf__9 */

function subGroups(plan) {
  const out = [];
  (plan || []).forEach((p) => {
    if (p.head && p.sub) out.push({ ...p, plan: [] });
    else if (out.length) out[out.length - 1].plan.push(p);
  });
  return out;
}

function lessonRows(plan, byId, mono) {
  let no = plan[0] && /-L00$/.test(plan[0].id) && mono ? -1 : 0; // M9: raqam dars kodi bilan bir xil (L00 — 0)
  return plan
    .map((p) => {
      if (p.head) {
        no = 0; // sarlavhadan keyin raqamlash 1 dan
        return `<div class="shead">${esc(t(p.head))}</div>`;
      }
      if (p.sinov)
        return `<${p.ready ? "button" : "div"} class="lrow ${p.ready ? "sinov" : "off"}" data-sid="${p.sinov}">
          <div class="lnum sn-num">✍</div><div class="lbody"><div class="lhead"><span class="code">${/^K/.test(p.sinov) ? esc(t({ uz: "NAZORAT", ru: "КОНТРОЛЬ" })) : "SINOV"}</span><span class="chip ${p.ready ? "ok" : ""}">${esc(t(p.ready ? T.ready : T.later))}</span></div>
          ${bi(p.title, "div", "lt")}${p.sub ? `<div class="stats"><span>${esc(typeof p.sub === "string" ? p.sub : t(p.sub))}</span></div>` : ""}</div>${p.ready ? '<div class="chev">›</div>' : ""}</${p.ready ? "button" : "div"}>`;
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
}

const metaLine = (ready, planned) =>
  `<div class="mmeta"><span class="chip ${ready ? "ok" : ""}">${ready} ${esc(t(T.ready))}</span>
        <span class="muted">${planned} ${esc(t(T.lessons))} ${esc(t(T.planned))}</span></div>`;

async function moduleView(mid) {
  const live = fresh();
  $("#tabs").hidden = true;
  const [M, idx] = await Promise.all([getJSON("moduller.json"), getJSON("darslar/index.json")]);
  if (!live()) return;
  const m = M.modules.find((x) => x.id === mid) || M.modules[0];
  const lessons = idx.filter((L) => L.module === m.id);
  const byId = Object.fromEntries(lessons.map((L) => [L.id, L]));
  const groups = subGroups(m.plan);
  const g = groups.find((x) => x.sub === state.sub);
  if (groups.length && !g) return subIndex(m, groups, byId);
  const plan = g ? g.plan : m.plan && m.plan.length ? m.plan : lessons.map((L) => ({ id: L.id, title: L.title }));
  const rows = lessonRows(plan, byId, m.mono);
  let top;
  if (g) {
    const ids = g.plan.filter((p) => p.id).map((p) => p.id);
    header(`${m.n}-${t(T.module)} · ${t(m.title)}`, t(g.head));
    top =
      `<nav class="subnav" aria-label="${esc(t(T.subs))}">${groups
        .map((x) => `<button type="button" data-sub="${x.sub}" class="${x === g ? "on" : ""}">${esc(t(x.head))}</button>`)
        .join("")}</nav>` +
      `<section class="card">${bi(g.head, "h2")}${g.desc ? bi(g.desc, "p") : ""}${metaLine(ids.filter((x) => byId[x]).length, ids.length)}</section>`;
  } else {
    header(`${m.n}-${t(T.module)}`, t(m.title));
    top = `<section class="card">${bi(m.title, "h2")}${bi(m.desc, "p")}${metaLine(lessons.length, m.planned)}</section>`;
  }
  view.innerHTML =
    top +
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
  view
    .querySelectorAll(".subnav button")
    .forEach((b) => b.addEventListener("click", () => go({ view: "module", mod: m.id, sub: b.dataset.sub })));
}

// «Sinflar bo'yicha»: qism modullar (sinflar) ro'yxati
function subIndex(m, groups, byId) {
  header(`${m.n}-${t(T.module)}`, t(m.title));
  const ready = Object.keys(byId).length;
  const rows = groups
    .map((g) => {
      const ids = g.plan.filter((p) => p.id).map((p) => p.id);
      const r = ids.filter((x) => byId[x]).length;
      const parts = g.plan.filter((p) => p.head).map((p) => t(p.head));
      return `<button class="lrow subm" type="button" data-sub="${g.sub}" data-ids="${ids.join(",")}">
          <div class="lnum">${esc(g.sub)}</div>
          <div class="lbody"><div class="lhead"><span class="chip ${r ? "ok" : ""}">${r} ${esc(t(T.ready))}</span>
          <span class="muted">${ids.length} ${esc(t(T.lessons))}${parts.length ? " · " + esc(parts.join(", ")) : ""}</span></div>
          ${bi(g.head, "div", "lt")}${g.desc ? `<div class="sdesc">${esc(t(g.desc))}</div>` : ""}</div>
          <div class="chev">›</div></button>`;
    })
    .join("");
  view.innerHTML =
    `<section class="card">${bi(m.title, "h2")}${bi(m.desc, "p")}${metaLine(ready, m.planned)}</section>` +
    `<section class="card seq"><h2>${esc(t(T.subs))}</h2>${rows}</section>`;
  view
    .querySelectorAll(".subm")
    .forEach((b) => b.addEventListener("click", () => go({ view: "module", mod: m.id, sub: b.dataset.sub })));
}
