/* Timer, keyboard, saved state, formatting, grading. */

const stopTimer = () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
};

const setKeys = (f) => {
  if (keyHandler) document.removeEventListener("keydown", keyHandler);
  keyHandler = f;
  if (f) document.addEventListener("keydown", f);
};

const skey = (id) => `ptest:${id}`;
const hkey = (id) => `ptest:${id}:hist`;
const load = (id) => G.store.get(skey(id), null);
const save = (id, s) => G.store.set(skey(id), s);
const fmt = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000)),
    h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60),
    x = s % 60;
  return `${h}:${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")}`;
};

const date = (t) => {
  try {
    return new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return "";
  }
};

const vibrate = (k) => {
  try {
    G.haptic(k);
  } catch {}
};

// the exam/solution bar sticks just below the app header
const stickBar = () => {
  const h = $(".top");
  document.documentElement.style.setProperty("--pt-top", (h ? h.offsetHeight : 0) + "px");
};

async function getTest(id) {
  return G.getJSON(`testlar/${id}/test.json`);
}

const fig = (id, q) =>
  q.figure ? `<img class="fig" src="testlar/${id}/${q.figure}?v=${G.VER}" alt="Figure for question ${q.n}">` : "";

function grade(T, s) {
  const per = {};
  TOPORD.forEach((k) => {
    per[k] = [0, 0];
  });
  let ok = 0,
    bad = 0,
    nil = 0;
  T.questions.forEach((q) => {
    const c = s.a[q.id];
    (per[q.topic] = per[q.topic] || [0, 0])[1]++;
    if (c === undefined) nil++;
    else if (c === q.correct) {
      ok++;
      per[q.topic][0]++;
    } else bad++;
  });
  return { ok, bad, nil, per, n: T.questions.length };
}
