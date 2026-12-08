/* Yangi javoblarni tekshirish va G.izoh interfeysi (progress.js ishlatadi). */

let lastCheck = 0;
async function refresh(force) {
  if (!initData()) return;
  if (!force && (!store.get("izoh:open", false) || Date.now() - lastCheck < 60000)) return;
  lastCheck = Date.now();
  try {
    const r = await api("/api/holat");
    setBadge(r.unread || 0);
    store.set("izoh:open", (r.unread || 0) + (r.open || 0) > 0);
    store.set("izoh:holat", { unread: r.unread || 0, open: r.open || 0 });
    return r;
  } catch {
    return null; /* jim: keyingi safar */
  }
}

// boshqa modullar uchun (progress.js profil sahifasi)
G.izoh = {
  open: (id) => openMine(id),
  unread: () => unread,
  holat: () => store.get("izoh:holat", null),
  refresh: () => refresh(true),
  inTg: () => !!initData(),
};
