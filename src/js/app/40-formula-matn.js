/* Matn va formulalar: esc, tex (KaTeX), rich, bi (ikki tilli blok). */

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const MATH = /\$\$([\s\S]+?)\$\$|\$((?:[^$\\]|\\[\s\S])+?)\$/g;
function tex(src, display) {
  try {
    return katex.renderToString(src, {
      displayMode: display,
      throwOnError: false,
      strict: false,
      macros: { ...KATEX_MACROS },
    });
  } catch {
    return esc(src);
  }
}

// rasmga havola: [[F02]] -> "2-rasm" / "рис. 2" / "Fig. 2" (bosilganda rasmga o'tadi)
const FIGLBL = { uz: (n) => `${n}-rasm`, ru: (n) => `рис. ${n}`, en: (n) => `Fig. ${n}` };
// matn (+ **qalin**) va $..$ / $$..$$ formulalar -> HTML
function rich(text, L = lang) {
  if (text == null) return "";
  const parts = [];
  let s = String(text).replace(MATH, (m, d, i) => {
    parts.push([d ?? i, d !== undefined]);
    return `\u0000${parts.length - 1}\u0000`;
  });
  s = esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(
      /\[\[(F(\d+))\]\]/g,
      (m, id, n) => `<a class="figref" href="#fig-${id}" data-fig="${id}">${(FIGLBL[L] || FIGLBL.en)(+n)}</a>`,
    );
  return s.replace(/\u0000(\d+)\u0000/g, (m, n) => tex(parts[+n][0], parts[+n][1]));
}

// Ikki tilli blok: asosiy til + (uz/ru rejimida) ko'k rangdagi inglizcha tarjima
function bi(obj, tag = "div", cls = "") {
  if (!obj) return "";
  const main = obj[lang] ?? obj.uz ?? "";
  let html = `<${tag} class="${cls}">${rich(main, obj[lang] != null ? lang : "uz")}</${tag}>`;
  // «Sinflar bo'yicha» (M10) sahifalarida inglizcha tarjima ko'rsatilmaydi (modul faqat uz/ru)
  if (lang !== "en" && obj.en && obj.en.trim() !== String(main).trim() && !isSinf(state)) {
    html += `<${tag} class="${cls} tr" lang="en">${rich(obj.en, "en")}</${tag}>`;
  }
  return `<div class="bi">${html}</div>`;
}

// o'zbekcha manbali qisqa matnni (variant, javob) har bir tilga moslash
const biLoc = (s) => ({ uz: s, ru: locIn(s, "ru"), en: locIn(s, "en") });
