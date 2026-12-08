/* Interfeys matnlari (T). */

const T = {
  profile: { uz: "Mening profilim", ru: "Мой профиль", en: "My profile" },
  status: { uz: "Mening holatim", ru: "Мой прогресс", en: "My progress" },
  open: { uz: "Profil", ru: "Профиль", en: "Profile" },
  hello: { uz: (n) => `Salom, ${n}!`, ru: (n) => `Привет, ${n}!`, en: (n) => `Hi, ${n}!` },
  start: { uz: "Boshlash", ru: "Начать", en: "Start" },
  startTxt: {
    uz: "Kursni birinchi darsdan boshlang — progressingiz shu yerda ko'rinadi.",
    ru: "Начните курс с первого урока — здесь появится ваш прогресс.",
    en: "Start the course with the first lesson — your progress will appear here.",
  },
  cont: { uz: "Davom ettirish", ru: "Продолжить", en: "Continue" },
  nextL: { uz: "Keyingi dars", ru: "Следующий урок", en: "Next lesson" },
  contHere: {
    uz: "Oxirgi joydan davom ettirish",
    ru: "Продолжить с места остановки",
    en: "Continue where you left off",
  },
  done: { uz: "tugatilgan", ru: "пройдено", en: "completed" },
  doneL: { uz: "Tugatilgan darslar", ru: "Пройдено уроков", en: "Lessons completed" },
  started: { uz: "Boshlangan", ru: "Начато", en: "In progress" },
  acc: { uz: "aniqlik", ru: "точность", en: "accuracy" },
  accL: { uz: "Test aniqligi (1-urinish)", ru: "Точность тестов (1-я попытка)", en: "Quiz accuracy (1st try)" },
  answers: { uz: "javob", ru: "ответов", en: "answers" },
  week: { uz: "bu hafta", ru: "эта неделя", en: "this week" },
  days30: { uz: "Faol kunlar (30 kun)", ru: "Активные дни (30 дней)", en: "Active days (30 days)" },
  of: { uz: "dan", ru: "из", en: "of" },
  modules: { uz: "Modullar bo'yicha", ru: "По модулям", en: "By module" },
  ready: { uz: "tayyor", ru: "готово", en: "ready" },
  planned: { uz: "dars rejada", ru: "уроков в плане", en: "lessons planned" },
  activity: { uz: "Faollik (8 hafta)", ru: "Активность (8 недель)", en: "Activity (8 weeks)" },
  nLessons: {
    uz: (n) => `${n} ta dars`,
    ru: (n) => `уроков: ${n}`,
    en: (n) => `${n} ${n === 1 ? "lesson" : "lessons"}`,
  },
  inprog: { uz: "Davom etayotgan darslar", ru: "Уроки в процессе", en: "Lessons in progress" },
  weak: { uz: "E'tibor talab qiladigan darslar", ru: "Уроки, требующие внимания", en: "Lessons to review" },
  weakNote: {
    uz: "1-urinishdagi aniqlik eng past bo'lgan testlar.",
    ru: "Тесты с самой низкой точностью с 1-й попытки.",
    en: "Quizzes with the lowest first-try accuracy.",
  },
  mist: { uz: "Xatolar daftari", ru: "Тетрадь ошибок", en: "Mistake notebook" },
  mistTxt: {
    uz: "Birinchi urinishda xato qilingan testlar. Qayta yechib, to'g'ri javob bersangiz — daftardan chiqadi.",
    ru: "Тесты, в которых была ошибка с первой попытки. Решите заново правильно — и они уйдут из тетради.",
    en: "Quiz items you missed on the first try. Solve them again correctly to clear them.",
  },
  mistGo: { uz: (n) => `Qayta ishlash (${n})`, ru: (n) => `Прорешать (${n})`, en: (n) => `Practice (${n})` },
  mistNone: { uz: "Hozircha xato yo'q 👍", ru: "Ошибок пока нет 👍", en: "No mistakes yet 👍" },
  mistItem: {
    uz: (i, n) => `Xato ${i} / ${n}`,
    ru: (i, n) => `Ошибка ${i} / ${n}`,
    en: (i, n) => `Mistake ${i} / ${n}`,
  },
  fixed: {
    uz: "Tuzatildi — daftardan chiqdi.",
    ru: "Исправлено — убрано из тетради.",
    en: "Fixed — removed from the notebook.",
  },
  again: {
    uz: "Hali xato — daftarda qoladi.",
    ru: "Пока неверно — остаётся в тетради.",
    en: "Still wrong — stays in the notebook.",
  },
  next: { uz: "Keyingi", ru: "Дальше", en: "Next" },
  finish: { uz: "Yakunlash", ru: "Завершить", en: "Finish" },
  mistEnd: {
    uz: (a, b) => `${b} tadan ${a} tasi tuzatildi.`,
    ru: (a, b) => `Исправлено ${a} из ${b}.`,
    en: (a, b) => `${a} of ${b} fixed.`,
  },
  toProfile: { uz: "Profilga qaytish", ru: "Вернуться в профиль", en: "Back to profile" },
  hwDone: { uz: "Bajardim", ru: "Выполнил(а)", en: "Done" },
  hwDoneOn: { uz: "Bajarildi ✓", ru: "Выполнено ✓", en: "Done ✓" },
  hwAsk: {
    uz: "Mustaqil masalalarni ishlab bo'lgach belgilang.",
    ru: "Отметьте, когда решите задачи для самостоятельной работы.",
    en: "Mark this when you have worked through the homework problems.",
  },
  parts: {
    nazariya: { uz: "Nazariya", ru: "Теория", en: "Theory" },
    masalalar: { uz: "Masalalar", ru: "Задачи", en: "Problems" },
    test: { uz: "Test", ru: "Тест", en: "Quiz" },
    mustaqil: { uz: "Mustaqil", ru: "Сам. работа", en: "Homework" },
  },
  privT: { uz: "Ma'lumotlaringiz", ru: "Ваши данные", en: "Your data" },
  privTxt: {
    uz: "Telegram ichida Mini App serverda faqat Telegram ismingiz, nickname (username) va ID'ingizni saqlaydi; ular siz bilan qayta aloqa uchun kerak. Bundan tashqari darslardagi progress, faol kunlar va o'qish vaqti saqlanadi — progressingiz boshqa qurilmada ham ko'rinishi va kursni yaxshilash uchun. Telefon raqam va boshqa ma'lumotlar olinmaydi.",
    ru: "Внутри Telegram Mini App хранит на сервере только ваше имя в Telegram, никнейм (username) и ID — они нужны, чтобы связаться с вами. Кроме того, сохраняются прогресс по урокам, дни активности и время занятий — чтобы прогресс был виден на других устройствах и чтобы улучшать курс. Номер телефона и другие данные не собираются.",
    en: "Inside Telegram, the Mini App stores on its server only your Telegram name, username and ID, which are needed to get back in touch with you. It also stores your lesson progress, active days and study time, so your progress shows on other devices and the course can be improved. Your phone number and other data are not collected.",
  },
  privDel: { uz: "Ma'lumotlarimni o'chirish", ru: "Удалить мои данные", en: "Delete my data" },
  privAsk: {
    uz: "Yana bir marta bosing — serverdagi ma'lumotlaringiz va progress o'chadi",
    ru: "Нажмите ещё раз — ваши данные на сервере и прогресс будут удалены",
    en: "Tap again — your data on the server and your progress will be erased",
  },
  privDone: {
    uz: "Ma'lumotlaringiz o'chirildi. Ilovadan foydalanishda davom etsangiz, yangi ma'lumotlar yana saqlanadi.",
    ru: "Ваши данные удалены. Если продолжите пользоваться приложением, новые данные снова будут сохраняться.",
    en: "Your data has been deleted. If you keep using the app, new data will be stored again.",
  },
  privErr: {
    uz: "O'chirib bo'lmadi — internetni tekshirib, qayta urinib ko'ring.",
    ru: "Не удалось удалить — проверьте интернет и попробуйте снова.",
    en: "Could not delete — check your connection and try again.",
  },
  admin: { uz: "📊 Admin panel", ru: "📊 Админ-панель", en: "📊 Admin panel" },
  synced: {
    uz: "Progress Telegram hisobingizga bog'langan — boshqa qurilmada ham ko'rinadi.",
    ru: "Прогресс привязан к вашему аккаунту Telegram — виден и на других устройствах.",
    en: "Progress is linked to your Telegram account and shows on your other devices.",
  },
  local: {
    uz: "Progress shu qurilmada saqlanadi.",
    ru: "Прогресс хранится на этом устройстве.",
    en: "Progress is stored on this device.",
  },
  vib: { uz: "Vibratsiya", ru: "Вибрация", en: "Vibration" },
  vibTxt: {
    uz: "Testda javob berganda telefon yengil titraydi.",
    ru: "Лёгкая вибрация при ответе в тесте.",
    en: "A light vibration when you answer a quiz question.",
  },
  reset: { uz: "Progressni tozalash", ru: "Сбросить прогресс", en: "Reset progress" },
  resetAsk: {
    uz: "Yana bir marta bosing — hammasi o'chadi",
    ru: "Нажмите ещё раз — всё будет удалено",
    en: "Tap again — everything will be erased",
  },
  qa: { uz: "Savollarim va javoblar", ru: "Мои вопросы и ответы", en: "My questions and replies" },
  qaTxt: {
    uz: "Darslar bo'yicha yozgan savol va fikrlaringiz hamda ularga berilgan javoblar.",
    ru: "Ваши вопросы и замечания по урокам и ответы на них.",
    en: "Your questions and comments on lessons, and the replies to them.",
  },
  qaNew: {
    uz: (n) => `${n} ta yangi javob`,
    ru: (n) => `Новых ответов: ${n}`,
    en: (n) => `${n} new ${n === 1 ? "reply" : "replies"}`,
  },
  qaWait: {
    uz: (n) => `${n} tasi javob kutmoqda`,
    ru: (n) => `Ожидают ответа: ${n}`,
    en: (n) => `${n} awaiting a reply`,
  },
  qaBtn: { uz: "📂 Mening izohlarim", ru: "📂 Мои комментарии", en: "📂 My comments" },
  nothing: { uz: "Hali boshlangan dars yo'q.", ru: "Пока нет начатых уроков.", en: "No lessons started yet." },
  wd: {
    uz: ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"],
    ru: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
    en: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
  },
};

const tf = (o, ...a) => {
  const v = o[L()] ?? o.uz;
  return typeof v === "function" ? v(...a) : v;
};
