---
num: 12
title: Backend’ni testlash: unit, integratsiya, e2e va xavfsizlik testlari
short: Testlash
en: Testing the backend
zone: navy
zonename: Muhandislik
roadmap: 8- va 31-haftalar
time: 10–12 soat
versions: Vitest 5 · @nestjs/testing 12 · supertest 7 · Testcontainers · MSW 3 · fast-check 5 · k6 2
lead: Test — kod to‘g‘ri ishlayotganini o‘zi tekshiradigan kod. U bo‘lmasa, har o‘zgarishdan keyin hammasini qo‘lda sinash kerak. Serverda test yana uch narsani qo‘riqlaydi: javob ko‘rinishi buzilmasin, begona odam ma’lumotga kira olmasin, tashqi xizmat ishlamaganda dastur yiqilmasin. Bobda test turlari, NestJS’da test yozish, haqiqiy baza bilan tekshirish va ruxsatlar jadvali tushuntiriladi.
---

::: oddiy laptop / O‘zgarish / kiritildi | konveyer / Testlar / minglab tekshiruv | server / Server / ishonch bilan chiqadi
Ko‘prik ochilishidan oldin ustidan yuk mashinalari o‘tkaziladi. Odamlar ustida sinalmaydi. Server uchun yuk mashinalari — testlar: to‘g‘ri javob, begona odam, buzuq ma’lumot, yiqilgan hamkor. Hammasi har o‘zgarishda o‘zi takrorlanadi.
- Qaysi narsaga qaysi test kerakligini bilasiz
- Haqiqiy baza bilan tekshirasiz
- Ruxsatlarni jadvaldan avtomatik sinaysiz
:::

## Qaysi test nimani tekshiradi

Testlar kattaligi bo‘yicha farq qiladi: biri bitta funksiyani, biri butun dasturni tekshiradi. Kichigi tez va ko‘p bo‘ladi, kattasi sekin va kam, lekin haqiqatga yaqinroq.

::: sim test-toplam | Test turlari nisbatini o‘zgartiring: qaysi xato qayerda ushlanadi va hammasi necha daqiqa ketadi.
:::

| Tur | Nimani tekshiradi | Tezligi | TaskFlow’da misol |
|---|---|---|---|
| **Unit** | Bitta funksiya yoki klass, atrofi soxta | Millisekund | Holatni o‘zgartirish qoidasi |
| **Integratsiya** | Kod va haqiqiy baza birga | 10–100 ms | Vazifani saqlash va qayta o‘qish |
| **E2E / API** | Butun dastur, haqiqiy HTTP so‘rov bilan | 10–200 ms | `PATCH /api/v1/tasks/:id` → 412, 422, 200 |
| **Kontrakt** | Javob hujjatdagidekmi | Tez | Har javob sxemadan o‘tadi |
| **Xavfsizlik** | Kim nimaga kira oladi | Tez | Ruxsatlar jadvali |
| **Xossa** | Yuzlab tasodifiy qiymatda qoida buzilmaydimi | O‘rta | Sahifalashda element yo‘qolmaydi |
| **Yuklama** | Ko‘p odam birdan kirsa | Daqiqalar | k6: soniyasiga 200 so‘rov |

**Qoida.** Dastur qoidalari — unit testda (tez, ko‘p). Bazaga so‘rovlar — integratsiyada: soxta bazada SQL xatosi ko‘rinmaydi. Javob ko‘rinishi va ruxsatlar — e2e’da. Hammasini e2e bilan tekshirsangiz sekin bo‘ladi, hammasini soxtalashtirsangiz haqiqiy xato o‘tib ketadi.

## Vitest backend’da

**Vitest** — testlarni ishga tushiradigan dastur, 1-tomdagining o‘zi. NestJS 12 yangi loyihalarga uni o‘zi qo‘yadi. Serverda sozlamasi biroz boshqacha:

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config'
import swc from 'unplugin-swc'                    // Nest DI uchun dekorator metadata’si kerak (esbuild bermaydi)

export default defineConfig({
  plugins: [swc.vite()],
  test: {
    environment: 'node',
    include: ['src/**/*.spec.ts', 'test/**/*.e2e-spec.ts'],
    globalSetup: ['test/global-setup.ts'],        // masalan, Testcontainers bilan Postgres
    pool: 'forks',                                // har ishchi — alohida jarayon (baza ulanishlari uchun xavfsiz)
    coverage: { provider: 'v8', thresholds: { lines: 80, branches: 75 } },
  },
})
```

::: izoh
`plugins: [swc.vite()]` :: NestJS dekoratorlardan tip ma’lumotini oladi, uni SWC saqlab qoladi. Busiz bog‘liqliklar topilmaydi.
`environment: 'node'` :: Testlar brauzerda emas, Node.js’da ishlaydi.
`globalSetup: ['test/global-setup.ts']` :: Hamma testdan oldin bir marta: masalan, bazani ishga tushirish.
`pool: 'forks'` :: Har ishchi alohida jarayon, ular bir-biriga xalaqit bermaydi.
`coverage: { provider: 'v8',…` :: Kodning kamida 80 foiz qatori testlarda ishlagan bo‘lsin.
:::

### Test dublyorlari

Testda haqiqiy narsa (baza, email) o‘rniga qo‘yiladigan soxta nusxa. Turlari:

| Turi | Nima | Qachon |
|---|---|---|
| **Fake** | Haqiqatan ishlaydigan sodda nusxa: ma’lumotni xotirada saqlaydi | Eng yaxshi tanlov |
| **Stub** | Doim tayyor javob qaytaradi | “Hamkor 503 qaytarsa nima bo‘ladi?” |
| **Spy** | Haqiqiysini kuzatadi, chaqiruvlarni yozib boradi | “Xat yuborildimi?” |
| **Mock** | Qanday chaqirilishi oldindan belgilanadi | Kam: kod ozgina o‘zgarsa, test buziladi |

Soxta nusxani `vi.mock(...)` bilan emas, NestJS’ning o‘zi orqali bering: 5-bobdagi provider’lar aynan shu uchun almashtiriladigan qilingan.

## Nest test moduli

::: api Test.createTestingModule() / overrideProvider() / useMocker() / compile() ¦ @nestjs/testing
Faqat test uchun kichik NestJS dasturini yig‘adi. Istalgan qismini soxtasiga almashtirsa bo‘ladi.

```ts
describe('TasksService', () => {
  let service: TasksService
  let repo: MemoryTasksRepository

  beforeEach(async () => {
    repo = new MemoryTasksRepository()
    const moduleRef = await Test.createTestingModule({
      providers: [TasksService, { provide: TASKS_REPO, useValue: repo }, { provide: CLOCK, useValue: fixedClock('2026-12-01T09:00:00Z') }],
    })
      .useMocker(token => (token === EventEmitter2 ? { emitAsync: vi.fn() } : undefined))   // qolganlari — avtomatik
      .compile()
    service = moduleRef.get(TasksService)
  })

  it('bajarilgan vazifani member qayta ocha olmaydi', async () => {
    await repo.insert(aTask().withStatus('done').build())
    await expect(service.reopen(member, 't1')).rejects.toBeInstanceOf(ForbiddenException)
  })
})
```

::: izoh
`repo = new MemoryTasksRepository()` :: Baza o‘rniga xotirada saqlaydigan soxta nusxa. Har testda yangisi.
`{ provide: TASKS_REPO, useValue: repo }` :: Servis bazani so‘rasa, shu soxtasi beriladi.
`{ provide: CLOCK, useValue: fixedClock(…` :: Soat ham soxta: test doim bir xil vaqtda ishlaydi.
`.useMocker(token => …` :: Qolgan bog‘liqliklarga bo‘sh nusxa qo‘yadi.
`aTask().withStatus('done').build()` :: Bajarilgan vazifa yasaydi.
`.rejects.toBeInstanceOf(ForbiddenException)` :: Kutilayotgan natija: ruxsat yo‘q degan xato chiqsin.
:::

| Metod | Nima qiladi |
|---|---|
| `.overrideProvider(X).useValue/useClass/useFactory` | Modul ichidagi bitta qismni almashtiradi |
| `.overrideGuard(G)`, `.overrideInterceptor`, `.overridePipe`, `.overrideFilter` | Guard, interceptor va boshqalarni almashtiradi |
| `.overrideModule(M).useModule(N)` | Butun modulni almashtiradi |
| `.useMocker(factory)` | Topilmagan bog‘liqliklarga soxta nusxa qo‘yadi |
| `moduleRef.get(X)` / `resolve(X)` | Tayyor obyektni oladi (`resolve` — har so‘rovga alohida yaratiladiganini) |
| `moduleRef.createNestApplication()` | E2E uchun to‘liq dastur |

**Tipik xato:** hamma testda guard’ni o‘chirib qo‘yish. Keyin ruxsatlar hech qayerda tekshirilmay qoladi. O‘rniga test uchun token yasab, haqiqiy guard ishlayversin.
:::

## E2E testlar

**E2E** (end-to-end) — dasturni foydalanuvchi kabi tashqaridan tekshirish: haqiqiy so‘rov yuboriladi va javobi ko‘riladi.

::: api request(app.getHttpServer()) ¦ supertest
Dasturga test ichidan HTTP so‘rov yuboradi, port ochish shart emas (4-bobdagi `request(app)` kabi).

```ts
// test/tasks.e2e-spec.ts
let app: INestApplication
beforeAll(async () => {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(MAILER).useValue(new FakeMailer())
    .compile()
  app = moduleRef.createNestApplication()
  configureApp(app)                    // main.ts bilan BIR XIL: prefiks, versiya, pipe, filter, header’lar
  await app.init()
})
afterAll(() => app.close())

it('PATCH eski versiya bilan — 412 problem', async () => {
  const { body: task } = await api(app, ali).post('/api/v1/projects/p1/tasks').send({ title: 'Hisobot' }).expect(201)
  await api(app, ali).patch(`/api/v1/tasks/${task.id}`).set('If-Match', '"v0"').send({ title: 'X' })
    .expect(412)
    .expect('content-type', /application\/problem\+json/)
})
```

::: izoh
`imports: [AppModule]` :: Butun dastur yig‘iladi, faqat email yuboruvchi soxta.
`configureApp(app)` :: `main.ts` dagi sozlamalarning **aynan o‘zi** qo‘llanadi.
`.set('If-Match', '"v0"')` :: Ataylab eski versiya raqami yuboriladi.
`.expect(412)` :: Server “bu eski nusxa” deb rad etishi kerak.
:::

**Eng muhim qoida:** `main.ts` dagi sozlamalarni **bitta funksiyaga** (`configureApp(app)`) chiqaring va testda ham shuni chaqiring. Aks holda test haqiqiy dasturni emas, tekshiruvsiz boshqa nusxasini sinaydi.
:::

## Haqiqiy baza bilan integratsiya

Bazaga so‘rovlarni soxta baza bilan tekshirsangiz, SQL xatosi, takror qiymat va tranzaksiyalar tekshirilmay qoladi. **Testcontainers** testlar uchun Docker’da haqiqiy PostgreSQL ochadi va oxirida o‘chiradi:

```ts
// test/global-setup.ts
import { PostgreSqlContainer } from '@testcontainers/postgresql'
export default async function setup() {
  const pg = await new PostgreSqlContainer('postgres:18-alpine').start()
  process.env.DATABASE_URL = pg.getConnectionUri()
  await runMigrations(process.env.DATABASE_URL)          // bir marta
  return async () => { await pg.stop() }
}
```

Testlar bir-biriga xalaqit bermasligi uchun har biri tranzaksiya ichida ishlaydi va oxirida bekor qilinadi (`ROLLBACK`), yoki har ishchiga alohida baza beriladi. Batafsil 3-tomda.

::: sim test-baza | Bir vaqtda ishlagan testlar bitta bazaga yozsa nima bo‘ladi — va tuzatishning ikki yo‘li.
:::

## Tashqi HTTP’ni soxtalashtirish

Test **hech qachon** haqiqiy tashqi xizmatga murojaat qilmasin: sekin, pulli va u ishlamasa, testingiz ham yiqiladi. Yo o‘sha xizmat bilan gaplashadigan klassni soxtasiga almashtiring, yo so‘rovni yo‘lda ushlang.

::: api setupServer() / http / HttpResponse ¦ msw/node (MSW 3)
Koddan chiqqan `fetch` so‘rovini tarmoqqa chiqmasdan ushlab, tayyor javob qaytaradi. Kodning o‘zi o‘zgarmaydi.

```ts
import { setupServer } from 'msw/node'
import { http, HttpResponse } from 'msw'

const server = setupServer(
  http.get('https://api.partner.uz/rates', () => HttpResponse.json({ usd: 12650 })),
)
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))     // kutilmagan so‘rov — test xatosi (MSW 2 da: onUnhandledRequest)
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

it('hamkor 503 — keshdagi kursni qaytaradi', async () => {
  server.use(http.get('https://api.partner.uz/rates', () => new HttpResponse(null, { status: 503 })))
  expect(await rates.getUsd()).toEqual({ value: 12600, stale: true })
})
```

::: izoh
`http.get('https://api.partner.uz/rates',…` :: Shu manzilga so‘rov bo‘lsa, tayyor kurs qaytadi.
`server.listen({ onUnhandledFrame: 'error' })` :: Kutilmagan manzilga so‘rov ketsa, test yiqiladi.
`afterEach(() => server.resetHandlers())` :: Bitta testda o‘zgartirilgani keyingisiga o‘tmaydi.
`new HttpResponse(null, { status: 503 })` :: Shu testda hamkor “ishlamayapti”.
`toEqual({ value: 12600, stale: true })` :: Dastur saqlangan eski kursni berishi kerak, yiqilmasligi kerak.
:::

**Boshqa yo‘l:** Undici’ning `MockAgent` i, qo‘shimcha paket kerak emas.
:::

## Vaqt, tasodif va test ma’lumotlari

Test har doim bir xil natija berishi kerak. Buning uchun o‘zgaruvchan narsalarni qo‘lga oling:

- **Vaqt** — soxta soat (5-bob) yoki `vi.useFakeTimers()`. Token muddati shunday tekshiriladi: 15 daqiqa kutib o‘tirmaysiz.
- **Tasodifiy qiymat** — `id` va token yasaydigan narsa ham almashtiriladi. Tasodifiy testlarda **seed** (boshlang‘ich son) yozib qo‘yiladi, shunda xatoni takrorlasa bo‘ladi.
- **Ma’lumotlar** — `aTask().withStatus('done').build()` kabi yordamchi: faqat shu test uchun muhim maydon yoziladi, qolgani o‘zi to‘ldiriladi.
- **Umumiy ma’lumotni bo‘lishmang** — bitta test o‘zgartirsa, boshqasi yiqiladi.

## Avtorizatsiya matritsasi

Bir-ikkita qo‘lda yozilgan test ruxsat xatosini ushlamaydi: kimdir yangi manzil qo‘shadi va testini unutadi. Yechim — “kim nima qila oladi” **jadvali**, testlar undan o‘zi yaraladi.

::: sim ruxsat-matritsa | Qator va ustunlarni ko‘ring, oxirida unutilgan manzil nima qilishini kuzating.
:::

```ts
const MATRIX = [
  { method: 'get', path: '/api/v1/tasks/:task', expect: { anon: 401, viewer: 200, member: 200, admin: 200, otherOrg: 404 } },
  { method: 'delete', path: '/api/v1/tasks/:task', expect: { anon: 401, viewer: 403, member: 403, admin: 204, otherOrg: 404 } },
  // …
]
describe.each(MATRIX)('$method $path', ({ method, path, expect: want }) => {
  it.each(Object.entries(want))('%s → %i', async (actor, status) => {
    const res = await as(actor)[method](fill(path))
    expect(res.status).toBe(status)
  })
})

// qo‘shimcha: Nest marshrutlari ro‘yxatidan matritsada yo‘q endpoint’ni topish
it('har endpoint matritsada', () => expect(listRoutes(app).filter(r => !inMatrix(r))).toEqual([]))
```

::: izoh
`const MATRIX = [` :: Har qator: manzil va har kim uchun kutilgan javob kodi.
`describe.each(MATRIX)` :: Har qatorga alohida testlar guruhi yaratadi.
`it.each(Object.entries(want))` :: Har odam uchun bitta test: “viewer → 403”.
`as(actor)[method](fill(path))` :: Shu odam nomidan so‘rov yuboradi.
`listRoutes(app).filter(r => !inMatrix(r))` :: Jadvalda yo‘q manzillarni topadi. Bittasi bo‘lsa ham test yiqiladi.
:::

## Kontrakt va xossa testlari

**Kontrakt testi** — e2e’da kelgan javobni hujjatdagi sxemadan ham o‘tkazish: `TaskResponseSchema.parse(res.body)`. Shunda hujjat bilan haqiqat ajralib ketmaydi. Ko‘p jamoa bo‘lsa, **Pact** ishlatiladi: so‘rovchi nima kutishini yozadi, server shuni tekshiradi.

::: api fc.assert / fc.property / arbitraries ¦ fast-check
Bitta misol emas, **qoida** tekshiriladi: “qanday ro‘yxat bo‘lsa ham, sahifalashda element yo‘qolmaydi”. Kutubxona yuzlab tasodifiy qiymat yaratadi. Xato topsa, uni eng kichik misolgacha qisqartirib ko‘rsatadi.

```ts
import * as fc from 'fast-check'

it('cursor pagination hech narsani yo‘qotmaydi va takrorlamaydi', async () => {
  await fc.assert(fc.property(
    fc.uniqueArray(fc.integer({ min: 1, max: 10_000 }), { maxLength: 200 }),
    fc.integer({ min: 1, max: 50 }),
    (ids, limit) => {
      const all = collectAllPages(ids.map(id => ({ id })), limit)       // 3-bobdagi paginate
      expect(all.map(x => x.id)).toEqual([...ids].sort((a, b) => a - b))
    },
  ))
})
```

::: izoh
`fc.uniqueArray(fc.integer({ min: 1, max: 10_000 }),…` :: 200 tagacha takrorlanmas sondan iborat tasodifiy ro‘yxat.
`fc.integer({ min: 1, max: 50 })` :: Sahifa hajmi ham tasodifiy.
`expect(all.map(x => x.id)).toEqual(` :: Hamma sahifani yig‘sak, asl ro‘yxat chiqishi kerak.
:::

**Qachon:** chegaraviy holatlar ko‘p joyda: sahifalash, matnni o‘qish, pul hisobi, ruxsat qoidalari.

**Tipik xato:** `await` ni unutish. fast-check 5 da `fc.assert` doim Promise qaytaradi: `await` siz qoida buzilsa ham test yashil ko‘rinadi.
:::

## Test sifatini o‘lchash

Testlar yashil, lekin ular chindan nimadir ushlaydimi? Buni tekshirishning uch usuli bor.

- **Qamrov (coverage)** — kodning necha foizi testlarda ishladi. Kam bo‘lsa — yomon belgi, ko‘p bo‘lsa — kafolat emas: hech narsani tekshirmaydigan test ham qatorni “ishlatadi”.
- **Mutatsion test** (Stryker) — kodga ataylab xato kiritadi (`>` → `>=`) va testlar buni sezadimi, qaraydi. Sezmasa, o‘sha joy tekshirilmagan ekan.
- **Beqaror (flaky) testlar** — goh o‘tadi, goh yiqiladi. Sababi — vaqt, umumiy ma’lumot yoki tarmoq. Darhol tuzating; qayta ishga tushirish yechim emas.

## Yuklama testi

Ko‘p odam birdan kirsa, server qanday ishlashini tekshiradi. **k6** — shunday “odamlar”ni yaratadigan dastur:

```js
// load/tasks.js — k6
import http from 'k6/http'
import { check, sleep } from 'k6'

export const options = {
  stages: [{ duration: '1m', target: 50 }, { duration: '3m', target: 200 }, { duration: '1m', target: 0 }],
  thresholds: { http_req_duration: ['p(95)<300'], http_req_failed: ['rate<0.01'] },
}
export default function () {
  const r = http.get(`${__ENV.BASE}/api/v1/projects/p1/tasks?limit=20`, { headers: { Authorization: `Bearer ${__ENV.TOKEN}` } })
  check(r, { 'status 200': res => res.status === 200 })
  sleep(1)
}
```

::: izoh
`stages: [{ duration: '1m', target: 50 },…` :: Bir daqiqada 50 ta, keyin 200 ta “odam”gacha ko‘payadi, oxirida kamayadi.
`http_req_duration: ['p(95)<300']` :: Talab: 100 so‘rovdan 95 tasi 300 millisekunddan tez javob olsin.
`http_req_failed: ['rate<0.01']` :: Xatolar 1 foizdan kam bo‘lsin.
`sleep(1)` :: Haqiqiy odam kabi bir soniya kutadi.
:::

Buni haqiqiy serverda emas, unga o‘xshash sinov serverida ishlating. Natija qayer sekinlashtirayotganini ko‘rsatadi: ko‘pincha bu bazadagi so‘rovlar (3-tom).

::: rare
- **`node:test`** — Node’ning o‘rnatilgan test runner’i: `node --test`, `mock.fn()`, `mock.timers`, snapshot; bog‘liqliksiz kichik paketlar uchun. [Hujjat](https://nodejs.org/api/test.html)
- **Pact** — consumer-driven kontrakt testlari. [pact.io](https://docs.pact.io/)
- **Schemathesis** — OpenAPI’dan avtomatik fuzz-testlar (kutilmagan kiritmalar bilan 500 qidirish). [schemathesis.io](https://schemathesis.io/)
- **Stryker** — mutatsion test, Vitest runner bilan. [stryker-mutator.io](https://stryker-mutator.io/)
- **Testcontainers modullari** — Postgres, Redis, Kafka, LocalStack (S3). [node.testcontainers.org](https://node.testcontainers.org/)
- **`app.inject()`** — Fastify adapterida supertest o‘rniga. [NestJS](https://docs.nestjs.com/fundamentals/testing)
:::

## Muqobillar

| Asbob | Qachon |
|---|---|
| **Vitest** | Yangi loyihalar, NestJS 12 |
| **Jest** | Eski NestJS loyihalarining ko‘pchiligi |
| **node:test** | Kichik skript va kutubxonalar, o‘rnatish shart emas |
| **Playwright** | Sayt va API’ni bitta asbob bilan tekshirish |
| **Bruno, Postman** | Qo‘lda sinab ko‘rish; avtomatik testning o‘rnini bosmaydi |

## Tipik xatolar

1. **E2E’da `main.ts` sozlamalari yo‘q** — boshqa dastur tekshiriladi.
2. **Guard testlarda o‘chirilgan** — ruxsat xatosi o‘tib ketadi.
3. **Hammasi soxtalashtirilgan** — kod ozgina o‘zgarsa, testlar buziladi, haqiqiy xatoni esa sezmaydi.
4. **Bazaga so‘rovlar soxta bazada tekshirilgan.**
5. **Test haqiqiy tashqi xizmatga murojaat qiladi.**
6. **Testlar umumiy ma’lumotni o‘zgartiradi.**
7. **`Date.now()` va `Math.random()` to‘g‘ridan-to‘g‘ri** — beqaror test.
8. **Faqat hammasi yaxshi bo‘lgan holat tekshirilgan** — 400, 401, 403, 404, 409 yo‘q.
9. **Faqat foiz ortidan quvish.**

## Xavfsizlik testlari

- [ ] Ruxsatlar jadvali har manzil uchun bor; jadvalda yo‘q manzil testni yiqitadi.
- [ ] Taqiqlangan maydon yuborilsa → 400 yoki 403.
- [ ] Qidiruvga SQL yozilsa → 400, 500 emas.
- [ ] Kirishga ko‘p marta urinilsa → 429 va `Retry-After`.
- [ ] Xato javobida kod qatorlari va ichki matn yo‘q.
- [ ] Token: muddati o‘tgan, boshqa xizmatniki, imzosiz yoki o‘zgartirilgan → 401.
- [ ] Har pull request’da kod, paketlar va maxfiy qiymatlar tekshiriladi (10-bob).

::: new 2025–2026
- **Vitest 5** (2026-09) — tezroq, `vi.when` qo‘shildi, `clearMocks` odatiy holatda yoqilgan.
- **MSW 3** (2026-09) — faqat ESM, Node 22+; `onUnhandledRequest` → `onUnhandledFrame`.
- **NestJS 12** — yangi loyihalar Vitest bilan.
- **fast-check 5** (2026-dekabr) — faqat ESM, Node 22.12+; `import * as fc`, `fc.assert` doim `await` bilan.
- **k6 2.0** (2026-may) — `expect()` tekshiruvlari, natijani JSON’da berish; `k6 pause/scale` olib tashlandi.
- **Node’ning o‘z testlari** — snapshot va soxta vaqt barqarorlashdi.
- **AI yordamchilar** testni tez yozadi, lekin ko‘pincha kodni takrorlaydi. Nimani tekshirishni odam belgilasin (4-tom).
:::

## Mashqlar

:::: ex oson | Qaysi test?
Qaysi tur bilan tekshirasiz (unit, integratsiya, e2e, kontrakt, xossa, yuklama):

1. `transition()` status mashinasi
2. `UNIQUE(org_id, slug)` cheklovi 409 ga aylanadi
3. `GET /tasks` javobi OpenAPI’dagi sxemaga mos
4. 200 so‘rov/s da p95 < 300 ms
5. `parseSort()` har qanday satrda yiqilmaydi va faqat ruxsatli maydonlarni qaytaradi
6. member boshqa tashkilot vazifasini o‘chira olmaydi
::: ans
1) Unit. 2) Integratsiya (haqiqiy Postgres — Testcontainers) + filter uchun e2e. 3) Kontrakt (e2e javobini sxema bilan). 4) Yuklama (k6). 5) Xossa (fast-check). 6) E2E (avtorizatsiya matritsasi).
:::
::::

:::: ex o‘rta | Test ma’lumotlari builder’i
Testda har safar to‘liq vazifa obyektini yozmaslik uchun yordamchi yasang: `aTask()`. Ishlatilishi: `aTask().withStatus('done').build()`.

- Odatdagi qiymatlar: `id` — har safar yangi (`t1`, `t2`…), `title: 'Vazifa'`, `status: 'todo'`, `orgId: 'o1'`, `assigneeId: null`, `version: 1`.
- Ketma-ket chaqirsa bo‘ladigan metodlar: `withStatus(s)`, `assignedTo(userId)`, `inOrg(orgId)`, `with(patch)`.
- `build()` har safar **yangi** obyekt beradi.
- `resetIds()` raqamlashni boshidan boshlaydi.
::: ans
```js
let seq = 0
function resetIds() { seq = 0 }
function aTask() {
  const props = { id: 't' + ++seq, title: 'Vazifa', status: 'todo', orgId: 'o1', assigneeId: null, version: 1 }
  const b = {
    withStatus(s) { props.status = s; return b },
    assignedTo(u) { props.assigneeId = u; return b },
    inOrg(o) { props.orgId = o; return b },
    with(patch) { Object.assign(props, patch); return b },
    build() { return { ...props } },
  }
  return b
}
```
:::
::::

:::: ex o‘rta | Soxta repository va kontrakt testi
Testlar uchun haqiqiy baza o‘rniga xotirada ishlaydigan ombor yozing: `createMemoryTasksRepo()`. U haqiqiysi bilan **bir xil** ishlashi shart, shuning uchun xuddi shu testlar Prisma repository’ga ham qo‘llanadi.

- `insert(task)` — qo‘shadi, `version: 1`;
- `findById(id)` — topadi, yo‘q bo‘lsa `null`;
- `update(id, patch, expectedVersion)` — versiya mos kelmasa `code: 'conflict'`, yo‘q bo‘lsa `code: 'not_found'`, uddalansa `version + 1`;
- `list({ orgId, status })` — `id` tartibida ro‘yxat.

Qaytarilgan obyektlar **nusxa** bo‘lsin: ularni o‘zgartirish omborga ta’sir qilmasin.
::: ans
```js
function createMemoryTasksRepo() {
  const rows = new Map()
  const err = code => Object.assign(new Error(code), { code })
  return {
    async insert(task) { const row = { ...task, version: 1 }; rows.set(row.id, row); return { ...row } },
    async findById(id) { const r = rows.get(id); return r ? { ...r } : null },
    async update(id, patch, expectedVersion) {
      const r = rows.get(id)
      if (!r) throw err('not_found')
      if (r.version !== expectedVersion) throw err('conflict')
      const next = { ...r, ...patch, id: r.id, version: r.version + 1 }
      rows.set(id, next)
      return { ...next }
    },
    async list({ orgId, status } = {}) {
      return [...rows.values()]
        .filter(r => (!orgId || r.orgId === orgId) && (!status || r.status === status))
        .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
        .map(r => ({ ...r }))
    },
  }
}
```
:::
::::

:::: ex qiyin | Avtorizatsiya matritsasini ishga tushiring
Kim qaysi manzilga kira olishi jadvalga yozilgan. Shu jadvalni o‘zi tekshirib chiqadigan `runMatrix(app, matrix, tokens)` ni yozing.

- `matrix` — `[{ method, path, expect: { anon, member, admin, otherOrg } }]`: har kim uchun kutilgan status.
- Har odam nomidan so‘rov yuboring: `anon` — kalitsiz, qolganlari `Authorization: Bearer <tokens[actor]>` bilan. Kelgan statusni kutilgani bilan solishtiring.
- Natija: `{ total, failures: [{ method, path, actor, expected, actual }] }`.

Prelude’dagi ilovada ataylab BOLA xatosi qoldirilgan (begona ma’lumotni ko‘rsa bo‘ladi), funksiyangiz uni topishi kerak.
::: ans
```js
async function runMatrix(app, matrix, tokens) {
  const failures = []
  let total = 0
  for (const { method, path, expect: want } of matrix) {
    for (const [actor, expected] of Object.entries(want)) {
      let req = request(app)[method](path)
      if (actor !== 'anon') req = req.set('Authorization', 'Bearer ' + tokens[actor])
      const res = await req
      total++
      if (res.status !== expected) failures.push({ method, path, actor, expected, actual: res.status })
    }
  }
  return { total, failures }
}
```
:::
::::

:::: ex o‘rta | Barqaror snapshot
`sanitize(value)` yozing: chuqur nusxa, unda UUID’lar → `'<uuid>'`, ISO sana-vaqt satrlari (`2026-12-01T10:00:00.000Z` kabi) → `'<date>'`, `requestId`, `traceId` kalitlari qiymati → `'<id>'`; massivlar va ichma-ich obyektlar ham; asl qiymat o‘zgarmaydi.
::: ans
```js
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
const VOLATILE_KEYS = new Set(['requestId', 'traceId'])
function sanitize(value, key) {
  if (key && VOLATILE_KEYS.has(key)) return '<id>'
  if (Array.isArray(value)) return value.map(v => sanitize(v))
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, sanitize(v, k)]))
  if (typeof value === 'string') return UUID.test(value) ? '<uuid>' : ISO.test(value) ? '<date>' : value
  return value
}
```
:::
::::

:::: ex qiyin | Mini property-based testing
Tasodifiy qiymatlar bilan sinaydigan kichik vosita yozing: `check(property, gens, { runs = 100, seed = 1 })`. U xossani (har doim to‘g‘ri bo‘lishi kerak bo‘lgan qoidani) buzadigan qiymatni qidiradi.

- `gens` — qiymat yasovchilar massivi, har biri `(rng) => qiymat`. `rng` — prelude’dagi `mulberry32(seed)`.
- Xossa `false` qaytarsa yoki xato bersa — `{ ok: false, counterexample, run }`. Hammasi o‘tsa — `{ ok: true, runs }`.
- **Qisqartirish:** xato bergan butun sonlarni nolga yaqinlashtiring (`Math.trunc(x / 2)`, keyin `x - sign(x)`). Xossa baribir buzilsa, kichigini oling: sababini tushunish osonroq.

So‘ng shu vosita bilan berilgan `pageCount` funksiyasidagi xatoni toping.
::: ans
```js
function check(property, gens, { runs = 100, seed = 1 } = {}) {
  const rng = mulberry32(seed)
  const fails = args => { try { return property(...args) === false } catch { return true } }
  for (let run = 1; run <= runs; run++) {
    let args = gens.map(g => g(rng))
    if (!fails(args)) continue
    let improved = true
    while (improved) {
      improved = false
      for (let i = 0; i < args.length; i++) {
        if (!Number.isInteger(args[i]) || args[i] === 0) continue
        for (const cand of [Math.trunc(args[i] / 2), args[i] - Math.sign(args[i])]) {
          const next = args.with(i, cand)
          if (fails(next)) { args = next; improved = true; break }
        }
      }
    }
    return { ok: false, counterexample: args, run }
  }
  return { ok: true, runs }
}
```
`pageCount(total, size)` `Math.floor` ishlatgan — masalan, `total = 9, size = 2` da 4 sahifa (9-element yo‘qoladi); to‘g‘risi `Math.ceil`. Qisqartirish tasodifiy katta misolni (`[537, 23]`) kichik va tushunarli misolga olib keladi. Bu ochko‘z (greedy) qisqartirish — u mahalliy minimumda to‘xtashi mumkin (`[1, 2]` gacha emas); fast-check murakkabroq strategiyalarni ishlatadi.
:::
::::

:::: ex o‘rta | Soxta soat
Testda haqiqiy vaqtni kutmaslik uchun qo‘lda suriladigan soat yozing: `createFakeClock(start = 0)`.

- `now()` — hozirgi vaqt;
- `setTimeout(fn, ms)` — taymer qo‘yadi, id qaytaradi; `clearTimeout(id)` — bekor qiladi;
- `advance(ms)` — vaqtni oldinga suradi va muddati kelgan taymerlarni **vaqt tartibida** ishga tushiradi (teng bo‘lsa, qo‘yilish tartibida).

Taymer ichida qo‘yilgan yangi taymer ham muddati shu oraliqda bo‘lsa, ishlaydi. `fn` ishlayotganda `now()` uning muddatiga teng bo‘lsin.
::: ans
```js
function createFakeClock(start = 0) {
  let t = start, seq = 0
  const timers = new Map()
  return {
    now: () => t,
    setTimeout(fn, ms = 0) { const id = ++seq; timers.set(id, { at: t + ms, fn, id }); return id },
    clearTimeout(id) { timers.delete(id) },
    advance(ms) {
      const end = t + ms
      for (;;) {
        const due = [...timers.values()].filter(x => x.at <= end).sort((a, b) => a.at - b.at || a.id - b.id)[0]
        if (!due) break
        timers.delete(due.id)
        t = due.at
        due.fn()
      }
      t = end
    },
  }
}
```
:::
::::

:::: ex o‘rta | Soxta fetch
Testda internetga chiqmasdan, oldindan yozilgan javobni qaytaradigan `createMockFetch(handlers)` ni yozing (MSW’ning kichik nusxasi).

- Handler — `{ method, path, reply }`. `path` da `:param` bo‘lishi mumkin: `/tasks/:id`.
- `reply({ params, url, body })` → `{ status = 200, json }`.
- Qaytgan funksiya `fetch(url, init)` kabi ishlaydi va `{ ok, status, json() }` beradi.
- Mos handler bo‘lmasa — `Error('Unhandled request: GET https://…')`.
- `calls` — nima so‘ralgani ro‘yxati: `{ method, url, body }`.
::: ans
```js
function createMockFetch(handlers) {
  const calls = []
  const match = (pattern, pathname) => {
    const a = pattern.split('/'), b = pathname.split('/')
    if (a.length !== b.length) return null
    const params = {}
    for (let i = 0; i < a.length; i++) {
      if (a[i].startsWith(':')) params[a[i].slice(1)] = decodeURIComponent(b[i])
      else if (a[i] !== b[i]) return null
    }
    return params
  }
  const fetch = async (input, init = {}) => {
    const url = new URL(input)
    const method = (init.method ?? 'GET').toUpperCase()
    const body = init.body ? JSON.parse(init.body) : undefined
    calls.push({ method, url: url.href, body })
    for (const h of handlers) {
      if (h.method.toUpperCase() !== method) continue
      const params = match(h.path, url.origin + url.pathname)
      if (!params) continue
      const { status = 200, json } = await h.reply({ params, url, body })
      return { ok: status >= 200 && status < 300, status, json: async () => json }
    }
    throw new Error(`Unhandled request: ${method} ${url.href}`)
  }
  fetch.calls = calls
  return fetch
}
```
:::
::::

:::: ex o‘rta | Beqaror test
CI’da ba’zan yiqiladigan test: `it('eskirgan sessiyani tozalaydi', async () => { await sessions.create({ expiresAt: new Date(Date.now() + 1000) }); await sleep(1100); await job.purge(); expect(await sessions.count()).toBe(0) })`. Yana bir test boshqa faylda shu jadvalga yozadi, testlar parallel ishlaydi. Beqarorlik sabablari va tuzatish yo‘llari.
::: ans
Sabablar: 1) haqiqiy vaqt va `sleep` — sekin CI’da `purge` va `Date.now()` oralig‘i farq qiladi, test ham 1 s sekinlashadi; 2) umumiy jadval — parallel test o‘z sessiyasini qo‘shadi, `count()` 0 bo‘lmaydi; 3) `purge` ichidagi vaqt (baza `now()` yoki ilova `Date.now()`) farqi. Tuzatish: soatni DI orqali berish (`clock.advance(1001)`) yoki `vi.setSystemTime`; `sleep` yo‘q; har test o‘z ma’lumotini yaratadi va faqat o‘zinikini tekshiradi (`count({ userId })`) yoki tranzaksiya/sxema bo‘yicha izolyatsiya; vaqt manbai bitta (ilova soati yoki baza `now()`, aralash emas).
:::
::::

:::: ex o‘rta | E2E sozlamasi
Jamoada e2e testlar yashil, lekin production’da: noto‘g‘ri body 500 qaytaryapti (testda 400 edi), yo‘llar `/api/v1/...` (testlarda `/tasks`). Nima sabab va qanday tuzilma bilan oldini olasiz?
::: ans
Testda `createNestApplication()` dan keyin `main.ts` dagi sozlamalar takrorlanmagan yoki boshqacha takrorlangan: production’da global pipe yo‘q (yoki testda qo‘shimcha), prefiks va versiyalash faqat `main.ts` da. Yechim: `export function configureApp(app: INestApplication) { app.setGlobalPrefix('api'); app.enableVersioning(...); app.useGlobalPipes(...); app.useGlobalFilters(...); app.useSecurityHeaders(...); app.enableCsrfProtection(...) }` — `main.ts` ham, testlar ham faqat shuni chaqiradi; yoki global qurilmalarni `APP_PIPE`/`APP_FILTER` bilan modulga ko‘chirish (ular `AppModule` bilan avtomatik keladi). Qo‘shimcha: staging’ga deploy qilingandan keyin qisqa “smoke” testlar.
:::
::::

::: q
1. Test turlari va har biri qanday xatolarni ushlaydi? Nega hammasini e2e yoki hammasini mock bilan yozmaslik kerak?
   = **Unit** — hisob va qoidalar; **integratsiya** — SQL, migratsiya, tranzaksiya, modullar ulanishi; **e2e** — butun yo‘l: validatsiya, guard, status kod; **kontrakt** — mijoz bilan kelishuv. Hammasi e2e bo‘lsa sekin va xato qayerdaligi noma’lum. Hammasi mock bo‘lsa testlar implementatsiyani takrorlaydi: SQL’dagi xato o‘tib ketadi, refaktoring esa hamma testni sindiradi.
2. Fake, stub, spy va mock farqi; nega port’lar uchun fake afzal?
   = **Stub** — tayyor javob beradi. **Spy** — haqiqiysini ishlatib, chaqiruvlarni yozib oladi. **Mock** — kutilgan chaqiruvni tekshiradi. **Fake** — ishlaydigan soddalashtirilgan nusxa (xotiradagi repository). Port uchun fake afzal: test “save chaqirildimi”ni emas, “saqlangandan keyin topiladimi”ni tekshiradi — xulqni, qadamlarni emas.
3. `Test.createTestingModule` bilan provider, guard va modullarni qanday almashtirasiz?
   = `Test.createTestingModule({ imports: [AppModule] })` dan keyin `.overrideProvider(MAILER).useValue(fakeMailer)`, `.overrideGuard(AuthGuard).useValue({ canActivate: () => true })`, `.overrideModule(…)`, so‘ng `.compile()`. Guard’ni faqat boshqa narsani tekshirayotganda almashtiring — aks holda ruxsat xatolari testlardan o‘tib ketadi.
4. E2E testlarda `main.ts` sozlamalari qanday takrorlanadi?
   = `main.ts` dagi sozlamalar — prefiks, versiyalash, global pipe va filter, header’lar — bitta `configureApp(app)` funksiyasiga chiqariladi va testda ham chaqiriladi. Aks holda test **boshqa** ilovani tekshiradi: validatsiya yo‘q, xato formati boshqa, lekin hammasi “yashil”.
5. Repository’ni nega haqiqiy bazada test qilish kerak; Testcontainers qanday ishlaydi?
   = Soxta bazada SQL xatosi, `UNIQUE` va FK cheklovi, indeks, izolyatsiya, `ON CONFLICT` tekshirilmaydi — aynan repository’da xato chiqadigan joylar. Testcontainers test boshida Docker’da haqiqiy PostgreSQL ko‘taradi, ulanish satrini beradi, oxirida o‘chiradi. Tezlik uchun konteyner bir marta ko‘tariladi, testlar esa tranzaksiya yoki alohida sxema bilan ajratiladi.
6. Tashqi HTTP’ni testlarda qanday soxtalashtirasiz?
   = So‘rov darajasida ushlab: `undici` ning `MockAgent` i yoki `msw/node`. Shunda URL, header, tana, timeout va 500 holatlari ham sinaladi, kod esa haqiqiy `fetch` ni ishlatadi. Haqiqiy tashqi API’ga testdan so‘rov yuborilmaydi — sekin, beqaror va pullik; kontraktni alohida, kamdan-kam ishlaydigan test tekshiradi.
7. Avtorizatsiya matritsasi nima va u qanday xatolarni oldini oladi?
   = Jadval: har **rol** × har **endpoint** → kutilgan status. Test hamma katakni aylanib chiqadi, shu jumladan “boshqa tashkilot a’zosi” va “kirmagan”. Yangi endpoint qo‘shilib matritsaga yozilmasa, test yiqiladi — ya’ni unutilgan guard va BOLA production’gacha yetib bormaydi.
8. Property-based va mutatsion testlar nimani o‘lchaydi?
   = **Property-based** (fast-check) — “har qanday kiritma uchun xossa to‘g‘ri”: yuzlab tasodifiy kiritma bilan siz o‘ylamagan chekka holatni topadi va uni eng kichik misolgacha qisqartiradi. **Mutatsion test** (Stryker) — testlarning o‘zini o‘lchaydi: kodga xato kiritadi (`>` → `>=`) va hech bir test yiqilmasa, bu joy aslida tekshirilmagan.
:::

::: src
- [NestJS: Testing](https://docs.nestjs.com/fundamentals/testing)
- [Vitest](https://vitest.dev/)
- [Vitest 5 e’loni (2026-09)](https://v5.cn.vitest.dev/blog/vitest-5)
- [MSW v3.0.0 release notes](https://newreleases.io/project/github/mswjs/msw/release/v3.0.0)
- [supertest](https://github.com/forwardemail/supertest)
- [Testcontainers for Node.js](https://node.testcontainers.org/)
- [MSW: Node.js integratsiyasi](https://mswjs.io/docs/integrations/node)
- [fast-check](https://fast-check.dev/) · [4 → 5 migratsiyasi](https://fast-check.dev/docs/migration-guide/from-4.x-to-5.x/)
- [Stryker Mutator](https://stryker-mutator.io/)
- [Grafana k6](https://grafana.com/docs/k6/latest/) · [k6 2.0](https://grafana.com/blog/k6-2-0-release/)
- [Martin Fowler: Test Double](https://martinfowler.com/bliki/TestDouble.html)
- [Kent C. Dodds: The Testing Trophy](https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications)
- [Node.js test runner](https://nodejs.org/api/test.html)
:::
