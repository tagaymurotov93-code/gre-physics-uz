// Sinov testi: imtihon rejimi (B4-L03…L07)
// 120 daqiqalik taymer, javoblar oxirida tekshiriladi, savollar orasida erkin o'tish, belgilash, natija: xom ball, taxminiy shkala bali
// (ETS GR1775 jadvali), mavzular va subballar, so'ng har bir savolning yechimi. Holat: localStorage gre:<ID>:exam.
const EXAM_MIN = 120;
const CONV = [
  280, 300, 310, 320, 330, 340, 350, 360, 370, 380, 390, 400, 410, 420, 430, 440, 450, 460, 470, 480, 490, 500, 510,
  520, 530, 540, 550, 560, 570, 580, 590, 600, 610, 620, 630, 640, 650, 660, 680, 690, 700, 710, 720, 740, 750, 760,
  780, 790, 800, 820, 830, 840, 860, 870, 880, 900, 910, 930, 940, 950, 970, 980, 990, 990, 990, 990, 990, 990, 990,
  990, 990,
];
const TOPORD = ["CM", "EM", "QM", "TS", "AT", "SP", "OW", "SR", "LAB"];
const TOPN = {
  CM: { uz: "Klassik mexanika", ru: "Классическая механика", en: "Classical mechanics" },
  EM: { uz: "Elektromagnetizm", ru: "Электромагнетизм", en: "Electromagnetism" },
  QM: { uz: "Kvant mexanikasi", ru: "Квантовая механика", en: "Quantum mechanics" },
  TS: { uz: "Termodinamika, stat. fizika", ru: "Термодинамика, статфизика", en: "Thermodynamics, stat. physics" },
  AT: { uz: "Atom fizikasi", ru: "Атомная физика", en: "Atomic physics" },
  SP: { uz: "Maxsus mavzular", ru: "Специальные темы", en: "Special topics" },
  OW: { uz: "Optika va to'lqinlar", ru: "Оптика и волны", en: "Optics and waves" },
  SR: { uz: "Maxsus nisbiylik", ru: "Специальная относительность", en: "Special relativity" },
  LAB: { uz: "Laboratoriya metodlari", ru: "Лабораторные методы", en: "Laboratory methods" },
};

const XT = {
  title: { uz: "To'liq sinov testi", ru: "Полный пробный тест", en: "Full practice test" },
  intro: {
    uz: "70 savol, 120 daqiqa, kalkulyatorsiz. Noto'g'ri javob uchun ball ayirilmaydi — hech bir savolni bo'sh qoldirmang.",
    ru: "70 вопросов, 120 минут, без калькулятора. За неверный ответ баллы не снимаются — не оставляйте вопросов без ответа.",
    en: "70 questions, 120 minutes, no calculator. No penalty for wrong answers — leave no question blank.",
  },
  exam: { uz: "Imtihon rejimi", ru: "Экзаменационный режим", en: "Exam mode" },
  examSub: {
    uz: "Taymer, belgilash, javoblar oxirida tekshiriladi",
    ru: "Таймер, отметки, проверка в конце",
    en: "Timer, marking, checked at the end",
  },
  practice: { uz: "Mashq rejimi", ru: "Тренировочный режим", en: "Practice mode" },
  practiceSub: {
    uz: "Har savoldan keyin darhol yechim (testdan keyin)",
    ru: "Решение сразу после вопроса (после теста)",
    en: "Solution after each question (after the test)",
  },
  cont: { uz: "Davom etish", ru: "Продолжить", en: "Continue" },
  left: { uz: "qoldi", ru: "осталось", en: "left" },
  answered: { uz: "javob berilgan", ru: "отвечено", en: "answered" },
  flag: { uz: "Belgilash", ru: "Отметить", en: "Mark" },
  unflag: { uz: "Belgini olish", ru: "Снять отметку", en: "Unmark" },
  prev: { uz: "‹ Oldingi", ru: "‹ Назад", en: "‹ Previous" },
  next: { uz: "Keyingi ›", ru: "Далее ›", en: "Next ›" },
  finish: { uz: "Yakunlash", ru: "Завершить", en: "Finish" },
  sure: { uz: "Tasdiqlang: testni yakunlash", ru: "Подтвердите: завершить тест", en: "Confirm: finish the test" },
  blank: { uz: "javobsiz", ru: "без ответа", en: "blank" },
  timeUp: {
    uz: "Vaqt tugadi — test yakunlandi.",
    ru: "Время вышло — тест завершён.",
    en: "Time is up — the test is finished.",
  },
  raw: { uz: "to'g'ri javob", ru: "верных ответов", en: "correct answers" },
  scaled: { uz: "Taxminiy shkala bali", ru: "Ориентировочный шкальный балл", en: "Estimated scaled score" },
  scaledNote: {
    uz: "ETS GR1775 jadvali bo'yicha; bu test uchun ±30–50 ball aniqlikda.",
    ru: "По таблице ETS GR1775; для этого теста точность ±30–50 баллов.",
    en: "From the ETS GR1775 table; about ±30–50 points for this test.",
  },
  used: { uz: "Sarflangan vaqt", ru: "Затраченное время", en: "Time used" },
  subs: {
    uz: "Subballar (to'g'ri javoblar foizi)",
    ru: "Подбаллы (процент верных)",
    en: "Subscores (percent correct)",
  },
  qmat: {
    uz: "Kvant mexanikasi va atom fizikasi",
    ru: "Квантовая механика и атомная физика",
    en: "Quantum mechanics and atomic physics",
  },
  byTopic: { uz: "Mavzular bo'yicha", ru: "По темам", en: "By topic" },
  tapQ: {
    uz: "Savolni bosing — javobingiz va to'liq yechim.",
    ru: "Нажмите на вопрос — ваш ответ и полное решение.",
    en: "Tap a question for your answer and the full solution.",
  },
  toRes: { uz: "Natijalarga qaytish", ru: "К результатам", en: "Back to results" },
  again: { uz: "Testni qaytadan boshlash", ru: "Начать тест заново", en: "Restart the test" },
  yours: { uz: "Sizning javobingiz:", ru: "Ваш ответ:", en: "Your answer:" },
  backExam: { uz: "Imtihon rejimiga qaytish", ru: "Вернуться в экзаменационный режим", en: "Back to exam mode" },
};
