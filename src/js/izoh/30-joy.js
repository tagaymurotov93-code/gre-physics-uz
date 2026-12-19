/* Izoh «manzili»: blok matni (plain), joy tavsifi (describe), target. */

// blok matni: asosiy tildagi qism, formulalar $LaTeX$ ko'rinishida (KaTeX annotatsiyasidan)
function plain(node) {
  const c = node.cloneNode(true);
  if (c.querySelectorAll) {
    c.querySelectorAll(".bi > .tr").forEach((x) => {
      if (x.previousElementSibling) x.remove();
    });
    c.querySelectorAll(".katex").forEach((k) => {
      const a = k.querySelector('annotation[encoding="application/x-tex"]');
      const disp = k.parentElement && k.parentElement.classList.contains("katex-display");
      k.replaceWith(
        document.createTextNode(a ? (disp ? ` $$${a.textContent}$$ ` : `$${a.textContent}$`) : k.textContent),
      );
    });
    c.querySelectorAll(".katex-mathml").forEach((x) => x.remove());
    c.querySelectorAll("button.opt .l").forEach((x) => x.remove());
  }
  return (c.textContent || "").replace(/\s+/g, " ").trim();
}

// joyning tavsifi: "Nazariya › «Ishqalanish turlari» › formula"
function describe(el, anchor, lang) {
  const tab = G.state.tab;
  const parts = [t2(T.tabs[tab], lang)];
  if (!el || anchor === "x") {
    parts.push(kk("whole", lang));
    return parts.join(" › ");
  }
  let m;
  if (tab === "nazariya") {
    const art = el.closest("article");
    let top = el;
    while (top.parentElement && top.parentElement !== art) top = top.parentElement;
    for (let p = top; p; p = p.previousElementSibling) {
      const h = p.querySelector && p.querySelector("h2");
      if (h) {
        parts.push(`«${clip(plain(h), 60)}»`);
        break;
      }
    }
    const kid = (s) => !!el.querySelector(":scope > " + s); // :has() eski WebView'larda yo'q
    const k =
      el.matches("h2") || kid("h2")
        ? "heading"
        : el.matches(".fm")
          ? "formula"
          : el.matches("li")
            ? "item"
            : el.matches(".trow")
              ? "row"
              : kid(".note")
                ? "note"
                : el.matches("figure")
                  ? "fig"
                  : "para";
    if (k === "fig" && (m = (el.dataset.fig || "").match(/\d+/))) parts.push(kk("figN", lang, +m[0]));
    else parts.push(kk(k, lang));
  } else if (tab === "lugat") {
    parts.push(`${kk("term", lang)} «${clip(plain($(".tm", el) || el), 50)}»`);
  } else if ((m = anchor.match(/^([SQH]\d+)(.*)$/))) {
    parts.push(m[1]);
    const r = m[2];
    if (r === "s") parts.push(kk("st", lang));
    else if (r === "f") parts.push(kk("fig", lang));
    else if (r === "a") parts.push(kk("ans", lang));
    else if (/^q\d+$/.test(r)) parts.push(kk("step", lang, +r.slice(1)));
    else if (/^o[A-E]$/.test(r)) parts.push(kk("opt", lang, r[1]));
    else if (/^d[A-E]$/.test(r)) parts.push(kk("dis", lang, r[1]));
    else if (!r && tab !== "mustaqil") parts.push(kk("card", lang));
  }
  return parts.join(" › ");
}

const t2 = (o, lang) => (o && (o[lang] ?? o.uz)) || "";

// tanlangan blokdan izoh "manzili"
function target(el, quoteText) {
  const anchor = el ? el.dataset.a : "x";
  let img = "";
  const im = el && (el.matches("img") ? el : el.matches("figure") ? $("img", el) : null);
  if (im) {
    const u = new URL(im.getAttribute("src"), location.href);
    img = u.pathname.replace(/^.*?(darslar\/)/, "$1");
  }
  const full = el ? plain(el) : "";
  let quote = quoteText || full;
  if (!quote && im) quote = kk("fig", L());
  return {
    lesson: G.state.id,
    tab: G.state.tab,
    anchor,
    label: describe(el, anchor, "uz"),
    labelL: describe(el, anchor, L()),
    quote: clip(quote, QUOTE),
    img,
    h: el ? hash(full) : "",
  };
}
