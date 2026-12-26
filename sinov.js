/* AVTOMATIK YIG'ILGAN FAYL — bu yerda tahrirlamang. Manba: src/js/sinov/ · yig'ish: miniapp/yig.bat · nazorat: d861156ad8fc */
/* Sinov testlari — «Maktab fizikasi — o'zbek tilida» moduli (M9): har 5 darsdan keyin bitta, faqat o'zbekcha.
 * Sahifa: GRE.addView("sinov") — state.sid = "S01" … "S10"  (?sinov=S01, startapp=sinov__S01)
 * Ma'lumot: sinov/<ID>/test.json, sinov/<ID>/figures/*.png (manba: 01u-sinov-testlar/, yig'uvchi: build.py)
 * Holat (localStorage): gre:sinov:<ID> = {t0, a, f, i, fin, tf, timeUp}; gre:sinov:<ID>:hist = [urinishlar]
 * Sinf nazorat testlari (M10): sid = "K6-N1" … "K7-N7" — har bobdan keyin bitta, uz/ru, taxminiy baho va «nega to'g'ri» izohi bilan
 *   (manba: 01k-sinflar-boyicha/_nazorat/; ro'yxat: tools/m10_reja.py NAZORAT)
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
// K6-N1… — sinf nazorat testi (uz/ru, inglizchasi tayyor bo'lsa — en ham; G.lang() ni 50-marshrut.js sinfEn() belgilaydi), S01… — M9 sinov testi (faqat uz)
const isK = (id) => /^K\d/.test(id);
const lng = () => (["ru", "en"].includes(G.lang()) ? G.lang() : "uz");
const X = (o) => (o && typeof o === "object" ? (o[lng()] ?? o.uz) : o); // satr yoki {uz, ru[, en]}
const R = (s) => G.rich(X(s), lng());
let run = null; // joriy test (G.timedTest, app.js)
const stop = () => {
  if (run) run.stop();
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

/* ===== src/js/sinov/20-matnlar.js ===== */
/* Test sahifalari matnlari (uz / ru / en). M9 sinov testlari — faqat uz; sinf nazorat testlari (K6-N1…) — uz, ru va en. */

const TX = {
  uz: {
    LEVEL: { easy: "oson", medium: "o'rta", hard: "qiyin" },
    err: "Testni yuklab bo'lmadi. Internetni tekshirib, qayta oching.",
    fig: "chizmasi",
    q: "savol",
    min: "daqiqa",
    opts: "variant",
    mix: (a, b, lv) => `Testda <b>${a}</b> ta nazariy savol va <b>${b}</b> ta masala bor (${lv}). Darslar:`,
    lv3: "oson, o'rta va qiyin",
    lv2: "o'rta va qiyin",
    rules: [
      "Savollar orasida erkin o'tish, javobni o'zgartirish va 🚩 belgilash mumkin.",
      "Vaqt boshlangach to'xtamaydi; tugaganda test o'zi yakunlanadi.",
      "Noto'g'ri javob uchun ball ayirilmaydi — savolni javobsiz qoldirmang.",
      "Natija va to'liq yechimlar test yakunlangandan keyin ochiladi.",
    ],
    grades: "Taxminiy baho: 86% va undan yuqori — «5», 71–85% — «4», 55–70% — «3».",
    start: "▶ Testni boshlash",
    terms: (n) => `📖 Mavzu lug'ati — ${n} ta atama`,
    termsP: "Testdan oldin takrorlab oling. Test davomida lug'at yopiq bo'ladi.",
    tries: "Oldingi urinishlar",
    th: ["Sana", "Natija", "Foiz", "Vaqt"],
    m: "daq.",
    ans: "javob",
    fin: "Yakunlash",
    nth: (k, n) => `<b>${k}</b>-savol / ${n}`,
    nthL: (k) => `<b>${k}</b>-savol`,
    flagged: "🚩 Belgilangan",
    prev: "‹ Oldingi",
    next: "Keyingi ›",
    last: "Yakunlash ›",
    consts: "📋 Doimiylar",
    leg: ["Javob berilgan", "Javobsiz", "Belgilangan"],
    askH: "Test yakunlansinmi?",
    askP: (n, a, b) => `${n} savoldan <b>${a}</b> tasiga javob berdingiz.${b ? ` <b>${b}</b> tasi javobsiz.` : ""}`,
    askT: (x) => `Qolgan vaqt: ${x}. Yakunlagach javoblarni o'zgartirib bo'lmaydi.`,
    back: ["Javobsiz savolga o'tish", "Testga qaytish"],
    timeUp: "⏱ Vaqt tugadi — test avtomatik yakunlandi.",
    res: "Natijangiz",
    three: ["to'g'ri", "noto'g'ri", "javobsiz"],
    okAns: "To'g'ri javoblar",
    grade: "Taxminiy baho",
    kinds: (a, b) => `📘 Nazariya: <b>${a}</b> · 🧩 Masalalar: <b>${b}</b>`,
    verdict: [
      "A'lo natija! Keyingi darslarga o'tishingiz mumkin.",
      "Yaxshi natija. Xato savollarning yechimini ko'rib chiqing.",
      "Yomon emas, lekin quyidagi past natijali mavzularni takrorlang.",
      "Mavzularni qayta o'qib, testni yana bir bor yeching.",
    ],
    yours: "Javoblaringiz",
    yoursP: "Savolni bossangiz, to'g'ri javob va to'liq yechim ochiladi.",
    leg2: ["To'g'ri", "Noto'g'ri", "Javobsiz"],
    sol: "📖 Yechimlarni ko'rish",
    wrong: (n) => `Faqat xato va javobsizlar (${n})`,
    byT: "Mavzular bo'yicha",
    byP: "Mavzuni bossangiz, dars ochiladi.",
    again: "↺ Testni qayta yechish",
    list: "‹ Darslar ro'yxati",
    againH: "Testni qayta yechasizmi?",
    againP: "Hozirgi javoblar o'chiriladi, natija esa urinishlar ro'yxatida qoladi.",
    cancel: "Bekor qilish",
    againB: "Qayta yechish",
    vNil: (l) => `Javobsiz · to'g'ri javob: ${l}`,
    vOk: "✓ To'g'ri",
    vBad: (a, b) => `✗ Sizning javobingiz: ${a} · to'g'ri javob: ${b}`,
    toRes: "‹ Natijalar",
    resB: "Natijalar ›",
    theory: "nazariya",
    why: "Nima uchun bu javob to'g'ri?",
    steps: "Yechim",
    calc: "Hisoblash",
    distr: "Noto'g'ri variantlar tahlili",
  },
  ru: {
    LEVEL: { easy: "лёгкий", medium: "средний", hard: "сложный" },
    err: "Не удалось загрузить тест. Проверьте интернет и откройте снова.",
    fig: "рисунок",
    q: "вопросов",
    min: "минут",
    opts: "варианта",
    mix: (a, b, lv) => `В тесте теоретических вопросов — <b>${a}</b>, задач — <b>${b}</b> (${lv}). Уроки:`,
    lv3: "лёгкие, средние и сложные",
    lv2: "средние и сложные",
    rules: [
      "Можно свободно переходить между вопросами, менять ответ и ставить отметку 🚩.",
      "Время идёт без остановки; когда оно закончится, тест завершится сам.",
      "За неверный ответ баллы не снимаются — не оставляйте вопросы без ответа.",
      "Результат и полные решения откроются после завершения теста.",
    ],
    grades: "Примерная оценка: 86% и выше — «5», 71–85% — «4», 55–70% — «3».",
    start: "▶ Начать тест",
    terms: (n) => `📖 Словарь темы — терминов: ${n}`,
    termsP: "Повторите перед тестом. Во время теста словарь закрыт.",
    tries: "Прошлые попытки",
    th: ["Дата", "Результат", "Процент", "Время"],
    m: "мин",
    ans: "ответов",
    fin: "Завершить",
    nth: (k, n) => `Вопрос <b>${k}</b> / ${n}`,
    nthL: (k) => `Вопрос <b>${k}</b>`,
    flagged: "🚩 Отмечен",
    prev: "‹ Назад",
    next: "Далее ›",
    last: "Завершить ›",
    consts: "📋 Постоянные",
    leg: ["Есть ответ", "Без ответа", "Отмечен"],
    askH: "Завершить тест?",
    askP: (n, a, b) => `Отвечено на <b>${a}</b> из ${n} вопросов.${b ? ` Без ответа: <b>${b}</b>.` : ""}`,
    askT: (x) => `Осталось времени: ${x}. После завершения изменить ответы нельзя.`,
    back: ["К вопросу без ответа", "Вернуться к тесту"],
    timeUp: "⏱ Время вышло — тест завершён автоматически.",
    res: "Ваш результат",
    three: ["верно", "неверно", "без ответа"],
    okAns: "Верные ответы",
    grade: "Примерная оценка",
    kinds: (a, b) => `📘 Теория: <b>${a}</b> · 🧩 Задачи: <b>${b}</b>`,
    verdict: [
      "Отличный результат! Можно переходить к следующим урокам.",
      "Хороший результат. Разберите решения вопросов с ошибками.",
      "Неплохо, но повторите темы с низким результатом ниже.",
      "Перечитайте темы и решите тест ещё раз.",
    ],
    yours: "Ваши ответы",
    yoursP: "Нажмите на вопрос — откроются верный ответ и полное решение.",
    leg2: ["Верно", "Неверно", "Без ответа"],
    sol: "📖 Смотреть решения",
    wrong: (n) => `Только ошибки и пропуски (${n})`,
    byT: "По темам",
    byP: "Нажмите на тему — откроется урок.",
    again: "↺ Решить тест заново",
    list: "‹ Список уроков",
    againH: "Решить тест заново?",
    againP: "Текущие ответы будут удалены, а результат останется в списке попыток.",
    cancel: "Отмена",
    againB: "Решить заново",
    vNil: (l) => `Без ответа · верный ответ: ${l}`,
    vOk: "✓ Верно",
    vBad: (a, b) => `✗ Ваш ответ: ${a} · верный ответ: ${b}`,
    toRes: "‹ Результаты",
    resB: "Результаты ›",
    theory: "теория",
    why: "Почему этот ответ верный?",
    steps: "Решение",
    calc: "Вычисление",
    distr: "Разбор неверных вариантов",
  },
  en: {
    LEVEL: { easy: "easy", medium: "medium", hard: "hard" },
    err: "The test could not be loaded. Check your internet connection and open it again.",
    fig: "figure",
    q: "questions",
    min: "minutes",
    opts: "options",
    mix: (a, b, lv) => `The test has <b>${a}</b> theory questions and <b>${b}</b> problems (${lv}). Lessons:`,
    lv3: "easy, medium and hard",
    lv2: "medium and hard",
    rules: [
      "You can move freely between questions, change an answer and mark a question with 🚩.",
      "Once started, the time does not stop; when it runs out, the test ends by itself.",
      "No points are taken away for a wrong answer — do not leave questions blank.",
      "The result and full solutions open after the test is finished.",
    ],
    grades: "Approximate grade: 86% and above — “5”, 71–85% — “4”, 55–70% — “3”.",
    start: "▶ Start the test",
    terms: (n) => `📖 Topic glossary — ${n} terms`,
    termsP: "Revise them before the test. The glossary is closed during the test.",
    tries: "Previous attempts",
    th: ["Date", "Result", "Per cent", "Time"],
    m: "min",
    ans: "answered",
    fin: "Finish",
    nth: (k, n) => `Question <b>${k}</b> / ${n}`,
    nthL: (k) => `Question <b>${k}</b>`,
    flagged: "🚩 Marked",
    prev: "‹ Back",
    next: "Next ›",
    last: "Finish ›",
    consts: "📋 Constants",
    leg: ["Answered", "Not answered", "Marked"],
    askH: "Finish the test?",
    askP: (n, a, b) => `You have answered <b>${a}</b> of ${n} questions.${b ? ` Not answered: <b>${b}</b>.` : ""}`,
    askT: (x) => `Time left: ${x}. After finishing you cannot change your answers.`,
    back: ["Go to an unanswered question", "Return to the test"],
    timeUp: "⏱ Time is up — the test was finished automatically.",
    res: "Your result",
    three: ["correct", "wrong", "not answered"],
    okAns: "Correct answers",
    grade: "Approximate grade",
    kinds: (a, b) => `📘 Theory: <b>${a}</b> · 🧩 Problems: <b>${b}</b>`,
    verdict: [
      "Excellent result! You can go on to the next lessons.",
      "Good result. Look through the solutions of the questions you got wrong.",
      "Not bad, but revise the topics with low results below.",
      "Read the topics again and take the test once more.",
    ],
    yours: "Your answers",
    yoursP: "Tap a question to open the correct answer and the full solution.",
    leg2: ["Correct", "Wrong", "Not answered"],
    sol: "📖 View the solutions",
    wrong: (n) => `Only wrong and unanswered (${n})`,
    byT: "By topic",
    byP: "Tap a topic to open the lesson.",
    again: "↺ Take the test again",
    list: "‹ List of lessons",
    againH: "Take the test again?",
    againP: "Your current answers will be deleted, but the result stays in the list of attempts.",
    cancel: "Cancel",
    againB: "Take again",
    vNil: (l) => `Not answered · correct answer: ${l}`,
    vOk: "✓ Correct",
    vBad: (a, b) => `✗ Your answer: ${a} · correct answer: ${b}`,
    toRes: "‹ Results",
    resB: "Results ›",
    theory: "theory",
    why: "Why is this answer correct?",
    steps: "Solution",
    calc: "Calculation",
    distr: "Analysis of the wrong options",
  },
};

/* ===== src/js/sinov/30-oyna.js ===== */
/* Tasdiqlash oynasi — app.js bilan umumiy (83-taymerli-test.js). */

const modal = G.modal;

/* ===== src/js/sinov/60-test.js ===== */
/* Sinov testi sahifasi: boshlash, savollar, yakunlash, natija, yechimlar.
 * Mantiq (taymer, o'tish, javoblar, yakunlash, yechimlar) — app.js G.timedTest (83-taymerli-test.js);
 * bu yerda sahifalar, matnlar va sinov testiga xos qismlar (darslar bo'yicha natija, darsga o'tish). */

async function view() {
  stop();
  const id = (G.state.sid || "S01").toUpperCase();
  const K = isK(id),
    W = TX[lng()],
    sinf = (/^K(\d+)/.exec(id) || [])[1],
    no = parseInt(id.split(/[SN]/).pop(), 10) || "";
  if (K) G.header(
      X({ uz: `${sinf}-SINF · NAZORAT TESTI`, ru: `${sinf} КЛАСС · КОНТРОЛЬНЫЙ ТЕСТ`, en: `GRADE ${sinf} · CHAPTER TEST` }),
      X({ uz: `${no}-nazorat testi`, ru: `Тест ${no}`, en: `Chapter test ${no}` }),
    );
  else G.header("MAKTAB FIZIKASI · SINOV", `${no}-sinov testi`);
  const home = K ? { view: "module", mod: "M10", sub: sinf } : { view: "module", mod: "M9" };
  let T, idx;
  try {
    [T, idx] = await Promise.all([G.getJSON(`sinov/${id}/test.json`), G.getJSON("darslar/index.json")]);
  } catch {
    G.view.innerHTML = `<div class="card err">${W.err}</div>`;
    return;
  }
  if (G.state.view !== "sinov" || (G.state.sid || "S01").toUpperCase() !== id) return;
  const Q = T.questions,
    N = Q.length;
  const name = (l) => X((idx.find((x) => x.id === l) || {}).title) || l;
  const fig = (q) =>
    q.figure ? `<img class="fig" src="sinov/${id}/${q.figure}?v=${G.RVER}" alt="${q.id} ${W.fig}">` : "";

  // takrorlash lug'ati (T.terms — sinf nazorat testlarida): boshlash va natija sahifalarida
  const o2 = lng() === "uz" ? "ru" : "uz"; // ikkinchi til: uz ostida ru, ru va en ostida uz
  const termsHtml = () =>
    T.terms
      ? `<details class="card sn-terms"><summary>${W.terms(T.terms.length)}</summary><p class="muted">${W.termsP}</p><dl>${T.terms
          .map((g) => `<dt>${esc(X(g))} <small>${esc(g[o2])}</small></dt><dd>${R(g.def)}${g.formula ? `<div class="sn-tf">${R(`$${g.formula}$`)}</div>` : ""}</dd>`)
          .join("")}</dl></details>`
      : "";

  // ---- boshlash
  const startHtml = () => {
    const hist = G.store.get(hkey(id), []);
    return `<section class="card pt-start"><h2>${esc(X(T.title))}</h2>
        <div class="pt-meta"><span><b>${N}</b> ${W.q}</span><span><b>${T.minutes}</b> ${W.min}</span><span><b>4</b> ${W.opts}</span></div>
        <p>${W.mix(Q.filter((q) => q.kind === "nazariya").length, Q.filter((q) => q.kind !== "nazariya").length, Q.some((q) => q.level === "easy") ? W.lv3 : W.lv2)}</p>
        <ul class="pt-ul">${T.lessons.map((l) => `<li>${esc(name(l))}</li>`).join("")}</ul>
        <ul class="pt-ul">${W.rules.map((y) => `<li>${y}</li>`).join("")}${K ? `<li>${W.grades}</li>` : ""}</ul>
        ${T.note ? `<p class="muted">${R(T.note)}</p>` : ""}
        <button class="btn wide pt-big" id="snStart">${W.start}</button></section>
        ${termsHtml()}
        ${
          hist.length
            ? `<section class="card"><h3 style="margin-top:0">${W.tries}</h3><table class="pt-hist"><tr>${W.th.map((y) => `<th>${y}</th>`).join("")}</tr>${hist
                .slice()
                .reverse()
                .map(
                  (h) =>
                    `<tr><td>${date(h.d)}</td><td>${h.ok}/${h.n}</td><td>${pct([h.ok, h.n])}%</td><td>${h.used} ${W.m}</td></tr>`,
                )
                .join("")}</table></section>`
            : ""
        }`;
  };
  const onStart = (x) =>
    $("#snStart").addEventListener("click", () => x.begin({ t0: Date.now(), a: {}, f: {}, i: 0 }));

  // ---- savollar
  const examHtml = (x, k, q, ch) => {
    const s = x.s;
    return `<div class="pt-bar"><span class="pt-tm" id="snTm">${fmt(x.left())}</span><span class="pt-cnt"><b>${x.nAns()}</b>/${N} ${W.ans}</span>
          <button class="btn pt-sm" id="snFin">${W.fin}</button></div>
        <section class="card pt-q"><div class="pt-qh"><span>${W.nth(k + 1, N)}</span>${s.f[q.id] ? `<span class="pt-flag">${W.flagged}</span>` : ""}</div>
          <div class="pt-stem">${R(q.stem)}</div>${fig(q)}
          <div class="opts">${q.options.map((o, j) => `<button class="opt ${ch === j ? "sel" : ""}" data-k="${j}"><span class="l">${LET[j]}</span><span class="ot">${R(o)}</span></button>`).join("")}</div>
          <div class="pt-nav"><button class="btn ghost" id="snPrev" ${k ? "" : "disabled"}>${W.prev}</button>
            <button class="btn ghost ${s.f[q.id] ? "on" : ""}" id="snFlag">🚩</button>
            <button class="btn" id="snNext">${k === N - 1 ? W.last : W.next}</button></div></section>
        ${T.note ? `<details class="card sn-note"><summary>${W.consts}</summary><p>${R(T.note)}</p></details>` : ""}
        <section class="card"><div class="pt-legend"><span><i class="a"></i>${W.leg[0]}</span><span><i></i>${W.leg[1]}</span><span><i class="f"></i>${W.leg[2]}</span></div>
          <div class="pt-grid">${Q.map((y, j) => `<button data-j="${j}" class="${s.a[y.id] !== undefined ? "a" : ""} ${s.f[y.id] ? "f" : ""} ${j === k ? "cur" : ""}">${j + 1}</button>`).join("")}</div></section>`;
  };
  const ask = (x, blank) => ({
    html: `<h3>${W.askH}</h3><p>${W.askP(N, x.nAns(), blank)}</p><p class="muted">${W.askT(fmt(x.left()))}</p>`,
    back: W.back,
    finish: W.fin,
  });
  const record = (x) => {
    const s = x.s;
    const h = G.store.get(hkey(id), []);
    h.push({
      d: s.tf,
      ok: Q.filter((q) => s.a[q.id] === q.correct).length,
      n: N,
      used: Math.max(1, Math.round((s.tf - s.t0) / 60000)),
    });
    G.store.set(hkey(id), h.slice(-20));
    G.haptic("success");
  };

  // ---- natija
  const resultsHtml = (x) => {
    const s = x.s;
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
    const lim = K ? [86, 71, 55] : [85, 70, 50],
      lv = lim.findIndex((y) => p >= y),
      verdict = W.verdict[lv < 0 ? 3 : lv],
      grade = lv < 0 ? 2 : 5 - lv; // taxminiy baho — faqat sinf nazorat testlarida
    return `${s.timeUp ? `<div class="card pt-warn">${W.timeUp}</div>` : ""}
        <section class="card pt-score"><div class="muted">${W.res}</div><div class="pt-raw">${ok}<small>/${N}</small></div>
          <div class="pt-three"><span class="ok"><b>${ok}</b>${W.three[0]}</span><span class="bad"><b>${bad}</b>${W.three[1]}</span><span><b>${nil}</b>${W.three[2]}</span></div>
          <div class="pt-scale"><span>${W.okAns}</span><b>${p}%</b></div>${K ? `<div class="pt-scale sn-grade"><span>${W.grade}</span><b>${grade}</b></div>` : ""}
          <p class="muted">${W.kinds(kind(true), kind(false))}</p><p>${verdict}</p></section>
        <section class="card"><h2>${W.yours}</h2><div class="muted">${W.yoursP}</div>
          <div class="pt-legend"><span><i class="ok"></i>${W.leg2[0]}</span><span><i class="bad"></i>${W.leg2[1]}</span><span><i class="nil"></i>${W.leg2[2]}</span></div>
          <div class="pt-ans">${Q.map((q, j) => {
            const c = s.a[q.id];
            return `<button data-j="${j}" class="${c === undefined ? "nil" : c === q.correct ? "ok" : "bad"}"><span>${j + 1}</span><b>${c === undefined ? "–" : LET[c]}</b></button>`;
          }).join("")}</div>
          <button class="btn wide pt-big" id="snSol">${W.sol}</button>
          ${ok < N ? `<button class="btn ghost wide" id="snBad">${W.wrong(N - ok)}</button>` : ""}</section>
        <section class="card"><h2>${W.byT}</h2><div class="muted">${W.byP}</div>
          ${T.lessons
            .map(
              (
                l,
              ) => `<button class="sn-les" data-l="${l}"><div class="pt-row"><span>${esc(name(l))}</span><b>${per[l][0]}/${per[l][1]}</b>
            <div class="pt-track"><i class="${pct(per[l]) >= 60 ? "g" : "o"}" style="width:${pct(per[l])}%"></i></div></div></button>`,
            )
            .join("")}</section>
        ${termsHtml()}
        <section class="card"><button class="btn ghost wide" id="snAgain">${W.again}</button>
          <button class="btn ghost wide" id="snMod" style="margin-top:8px">${W.list}</button></section>`;
  };
  const onResults = (x) => {
    G.view
      .querySelectorAll(".sn-les")
      .forEach((b) =>
        b.addEventListener("click", () =>
          G.go({ view: "lesson", id: b.dataset.l, tab: "nazariya", mod: home.mod, joy: null }),
        ),
      );
    $("#snMod").addEventListener("click", () => G.go(home));
    $("#snAgain").addEventListener("click", () =>
      modal(
        `<h3>${W.againH}</h3><p>${W.againP}</p>`,
        [{ label: W.cancel, ghost: true }, { label: W.againB, on: () => x.reset(null) }],
      ),
    );
  };

  // ---- yechimlar
  const solutionHtml = (x, k, q, ch, { L, pos, prev, next }) => {
    const v =
      ch === undefined
        ? `<div class="verdict bad">${W.vNil(LET[q.correct])}</div>`
        : ch === q.correct
          ? `<div class="verdict ok">${W.vOk}</div>`
          : `<div class="verdict bad">${W.vBad(LET[ch], LET[q.correct])}</div>`;
    return `<div class="pt-bar"><button class="btn ghost pt-sm" id="snRes">${W.toRes}</button><span class="pt-cnt">${pos + 1} / ${L.length}</span></div>
        <section class="card pt-q"><div class="pt-qh"><span>${W.nthL(k + 1)} · ${esc(name(q.lesson))}</span><span class="chip ${q.level}">${q.kind === "nazariya" ? W.theory + " · " : ""}${W.LEVEL[q.level]}</span></div>
          <div class="pt-stem">${R(q.stem)}</div>${fig(q)}
          <div class="opts">${q.options.map((o, j) => `<button class="opt ${j === q.correct ? "ok" : j === ch ? "bad" : ""}" disabled><span class="l">${LET[j]}</span><span class="ot">${R(o)}</span></button>`).join("")}</div>
          ${v}${q.nega ? `<div class="sn-nega"><h3>${W.why}</h3><p><b>${LET[q.correct]}</b> — ${R(q.nega)}</p></div>` : ""}
          ${q.steps.length ? `<h3>${q.nega ? W.calc : W.steps}</h3><ol class="pt-steps">${q.steps.map((y) => `<li>${R(y)}</li>`).join("")}</ol>` : ""}
          ${q.rule ? `<div class="rule">${R(q.rule)}</div>` : ""}
          <div class="distr"><b>${W.distr}</b><ul>${Object.keys(q.why)
            .sort()
            .map((y) => `<li><b>(${y})</b> ${R(q.why[y])}</li>`)
            .join("")}</ul></div>
          <div class="pt-nav"><button class="btn ghost" id="rvPrev" ${prev === undefined ? "disabled" : ""}>${W.prev}</button>
            <button class="btn" id="rvNext">${next === undefined ? W.resB : W.next}</button></div></section>`;
  };

  run = G.timedTest({
    Q,
    total: T.minutes * 60000,
    load: () => G.store.get(key(id), null),
    save: (s) => G.store.set(key(id), s),
    fmt,
    low: 5 * 60000,
    stick: true,
    alive: () => G.state.view === "sinov",
    ids: {
      tm: "snTm",
      fin: "snFin",
      prev: "snPrev",
      next: "snNext",
      flag: "snFlag",
      res: "snRes",
      sol: "snSol",
      wrong: "snBad",
    },
    grid: ".pt-grid button",
    cells: ".pt-ans button",
    html: { start: startHtml, exam: examHtml, results: resultsHtml, solution: solutionHtml },
    ask,
    onStart,
    record,
    onResults,
  });
  run.run();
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

G.addView("sinov", view, () => {
  const k = /^K(\d+)/.exec((G.state.sid || "").toUpperCase());
  return k ? { view: "module", mod: "M10", sub: k[1] } : { view: "module", mod: "M9" };
});
if (G.state.view === "sinov" || G.state.view === "module") G.render();
})();
