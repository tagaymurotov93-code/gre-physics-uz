/* Bosh sahifa: modullar kartalari. */

const openMod = (m, extra = {}) =>
  go({ ...(m.about ? { view: "about" } : m.tests ? { view: "tests" } : { view: "module", mod: m.id, sub: null }), ...extra });
async function home() {
  const live = fresh();
  $("#tabs").hidden = true;
  state.viaGuide = false;
  header("GRE PHYSICS · UZ", t(T.modules));
  const [M, idx] = await Promise.all([getJSON("moduller.json"), getJSON("darslar/index.json")]);
  // GRE Practice Tests module (testlar.js): English only, its own index
  const tix = M.modules.some((m) => m.tests) ? await getJSON("testlar/index.json").catch(() => null) : null;
  if (!live()) return;
  view.innerHTML =
    `<div class="hero">${bi(M.hero.title, "div", "ht")}${bi(M.hero.sub, "div", "hs")}</div><div class="mods">` +
    (M.guide
      ? `<button class="card gd-entry" id="gdEntry" type="button"><span class="mnum" aria-hidden="true">${ic("compass")}</span>
          <span class="gd-tx"><span class="mk">${esc(t(M.guide.kicker))}</span><b>${esc(t(M.guide.title))} <span class="gd-tag">(${esc(t(M.guide.tag))})</span></b><span class="muted">${esc(t(M.guide.sub))}</span></span><span class="chev">›</span></button>`
      : "") +
    M.modules
      .map((m) => {
        if (m.tests) {
          const ready = tix ? tix.tests.filter((x) => x.ready).length : 0;
          return `<button class="card mod" data-id="${m.id}" lang="en">
            <div class="mtop"><div class="mnum" aria-hidden="true">${String(m.n).padStart(2, "0")}</div><div class="mk">Module ${m.n}</div></div>
            <div class="mbody"><div class="mt">${esc(m.title.en)}</div><div class="mmeta"><span class="chip ${ready ? "ok" : ""}">${ready} ready</span>
            <span class="muted">${m.planned} tests planned</span></div></div></button>`;
        }
        const ready = idx.filter((L) => L.module === m.id).length;
        const meta = m.about
          ? ""
          : `<div class="mmeta"><span class="chip ${ready ? "ok" : ""}">${ready} ${esc(t(T.ready))}</span>
            <span class="muted">${m.planned} ${esc(t(T.lessons))} ${esc(t(T.planned))}</span></div>`;
        return `<button class="card mod" data-id="${m.id}">
            <div class="mtop"><div class="mnum" aria-hidden="true">${String(m.n).padStart(2, "0")}</div><div class="mk">${m.n}-${esc(t(T.module))}</div></div>
            <div class="mbody">${bi(m.title, "div", "mt")}${meta}</div></button>`;
      })
      .join("") +
    `</div>`;
  view
    .querySelectorAll(".mod")
    .forEach((b) => b.addEventListener("click", () => openMod(M.modules.find((x) => x.id === b.dataset.id))));
  if (M.guide) $("#gdEntry").addEventListener("click", () => go({ view: "guide" }));
}
