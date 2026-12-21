/* Yordamchilar: initData, xesh, vaqt, toast, server so'rovi. */

const tg = () => G.tg() || (window.Telegram && window.Telegram.WebApp) || null;
const initData = () => {
  const w = tg();
  return (w && w.initData) || "";
};

const store = G.store;
const hash = (s) => {
  let h = 2166136261;
  for (const c of String(s)) {
    h ^= c.codePointAt(0);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
};

const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);
const fmtTime = (ms) => {
  try {
    return new Intl.DateTimeFormat(L() === "en" ? "en-GB" : "ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toLocaleString();
  }
};

let toastTimer;
function toast(msg, kind = "") {
  let el = $("#izToast");
  if (!el) {
    el = document.createElement("div");
    el.id = "izToast";
    el.className = "iz-toast";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.className = "iz-toast on " + kind;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.className = "iz-toast";
  }, 3200);
}

class ApiErr extends Error {
  constructor(code, status, wait) {
    super(code);
    this.code = code;
    this.status = status;
    this.wait = wait; // 429: keyingi xabargacha qolgan soniyalar
  }
}

async function api(path, body) {
  let r;
  try {
    r = await fetch(API + path, {
      method: body ? "POST" : "GET",
      headers: { "Content-Type": "application/json", "X-Init-Data": initData() },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiErr("network", 0);
  }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new ApiErr(j.error || "server", r.status, Number(j.wait) || 0);
  return j;
}

// kutish vaqti so'z bilan: «9 soat 12 daqiqadan» / «через 9 часов 12 минут» / «in 9 hours 12 minutes»
const ruN = (n, one, few, many) => {
  const a = n % 10,
    b = n % 100;
  return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
};
function waitText(sec) {
  const m = Math.max(1, Math.ceil(sec / 60)),
    hh = Math.floor(m / 60),
    mm = m % 60;
  const lang = L();
  if (lang === "ru") {
    const p = [];
    if (hh) p.push(`${hh} ${ruN(hh, "час", "часа", "часов")}`);
    if (mm) p.push(`${mm} ${ruN(mm, "минуту", "минуты", "минут")}`);
    return p.join(" ");
  }
  if (lang === "en") {
    const p = [];
    if (hh) p.push(`${hh} ${hh === 1 ? "hour" : "hours"}`);
    if (mm) p.push(`${mm} ${mm === 1 ? "minute" : "minutes"}`);
    return p.join(" ");
  }
  return hh ? `${hh} soat${mm ? ` ${mm} daqiqadan` : "dan"}` : `${mm} daqiqadan`;
}
const rateMsg = (e) => {
  if (!e.wait) return t(T.rate);
  const f = T.rateIn[L()] || T.rateIn.uz;
  return f(waitText(e.wait));
};

const errText = (e) =>
  e.code === "rate" ? rateMsg(e) : t(e.code === "banned" ? T.banned : e.code === "auth" ? T.auth : T.err);
