/* Qidiruv sahifasi: darslar, nazariya bo'limlari, «Dars maqsadi» tushunchalari va kurs lug'ati.
 * So'rov bo'sh bo'lsa — kurs lug'ati ro'yxati (avvalgidek). */

let lastQ = "";
G.addView(
  "lugat",
  async () => {
    G.header("GRE PHYSICS · UZ", t(T.sTitle));
    const v = G.view;
    v.innerHTML = `<input class="search lg-q" type="search" enterkeyhint="search" autocomplete="off" placeholder="${esc(t(T.sPh))}">
      <div class="muted lg-n"></div><div id="srRes"></div><div class="card lg-list" id="lgList"><div class="muted">…</div></div>`;
    const live = G.fresh();
    const [{ terms, titles }, S] = await Promise.all([load(), loadSearch()]);
    if (!live()) return;
    const res = $("#srRes", v);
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
        ${x.def ? `<div class="df">${G.esc(x.def[G.lang()] || x.def.uz)}</div>` : ""}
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
    // darslar va bo'limlar: hamma so'z topilsa; boshi mos kelgani yuqorida
    const tx = (o) => o[lang] || o.uz || o.en || "";
    const head = (o, n) => `<h3 class="sr-h">${esc(t(o))} <span class="muted">${n}</span></h3>`;
    const paintFound = (words, nq) => {
      if (!words.length) return (res.innerHTML = "");
      const hit = (x) => words.every((w) => x.h.includes(w));
      const first = (x) => (x.h.split(" | ").some((s) => s.startsWith(nq)) ? 0 : 1);
      const ls = S.lessons.filter(hit).sort((a, b) => first(a) - first(b));
      const ss = S.secs.filter(hit).sort((a, b) => first(a) - first(b) || (a.k === "h" ? 0 : 1) - (b.k === "h" ? 0 : 1));
      const secRow = (x) => {
        const L = titles[x.id];
        return `<button class="sr-row" data-id="${x.id}" data-a="${esc(x.a)}"><span class="chip">${x.id}</span>
          <span class="sr-t">${x.k === "k" ? "🎯 " : ""}${esc(tx(x))}<small class="muted">${esc(t((L || {}).title || {}))}</small></span><span class="chev">›</span></button>`;
      };
      const MAX = 12;
      res.innerHTML =
        (ls.length
          ? `<section class="card sr-grp">${head(T.gL, ls.length)}${ls
              .slice(0, 30)
              .map(
                (x) =>
                  `<button class="sr-row" data-id="${x.id}"><span class="chip">${x.id}</span><span class="sr-t">${esc(t(x.x.title))}</span><span class="chev">›</span></button>`,
              )
              .join("")}</section>`
          : "") +
        (ss.length
          ? `<section class="card sr-grp">${head(T.gS, ss.length)}${ss.slice(0, MAX).map(secRow).join("")}${
              ss.length > MAX ? `<button class="btn ghost wide" id="srMore">${esc(t(T.more))} (${ss.length - MAX})</button>` : ""
            }</section>`
          : "");
      const m = $("#srMore", res);
      if (m)
        m.addEventListener("click", () => {
          m.insertAdjacentHTML("beforebegin", ss.slice(MAX, 200).map(secRow).join(""));
          m.remove();
        });
      return ls.length + ss.length;
    };
    res.addEventListener("click", (e) => {
      const b = e.target.closest(".sr-row");
      if (!b) return;
      const id = b.dataset.id;
      G.go({ view: "lesson", id, tab: "nazariya", joy: b.dataset.a || null, mod: (titles[id] || {}).module });
    });

    const paint = (q) => {
      lastQ = q;
      const words = norm(q).split(" ").filter(Boolean);
      const nFound = paintFound(words, norm(q)) || 0;
      if (!words.length) list = sorted;
      else {
        const nq = norm(q);
        list = sorted.filter((x) => words.every((w) => x.h.includes(w) || x.hf.includes(w)));
        const rank = (x) => (key(x).startsWith(nq) ? 0 : x.h.split(" | ").some((s) => s.startsWith(nq)) ? 1 : 2);
        list.sort((a, b) => rank(a) - rank(b));
      }
      cnt.textContent = words.length ? tf(T.found, list.length + nFound) : `${tf(T.total, terms.length)} · ${t(T.hint)}`;
      box.hidden = words.length > 0 && !list.length && nFound > 0;
      box.innerHTML = list.length
        ? words.length
          ? head(T.gT, list.length)
          : ""
        : `<div class="muted">${esc(t(T.none))}</div>`;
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
