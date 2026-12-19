/* Imtihon rejimi: joriy imtihonning taymerini to'xtatish (mashq rejimiga yoki boshqa darsga o'tganda).
 * Uslublari — css/style/33-imtihon.css; mantiqi — 83-taymerli-test.js. */

let examRun = null;
function stopExamTimer() {
  if (examRun) examRun.stop();
}
