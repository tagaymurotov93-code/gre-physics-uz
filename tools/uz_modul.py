# -*- coding: utf-8 -*-
"""B1S (o'zbekcha-inglizcha) darslaridan faqat o'zbekcha B1U darslarini yasaydi.

Ishlatish (miniapp papkasida yoki repo ildizida):
    python tools/uz_modul.py            # 51 dars
    python tools/uz_modul.py B1S-L07    # bitta dars (B1S darsi tuzatilgandan keyin)

Nima qiladi: darslar/B1S-LNN/*.json dan faqat o'zbekcha matnni oladi, qavs ichidagi inglizcha atamalarni olib
tashlaydi va darslar/B1U-LNN/ ga yozadi; darslar/index.json ni yangilaydi. Rasmlar ko'chirilmaydi — B1S
darsining rasmlariga havola qilinadi (../B1S-LNN/figures/...). Lug'at o'rnida formulalar.json: nazariyadagi
«Belgilar va birliklar» va «Asosiy formulalar» jadvallari.
B1S dagi xato tuzatilsa, eksport.py bu skriptni o'zi chaqiradi — B1U qo'lda tahrirlanmaydi.

Dars maqsadi: tools/maqsad/B1U.json da dars bo'lsa, nazariya boshidagi «Maqsad» matni o'rniga jadval qo'yiladi:
    "jadval": [["Tushuncha", "Nimaga kerak"], ...]     "qosh": {"2": "2-bo'limning birinchi abzatsi boshiga gap"}
"""
import glob, json, os, re, sys

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(APP, "darslar")
MATH = re.compile(r"\$\$[\s\S]+?\$\$|\$(?:[^$\\]|\\[\s\S])+?\$")
LATE = ""          # formula o'rni

# o'zbekchada ham shunday yoziladigan qavslar — qoldiriladi
KEEP = {"normal", "parabola", "SI", "km/h", "III", "Hz", "6·10²³ 1/mol", "A–D variantlar", "min", "N/kg", "kg", "mg", "2.5 kg",
        "max", "Pa", "qE", "IU", "Si", "Ge", "LC", "1 − cos φ", "proton", "LCD", "MeV", "geliy, neon, argon", "spin", "delta",
        "km ↔ m, min ↔ s, km/h ↔ m/s", "lift", "tunnel", "generator", "volt", "parallel"}
# inglizcha, lekin avtomatik mezondan o'tmaydiganlar
DROP = {"polarization", "measurement", "base unit", "gear", "gravitational PE", "kilowatt-hour", "to sink", "to float",
        "Equation of state", "electronvolt", "resistance thermometer", "saturation", "emission", "absorption",
        "plug", "arm", "displacement", "envelope", "mine", "to rise", "total work"}
SWAP = {"MKN, kinetic theory": "MKN", "electromotive force, EYK": "EYK", "odd-number rule, Galiley": "Galiley qoidasi",
        "**aylanish o'qi**, axis of rotation": "**aylanish o'qi**", "**Avogadro qonuni, Avogadro's law**": "**Avogadro qonuni**",
        "**Milliken tajribasi**, Millikan's experiment": "**Milliken tajribasi**", "**ionlanish, ionization**": "**ionlanish**",
        "**zarbli ionlanish, impact ionization**": "**zarbli ionlanish**"}
FIX = [(" (The U(I) graph of a source, measuring EMF and r)", ""), ("(soat, inglizcha hour)", "(soat)"),
       ("Yuqori sinflarda va GRE testida", "Yuqori sinflarda va oliy ta'limda")]                 # (eski, yangi) — alohida tuzatishlar


def is_en(txt, en):
    w = re.findall("[a-z']+", txt.lower())
    ew = set(re.findall("[a-z']+", en.lower()))
    return bool(w) and bool(re.search("[A-Za-z]{2}", txt)) and sum(x in ew for x in w) / len(w) >= .6


def clean(uz, en=""):
    if not isinstance(uz, str):
        return uz
    for a, b in FIX:
        uz = uz.replace(a, b)
    parts = []
    s = MATH.sub(lambda m: parts.append(m[0]) or LATE, uz)

    def f(m):
        t = m[2]
        if t in SWAP:
            return m[1] + "(" + SWAP[t] + ")"
        prev = re.findall(r"[\w'’]+", s[:m.start() + len(m[1])])
        same = prev and prev[-1].lower() == t.lower()            # «volt (volt)»
        if t in DROP or same or (t not in KEEP and is_en(t, en)):
            return ""
        return m[0]
    for _ in range(2):                                           # «tiqin (plug (stopper))» — ichma-ich qavslar
        s = re.sub(r"(\s*)\(([^()]*)\)", f, s)
    s = re.sub(r"(\*\*) (lar\w*|ida|dagi|da|ga|ni|ning|dan)\b", r"\1\2", s) if s.count("**") else s
    it = iter(parts)
    return re.sub(LATE, lambda m: next(it), s)


def theory(T):
    out = []
    for b in T:
        n = {"t": b["t"]}
        if "uz" in b:
            n["uz"] = clean(b["uz"], b.get("en", ""))
        if "m" in b:
            n["m"] = b["m"]
        if b["t"] == "fig":
            n["fig"] = b["fig"]
            n["src"] = {"uz": f"../{LID}/{b['src']['uz']}"}
            if b.get("cap"):
                n["cap"] = {"uz": clean(b["cap"]["uz"], b["cap"].get("en", ""))}
        if "rows" in b:
            n["rows"] = []
            for r in b["rows"]:
                q = {"uz": clean(r["uz"], r.get("en", ""))}
                for k in ("s", "u", "m", "v"):
                    if k in r:
                        q[k] = r[k]
                if "uu" in r:
                    q["uu"] = clean(r["uu"], r.get("ue", ""))
                n["rows"].append(q)
        extra = set(b) - {"t", "uz", "ru", "en", "m", "fig", "src", "cap", "rows"}
        assert not extra, (LID, b["t"], extra)
        out.append(n)
    return out


def goal(T, g):
    """Birinchi h2 gacha bo'lgan kirish matni -> maqsad jadvali. Bloklar soni o'zgarmaydi (izoh va progress
    joylari n0, n1, ... blok tartibiga bog'langan), ortiqcha abzats o'rnida ko'rinmas {"t": "x"} qoladi."""
    k = next(i for i, b in enumerate(T) if b["t"] == "h2")
    assert k >= 2 and all(b["t"] == "p" for b in T[1:k]), (LID, "kirish qismi kutilgandek emas")
    T[1:k] = [{"t": "goal", "rows": [{"k": {"uz": a}, "v": {"uz": b}} for a, b in g["jadval"]]}] + [{"t": "x"}] * (k - 2)
    for n, txt in g.get("qosh", {}).items():
        i = next(i for i, b in enumerate(T) if b["t"] == "h2" and b["uz"].startswith(n + ". ")) + 1
        assert T[i]["t"] == "p", (LID, n, "bo'lim abzats bilan boshlanmaydi")
        T[i]["uz"] = f"{txt} {T[i]['uz']}"
    return T


def o(x):                      # {uz, ru, en} -> {uz}
    return None if x is None else {"uz": clean(x["uz"], x.get("en", ""))}


def sol(x):
    return {"uz": [clean(a, b) for a, b in zip(x["uz"], x["en"])]}


def fig(p):
    return f"../{LID}/{p}" if p else None


def build(lid):
    global LID
    LID = lid
    new = lid.replace("B1S", "B1U")
    J = lambda n: json.load(open(os.path.join(D, lid, n + ".json"), encoding="utf-8"))
    T = theory(J("theory"))
    g = json.load(open(os.path.join(APP, "tools", "maqsad", "B1U.json"), encoding="utf-8")).get(new)
    if g:
        T = goal(T, g)
    S = [{"id": s["id"].replace("B1S", "B1U"), "difficulty": s["difficulty"], "statement": o(s["statement"]), "figure": fig(s.get("figure")),
          "solution": sol(s["solution"]), "rules": [o(r) for r in s["rules"]], "basis": o(s["basis"]), "answer": s["answer"],
          "source": s.get("source", "")} for s in J("solved")]
    Q = [{"id": q["id"].replace("B1S", "B1U"), "question_uz": clean(q["question_uz"], q["question_en"]), "options": q["options"],
          "correct": q["correct"], "full_solution": sol(q["full_solution"]), "rules": [o(r) for r in q["rules"]],
          "distractors": {k: clean(v, (q.get("distractors_en") or {}).get(k, "")) for k, v in q["distractors"].items()},
          "figure": fig(q.get("figure")), "source": q.get("source", "")} for q in J("quiz")]
    H = [{"id": h["id"].replace("B1S", "B1U"), "difficulty": h["difficulty"], "statement": o(h["statement"]), "figure": fig(h.get("figure")),
          "source": h.get("source", "")} for h in J("homework")]
    # tez ma'lumotnoma: nazariya oxiridagi ikki jadval
    F, head = [], None
    for b in T:
        if b["t"] == "h2":
            head = b if re.search(r"Belgilar va birliklar|Asosiy formulalar", b["uz"]) else None
        if head is not None:
            F.append(b)
    assert any(b["t"] == "tbl" for b in F) and any(b["t"] == "leg" for b in F), (lid, "formulalar topilmadi")
    # avval formulalar, keyin belgilar
    k = next(i for i, b in enumerate(F) if b["t"] == "h2" and "Asosiy" in b["uz"])
    F = F[k:] + F[:k] if k else F
    dst = os.path.join(D, new)
    os.makedirs(dst, exist_ok=True)
    for n, x in (("theory", T), ("solved", S), ("quiz", Q), ("homework", H), ("formulalar", F)):
        json.dump(x, open(os.path.join(dst, n + ".json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    return new, {"solved": len(S), "quiz": len(Q), "homework": len(H)}


def main(args=None):
    ids = [a.upper() for a in (sys.argv[1:] if args is None else args)] or sorted(os.path.basename(p) for p in glob.glob(os.path.join(D, "B1S-L*")))
    ip = os.path.join(D, "index.json")
    idx = json.load(open(ip, encoding="utf-8"))
    by = {e["id"]: e for e in idx}
    for lid in ids:
        new, counts = build(lid)
        by[new] = {"id": new, "module": "M9", "stage": "Maktab fizikasi · o'zbek tilida", "title": {"uz": by[lid]["title"]["uz"]}, "counts": counts}
    idx = sorted(by.values(), key=lambda e: e["id"])
    json.dump(idx, open(ip, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"✓ {len(ids)} ta dars → B1U")


if __name__ == "__main__":
    main()
