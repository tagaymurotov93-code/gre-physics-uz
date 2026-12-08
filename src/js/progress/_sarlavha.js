/* GRE Physics Uz — shaxsiy progress va statistika (Mini App profili).
 *
 * Saqlash: localStorage["gre:pg"] (tezkor kesh, internetsiz ham ishlaydi) +
 *          server (Cloudflare Worker + D1) — window.PROGRESS_API berilgan va Telegram ichida bo'lsa.
 *          Server bo'lmasa yoki xato bersa — progress qurilmada saqlanib turadi, keyin sinxronlanadi.
 *
 * Ma'lumot modeli (doc):
 *   { v: 1, u: <ms>, last: { id, tab, u }, d: ["2026-11-24", ...] (faol kunlar),
 *     L: { "<DARS_ID>": { n, s, q, h, r, j, u } } }
 *   n — nazariyaning ko'rilgan qismi, 0..100 (95+ = o'qildi)
 *   s — ochilgan yechimlar bitmaskasi (S01 = 1-bit)
 *   q — testga BIRINCHI javoblar, har savolga bitta belgi:
 *       "-" javob yo'q, "*" javobdan oldin yechim ko'rilgan, "A".."E" to'g'ri, "a".."e" noto'g'ri,
 *       "+" yechim ko'rilgandan keyin javob berilgan (aniqlikka kirmaydi)
 *   h — mustaqil ish "Bajardim" (0/1)
 *   r — Xatolar daftarida qayta ishlab tuzatilgan savollar bitmaskasi (1–32-savol); rx — davomi (33–64, 65–96), faqat kerak bo'lsa
 *   j — har bo'limdagi oxirgi joy: { nazariya: "n40", masalalar: "S05", mustaqil: "H07" }
 *
 * Dars tugatilishi (har biri 25 %): nazariya oxirigacha ko'rildi; yechimlarning ≥ 2/3 qismi ochildi;
 * testning hamma savoliga javob berildi; mustaqil ish "Bajardim" deb belgilandi.
 *
 * app.js bilan aloqa (window.GRE): hodisalar view / solution / answer / peek / quizload, GRE.addView(...).
 */
