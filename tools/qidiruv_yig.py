# -*- coding: utf-8 -*-
"""Darslar bo'yicha qidiruv indeksi: darslar/*/theory.json -> darslar/qidiruv.json
Ishlatish (miniapp papkasida yoki repo ildizida):  python tools/qidiruv_yig.py
eksport.py har eksportdan keyin va nashr.py avtomatik chaqiradi.

Format (ixcham): {"v": 1, "darslar": ["B0-L01", ...],
                  "s": [[dars, joy, tur, uz, ru, en], ...]}
  tur: "h" — nazariya bo'limi sarlavhasi (joy — n<i>, Mini App shu joyga o'tadi),
       "k" — «Dars maqsadi» tushunchasi (joy — tushuncha bog'langan bo'lim yoki maqsad jadvali).
Dars nomlari indeksga kirmaydi — ular darslar/index.json da bor. Atamalar — darslar/lugat.json (lugat_yig.py).
"""
import json
import os
import re

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NUM = re.compile(r"^\s*\d+(\.\d+)*[.)]?\s+")  # «3. Kuch momenti» -> «Kuch momenti»


def clean(s):
    return NUM.sub("", (s or "").replace("\u00ad", "").strip())  # yumshoq defis (tor ustun uchun) qidiruvga xalaqit beradi


def build(app=APP):
    D = os.path.join(app, "darslar")
    idx = json.load(open(os.path.join(D, "index.json"), encoding="utf-8"))
    rows, done = [], []
    for L in idx:
        p = os.path.join(D, L["id"], "theory.json")
        if not os.path.exists(p):
            continue
        B = json.load(open(p, encoding="utf-8"))
        for i, b in enumerate(B):
            if b.get("t") == "h2":
                rows.append([L["id"], f"n{i}", "h", clean(b.get("uz")), clean(b.get("ru")), clean(b.get("en"))])
            elif b.get("t") == "goal":
                for r in b.get("rows", []):
                    k = r.get("k") or {}
                    rows.append([L["id"], r.get("a") or f"n{i}", "k", clean(k.get("uz")), clean(k.get("ru")), clean(k.get("en"))])
        done.append(L["id"])
    out = {"v": 1, "darslar": done, "s": rows}
    path = os.path.join(D, "qidiruv.json")
    text = json.dumps(out, ensure_ascii=False, separators=(",", ":"))
    old = open(path, encoding="utf-8").read() if os.path.exists(path) else ""
    if text != old:
        with open(path, "w", encoding="utf-8", newline="\n") as f:
            f.write(text)
    return len(done), len(rows), len(text.encode("utf-8"))


if __name__ == "__main__":
    n, r, b = build()
    print(f"✓ darslar/qidiruv.json: {n} dars, {r} yozuv, {b / 1024:.0f} KB")
