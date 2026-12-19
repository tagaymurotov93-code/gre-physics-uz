/* O'quvchi kartasi. */

async function userCard(el, id) {
  const d = await api(`/api/admin/foydalanuvchi?id=${id}`);
  const u = d.user;
  const today = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
  const byDay = Object.fromEntries(d.days.map((x) => [x.day, x]));
  const D = [];
  for (let k = 29; k >= 0; k--) {
    const day = new Date(Date.parse(today) - k * 864e5).toISOString().slice(0, 10);
    D.push({ day, ...(byDay[day] || { secs: 0, opens: 0 }) });
  }
  const qn = d.lessons.reduce((s, x) => s + x.qn, 0),
    qok = d.lessons.reduce((s, x) => s + x.qok, 0);
  const done = d.lessons.filter((x) => x.pct >= 100).length;
  const P = [
    ["N", 1, "Nazariya"],
    ["M", 2, "Masalalar"],
    ["T", 4, "Test"],
    ["S", 8, "Mustaqil"],
  ];
  const lrow = (
    x,
  ) => `<div class="ad-lr"><div class="ad-lh"><span class="code">${esc(x.lesson_id)}</span><span class="ad-lt">${esc(title(x.lesson_id))}</span><b>${x.pct}%</b></div>
        ${meter(x.pct / 100, x.pct >= 100 ? "ok" : "")}
        <div class="muted ad-ul">${P.map(([l, b, n]) => `<span class="ad-pt ${x.parts & b ? "on" : ""}" title="${n}">${l}</span>`).join("")}
          ${x.qn ? ` test ${x.qok}/${x.qn}` : ""} · ${esc(ago(x.updated_at))}${x.done_at ? ` · tugatgan ${esc(dt(x.done_at).slice(0, 10))}` : ""}</div></div>`;
  el.innerHTML = `
      <section class="card ad-who"><h2>${esc(u.name || "—")}</h2>
        ${u.username ? `<a class="ad-link" id="adTg" href="https://t.me/${esc(u.username)}">@${esc(u.username)} ↗</a>` : `<div class="muted">username yo'q</div>`}
        <div class="ad-kv"><span>Telegram ID</span><b><code>${u.id}</code></b><button class="btn ghost ad-copy" id="adCopy">Nusxa</button></div>
        <div class="ad-kv"><span>Birinchi kirish</span><b>${esc(dt(u.first_seen))}</b></div>
        <div class="ad-kv"><span>Oxirgi kirish</span><b>${esc(ago(u.last_seen))}</b></div>
        <div class="ad-kv"><span>Qayerdan kelgan</span><b>${esc(src((u.source || "").split("__")[0]))}</b></div>
        <div class="ad-kv"><span>Bot unga yoza oladimi</span><b>${u.write_ok ? "ha" : "noma'lum"}</b></div>
        ${d.last && d.last.id ? `<div class="ad-kv"><span>Hozirgi joyi</span><b>${esc(d.last.id)} · ${esc(TABN[d.last.tab] || d.last.tab)}</b></div>` : ""}
      </section>
      <div class="ad-tiles">
        ${tile(num(d.days.length), "Faol kunlar")}
        ${tile(esc(dur(u.secs)), "O'qish vaqti")}
        ${tile(`${done}<small> / ${d.lessons.length}</small>`, "Tugatgan / boshlagan")}
        ${tile(pc(qok, qn), "Test aniqligi", qn ? `${qn} ta birinchi javob` : "")}
      </div>
      <section class="card"><h2>So'nggi 30 kun</h2><div class="muted ad-sub">kuniga o'qish vaqti, daqiqa</div>
        ${bars(
          D,
          (x) => Math.round(x.secs / 60),
          (x) => dd(x.day),
          (v) => `${num(v)} daq`,
          { extra: (x) => `kirish ${x.opens || 0}` },
        )}</section>
      <section class="card"><h2>Darslar</h2><div class="muted ad-sub">N — nazariya, M — masalalar, T — test, S — mustaqil (yashil — tugatilgan qism)</div>
        ${
          d.lessons.length
            ? byModule(
                d.lessons.map((x) => x.lesson_id),
                (id) => lrow(d.lessons.find((x) => x.lesson_id === id)),
                (g) => {
                  const ls = g.map((id) => d.lessons.find((x) => x.lesson_id === id));
                  return `${ls.length} ta dars · ✓ ${ls.filter((x) => x.pct >= 100).length}`;
                },
              )
            : `<div class="muted">Hali dars boshlanmagan.</div>`
        }</section>
      ${d.comments.length ? `<section class="card"><h2>Izohlari</h2>${d.comments.map((c) => `<div class="ad-kv"><span>${KIND[c.kind] || "💬"} #A-${c.id} · ${esc(c.lesson)}</span><small>${esc(STAT[c.status] || c.status)} · ${esc(dt(c.created_at).slice(0, 10))}</small></div>`).join("")}</section>` : ""}
      <p><button class="btn ghost wide" id="adBack">‹ O'quvchilar ro'yxati</button></p>`;
  $("#adBack").addEventListener("click", () => {
    A.user = null;
    G.render();
  });
  $("#adCopy").addEventListener("click", async (ev) => {
    try {
      await navigator.clipboard.writeText(String(u.id));
      ev.currentTarget.textContent = "✓";
    } catch {
      ev.currentTarget.textContent = String(u.id);
    }
  });
  const ta = $("#adTg");
  if (ta)
    ta.addEventListener("click", (ev) => {
      const w = G.tg();
      if (w && w.openTelegramLink) {
        ev.preventDefault();
        w.openTelegramLink(ta.href);
      }
    });
}
