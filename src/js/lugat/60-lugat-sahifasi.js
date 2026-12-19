/* Lug'at sahifasi: qidiruv va ro'yxat. */

let lastQ = "";
G.addView(
  "lugat",
  async () => {
    G.header("GRE PHYSICS · UZ", t(T.title));
    const v = G.view;
    v.innerHTML = `<input class="search lg-q" type="search" enterkeyhint="search" autocomplete="off" placeholder="${esc(t(T.ph))}">
      <div class="muted lg-n"></div><div class="card lg-list" id="lgList"><div class="muted">…</div></div>`;
    const live = G.fresh();
    const { terms, titles } = await load();
    if (!live()) return;
    const inp = $(".lg-q", v),
      box = $("#lgList", v),
      cnt = $(".lg-n", v);
    const lang = L();
    const key = (x) => norm(x[lang] || x.en).replace(/^[^0-9a-zа-я'ʻ]+/i, "");
    const sorted = terms
      .slice()
      .sort((a, b) => key(a).localeCompare(key(b), lang === "en" ? "en" : lang === "ru" ? "ru" : "uz"));
    let list = sorted,
      shown = 0;
    const PAGE = 50;

    const row = (x) => {
      const main = x[lang] || x.en;
      const chips = x.d
        .map(
          ([id, i]) =>
            `<button class="chip lg-d" data-id="${id}" data-i="${i}" title="${esc(t((titles[id] || {}).title || {}))}">${id}</button>`,
        )
        .join("");
      return `<div class="term lg-term"><div class="tm">${esc(main)}</div>
        ${lang !== "en" && x.en !== main ? `<div class="tr" lang="en">${esc(x.en)}</div>` : ""}
        ${lang === "uz" && x.ru ? `<div class="lg-ru">${esc(x.ru)}</div>` : ""}
        ${x.f ? `<div class="f">${G.tex(x.f, false)}</div>` : ""}
        <div class="lg-ds">${chips}</div></div>`;
    };
    const paintMore = () => {
      const part = list.slice(shown, shown + PAGE);
      shown += part.length;
      const old = $("#lgMore", box);
      if (old) old.remove();
      box.insertAdjacentHTML(
        "beforeend",
        part.map(row).join("") +
          (shown < list.length
            ? `<button class="btn ghost wide" id="lgMore">${esc(t(T.more))} (${list.length - shown})</button>`
            : ""),
      );
      const m = $("#lgMore", box);
      if (m) m.addEventListener("click", paintMore);
    };
    const paint = (q) => {
      lastQ = q;
      const words = norm(q).split(" ").filter(Boolean);
      if (!words.length) list = sorted;
      else {
        const nq = norm(q);
        list = sorted.filter((x) => words.every((w) => x.h.includes(w) || x.hf.includes(w)));
        const rank = (x) => (key(x).startsWith(nq) ? 0 : x.h.split(" | ").some((s) => s.startsWith(nq)) ? 1 : 2);
        list.sort((a, b) => rank(a) - rank(b));
      }
      cnt.textContent = words.length ? tf(T.found, list.length) : `${tf(T.total, terms.length)} · ${t(T.hint)}`;
      box.innerHTML = list.length ? "" : `<div class="muted">${esc(t(T.none))}</div>`;
      shown = 0;
      if (list.length) paintMore();
    };
    let tm = null;
    inp.addEventListener("input", () => {
      clearTimeout(tm);
      tm = setTimeout(() => paint(inp.value), 120);
    });
    box.addEventListener("click", (e) => {
      const b = e.target.closest(".lg-d");
      if (!b) return;
      const id = b.dataset.id;
      G.go({ view: "lesson", id, tab: "lugat", joy: "g" + b.dataset.i, mod: (titles[id] || {}).module });
    });
    inp.value = lastQ;
    paint(lastQ);
  },
  () => ({ view: "home" }),
);
