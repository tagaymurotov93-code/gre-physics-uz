/* Dars: masalaga javob kiritish va tekshirish (6- va 7-sinf darslari).
 * Masalada `ans` bo'lsa ishlaydi: [{l: "V"|"", v: son, tol: ruxsat etilgan xato, u: "\\mathrm{cm^3}"}, …]
 * yoki raqamlar to'plami: [{set: [1, 3]}] («qaysilari …? 1) … 2) …» savollari uchun).
 * Javob to'g'ri bo'lsa ham, xato bo'lsa ham batafsil yechim ochiladi; xato bo'lsa — avval to'g'ri javob.
 * `figure_sol` — javobni ochib qo'yadigan chizma: faqat yechim bilan birga ko'rsatiladi.
 * Saqlash: gre:<DARS>:ans = { S01: { x: ["2,5"], ok: true } } — faqat qurilmada. */

const AT = {
  your: { uz: "Javobingiz", ru: "Ваш ответ", en: "Your answer" },
  check: { uz: "Tekshirish", ru: "Проверить", en: "Check" },
  again: { uz: "Qayta ishlash", ru: "Решить заново", en: "Try again" },
  empty: { uz: "Avval javobni son bilan kiriting.", ru: "Сначала введите ответ числом.", en: "Enter a number first." },
  right: { uz: "To'g'ri! Nima uchun shunday:", ru: "Верно! Почему это так:", en: "Correct! Here is why:" },
  bad: { uz: "Noto'g'ri. To'g'ri javob:", ru: "Неверно. Правильный ответ:", en: "Wrong. Correct answer:" },
  expl: { uz: "Batafsil izoh", ru: "Подробное объяснение", en: "Explanation" },
  dunno: { uz: "Bilmadim — izohni ko'rsatish", ru: "Не знаю — показать объяснение", en: "Show the explanation" },
  seen: { uz: "To'g'ri javob:", ru: "Правильный ответ:", en: "Correct answer:" },
  why: { uz: "Nima uchun bu javob to'g'ri?", ru: "Почему этот ответ верный?", en: "Why is this answer correct?" },
  stepsT: { uz: "Yechim qadamlari", ru: "Шаги решения", en: "Solution steps" },
  yourOpt: { uz: "Siz tanlagan variant:", ru: "Ваш вариант:", en: "Your choice:" },
  num: { uz: "raqam(lar)", ru: "номер(а)", en: "number(s)" },
  tip: {
    uz: "Masalani daftarda ishlang, javobni kiriting va tekshiring. Javobdan keyin batafsil izoh ochiladi.",
    ru: "Решите задачу в тетради, введите ответ и проверьте. После ответа откроется подробное объяснение.",
    en: "Solve the problem, enter your answer and check it. The explanation opens after you answer.",
  },
  sci: {
    uz: "Juda kichik yoki katta sonni 2*10^-5, 3*10^9 ko'rinishida yozing.",
    ru: "Очень малое или большое число пишите так: 2*10^-5, 3*10^9.",
    en: "Write a very small or large number as 2*10^-5, 3*10^9.",
  },
  score: { uz: "To'g'ri javoblar", ru: "Верных ответов", en: "Correct answers" },
};

// "2,5" "2.5" "1 200" "3/4" "−5" "4*10^-5" "4·10⁻⁵" -> son; tushunarsiz bo'lsa NaN
function parseNum(s) {
  const x = String(s)
    .trim()
    .replace(/[\s\u00a0]/g, "")
    .replace(/[⁻⁰¹²³⁴-⁹]+/g, (m) => "^" + [...m].map((c) => "-0123456789"["⁻⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)]).join(""))
    .replace(/[−–]/g, "-")
    .replace(",", ".")
    .replace(/^10\^\(?(-?\d+)\)?$/, "1e$1")
    .replace(/[*·×xх]10\^?\(?(-?\d+)\)?$/i, "e$1");
  if (/^-?\d+(\.\d+)?e[-+]?\d+$/i.test(x)) return +x;
  const f = /^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(x);
  if (f) return +f[2] ? +f[1] / +f[2] : NaN;
  return /^-?(\d+\.?\d*|\.\d+)$/.test(x) ? +x : NaN;
}
const parseSet = (s) => [...new Set(String(s).match(/\d/g) || [])].map(Number).sort((a, b) => a - b);
const ansFilled = (f, s) => (f.set ? parseSet(s).length > 0 : !Number.isNaN(parseNum(s)));
const ansOk = (f, s) =>
  f.set ? parseSet(s).join() === [...f.set].sort((a, b) => a - b).join() : Math.abs(parseNum(s) - f.v) <= (f.tol || 0) + 1e-9 * (Math.abs(f.v) || 1);

// juda kichik yoki juda katta son — standart ko'rinishda kiritish mumkin (telefonda to'liq klaviatura ochiladi)
const ansSci = (f) => !f.set && f.v !== 0 && (Math.abs(f.v) < 1e-3 || Math.abs(f.v) >= 1e7);
// minus, kasr («1/240») yoki 10 ning darajasi kerak bo'lishi mumkin — telefonda raqamli klaviaturada bu belgilar yo'q
const ansText = (p) => p.ans.some((f) => !f.set && (f.v < 0 || (f.v !== 0 && Math.abs(f.v) < 0.05) || Math.abs(f.v) >= 1e7));
const ansHtml = (p, a) => `<div class="ansbox" data-ans="${a}">
  <div class="ansf">${p.ans
    .map(
      (f, i) =>
        `<label class="ansr">${f.l ? `<span>${tex(f.l + "=", false)}</span>` : ""}<input type="text" inputmode="${ansText(p) ? "text" : f.set ? "numeric" : "decimal"}" autocomplete="off" maxlength="16" data-f="${i}" aria-label="${esc(t(AT.your))}" placeholder="${esc(f.set ? t(AT.num) : t(AT.your))}">${f.u ? `<span>${tex(locIn(f.u, lang), false)}</span>` : ""}</label>`,
    )
    .join("")}</div>${p.ans.some(ansSci) ? `<div class="muted anssci">${esc(t(AT.sci))}</div>` : ""}
  <div class="ansmsg" role="status" hidden></div>
  <button class="btn wide" data-go>${esc(t(AT.check))}</button>
  <button class="btn ghost wide" data-dunno>${esc(t(AT.dunno))}</button>
  <div class="ansout" hidden></div>
  <button class="btn ghost wide" data-again hidden>${esc(t(AT.again))}</button></div>`;

// bitta masala formasini ulaydi; onShow(ok) — yechim ochilganda (ok: true / false / null — javobsiz ko'rildi)
function ansWire(root, id, p, onShow) {
  const a = sid(p.id),
    key = `${id}:ans`,
    box = $(`[data-ans="${a}"]`, root);
  if (!box) return;
  const inp = [...box.querySelectorAll("input")],
    go = $("[data-go]", box),
    dn = $("[data-dunno]", box),
    ag = $("[data-again]", box),
    msg = $(".ansmsg", box),
    out = $(".ansout", box);
  const show = (ok) => {
    inp.forEach((el, i) => {
      el.disabled = true;
      el.classList.toggle("ok", ok !== null && ansOk(p.ans[i], el.value));
      el.classList.toggle("bad", ok !== null && !ansOk(p.ans[i], el.value));
    });
    msg.hidden = true;
    go.hidden = dn.hidden = true;
    ag.hidden = out.hidden = false;
    const right = `<span class="anstrue">${tex(locIn(p.answer, lang), false)}</span>`;
    out.innerHTML = `<div class="sol"><div class="verdict ${ok === false ? "bad" : "ok"}">${
      ok ? esc(t(AT.right)) : `${esc(t(ok === null ? AT.seen : AT.bad))} ${right}`
    }</div>
      ${ok ? "" : `<div class="muted">${esc(t(AT.expl))}:</div>`}
      ${p.figure_sol ? `<img class="fig" src="${base(id)}${p.figure_sol}?v=${rvOf(id)}" alt="${p.id}">` : ""}
      ${steps(p.solution, "ol", p.rules, a)}
      <div class="answer"><b>${esc(t(T.answer))}:</b> ${right}
        <div class="basis"><b>${esc(t(T.basis))}:</b> ${bi(p.basis, "span")}</div></div></div>`;
  };
  const save = (v) => {
    const st = store.get(key, {});
    if (v) st[a] = v;
    else delete st[a];
    store.set(key, st);
  };
  go.addEventListener("click", () => {
    const miss = inp.findIndex((el, i) => !ansFilled(p.ans[i], el.value));
    if (miss >= 0) {
      msg.textContent = t(AT.empty);
      msg.hidden = false;
      inp[miss].focus();
      return;
    }
    const ok = inp.every((el, i) => ansOk(p.ans[i], el.value));
    save({ x: inp.map((el) => el.value.trim()), ok });
    haptic(ok ? "success" : "error");
    show(ok);
    onShow(ok);
  });
  inp.forEach((el) => el.addEventListener("keydown", (e) => e.key === "Enter" && go.click()));
  dn.addEventListener("click", () => {
    save({ x: [], ok: null });
    show(null);
    onShow(null);
  });
  ag.addEventListener("click", () => {
    save(null);
    inp.forEach((el) => {
      el.disabled = false;
      el.value = "";
      el.classList.remove("ok", "bad");
    });
    out.innerHTML = "";
    out.hidden = ag.hidden = true;
    go.hidden = dn.hidden = false;
    onShow(undefined);
    inp[0].focus();
  });
  const old = store.get(key, {})[a];
  if (old) {
    inp.forEach((el, i) => (el.value = (old.x || [])[i] || ""));
    show(old.ok);
  }
}
