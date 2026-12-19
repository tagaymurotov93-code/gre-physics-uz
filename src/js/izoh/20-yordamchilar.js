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
  constructor(code, status) {
    super(code);
    this.code = code;
    this.status = status;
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
  if (!r.ok) throw new ApiErr(j.error || "server", r.status);
  return j;
}

const errText = (e) =>
  t(e.code === "rate" ? T.rate : e.code === "banned" ? T.banned : e.code === "auth" ? T.auth : T.err);
