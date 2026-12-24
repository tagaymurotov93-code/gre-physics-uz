/* Dars: yechim qadamlari (yashil ramka bilan) va yechilgan masalalar bo'limi. */

// yechim qadamlari: {uz:[...], ru:[...], en:[...]} parallel; har qadam: matn (+ $$formula$$)
// B1+: rules[i] — shu qadamda ishlatilgan qoida/ta'rif/formula (yashil ramka; uz/ru + ko'k inglizcha)
function steps(sol, tag = "ol", rules = null, pfx = "") {
  const split = (x) => {
    const k = x.indexOf("$$");
    return k < 0 ? [x, ""] : [x.slice(0, k).trim(), x.slice(k)];
  };
  const main = sol[lang] || sol.uz,
    en = sol.en || [];
  return `<${tag} class="steps">${main
    .map((s, i) => {
      const [txt, math] = split(s),
        [txtEn] = split(en[i] || "");
      const r = rules && rules[i];
      return `<li${pfx ? ` data-a="${pfx}q${i + 1}"` : ""}>${txt ? bi({ [lang]: txt, en: txtEn }, "div") : ""}${math ? `<div class="fm">${rich(math)}</div>` : ""}${r ? `<div class="rule">${bi(r, "div")}</div>` : ""}</li>`;
    })
    .join("")}</${tag}>`;
}

async function solved(id) {
  const live = fresh();
  const S = await getJSON(`${base(id)}solved.json`);
  if (!live()) return;
  const tip = S.some((s) => s.ans) ? `<div class="muted anstip">${esc(t(AT.tip))}</div>` : "";
  view.innerHTML = tip + S.map((s, i) => {
    const a = sid(s.id);
    return `<section class="card" data-a="${a}">
        <div class="row"><span class="code">${a}</span><span class="chip ${s.difficulty}">${esc(t(T.diff[s.difficulty]))}</span></div>
        ${A(bi(s.statement, "p"), a + "s")}
        ${s.figure ? `<img class="fig" data-a="${a}f" src="${base(id)}${s.figure}?v=${rvOf(id)}" alt="${s.id}">` : ""}
        ${s.ans ? `${ansHtml(s, a)}</section>` : `<button class="btn ghost wide" data-i="${i}">${esc(t(T.show))}</button>
        <div class="sol" id="sol${i}" hidden>
          ${steps(s.solution, "ol", s.rules, a)}
          <div class="answer" data-a="${a}a"><b>${esc(t(T.answer))}:</b> ${tex(locIn(s.answer, lang), false)}
            <div class="basis"><b>${esc(t(T.basis))}:</b> ${bi(s.basis, "span")}</div></div>
        </div></section>`}`;
  }).join("");
  zoomable(view);
  // javob kiritiladigan masalalar (6-sinf): 73-javob-tekshirish.js
  S.forEach((s, i) => {
    if (s.ans) ansWire(view, id, s, (ok) => ok !== undefined && window.GRE.emit("solution", id, i, S.length));
  });
  view.querySelectorAll("button[data-i]").forEach((b) =>
    b.addEventListener("click", () => {
      const box = $(`#sol${b.dataset.i}`);
      box.hidden = !box.hidden;
      b.textContent = t(box.hidden ? T.show : T.hide);
      if (!box.hidden) window.GRE.emit("solution", id, +b.dataset.i, S.length);
    }),
  );
}
