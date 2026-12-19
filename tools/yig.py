# -*- coding: utf-8 -*-
"""Mini App va server kodini yig'adi:  src/ dagi kichik fayllar  ->  app.js, style.css, ..., worker.js

Ishlatish: miniapp\\yig.bat ni ikki marta bosing  (yoki: python miniapp\\tools\\yig.py)
    --tekshir    hech narsa yozmaydi; tayyor fayllar src/ ga mosligini tekshiradi
    --majburan   tayyor faylda qo'lda qilingan o'zgarish bo'lsa ham ustidan yozadi

Qoidalar:
  * src/js/<nom>/*.js    -> <nom>.js     (bitta umumiy funksiya ichida, fayl nomi tartibida)
  * src/css/<nom>/*.css  -> <nom>.css    (fayl nomi tartibida; tartib muhim)
  * izoh-server/src/*.js -> izoh-server/worker.js  (Cloudflare'ga shu fayl qo'yiladi)
  * _sarlavha.js — faylning umumiy izohi, eng boshiga qo'yiladi
Kod o'zgargan bo'lsa, index.html dagi ?v= yangilanadi va kod gre-physics-uz/ ga ko'chiriladi.
Qo'shimcha kutubxona kerak emas; kompyuterda Node.js bo'lsa, sintaksis ham tekshiriladi.
"""
import hashlib
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # miniapp/ (yoki gre-physics-uz/)
BASE = os.path.dirname(APP)
SERVER = os.path.join(BASE, "izoh-server")
REPO = os.path.join(BASE, "gre-physics-uz")
# index.html ga ulanmaydigan, kerak bo'lganda yuklanadigan fayllar (app/50-marshrut.js: loadAdmin)
LAZY = {"admin.js"}
MARK = re.compile(r"^/\* AVTOMATIK YIG'ILGAN.*nazorat: ([0-9a-f]{12}) \*/\n", re.M)


def read(path):
    with open(path, encoding="utf-8-sig", newline=None) as f:  # BOM va Windows qator oxirlari ahamiyatsiz
        return f.read()


def write(path, text):
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def digest(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()[:12]


def build(folder, ext, label, wrap):
    """Papkadagi fayllarni nomi tartibida bitta matnga birlashtiradi."""
    names = sorted(n for n in os.listdir(folder) if n.endswith(ext) and not n.startswith("_"))
    head = os.path.join(folder, "_sarlavha" + ext)
    out = [read(head).strip() + "\n"] if os.path.exists(head) else []
    if wrap:
        out.append('(() => {\n"use strict";\n')
    for n in names:
        out.append(f"\n/* ===== {label}/{n} ===== */\n{read(os.path.join(folder, n)).strip()}\n")
    if wrap:
        out.append("})();\n")
    body = "".join(out)
    how = "miniapp/yig.bat"
    return f"/* AVTOMATIK YIG'ILGAN FAYL — bu yerda tahrirlamang. Manba: {label}/ · yig'ish: {how} · nazorat: {digest(body)} */\n" + body


def hand_edited(path):
    """Tayyor fayl yig'ilganidan keyin qo'lda o'zgartirilganmi (yoki eski, belgisiz faylmi)."""
    if not os.path.exists(path):
        return False
    text = read(path)
    m = MARK.match(text)
    return not m or digest(text[m.end():]) != m.group(1)


def syntax_error(text, module):
    """Node.js bo'lsa — sintaksis xatosi matni; xato yo'q bo'lsa — "" ; Node.js yo'q bo'lsa — None."""
    node = shutil.which("node")
    if not node:
        return None
    with tempfile.TemporaryDirectory() as tmp:
        f = os.path.join(tmp, "kod.mjs" if module else "kod.cjs")
        write(f, text)
        r = subprocess.run([node, "--check", f], capture_output=True, text=True, encoding="utf-8", errors="replace")
    return "" if r.returncode == 0 else r.stderr.strip()


def targets():
    """(tayyor fayl, matni, turi) — src/ ichidagi har bir papka uchun."""
    for kind in ("js", "css"):
        root = os.path.join(APP, "src", kind)
        for name in sorted(os.listdir(root)):
            folder = os.path.join(root, name)
            if os.path.isdir(folder):
                yield os.path.join(APP, f"{name}.{kind}"), build(folder, "." + kind, f"src/{kind}/{name}", kind == "js"), kind
    if os.path.isdir(os.path.join(SERVER, "src")):
        yield os.path.join(SERVER, "worker.js"), build(os.path.join(SERVER, "src"), ".js", "izoh-server/src", False), "worker"


def copy_to_repo(files):
    """Kodni GitHub papkasiga ko'chiradi (darslar, testlar va moduller.json ga tegmaydi)."""
    if os.path.abspath(APP) == os.path.abspath(REPO) or not os.path.isdir(REPO):
        return
    src, dst = os.path.join(APP, "src"), os.path.join(REPO, "src")
    shutil.copytree(src, dst, dirs_exist_ok=True)
    for root, _, names in os.walk(dst):  # miniapp/src dan o'chirilgan fayllar
        for n in names:
            old = os.path.join(root, n)
            if not os.path.exists(os.path.join(src, os.path.relpath(old, dst))):
                try:
                    os.remove(old)
                except OSError:
                    print("! O'chirib bo'lmadi, qo'lda o'chiring:", old)
    for rel in files + ["index.html", "yig.bat", os.path.join("tools", "yig.py")]:
        if os.path.exists(os.path.join(APP, rel)):
            shutil.copyfile(os.path.join(APP, rel), os.path.join(REPO, rel))
    print("✓ Kod gre-physics-uz/ ga ko'chirildi. Endi GitHub Desktop: Commit → Push.")
    a, b = (os.path.join(p, "moduller.json") for p in (APP, REPO))
    if os.path.exists(a) and os.path.exists(b) and read(a) != read(b):
        print("! moduller.json ikki papkada har xil — to'g'risini ikkinchisiga o'zingiz ko'chiring.")


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    check, force = "--tekshir" in sys.argv, "--majburan" in sys.argv
    items = list(targets())
    rel = lambda p: os.path.relpath(p, BASE).replace(os.sep, "/")
    changed = [x for x in items if not os.path.exists(x[0]) or read(x[0]) != x[1]]

    if check:
        for path, _, _ in changed:
            print("✗ src/ ga mos emas:", rel(path))
        print("Tekshiruv:", "FARQ BOR" if changed else "hammasi mos")
        return 1 if changed else 0

    # 1) xavfsizlik: hamma tekshiruv yozishdan oldin
    repo_files = [os.path.join(REPO, os.path.relpath(p, APP)) for p, _, k in items if k != "worker"] if os.path.isdir(REPO) else []
    edited = sorted({p for p in [x[0] for x in items] + repo_files if hand_edited(p)})
    if edited and not force:
        print("✗ TO'XTATILDI: quyidagi tayyor fayl(lar) qo'lda o'zgartirilgan yoki eski nusxa:")
        for p in edited:
            print("   ", rel(p))
        print("  O'zgarishni src/ dagi mos faylga ko'chiring, so'ng: python miniapp/tools/yig.py --majburan")
        return 1
    no_node = False
    for path, text, kind in changed:
        if kind == "css":
            continue
        err = syntax_error(text, kind == "worker")
        if err:
            print(f"✗ TO'XTATILDI: {rel(path)} da sintaksis xatosi, hech narsa yozilmadi.\n{err}")
            return 1
        no_node = no_node or err is None

    # 2) yozish
    for path, text, _ in changed:
        write(path, text)
        print("✓ yig'ildi:", rel(path))
    if no_node:
        print("! Node.js topilmadi — sintaksis tekshirilmadi. Push'dan oldin Mini App'ni brauzerda ochib ko'ring.")
    index = os.path.join(APP, "index.html")
    html = read(index)
    if any(k != "worker" for _, _, k in changed):
        html = re.sub(r"\?v=\d+", "?v=" + time.strftime("%Y%m%d%H%M"), html)
        write(index, html)
    for path, _, kind in items:
        if os.path.basename(path) in LAZY:
            continue
        if kind != "worker" and f'"{os.path.basename(path)}?v=' not in html:
            print(f"! {os.path.basename(path)} index.html ga ulanmagan — <script> yoki <link> qatorini qo'shing.")
    if not changed:
        print("O'zgarish yo'q — tayyor fayllar src/ ga mos.")
    if any(k == "worker" for _, _, k in changed):
        print("! worker.js o'zgardi: Cloudflare → gre-izoh → Edit code → almashtirish → Deploy.")
    copy_to_repo([os.path.basename(p) for p, _, k in items if k != "worker"])
    return 0


if __name__ == "__main__":
    sys.exit(main())
