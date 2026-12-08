/* Imtihon rejimi: taymerni to'xtatish va CSS uslublari. */

let examTimer = null;
function stopExamTimer() {
  if (examTimer) {
    clearInterval(examTimer);
    examTimer = null;
  }
}

(function examCss() {
  if (document.getElementById("examCss")) return;
  const st = document.createElement("style");
  st.id = "examCss";
  st.textContent = `.exbar{position:sticky;top:0;z-index:5;display:flex;gap:8px;align-items:center;justify-content:space-between;background:var(--bg);border-radius:12px;padding:8px 12px;margin:0 0 10px;box-shadow:0 1px 3px rgba(0,0,0,.08)}
.exbar .tm{font-variant-numeric:tabular-nums;font-weight:800;font-size:20px;color:var(--primary)}.exbar .tm.low{color:var(--bad)}
.opt.sel{border-color:var(--primary);background:color-mix(in srgb,var(--primary) 9%,var(--card))}.opt.sel .l{background:var(--primary);color:#fff}
.exnav{display:flex;gap:8px;margin-top:12px}.exnav .btn{flex:1}.exgrid{display:grid;grid-template-columns:repeat(10,1fr);gap:4px;margin-top:10px}
.exgrid button{border:1px solid var(--line);background:var(--card);border-radius:7px;font-size:12px;font-weight:700;padding:6px 0;color:var(--hint);cursor:pointer;position:relative}
.exgrid button.a{background:color-mix(in srgb,var(--primary) 14%,var(--card));color:var(--primary)}.exgrid button.cur{outline:2px solid var(--accent)}
.exgrid button.f::after{content:"";position:absolute;top:2px;right:2px;width:6px;height:6px;border-radius:50%;background:var(--accent)}
.exgrid button.ok{background:var(--ok);color:#fff;border-color:var(--ok)}.exgrid button.bad{background:var(--bad);color:#fff;border-color:var(--bad)}
.exgrid button.nil{background:var(--bg2);color:var(--hint)}.extop{display:grid;grid-template-columns:1fr auto;gap:4px 10px;align-items:center;margin:6px 0}
.extop .bar{grid-column:1/3;height:6px;border-radius:99px;background:var(--bg2);overflow:hidden}.extop .bar>i{display:block;height:100%}
.exmode{display:block;text-align:left;width:100%;margin:8px 0;padding:14px}.exmode b{display:block;font-size:16px}.exmode span{font-size:13px;opacity:.85}
.exscale{font-size:30px;font-weight:800;color:var(--accent)}`;
  document.head.appendChild(st);
})();
