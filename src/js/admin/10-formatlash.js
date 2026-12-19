/* Son, vaqt va nomlarni formatlash. */

const num = (n) => String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const pc = (a, b) => (b ? Math.round((100 * a) / b) + "%" : "—");
const dur = (s) => {
  const m = Math.round((s || 0) / 60);
  const hh = Math.floor(m / 60);
  return hh ? `${hh} soat ${m % 60} daq` : `${m} daq`;
};

const durS = (s) => {
  const m = Math.round((s || 0) / 60);
  return m >= 60 ? `${(m / 60).toFixed(m >= 600 ? 0 : 1)} s` : `${m} d`;
};

const dd = (d) => `${d.slice(8, 10)}.${d.slice(5, 7)}`;
const dt = (ms) =>
  ms
    ? new Intl.DateTimeFormat("ru-RU", {
        timeZone: "Asia/Tashkent",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(ms))
    : "—";
function ago(ms) {
  if (!ms) return "—";
  const m = Math.floor((Date.now() - ms) / 60000);
  if (m < 2) return "hozir";
  if (m < 60) return `${m} daq oldin`;
  const hh = Math.floor(m / 60);
  if (hh < 24) return `${hh} soat oldin`;
  const d = Math.floor(hh / 24);
  return d < 30 ? `${d} kun oldin` : dt(ms).slice(0, 10);
}

const src = (k) =>
  !k ? "To'g'ridan-to'g'ri" : k === "izoh" ? "Bot xabari (izoh javobi)" : k === "admin" ? "Admin havolasi" : k;
const TABN = { nazariya: "Nazariya", lugat: "Lug'at", masalalar: "Masalalar", test: "Test", mustaqil: "Mustaqil" };
const KIND = { savol: "❓", xato: "⚠️", taklif: "💡", boshqa: "💬" };
const STAT = { open: "javob kutmoqda", answered: "javob berildi", fixed: "tuzatildi", closed: "yopilgan" };
const title = (id) => {
  const L = G.progress && G.progress.info(id);
  return L ? uz(L.title) : "";
};
