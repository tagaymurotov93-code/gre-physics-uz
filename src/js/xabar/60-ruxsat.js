/* «Botdan xabar olish» ruxsati (bosh sahifada). */

const WA = "wa";
function askWrite() {
  if (G.state.view !== "home" || $("#xbWa", G.view)) return;
  const w = tgw(),
    u = w && w.initDataUnsafe && w.initDataUnsafe.user;
  if (!API() || !initData() || !u || u.allows_write_to_pm || !w.requestWriteAccess) return;
  if (w.isVersionAtLeast && !w.isVersionAtLeast("6.9")) return;
  const st = G.store.get(WA, null);
  if (st === "ok" || (st && Date.now() - st < 30 * 864e5)) return; // «Keyinroq» — 30 kundan keyin qayta
  const days = ((G.progress && G.progress.doc().d) || []).length;
  if (days < 2) return; // yangi o'quvchini birinchi kuni bezovta qilmaslik
  const html = `<section class="card xb xb-wa" id="xbWa"><div class="xb-h">${esc(t(T.waT))}</div><div class="muted">${esc(t(T.waTxt))}</div>
      <div class="xb-row"><button class="btn" id="xbWaYes">${esc(t(T.waYes))}</button><button class="btn ghost" id="xbWaNo">${esc(t(T.waNo))}</button></div></section>`;
  const after = $("#xbCard", G.view) || $(".hero", G.view);
  if (after) after.insertAdjacentHTML("afterend", html);
  else G.view.insertAdjacentHTML("afterbegin", html);
  $("#xbWaNo").addEventListener("click", () => {
    G.store.set(WA, Date.now());
    $("#xbWa").remove();
  });
  $("#xbWaYes").addEventListener("click", () => {
    try {
      w.requestWriteAccess((ok) => {
        const c = $("#xbWa");
        if (ok) {
          G.store.set(WA, "ok");
          api("/api/men/ruxsat", {}).catch(() => {});
          if (c) {
            c.innerHTML = `<div>${esc(t(T.waOk))}</div>`;
            setTimeout(() => c.remove(), 2600);
          }
        } else {
          G.store.set(WA, Date.now());
          if (c) c.remove();
        }
      });
    } catch {
      G.store.set(WA, Date.now());
    }
  });
}
