/* window.GRE ga ulanish va yordamchilar. */

const G = window.GRE;
if (!G) return;
const $ = (s, r = document) => r.querySelector(s);
const esc = G.esc,
  LET = "ABCD";
// K6-N1… — sinf nazorat testi (uz/ru), S01… — M9 sinov testi (faqat uz)
const isK = (id) => /^K\d/.test(id);
const lng = () => (G.lang() === "ru" ? "ru" : "uz");
const X = (o) => (o && typeof o === "object" ? (o[lng()] ?? o.uz) : o); // satr yoki {uz, ru}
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
