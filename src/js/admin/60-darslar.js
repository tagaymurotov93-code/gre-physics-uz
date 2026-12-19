/* Bo'lim: Darslar. */

async function lessons(el) {
  const d = await api("/api/admin/darslar");
  const by = Object.fromEntries(d.items.map((x) => [x.lesson_id, x]));
  let ids = G.progress ? G.progress.order() : d.items.map((x) => x.lesson_id);
  const SORTS = [
    ["tartib", "Kurs tartibida"],
    ["kop", "Ko'p boshlangan"],
    ["tugatish", "Past tugatish"],
    ["aniqlik", "Past test aniqligi"],
  ];
  const st = (id) => by[id] || { started: 0, done: 0, avg: 0, p1: 0, p2: 0, p3: 0, p4: 0, qn: 0, qok: 0 };
  const withData = ids.filter((id) => by[id]);
  if (A.lsort === "kop") ids = withData.sort((a, b) => st(b).started - st(a).started);
  else if (A.lsort === "tugatish")
    ids = withData
      .filter((id) => st(id).started >= 3)
      .sort((a, b) => st(a).done / st(a).started - st(b).done / st(b).started);
  else if (A.lsort === "aniqlik")
    ids = withData.filter((id) => st(id).qn >= 10).sort((a, b) => st(a).qok / st(a).qn - st(b).qok / st(b).qn);
  const maxS = Math.max(1, ...d.items.map((x) => x.started));
  const row = (id) => {
    const x = st(id);
    return `<button class="ad-lr ad-lb ${x.started ? "" : "off"}" data-id="${esc(id)}">
        <div class="ad-lh"><span class="code">${esc(id)}</span><span class="ad-lt">${esc(title(id))}</span><b>${x.started}</b></div>
        ${meter(x.started / maxS)}
        ${x.started ? `<div class="muted ad-ul">tugatgan ${x.done} (${pc(x.done, x.started)}) · o'rtacha ${Math.round(x.avg)}% · N ${x.p1} · M ${x.p2} · T ${x.p3} · S ${x.p4}${x.qn ? ` · test ${pc(x.qok, x.qn)}` : ""}</div>` : ""}</button>`;
  };
  el.innerHTML = `<div class="ad-tools"><select id="adLs">${SORTS.map(([k, l]) => `<option value="${k}" ${k === A.lsort ? "selected" : ""}>${l}</option>`).join("")}</select></div>
      <section class="card"><div class="muted ad-sub">Raqam — darsni boshlagan o'quvchilar. N/M/T/S — shu qismni tugatganlar soni (qayerda tashlab ketilayotgani ko'rinadi). Bosing — test tahlili.</div>
        ${
          ids.length
            ? byModule(ids, row, (g) => {
                const n = g.reduce((s2, id) => s2 + st(id).started, 0);
                return `${g.length} ta dars · ${n} boshlash`;
              })
            : `<div class="muted">Bu saralash uchun ma'lumot yetarli emas.</div>`
        }</section>${refreshBtn()}`;
  $("#adLs").addEventListener("change", (ev) => {
    A.lsort = ev.target.value;
    G.render();
  });
  el.querySelectorAll(".ad-lb").forEach((b) =>
    b.addEventListener("click", () => {
      A.lesson = b.dataset.id;
      A.tab = "testlar";
      G.render();
      window.scrollTo(0, 0);
    }),
  );
  bindRefresh(el);
}
