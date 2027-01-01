---
num: 4
title: Express 5: routing, middleware va xatolar
short: Express
en: The minimal framework under half of Node.js
zone: teal
zonename: Framework
roadmap: 5-hafta
time: 8–10 soat
versions: Express 5.x · helmet 9 · Zod 4 · supertest
lead: Express — Node.js’da API yozish uchun eng ko‘p ishlatiladigan kichik freymvork. U uchta narsa beradi: qaysi manzilga qaysi funksiya javob berishi, so‘rovni bosqichma-bosqich qayta ishlash va qulay `req`, `res` obyektlari. Bobda Express 5 bilan vazifalar API’sini yozamiz: ma’lumotni tekshirish, xatolar, himoya va test bilan. NestJS ham ichida shuni ishlatadi.
---

::: oddiy telefon / So‘rov / keladi | konveyer / Middleware / bosqichma-bosqich | server / Javob / qaytadi
Aeroportda yo‘lovchi bir necha joydan o‘tadi: pasport, yuk, xavfsizlik, keyin samolyot. Har joyda bitta ish qilinadi va “o‘ting” yoki “to‘xtang” deyiladi. Express’da so‘rov ham shunday yuradi. Kichik, tushunarli va Node.js dunyosida eng ko‘p uchraydigan yo‘l.
- Ishlaydigan API yozasiz
- Kelgan ma’lumotni va xatoni bitta joyda tekshirasiz
- Test va himoya qo‘shasiz
:::

## Express nima va qachon tanlanadi

**Nima bu.** Oldingi bobda serverni `node:http` bilan qo‘lda yozdik: har manzilni `if` bilan tekshirish kerak edi. Express shu ishlarni osonlashtiradi. Papkalar qanday bo‘lishi va ma’lumotni qanday tekshirishni esa o‘zingiz tanlaysiz — erkinlik ham, mas’uliyat ham sizda.

| Holat | Express mosmi | Boshqa tanlov |
|---|---|---|
| Kichik xizmat, tez sinab ko‘rish | Juda mos | — |
| Katta API, bir necha jamoa | Bo‘ladi, lekin tartibni o‘zingiz o‘ylaysiz | **NestJS** (5–7-boblar) |
| So‘rov juda ko‘p, tezlik muhim | Sekinroq | **Fastify** |
| Bun, Deno yoki bulut chekkasida ishlash | Node.js’ga bog‘langan | **Hono** |

## Minimal ilova va tuzilma

Oddiy, lekin haqiqiy loyihaga yaraydigan boshlanish:

```js
// src/app.js — ilovani yig‘adi, lekin portni ochmaydi (testlar uchun)
import express from 'express'
import helmet from 'helmet'
import { tasksRouter } from './tasks/tasks.router.js'
import { notFound, errorHandler } from './http/errors.js'

export function createApp({ repo, logger }) {
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', 1)                        // LB orqasida: req.ip haqiqiy mijoz IP’si
  app.use(helmet())
  app.use(express.json({ limit: '100kb' }))
  app.get('/health', (req, res) => res.json({ status: 'ok' }))
  app.use('/api/tasks', tasksRouter({ repo }))
  app.use(notFound)                                // hech bir route mos kelmasa
  app.use(errorHandler(logger))                    // oxirida
  return app
}

// src/server.js — faqat ishga tushirish
import { createApp } from './app.js'
const app = createApp({ repo: createRepo(), logger })
const server = app.listen(config.port, () => logger.info(`:${config.port} da tinglayapti`))
```

::: izoh
`export function createApp({ repo, logger })` :: Dasturni yig‘adi, lekin ishga tushirmaydi. Baza va jurnal tashqaridan beriladi — testda ularning soxtasini berasiz.
`app.disable('x-powered-by')` :: “Express ishlatilgan” degan headerni olib tashlaydi.
`app.set('trust proxy', 1)` :: Oldimizda bitta proxy bor. Shunda `req.ip` foydalanuvchining haqiqiy manzilini beradi.
`app.use(helmet())` :: Himoya headerlarini qo‘shadi.
`app.use(express.json({ limit: '100kb' }))` :: JSON’ni o‘qib, `req.body` ga qo‘yadi. 100 KB dan kattasini rad etadi.
`app.use('/api/tasks', tasksRouter({ repo }))` :: `/api/tasks` bilan boshlanadigan hamma so‘rov shu faylga boradi.
`app.use(errorHandler(logger))` :: Xatolar shu yerga keladi. Doim **oxirida** turadi.
:::

**Nega ikki fayl.** `app.js` dasturni yig‘adi, `server.js` portni ochadi. Testda faqat birinchisi ishlatiladi: portsiz, soxta baza bilan. Kerakli narsani funksiyaga tashqaridan berish **dependency injection** (DI) deyiladi, NestJS buni o‘zi bajaradi.

```text
src/
  app.js, server.js, config.js
  http/        errors.js, validate.js, request-id.js
  tasks/       tasks.router.js, tasks.service.js, tasks.repo.js, tasks.schema.js
  projects/    ...
```

Papkalar **mavzu bo‘yicha**: vazifalarga oid hamma narsa `tasks/` da.

## Routing

**Routing** — qaysi metod va manzil kelsa, qaysi funksiya javob berishini belgilash.

::: api app.get / post / put / patch / delete(path, ...handlers) ¦ Express
“Shu metod va shu manzilga so‘rov kelsa, mana bu funksiyani bajar”. Bir necha funksiya bersangiz, navbat bilan ishlaydi: avval tekshiruvlar, oxirida asosiysi.

**Qaytaradi:** `app` (zanjir uchun).

```js
app.get('/api/tasks/:id', async (req, res) => {
  const task = await repo.find(req.params.id)
  if (!task) return res.status(404).json({ title: 'Vazifa topilmadi', status: 404 })
  res.json(task)
})
app.post('/api/tasks', requireAuth, validate({ body: CreateTask }), createTaskHandler)
```

**Qachon:** har manzil uchun. **Tipik xato:** tartib. `/api/tasks/:id` `/api/tasks/stats` dan **oldin** yozilsa, `stats` ham `id` deb tushuniladi. Aniq manzillarni oldin yozing.
:::

::: api express.Router() ¦ Express
Bir mavzudagi manzillarni alohida faylga yig‘adi. Keyin uni bitta qator bilan ulaysiz: `app.use('/api/tasks', …)`.

**Qaytaradi:** `Router` (`get`, `post`, `use`, `route` metodlari bilan).

```js
export function tasksRouter({ repo }) {
  const r = express.Router()
  r.get('/', async (req, res) => res.json({ data: await repo.list(req.query) }))
  r.get('/:id', async (req, res) => { /* ... */ })
  r.post('/', validate({ body: CreateTask }), async (req, res) => { /* ... */ })
  return r
}
app.use('/api/tasks', tasksRouter({ repo }))     // ichida yo‘llar '/' va '/:id'
```

**Tipik xato:** tashqi manzildagi parametr ichkarida ko‘rinmaydi: `/api/projects/:pid/tasks` da `req.params.pid` — `undefined`. `express.Router({ mergeParams: true })` yozing.
:::

### Yo‘l sintaksisi (Express 5)

Express 5 da manzil yozilishi soddalashgan:

| Shablon | Mos keladi | Izoh |
|---|---|---|
| `/api/tasks/:id` | `/api/tasks/t42` → `req.params.id = 't42'` | `:` bilan boshlangani — o‘zgaruvchan qism |
| `/files/*path` | `/files/a/b.pdf` → `req.params.path = ['a', 'b.pdf']` | “Qolgan hammasi”. Nom berish **shart**, natija — massiv |
| `/api/tasks{/:id}` | `/api/tasks` va `/api/tasks/t42` | Jingalak qavs — bo‘lmasa ham bo‘ladigan qism |
| `/api/:a-:b` | `/api/x-y` | Bir bo‘lakda ikki parametr |

Express 4 dagi `*`, `:id?`, `:id(\\d+)` endi ishlamaydi. Eski loyihani yangilaganda birinchi shu joy sinadi.

## `req` va `res`

::: api req.params / req.query / req.body ¦ Express
So‘rovdagi ma’lumot uch joyda: `params` — manzilning o‘zida (`/:id`), `query` — `?` dan keyin, `body` — yuborilgan ma’lumot (`express.json()` o‘qib beradi). **Hammasini foydalanuvchi yozadi**, demak hech biriga ishonmang. `params` va `query` doim matn bo‘ladi.

```js
// GET /api/tasks?status=todo&status=done&limit=20
req.query   // { status: ['todo', 'done'], limit: '20' }   ← limit satr!
// POST /api/tasks  { "title": "Hisobot" }
req.body    // { title: 'Hisobot' }   (express.json() bo‘lmasa — undefined)
```

**Tipik xato:** `req.query.limit + 10` → `'2010'`, chunki `limit` — matn. Yana biri: `?status=a&status=b` yuborilsa, qiymat massivga aylanadi va `toUpperCase()` xato beradi. Hammasini sxema bilan tekshiring (pastda Zod).
:::

::: api req.get(header) / req.ip ¦ Express
`req.get` — so‘rovdagi headerni o‘qiydi. `req.ip` — foydalanuvchining internet manzili. Oldingizda proxy bo‘lsa, `trust proxy` ni sozlang, aks holda proxy’ning manzili chiqadi.

```js
const auth = req.get('Authorization')        // 'Bearer eyJ…'
const key = req.get('Idempotency-Key')
logger.info({ ip: req.ip }, 'login urinishi')
```

**Tipik xato:** `trust proxy` ga `true` yozish: foydalanuvchi soxta IP yozib, so‘rovlar cheklovini aylanib o‘tadi. Aniq son yozing: oldingizda nechta proxy bor.
:::

::: api res.status(code) / res.json(body) / res.send(body) / res.sendStatus(code) ¦ Express
Javob qaytarish. `status` — javob kodi, `json` — obyektni JSON qilib yuboradi, `send` — matn yoki HTML, `sendStatus` — faqat kod.

```js
res.status(201).location(`/api/tasks/${task.id}`).json(task)
res.status(204).end()            // tanasiz
res.sendStatus(404)              // 'Not Found'
```

**Tipik xato:** javobdan keyin `return` yozmaslik: kod davom etib, ikkinchi marta javob bermoqchi bo‘ladi va `ERR_HTTP_HEADERS_SENT` chiqadi. Odat qiling: `return res.status(...).json(...)`.
:::

::: api res.set(name, value) / res.cookie(name, value, options) ¦ Express
`set` — javobga header qo‘shadi. `cookie` — brauzerga cookie saqlatadi.

```js
res.set('Cache-Control', 'no-store')
res.cookie('refresh', token, { httpOnly: true, secure: true, sameSite: 'strict', path: '/api/auth', maxAge: 30 * 864e5 })
res.clearCookie('refresh', { path: '/api/auth' })
```

**Qachon:** kesh sozlamasi, kirish cookie’si (8-bob). **Tipik xato:** `clearCookie` da `path` boshqacha yozilgan: cookie o‘chmay qoladi.
:::

::: api res.redirect([status,] url) ¦ Express
Foydalanuvchini boshqa manzilga yuboradi. Odatda kodi `302`.

```js
res.redirect(303, `/projects/${project.id}`)     // forma POST’idan keyin GET’ga
```

**Tipik xato:** foydalanuvchi bergan manzilga tekshirmasdan yo‘naltirish: begona saytga olib ketishi mumkin. Express 5 da `res.redirect('back')` yo‘q.
:::

## Middleware

**Nima bu.** So‘rov asosiy funksiyangizga yetguncha ishlaydigan oraliq funksiya: `(req, res, next)`. U ma’lumot qo‘shadi (`req.user`), javob qaytaradi yoki `next()` bilan navbatni keyingisiga beradi. Ular **siz yozgan tartibda** ishlaydi.

::: sim express-zanjir | `next()` unutilsa, token bo‘lmasa, baza yiqilsa va tartib buzilsa nima bo‘ladi?
:::

::: api app.use([path,] ...middleware) ¦ Express
Middleware’ni ulaydi: hamma so‘rovga yoki faqat shu manzil bilan boshlanadiganlarga.

```js
app.use(requestId())                           // hamma so‘rovlarga
app.use('/api', apiRateLimit)                  // faqat /api/... ga
app.use('/api/admin', requireRole('admin'))   // admin bo‘limiga
```

**Tipik xato:** kirish tekshiruvini manzillardan **keyin** ulash: ular himoyasiz qoladi.
:::

::: api next() / next(err) / next('route') ¦ Express
`next()` — “men tugatdim, keyingisi ishlasin”. `next(err)` — “xato bo‘ldi”: oddiy funksiyalar o‘tkazib yuborilib, xato funksiyasiga boriladi. `next('route')` — shu manzilning qolgan funksiyalarini o‘tkazib yuboradi.

```js
function requireAuth(req, res, next) {
  const user = verify(req.get('Authorization'))
  if (!user) return res.status(401).set('WWW-Authenticate', 'Bearer').json({ title: 'Login kerak', status: 401 })
  req.user = user
  next()
}
```

**Tipik xato:** na javob, na `next()`: so‘rov osilib qoladi. Funksiyaning har yo‘lida, `catch` da ham, ikkisidan biri bo‘lsin.
:::

### Async funksiyalar va xatolar (Express 5)

Bazaga so‘rov `await` bilan yoziladi va xato berishi mumkin. Express 5 bunday xatoni **o‘zi ushlab**, xato funksiyasiga beradi. Express 4 da esa har joyda `try/catch` yozish kerak edi, aks holda so‘rov osilib qolardi.

```js
// Express 5 — yetarli
app.get('/api/tasks/:id', async (req, res) => {
  const task = await repo.find(req.params.id)       // reject bo‘lsa → xato middleware’i
  if (!task) throw new HttpError(404, 'Vazifa topilmadi')
  res.json(task)
})
```

::: api (err, req, res, next) => {} — xato middleware’i ¦ Express
**To‘rt parametrli** funksiya: faqat xato bo‘lganda ishlaydi. Hamma manzillardan **keyin** ulanadi va har qanday xatoni bir xil ko‘rinishdagi javobga aylantiradi.

```js
export class HttpError extends Error {
  constructor(status, message, extras = {}) { super(message); this.status = status; Object.assign(this, extras) }
}
export const notFound = (req, res) =>
  res.status(404).type('application/problem+json').json({ title: 'Topilmadi', status: 404, instance: req.path })

export const errorHandler = logger => (err, req, res, next) => {
  if (res.headersSent) return next(err)                       // javob boshlangan — Express’ga qoldiramiz
  const status = err.type === 'entity.parse.failed' ? 400 : err.type === 'entity.too.large' ? 413
    : Number.isInteger(err.status) ? err.status : 500
  if (status >= 500) logger.error({ err, reqId: req.id }, 'Kutilmagan xato')
  res.status(status).type('application/problem+json').json({
    title: status >= 500 ? 'Ichki xato' : err.message,
    status,
    instance: req.path,
    ...(status < 500 && err.errors ? { errors: err.errors } : {}),
    requestId: req.id,
  })
}
```

::: izoh
`class HttpError extends Error` :: O‘z xatomiz: xabar bilan birga javob kodini ham saqlaydi. `throw new HttpError(404, 'Topilmadi')` deb yozasiz.
`if (res.headersSent) return next(err)` :: Javob ketib bo‘lgan bo‘lsa, ikkinchisini yubormaydi.
`err.type === 'entity.parse.failed' ? 400` :: JSON buzilgan bo‘lsa — 400, juda katta bo‘lsa — 413, qolgan noma’lum xato — 500.
`if (status >= 500) logger.error(` :: Bizning xatomiz bo‘lsa, tafsiloti jurnalga yoziladi.
`title: status >= 500 ? 'Ichki xato' : err.message` :: Foydalanuvchi ichki tafsilotni ko‘rmaydi.
:::

**Tipik xato:** to‘rtinchi parametrni yozmaslik. Express bu funksiyani parametrlar sonidan taniydi va uchta bo‘lsa, xatoda chaqirmaydi.
:::

## Body parser’lar

So‘rov bilan kelgan ma’lumot avval oddiy baytlar bo‘ladi. **Body parser** uni o‘qib, tushunarli ko‘rinishga keltiradi.

::: api express.json({ limit, strict, type }) ¦ Express
JSON’ni o‘qib, obyekt qilib `req.body` ga qo‘yadi. Buzilgan bo‘lsa — `400`, chegaradan katta bo‘lsa — `413`.

```js
app.use(express.json({ limit: '100kb' }))       // standart ham 100kb — aniq yozing
app.post('/api/webhooks/payme', express.raw({ type: 'application/json' }), verifyAndHandle)  // imzo uchun xom tana
```

**Qachon:** oddiy API. **Qachon emas:** to‘lov tizimi yuborgan, imzoli xabarda: imzo asl matn bo‘yicha hisoblanadi, shuning uchun `express.raw()` oling (2-bob).

**Tipik xato:** chegarani `'50mb'` qilish: bitta so‘rov xotirani to‘ldiradi. Fayllar JSON’da emas, alohida yuklanadi.
:::

| Parser | `req.body` | Qachon |
|---|---|---|
| `express.json()` | obyekt | JSON API |
| `express.urlencoded({ extended: false })` | obyekt | HTML forma |
| `express.raw()` | `Buffer` | Webhook imzosi, ikkilik ma’lumot |
| `express.text()` | satr | Oddiy matn |
| `multer`, `busboy` (paket) | fayllar + maydonlar | `multipart/form-data` — fayl yuklash |

## Validatsiya: Zod bilan middleware

**Validatsiya** — kelgan ma’lumot kutilgandek ekanini tekshirish. Express’da tayyori yo‘q, 1-tomdagi **Zod** ni olamiz: bitta sxema ham tekshiradi, ham tip beradi, ham ortiqcha maydonlarni olib tashlaydi.

```js
// tasks/tasks.schema.js
import { z } from 'zod'
export const TaskStatus = z.enum(['todo', 'in_progress', 'done'])
export const CreateTask = z.object({
  title: z.string().trim().min(1, 'Sarlavha bo‘sh').max(200),
  priority: z.coerce.number().int().min(1).max(3).default(2),
  dueDate: z.iso.date().optional(),
  assigneeId: z.string().nullable().optional(),
})
export const ListQuery = z.object({
  status: z.string().transform(s => s.split(',')).pipe(z.array(TaskStatus)).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})
```
<!--try
CreateTask.parse({ title: '  Hisobot ', priority: '1' })
CreateTask.safeParse({ title: '' }).error.issues[0].message
ListQuery.parse({ status: 'todo,done' })
-->

::: izoh
`z.string().trim().min(1, 'Sarlavha bo‘sh').max(200)` :: Matn bo‘lsin, chetidagi bo‘shliqlar olinsin, 1 dan 200 belgigacha.
`z.coerce.number().int().min(1).max(3).default(2)` :: Songa aylantir, butun bo‘lsin, 1–3 oralig‘ida. Yuborilmasa — 2.
`z.iso.date().optional()` :: `2026-12-31` ko‘rinishidagi sana, bo‘lmasa ham bo‘ladi.
`s => s.split(',')` :: `todo,done` ni ro‘yxatga aylantiradi, keyin har birini tekshiradi.
:::

```js
// http/validate.js
export const validate = shapes => (req, res, next) => {
  const errors = []
  req.valid = {}
  for (const part of ['params', 'query', 'body']) {
    if (!shapes[part]) continue
    const r = shapes[part].safeParse(req[part] ?? {})
    if (r.success) req.valid[part] = r.data
    else errors.push(...r.error.issues.map(i => ({ pointer: `/${part}/${i.path.join('/')}`, detail: i.message })))
  }
  if (errors.length) return next(new HttpError(422, 'Validatsiya xatosi', { errors }))
  next()
}

// ishlatish
r.post('/', validate({ body: CreateTask }), async (req, res) => {
  const task = await service.create(req.user, req.valid.body)     // faqat tekshirilgan, tozalangan ma’lumot
  res.status(201).location(`/api/tasks/${task.id}`).json(task)
})
```

::: izoh Tekshiradigan middleware
`for (const part of ['params', 'query', 'body'])` :: Uchala joydan qaysilariga sxema berilgan bo‘lsa, o‘shani tekshiradi.
`if (r.success) req.valid[part] = r.data` :: To‘g‘ri bo‘lsa, tozalangan qiymat `req.valid` ga yoziladi.
`pointer:…` :: Xato bo‘lsa, qaysi maydonda va nima xato ekani yig‘iladi: `/body/title`.
`return next(new HttpError(422, 'Validatsiya xatosi', { errors }))` :: Hammasi bitta 422 javobda qaytadi.
:::

Tekshirilgan qiymat alohida `req.valid` ga yoziladi: Express 5 da `req.query` ni almashtirib bo‘lmaydi va xom ma’lumot bilan aralashmaydi. Sxemada yo‘q maydonlar **olib tashlanadi**: foydalanuvchi `role: 'admin'` qo‘shib yuborsa, u sizga yetib kelmaydi.

## Xavfsizlik va infratuzilma middleware’lari

Tayyor paketlar, bitta qator bilan ulanadi:

| Paket | Nima qiladi | E’tibor bering |
|---|---|---|
| `helmet` | Himoya headerlarini qo‘shadi | `app.use(helmet())` yetadi |
| `cors` | Qaysi saytlar API’dan foydalanishi mumkin | Aniq ro‘yxat yozing |
| `express-rate-limit` | Juda ko‘p so‘rov yuborganni to‘xtatadi → `429` | Kirish sahifasida qattiqroq; server bir nechta bo‘lsa, Redis kerak |
| `pino-http` | Har so‘rovni jurnalga yozadi | Token va cookie yozilmasin (`redact`) |
| `compression` | Javobni siqadi | Ko‘pincha proxy bajaradi |
| `cookie-parser` | Cookie’ni o‘qib beradi | Kirish cookie’si uchun |

```js
import cors from 'cors'
const allowed = new Set(config.corsOrigins)        // ['https://app.taskflow.uz']
app.use(cors({
  origin: (origin, cb) => cb(null, !origin || allowed.has(origin)),   // origin yo‘q — server-server, curl
  credentials: true,
  maxAge: 600,
}))
```

::: warn CORS’ni hammaga ochmang
`cors({ origin: true, credentials: true })` yozsangiz, istalgan sayt foydalanuvchingizning cookie’si bilan so‘rov yuborib, **javobini o‘qiy oladi**. Bunday sozlama faqat cookie’siz, hammaga ochiq API uchun.
:::

## Testlash: `supertest`

`supertest` dasturga portsiz so‘rov yuboradi va javobini tekshiradi (12-bobda batafsil).

```js
import request from 'supertest'
import { createApp } from '../src/app.js'

test('POST /api/tasks — 422 bo‘sh sarlavhada', async () => {
  const app = createApp({ repo: memoryRepo(), logger: silentLogger })
  const res = await request(app).post('/api/tasks').send({ title: '' })
  expect(res.status).toBe(422)
  expect(res.body.errors[0].pointer).toBe('/body/title')
})
```

Bu bobning mashqlarida sandbox’dagi `request(app)` ayni shu API’ni beradi.

## Express 4 → 5: nima o‘zgardi

Internetdagi misollarning ko‘pi 4-versiya uchun yozilgan, yangi loyiha esa 5-versiyada ochiladi. Ko‘chirib olgan kodingiz g‘alati ishlasa, sababi ko‘pincha shu jadvalda.

| O‘zgarish | Express 4 | Express 5 |
|---|---|---|
| Funksiyadagi xato | Ushlanmaydi, so‘rov osiladi | O‘zi xato funksiyasiga boradi |
| “Qolgan hammasi” manzili | `/files/*` | `/files/*path` |
| Bo‘lmasa ham bo‘ladigan qism | `/:id?` | `{/:id}` |
| Manzilda regex | `/:id(\\d+)` | Yo‘q, validatsiyada tekshiring |
| `req.query` | O‘zgartirsa bo‘ladi | Faqat o‘qiladi |
| `req.body` (parser bo‘lmasa) | `{}` | `undefined` |
| Olib tashlangan | `app.del`, `req.param()`, `res.sendfile`, `res.json(obj, status)`, `res.redirect('back')` | `app.delete`, `req.params/body/query`, `res.sendFile`, `res.status().json()`, `req.get('Referrer')` |
| `res.status()` | Har qanday qiymat | Faqat 100–999 |
| Node.js | 0.10+ | **18+** |

O‘zgarishlarning ko‘pini tayyor skript bajaradi: `npx codemod@latest @expressjs/v5-migration-recipe`.

::: rare
- **`app.param(name, fn)`** — parametr bo‘yicha umumiy ishlov (masalan, `:taskId` ni oldindan yuklash); middleware bilan almashtirsa bo‘ladi. [Hujjat](https://expressjs.com/en/5x/api.html#app.param)
- **Template engine’lar** (`res.render`, Pug, EJS) — server tomonda HTML; API’da kerak emas. [Hujjat](https://expressjs.com/en/guide/using-template-engines.html)
- **`express.static`** — statik fayllar; production’da odatda CDN yoki Nginx. [Hujjat](https://expressjs.com/en/starter/static-files.html)
- **`res.format()`** — `Accept` bo‘yicha turli formatlar. [Hujjat](https://expressjs.com/en/5x/api.html#res.format)
- **`app.locals` / `res.locals`** — so‘rov davomidagi ma’lumot; TypeScript’da tipsiz, `req` ga maydon qo‘shish ko‘proq ishlatiladi. [Hujjat](https://expressjs.com/en/5x/api.html#res.locals)
:::

## Muqobillar

| Freymvork | Yaxshi tomoni | Yomon tomoni | Qachon |
|---|---|---|---|
| **Express 5** | Oddiy, hamma biladi, qo‘shimchasi ko‘p | Tartibni o‘zingiz o‘ylaysiz | Kichik va o‘rta xizmat |
| **Fastify 5** | Tez, tekshirish va jurnal ichida | Qo‘shimcha yozish usulini o‘rganish kerak | So‘rov juda ko‘p bo‘lsa |
| **Hono** | Kichik, hamma joyda ishlaydi | Yangiroq, qo‘shimchasi kamroq | Bun, Deno, bulut chekkasi |
| **Koa** | Juda sodda | Kam rivojlanyapti | Kam tanlanadi |
| **NestJS** | Tartibi tayyor, ko‘p narsa ichida | Ko‘proq o‘rganish kerak | Katta va uzoq yashaydigan API |

## Tipik xatolar

1. **Javobdan keyin `return` yo‘q** — `ERR_HTTP_HEADERS_SENT`.
2. **Na javob, na `next()`** — so‘rov osiladi.
3. **Tartib noto‘g‘ri** — `/:id` aniq manzilni “yutadi”, tekshiruv manzillardan keyin.
4. **Xato funksiyasida 3 ta parametr** — ishlamaydi.
5. **`req.query` tekshirilmagan** — matn yoki massiv bo‘lishi mumkin.
6. **`req.body` to‘g‘ridan-to‘g‘ri bazaga** — foydalanuvchi `role: 'admin'` qo‘shadi.
7. **CORS hammaga ochiq**, `trust proxy: true`.
8. **Xato javobida ichki tafsilot.**
9. **`app.listen` va dastur bitta faylda** — test qilib bo‘lmaydi.
10. **Express 5 da eski manzil yozuvi** — dastur ishga tushmaydi.

## Xavfsizlik

- **Kelgan hamma narsa tekshirilsin:** manzil, `?` dan keyingisi, ma’lumot, header, cookie.
- **Hajm cheklansin,** fayllar alohida yuklansin.
- **`helmet()`** ulangan, `x-powered-by` o‘chirilgan, xatolar bir xil ko‘rinishda.
- **CORS** — aniq ro‘yxat. Cookie ishlatsangiz, CSRF himoyasi ham (8-bob).
- **So‘rovlar soni cheklansin:** kirish, ro‘yxatdan o‘tish, parol tiklash.
- **`trust proxy`** aniq son bo‘lsin.
- **Og‘ir regex** yozmang: bitta so‘rov serverni band qiladi.
- **Eskirgan paketlarni** almashtiring (`csurf` endi yangilanmaydi).

::: new Express 2024–2026
- **Express 5.0** (2024-yil oktabr) — 10 yildan keyingi birinchi katta versiya: `async` xatolarni o‘zi ushlaydi, manzil yozuvi soddalashgan.
- **Express 5.1** (2025-yil mart) dan boshlab `npm install express` 5-versiyani o‘rnatadi. 4-versiyaga faqat tuzatishlar chiqadi. Hozirgisi — 5.3.
- **5.2.0 da `req.query` o‘qilishi o‘zgargan, 5.2.1 da qaytarilgan** — yangilaganda testlarni ishga tushiring.
- **O‘tish uchun tayyor skript** bor (`@expressjs/v5-migration-recipe`).
:::

## Mashqlar

:::: ex oson | Middleware tartibi
Kodni ishga tushirmasdan, konsolda nima chiqishini ayting, keyin tekshiring.

```js
import express from 'express'
const app = express()
app.use((req, res, next) => { console.log('A'); next() })
app.use('/api', (req, res, next) => { console.log('B', req.url); next() })
app.get('/api/tasks', (req, res, next) => { console.log('C'); next() }, (req, res) => { console.log('D'); res.json([]) })
app.use((req, res) => { console.log('404'); res.sendStatus(404) })
await request(app).get('/api/tasks')
await request(app).get('/health')
```
::: ans
Birinchi so‘rov: `A`, `B /tasks` (prefiks `/api` olib tashlangan), `C`, `D`. Ikkinchi: `A`, `404` (`/api` ga mos emas, route yo‘q).
:::
::::

:::: ex oson | Ikki marta javob
Handler ba’zan `ERR_HTTP_HEADERS_SENT` beradi. Topib tuzating.
```js
app.get('/api/tasks/:id', (req, res) => {
  const task = db.find(t => t.id === req.params.id)
  if (!task) res.status(404).json({ title: 'Topilmadi' })
  res.json(task)
})
```
::: ans
404 javobidan keyin `return` yo‘q — kod davom etib `res.json(task)` ni ham chaqiradi. Tuzatish: `if (!task) return res.status(404).json({ title: 'Topilmadi', status: 404 })`.
:::
::::

:::: ex o‘rta | validate() middleware
Zod sxemalari bilan `validate({ params, query, body })` middleware’ini yozing: muvaffaqiyatli bo‘lsa natijalar `req.valid.params/query/body` ga yozilsin; xatoda `422` va `errors: [{ pointer, detail }]` (pointer — `/body/title` ko‘rinishida), barcha qismlarning xatolari birga.
::: ans
```js
export const validate = shapes => (req, res, next) => {
  const errors = []
  req.valid = {}
  for (const part of ['params', 'query', 'body']) {
    if (!shapes[part]) continue
    const r = shapes[part].safeParse(req[part] ?? {})
    if (r.success) req.valid[part] = r.data
    else errors.push(...r.error.issues.map(i => ({ pointer: `/${part}/${i.path.join('/')}`, detail: i.message })))
  }
  if (errors.length) return res.status(422).json({ title: 'Validatsiya xatosi', status: 422, errors })
  next()
}
```
:::
::::

:::: ex o‘rta | Request ID va vaqt
`requestId()` middleware’ini yozing: kiruvchi `X-Request-Id` bo‘lsa (va 64 belgidan oshmasa) shuni, bo‘lmasa yangi UUID’ni `req.id` ga yozsin va javobga `X-Request-Id` header’ini qo‘shsin; javob tugaganda `method path status ms` ko‘rinishida log yozsin.
::: ans
```js
export const requestId = () => (req, res, next) => {
  const incoming = req.get('X-Request-Id')
  req.id = incoming && incoming.length <= 64 ? incoming : crypto.randomUUID()
  res.set('X-Request-Id', req.id)
  const start = performance.now()
  res.on('finish', () => console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Math.round(performance.now() - start)}ms`))
  next()
}
```
Uzunlik cheklovi — log injeksiyasi va katta header’lardan himoya; production’da format tekshiruvi ham qo‘shiladi.
:::
::::

:::: ex qiyin | Tasks router
Vazifalar uchun Express manzillarini yozing: `tasksRouter(repo)`. `repo` — xotiradagi tayyor ombor, metodlari: `list()`, `find(id)`, `create(data)`, `remove(id)`.

- `GET /` — hammasi `{ data }` ko‘rinishida, `?status=` berilsa, shu bo‘yicha filtrlab;
- `GET /:id` — bittasi, topilmasa 404;
- `POST /` — yangi vazifa. `title` bo‘sh bo‘lsa 422, aks holda 201, `Location` sarlavhasi va yaratilgan vazifa (`status: 'todo'`);
- `DELETE /:id` — o‘chirildi 204, topilmadi 404.
::: ans
```js
export function tasksRouter(repo) {
  const r = express.Router()
  r.get('/', (req, res) => {
    const { status } = req.query
    res.json({ data: repo.list().filter(t => !status || t.status === status) })
  })
  r.get('/:id', (req, res) => {
    const t = repo.find(req.params.id)
    if (!t) return res.status(404).json({ title: 'Topilmadi', status: 404 })
    res.json(t)
  })
  r.post('/', (req, res) => {
    const title = String(req.body?.title ?? '').trim()
    if (!title) return res.status(422).json({ title: 'Validatsiya xatosi', status: 422, errors: [{ pointer: '/body/title', detail: 'Bo‘sh' }] })
    const t = repo.create({ title, status: 'todo' })
    res.status(201).location(`/api/tasks/${t.id}`).json(t)
  })
  r.delete('/:id', (req, res) => (repo.remove(req.params.id) ? res.status(204).end() : res.status(404).json({ title: 'Topilmadi', status: 404 })))
  return r
}
```
:::
::::

:::: ex o‘rta | Route tartibi
`GET /api/tasks/stats` har doim `404 Topilmadi` qaytaryapti, `GET /api/tasks/t1` esa ishlaydi. Kodni tuzating.
```js
app.get('/api/tasks/:id', (req, res) => { /* id bo‘yicha qidiradi */ })
app.get('/api/tasks/stats', (req, res) => res.json({ total: db.length }))
```
::: ans
`/api/tasks/:id` birinchi ro‘yxatga olingan va `stats` ni `id` sifatida ushlaydi. Aniq yo‘lni parametrli yo‘ldan **oldin** yozing (yoki `stats` ni `/api/task-stats` kabi alohida resursga chiqaring).
:::
::::

:::: ex o‘rta | requireAuth
`requireAuth(tokens)` middleware’ini yozing: `Authorization: Bearer <token>` bo‘lmasa yoki token `tokens` (Map: token → user) da topilmasa — `401`, `WWW-Authenticate: Bearer` header’i va problem javobi; topilsa `req.user` ni o‘rnatib davom etsin. `Bearer` so‘zi katta-kichik harfga sezgir bo‘lmasin.
::: ans
```js
export const requireAuth = tokens => (req, res, next) => {
  const m = /^Bearer\s+(\S+)$/i.exec(req.get('Authorization') ?? '')
  const user = m && tokens.get(m[1])
  if (!user) return res.status(401).set('WWW-Authenticate', 'Bearer').json({ title: 'Login kerak', status: 401 })
  req.user = user
  next()
}
```
Haqiqiy loyihada token JWT yoki sessiya bo‘ladi (8-bob), lekin middleware shakli o‘zgarmaydi.
:::
::::

:::: ex qiyin | CORS’ni qo‘lda
`cors(allowlist)` middleware’ini kutubxonasiz yozing: `Origin` ro‘yxatda bo‘lsa — `Access-Control-Allow-Origin: <origin>`, `Access-Control-Allow-Credentials: true`, `Vary: Origin`; preflight (`OPTIONS` + `Access-Control-Request-Method`) uchun `Access-Control-Allow-Methods`, `Access-Control-Allow-Headers` (so‘ralganlarini aks ettirib), `Access-Control-Max-Age: 600` va `204`. Ro‘yxatda bo‘lmasa — CORS header’larisiz davom etsin (preflight — 204, lekin ruxsatsiz).
::: ans
```js
export const cors = allowlist => (req, res, next) => {
  const origin = req.get('Origin')
  res.append('Vary', 'Origin')
  const ok = origin && allowlist.includes(origin)
  if (ok) res.set({ 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true' })
  if (req.method === 'OPTIONS' && req.get('Access-Control-Request-Method')) {
    if (ok) res.set({
      'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE',
      'Access-Control-Allow-Headers': req.get('Access-Control-Request-Headers') ?? '',
      'Access-Control-Max-Age': '600',
    })
    return res.status(204).end()
  }
  next()
}
```
`Vary: Origin` — CDN/kesh turli origin’lar uchun javoblarni aralashtirmasligi uchun. Ruxsatsiz origin’ga header qo‘yilmasa, brauzerning o‘zi javobni bloklaydi.
:::
::::

:::: ex qiyin | Rate limiter
`rateLimit({ windowMs, max, key })` middleware’ini yozing (fixed window): `key(req)` bo‘yicha (standart — `req.ip`) oyna ichida `max` dan ortiq so‘rov bo‘lsa — `429`, `Retry-After` (soniyalarda, yuqoriga yaxlitlangan) va problem javobi. Har javobga `RateLimit-Remaining` header’i qo‘shilsin. Vaqt — `Date.now()`.
::: ans
```js
export function rateLimit({ windowMs, max, key = req => req.ip }) {
  const hits = new Map()     // key → { count, resetAt }
  return (req, res, next) => {
    const now = Date.now(), k = key(req)
    let h = hits.get(k)
    if (!h || now >= h.resetAt) { h = { count: 0, resetAt: now + windowMs }; hits.set(k, h) }
    h.count++
    res.set('RateLimit-Remaining', String(Math.max(0, max - h.count)))
    if (h.count > max) {
      res.set('Retry-After', String(Math.ceil((h.resetAt - now) / 1000)))
      return res.status(429).json({ title: 'Juda ko‘p so‘rov', status: 429 })
    }
    next()
  }
}
```
Bitta jarayon xotirasida ishlaydi; bir nechta nusxada umumiy hisoblagich kerak (Redis, 3-tom). Fixed window chegara atrofida 2× portlashga yo‘l qo‘yadi — sliding window yoki token bucket aniqroq (10-bob).
:::
::::

:::: ex o‘rta | Express 5 ga ko‘chirish
Express 4 kodini Express 5 ga moslang va nima uchun o‘zgarganini ayting:
```js
app.get('/files/*', serveFile)
app.get('/api/tasks/:id?', listOrGet)
app.del('/api/tasks/:id', remove)
app.get('/api/report', async (req, res) => { res.json(await buildReport()) })   // xato bo‘lsa osilib qoladi
res.json({ ok: true }, 201)
```
::: ans
```js
app.get('/files/*path', serveFile)                 // wildcard nomlanadi; req.params.path — massiv
app.get('/api/tasks{/:id}', listOrGet)             // ixtiyoriy qism { } ichida
app.delete('/api/tasks/:id', remove)               // app.del olib tashlangan
app.get('/api/report', async (req, res) => { res.json(await buildReport()) })   // Express 5 rad etishni o‘zi ushlaydi
res.status(201).json({ ok: true })                 // res.json(obj, status) olib tashlangan
```
:::
::::

:::: ex oson | app va server
Jamoadoshingiz `app.js` da `app.listen(3000)` ni ham yozgan. Testlar “port band” xatosi bilan tushmoqda. Nima taklif qilasiz?
::: ans
Ilovani yig‘ish (`createApp(deps)`) va ishga tushirishni (`server.js` da `listen`) ajratish. Testlar `request(createApp({ repo: fakeRepo }))` bilan portsiz ishlaydi, har test o‘z bog‘liqliklarini oladi va parallel yuritiladi.
:::
::::

::: q
1. Express `node:http` ustiga nimalarni qo‘shadi va nimalarni qo‘shmaydi?
   = Qo‘shadi: marshrutlash, middleware zanjiri, qulay `req` va `res` (`res.json`, `req.params`), xatolarni bitta joyga yig‘ish. Qo‘shmaydi: validatsiya, autentifikatsiya, baza bilan ishlash, papka tuzilmasi, DI, OpenAPI — bularni o‘zingiz tanlaysiz. Kichik servisda bu erkinlik, katta jamoada esa har loyihaning boshqacha bo‘lib ketishi.
2. Middleware zanjiri qanday ishlaydi; `next()`, `next(err)`, `next('route')` farqi?
   = So‘rov middleware’lardan ulangan tartibda o‘tadi: har biri javob beradi yoki keyingisiga uzatadi. `next()` — keyingisiga; `next(err)` — oddiy middleware’larni o‘tkazib, xato ishlovchisiga; `next('route')` — shu route’ning qolgan handler’larini tashlab, keyingi mos route’ga. Ikkalasini ham qilmasangiz, so‘rov osilib qoladi.
3. Express 5 da async xatolar qanday boshqariladi va Express 4 da nima muammo edi?
   = Express 5 da `async` handler rad etilgan Promise qaytarsa, xato avtomatik `next(err)` ga boradi. Express 4 buni bilmas edi: xato “unhandled rejection” bo‘lib ketar, mijoz esa javobsiz kutib qolardi — shuning uchun har joyda `try/catch` yoki `express-async-errors` yozilardi.
4. Xato middleware’i qayerda ulanadi va qanday tanib olinadi?
   = Hamma route va middleware’lardan **keyin**, eng oxirida. Express uni parametrlar soni bo‘yicha taniydi: aynan **to‘rtta** — `(err, req, res, next)`. `next` ishlatilmasa ham yozilishi shart; uchta bo‘lsa oddiy middleware hisoblanadi va xatolar unga yetmaydi.
5. Nega `req.query` va `req.body` ni sxema bilan tekshirish shart?
   = Ular tashqaridan keladi va shakli kafolatlanmagan: `?status=a&status=b` massiv bo‘ladi, `?filter[x]=1` obyekt bo‘lishi mumkin, `body` ga esa `role: 'admin'` qo‘shib yuborish mumkin. Sxema tipni, uzunlikni va ruxsat etilgan maydonlarni tekshiradi — shundan keyingina qiymat TypeScript tipiga haqiqatda mos bo‘ladi.
6. `trust proxy` va CORS’ning noto‘g‘ri sozlamalari qanday hujumlarga yo‘l ochadi?
   = `trust proxy: true` — har kim `X-Forwarded-For` ni o‘zi yozib, IP’sini soxtalashtiradi: rate limit va IP bo‘yicha loglar ishlamay qoladi. Aniq hop soni yoki proxy manzili beriladi. CORS’da so‘rovdagi `Origin` ni tekshirmasdan qaytarib, `credentials: true` qo‘shish — istalgan sayt kirgan foydalanuvchi nomidan API javobini o‘qiy oladi. Aniq ro‘yxat kerak.
7. `app` va `server` ni ajratish nima beradi?
   = `app` — sozlangan ilova, `server` — tarmoq portini ochgan jarayon. Ajratilsa testda port ochmasdan `request(app)` ishlaydi, testlar parallel yuradi va port to‘qnashuvi bo‘lmaydi; graceful shutdown esa faqat `server.ts` da turadi.
8. Express 4 → 5 migratsiyasidagi asosiy o‘zgarishlar.
   = - Async xatolar avtomatik ushlanadi.
   - Yo‘l sintaksisi yangi (`path-to-regexp` 8): `*` o‘rniga nomlangan `*splat`, ixtiyoriy qism `{/:id}`.
   - Olib tashlangan metodlar: `req.param()`, `res.send(status)`, `app.del()`, `res.redirect('back')`.
   - `req.query` — o‘zgartirib bo‘lmaydigan getter, ichma-ich parserni yoqish kerak; Node 18+.

   Rasmiy codemod ko‘pini o‘zi almashtiradi, qolganini testlar ko‘rsatadi.
:::

::: src
- [Express 5.x API reference](https://expressjs.com/en/5x/api.html)
- [Express: Routing](https://expressjs.com/en/guide/routing.html)
- [Express: Writing middleware](https://expressjs.com/en/guide/writing-middleware.html)
- [Express: Error handling](https://expressjs.com/en/guide/error-handling.html)
- [Express: Migrating to Express 5](https://expressjs.com/en/guide/migrating-5.html)
- [Express: Production best practices — security](https://expressjs.com/en/advanced/best-practice-security.html)
- [Express: v5.1.0 is latest (2025-03-31)](https://expressjs.com/2025/03/31/v5-1-latest-release)
- [Helmet](https://helmetjs.github.io/)
- [cors (npm)](https://github.com/expressjs/cors)
- [express-rate-limit](https://express-rate-limit.mintlify.app/)
- [Zod 4](https://zod.dev/)
- [supertest](https://github.com/ladjs/supertest)
:::
