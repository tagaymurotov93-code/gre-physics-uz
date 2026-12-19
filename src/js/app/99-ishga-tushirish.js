/* window.GRE interfeysi (boshqa modullar ishlatadi) va birinchi chizish. */

Object.assign(window.GRE, {
  state,
  go,
  render,
  fresh,
  T,
  t,
  rich,
  bi,
  esc,
  tex,
  getJSON,
  base,
  store,
  haptic,
  view,
  VER,
  FS,
  applyFs, // matn o'lchami: G.applyFs(0…3)
  RVER, // rasmlar versiyasi (index.html: <meta name="rasm-v">)
  sid,
  steps,
  biLoc,
  zoomable,
  header,
  LETTERS,
  TAB_ORDER,
  line: lineSet, // G.line(javob berilgan, jami) — test sahifalari (36-chiziq.js)
  lineBase, // G.lineBase(ulush, "<dars>:<bo'lim>") — progress.js
  timedTest, // taymerli test dvigateli (83-taymerli-test.js) — testlar.js, sinov.js
  modal: ttModal,
  addView(name, fn, back) {
    extViews[name] = fn;
    if (back) fn.back = back;
  },
  lang: () => lang,
  mono: () => isMono(state),
  tg: () => tg,
});

paintLang();
render();
syncBack();
