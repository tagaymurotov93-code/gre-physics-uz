# Mini App kodi: tuzilma va boyitish qo'llanmasi

## Asosiy qoida
Kod faqat `src/` ichida tahrirlanadi. `app.js`, `progress.js`, `izoh.js`, `lugat.js`, `xabar.js`, `testlar.js`, `sinov.js`,
`admin.js`, `style.css`, `testlar.css` va `izoh-server/worker.js` — **yig'ilgan** fayllar, ularga qo'lda tegilmaydi.

1. `miniapp/src/` (server uchun `izoh-server/src/`) dagi kerakli faylni tahrirlang.
2. `miniapp/yig.bat` ni ikki marta bosing. U sintaksisni tekshiradi (Node.js bo'lsa), fayllarni yig'adi, `index.html` dagi `?v=` ni
   yangilaydi va kodni `gre-physics-uz/` ga ko'chiradi.
3. Dars yoki rasm ham o'zgargan bo'lsa — `yig.bat` o'rniga `nashr.bat` (hammasi bitta buyruqda).
4. GitHub Desktop: Commit → Push. Server kodi o'zgargan bo'lsa — `izoh-server` repo'da ham Commit → Push (avtomatik deploy sozlangan bo'lsa), aks holda `worker.js` ni Cloudflare'ga qo'yib, Deploy qiling.

Yig'ilgan fayl qo'lda o'zgartirilgan bo'lsa, `yig.bat` to'xtaydi va faylni ko'rsatadi — o'zgarish yo'qolmaydi.
`moduller.json`, `izoh-config.js` va `index.html` yig'ilmaydi: ular to'g'ridan-to'g'ri tahrirlanadi.
`moduller.json` ikkala papkada (`miniapp/`, `gre-physics-uz/`) bir xil bo'lishi kerak.

## Papkalar
| `src/js/...` | Natija | Vazifasi |
|---|---|---|
| `app/` | `app.js` | Asos: matnlar, til, sahifalar, dars bo'limlari, test, imtihon rejimi (B4) |
| `progress/` | `progress.js` | Profil, progress, server bilan sinxronlash, xatolar daftari |
| `izoh/` | `izoh.js` | «Fikr» tugmasi va «Mening izohlarim» |
| `lugat/` | `lugat.js` | Kurs lug'ati va qidiruv |
| `xabar/` | `xabar.js` | E'lon kartasi, botdan xabar olish ruxsati |
| `testlar/` | `testlar.js` | GRE Practice Tests (faqat inglizcha) |
| `sinov/` | `sinov.js` | O'zbekcha modulning sinov testlari |
| `admin/` | `admin.js` | Admin panel |

Uslublar: `src/css/style/` → `style.css`, `src/css/testlar/` → `testlar.css`.
Server: `izoh-server/src/` → `worker.js` (marshrutlar `20-marshrut.js` da).

Fayllar nomidagi raqam tartibida ulanadi. Bitta papkadagi fayllar **bitta umumiy funksiya** ichida ishlaydi: biridagi funksiya
va o'zgaruvchini boshqasida `import` siz ishlatsa bo'ladi, lekin bir papkada ikkita bir xil nom bo'lmaydi.
CSS da keyingi fayl oldingisidan ustun — tartibni o'zgartirmang.

## Nimani qayerdan o'zgartirish
| Ish | Joyi |
|---|---|
| Interfeysdagi yozuv | o'sha papkaning `10-matnlar.js` fayli (kichik papkalarda `00-ulanish.js`), uch tilda `{ uz, ru, en }` |
| Modul nomi, darslar rejasi, «Mini App haqida», «GRE haqida» | `moduller.json` (yangi modul qo'shilsa, `guide.rows` ga ham qator yoziladi) |
| Ranglar | `src/css/style/00-asos.css` |
| Taymerli testlar (GRE Practice Tests, sinov testlari, dars ichidagi imtihon): taymer, o'tish, javob, yakunlash, yechimlar | umumiy dvigatel `src/js/app/83-taymerli-test.js` (`G.timedTest`); sahifalar va matnlar — `testlar/60-test.js`, `sinov/60-test.js`, `app/84-imtihon.js` |
| Matn o'lchami (A− … A++) | `app/20-holat.js` (`applyFs`, `--fs`), `css/style/13-matn-olchami.css`, Profil — `progress/80-profil.js` |
| «To'la ekran» (darsni o'qish rejimi) | `app/32-toliq-ekran.js` (`setFull`, `fsSync`, `fsInitTg`), `css/style/16-toliq-ekran.css` (`html.full`); ulanish — `30-telegram.js`, `50-marshrut.js` (goBack, render) |
| Matn o'lchami dars ichida («Aa» tugmasi, A− … A++) | `app/32-toliq-ekran.js` (`aaButtons`, `aaSet`; Profil bilan bitta `gre:fs`), `css/style/16-toliq-ekran.css` (`.fs-aa`, `.fs-size`) |
| ⭐ Saqlanganlar | `progress/62-saqlanganlar.js` (`doc.f`, `doc.fu`); server — `izoh-server/src/62-saqlangan-eslatma.js` (`fav` jadvali) |
| 🔔 Xatolar daftari eslatmasi | server `62-saqlangan-eslatma.js` (`remind`, `remindPump` — cron, `rm:off` tugmasi); Profil tugmasi — `80-profil.js` |
| Qidiruv (darslar, bo'limlar, tushunchalar, atamalar) | `lugat/` (sahifa `lugat`); indeks `darslar/qidiruv.json` — `tools/qidiruv_yig.py` (eksport va nashr yangilaydi) |
| Rasm versiyasi (kesh) | dars rasmlari `?v=<rv>` — `darslar/index.json` → `rv` (`tools/rasm_versiya.py`, `app/45-yuklash-rasm.js`: `rvOf`); testlar/sinov — `<meta name="rasm-v">` |
| Nashr (yig' + rasm + tekshiruv + ko'chirish) | `miniapp/nashr.bat` → `tools/nashr.py`; tekshiruv — `tools/tekshir.py` (GitHub'da `.github/workflows/tekshiruv.yml`) |
| Admin panel yuklanishi | `admin.js` index.html'ga ulanmaydi — faqat admin sahifasi ochilganda yuklanadi (`app/50-marshrut.js`: `loadAdmin`) |
| Bajarilish chizig'i (oyna tepasidagi yashil chiziq) | `src/js/app/36-chiziq.js`, `src/css/style/61-chiziq.css`, rangi `--chiziq`; testda `G.line(javob, jami)` |
| Nazariyaga yangi blok turi | `src/js/app/68-bloklar.js` (`data-a` ankeri bilan) |
| Darsga yangi bo'lim (tab) | `app/10-matnlar.js` (`T.tabs`, `TAB_ORDER`) + `app/70-dars.js`; izoh uchun `izoh/10-matnlar.js` va serverdagi `TABS` |
| Profilga yangi karta | `src/js/progress/80-profil.js` |
| Admin panelga bo'lim | `src/js/admin/30-sahifa.js` (`segs`) + yangi fayl; ma'lumoti `izoh-server/src/65-admin-api.js` |
| Yangi havola (`?startapp=...`) | `src/js/app/25-havolalar.js` |
| Serverga yangi `/api/...` | `izoh-server/src/20-marshrut.js` + funksiya uchun yangi fayl |

## Yangi funksiya (alohida modul) qo'shish
1. `src/js/yangi/10-asos.js` yarating:
```js
const G = window.GRE;
G.addView("yangi", async () => {
  G.header("GRE PHYSICS · UZ", "Yangi sahifa");
  G.view.innerHTML = `<section class="card">${G.esc("Salom")}</section>`;
}, () => ({ view: "home" }));          // «orqaga» qayerga qaytaradi
```
2. `index.html` oxiriga qo'shing: `<script src="yangi.js?v=1"></script>`.
3. `yig.bat`. Sahifani ochish: `G.go({ view: "yangi" })`.

Sahifa ma'lumot yuklasa, boshida `const live = G.fresh();` oling va har bir `await` dan keyin `if (!live()) return;` yozing —
sekin internetda eski sahifa yangisining ustiga chizilib qolmasligi uchun.

`window.GRE` dagi asosiy vositalar: `go`, `render`, `state`, `view`, `header`, `t`, `bi` (ikki tilli blok), `rich` (matn + formula),
`tex`, `esc`, `getJSON`, `store` (localStorage, `gre:` bilan), `haptic`, `zoomable`, `lang()`, `tg()`.

Hodisalar (`G.on(nom, f)`): `view` (har sahifadan keyin), `render` (dars bo'limi chizildi), `solution`, `answer`, `peek`, `quizload`,
`ptest` (GRE testi yakunlandi), `izoh`, `izohUnread`, `admin`.

## Ehtiyot bo'lish kerak bo'lgan joylar
- `data-a` ankerlari va `localStorage` kalitlari (`gre:pg`, `gre:<ID>:quiz`, `gre:<ID>:exam`, `gre:ptest:…`, `gre:sinov:…`) nomini
  o'zgartirmang: eski izohlar va o'quvchilar progressi shularga bog'langan.
- `mergeEntry` ikki joyda bir xil bo'lishi shart: `progress/35-birlashtirish.js` va `izoh-server/src/60-progress.js`.
- Vibratsiya faqat `G.haptic()` orqali.
- Foydalanuvchi yozgan matn HTML ga faqat `esc()` yoki `rich()` orqali qo'yiladi.
- `.prettierrc` — kod formati (VS Code'da Prettier kengaytmasi shu sozlamani oladi).
