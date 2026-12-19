# -*- coding: utf-8 -*-
"""Darslar rasmlarining versiyasi (darslar/index.json → har dars yozuvida "rv").

rv — dars rasmlari tarkibidan hisoblangan qisqa xesh (fayl nomlari + baytlar). Mini App dars rasmlari havolasida ?v=<rv>
ishlatadi (app/45-yuklash-rasm.js: rvOf). Shuning uchun:
  * yangi dars qo'shilganda boshqa darslarning rv si o'zgarmaydi — o'quvchi ular rasmlarini qayta yuklamaydi;
  * darsning rasmi o'zgarsa (qayta eksport, tuzatish) — faqat o'sha darsning rv si o'zgaradi;
  * rasmlari aynan bir xil qayta eksport qilinsa — rv ham o'sha-o'sha.
B1U (o'zbekcha nusxa) rasmlari B1S darsidan olinadi (../B1S-LNN/figures/...) — rv ham o'shaniki.
GRE va sinov testlari rasmlari uchun — index.html dagi <meta name="rasm-v"> (rasm_siq.py yangilaydi).

eksport.py va nashr.py avtomatik chaqiradi. Qo'lda:  python tools/rasm_versiya.py [dars ...]   (darssiz — hammasi)
"""
import hashlib
import json
import os
import re
import sys

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP = re.compile(r"-FC\d+", re.I)


def source(lid):
    """Rasmlari qaysi dars papkasida: B1U-LNN → B1S-LNN."""
    return "B1S-" + lid[4:] if lid.startswith("B1U-") else lid


def rv_of(D, lid):
    figs = os.path.join(D, source(lid), "figures")
    if not os.path.isdir(figs):
        return None
    h = hashlib.sha1()
    for n in sorted(os.listdir(figs)):
        if n.lower().endswith(".png") and not SKIP.search(n):
            h.update(n.encode())
            with open(os.path.join(figs, n), "rb") as f:
                h.update(f.read())
    return h.hexdigest()[:10]


def yangila(app=APP, ids=None):
    """ids — o'zgargan darslar (None — hammasi). B1S o'zgarsa, uning B1U nusxasi ham. Qaytaradi: o'zgargan yozuvlar soni."""
    D = os.path.join(app, "darslar")
    ip = os.path.join(D, "index.json")
    idx = json.load(open(ip, encoding="utf-8"))
    want = None if ids is None else {source(i) for i in ids}
    n = 0
    for e in idx:
        if want is not None and source(e["id"]) not in want:
            continue
        rv = rv_of(D, e["id"])
        if rv and e.get("rv") != rv:
            e["rv"] = rv
            n += 1
    if n:
        with open(ip, "w", encoding="utf-8", newline="\n") as f:
            json.dump(idx, f, ensure_ascii=False, indent=1)
    return n


if __name__ == "__main__":
    ids = [a.upper() for a in sys.argv[1:]] or None
    print(f"✓ darslar/index.json: {yangila(APP, ids)} ta dars rasm versiyasi yangilandi")
