# -*- coding: utf-8 -*-
"""Dars paketini Mini App repozitoriysiga eksport qiladi.

Ishlatish (Hujjatlar_GRE_Physics papkasida):
    python miniapp\\tools\\eksport.py B0-L01

Nima qiladi: <dars papkasi>/theory.json, glossary.json, solved.json, quiz.json, homework.json va
(K6 darslarida mustaqil ishning `ans`, `answer`, `solution` maydonlari ham ko'chiriladi — javob kiritilgandan keyin ochiladi)
figures/*.png (har bir til versiyasi bilan) ni miniapp/darslar/<ID>/ ga ko'chiradi va
miniapp/darslar/index.json ro'yxatini yangilaydi. Javoblar yashirin (homework answer_hidden)
va manba kodlari Mini App'ga KIRITILMAYDI.
"""
import argparse, json, os, re, shutil, sys

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))     # miniapp/
BASE = os.path.dirname(APP)                                             # Hujjatlar_GRE_Physics
STAGES = {"B0": "0-bosqich · Matematik apparat", "B1": "1-bosqich · Maktab fizikasi",
          "B2": "2-bosqich · Umumiy fizika", "B3": "3-bosqich · GRE darajasi", "B4": "4-bosqich · GRE strategiya",
          "B1S": "Maktab fizikasi · sodda kurs", "K": "Sinflar bo'yicha"}
MODULES = {"B1S": "M8"}       # bosqich -> modul (qolganlari: Bn -> M(n+1))


def stage_of(lid):
    return lid.split("-")[0]


def find_lesson(code):
    for stage in sorted(os.listdir(BASE)):
        sp = os.path.join(BASE, stage)
        if os.path.isdir(sp) and stage[:2].isdigit():
            for d in os.listdir(sp):
                if d.upper().startswith(code.upper()) and os.path.isdir(os.path.join(sp, d)):
                    return os.path.join(sp, d)
    sys.exit(f"{code} darsi topilmadi.")


def split_theory(md):
    front = {}
    m = re.match(r"^---\n(.*?)\n---\n", md, flags=re.S)
    if m:
        for line in m.group(1).splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                front[k.strip()] = v.strip()
        md = md[m.end():]
    md = re.sub(r"<!--.*?-->", "", md, flags=re.S)
    parts = re.split(r"^(?=# )", md, flags=re.M)
    parts = [p.strip() for p in parts if p.strip().startswith("# ")]
    return front, dict(zip(("uz", "ru", "en"), parts))


def stamp_version():
    """(2026-12-19 dan ishlatilmaydi) index.html dagi ?v= — endi faqat yig.py, kod o'zgarganda."""
    import re, time
    p = os.path.join(APP, "index.html")
    h = open(p, encoding="utf-8").read()
    h2 = re.sub(r"\?v=\d+", "?v=" + time.strftime("%Y%m%d%H%M"), h)
    if h2 != h:
        open(p, "w", encoding="utf-8").write(h2)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("dars", help="dars kodi, masalan B0-L01")
    ap.add_argument("--manba", help="dars papkasi (ko'rsatilmasa avtomatik topiladi)")
    a = ap.parse_args()
    src = a.manba or find_lesson(a.dars)
    lid = a.dars.upper()
    dst = os.path.join(APP, "darslar", lid)
    shutil.rmtree(dst, ignore_errors=True)
    os.makedirs(os.path.join(dst, "figures"), exist_ok=True)   # o'chirish ruxsati bo'lmasa ham ishlaydi

    front, _ = split_theory(open(os.path.join(src, "theory.md"), encoding="utf-8").read())
    shutil.copy(os.path.join(src, "theory.json"), os.path.join(dst, "theory.json"))   # uch tilli bloklar

    J = lambda n: json.load(open(os.path.join(src, n), encoding="utf-8"))
    solved, quiz, hw, gloss = J("solved.json"), J("quiz.json"), J("homework.json"), J("glossary.json")
    for h in hw:                                  # javoblar Mini App'da ko'rinmasin
        h.pop("answer_hidden", None)
    for name, data in (("solved", solved), ("quiz", quiz), ("homework", hw), ("glossary", gloss)):
        json.dump(data, open(os.path.join(dst, f"{name}.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    figs = 0
    for f in sorted(os.listdir(os.path.join(src, "figures"))):
        if f.endswith(".png") and not re.search(r"-FC\d+", f):   # formula kartochkalari faqat Telegram uchun
            shutil.copy(os.path.join(src, "figures", f), os.path.join(dst, "figures", f))
            figs += 1
    # rasmlar 256 rangli PNG ga siqiladi (sifat nazorati bilan); index.html dagi rasm-v yangilanadi — tools/rasm_siq.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import rasm_siq
    st = rasm_siq.siq_fayllar([os.path.join(dst, "figures")], quiet=True)
    if st:
        print(f"  rasmlar siqildi: {st['256']} ta ({st['old'] / 1e6:.1f} → {st['new'] / 1e6:.1f} MB), asl qoldi: {st['asl']}")

    idx_path = os.path.join(APP, "darslar", "index.json")
    idx = json.load(open(idx_path, encoding="utf-8")) if os.path.exists(idx_path) else []
    stg = stage_of(lid)
    sinf = lid.startswith("K")                    # «Sinflar bo'yicha» (M10): K7-L01 … K11A-L14, faqat uz/ru
    entry = {"id": lid, "module": "M10" if sinf else MODULES.get(stg, "M" + str(int(lid[1]) + 1)),
             "stage": STAGES["K"] if sinf else STAGES.get(stg, STAGES.get(lid[:2], "")),
             "title": {k: front.get(f"title_{k}", lid) for k in (("uz", "ru") if sinf and "title_en" not in front else ("uz", "ru", "en"))},
             "counts": {"solved": len(solved), "quiz": len(quiz), "homework": len(hw), "glossary": len(gloss)}}
    idx = [e for e in idx if e["id"] != lid] + [entry]
    idx.sort(key=lambda e: e["id"])
    json.dump(idx, open(idx_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"✓ {lid}: nazariya (theory.json, 3 til), {len(solved)} masala, {len(quiz)} test, {len(hw)} mustaqil, "
          f"{len(gloss)} atama, {figs} rasm → miniapp/darslar/{lid}/")
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import maqsad                                 # nazariya boshidagi «Maqsad» matni -> jadval (tools/maqsad/)
    maqsad.main([lid])
    if sinf:                                      # «Sinflar bo'yicha»: 7–11-sinf qism modullari rejasi (moduller.json)
        import m10_reja
        m10_reja.main()
    if stg == "B1S":                              # faqat o'zbekcha nusxa (M9, B1U) ham yangilanadi
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import uz_modul
        uz_modul.main([lid])
    # kurs bo'yicha umumiy lug'at (darslar/lugat.json) — Mini App "Lug'at" sahifasi uchun
    try:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import lugat_yig
        n, _ = lugat_yig.build(APP)
        print(f"✓ darslar/lugat.json: {n} ta atama")
    except Exception as e:
        print("! lugat.json yangilanmadi:", e)
    # darslar bo'yicha qidiruv indeksi (darslar/qidiruv.json) — Mini App «Qidiruv» sahifasi uchun
    try:
        import qidiruv_yig
        n, r, _ = qidiruv_yig.build(APP)
        print(f"✓ darslar/qidiruv.json: {n} dars, {r} yozuv")
    except Exception as e:
        print("! qidiruv.json yangilanmadi:", e)
    # dars rasm versiyasi (index.json → rv): faqat shu dars (va B1U nusxasi) — boshqa darslar rasmlari qayta yuklanmaydi.
    # index.html dagi kod versiyasiga (?v=) tegilmaydi: u faqat kod o'zgarganda (yig.py) yangilanadi.
    import rasm_versiya
    rasm_versiya.yangila(APP, [lid])


if __name__ == "__main__":
    main()
