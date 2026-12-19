/* Progress hujjati (doc): qurilmada saqlash, dars yozuvi, faol kunlar. */

const KEY = "pg";
const empty = () => ({ v: 1, u: 0, last: null, d: [], L: {} });
let doc = G.store.get(KEY, null);
if (!doc || doc.v !== 1 || typeof doc.L !== "object") doc = empty();
const dirty = new Set();
let metaDirty = false;
let favDirty = false; // «Saqlanganlar» (doc.f) serverga yuborilmagan o'zgarishi bor (62-saqlanganlar.js)
const now = () => Date.now();
const day = (ms = now()) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

let saveTimer = null;
function save(id) {
  doc.u = now();
  if (id) dirty.add(id);
  else metaDirty = true;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    G.store.set(KEY, doc);
  }, 150);
  Sync.schedule();
}

function flushLocal() {
  clearTimeout(saveTimer);
  G.store.set(KEY, doc);
}

function les(id) {
  let e = doc.L[id];
  if (!e) e = doc.L[id] = { n: 0, s: 0, q: "", h: 0, r: 0, j: {}, u: 0 };
  if (!e.j || typeof e.j !== "object") e.j = {};
  return e;
}

function active(id) {
  const d = day();
  if (doc.d[doc.d.length - 1] !== d) {
    doc.d.push(d);
    doc.d = doc.d.slice(-400);
    metaDirty = true;
  }
  if (id) les(id).u = now();
}

const setChar = (s, i, ch, len) => {
  s = (s || "").padEnd(Math.max(len, i + 1), "-");
  return s.slice(0, i) + ch + s.slice(i + 1);
};

const pop = (x) => {
  let c = 0;
  while (x) {
    c += x & 1;
    x >>>= 1;
  }
  return c;
};
