/* Bo'lim: O'quvchilar ro'yxati. */

async function users(el) {
  const SORTS = [
    ["oxirgi", "Oxirgi kirish"],
    ["yangi", "Yangilar"],
    ["vaqt", "Ko'p vaqt"],
    ["darslar", "Ko'p dars"],
  ];
  el.innerHTML = `<div class="ad-tools"><input class="search ad-q" id="adQ" type="search" placeholder="Ism, @username yoki ID" value="${esc(A.q)}">
        <select id="adSort">${SORTS.map(([k, l]) => `<option value="${k}" ${k === A.sort ? "selected" : ""}>${l}</option>`).join("")}</select></div>
      <div id="adList"><div class="card muted">Yuklanmoqda…</div></div>`;
  const list = $("#adList");
  let items = [],
    next = 0,
    total = 0;
  const row = (u) => {
    const acc = u.qn ? ` · test ${pc(u.qok, u.qn)}` : "";
    const lst = u.last && u.last.id ? ` · hozir: ${esc(u.last.id)}` : "";
    return `<button class="lrow ad-u" data-id="${u.id}"><div class="lbody">
          <div class="lhead"><b>${esc(u.name || "—")}</b>${u.username ? `<span class="muted">@${esc(u.username)}</span>` : ""}</div>
          <div class="muted ad-ul">${esc(ago(u.last_seen))} · ${u.days} kun · ${dur(u.secs)}</div>
          <div class="muted ad-ul">✓ ${u.done} / ${u.started} dars${acc}${lst}${u.comments ? ` · 💬 ${u.comments}` : ""}</div>
        </div><div class="chev">›</div></button>`;
  };
  const paint = () => {
    list.innerHTML = `<section class="card ad-ulist"><div class="muted ad-sub">Topildi: ${num(total)}</div>
        ${items.length ? items.map(row).join("") : `<div class="muted">Hech kim topilmadi.</div>`}
        ${next ? `<button class="btn ghost wide" id="adMore">Yana ko'rsatish</button>` : ""}</section>${refreshBtn()}`;
    list.querySelectorAll(".ad-u").forEach((b) =>
      b.addEventListener("click", () => {
        A.user = +b.dataset.id;
        G.render();
        window.scrollTo(0, 0);
      }),
    );
    const mb = $("#adMore", list);
    if (mb) mb.addEventListener("click", () => load(true));
    bindRefresh(list);
  };
  async function load(more) {
    const off = more ? next : 0;
    const j = await api(`/api/admin/foydalanuvchilar?saralash=${A.sort}&q=${encodeURIComponent(A.q)}&offset=${off}`);
    items = more ? items.concat(j.items) : j.items;
    next = j.next;
    total = j.total;
    paint();
  }
  let tm = null;
  $("#adQ").addEventListener("input", (ev) => {
    clearTimeout(tm);
    tm = setTimeout(() => {
      A.q = ev.target.value.trim();
      load(false).catch(() => {});
    }, 400);
  });
  $("#adSort").addEventListener("change", (ev) => {
    A.sort = ev.target.value;
    load(false).catch(() => {});
  });
  await load(false);
}
