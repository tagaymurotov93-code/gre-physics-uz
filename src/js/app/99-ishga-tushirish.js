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
  applyTheme, // mavzu: G.applyTheme("auto" | "light" | "dark") (22-dizayn.js)
  applyTr, // inglizcha tarjima: G.applyTr(true | false)
  icon: ic, // chiziqli ikonka: G.icon("fikr")
  setFull, // «To'la ekran»: G.setFull(true | false)
  isFull: () => full,
  RVER, // testlar va sinov rasmlari versiyasi (index.html: <meta name="rasm-v">)
  rv: rvOf, // dars rasmlari versiyasi: G.rv("B0-L01")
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
