/* window.GRE ga ulanish, panel holati (A), server so'rovi. */

const G = window.GRE;
if (!G) return;
const $ = (s, el = document) => el.querySelector(s);
const esc = G.esc;
const API = () => String(window.PROGRESS_API || window.IZOH_API || "").replace(/\/+$/, "");
const initData = () => {
  const w = G.tg() || (window.Telegram && window.Telegram.WebApp);
  return (w && w.initData) || "";
};

const uz = (o) => (o && (o.uz || o.en)) || "";

const A = {
  tab: "umumiy",
  kun: 30,
  user: null,
  bc: null,
  lesson: null,
  q: "",
  sort: "oxirgi",
  qsort: "tartib",
  lsort: "tartib",
};

const cache = new Map();
async function api(path, fresh) {
  if (!fresh && cache.has(path)) return cache.get(path);
  const r = await fetch(API() + path, { headers: { "X-Init-Data": initData() } });
  if (r.status === 403 || r.status === 401) throw new Error("ruxsat");
  if (!r.ok) throw new Error("http " + r.status);
  const j = await r.json();
  cache.set(path, j);
  return j;
}
