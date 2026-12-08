/* Bo'lim: Umumiy. */

async function overview(el) {
  const d = await api(`/api/admin/umumiy?kun=${A.kun}`);
  const D = d.days;
  const newSum = D.reduce((s, x) => s + x.new, 0),
    secSum = D.reduce((s, x) => s + x.secs, 0);
  const qn = D.reduce((s, x) => s + x.qn, 0),
    qok = D.reduce((s, x) => s + x.qok, 0);
  const hmax = Math.max(1, ...d.hours);
  const smax = Math.max(1, ...d.sources.map((x) => x.n));
  el.innerHTML = `
      <div class="ad-tiles">
        ${tile(num(d.users), "Jami o'quvchilar", `botga yozish mumkin: ${num(d.write_ok)}`)}
        ${tile(num(d.dau), "Bugun faol")}
        ${tile(num(d.wau), "7 kunda faol")}
        ${tile(num(d.mau), "30 kunda faol")}
      </div>
      <div class="ad-per">${[7, 30, 90].map((k) => `<button data-k="${k}" class="${k === A.kun ? "on" : ""}">${k} kun</button>`).join("")}</div>
      <section class="card"><h2>Faol o'quvchilar</h2><div class="muted ad-sub">kuniga · ${A.kun} kunda yangi: ${num(newSum)}</div>
        ${bars(
          D,
          (x) => x.users,
          (x) => dd(x.day),
          (v) => `${num(v)} faol`,
          { extra: (x) => `yangi ${x.new} · kirish ${x.opens}` },
        )}</section>
      <section class="card"><h2>Yangi o'quvchilar</h2><div class="muted ad-sub">kuniga · jami ${num(newSum)}</div>
        ${bars(
          D,
          (x) => x.new,
          (x) => dd(x.day),
          (v) => `${num(v)} yangi`,
        )}</section>
      <section class="card"><h2>O'qish vaqti</h2><div class="muted ad-sub">kuniga, daqiqa · jami ${dur(secSum)}${
        D.some((x) => x.users)
          ? ` · faol kunda o'rtacha ${dur(
              secSum /
                Math.max(
                  1,
                  D.reduce((s, x) => s + x.users, 0),
                ),
            )}`
          : ""
      }</div>
        ${bars(
          D,
          (x) => Math.round(x.secs / 60),
          (x) => dd(x.day),
          (v) => `${num(v)} daq`,
        )}</section>
      <section class="card"><h2>Qaysi soatlarda o'qishadi</h2><div class="muted ad-sub">Toshkent vaqti · ${A.kun} kun · katak qancha to'q bo'lsa, shuncha ko'p o'quvchi</div>
        <div class="ad-hours" id="adHours">${d.hours.map((n, k) => `<div class="ad-hc" data-k="${k}" title="${k}:00 — ${n}" style="--a:${(0.08 + (0.92 * n) / hmax).toFixed(3)}"></div>`).join("")}</div>
        <div class="ad-hticks"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div>
        <div class="ad-read" id="adHr">Katakni bosing</div></section>
      <section class="card"><h2>Qaytib kelish</h2>
        <div class="ad-kv"><span>7 kundan keyin qaytganlar</span><b>${pc(d.ret7.back, d.ret7.n)}</b><small>${d.ret7.back} / ${d.ret7.n}</small></div>
        <div class="ad-kv"><span>30 kundan keyin qaytganlar</span><b>${pc(d.ret30.back, d.ret30.n)}</b><small>${d.ret30.back} / ${d.ret30.n}</small></div>
        <div class="ad-kv"><span>Testga birinchi javoblar (${A.kun} kun)</span><b>${pc(qok, qn)}</b><small>to'g'ri · ${num(qn)} javob</small></div>
        <div class="muted ad-sub">Qaytib kelish: kamida 7 (30) kun oldin kelgan o'quvchilardan qanchasi o'sha muddatdan keyin yana kirgan.</div></section>
      <section class="card"><h2>Yangi o'quvchilar qayerdan keldi</h2><div class="muted ad-sub">Mini App qaysi havola bilan birinchi marta ochilgan (${A.kun} kun)</div>
        ${d.sources.length ? d.sources.map((x) => `<div class="ad-src"><span>${esc(src(x.k))}</span><b>${num(x.n)}</b>${meter(x.n / smax)}</div>`).join("") : `<div class="muted">Hali ma'lumot yo'q.</div>`}
        <div class="muted ad-sub">Maslahat: kanal postidagi havolaga dars ID'sini qo'shing (…/darslar?startapp=B1-L04) — shunda qaysi post o'quvchi olib kelgani ko'rinadi.</div></section>
      <section class="card"><h2>Izohlar</h2>
        <div class="ad-kv"><span>Javob kutayotgan</span><b>${num(d.comments.open)}</b></div>
        <div class="ad-kv"><span>${A.kun} kunda yozilgan</span><b>${num(d.comments.recent)}</b></div></section>
      <section class="card"><h2>Maxfiylik</h2>
        <div class="ad-kv"><span>Ma'lumotini o'chirganlar (${A.kun} kun)</span><b>${num(d.deleted || 0)}</b></div>
        <div class="muted ad-sub">Profildagi «Ma'lumotlarimni o'chirish» tugmasi necha marta ishlatilgani (kim ekani saqlanmaydi). Son katta bo'lsa — o'chirilganlar statistikadan tushib qolgan.</div></section>
      ${refreshBtn()}`;
  el.querySelectorAll(".ad-per button").forEach((b) =>
    b.addEventListener("click", () => {
      A.kun = +b.dataset.k;
      G.render();
    }),
  );
  const hr = $("#adHr");
  el.querySelectorAll(".ad-hc").forEach((c) =>
    c.addEventListener("pointerdown", () => {
      el.querySelectorAll(".ad-hc").forEach((x) => x.classList.toggle("on", x === c));
      const k = +c.dataset.k;
      hr.innerHTML = `<b>${num(d.hours[k])}</b> o'quvchi-kun · ${String(k).padStart(2, "0")}:00–${String(k + 1).padStart(2, "0")}:00`;
    }),
  );
  bindRefresh(el);
}
