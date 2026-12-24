/* Profil sahifasi. */

G.addView(
  "profil",
  async () => {
    const live = G.fresh();
    await meta();
    if (!live()) return;
    const v = G.view;
    G.header("GRE PHYSICS · UZ", t(T.profile));
    const tt = totals();
    const w = G.tg() || (window.Telegram && window.Telegram.WebApp);
    const user = w && w.initDataUnsafe && w.initDataUnsafe.user;
    const ids = order();

    const mods = MODS.modules
      .filter((m) => !m.about && !m.tests)
      .map((m) => {
        const mi = IDX.filter((x) => x.module === m.id).map((x) => x.id);
        const dn = mi.filter((id) => parts(id).frac >= 1).length;
        const f = mi.length ? mi.reduce((s, id) => s + parts(id).frac, 0) / mi.length : 0;
        return `<div class="pg-mod"><div class="pg-mh"><span>${m.icon || ""} ${esc(t(m.title))}</span>
        <span class="muted">${mi.length ? `✓ ${dn} / ${mi.length}` : `${m.planned || 0} ${esc(t(T.planned))}`}</span></div>${mi.length ? bar(f, "thin") : ""}</div>`;
      })
      .join("");

    // davom etayotgan darslar — modullar bo'yicha yig'ilgan (yopiq) guruhlar; guruh ichida oxirgi ochilgani tepada
    const prog = ids
      .filter((id) => {
        const p = parts(id);
        return p.any && p.frac < 1;
      })
      .sort((a, b) => ((doc.L[b] || {}).u || 0) - ((doc.L[a] || {}).u || 0));
    const progRow = (id) => {
      const p = parts(id);
      return `<button class="lrow pg-row" data-res="${id}">
        <div class="lnum pg-part" ${ring(p.frac)}></div><div class="lbody"><div class="lhead"><span class="code">${id}</span>
        <span class="chip">${pct(p.frac)}%</span></div><div class="lt">${esc(t(info(id).title))}</div>
        <div class="muted pg-sub">${partsLine(id)}</div></div><div class="chev">›</div></button>`;
    };
    const progHtml = prog.length
      ? MODS.modules
          .filter((m) => !m.about && !m.tests)
          .map((m) => {
            const g = prog.filter((id) => info(id).module === m.id);
            if (!g.length) return "";
            const avg = g.reduce((s, id) => s + parts(id).frac, 0) / g.length;
            return `<details class="pg-grp"><summary><span class="pg-gt">${m.icon || ""} ${esc(t(m.title))}</span>
          <span class="chip">${esc(tf(T.nLessons, g.length))} · ${pct(avg)}%</span></summary>${g.map(progRow).join("")}</details>`;
          })
          .join("")
      : `<div class="muted">${esc(t(T.nothing))}</div>`;

    const weak = ids
      .map((id) => ({ id, a: accOf((doc.L[id] || {}).q) }))
      .filter((x) => x.a.n >= 5 && x.a.p < 0.7)
      .sort((a, b) => a.a.p - b.a.p)
      .slice(0, 3);
    const weakHtml = weak.length
      ? `<section class="card"><h2>${esc(t(T.weak))}</h2><div class="muted">${esc(t(T.weakNote))}</div>
      ${weak
        .map(
          (x) => `<button class="lrow pg-row" data-test="${x.id}"><div class="lnum pg-weak">${pct(x.a.p)}</div>
        <div class="lbody"><div class="lhead"><span class="code">${x.id}</span><span class="chip">${x.a.ok}/${x.a.n}</span></div>
        <div class="lt">${esc(t(info(x.id).title))}</div></div><div class="chev">›</div></button>`,
        )
        .join("")}</section>`
      : "";

    const mist = mistakes();
    const anyQuiz = tt.ok + tt.bad > 0;
    v.innerHTML = `
      ${user && user.first_name ? `<div class="pg-hello">${esc(tf(T.hello, user.first_name))}</div>` : ""}
      <div class="pg-tiles">
        <div class="card"><b>${tt.done}<small> / ${tt.ready}</small></b><span>${esc(t(T.doneL))}</span></div>
        <div class="card"><b>${tt.started}</b><span>${esc(t(T.started))}</span></div>
        <div class="card"><b>${tt.acc == null ? "—" : pct(tt.acc) + "%"}</b><span>${esc(t(T.accL))}${anyQuiz ? ` · ${tt.ok + tt.bad} ${esc(t(T.answers))}` : ""}</span></div>
        <div class="card"><b>${tt.d30}</b><span>${esc(t(T.days30))}</span></div>
      </div>
      ${G.izoh && G.izoh.inTg() ? `<section class="card pg-qa" id="pgQa"></section>` : ""}
      <section class="card"><h2>${esc(t(T.mist))}</h2><div class="muted">${esc(t(T.mistTxt))}</div>
        ${
          mist.length
            ? `<button class="btn wide pg-go" id="pgMist">${esc(tf(T.mistGo, mist.length))}</button>`
            : `<div class="pg-none">${esc(anyQuiz ? t(T.mistNone) : "—")}</div>`
        }</section>
      ${favCard()}
      <section class="card"><h2>${esc(t(T.inprog))}</h2>${progHtml}</section>
      ${weakHtml}
      <section class="card"><h2>${esc(t(T.modules))}</h2>${mods}</section>
      <section class="card"><h2>${esc(t(T.activity))}</h2>${heat()}</section>
      ${G.isAdmin ? `<p><button class="btn wide" id="pgAdmin">${esc(t(T.admin))}</button></p>` : ""}
      <section class="card"><b>${esc(t(T.fs))}</b><div class="muted">${esc(t(T.fsTxt))}</div>
        <div class="pg-fs" role="group" aria-label="${esc(t(T.fs))}">${["A−", "A", "A+", "A++"]
          .map((l, i) => `<button data-fs="${i}" class="${i === G.store.get("fs", 1) ? "on" : ""}">${l}</button>`)
          .join("")}</div></section>
      <section class="card"><b>${esc(t(T.theme))}</b><div class="muted">${esc(t(T.themeTxt))}</div>
        <div class="pg-fs pg-th" role="group" aria-label="${esc(t(T.theme))}">${["auto", "light", "dark"]
          .map((k) => `<button data-th="${k}" class="${k === G.store.get("theme", "auto") ? "on" : ""}">${esc(t(T.th[k]))}</button>`)
          .join("")}</div></section>
      ${
        L() !== "en"
          ? `<label class="card pg-set"><span><b>${esc(t(T.trT))}</b><span class="muted">${esc(t(T.trTxt))}</span></span>
        <input type="checkbox" role="switch" id="pgTr" ${G.store.get("tr", false) ? "checked" : ""}></label>`
          : ""
      }
      ${
        Sync.enabled() && Sync.remind() !== null
          ? `<label class="card pg-set"><span><b>${esc(t(T.remT))}</b><span class="muted">${esc(t(T.remTxt))}</span>
        <span class="pg-remmsg" id="pgRemMsg" hidden></span></span>
        <input type="checkbox" role="switch" id="pgRem" ${Sync.remind() ? "checked" : ""}></label>`
          : ""
      }
      ${
        w && w.initData
          ? `<label class="card pg-set"><span><b>${esc(t(T.vib))}</b><span class="muted">${esc(t(T.vibTxt))}</span></span>
        <input type="checkbox" role="switch" id="pgVib" ${G.store.get("haptic", true) ? "checked" : ""}></label>`
          : ""
      }
      <div class="muted pg-note">${esc(t(Sync.gone() ? T.paused : Sync.enabled() ? T.synced : T.local))}</div>
      <p><button class="btn ghost wide pg-reset" id="pgReset">${esc(t(T.reset))}</button></p>
      ${
        Sync.gone()
          ? `<section class="card pg-priv"><h2>${esc(t(T.privDoneT))}</h2><div class="muted">${esc(t(T.privDone))}</div></section>`
          : Sync.enabled()
          ? `<section class="card pg-priv"><h2>🔒 ${esc(t(T.privT))}</h2><div class="muted">${esc(t(T.privTxt))}</div>
        <div class="pg-privmsg" id="pgPrivMsg" hidden></div>
        <button class="btn ghost wide pg-reset" id="pgForget">${esc(t(T.privDel))}</button></section>`
          : ""
      }`;
    favBind(v);
    const rm = $("#pgRem");
    if (rm)
      rm.addEventListener("change", async () => {
        const want = rm.checked,
          msg = $("#pgRemMsg");
        const show = (k) => {
          msg.textContent = k ? t(T[k]) : "";
          msg.hidden = !k;
        };
        rm.disabled = true;
        show(null);
        try {
          // yoqishdan oldin: bot o'quvchiga yoza olishi kerak (Telegram ruxsati)
          if (want && user && !user.allows_write_to_pm && w.requestWriteAccess) {
            const ok = await new Promise((res) => {
              try {
                w.requestWriteAccess((x) => res(!!x));
              } catch {
                res(false);
              }
            });
            if (!ok) {
              rm.checked = false;
              show("remNoWrite");
              return;
            }
          }
          const j = await Sync.remindSet(want);
          rm.checked = !!(j && j.on);
          if (want && j && j.on && j.reach === 0) show("remNoWrite");
          G.haptic();
        } catch {
          rm.checked = !want;
          show("remErr");
        } finally {
          rm.disabled = false;
        }
      });
    v.querySelectorAll(".pg-fs:not(.pg-th) button").forEach((b) =>
      b.addEventListener("click", () => {
        const k = G.applyFs(+b.dataset.fs);
        G.store.set("fs", k);
        v.querySelectorAll(".pg-fs:not(.pg-th) button").forEach((x) => x.classList.toggle("on", +x.dataset.fs === k));
        G.haptic();
      }),
    );
    v.querySelectorAll(".pg-th button").forEach((b) =>
      b.addEventListener("click", () => {
        const k = G.applyTheme(b.dataset.th);
        G.store.set("theme", k);
        v.querySelectorAll(".pg-th button").forEach((x) => x.classList.toggle("on", x.dataset.th === k));
        G.haptic();
      }),
    );
    const trb = $("#pgTr");
    if (trb)
      trb.addEventListener("change", () => {
        G.store.set("tr", G.applyTr(trb.checked));
        G.haptic();
      });
    const vb = $("#pgVib");
    if (vb)
      vb.addEventListener("change", () => {
        G.store.set("haptic", vb.checked);
        G.haptic();
      });
    const ab = $("#pgAdmin");
    if (ab) ab.addEventListener("click", () => G.go({ view: "admin" }));
    const fb = $("#pgForget");
    if (fb) {
      let armedF = false;
      fb.addEventListener("click", async (ev) => {
        const btn = ev.currentTarget;
        if (!armedF) {
          armedF = true;
          btn.textContent = t(T.privAsk);
          btn.classList.add("pg-danger");
          setTimeout(() => {
            armedF = false;
            const b = $("#pgForget");
            if (b && !b.disabled) {
              b.textContent = t(T.privDel);
              b.classList.remove("pg-danger");
            }
          }, 4000);
          return;
        }
        btn.disabled = true;
        const ok = await Sync.forget();
        const msg = $("#pgPrivMsg");
        if (ok) {
          doc = empty();
          dirty.clear();
          metaDirty = false;
          flushLocal();
          try {
            Object.keys(localStorage)
              .filter((k) => /^gre:(B\d+[A-Z]?|K\d+A?)-L\d+:(quiz|ans)$/.test(k) || k === "gre:ln") // gre:ln — bajarilish chizig'i
              .forEach((k) => localStorage.removeItem(k));
          } catch {}
          review = null;
          goneNote = true; // bosh sahifada bir marta «o'chirildi» kartasi
          G.haptic("warning");
          // ekspert taklifi: o'chirilgandan keyin profilda qolib, tugmani yana bosishga undamaslik — bosh sahifaga, toza holatda.
          // location.reload() emas: qayta yuklash GET /api/progress bilan users qatorini darhol qayta yaratardi.
          G.go({ view: "home" });
        } else {
          btn.disabled = false;
          armedF = false;
          btn.textContent = t(T.privDel);
          btn.classList.remove("pg-danger");
          if (msg) {
            msg.hidden = false;
            msg.textContent = t(T.privErr);
          }
        }
      });
    }
    v.querySelectorAll("[data-res]").forEach((b) =>
      b.addEventListener("click", () => {
        const id = b.dataset.res,
          p = parts(id);
        const tab = ["nazariya", "masalalar", "test", "mustaqil"].find((k) => p[k] < 1) || "nazariya";
        G.go({
          view: "lesson",
          id,
          tab,
          joy: tab === "test" ? null : (doc.L[id].j || {})[tab] || null,
          mod: info(id).module,
        });
      }),
    );
    v.querySelectorAll("[data-test]").forEach((b) =>
      b.addEventListener("click", () =>
        G.go({ view: "lesson", id: b.dataset.test, tab: "test", mod: info(b.dataset.test).module }),
      ),
    );
    const qa = $("#pgQa");
    if (qa) {
      paintQa(qa);
      G.izoh.refresh().then(() => {
        const q = $("#pgQa");
        if (q) paintQa(q);
      });
    }
    const mb = $("#pgMist");
    if (mb)
      mb.addEventListener("click", () => {
        review = null;
        G.go({ view: "xatolar" });
      });
    let armed = false;
    $("#pgReset").addEventListener("click", async (ev) => {
      if (!armed) {
        armed = true;
        ev.currentTarget.textContent = t(T.resetAsk);
        ev.currentTarget.classList.add("pg-danger");
        setTimeout(() => {
          armed = false;
          const b = $("#pgReset");
          if (b) {
            b.textContent = t(T.reset);
            b.classList.remove("pg-danger");
          }
        }, 4000);
        return;
      }
      doc = { ...empty(), f: doc.f, fu: doc.fu }; // «Saqlanganlar» progress emas — qoladi
      dirty.clear();
      metaDirty = false;
      flushLocal();
      try {
        Object.keys(localStorage)
          .filter((k) => /^gre:(B\d+[A-Z]?|K\d+A?)-L\d+:(quiz|ans)$/.test(k) || k === "gre:ln") // gre:ln — bajarilish chizig'i
          .forEach((k) => localStorage.removeItem(k));
      } catch {}
      await Sync.reset();
      G.haptic("warning");
      G.render();
    });
  },
  () => ({ view: "home" }),
);
