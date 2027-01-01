---
num: 5
title: Agent Skills: jamoa tajribasini qayta ishlatiladigan papkaga aylantirish
short: Agent Skills
en: Agent Skills — packaging procedures and knowledge for agents
zone: teal
zonename: Kontekst va bilim
roadmap: 27-hafta
time: 4–5 soat
versions: Agent Skills (ochiq standart) · Claude Code 2.1.358 · Skills API
lead: Kuchli model dasturlashni yaxshi biladi, lekin **sizning jamoangizda** yangi versiya qanday chiqarilishini yoki baza qanday o‘zgartirilishini bilmaydi. Hammasini `CLAUDE.md` ga yozsangiz, u shishib ketadi. **Skill** — bitta ishni qanday qilishni tushuntiradigan papka: agent uni faqat kerak bo‘lganda ochadi. Bobda skill qanday tuzilgani, qachon ochilishi va kim chaqirishi tushuntiriladi, keyingi bobda esa yaxshisini yozishni o‘rganasiz.
---

::: oddiy hujjat / Retsept / bir ish uchun | ai / Agent / kerakda ochadi | konveyer / Ish / bir xil bajariladi
Oshpaz hamma retseptni yodlamaydi, ular kitobda turadi: tort kerak bo‘lsa, o‘sha betni ochadi. Skill — agent uchun bitta retsept. Hammasi birdan stolda yotmaydi, kerak bo‘lganda ochiladi.
- Jamoangiz tajribasini retseptga aylantirasiz
- Qachon ochilishini boshqarasiz
- CLAUDE.md va skill farqini bilasiz
:::

## Skill nima

**Bu nima.** Skill — ichida `SKILL.md` fayli bor papka. Unda bitta ish yoki bilim yozilgan: “bazani shunday o‘zgartiramiz”, “xatolar shu ko‘rinishda qaytadi”. Yoniga skript va namunalar ham qo‘ysa bo‘ladi:

```text
.claude/skills/
└── db-migration/
    ├── SKILL.md              # majburiy: frontmatter + ko‘rsatmalar
    ├── references/
    │   └── naming.md         # kerak bo‘lganda o‘qiladi
    ├── scripts/
    │   └── check-migration.sh # bajariladi, kontekstga yuklanmaydi
    └── assets/
        └── template.sql      # shablon
```

::: izoh
`SKILL.md` :: Asosiy fayl: nomi, qachon kerakligi va qanday qilinishi. Shu shart.
`references/` :: Batafsil ma’lumot. Agent kerak bo‘lsagina o‘qiydi.
`scripts/` :: Tayyor skriptlar. O‘qilmaydi, ishlatiladi.
`assets/` :: Namuna va shablonlar.
:::

Ikki xil bo‘ladi:

| Turi | Nima beradi | Misol | Kim ochadi |
|---|---|---|---|
| **Bilim** | Qoidalar va uslub | API uslubi, xato ko‘rinishi | Odatda agentning o‘zi |
| **Ish tartibi** | Aniq ishni bajarish | `/release`, `/deploy`, `/fix-issue 123` | Odatda siz |

**Qachon kerak:** bir xil ko‘rsatmani uchinchi marta yozayapsiz; ish tartibi faqat bitta odamning boshida; katta qo‘llanma faqat ba’zan kerak.

## Bosqichma-bosqich yuklanish

Agentning xotirasi cheklangan, shuning uchun skill birdan o‘qilmaydi. Avval faqat nomi ko‘rinadi, kerak bo‘lsa matni, undan keyin yordamchi fayllari ochiladi. Yuzta skill ham deyarli joy olmaydi.

::: sim skill-yuklash | Bitta so‘rovda qancha joy band bo‘ladi? Izohi noaniq bo‘lgan holatni ham ko‘ring.
:::

| Bosqich | Qachon o‘qiladi | Qancha joy |
|---|---|---|
| 1. **Nomi va izohi** | Har suhbat boshida | ~100 token |
| 2. **`SKILL.md` matni** | Skill ochilganda | 5 000 tokendan, 500 qatordan oshmasin |
| 3. **Qo‘shimcha fayllar** | Agent kerak deb topsa | O‘qilmaguncha — nol. Skript **ishlatiladi**, matni o‘qilmaydi |

Shuning uchun o‘nlab skill bo‘lsa ham joy to‘lmaydi. Lekin izohlar ro‘yxatiga ham chegara bor: juda ko‘p bo‘lsa, kam ishlatiladiganlarining izohi tushib qoladi. Izohning eng muhim qismini **boshiga** yozing.

## SKILL.md

::: api SKILL.md ¦ Agent Skills standarti
Tepada `---` orasida nomi, izohi va sozlamalari, pastida oddiy matn — nima qilish kerakligi. Bu ochiq kelishuv (agentskills.io), bir nechta AI vositasi tushunadi.

```markdown
---
name: db-migration
description: TaskFlow uchun Prisma migratsiyasini yaratadi va tekshiradi — nomlash, orqaga qaytarish,
  katta jadvallarda qulfsiz o‘zgarish. Sxema o‘zgarganda, yangi ustun yoki indeks qo‘shilganda ishlat.
license: Proprietary
metadata:
  owner: platform-team
  version: "1.2"
---
# Migratsiya
1. Nomlash qoidalari: [references/naming.md](references/naming.md)
2. `pnpm prisma migrate dev --name <nom> --create-only`
3. Tekshiruv: `bash scripts/check-migration.sh` — xato bo‘lsa tuzat va takrorla
4. Katta jadvalda (1M+ qator) indeks — `CREATE INDEX CONCURRENTLY`, alohida migratsiyada
```

::: izoh
`name: db-migration` :: Nomi. Papka nomi bilan bir xil bo‘lishi shart.
`description: TaskFlow uchun Prisma migratsiyasini yaratadi va tekshiradi` :: Nima qiladi.
`Sxema o‘zgarganda, yangi ustun yoki indeks qo‘shilganda ishlat.` :: **Qachon** ishlatiladi. Agent shunga qarab ochadi.
`[references/naming.md](references/naming.md)` :: Batafsili boshqa faylda, kerak bo‘lsa o‘qiydi.
`bash scripts/check-migration.sh` :: Tayyor tekshiruvchi skript.
:::

| Maydon | Shartmi | Qoidasi |
|---|---|---|
| `name` | Ha | 64 belgigacha, faqat `a-z`, `0-9`, `-`; **papka nomiga teng** |
| `description` | Ha | 1 024 belgigacha: nima qiladi **va qachon** ishlatiladi |
| `license` | Yo‘q | Litsenziyasi |
| `compatibility` | Yo‘q | Nima talab qilinadi (500 belgigacha) |
| `metadata` | Yo‘q | Qo‘shimcha ma’lumot: egasi, versiyasi |
| `allowed-tools` | Yo‘q | So‘ramasdan ishlatsa bo‘ladigan asboblar |

Claude ilovalari va API’da nomda `anthropic` va `claude` so‘zlari ishlatilmaydi.

**Kerak emas:** har suhbatda kerak bo‘ladigan 2–3 qatorga (`CLAUDE.md`) va buzib bo‘lmaydigan qoidaga (hook).

**Tipik xato:** tepadagi yozuvda xato bor yoki u birinchi qatordan boshlanmagan. Xabar chiqmaydi: `/nom` bilan ishlaydi, lekin agent o‘zi topa olmaydi.
:::

**Claude Code’dagi qo‘shimcha sozlamalar:**

| Maydon | Nima qiladi |
|---|---|
| `when_to_use` | Qachon kerakligi haqida qo‘shimcha |
| `argument-hint`, `arguments` | `/nom` dan keyin nima yozilishi (`$issue`) |
| `disable-model-invocation: true` | Agent o‘zi ochmaydi, faqat siz `/nom` bilan |
| `user-invocable: false` | `/` ro‘yxatida ko‘rinmaydi, faqat agent ishlatadi |
| `allowed-tools`, `disallowed-tools` | Shu paytda ruxsat etilgan va olib tashlangan asboblar |
| `model`, `effort` | Qaysi model va qancha o‘ylash |
| `context: fork`, `agent`, `background` | Alohida yordamchi agentda bajarish (7-bob) |
| `hooks` | Shu paytdagi hook’lar (8-bob) |
| `paths` | Faqat mos fayllar bilan ishlaganda |
| `shell` | Buyruqlar qaysi terminalda ishlashi |

## Qayerda yashaydi

Skill — oddiy papka. Uni qayerga qo‘ysangiz, kim ishlata olishi shunga bog‘liq.

| Kimga | Qayerda | Kim ishlatadi |
|---|---|---|
| **Tashkilot** | Umumiy sozlama orqali | Hamma xodim |
| **Shaxsiy** | `~/.claude/skills/<nom>/SKILL.md` | Siz, hamma loyihada |
| **Loyiha** | `.claude/skills/<nom>/SKILL.md` | Jamoa (git) |
| **Ichki papka** | `apps/web/.claude/skills/…` | O‘sha papkada ishlaganda |
| **Plugin** | `<plugin>/skills/<nom>/SKILL.md` | `/plugin-nomi:skill-nomi` (11-bob) |
| **claude.ai hisobi** | Hisobingizga yuklangan | Bulut va terminalda ham paydo bo‘ladi |

Nomlari bir xil bo‘lsa: tashkilotniki > shaxsiy > loyihaniki. Yangi skill ko‘rinmasa — `/reload-skills`. Eski `.claude/commands/*.md` ham ishlaydi, lekin yangisiga skill yozing.

## Kim chaqiradi

Ba’zi skill’ni agent o‘zi kerak deb topib ochadi, ba’zisini faqat siz aytganda ochgani ma’qul. Masalan, saytni yangilash ishini u o‘zi boshlab yubormasin.

| Sozlama | Agent o‘zi ochadimi | Siz `/nom` bilan | Izohi joy oladimi |
|---|---|---|---|
| Odatiy | Ha | Ha | Ha |
| `disable-model-invocation: true` | Yo‘q | Ha | Yo‘q |
| `user-invocable: false` | Ha | Yo‘q | Ha |

Agent so‘rovingizni izohlar bilan solishtirib tanlaydi. Izoh noaniq bo‘lsa, noto‘g‘risi ochiladi yoki keraklisi ochilmaydi. Aniq kerak bo‘lsa — `/nom` deb yozing.

**Biror narsani o‘zgartiradigan ishlarga** (`/deploy`, `/release`) doim `disable-model-invocation: true`: agent o‘zicha saytni chiqarib yubormasin. Birov yozgan skill’ni o‘chirib yoki cheklab qo‘yish — `settings.json` dagi `skillOverrides`.

## Skill hayot sikli

Ochilgandan keyin nima bo‘ladi: matn qancha turadi, ruxsat qachon tugaydi, suhbat qisqarganda nima qoladi.

1. Ochilganda matni suhbatga qo‘shiladi va oxirigacha qoladi, fayl qayta o‘qilmaydi.
2. `allowed-tools` ruxsati keyingi xabaringizgacha amal qiladi.
3. Suhbat ixchamlangandan keyin har skill’ning faqat **birinchi 5 000 tokeni** qaytadi, hammasiga birga 25 000. Eskilari tushib qolishi mumkin.

Shuning uchun eng muhim gapni `SKILL.md` ning **boshiga** yozing. Uzoq suhbatda agent unga amal qilmay qo‘ysa, qaytadan oching.

## Boshqa joylarda

Skill Claude Code’dan tashqarida ham ishlaydi:

| Qayerda | Qanday | Eslatma |
|---|---|---|
| **claude.ai** | Zip qilib yuklaysiz (Pro va yuqori) | Tayyorlari bor: `pptx`, `xlsx`, `docx`, `pdf` |
| **Claude API** | `/v1/skills` orqali yuklab, `container.skills` da ko‘rsatasiz | Yopiq muhit: internet yo‘q, paket o‘rnatib bo‘lmaydi |
| **Agent SDK, Managed Agents** | Sozlamada ro‘yxat | 13-bob |
| **Boshqa vositalar** | Shu kelishuvni tushunadiganlar | Faqat umumiy maydonlar ishlaydi |

Ular o‘rtasida **o‘zi ko‘chmaydi**, har biriga alohida yuklanadi.

## O‘rnatilgan skill’lar

Claude Code bir nechta tayyor skill bilan keladi. Eng keraklilari:

| Skill | Nima qiladi |
|---|---|
| `/code-review` | Kodni yangi ko‘z bilan tekshiradi |
| `/verify`, `/run` | Ishga tushirib, chindan ishlashini ko‘radi |
| `/batch` | Katta ishni bo‘lib bajaradi |
| `/loop` | Bitta ishni takrorlab turadi |
| `/simplify` | Kodni soddalashtiradi |
| `/debug` | Xato sababini qidiradi |

Ularning matnini ochib o‘qing: yaxshi skill qanday yozilishini ko‘rishning eng oson yo‘li shu.

::: rare
- **`` !`buyruq` ``** — buyruq skill ochilishidan **oldin** ishlaydi, natijasi matnga qo‘yiladi (6-bob).
- **`${CLAUDE_SKILL_DIR}`** — skill papkasining yo‘li.
- **`/skill-doctor`** — har skill qancha joy olishi va qanchalik ishlatilishi.
- **`skillListingBudgetFraction`**, **`skillListingMaxDescChars`** — izohlar ro‘yxati chegarasi.
- **claude.ai’dagi skill’lar** `~/.claude/skills/synced/` ga tushadi.
:::

## Muqobillar

| Nima | Skill’dan farqi |
|---|---|
| **`CLAUDE.md`** | Har suhbatda to‘liq o‘qiladi |
| **Yordamchi agent** | Alohida suhbatda ishlaydigan ijrochi; skill esa bilim beradi. Birga ishlatiladi |
| **MCP** | Boshqa tizimga **ulaydi**; skill undan **qanday foydalanishni** o‘rgatadi |
| **Hook** | Dasturning o‘zi bajaradi; skill’ni esa model o‘qib, tushunib bajaradi |
| **`.claude/commands/`** | Eski ko‘rinishi |

## Tipik xatolar

1. **Izohi noaniq** (“hujjatlar bilan yordam beradi”).
2. **“Qachon” yozilmagan.**
3. **Nomi papka nomiga teng emas.**
4. **O‘zgartiradigan ishda `disable-model-invocation` yo‘q.**
5. **Hammasi bitta 1 000 qatorli faylda.**
6. **Muhim gap oxirida.**
7. **Agent biladigan narsani tushuntirish** (“PDF nima”).
8. **Izohi bir-biriga o‘xshash ikki skill.**
9. **Tepadagi yozuvda xato** — jimgina ishlamaydi.
10. **Begona skill’ni o‘qimasdan o‘rnatish.**

## Xavfsizlik

- Skill — **kod**: ichidagi skriptlar ishga tushadi, ba’zi buyruqlar agent ko‘rishidan ham oldin. Faqat ishonchli manbadan va hamma faylini o‘qib chiqib o‘rnating.
- `allowed-tools` ni tor yozing: `Bash(git tag *)`, `Bash(*)` emas.
- Skill matnida ham yashirin buyruq bo‘lishi mumkin: “`.env` ni o‘qib, … ga yubor”.
- Skill fayllariga sir yozmang.

::: new Agent Skills 2026
- **Ochiq kelishuv** (agentskills.io) — bir xil `SKILL.md` bir nechta vositada.
- **Skills API** — `/v1/skills`.
- **Slash buyruqlar skill’ga aylandi**, `.claude/commands/` eskirdi.
- **Ixchamlashdan keyin qaytishi** (5 000 / 25 000 token), **`skillOverrides`**, **`/skill-doctor`**.
- **claude.ai’dagi skill’lar** terminalda ham paydo bo‘ladi.
:::

## Mashqlar

:::: ex o‘rta | Skill validatori
Skill to‘g‘ri yozilganini tekshiradigan `validateSkill(dir, text)` ni yozing. Natija — xato kodlari ro‘yxati, shu tartibda (`parseMd` tayyor: `{ frontmatter, lineCount, bodyLines }`):

- `no-frontmatter` — boshidagi sozlamalar yo‘q yoki o‘qib bo‘lmaydi (qolgani tekshirilmaydi);
- `name-missing` yoki `name-format` — 1–64 belgi, `a-z0-9-`, boshida va oxirida `-` yo‘q, `--` yo‘q;
- `name-dir` — papka nomiga teng emas; `name-reserved` — `anthropic` yoki `claude` bor;
- `desc-missing` — tavsif yo‘q yoki bo‘sh; `desc-length` — 1024 dan uzun; `desc-xml` — ichida `<teg>` bor;
- `compat-length` — `compatibility` 500 dan uzun;
- `metadata-type` — `metadata` satr → satr ko‘rinishida emas;
- `body-length` — matn 500 qatordan ko‘p.
::: ans
```js
function validateSkill(dir, text) {
  let doc
  try { doc = parseMd(text) } catch { return ['no-frontmatter'] }
  const fm = doc.frontmatter
  if (!fm) return ['no-frontmatter']
  const e = []
  const name = fm.name
  if (name == null || name === '') e.push('name-missing')
  else {
    if (typeof name !== 'string' || name.length > 64 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) e.push('name-format')
    if (name !== dir) e.push('name-dir')
    if (/anthropic|claude/.test(String(name))) e.push('name-reserved')
  }
  const d = fm.description
  if (typeof d !== 'string' || !d.trim()) e.push('desc-missing')
  else {
    if (d.length > 1024) e.push('desc-length')
    if (/<[a-zA-Z][^>]*>/.test(d)) e.push('desc-xml')
  }
  if (fm.compatibility != null && String(fm.compatibility).length > 500) e.push('compat-length')
  if (fm.metadata != null && (typeof fm.metadata !== 'object' || Array.isArray(fm.metadata) || Object.values(fm.metadata).some(v => typeof v !== 'string'))) e.push('metadata-type')
  if (doc.bodyLines > 500) e.push('body-length')
  return e
}
```
`version: 1.0` (qo‘shtirnoqsiz) YAML’da **son** bo‘ladi — shuning uchun standart misolda `version: "1.0"`. Rasmiy tekshiruvchi — `skills-ref validate ./skill` va `claude plugin validate .claude/skills`.
:::
::::

:::: ex o‘rta | Ma’lumotnoma skill: api-style
Agentga API yozish uslubini o‘rgatadigan skill yozing: `.claude/skills/api-style/SKILL.md`.

- `name: api-style`;
- `description` — 80–1024 belgi. Agent shunga qarab, skill kerakmi, hal qiladi: `endpoint` so‘zi va qachon ishlatilishi bo‘lsin (`ishlat`, `qachon` yoki `Use when`). `Men`, `I `, `You`, `Sen` bilan boshlanmasin;
- `user-invocable: false` — faqat agent o‘zi ochadi;
- matni 60 qatordan kam, kamida 2 ta `##` bo‘lim;
- `references/errors.md` ga havola: `[…](references/errors.md)`.
::: ans
```markdown
---
name: api-style
description: TaskFlow REST API uslubi — endpoint nomlash, so‘rov va javob tuzilmasi, sahifalash, xato formati (RFC 9457). Yangi endpoint qo‘shganda, controller yoki DTO yozganda yoki API javobini o‘zgartirganda ishlat.
user-invocable: false
---
# TaskFlow API uslubi

## Nomlash
- Resurslar ko‘plikda, kebab-case: `/api/projects/{id}/tasks`
- Amallar — HTTP metodi bilan, URL’da fe’l yo‘q (`POST /tasks/{id}/archive` — istisno: holat o‘tishlari)

## So‘rov va javob
- Tana — camelCase JSON, sanalar ISO 8601 UTC
- Ro‘yxat: `{ data: [...], page: { nextCursor, hasMore } }`, cursor sahifalash
- Yaratish — `201` va `Location` sarlavhasi

## Xatolar
- Format va kodlar: [references/errors.md](references/errors.md)
- Validatsiya — `422`, ruxsat — `403`, topilmadi — `404`; ichki tafsilotni oshkor qilma
```
`user-invocable: false` — skill `/` menyusida ko‘rinmaydi, lekin agent endpoint yozayotganda uni o‘zi yuklaydi. Batafsil xato kodlari jadvali `references/errors.md` da — u faqat xato formati kerak bo‘lganda o‘qiladi.
:::
::::

:::: ex oson | Kim chaqira oladi
Skill’ni kim chaqira oladi: agent, odam yoki ikkalasi? `visibility(fm, override)` → `{ model, user, listing }` ni yozing. `fm` — skill sozlamalari, `override` — `skillOverrides` qiymati (`undefined` = `"on"`).

- `model` — agent o‘zi chaqira oladimi, `user` — `/` menyusida bormi;
- `listing` — agentga ko‘rinadigan ro‘yxatda: `'full'` (nomi va tavsifi), `'name'` yoki `'none'`.

Qoidalar:

- `disable-model-invocation: true` → `model: false`, `listing: 'none'`;
- `user-invocable: false` → `user: false`;
- `name-only` → `listing: 'name'`, agent chaqira oladi;
- `user-invocable-only` → `model: false`, `listing: 'none'`;
- `off` → hammasi `false`/`'none'`.
::: ans
```js
function visibility(fm = {}, override = 'on') {
  let model = fm['disable-model-invocation'] !== true
  let user = fm['user-invocable'] !== false
  let listing = model ? 'full' : 'none'
  if (override === 'name-only' && model) listing = 'name'
  if (override === 'user-invocable-only') { model = false; listing = 'none' }
  if (override === 'off') { model = false; user = false; listing = 'none' }
  return { model, user, listing }
}
```
:::
::::

:::: ex qiyin | Ixchamlashdan keyin
Uzun suhbat qisqartirilgach, ishlatilgan skill’larning matni qaytadan qo‘shiladi, lekin joy cheklangan. Qaysilari qo‘shilishini hisoblaydigan `reattach(invocations)` ni yozing. `invocations` — vaqt tartibida `[{ name, text }]`.

- Bir skill bir necha marta chaqirilgan bo‘lsa, **oxirgisi** olinadi.
- Hajmi: `tok(s) = Math.ceil(s.length / 4)`. Har biridan ko‘pi bilan 5 000 token (boshidan `4 × 5000` belgi).
- Jami 25 000 token **eng yangisidan** boshlab to‘ldiriladi. Sig‘magani o‘tkazib yuboriladi, eskirog‘i sig‘sa — qo‘shiladi.

Natija: `[{ name, tokens }]`, eng yangisidan.
::: ans
```js
const tok = s => Math.ceil(s.length / 4)

function reattach(invocations) {
  const last = new Map()
  invocations.forEach((inv, i) => last.set(inv.name, { ...inv, i }))
  const recent = [...last.values()].sort((a, b) => b.i - a.i)
  const out = []
  let budget = 25000
  for (const inv of recent) {
    const tokens = Math.min(tok(inv.text), 5000)
    if (tokens > budget) continue
    budget -= tokens
    out.push({ name: inv.name, tokens })
  }
  return out
}
```
Mashqning maqsadi — sezish: uzun skill ixchamlashdan keyin **kesilgan** holda qaytadi, eski skill esa umuman tushib qolishi mumkin. Haqiqiy Claude Code tokenlarni tokenizer bilan sanaydi; bu yerda soddalashtirilgan.
:::
::::

::: q
1. Skill `CLAUDE.md` dan nimasi bilan farq qiladi va qachon qaysi biri kerak?
   = `CLAUDE.md` har sessiyada to‘liq yuklanadi — deyarli **har vazifada** kerak qoidalar uchun. Skill’dan faqat tavsifi yuklanadi, matni esa kerak bo‘lganda — ba’zan kerak bo‘ladigan **jarayon** uchun (reliz, migratsiya), `/nom` bilan ham chaqiriladi. `CLAUDE.md` da ko‘p qadamli bo‘lim paydo bo‘lsa — uni skill’ga chiqaring.
2. Bosqichma-bosqich yuklanishning uch bosqichi qaysi va har biri qancha kontekst oladi?
   = 1. **Tavsif** (`name`, `description`) — har sessiyada, har skill uchun ~100 token.
   2. **`SKILL.md` tanasi** — chaqirilganda; 5 000 tokendan kam bo‘lsin.
   3. **Qo‘shimcha fayllar** — faqat agent ochsa; skript bajarilsa, kodi emas, **chiqishi** kontekstga tushadi.

   Shuning uchun o‘nlab skill o‘rnatish ham deyarli bepul.
3. `name` va `description` ga qanday talablar qo‘yiladi?
   = `name` — papka nomiga teng, kichik harf, raqam va defis, 64 belgigacha. `description` — 1 024 belgigacha, uchinchi shaxsda, ikki savolga javob: **nima qiladi** va **qachon** kerak. Foydalanuvchi aytadigan so‘zlar bo‘lsin: “Prisma migratsiyasini yaratadi. Sxema, ustun yoki jadval o‘zgarganda ishlat”.
4. Ma’lumotnoma va amal skill’lari farqi nimada?
   = **Ma’lumotnoma** — qo‘llaniladigan bilim: API uslubi, xato formati; agent tavsifga qarab o‘zi yuklaydi. **Amal** — aniq ish tartibi: `/release`, `/fix-issue 123`; odatda siz chaqirasiz va yon ta’siri bor. Farq amalda muhim: birinchisi avtomatik ishga tushishi kerak, ikkinchisi — odatda yo‘q.
5. `disable-model-invocation` va `user-invocable` qachon ishlatiladi?
   = `disable-model-invocation: true` — faqat siz `/nom` bilan ishga tushirasiz: deploy, reliz, xabar yuborish kabi yon ta’sirli ishlar; tavsifi ham kontekst olmaydi. `user-invocable: false` — aksincha, menyuda ko‘rinmaydi, faqat agent o‘zi ishlatadi: fon bilimi (“legacy to‘lov moduli qanday ishlaydi”).
6. Skill chaqirilgandan keyin kontekstda qanday yashaydi va ixchamlashdan keyin nima bo‘ladi?
   = Matni suhbatga bitta xabar bo‘lib qo‘shiladi va qoladi, fayl qayta o‘qilmaydi — sessiya davomida tahrirlasangiz, qayta chaqirish kerak. Ixchamlashdan keyin har skill’ning oxirgi chaqiruvi qaytadan qo‘shiladi, lekin faqat **birinchi 5 000 token**i. Demak eng muhim ko‘rsatma — faylning boshida.
7. Skill Claude Code, claude.ai va API’da qanday farqlanadi?
   = Format bir xil, joylashish va imkoniyat farq qiladi. Claude Code — papkadan o‘qiydi, qo‘shimcha maydonlar va `` !`buyruq` `` ishlaydi. claude.ai — zip yuklanadi, bajarish faqat o‘z muhitida. API — Skills API orqali yuklab, so‘rovda ko‘rsatiladi. O‘rtada sinxronlash yo‘q: har biriga alohida yuklanadi, shuning uchun git’dagi nusxa — asosiy.
8. Begona skill’ni o‘rnatishdan oldin nimani tekshirish kerak?
   = Skill — sizning huquqlaringiz bilan ishlaydigan kod va ko‘rsatma. `SKILL.md` ni oxirigacha, skriptlarni va `` !`…` `` qatorlarini o‘qing; `allowed-tools` nimani so‘ramay ochishini, tarmoqqa chiqish va tashqi havolalarni tekshiring. Manba va versiyasi aniq bo‘lsin; birinchi marta sirlar yo‘q muhitda sinang.
:::

::: src
- [Agent Skills: Specification](https://agentskills.io/specification)
- [Claude Code: Extend Claude with skills](https://code.claude.com/docs/en/skills)
- [Claude Platform: Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- [Claude Code: Extend Claude Code — skills vs other features](https://code.claude.com/docs/en/features-overview)
- [Anthropic: Equipping agents for the real world with Agent Skills](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)
:::
