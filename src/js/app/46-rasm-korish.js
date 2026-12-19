/* Rasmni kattalashtirib ko'rish oynasi — barcha rasmlar uchun (darslar, imtihon, xatolar daftari, sinov, GRE testlari).
   Imkoniyatlar: ikki barmoq / ikki marta bosish / g'ildirak bilan kattalashtirish (4× gacha) va surish; ⟳ — 90° burish;
   ‹ › yoki chapga-o'ngga surish — sahifadagi boshqa rasmlar; pastga surish, ✕, fon, Esc yoki Telegram «orqaga» — yopish.
   HD nusxa (darslar/<ID>/figures/hd/, tools/hd_rasmlar.py) faqat HD_LESSONS darslarida, rasm ochilganda yuklanadi;
   boshqa darslarda oddiy rasm kattalashtiriladi (HD so'rovi yuborilmaydi). */

// HD nusxasi bor darslar (sinov): K10-L00 — hamma rasmlar, K10-L01 — 1, 3, 5, 7-rasmlar (qolganlari oddiy)
const HD_LESSONS = ["K10-L00", "K10-L01"];
const hdSrc = (src) => {
  const m = /darslar\/([^/]+)\/figures\/[^/?]+\.png/.exec(src || "");
  return m && HD_LESSONS.includes(m[1]) ? src.replace("/figures/", "/figures/hd/") : null;
};
let zvClose = null; // oyna ochiq bo'lsa — uni yopuvchi funksiya (goBack shuni chaqiradi)

function zvCaption(img) {
  if (img.closest("figure")) return img.alt || "";
  const k = /-([SQH])(\d+)$/.exec(img.alt || "");
  return k ? `${t(T.zvKind[k[1]])} ${k[1]}${k[2]}` : img.alt || "";
}

function openViewer(img, root) {
  if (zvClose) zvClose();
  const list = [...root.querySelectorAll("img")].filter((x) => x.offsetParent !== null);
  if (!list.includes(img)) list.unshift(img);
  let cur = list.indexOf(img);
  const ov = document.createElement("div");
  ov.className = "zv";
  ov.setAttribute("role", "dialog");
  ov.setAttribute("aria-modal", "true");
  ov.innerHTML = `<div class="zv-stage"><img class="zv-img" alt="" draggable="false"></div>
    <div class="zv-top"><span class="zv-n"></span><span class="zv-sp"></span>
      <button class="zv-b zv-rot" type="button" aria-label="${esc(t(T.zvRot))}" title="${esc(t(T.zvRot))}">⟳</button>
      <button class="zv-b zv-x" type="button" aria-label="${esc(t(T.zvClose))}" title="${esc(t(T.zvClose))}">✕</button></div>
    <button class="zv-nav zv-prev" type="button" aria-label="${esc(t(T.prevLesson))}">‹</button>
    <button class="zv-nav zv-next" type="button" aria-label="${esc(t(T.nextLesson))}">›</button>
    <div class="zv-cap"></div><div class="zv-hint" hidden>${esc(t(T.zvHint))}</div>`;
  document.body.appendChild(ov);
  document.documentElement.classList.add("zv-open");
  const stage = $(".zv-stage", ov),
    zi = $(".zv-img", ov),
    cap = $(".zv-cap", ov),
    rotB = $(".zv-rot", ov);
  let s = 1,
    tx = 0,
    ty = 0,
    rot = 0,
    a = 16 / 9,
    w = 0,
    h = 0;

  // Telegram: rasm ochiq turganda pastga surish Mini App'ni yig'ib qo'ymasin
  let swipesWere = null;
  try {
    if (tg && tg.isVersionAtLeast && tg.isVersionAtLeast("7.7")) {
      swipesWere = tg.isVerticalSwipesEnabled;
      tg.disableVerticalSwipes();
    }
  } catch {}

  const box = () => {
    const r = stage.getBoundingClientRect();
    return { W: r.width, H: r.height, r };
  };
  const clampT = () => {
    const { W, H } = box();
    const ew = (rot ? h : w) * s,
      eh = (rot ? w : h) * s;
    const mx = Math.max(0, (ew - W) / 2),
      my = Math.max(0, (eh - H) / 2);
    tx = Math.min(mx, Math.max(-mx, tx));
    ty = Math.min(my, Math.max(-my, ty));
  };
  const paint = (anim) => {
    zi.classList.toggle("anim", !!anim);
    zi.style.transform = `translate(-50%,-50%) translate(${tx}px,${ty}px) rotate(${rot}deg) scale(${s})`;
  };
  const layout = () => {
    stage.style.bottom = cap.offsetHeight + "px";
    const { W, H } = box();
    const fw = rot ? H : W,
      fh = rot ? W : H; // burilganda rasm eni ekran balandligi bo'ylab yotadi
    w = Math.min(fw, fh * a);
    h = w / a;
    zi.style.width = w + "px";
    zi.style.height = h + "px";
    clampT();
    paint(false);
  };
  const zoomAt = (ns, px, py, anim) => {
    ns = Math.min(4, Math.max(1, ns));
    tx = px - ((px - tx) * ns) / s;
    ty = py - ((py - ty) * ns) / s;
    s = ns;
    if (s === 1) tx = ty = 0;
    clampT();
    paint(anim);
  };
  const reset = (anim) => {
    s = 1;
    tx = ty = 0;
    paint(anim);
  };

  const show = (i) => {
    cur = i;
    const src = list[i];
    reset(false);
    zi.style.opacity = "";
    cap.textContent = zvCaption(src);
    $(".zv-n", ov).textContent = list.length > 1 ? `${i + 1} / ${list.length}` : "";
    $(".zv-prev", ov).hidden = i === 0;
    $(".zv-next", ov).hidden = i === list.length - 1;
    const fit = () => {
      if (src.naturalWidth) a = src.naturalWidth / src.naturalHeight;
      layout();
      // keng rasm va tik ekran — burish tugmasini ajratib ko'rsatish
      rotB.classList.toggle("hint", !rot && a > 1.2 && innerHeight > innerWidth * 1.2);
    };
    zi.src = src.src;
    if (src.complete && src.naturalWidth) fit();
    else src.addEventListener("load", fit, { once: true }), (zi.onload = fit);
    const hd = hdSrc(src.src);
    if (hd) {
      const pre = new Image();
      pre.onload = () => {
        if (cur === i && zvClose) zi.src = hd;
      };
      pre.src = hd;
    }
  };
  const go = (d) => {
    const j = cur + d;
    if (j >= 0 && j < list.length) show(j);
    else paint(true);
  };

  // ---- barmoq / sichqoncha ----
  const P = new Map();
  let g = null,
    lastTap = 0,
    tapTimer = 0;
  const loc = (e) => {
    const { r } = box();
    return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 };
  };
  const onDown = (e) => {
    if (e.target.closest("button")) return;
    $(".zv-hint", ov).classList.add("off");
    ov.setPointerCapture && ov.setPointerCapture(e.pointerId);
    P.set(e.pointerId, loc(e));
    const pts = [...P.values()];
    if (pts.length === 2) {
      const [p, q] = pts;
      g = {
        pinch: true,
        d0: Math.hypot(p.x - q.x, p.y - q.y) || 1,
        s0: s,
        m0: { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 },
        t0: { x: tx, y: ty },
      };
    } else if (pts.length === 1) g = { p0: pts[0], t0: { x: tx, y: ty }, moved: false, at: Date.now(), onImg: e.target === zi };
  };
  const onMove = (e) => {
    if (!P.has(e.pointerId) || !g) return;
    P.set(e.pointerId, loc(e));
    const pts = [...P.values()];
    if (g.pinch && pts.length >= 2) {
      const [p, q] = pts;
      const ns = Math.min(4, Math.max(0.8, (g.s0 * Math.hypot(p.x - q.x, p.y - q.y)) / g.d0));
      const m = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
      tx = m.x - ((g.m0.x - g.t0.x) * ns) / g.s0;
      ty = m.y - ((g.m0.y - g.t0.y) * ns) / g.s0;
      s = ns;
      paint(false);
      return;
    }
    if (g.pinch) return;
    const dx = pts[0].x - g.p0.x,
      dy = pts[0].y - g.p0.y;
    if (Math.hypot(dx, dy) > 8) g.moved = true;
    if (!g.moved) return;
    if (s > 1.01) {
      tx = g.t0.x + dx;
      ty = g.t0.y + dy;
      clampT();
      paint(false);
    } else {
      // kattalashtirilmagan: chapga-o'ngga — boshqa rasm, pastga — yopish
      g.swipe = Math.abs(dx) > Math.abs(dy) ? "x" : dy > 0 ? "y" : null;
      tx = g.swipe === "x" ? dx : 0;
      ty = g.swipe === "y" ? dy : 0;
      zi.style.opacity = g.swipe === "y" ? String(Math.max(0.3, 1 - dy / 400)) : "";
      paint(false);
    }
  };
  const onUp = (e) => {
    if (!P.has(e.pointerId)) return;
    const p = P.get(e.pointerId);
    P.delete(e.pointerId);
    if (!g) return;
    if (g.pinch) {
      if (P.size === 0) {
        if (s < 1.02) reset(true);
        else {
          clampT();
          paint(true);
        }
        g = null;
      } else g = { p0: [...P.values()][0], t0: { x: tx, y: ty }, moved: true };
      return;
    }
    const st = g;
    g = null;
    if (st.moved) {
      if (s <= 1.01 && st.swipe === "x" && Math.abs(tx) > 60) return go(tx < 0 ? 1 : -1);
      if (s <= 1.01 && st.swipe === "y" && ty > 90) return close();
      if (s <= 1.01) {
        zi.style.opacity = "";
        reset(true);
      }
      return;
    }
    // bosish: ikki marta — kattalashtirish/qaytarish; bir marta — fonda yopish, rasmda panellarni yashirish
    const now = Date.now();
    if (now - lastTap < 300) {
      clearTimeout(tapTimer);
      lastTap = 0;
      if (s > 1.01) reset(true);
      else zoomAt(2.5, p.x, p.y, true);
      return;
    }
    lastTap = now;
    tapTimer = setTimeout(() => {
      if (st.onImg || s > 1.01) ov.classList.toggle("bare");
      else close();
    }, 280);
  };
  ov.addEventListener("pointerdown", onDown);
  ov.addEventListener("pointermove", onMove);
  ov.addEventListener("pointerup", onUp);
  ov.addEventListener("pointercancel", onUp);
  ov.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const p = loc(e);
      zoomAt(s * Math.exp(-e.deltaY * 0.0015), p.x, p.y, false);
    },
    { passive: false },
  );
  $(".zv-x", ov).addEventListener("click", () => close());
  $(".zv-prev", ov).addEventListener("click", () => go(-1));
  $(".zv-next", ov).addEventListener("click", () => go(1));
  rotB.addEventListener("click", () => {
    rot = rot ? 0 : 90;
    rotB.classList.remove("hint");
    rotB.classList.toggle("on", !!rot);
    s = 1;
    tx = ty = 0;
    zi.classList.add("anim");
    layout();
    paint(true);
  });
  const onKey = (e) => {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === "ArrowRight") go(1);
    else if (e.key === "r" || e.key === "R") rotB.click();
  };
  const onResize = () => layout();
  document.addEventListener("keydown", onKey);
  addEventListener("resize", onResize);

  function close() {
    if (!zvClose) return true;
    zvClose = null;
    clearTimeout(tapTimer);
    document.removeEventListener("keydown", onKey);
    removeEventListener("resize", onResize);
    document.documentElement.classList.remove("zv-open");
    try {
      if (swipesWere) tg.enableVerticalSwipes();
    } catch {}
    ov.remove();
    return true;
  }
  zvClose = close;
  // birinchi uch marta: qisqa ko'rsatma
  const n = store.get("zvHint", 0);
  if (n < 3) {
    store.set("zvHint", n + 1);
    const hn = $(".zv-hint", ov);
    hn.hidden = false;
    setTimeout(() => hn.classList.add("off"), 3500);
  }
  show(cur);
}
