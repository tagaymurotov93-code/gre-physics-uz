/* E'lon kartasi: baho, javob, yopish. */

let item,
  loaded = false,
  loading = null;
const gone = new Set();
function load() {
  if (loaded) return Promise.resolve(item);
  if (!loading)
    loading = (async () => {
      item = null;
      if (API() && initData()) {
        try {
          item = (await api("/api/xabar")).item;
        } catch {
          item = null;
        }
      }
      loaded = true;
      return item;
    })();
  return loading;
}

function cardHtml(x) {
  return `<section class="card xb" id="xbCard" data-id="${x.id}">
      <div class="xb-h">📣 ${esc(t(T.title))}<span class="muted">${new Date(x.created_at).toLocaleDateString("ru-RU")}</span></div>
      ${x.text ? `<div class="xb-t">${fmt(x.text)}</div>` : ""}
      ${x.photo ? `<div class="muted xb-n">${esc(t(T.photo))}</div>` : ""}
      ${x.rate ? `<div class="xb-rate"><span>${esc(t(T.rateQ))}</span>${[1, 2, 3, 4, 5].map((n) => `<button class="xb-star ${x.stars >= n ? "on" : ""}" data-n="${n}" aria-label="${n}">★</button>`).join("")}</div>` : ""}
      <textarea class="xb-in" id="xbIn" rows="3" maxlength="2000" placeholder="${esc(t(T.ph))}"></textarea>
      <div class="xb-row"><button class="btn" id="xbSend">${esc(t(T.send))}</button><button class="btn ghost" id="xbClose">${esc(t(T.close))}</button></div>
      <div class="xb-msg" id="xbMsg" hidden></div></section>`;
}

async function show() {
  const st = G.state.view;
  if (st !== "home" && st !== "profil") return;
  const x = await load();
  if (!x || gone.has(x.id) || G.state.view !== st || $("#xbCard", G.view)) return;
  const v = G.view;
  const anchor = st === "home" ? $(".hero", v) : null;
  if (anchor) anchor.insertAdjacentHTML("afterend", cardHtml(x));
  else v.insertAdjacentHTML("afterbegin", cardHtml(x));
  const card = $("#xbCard", v),
    msg = $("#xbMsg", card);
  const say = (s) => {
    msg.hidden = false;
    msg.textContent = s;
  };
  const done = (s) => {
    gone.add(x.id);
    item = null;
    say(s);
    card.classList.add("xb-done");
    setTimeout(() => card.remove(), 2600);
  };
  card.querySelectorAll(".xb-star").forEach((b) =>
    b.addEventListener("click", async () => {
      const n = +b.dataset.n;
      card.querySelectorAll(".xb-star").forEach((s) => s.classList.toggle("on", +s.dataset.n <= n));
      x.stars = n;
      try {
        await api("/api/xabar", { id: x.id, stars: n });
        G.haptic("success");
        say(t(T.rated));
      } catch {
        say(t(T.err));
      }
    }),
  );
  $("#xbSend", card).addEventListener("click", async (ev) => {
    const text = $("#xbIn", card).value.trim();
    if (!text) {
      $("#xbIn", card).focus();
      return;
    }
    ev.currentTarget.disabled = true;
    try {
      await api("/api/xabar", { id: x.id, text, stars: x.stars || null });
      G.haptic("success");
      done(t(T.thanks));
    } catch {
      ev.currentTarget.disabled = false;
      say(t(T.err));
    }
  });
  $("#xbClose", card).addEventListener("click", () => {
    gone.add(x.id);
    item = null;
    card.remove();
    api("/api/xabar", { id: x.id, dismiss: 1 }).catch(() => {});
  });
}
