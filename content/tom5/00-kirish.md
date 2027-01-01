---
num: 0
title: 5-tom haqida: AI bilan dasturlash
short: Kirish
en: How this volume works
zone: blue
zonename: Kirish
roadmap: 26–28-haftalar
time: 30 daqiqa
versions: Claude Code 2.1.358 · Agent Skills · Claude Agent SDK · Opus 5.6 / Sonnet 5.6
lead: 4-tomda AI saytning **ichiga** qo‘shilgan edi. Bu tomda AI **sizning yordamchingiz** bo‘ladi: loyihani o‘qiydi, kod yozadi, testlarni ishlatadi. Siz unga vazifa beradigan, natijasini tekshiradigan odamsiz. Unga vazifani qanday tushuntirish, loyiha qoidalarini qayerga yozish, xavfli ishlardan qanday to‘xtatish va yozgan kodini qanday tekshirish — hammasi Claude Code misolida. Boshqa shunday vositalarda ham tushunchalar bir xil.
---

::: oddiy odam / Siz / vazifa berasiz | ai / Agent / kod yozadi | hujjat / Natija / tekshirasiz
Kichik usta shogird oldi. Shogird tez ishlaydi, charchamaydi, lekin nimani xohlayotganingizni o‘zi bilmaydi va yomon mixni ham qattiq qoqadi. Endi sizning ishingiz ko‘proq aytish va tekshirish. Bu tom shu ikki ko‘nikma haqida.
- Agent bilan ishlash tartibini ko‘rasiz
- Qaysi ishni unga berish mumkinligini bilasiz
- Bobdan bobga nima qo‘shilishini bilasiz
:::

## Bu tom nimani beradi

Hozir kodning katta qismini **agent** yozadi. Odam esa nima qilishni aytadi, natijani tekshiradi va javobgarlikni oladi. Bu “AI hammasini qiladi” degani emas, aksincha, yangi ko‘nikma kerak. Tomda o‘rganasiz:

- **Agent qanday ishlaydi** — shunda nega adashganini ham tushunasiz.
- **Vazifani to‘g‘ri berish:** nima kerak, qayerda va natija nima bilan tekshiriladi.
- **Loyihani tushuntirish:** `CLAUDE.md` fayliga agent o‘zi topa olmaydigan narsalar yoziladi.
- **Skill’lar:** tez-tez qilinadigan ishni (masalan, reliz) bir marta yozib, qayta ishlatish.
- **Majburiy qoidalar:** yozma iltimosni agent unutishi mumkin, hook va `deny` qoidasini esa buza olmaydi.
- **Boshqa dasturlarga ulash:** MCP orqali baza, brauzer, vazifalar ro‘yxati.
- **Xavfsizlik:** nimaga ruxsat berish, qanday cheklash.
- **Sifat:** AI yozgan kodni tekshirish, “test yashil, lekin noto‘g‘ri” holatlarini topish.
- **Avtomatlashtirish:** agentni GitHub’da o‘zi ishlaydigan qilish.

## Nega alohida tom

Ikkala tom ham AI haqida, lekin savollari boshqa:

| | 4-tom | 5-tom |
|---|---|---|
| Kim foydalanadi | Sayt foydalanuvchisi | Dasturchi — siz |
| AI qayerda | Saytning ichida | Terminal, muharrir, GitHub’da |
| Asosiy savol | AI imkoniyatini qanday ishonchli qurish | AI bilan qanday tez va xavfsiz ishlash |
| Natija | `AiService`, RAG, MCP server | `CLAUDE.md`, skill, hook, plugin |
| Nima o‘lchanadi | Sifat, narx, tezlik | Kod sifati, qaytgan xatolar |

4-tomdagi tushunchalar bu yerda yana uchraydi: agent (8-bob), MCP (9-bob), ko‘rsatma yozish (3-bob), yashirin buyruqlar (11-bob).

## Asosiy vosita: Claude Code

**Bu nima.** **Claude Code** — Anthropic’ning kod agenti. Terminalda, VS Code va JetBrains ichida, alohida dasturda, brauzerda va GitHub’da ishlaydi, hammasida bir xil. Bitta vositani yaxshi o‘rgansangiz, boshqalari ham tushunarli bo‘ladi:

- **Skill** — ochiq kelishuv: bir xil `SKILL.md` papkasi bir nechta AI vositasida ishlaydi.
- **MCP** — hamma uchun umumiy ulanish tili.
- **`AGENTS.md`** — boshqa agentlar o‘qiydigan fayl. `CLAUDE.md` bo‘lmasa, Claude Code ham uni o‘qiydi.
- **Ruxsatlar, hook’lar, yordamchi agentlar** — boshqa vositalarda ham bor, nomi boshqacha bo‘lishi mumkin.

::: sim agent-xarita | Sakkiz qavatni ko‘rib chiqing yoki keragini bosing: qaysi bob nima haqida.
:::

## Har mavzu bitta shablon bo‘yicha

Har mavzu bir xil tartibda: **bu nima**, **nega kerak**, **qanday ishlaydi**, buyruq yoki sozlama kartasi va uning izohi, **tipik xatolar**, **xavfsizlik**, **mashqlar**. Birinchi karta — eng kerakli buyruq:

::: api claude ¦ Claude Code CLI
Turgan papkangizda agent bilan suhbat ochadi. U loyihadagi fayllarni o‘qiydi, buyruqlarni ishlatadi va kodni o‘zgartiradi. Ba’zi ishlardan oldin ruxsat so‘raydi.

```bash
cd taskflow
claude                                  # interaktiv sessiya
claude "testlar nega yiqilyapti?"        # birinchi xabar bilan
claude -p "CHANGELOG’ni qisqacha ayt"   # bir martalik, natijani chiqarib yopiladi
claude --continue                       # oxirgi sessiyani davom ettirish
```

::: izoh
`cd taskflow` :: Avval loyiha papkasiga kirasiz.
`claude ` :: Suhbat ochiladi, vazifani yozasiz.
`claude -p` :: Bitta savolga javob berib, yopiladi. Skriptlarda qulay.
`claude --continue` :: Oxirgi suhbatni davom ettiradi.
:::

**Qachon kerak emas:** bir qatorli savolga brauzerdagi oddiy chat yetadi. Maxfiy loyihada avval ruxsatlarni sozlang (10-bob).

**Tipik xato:** uy papkasida (`~`) ochish. Agent begona fayllarni ham ko‘radi va chalg‘iydi. Doim loyiha papkasida oching.
:::

## Mashqlar bu tomda qanday ishlaydi

Claude Code — kompyuteringizdagi dastur, uni brauzerda ochib bo‘lmaydi. Shuning uchun mashqlar uning **qismlari** ustida:

- **Fayl yozish** — `SKILL.md`, `CLAUDE.md`, `settings.json` va boshqalar. Siz yozasiz, testlar to‘g‘riligini tekshiradi.
- **Hook yozish** — kelgan ma’lumotga qarab “mumkin” yoki “yo‘q” deydigan kichik funksiya.
- **Qoidalarni o‘zingiz yozish** — Claude Code ichidagi ba’zi qoidalarni kodda qaytadan yozasiz. Yozgan odam yaxshiroq tushunadi.
- **Kichik agent yozish** — o‘quv Claude API bilan.
- **Savollar** — qaysi yo‘lni tanlash kerak; har variantga nega to‘g‘ri yoki noto‘g‘riligi yozilgan.

::: warn Diqqat
Mashq **qanday ishlashini** o‘rgatadi, ko‘nikma esa haqiqiy ishda paydo bo‘ladi. Har bobda “o‘z loyihangizda sinang” topshirig‘i bor. Buning uchun Claude Code o‘rnatilgan bo‘lishi va Claude obunasi (Pro va yuqori) yoki Console’dagi API kaliti kerak.
:::

## Ish muhiti

Bu tomdagi misollarni o‘z kompyuteringizda takrorlash uchun:

| Nima | Versiya | Nima uchun |
|---|---|---|
| Claude Code | 2.1.358 (o‘zi yangilanadi) | Kod agenti |
| Git | 2.31+ | O‘zgarishlarni ko‘rish va saqlash |
| GitHub CLI (`gh`) | 2.x | Agent pull request ochadi va izohlarni o‘qiydi |
| Node.js | 26 LTS | TaskFlow va hook’lar |
| VS Code yoki JetBrains | hozirgisi | Xohlasangiz |
| `jq` | 1.7+ | Hook’da JSON o‘qish |
| `@anthropic-ai/claude-agent-sdk` | hozirgisi | O‘z agentingiz (13-bob) |

::: tip Maslahat
Birinchi haftada agentga **kichik va tekshirsa bo‘ladigan** ish bering: yiqilgan testni tuzatish, bitta manzil qo‘shish, eski kodni tushuntirish. Katta ishni topshirishdan oldin uning qanday adashishini o‘z ko‘zingiz bilan ko‘ring.
:::

## Bob va hafta xaritasi

Hafta — bobning 32 haftalik umumiy rejadagi o‘rni; sekinroq o‘qisangiz ham tartib o‘zgarmaydi. “Natija” ustunida bobdan keyin qo‘lingizda nima bo‘lishi yozilgan.

| Bob | Haftasi | Natija |
|---|---|---|
| 1 · Kod agentlari | 26-hafta | Agent qanday ishlaydi; kichik agent yozish |
| 2 · Claude Code asoslari | 26-hafta | O‘rnatish, buyruqlar, ruxsatlar, suhbatlar |
| 3 · Agentga vazifa berish | 26-hafta | Aniq topshiriq, reja, tekshirish |
| 4 · CLAUDE.md va kontekst | 27-hafta | Loyiha qoidalari fayli |
| 5 · Agent Skills | 27-hafta | Skill nima va qachon yuklanadi |
| 6 · Skill yozish | 27-hafta | TaskFlow uchun skill’lar |
| 7 · Subagentlar | 27-hafta | Yordamchi agentlar, parallel ish |
| 8 · Hook’lar | 28-hafta | Buzib bo‘lmaydigan qoidalar |
| 9 · MCP | 28-hafta | GitHub, baza va TaskFlow’ga ulash |
| 10 · Ruxsatlar va xavfsizlik | 28-hafta | `settings.json`, cheklangan muhit |
| 11 · Plugin’lar | 28-hafta | Hammasini jamoaga bitta paket qilib berish |
| 12 · AI kodini review | 28-hafta | Tekshirish ro‘yxati, test bilan ishlash |
| 13 · Agent SDK va CI | 28-hafta | GitHub’da o‘zi ishlaydigan agent |
| 14–15 · Yangiliklar, Ilovalar | doimiy | Nima o‘zgardi, qisqa jadvallar, yakuniy loyiha |

::: note Eslatma
Claude Code har hafta yangilanadi, buyruqlar o‘zgarib turadi. Bu yerdagi holat — **2026-yil dekabr** (versiya 2.1.358). Yangisini `/release-notes` buyrug‘i ko‘rsatadi (14-bob).
:::

::: src
- [Claude Code: Overview](https://code.claude.com/docs/en/overview)
- [Claude Code: How Claude Code works](https://code.claude.com/docs/en/how-claude-code-works)
- [Claude Code: Best practices](https://code.claude.com/docs/en/best-practices)
- [Claude Code: Extend Claude Code](https://code.claude.com/docs/en/features-overview)
- [Agent Skills — ochiq standart](https://agentskills.io)
- [Claude Code changelog](https://code.claude.com/docs/en/changelog)
:::
