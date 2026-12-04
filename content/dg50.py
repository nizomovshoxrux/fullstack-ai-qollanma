# 5-tom diagrammalari: AI bilan dasturlash
from diagrams import dg, svg, T, B, A, P, L, R, C


@dg
def aidev_map():
    o = [T(0, 14, "AI bilan dasturlash: qatlamlar va boblar", "d-h", 12, 700)]
    # chap: siz → topshiriq
    o.append(B(0, 34, 120, 58, "bn", "Siz", ["maqsad, doira,", "“tayyor” mezoni"], ts=12, ss=10, a="middle"))
    o.append(A(120, 63, 150, 63, "m"))
    # o‘rta: harness qatlamlari
    o.append(R(152, 26, 368, 290, "zb", 8))
    o.append(T(164, 44, "Claude Code (harness)", "d-tb", 11, 700))
    rows = [
        ("Topshiriq", "prompt, SPEC.md, reja rejimi", "3", "b"),
        ("Kontekst", "CLAUDE.md, .claude/rules, xotira", "4", "b"),
        ("Bilim va tartib", "Agent Skills — SKILL.md", "5–6", "bt"),
        ("Ijrochilar", "subagentlar, parallel sessiyalar", "7", "bt"),
        ("Majburiy qoidalar", "hook’lar, deny, sandbox", "8, 10", "bc"),
        ("Tashqi tizimlar", "MCP: GitHub, baza, brauzer", "9", "ba"),
        ("Tarqatish", "plugin, marketplace", "11", "bw"),
    ]
    y = 54
    for title, sub, ch, k in rows:
        o.append(B(164, y, 272, 32, k, title, [sub], ts=10.6, ss=9.4))
        o.append(T(510, y + 20, ch + "-bob", "d-m", 9.4, 600, a="end"))
        y += 37
    # o‘ng: tekshiruv va CI
    o.append(A(520, 120, 548, 120, "t"))
    o.append(B(550, 34, 130, 82, "bT", "Tekshiruv", ["testlar, /verify,", "/code-review", "12-bob"], ts=11.5, ss=9.6, a="middle"))
    o.append(A(615, 116, 615, 142, "t"))
    o.append(B(550, 144, 130, 72, "bB", "CI va SDK", ["GitHub Actions,", "claude -p, Agent SDK", "13-bob"], ts=11.5, ss=9.6, a="middle"))
    o.append(A(615, 216, 615, 242, "t"))
    o.append(B(550, 244, 130, 60, "bw", "PR → odam", ["merge’ni odam", "tasdiqlaydi"], ts=11.5, ss=9.6, a="middle"))
    o.append(T(0, 132, "1–2-boblar:", "d-m", 10, 700))
    o.append(T(0, 148, "sikl, asboblar,", "d-m", 10))
    o.append(T(0, 163, "kontekst, ruxsat", "d-m", 10))
    o.append(T(0, 178, "rejimlari", "d-m", 10))
    return svg(680, 320, "".join(o), "Tom xaritasi")


@dg
def agent_harness():
    o = [T(0, 14, "Kod agenti = model + harness: siklning har qadami", "d-h", 12, 700)]
    o.append(R(0, 26, 680, 262, "z", 8))
    o.append(T(12, 44, "Harness (Claude Code)", "d-t", 10.5, 700))
    # model
    o.append(B(270, 54, 140, 56, "bT", "Model", ["o‘ylaydi, qaror qiladi"], ts=12.5, ss=10, a="middle"))
    # context in
    o.append(B(14, 56, 196, 92, "bw", "Kontekst yig‘iladi", ["system prompt, asboblar", "CLAUDE.md, xotira", "skill tavsiflari", "suhbat + natijalar"], ts=11, ss=9.6))
    o.append(A(210, 82, 268, 82, "b"))
    # tool call
    o.append(A(410, 82, 468, 82, "t"))
    o.append(T(416, 74, "tool_use", "d-tt", 9.4, 600, mono=True))
    o.append(B(470, 56, 196, 60, "bc", "Ruxsat tekshiruvi", ["deny → allow → rejim", "PreToolUse hook"], ts=11, ss=9.6))
    o.append(A(568, 116, 568, 142, "m"))
    o.append(B(470, 144, 196, 70, "bw", "Asbob bajariladi", ["Read · Edit · Bash", "WebFetch · MCP · Agent", "checkpoint saqlanadi"], ts=11, ss=9.6))
    o.append(P("M 470 196 L 340 196 L 340 112", "t"))
    o.append(T(348, 188, "tool_result → tarixga", "d-tt", 9.4, 600))
    # verify / end
    o.append(P("M 290 110 L 290 187 L 214 187", "m", dash=True))
    o.append(B(14, 160, 196, 54, "bB", "end_turn", ["natija sizga; Stop hook", "tekshiruvi (8-bob)"], ts=11, ss=9.6))
    o.append(T(220, 180, "asbob chaqirmasa", "d-m", 9, 400))
    o.append(R(14, 226, 652, 52, "zt", 6))
    o.append(T(26, 245, "Siz siklning ichidasiz: Esc — to‘xtatish, yangi xabar — navbatga, Esc Esc — orqaga qaytish.", "d-tc", 10, 700))
    o.append(T(26, 264, "Kontekst to‘lsa — avtomatik ixchamlash; doimiy qoidalar CLAUDE.md da, majburiylari — hook va deny’da.", "d-m", 9.8))
    return svg(680, 292, "".join(o), "Agent sikli va harness")


@dg
def perm_modes():
    o = [T(0, 14, "Ruxsat rejimlari: chapdan o‘ngga — kamroq so‘rov, ko‘proq ishonch", "d-h", 12, 700)]
    modes = [
        ("default", "Manual", "o‘qish", "bw"),
        ("acceptEdits", "Tahrirlar", "o‘qish + tahrir +", "b"),
        ("plan", "Reja", "o‘qish, tahrir yo‘q", "bt"),
        ("auto", "Auto", "hammasi +", "bB"),
        ("dontAsk", "Skript", "faqat allow", "ba"),
        ("bypassPermissions", "Bypass", "hammasi", "bC"),
    ]
    subs = [["fayllarni o‘qish"], ["fayl tahrirlari,", "mkdir, mv, cp"], ["o‘qiydi va", "reja yozadi"], ["klassifikator", "xavflini to‘xtatadi"], ["qolgani rad", "(so‘ramaydi)"], ["deny’dan tashqari", "hammasi"]]
    w, gap = 106, 8
    for i, ((ident, name, _, k), sub) in enumerate(zip(modes, subs)):
        x = i * (w + gap)
        o.append(B(x, 30, w, 84, k, name, sub, ts=12, ss=9.6, a="middle"))
        o.append(T(x + w / 2, 132, ident, "d-m", 9.2, 600, a="middle", mono=True))
    o.append(A(0, 152, 676, 152, "m"))
    o.append(T(0, 170, "nazorat ko‘p, tezlik kam", "d-m", 9.8))
    o.append(T(680, 170, "tezlik ko‘p, faqat izolyatsiyada", "d-m", 9.8, a="end"))
    o.append(R(0, 184, 680, 64, "zc", 6))
    o.append(T(12, 203, "Hamma rejimda: deny qoidalari ishlaydi; himoyalangan yo‘llar (.git, .claude, .bashrc, .mcp.json …)", "d-tc", 10, 700))
    o.append(T(12, 220, "default/acceptEdits’da so‘raladi, auto’da klassifikatorga boradi, dontAsk’da rad etiladi.", "d-m", 9.8))
    o.append(T(12, 237, "Shift+Tab: default → acceptEdits → plan → (bypass) → (auto) → default; dontAsk — faqat bayroq bilan.", "d-m", 9.8))
    return svg(680, 254, "".join(o), "Ruxsat rejimlari")


@dg
def task_flow():
    o = [T(0, 14, "Katta vazifa: o‘rganish → reja → kod → tekshiruv → PR", "d-h", 12, 700)]
    steps = [
        ("O‘rganish", ["plan rejimi,", "kod o‘qiladi"], "bw"),
        ("Reja", ["Ctrl+G bilan", "tahrirlang"], "bt"),
        ("Kod", ["rejaga qarab,", "kichik qadamlar"], "b"),
        ("Tekshiruv", ["test, typecheck,", "/verify, review"], "bT"),
        ("PR", ["commit’lar,", "tavsif, odam"], "bB"),
    ]
    w, gap = 120, 20
    for i, (t, sub, k) in enumerate(steps):
        x = i * (w + gap)
        o.append(B(x, 32, w, 64, k, t, sub, ts=12.5, ss=9.8, a="middle"))
        if i < len(steps) - 1:
            o.append(A(x + w, 64, x + w + gap - 2, 64, "m"))
    # checkpoints
    checks = [(1, "siz rejani ko‘rasiz —", "eng arzon tuzatish"), (3, "dalil: buyruq", "va chiqishi"), (4, "merge — faqat", "odam tasdig‘i")]
    for i, a1, a2 in checks:
        x = i * (w + gap) + w / 2
        o.append(L(x, 96, x, 118, "c", dash=True))
        o.append(C(x, 124, 6, "bC"))
        o.append(T(x, 146, a1, "d-tc", 9.6, 700, a="middle"))
        o.append(T(x, 160, a2, "d-m", 9.4, a="middle"))
    # loop back
    o.append(P("M 480 96 Q 480 110 410 110 Q 350 110 350 96", "t", dash=True))
    o.append(T(392, 106, "yiqildi", "d-tt", 9, 600, a="middle"))
    o.append(R(0, 176, 680, 44, "zb", 6))
    o.append(T(12, 194, "Kichik o‘zgarish (diff’ni bir gap bilan ayta olsangiz) — reja bosqichini o‘tkazib yuboring.", "d-tb", 10, 700))
    o.append(T(12, 211, "Noaniq vazifa — avval intervyu va SPEC.md, keyin yangi sessiyada shu tartib.", "d-m", 9.8))
    return svg(680, 226, "".join(o), "Vazifa tartibi")
