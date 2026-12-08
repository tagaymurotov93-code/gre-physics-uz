/* window.GRE ga ulanish va qisqa yordamchilar. */

const G = window.GRE;
if (!G) return;
const $ = (s, el = document) => el.querySelector(s);
const L = () => G.lang();
const t = (o) => (o && (o[L()] ?? o.uz)) || "";
const esc = G.esc;
