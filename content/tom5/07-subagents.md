---
num: 7
title: Subagentlar va parallel ish: ijrochilar, mustaqil reviewer, worktree’lar
short: Subagentlar
en: Subagents and parallel work — workers, independent reviewers, worktrees
zone: amber
zonename: Avtomatlashtirish
roadmap: 27-hafta
time: 4–5 soat
versions: Claude Code 2.1.358 · .claude/agents · fork · agent view · dynamic workflows
lead: **Yordamchi agent** (subagent) — alohida suhbatda ishlaydigan yana bir agent. Unga ish topshirasiz, u ko‘p narsa o‘qiydi, qidiradi va asosiy suhbatga faqat **qisqa xulosa** qaytaradi. Foydasi uchta: bir nechta ish birga ketadi, asosiy suhbat keraksiz matnga to‘lmaydi va kodni uni yozmagan “yangi ko‘z” tekshiradi. Lekin u tekin emas va aqlliroq ham emas. Bobda qachon kerakligi va o‘zingiznikini yozish tushuntiriladi.
---

::: oddiy odam / Siz / bitta savol | ai / Bosh agent / bo‘lib beradi | hujjat / Yordamchilar / qisqa xulosa
Jurnalist uch yordamchini uch arxivga yuboradi. Ular yuzlab bet o‘qiydi, qaytib esa bir varaq beradi. Jurnalistning stoli toza qoladi. Yordamchi agentlar ham shunday ishlaydi. Faqat har biriga alohida to‘lanadi, shuning uchun mayda ishga yuborilmaydi.
- Qachon yordamchi kerakligini bilasiz
- Mustaqil tekshiruvchi qo‘yasiz
- Parallel ishlarni to‘qnashtirmaysiz
:::

## Subagent nima

**Bu nima.** Yon ishni alohida suhbatda bajarib, natijasini aytib beradigan agent.

::: sim subagent | Bir vaqtda qidirish va mustaqil tekshiruvchi.
:::

**Nimani biladi:** siz bergan topshiriq, `CLAUDE.md`, git holati. **Nimani bilmaydi:** sizning asosiy suhbatingizni. Shuning uchun topshiriq to‘liq bo‘lishi kerak — nima kelishganingizni u bilmaydi.

**Qachon foydali:**

- **Bir nechta mustaqil ish** bir vaqtda.
- **Ko‘p o‘qish kerak** — keng qidiruv, uzun test natijasi asosiy suhbatni to‘ldirmasin.
- **Mustaqil tekshirish** — kod qanday yozilganini ko‘rmagan ko‘z.
- **Cheklangan imkoniyat** — faqat o‘qiy oladigan tekshiruvchi.

**Zarari:** har biri o‘z tokenlarini sarflaydi va avval hammasini o‘zi o‘rganishi kerak, shuning uchun ba’zan **sekinroq**. Bu odatda o‘sha model — **aqlliroq javob bermaydi**.

## O‘rnatilgan subagentlar

Claude Code’da bir nechta tayyor yordamchi bor, ularni yozish shart emas. Agent keraklisini o‘zi chaqiradi.

| Nomi | Nima qiladi | Nimaga ruxsati bor |
|---|---|---|
| **Explore** | Loyihadan qidiradi va tahlil qiladi | O‘qish; o‘zgartira olmaydi |
| **Plan** | Reja uchun o‘rganadi | Xuddi shunday |
| **general-purpose** | Qidirish va bajarish kerak bo‘lgan murakkab ish | Hammasi |
| **claude-code-guide** | Claude Code haqidagi savollar | — |
| **web-fetch** | Internet sahifalarini o‘qiydi | — |

Claude ularni ko‘pincha o‘zi ishga soladi, so‘rashingiz shart emas.

## O‘z subagentingiz

::: api .claude/agents/<nom>.md ¦ subagent ta’rifi
Oddiy matn fayli: tepada sozlamalar, pastida yordamchiga **ko‘rsatma**. Faqat `name` va `description` shart. Maydon nomida xato qilsangiz, xabar chiqmaydi, shunchaki ishlamaydi.

```markdown
---
name: reviewer
description: O‘zgargan fayllarni ular qurilgan spetsifikatsiyaga solishtiradi. Funksiya yozilgandan keyin, PR ochishdan oldin ishlat.
tools: Read, Grep, Glob
model: sonnet
---
Siz yozmagan kodni review qilyapsiz. O‘zgargan fayllarni berilgan spetsifikatsiya bilan solishtiring:
har talab bajarilganmi, ko‘rsatilgan chegaraviy holatlar testlanganmi. Faqat to‘g‘rilikka ta’sir qiladigan
kamchiliklarni yozing — fayl va qator bilan. Uslubni tashlang.
```

::: izoh
`description: …` :: Asosiy agent qachon ishga solishni shundan biladi.
`tools: Read, Grep, Glob` :: Faqat o‘qiy oladi, tuzatib yubora olmaydi.
`model: sonnet` :: Arzonroq modelda ishlaydi.
`Siz yozmagan kodni review qilyapsiz.` :: Shu yerdan boshlab — unga ko‘rsatma.
`Uslubni tashlang.` :: Busiz mayda-chuydaga o‘ralashib qoladi.
:::

| Maydon | Nima qiladi |
|---|---|
| `tools`, `disallowedTools` | Ruxsat etilgan va taqiqlangan asboblar. Yozilmasa — hammasi |
| `model` | `haiku`, `sonnet`, `opus`, `fable` yoki asosiysi bilan bir xil (`inherit`) |
| `permissionMode` | Qaysi rejimda (2-bob) |
| `maxTurns` | Ko‘pi bilan necha qadam |
| `skills` | Boshidayoq o‘qiladigan skill’lar |
| `mcpServers`, `hooks` | Faqat shu yordamchi uchun |
| `memory` | O‘zining doimiy eslatmasi |
| `isolation: worktree` | Loyihaning alohida nusxasida ishlaydi |
| `background`, `effort`, `color`, `omitClaudeMd` | Fonda, qancha o‘ylash, rangi, `CLAUDE.md` siz |

**Qachon:** tez-tez takrorlanadigan ish — tekshirish, testlarni tahlil qilish. **Kerak emas:** asosiy suhbatdagi gaplarni bilishi kerak bo‘lgan ishda.

**Tipik xato:** tekshiruvchiga `Edit` va `Bash` qoldirish — tekshirish o‘rniga tuzatib yuboradi.
:::

Fayl qayerda turishiga qarab: tashkilot sozlamasi > `--agents` bayrog‘i > `.claude/agents/` (loyiha) > `~/.claude/agents/` (shaxsiy) > plugin.

**Qanday chaqiriladi:**

- **O‘zi** — Claude izohiga qarab tanlaydi.
- **So‘z bilan** — “reviewer yordamchisi bilan SPEC.md ga solishtir”.
- **`@` bilan** — `@agent-reviewer auth o‘zgarishlariga qara`.
- **Butun suhbat shu agent bilan** — `claude --agent reviewer`.

## Arzonroq va xavfsizroq subagentlar

Har yordamchi alohida hisoblanadi: o‘nta yordamchi — o‘n baravar sarf. Bir necha sozlama buni ancha kamaytiradi.

- Oddiy ishga `model: haiku` — bir necha baravar arzon.
- Qisqa xulosa so‘rang, uzun natija asosiy suhbatni baribir to‘ldiradi.
- Tekshiruvchiga faqat o‘qish: `tools: Read, Grep, Glob`. Buni u buza olmaydi.
- `/usage` qaysi yordamchi qancha sarflaganini ko‘rsatadi.
- Yordamchi ham yordamchi chaqira oladi (3 qavatgacha). Kerak bo‘lmasa, `Agent` asbobini bermang.

## Fon, fork va davom ettirish

Yordamchi ishlayotganda uni kutib o‘tirish shart emas. Uch imkoniyat bor:

- **Fonda.** Yordamchilar odatda fonda ishlaydi, siz davom etaverasiz. Ruxsat kerak bo‘lsa, asosiy oynada so‘raydi. `Ctrl+B` — fonga o‘tkazish, `/tasks` — ro‘yxat.
- **Fork.** Toza emas, **hozirgi suhbat nusxasi** bilan ishlaydigan yordamchi: `/subtask <vazifa>`.
- **Davom ettirish.** Tugagan yordamchini nomi bilan yana ishga solsa bo‘ladi, u oldingisini eslaydi.

## Parallel ishning boshqa usullari

Bir vaqtda bir necha ish yuritishning yagona yo‘li yordamchi agent emas. Ishlar bir-biriga tegmasligi muhim bo‘lsa, boshqasi qulayroq.

| Usul | Nima | Qachon |
|---|---|---|
| **Yordamchi agentlar** | Bitta suhbat ichida | Yon ish, qidirish, tekshirish |
| **Worktree** (`claude -w nom`) | Loyihaning alohida nusxasi, alohida suhbat | Ikki suhbat bir xil fayllarga tegsa |
| **`/batch`** | Katta ishni 5–30 bo‘lakka bo‘lib, yordamchilarga beradi | Ko‘p faylda bir xil o‘zgarish |
| **Agent view** (`claude agents`) | Fondagi suhbatlarni bitta ekranda ko‘rish | Bir nechta mustaqil vazifa |
| **Dinamik workflow** | Claude yozgan skript ko‘p yordamchini boshqaradi | Butun loyihani tekshirish, 500 fayl |
| **Agent jamoalari** | Yetakchi va a’zolar | Sinovda, odatda o‘chiq |

**Worktree** yangi nusxa bo‘lgani uchun unda `.env` yo‘q va paketlar o‘rnatilmagan. Kichik fayllar — `.worktreeinclude`, katta papkalar — `worktree.symlinkDirectories`.

## Mustaqil review naqshi

Eng foydali ishlatilishi — biri yozadi, boshqasi tekshiradi:

1. Birinchisi SPEC.md bo‘yicha kod yozadi.
2. Ikkinchisi — **toza suhbatda**, faqat talablar va o‘zgarishlarni ko‘radi, faqat o‘qiydi: “har talab bajarilganmi? Uslubga tegma”.
3. Topganlari birinchisiga qaytadi, ko‘pi bilan 2 marta.

Yozilish jarayonini ko‘rmagani uchun “men buni ataylab qildim” degan izohga ishonib ketmaydi. `/code-review` aynan shuni qiladi.

::: warn Diqqat
“Yaxshiroq javob uchun” yordamchi ishlatmang. O‘sha savolni o‘sha modelga boshqa suhbatda berish natijani yaxshilamaydi. Yaxshilaydigani — **mustaqil ko‘z** yoki **bir vaqtda ishlash**, ikkalasi ham qo‘shimcha token.
:::

::: rare
- **`--agents '{…}'`** — faqat shu suhbat uchun yordamchi, JSON bilan.
- **`initialPrompt`** — birinchi xabari o‘zi yuboriladi.
- **`autoCompactWindow`** — qachon ixchamlanishi.
- **Suhbatlar o‘rtasida xabar** (`SendMessage`).
- **`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`**, **`CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`** — chegaralar. Bir vaqtda 64 tagacha (xotira 4 GB yoki kam bo‘lsa 32); v2.1.349 gacha 20 edi.
:::

## Muqobillar

| Nima | Qachon yordamchi o‘rniga |
|---|---|
| **Skill** | Bilim kerak, alohida suhbat emas |
| **Skill + `context: fork`** | Takrorlanadigan ishni alohida suhbatda |
| **Hook (`type: agent`)** | O‘zi ishga tushadigan tekshiruvchi (8-bob) |
| **Ikkinchi suhbat** | Eng oddiy tekshiruvchi, natijani o‘zingiz olib o‘tasiz |

## Tipik xatolar

1. **Topshiriq to‘liq emas** — u suhbatni bilmaydi.
2. **Tekshiruvchiga o‘zgartirish ruxsati.**
3. **Hamma narsani yordamchilarga berish** — token ko‘payadi.
4. **Oddiy ishga katta model.**
5. **Uzun natija so‘rash.**
6. **Bir xil fayllarda bir vaqtda, worktree’siz.**
7. **Izohi noaniq** — ishga solinmaydi.
8. **“Hamma kamchilikni top.”**
9. **Worktree’da `.env` va paketlarni unutish.**
10. **“Aqlliroq javob” uchun ishlatish.**

## Xavfsizlik

- Ruxsat so‘ralganda **qaysi yordamchi** so‘rayotganini o‘qing.
- `bypassPermissions` li yordamchi faqat alohida muhitda.
- Begona matn o‘qiydigan yordamchiga o‘zgartirish ruxsatini bermang.
- Plugin’dagi yordamchi o‘ziga ruxsat qo‘sha olmaydi: `permissionMode`, `hooks`, `mcpServers` hisobga olinmaydi.

::: new Subagentlar 2026
- **Odatda fonda ishlaydi**, ruxsat asosiy oynada so‘raladi.
- **Fork** va **`/subtask`** — suhbat nusxasi bilan.
- Yangi maydonlar: **`isolation: worktree`**, **`memory`**, **`maxTurns`**, **`effort`**.
- **Agent view**, **dinamik workflow**, **`/batch`** — katta parallel ishlar.
:::

## Mashqlar

:::: ex oson | Reviewer subagenti
Boshqaning kodini tekshiradigan yordamchi agent yozing: `.claude/agents/reviewer.md`.

- `name: reviewer`;
- `description` — 40+ belgi va qachon chaqirilishi (`ishlat`, `keyin` yoki `oldin`);
- `tools` — faqat o‘qish: `Read`, `Grep`, `Glob`. `Edit`, `Write`, `Bash` yo‘q;
- `model: haiku` yoki `sonnet`;
- ko‘rsatmasida: talab bilan solishtirish (`spetsifikatsiya` yoki `SPEC`), faqat to‘g‘rilikka qarash (`to‘g‘ri`), uslubga tegmaslik (`uslub`), fayl va qatorni ko‘rsatish (`qator`).
::: ans
```markdown
---
name: reviewer
description: O‘zgargan fayllarni ular qurilgan spetsifikatsiyaga solishtiradi. Funksiya yozilgandan keyin, PR ochishdan oldin ishlat.
tools: Read, Grep, Glob
model: sonnet
---
Siz yozmagan kodni review qilyapsiz. O‘zgargan fayllarni berilgan spetsifikatsiya (SPEC.md) bilan solishtiring:
har talab bajarilganmi, ko‘rsatilgan chegaraviy holatlar testlanganmi.
Faqat to‘g‘rilikka ta’sir qiladigan kamchiliklarni yozing — har biri fayl va qator bilan.
Uslub, nomlash va formatlashni tashlang. Kamchilik yo‘q bo‘lsa — “Kamchilik topilmadi” deb yozing.
```
:::
::::

:::: ex o‘rta | Subagent asboblari
Yordamchi agent qaysi asboblarni ishlata olishini hisoblaydigan `resolveTools(parent, def, depth = 1)` ni yozing. `parent` — asosiy suhbatdagi asboblar, `def.tools` va `def.disallowedTools` — vergulli satr yoki massiv (yozilmagan bo‘lishi mumkin), `depth` — nechanchi darajadagi agent.

1. `tools` yozilmagan — `parent` ning hammasi. Yozilgan — ro‘yxatdagilar, lekin faqat `parent` da borlari. **Istisno**: `tools` da `Glob` yoki `Grep` bor, `Bash` esa yo‘q bo‘lsa, ular `parent` da bo‘lmasa ham qo‘shiladi.
2. `disallowedTools` dagilar olib tashlanadi.
3. `depth >= 3` bo‘lsa `Agent` olib tashlanadi: agentlar cheksiz ko‘paymasin.

Natija — `parent` tartibida, keyin qo‘shilgan `Glob`/`Grep`.
::: ans
```js
const list = v => (Array.isArray(v) ? v : String(v ?? '').split(',')).map(s => s.trim()).filter(Boolean)

function resolveTools(parent, def = {}, depth = 1) {
  const deny = new Set(list(def.disallowedTools))
  let out
  if (def.tools == null) out = [...parent]
  else {
    const want = list(def.tools)
    out = parent.filter(t => want.includes(t))
    if (!want.includes('Bash')) for (const t of ['Glob', 'Grep']) if (want.includes(t) && !out.includes(t)) out.push(t)
  }
  out = out.filter(t => !deny.has(t))
  if (depth >= 3) out = out.filter(t => t !== 'Agent')
  return out
}
```
`Glob`/`Grep` istisnosi Claude Code’ning haqiqiy xatti-harakati: macOS/Linux’da ular standart to‘plamda yo‘q (qidiruv `Bash` orqali), lekin `Bash` siz faqat o‘qiydigan subagentga ular qaytariladi — aks holda u qidira olmaydi.
:::
::::

:::: ex oson | Nomlar to‘qnashuvi
Bir xil nomli yordamchi agent bir nechta joyda yozilgan bo‘lsa, qaysi biri ishlaydi? `resolveAgents(defs)` ni yozing. `defs` — `[{ name, scope, file }]`.

- Kuchlisidan boshlab: `managed`, `cli`, `project`, `user`, `plugin`.
- Teng bo‘lsa — birinchi uchragani.
- Natija: `{ [name]: file }`, nomlar alifbo tartibida.
::: ans
```js
const ORDER = ['managed', 'cli', 'project', 'user', 'plugin']

function resolveAgents(defs) {
  const win = {}
  for (const d of defs) {
    const cur = win[d.name]
    if (!cur || ORDER.indexOf(d.scope) < ORDER.indexOf(cur.scope)) win[d.name] = d
  }
  return Object.fromEntries(Object.keys(win).sort().map(k => [k, win[k].file]))
}
```
:::
::::

:::: ex qiyin | Yozuvchi va reviewer
Bitta model yozadi, boshqasi tekshiradi. `writeAndReview(task, { maxRounds = 2 })` ni o‘quv Claude API bilan yozing (`max_tokens` — 2000).

- **Yozuvchi:** `claude-sonnet-5-6`, `system: WRITER_SYSTEM`. Suhbati saqlanadi: javoblari va topilgan kamchiliklar qo‘shib boriladi.
- **Tekshiruvchi:** `claude-haiku-5-5`, `system: REVIEWER_SYSTEM`. **Har safar yangi suhbat**, oldingisini bilmaydi. Bitta xabar: `SPEC:\n${SPEC}\n\nKOD:\n${code}`. Javobi — kamchiliklar, JSON massiv.
- Massiv bo‘sh — tayyor. `maxRounds` ga yetdi — kamchiliklari bilan qaytariladi. Aks holda yozuvchiga: `Kamchiliklar:\n- …\n- …`.

Natija: `{ code, rounds, findings }`.
::: ans
```js
const textOf = m => m.content.filter(b => b.type === 'text').map(b => b.text).join('')

async function writeAndReview(task, { maxRounds = 2 } = {}) {
  const writer = [{ role: 'user', content: task }]
  for (let rounds = 1; ; rounds++) {
    const w = await client.messages.create({ model: 'claude-sonnet-5-6', max_tokens: 2000, system: WRITER_SYSTEM, messages: writer })
    const code = textOf(w)
    writer.push({ role: 'assistant', content: w.content })
    const r = await client.messages.create({
      model: 'claude-haiku-5-5', max_tokens: 2000, system: REVIEWER_SYSTEM,
      messages: [{ role: 'user', content: `SPEC:\n${SPEC}\n\nKOD:\n${code}` }],
    })
    const findings = JSON.parse(textOf(r))
    if (!findings.length || rounds >= maxRounds) return { code, rounds, findings }
    writer.push({ role: 'user', content: 'Kamchiliklar:\n- ' + findings.join('\n- ') })
  }
}
```
Reviewer yozuvchining mulohazalarini ko‘rmaydi — faqat spetsifikatsiya va natija. Arzonroq model reviewer bo‘la oladi: uning ishi tor (solishtirish), yozish emas.
:::
::::

::: q
1. Subagent nima oladi va nimani olmaydi? Bundan topshiriq yozish uchun qanday xulosa chiqadi?
   = Oladi: o‘z system prompt’i, asosiy agent yozgan topshiriq, `CLAUDE.md` (Explore va Plan’dan tashqari), git holati, belgilangan skill’lar. Olmaydi: **suhbat tarixi** — siz bilan nima kelishilgani, qaysi yo‘l rad etilgani. Shuning uchun topshiriq o‘zi yetarli bo‘lsin: maqsad, fayllar, cheklovlar va qaytariladigan format. [Simulyatsiya](#lab-subagent)
2. Subagentlar qaysi to‘rt holatda foydali va qachon zararli?
   = Foydali: mustaqil qismlar **parallel**; **shovqin**ni (keng qidiruv, uzun chiqish) asosiy kontekstdan ajratish; kodni qanday yozilganini ko‘rmagan **mustaqil reviewer**; **cheklangan asbobli** ijrochi. Zararli: qadamlar bir-biriga bog‘liq, bitta faylga hamma tegadi yoki vazifa kichik — kontekst uzatishda yo‘qoladi, token esa ko‘payadi.
3. O‘rnatilgan Explore va Plan nimasi bilan farq qiladi?
   = Asboblari bir xil — faqat o‘qish, tahrir yo‘q. **Explore** — kod bazasida tez qidirish va javob: “auth qayerda tekshiriladi?”. **Plan** — reja rejimidagi tadqiqot: o‘zgarish qayerga tegishini o‘rganib, rejaga material yig‘adi. Ikkalasi ham `CLAUDE.md` ni yuklamaydi, tez va arzon.
4. Subagent ta’rifining asosiy maydonlari qaysilar?
   = Majburiy: `name` va `description` (qachon delegatsiya qilish). Muhimlari: `tools` / `disallowedTools`, `model`, `permissionMode`, `maxTurns`, `skills`, `isolation: worktree`. Fayl tanasi — uning system prompt’i: roli, qadamlari, natija formati. Maydon nomidagi xato **jimgina** o‘tkaziladi — tekshirib qo‘ying.
5. Nega reviewer’ga faqat o‘qish asboblari beriladi va bu qanday majburlanadi?
   = Reviewer kodni o‘zgartira olsa, topganini “tuzatib” qo‘yadi: mustaqil baho yo‘qoladi va siz ko‘rmagan o‘zgarish paydo bo‘ladi. `tools: Read, Grep, Glob, Bash(git diff *)` bo‘lsa, `Edit` unga umuman **berilmaydi** — bu iltimos emas, harness cheklovi. Topilmani yozuvchi tuzatadi.
6. Fork oddiy subagentdan nimasi bilan farq qiladi?
   = Fork asosiy suhbatning **nusxasi**ni oladi: hamma kelishuv va o‘qilgan fayllar unda bor, topshiriq bir gap bo‘lsa ham yetadi; o‘rta va oxirgi natijalari asosiyga tushmaydi, prompt kesh ham ishlaydi. Oddiy subagent noldan boshlaydi: toza va mustaqil. Davomiy yon ish — fork, xolis tekshiruv — oddiy subagent.
7. Worktree qachon kerak va unda nimalar yo‘q bo‘ladi?
   = Ikki agent bir vaqtda **bir xil fayllarga** tegsa: har biriga alohida papka va branch. Unda gitignore’dagi narsalar yo‘q: `.env`, `node_modules`, build natijasi, lokal baza sozlamasi. Kichik fayllarni `.worktreeinclude` ko‘chiradi, bog‘liqliklar qayta o‘rnatiladi. Portlar va baza esa baribir umumiy — ularni ham ajrating.
8. Subagentlar, `/batch`, agent view va dinamik workflow’lardan qaysi birini qachon tanlaysiz?
   = **Subagent** — bitta sessiya ichidagi yon ish: qidiruv, review. **`/batch`** — bitta mexanik o‘zgarishni 5–30 bo‘lakka bo‘lib, har birini worktree’da bajarish. **Agent view** — bir nechta mustaqil vazifani fonda yuritib, o‘zingiz kuzatish. **Dinamik workflow** — o‘nlab agentni kod bilan boshqariladigan bosqichlarda. Oddiysidan boshlang.
:::

::: src
- [Claude Code: Create custom subagents](https://code.claude.com/docs/en/sub-agents)
- [Claude Code: Run agents in parallel](https://code.claude.com/docs/en/agents)
- [Claude Code: Run parallel sessions with worktrees](https://code.claude.com/docs/en/worktrees)
- [Claude Code: Orchestrate subagents at scale with dynamic workflows](https://code.claude.com/docs/en/workflows)
- [Claude Code: Best practices — know what subagents cost](https://code.claude.com/docs/en/best-practices)
:::
