/* «Fikr» tugmasi, yangi javoblar soni, izoh yozilgan joylar belgisi. */

let unread = store.get("izoh:unread", 0);
function navButton() {
  const nav = $("#tabs");
  if (!nav || nav.hidden || G.state.view !== "lesson" || $("#izBtn", nav)) return;
  nav.insertAdjacentHTML(
    "beforeend",
    `<button id="izBtn" class="iz-nav" aria-label="${esc(t(T.fikr))}"><span class="i">${G.icon ? G.icon("fikr") : "💬"}</span>${esc(t(T.fikr))}<b class="iz-badge" ${unread ? "" : "hidden"}>${unread}</b></button>`,
  );
  $("#izBtn").addEventListener("click", onFikr);
}

function setBadge(n) {
  unread = n;
  store.set("izoh:unread", n);
  const b = $("#izBtn .iz-badge");
  if (b) {
    b.textContent = n;
    b.hidden = !n;
  }
  const m = $("#izMineBtn .iz-badge");
  if (m) {
    m.textContent = n;
    m.hidden = !n;
  }
  G.emit("izohUnread", n); // progress.js: profil ikonkasidagi belgi va profil bo'limi
}

// o'quvchining izohlari bor joylarga belgi
function markers() {
  const mine = store.get("izoh:mine", {});
  const set = new Set(mine[G.state.id] || []);
  G.view.querySelectorAll("[data-a].iz-has").forEach((e) => e.classList.remove("iz-has"));
  set.forEach((a) => {
    const [tab, an] = a.split(":");
    if (tab !== G.state.tab) return;
    const e = G.view.querySelector(`[data-a="${CSS.escape(an)}"]`);
    if (e) e.classList.add("iz-has");
  });
}

function remember(lesson, tab, anchor) {
  const mine = store.get("izoh:mine", {});
  const arr = mine[lesson] || (mine[lesson] = []);
  const key = `${tab}:${anchor}`;
  if (!arr.includes(key)) arr.push(key);
  const lessons = Object.keys(mine);
  if (lessons.length > 120) delete mine[lessons[0]];
  store.set("izoh:mine", mine);
}
