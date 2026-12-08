/* Ustunli grafik, modul guruhlari, plitka va o'lchagich. */

// Teginish/kursor bilan har kunning qiymati grafik ustidagi satrda ko'rinadi (standart — oxirgi kun).
let chartN = 0;
function bars(rows, val, label, fmt, opt = {}) {
  const id = "adc" + ++chartN;
  const max = Math.max(1, ...rows.map(val));
  const n = rows.length;
  const cols = rows
    .map((r, i) => {
      const v = val(r),
        hgt = v ? Math.max(2, Math.round((100 * v) / max)) : 0;
      return `<div class="ad-col" data-i="${i}" title="${esc(label(r) + ": " + fmt(v))}"><div class="ad-bar" style="height:${hgt}%"></div></div>`;
    })
    .join("");
  const ticks =
    n > 1
      ? [0, Math.floor((n - 1) / 2), n - 1]
          .map(
            (i) =>
              `<span style="left:${((100 * (i + 0.5)) / n).toFixed(2)}%">${esc(opt.tick ? opt.tick(rows[i]) : label(rows[i]))}</span>`,
          )
          .join("")
      : "";
  setTimeout(() => {
    const box = document.getElementById(id);
    if (!box) return;
    const read = $(".ad-read", box),
      cs = [...box.querySelectorAll(".ad-col")];
    const show = (i) => {
      cs.forEach((c, k) => c.classList.toggle("on", k === i));
      read.innerHTML = `<b>${esc(fmt(val(rows[i])))}</b> · ${esc(label(rows[i]))}${opt.extra ? ` · ${esc(opt.extra(rows[i]))}` : ""}`;
    };
    const pick = (ev) => {
      const c = ev.target.closest(".ad-col");
      if (c) show(+c.dataset.i);
    };
    box.addEventListener("pointermove", pick);
    box.addEventListener("pointerdown", pick);
    show(n - 1);
  });
  return `<div class="ad-chart" id="${id}"><div class="ad-read"></div>
      <div class="ad-plot"><span class="ad-max">${esc(fmt(max))}</span><div class="ad-cols" style="grid-template-columns:repeat(${n},1fr)">${cols}</div></div>
      <div class="ad-ticks">${ticks}</div></div>`;
}

// ro'yxatni modullar bo'yicha yopiq guruhlarga bo'lish (darslar ichki tartibi saqlanadi)
function byModule(ids, rowFn, head) {
  const M = (window.GRE.progress && window.GRE.progress.mods && window.GRE.progress.mods()) || null;
  const mods = M ? M.modules.filter((m) => !m.about) : [];
  const modOf = (id) => {
    const L = G.progress && G.progress.info(id);
    return L ? L.module : "";
  };
  const groups = mods.map((m) => ({
    key: m.id,
    name: `${m.icon || ""} ${uz(m.title)}`,
    ids: ids.filter((id) => modOf(id) === m.id),
  }));
  const rest = ids.filter((id) => !mods.some((m) => m.id === modOf(id)));
  if (rest.length) groups.push({ key: "", name: "Boshqa", ids: rest });
  return groups
    .filter((g) => g.ids.length)
    .map(
      (g) => `<details class="pg-grp ad-grp"><summary><span class="pg-gt">${esc(g.name)}</span>
        <span class="chip">${head ? head(g.ids) : `${g.ids.length} ta dars`}</span></summary>${g.ids.map(rowFn).join("")}</details>`,
    )
    .join("");
}

const tile = (v, l, sub) =>
  `<div class="card ad-tile"><b>${v}</b><span>${esc(l)}</span>${sub ? `<small>${esc(sub)}</small>` : ""}</div>`;
const meter = (f, cls = "") =>
  `<div class="ad-meter ${cls}"><i style="width:${Math.round(100 * Math.min(1, Math.max(0, f)))}%"></i></div>`;
