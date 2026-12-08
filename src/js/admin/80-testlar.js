/* Bo'lim: Testlar — savollar bo'yicha birinchi javoblar. */

// matnni qisqartirish: formula ($...$) o'rtasidan kesilmaydi
function cut(s, n) {
  if (s.length <= n) return s;
  let t = s.slice(0, n);
  if ((t.match(/(?<!\\)\$/g) || []).length % 2) t = t.slice(0, t.lastIndexOf("$"));
  return t.replace(/\s+\S*$/, "") + " …";
}

// ---- Testlar: savollar bo'yicha birinchi javoblar
async function quiz(el) {
  const all = await api("/api/admin/test?dars=" + encodeURIComponent(A.lesson || "B0-L01"));
  const ls = all.lessons;
  if (!A.lesson || !ls.some((x) => x.lesson_id === A.lesson)) A.lesson = (ls[0] && ls[0].lesson_id) || A.lesson;
  if (!A.lesson) {
    el.innerHTML = `<div class="card muted">Hali testga javob yo'q.</div>`;
    return;
  }
  const d = A.lesson === all.id ? all : await api("/api/admin/test?dars=" + encodeURIComponent(A.lesson));
  let Q = [];
  try {
    Q = await G.getJSON(`${G.base(A.lesson)}quiz.json`);
  } catch {}
  const per = {};
  for (const r of d.items) (per[r.q] = per[r.q] || {})[r.ch] = r.n;
  const L = "ABCDE";
  let rows = Q.map((q, i) => {
    const c = per[i] || {};
    const cnt = [...L].map((x, k) => (c[x] || 0) + (c[x.toLowerCase()] || 0));
    const n = cnt.reduce((s, x) => s + x, 0);
    const ok = cnt[q.correct] || 0;
    let wk = -1;
    cnt.forEach((x, k) => {
      if (k !== q.correct && x > 0 && (wk < 0 || x > cnt[wk])) wk = k;
    });
    return { i, q, cnt, n, ok, p: n ? ok / n : null, wk };
  });
  if (A.qsort === "qiyin") rows = rows.filter((r) => r.n).sort((a, b) => a.p - b.p);
  const lsOpts = ls
    .map(
      (x) =>
        `<option value="${esc(x.lesson_id)}" ${x.lesson_id === A.lesson ? "selected" : ""}>${esc(x.lesson_id)} · ${esc(title(x.lesson_id)).slice(0, 40)} (${x.n})</option>`,
    )
    .join("");
  const card = (r) => {
    const qt = r.q.question_uz || "";
    return `<div class="ad-qq"><div class="ad-lh"><span class="code">Q${String(r.i + 1).padStart(2, "0")}</span>
          <span class="ad-lt">${r.n ? `to'g'ri <b>${pc(r.ok, r.n)}</b> · ${r.n} javob` : "javob yo'q"}</span></div>
        <div class="ad-qt">${G.rich(cut(qt, 160), "uz")}</div>
        ${
          r.n
            ? `<div class="ad-opts">${[...L].map((x, k) => `<div class="ad-opt ${k === r.q.correct ? "ok" : ""}"><span>${x}${k === r.q.correct ? " ✓" : ""}</span>${meter(r.cnt[k] / r.n, k === r.q.correct ? "ok" : "")}<small>${pc(r.cnt[k], r.n)}</small></div>`).join("")}</div>
          ${r.n >= 5 && r.wk >= 0 && r.cnt[r.wk] / r.n >= 0.25 ? `<div class="ad-warn">Ko'p tanlangan xato javob: ${L[r.wk]} (${pc(r.cnt[r.wk], r.n)}) — savol yoki shu variantni tekshirib ko'ring.</div>` : ""}`
            : ""
        }</div>`;
  };
  el.innerHTML = `<div class="ad-tools"><select id="adLes">${lsOpts}</select>
        <select id="adQs"><option value="tartib" ${A.qsort === "tartib" ? "selected" : ""}>Savollar tartibida</option><option value="qiyin" ${A.qsort === "qiyin" ? "selected" : ""}>Eng qiyinlari avval</option></select></div>
      <section class="card"><div class="muted ad-sub">Har o'quvchining faqat <b>birinchi</b> javobi hisoblanadi (yechimni oldin ko'rganlar kirmaydi). ✓ — to'g'ri javob.</div>
        ${rows.length ? rows.map(card).join("") : `<div class="muted">Bu dars testiga hali javob yo'q.</div>`}</section>${refreshBtn()}`;
  $("#adLes").addEventListener("change", (ev) => {
    A.lesson = ev.target.value;
    G.render();
  });
  $("#adQs").addEventListener("change", (ev) => {
    A.qsort = ev.target.value;
    G.render();
  });
  bindRefresh(el);
}

// ?sahifa=admin bilan ochilgan bo'lsa, app.js bu sahifani hali bilmagan — qayta chizish
if (G.state.view === "admin") G.render();
