/* GRE Physics Uz — izoh (fikr) tizimi.
 * O'quvchi dars ichidagi istalgan blokka (paragraf, formula, rasm, masala qadami, test varianti, lug'at atamasi)
 * savol / xato / taklif yozadi -> server (Cloudflare Worker, izoh-config.js dagi IZOH_API) -> admin guruh (@GREPhysicsUz_bot).
 * Admin javobi bot orqali o'quvchiga keladi va shu yerda, "Mening izohlarim" ro'yxatida ko'rinadi.
 * Joy aniqligi: har bir blokda data-a="<joy>" (app.js qo'yadi) + belgilangan parcha (matn, formula LaTeX'i, rasm).
 * IZOH_API bo'sh bo'lsa — modul o'chiq (tugma ko'rinmaydi).
 */
