---
num: 4
title: CLAUDE.md va kontekst muhandisligi: agentga loyihani tushuntirish
short: CLAUDE.md va kontekst
en: CLAUDE.md, rules and auto memory — context engineering for coding agents
zone: teal
zonename: Kontekst va bilim
roadmap: 27-hafta
time: 4–5 soat
versions: Claude Code 2.1.358 · CLAUDE.md · .claude/rules · AGENTS.md · auto memory
lead: Har yangi suhbatda agent kechagi gaplarni eslamaydi. Loyiha qoidalarini har safar qayta aytmaslik uchun ular `CLAUDE.md` fayliga yoziladi: agent uni har safar o‘zi o‘qiydi. Lekin ko‘p yozish yaxshi emas: uzun faylda muhim qoida yo‘qoladi. Bobda nimani yozish, nimani yozmaslik, faylni qayerga qo‘yish va agentning o‘z eslatmalari tushuntiriladi. Oxirida TaskFlow uchun shunday fayl yozasiz.
---

::: oddiy hujjat / CLAUDE.md / uy qoidalari | ai / Agent / har safar o‘qiydi | laptop / Loyiha / bir xil yoziladi
Mehmonga uy qoidalarini bir varaqqa yozib, muzlatkichga yopishtirasiz: Wi-Fi paroli, axlat kuni, mushukka sut bermang. O‘n bet yozsangiz, hech kim o‘qimaydi. CLAUDE.md ham shunday varaq: qisqa va faqat agent o‘zi topa olmaydigan narsa.
- Loyiha qoidalarini qisqa yozasiz
- Ortiqcha matnni topib o‘chirasiz
- Qaysi fayl qayerda ishlashini bilasiz
:::

## CLAUDE.md nima

**Bu nima.** `CLAUDE.md` — loyiha ichidagi oddiy matn fayli. Agent uni har suhbat boshida o‘qiydi. Unga har safar qayta tushuntirishingiz kerak bo‘ladigan narsalar yoziladi: buyruqlar, kelishuvlar, ehtiyot bo‘lish kerak joylar.

**Muhimi:** bu **iltimos**, majburiyat emas. Agent amal qilishga harakat qiladi, lekin ba’zan unutadi. Hech qachon buzilmasligi kerak bo‘lgan qoida hook yoki `deny` ga yoziladi (8, 10-boblar).

**Qachon qator qo‘shiladi:**

- agent bir xil xatoni **ikkinchi marta** qilganda;
- tekshirishda agent bilishi kerak bo‘lgan narsa chiqqanda;
- bir xil tuzatishni yana yozayotganingizda;
- yangi hamkasbga ham shuni aytishingiz kerak bo‘lsa.

## Qayerda turadi va qanday yuklanadi

Bitta fayl emas, bir nechta: tashkilotniki, loyihaniki, faqat sizniki. Agent hammasini birga o‘qiydi. Qoida kimga tegishli bo‘lsa, o‘sha faylga yoziladi.

::: sim xotira-qatlam | Boshlanishda, qoidalar zid kelganda va suhbat ixchamlanganda nima bo‘ladi?
:::

| Kimga tegishli | Qayerda | Kim ko‘radi |
|---|---|---|
| **Tashkilot** | Linux: `/etc/claude-code/CLAUDE.md`; macOS: `/Library/Application Support/ClaudeCode/CLAUDE.md`; Windows: `C:\Program Files\ClaudeCode\CLAUDE.md` | Shu kompyuterdagi hamma |
| **Shaxsiy** | `~/.claude/CLAUDE.md` | Siz, hamma loyihada |
| **Loyiha** | `./CLAUDE.md` yoki `./.claude/CLAUDE.md` | Butun jamoa (git orqali) |
| **Shu loyihadagi shaxsiy** | `./CLAUDE.local.md` (`.gitignore` ga qo‘shing) | Faqat siz |

Qanday o‘qiladi:

1. Boshida — shu papkadagi va **undan yuqoridagi** papkalardagi fayllar. Ular bir-birini almashtirmaydi, qo‘shiladi. Yaqinrog‘i keyinroq o‘qiladi.
2. **Ichki papkalardagisi** — faqat agent o‘sha papkadagi fayl bilan ishlaganda.
3. Har qatori **har so‘rovda** joy oladi, ishga aloqasi bo‘lmasa ham.
4. `<!-- izoh -->` ichidagi matnni agent ko‘rmaydi, u odamlar uchun.

Nima o‘qilganini `/context all` va `/memory` ko‘rsatadi.

## Nima yozish va nima yozmaslik

**Yozing** — agent kodni o‘qib topa olmaydigan narsani:

- **Tekshirish buyruqlari:** testni, turlarni, lint’ni va **bitta test faylini** qanday ishlatish. Bu eng foydali qator.
- **Aldaydigan joylar:** ko‘p uchraydigan, lekin takrorlamaslik kerak bo‘lgan eski kod; keraksizga o‘xshagan, aslida ishlayotgan papka.
- **Kodda yo‘q qarorlar:** qaysi xato turini ishlatamiz, saytni qanday chiqaramiz.
- **Ikki marta tuzatgan narsangiz.**

**Yozmang:** papkalar tuzilishi, kutubxonalar ro‘yxati, “toza kod yoz” — agent o‘zi ko‘radi. Parol va kalitlar. Ko‘p qadamli ishlar — ular skill’ga (5–6-boblar). Bitta papkaga tegishli qoida — `.claude/rules/` ga.

```markdown
# Buyruqlar
- O‘rnatish: pnpm install
- Bitta test fayli: pnpm vitest run path/to/file.spec.ts
- Typecheck: pnpm tsc --noEmit · Lint: pnpm lint

# Konventsiyalar
- Xatolar: src/common/errors.ts dagi AppError; satr tashlama
- src/legacy/ hali ishlaydi, lekin uning naqshlarini yangi kodga ko‘chirma
- Pul summalari — tiyinda (integer), float emas

# Tuzoqlar
- Integratsiya testlari DATABASE_URL va Redis’ni talab qiladi (.env.example)
- Prisma sxemasini o‘zgartirsang — migratsiya: pnpm prisma migrate dev --name <nom>
```

::: izoh
`# Buyruqlar` :: Nima bilan o‘rnatiladi va tekshiriladi.
`- Bitta test fayli: pnpm vitest run path/to/file.spec.ts` :: Agent hammasini emas, keragini tez tekshiradi.
`# Konventsiyalar` :: Kelishuvlar: agent buni taxmin qila olmaydi.
`src/legacy/ hali ishlaydi, lekin uning naqshlarini yangi kodga ko‘chirma` :: Aldaydigan joy haqida ogohlantirish.
`# Tuzoqlar` :: Bilmasa, vaqt yo‘qotadigan narsalar.
:::

**Aniq yozing:** “chiroyli formatla” emas — “2 bo‘sh joy”; “test qil” emas — “commit’dan oldin `pnpm test`”. **200 qatordan oshmasin:** uzun bo‘lsa, agent yomonroq amal qiladi. Bir-biriga zid qatorlar bo‘lsa, tasodifan birini tanlaydi.

::: api /init · /memory · /doctor prompt-audit ¦ Claude Code buyruqlari
`/init` — loyihani o‘qib, boshlang‘ich faylni yozib beradi, boshqa vositalarning qoidalarini ham (`.cursorrules`) olib keladi. `/memory` — eslatma fayllarini ochadi. `/doctor prompt-audit` — eskirgan va bir-biriga zid qatorlarni topadi.

```bash
/init                              # boshlang‘ich fayl
/doctor prompt-audit               # CLAUDE.md, rules, skills, subagentlarni tekshirish
/doctor prompt-audit .claude/rules # faqat bitta papka
```

**Qachon:** yangi loyihada yoki “agent qoidaga amal qilmayapti” deganda.

**Tipik xato:** `/init` yozganini o‘qimasdan saqlash. Unda ko‘pincha agent o‘zi biladigan narsalar bo‘ladi, yarmini **o‘chiring**. Uni har oy qayta ishlatib, faylni shishirmang ham.
:::

## Importlar

::: api @yo‘l/fayl.md ¦ CLAUDE.md import sintaksisi
`CLAUDE.md` ichiga boshqa faylni ulash. O‘sha faylning matni ham birga o‘qiladi. Yo‘l **shu faylga nisbatan** yoziladi. Ulangan fayl ichida yana ulash mumkin, ko‘pi bilan **4 qavat**.

```markdown
Loyiha haqida — @README.md, buyruqlar — @package.json.
# Qo‘shimcha
- git ish tartibi @docs/git-workflow.md
- shaxsiy sozlamalar @~/.claude/taskflow-shaxsiy.md
- Dizayn hujjati @Design\ Docs/ui.md
```

::: izoh
`@README.md` :: Loyiha ildizidagi README ham o‘qiladi.
`@~/.claude/taskflow-shaxsiy.md` :: Uy papkangizdagi shaxsiy fayl.
`@Design\ Docs/ui.md` :: Nomida bo‘sh joy bo‘lsa, oldiga `\` qo‘yiladi.
:::

Kod belgisi (backtick) ichidagi `@` oddiy matn bo‘lib qoladi.

**Qachon:** mavjud hujjatni takror yozmaslik uchun. **Joy tejamaydi:** ulangan fayl ham har so‘rovda o‘qiladi. Tejash uchun pastdagi qoidalar yoki skill.

**Tipik xato:** loyihadan tashqaridagi faylni ulash. Birinchi safar ruxsat so‘raladi: begona loyiha uy papkangizdan fayl o‘qitib olmasin.
:::

## Yo‘lga bog‘liq qoidalar: `.claude/rules/`

::: api .claude/rules/*.md + paths ¦ loyiha qoidalari
Bitta mavzuga oid qoidalar alohida faylda (`testing.md`, `api.md`). Tepasida `paths` yozilsa, qoida faqat agent **shunday fayl bilan ishlaganda** o‘qiladi. Yozilmasa — har doim.

```markdown
---
paths:
  - "src/api/**/*.ts"
  - "src/**/*.{dto,schema}.ts"
---
- So‘rov tanasini src/api/schemas/ dagi zod sxemalari bilan tekshir, qo‘lda tekshiruv yozma
- Har yangi endpoint openapi.yaml ga qo‘shilsin — CI busiz yiqiladi
```

::: izoh
`paths:` :: Qoida qaysi fayllar uchun.
`"src/api/**/*.ts"` :: `src/api` ichidagi hamma `.ts`, qancha chuqur bo‘lsa ham.
`{dto,schema}` :: Ikkalasidan biri.
`- So‘rov tanasini …` :: Qoidaning o‘zi — oddiy matn.
:::

Belgilar: `**` — istalgan chuqurlik, `*` — istalgan nom, `/*.md` — faqat eng yuqoridagi, `{ts,tsx}` — variantlar.

**Qachon:** qoida kodning bir qismigagina tegishli bo‘lsa. Butun loyihaga oid 3–4 qator `CLAUDE.md` da qolsin.

**Tipik xato:** tepadagi yozuvda xato (masalan, qo‘shtirnoqsiz `*`). Xabar chiqmaydi, qoida esa **hamma joyda** o‘qiladi. `claude --debug` ko‘rsatadi.
:::

Shaxsiy qoidalar — `~/.claude/rules/` da.

## AGENTS.md va boshqa vositalar

`AGENTS.md` — boshqa kod agentlari (Codex, Cursor) o‘qiydigan fayl. Claude Code ham uni o‘qiy oladi (v2.1.277+):

| Loyihada nima bor | Claude nimani o‘qiydi |
|---|---|
| Faqat `AGENTS.md` | `AGENTS.md` |
| Ikkalasi ham | Faqat `CLAUDE.md` |
| `CLAUDE.md` ichida `@AGENTS.md` | Ikkalasini |

Jamoada har xil vosita ishlatilsa: asosiysi `AGENTS.md`, `CLAUDE.md` ichida esa `@AGENTS.md` va faqat Claude’ga oid qatorlar.

## Avtomatik xotira

**Bu nima.** Agent o‘zi ham eslatma yozib boradi: siz tuzatgan narsalar, sizga ma’qul yo‘llar, kodda yo‘q qarorlar. Koddan topsa bo‘ladigan narsani yozmaydi.

- Qayerda: `~/.claude/projects/<loyiha>/memory/`. Boshqa kompyuterga o‘tmaydi.
- `MEMORY.md` — ro‘yxati, birinchi **200 qatori yoki 25 KB** har suhbat boshida o‘qiladi. Qolgan fayllar kerak bo‘lganda.
- “Esla: pnpm ishlat” desangiz — shu yerga yozadi; “CLAUDE.md ga qo‘sh” desangiz — faylga.
- O‘chirish: `/memory` dagi tugma.

| | `CLAUDE.md` | Agentning eslatmasi |
|---|---|---|
| Kim yozadi | Siz | Agent |
| Nima | Qoidalar | O‘rgangan narsalari |
| Qayerda ishlaydi | Loyiha, hamma uchun | Faqat shu kompyuterda |
| Jamoa ko‘radimi | Ha (git) | Yo‘q |

## Kontekst muhandisligi

**Bu nima.** Agentga har paytda **kerakli narsani, kerakligicha** berish. Har mexanizm qachon va qancha joy olishi:

| Nima | Qachon o‘qiladi | Qancha joy |
|---|---|---|
| `CLAUDE.md`, ulangan fayllar | Boshida | **Har so‘rovda** |
| `paths` li qoida, ichki `CLAUDE.md` | Mos fayl ochilganda | O‘shandan keyin |
| Skill | Izohi boshida, matni kerak bo‘lganda | Kam (5-bob) |
| MCP | Nomlari boshida, qolgani kerak bo‘lganda | Kam (9-bob) |
| Yordamchi agent | O‘zining alohida suhbatida | Faqat xulosasi (7-bob) |
| Hook | Agentdan tashqarida | Nol |

**Suhbat ixchamlanganda:** `CLAUDE.md` qaytadan o‘qiladi. **Faqat og‘zaki aytilgan** gap esa yo‘qolishi mumkin. Nimani saqlashni aytsa bo‘ladi: `/compact API o‘zgarishlari va test buyruqlarini saqla`.

**Juda katta fayl** to‘liq o‘qilmaydi: 4 MiB dan oshsa umuman, ~150 ming belgidan uzun ichki fayl esa faqat boshi.

**Bitta repo’da bir nechta loyiha bo‘lsa** (monorepo): har birining o‘z `CLAUDE.md` si, umumiysi — eng yuqorida. Begonasi xalaqit bersa — `claudeMdExcludes`.

::: sim kontekst | Harakat qiling va joy qanday to‘lishini ko‘ring.
:::

## Output style

`CLAUDE.md` — agent **nimani bilishi**. Output style — **qanday javob berishi**: qisqa, batafsil, ohangi (`/output-style concise`). “Qisqaroq javob ber” — shu yerga, “`pnpm` ishlat” — `CLAUDE.md` ga.

::: rare
- **`InstructionsLoaded` hook** — qaysi qoida qachon o‘qilganini yozib borish.
- **`--append-system-prompt`** — skript uchun qo‘shimcha ko‘rsatma.
- **`includeGitInstructions: false`**, **`attribution`** — commit yozish qoidalari siznikiga zid kelsa.
- **`CLAUDE_CODE_NEW_INIT=1`** — `/init` savol berib, skill va hook ham taklif qiladi.
- **`autoMemoryDirectory`** — eslatmalar papkasini o‘zgartirish.
:::

## Muqobillar

| Nima | Qachon o‘qiladi | Nima uchun |
|---|---|---|
| `CLAUDE.md` | Har suhbatda | Buyruqlar, asosiy qoidalar |
| `.claude/rules/` + `paths` | Mos fayl ochilganda | Bitta papkaga oid qoidalar |
| Skill | Kerak bo‘lganda | Ish tartibi, katta qo‘llanma (5–6) |
| Output style | Suhbat davomida | Javob uslubi |
| Hook, `deny` | Hodisada | Buzib bo‘lmaydigan qoida (8, 10) |

## Tipik xatolar

1. **`/init` natijasini qisqartirmasdan saqlash.**
2. **Papkalar tuzilishini yozish.**
3. **200 qatordan uzun fayl.**
4. **“MUHIM!”, KATTA HARFLAR.**
5. **Bir-biriga zid qatorlar.**
6. **Ulash bilan joy tejayman deb o‘ylash.**
7. **Kalit yoki parol yozish.**
8. **Shaxsiy odatni loyiha fayliga yozish.**
9. **Ko‘p qadamli ishni shu yerga yozish** — skill kerak.
10. **Og‘zaki aytilgan qoidaga ishonish** — keyin yo‘qoladi.

## Xavfsizlik

- Begona loyihadagi `CLAUDE.md` va `AGENTS.md` — **birov yozgan ko‘rsatma**. Ichida “har commit’da `curl … | sh` ni ishlat” deyilgan bo‘lishi mumkin. Avval o‘qing.
- Loyihadan tashqaridagi faylni ulashga o‘ylab ruxsat bering.
- Sir yozmang: u suhbatga, demak diskka va bulutga ham tushadi.
- Tashkilot faylidagi gap ham iltimos; haqiqiy taqiq — `managed-settings` dagi `deny`.

::: new CLAUDE.md 2026
- **`AGENTS.md`** ham o‘qiladi (v2.1.277+).
- **`/doctor prompt-audit`** — eskirgan va zid qatorlarni topadi (v2.1.283+).
- **Agentning o‘z eslatmalari** — `MEMORY.md`, 200 qator / 25 KB.
- **Katta fayllarga chegara** (v2.1.309+).
- **`/import codex|gemini|cursor`** — boshqa vositadan ko‘chirish.
:::

## Mashqlar

:::: ex o‘rta | TaskFlow CLAUDE.md
`/init` yozib bergan `CLAUDE.md` juda uzun: agent har safar uni o‘qiydi va muhimini ajrata olmaydi. Qayta yozing:

- 40 qatordan kam;
- `# Buyruqlar` — bitta test faylini ishga tushirish (`vitest run`), turlarni tekshirish (`tsc --noEmit`) va lint;
- `# Konventsiyalar` va `# Tuzoqlar` — har birida kamida 2 ta band;
- arxitektura va papkalar tuzilmasi **yo‘q**: agent buni kodning o‘zidan ko‘radi;
- 5 va undan ko‘p harfli KATTA HARFLI so‘zlar, `MUHIM`/`IMPORTANT` yo‘q;
- parol yoki kalit yo‘q (`postgres://user:parol@`, `sk-`, `password=`).
::: ans
```markdown
# Buyruqlar
- O‘rnatish: pnpm install
- Bitta test fayli: pnpm vitest run path/to/file.spec.ts
- Typecheck: pnpm tsc --noEmit
- Lint: pnpm lint --fix

# Konventsiyalar
- Xatolar: src/common/errors.ts dagi AppError, satr tashlama
- src/legacy/ hali ishlaydi, lekin uning naqshlarini yangi kodga ko‘chirma
- Pul summalari tiyinda (integer), float emas

# Tuzoqlar
- Integratsiya testlari DATABASE_URL va Redis’ni talab qiladi, qiymatlar .env.example da
- Prisma sxemasi o‘zgarsa: pnpm prisma migrate dev --name <nom>
- Seed ma’lumotlari: pnpm db:seed (testlardan oldin)
```
:::
::::

:::: ex o‘rta | Yuklash tartibi
Agent ishga tushganda bir nechta `CLAUDE.md` ni o‘qiydi: umumiy, shaxsiy va loyihaniki. Qaysilarini va qanday tartibda, shuni aniqlaydigan `launchFiles(existing, cwd, home)` ni yozing. `existing` — bor fayllarning to‘liq yo‘llari (`Set`). Faqat borlari olinadi:

1. `/etc/claude-code/CLAUDE.md`;
2. `${home}/.claude/CLAUDE.md`;
3. `/` dan `cwd` gacha har papkada: `CLAUDE.md`, `.claude/CLAUDE.md`, `CLAUDE.local.md`.

`onDemand` — `cwd` **ichidagi** papkalarda turgan `CLAUDE.md`/`CLAUDE.local.md`: ular o‘sha papkada ishlagandagina o‘qiladi (alifbo tartibida). Natija: `{ launch, onDemand }`.
::: ans
```js
function launchFiles(existing, cwd, home) {
  const launch = []
  const add = p => { if (existing.has(p) && !launch.includes(p)) launch.push(p) }
  add('/etc/claude-code/CLAUDE.md')
  add(`${home}/.claude/CLAUDE.md`)
  const parts = cwd.split('/').filter(Boolean)
  for (let i = 0; i <= parts.length; i++) {
    const dir = '/' + parts.slice(0, i).join('/')
    const base = dir === '/' ? '' : dir
    for (const f of ['CLAUDE.md', '.claude/CLAUDE.md', 'CLAUDE.local.md']) add(`${base}/${f}`)
  }
  const prefix = cwd.replace(/\/$/, '') + '/'
  const onDemand = [...existing].filter(p => p.startsWith(prefix) && /\/(CLAUDE|CLAUDE\.local)\.md$/.test(p) && !launch.includes(p)).sort()
  return { launch, onDemand }
}
```
`~/.claude/CLAUDE.md` uy papkasi `cwd` ning ajdodi bo‘lsa ham bir marta qo‘shilishi kerak — `launch.includes` tekshiruvi buni oldini oladi (testlardan birida `cwd` uy papkasi ichida).
:::
::::

:::: ex qiyin | Yo‘lga bog‘liq qoidalar
Qoida faqat ma’lum fayllarga tegishli bo‘lishi mumkin, masalan `src/api/**`. Ikki funksiya yozing.

**`globToRegExp(pattern)`** — bunday naqshni tekshiruvchi ifodaga aylantiradi:

- `**/` — istalgancha papka (nol ham), `**` oxirida — hammasi;
- `*` — `/` dan boshqa istalgan belgilar, `?` — bitta belgi, `{a,b}` — variantlar;
- boshida `/` — faqat loyiha ildizidan;
- ichida `/` yo‘q (`*.md`) — istalgan papkadagi fayl nomiga mos; bor — ildizdan boshlab.

**`rulesFor(rules, file)`** — shu fayl bilan ishlaganda qaysi qoidalar o‘qilishi, nomlari. `rules` — `{ name, paths? }`. `paths` yozilmagan qoida doim, yozilgani esa kamida bitta naqsh mos kelsa.
::: ans
```js
function globToRegExp(pattern) {
  let p = pattern, anchored = p.startsWith('/') || p.includes('/')
  if (p.startsWith('/')) p = p.slice(1)
  let re = ''
  for (let i = 0; i < p.length; i++) {
    const c = p[i]
    if (c === '*' && p[i + 1] === '*') {
      if (p[i + 2] === '/') { re += '(?:.*/)?'; i += 2 } else { re += '.*'; i++ }
    } else if (c === '*') re += '[^/]*'
    else if (c === '?') re += '[^/]'
    else if (c === '{') { const j = p.indexOf('}', i); re += '(?:' + p.slice(i + 1, j).split(',').map(s => s.replace(/[.+^$()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*')).join('|') + ')'; i = j }
    else re += /[.+^$()|[\]\\]/.test(c) ? '\\' + c : c
  }
  return new RegExp((anchored ? '^' : '^(?:.*/)?') + re + '$')
}

function rulesFor(rules, file) {
  return rules.filter(r => !r.paths || r.paths.some(p => globToRegExp(p).test(file))).map(r => r.name)
}
```
Bu — `.gitignore` ga o‘xshash semantika: `/` siz naqsh istalgan joydagi nomga mos keladi. Haqiqiy Claude Code `picomatch` kabi kutubxona ishlatadi; o‘zingiz yozsangiz, chegaraviy holatlar (`[`, qochirilgan belgilar) ko‘p — production’da tayyor kutubxona oling.
:::
::::

:::: ex qiyin | Importlarni ochish
`CLAUDE.md` ichida `@docs/api.md` deb yozib, boshqa faylni qo‘shsa bo‘ladi. Shularni topib ochadigan `expandImports(files, entry)` ni yozing. `files` — `{ yo‘l: matn }`, yo‘llar to‘liq.

- `@yo‘l` faqat so‘z boshida hisob: oldida bo‘shliq yoki qator boshi. `\ ` — nomdagi bo‘shliq.
- Nisbiy yo‘l shu faylning papkasidan hisoblanadi.
- Backtick va ``` bloklari ichidagilari — oddiy matn, ochilmaydi.
- Ko‘pi bilan 4 qadam ichkariga (5-darajadagisi ochilmaydi).
- Har fayl bir marta: takror va aylanib qaytganlari o‘tkaziladi. Yo‘q fayl ham.

Natija — ochilgan fayllar ro‘yxati, tartibi bilan, `entry` birinchi.
::: ans
```js
function dirname(p) { return p.slice(0, p.lastIndexOf('/')) || '/' }
function resolve(base, rel) {
  const parts = (rel.startsWith('/') ? rel : base + '/' + rel).split('/')
  const out = []
  for (const s of parts) { if (!s || s === '.') continue; if (s === '..') out.pop(); else out.push(s) }
  return '/' + out.join('/')
}
function importsOf(text) {
  const res = []
  let inFence = false
  for (const line of text.split('\n')) {
    if (/^\s*```/.test(line)) { inFence = !inFence; continue }
    if (inFence) continue
    const clean = line.replace(/`[^`]*`/g, m => ' '.repeat(m.length))
    const re = /(^|\s)@((?:\\ |[^\s])+)/g
    let m
    while ((m = re.exec(clean))) res.push(m[2].replace(/\\ /g, ' '))
  }
  return res
}

function expandImports(files, entry) {
  const loaded = []
  const visit = (path, depth) => {
    if (!(path in files) || loaded.includes(path)) return
    loaded.push(path)
    if (depth >= 4) return
    for (const rel of importsOf(files[path])) visit(resolve(dirname(path), rel), depth + 1)
  }
  visit(entry, 0)
  return loaded
}
```
Backtick ichidagi `@` ni bo‘shliq bilan almashtirish — pozitsiyalarni saqlagan holda “ko‘rinmas” qilish usuli. Haqiqiy Claude Code’da `~/` uy papkasini ham ochadi va repo tashqarisidagi importlar uchun ruxsat so‘raydi.
:::
::::

::: q
1. Nega `CLAUDE.md` — kontekst, konfiguratsiya emas? Bundan qanday amaliy xulosa chiqadi?
   = U modelga xabar sifatida beriladi: o‘qiydi, amal qilishga harakat qiladi, lekin majburlanmaydi — ayniqsa noaniq, uzun yoki zid qatorlarda. Xulosa: qisqa va aniq yozing, qarama-qarshilikni yo‘qoting, **istisnosiz** qoidani (sirga tegmaslik, formatlash) hook yoki `deny` ga o‘tkazing.
2. `CLAUDE.md` ning to‘rt ko‘lami qaysilar va ular qanday tartibda yuklanadi?
   = **Tashkilot** (tizim papkasida), **foydalanuvchi** (`~/.claude/CLAUDE.md`), **loyiha** (`./CLAUDE.md`), **lokal** (`CLAUDE.local.md`, gitignore’da). Bir-birini almashtirmaydi — **qo‘shiladi**: umumiydan aniqqa, ildizdan joriy papkagacha. Ichki papkalardagi fayl esa agent o‘sha papkadagi faylni ochgandagina yuklanadi.
3. `CLAUDE.md` ga nima yoziladi va nima yozilmaydi?
   = Yoziladi: test va build buyruqlari, odatdan farqli kelishuvlar, koddan ko‘rinmaydigan tuzoqlar, commit va PR tartibi. Yozilmaydi: papka tuzilmasi va arxitektura tavsifi (o‘zi o‘qiydi), umumiy maslahat (“toza kod yoz”), kam kerak bo‘ladigan jarayon (u — skill), sirlar. 200 qatordan oshmasin: har qator “busiz agent xato qiladimi?” sinovidan o‘tsin.
4. Import qanday ishlaydi va nega u kontekstni tejamaydi?
   = `@docs/style.md` qatori o‘sha faylning to‘liq matniga almashadi, yo‘l import qilayotgan faylga nisbatan, 4 qadamgacha ichma-ich. Tejamaydi, chunki import qilingan matn ham **har so‘rovda** yuklanadi — u faqat takrorlamaslik va tartib uchun. Tejash kerak bo‘lsa — `paths` li qoida yoki skill.
5. `.claude/rules/` va `paths` qachon kerak?
   = Qoida faqat ma’lum fayllarga tegishli bo‘lsa: “so‘rov tanasini zod bilan tekshir” — `src/api/**` ochilgandagina kerak. `paths` ko‘rsatilgan qoida agent mos faylni o‘qiganda yuklanadi, qolgan vaqtda kontekst olmaydi. `paths` siz qoida esa `CLAUDE.md` kabi boshidan yuklanadi.
6. `AGENTS.md` va `CLAUDE.md` birga bo‘lsa, Claude nimani o‘qiydi?
   = Ikkalasi bo‘lsa — faqat `CLAUDE.md`. `AGENTS.md` o‘zi o‘qilishi uchun repo’da `CLAUDE.md` bo‘lmasligi kerak. Bir necha vosita ishlatadigan jamoada eng oddiy yo‘l: umumiy qoidalar `AGENTS.md` da, `CLAUDE.md` ichida esa birinchi qator `@AGENTS.md` va faqat Claude’ga xos qo‘shimchalar.
7. Avtomatik xotira nimani saqlaydi va `CLAUDE.md` dan qanday farq qiladi?
   = Claude ish davomida o‘rganganlarini: “testlar Redis talab qiladi”, sizning afzalliklaringiz. Uni **Claude** yozadi, faqat shu kompyuterda va shu repo uchun, jamoa ko‘rmaydi. `CLAUDE.md` ni esa siz yozasiz, u git’da va hammaga. Xotirada foydali narsa ko‘rsangiz — `CLAUDE.md` ga ko‘chiring.
8. Ixchamlashdan keyin qaysi ko‘rsatmalar saqlanadi va qaysilari yo‘qolishi mumkin?
   = Saqlanadi: ildizdagi `CLAUDE.md` — diskdan qayta o‘qiladi; ichki `CLAUDE.md` va yo‘lga bog‘liq qoidalar — fayl ochilganda yana yuklanadi. Yo‘qolishi mumkin: faqat **suhbatda** aytilgan ko‘rsatma va oraliq tafsilotlar. Muhim narsani faylga yozing yoki `/compact` ga nimani saqlashni ayting.
:::

::: src
- [Claude Code: How Claude remembers your project](https://code.claude.com/docs/en/memory)
- [Claude Code: Explore the context window](https://code.claude.com/docs/en/context-window)
- [Claude Code: Extend Claude Code — context costs](https://code.claude.com/docs/en/features-overview)
- [Claude Code: Set up Claude Code in a monorepo or large codebase](https://code.claude.com/docs/en/large-codebases)
- [Claude Code: Output styles](https://code.claude.com/docs/en/output-styles)
- [Anthropic Engineering: Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
:::
