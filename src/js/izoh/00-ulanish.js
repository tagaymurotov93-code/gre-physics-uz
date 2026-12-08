/* window.GRE va server manziliga ulanish. */

const G = window.GRE;
const API = String(window.IZOH_API || "").replace(/\/+$/, "");
if (!G || !API) return;

const BOT = window.IZOH_BOT || "https://t.me/GREPhysicsUz_bot/darslar";
const MAXLEN = 2000,
  QUOTE = 300;
const $ = (s, el = document) => el.querySelector(s);
const L = () => G.lang();
const t = (o) => (o && (o[L()] ?? o.uz)) || "";
const esc = G.esc;
