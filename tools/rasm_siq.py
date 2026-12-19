# -*- coding: utf-8 -*-
"""Mini App rasmlarini siqish: PNG → 256 rangli PNG (libimagequant), sifat nazorati bilan.

Ishlatish (Hujjatlar_GRE_Physics papkasida):
    python miniapp/tools/rasm_siq.py                  miniapp/ va gre-physics-uz/ dagi darslar, testlar, sinov
    python miniapp/tools/rasm_siq.py <papka|fayl> ...  faqat ko'rsatilganlar
        --tekshir    hech narsa yozmaydi: siqilmagan rasmlar soni va hajmi
        --vaqt N     N soniyadan keyin yangi rasm olmaydi (qayta ishga tushirilsa, qolganidan davom etadi)
        --jobs N     parallel jarayonlar soni (standart: protsessor yadrolari)

Qoidalar:
  * Ishlangan rasmga PNG matn belgisi yoziladi (tEXt «gre-siq») — qayta ishlanmaydi. Qiymati: «256» — siqildi,
    «asl» — sifat nazoratidan o'tmadi yoki yutuq 10% dan kam, asl tasvir qoldi.
  * Sifat nazorati (oq fonda): o'lcham bir xil; 16 pog'onadan katta rang xatosi bor piksellar ≤ 0.03%, o'rtacha xato ≤ 1;
    shaffoflik farqi ≤ 2. O'lchov (2026-12-19, 10 707 rasm): hajm ×0.344, o'rtacha xato 0.033; 19 ta spektr/gradient rasm asl qoldi.
  * Yozilgan fayl qayta o'qib solishtiriladi; mos kelmasa asl baytlar qaytariladi.
  * miniapp/X va gre-physics-uz/X da bir xil asl fayl bo'lsa, natija bir marta hisoblanib ikkalasiga yoziladi.
  * Rasm versiyasi: darslar rasmlari — har dars o'zining rv si bilan (rasm_versiya.py, index.json); GRE va sinov testlari
    rasmlari o'zgarsa — index.html dagi <meta name="rasm-v"> yangilanadi. Kod versiyasi rasmlarga ta'sir qilmaydi.
  * Formula kartochkalari (*-FC*.png) va dars manbalari (00-…, 01-… papkalar) ga tegilmaydi: Telegram postlari va PDF
    asl rasmlar bilan ishlaydi.
Kerak: pip install imagequant pillow numpy   (imagequant bo'lmasa — hech narsa o'zgartirilmaydi, ogohlantirish chiqadi)
"""
import argparse
import io
import os
import re
import struct
import sys
import time
import zlib
from concurrent.futures import ProcessPoolExecutor, wait, FIRST_COMPLETED

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # miniapp/
BASE = os.path.dirname(APP)
ROOTS = [APP, os.path.join(BASE, "gre-physics-uz")]
SUBDIRS = ["darslar", "testlar", "sinov"]
KEY = b"gre-siq"
SKIP = re.compile(r"-FC\d+[^/\\]*\.png$", re.I)  # formula kartochkalari — Mini App ishlatmaydi
LIMIT = {"frac16": 0.0003, "mean": 1.0, "alpha": 2, "gain": 0.90}  # 0.0003: silliq rang o'tishli (spektr) rasmlar asl qoladi


def has_mark(path):
    try:
        with open(path, "rb") as f:
            head = f.read(4096)
    except OSError:
        return True
    return (b"tEXt" + KEY + b"\x00") in head


def with_mark(png, value):
    """PNG baytlariga IHDR dan keyin tEXt belgisini qo'shadi (tasvir qayta kodlanmaydi)."""
    data = KEY + b"\x00" + value.encode()
    chunk = struct.pack(">I", len(data)) + b"tEXt" + data + struct.pack(">I", zlib.crc32(b"tEXt" + data) & 0xFFFFFFFF)
    return png[:33] + chunk + png[33:]  # 8 bayt imzo + IHDR (25 bayt)


def available():
    try:
        import imagequant  # noqa: F401
        import numpy  # noqa: F401
        return True
    except ImportError:
        return False


def compress(orig):
    """Asl PNG baytlari → (natija baytlari, holat, izoh). Holat: «256» yoki «asl»."""
    import imagequant
    import numpy as np
    from PIL import Image

    src = Image.open(io.BytesIO(orig))
    src.load()
    rgba = src.convert("RGBA")
    try:
        q = imagequant.quantize_pil_image(rgba, dithering_level=1.0, max_colors=256, min_quality=80, max_quality=98)
    except Exception as e:  # kerakli sifatga 256 rang bilan erishib bo'lmadi
        return with_mark(orig, "asl"), "asl", f"kvantlash: {e}"
    buf = io.BytesIO()
    q.save(buf, "PNG", compress_level=9)
    out = buf.getvalue()
    new = Image.open(io.BytesIO(out)).convert("RGBA")
    if new.size != rgba.size:
        return with_mark(orig, "asl"), "asl", "o'lcham o'zgardi"
    a = np.asarray(rgba).astype(np.int16)
    b = np.asarray(new).astype(np.int16)
    alpha = int(np.abs(a[..., 3] - b[..., 3]).max())

    def on_white(x):
        al = x[..., 3:4] / 255.0
        return x[..., :3] * al + 255 * (1 - al)

    d = np.abs(on_white(a) - on_white(b)).max(axis=2)
    frac16, mean = float((d > 16).mean()), float(d.mean())
    note = f"xato>16 {frac16 * 100:.3f}%, o'rtacha {mean:.2f}, alpha {alpha}"
    if frac16 > LIMIT["frac16"] or mean > LIMIT["mean"] or alpha > LIMIT["alpha"]:
        return with_mark(orig, "asl"), "asl", "sifat: " + note
    out = with_mark(out, "256")
    if len(out) > LIMIT["gain"] * len(orig):
        return with_mark(orig, "asl"), "asl", f"yutuq kam ({len(out) / len(orig):.2f})"
    return out, "256", note


def process(paths):
    """Bitta nisbiy yo'lning barcha nusxalari (bir nechta ildizda). Har xil asl tarkib alohida hisoblanadi."""
    res = []
    done = {}
    for p in paths:
        try:
            with open(p, "rb") as f:
                orig = f.read()
            if (b"tEXt" + KEY + b"\x00") in orig[:4096]:
                res.append((p, "bor", len(orig), len(orig), ""))
                continue
            if orig not in done:
                done[orig] = compress(orig)
            out, state, note = done[orig]
            tmp = p + ".siq.tmp"  # avval vaqtinchalik faylga, keyin bir harakatda almashtirish: uzilsa ham asl fayl butun
            with open(tmp, "wb") as f:
                f.write(out)
            with open(tmp, "rb") as f:
                back = f.read()
            if back != out:
                res.append((p, "xato", len(orig), len(orig), "vaqtinchalik fayl mos kelmadi — asl fayl o'zgarmadi"))
                continue
            os.replace(tmp, p)
            res.append((p, state, len(orig), len(out), note))
        except Exception as e:
            res.append((p, "xato", 0, 0, repr(e)))
    return res


def collect(targets):
    """nisbiy yo'l → [to'liq yo'llar]: bir xil nisbiy yo'ldagi nusxalar birga ishlanadi."""
    groups = {}
    for t in targets:
        t = os.path.abspath(t)
        root = next((r for r in ROOTS if t == r or t.startswith(r + os.sep)), os.path.dirname(t))
        files = [t] if os.path.isfile(t) else [os.path.join(d, n) for d, _, ns in os.walk(t) for n in ns]
        for p in files:
            if p.lower().endswith(".png") and not SKIP.search(p):
                groups.setdefault(os.path.relpath(p, root), []).append(p)
    return groups


def bump(root):
    """index.html dagi rasm versiyasini yangilaydi."""
    idx = os.path.join(root, "index.html")
    if not os.path.exists(idx):
        return
    with open(idx, encoding="utf-8") as f:
        h = f.read()
    h2 = re.sub(r'(<meta name="rasm-v" content=")\d+(")', r"\g<1>" + time.strftime("%Y%m%d%H%M") + r"\2", h)
    if h2 == h and 'name="rasm-v"' not in h:
        print(f"! {idx}: <meta name=\"rasm-v\"> yo'q — rasm keshi yangilanmaydi")
    elif h2 != h:
        with open(idx, "w", encoding="utf-8", newline="\n") as f:
            f.write(h2)


def siq_fayllar(paths, jobs=None, limit=None, quiet=False):
    """Boshqa skriptlar uchun (eksport.py): fayllar/papkalarni siqadi; natija statistikasini qaytaradi."""
    if not available():
        print("! rasm_siq: imagequant o'rnatilmagan (pip install imagequant) — rasmlar siqilmadi")
        return None
    t0 = time.time()  # vaqt chegarasi fayllarni ko'zdan kechirishni ham o'z ichiga oladi
    groups = collect(paths)
    todo = [ps for ps in groups.values() if not all(has_mark(p) for p in ps)]
    st = {"256": 0, "asl": 0, "bor": 0, "xato": 0, "old": 0, "new": 0, "qoldi": 0, "files": []}
    changed_roots = set()
    jobs = jobs or os.cpu_count() or 2
    with ProcessPoolExecutor(jobs) as ex:
        it = iter(todo)
        taken = 0
        running = set()
        stop = False
        while True:
            while not stop and len(running) < jobs * 2:
                if limit and time.time() - t0 > limit:
                    stop = True
                    break
                ps = next(it, None)
                if ps is not None:
                    taken += 1
                if ps is None:
                    stop = True
                    break
                running.add(ex.submit(process, ps))
            if not running:
                break
            fin, running = wait(running, return_when=FIRST_COMPLETED)
            for fu in fin:
                for p, state, a, b, note in fu.result():
                    st[state] += 1
                    if state in ("256", "asl"):
                        st["old"] += a
                        st["new"] += b
                        st["files"].append(p)
                        # darslar rasmlari — dars versiyasi (rasm_versiya.py); umumiy rasm-v faqat testlar va sinov uchun
                        if os.sep + "darslar" + os.sep not in p:
                            changed_roots.update(r for r in ROOTS if p.startswith(r + os.sep))
                    if state == "xato" or (state == "asl" and not quiet):
                        print(f"  {state}: {p} — {note}")
    for r in changed_roots:
        bump(r)
    st["qoldi"] = len(todo) - taken
    st["vaqt"] = round(time.time() - t0, 1)
    return st


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("targets", nargs="*")
    ap.add_argument("--tekshir", action="store_true")
    ap.add_argument("--vaqt", type=float)
    ap.add_argument("--jobs", type=int)
    a = ap.parse_args(argv)
    targets = a.targets or [os.path.join(r, s) for r in ROOTS for s in SUBDIRS if os.path.isdir(os.path.join(r, s))]
    if a.tekshir:
        groups = collect(targets)
        files = [p for ps in groups.values() for p in ps]
        raw = [p for p in files if not has_mark(p)]
        print(f"Rasmlar: {len(files)}; siqilmagan: {len(raw)} ({sum(os.path.getsize(p) for p in raw) / 1e6:.1f} MB)")
        return 0
    st = siq_fayllar(targets, a.jobs, a.vaqt)
    if st is None:
        return 1
    print(f"Siqildi: {st['256']}, asl qoldi: {st['asl']}, avval ishlangan: {st['bor']}, xato: {st['xato']} | "
          f"{st['old'] / 1e6:.1f} MB → {st['new'] / 1e6:.1f} MB | {st['vaqt']} s"
          + (f" | qoldi: {st['qoldi']} (qayta ishga tushiring)" if st.get("qoldi") else ""))
    return 1 if st["xato"] else 0


if __name__ == "__main__":
    sys.exit(main())
