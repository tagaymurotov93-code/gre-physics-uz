/* «Mening izohlarim» paneli: ro'yxat, javob yozish, joyini ko'rsatish. */

const panel = document.createElement("div");
panel.className = "iz-panel";
panel.hidden = true;
document.body.appendChild(panel);
let items = [],
  next = null,
  focusId = null;
function closeMine() {
  panel.hidden = true;
  document.body.classList.remove("iz-lock");
}

async function openMine(id) {
  focusId = id ? +id : null;
  panel.innerHTML = `<div class="iz-phead"><b>📂 ${esc(t(T.mine))}</b><button class="iz-x" aria-label="${esc(t(T.close))}">×</button></div><div class="iz-list"><div class="muted">…</div></div>`;
  panel.hidden = false;
  document.body.classList.add("iz-lock");
  $(".iz-x", panel).onclick = closeMine;
  items = [];
  next = null;
  await loadMore();
}

async function loadMore() {
  const list = $(".iz-list", panel);
  try {
    const j = await api(`/api/izohlar${next ? `?before=${next}` : ""}`);
    items = items.concat(j.items || []);
    next = j.next || null;
    // serverdagi barcha izoh joylarini eslab qolish (boshqa qurilmada yozilganlar ham)
    items.forEach((c) => remember(c.lesson, c.tab, c.anchor));
    paintList();
    const unseen = (j.items || []).filter((c) => c.unread).map((c) => c.id);
    if (unseen.length) {
      api("/api/seen", { ids: unseen })
        .then((r) => {
          setBadge(r.unread || 0);
          store.set("izoh:open", (r.unread || 0) + (r.open || 0) > 0);
        })
        .catch(() => {});
    } else if (!next) refresh(true);
  } catch (e) {
    list.innerHTML = `<div class="card err">${esc(e.code === "auth" ? t(T.auth) : t(T.loadErr))}</div>`;
  }
}

function msgHtml(m) {
  if (m.a === "sys") return `<div class="iz-sys">${esc(t(m.text === "fixed" ? T.fixedMsg : T.closedMsg))}</div>`;
  const who = m.a === "admin" ? t(T.admin) : t(T.you);
  return `<div class="iz-msg ${m.a}"><div class="iz-mh"><b>${esc(who)}</b><span>${esc(fmtTime(m.t))}</span></div><div class="iz-mt">${esc(m.text)}</div></div>`;
}

function paintList() {
  const list = $(".iz-list", panel);
  if (!items.length) {
    list.innerHTML = `<div class="muted iz-empty">${esc(t(T.none))}</div>`;
    return;
  }
  list.innerHTML =
    items
      .map(
        (c) => `<section class="card iz-item ${c.unread ? "unread" : ""}" data-id="${c.id}">
        <div class="iz-ih"><span class="iz-st ${c.status}">${esc(t(T.status[c.status] || T.status.open))}</span>
          <span class="muted">${(T.kinds[c.kind] || T.kinds.boshqa).i} #A-${c.id}</span>${c.unread ? `<span class="iz-new">${esc(t(T.isNew))}</span>` : ""}</div>
        <div class="iz-where">📍 ${esc(c.lesson)} › ${esc(c.label || "")}</div>
        ${c.quote ? `<div class="iz-quote">${G.rich(c.quote)}</div>` : ""}
        <div class="iz-thread">${(c.messages || []).map(msgHtml).join("")}</div>
        <div class="iz-actions"><button class="btn ghost" data-act="show">${esc(t(T.show))}</button>
          ${c.status !== "closed" ? `<button class="btn ghost" data-act="reply">${esc(t(T.reply))}</button>` : ""}</div>
        <div class="iz-replybox" hidden><textarea maxlength="${MAXLEN}" rows="3" placeholder="${esc(t(T.replyPh))}"></textarea>
          <div class="iz-meta"><span class="iz-err" role="alert"></span></div><button class="btn wide" data-act="sendreply">${esc(t(T.send))}</button></div>
      </section>`,
      )
      .join("") + (next ? `<button class="btn ghost wide" id="izMore">${esc(t(T.more))}</button>` : "");
  list.querySelectorAll(".iz-item").forEach((card) => {
    const c = items.find((x) => x.id === +card.dataset.id);
    card.querySelector('[data-act="show"]').onclick = () => showPlace(c);
    const rb = card.querySelector('[data-act="reply"]');
    if (rb)
      rb.onclick = () => {
        const box = card.querySelector(".iz-replybox");
        box.hidden = !box.hidden;
        if (!box.hidden) box.querySelector("textarea").focus();
      };
    card.querySelector('[data-act="sendreply"]').onclick = (e) => sendReply(c, card, e.currentTarget);
  });
  const more = $("#izMore");
  if (more)
    more.onclick = () => {
      more.disabled = true;
      loadMore();
    };
  if (focusId) {
    const f = list.querySelector(`.iz-item[data-id="${focusId}"]`);
    focusId = null;
    if (f)
      requestAnimationFrame(() => {
        f.scrollIntoView({ block: "center" });
        f.classList.add("joyflash");
      });
  }
}

async function sendReply(c, card, btn) {
  const ta = card.querySelector(".iz-replybox textarea"),
    err = card.querySelector(".iz-replybox .iz-err");
  const text = ta.value.trim();
  if (!text) {
    err.textContent = t(T.empty);
    return;
  }
  btn.disabled = true;
  try {
    const r = await api("/api/javob", { id: c.id, text });
    c.messages = (c.messages || []).concat([{ a: "user", text, t: r.t || Date.now() }]);
    c.status = "open";
    store.set("izoh:open", true);
    paintList();
    G.haptic("success");
    toast(t(T.sent), "ok");
  } catch (e) {
    err.textContent = errText(e);
    btn.disabled = false;
  }
}

function showPlace(c) {
  closeMine();
  pendingCheck = c;
  if (G.state.view === "lesson" && G.state.id === c.lesson && G.state.tab === c.tab && c.tab !== "test") {
    G.state.joy = c.anchor === "x" ? null : c.anchor;
    G.render();
  } else G.go({ view: "lesson", id: c.lesson, tab: c.tab, joy: c.anchor === "x" ? null : c.anchor });
}

// dars ochilgach: joy o'zgarganmi yoki yo'qolganmi — tekshirish
let pendingCheck = null;
function checkPlace() {
  const c = pendingCheck;
  pendingCheck = null;
  if (!c || c.anchor === "x" || G.state.id !== c.lesson) return;
  const el = G.view.querySelector(`[data-a="${CSS.escape(c.anchor)}"]`);
  if (!el) return toast(t(T.gone));
  if (c.h && hash(plain(el)) !== c.h) toast(t(T.changed));
}
