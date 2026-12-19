# -*- coding: utf-8 -*-
"""Nashr: Mini App'ni GitHub'ga tayyorlash — bitta buyruqda (Windows: miniapp/nashr.bat ni ikki marta bosing).

Qadamlar:
  1. Kod: src/ → app.js, style.css, … (yig.py) va gre-physics-uz/ ga ko'chirish.
  2. Rasmlar: yangi PNG lar 256 rangga siqiladi (rasm_siq.py; imagequant bo'lmasa — o'tkazib yuboriladi);
     o'zgargan darslarning rasm versiyasi (index.json → rv) yangilanadi — boshqa darslar rasmlari qayta yuklanmaydi.
  3. Umumiy lug'at (lugat.json) va qidiruv indeksi (qidiruv.json) yangilanadi.
  4. miniapp/ tekshiriladi (tekshir.py). Xato bo'lsa — to'xtaydi, gre-physics-uz ga hech narsa ko'chirilmaydi.
  5. Ma'lumot ko'chiriladi: darslar/, testlar/, sinov/, moduller.json, tools/*.py — faqat o'zgargan va yangi fayllar.
     gre-physics-uz da ortiqcha fayl o'chirilmaydi — faqat ro'yxati chiqadi.
  6. gre-physics-uz tekshiriladi. Keyin: GitHub Desktop → Commit → Push.
Ishlatish:  python miniapp/tools/nashr.py [--tez]   (--tez: siqilmagan PNG tekshiruvisiz)
"""
import filecmp
import os
import re
import shutil
import subprocess
import sys
import time

TOOLS = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(TOOLS)
BASE = os.path.dirname(APP)
REPO = os.path.join(BASE, "gre-physics-uz")
DATA = ["darslar", "testlar", "sinov"]
FILES = ["moduller.json"]
SKIP = re.compile(r"(-FC\d+[^/\\]*\.png|\.siq\.tmp|__pycache__|\.pyc)$", re.I)
sys.path.insert(0, TOOLS)


def step(n, text):
    print(f"\n[{n}/6] {text}")


def sync():
    """miniapp → gre-physics-uz: yangi va o'zgargan fayllar. Qaytaradi: (yangi, o'zgargan, faqat repoda)."""
    new = changed = 0
    extra = []
    pairs = [(os.path.join(APP, f), os.path.join(REPO, f)) for f in FILES]
    for d in DATA:
        for root, ds, fs in os.walk(os.path.join(APP, d)):
            ds[:] = [x for x in ds if x != "__pycache__"]
            for n in fs:
                a = os.path.join(root, n)
                if not SKIP.search(a):
                    pairs.append((a, os.path.join(REPO, os.path.relpath(a, APP))))
    for n in os.listdir(TOOLS):
        if n.endswith(".py"):
            pairs.append((os.path.join(TOOLS, n), os.path.join(REPO, "tools", n)))
    for a, b in pairs:
        if not os.path.exists(a):
            continue
        if not os.path.exists(b):
            os.makedirs(os.path.dirname(b), exist_ok=True)
            shutil.copy2(a, b)
            new += 1
        elif not filecmp.cmp(a, b, shallow=True):  # o'lcham va vaqt bir xil bo'lsa — bir xil; aks holda tarkib solishtiriladi
            shutil.copy2(a, b)
            changed += 1
    for d in DATA:
        for root, _, fs in os.walk(os.path.join(REPO, d)):
            for n in fs:
                b = os.path.join(root, n)
                if not SKIP.search(b) and not os.path.exists(os.path.join(APP, os.path.relpath(b, REPO))):
                    extra.append(os.path.relpath(b, REPO))
    return new, changed, extra


def main():
    fast = "--tez" in sys.argv
    t0 = time.time()
    if not os.path.isdir(REPO):
        print(f"✗ {REPO} topilmadi")
        return 1

    step(1, "Kod yig'ilmoqda (yig.py)")
    r = subprocess.run([sys.executable, os.path.join(TOOLS, "yig.py")])
    if r.returncode:
        print("✗ yig.py xato bilan tugadi — nashr to'xtatildi")
        return 1

    step(2, "Rasmlar siqilmoqda (rasm_siq.py)")
    import rasm_siq

    st = rasm_siq.siq_fayllar([os.path.join(APP, d) for d in DATA if os.path.isdir(os.path.join(APP, d))], quiet=True)
    if st:
        print(f"  siqildi: {st['256']}, asl qoldi: {st['asl']}, xato: {st['xato']}")
        import rasm_versiya

        ids = {re.split(r"[\\/]", os.path.relpath(p, os.path.join(APP, "darslar")))[0] for p in st["files"] if os.sep + "darslar" + os.sep in p}
        if ids:
            print(f"  rasm versiyasi yangilandi: {rasm_versiya.yangila(APP, sorted(ids))} ta dars")

    step(3, "Lug'at va qidiruv indeksi")
    import lugat_yig
    import qidiruv_yig

    n, _ = lugat_yig.build(APP)
    d, s, _ = qidiruv_yig.build(APP)
    print(f"  lugat.json: {n} atama · qidiruv.json: {d} dars, {s} yozuv")

    step(4, "miniapp/ tekshirilmoqda (tekshir.py)")
    import tekshir

    if tekshir.check(APP, fast=fast).err:
        print("\n✗ Xatolar bor — gre-physics-uz ga ko'chirilmadi. Xatolarni tuzatib, qayta ishga tushiring.")
        return 1

    step(5, "gre-physics-uz/ ga ko'chirilmoqda")
    new, changed, extra = sync()
    print(f"  yangi: {new}, o'zgargan: {changed}")
    if extra:
        print(f"  ! faqat gre-physics-uz da bor ({len(extra)} ta) — kerak bo'lmasa qo'lda o'chiring:")
        for x in extra[:15]:
            print("     ", x)

    step(6, "gre-physics-uz/ tekshirilmoqda")
    if tekshir.check(REPO, fast=fast).err:
        print("\n✗ gre-physics-uz da xato bor — Push qilmang, avval tuzating.")
        return 1
    print(f"\n✓ Tayyor ({time.time() - t0:.0f} s). Endi GitHub Desktop: Commit → Push.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
