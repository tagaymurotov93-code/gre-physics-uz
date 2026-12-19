/* Dars: mustaqil ish bo'limi. */

async function homework(id) {
  const live = fresh();
  const H = await getJSON(`${base(id)}homework.json`);
  if (!live()) return;
  view.innerHTML = `<section class="card"><div class="muted" style="margin-bottom:6px">${esc(t(T.hwnote))}</div>
      <ol class="hw">${H.map((h) => `<li data-a="${sid(h.id)}">${bi(h.statement, "div")}${h.figure ? `<img class="fig" data-a="${sid(h.id)}f" src="${base(id)}${h.figure}?v=${rvOf(id)}" alt="${h.id}">` : ""} <span class="chip ${h.difficulty}">${esc(t(T.diff[h.difficulty]))}</span></li>`).join("")}</ol></section>`;
  zoomable(view);
  await lessonNav(id);
}
