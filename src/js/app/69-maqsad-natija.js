/* «Dars maqsadi» jadvali: qatorni bosish — bo'limga o'tish; test natijasi tushunchalar bo'yicha.
 * Ma'lumot: theory.json dagi goal bloki — rows[i].a (bo'lim sarlavhasi ankeri), rows[i].q (test savollari: "Q01", ...).
 * Natija test javoblaridan olinadi (store `${id}:quiz`), serverga hech narsa yuborilmaydi. */

// bo'lim sarlavhasiga o'tish (yuqoridagi qopqoq ostida qolmasligi uchun 70 px yuqoriroq). Yo'lda rasmlar yuklanib
// sahifani surib yuborishi mumkin — shuning uchun bir necha marta qayta tekislanadi (focusJoy dagidek).
function goalJump(a) {
  const el = view.querySelector(`[data-a="${CSS.escape(a)}"]`);
  if (!el) return;
  const put = () => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 70);
  put();
  el.classList.remove("joyflash");
  void el.offsetWidth;
  el.classList.add("joyflash");
  haptic();
  [150, 400, 900, 1600].forEach((ms) =>
    setTimeout(() => {
      const top = el.isConnected && el.getBoundingClientRect().top;
      if (top !== false && Math.abs(top - 70) > 30) put();
    }, ms),
  );
}
const goalRow = (e) => e.target.closest && e.target.closest("table.goal tr[data-go]");
document.addEventListener("click", (e) => {
  const tr = goalRow(e);
  if (!tr || !view.contains(tr)) return;
  const s = window.getSelection && getSelection();
  if (s && !s.isCollapsed && tr.contains(s.anchorNode)) return; // matn belgilanayotgan bo'lsa (izoh) — o'tmaymiz
  goalJump(tr.dataset.go);
});
document.addEventListener("keydown", (e) => {
  const tr = goalRow(e);
  if (tr && (e.key === "Enter" || e.key === " ")) {
    e.preventDefault();
    goalJump(tr.dataset.go);
  }
});

// har bir qator bo'yicha: n — savollar, done — javob berilgan, ok — to'g'ri; items — [{k, cls}]
function goalStats(g, Q, st) {
  const at = Object.fromEntries(Q.map((q, k) => [sid(q.id), k]));
  const one = (s) => {
    const k = at[s];
    if (k === undefined) return null;
    const q = Q[k],
      a = (st.a || {})[q.id];
    return { k, cls: a === undefined ? "nil" : a === q.correct ? "ok" : "bad" };
  };
  const sum = (items) => ({
    items,
    n: items.length,
    done: items.filter((x) => x.cls !== "nil").length,
    ok: items.filter((x) => x.cls === "ok").length,
  });
  const rows = g.rows.map((r) => sum((r.q || []).map(one).filter(Boolean)));
  const used = new Set(g.rows.flatMap((r) => r.q || []));
  const other = sum(Q.filter((q) => !used.has(sid(q.id))).map((q) => one(sid(q.id))));
  return { rows, other };
}
const goalCls = (s) => (s.ok === s.done ? "ok" : 2 * s.ok >= s.done ? "mid" : "bad");
const goalOf = (B) => {
  const g = (B || []).find((b) => b.t === "goal");
  return g && g.rows.some((r) => r.q && r.q.length) ? g : null;
};

// nazariya: jadvaldagi tushuncha yonida test natijasi (javob berilgan bo'lsa)
async function goalBadges(id, B) {
  const g = goalOf(B);
  const st = store.get(`${id}:quiz`, null);
  if (!g || !st || !Object.keys(st.a || {}).length) return;
  const live = fresh();
  const Q = await getJSON(`${base(id)}quiz.json`).catch(() => null);
  if (!live() || !Q) return;
  const S = goalStats(g, Q, st);
  view.querySelectorAll("table.goal tbody tr").forEach((tr, k) => {
    const s = S.rows[k];
    if (!s || !s.done || $(".gbadge", tr)) return;
    $("th", tr).insertAdjacentHTML(
      "beforeend",
      `<span class="gbadge ${goalCls(s)}">${s.ok === s.n ? "✓ " : ""}${s.ok}/${s.n}</span>`,
    );
  });
}

// test natijasi sahifasi: tushunchalar bo'yicha karta. openQ(k) — k-savolni ochadi
async function goalCard(id, Q, st, openQ) {
  const live = fresh();
  const B = await getJSON(`${base(id)}theory.json`).catch(() => null);
  const score = $(".card.score", view);
  if (!live() || !score || $("#goalRes", view)) return;
  const g = goalOf(B);
  if (!g) return;
  const S = goalStats(g, Q, st);
  const dots = (s) =>
    `<div class="gr-q">${s.items.map((x) => `<span class="${x.cls}" data-k="${x.k}">${x.k + 1}</span>`).join("")}</div>`;
  const row = (head, s, a) => {
    const c = goalCls(s);
    return `<div class="gr"><div class="gr-top"><div class="gr-k">${head}</div><b class="gr-n ${c}">${s.ok}/${s.n}</b></div>
      <div class="gr-bar"><i class="${c}" style="width:${Math.round((100 * s.ok) / Math.max(1, s.n))}%"></i></div>
      <div class="gr-foot">${dots(s)}${
        a ? `<button class="gr-go ${c === "ok" ? "" : "on"}" data-go="${a}">📘 ${esc(t(T.goalRev))} ›</button>` : ""
      }</div></div>`;
  };
  const html = g.rows.map((r, k) => (S.rows[k].n ? row(bi(r.k), S.rows[k], r.a) : "")).join("");
  score.insertAdjacentHTML(
    "afterend",
    `<section class="card goal-res" id="goalRes"><h3>🎯 ${esc(t(T.goalRes))}</h3>${html}${
      S.other.n ? row(`<span class="muted">${esc(t(T.goalOther))}</span>`, S.other, null) : ""
    }<div class="muted gr-hint">${esc(t(T.goalDots))}</div></section>`,
  );
  const box = $("#goalRes", view);
  box.querySelectorAll(".gr-q span").forEach((d) => d.addEventListener("click", () => openQ(+d.dataset.k)));
  box.querySelectorAll(".gr-go").forEach((b) =>
    b.addEventListener("click", () => go({ tab: "nazariya", joy: b.dataset.go })),
  );
}
