/* Taymerli test dvigateli — uchala test uchun umumiy mantiq:
 *   GRE Practice Tests (testlar.js), sinov testlari (sinov.js), dars ichidagi imtihon rejimi (84-imtihon.js).
 * Dvigatel boshqaradi: holat (saqlash), taymer, savollar orasida o'tish, javob tanlash/bekor qilish, 🚩 belgilash,
 * yakunlash (faqat bir marta), natija, yechimlarni ko'rish (hammasi yoki faqat xato/javobsiz), bajarilish chizig'i.
 * Test turi o'zi beradi: sahifalar HTML'i, matnlar, tugmalar id'lari va o'ziga xos qo'shimchalar (hook'lar).
 *
 * const run = timedTest(o); run.run();      (window.GRE.timedTest)
 *   o.Q — savollar ({ id, correct, ... }); o.total — vaqt (ms); o.load() → holat | null; o.save(holat)
 *   o.started(holat) — test boshlanganmi (standart: holat.t0 bor); o.fmt(ms) — taymer matni; o.low — taymer qizaradigan qoldiq (ms)
 *   o.ids — { tm, fin, prev, next, flag, res, sol?, wrong? } (yechimlarda doim rvPrev / rvNext)
 *   o.grid — savol raqamlari tugmalari, o.cells — natijadagi savol tugmalari (CSS selektor); o.stick — yopishqoq panel
 *   o.alive() — sahifa hali ochiqmi; o.html — { start, exam, results, solution }: (api, ...) → HTML
 *   o.ask(api, javobsiz) → { html, back: [javobsiz bor, yo'q], finish } — «Yakunlash» oynasi (bo'lmasa — o.onFin)
 *   hook'lar: onStart, onExam(api, k, q), onFin(api, tugma), onTick(api, qoldiq), onStop, record(api) — birinchi yakunlashda,
 *             onResults, onSolution(api, k, prev, next)
 * Holat: { t0, a: { savol: variant }, f: { savol: 1 }, i, fin, tf, timeUp, ... } — localStorage kalitlari o'zgarmagan.
 */

// tasdiqlash oynasi (Telegram ichida brauzer oynalari ishlatilmaydi); yopish funksiyasini qaytaradi
function ttModal(html, buttons) {
  const old = document.getElementById("ptModal");
  if (old) old.remove();
  const m = document.createElement("div");
  m.className = "pt-modal";
  m.id = "ptModal";
  m.innerHTML = `<div class="pt-mbox" role="dialog" aria-modal="true">${html}<div class="pt-mbtns">${buttons
    .map((b, i) => `<button class="btn ${b.ghost ? "ghost" : ""}" data-i="${i}">${esc(b.label)}</button>`)
    .join("")}</div></div>`;
  document.body.appendChild(m);
  const close = () => m.remove();
  m.addEventListener("click", (e) => {
    if (e.target === m) close();
  });
  m.querySelectorAll(".pt-mbtns button").forEach((b) =>
    b.addEventListener("click", () => {
      close();
      const f = buttons[+b.dataset.i].on;
      if (f) f();
    }),
  );
  return close;
}

// test paneli ilova sarlavhasi ostida yopishib turadi (--pt-top, testlar.css)
function ttStick() {
  const h = $(".top");
  document.documentElement.style.setProperty("--pt-top", (h ? h.offsetHeight : 0) + "px");
}

function timedTest(o) {
  const Q = o.Q,
    N = Q.length;
  let s = o.load(),
    rf = "all", // yechimlar: "all" — hammasi, "wrong" — faqat xato va javobsizlar
    cur = 0,
    timer = null;
  const started = o.started || ((x) => !!(x && x.t0));
  const save = () => o.save(s);
  const left = () => Math.max(0, s.t0 + o.total - Date.now());
  const nAns = () => Q.filter((q) => s.a[q.id] !== undefined).length;
  const nFlag = () => Q.filter((q) => s.f[q.id]).length;
  const list = () => Q.map((q, j) => j).filter((j) => rf === "all" || s.a[Q[j].id] !== Q[j].correct);
  const top = () => window.scrollTo(0, 0);
  const byId = (k) => (o.ids[k] ? document.getElementById(o.ids[k]) : null);
  const click = (el, f) => {
    if (el) el.addEventListener("click", f);
  };
  const stop = () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };
  const halt = () => {
    stop();
    if (o.onStop) o.onStop();
  };

  const api = {
    Q,
    N,
    get s() {
      return s;
    },
    get rf() {
      return rf;
    },
    fmt: o.fmt,
    left,
    nAns,
    nFlag,
    list,
    top,
    save,
    stop,
    run,
    begin,
    reset,
    exam,
    go,
    pick,
    flag,
    ask,
    finish,
    results,
    solution,
  };

  // yangi urinish: holatni yozib, birinchi savolni ochish
  function begin(ns) {
    s = ns;
    save();
    exam();
    top();
  }
  // qayta yechish: holat tozalanadi (natija urinishlar ro'yxatida qoladi)
  function reset(ns = null, scroll = true) {
    s = ns;
    save();
    start();
    if (scroll) top();
  }

  function start() {
    stop();
    lineSet(started(s) && !s.fin ? nAns() : 0, N);
    view.innerHTML = o.html.start(api);
    if (o.onStart) o.onStart(api);
  }

  function go(j) {
    s.i = j;
    save();
    exam();
    top();
  }
  // variantni tanlash; o'sha variant qayta bosilsa — javob bekor qilinadi
  function pick(j) {
    const id = Q[cur].id;
    if (s.a[id] === j) delete s.a[id];
    else s.a[id] = j;
    save();
    exam();
  }
  function flag() {
    const id = Q[cur].id;
    if (s.f[id]) delete s.f[id];
    else s.f[id] = 1;
    save();
    exam();
  }

  function exam() {
    if (left() <= 0) return finish(true);
    const k = (cur = Math.min(Math.max(s.i || 0, 0), N - 1)),
      q = Q[k];
    lineSet(nAns(), N);
    view.innerHTML = o.html.exam(api, k, q, s.a[q.id]);
    zoomable(view);
    if (o.stick) ttStick();
    view.querySelectorAll(".opt").forEach((b) => b.addEventListener("click", () => pick(+b.dataset.k)));
    click(byId("prev"), () => go(k - 1));
    click(byId("next"), () => (k === N - 1 ? ask() : go(k + 1)));
    click(byId("flag"), flag);
    const fb = byId("fin");
    click(fb, () => (o.onFin ? o.onFin(api, fb) : ask()));
    view.querySelectorAll(o.grid).forEach((b) => b.addEventListener("click", () => go(+b.dataset.j)));
    if (o.onExam) o.onExam(api, k, q);
    stop();
    timer = setInterval(tick, 1000);
  }

  function tick() {
    const el = byId("tm");
    if (!el || (o.alive && !o.alive())) return halt();
    const l = left();
    el.textContent = o.fmt(l);
    el.classList.toggle("low", l < o.low);
    if (o.onTick) o.onTick(api, l);
    if (l <= 0) finish(true);
  }

  function ask() {
    if (!o.ask) return;
    const blank = N - nAns(),
      x = o.ask(api, blank);
    ttModal(x.html, [
      {
        label: blank ? x.back[0] : x.back[1],
        ghost: true,
        on: () => {
          if (blank) {
            s.i = Q.findIndex((q) => s.a[q.id] === undefined); // birinchi javobsiz savol
            save();
          }
          exam();
          top();
        },
      },
      { label: x.finish, on: () => finish(false) },
    ]);
  }

  function finish(timeUp) {
    halt();
    const m = document.getElementById("ptModal");
    if (m) m.remove();
    if (!s.fin) {
      s.fin = true;
      s.tf = Math.min(Date.now(), s.t0 + o.total);
      s.timeUp = !!timeUp;
      save();
      if (o.record) o.record(api);
    }
    results();
    top();
  }

  function results() {
    halt();
    lineSet(1, 1); // test yakunlangan
    view.innerHTML = o.html.results(api);
    const show = (mode, j) => {
      rf = mode;
      solution(j === undefined ? list()[0] : j);
      top();
    };
    view.querySelectorAll(o.cells).forEach((b) => b.addEventListener("click", () => show("all", +b.dataset.j)));
    click(byId("sol"), () => show("all", 0));
    click(byId("wrong"), () => show("wrong"));
    if (o.onResults) o.onResults(api);
  }

  function solution(k) {
    const L = list(),
      pos = L.indexOf(k),
      prev = L[pos - 1],
      next = L[pos + 1];
    lineSet(pos + 1, L.length); // yechimlarni ko'rish: shu savolgacha
    view.innerHTML = o.html.solution(api, k, Q[k], s.a[Q[k].id], { L, pos, prev, next });
    zoomable(view);
    if (o.stick) ttStick();
    click(byId("res"), () => {
      results();
      top();
    });
    click(document.getElementById("rvPrev"), () => {
      solution(prev);
      top();
    });
    click(document.getElementById("rvNext"), () => {
      if (next === undefined) results();
      else solution(next);
      top();
    });
    if (o.onSolution) o.onSolution(api, k, prev, next);
  }

  function run() {
    if (s && s.fin) results();
    else if (started(s)) {
      if (left() <= 0) finish(true);
      else exam();
    } else start();
    return api;
  }

  return api;
}
