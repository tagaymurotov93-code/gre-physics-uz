/* window.GRE ga ulanish, matnlar, server so'rovi. */

const G = window.GRE;
if (!G) return;
const $ = (s, el = document) => el.querySelector(s);
const esc = G.esc;
const API = () => String(window.PROGRESS_API || "").replace(/\/+$/, "");
const tgw = () => G.tg() || (window.Telegram && window.Telegram.WebApp);
const initData = () => {
  const w = tgw();
  return (w && w.initData) || "";
};

const t = (o) => (o && (o[G.lang()] ?? o.uz)) || "";
const T = {
  title: { uz: "Xabar", ru: "Сообщение", en: "Message" },
  photo: {
    uz: "📷 Rasm/fayl bilan to'liq xabar bot chatida.",
    ru: "📷 Полное сообщение с фото/файлом — в чате бота.",
    en: "📷 The full message with the photo/file is in the bot chat.",
  },
  rateQ: { uz: "Baholang:", ru: "Оцените:", en: "Rate:" },
  ph: { uz: "Javobingiz yoki taklifingiz…", ru: "Ваш ответ или предложение…", en: "Your reply or suggestion…" },
  send: { uz: "Yuborish", ru: "Отправить", en: "Send" },
  close: { uz: "Yopish", ru: "Закрыть", en: "Close" },
  thanks: {
    uz: "✅ Rahmat! Javobingiz yetkazildi.",
    ru: "✅ Спасибо! Ваш ответ доставлен.",
    en: "✅ Thank you! Your reply has been delivered.",
  },
  rated: {
    uz: "Rahmat! Bahoingiz saqlandi.",
    ru: "Спасибо! Оценка сохранена.",
    en: "Thank you! Your rating has been saved.",
  },
  err: {
    uz: "Yuborib bo'lmadi — internetni tekshirib, qayta urinib ko'ring.",
    ru: "Не удалось отправить — проверьте интернет и попробуйте снова.",
    en: "Could not send — check your connection and try again.",
  },
  waT: { uz: "🔔 Javoblar va yangiliklar", ru: "🔔 Ответы и новости", en: "🔔 Replies and news" },
  waTxt: {
    uz: "Savollaringizga javoblar, yangi darslar va so'rovnomalarni bot orqali olishni xohlaysizmi? Telegram ruxsat so'raydi.",
    ru: "Хотите получать ответы на вопросы, новые уроки и опросы через бота? Telegram попросит разрешение.",
    en: "Would you like to get replies to your questions, new lessons and surveys from the bot? Telegram will ask for permission.",
  },
  waYes: { uz: "Ha, ruxsat beraman", ru: "Да, разрешаю", en: "Yes, allow" },
  waNo: { uz: "Keyinroq", ru: "Позже", en: "Later" },
  waOk: {
    uz: "✅ Rahmat! Endi javoblar bot chatiga keladi.",
    ru: "✅ Спасибо! Теперь ответы будут приходить в чат бота.",
    en: "✅ Thank you! Replies will now come to the bot chat.",
  },
};

async function api(path, body) {
  const r = await fetch(API() + path, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json", "X-Init-Data": initData() },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw new Error("http " + r.status);
  return r.json();
}

// matn: HTML ekranlash, havolalar, qator ko'chishi
const fmt = (s) =>
  esc(s || "")
    .replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)»"'])/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')
    .replace(/(^|\s)@([A-Za-z0-9_]{4,32})/g, '$1<a href="https://t.me/$2" target="_blank" rel="noopener">@$2</a>')
    .replace(/\n/g, "<br>");
