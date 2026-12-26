# -*- coding: utf-8 -*-
"""«Sinflar bo'yicha» (M10) rejasini darslar/index.json dan qayta yasaydi: 6, 7, 8, 9, 10, 11-sinf qism modullari.

Ishlatish (Hujjatlar_GRE_Physics papkasida):  python miniapp\\tools\\m10_reja.py
eksport.py har bir K… darsidan keyin buni o'zi chaqiradi — qo'lda ishga tushirish shart emas.

moduller.json dagi M10 `plan`:
  {"head", "sub": "7", "desc"}  — qism modul (sinf) boshi
  {"head"}                      — qism modul ichidagi bo'lim (11-sinf: «Fizika», «Astronomiya»)
  {"sinov", "ready", "title", "sub"} — bob nazorat testi (NAZORAT)
  {"id", "title"}               — dars; nomi index.json dagi haqiqiy nom
Ikkala nusxa (miniapp/ va gre-physics-uz/) yoziladi; `planned` = tayyor darslar soni.
"""
import json, os, re, sys

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # miniapp/
BASE = os.path.dirname(APP)
REPO = os.path.join(BASE, "gre-physics-uz")

DESC = {
    "6": ("O'lchash va kuzatish, molekulalar va diffuziya, massa va zichlik, harakat, kuch, bosim, oddiy mexanizmlar, issiqlik, elektr, yorug'lik va tovush hodisalari — boshlang'ich kurs; har bir masalada javobni kiritib tekshirish mumkin.",
          "Измерения и наблюдения, молекулы и диффузия, масса и плотность, движение, сила, давление, простые механизмы, тепловые, электрические, световые и звуковые явления — начальный курс; в каждой задаче можно ввести и проверить ответ."),
    "7": ("Fizik kattaliklar va o'lchash, harakat va tezlik, massa va zichlik, kuch, bosim va Arximed kuchi, ish, energiya va quvvat, issiqlik hodisalari, elektr zaryad va tok, yorug'lik; har bir masalada javobni kiritib tekshirish mumkin.",
          "Физические величины и измерения, движение и скорость, масса и плотность, сила, давление и сила Архимеда, работа, энергия и мощность, тепловые явления, электрический заряд и ток, свет; в каждой задаче можно ввести и проверить ответ."),
    "8": ("Elektr zaryad va maydon, Kulon qonuni, o'zgarmas tok va Om qonuni, iste'molchilarni ulash, kondensatorlar, tok ishi va quvvati, turli muhitlarda tok, magnit maydon, elektromagnitlar va dvigatel; har bir masalada javobni kiritib tekshirish mumkin.",
          "Электрический заряд и поле, закон Кулона, постоянный ток и закон Ома, соединение потребителей, конденсаторы, работа и мощность тока, ток в различных средах, магнитное поле, электромагниты и двигатель; в каждой задаче можно ввести и проверить ответ."),
    "9": ("Molekulyar-kinetik nazariya, ideal gaz va izojarayonlar, termodinamika qonunlari va issiqlik dvigatellari, suyuqlik va qattiq jismlar, agregat holatlar, geometrik optika va optik asboblar; har bir masalada javobni kiritib tekshirish mumkin.",
          "Молекулярно-кинетическая теория, идеальный газ и изопроцессы, законы термодинамики и тепловые двигатели, жидкости и твёрдые тела, агрегатные состояния, геометрическая оптика и оптические приборы; в каждой задаче можно ввести и проверить ответ."),
    "10": ("Dinamika: kuchlar, tortishish, vazn, qiya tekislik, muvozanat; tebranish va to'lqinlar, tovush, Bernulli qonuni; elektrostatika, to'liq zanjir uchun Om qonuni, turli muhitlarda tok, magnit maydon va elektromagnit induksiya; har bir masalada javobni kiritib tekshirish mumkin.",
           "Динамика: силы, тяготение, вес, наклонная плоскость, равновесие; колебания и волны, звук, закон Бернулли; электростатика, закон Ома для полной цепи, ток в различных средах, магнитное поле и электромагнитная индукция; в каждой задаче можно ввести и проверить ответ."),
    "11": ("Magnit maydon va elektromagnit induksiya, tebranish konturi va o'zgaruvchan tok, elektromagnit to'lqinlar, to'lqin optikasi, nisbiylik nazariyasi, kvant fizikasi, atom va yadro fizikasi; astronomiya.",
           "Магнитное поле и электромагнитная индукция, колебательный контур и переменный ток, электромагнитные волны, волновая оптика, теория относительности, квантовая физика, атомная и ядерная физика; астрономия."),
}
PARTS = {"": ("Fizika", "Физика"), "A": ("Astronomiya", "Астрономия")}  # 11-sinf ichidagi bo'limlar

# Bob nazorat testlari: bobning oxirgi darsidan keyin turadi; nomi, savol va vaqti sinov/<ID>/test.json dan olinadi
NAZORAT = {"K6-L03": "K6-N1", "K6-L11": "K6-N2", "K6-L13": "K6-N3", "K6-L15": "K6-N4", "K6-L17": "K6-N5", "K6-L20": "K6-N6", "K6-L22": "K6-N7",
           "K7-L02": "K7-N1", "K7-L05": "K7-N2", "K7-L09": "K7-N3", "K7-L11": "K7-N4", "K7-L13": "K7-N5", "K7-L17": "K7-N6", "K7-L19": "K7-N7",
           "K8-L03": "K8-N1", "K8-L10": "K8-N2", "K8-L12": "K8-N3", "K8-L14": "K8-N4", "K8-L18": "K8-N5",
           "K9-L06": "K9-N1", "K9-L10": "K9-N2", "K9-L12": "K9-N3", "K9-L14": "K9-N4", "K9-L18": "K9-N5",
           "K10-L04": "K10-N1", "K10-L07": "K10-N2", "K10-L10": "K10-N3", "K10-L12": "K10-N4", "K10-L16": "K10-N5", "K10-L19": "K10-N6"}


def nazorat(lid):
    p = os.path.join(APP, "sinov", NAZORAT.get(lid, "-"), "test.json")
    if not os.path.exists(p):
        return []
    T = json.load(open(p, encoding="utf-8"))
    n, mins = len(T["questions"]), T["minutes"]
    x = {"sinov": T["id"], "ready": True, "title": {"uz": "Nazorat testi. " + T["title"]["uz"], "ru": "Контрольный тест. " + T["title"]["ru"]},
         "sub": {"uz": f"{n} savol · {mins} daqiqa · baho va batafsil izohlar", "ru": f"{n} вопросов · {mins} минут · оценка и подробные объяснения".replace("24 вопросов", "24 вопроса")}}
    if T["title"].get("en"):  # inglizchasi tayyor test
        x["title"]["en"] = "Chapter test. " + T["title"]["en"]; x["sub"]["en"] = f"{n} questions · {mins} minutes · grade and detailed explanations"
    return [x]


def parse(lid):
    m = re.match(r"K(\d+)(A?)-L(\d+)$", lid)
    return (int(m.group(1)), m.group(2), int(m.group(3))) if m else None


def build_plan(idx):
    K = {L["id"]: L for L in idx if L.get("module") == "M10" and parse(L["id"])}
    ids = sorted(K, key=parse)
    plan = []
    for g in sorted({parse(i)[0] for i in ids}):
        s = str(g)
        head = {"head": {"uz": f"{s}-sinf", "ru": f"{s} класс"}, "sub": s}
        if s in DESC:
            head["desc"] = {"uz": DESC[s][0], "ru": DESC[s][1]}
        plan.append(head)
        mine = [i for i in ids if parse(i)[0] == g]
        parts = sorted({parse(i)[1] for i in mine})
        part = None
        for i in mine:
            p = parse(i)[1]
            if len(parts) > 1 and p != part:
                part = p
                plan.append({"head": {"uz": PARTS[p][0], "ru": PARTS[p][1]}})
            plan.append({"id": i, "title": {"uz": K[i]["title"]["uz"], "ru": K[i]["title"].get("ru", K[i]["title"]["uz"])}})
            plan += nazorat(i)
    return plan, len(ids)


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    idx = json.load(open(os.path.join(APP, "darslar", "index.json"), encoding="utf-8"))
    plan, n = build_plan(idx)
    text = None
    for folder in (APP, REPO):
        p = os.path.join(folder, "moduller.json")
        if not os.path.exists(p):
            continue
        d = json.load(open(p, encoding="utf-8"))
        m = next(x for x in d["modules"] if x["id"] == "M10")
        m["plan"], m["planned"] = plan, max(n, m.get("planned", 0))
        new = json.dumps(d, ensure_ascii=False, indent=1)
        if text is None:
            text = new
        elif new != text:
            print("! moduller.json ikki papkada boshqa qismlarda ham farq qiladi — tekshiring:", p)
        if open(p, encoding="utf-8").read() != new:
            open(p, "w", encoding="utf-8", newline="\n").write(new)
    cnt = {}
    for x in plan:
        if "head" in x and "sub" in x:
            cur = x["sub"]
        elif "id" in x:
            cnt[cur] = cnt.get(cur, 0) + 1
    print("✓ M10 rejasi:", ", ".join(f"{k}-sinf {v}" for k, v in cnt.items()), f"— jami {n} dars")


if __name__ == "__main__":
    main()
