# 6-tom diagrammalari: System Design
from diagrams import dg, svg, T, B, A, P, L, R, C


@dg
def sd_method():
    o = []
    steps = [
        ("1", "Funksional talablar", "tizim nima qiladi", "bT"), ("2", "Nofunksional talablar", "tezlik, hajm, narx — sonda", "bT"), ("3", "Komponentlar", "servis, baza, navbat, tashqi", "bB"),
        ("4", "Ma’lumot oqimi", "sinxron va asinxron", "bB"), ("5", "Nosozliklar", "nima yiqiladi, keyin nima?", "bC"), ("6", "Xavfsizlik chegarasi", "kim, nimaga ishonadi", "bC"),
        ("7", "Trade-off", "nima yutildi, nima berildi", "bn"), ("8", "Diagramma", "C4 yoki oddiy bloklar", "bn"), ("9", "Qisqa ADR", "qaror va qayta ko‘rish sharti", "bn"),
    ]
    names = ["SAVOL", "DIZAYN", "SINOV", "QAROR"]
    for i, (n, t, s, k) in enumerate(steps):
        x, y = (i % 3) * 232, 26 + (i // 3) * 78
        o.append(R(x, y, 218, 62, "z", 10))
        o.append(C(x + 22, y + 31, 14, k, n, size=12.5))
        o.append(T(x + 44, y + 27, t, "d-h", 12.8, 700))
        o.append(T(x + 44, y + 45, s, "d-m", 11))
        if i % 3 < 2:
            o.append(A(x + 219, y + 31, x + 231, y + 31))
    o.append(T(0, 14, "Avval savol, keyin chizma: 1–2 ni o‘tkazib yuborgan dizayn — taxmin", "d-m", 11.5, 600))
    return svg(690, 262, "".join(o), "System design to‘qqiz qadami")


@dg
def latency_scale():
    import math
    rows = [("Protsessor keshi (L1)", 1, "1 ns", "1 soniya"), ("Operativ xotira (RAM)", 100, "100 ns", "1,5 daqiqa"), ("NVMe diskdan 4 KB", 50_000, "50 µs", "14 soat"),
            ("Bir data-markaz ichida borib-kelish", 500_000, "0,5 ms", "6 kun"), ("Redis GET (tarmoq bilan)", 700_000, "0,7 ms", "8 kun"), ("PostgreSQL: indeks bo‘yicha 1 qator", 1_500_000, "1,5 ms", "17 kun"),
            ("Toshkent → Frankfurt borib-kelish", 85_000_000, "85 ms", "2,7 yil"), ("Claude javobining birinchi tokeni", 800_000_000, "0,8 s", "25 yil")]
    o = [T(0, 13, "Amal", "d-m", 11, 700), T(520, 13, "Vaqt", "d-m", 11, 700, "end"), T(690, 13, "Agar 1 ns = 1 soniya bo‘lsa", "d-m", 11, 700, "end")]
    y = 24
    for i, (n, v, t, h) in enumerate(rows):
        w = 16 + math.log10(v) / 9 * 210
        o.append(R(236, y + 4, 226, 17, "z", 5))
        o.append(R(236, y + 4, round(w, 1), 17, "bT" if v < 1e6 else "bB" if v < 5e6 else "bC", 5))
        o.append(T(0, y + 17, n, "d-h", 11.8, 600))
        o.append(T(520, y + 17, t, "d-t", 12, 700, "end", True))
        o.append(T(690, y + 17, h, "d-m", 11.6, 400, "end"))
        y += 29
    o.append(T(236, y + 12, "chiziq uzunligi logarifmik: har bo‘lak — 10 baravar", "d-m", 10.8, 400, "start", italic=True))
    return svg(690, y + 18, "".join(o), "Kechikish shkalasi: xotiradan qit’alararo tarmoqgacha")


@dg
def p95_hist():
    bars = [2, 9, 21, 27, 18, 9, 5, 3, 2, 1, 1, .7, .5, .4, .3, .3]
    o, x0, y0 = [], 30, 172
    for i, v in enumerate(bars):
        o.append(R(x0 + i * 40, y0 - v * 4.4, 34, v * 4.4, "bT" if i < 7 else "bC" if i > 10 else "ba", 3))
        if i % 2 == 0:
            o.append(T(x0 + i * 40 + 17, y0 + 15, f"{20 + i * 20}", "d-m", 10.5, 400, "middle"))
    o.append(L(x0, y0, 672, y0))
    o.append(T(672, y0 + 30, "ms", "d-m", 10.5, 400, "end"))
    for x, t, s, a in [(x0 + 3 * 40 + 10, "p50 = 85 ms", "yarmi shundan tez", "start"), (x0 + 7 * 40 + 20, "p95 = 180 ms", "20 kishidan bittasi sekinroq", "start"), (x0 + 11 * 40 + 20, "p99 = 260 ms", "100 tadan bittasi", "start")]:
        o.append(L(x, 4, x, y0, "c", True))
        o.append(T(x + 6, 14, t, "d-h", 12, 700, a))
        o.append(T(x + 6, 29, s, "d-m", 10.6, 400, a))
    return svg(690, 208, "".join(o), "Javob vaqtlari taqsimoti va persentillar")


@dg
def scale_path():
    st = [("1", "Bitta server", ["ilova + baza"], "≤ 50 so‘rov/s"), ("2", "Baza alohida", ["har biri o‘z", "resursi bilan"], "~100"), ("3", "Nusxalar + LB", ["API holatsiz,", "N + 1"], "~1 000"), ("4", "Kesh va CDN", ["10 o‘qishdan 8 tasi", "bazaga bormaydi"], "~5 000"), ("5", "Replika, navbat", ["o‘qish ajraldi,", "sekin ish fonda"], "~20 000"), ("6", "Bo‘lish", ["partition,", "sharding"], "100 000 +")]
    o = []
    for i, (n, t, s, r) in enumerate(st):
        x = i * 116
        o.append(B(x, 118 - i * 16, 108, 78, "bB" if i in (2, 3) else "b", t, s, ts=11.6, ss=10.4, pad=8))
        o.append(T(x + 54, 212, r, "d-t", 11.4, 700, "middle"))
        if i < 5:
            o.append(P(f"M{x + 108} {150 - i * 16}L{x + 116} {146 - i * 16}", "m", arrow=False))
    o.append(T(0, 14, "Har qadam bitta muammoni yechadi va bitta yangisini qo‘shadi", "d-h", 12.4, 700))
    o.append(T(690, 230, "taxminiy cho‘qqi yuklama, so‘rov/s", "d-m", 10.8, 400, "end"))
    return svg(690, 236, "".join(o), "Masshtablash yo‘li: bitta serverdan shardinggacha")


@dg
def stateless():
    o = [R(0, 0, 334, 184, "z"), R(356, 0, 334, 184, "z")]
    o.append(T(14, 20, "Holat serverda", "d-h", 12.6, 700)); o.append(T(370, 20, "Holat tashqarida", "d-h", 12.6, 700))
    o.append(B(14, 70, 74, 40, "bT", "Aziz", a="middle"))
    o.append(B(196, 36, 124, 48, "bw", "API 1", ["sessiya, fayl"])); o.append(B(196, 104, 124, 48, "bC", "API 2", ["“siz kimsiz?”"]))
    o.append(A(90, 84, 192, 60)); o.append(A(90, 98, 192, 128, "c", True))
    o.append(T(14, 175, "Ikkinchi so‘rov boshqa serverga tushdi — tizimdan chiqib qoldi", "d-m", 10.4))
    o.append(B(370, 70, 66, 40, "bT", "Aziz", a="middle"))
    o.append(B(470, 36, 84, 44, "bB", "API 1", a="middle")); o.append(B(470, 104, 84, 44, "bB", "API 2", a="middle"))
    o.append(B(590, 28, 88, 38, "ba", "Redis", ["sessiya"], ts=11.6)); o.append(B(590, 74, 88, 38, "ba", "S3", ["fayllar"], ts=11.6)); o.append(B(590, 120, 88, 38, "ba", "Baza", ["ma’lumot"], ts=11.6))
    o.append(A(438, 84, 467, 62)); o.append(A(438, 96, 467, 122))
    for y in (47, 93, 139):
        o.append(L(556, 58, 588, y)); o.append(L(556, 126, 588, y))
    o.append(T(370, 175, "Istalgan nusxa javob beradi, istalganini o‘chirsa bo‘ladi", "d-m", 10.4))
    return svg(690, 184, "".join(o), "Holatsiz servis: sessiya va fayllar tashqarida")


@dg
def api_styles():
    o = []
    o.append(B(0, 20, 110, 46, "bT", "Web ilova", ["Nuxt"])); o.append(B(0, 80, 110, 46, "bT", "Mobil ilova")); o.append(B(0, 140, 110, 46, "bT", "Hamkor tizim"))
    o.append(B(250, 74, 130, 58, "bB", "API", ["gateway / BFF"]))
    o.append(B(520, 20, 150, 46, "b", "AI servis", ["Python"])); o.append(B(520, 80, 150, 46, "b", "Worker")); o.append(B(520, 140, 150, 46, "b", "Tashqi to‘lov"))
    o.append(P("M112 43C180 43 190 92 247 94")); o.append(T(176, 48, "REST + SSE", "d-t", 11, 700, "middle"))
    o.append(A(112, 103, 247, 103)); o.append(T(178, 97, "REST / GraphQL", "d-t", 11, 700, "middle"))
    o.append(P("M112 163C180 163 190 116 247 113")); o.append(T(176, 172, "REST + webhook", "d-t", 11, 700, "middle"))
    o.append(P("M382 94C450 92 460 43 517 43", "b")); o.append(T(452, 48, "gRPC", "d-t", 11, 700, "middle"))
    o.append(P("M382 103L517 103", "b", True)); o.append(T(452, 97, "navbat", "d-t", 11, 700, "middle"))
    o.append(P("M382 113C450 116 460 163 517 163", "b")); o.append(T(452, 172, "HTTPS, timeout", "d-t", 11, 700, "middle"))
    return svg(690, 192, "".join(o), "Kim kim bilan qanday gaplashadi")


@dg
def db_choose():
    o = [B(230, 0, 230, 40, "bB", "Ma’lumot qanday so‘raladi?", a="middle")]
    leaf = [(0, "Bog‘langan yozuvlar,", "tranzaksiya, hisobot", "PostgreSQL", "standart tanlov"), (140, "Faqat kalit bo‘yicha,", "juda katta yuklama", "DynamoDB, Redis", "kalit → qiymat"), (280, "Hujjat, tuzilishi", "har xil", "PG jsonb, MongoDB", "avval jsonb’ni sinang"), (420, "Vaqt qatori,", "milliardlab o‘lchov", "ClickHouse", "yoki TimescaleDB"), (560, "Matn yoki ma’no", "bo‘yicha qidiruv", "PG FTS, pgvector", "keyin — Elasticsearch")]
    for x, a, b, t, s in leaf:
        o.append(P(f"M345 40C345 62 {x + 65} 50 {x + 65} 70"))
        o.append(T(x + 65, 86, a, "d-t", 10.8, 600, "middle")); o.append(T(x + 65, 100, b, "d-t", 10.8, 600, "middle"))
        o.append(B(x, 110, 130, 48, "bT" if x == 0 else "b", t, [s], ts=11.2, ss=10, a="middle"))
    o.append(T(345, 180, "Ikkilansangiz — PostgreSQL. Ikkinchi ombor faqat o‘lchangan muammo bilan qo‘shiladi: u — yana bitta backup, monitoring va nosozlik.", "d-m", 10.8, 400, "middle"))
    return svg(690, 186, "".join(o), "Baza tanlash daraxti")


@dg
def partition_shard():
    o = [R(0, 0, 334, 190, "z"), R(356, 0, 334, 190, "z")]
    o.append(T(14, 20, "Partitioning — bitta server", "d-h", 12.6, 700)); o.append(T(370, 20, "Sharding — bir nechta server", "d-h", 12.6, 700))
    o.append(B(14, 38, 306, 128, "bw"))
    for i, (m, s) in enumerate([("2026-10", "arxiv"), ("2026-11", ""), ("2026-12", "hozir")]):
        o.append(B(28 + i * 96, 72, 86, 66, "bB" if i == 2 else "b", m, [s] if s else [], ts=11.6, a="middle"))
    o.append(T(28, 60, "activity_logs", "d-t", 11.4, 700, mono=True))
    o.append(T(28, 156, "WHERE at >= '2026-12-01' → bitta bo‘lak o‘qiladi", "d-m", 10.4))
    o.append(T(14, 182, "Muammo: jadval katta. Protsessor va disk — baribir bitta.", "d-m", 10.4))
    o.append(B(370, 38, 306, 30, "bB", "Router: tenant_id → shard", a="middle", ts=11.6))
    for i, s in enumerate(["A, D, G…", "B, E, H…", "C, F, I…"]):
        o.append(B(370 + i * 106, 92, 94, 64, "ba", f"Shard {i + 1}", [s], a="middle", ts=11.8)); o.append(A(417 + i * 106, 69, 417 + i * 106, 89))
    o.append(T(370, 182, "Muammo: yozish yoki hajm bitta serverga sig‘maydi.", "d-m", 10.4))
    return svg(690, 190, "".join(o), "Partitioning va sharding farqi")


@dg
def cache_layers():
    o = []
    rows = [("Brauzer", "0 ms", "Cache-Control, ETag", "bT"), ("CDN", "~15 ms", "statik, umumiy sahifa", "bT"), ("Servis xotirasi", "~0,01 ms", "sozlama, ruxsatlar", "bB"), ("Redis", "~1 ms", "umumiy, hamma nusxaga", "bB"), ("Baza buferi", "~0,1 ms", "issiq sahifalar RAM’da", "ba")]
    for i, (t, ms, s, k) in enumerate(rows):
        x = i * 139
        o.append(B(x, 30, 128, 62, k, t, [s], ts=12.2, ss=10, a="middle"))
        o.append(T(x + 64, 110, ms, "d-t", 12, 700, "middle"))
        if i < 4:
            o.append(A(x + 129, 61, x + 138, 61))
    o.append(T(0, 16, "So‘rov yo‘li →", "d-m", 11, 700)); o.append(T(690, 16, "qancha erta topilsa, shuncha arzon", "d-m", 11, 400, "end"))
    o.append(T(345, 134, "Lekin invalidatsiya teskari: qancha uzoqda bo‘lsa, shuncha qiyin tozalanadi. Brauzerdagi nusxani umuman qaytarib ololmaysiz.", "d-m", 10.8, 400, "middle"))
    return svg(690, 142, "".join(o), "Kesh qatlamlari")


@dg
def consistency_line():
    o = [L(20, 60, 670, 60, "m", w=2)]
    pts = [(20, "Strong", ["har o‘qish oxirgi", "yozuvni ko‘radi"], "pul, ombor qoldig‘i", "bC"), (185, "Read-your-writes", ["o‘z yozuvimni", "darhol ko‘raman"], "profil, izoh", "bB"), (350, "Monotonic", ["vaqt orqaga", "qaytmaydi"], "lenta, chat", "bB"), (515, "Eventual", ["oxir-oqibat", "hammada bir xil"], "layk soni, hisobot", "bT")]
    for x, t, s, e, k in pts:
        o.append(C(x + 77, 60, 8, k))
        o.append(T(x + 77, 40, t, "d-h", 12.6, 700, "middle"))
        o.append(B(x + 4, 78, 146, 56, "b", None, s, ss=10.8, a="middle"))
        o.append(T(x + 77, 152, e, "d-t", 11, 600, "middle"))
    o.append(T(20, 14, "← qimmat: kutadi, uzilishda rad etadi", "d-m", 11, 600)); o.append(T(670, 14, "arzon: tez, har doim javob beradi →", "d-m", 11, 600, "end"))
    return svg(690, 160, "".join(o), "Izchillik darajalari")


@dg
def cap_split():
    o = [R(0, 0, 300, 150, "z"), R(390, 0, 300, 150, "z")]
    o.append(T(14, 20, "Toshkent", "d-h", 12.4, 700)); o.append(T(404, 20, "Frankfurt", "d-h", 12.4, 700))
    o.append(B(170, 50, 110, 54, "bB", "Nusxa A", ["qoldiq: 1"], a="middle")); o.append(B(410, 50, 110, 54, "bB", "Nusxa B", ["qoldiq: 1"], a="middle"))
    o.append(B(16, 56, 96, 42, "bT", "Mijoz 1", ["sotib olaman"], ts=11.4, a="middle")); o.append(B(578, 56, 96, 42, "bT", "Mijoz 2", ["sotib olaman"], ts=11.4, a="middle"))
    o.append(A(114, 77, 167, 77)); o.append(A(576, 77, 523, 77))
    o.append(P("M282 77L322 77", "c", True, False)); o.append(P("M368 77L408 77", "c", True, False)); o.append(T(345, 84, "✕", "d-t", 20, 700, "middle"))
    o.append(T(345, 110, "tarmoq uzildi", "d-m", 10.6, 600, "middle"))
    o.append(T(150, 130, "CP: “hozir sotolmayman”", "d-t", 11, 600, "middle")); o.append(T(540, 130, "AP: ikkalasi ham sotadi, keyin kelishtiramiz", "d-t", 11, 600, "middle"))
    return svg(690, 150, "".join(o), "CAP: tarmoq uzilganda tanlov")


@dg
def event_styles():
    o = [R(0, 0, 334, 178, "z"), R(356, 0, 334, 178, "z")]
    o.append(T(14, 20, "Orkestratsiya: dirijyor bor", "d-h", 12.4, 700)); o.append(T(370, 20, "Xoreografiya: hamma hodisani tinglaydi", "d-h", 12.4, 700))
    o.append(B(16, 74, 104, 44, "bB", "Buyurtma", ["orkestrator"], ts=11.8, a="middle"))
    for i, t in enumerate(["Ombor", "To‘lov", "Yetkazish"]):
        o.append(B(214, 34 + i * 44, 104, 34, "b", t, a="middle", ts=11.8)); o.append(P(f"M122 96C165 96 170 {51 + i * 44} 211 {51 + i * 44}"))
    o.append(T(14, 170, "Oqim bitta joyda o‘qiladi. Dirijyor — markaziy nuqta.", "d-m", 10.4))
    o.append(B(370, 80, 306, 26, "ba", "Hodisalar jurnali", a="middle", ts=11.6))
    for i, (t, e) in enumerate([("Buyurtma", "Yaratildi"), ("To‘lov", "To‘landi"), ("Yetkazish", "Jo‘natildi")]):
        x = 370 + i * 106
        o.append(B(x, 34, 94, 30, "b", t, a="middle", ts=11.6)); o.append(A(x + 47, 65, x + 47, 78)); o.append(T(x + 47, 122, e, "d-t", 10.8, 700, "middle"))
    o.append(T(370, 148, "Yangi tinglovchi qo‘shish oson — hech kim o‘zgarmaydi.", "d-m", 10.4)); o.append(T(370, 170, "“Nega to‘xtab qoldi?” — javob bitta joyda yo‘q.", "d-m", 10.4))
    return svg(690, 178, "".join(o), "Orkestratsiya va xoreografiya")


@dg
def cqrs_flow():
    o = []
    o.append(B(0, 20, 110, 44, "bT", "Buyruq", ["vazifani yop"], a="middle")); o.append(B(150, 20, 120, 44, "bB", "Yozish modeli", ["qoidalar"], a="middle")); o.append(B(310, 20, 120, 44, "ba", "Yozish bazasi", ["normallashgan"], a="middle"))
    o.append(B(0, 116, 110, 44, "bT", "So‘rov", ["doskani ko‘rsat"], a="middle")); o.append(B(150, 116, 120, 44, "bB", "O‘qish modeli", ["qoidasiz"], a="middle")); o.append(B(310, 116, 120, 44, "ba", "O‘qish jadvali", ["tayyor ko‘rinish"], a="middle"))
    o.append(A(112, 42, 147, 42)); o.append(A(272, 42, 307, 42)); o.append(A(112, 138, 147, 138)); o.append(A(272, 138, 307, 138))
    o.append(P("M432 42C500 42 500 138 433 138", "b")); o.append(B(486, 68, 100, 44, "bw", "Proyeksiya", ["hodisa bo‘yicha"], ts=11.4, ss=10, a="middle"))
    o.append(T(600, 86, "kechikish:", "d-m", 10.8, 600)); o.append(T(600, 101, "ms … soniya", "d-m", 10.8))
    return svg(690, 168, "".join(o), "CQRS: yozish va o‘qish modellari")


@dg
def rpo_rto():
    o = [L(20, 78, 670, 78, "m", w=2)]
    o.append(R(120, 64, 170, 28, "bC", 5)); o.append(R(290, 64, 240, 28, "ba", 5))
    o.append(T(205, 83, "yo‘qolgan ma’lumot", "d-w", 11.4, 700, "middle")); o.append(T(410, 83, "tizim ishlamaydi", "d-t", 11.4, 700, "middle"))
    for x, t, s in [(120, "Oxirgi nusxa", "13:45"), (290, "Falokat", "14:00"), (530, "Yana ishlayapti", "15:10")]:
        o.append(L(x, 48, x, 108, "c" if x == 290 else "m")); o.append(T(x, 26, t, "d-h", 12.2, 700, "middle")); o.append(T(x, 42, s, "d-m", 11, 400, "middle"))
    o.append(T(205, 112, "RPO = 15 daqiqa", "d-h", 12.4, 700, "middle")); o.append(T(410, 112, "RTO = 70 daqiqa", "d-h", 12.4, 700, "middle"))
    o.append(T(205, 128, "backup / WAL qanchalik tez-tez?", "d-m", 10.6, 400, "middle")); o.append(T(410, 128, "tiklash mashq qilinganmi?", "d-m", 10.6, 400, "middle"))
    return svg(690, 136, "".join(o), "RPO va RTO")


@dg
def defense_chain():
    o = []
    rows = [("Timeout", "cheksiz kutma", "bB"), ("Retry + jitter", "tasodifiy xato o‘tib ketsin", "bB"), ("Circuit breaker", "o‘lik xizmatga bormaslik", "bB"), ("Fallback", "biror narsa ko‘rsat", "bT"), ("Bulkhead", "bitta qism hammani cho‘ktirmasin", "bT")]
    for i, (t, s, k) in enumerate(rows):
        x = i * 139
        o.append(B(x, 24, 130, 58, k, t, [s] if len(s) < 22 else [s[:s.rfind(' ', 0, 22)], s[s.rfind(' ', 0, 22) + 1:]], ts=12, ss=10, a="middle"))
        if i < 4:
            o.append(A(x + 131, 53, x + 138, 53))
    o.append(T(0, 14, "Tashqi chaqiruv himoyasi — aynan shu tartibda qo‘shiladi", "d-m", 11.2, 600))
    return svg(690, 88, "".join(o), "Himoya zanjiri")


@dg
def arch_styles():
    o = []
    # qatlamli
    o.append(T(100, 14, "Qatlamli", "d-h", 12.4, 700, "middle"))
    for i, t in enumerate(["Controller", "Service", "Repository"]):
        o.append(B(20, 26 + i * 48, 160, 34, "bB" if i == 1 else "b", t, a="middle"))
        if i < 2:
            o.append(A(100, 61 + i * 48, 100, 72 + i * 48))
    o.append(T(100, 182, "oddiy CRUD uchun yetadi", "d-m", 10.6, 400, "middle"))
    # hexagonal
    o.append(T(345, 14, "Hexagonal (port va adapter)", "d-h", 12.4, 700, "middle"))
    o.append(P("M300 40L390 40L425 92L390 144L300 144L265 92Z", "b", arrow=False)); o.append(T(345, 88, "Domen", "d-h", 13, 700, "middle")); o.append(T(345, 104, "qoidalar", "d-m", 10.8, 400, "middle"))
    for x, y, t in [(212, 34, "HTTP"), (212, 128, "Navbat"), (430, 34, "PostgreSQL"), (430, 128, "Claude API")]:
        o.append(B(x, y, 74, 26, "ba", t, a="middle", ts=10.6))
    o.append(T(345, 182, "tashqi dunyo almashsa, domen o‘zgarmaydi", "d-m", 10.6, 400, "middle"))
    # modulli
    o.append(T(604, 14, "Modulli monolit", "d-h", 12.4, 700, "middle")); o.append(R(522, 26, 164, 130, "z"))
    for i, t in enumerate(["Tasks", "Billing", "AI", "Auth"]):
        o.append(B(532 + (i % 2) * 76, 38 + (i // 2) * 56, 68, 46, "bB" if i == 0 else "b", t, a="middle", ts=11.6))
    o.append(T(604, 182, "bitta deploy, aniq chegaralar", "d-m", 10.6, 400, "middle"))
    return svg(690, 190, "".join(o), "Uch arxitektura uslubi")


@dg
def trust_zones():
    o = [R(0, 0, 150, 170, "z"), R(170, 0, 250, 170, "z"), R(440, 0, 250, 170, "z")]
    o.append(T(12, 18, "Ishonch yo‘q", "d-h", 11.8, 700)); o.append(T(182, 18, "Bizning kod", "d-h", 11.8, 700)); o.append(T(452, 18, "Ma’lumot va tashqi", "d-h", 11.8, 700))
    o.append(B(14, 40, 122, 40, "bC", "Brauzer", ["har so‘z — tekshiriladi"], ts=11.6, ss=9.4)); o.append(B(14, 104, 122, 40, "bC", "Webhook", ["imzo tekshiriladi"], ts=11.6, ss=9.8))
    o.append(B(186, 62, 100, 56, "bB", "API", ["authn → authz", "validatsiya"], ts=12, ss=9.8)); o.append(B(312, 62, 94, 56, "bB", "Worker", ["navbat ham", "tekshiriladi"], ts=12, ss=9.8))
    o.append(B(456, 40, 218, 34, "ba", "PostgreSQL — RLS, cheklangan rol", ts=11, a="middle")); o.append(B(456, 84, 218, 34, "ba", "Redis — ichki tarmoq, ACL", ts=11, a="middle")); o.append(B(456, 128, 218, 34, "bC", "AI javobi — ishonchsiz matn", ts=11, a="middle"))
    o.append(A(138, 60, 183, 82, "c")); o.append(A(138, 124, 183, 100, "c")); o.append(A(288, 90, 309, 90)); o.append(A(408, 82, 453, 58)); o.append(A(408, 90, 453, 100)); o.append(P("M408 104C430 110 432 142 453 144", "c"))
    return svg(690, 170, "".join(o), "Ishonch chegaralari")


@dg
def column_rename():
    o = []
    rows = [("1 · Kengaytir", "yangi ustun, NULL", "v1 ishlayapti", "bT"), ("2 · Ikkalasiga yoz", "v2: eski + yangi", "v1 va v2 birga", "bB"), ("3 · To‘ldir", "eski qatorlar, bo‘laklab", "fonda", "bB"), ("4 · Yangidan o‘qi", "v3 faqat yangi", "v2 va v3 birga", "bB"), ("5 · Tozala", "eski ustunni DROP", "hech kim o‘qimaydi", "bC")]
    for i, (t, s, e, k) in enumerate(rows):
        x = i * 139
        o.append(B(x, 6, 130, 52, k, t, [s], ts=11.6, ss=10, a="middle")); o.append(T(x + 65, 76, e, "d-t", 10.8, 600, "middle"))
        if i < 4:
            o.append(A(x + 131, 32, x + 138, 32))
    o.append(P("M8 92L560 92", "t", arrow=False, w=2)); o.append(T(284, 108, "shu oraliqda istalgan qadamdan orqaga qaytish mumkin", "d-m", 10.8, 400, "middle")); o.append(P("M572 92L684 92", "c", arrow=False, w=2)); o.append(T(628, 108, "qaytib bo‘lmaydi", "d-m", 10.8, 400, "middle"))
    return svg(690, 114, "".join(o), "Expand va contract migratsiyasi")


@dg
def ai_arch():
    o = [R(150, 0, 382, 214, "z")]
    o.append(T(164, 18, "AI modul — bitta eshik", "d-h", 12.2, 700))
    o.append(B(0, 76, 116, 48, "bT", "Ilova", ["vazifa, qidiruv"], a="middle"))
    o.append(B(164, 32, 108, 44, "bB", "Himoya", ["kirish, tenant"], ts=11.6, ss=10, a="middle")); o.append(B(164, 92, 108, 44, "bB", "Byudjet", ["token limiti"], ts=11.6, ss=10, a="middle")); o.append(B(164, 152, 108, 44, "b", "Javob keshi", ["o‘xshash savol"], ts=11.6, ss=10, a="middle"))
    o.append(B(290, 32, 108, 44, "b", "Kontekst", ["RAG, tenant filtri"], ts=11.6, ss=9.8, a="middle")); o.append(B(290, 92, 108, 44, "bB", "Router", ["oddiy → Haiku"], ts=11.6, ss=10, a="middle")); o.append(B(290, 152, 108, 44, "b", "Asboblar", ["ruxsat bilan"], ts=11.6, ss=10, a="middle"))
    o.append(B(416, 32, 104, 44, "b", "Tekshiruv", ["sxema, manba"], ts=11.6, ss=10, a="middle")); o.append(B(416, 92, 104, 44, "b", "Fallback", ["AI’siz javob"], ts=11.6, ss=10, a="middle")); o.append(B(416, 152, 104, 44, "b", "Trace + eval", ["narx, sifat"], ts=11.6, ss=10, a="middle"))
    o.append(B(568, 66, 122, 44, "bC", "Claude API", ["pullik, ehtimoliy"], ts=11.8, ss=10, a="middle")); o.append(B(568, 130, 122, 44, "ba", "Baza, pgvector", a="middle", ts=11.4))
    o.append(A(118, 100, 147, 100)); o.append(P("M534 96C548 96 552 88 565 88")); o.append(P("M534 130C548 130 552 152 565 152"))
    return svg(690, 214, "".join(o), "AI modul tuzilishi")


@dg
def case_url():
    o = [B(0, 40, 96, 44, "bT", "Brauzer", a="middle"), B(150, 40, 96, 44, "bB", "CDN", ["301/302"], a="middle"), B(300, 40, 110, 44, "bB", "Redirect API", ["holatsiz"], ts=11.6, a="middle"), B(470, 8, 100, 40, "ba", "Redis", ["issiq 20 %"], ts=11.6, a="middle"), B(470, 76, 100, 40, "ba", "PostgreSQL", ["kod → URL"], ts=11.4, a="middle"), B(300, 118, 110, 40, "b", "Navbat", a="middle"), B(470, 134, 100, 40, "b", "Hisoblagich", ["to‘plab"], ts=11.4, a="middle")]
    o += [A(98, 62, 147, 62), A(248, 62, 297, 62), P("M412 56C440 52 440 30 467 28"), P("M412 68C440 74 440 94 467 96", dash=True), A(355, 86, 355, 115), P("M412 138C440 140 440 152 467 153"), T(578, 24, "85–90 % shu", "d-m", 10.4), T(578, 38, "yerda tugaydi", "d-m", 10.4), T(582, 101, "faqat miss", "d-m", 10.4), T(0, 134, "bosishlar soni — javobni", "d-m", 10.6), T(0, 149, "kuttirmaydi, fonda yoziladi", "d-m", 10.6)]
    return svg(690, 178, "".join(o), "URL qisqartirgich dizayni")


@dg
def case_feed():
    o = [R(0, 0, 334, 168, "z"), R(356, 0, 334, 168, "z")]
    o.append(T(14, 20, "Yozishda tarqatish (push)", "d-h", 12.2, 700)); o.append(T(370, 20, "O‘qishda yig‘ish (pull)", "d-h", 12.2, 700))
    o.append(B(16, 68, 86, 40, "bT", "Post", a="middle"))
    for i in range(3):
        o.append(B(222, 36 + i * 38, 96, 30, "ba", f"{i + 1}-lenta", a="middle", ts=11)); o.append(P(f"M104 88C160 88 165 {51 + i * 38} 219 {51 + i * 38}"))
    o.append(T(14, 160, "o‘qish O(1); 1 mln obunachi = 1 mln yozuv", "d-m", 10.4))
    for i in range(3):
        o.append(B(370, 36 + i * 38, 96, 30, "ba", f"{i + 1}-muallif", a="middle", ts=11)); o.append(P(f"M468 {51 + i * 38}C520 {51 + i * 38} 520 88 570 88"))
    o.append(B(573, 68, 100, 40, "bT", "Lentam", ["saralab birlashtir"], ts=11.6, ss=9, a="middle"))
    o.append(T(370, 160, "yozish O(1); 500 obuna = 500 ta o‘qish", "d-m", 10.4))
    return svg(690, 168, "".join(o), "Lenta: push va pull")


@dg
def case_chat():
    o = [B(0, 60, 92, 44, "bT", "Aziz", a="middle"), B(140, 60, 110, 44, "bB", "Gateway 1", ["WebSocket"], ts=11.6, a="middle"), B(300, 6, 120, 44, "b", "Chat servis", ["seq beradi"], ts=11.6, a="middle"), B(300, 116, 120, 44, "ba", "Baza", ["(chat_id, seq)"], ts=11.6, a="middle"), B(470, 60, 110, 44, "bB", "Gateway 2", ["WebSocket"], ts=11.6, a="middle"), B(624, 60, 66, 44, "bT", "Malika", ts=11.4, a="middle")]
    o += [A(94, 82, 137, 82), P("M252 76C280 72 276 30 297 28"), A(360, 52, 360, 113), P("M422 28C455 30 450 70 467 76"), A(582, 82, 621, 82), T(372, 88, "1. avval saqlaydi", "d-m", 10.4), T(462, 24, "2. pub/sub", "d-m", 10.4), T(470, 128, "Malika oflayn bo‘lsa: push xabarnoma,", "d-m", 10.4), T(470, 143, "qaytganda “seq > 41” ni so‘raydi", "d-m", 10.4)]
    return svg(690, 166, "".join(o), "Chat dizayni")


@dg
def case_video():
    st = [("Brauzer", "presigned URL bilan", "bT"), ("S3: xom fayl", "to‘g‘ridan-to‘g‘ri", "ba"), ("Navbat", "“yuklandi” hodisasi", "b"), ("Worker’lar", "720p, 1080p, rasm", "bB"), ("S3: tayyor", "HLS bo‘laklar", "ba")]
    o = []
    for i, (t, s, k) in enumerate(st):
        x = i * 139
        o.append(B(x, 10, 130, 48, k, t, [s], ts=11.8, ss=10, a="middle"))
        if i < 4:
            o.append(A(x + 131, 34, x + 138, 34))
    o.append(B(556, 84, 130, 40, "bT", "CDN → tomoshabin", ts=11.4, a="middle")); o.append(A(621, 59, 621, 81))
    o.append(B(139, 84, 130, 40, "bB", "API", ["faqat metadata"], ts=11.8, a="middle")); o.append(P("M66 60C66 100 100 104 136 104", dash=True)); o.append(P("M412 60C412 104 330 104 272 104", dash=True)); o.append(T(356, 122, "holat: tayyor", "d-m", 10.4, 400, "middle"))
    return svg(690, 130, "".join(o), "Video yuklash quvuri")
