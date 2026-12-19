/* app.js hodisalari (view, solution, peek, answer, quizload) va eski test javoblarini ko'chirish. */

G.on("view", (st) => {
  cleanupLesson();
  paintHeader();
  if (st.view === "home") decorateHome();
  else if (st.view === "module") decorateModule();
  else if (st.view === "lesson") decorateLesson();
});

G.on("solution", (id, i) => {
  const e = les(id);
  if (!((e.s >>> i) & 1)) {
    e.s = (e.s | (1 << i)) >>> 0;
    active(id);
    save(id);
    paintTabs(id);
    lineSeed(id, "masalalar");
  }
});

G.on("peek", (id, i, n) => {
  const e = les(id);
  if ((e.q || "")[i] === undefined || e.q[i] === "-") {
    e.q = setChar(e.q, i, "*", n);
    save(id);
  }
});

G.on("answer", (id, i, k, ok, n) => {
  const e = les(id);
  const cur = (e.q || "")[i];
  if (cur === undefined || cur === "-") e.q = setChar(e.q, i, ok ? "ABCDE"[k] : "abcde"[k], n);
  else if (cur === "*") e.q = setChar(e.q, i, "+", n);
  else return; // birinchi javob allaqachon yozilgan — qayta yechish aniqlikka ta'sir qilmaydi
  active(id);
  save(id);
  paintTabs(id);
});

// eski versiyada yechilgan test (gre:<ID>:quiz) — birinchi javoblar sifatida ko'chirish
G.on("quizload", (id, Q, st) => migrateQuiz(id, Q, st));
function migrateQuiz(id, Q, st) {
  const e = doc.L[id];
  if (e && /[^-]/.test(e.q || "")) return false;
  const a = (st && st.a) || {};
  if (!Object.keys(a).length) return false;
  const x = les(id);
  x.q = Q.map((q) => (a[q.id] === undefined ? "-" : (a[q.id] === q.correct ? "ABCDE" : "abcde")[a[q.id]] || "-")).join(
    "",
  );
  x.u = x.u || now();
  save(id);
  return true;
}

async function migrateAll() {
  const keys = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      const m = k && k.match(/^gre:(B\d+-L\d+):quiz$/);
      if (m) keys.push(m[1]);
    }
  } catch {
    return;
  }
  let changed = false;
  for (const id of keys) {
    if (doc.L[id] && /[^-]/.test(doc.L[id].q || "")) continue;
    try {
      const Q = await G.getJSON(`${G.base(id)}quiz.json`);
      changed = migrateQuiz(id, Q, G.store.get(`${id}:quiz`, null)) || changed;
    } catch {}
  }
  if (changed) redraw();
}
