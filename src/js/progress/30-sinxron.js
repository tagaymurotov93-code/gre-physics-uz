// Server bilan sinxronlash (ixtiyoriy)
// Worker API (izoh-server/src/60-progress.js):
//   GET  /api/progress            -> { doc }       (sarlavha X-Init-Data — Telegram initData, izoh tizimidagidek)
//   POST /api/progress            <- { L: {id: entry}, last, d }   (faqat o'zgargan darslar)
//   POST /api/progress/reset
//   POST /api/men/eslatma          <- { on, lang }  (xatolar daftari haftalik eslatmasi; holati GET /api/progress da remind)
let goneNote = false; // «Ma'lumotlarimni o'chirish» muvaffaqiyatli — bosh sahifada bir marta xabar (80-profil.js, 50-bosh-sahifa.js)
const Sync = (() => {
  const API = String(window.PROGRESS_API || "").replace(/\/+$/, "");
  const initData = () => {
    const w = G.tg() || (window.Telegram && window.Telegram.WebApp);
    return (w && w.initData) || "";
  };
  let off = false,
    timer = null,
    busy = false,
    pulled = false,
    // «Ma'lumotlarimni o'chirish» bosildi: shu seans oxirigacha serverga hech narsa yuborilmaydi (aks holda ilova yopilganda
    // pagehide/visibilitychange push'i users qatorini ism-username bilan qayta yaratardi). Ilova qayta ochilganda — odatdagidek.
    gone = false;
  // faol o'qish vaqti: sahifa ko'rinib turgan va oxirgi 2 daqiqada teginish/aylantirish bo'lgan har 15 s hisoblanadi
  const SK = "pgsec";
  let secs = Number(G.store.get(SK, 0)) || 0,
    lastAct = Date.now(),
    lastPush = Date.now();
  ["pointerdown", "touchstart", "scroll", "keydown", "wheel"].forEach((ev) =>
    window.addEventListener(
      ev,
      () => {
        lastAct = Date.now();
      },
      { passive: true, capture: true },
    ),
  );
  setInterval(() => {
    if (gone || document.visibilityState !== "visible" || Date.now() - lastAct > 120000) return;
    secs += 15;
    G.store.set(SK, secs);
    if (secs >= 60 && Date.now() - lastPush > 180000) push(); // uzoq o'qishda ham 3 daqiqada bir yuboriladi
  }, 15000);
  const on = () => !!API && !off && !gone && !!initData();
  async function req(path, body, keepalive, raw) {
    const r = await fetch(API + path, {
      method: body ? "POST" : "GET",
      keepalive: !!keepalive,
      headers: { "Content-Type": "application/json", "X-Init-Data": initData() },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (raw) return r;
    if (r.status === 404 || r.status === 401 || r.status === 403) {
      off = true;
      throw new Error("off");
    }
    if (!r.ok) throw new Error("http " + r.status);
    return r.json();
  }
  async function pull() {
    if (!on() || pulled) return;
    try {
      const j = await req("/api/progress");
      pulled = true;
      if (j && j.admin && !G.isAdmin) {
        G.isAdmin = true;
        G.emit("admin");
      }
      if (j && "remind" in j) remind = j.remind ? 1 : 0;
      if (j && j.doc) {
        if ((doc.fu || 0) > (j.doc.fu || 0)) favDirty = true; // qurilmadagi ro'yxat yangiroq — serverga
        mergeDoc(j.doc);
        flushLocal();
        redraw();
      }
      // serverda yo'q, lekin qurilmada bor narsalarni yuborish (birinchi ulanish)
      Object.keys(doc.L).forEach((id) => dirty.add(id));
      metaDirty = true;
      push();
    } catch {
      /* keyin */
    }
  }
  async function push(keepalive) {
    if (!on() || busy || !pulled || (!dirty.size && !metaDirty && !favDirty && secs < 15)) return;
    const ids = [...dirty];
    dirty.clear();
    const meta = metaDirty;
    metaDirty = false;
    const s = Math.min(secs, 1800);
    const L = Object.fromEntries(ids.map((id) => [id, doc.L[id]]).filter((x) => x[1]));
    // dars foizi va tugatilgan qismlar (admin statistikasi uchun; hisob Mini App'dagi bilan bir xil)
    const m = {};
    if (IDX)
      Object.keys(L).forEach((id) => {
        const p = parts(id);
        m[id] = {
          f: pct(p.frac),
          p: (p.nazariya >= 1 ? 1 : 0) | (p.masalalar >= 1 ? 2 : 0) | (p.test >= 1 ? 4 : 0) | (p.mustaqil >= 1 ? 8 : 0),
        };
      });
    const body = { L, m, last: doc.last, d: doc.d.slice(-120), u: doc.u, s };
    const fav = favDirty;
    if (fav) {
      body.f = doc.f || [];
      body.fu = doc.fu || 0;
      favDirty = false;
    }
    busy = true;
    lastPush = Date.now();
    try {
      await req("/api/progress", body, keepalive);
      secs = Math.max(0, secs - s);
      G.store.set(SK, secs);
    } catch {
      ids.forEach((id) => dirty.add(id));
      metaDirty = metaDirty || meta;
      favDirty = favDirty || fav;
    } finally {
      busy = false;
    }
  }
  function schedule() {
    if (!on()) return;
    clearTimeout(timer);
    timer = setTimeout(() => push(), 4000);
  }
  async function reset() {
    if (on()) {
      try {
        await req("/api/progress/reset", {});
      } catch {}
    }
  }
  // serverdagi barcha shaxsiy ma'lumotni o'chirish; true — o'chirildi (yoki server ulanmagan, o'chiradigan narsa yo'q)
  async function forget() {
    if (!API || !initData()) return true;
    gone = true; // avval to'xtatamiz — o'chirish paytida yangi push ketmasin
    clearTimeout(timer);
    for (let i = 0; busy && i < 50; i++) await new Promise((r) => setTimeout(r, 100)); // yo'ldagi push serverga yetib olsin
    try {
      const r = await req("/api/men/ochirish", {}, false, true);
      if (!r.ok) throw new Error("http " + r.status);
      secs = 0;
      G.store.set(SK, 0);
      remind = null; // eslatma yozuvi ham o'chdi — Profil'da tugma ko'rinmaydi
      return true;
    } catch {
      gone = false;
      return false;
    }
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      flushLocal();
      push(true);
    }
  });
  window.addEventListener("pagehide", () => {
    flushLocal();
    push(true);
  });
  // xatolar daftari eslatmasi: null — hali noma'lum (server javob bermagan), 0/1 — o'chiq/yoqiq
  let remind = null;
  async function remindSet(v) {
    const j = await req("/api/men/eslatma", { on: v ? 1 : 0, lang: L() });
    remind = j && j.on ? 1 : 0;
    return j;
  }
  return {
    pull,
    push,
    schedule,
    reset,
    forget,
    on,
    enabled: () => !!API && !!initData(),
    gone: () => gone,
    remind: () => remind,
    remindSet,
  };
})();
