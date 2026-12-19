# -*- coding: utf-8 -*-
"""Nazariya boshidagi uzun «Maqsad» matnini qisqa jadval («Dars maqsadi») bilan almashtiradi.

Ishlatish (miniapp papkasida yoki repo ildizida):
    python tools/maqsad.py              # tools/maqsad/*.json dagi hamma darslar
    python tools/maqsad.py B2-L07       # bitta dars (eksport.py o'zi chaqiradi)

Matnlar: tools/maqsad/<bosqich>.json (B0, B1, B1S, B2, B3, B4; B1U — uz_modul.py orqali):
    "B2-L07": {
      "jadval": {"uz": [["Tushuncha", "Nimaga kerak"], ...], "ru": [...], "en": [...]},   # yoki faqat [[k, v], ...] — uz
      "qosh":   {"3": {"uz": "...", "ru": "...", "en": "..."}},   # 3-bo'limning birinchi abzatsi boshiga gap
      "eslatma": {"uz": "...", "ru": "...", "en": "..."},         # jadval ostida qoladigan qisqa ko'rsatma
      "bolim":  [2, 3, 5, 6, 8],      # har qator qaysi bo'limga olib boradi (bo'lim raqami)
      "test":   [0, 0, 1, 4, -1, ...] # test savollari tartibida: qaysi qatorga tegishli (-1 — hech qaysi)
    }
    B1.json da "_manba": "B1S" — B1 darsida o'z "jadval"i bo'lmasa, B1S dagi xuddi shu raqamli dars jadvali olinadi
    («qosh», «bolim», «test» siz: ular B1S matniga tegishli; B1 ning o'z «bolim»/«test»i B1.json da).

Faqat darslar/<ID>/theory.json o'zgaradi (dars manbasi, theory.md va PDF o'zgarmaydi). Kirish qismidagi abzatslar
o'rnida bitta "goal" bloki va ko'rinmas "x" bloklari qoladi: bloklar soni va tartibi O'ZGARMAYDI, chunki izohlar va
o'qish joyi n0, n1, ... raqamlariga bog'langan. Rasm kabi boshqa bloklar joyida qoladi. Qayta ishga tushirish xavfsiz.
"""
import glob
import json
import os
import sys

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # miniapp/ (yoki gre-physics-uz/)
D = os.path.join(APP, "darslar")
M = os.path.join(APP, "tools", "maqsad")
LANGS = ("uz", "ru", "en")


def table(g):
    """{"uz": [[k, v]...], ...} yoki [[k, v]...] -> goal bloki qatorlari."""
    j = g["jadval"]
    if isinstance(j, list):
        j = {"uz": j}
    n = len(j["uz"])
    assert all(len(j[l]) == n for l in j), "jadval: tillarda qatorlar soni har xil"
    return [{"k": {l: j[l][i][0] for l in j}, "v": {l: j[l][i][1] for l in j}} for i in range(n)]


def apply(T, g, lid="", qids=None):
    """theory bloklari ro'yxatiga jadvalni qo'yadi (joyida o'zgartiradi va qaytaradi).
    qids — darsning test savollari ID lari (quiz.json tartibida); «test» bo'lsa kerak."""
    k = next(i for i, b in enumerate(T) if b["t"] == "h2")
    intro = range(1, k)
    texts = [i for i in intro if T[i]["t"] in ("p", "goal", "x")]
    assert texts, (lid, "kirish qismida abzats yo'q")
    rows = table(g)
    if g.get("bolim"):                                  # qator -> bo'lim sarlavhasining ankeri (n<i>)
        assert len(g["bolim"]) == len(rows), (lid, "bolim: qatorlar soni")
        h2 = {b["uz"].split(". ")[0]: f"n{i}" for i, b in enumerate(T) if b["t"] == "h2" and ". " in b["uz"]}
        for r, n in zip(rows, g["bolim"]):
            r["a"] = h2[str(n)]
    if g.get("test") and qids:                          # qator -> test savollari (Q01, Q05, ...)
        assert len(g["test"]) == len(qids), (lid, "test: savollar soni quiz.json bilan bir xil emas")
        for k, r in enumerate(rows):
            r["q"] = [q.split("-")[-1] for q, t in zip(qids, g["test"]) if t == k]
    for n, i in enumerate(texts):
        if n == 0:
            T[i] = {"t": "goal", "rows": rows}
        elif n == 1 and g.get("eslatma"):
            T[i] = {"t": "p", **g["eslatma"]}
        else:
            T[i] = {"t": "x"}
    assert not g.get("eslatma") or len(texts) > 1, (lid, "eslatma uchun joy yo'q")
    for sec, txt in g.get("qosh", {}).items():
        if isinstance(txt, str):
            txt = {"uz": txt}
        i = next(i for i, b in enumerate(T) if b["t"] == "h2" and b["uz"].startswith(sec + ". ")) + 1
        assert T[i]["t"] == "p", (lid, sec, "bo'lim abzats bilan boshlanmaydi")
        for l, s in txt.items():
            if not T[i][l].startswith(s):  # qayta ishga tushirilganda ikki marta qo'shilmasin
                T[i][l] = f"{s} {T[i][l]}"
    return T


def load(stage):
    p = os.path.join(M, stage + ".json")
    return json.load(open(p, encoding="utf-8")) if os.path.exists(p) else {}


def entry(lid):
    stage = lid.split("-")[0]
    data = load(stage)
    if lid in data and "jadval" in data[lid]:
        return data[lid]
    own = data.get(lid, {})                # B1: jadval B1S dan, bo'lim va test bog'lanishi o'ziniki
    src = data.get("_manba")
    g = load(src).get(lid.replace(stage + "-", src + "-", 1)) if src else None
    if g:                                  # boshqa modul jadvali: «qosh» o'sha modul matniga tegishli, bu yerda olinmaydi
        return {**{k: v for k, v in g.items() if k not in ("qosh", "bolim", "test")}, **own}
    return None


def run(lid):
    """Bitta dars: jadval bo'lsa qo'yadi. True — fayl o'zgardi."""
    g = entry(lid)
    p = os.path.join(D, lid, "theory.json")
    if not g or not os.path.exists(p):
        return False
    T = json.load(open(p, encoding="utf-8"))
    old = json.dumps(T, ensure_ascii=False)
    qp = os.path.join(D, lid, "quiz.json")
    qids = [q["id"] for q in json.load(open(qp, encoding="utf-8"))] if os.path.exists(qp) else None
    apply(T, g, lid, qids)
    if json.dumps(T, ensure_ascii=False) == old:
        return False
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        json.dump(T, f, ensure_ascii=False, indent=1)
    return True


def main(args=None):
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ids = [a.upper() for a in (sys.argv[1:] if args is None else args)]
    if not ids:
        ids = sorted(os.path.basename(x) for x in glob.glob(os.path.join(D, "B*-L*")) if not os.path.basename(x).startswith("B1U"))
    done = [lid for lid in ids if not lid.startswith("B1U") and run(lid)]
    print(f"✓ Dars maqsadi: {len(done)} ta dars yangilandi" + (f" ({done[0]} … {done[-1]})" if done else ""))
    return done


if __name__ == "__main__":
    main()
