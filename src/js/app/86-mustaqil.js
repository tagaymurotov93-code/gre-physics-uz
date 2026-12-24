/* Dars: mustaqil ish bo'limi. */

async function homework(id) {
  const live = fresh();
  const H = await getJSON(`${base(id)}homework.json`);
  if (!live()) return;
  const own = H.some((h) => h.ans); // javob kiritiladigan mustaqil ish (6-sinf): 73-javob-tekshirish.js
  view.innerHTML = `<section class="card"><div class="muted" style="margin-bottom:6px">${esc(t(own ? AT.tip : T.hwnote))}</div>
      ${own ? `<div class="hwscore" id="hwScore"></div>` : ""}
      <ol class="hw">${H.map((h) => `<li data-a="${sid(h.id)}">${bi(h.statement, "div")}${h.figure ? `<img class="fig" data-a="${sid(h.id)}f" src="${base(id)}${h.figure}?v=${rvOf(id)}" alt="${h.id}">` : ""} <span class="chip ${h.difficulty}">${esc(t(T.diff[h.difficulty]))}</span>${h.ans ? ansHtml(h, sid(h.id)) : ""}</li>`).join("")}</ol></section>`;
  zoomable(view);
  if (own) {
    const score = () => {
      const st = store.get(`${id}:ans`, {});
      const n = H.filter((h) => st[sid(h.id)]).length,
        ok = H.filter((h) => (st[sid(h.id)] || {}).ok).length;
      $("#hwScore").textContent = `${t(AT.score)}: ${ok} / ${H.length}`;
      lineSet(n, H.length);
    };
    H.forEach((h) => h.ans && ansWire(view, id, h, score));
    score();
  }
  await lessonNav(id);
}
