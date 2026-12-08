/*
 * GRE Practice Tests — full-length, timed practice exams (English only).
 * Views (registered through window.GRE.addView, see app.js):
 *   tests          — list of the 30 practice tests            (?sahifa=testlar, startapp=testlar)
 *   ptest + tid    — one test: start → exam → results → solutions  (?test=T01, startapp=testlar__T01)
 * Data: testlar/index.json, testlar/<ID>/test.json, testlar/<ID>/figures/*.png
 * State (localStorage, via GRE.store): gre:ptest:<ID> = {t0, a, f, i, fin, tf, timeUp}; gre:ptest:<ID>:hist = [attempts]
 * The interface of this module is always in English, whatever language the rest of the app uses.
 */
