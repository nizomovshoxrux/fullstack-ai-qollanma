---
num: 4
title: Structured output: javobni sxemaga mos JSON sifatida olish
short: Structured output
en: JSON outputs, schemas and validation
zone: blue
zonename: Poydevor
roadmap: 17-hafta
time: 6–8 soat
versions: output_config.format · zod 4 · @anthropic-ai/sdk 1.25
lead: Modelning javobi ko‘pincha odamga emas, **kodga** kerak: turi qaysi navbatga tushishini belgilaydi, sanasi kalendarga yoziladi. Lekin erkin matndan kerakli joyni topish ishonchsiz: bugun “Mana natija:” deb boshlaydi, ertaga boshqacha. **Structured output** — modeldan javobni siz belgilagan **aniq shakldagi JSON** qilib olish. Bobda shu shakl qanday yoziladi, qachon baribir buziladi va natija qanday tekshiriladi — TaskFlow’da matndan vazifa yaratish misolida.
---

::: oddiy hujjat / Erkin xat / tushunarsiz joyda | ai / Model / ajratadi | hdd / Jadval / kataklar to‘ladi
Xatdan manzilni qidirib topish qiyin, blankadan oson: har narsa o‘z katagida. Modeldan erkin gap emas, to‘ldirilgan blanka so‘rasangiz, javobni kod bemalol o‘qiydi. Blankaning shaklini siz chizasiz.
- Modeldan aniq shakldagi javob olasiz
- Shakli to‘g‘ri, o‘zi xato javobni ushlaysiz
- Natijani bazaga yozasiz
:::

## Muammo va uch yechim

**Bu nima.** Siz “javobda `title`, `priority` va `due_date` bo‘lsin, `priority` faqat uch qiymatdan biri” deb **sxema** (shakl) berasiz. Model shundan chetga chiqa olmaydi.

Uchta yo‘l bor:

| Usul | Qanday | Ishonchlimi |
|---|---|---|
| Ko‘rsatmada iltimos qilish | “Faqat JSON qaytar” | Ko‘pincha ishlaydi, lekin ba’zan izoh qo‘shadi yoki maydonni unutadi |
| Funksiya orqali (eski usul) | JSON’ni funksiya qiymati sifatida so‘rash | Yaxshi, lekin Opus 5.6, Sonnet 5.6 va Fable 5.2 da majburlab bo‘lmaydi |
| **Structured output** | Sxemani API’ga berish (`output_config.format`) | **Shakli kafolatlangan** (istisnolari pastda) |

**Qanday ishlaydi.** Model har bo‘lakni tanlayotganda API sxemaga zid variantlarni **o‘chirib qo‘yadi**. Ro‘yxatda faqat `low | normal | high` bo‘lsa, u `"urgent"` deb yoza olmaydi. Bu faqat javob matniga tegishli, o‘ylashi erkin qoladi.

::: sim sxema-yoli | Tayyor obyekt, uzilgan JSON va “shakli to‘g‘ri, o‘zi noto‘g‘ri” javob.
:::

::: sim sxema-token | Qadamma-qadam yuring: eng ehtimolli so‘z taqiqlangan bo‘lsa, model nima yozadi? Keyin sxemasiz 100 marta sinang.
:::

## JSON sxema bilan so‘rov

::: api output_config: { format: { type: 'json_schema', schema } } ¦ Messages API
Javobni siz bergan shaklga majburlaydi. Natija — ichida JSON turgan oddiy matn bo‘lagi. Har obyektda `additionalProperties: false` (“boshqa maydon qo‘shma”) yozilishi shart.

```ts
const schema = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Qisqa sarlavha, buyruq maylida' },
    priority: { type: 'string', enum: ['low', 'normal', 'high'] },
    due_date: { type: ['string', 'null'], format: 'date', description: 'YYYY-MM-DD yoki null' },
  },
  required: ['title', 'priority', 'due_date'],
  additionalProperties: false,
}

const msg = await client.messages.create({
  model: 'claude-haiku-5-5',
  max_tokens: 1024,
  output_config: { format: { type: 'json_schema', schema } },
  messages: [{ role: 'user', content: `<today>2026-12-03</today>\n<text>${text}</text>\n\nMatndan vazifa yarat.` }],
})
const json = msg.content.find(b => b.type === 'text')?.text
const task = JSON.parse(json)     // { title: 'Hisobotni yuborish', priority: 'high', due_date: '2026-12-04' }
```

::: izoh
`title: { type: 'string', description: … }` :: Matn. `description` — model uchun izoh: bu maydonga nima yozilsin.
`enum: ['low', 'normal', 'high']` :: Faqat shu uchtadan biri.
`type: ['string', 'null']` :: Sana yoki “yo‘q”. Muddat aytilmagan bo‘lsa, model to‘qimasin.
`required: ['title', 'priority', 'due_date']` :: Shu maydonlar albatta bo‘ladi.
`additionalProperties: false` :: Boshqa maydon qo‘shilmaydi.
`JSON.parse(json)` :: Matnni haqiqiy obyektga aylantiradi.
:::

**Qachon:** javobni kod o‘qisa — ma’lumot ajratib olish, turlarga bo‘lish. **Kerak emas:** odam o‘qiydigan matnda. Manbaga havola (citations) bilan birga ishlamaydi — `400`.

**Tipik xato:** ichki obyektda `additionalProperties: false` ni unutish (`400`) yoki `JSON.parse` dan oldin `stop_reason` ni tekshirmaslik.
:::

Birinchi so‘rov biroz **sekinroq** bo‘ladi: API sxemani tayyorlaydi, keyin uni **24 soat** eslab turadi.

## Zod va SDK yordamchilari

Sxemani qo‘lda yozish o‘rniga **Zod** (2-tom 6-bob) ishlatiladi. Bitta yozuv uch ishni qiladi: API’ga shaklni beradi, TypeScript turini beradi va kelgan javobni tekshiradi.

::: api zodOutputFormat(schema) · client.messages.parse(params) → parsed_output ¦ @anthropic-ai/sdk/helpers/zod
`zodOutputFormat` Zod sxemani API tushunadigan ko‘rinishga o‘giradi. `messages.parse()` so‘rov yuboradi, javobni tekshiradi va tayyor obyektni `msg.parsed_output` da beradi.

```ts
import { z } from 'zod'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'

const TaskDraft = z.object({
  title: z.string().min(3).max(120).describe('Qisqa sarlavha, buyruq maylida'),
  priority: z.enum(['low', 'normal', 'high']),
  due_date: z.iso.date().nullable().describe('YYYY-MM-DD; matnda muddat bo‘lmasa null'),
  assignee: z.string().nullable().describe('Matnda tilga olingan ijrochi ismi, aks holda null'),
})

const msg = await client.messages.parse({
  model: 'claude-haiku-5-5',
  max_tokens: 1024,
  output_config: { format: zodOutputFormat(TaskDraft) },
  messages: [{ role: 'user', content: prompt }],
})
const draft = msg.parsed_output        // TaskDraft | null — tipli
```

::: izoh
`z.string().min(3).max(120)` :: 3 tadan 120 tagacha belgi.
`z.iso.date().nullable()` :: Sana yoki `null`.
`.describe('YYYY-MM-DD; matnda muddat bo‘lmasa null')` :: Modelga izoh: topilmasa, to‘qima.
`output_config: { format: zodOutputFormat(TaskDraft) }` :: “Javob shu shaklda bo‘lsin.”
`msg.parsed_output` :: Tekshirilgan tayyor obyekt.
:::

**Qachon:** TypeScript loyihada deyarli doim. Maydonlarni foydalanuvchining o‘zi belgilasa, oddiy JSON sxema yoziladi.

**Tipik xato:** xatoni ushlamaslik. Javob uzilsa yoki rad etilsa, `parse()` xato tashlaydi.
:::

### Transformatsiya: API nimani tekshirmaydi

API sxemaning hamma shartini ham bajarta olmaydi. Kutubxona uni moslashtiradi:

1. “Kamida 3 belgi”, “ko‘pi bilan 100” kabi shartlar **olib tashlanadi** va maydon izohiga yoziladi. Model ularni o‘qiydi, lekin **majbur emas**.
2. Har obyektga `additionalProperties: false` qo‘shiladi.
3. Matn turlaridan faqat ba’zilari ishlaydi: `date`, `date-time`, `email`, `uri`, `uuid` va shu kabilar.
4. Ro‘yxatda “kamida” sharti faqat 0 yoki 1 bo‘ladi.
5. Javob kelgach, Zod **hamma** shartni qaytadan tekshiradi.

Demak, model `title: "Ok"` deb qaytarishi **mumkin**: API o‘tkazadi, Zod esa rad etadi. Shunda xatoni aytib, bir marta qayta so‘raysiz (pastda).

## Sxemani loyihalash

**Sxema** — model to‘ldiradigan blankaning chizmasi: qanday maydonlar bor va har biriga nima yozsa bo‘ladi. Blanka qancha aniq bo‘lsa, javob shuncha kam xato chiqadi.

| Qoida | Nega |
|---|---|
| **Hamma maydonni sanab chiqing** | Model faqat ro‘yxatdagini yoza oladi. Nomi oldindan noma’lum kalitlar (`z.record()`) bo‘sh `{}` bo‘lib qoladi, o‘rniga `[{ key, value }]` ro‘yxati |
| **“Bilmayman” ga joy qoldiring** | `nullable()` yoki `'unknown'`. Aks holda model **to‘qib** yozadi: muddat yo‘q joyga ham sana qo‘yadi |
| **Tur uchun — ro‘yxat (enum)** | Erkin matn emas. Katta-kichik harfi har xil kelishi mumkin, solishtirishdan oldin `toLowerCase()` |
| **Har maydonga izoh** | Bu modelga ko‘rsatma: nima yozilsin, qiyin holatda nima qilinsin |
| **Majburiylari oldin yoziladi** | Tartibi muhim bo‘lsa, hammasini majburiy qiling (`nullable` bilan) |
| **Kichik va oddiy** | Ichma-ich va ixtiyoriy maydonlar ko‘paysa, API qabul qilmaydi: 24 tagacha ixtiyoriy maydon, 16 tagacha “yoki” |
| **Raqamlarni (`id`) o‘zingiz qo‘ying** | Model odamning ismini qaytarsin, uning raqamini kod bazadan topadi |

::: warn Diqqat
**“Fikringni yoz” degan maydon qo‘shmang.** Hozirgi modellar o‘zi o‘ylaydi, bunday so‘rovni esa rad etishi mumkin. Sababi kerak bo‘lsa, qisqa `explanation` so‘rang: “1–2 gapda, nega shu tur”.
:::

::: warn Diqqat
**“Qanchalik ishonchingiz komil?” deb so‘ramang.** `confidence: 0.93` chiroyli ko‘rinadi, lekin model o‘z aniqligini yaxshi baholay olmaydi. O‘rniga `'unknown'` turini bering yoki testlar bilan tekshiring (10-bob).
:::

## Kafolat istisnolari

Shakl **ko‘p hollarda** kafolatlangan. Lekin bular bo‘lishi mumkin:

| Nima bo‘ldi | Natija | Nima qilasiz |
|---|---|---|
| `refusal` — rad etdi | JSON bo‘lmasligi mumkin, pul baribir ketadi | Sababini yozib, odamga xabar bering |
| `max_tokens` — joy yetmadi | JSON uzilgan: `{"title": "Hiso` | O‘qimang, chegarani oshirib qayta so‘rang |
| `schema_enforcement_failed` (5.6 modellari) | Shaklga keltirib bo‘lmadi | Bir marta qayta so‘rang, takrorlansa — sxemani soddalashtiring |
| “Kamida”, “ko‘pi bilan” shartlari | API tekshirmaydi | Zod tekshiradi |
| Ma’nosi noto‘g‘ri | Shakli joyida, lekin sana o‘tgan yoki odam boshqa | Kodda tekshiring, odamdan tasdiq so‘rang |

```ts
function readJson(msg: Anthropic.Message) {
  if (msg.stop_reason === 'refusal') return { ok: false, reason: 'refusal' } as const
  if (msg.stop_reason === 'max_tokens') return { ok: false, reason: 'max_tokens' } as const
  const text = msg.content.find(b => b.type === 'text')?.text ?? ''
  try { return { ok: true, data: JSON.parse(text) } as const }
  catch { return { ok: false, reason: 'invalid' } as const }
}
```

::: izoh
`if (msg.stop_reason === 'refusal')` :: Rad etilgan — JSON’ga qaramaymiz ham.
`if (msg.stop_reason === 'max_tokens')` :: Uzilgan — o‘qimaymiz.
`try { return { ok: true, data: JSON.parse(text) }…` :: Hammasi joyida bo‘lsa, obyektga aylantiramiz.
`catch { return { ok: false, reason: 'invalid' }…` :: O‘qib bo‘lmasa, sababini aytamiz.
:::

## Validatsiya xatosida qayta so‘rash

Zod rad etgan bo‘lsa, **xatoning matnini** modelga qaytaring. Ko‘pincha birinchi urinishdayoq tuzatadi:

```ts
async function extractWithRetry(text: string) {
  const format = zodOutputFormat(TaskDraft)
  const messages: Anthropic.MessageParam[] = [{ role: 'user', content: promptFor(text) }]
  for (let attempt = 1; attempt <= 2; attempt++) {
    const msg = await client.messages.create({ model, max_tokens: 1024, output_config: { format }, messages })
    const raw = msg.content.find(b => b.type === 'text')?.text ?? ''
    try {
      return format.parse(raw)
    } catch (e) {
      if (attempt === 2) throw e
      messages.push({ role: 'assistant', content: msg.content })
      messages.push({ role: 'user', content: `Javob talablarga mos emas:\n${(e as Error).message}\nTuzatib, to‘liq JSON’ni qayta yubor.` })
    }
  }
}
```

::: izoh
`for (let attempt = 1; attempt <= 2; attempt++)` :: Ko‘pi bilan ikki marta.
`return format.parse(raw)` :: Zod’dan o‘tdi — tayyor.
`if (attempt === 2) throw e` :: Ikkinchisida ham bo‘lmadi — to‘xtaymiz.
`Javob talablarga mos emas` :: Modelga nima xato ekanini aytib, qayta so‘raymiz.
:::

**Bir marta** qayta so‘rash yetadi. Yana xato bo‘lsa, muammo ko‘rsatma yoki sxemada.

## Strict tool use

Bu bobdagi usul **javob** shaklini belgilaydi. Model funksiya chaqirganda ham xuddi shunday kafolat bor: `strict: true` qo‘yilsa, unga beriladigan qiymatlar sxemaga mos keladi (5-bob). Ikkalasini birga ishlatsa bo‘ladi.

```ts
tools: [{
  name: 'create_task', strict: true,
  description: 'TaskFlow’da yangi vazifa yaratadi',
  input_schema: { type: 'object', properties: { title: { type: 'string' }, project_id: { type: 'string' } },
                  required: ['title', 'project_id'], additionalProperties: false },
}]
```

## Oqimda structured output

Oqim bilan ham ishlaydi: JSON bo‘lak-bo‘lak keladi. Tugamagan JSON’ni o‘qish uchun maxsus o‘quvchi kerak bo‘ladi. Ko‘pincha bunga hojat yo‘q, bunday javoblar qisqa.

## TaskFlow: matndan vazifa

Odam yozadi: *“Ertaga soat 10 gacha Malika oylik hisobotni yuborsin, shoshilinch”*. Keyin:

1. **Kerakli ma’lumot qo‘shiladi:** bugungi sana va vaqt mintaqasi (aks holda model “ertaga” qaysi kun ekanini bilmaydi), loyihadagi odamlar ismi.
2. **So‘rov:** arzon Haiku 5.5, `TaskDraft` sxemasi, `effort: 'low'`.
3. **Kod tekshiradi:** sana o‘tib ketmaganmi, bunday odam loyihada bormi. Topilmasa — `null` va ogohlantirish.
4. **Odam tasdiqlaydi:** natija tayyor forma bo‘lib chiqadi, odam tuzatib, “Yaratish” ni bosadi. Model hech narsani o‘zi yaratmaydi.

```ts
@Post('tasks/draft-from-text')
async draft(@CurrentUser() user: User, @Body() dto: DraftFromTextDto) {
  const members = await this.projects.members(dto.projectId, user)        // ruxsat tekshiruvi ichida
  const draft = await this.ai.extractTaskDraft(dto.text, { today: todayIn(user.tz), members: members.map(m => m.name) })
  return {
    ...draft,
    assigneeId: matchMember(draft.assignee, members)?.id ?? null,
    warnings: validateDraft(draft),                                          // o‘tgan sana, noma’lum ijrochi
  }
}
```

::: izoh
`await this.projects.members(dto.projectId, user)` :: Loyiha a’zolari. Odamning shu loyihaga ruxsati ham shu yerda tekshiriladi.
`{ today: todayIn(user.tz), members: … }` :: Modelga bugungi sana va ismlar beriladi.
`matchMember(draft.assignee, members)?.id ?? null` :: Model aytgan ismga mos odam topiladi, bo‘lmasa bo‘sh.
`warnings: validateDraft(draft)` :: “Sana o‘tib ketgan” kabi ogohlantirishlar.
:::

::: rare
- **`transformJSONSchema`** — kutubxona sxemani qanday o‘zgartirganini ko‘rish.
- **Manbaga havola bilan birga** ishlamaydi (`400`), buning alohida usuli hujjatda bor.
- **Batches API bilan** — minglab hujjatdan ma’lumot ajratish yarim narxda.
- **`output_format`** — eski nomi, endi `output_config.format`.
- **Pydantic** — Python’da shu ishni qiladi.
:::

## Muqobillar

| Usul | Qachon |
|---|---|
| **Funksiya chaqirish, `strict`** | Natija biror amalga aylansa |
| **Ko‘rsatmada JSON so‘rash + Zod** | Model bu imkoniyatni qo‘llamasa; tekshirish shart |
| **Teglar** (`<category>…</category>`) | Bir-ikki maydon, matn bilan aralash javob |
| **Oddiy kod** | Ma’lumot allaqachon tartibli bo‘lsa (CSV) — model kerak emas |

## Tipik xatolar

1. **Erkin matndan JSON’ni qidirib topish.**
2. **`stop_reason` ni tekshirmaslik.**
3. **Ichki obyektda `additionalProperties: false` yo‘q** — `400`.
4. **Kalitlari noma’lum lug‘at (`z.record()`)** — bo‘sh qaytadi.
5. **“Bilmayman” ga joy yo‘q** — model to‘qiydi.
6. **API hamma shartni tekshiradi deb o‘ylash.**
7. **Katta-kichik harfga qarab solishtirish.**
8. **“Fikringni yoz” maydoni.**
9. **Model bergan `id` ga ishonish.**
10. **Cheksiz qayta so‘rash.**

## Xavfsizlik

- **Shakli to‘g‘ri — xavfsiz degani emas.** `title` ichida zararli HTML bo‘lishi mumkin. Vue’da `{{ }}` xavfsiz, `v-html` emas.
- **Ruxsatni kodda tekshiring:** loyiha shu odamnikimi, kim tayinlangan odam jamoada bormi.
- **O‘zi bajarib yubormasin:** odam tasdiqlagandan keyin saqlang.
- **Sxema izohlariga haqiqiy odamlar ma’lumotini yozmang.**

::: new Structured outputs 2025–2026
- **Yangi joyi:** `output_config.format`, hamma Claude 5 modelida.
- **`strict: true`** — funksiya chaqirishda ham shakl kafolati.
- **Tayyor yordamchilar:** `zodOutputFormat` + `messages.parse()`.
- **Chegaralar:** 20 ta `strict` funksiya (5.6 modellarida 256), 24 ixtiyoriy maydon, 16 ta “yoki”.
:::

## Mashqlar

Sandbox’dagi o‘quv API sxemani haqiqiy API kabi tekshiradi (`additionalProperties`, limitlar), `zodOutputFormat` — SDK’dagi transformatsiya bilan. Javob JSON’ini mashq sozlamasi beradi (`llm.queue({ json: … })`); o‘quv API grammatikani simulyatsiya qilmaydi — sxemaga mos kelmaydigan javob bilan nima bo‘lishini aynan shu yerda mashq qilasiz.

:::: ex oson | Sxemani qo‘lda yozish
`TASK_SCHEMA` ni yozing: `title` (satr), `priority` (`low`/`normal`/`high`), `due_date` (satr yoki `null`, `format: 'date'`); hammasi majburiy, ortiqcha kalit taqiqlangan. `extract(text)` — `claude-haiku-5-5`, `max_tokens: 1024`, `output_config.format` bilan so‘rov; javob matnini `JSON.parse` qilib qaytarsin.
::: ans
```js
const TASK_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    priority: { type: 'string', enum: ['low', 'normal', 'high'] },
    due_date: { type: ['string', 'null'], format: 'date' },
  },
  required: ['title', 'priority', 'due_date'],
  additionalProperties: false,
}
async function extract(text) {
  const msg = await client.messages.create({
    model: 'claude-haiku-5-5', max_tokens: 1024,
    output_config: { format: { type: 'json_schema', schema: TASK_SCHEMA } },
    messages: [{ role: 'user', content: text }],
  })
  return JSON.parse(msg.content.find(b => b.type === 'text').text)
}
```
:::
::::

:::: ex o‘rta | Zod va parse()
`TaskDraft` (berilgan) bilan `draftFromText(text, today)`: `messages.parse`, `claude-haiku-5-5`, `max_tokens: 1024`, `output_config: { format: zodOutputFormat(TaskDraft), effort: 'low' }`; `user` xabari: `<today>…</today>\n<text>…</text>\n\nMatndan vazifa qoralamasini tuz.` (qiymatlar escape qilingan). Natija — `parsed_output`.
::: ans
```js
async function draftFromText(text, today) {
  const msg = await client.messages.parse({
    model: 'claude-haiku-5-5', max_tokens: 1024,
    output_config: { format: zodOutputFormat(TaskDraft), effort: 'low' },
    messages: [{ role: 'user', content: `<today>${esc(today)}</today>\n<text>${esc(text)}</text>\n\nMatndan vazifa qoralamasini tuz.` }],
  })
  return msg.parsed_output
}
```
:::
::::

:::: ex o‘rta | Avval stop_reason
`safeExtract(text)` → `{ ok: true, data }` yoki `{ ok: false, reason }`: `refusal` → `'refusal'`, `max_tokens` → `'max_tokens'`, JSON parse bo‘lmasa → `'invalid'`. So‘rov: `TASK_SCHEMA` bilan `create` (Haiku, `max_tokens: 1024`).
::: ans
```js
async function safeExtract(text) {
  const msg = await client.messages.create({
    model: 'claude-haiku-5-5', max_tokens: 1024,
    output_config: { format: { type: 'json_schema', schema: TASK_SCHEMA } },
    messages: [{ role: 'user', content: text }],
  })
  if (msg.stop_reason === 'refusal') return { ok: false, reason: 'refusal' }
  if (msg.stop_reason === 'max_tokens') return { ok: false, reason: 'max_tokens' }
  const raw = msg.content.find(b => b.type === 'text')?.text ?? ''
  try { return { ok: true, data: JSON.parse(raw) } } catch { return { ok: false, reason: 'invalid' } }
}
```
:::
::::

:::: ex qiyin | Validatsiya xatosida bir marta qayta
Model bergan javob talabga mos kelmasa, xatosini ko‘rsatib, **bir marta** qayta so‘raydigan `extractWithRetry(text)` ni yozing.

- `format = zodOutputFormat(TaskDraft)`: `title` — kamida 3 belgi, `tags` — ko‘pi bilan 3 ta. API bu cheklovlarni o‘zi tekshirmaydi.
- `create` bilan so‘rang, javob matnini `format.parse(raw)` bilan tekshiring.
- Xato bo‘lsa, suhbatga modelning javobini va `Javob talablarga mos emas:\n<xato>\nTuzatib, to‘liq JSON’ni qayta yubor.` xabarini qo‘shib, qayta so‘rang.
- Ikkinchisi ham xato bo‘lsa, xatoni tashlang.
::: ans
```js
async function extractWithRetry(text) {
  const format = zodOutputFormat(TaskDraft)
  const messages = [{ role: 'user', content: text }]
  for (let attempt = 1; attempt <= 2; attempt++) {
    const msg = await client.messages.create({ model: 'claude-haiku-5-5', max_tokens: 1024, output_config: { format }, messages })
    const raw = msg.content.find(b => b.type === 'text')?.text ?? ''
    try {
      return format.parse(raw)
    } catch (e) {
      if (attempt === 2) throw e
      messages.push({ role: 'assistant', content: msg.content })
      messages.push({ role: 'user', content: `Javob talablarga mos emas:\n${e.message}\nTuzatib, to‘liq JSON’ni qayta yubor.` })
    }
  }
}
```
Assistant javobi **bloklari bilan** qaytariladi (thinking ham) — matn sifatida emas.
:::
::::

:::: ex o‘rta | Enum’ni ishonchli o‘qish
`parseTriage(raw)`: JSON satrdan `{ category, priority }` ni o‘qing; ikkalasini `trim()` va kichik harfga keltiring; `category` — `CATEGORIES` dan, `priority` — `PRIORITIES` dan bo‘lmasa `Error`. Ortiqcha maydonlar natijaga tushmasin.
::: ans
```js
function parseTriage(raw) {
  const o = JSON.parse(raw)
  const category = String(o.category ?? '').trim().toLowerCase()
  const priority = String(o.priority ?? '').trim().toLowerCase()
  if (!CATEGORIES.includes(category)) throw new Error(`Noma’lum toifa: ${o.category}`)
  if (!PRIORITIES.includes(priority)) throw new Error(`Noma’lum ustuvorlik: ${o.priority}`)
  return { category, priority }
}
```
:::
::::

:::: ex o‘rta | Hisob-fakturadan ma’lumot
Mijozlar vazifaga hisob-faktura PDF’ini biriktiradi. Undan yetkazib beruvchi, sana, jami summa va valyuta, qatorlar (nomi, soni, narxi) va INN (bo‘lishi ham, bo‘lmasligi ham mumkin) ajratiladi.

Zod sxemasini yozing va har qaror uchun bir gap: qaysi maydon `nullable`, qayerda `enum`, summalar qanday turda, qaysi tekshiruvlar kodda qoladi?
::: ans
```ts
const Invoice = z.object({
  vendor: z.string().describe('Yetkazib beruvchi nomi, hujjatdagidek'),
  invoice_date: z.iso.date().nullable().describe('YYYY-MM-DD; o‘qib bo‘lmasa null'),
  currency: z.enum(['UZS', 'USD', 'EUR', 'RUB', 'unknown']),
  total: z.string().describe('Jami summa, faqat raqam va nuqta: "1250000.00"'),
  tin: z.string().nullable().describe('INN (9 raqam); hujjatda yo‘q bo‘lsa null'),
  lines: z.array(z.object({ name: z.string(), quantity: z.number(), unit_price: z.string() })),
})
```
`invoice_date`, `tin` — `nullable`: hujjatda bo‘lmasligi yoki o‘qilmasligi mumkin, aks holda model to‘qiydi. Valyuta — `enum` va `'unknown'`. Summalar **satr** (o‘nlik son sifatida) — `number` suzuvchi nuqta xatolariga va katta so‘m summalarida aniqlik yo‘qotishiga olib keladi; kodda `Decimal` ga aylantiriladi. Kodda tekshiriladi: `lines` summasi `total` ga tengmi (yaxlitlash chegarasi bilan), INN 9 raqammi, sana kelajakda emasmi; mos kelmasa — “tekshirish kerak” belgisi bilan inson ko‘rib chiqadi.
:::
::::

::: q
1. Structured output erkin matndan JSON qidirishdan nimasi bilan farq qiladi?
   = Erkin matnda JSON atrofida izoh, markdown yoki yetishmagan maydon bo‘lishi mumkin — regex bilan ajratish ertami-kechmi sinadi. Structured output’da sxema generatsiyaning **o‘zini** cheklaydi: model sxemaga mos kelmaydigan tokenni yoza olmaydi, natija `JSON.parse` dan o‘tadi.
2. Grammatika nimani kafolatlaydi va nimani kafolatlamaydi?
   = Kafolatlaydi: to‘g‘ri JSON, sanab o‘tilgan kalitlar, tiplar, `enum` qiymatlari. Kafolatlamaydi: qiymatlar **haqiqatga** mosligini (sana to‘g‘rimi, xulosa to‘g‘rimi), `minLength` kabi cheklovlarni, uzilgan (`max_tokens`) yoki rad etilgan (`refusal`) javobni. Shuning uchun `stop_reason` va biznes tekshiruvi baribir kerak.
3. SDK transformatsiyasi sxemaga nima qiladi; `minLength` qayerda tekshiriladi?
   = API qo‘llamaydigan cheklovlarni (`minimum`, `minLength`, `pattern`) sxemadan **olib**, maydon tavsifiga matn qilib qo‘shadi, har obyektga `additionalProperties: false` qo‘yadi. Model cheklovni “ko‘radi”, lekin majburlanmaydi. Haqiqiy tekshiruv — javob kelgach, sizning kodingizdagi Zod’da (`parsed_output`).
4. Qaysi `stop_reason` larda JSON’ni parse qilmaslik kerak?
   = `max_tokens` (JSON yarmida uzilgan), `refusal` (o‘rniga rad etish matni), `model_context_window_exceeded` va 5.6 modellaridagi `schema_enforcement_failed`. Avval `stop_reason`, keyin parse — aks holda “JSON xato” degan chalg‘ituvchi xato yoki noto‘g‘ri natija olasiz.
5. Nima uchun sxemada “bilmayman” uchun joy kerak?
   = Sxema maydonni majburiy qilsa, model biror narsa yozishga **majbur**: matnda muddat yo‘q bo‘lsa ham sana to‘qiydi. `anyOf` bilan `null` ga ruxsat yoki `enum` ga `'unknown'` qo‘shing va qachon ishlatishni tavsifda yozing. Shunda “topilmadi” xato emas, oddiy natija bo‘ladi.
6. Ixtiyoriy kalitli lug‘atni sxemada qanday ifodalaysiz?
   = Lug‘at o‘rniga juftliklar massivi: `labels: [{ key: string, value: string }]`, kodda esa `Object.fromEntries` bilan aylantirasiz. `z.record()` ishlamaydi: `additionalProperties: false` bo‘lgani uchun natija bo‘sh `{}` chiqadi. Kalitlar oldindan ma’lum bo‘lsa — ularni aniq sanab chiqing.
7. Validatsiya xatosida qayta so‘rash qanday quriladi va nega bir marta?
   = Noto‘g‘ri javobni `assistant` xabari qilib, keyin `user` xabarida **aniq xato matnini** yuborasiz: “`dueDate` o‘tmishda bo‘lmasin: 2024-01-05”. Ko‘pincha birinchi urinishda tuzaladi. Ikkinchi marta ham xato bo‘lsa — sabab promptda yoki sxemada, tsikl uni tuzatmaydi, faqat pul sarflaydi: xatoni qayd eting va foydalanuvchiga ayting.
8. Structured output va strict tool use farqi nima?
   = Structured output — model **yakuniy javobi** ning shakli: ma’lumot ajratish, tasniflash. Strict tool use (`strict: true`) — model **asbobni chaqirgandagi** nomi va argumentlari sxemaga mosligi. Ikkalasi bitta so‘rovda birga ishlaydi: asboblar strict kirish bilan, yakuniy javob JSON.
:::

::: src
- [Claude Platform: Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)
- [Claude Platform: Tool use (strict)](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
- [Anthropic TypeScript SDK: helpers](https://github.com/anthropics/anthropic-sdk-typescript/blob/main/helpers.md)
- [Zod 4: JSON Schema](https://zod.dev/json-schema)
:::
