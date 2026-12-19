# -*- coding: utf-8 -*-
"""Mini App ma'lumoti va kodini tekshiradi (nashrdan oldin va GitHub'da har push'da).

Ishlatish:
    python tools/tekshir.py                  shu papka (miniapp/ yoki gre-physics-uz/) ildizini tekshiradi
    python tools/tekshir.py <ildiz>          boshqa ildiz
        --github     GitHub Actions uchun: xatolar ::error:: izohi bilan, natija jadvali Summary'ga
        --tez        PNG belgilarini o'qimaydi (tezroq)
Tekshiruvlar:
  1. Barcha JSON fayllar o'qiladi (darslar, testlar, sinov, moduller.json).
  2. darslar/index.json dagi har dars papkasi va 5 ta fayli bor; ro'yxatda yo'q papka — ogohlantirish.
  3. Rasm havolalari: nazariya (fig), masala/test/mustaqil (figure), GRE va sinov testlari — fayl bor.
  4. lugat.json va qidiruv.json hamma darslarni qamraydi (aks holda ogohlantirish: lugat_yig.py / qidiruv_yig.py).
  5. index.html: skript va uslub fayllari bor, <meta name="rasm-v"> bor; JS sintaksisi (Node.js bo'lsa).
  6. Hajm: sayt ≤ 800 MB (ogohlantirish), ≤ 950 MB (xato, GitHub Pages chegarasi 1 GB); fayl ≤ 25 MB.
  7. Siqilmagan PNG (rasm_siq.py belgisi yo'q) — ogohlantirish.
Chiqish kodi: xato bo'lsa 1, aks holda 0.
"""
import json
import os
import re
import shutil
import subprocess
import sys

TOOLS = os.path.dirname(os.path.abspath(__file__))
LESSON_FILES = ["theory.json", "solved.json", "quiz.json", "homework.json", "glossary.json"]
MB = 1e6


class Report:
    def __init__(self, gh):
        self.gh, self.err, self.warn, self.info = gh, [], [], []

    def e(self, msg, f=None):
        self.err.append(msg)
        print(f"::error{' file=' + f if f else ''}::{msg}" if self.gh else f"✗ {msg}")

    def w(self, msg, f=None):
        self.warn.append(msg)
        print(f"::warning{' file=' + f if f else ''}::{msg}" if self.gh else f"! {msg}")

    def i(self, msg):
        self.info.append(msg)
        print(f"  {msg}")


def load(path, R, root):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except Exception as ex:
        R.e(f"JSON o'qilmadi: {os.path.relpath(path, root)} — {ex}", os.path.relpath(path, root))
        return None


def check(root, gh=False, fast=False):
    R = Report(gh)
    rel = lambda p: os.path.relpath(p, root).replace("\\", "/")
    D = os.path.join(root, "darslar")

    # 1–2. darslar
    idx = load(os.path.join(D, "index.json"), R, root) or []
    ids = [x.get("id") for x in idx]
    norv = [x.get("id") for x in idx if not x.get("rv")]
    if norv:
        R.w(f"darslar/index.json: {len(norv)} darsda rasm versiyasi (rv) yo'q ({', '.join(norv[:5])}) — python tools/rasm_versiya.py")
    load(os.path.join(root, "moduller.json"), R, root)
    dirs = {d for d in os.listdir(D) if os.path.isdir(os.path.join(D, d))} if os.path.isdir(D) else set()
    for d in sorted(dirs - set(ids)):
        R.w(f"darslar/{d}: index.json da yo'q (Mini App ko'rsatmaydi)")
    nfig = 0
    missing = []
    for lid in ids:
        base = os.path.join(D, lid)
        if lid not in dirs:
            R.e(f"darslar/{lid}: papka yo'q, lekin index.json da bor")
            continue
        data = {}
        for fn in LESSON_FILES:
            p = os.path.join(base, fn)
            if os.path.exists(p):
                data[fn] = load(p, R, root)
            elif not (fn == "glossary.json" and os.path.exists(os.path.join(base, "formulalar.json"))):
                R.e(f"darslar/{lid}/{fn} yo'q")
        # 3. rasm havolalari
        refs = set()
        for b in data.get("theory.json") or []:
            if isinstance(b, dict) and b.get("t") == "fig":
                refs.update(v for v in (b.get("src") or {}).values() if v)
        for fn in ("solved.json", "quiz.json", "homework.json"):
            for x in data.get(fn) or []:
                if isinstance(x, dict) and x.get("figure"):
                    refs.add(x["figure"])
        for r in refs:
            nfig += 1
            if not os.path.exists(os.path.join(base, r)):
                missing.append(f"darslar/{lid}/{r}")
    for name, folder in (("testlar", "testlar"), ("sinov", "sinov")):
        F = os.path.join(root, folder)
        if not os.path.isdir(F):
            continue
        for t in sorted(os.listdir(F)):
            tj = os.path.join(F, t, "test.json")
            if not os.path.exists(tj):
                continue
            T = load(tj, R, root) or {}
            for q in T.get("questions", []):
                if q.get("figure"):
                    nfig += 1
                    if not os.path.exists(os.path.join(F, t, q["figure"])):
                        missing.append(f"{folder}/{t}/{q['figure']}")
        if name == "testlar":
            load(os.path.join(F, "index.json"), R, root)
    for m in missing:
        R.e(f"rasm topilmadi: {m}", m)
    R.i(f"darslar: {len(ids)}; rasm havolalari: {nfig}, topilmagan: {len(missing)}")

    # 4. umumiy lug'at va qidiruv indeksi
    for fn, tool in (("lugat.json", "lugat_yig.py"), ("qidiruv.json", "qidiruv_yig.py")):
        p = os.path.join(D, fn)
        if not os.path.exists(p):
            R.w(f"darslar/{fn} yo'q — python tools/{tool}")
            continue
        j = load(p, R, root) or {}
        lack = [x for x in ids if x not in set(j.get("darslar", []))]
        if lack:
            R.w(f"darslar/{fn} eskirgan ({len(lack)} dars yo'q: {', '.join(lack[:5])}…) — python tools/{tool}")

    # 5. index.html va kod
    ih = os.path.join(root, "index.html")
    if os.path.exists(ih):
        html = open(ih, encoding="utf-8").read()
        for src in re.findall(r'(?:src|href)="([^"#?]+\.(?:js|css))', html):
            if not src.startswith("http") and not os.path.exists(os.path.join(root, src)):
                R.e(f"index.html: {src} fayli yo'q")
        if 'name="rasm-v"' not in html:
            R.w('index.html: <meta name="rasm-v"> yo\'q — rasm keshi yangilanmaydi')
        node = shutil.which("node")
        js = sorted(set(re.findall(r'src="([^"#?]+\.js)', html)) | {"admin.js"})
        if node:
            for f in js:
                p = os.path.join(root, f)
                if os.path.exists(p) and not f.startswith("lib/"):
                    r = subprocess.run([node, "--check", p], capture_output=True, text=True)
                    if r.returncode:
                        R.e(f"{f}: JS sintaksis xatosi — {(r.stderr.strip().splitlines() or ['?'])[-1]}", f)
        else:
            R.i("Node.js yo'q — JS sintaksisi tekshirilmadi")
    else:
        R.e("index.html yo'q")

    # 6–7. hajm va siqilmagan rasmlar
    total, big, raw, raw_b = 0, [], 0, 0
    skip_dirs = {".git", "node_modules", "_zaxira_sinf", "src", "tools", ".github"}
    for d, ds, fs in os.walk(root):
        ds[:] = [x for x in ds if x not in skip_dirs]
        for n in fs:
            p = os.path.join(d, n)
            s = os.path.getsize(p)
            total += s
            if s > 25 * MB:
                big.append((rel(p), s))
            if (
                not fast
                and n.lower().endswith(".png")
                and rel(p).split("/")[0] in ("darslar", "testlar", "sinov")
                and not re.search(r"-FC\d+", n)
            ):
                with open(p, "rb") as f:
                    if b"tEXtgre-siq\x00" not in f.read(4096):
                        raw += 1
                        raw_b += s
    for p, s in big:
        R.w(f"katta fayl: {p} ({s / MB:.0f} MB; GitHub chegarasi 100 MB)", p)
    if total > 950 * MB:
        R.e(f"sayt hajmi {total / MB:.0f} MB — GitHub Pages chegarasi (1 GB) ga juda yaqin")
    elif total > 800 * MB:
        R.w(f"sayt hajmi {total / MB:.0f} MB — 1 GB chegarasiga yaqinlashmoqda")
    R.i(f"sayt hajmi: {total / MB:.0f} MB")
    if raw:
        R.w(f"siqilmagan PNG: {raw} ta ({raw_b / MB:.1f} MB) — python tools/rasm_siq.py")

    if gh and os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as f:
            f.write(f"## Mini App tekshiruvi\n\n{'✅ Xato yo‘q' if not R.err else f'❌ Xatolar: {len(R.err)}'}"
                    f" · ogohlantirishlar: {len(R.warn)}\n\n")
            for m in R.info:
                f.write(f"- {m}\n")
            for m in R.err:
                f.write(f"- ❌ {m}\n")
            for m in R.warn:
                f.write(f"- ⚠️ {m}\n")
    print(f"\nNatija: xato {len(R.err)}, ogohlantirish {len(R.warn)}")
    return R


def main(argv=None):
    a = list(sys.argv[1:] if argv is None else argv)
    gh, fast = "--github" in a, "--tez" in a
    a = [x for x in a if not x.startswith("--")]
    root = os.path.abspath(a[0]) if a else os.path.dirname(TOOLS)
    return 1 if check(root, gh, fast).err else 0


if __name__ == "__main__":
    sys.exit(main())
