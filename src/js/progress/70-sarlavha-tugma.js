/* Sarlavhadagi profil tugmasi, yangi javob belgisi, «Savollarim va javoblar» bo'limi. */

function paintHeader() {
  let b = $("#pgBtn");
  if (!b) {
    const langs = $(".top .langs");
    if (!langs) return;
    langs.insertAdjacentHTML(
      "beforebegin",
      `<button class="pg-hbtn" id="pgBtn" type="button">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2"/>
        <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><b class="pg-dot" hidden></b></button>`,
    );
    b = $("#pgBtn");
    b.addEventListener("click", () => {
      if (G.state.view !== "profil") G.go({ view: "profil" });
    });
  }
  b.setAttribute("aria-label", t(T.open));
  b.classList.toggle("on", G.state.view === "profil" || G.state.view === "xatolar");
  setDot(G.izoh ? G.izoh.unread() : G.store.get("izoh:unread", 0));
}

// izoh tizimidan yangi javob kelsa — profil ikonkasida qizil belgi va profil bo'limi yangilanadi
function setDot(n) {
  const d = $("#pgBtn .pg-dot");
  if (d) {
    d.hidden = !n;
    d.textContent = n > 9 ? "9+" : n || "";
  }
  const q = $("#pgQa");
  if (q) paintQa(q);
}

G.on("izohUnread", setDot);
function qaHtml() {
  const hol = (G.izoh && G.izoh.holat()) || { unread: G.store.get("izoh:unread", 0), open: 0 };
  const n = G.izoh ? G.izoh.unread() : hol.unread;
  return `<h2>💬 ${esc(t(T.qa))}</h2>
      ${n ? `<div class="pg-qanew">${esc(tf(T.qaNew, n))}</div>` : `<div class="muted">${esc(t(T.qaTxt))}</div>`}
      ${hol.open ? `<div class="muted pg-sub">${esc(tf(T.qaWait, hol.open))}</div>` : ""}
      <button class="btn wide ${n ? "" : "ghost"} pg-go" id="pgQaBtn">${esc(t(T.qaBtn))}</button>`;
}

function paintQa(box) {
  box.innerHTML = qaHtml();
  const hot = !!(G.izoh && G.izoh.unread());
  box.classList.toggle("pg-qa-hot", hot);
  const tiles = $(".pg-tiles", G.view);
  if (hot && tiles && tiles.compareDocumentPosition(box) & Node.DOCUMENT_POSITION_FOLLOWING) tiles.before(box); // yangi javob — tepaga
  $("#pgQaBtn", box).addEventListener("click", () => G.izoh && G.izoh.open());
}

function redraw() {
  const v = G.state.view;
  if (v === "home" || v === "profil" || v === "module") G.render();
}
