/* Hisoblash: dars foizi, umumiy ko'rsatkichlar, xatolar, «davom ettirish» joyi. */

let IDX = null,
  MODS = null;
async function meta() {
  if (!IDX) [IDX, MODS] = await Promise.all([G.getJSON("darslar/index.json"), G.getJSON("moduller.json")]);
  return { idx: IDX, M: MODS };
}

const info = (id) => (IDX || []).find((x) => x.id === id);
// dars tartibi: modul plan ro'yxati bo'yicha (faqat tayyor darslar)
function order() {
  if (!IDX || !MODS) return [];
  const ready = new Set(IDX.map((x) => x.id));
  const out = [];
  // faqat o'zbekcha modul (mono) oxirida: «keyingi dars» boshqa modullardan unga o'tib ketmasligi uchun
  // «Sinflar bo'yicha» (sinf) ham shunday — oxirida
  [
    ...MODS.modules.filter((m) => !m.mono && !m.sinf),
    ...MODS.modules.filter((m) => m.mono),
    ...MODS.modules.filter((m) => m.sinf),
  ].forEach((m) => {
    const plan =
      m.plan && m.plan.length ? m.plan.map((p) => p.id) : IDX.filter((x) => x.module === m.id).map((x) => x.id);
    plan.forEach((id) => {
      if (ready.has(id) && !out.includes(id)) out.push(id);
    });
  });
  IDX.forEach((x) => {
    if (!out.includes(x.id)) out.push(x.id);
  });
  return out;
}

function parts(id) {
  const e = doc.L[id],
    c = (info(id) || {}).counts || {};
  if (!e) return { nazariya: 0, masalalar: 0, test: 0, mustaqil: 0, frac: 0, any: false };
  const nS = c.solved || 15,
    nQ = c.quiz || (e.q || "").length || 15;
  const needS = Math.max(1, Math.ceil((nS * 2) / 3));
  const answered = [...(e.q || "")].filter((ch) => /[A-Ea-e+]/.test(ch)).length;
  const p = {
    nazariya: e.n >= 95 ? 1 : (e.n || 0) / 100,
    masalalar: Math.min(1, pop(e.s || 0) / needS),
    test: Math.min(1, answered / nQ),
    mustaqil: e.h ? 1 : 0,
  };
  p.frac = (p.nazariya + p.masalalar + p.test + p.mustaqil) / 4;
  p.any = p.frac > 0 || !!e.u;
  p.answered = answered;
  p.nQ = nQ;
  return p;
}

const pct = (x) => Math.round(100 * x);
function accOf(q) {
  let ok = 0,
    bad = 0;
  for (const ch of q || "") {
    if (/[A-E]/.test(ch)) ok++;
    else if (/[a-e]/.test(ch)) bad++;
  }
  return { ok, bad, n: ok + bad, p: ok + bad ? ok / (ok + bad) : null };
}

function totals() {
  // M9 — B1S ning o'zbekcha nusxasi: hisobga faqat foydalanuvchi uni boshlagan bo'lsa kiradi
  const monoOn = Object.keys(doc.L).some((id) => /^B1U-/.test(id));
  const sinfOn = Object.keys(doc.L).some((id) => /^K\d/.test(id)); // M10 ham faqat boshlangan bo'lsa
  const ids = order().filter((id) => (monoOn || !/^B1U-/.test(id)) && (sinfOn || !/^K\d/.test(id)));
  let done = 0,
    started = 0,
    ok = 0,
    bad = 0;
  ids.forEach((id) => {
    const p = parts(id);
    if (p.frac >= 1) done++;
    else if (p.any) started++;
    const a = accOf((doc.L[id] || {}).q);
    ok += a.ok;
    bad += a.bad;
  });
  const d30 = new Set(doc.d.filter((d) => d >= day(now() - 29 * 864e5))).size;
  return { ready: ids.length, done, started, ok, bad, acc: ok + bad ? ok / (ok + bad) : null, d30 };
}

// Xatolar daftarida tuzatilgan savollar: 1–32-savol — r (32 bit), 33-savoldan — rx massivi (har biri 32 bit)
const isFixed = (e, i) => ((i < 32 ? e.r : (e.rx || [])[(i >>> 5) - 1]) >>> (i & 31)) & 1;
function setFixed(e, i) {
  const bit = 1 << (i & 31);
  if (i < 32) {
    e.r = (e.r | bit) >>> 0;
    return;
  }
  const k = (i >>> 5) - 1;
  e.rx = e.rx || [];
  while (e.rx.length <= k) e.rx.push(0);
  e.rx[k] = (e.rx[k] | bit) >>> 0;
}

function mistakes() {
  const out = [];
  order().forEach((id) => {
    const e = doc.L[id];
    if (!e) return;
    [...(e.q || "")].forEach((ch, i) => {
      if (/[a-e]/.test(ch) && !isFixed(e, i)) out.push({ id, i });
    });
  });
  return out;
}

function resumeTarget() {
  const ids = order();
  const last = doc.last && info(doc.last.id) ? doc.last : null;
  if (last && parts(last.id).frac < 1) {
    const p = parts(last.id);
    // tugallanmagan birinchi bo'limga emas — oxirgi ochilgan bo'limga qaytaramiz
    const tab =
      last.tab && last.tab !== "lugat"
        ? last.tab
        : ["nazariya", "masalalar", "test", "mustaqil"].find((k) => p[k] < 1) || "nazariya";
    return {
      id: last.id,
      tab,
      joy: tab === "test" ? null : ((doc.L[last.id] || {}).j || {})[tab] || null,
      kind: "cont",
    };
  }
  // oxirgi dars tugagan (yoki hech narsa yo'q) — tartib bo'yicha birinchi tugallanmagan dars
  const startFrom = last ? ids.indexOf(last.id) + 1 : 0;
  const nxt = ids.slice(startFrom).find((id) => parts(id).frac < 1) || ids.find((id) => parts(id).frac < 1);
  if (!nxt) return null;
  return { id: nxt, tab: "nazariya", joy: null, kind: last ? "next" : "start" };
}

function goResume(r) {
  G.go({ view: "lesson", id: r.id, tab: r.tab, joy: r.joy, mod: (info(r.id) || {}).module });
}
