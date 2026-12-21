/* Interfeys matnlari va joy nomlari. */

const T = {
  fikr: { uz: "Fikr", ru: "Отзыв", en: "Comment" },
  hint: {
    uz: "Izoh yozmoqchi bo'lgan joyni bosing",
    ru: "Нажмите на место, к которому хотите оставить комментарий",
    en: "Tap the place you want to comment on",
  },
  whole: { uz: "Butun bo'lim haqida", ru: "О всём разделе", en: "About the whole section" },
  cancel: { uz: "Bekor qilish", ru: "Отмена", en: "Cancel" },
  mine: { uz: "Mening izohlarim", ru: "Мои комментарии", en: "My comments" },
  selBtn: { uz: "Izoh yozish", ru: "Комментировать", en: "Comment" },
  kinds: {
    savol: { i: "❓", uz: "Savol", ru: "Вопрос", en: "Question" },
    xato: { i: "⚠️", uz: "Xato", ru: "Ошибка", en: "Error" },
    taklif: { i: "💡", uz: "Taklif", ru: "Предложение", en: "Suggestion" },
    boshqa: { i: "💬", uz: "Boshqa", ru: "Другое", en: "Other" },
  },
  ph: {
    uz: "Savolingiz yoki fikringizni yozing…",
    ru: "Напишите вопрос или замечание…",
    en: "Write your question or remark…",
  },
  send: { uz: "Yuborish", ru: "Отправить", en: "Send" },
  sending: { uz: "Yuborilmoqda…", ru: "Отправка…", en: "Sending…" },
  sent: {
    uz: "Yuborildi. Javob kelganda bot xabar beradi.",
    ru: "Отправлено. Когда придёт ответ, бот сообщит.",
    en: "Sent. The bot will notify you when there's a reply.",
  },
  empty: { uz: "Izoh matnini yozing", ru: "Введите текст комментария", en: "Enter your comment" },
  err: {
    uz: "Yuborib bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.",
    ru: "Не удалось отправить. Проверьте интернет и попробуйте снова.",
    en: "Couldn't send. Check your connection and try again.",
  },
  // server cheklovi (izoh-server 30-auth.js): o'quvchiga son aytilmaydi, faqat qancha kutish kerakligi
  rate: {
    uz: "Izohni birozdan keyin yuboring.",
    ru: "Отправьте комментарий немного позже.",
    en: "Please send your comment a little later.",
  },
  rateIn: {
    uz: (d) => `Izohni ${d} keyin yuboring.`,
    ru: (d) => `Отправьте комментарий через ${d}.`,
    en: (d) => `Please send your comment in ${d}.`,
  },
  banned: {
    uz: "Izoh yozish imkoniyati cheklangan.",
    ru: "Возможность комментировать ограничена.",
    en: "Commenting is restricted for your account.",
  },
  auth: {
    uz: "Sessiya eskirgan. Mini App'ni yopib, qayta oching.",
    ru: "Сессия устарела. Закройте и снова откройте Mini App.",
    en: "Session expired. Close and reopen the Mini App.",
  },
  needTg: {
    uz: "Izoh yozish uchun darsni Telegram'da, @GREPhysicsUz_bot orqali oching.",
    ru: "Чтобы комментировать, откройте урок в Telegram через @GREPhysicsUz_bot.",
    en: "To comment, open the lesson in Telegram via @GREPhysicsUz_bot.",
  },
  openTg: { uz: "Telegram'da ochish", ru: "Открыть в Telegram", en: "Open in Telegram" },
  loadErr: { uz: "Izohlarni yuklab bo'lmadi.", ru: "Не удалось загрузить комментарии.", en: "Couldn't load comments." },
  none: {
    uz: "Hali izoh yozmagansiz. Dars ichida 💬 Fikr tugmasini bosing.",
    ru: "Комментариев пока нет. Нажмите 💬 Отзыв внутри урока.",
    en: "No comments yet. Tap 💬 Comment inside a lesson.",
  },
  more: { uz: "Yana yuklash", ru: "Загрузить ещё", en: "Load more" },
  show: { uz: "Joyini ko'rsatish", ru: "Показать место", en: "Show place" },
  reply: { uz: "Javob yozish", ru: "Ответить", en: "Reply" },
  replyPh: { uz: "Javobingizni yozing…", ru: "Напишите ответ…", en: "Write your reply…" },
  you: { uz: "Siz", ru: "Вы", en: "You" },
  admin: { uz: "Muallif", ru: "Автор", en: "Author" },
  isNew: { uz: "yangi javob", ru: "новый ответ", en: "new reply" },
  changed: {
    uz: "Bu joy izoh yozilganidan keyin o'zgartirilgan.",
    ru: "Это место изменено после комментария.",
    en: "This place was changed after the comment.",
  },
  gone: {
    uz: "Bu joy darsda topilmadi (dars yangilangan bo'lishi mumkin).",
    ru: "Место не найдено в уроке (возможно, урок обновлён).",
    en: "This place wasn't found (the lesson may have been updated).",
  },
  fixedMsg: {
    uz: "✅ Ko'rsatgan joyingiz tuzatildi. Rahmat!",
    ru: "✅ Отмеченное вами место исправлено. Спасибо!",
    en: "✅ The place you pointed out has been fixed. Thank you!",
  },
  closedMsg: { uz: "Izoh yopildi.", ru: "Комментарий закрыт.", en: "The comment was closed." },
  status: {
    open: { uz: "Javob kutilmoqda", ru: "Ожидает ответа", en: "Awaiting reply" },
    answered: { uz: "Javob berildi", ru: "Есть ответ", en: "Answered" },
    fixed: { uz: "Tuzatildi", ru: "Исправлено", en: "Fixed" },
    closed: { uz: "Yopilgan", ru: "Закрыто", en: "Closed" },
  },
  close: { uz: "Yopish", ru: "Закрыть", en: "Close" },
  // joy nomlari (o'quvchi tilida ko'rsatiladi; admin uchun har doim o'zbekcha yuboriladi)
  tabs: {
    nazariya: { uz: "Nazariya", ru: "Теория", en: "Theory" },
    lugat: { uz: "Lug'at", ru: "Словарь", en: "Glossary" },
    masalalar: { uz: "Masalalar", ru: "Задачи", en: "Problems" },
    test: { uz: "Test", ru: "Тест", en: "Quiz" },
    mustaqil: { uz: "Mustaqil", ru: "Сам. работа", en: "Homework" },
  },
  k: {
    heading: { uz: "sarlavha", ru: "заголовок", en: "heading" },
    para: { uz: "paragraf", ru: "абзац", en: "paragraph" },
    formula: { uz: "formula", ru: "формула", en: "formula" },
    item: { uz: "ro'yxat bandi", ru: "пункт списка", en: "list item" },
    row: { uz: "jadval qatori", ru: "строка таблицы", en: "table row" },
    note: { uz: "izoh", ru: "примечание", en: "note" },
    term: { uz: "atama", ru: "термин", en: "term" },
    st: { uz: "shart", ru: "условие", en: "statement" },
    fig: { uz: "chizma", ru: "чертёж", en: "figure" },
    ans: { uz: "javob", ru: "ответ", en: "answer" },
    whole: { uz: "butun bo'lim", ru: "весь раздел", en: "whole section" },
    card: { uz: "umumiy", ru: "в целом", en: "overall" },
    step: { uz: (n) => `${n}-qadam`, ru: (n) => `шаг ${n}`, en: (n) => `step ${n}` },
    opt: { uz: (x) => `${x} variant`, ru: (x) => `вариант ${x}`, en: (x) => `option ${x}` },
    dis: { uz: (x) => `${x} variant tahlili`, ru: (x) => `разбор варианта ${x}`, en: (x) => `analysis of option ${x}` },
    figN: { uz: (n) => `${n}-rasm`, ru: (n) => `рис. ${n}`, en: (n) => `Fig. ${n}` },
  },
};

const kk = (k, lang, ...a) => {
  const v = T.k[k][lang] ?? T.k[k].uz;
  return typeof v === "function" ? v(...a) : v;
};
