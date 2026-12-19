/* JSON yuklash, dars papkasi, kesh versiyasi, rasmni kattalashtirish va rasmga havolalar. */

// Yuklanmagan fayl keshda qolmaydi: keyingi urinishda qayta so'raladi.
let netFail = false; // oxirgi chizishdan beri tarmoq xatosi bo'lganmi (50-marshrut.js: internet qaytganda qayta chizadi)
async function getJSON(path) {
  if (!cache[path]) {
    const p = fetch(path, { cache: "no-cache" }).then((r) => {
      if (!r.ok) throw Object.assign(new Error(path), { status: r.status });
      return r.json().then((j) => {
        if (path === "darslar/index.json" && Array.isArray(j)) j.forEach((x) => x.rv && (RV[x.id] = x.rv));
        return j;
      });
    });
    cache[path] = p;
    p.catch((e) => {
      delete cache[path];
      if (!(e.status < 500)) netFail = true; // 404 kabi javoblar tarmoq xatosi emas
    });
  }
  return cache[path];
}

const base = (id) => `darslar/${id}/`;
// rasmlar ham yangi versiyada yuklansin (Telegram keshi eski rasmni ko'rsatmasligi uchun)
const VER = (document.querySelector('script[src^="app.js"]')?.src.match(/v=(\d+)/) || [])[1] || "";
// rasmlar versiyasi kod versiyasidan alohida: index.html dagi <meta name="rasm-v"> faqat rasmlar o'zgarganda yangilanadi
// (tools/rasm_siq.py, eksport.py) — kod yangilanganda o'quvchilar rasmlarni qayta yuklamaydi
const RVER = document.querySelector('meta[name="rasm-v"]')?.content || VER;
// dars rasmlari: har dars o'z versiyasi bilan (darslar/index.json → rv, tools/rasm_versiya.py) — yangi dars qo'shilganda
// boshqa darslar rasmlari qayta yuklanmaydi. index.json har dars sahifasidan oldin yuklanadi (getJSON quyida to'ldiradi).
const RV = {};
const rvOf = (id) => RV[id] || RVER;

function zoomable(root) {
  root.querySelectorAll("img").forEach((img) => {
    img.loading = "lazy";
    if (img.dataset.zm) return; // bir xil rasmga ikkinchi marta ulanmasin
    img.dataset.zm = "1";
    img.addEventListener("click", () => openViewer(img, root)); // kattalashtirish va burish oynasi (46-rasm-korish.js)
  });
}

// matndagi rasm havolasi: rasmga silliq o'tish va qisqa yoritish
document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest("a.figref");
  if (!a) return;
  e.preventDefault();
  const f = document.getElementById("fig-" + a.dataset.fig);
  if (!f) return;
  f.scrollIntoView({ behavior: "smooth", block: "center" });
  f.classList.remove("flash");
  void f.offsetWidth;
  f.classList.add("flash");
  haptic("success");
});
