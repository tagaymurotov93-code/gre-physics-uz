/* Qurilma va server progressini birlashtirish.
 * izoh-server/src/60-progress.js dagi mergeEntry bilan bir xil mantiq — birini o'zgartirsangiz, ikkinchisini ham o'zgartiring. */

function mergeEntry(a, b) {
  if (!a) return b;
  if (!b) return a;
  const q = [];
  const n = Math.max((a.q || "").length, (b.q || "").length);
  const rank = (c) => (c === undefined || c === "-" ? 0 : c === "*" ? 1 : 2);
  for (let i = 0; i < n; i++) {
    const x = (a.q || "")[i],
      y = (b.q || "")[i];
    q.push(rank(x) >= rank(y) ? x || "-" : y);
  }
  const newer = (a.u || 0) >= (b.u || 0) ? a : b;
  const ax = a.rx || [],
    bx = b.rx || [];
  const rx = (ax.length > bx.length ? ax : bx).map((_, k) => (ax[k] | bx[k]) >>> 0);
  return {
    n: Math.max(a.n || 0, b.n || 0),
    s: (a.s | b.s) >>> 0,
    q: q.join(""),
    h: Math.max(a.h || 0, b.h || 0),
    r: (a.r | b.r) >>> 0,
    ...(rx.length ? { rx } : {}),
    j: { ...(newer === a ? b.j : a.j), ...(newer.j || {}) },
    u: Math.max(a.u || 0, b.u || 0),
  };
}

function mergeDoc(o) {
  if (!o || typeof o !== "object") return;
  Object.entries(o.L || {}).forEach(([id, e]) => {
    doc.L[id] = mergeEntry(doc.L[id], e);
  });
  doc.d = [...new Set([...(doc.d || []), ...(o.d || [])])].sort().slice(-400);
  if (o.last && (!doc.last || (o.last.u || 0) > (doc.last.u || 0))) doc.last = o.last;
  // «Saqlanganlar»: butun ro'yxat — qaysi qurilmada keyinroq o'zgargan bo'lsa, o'sha
  if (Array.isArray(o.f) && (o.fu || 0) > (doc.fu || 0)) {
    doc.f = o.f;
    doc.fu = o.fu;
  }
}
