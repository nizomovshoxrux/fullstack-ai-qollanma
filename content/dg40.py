"""4-tom diagrammalari: AI Engineering."""
from diagrams import dg, svg, T, B, A, P, L, R, C


@dg
def llm_loop():
    o = [T(0, 14, "Avtoregressiv generatsiya: har qadamda bitta token", "d-h", 12, 700)]
    toks = ["Vazifa", "ni", " ertaga", " soat", " 10", " gacha"]
    x = 0
    for i, t in enumerate(toks):
        w = 16 + len(t) * 7.2
        o.append(B(x, 28, w, 26, "bw" if i < 5 else "bt", t.replace(" ", "·"), [], ts=11, a="middle", mono=True, tw=600))
        x += w + 4
    o.append(T(680, 14, "kontekst: prompt + shu paytgacha yozilgan tokenlar", "d-m", 10, a="end"))
    o.append(A(150, 58, 150, 84, "m"))
    o.append(B(60, 86, 180, 46, "bB", "Model (transformer)", ["butun kontekstga qaraydi"], ts=12, ss=9.8, a="middle"))
    o.append(A(240, 109, 284, 109, "m"))
    # distribution
    o.append(T(290, 80, "Keyingi token ehtimollari", "d-h", 11, 700))
    probs = [("·tugat", 0.46), ("·yubor", 0.21), ("·bajar", 0.14), ("·Malika", 0.06), ("…", 0.13)]
    for i, (t, pr) in enumerate(probs):
        y = 90 + i * 17
        o.append(T(290, y + 11, t, "d-t", 10, 600, mono=True))
        o.append(R(360, y + 2, 200 * pr, 11, "bT" if i == 0 else "bt", 2))
        o.append(T(366 + 200 * pr, y + 11, f"{pr:.2f}", "d-m", 9.4))
    o.append(A(560, 99, 600, 99, "t"))
    o.append(B(604, 84, 76, 30, "bt", "tanlash", [], ts=11, a="middle"))
    o.append(P(f"M642,84 C 642,44 560,41 {x + 4},41", "t", dash=True))
    o.append(T(x + 12, 66, "kontekst oxiriga qo‘shiladi", "d-tt", 10, 600))
    o.append(T(0, 192, "Sikl to‘xtaguncha takrorlanadi: model “tugadi” desa (end_turn), stop_sequence uchrasa yoki max_tokens ga yetsa.", "d-tt", 10.4, 600))
    o.append(R(0, 204, 680, 58, "z"))
    o.append(T(12, 225, "Model “bilmaydi” — ehtimoliy davom ettiradi: ishonchli ohangdagi noto‘g‘ri matn (gallyutsinatsiya) shu yerdan.", "d-t", 10.6, 600))
    o.append(T(12, 244, "Chiqish tokenlari ketma-ket yaratiladi — shuning uchun ular kirishdan qimmat va sekin; oqim (streaming) shu sababli kerak.", "d-m", 10.2))
    return svg(680, 266, "".join(o), "LLM keyingi tokenni ehtimollar asosida tanlab, matnni bittalab yaratadi")


@dg
def context_budget():
    o = [T(0, 14, "Bitta so‘rovning kontekst oynasi (1M token)", "d-h", 12, 700)]
    parts = [("tools", 52, "bn", "ta’riflar"), ("system", 64, "bB", "qoidalar"), ("hujjatlar", 120, "bT", "RAG, fayllar"),
             ("tarix", 112, "bw", "oldingi xabarlar"), ("savol", 52, "bC", "user"), ("thinking", 70, "ba", "o‘ylash"), ("javob", 70, "bt", "matn")]
    x = 0
    for name, w, k, sub in parts:
        o.append(B(x, 26, w - 2, 44, k, name, [sub], ts=11, ss=9, a="middle"))
        x += w
    o.append(L(0, 80, 398, 80, "b"))
    o.append(L(400, 80, 538, 80, "c"))
    o.append(T(0, 96, "kirish (input_tokens + kesh)", "d-tb", 10.4, 700))
    o.append(T(404, 96, "chiqish (output_tokens)", "d-ta", 10.4, 700))
    o.append(R(548, 26, 132, 44, "z", 6))
    o.append(T(614, 44, "bo‘sh joy", "d-m", 10, 600, a="middle"))
    o.append(T(614, 60, "(jami 1M gacha)", "d-m", 9.4, a="middle"))
    rows = [
        ("Tartib", "statik qism oldinda (tools → system → hujjatlar) — prompt kesh shuni qayta ishlatadi"),
        ("Holatsizlik", "har so‘rovda butun tarix qayta yuboriladi: 20-xabarda 1–19 ham to‘lanadi"),
        ("Chiqish", "thinking ham chiqish tokeni: max_tokens = thinking + javob uchun joy"),
        ("Chegara", "oyna to‘lsa — stop_reason: model_context_window_exceeded"),
    ]
    for i, (a, b) in enumerate(rows):
        y = 124 + i * 22
        o.append(T(0, y, a, "d-h", 10.6, 700))
        o.append(T(92, y, b, "d-t", 10.6))
    return svg(680, 210, "".join(o), "Kontekst oynasi qanday to‘ladi")


@dg
def api_proxy():
    o = [T(0, 14, "So‘rov yo‘li", "d-h", 12, 700)]
    o.append(B(0, 40, 130, 70, "bw", "Brauzer (Vue)", ["kalit yo‘q", "fetch /api/ai/…"], ts=12, ss=9.6, a="middle"))
    o.append(A(130, 64, 196, 64, "b"))
    o.append(T(136, 58, "JWT", "d-tb", 9.6, 700, mono=True))
    o.append(A(196, 88, 130, 88, "t", dash=True))
    o.append(T(140, 104, "SSE oqim", "d-tt", 9.6, 600))
    o.append(R(198, 22, 270, 132, "zb", 10))
    o.append(T(210, 40, "TaskFlow API (NestJS)", "d-h", 12, 700))
    steps = [("1", "auth, ruxsat, limit (foydalanuvchi)"), ("2", "prompt + kontekst yig‘ish"), ("3", "AiService → SDK"), ("4", "javobni tekshirish, log, xarajat")]
    for i, (n, t) in enumerate(steps):
        y = 58 + i * 23
        o.append(C(220, y, 8, "bB", n, size=9.5))
        o.append(T(234, y + 4, t, "d-t", 10.4, 600))
    o.append(A(468, 64, 540, 64, "b"))
    o.append(T(474, 58, "x-api-key", "d-tb", 9.6, 700, mono=True))
    o.append(A(540, 88, 468, 88, "t", dash=True))
    o.append(T(474, 104, "javob, SSE", "d-tt", 9.6, 600))
    o.append(B(542, 40, 138, 70, "bT", "Claude API", ["api.anthropic.com", "/v1/messages"], ts=12, ss=9.6, a="middle"))
    o.append(B(240, 170, 190, 40, "bw", "PostgreSQL", ["suhbatlar, usage, audit"], ts=11, ss=9.4, a="middle"))
    o.append(A(335, 154, 335, 168, "m"))
    o.append(B(452, 170, 150, 40, "bw", "Redis / navbat", ["limitlar, uzun ishlar"], ts=11, ss=9.4, a="middle"))
    o.append(P("M440,154 C 460,160 500,160 520,168", "m"))
    o.append(R(0, 224, 680, 54, "z"))
    o.append(T(12, 245, "Kalit faqat serverda (muhit o‘zgaruvchisi). Brauzerga tushgan kalitni har kim DevTools’da ko‘radi va hisobingizdan ishlatadi.", "d-t", 10.6, 600))
    o.append(T(12, 264, "Backend — nazorat nuqtasi: kim, qancha, qaysi model, qaysi prompt versiyasi; foydalanuvchi limitlari va audit shu yerda.", "d-m", 10.2))
    return svg(680, 282, "".join(o), "Brauzer → TaskFlow API → Claude API: kalit va nazorat backend’da")


@dg
def stream_events():
    o = [T(0, 14, "messages.stream(): SSE hodisalari ketma-ketligi", "d-h", 12, 700)]
    ev = [("message_start", "id, model, usage.input_tokens", "bB"),
          ("content_block_start [0]", "thinking", "ba"),
          ("content_block_delta", "signature_delta", "ba"),
          ("content_block_stop [0]", "", "ba"),
          ("content_block_start [1]", "text", "bT"),
          ("content_block_delta × N", "text_delta: “Ertaga”, “ soat 10”…", "bt"),
          ("content_block_stop [1]", "", "bT"),
          ("message_delta", "stop_reason, usage.output_tokens", "bB"),
          ("message_stop", "", "bB")]
    for i, (n, s, k) in enumerate(ev):
        y = 26 + i * 25
        o.append(B(0, y, 186, 21, k, n, [], ts=10, a="start", mono=True, tw=600))
        if s:
            o.append(T(194, y + 14.5, s, "d-m", 9.8, mono=s.startswith(("id", "thinking", "signature", "text", "stop"))))
    x0 = 430
    o.append(T(x0, 36, "SDK yordamchisi qo‘shimcha beradi:", "d-h", 11, 700))
    helpers = [("on('text', (delta, snapshot))", "har matn bo‘lagi"), ("on('inputJson', …)", "tool kirishi bo‘lak-bo‘lak"),
               ("on('contentBlock', b)", "blok tugadi"), ("await finalMessage()", "to‘liq Message"),
               ("abort()", "foydalanuvchi to‘xtatdi")]
    for i, (a, b) in enumerate(helpers):
        y = 58 + i * 34
        o.append(T(x0, y, a, "d-tb", 10, 700, mono=True))
        o.append(T(x0, y + 15, b, "d-m", 9.8))
    o.append(R(0, 256, 680, 40, "z"))
    o.append(T(12, 280, "Oqim o‘rtasida xato bo‘lishi mumkin (error hodisasi, masalan overloaded_error) — SDK uni avtomatik qayta urinmaydi.", "d-tc", 10.4, 600))
    return svg(680, 300, "".join(o), "Oqimli javobning hodisalari va SDK yordamchilari")


@dg
def prompt_anatomy():
    o = [T(0, 14, "Prompt qismlari — statikdan dinamikka (oxirgi uchtasi messages ichida)", "d-h", 12, 700)]
    # left column: request structure
    rows = [
        ("system", "bB", ["Rol: “Sen TaskFlow yordam xizmati operatorisan”", "Kontekst: mahsulot, foydalanuvchilar, til", "Qoidalar va sabablari", "Chiqish formati"]),
        ("tools", "bn", ["asbob ta’riflari (5-bob)"]),
        ("misollar", "bw", ["3–5 ta misol: <example> teglar yoki user/assistant juftlari"]),
        ("hujjatlar", "bT", ["<documents><document index=\"1\">…", "uzun matnlar — yuqorida"]),
        ("vazifa", "bC", ["<ticket>{{foydalanuvchi matni}}</ticket>", "savol va ko‘rsatma — eng oxirida"]),
    ]
    y = 26
    for name, k, lines in rows:
        h = 20 + 15 * len(lines)
        o.append(R(0, y, 400, h, "z", 6))
        o.append(B(0, y, 120, h, k, name, [], ts=10.4, a="middle", mono=True, tw=700))
        for i, ln in enumerate(lines):
            o.append(T(130, y + 17 + i * 15, ln, "d-t", 10.2, 500, mono=ln.startswith("<")))
        y += h + 6
    # right: arrows/labels
    o.append(L(420, 30, 420, y - 6, "g"))
    o.append(T(432, 44, "o‘zgarmaydi", "d-tb", 10.6, 700))
    o.append(T(432, 60, "→ prompt keshga", "d-m", 10))
    o.append(T(432, 74, "  (12-bob)", "d-m", 10))
    o.append(T(432, y - 70, "har so‘rovda yangi", "d-tc", 10.6, 700))
    o.append(T(432, y - 54, "→ escaping, chegaralar", "d-m", 10))
    o.append(T(432, y - 40, "  (foydalanuvchi matni —", "d-m", 10))
    o.append(T(432, y - 26, "  ma’lumot, buyruq emas)", "d-m", 10))
    o.append(A(426, 96, 426, y - 92, "m"))
    o.append(R(0, y + 2, 680, 40, "z"))
    o.append(T(12, y + 26, "Model bajaradigan ishni hamkasbingizga shu matnning o‘zini berib tushuntirib ko‘ring: u adashsa, model ham adashadi.", "d-t", 10.6, 600))
    return svg(680, y + 46, "".join(o), "Prompt qismlari: system, tools, misollar, hujjatlar, vazifa")


@dg
def structured_flow():
    o = [T(0, 14, "Structured output: sxemadan tipli obyektgacha", "d-h", 12, 700)]
    boxes = [
        (0, "Zod sxema", ["title: min(3)", "priority: enum", "due: date | null"], "bw"),
        (139, "SDK transform", ["minLength → izohga", "additionalProperties:", "false qo‘shiladi"], "bB"),
        (278, "API: grammatika", ["sxema → grammatika", "24 soat keshlanadi", "1-so‘rov sekinroq"], "bT"),
        (417, "Javob: text bloki", ["{\"title\":\"Hisobot\",", " \"priority\":\"high\"…}"], "bt"),
        (556, "parse()", ["JSON.parse + Zod", "→ parsed_output"], "bw"),
    ]
    for x, t, sub, k in boxes:
        o.append(B(x, 28, 124, 70, k, t, sub, ts=11, ss=9.2, a="middle"))
    for x in (124, 263, 402, 541):
        o.append(A(x + 1, 63, x + 14, 63, "m"))
    # branches
    o.append(T(290, 124, "Kafolat istisnolari — stop_reason’ni avval tekshiring:", "d-h", 11, 700))
    rows = [("refusal", "rad etish matni sxemadan ustun — JSON bo‘lmasligi mumkin", "c"),
            ("max_tokens", "JSON uzilgan — parse qilmang, max_tokens’ni oshirib qayta", "c"),
            ("enum harfi", "“Billing” ≠ “billing” — katta-kichik harfsiz solishtiring", "a"),
            ("cheklovlar", "min/max/minLength API’da tekshirilmaydi — Zod tekshiradi", "a")]
    for i, (a, b, k) in enumerate(rows):
        y = 144 + i * 22
        o.append(T(290, y, a, "d-tc" if k == "c" else "d-ta", 10.4, 700, mono=True))
        o.append(T(372, y, b, "d-t", 10.2))
    o.append(R(0, 124, 270, 104, "z"))
    o.append(T(12, 146, "Nimani kafolatlaydi:", "d-h", 10.8, 700))
    o.append(T(12, 166, "✓ JSON sintaksisi to‘g‘ri", "d-tt", 10.4, 600))
    o.append(T(12, 184, "✓ faqat ro‘yxatdagi kalitlar, majburiylari bor", "d-tt", 10.4, 600))
    o.append(T(12, 202, "✓ turlar va enum qiymatlari", "d-tt", 10.4, 600))
    o.append(T(12, 220, "✗ qiymat to‘g‘riligi (sana haqiqatmi?)", "d-tc", 10.4, 600))
    return svg(680, 234, "".join(o), "Structured output oqimi va kafolat chegaralari")


@dg
def tool_loop():
    o = [T(0, 14, "Tool calling sikli: model so‘raydi, kod bajaradi", "d-h", 12, 700)]
    cols = [(60, "Foydalanuvchi", "bw"), (250, "TaskFlow API", "bB"), (470, "Claude", "bT"), (630, "Asbob", "bw")]
    for cx, name, k in cols:
        o.append(B(cx - 50, 24, 100, 26, k, name, [], ts=11, a="middle"))
        o.append(L(cx, 50, cx, 318, "g", dash=True))
    def msg(x1, x2, y, label, c="m", cls="d-t", dash=False):
        o.append(A(x1, y, x2 + (-3 if x2 > x1 else 3), y, c, dash=dash))
        lx = min(x1, x2) + 8
        o.append(T(lx, y - 5, label, cls, 9.8, 600, mono=label.startswith(("{", "tool", "stop", "search", "[", "end"))))
    msg(60, 250, 72, "“Kechikkan vazifalarim?”")
    msg(250, 470, 98, "tools + messages", "b", "d-tb")
    msg(470, 250, 124, "stop_reason: tool_use", "t", "d-tt", dash=True)
    o.append(T(258, 142, "search_tasks {status:'overdue'}", "d-m", 9.4, mono=True))
    msg(250, 630, 162, "ruxsat bilan bajarish", "m", "d-t")
    msg(630, 250, 186, "[3 ta vazifa]", "m", "d-t", dash=True)
    msg(250, 470, 212, "assistant content + tool_result", "b", "d-tb")
    msg(470, 250, 238, "end_turn: “3 ta vazifa…”", "t", "d-tt", dash=True)
    msg(250, 60, 264, "javob (oqim)", "t", "d-tt", dash=True)
    o.append(R(262, 276, 418, 44, "z", 6))
    o.append(T(272, 294, "stop_reason = tool_use bo‘lsa — takrorlanadi (chegara bilan)", "d-tc", 10, 700))
    o.append(T(272, 311, "har tool_use → bitta tool_result, hammasi bitta user xabarida", "d-m", 9.8))
    return svg(680, 324, "".join(o), "Tool calling sikli")


@dg
def embedding_space():
    o = [T(0, 14, "Embedding fazosi (1024 o‘lchamning 2D proyeksiyasi)", "d-h", 12, 700)]
    o.append(R(0, 24, 430, 250, "z", 8))
    groups = [
        ("bB", "kirish / parol", [(70, 70, "parolni unutdim"), (120, 100, "password reset"), (60, 120, "kira olmayapman"), (140, 62, "2FA kodi kelmadi")]),
        ("bT", "to‘lov / obuna", [(270, 70, "karta yechildi"), (296, 105, "obunani bekor qilish"), (258, 132, "pulni qaytarish")]),
        ("bn", "eksport / hisobot", [(110, 210, "CSV eksport"), (180, 235, "oylik hisobot"), (60, 240, "Excel’ga yuklash")]),
        ("bw", "jamoa", [(290, 212, "a’zo taklif qilish"), (318, 244, "rolni o‘zgartirish")]),
    ]
    for k, name, pts in groups:
        for (x, y, label) in pts:
            o.append(C(x, y, 5, k))
            o.append(T(x + 9, y + 4, label, "d-t", 9.6))
    # query
    o.append(C(105, 88, 7, "bC"))
    o.append(P("M105,88 m-46,0 a46,46 0 1,0 92,0 a46,46 0 1,0 -92,0", "c", dash=True, arrow=False))
    o.append(T(170, 150, "so‘rov: “hisobimga kira olmayman”", "d-tc", 10, 700))
    o.append(P("M168,146 C 150,130 128,108 112,94", "c", arrow=True))
    # right: explanations
    x0 = 450
    o.append(T(x0, 40, "Yaqin = ma’nosi o‘xshash", "d-h", 11, 700))
    lines = ["“kira olmayman” va “password reset”", "umumiy so‘zi yo‘q, lekin yaqin —", "kalit so‘z qidiruvi buni topmaydi."]
    for i, l in enumerate(lines):
        o.append(T(x0, 58 + i * 15, l, "d-t", 10))
    o.append(T(x0, 124, "O‘lchov: kosinus", "d-h", 11, 700))
    o.append(T(x0, 142, "cos(a, b) = a·b / (|a|·|b|)", "d-tb", 10, 700, mono=True))
    o.append(T(x0, 158, "Voyage vektorlari normallangan:", "d-t", 10))
    o.append(T(x0, 173, "|a| = 1 → cos = a·b (dot product)", "d-t", 10))
    o.append(T(x0, 204, "pgvector:", "d-h", 11, 700))
    o.append(T(x0, 222, "e <=> q   kosinus masofa (1 − cos)", "d-t", 10, mono=True))
    o.append(T(x0, 238, "e <#> q   −(a·b)", "d-t", 10, mono=True))
    o.append(T(x0, 254, "e <-> q   L2 (Evklid)", "d-t", 10, mono=True))
    return svg(680, 280, "".join(o), "Embedding fazosida ma’nosi yaqin matnlar yaqin joylashadi")


@dg
def rag_pipeline():
    o = [T(0, 14, "Indekslash (fon vazifasi)", "d-h", 12, 700)]
    idx = [("Hujjatlar", ["markdown, PDF, wiki"], "bw"), ("Bo‘laklash", ["sarlavhalar, 300–400 so‘z", "+ kontekst"], "bw"),
           ("Embedding", ["voyage-4, document"], "bT"), ("PostgreSQL", ["vector + tsvector", "org_id, doc_id"], "bB")]
    for i, (t, sub, k) in enumerate(idx):
        x = i * 172
        o.append(B(x, 24, 150, 50, k, t, sub, ts=11, ss=9.2, a="middle"))
        if i < 3:
            o.append(A(x + 151, 49, x + 170, 49, "m"))
    o.append(T(0, 104, "So‘rov (har savolda)", "d-h", 12, 700))
    q = [("Savol", ["+ suhbat → mustaqil", "so‘rovga qayta yozish"], "bw"), ("Gibrid qidiruv", ["vektor top-50", "+ matn top-50 → RRF"], "bB"),
         ("Rerank", ["rerank-3 → top-5", "chegara: topilmadi?"], "bT"), ("Prompt", ["<documents> + savol", "“faqat manbadan”"], "bw"),
         ("Claude", ["javob + iqtiboslar", "→ UI, fikr tugmasi"], "bC")]
    for i, (t, sub, k) in enumerate(q):
        x = i * 137
        o.append(B(x, 114, 125, 56, k, t, sub, ts=11, ss=9, a="middle"))
        if i < 4:
            o.append(A(x + 126, 142, x + 135, 142, "m"))
    o.append(P("M590,74 C 590,92 300,90 270,112", "b", dash=True))
    o.append(R(0, 186, 680, 62, "z"))
    o.append(T(12, 206, "Topilmasa — modelni chaqirmang: “Bu haqda ma’lumot topilmadi” + operatorga yo‘l (gallyutsinatsiyaga qarshi).", "d-tc", 10.4, 700))
    o.append(T(12, 224, "Har javob bilan qaysi bo‘laklar ishlatilgani loglanadi — eval to‘plami va “nega shunday javob berdi?” uchun.", "d-t", 10.2))
    o.append(T(12, 241, "Ruxsat qidiruv paytida tekshiriladi: model ko‘rmagan hujjatni oshkor qila olmaydi.", "d-m", 10))
    return svg(680, 252, "".join(o), "RAG: indekslash va so‘rov bosqichlari")
