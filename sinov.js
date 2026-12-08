/* AVTOMATIK YIG'ILGAN FAYL — bu yerda tahrirlamang. Manba: src/js/sinov/ · yig'ish: miniapp/yig.bat · nazorat: 702bf732af6d */
/* Sinov testlari — «Maktab fizikasi — o'zbek tilida» moduli (M9): har 5 darsdan keyin bitta, faqat o'zbekcha.
 * Sahifa: GRE.addView("sinov") — state.sid = "S01" … "S10"  (?sinov=S01, startapp=sinov__S01)
 * Ma'lumot: sinov/<ID>/test.json, sinov/<ID>/figures/*.png (manba: 01u-sinov-testlar/, yig'uvchi: build.py)
 * Holat (localStorage): gre:sinov:<ID> = {t0, a, f, i, fin, tf, timeUp}; gre:sinov:<ID>:hist = [urinishlar]
 * Ko'rinish sinflari testlar.css dagi pt-* bilan umumiy.
 */
(() => {
"use strict";

/* ===== src/js/sinov/00-ulanish.js ===== */
/* window.GRE ga ulanish va yordamchilar. */

const G = window.GRE;
if (!G) return;
const $ = (s, r = document) => r.querySelector(s);
const esc = G.esc,
  LET = "ABCD";
const R = (s) => G.rich(s, "uz");
const LEVEL = { medium: "o'rta", hard: "qiyin" };
let timer = null;
const stop = () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
};

const key = (id) => `sinov:${id}`,
  hkey = (id) => `sinov:${id}:hist`;
const fmt = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

const date = (d) => {
  const x = new Date(d),
    p = (n) => String(n).padStart(2, "0");
  return `${p(x.getDate())}.${p(x.getMonth() + 1)}.${x.getFullYear()}`;
};

const pct = (x) => (x[1] ? Math.round((100 * x[0]) / x[1]) : 0);

/* ===== src/js/sinov/30-oyna.js ===== */
/* Tasdiqlash oynasi. */

function modal(html, buttons) {
  const old = $("#ptModal");
  if (old) old.remove();
  const m = document.createElement("div");
  m.className = "pt-modal";
  m.id = "ptModal";
  m.innerHTML = `<div class="pt-mbox" role="dialog" aria-modal="true">${html}<div class="pt-mbtns">${buttons
    .map((b, i) => `<button class="btn ${b.ghost ? "ghost" : ""}" data-i="${i}">${esc(b.label)}</button>`)
    .join("")}</div></div>`;
  document.body.appendChild(m);
  m.addEventListener("click", (e) => {
    if (e.target === m) m.remove();
  });
  m.querySelectorAll(".pt-mbtns button").forEach((b) =>
    b.addEventListener("click", () => {
      m.remove();
      const f = buttons[+b.dataset.i].on;
      if (f) f();
    }),
  );
}

/* ===== src/js/sinov/60-test.js ===== */
/* Sinov testi sahifasi: boshlash, savollar, yakunlash, natija, yechimlar. */

async function view() {
  stop();
  const id = (G.state.sid || "S01").toUpperCase();
  G.header("MAKTAB FIZIKASI · SINOV", `${parseInt(id.slice(1), 10) || ""}-sinov testi`);
  let T, idx;
  try {
    [T, idx] = await Promise.all([G.getJSON(`sinov/${id}/test.json`), G.getJSON("darslar/index.json")]);
  } catch {
    G.view.innerHTML = `<div class="card err">Testni yuklab bo'lmadi. Internetni tekshirib, qayta oching.</div>`;
    return;
  }
  if (G.state.view !== "sinov" || (G.state.sid || "S01").toUpperCase() !== id) return;
  const Q = T.questions,
    N = Q.length,
    total = T.minutes * 60000;
  const name = (l) => ((idx.find((x) => x.id === l) || {}).title || {}).uz || l;
  let s = G.store.get(key(id), null),
    onlyBad = false;
  const save = () => G.store.set(key(id), s);
  const left = () => s.t0 + total - Date.now();
  const nAns = () => Q.filter((q) => s.a[q.id] !== undefined).length;
  const fig = (q) =>
    q.figure ? `<img class="fig" src="sinov/${id}/${q.figure}?v=${G.VER}" alt="${q.id} chizmasi">` : "";
  const top = () => window.scrollTo(0, 0);
  const bar = () => {
    const h = $(".top");
    document.documentElement.style.setProperty("--pt-top", (h ? h.offsetHeight : 0) + "px");
  };

  const start = () => {
    const hist = G.store.get(hkey(id), []);
    G.view.innerHTML = `<section class="card pt-start"><h2>${esc(T.title)}</h2>
        <div class="pt-meta"><span><b>${N}</b> savol</span><span><b>${T.minutes}</b> daqiqa</span><span><b>4</b> variant</span></div>
        <p>Testda <b>${Q.filter((q) => q.kind === "nazariya").length}</b> ta nazariy savol va <b>${Q.filter((q) => q.kind !== "nazariya").length}</b> ta masala bor (o'rta va qiyin). Darslar:</p>
        <ul class="pt-ul">${T.lessons.map((l) => `<li>${esc(name(l))}</li>`).join("")}</ul>
        <ul class="pt-ul"><li>Savollar orasida erkin o'tish, javobni o'zgartirish va 🚩 belgilash mumkin.</li>
          <li>Vaqt boshlangach to'xtamaydi; tugaganda test o'zi yakunlanadi.</li>
          <li>Noto'g'ri javob uchun ball ayirilmaydi — savolni javobsiz qoldirmang.</li>
          <li>Natija va to'liq yechimlar test yakunlangandan keyin ochiladi.</li></ul>
        ${T.note ? `<p class="muted">${R(T.note)}</p>` : ""}
        <button class="btn wide pt-big" id="snStart">▶ Testni boshlash</button></section>
        ${
          hist.length
            ? `<section class="card"><h3 style="margin-top:0">Oldingi urinishlar</h3><table class="pt-hist"><tr><th>Sana</th><th>Natija</th><th>Foiz</th><th>Vaqt</th></tr>${hist
                .slice()
                .reverse()
                .map(
                  (h) =>
                    `<tr><td>${date(h.d)}</td><td>${h.ok}/${h.n}</td><td>${pct([h.ok, h.n])}%</td><td>${h.used} daq.</td></tr>`,
                )
                .join("")}</table></section>`
            : ""
        }`;
    $("#snStart").addEventListener("click", () => {
      s = { t0: Date.now(), a: {}, f: {}, i: 0 };
      save();
      exam();
      top();
    });
  };

  const tick = () => {
    const el = $("#snTm");
    if (!el || G.state.view !== "sinov") {
      stop();
      return;
    }
    const l = left();
    el.textContent = fmt(l);
    el.classList.toggle("low", l < 5 * 60000);
    if (l <= 0) finish(true);
  };
  const exam = () => {
    if (left() <= 0) return finish(true);
    const k = Math.min(Math.max(s.i || 0, 0), N - 1),
      q = Q[k],
      ch = s.a[q.id];
    G.view.innerHTML = `<div class="pt-bar"><span class="pt-tm" id="snTm">${fmt(left())}</span><span class="pt-cnt"><b>${nAns()}</b>/${N} javob</span>
          <button class="btn pt-sm" id="snFin">Yakunlash</button></div>
        <section class="card pt-q"><div class="pt-qh"><span><b>${k + 1}</b>-savol / ${N}</span>${s.f[q.id] ? `<span class="pt-flag">🚩 Belgilangan</span>` : ""}</div>
          <div class="pt-stem">${R(q.stem)}</div>${fig(q)}
          <div class="opts">${q.options.map((o, j) => `<button class="opt ${ch === j ? "sel" : ""}" data-k="${j}"><span class="l">${LET[j]}</span><span class="ot">${R(o)}</span></button>`).join("")}</div>
          <div class="pt-nav"><button class="btn ghost" id="snPrev" ${k ? "" : "disabled"}>‹ Oldingi</button>
            <button class="btn ghost ${s.f[q.id] ? "on" : ""}" id="snFlag">🚩</button>
            <button class="btn" id="snNext">${k === N - 1 ? "Yakunlash ›" : "Keyingi ›"}</button></div></section>
        ${T.note ? `<details class="card sn-note"><summary>📋 Doimiylar</summary><p>${R(T.note)}</p></details>` : ""}
        <section class="card"><div class="pt-legend"><span><i class="a"></i>Javob berilgan</span><span><i></i>Javobsiz</span><span><i class="f"></i>Belgilangan</span></div>
          <div class="pt-grid">${Q.map((x, j) => `<button data-j="${j}" class="${s.a[x.id] !== undefined ? "a" : ""} ${s.f[x.id] ? "f" : ""} ${j === k ? "cur" : ""}">${j + 1}</button>`).join("")}</div></section>`;
    G.zoomable(G.view);
    bar();
    const go = (j) => {
      s.i = j;
      save();
      exam();
      top();
    };
    G.view.querySelectorAll(".opt").forEach((b) =>
      b.addEventListener("click", () => {
        const j = +b.dataset.k;
        if (s.a[q.id] === j) delete s.a[q.id];
        else s.a[q.id] = j;
        save();
        exam();
      }),
    );
    $("#snPrev").addEventListener("click", () => go(k - 1));
    $("#snNext").addEventListener("click", () => (k === N - 1 ? ask() : go(k + 1)));
    $("#snFlag").addEventListener("click", () => {
      if (s.f[q.id]) delete s.f[q.id];
      else s.f[q.id] = 1;
      save();
      exam();
    });
    $("#snFin").addEventListener("click", ask);
    G.view.querySelectorAll(".pt-grid button").forEach((b) => b.addEventListener("click", () => go(+b.dataset.j)));
    stop();
    timer = setInterval(tick, 1000);
  };
  const ask = () => {
    const blank = N - nAns();
    modal(
      `<h3>Test yakunlansinmi?</h3><p>${N} savoldan <b>${nAns()}</b> tasiga javob berdingiz.${blank ? ` <b>${blank}</b> tasi javobsiz.` : ""}</p>
        <p class="muted">Qolgan vaqt: ${fmt(left())}. Yakunlagach javoblarni o'zgartirib bo'lmaydi.</p>`,
      [
        {
          label: blank ? "Javobsiz savolga o'tish" : "Testga qaytish",
          ghost: true,
          on: () => {
            if (blank) {
              s.i = Q.findIndex((q) => s.a[q.id] === undefined);
              save();
            }
            exam();
            top();
          },
        },
        { label: "Yakunlash", on: () => finish(false) },
      ],
    );
  };
  const finish = (timeUp) => {
    stop();
    const m = $("#ptModal");
    if (m) m.remove();
    if (!s.fin) {
      s.fin = true;
      s.tf = Math.min(Date.now(), s.t0 + total);
      s.timeUp = !!timeUp;
      save();
      const h = G.store.get(hkey(id), []);
      h.push({
        d: s.tf,
        ok: Q.filter((q) => s.a[q.id] === q.correct).length,
        n: N,
        used: Math.max(1, Math.round((s.tf - s.t0) / 60000)),
      });
      G.store.set(hkey(id), h.slice(-20));
      G.haptic("success");
    }
    results();
    top();
  };

  const results = () => {
    stop();
    const per = {};
    T.lessons.forEach((l) => {
      per[l] = [0, 0];
    });
    let ok = 0,
      nil = 0;
    Q.forEach((q) => {
      const c = s.a[q.id];
      per[q.lesson][1]++;
      if (c === undefined) nil++;
      else if (c === q.correct) {
        ok++;
        per[q.lesson][0]++;
      }
    });
    const kind = (naz) => {
      const L = Q.filter((q) => (q.kind === "nazariya") === naz);
      return `${L.filter((q) => s.a[q.id] === q.correct).length}/${L.length}`;
    };
    const bad = N - ok - nil,
      p = pct([ok, N]);
    const verdict =
      p >= 85
        ? "A'lo natija! Keyingi darslarga o'tishingiz mumkin."
        : p >= 70
          ? "Yaxshi natija. Xato savollarning yechimini ko'rib chiqing."
          : p >= 50
            ? "Yomon emas, lekin quyidagi past natijali mavzularni takrorlang."
            : "Mavzularni qayta o'qib, testni yana bir bor yeching.";
    G.view.innerHTML = `${s.timeUp ? `<div class="card pt-warn">⏱ Vaqt tugadi — test avtomatik yakunlandi.</div>` : ""}
        <section class="card pt-score"><div class="muted">Natijangiz</div><div class="pt-raw">${ok}<small>/${N}</small></div>
          <div class="pt-three"><span class="ok"><b>${ok}</b>to'g'ri</span><span class="bad"><b>${bad}</b>noto'g'ri</span><span><b>${nil}</b>javobsiz</span></div>
          <div class="pt-scale"><span>To'g'ri javoblar</span><b>${p}%</b></div>
          <p class="muted">📘 Nazariya: <b>${kind(true)}</b> · 🧩 Masalalar: <b>${kind(false)}</b></p><p>${verdict}</p></section>
        <section class="card"><h2>Javoblaringiz</h2><div class="muted">Savolni bossangiz, to'g'ri javob va to'liq yechim ochiladi.</div>
          <div class="pt-legend"><span><i class="ok"></i>To'g'ri</span><span><i class="bad"></i>Noto'g'ri</span><span><i class="nil"></i>Javobsiz</span></div>
          <div class="pt-ans">${Q.map((q, j) => {
            const c = s.a[q.id];
            return `<button data-j="${j}" class="${c === undefined ? "nil" : c === q.correct ? "ok" : "bad"}"><span>${j + 1}</span><b>${c === undefined ? "–" : LET[c]}</b></button>`;
          }).join("")}</div>
          <button class="btn wide pt-big" id="snSol">📖 Yechimlarni ko'rish</button>
          ${ok < N ? `<button class="btn ghost wide" id="snBad">Faqat xato va javobsizlar (${N - ok})</button>` : ""}</section>
        <section class="card"><h2>Mavzular bo'yicha</h2><div class="muted">Mavzuni bossangiz, dars ochiladi.</div>
          ${T.lessons
            .map(
              (
                l,
              ) => `<button class="sn-les" data-l="${l}"><div class="pt-row"><span>${esc(name(l))}</span><b>${per[l][0]}/${per[l][1]}</b>
            <div class="pt-track"><i class="${pct(per[l]) >= 60 ? "g" : "o"}" style="width:${pct(per[l])}%"></i></div></div></button>`,
            )
            .join("")}</section>
        <section class="card"><button class="btn ghost wide" id="snAgain">↺ Testni qayta yechish</button>
          <button class="btn ghost wide" id="snMod" style="margin-top:8px">‹ Darslar ro'yxati</button></section>`;
    G.view.querySelectorAll(".pt-ans button").forEach((b) =>
      b.addEventListener("click", () => {
        onlyBad = false;
        solution(+b.dataset.j);
        top();
      }),
    );
    $("#snSol").addEventListener("click", () => {
      onlyBad = false;
      solution(0);
      top();
    });
    const sb = $("#snBad");
    if (sb)
      sb.addEventListener("click", () => {
        onlyBad = true;
        solution(list()[0]);
        top();
      });
    G.view
      .querySelectorAll(".sn-les")
      .forEach((b) =>
        b.addEventListener("click", () =>
          G.go({ view: "lesson", id: b.dataset.l, tab: "nazariya", mod: "M9", joy: null }),
        ),
      );
    $("#snMod").addEventListener("click", () => G.go({ view: "module", mod: "M9" }));
    $("#snAgain").addEventListener("click", () =>
      modal(
        `<h3>Testni qayta yechasizmi?</h3><p>Hozirgi javoblar o'chiriladi, natija esa urinishlar ro'yxatida qoladi.</p>`,
        [
          { label: "Bekor qilish", ghost: true },
          {
            label: "Qayta yechish",
            on: () => {
              s = null;
              save();
              start();
              top();
            },
          },
        ],
      ),
    );
  };
  const list = () => Q.map((q, j) => j).filter((j) => !onlyBad || s.a[Q[j].id] !== Q[j].correct);

  const solution = (k) => {
    const q = Q[k],
      ch = s.a[q.id],
      L = list(),
      pos = L.indexOf(k),
      prev = L[pos - 1],
      next = L[pos + 1];
    const v =
      ch === undefined
        ? `<div class="verdict bad">Javobsiz · to'g'ri javob: ${LET[q.correct]}</div>`
        : ch === q.correct
          ? `<div class="verdict ok">✓ To'g'ri</div>`
          : `<div class="verdict bad">✗ Sizning javobingiz: ${LET[ch]} · to'g'ri javob: ${LET[q.correct]}</div>`;
    G.view.innerHTML = `<div class="pt-bar"><button class="btn ghost pt-sm" id="snRes">‹ Natijalar</button><span class="pt-cnt">${pos + 1} / ${L.length}</span></div>
        <section class="card pt-q"><div class="pt-qh"><span><b>${k + 1}</b>-savol · ${esc(name(q.lesson))}</span><span class="chip ${q.level}">${q.kind === "nazariya" ? "nazariya · " : ""}${LEVEL[q.level]}</span></div>
          <div class="pt-stem">${R(q.stem)}</div>${fig(q)}
          <div class="opts">${q.options.map((o, j) => `<button class="opt ${j === q.correct ? "ok" : j === ch ? "bad" : ""}" disabled><span class="l">${LET[j]}</span><span class="ot">${R(o)}</span></button>`).join("")}</div>
          ${v}<h3>Yechim</h3><ol class="pt-steps">${q.steps.map((x) => `<li>${R(x)}</li>`).join("")}</ol>
          <div class="rule">${R(q.rule)}</div>
          <div class="distr"><b>Noto'g'ri variantlar tahlili</b><ul>${Object.keys(q.why)
            .sort()
            .map((x) => `<li><b>(${x})</b> ${R(q.why[x])}</li>`)
            .join("")}</ul></div>
          <div class="pt-nav"><button class="btn ghost" id="rvPrev" ${prev === undefined ? "disabled" : ""}>‹ Oldingi</button>
            <button class="btn" id="rvNext">${next === undefined ? "Natijalar ›" : "Keyingi ›"}</button></div></section>`;
    G.zoomable(G.view);
    bar();
    $("#snRes").addEventListener("click", () => {
      results();
      top();
    });
    $("#rvPrev").addEventListener("click", () => {
      solution(prev);
      top();
    });
    $("#rvNext").addEventListener("click", () => {
      if (next === undefined) results();
      else solution(next);
      top();
    });
  };

  if (s && s.fin) results();
  else if (s && s.t0) {
    if (left() <= 0) finish(true);
    else exam();
  } else start();
}

// modul sahifasida sinov natijasi (eng yaxshisi)
G.on("view", (st) => {
  if (st.view !== "sinov") {
    stop();
    const m = $("#ptModal");
    if (m && st.view !== "ptest") m.remove();
  }
  if (st.view === "module")
    G.view.querySelectorAll("button.sinov[data-sid]").forEach((b) => {
      const h = G.store.get(hkey(b.dataset.sid), []);
      if (!h.length || $(".sn-best", b)) return;
      const best = h.reduce((m, x) => (x.ok > m.ok ? x : m), h[0]);
      $(".lhead", b).insertAdjacentHTML("beforeend", `<span class="chip ok sn-best">${best.ok}/${best.n}</span>`);
    });
});

/* ===== src/js/sinov/99-ishga-tushirish.js ===== */
/* Sahifani ro'yxatga olish. */

G.addView("sinov", view, () => ({ view: "module", mod: "M9" }));
if (G.state.view === "sinov" || G.state.view === "module") G.render();
})();
