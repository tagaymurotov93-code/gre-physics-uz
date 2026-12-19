/* Izoh yozish oynasi va yuborish. */

const sheet = document.createElement("div");
sheet.className = "iz-sheet-wrap";
sheet.hidden = true;
document.body.appendChild(sheet);
const sheetOpen = () => !sheet.hidden;
let current = null,
  kind = "savol";
function closeSheet() {
  sheet.hidden = true;
  document.body.classList.remove("iz-lock");
  current = null;
}

sheet.addEventListener("click", (e) => {
  if (e.target === sheet) closeSheet();
});

function openSheet(tg0) {
  current = tg0;
  const inTg = !!initData();
  const quoteHtml = tg0.quote ? `<div class="iz-quote">${G.rich(tg0.quote)}</div>` : "";
  const imgHtml = tg0.img ? `<img class="iz-thumb" src="${esc(tg0.img)}?v=${G.RVER}" alt="">` : "";
  sheet.innerHTML = `<div class="iz-sheet" role="dialog" aria-label="${esc(t(T.fikr))}">
      <div class="iz-head"><b>💬 ${esc(t(T.fikr))}</b><button class="iz-x" aria-label="${esc(t(T.close))}">×</button></div>
      <div class="iz-where">📍 ${esc(tg0.lesson)} › ${esc(tg0.labelL)}</div>
      ${imgHtml}${quoteHtml}
      ${
        inTg
          ? `<div class="iz-kinds">${Object.entries(T.kinds)
              .map(
                ([k, v]) =>
                  `<button class="iz-kind ${k === kind ? "on" : ""}" data-k="${k}">${v.i} ${esc(t(v))}</button>`,
              )
              .join("")}</div>
      <textarea class="iz-text" maxlength="${MAXLEN}" rows="4" placeholder="${esc(t(T.ph))}"></textarea>
      <div class="iz-meta"><span class="iz-err" role="alert"></span><span class="iz-count">0 / ${MAXLEN}</span></div>
      <button class="btn wide iz-send">${esc(t(T.send))}</button>`
          : `<div class="iz-note">${esc(t(T.needTg))}</div><a class="btn wide" href="${BOT}?startapp=${encodeURIComponent(`${tg0.lesson}__${tg0.tab}__${tg0.anchor}`)}" target="_blank" rel="noopener">${esc(t(T.openTg))}</a>`
      }
      ${inTg ? `<button class="iz-minelink" id="izMineBtn">📂 ${esc(t(T.mine))} <b class="iz-badge" ${unread ? "" : "hidden"}>${unread}</b></button>` : ""}
    </div>`;
  sheet.hidden = false;
  document.body.classList.add("iz-lock");
  $(".iz-x", sheet).onclick = closeSheet;
  if (!inTg) return;
  const ta = $(".iz-text", sheet),
    err = $(".iz-err", sheet),
    cnt = $(".iz-count", sheet);
  sheet.querySelectorAll(".iz-kind").forEach((b) =>
    b.addEventListener("click", () => {
      kind = b.dataset.k;
      sheet.querySelectorAll(".iz-kind").forEach((x) => x.classList.toggle("on", x === b));
    }),
  );
  ta.addEventListener("input", () => {
    cnt.textContent = `${ta.value.length} / ${MAXLEN}`;
    err.textContent = "";
  });
  $("#izMineBtn").onclick = () => {
    closeSheet();
    openMine();
  };
  $(".iz-send", sheet).onclick = () => send(ta, err, $(".iz-send", sheet));
  setTimeout(() => ta.focus(), 50);
}

let askedWrite = store.get("izoh:wa", false);
function askWriteAccess() {
  const w = tg();
  const u = w && w.initDataUnsafe && w.initDataUnsafe.user;
  if (
    askedWrite ||
    !w ||
    !u ||
    u.allows_write_to_pm ||
    !w.requestWriteAccess ||
    (w.isVersionAtLeast && !w.isVersionAtLeast("6.9"))
  )
    return Promise.resolve();
  askedWrite = true;
  store.set("izoh:wa", true);
  return new Promise((res) => {
    try {
      w.requestWriteAccess(() => res());
    } catch {
      res();
    }
    setTimeout(res, 15000);
  });
}

async function send(ta, err, btn) {
  const text = ta.value.trim();
  if (!text) {
    err.textContent = t(T.empty);
    ta.focus();
    return;
  }
  if (!current || btn.disabled) return;
  btn.disabled = true;
  btn.textContent = t(T.sending);
  try {
    await askWriteAccess();
    const c = current;
    await api("/api/izoh", {
      lesson: c.lesson,
      tab: c.tab,
      anchor: c.anchor,
      label: c.label,
      quote: c.quote,
      img: c.img,
      h: c.h,
      kind,
      text,
      lang: L(),
      ver: G.VER,
    });
    remember(c.lesson, c.tab, c.anchor);
    store.set("izoh:open", true);
    closeSheet();
    markers();
    G.haptic("success");
    toast(t(T.sent), "ok");
  } catch (e) {
    err.textContent = errText(e);
    G.haptic("error");
    btn.disabled = false;
    btn.textContent = t(T.send);
  }
}
