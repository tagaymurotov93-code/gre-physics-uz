/* «GRE Physics haqida» sahifasi. */

async function about() {
  const live = fresh();
  $("#tabs").hidden = true;
  const M = await getJSON("moduller.json");
  if (!live()) return;
  const m = M.modules.find((x) => x.about);
  header(`${m.n}-${t(T.module)}`, t(m.title));
  view.innerHTML = `<article class="card md">${blocks(M.about, "")}</article>`;
}
