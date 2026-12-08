/* List of practice tests. */

async function listView() {
  stopTimer();
  setKeys(null);
  G.header("GRE PHYSICS · PRACTICE", "Practice Tests");
  const v = G.view;
  const live = G.fresh();
  let idx;
  try {
    idx = await G.getJSON("testlar/index.json");
  } catch {
    if (!live()) return;
    v.innerHTML = `<div class="card err">Could not load the tests. Check your connection and try again.</div>`;
    return;
  }
  if (!live()) return;
  const ready = idx.tests.filter((t) => t.ready).length;
  v.innerHTML = `<section class="hero pt-hero"><div class="ht">GRE Physics Practice Tests</div>
        <div class="hs">${idx.planned} full-length tests in the format of the real exam. ${ready} ready, more coming soon.</div></section>
      <section class="card"><h2>How it works</h2><ul class="pt-ul">
        <li><b>70</b> five-choice questions, <b>2 hours</b>, no calculator — exactly like the GRE Physics Test.</li>
        <li>Questions follow the official topic weights: mechanics, electromagnetism, quantum and atomic physics, thermodynamics, optics, relativity, laboratory methods and specialized topics.</li>
        <li>Move freely between questions, change answers and mark questions for review. The timer keeps running even if you close the app.</li>
        <li>There is no penalty for wrong answers, so answer every question.</li>
        <li>After you press <b>Finish</b>, you see your score and which answers were right or wrong; then a full solution for every question.</li>
      </ul><button class="btn ghost wide" id="ptInfo">📋 Table of Information</button></section>
      <div class="pt-list">${idx.tests
        .filter((t) => t.ready)
        .map((t) => card(t))
        .join("")}</div>
      ${
        idx.tests.some((t) => !t.ready)
          ? `<section class="card"><h3 style="margin-top:0">Coming soon</h3>
        <div class="pt-soon">${idx.tests
          .filter((t) => !t.ready)
          .map((t) => `<span title="Practice Test ${t.n}">${t.n}</span>`)
          .join("")}</div></section>`
          : ""
      }`;
  $("#ptInfo").addEventListener("click", tableOfInfo);
  v.querySelectorAll(".pt-test[data-id]").forEach((b) =>
    b.addEventListener("click", () => G.go({ view: "ptest", tid: b.dataset.id })),
  );
}

function card(t) {
  const s = load(t.id),
    hist = G.store.get(hkey(t.id), []);
  let status = `<span class="chip">Not started</span>`;
  if (s && s.t0 && !s.fin) {
    const left = s.t0 + t.minutes * 60000 - Date.now();
    status =
      left > 0
        ? `<span class="chip pt-live">In progress · ${fmt(left)} left</span>`
        : `<span class="chip pt-live">Time is up — open to see results</span>`;
  } else if (hist.length) {
    const best = hist.reduce((m, h) => Math.max(m, h.ok), 0),
      last = hist[hist.length - 1];
    status = `<span class="chip ok">Last: ${last.ok}/${last.n} ≈ ${last.sc}</span>${hist.length > 1 ? ` <span class="chip">Best: ${best}/${last.n}</span>` : ""}`;
  }
  return `<button class="card pt-test" data-id="${t.id}"><div class="pt-tn">${t.n}</div><div class="pt-tb"><div class="pt-tt">Practice Test ${t.n}</div>
      <div class="muted">${t.questions} questions · ${t.minutes} minutes</div><div class="pt-st">${status}</div></div><span class="chev">›</span></button>`;
}
