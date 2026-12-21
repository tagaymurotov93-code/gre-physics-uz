/* Bosh sahifadagi «Qidiruv» tugmasi (darslar, bo'limlar, tushunchalar va kurs lug'ati). */

G.on("view", async (st) => {
  if (st.view !== "home") return;
  const v = G.view;
  if ($("#lgEntry", v)) return;
  let n = "";
  try {
    const b = await G.getJSON("darslar/lugat.json");
    n = b.t.length;
  } catch {}
  if (G.state.view !== "home" || $("#lgEntry", v)) return;
  const html = `<button class="card lg-entry" id="lgEntry" type="button"><span class="lg-ic" aria-hidden="true">${window.GRE.icon ? window.GRE.icon("search") : "🔎"}</span>
      <span class="lg-tx"><b>${esc(t(T.sTitle))}</b><span class="muted">${esc(t(T.sEntry))}${n ? ` · ${esc(tf(T.total, n))}` : ""}</span></span><span class="chev">›</span></button>`;
  const mods = $(".mods", v);
  if (mods) mods.insertAdjacentHTML("beforebegin", html);
  else v.insertAdjacentHTML("beforeend", html);
  $("#lgEntry", v).addEventListener("click", () => G.go({ view: "lugat" }));
});
