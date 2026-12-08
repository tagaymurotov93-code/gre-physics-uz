/* GRE Physics Uz — Telegram Mini App.
 * Ma'lumotlar: moduller.json (modullar, "GRE haqida"), darslar/index.json,
 *              darslar/<ID>/{theory, solved, quiz, homework, glossary}.json
 * Til qoidasi: UZ (yoki RU) tanlansa — har bir blok avval o'zbekcha (ruscha), ostida ko'k rangda inglizcha;
 *              EN tanlansa — faqat inglizcha.
 * Holat xotirada (URL "#" Telegram ma'lumotlari uchun band). Deep link: ?startapp=B0-L01 yoki ?dars=B0-L01&bolim=test
 * Aniq joy (izoh tizimi): ?startapp=B1-L11__masalalar__S05q3  yoki  ?dars=B1-L11&bolim=masalalar&joy=S05q3;
 *   izohni ochish: ?startapp=izoh__142. Har bir izohlanadigan blokda data-a="<joy>" (izoh.js ishlatadi):
 *   nazariya n<i> (jadval qatori n<i>r<k>), lug'at g<i>, masala S01 / S01s (shart) / S01f (rasm) / S01q<n> (qadam) / S01a (javob),
 *   (faqat o'zbekcha M9 moduli: B1U darslari, "Formulalar" bo'limi lugat o'rnida, sinov testlari — sinov.js)
 *   test Q01 / Q01s / Q01o<A-E> (variant) / Q01q<n> / Q01d<A-E> (tahlil), mustaqil H01.
 */
