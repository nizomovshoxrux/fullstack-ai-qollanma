# 0-tom diagrammalari: poydevor
from diagrams import dg, svg, T, B, A, P, L, R, C


@dg
def poydevor_map():
    o = [T(0, 14, "Poydevor: qaysi bob keyin qayerda kerak bo‘ladi", "d-h", 12, 700)]
    rows = [
        ("1", "Terminal", "buyruq, quvur, jarayon", "Docker, CI/CD, server (3-tom), Claude Code (5-tom)", "b"),
        ("2", "Git va GitHub", "commit, branch, PR", "har kuni; CI/CD va kod review (3-, 5-tomlar)", "b"),
        ("3", "Tarmoq", "IP, DNS, TCP, TLS, HTTP", "API, CORS, Nginx, System Design (1–3, 6-tomlar)", "bt"),
        ("4", "Baytlar va kodlash", "UTF-8, float, xesh, imzo", "JWT, webhook, to‘lov, fayl yuklash (2–3-tomlar)", "bt"),
        ("5", "HTML", "semantika, formalar, a11y", "Vue shablonlari, SSR, testlar (1-tom)", "ba"),
        ("6", "CSS", "kaskad, Flexbox, Grid", "Tailwind, komponentlar (1-tom)", "ba"),
        ("7", "Algoritmlar", "Big-O, hash, daraxt, graf", "indeks, kesh, navbat, vektor qidiruv (3-, 4-, 6-tomlar)", "bc"),
    ]
    y = 28
    for n, t, s, w, k in rows:
        o.append(C(16, y + 19, 13, "bB", n, size=11.5))
        o.append(B(42, y, 230, 38, k, t, [s], ts=11.4, ss=9.8))
        o.append(A(276, y + 19, 312, y + 19, "m"))
        o.append(B(316, y, 364, 38, "bw", None, [w], ss=10.2))
        y += 45
    return svg(680, y + 2, "".join(o), "Poydevor boblari va ular kerak bo‘ladigan tomlar")


@dg
def cmd_anatomy():
    o = []
    xs = [(0, 92, "grep", "buyruq", "nima qilish", "bB"), (100, 70, "-r", "bayroq", "qanday (qisqa)", "bt"), (178, 176, "--include='*.js'", "bayroq = qiymat", "qanday (uzun)", "bt"), (362, 86, "TODO", "argument", "nimani", "ba"), (456, 72, "src", "argument", "qayerdan", "ba")]
    for x, w, s, t, d, k in xs:
        o.append(B(x, 6, w, 36, k, s, ts=14, a="middle", mono=True))
        o.append(T(x + w / 2, 60, t, "d-h", 10.8, 700, "middle"))
        o.append(T(x + w / 2, 75, d, "d-m", 10, 400, "middle"))
    o.append(T(546, 22, "Shell qatorni bo‘shliq", "d-m", 10.2))
    o.append(T(546, 36, "bo‘yicha bo‘ladi: nomida", "d-m", 10.2))
    o.append(T(546, 50, "bo‘shliq bo‘lsa — tirnoq.", "d-m", 10.2))
    return svg(690, 82, "".join(o), "Buyruq anatomiyasi")


@dg
def stdio_pipe():
    o = [T(0, 14, "Har dasturda uchta oqim bor; quvur ularni ulaydi", "d-h", 12, 700)]
    def prog(x, name, sub):
        o.append(B(x, 52, 132, 54, "bB", name, [sub], ts=13, ss=10, a="middle", mono=False))
    prog(108, "grep 500", "mos qatorlar")
    prog(330, "sort", "saralaydi")
    prog(552, "uniq -c", "sanaydi")
    o.append(B(0, 60, 74, 38, "bw", "log fayl", ts=11, a="middle"))
    o.append(A(74, 79, 104, 79, "b"))
    o.append(T(76, 70, "0", "d-tb", 10, 700))
    o.append(A(240, 79, 326, 79, "t"))
    o.append(T(248, 70, "1 stdout", "d-tt", 10, 700))
    o.append(T(290, 94, "| quvur", "d-m", 10, 600))
    o.append(A(462, 79, 548, 79, "t"))
    o.append(T(470, 70, "1 stdout", "d-tt", 10, 700))
    o.append(T(512, 94, "| quvur", "d-m", 10, 600))
    o.append(P("M 618 106 L 618 140", "t"))
    o.append(T(626, 128, "1 → ekran", "d-tt", 10, 700))
    for x in (174, 396):
        o.append(P(f"M {x} 106 L {x} 140", "c"))
        o.append(T(x + 8, 128, "2 stderr → ekran", "d-tc", 10, 700))
    o.append(T(0, 160, "0 — stdin (kirish), 1 — stdout (natija), 2 — stderr (xato). Quvur faqat 1 ni uzatadi; xatolar yo‘qolib qolmasin deb alohida ekranga chiqadi.", "d-m", 10.2))
    return svg(690, 168, "".join(o), "stdin, stdout, stderr va quvur")


@dg
def rwx_bits():
    o = [T(0, 14, "ls -l qatorini o‘qish", "d-h", 12, 700)]
    s = "-rwxr-x---  1 aziz dev  512 Dec 24 09:00 deploy.sh"
    o.append(R(0, 24, 480, 32, "z", 6)); o.append(T(12, 45, s, "d-t", 13.4, 600, mono=True))
    grp = [(20, "rwx", "egasi (aziz)", "7 = 4+2+1", "bB"), (180, "r-x", "guruh (dev)", "5 = 4+1", "bt"), (340, "---", "qolganlar", "0", "bw")]
    for x, b, t, n, k in grp:
        o.append(B(x, 78, 140, 58, k, b + " → " + n, [t], ts=13, ss=10.4, a="middle"))
    o.append(T(0, 160, "r = 4 — o‘qish · w = 2 — yozish · x = 1 — bajarish (papkada: ichiga kirish)", "d-m", 10.8, 600))
    o.append(B(510, 24, 170, 112, "ba", "Eng kerakli to‘rtta", ["755 — skript, papka", "644 — oddiy fayl", "600 — maxfiy fayl", "700 — ~/.ssh papkasi"], ts=11.2, ss=10.4))
    return svg(690, 168, "".join(o), "Fayl ruxsatlari")


@dg
def git_areas():
    o = [T(0, 14, "To‘rt joy va ular orasidagi buyruqlar", "d-h", 12, 700)]
    xs = [(0, "Ish papkasi", ["siz ko‘radigan", "fayllar"], "bw"), (182, "Index (staging)", ["keyingi commit", "loyihasi"], "ba"), (364, "Mahalliy repo", [".git: commitlar", "va branch’lar"], "bB"), (546, "Masofaviy repo", ["GitHub, GitLab:", "jamoa nusxasi"], "bT")]
    for x, t, s, k in xs:
        o.append(B(x, 70, 140, 66, k, t, s, ts=11.8, ss=10.2, a="middle"))
    fw = [(140, 182, "git add", "b"), (322, 364, "git commit", "b"), (504, 546, "git push", "b")]
    for a, b, t, c in fw:
        o.append(A(a + 2, 88, b - 3, 88, c)); o.append(T((a + b) / 2, 58, t, "d-tb", 10.6, 700, "middle", mono=True)); o.append(L((a + b) / 2, 62, (a + b) / 2, 84, "g", True))
    bk = [(182, 140, "restore --staged"), (546, 504, "git fetch")]
    for a, b, t in bk:
        o.append(A(a - 3, 118, b + 2, 118, "t"))
    o.append(T(161, 156, "git restore --staged", "d-tt", 10.4, 700, "middle", mono=True)); o.append(L(161, 122, 161, 146, "g", True))
    o.append(T(525, 156, "git fetch", "d-tt", 10.4, 700, "middle", mono=True)); o.append(L(525, 122, 525, 146, "g", True))
    o.append(P("M 434 136 L 434 178 L 70 178 L 70 140", "t")); o.append(T(252, 194, "git switch · git restore --source — commit’dan ish papkasiga", "d-tt", 10.4, 600, "middle"))
    return svg(690, 202, "".join(o), "Git’ning to‘rt joyi")


@dg
def git_objects():
    o = [T(0, 14, "Commit ichida nima bor: obyektlar bir-biriga xesh orqali ishora qiladi", "d-h", 12, 700)]
    o.append(B(0, 34, 76, 30, "bB", "main", ts=12, a="middle", mono=True)); o.append(A(76, 49, 104, 49, "b")); o.append(T(0, 80, "branch — 41 baytlik", "d-m", 9.8)); o.append(T(0, 93, "matn fayl: xesh", "d-m", 9.8))
    o.append(B(108, 26, 168, 92, "ba", "commit 9b21ca3", ["tree  5a1c…", "parent  74d37ae", "author  Aziz, vaqt", "“Login formasi”"], ts=11.6, ss=10.2))
    o.append(P("M 192 118 L 192 146 L 108 146", "m", True)); o.append(T(0, 142, "oldingi commit", "d-m", 10)); o.append(T(0, 155, "(ota)", "d-m", 10))
    o.append(A(276, 56, 312, 56, "m"))
    o.append(B(316, 26, 160, 74, "bt", "tree 5a1c…", ["blob 8f3a… README.md", "blob c41d… app.js", "tree 02ee… src/"], ts=11.6, ss=10.2))
    for y, t, s in ((20, "blob 8f3a…", "# TaskFlow"), (66, "blob c41d…", "const tasks = []")):
        o.append(B(520, y, 160, 38, "bw", t, [s], ts=11, ss=10))
    o.append(P("M 476 52 L 516 40", "m")); o.append(P("M 476 66 L 516 84", "m"))
    o.append(B(520, 112, 160, 34, "bt", "tree 02ee…", ["src ichi"], ts=11, ss=10)); o.append(P("M 476 82 L 498 82 L 498 128 L 516 128", "m"))
    o.append(T(316, 130, "Fayl o‘zgarmasa — xeshi ham", "d-m", 10.2)); o.append(T(316, 144, "o‘zgarmaydi: blob qayta ishlatiladi.", "d-m", 10.2))
    return svg(690, 162, "".join(o), "Git obyektlari")


@dg
def git_integrate():
    o = []
    def dots(x, y, lane, labels, color="bB", tc="d-w"):
        for i, l in enumerate(labels):
            if l is None: continue
            o.append(C(x + i * 34, y + lane * 30, 10, color, l, tc, size=9.6))
    titles = [("Fast-forward", 0), ("Merge commit", 230), ("Rebase", 460)]
    for t, x in titles: o.append(T(x, 14, t, "d-h", 12, 700))
    # ff
    o += [L(10, 44, 146, 44, "b")]; dots(10, 44, 0, ["A", "B", "C", "D"]); o.append(T(112, 84, "main", "d-tb", 10.4, 700, "middle", mono=True)); o.append(A(112, 74, 112, 58, "b")); o.append(T(0, 100, "main’da yangi commit yo‘q:", "d-m", 10)); o.append(T(0, 114, "yorliq oldinga suriladi", "d-m", 10))
    # merge
    o += [L(240, 44, 376, 44, "b"), P("M 274 44 L 308 74 L 342 74 L 376 46", "t", arrow=False)]; dots(240, 44, 0, ["A", "B", "E", None, "M"]); dots(240, 44, 1, [None, None, "C", "D"], "bT"); o.append(T(230, 114, "ikki tarix ham qoladi, M — ikki otali", "d-m", 10))
    # rebase
    o += [L(470, 44, 640, 44, "b")]; dots(470, 44, 0, ["A", "B", "E", "C′", "D′"]); o.append(P("M 504 44 L 538 74 L 572 74", "m", True, arrow=False)); dots(470, 44, 1, [None, None, "C", "D"], "bw", "d-m"); o.append(T(460, 114, "tekis tarix, lekin C′ va D′ — yangi commitlar", "d-m", 10))
    return svg(690, 122, "".join(o), "Birlashtirishning uch usuli")


@dg
def gh_flow():
    o = [T(0, 14, "Kundalik jamoa oqimi (GitHub Flow)", "d-h", 12, 700)]
    st = [("Branch", ["switch -c", "feature/…"], "b"), ("Commit", ["kichik,", "bir mavzuda"], "b"), ("Push", ["push -u", "origin …"], "b"), ("Pull Request", ["nima va nega,", "skrinshot"], "bt"), ("CI + review", ["testlar yashil,", "hamkasb ko‘rdi"], "bt"), ("Squash merge", ["main ga bitta", "commit"], "ba"), ("Deploy", ["avtomatik,", "branch o‘chadi"], "bn")]
    x = 0
    for i, (t, s, k) in enumerate(st):
        o.append(B(x, 30, 88, 62, k, t, s, ts=10.8, ss=9.6, a="middle"))
        if i < 6: o.append(A(x + 88, 61, x + 99, 61, "m"))
        x += 100
    o.append(T(0, 112, "Qoida: main doim ishlaydigan holatda, unga to‘g‘ridan-to‘g‘ri push qilinmaydi. Branch 1–3 kundan ortiq yashamaydi.", "d-m", 10.4))
    return svg(690, 120, "".join(o), "GitHub Flow")


@dg
def net_layers():
    o = [T(0, 14, "Xat konvert ichida: har qatlam o‘z sarlavhasini qo‘shadi", "d-h", 12, 700)]
    rows = [
        ("Ilova", "HTTP, DNS, SSH", "nima deyman", "bB", 0),
        ("Transport", "TCP, UDP · port", "qaysi dasturga", "bt", 1),
        ("Internet", "IP · manzil", "qaysi kompyuterga", "ba", 2),
        ("Kanal", "Ethernet, Wi-Fi · MAC", "keyingi qurilmaga", "bc", 3),
    ]
    for i, (n, p, q, k, d) in enumerate(rows):
        y = 28 + i * 44
        o.append(B(0, y, 196, 36, k, n, [p], ts=11.6, ss=10.2))
        o.append(T(208, y + 22, q, "d-m", 10.6))
        x0 = 330
        heads = [("MAC", "bc"), ("IP", "ba"), ("TCP", "bt")][3 - d:]
        x = x0 + (3 - d) * 44
        for h, hk in heads:
            o.append(B(x, y + 4, 42, 28, hk, h, ts=10.4, a="middle")); x += 44
        o.append(B(x, y + 4, 690 - x, 28, "bB", "GET /tasks HTTP/1.1 …", ts=10.4, a="middle", mono=True))
    o.append(T(0, 218, "Yuboruvchida yuqoridan pastga o‘raladi, qabul qiluvchida pastdan yuqoriga ochiladi. Router faqat IP sarlavhani o‘qiydi, HTTP’ga qaramaydi.", "d-m", 10.4))
    return svg(690, 226, "".join(o), "Tarmoq qatlamlari va inkapsulyatsiya")


@dg
def nat_path():
    o = [T(0, 14, "NAT: butun uy bitta ochiq manzil ortida", "d-h", 12, 700)]
    for i, (n, ip) in enumerate((("Noutbuk", "192.168.1.23"), ("Telefon", "192.168.1.31"), ("Televizor", "192.168.1.40"))):
        y = 28 + i * 46
        o.append(B(0, y, 128, 38, "bw", n, [ip], ts=11, ss=10.4))
        o.append(P(f"M 128 {y+19} L 196 92", "m"))
    o.append(B(200, 58, 170, 68, "ba", "Router (NAT)", ["ichki 192.168.1.1", "ochiq 84.54.70.12"], ts=11.6, ss=10.4, a="middle"))
    o.append(A(370, 92, 430, 92, "b"))
    o.append(B(434, 66, 108, 52, "z", "Internet", ts=11.4, a="middle"))
    o.append(A(542, 92, 576, 92, "b"))
    o.append(B(580, 62, 110, 60, "bB", "app.uz", ["203.0.113.10", ":443"], ts=11.4, ss=10.2, a="middle"))
    o.append(B(200, 140, 342, 44, "bt", "Router jadvali", ["192.168.1.23:52431  ⇄  84.54.70.12:40017  →  203.0.113.10:443"], ts=10.6, ss=9.9))
    o.append(T(0, 202, "Server faqat 84.54.70.12 ni ko‘radi. Tashqaridan ichkariga o‘zi kirib bo‘lmaydi: jadvalda yozuv yo‘q. Shuning uchun", "d-m", 10.3))
    o.append(T(0, 216, "webhook’ni noutbukda sinash uchun tunnel (cloudflared, ngrok) kerak.", "d-m", 10.3))
    return svg(690, 224, "".join(o), "NAT qanday ishlaydi")


@dg
def bind_addr():
    o = [T(0, 14, "Server qaysi eshikni ochyapti: 127.0.0.1 va 0.0.0.0", "d-h", 12, 700)]
    for x, t, lines, k, ok in ((0, "listen(3000, '127.0.0.1')", ["faqat ichkaridan"], "bw", False), (350, "listen(3000, '0.0.0.0')", ["hamma interfeys"], "bB", True)):
        o.append(R(x, 26, 336, 128, "z", 10))
        o.append(T(x + 14, 46, t, "d-t", 12, 700, mono=True))
        o.append(B(x + 200, 58, 122, 50, "bt" if ok else "ba", "Server :3000", lines, ts=11, ss=9.4, a="middle"))
        for j, (n, good) in enumerate((("shu kompyuter", True), ("Docker, Wi-Fi, internet", ok))):
            y = 60 + j * 32
            o.append(B(x + 12, y, 138, 24, "bw", n, ts=10.2, a="middle"))
            o.append(A(x + 150, y + 12, x + 196, 83, "t" if good else "c"))
            if not good: o.append(T(x + 164, y + 2, "✕", "d-tc", 13, 800))
        o.append(T(x + 14, 142, "Ishlab chiqish uchun xavfsiz" if not ok else "Konteynerda shart: aks holda port ochilmaydi", "d-m", 10.3, 600))
    return svg(690, 160, "".join(o), "127.0.0.1 va 0.0.0.0 farqi")


@dg
def utf8_layout():
    o = [T(0, 14, "UTF-8: birinchi baytdagi birlar — belgi nechta bayt ekani", "d-h", 12, 700)]
    rows = [
        ("A", "U+0041", ["0|1000001"], "1 bayt — ASCII bilan bir xil"),
        ("ʻ", "U+02BB", ["110|01010", "10|111011"], "2 bayt — kirill, yunon, o‘zbek belgisi"),
        ("€", "U+20AC", ["1110|0010", "10|000010", "10|101100"], "3 bayt — xitoy, tirnoqlar, tire"),
        ("👋", "U+1F44B", ["11110|000", "10|011111", "10|010001", "10|001011"], "4 bayt — emoji"),
    ]
    for i, (ch, u, bs, d) in enumerate(rows):
        y = 28 + i * 40
        o.append(T(14, y + 22, ch, "d-t", 17, 700, "middle"))
        o.append(T(36, y + 20, u, "d-m", 11, 600, mono=True))
        x = 104
        for j, b in enumerate(bs):
            p, v = b.split("|")
            o.append(R(x, y + 3, 92, 27, "bB" if j == 0 and len(bs) > 1 else ("bb" if len(bs) > 1 else "bw"), 6))
            o.append(f'<text x="{x+46}" y="{y+21}" text-anchor="middle" font-size="12.4" font-weight="700" class="d-mono"><tspan class="{"d-ta" if not (j == 0 and len(bs) > 1) else "d-w"}">{p}</tspan><tspan class="{"d-w" if j == 0 and len(bs) > 1 else "d-t"}">{v}</tspan></text>')
            x += 98
        o.append(T(504, y + 21, d, "d-m", 10.2))
    o.append(T(0, 200, "110, 1110, 11110 — bosh bayt; 10 — davomchi. Istalgan joydan o‘qishni boshlasangiz ham, keyingi belgi boshini topa olasiz.", "d-m", 10.4))
    return svg(720, 208, "".join(o), "UTF-8 bayt tuzilishi")


@dg
def crypto_kinds():
    o = [T(0, 14, "To‘rt vosita, to‘rt savol", "d-h", 12, 700)]
    cards = [
        ("Xesh", "SHA-256", ["Matn o‘zgarganmi?", "Kalit yo‘q, orqaga yo‘l yo‘q", "Git, fayl tekshiruvi, ETag"], "bw"),
        ("HMAC", "xesh + umumiy sir", ["Kim yubordi?", "Ikki tomonda bitta sir", "Webhook, JWT HS256"], "bb"),
        ("Raqamli imzo", "Ed25519, ES256", ["Kim yubordi? (hamma uchun)", "Ochiq kalit bilan tekshiriladi", "TLS, SSH, passkey, ES256"], "bt"),
        ("Shifrlash", "AES-GCM", ["Boshqalar o‘qiy olmasin", "Kaliti bor odam qaytaradi", "TLS, disk, zaxira"], "ba"),
    ]
    for i, (t, s, l, k) in enumerate(cards):
        x = i * 174
        o.append(B(x, 26, 166, 42, "bB" if i == 1 else k, t, [s], ts=12.2, ss=10.4, a="middle"))
        o.append(R(x, 74, 166, 78, "z", 8))
        for j, ln in enumerate(l):
            o.append(T(x + 10, 92 + j * 22, ln, "d-t" if j == 0 else "d-m", 9.6 if len(ln) > 30 else 10.2, 700 if j == 0 else 500))
    o.append(T(0, 172, "Base64 bu ro‘yxatda yo‘q: u yashirmaydi, faqat baytlarni harflar bilan yozadi.", "d-tc", 10.8, 700))
    return svg(690, 180, "".join(o), "Xesh, HMAC, imzo va shifrlash farqi")


@dg
def html_anatomy():
    o = [T(0, 14, "Element: teg, atribut, tarkib", "d-h", 12, 700)]
    parts = [(0, 40, "<a", "bB"), (44, 196, 'href="/katalog"', "ba"), (244, 22, ">", "bB"), (270, 108, "Katalog", "bt"), (382, 58, "</a>", "bB")]
    for x, w, t, k in parts:
        o.append(B(x, 26, w, 34, k, t, ts=13, a="middle", mono=True))
    for x, t, d in ((20, "ochuvchi teg", "elementning turi"), (142, "atribut", "nomi=\"qiymati\""), (324, "tarkib", "matn yoki teglar"), (418, "yopuvchi", "</…>")):
        o.append(T(x if x > 30 else 0, 78, t, "d-h", 10.8, 700, "middle" if x > 30 else "start")); o.append(T(x if x > 30 else 0, 92, d, "d-m", 10, 400, "middle" if x > 30 else "start"))
    o.append(B(500, 26, 190, 66, "bw", "Tarkibsiz elementlar", ["<img> <input> <br>", "<meta> <link> — yopilmaydi"], ts=11.2, ss=10.2))
    return svg(690, 100, "".join(o), "HTML element tuzilishi")


@dg
def page_landmarks():
    o = [T(0, 14, "Sahifa belgilari (landmark): ekran o‘quvchi ular orasida sakraydi", "d-h", 12, 700)]
    o.append(R(0, 26, 400, 232, "z", 10))
    o.append(B(10, 36, 380, 40, "bB", "<header>", ["logo, qidiruv"], ts=11.6, ss=10, mono=True))
    o.append(B(206, 42, 176, 28, "bb", "<nav aria-label=\"Asosiy\">", ts=10, a="middle", mono=True))
    o.append(R(10, 82, 270, 130, "bt", 8)); o.append(T(22, 100, "<main> — bitta", "d-tt", 11.4, 700, mono=True))
    o.append(B(22, 108, 246, 44, "bw", "<article>", ["<h1>, <time>, <figure>, matn"], ts=11, ss=10, mono=True))
    o.append(B(22, 158, 246, 44, "bw", "<section>", ["<h2> bilan boshlanadigan qism"], ts=11, ss=10, mono=True))
    o.append(B(288, 82, 102, 130, "ba", "<aside>", ["yon panel,", "o‘xshash", "maqolalar"], ts=11, ss=10, a="middle", mono=True))
    o.append(B(10, 218, 380, 32, "bn", "<footer>", ts=11.4, mono=True, a="middle"))
    for i, (a, b) in enumerate((("Bitta <h1>", "sahifa nima haqida"), ("<h2>, <h3> — tartib bilan", "kattalik uchun emas, ierarxiya uchun"), ("<button> — amal", "yuborish, ochish, o‘chirish"), ("<a href> — manzil", "boshqa sahifa yoki joyga o‘tish"), ("<div>, <span>", "ma’nosiz quti: faqat bezak uchun"))):
        y = 34 + i * 45
        o.append(T(420, y + 8, a, "d-h", 11.4, 700)); o.append(T(420, y + 23, b, "d-m", 10.4))
    return svg(690, 264, "".join(o), "Semantik sahifa tuzilishi")


@dg
def flex_axes():
    o = []
    for x, t, col in ((0, "flex-direction: row", False), (350, "flex-direction: column", True)):
        o.append(T(x, 14, t, "d-h", 12, 700, mono=True))
        o.append(R(x, 34, 210, 128, "z", 10))
        for i in range(3):
            if col: o.append(B(x + 14, 46 + i * 37, 90, 30, "bB", str(i + 1), ts=12, a="middle"))
            else: o.append(B(x + 14 + i * 54, 46, 46, 60, "bB", str(i + 1), ts=12, a="middle"))
        if col:
            o.append(A(x + 226, 36, x + 226, 160, "b")); o.append(T(x + 236, 92, "asosiy o‘q", "d-tb", 11, 700)); o.append(T(x + 236, 108, "justify-content", "d-m", 10.4, mono=True))
            o.append(A(x + 2, 178, x + 208, 178, "c")); o.append(T(x + 2, 196, "ko‘ndalang o‘q — align-items", "d-tc", 11, 700))
        else:
            o.append(A(x + 2, 178, x + 208, 178, "b")); o.append(T(x + 2, 196, "asosiy o‘q — justify-content", "d-tb", 11, 700))
            o.append(A(x + 226, 36, x + 226, 160, "c")); o.append(T(x + 236, 92, "ko‘ndalang", "d-tc", 11, 700)); o.append(T(x + 236, 108, "align-items", "d-m", 10.4, mono=True))
    return svg(690, 204, "".join(o), "Flexbox o‘qlari")


@dg
def css_position():
    o = [T(0, 14, "position: element qayerdan hisoblanadi", "d-h", 12, 700)]
    cards = [
        ("static", "oddiy oqim", ["standart holat,", "top/left ishlamaydi"], "bw"),
        ("relative", "o‘z joyidan", ["joyi saqlanadi;", "absolute uchun langar"], "bb"),
        ("absolute", "eng yaqin langardan", ["oqimdan chiqadi:", "yorliq, yopish tugmasi"], "bt"),
        ("fixed", "ekrandan", ["surilsa ham joyida:", "suzuvchi tugma"], "ba"),
        ("sticky", "oqimda, keyin yopishadi", ["top: 0 shart,", "ota chegarasigacha"], "bc"),
    ]
    for i, (n, w, d, k) in enumerate(cards):
        x = i * 139
        o.append(B(x, 26, 132, 34, k, n, ts=12.4, a="middle", mono=True))
        o.append(T(x + 66, 78, w, "d-h", 10.6, 700, "middle"))
        for j, l in enumerate(d): o.append(T(x + 66, 94 + j * 14, l, "d-m", 10.2, 400, "middle"))
    return svg(690, 114, "".join(o), "position qiymatlari")


@dg
def ds_where():
    o = [T(0, 14, "Tuzilmalar siz har kuni ishlatadigan narsalar ichida", "d-h", 12, 700)]
    cards = [
        ("Hash jadval", ["Map, Set, Redis,", "hash join, kesh"], "bB"), ("B-daraxt", ["baza indeksi,", "fayl tizimi"], "bT"), ("Stek", ["chaqiruvlar, undo,", "qavslarni tekshirish"], "bb"), ("Navbat", ["event loop, BullMQ,", "BFS"], "bt"),
        ("Uyum (heap)", ["muddatli vazifalar,", "top-k, Dijkstra"], "ba"), ("Daraxt", ["DOM, izohlar,", "JSON, papkalar"], "bw"), ("Graf (DAG)", ["Git, npm, CI,", "Docker qatlamlari"], "bc"), ("Massiv", ["ro‘yxat, bufer,", "vektor (embedding)"], "bw"),
    ]
    for i, (t, d, k) in enumerate(cards):
        x, y = (i % 4) * 174, 28 + (i // 4) * 74
        o.append(B(x, y, 166, 64, k, t, d, ts=12, ss=10.4, a="middle"))
    return svg(690, 174, "".join(o), "Ma’lumot tuzilmalari qayerda uchraydi")


@dg
def tree_heap():
    o = [T(0, 14, "Uyum (min-heap): ota doim bolalaridan kichik", "d-h", 12, 700), T(380, 14, "Xotirada — oddiy massiv", "d-h", 12, 700)]
    pos = {0: (170, 46), 1: (90, 96), 2: (250, 96), 3: (50, 146), 4: (130, 146), 5: (210, 146)}
    v = [3, 7, 5, 12, 9, 8]
    for i in range(1, 6):
        a, b = pos[(i - 1) // 2], pos[i]; o.append(L(a[0], a[1], b[0], b[1], "m"))
    for i, (x, y) in pos.items(): o.append(C(x, y, 16, "bB" if i == 0 else "bb", str(v[i]), "d-w" if i == 0 else "d-t", size=12))
    o.append(T(196, 42, "← eng yaqin muddat", "d-tb", 10.4, 700))
    for i, x in enumerate(v):
        o.append(B(380 + i * 48, 40, 44, 34, "bB" if i == 0 else "bb", str(x), ts=13, a="middle")); o.append(T(402 + i * 48, 90, str(i), "d-m", 10.4, 600, "middle"))
    o.append(T(380, 116, "i ning bolalari: 2i + 1 va 2i + 2", "d-m", 10.8, 600)); o.append(T(380, 134, "eng kichigini olish — O(1), qo‘shish va o‘chirish — O(log n)", "d-m", 10.4)); o.append(T(380, 152, "setTimeout taymerlari ham shunday saqlanadi", "d-m", 10.4))
    return svg(690, 168, "".join(o), "Min-heap va massiv")
