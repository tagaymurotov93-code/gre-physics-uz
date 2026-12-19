/* Boshlang'ich sahifa: URL parametrlari va Telegram startapp havolalari. */

const qs = new URLSearchParams(location.search);
const state = qs.get("dars")
  ? { view: "lesson", id: qs.get("dars").toUpperCase(), tab: qs.get("bolim") || "nazariya", joy: qs.get("joy") || null }
  : { view: "home" };
// start_param: "B0-L01" | "B0_L01" | "B1-L11__masalalar__S05q3" | "izoh__142"
function parseStart(sp) {
  if (!sp) return null;
  const p = sp.split("__");
  if (p[0] === "izoh") return { izoh: p[1] };
  if (p[0] === "sinov") return { view: "sinov", sid: (p[1] || "S01").toUpperCase() }; // sinov testlari (sinov.js)
  if (p[0] === "admin") return { view: "admin" };
  if (p[0] === "sinf") return { view: "module", mod: "M10", sub: p[1] || null }; // «Sinflar bo'yicha»: sinf__9
  if (p[0] === "haqida") return { view: "guide" }; // "Mini App haqida"
  if (p[0] === "xatolar") return { view: "xatolar" }; // xatolar daftari (bot eslatmasidagi tugma)
  if (p[0] === "testlar") return p[1] ? { view: "ptest", tid: p[1].toUpperCase() } : { view: "tests" }; // GRE Practice Tests (testlar.js)
  return { view: "lesson", id: p[0].toUpperCase().replace(/_/g, "-"), tab: p[1] || "nazariya", joy: p[2] || null };
}

if (qs.get("izoh")) state.izoh = qs.get("izoh");
if (qs.get("sahifa") === "admin") state.view = "admin";
if (qs.get("sinf")) Object.assign(state, { view: "module", mod: "M10", sub: qs.get("sinf") });
if (qs.get("sahifa") === "haqida") state.view = "guide";
if (qs.get("sahifa") === "xatolar") state.view = "xatolar";
if (qs.get("sahifa") === "testlar") state.view = "tests";
if (qs.get("sinov")) Object.assign(state, { view: "sinov", sid: qs.get("sinov").toUpperCase() });
if (qs.get("test")) Object.assign(state, { view: "ptest", tid: qs.get("test").toUpperCase() });
