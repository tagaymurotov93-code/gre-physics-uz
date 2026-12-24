// Oldingi / keyingi dars (mustaqil ish oxirida)
// Tartib: moduller.json dagi modullar ketma-ketligi, modul ichida `plan` tartibi; faqat tayyor (index.json dagi) darslar.
// Modul chegarasida qo'shni modulning birinchi/oxirgi tayyor darsiga o'tadi (tugmada "Keyingi modul" deb yoziladi).
// M9 (o'zbekcha) va M10 (sinflar bo'yicha) o'z ichida aylanadi; boshqa modullardan ularga o'tilmaydi
const grpL = (id) => (/^B1U-/.test(id) ? "mono" : /^K\d/.test(id) ? "sinf" : "");
const grpM = (m) => (m.mono ? "mono" : m.sinf ? "sinf" : "");
async function lessonSeq(id) {
  const own = grpL(id);
  const [M, idx] = await Promise.all([getJSON("moduller.json"), getJSON("darslar/index.json")]);
  const ready = Object.fromEntries(idx.map((L) => [L.id, L]));
  const seq = [];
  M.modules.forEach((m) => {
    if (m.about || grpM(m) !== own) return;
    const ids = (m.plan || []).map((p) => p.id).filter((x) => ready[x] && ready[x].module === m.id);
    idx.forEach((L) => {
      if (L.module === m.id && !ids.includes(L.id)) ids.push(L.id);
    });
    ids.forEach((x) => seq.push(ready[x]));
  });
  return seq;
}

async function lessonNav(id) {
  const live = fresh();
  const seq = await lessonSeq(id);
  const M = await getJSON("moduller.json");
  const pl = (M.modules.find((m) => (m.plan || []).some((p) => p.id === id)) || {}).plan || [];
  const snv = pl[pl.findIndex((p) => p.id === id) + 1];
  const test = pl.some((p) => p.id === id) && snv && snv.sinov && snv.ready ? snv : null; // M9: har 5 darsdan keyin; M10 (6-sinf): bob oxirida
  const i = seq.findIndex((L) => L.id === id);
  if (i < 0) return;
  const cur = seq[i],
    prev = seq[i - 1],
    next = seq[i + 1];
  const btn = (L, dir) => {
    if (!L) return `<div class="lnav-b off" aria-hidden="true"></div>`;
    const other = L.module !== cur.module;
    const sn = !other && sinfOf(L.id) !== sinfOf(cur.id); // «Sinflar bo'yicha»: keyingi sinfga o'tish
    const k =
      dir < 0
        ? `‹ ${t(other ? T.prevMod : sn ? T.prevSinf : T.prevLesson)}`
        : `${t(other ? T.nextMod : sn ? T.nextSinf : T.nextLesson)} ›`;
    return `<button class="lnav-b ${dir < 0 ? "prev" : "next"}" data-id="${L.id}" data-m="${L.module}">
          <span class="lnav-k">${esc(k)}</span><span class="code">${L.id}</span><span class="lnav-t">${esc(t(L.title))}</span></button>`;
  };
  if (!live()) return; // foydalanuvchi bu orada boshqa joyga o'tgan
  const old = $("#lessonNav");
  if (old) old.remove();
  const og = $("#snGo");
  if (og) og.remove();
  view.insertAdjacentHTML(
    "beforeend",
    `${test ? `<button class="btn wide sn-go" id="snGo">✍ ${esc(t(test.title))}</button>` : ""}<nav class="lnav" id="lessonNav">${btn(prev, -1)}${btn(next, 1)}</nav>`,
  );
  if (test) $("#snGo").addEventListener("click", () => go({ view: "sinov", sid: test.sinov }));
  view.querySelectorAll(".lnav-b[data-id]").forEach((b) =>
    b.addEventListener("click", () => {
      go({ view: "lesson", id: b.dataset.id, tab: "nazariya", mod: b.dataset.m, joy: null });
    }),
  );
}
