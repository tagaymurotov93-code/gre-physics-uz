/* Admin sahifasi va bo'limlar (segs). Yangi bo'lim shu yerda ro'yxatga qo'shiladi. */

G.addView(
  "admin",
  async () => {
    G.header("ADMIN · GRE PHYSICS UZ", "Statistika");
    const v = G.view;
    if (!initData()) {
      v.innerHTML = `<div class="card">Admin panel faqat Telegram ichida ochiladi (@GREPhysicsUz_bot → Darslar).</div>`;
      return;
    }
    const live = G.fresh();
    if (G.progress) await G.progress.meta().catch(() => {});
    if (!live()) return;
    const segs = [
      ["umumiy", "Umumiy"],
      ["oquvchilar", "O'quvchilar"],
      ["darslar", "Darslar"],
      ["testlar", "Testlar"],
      ["xabarlar", "Xabarlar"],
    ];
    const cur = A.user ? "oquvchilar" : A.bc ? "xabarlar" : A.tab;
    v.innerHTML = `<div class="ad-seg">${segs.map(([k, l]) => `<button data-k="${k}" class="${k === cur ? "on" : ""}">${l}</button>`).join("")}</div>
      <div id="adBody"><div class="card muted">Yuklanmoqda…</div></div>`;
    v.querySelectorAll(".ad-seg button").forEach((b) =>
      b.addEventListener("click", () => {
        A.tab = b.dataset.k;
        A.user = null;
        A.bc = null;
        G.render();
        window.scrollTo(0, 0);
      }),
    );
    const body = $("#adBody");
    try {
      if (A.user) await userCard(body, A.user);
      else if (A.bc) await bcCard(body, A.bc);
      else
        await { umumiy: overview, oquvchilar: users, darslar: lessons, testlar: quiz, xabarlar: bcList }[A.tab](body);
    } catch (e) {
      body.innerHTML =
        e.message === "ruxsat"
          ? `<div class="card">⛔ Bu sahifa faqat admin uchun. Admin — «GRE izohlar» guruhining administratorlari (yoki serverdagi ADMIN_IDS).</div>`
          : `<div class="card err">Ma'lumotni yuklab bo'lmadi (${esc(e.message)}). <button class="btn ghost" id="adRetry">Qayta urinish</button></div>`;
      const rb = $("#adRetry");
      if (rb)
        rb.addEventListener("click", () => {
          cache.clear();
          G.render();
        });
    }
  },
  () =>
    A.user ? ((A.user = null), { view: "admin" }) : A.bc ? ((A.bc = null), { view: "admin" }) : { view: "profil" },
);

const refreshBtn = () => `<p><button class="btn ghost wide" id="adRef">↻ Yangilash</button></p>`;
function bindRefresh(el) {
  const b = $("#adRef", el);
  if (b)
    b.addEventListener("click", () => {
      cache.clear();
      G.render();
    });
}
