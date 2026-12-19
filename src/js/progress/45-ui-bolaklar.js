/* Kichik UI bo'laklari: chiziq, hafta nuqtalari, faollik jadvali. */

const bar = (x, cls = "") => `<div class="pg-bar ${cls}"><i style="width:${pct(x)}%"></i></div>`;
function weekDots() {
  const set = new Set(doc.d);
  let h = "";
  for (let k = 6; k >= 0; k--) {
    const d = day(now() - k * 864e5);
    h += `<i class="${set.has(d) ? "on" : ""}${k === 0 ? " today" : ""}"></i>`;
  }
  return `<span class="pg-week">${h}</span>`;
}

function heat() {
  // 8 hafta × 7 kun, ustunlar — haftalar (dushanbadan), oxirgi ustun — joriy hafta
  const set = new Set(doc.d);
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const wd = (today.getDay() + 6) % 7; // 0 = dushanba
  const startMs = today.getTime() - (wd + 7 * 7) * 864e5;
  let cells = "";
  for (let w = 0; w < 8; w++)
    for (let k = 0; k < 7; k++) {
      const ms = startMs + (w * 7 + k) * 864e5;
      const fut = ms > today.getTime();
      cells += `<i style="grid-column:${w + 2};grid-row:${k + 1}" class="${fut ? "fut" : set.has(day(ms)) ? "on" : ""}"></i>`;
    }
  const labels = T.wd[L()] || T.wd.en;
  return `<div class="pg-heat">${labels.map((x, k) => `<span style="grid-column:1;grid-row:${k + 1}">${k % 2 ? "" : esc(x)}</span>`).join("")}${cells}</div>`;
}

function ring(p) {
  return `style="--p:${pct(p)}"`;
}
