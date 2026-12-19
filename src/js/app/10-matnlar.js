/* Interfeys matnlari (T) va umumiy doimiylar. Har bir matn: { uz, ru, en }. */

const T = {
  modules: { uz: "Modullar", ru: "Модули", en: "Modules" },
  module: { uz: "modul", ru: "модуль", en: "module" },
  lessons: { uz: "dars", ru: "уроков", en: "lessons" },
  ready: { uz: "tayyor", ru: "готово", en: "ready" },
  planned: { uz: "rejada", ru: "в плане", en: "planned" },
  goal: { uz: "Dars maqsadi", ru: "Цель урока", en: "Lesson goals" },
  goalK: { uz: "Tushuncha", ru: "Понятие", en: "Concept" },
  goalV: { uz: "Nimaga kerak", ru: "Для чего нужно", en: "What it is for" },
  goalTap: {
    uz: "Tushunchani bosing — nazariyadagi bo'limi ochiladi",
    ru: "Нажмите на понятие — откроется его раздел",
    en: "Tap a concept to open its section",
  },
  goalRes: { uz: "Tushunchalar bo'yicha natija", ru: "Результат по понятиям", en: "Results by concept" },
  goalRev: { uz: "Takrorlash", ru: "Повторить", en: "Review" },
  goalOther: { uz: "Boshqa savollar", ru: "Другие вопросы", en: "Other questions" },
  goalDots: {
    uz: "Raqamni bossangiz, savol ochiladi.",
    ru: "Нажмите на номер, чтобы открыть вопрос.",
    en: "Tap a number to open the question.",
  },
  unitL: { uz: "birligi", ru: "единица", en: "unit" },
  soon: { uz: "Darslar tez orada qo'shiladi.", ru: "Уроки скоро появятся.", en: "Lessons are coming soon." },
  sequence: { uz: "Darslar ketma-ketligi", ru: "Последовательность уроков", en: "Lesson sequence" },
  subs: { uz: "Qism modullar — sinflar", ru: "Подмодули — классы", en: "Submodules — grades" },
  later: { uz: "tez orada", ru: "скоро", en: "coming soon" },
  tabs: {
    nazariya: { i: "📘", uz: "Nazariya", ru: "Теория", en: "Theory" },
    lugat: { i: "📖", uz: "Lug'at", ru: "Словарь", en: "Glossary" },
    formula: { i: "📐", uz: "Formulalar", ru: "Формулы", en: "Formulas" },
    masalalar: { i: "🧩", uz: "Masalalar", ru: "Задачи", en: "Problems" },
    test: { i: "🧠", uz: "Test", ru: "Тест", en: "Quiz" },
    mustaqil: { i: "📝", uz: "Mustaqil", ru: "Сам. работа", en: "Homework" },
  },
  show: { uz: "Yechimni ko'rsatish", ru: "Показать решение", en: "Show solution" },
  hide: { uz: "Yechimni yashirish", ru: "Скрыть решение", en: "Hide solution" },
  answer: { uz: "Javob", ru: "Ответ", en: "Answer" },
  basis: { uz: "Asos", ru: "Основа", en: "Basis" },
  diff: {
    easy: { uz: "oson", ru: "лёгкая", en: "easy" },
    medium: { uz: "o'rta", ru: "средняя", en: "medium" },
    hard: { uz: "qiyin", ru: "сложная", en: "hard" },
  },
  question: { uz: "Savol", ru: "Вопрос", en: "Question" },
  next: { uz: "Keyingi savol", ru: "Следующий вопрос", en: "Next question" },
  results: { uz: "Natijani ko'rish", ru: "Посмотреть результат", en: "See results" },
  correct: { uz: "To'g'ri!", ru: "Верно!", en: "Correct!" },
  wrong: { uz: "Noto'g'ri. To'g'ri javob:", ru: "Неверно. Правильный ответ:", en: "Wrong. Correct answer:" },
  rightIs: { uz: "To'g'ri javob:", ru: "Правильный ответ:", en: "Correct answer:" },
  restart: { uz: "Qaytadan yechish", ru: "Решить заново", en: "Try again" },
  of: { uz: "to'g'ri", ru: "верно", en: "correct" },
  review: {
    uz: "Savolni bosib, yechimini qayta ko'ring.",
    ru: "Нажмите на вопрос, чтобы снова посмотреть решение.",
    en: "Tap a question to review its solution.",
  },
  distr: { uz: "Noto'g'ri variantlar tahlili", ru: "Разбор неверных вариантов", en: "Why the other choices are wrong" },
  search: { uz: "Qidirish…", ru: "Поиск…", en: "Search…" },
  hwnote: {
    uz: "Yechimlar berilmaydi — javoblaringizni kanal izohlarida yozing.",
    ru: "Решения не приводятся — пишите ответы в комментариях канала.",
    en: "Solutions are not provided — post your answers in the channel comments.",
  },
  counts: {
    solved: { uz: "masala", ru: "задач", en: "problems" },
    quiz: { uz: "test", ru: "тестов", en: "quiz items" },
    homework: { uz: "mustaqil", ru: "сам. задач", en: "homework" },
    glossary: { uz: "atama", ru: "терминов", en: "terms" },
  },
  prevLesson: { uz: "Oldingi dars", ru: "Предыдущий урок", en: "Previous lesson" },
  nextLesson: { uz: "Keyingi dars", ru: "Следующий урок", en: "Next lesson" },
  prevMod: { uz: "Oldingi modul", ru: "Предыдущий модуль", en: "Previous module" },
  nextMod: { uz: "Keyingi modul", ru: "Следующий модуль", en: "Next module" },
  zvRot: { uz: "Burish", ru: "Повернуть", en: "Rotate" },
  zvClose: { uz: "Yopish", ru: "Закрыть", en: "Close" },
  zvHint: {
    uz: "Ikki barmoq yoki ikki marta bosish — kattalashtirish · ⟳ — burib ko'rish",
    ru: "Два пальца или двойное касание — увеличить · ⟳ — повернуть",
    en: "Pinch or double-tap to zoom · ⟳ to rotate",
  },
  zvKind: {
    S: { uz: "Masala", ru: "Задача", en: "Problem" },
    Q: { uz: "Test", ru: "Тест", en: "Question" },
    H: { uz: "Mustaqil masala", ru: "Задача для самостоятельной работы", en: "Homework problem" },
  },
  prevSinf: { uz: "Oldingi sinf", ru: "Предыдущий класс", en: "Previous grade" },
  nextSinf: { uz: "Keyingi sinf", ru: "Следующий класс", en: "Next grade" },
  loadErr: {
    uz: "Ma'lumotni yuklab bo'lmadi. Internetni tekshirib, qayta oching.",
    ru: "Не удалось загрузить данные. Проверьте интернет и откройте снова.",
    en: "Could not load data. Check your connection and reopen.",
  },
};

// javob va variantlardagi o'zbekcha so'zlar (boshqa tillar uchun)
const LOCAL = {
  ru: [
    ["kv. birlik", "кв. ед."],
    ["komplanar", "компланарны"],
    ["sharqdan shimolga", "к северу от востока"],
    ["$\\vec a$ va $\\vec b$ ga bog'liq", "зависит от $\\vec a$ и $\\vec b$"],
    ["yoki ", "или "],
  ],
  en: [
    ["kv. birlik", "sq. units"],
    ["komplanar", "coplanar"],
    ["sharqdan shimolga", "north of east"],
    ["$\\vec a$ va $\\vec b$ ga bog'liq", "depends on $\\vec a$ and $\\vec b$"],
    ["yoki ", "or "],
  ],
  uz: [],
};

const TAB_ORDER = ["nazariya", "lugat", "masalalar", "test", "mustaqil"];
const LETTERS = "ABCDE";
// Belgilash: bitta harfli vektor — \vec a (qisqa strelka, kichik harf), ikki nuqta — \overrightarrow{AB}
const KATEX_MACROS = {};
