"""3-tom diagrammalari: SQL asoslari."""
from diagrams import dg, svg, T, B, A, P, L, R, C


@dg
def sql_order():
    o = [T(0, 14, "Yozilish tartibi", "d-m", 11, 700), T(0, 228, "↑ Mantiqiy bajarilish tartibi", "d-h", 12, 700)]
    written = ["SELECT", "FROM", "WHERE", "GROUP BY", "HAVING", "ORDER BY", "LIMIT"]
    for i, w in enumerate(written):
        o.append(B(i * 97, 24, 89, 30, "bw", w, [], ts=11.5, a="middle", mono=True, tw=600))
    steps = [("1", "FROM / JOIN", "jadvallar, juftlash"), ("2", "WHERE", "qatorlar filtri"), ("3", "GROUP BY", "guruhlar"),
             ("4", "HAVING", "guruhlar filtri"), ("5", "SELECT", "ifoda, taxallus"), ("6", "DISTINCT", "takrorlar"),
             ("7", "ORDER BY", "tartib"), ("8", "LIMIT", "sahifa")]
    for i, (n, t, s) in enumerate(steps):
        x = i * 85
        k = "bB" if n in ("2", "4") else ("bT" if n in ("5", "7") else "bw")
        o.append(B(x, 138, 77, 58, k, t, [s], ts=11, ss=9.2, a="middle", tw=700))
        o.append(C(x + 12, 138, 9, "bn", n, size=10))
        if i < 7:
            o.append(A(x + 78, 167, x + 84, 167, "m"))
    # arrows from written to logical position
    pos = {"SELECT": 4, "FROM": 0, "WHERE": 1, "GROUP BY": 2, "HAVING": 3, "ORDER BY": 6, "LIMIT": 7}
    for i, w in enumerate(written):
        x1 = i * 97 + 44
        x2 = pos[w] * 85 + 38
        o.append(P(f"M{x1},56 C {x1},92 {x2},100 {x2},134", "b" if w == "SELECT" else "m", dash=w != "SELECT"))
    o.append(R(0, 240, 680, 66, "z"))
    o.append(T(12, 262, "Shuning uchun: WHERE da agregat va SELECT taxallusi yo‘q (ular keyin paydo bo‘ladi);", "d-t", 11, 600))
    o.append(T(12, 282, "HAVING agregatni ko‘radi; ORDER BY taxallusni ko‘radi (SELECT’dan keyin).", "d-t", 11, 600))
    o.append(T(12, 300, "Baza amalda boshqacha optimallashtirishi mumkin — natija esa shu tartibdagidek.", "d-m", 10.4))
    return svg(680, 310, "".join(o), "SELECT so‘rovining yozilish va mantiqiy bajarilish tartibi")


@dg
def join_basic():
    o = []
    tasks = [("1", "Login ekrani", "1"), ("2", "Push xabarlar", "2"), ("3", "Offline rejim", "NULL"), ("5", "SEO sozlash", "NULL")]
    users = [("1", "Ali"), ("2", "Malika"), ("4", "Dilnoza")]
    o.append(T(0, 14, "tasks t", "d-h", 12, 700, mono=True))
    o.append(T(0, 30, "id · title · assignee_id", "d-m", 10, mono=True))
    for i, (tid, ti, a) in enumerate(tasks):
        k = "bc" if a == "NULL" else "bw"
        o.append(B(0, 38 + i * 30, 200, 26, k, f"{tid} · {ti} · {a}", [], ts=10.6, tw=600, mono=True))
    o.append(T(250, 14, "users u", "d-h", 12, 700, mono=True))
    o.append(T(250, 30, "id · name", "d-m", 10, mono=True))
    for i, (uid, n) in enumerate(users):
        o.append(B(250, 38 + i * 30, 120, 26, "bw", f"{uid} · {n}", [], ts=10.6, tw=600, mono=True))
    o.append(P("M200,51 C 225,51 225,51 248,51", "b"))
    o.append(P("M200,81 C 225,81 225,81 248,81", "b"))
    o.append(T(250, 150, "ON u.id = t.assignee_id", "d-tb", 10.4, 600, mono=True))
    # results
    o.append(T(410, 14, "JOIN (INNER) — 2 qator", "d-h", 12, 700))
    for i, r in enumerate(["1 · Login ekrani · Ali", "2 · Push xabarlar · Malika"]):
        o.append(B(410, 24 + i * 28, 270, 24, "bt", r, [], ts=10.4, tw=600, mono=True))
    o.append(T(410, 98, "3 va 5 yo‘qoldi — jufti yo‘q", "d-tc", 10.4, 600))
    o.append(T(410, 124, "LEFT JOIN — 4 qator", "d-h", 12, 700))
    rows = [("1 · Login ekrani · Ali", "bt"), ("2 · Push xabarlar · Malika", "bt"), ("3 · Offline rejim · NULL", "ba"), ("5 · SEO sozlash · NULL", "ba")]
    for i, (r, k) in enumerate(rows):
        o.append(B(410, 134 + i * 28, 270, 24, k, r, [], ts=10.4, tw=600, mono=True))
    o.append(R(0, 262, 380, 60, "z"))
    o.append(T(10, 282, "Dilnoza (4) hech bir join’da yo‘q: chap jadval — tasks.", "d-t", 10.6, 600))
    o.append(T(10, 300, "“Hamma foydalanuvchi” kerak bo‘lsa — FROM users LEFT JOIN tasks.", "d-t", 10.6, 600))
    o.append(T(10, 316, "LEFT JOIN’dan keyin WHERE u.… → NULL qatorlar tushib qoladi.", "d-tc", 10.4, 600))
    return svg(680, 326, "".join(o), "INNER va LEFT JOIN natijalari")


@dg
def taskflow_er():
    o = []
    def ent(x, y, w, h, name, cols, k="bw"):
        o.append(R(x, y, w, h, k, 6))
        o.append(R(x, y, w, 22, "bB", 6))
        o.append(R(x, y + 14, w, 8, "bB", 0))
        o.append(T(x + 10, y + 15.5, name, "d-w", 11.5, 700, mono=True))
        for i, c in enumerate(cols):
            cls = "d-tb" if c.startswith("PK") else ("d-ta" if c.startswith("FK") else "d-t")
            o.append(T(x + 10, y + 37 + i * 15, c, cls, 10, 600 if c[:2] in ("PK", "FK") else 400, mono=True))
    ent(0, 0, 190, 84, "organizations", ["PK id uuid", "   name, slug (UNIQUE)", "   created_at"])
    ent(245, 0, 190, 84, "memberships", ["PK,FK org_id", "PK,FK user_id", "   role CHECK (…)"])
    ent(490, 0, 190, 84, "users", ["PK id uuid", "   email (UNIQUE lower)", "   name, password_hash"])
    ent(0, 140, 190, 84, "projects", ["PK id uuid", "FK org_id", "   name, archived_at"])
    ent(245, 126, 190, 128, "tasks", ["PK id uuid", "FK (org_id, project_id)", "FK assignee_id → users", "   title, status, priority", "   due_date, version", "   created_at, updated_at"])
    ent(490, 140, 190, 70, "comments", ["PK id", "FK task_id, author_id", "   body"])
    ent(0, 286, 190, 70, "labels", ["PK id", "FK org_id", "   name (UNIQUE org)"])
    ent(245, 286, 190, 70, "task_labels", ["PK,FK task_id", "PK,FK label_id"])
    # relations: (path, label near child "N")
    rel = [
        ("M190,42 L243,42", 236, 36), ("M490,42 L437,42", 444, 36),
        ("M95,86 L95,138", 102, 130), ("M190,182 L243,182", 236, 176),
        ("M585,86 C 585,110 440,110 437,150", 446, 146), ("M437,190 L488,190", 480, 184),
        ("M340,256 L340,284", 347, 280), ("M190,321 L243,321", 236, 315),
    ]
    for d, lx, ly in rel:
        o.append(P(d, "m"))
        o.append(T(lx, ly, "N", "d-m", 9.5, 700))
    o.append(R(490, 236, 190, 120, "z"))
    o.append(T(500, 256, "Belgilar", "d-h", 11, 700))
    o.append(T(500, 274, "PK — asosiy kalit", "d-tb", 10, 600, mono=True))
    o.append(T(500, 290, "FK — tashqi kalit", "d-ta", 10, 600, mono=True))
    o.append(T(500, 308, "→ N — “ko‘p” tomon", "d-m", 10))
    o.append(T(500, 326, "Hamma ID — uuidv7()", "d-m", 10))
    o.append(T(500, 342, "Vaqtlar — timestamptz", "d-m", 10))
    return svg(680, 358, "".join(o), "TaskFlow ma’lumotlar bazasi sxemasi")


@dg
def window_vs_group():
    o = [T(0, 14, "tasks (ochiqlar)", "d-h", 12, 700)]
    rows = [("Mobil", "Offline rejim", "1"), ("Mobil", "Push xabarlar", "2"), ("Veb", "Kontakt formasi", "2"), ("Veb", "SEO sozlash", "3")]
    for i, (p, t, pr) in enumerate(rows):
        k = "bb" if p == "Mobil" else "bt"
        o.append(B(0, 24 + i * 30, 200, 26, k, f"{p} · {t} · {pr}", [], ts=10.4, tw=600, mono=True))
    o.append(T(240, 14, "GROUP BY project", "d-h", 12, 700, mono=True))
    o.append(T(240, 30, "qatorlar yig‘iladi → 2 qator", "d-m", 10))
    o.append(B(240, 40, 190, 26, "bb", "Mobil · count = 2", [], ts=10.4, tw=600, mono=True))
    o.append(B(240, 72, 190, 26, "bt", "Veb · count = 2", [], ts=10.4, tw=600, mono=True))
    o.append(P("M202,52 C 220,52 220,53 238,53", "m"))
    o.append(P("M202,112 C 220,112 220,85 238,85", "m"))
    o.append(T(470, 14, "row_number() OVER (…)", "d-h", 12, 700, mono=True))
    o.append(T(470, 30, "PARTITION BY project · ORDER BY priority", "d-m", 9.4))
    out = [("Mobil · Offline · 1", "1"), ("Mobil · Push · 2", "2"), ("Veb · Kontakt · 2", "1"), ("Veb · SEO · 3", "2")]
    for i, (r, n) in enumerate(out):
        k = "bb" if r.startswith("Mobil") else "bt"
        o.append(B(470, 40 + i * 30, 160, 26, k, r, [], ts=10.2, tw=600, mono=True))
        o.append(C(650, 53 + i * 30, 11, "bn", n, size=10.5))
    o.append(T(470, 172, "qatorlar saqlanadi + yangi ustun", "d-tt", 10.4, 600))
    o.append(R(0, 190, 680, 56, "z"))
    o.append(T(12, 211, "GROUP BY — har guruhga bitta qator (son, summa). Window — har qator joyida, unga guruh ichidagi", "d-t", 10.8, 600))
    o.append(T(12, 229, "o‘rni, oldingi qiymati yoki yig‘ma summa qo‘shiladi. “Top-2” = WHERE row_number <= 2 (ichki so‘rovda).", "d-t", 10.8, 600))
    return svg(680, 250, "".join(o), "GROUP BY va window funksiya farqi")


@dg
def btree_lookup():
    o = [T(0, 14, "Index Scan: assignee_id = 42", "d-h", 12, 700, mono=True)]
    o.append(B(250, 26, 180, 30, "bB", "ildiz: 700 · 1400", [], ts=11, a="middle", mono=True))
    xs = [(60, "1 … 699"), (250, "700 … 1399"), (440, "1400 … 2000")]
    for x, t in xs:
        o.append(B(x, 84, 180, 28, "bw", t, [], ts=10.6, a="middle", mono=True, tw=600))
        o.append(P(f"M340,57 C 340,70 {x + 90},70 {x + 90},82", "b" if x == 60 else "m", dash=x != 60))
    leaves = ["40 → (12,3)", "41 → (87,1)", "42 → (5,7) (91,2)", "43 → (40,4)"]
    for i, t in enumerate(leaves):
        k = "bT" if t.startswith("42") else "bt"
        o.append(B(i * 128, 142, 120, 28, k, t, [], ts=10, a="middle", mono=True, tw=600))
    o.append(P("M150,113 C 150,128 316,128 316,140", "b"))
    o.append(T(512, 134, "barglar ro‘yxat kabi bog‘langan →", "d-m", 9.6))
    for i, (x, lbl) in enumerate([(40, "sahifa 5"), (210, "sahifa 91"), (380, "sahifa 12"), (550, "sahifa 87")]):
        k = "bb" if lbl in ("sahifa 5", "sahifa 91") else "bw"
        o.append(B(x, 204, 110, 28, k, lbl, [], ts=10.4, a="middle", tw=600))
    o.append(P("M300,171 C 300,188 95,188 95,202", "t"))
    o.append(P("M330,171 C 330,188 265,188 265,202", "t"))
    o.append(T(0, 254, "jadval (heap) — tartibsiz sahifalar", "d-m", 10))
    o.append(R(0, 266, 680, 56, "z"))
    o.append(T(12, 287, "Indeks: ~3 sahifa (ildiz → oraliq → barg) + kerakli jadval sahifalari. Seq Scan: hammasi.", "d-t", 10.8, 600))
    o.append(T(12, 305, "Natija ko‘p bo‘lsa (jadvalning katta qismi) sakrab o‘qish qimmat — planner Seq Scan tanlaydi.", "d-t", 10.8, 600))
    return svg(680, 326, "".join(o), "B-tree indeks orqali qatorni topish")


@dg
def composite_index():
    o = [T(0, 14, "INDEX (project_id, status, due_date) — tartiblangan ro‘yxat", "d-h", 12, 700, mono=True)]
    rows = [("6", "todo", "2026-12-01"), ("7", "done", "2026-11-02"), ("7", "done", "2026-11-20"), ("7", "todo", "2026-11-28"),
            ("7", "todo", "2026-12-03"), ("7", "todo", "2026-12-09"), ("8", "done", "2026-11-05")]
    for i, (p, s, d) in enumerate(rows):
        hit = p == "7" and s == "todo"
        o.append(B(0, 26 + i * 26, 280, 22, "bt" if hit else "bw", f"{p} · {s:<5} · {d}", [], ts=10.4, tw=600, mono=True))
    o.append(P("M282,115 C 300,115 300,145 282,145", "t"))
    o.append(T(306, 128, "project_id = 7 AND status = 'todo'", "d-tt", 10.4, 600, mono=True))
    o.append(T(306, 144, "→ bitta uzluksiz bo‘lak, due_date bo‘yicha", "d-tt", 10.4, 600))
    o.append(T(306, 160, "   allaqachon tartiblangan: Sort yo‘q", "d-tt", 10.4, 600))
    items = [("✓", "WHERE project_id = 7", "b"), ("✓", "WHERE project_id = 7 AND status = 'todo'", "b"),
             ("✓", "… ORDER BY due_date LIMIT 20", "b"), ("~", "WHERE status = 'todo'  (PG 18 skip scan)", "a"),
             ("✗", "WHERE due_date > '2026-12-01'", "c")]
    for i, (m, t, c) in enumerate(items):
        y = 196 + i * 17
        cls = {"b": "d-tt", "a": "d-ta", "c": "d-tc"}[c]
        o.append(T(306, y, m, cls, 12, 800))
        o.append(T(324, y, t, "d-t", 10.4, 500, mono=True))
    o.append(T(0, 222, "Chapdan o‘ngga: avval tenglik,", "d-m", 10.4))
    o.append(T(0, 238, "keyin oraliq yoki saralash ustuni.", "d-m", 10.4))
    o.append(T(0, 254, "(a, b) indeksi (a) ni ortiqcha qiladi.", "d-m", 10.4))
    return svg(680, 282, "".join(o), "Tarkibiy indeks qaysi so‘rovlarga yordam beradi")
