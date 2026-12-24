# -*- coding: utf-8 -*-
"""Dars chizmalarining yuqori sifatli (HD, 2×) nusxasini yasaydi — Mini App'da rasm kattalashtirilganda yuklanadi.

Ishlatish (Hujjatlar_GRE_Physics papkasida):
    python miniapp\\tools\\hd_rasmlar.py K10-L00

Darsning figures/*.py chizma skriptlari o'zgarishsiz ishga tushiriladi; faqat savefig ushlab olinadi:
rasm figures/hd/<nom>.png ga 2 marta katta dpi bilan yoziladi (oddiy figures/*.png ga TEGILMAYDI).
So'ng figures/hd/ miniapp/darslar/<ID>/figures/hd/ ga ko'chiriladi.
"""
import os, runpy, shutil, sys

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # miniapp/
BASE = os.path.dirname(APP)
K = 2  # kattalashtirish koeffitsiyenti


def find_lesson(code):
    for stage in sorted(os.listdir(BASE)):
        sp = os.path.join(BASE, stage)
        if os.path.isdir(sp) and stage[:2].isdigit():
            for d in os.listdir(sp):
                if d.upper().startswith(code.upper() + "-") and os.path.isdir(os.path.join(sp, d)):
                    return os.path.join(sp, d)
    sys.exit(f"{code} darsi topilmadi.")


def main(argv):
    lid = argv[0].upper()
    src = find_lesson(lid)
    figs = os.path.join(src, "figures")
    hd = os.path.join(figs, "hd")
    os.makedirs(hd, exist_ok=True)
    import matplotlib
    matplotlib.use("Agg")
    from matplotlib.figure import Figure

    orig = Figure.savefig
    made = []

    def savefig(self, fname, *a, dpi=None, **kw):
        p = os.fspath(fname)
        if not (isinstance(p, str) and p.lower().endswith(".png")):
            return None  # boshqa fayllar (pdf, svg) yozilmaydi
        out = os.path.join(hd, os.path.basename(p))
        orig(self, out, *a, dpi=(dpi if isinstance(dpi, (int, float)) else self.dpi) * K, **kw)
        made.append(os.path.basename(out))

    Figure.savefig = savefig
    sys.path.insert(0, figs)
    cwd = os.getcwd()
    os.chdir(figs)
    try:
        for f in sorted(os.listdir(figs)):
            if f.endswith("_figs.py"):
                runpy.run_path(os.path.join(figs, f), run_name="__main__")
    finally:
        os.chdir(cwd)
        Figure.savefig = orig
    base = set(n for n in os.listdir(figs) if n.endswith(".png"))
    extra = sorted(set(made) - base)
    miss = sorted(base - set(made))
    print(f"✓ {lid}: {len(made)} ta HD rasm → {os.path.relpath(hd, BASE)}")
    if extra:
        print("  ! oddiy nusxasi yo'q:", extra)
    if miss:
        print("  ! HD nusxasi yasalmadi:", miss)
    dst = os.path.join(APP, "darslar", lid, "figures", "hd")
    if os.path.isdir(os.path.dirname(dst)):
        os.makedirs(dst, exist_ok=True)
        for n in sorted(set(made) & base):
            shutil.copyfile(os.path.join(hd, n), os.path.join(dst, n))
        print(f"✓ miniapp/darslar/{lid}/figures/hd/ ga ko'chirildi")


if __name__ == "__main__":
    main(sys.argv[1:])
