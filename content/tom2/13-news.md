---
num: 13
title: Yangiliklar: backend ekotizimi 2026-yil dekabr holatida
short: Yangiliklar
en: What changed in 2025–2026
zone: blue
zonename: Ma’lumotnoma
roadmap: har oy qayta ko‘rib chiqish
time: 2 soat
versions: holat — 2026-yil 1-dekabr
lead: Server dasturlashda ham har yili ko‘p narsa o‘zgaradi: yangi versiyalar chiqadi, eskilari tuzatishsiz qoladi, yangi xavflar paydo bo‘ladi. Bobda so‘nggi 15 oydagi muhim o‘zgarishlar bir joyga yig‘ilgan: nima o‘zgardi, TaskFlow’ga qanday ta’sir qiladi va yangiliklarni o‘zingiz qanday kuzatasiz.
---

::: oddiy globus / Yangiliklar / chiqadi | hujjat / Ro‘yxat / nima o‘zgardi | server / Server / rejali yangilanadi
Mashinaning moyi almashtirilmasa, yurib turadi-yu, bir kun to‘xtaydi. Server dasturlari ham shunday: eski versiya jim ishlaydi, lekin teshiklari yopilmaydi. Bob nima o‘zgarganini va qaysi birini shoshilinch qilish kerakligini ko‘rsatadi.
- Versiyangiz eskirganini bilasiz
- Yangilash tartibini tuzasiz
- Muhim xabarni shovqindan ajratasiz
:::

## 15 oylik xronologiya

::: sim yangilik-backend | O‘n besh voqea: har birida nima o‘zgargani va nima qilish kerakligi.
:::

## Joriy versiyalar

Jadvaldagi so‘zlar: **LTS** — uzoq muddat tuzatib boriladigan versiya, serverda shuni ishlating. **Maintenance** — faqat xavfsizlik tuzatishlari chiqadi. **EOL** — endi hech narsa tuzatilmaydi, yangilash shart.

| Texnologiya | Holati (2026-12-25) | Izoh | Bob |
|---|---|---|---|
| Node.js | **26** — LTS; 24 — Maintenance (2028-04 gacha); 22 — Maintenance (2027-04-30 gacha) | 20 — EOL; 27 — hali sinovda | 1–2 |
| NestJS | **12.7** | `import` asosida, Node 20.19+/22.12+, TypeScript 6 | 5–6 |
| Express | **5.x** (5.3) | 4.x — Maintenance, 2026-10-01 dan keyin istalgan payt to‘xtaydi | 4 |
| helmet | **9** (2026-12) | Node 22+ kerak; `helmet()` ishlatilishi o‘zgarmadi | 4, 10 |
| Fastify / Hono | 5.x / 4.x | Express o‘rniga ishlatsa bo‘ladi | 4–5 |
| TypeScript | 7.1; NestJS loyihalarida — 6.0 | NestJS dekoratorlari hozircha 6.0 da | 1-tom 3-bob |
| Zod | 4.6 | `z.compile()` (4.5 dan), `z.toJSONSchema()` | 6–7 |
| @nestjs/swagger | 12 | `standardSchemaConverter` | 7 |
| OpenAPI | 3.2 (3.1 ni ko‘proq asbob tushunadi) | Bo‘lib-bo‘lib keladigan javoblar | 7 |
| jose / @nestjs/jwt | 6.x / 12 | — | 8 |
| Vitest / MSW | 5.1 / 3.0 | NestJS 12 ning yangi loyihalarida odatiy | 12 |
| OpenTelemetry JS | 3.x | `@nestjs/observe` — faqat NestJS uchun | 11 |
| Prisma | 8.0 (2026-12-22); qo‘llanma 7.10 ustida | 8 da so‘rov yozish boshqacha, hozircha faqat PostgreSQL | 3-tom |
| PostgreSQL | 19 (18 ham) | `ON CONFLICT DO SELECT`, `uuidv7()` | 3-tom |
| npm / pnpm | 12 / 12 | Paketlarning o‘rnatish skriptlari o‘zi ishlamaydi | 10 |

## Runtime

::: new Node.js 26 va yangi reliz jadvali
**Node 26** (2026-may, LTS — 2026-oktabr): sana va vaqt uchun `Temporal` ichida bor; TypeScript faylini to‘g‘ridan-to‘g‘ri ochadi (`node app.ts`), lekin tiplarni tekshirmaydi, faqat olib tashlaydi.

**Yangi jadval** (Node 27 dan): yilda **bitta** katta versiya, aprelda chiqadi va oktabrda **LTS** bo‘ladi. Oldin faqat juft raqamlilar LTS bo‘lardi, endi hammasi. Versiya raqami yilga mos: 27 — 2027-yil. Har biri 36 oy yashaydi. Oktabrdan martgacha chiqadigan **Alpha** — sinov uchun, serverga qo‘ymang.
:::

| Versiya | Chiqqan | LTS | EOL | Holat (2026-12) |
|---|---|---|---|---|
| 20 | 2023-04 | 2023-10 | **2026-04-30** | EOL — yangilash shart |
| 22 | 2024-04 | 2024-10 | 2027-04-30 | Maintenance |
| 24 | 2025-05 | 2025-10 | 2028-04-30 | Maintenance LTS |
| 25 | 2025-10 | — | 2026-06-01 | EOL |
| **26** | 2026-05 | 2026-10 | 2029-04-30 | **Active LTS** — yangi loyihalar uchun |
| 27 | Alpha: 2026-10; reliz: 2027-04 | 2027-10 | 2030-04 | Alpha |

**Bun va Deno** — Node o‘rniga ishlatsa bo‘ladigan dasturlar. Bun’ni 2025-yil dekabrda **Anthropic sotib oldi**, u ochiq kodli bo‘lib qoldi. Ikkalasi ham kichik skript va xizmatlar uchun yaxshi. TaskFlow’da NestJS va ko‘p kutubxona bor, shuning uchun Node LTS qoladi.

## Framework’lar

::: new NestJS 12 (2026-avgust) va 12.x yangilanishlari
- **`import` asosidagi yadro.** Eski (CommonJS) dasturlar ham ishlayveradi; Node 20.19+ yoki 22.12+ kerak.
- **Standard Schema** — Zod sxemasini to‘g‘ridan-to‘g‘ri beriladi: `@Body({ schema })`, `@Query`, `@Param`, javob va sozlamalarda ham (6–7-boblar).
- **`@nestjs/observe`** — so‘rov qayerda qancha vaqt sarflaganini ko‘rsatadi (11-bob).
- **Buyruqlar** — `nest upgrade` yangilashga yordam beradi, `nest deploy` serverga chiqaradi.
- **Xatolarni topish** — bir xil yoki bir-birini to‘sib qo‘ygan manzillar haqida ogohlantiradi.
- **Eskisini buzadigani** — NATS klienti almashdi, GraphQL’da `subscriptions-transport-ws` o‘rniga `graphql-ws`.
- **12.1** — `app.enableCsrfProtection()` va `app.useSecurityHeaders()` (8, 10-boblar).
:::

| Yangilik | Nima o‘zgardi | Siz nima qilasiz |
|---|---|---|
| **Express 5** | Endi asosiy versiya shu; 4.x faqat xavfsizlik uchun | Express 4 da bo‘lsangiz, o‘tishni rejalang; yordamchi dastur bor (4-bob) |
| **@nestjs/swagger 12** | Zod sxemalarini tushunadi, `nullable` boshqacha yoziladi | Hujjat fayli o‘zgarganini tekshiring (7-bob) |
| **Prisma 7** (2025-11) | Rust qismi olib tashlandi, `prisma.config.ts` paydo bo‘ldi | O‘tish yo‘li 3-tomda |
| **Prisma 8** (2026-12-22) | Qaytadan yozilgan, so‘rovlar boshqacha. `npm i prisma` endi 8 ni o‘rnatadi | Mavjud loyihada `prisma@7` ni yozib qo‘ying (3-tom, 6-bob) |
| **TypeScript 7.0 → 7.1** (2026-07, 2026-12) | Kompilyator Go’da qayta yozilgan, 8–12 marta tez | NestJS 12 hozircha 6.0 da; 7 ni faqat tez tekshirish uchun ishlating |

## Standartlar va kontraktlar

**Standart** — hamma kelishib olgan qoida: shunga amal qilsangiz, boshqa dasturlar sizniki bilan gaplasha oladi. Oxirgi ikki yilda chiqqanlari:

| Standart | Sana | Nima haqida | Bob |
|---|---|---|---|
| **OpenAPI 3.2** | 2025-09 | Bo‘lib-bo‘lib keladigan javoblar, `QUERY` metodi | 7 |
| **Standard Schema** | 2025 | Zod, Valibot, ArkType uchun umumiy ko‘rinish: NestJS istalgan birini qabul qiladi | 6 |
| **RFC 9745** (Deprecation header) | 2025-03 | “Bu versiya eskirgan” degan standart header | 7 |
| **RFC 9700** (OAuth 2.0 Security BCP) | 2025-01 | “Google bilan kirish” qoidalari: PKCE hammaga shart | 8 |
| **NIST SP 800-63B-4** | 2025-08 | Parol 15 belgi, muntazam almashtirish talab qilinmaydi | 8 |
| **OWASP Top 10:2025** (veb) | 2025-11 | Ikki yangi xavf: A03 va A10 | 10 |

**OWASP Top 10:2025** — saytlardagi eng ko‘p uchraydigan o‘nta xavf (API uchun alohida ro‘yxat bor):

| № | Xavf |
|---|---|
| A01 | Ruxsatlar tekshirilmagan |
| A02 | Sozlama xatosi |
| **A03** | **Siz ishlatadigan paketlar buzilgan** (yangi) |
| A04 | Shifrlash xatosi |
| A05 | Injeksiya |
| A06 | Loyiha boshidan noto‘g‘ri o‘ylangan |
| A07 | Kirish tizimi zaif |
| A08 | Ma’lumot yoki kod almashtirilgani tekshirilmagan |
| A09 | Jurnal va ogohlantirish yo‘q |
| **A10** | **Xato holatlar noto‘g‘ri hal qilingan** (yangi) |

Yangi ikkitasidan saboq: paketlarni ehtiyot bo‘lib yangilang (10-bob) va xato chiqqanda ruxsat bermang, rad eting (6- va 11-boblar).

## Xavfsizlik voqealari

| Sana | Nima bo‘ldi | Saboq |
|---|---|---|
| 2025-09 | `chalk`, `debug` kabi mashhur paketlarga zararli kod qo‘yildi; **Shai-Hulud** — npm’da o‘zi tarqaladigan qurt | Asosiy nishon — o‘rnatish skriptlari va CI’dagi tokenlar. Yangi versiyani darhol o‘rnatmang (`minimumReleaseAge`) |
| 2025-11 | **Shai-Hulud 2.0** — yuzlab paket, CI’dagi maxfiy kalitlar o‘g‘irlandi | CI tokenlariga eng kam huquq bering, almashtirish rejasi bo‘lsin |
| 2025-12 | **React2Shell** (CVE-2025-55182) — parolsiz serverda buyruq ishga tushirish mumkin edi | Next va Nuxt ham server: ularga ham xavfsizlik qoidalari tegishli |
| 2025-12 | npm’ning eski, muddatsiz tokenlari bekor qilindi | Nashr qilish qisqa muddatli token bilan |
| 2026-04 | Node.js 20 tuzatishsiz qoldi | EOL versiyada topilgan teshiklar yopilmaydi |
| 2026-07 | npm 12: paketlarning o‘rnatish skriptlari o‘zi ishlamaydi | Faqat kerakli paketga `allow-scripts` bilan ruxsat bering |

## Testlash va kuzatuv

Testlarni ishlatadigan va serverni kuzatadigan asboblardagi muhim o‘zgarishlar.

| Yangilik | Nima o‘zgardi |
|---|---|
| **Vitest 4** (2025-10) → **Vitest 5** (2026-09) | Brauzerda test qilish barqaror; 5 da tezroq, `vi.when` qo‘shildi |
| **MSW 3** (2026-09) | Faqat ESM, Node 22+, `onUnhandledFrame` |
| **fast-check 5** (2026-12) | `import * as fc`, `fc.assert` doim `await` bilan |
| **k6 2.0** (2026-05) | `expect()`, natija JSON’da; skriptlar deyarli o‘zgarmadi |
| **OpenTelemetry JS 3.0** (2026-11) | Node 22.15+, sozlash qisqardi: `startNodeSdk()` |
| **`@nestjs/observe`** | NestJS uchun tayyor kuzatuv |

## Backend va AI

**MCP** (Model Context Protocol) — AI yordamchilar tashqi dasturlarga ulanadigan ochiq qoida. Ko‘p jamoa o‘z API’si ustiga MCP server quryapti, ya’ni API’ni endi odam emas, AI ham chaqiradi. Bu tomdagi hamma qoida unga ham tegishli: kimligini tekshirish, eng kam ruxsat, so‘rovlarni cheklash, yozib borish. Batafsil 4-tomda.

## Yangiliklarni qanday kuzatish

| Qayerdan | Nima bilasiz | Qanchada bir |
|---|---|---|
| **nodejs.org/blog** va `nodejs-sec` xatlari | Node’ning xavfsizlik versiyalari, odatda oldindan aytiladi | E’lon chiqqanda |
| GitHub → Watch → **Releases** va **Security advisories**: `nestjs/nest`, `expressjs/express`, `prisma/prisma` | Yangi versiya va topilgan teshiklar | O‘zi xabar beradi |
| **endoflife.date** (`/nodejs`, `/nestjs`, `/express`) | Qaysi versiya qachon tuzatishsiz qoladi | Uch oyda |
| Dependabot yoki Renovate, `pnpm audit` | Loyihangizdagi eski va zaif paketlar | Haftada |
| OWASP, Socket va Snyk bloglari | Yangi hujum turlari | Oyda |
| Node Weekly, InfoQ | Umumiy ko‘rinish | Haftada |

::: rule Backend yangilash strategiyasi
1) **Node:** serverda faqat LTS. Yangi LTS chiqqach, 3–6 oyda o‘ting, eskisi tugashidan kamida 6 oy oldin. 2) **Framework’ning katta versiyasi** (Nest 11 → 12): qo‘llanmasini o‘qing, `nest upgrade`, alohida branch, hamma testlar, sinov serveri. 3) **Xavfsizlik tuzatishlari** — jiddiysi 1–3 kunda. 4) **Paketlar** — mayda tuzatishlar avtomatik, kichik versiyalar oyda bir marta, chiqqan kuniyoq emas. 5) **Har katta yangilanishni yozib qo‘ying** (ADR, 11-bob): nima, nega, qanday tekshirildi.
:::

## Mashqlar

:::: ex oson | Versiyalarni tekshirish
TaskFlow serverida va loyihada qaysi versiyalar ishlayotganini va eng so‘nggilarini qanday bilasiz: Node, NestJS paketlari, Express (Nest ostidagi), TypeScript? Buyruqlarni yozing.
::: ans
`node -v`; `pnpm list @nestjs/core @nestjs/common express typescript` (o‘rnatilgan); `pnpm outdated` (eskirganlar va so‘nggilari); `npm view @nestjs/core dist-tags` (`latest`, `next`); `nest info` (Nest CLI — tizim, Node, paket versiyalari); production’da — health endpoint yoki log’da ilova versiyasi va `process.version` (ichki monitoring uchun, ommaga oshkor qilmasdan).
:::
::::

:::: ex oson | Qaysi Node?
2026-yil dekabr:

1. yangi TaskFlow loyihasi
2. Node 22 dagi mavjud servis
3. Node 20 dagi eski servis
4. kutubxona muallifi o‘z paketini kelajak versiyalarga tayyorlamoqchi

Har biriga qaysi versiya va qanday reja?
::: ans
1) Node 26 (Active LTS). 2) Node 22 — 2027-04-30 da EOL: 2027-yil boshigacha 24 yoki to‘g‘ridan-to‘g‘ri 26 ga ko‘chish rejasi. 3) Node 20 — allaqachon EOL: darhol ko‘chish (xavfsizlik tuzatishlari yo‘q); Nest 12 uchun baribir 20.19+ yoki 22.12+ kerak edi. 4) CI matritsasiga Node 27 **Alpha** kanalini qo‘shish (production’da emas) — breaking o‘zgarishlarni erta ko‘rish.
:::
::::

:::: ex o‘rta | NestJS 11 → 12
TaskFlow Nest 11 da (CommonJS, Jest, class-validator, `@nestjs/swagger` 11, NATS mikroservis klienti). Nest 12 ga ko‘chish rejasini tuzing: nima majburiy, nima ixtiyoriy, nimani tekshirasiz?
::: ans
**Majburiy:** Node 20.19+/22.12+ (yaxshisi 26); `npm i -g @nestjs/cli@latest` va `nest upgrade` (paketlar 12, TypeScript 6, mexanik o‘zgarishlar); NATS klienti v3 ga — mikroservis integratsiyasini qayta sinash; `@nestjs/swagger` 12 — OpenAPI snapshot’lardagi `nullable` farqlari. **Ixtiyoriy:** ESM’ga o‘tish (CJS `require(esm)` orqali ishlaydi), Jest → Vitest, class-validator → Standard Schema (bosqichma-bosqich: yangi endpoint’lar Zod bilan), `@nestjs/observe`, 12.1 dagi `useSecurityHeaders()`/`enableCsrfProtection()` (helmet/csurf o‘rniga). **Tekshiruv:** e2e va avtorizatsiya matritsasi, kontrakt diff (oasdiff), lifecycle hook’lar tartibi (12 da ierarxiya bo‘yicha), staging’da yuklama testi. ADR yozing.
:::
::::

:::: ex o‘rta | engines diapazoni
Paket “shu Node versiyasida ishlayman” deb yozadi: `^20.19.0 || >=22.12.0`. Versiya shunga mos kelishini tekshiradigan `satisfies(version, range)` ni yozing.

- `||` — “yoki”;
- bo‘shliq bilan yozilgan shartlar hammasi bajarilsin: `>=`, `>`, `<=`, `<`, `=` yoki belgisiz (aynan shu);
- `^X.Y.Z` — birinchi raqam o‘zgarmasin: `X > 0` da `>=X.Y.Z <(X+1).0.0`, `X = 0` da `>=0.Y.Z <0.(Y+1).0`;
- `~X.Y.Z` — ikkinchi raqam ham o‘zgarmasin: `>=X.Y.Z <X.(Y+1).0`.

Sinov versiyalari (pre-release) hisobga olinmaydi. NestJS 12 ning `engines.node` qiymati — `^20.19.0 || >=22.12.0`.
::: ans
```js
const parse = v => v.replace(/^v/, '').split('.').map(Number)
const cmp = (a, b) => { for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0 }
function expand(c) {
  if (c.startsWith('^')) {
    const [x, y, z] = parse(c.slice(1))
    return [['>=', [x, y, z]], ['<', x > 0 ? [x + 1, 0, 0] : [0, y + 1, 0]]]
  }
  if (c.startsWith('~')) { const [x, y, z] = parse(c.slice(1)); return [['>=', [x, y, z]], ['<', [x, y + 1, 0]]] }
  const m = c.match(/^(>=|<=|>|<|=)?(.+)$/)
  return [[m[1] ?? '=', parse(m[2])]]
}
const OPS = { '>=': d => d >= 0, '>': d => d > 0, '<=': d => d <= 0, '<': d => d < 0, '=': d => d === 0 }
function satisfies(version, range) {
  const v = parse(version)
  return range.split('||').some(alt => alt.trim().split(/\s+/).flatMap(expand).every(([op, target]) => OPS[op](cmp(v, target))))
}
```
:::
::::

:::: ex o‘rta | Node holati
Node versiyasi hozir ishlatishga yaraydimi? Prelude’dagi `SCHEDULE` jadvaliga (Node’ning rasmiy jadvali uslubida) qarab, `nodeStatus(major, date)` holatini aytsin:

- `alpha` dan oldin yoki ma’lumot yo‘q — `'unreleased'`;
- `alpha ≤ date < start` — `'alpha'`;
- `start ≤ date < lts` (LTS bo‘lmasa `< maintenance`) — `'current'`;
- `lts ≤ date < maintenance` — `'active-lts'`: ishlatish uchun eng yaxshisi;
- `maintenance ≤ date < end` — `'maintenance'`: faqat tuzatishlar chiqadi;
- `date ≥ end` — `'eol'`: qo‘llab-quvvatlanmaydi.

So‘ng `recommend(date)` — shu kunda `active-lts` bo‘lgan eng yangi versiya. Bo‘lmasa, `maintenance` dagi eng yangisi.
::: ans
```js
function nodeStatus(major, date) {
  const s = SCHEDULE[major]
  if (!s) return 'unreleased'
  const d = date.slice(0, 10)
  if (d >= s.end) return 'eol'
  if (d >= s.maintenance) return 'maintenance'
  if (s.lts && d >= s.lts) return 'active-lts'
  if (d >= s.start) return 'current'
  if (s.alpha && d >= s.alpha) return 'alpha'
  return 'unreleased'
}
function recommend(date) {
  const majors = Object.keys(SCHEDULE).map(Number).sort((a, b) => b - a)
  return majors.find(m => nodeStatus(m, date) === 'active-lts') ?? majors.find(m => nodeStatus(m, date) === 'maintenance') ?? null
}
```
ISO sanalarni (`YYYY-MM-DD`) satr sifatida solishtirish mumkin — leksik tartib xronologik tartibga mos.
:::
::::

:::: ex o‘rta | Express 4 loyiha
Sizga Express 4.21 dagi API topshirildi (2026-yil dekabr). Qanday xavflar bor va Express 5 ga ko‘chish rejasi qanday?
::: ans
Xavflar: 4.x — Maintenance, EOL “2026-10-01 dan oldin emas” — ya’ni istalgan payt tuzatishlarsiz qolishi mumkin; eskirgan bog‘liqliklar (`path-to-regexp` 0.1.x ReDoS tarixi). Reja: 1) avval 4.x ning oxirgi patch’iga; 2) `npx codemod@latest @expressjs/v5-migration-recipe` — mexanik o‘zgarishlar; 3) qo‘lda: route sintaksisi (`*` → `*splat`, `:id?` → `{:id}`, regex route’lar), `req.query` endi faqat o‘qish uchun getter, `req.body` body-parser’siz `undefined`, `res.status()` noto‘g‘ri kodda xato, `res.redirect('back')` olib tashlangan; 4) async handler xatolari endi avtomatik `next(err)` ga — qo‘lda `try/catch` o‘ramlarini soddalashtirish; 5) testlar (4-bob mashqlari kabi) va staging.
:::
::::

:::: ex o‘rta | require(esm) xatosi
CommonJS’dagi Nest 11 loyihasi Nest 12 ga yangilandi. Node 20.18 da ilova `ERR_REQUIRE_ESM` beryapti; Node 22.14 da esa ba’zi o‘z paketingiz uchun `ERR_REQUIRE_ASYNC_MODULE`. Nima sabab va yechim?
::: ans
1) `require(esm)` Node 20.19+ va 22.12+ da standart holatda yoqilgan — 20.18 da yo‘q, shuning uchun Nest 12 ning ESM paketlarini `require` qilib bo‘lmaydi: Node’ni yangilang (yaxshisi 26). 2) `ERR_REQUIRE_ASYNC_MODULE` — `require` qilinayotgan ES modulda (yoki uning bog‘liqligida) **top-level `await`** bor; sinxron `require` uni kuta olmaydi. Yechim: o‘sha modulda top-level await’ni olib tashlash (ishga tushirishni funksiyaga), yoki `await import()` dan foydalanish, yoki loyihani ESM’ga o‘tkazish.
:::
::::

:::: ex oson | OWASP 2025 va API Top 10
OWASP Top 10:2025 (veb) bandlarini shu tomning boblari bilan bog‘lang: A01, A02, A03, A05, A07, A09, A10.
::: ans
A01 Broken Access Control → 9-bob (API1, API3, API5). A02 Security Misconfiguration → 10-bob (API8), 4-bob (CORS). A03 Software Supply Chain Failures → 10-bob (sirlar va bog‘liqliklar), 1-tom 7-bob. A05 Injection → 10-bob. A07 Authentication Failures → 8-bob (API2). A09 Security Logging & Alerting Failures → 7-bob (loglar), 10-bob (xavfsizlik hodisalari). A10 Mishandling of Exceptional Conditions → 6-bob (exception filter, fail closed), 11-bob (timeout, circuit breaker).
:::
::::

:::: ex o‘rta | Bun’ga o‘tamizmi?
Jamoada taklif: “Bun endi Anthropic’niki, tezroq — TaskFlow API’ni Bun’ga ko‘chiramiz”. Qanday mezonlar bilan baholaysiz va qaroringiz?
::: ans
Mezonlar: NestJS va ishlatilayotgan paketlar (Prisma, argon2 native moduli, OpenTelemetry instrumentatsiyasi, pino) bilan moslik va jamoaviy tajriba; hosting va Docker image’lar; LTS/qo‘llab-quvvatlash siyosati; o‘lchangan (taxmin emas) foyda — real endpoint’lar bo‘yicha k6 testi; ma’lumotlar bazasi va tarmoq odatda tiqilinch, runtime emas. Qaror (odatiy): production API — Node 26 LTS da qoladi; Bun — skriptlar, CLI, test runner yoki yangi kichik servis uchun sinov sifatida; ADR’da yoziladi va 6 oydan keyin qayta ko‘riladi.
:::
::::

:::: ex oson | Paket buzildi
Ertalab xabar: siz ishlatadigan mashhur npm paketining kecha chiqqan versiyasi zararli (CI token’larini o‘g‘irlaydi). Birinchi bir soatda nima qilasiz?
::: ans
1) Lockfile’lar va CI loglarida o‘sha versiya o‘rnatilganmi — tekshirish (`pnpm why <paket>`, CI tarixi). 2) O‘rnatilgan bo‘lsa — hodisa: o‘sha muhitdagi barcha sirlarni (npm, GitHub, bulut, baza) **almashtirish**, CI runner’larni tozalash. 3) Xavfsiz versiyani lockfile’da qadab qo‘yish (`overrides`), keshlarni tozalash. 4) `minimumReleaseAge` va install skriptlari siyosatini tekshirish — nega himoya ishlamadi. 5) Jamoa va kerak bo‘lsa mijozlarga xabar, post-mortem (3-tom).
:::
::::

::: q
1. Node.js’ning yangi reliz jadvali nimani o‘zgartiradi va production uchun qaysi versiyalar tanlanadi?
   = Node 27 dan boshlab yiliga **bitta** major chiqadi (aprel) va **har biri** LTS bo‘ladi (oktabr); toq/juft farqi yo‘qoladi, erta sinov uchun Alpha kanali. Umumiy umr — 36 oy. Production uchun qoida o‘zgarmaydi: faqat LTS, hozir Node 26 (yoki 24); yangi LTS’ga chiqqach 3–6 oy ichida o‘tiladi.
2. NestJS 12 ning asosiy o‘zgarishlari va mavjud loyihaga ta’siri.
   = ESM core, Standard Schema validatsiyasi (`@Body({ schema })` — Zod, Valibot, ArkType), `@nestjs/observe`, `nest upgrade` va yangi loyihalarda Vitest. Mavjud CommonJS loyiha Node 20.19+ / 22.12+ da ishlayveradi. Tekshirish kerak: lifecycle hook’lar tartibi, OpenAPI snapshot’lari, eski uchinchi tomon paketlari.
3. Express 4 nega xavfli bo‘lib qolmoqda?
   = U faqat xizmat ko‘rsatish (maintenance) bosqichida: yangi imkoniyat yo‘q, 2026-yil oktabrdan keyin xavfsizlik tuzatishlari istalgan payt to‘xtashi mumkin. Bundan tashqari async xatolarni o‘zi ushlamaydi — unutilgan `catch` so‘rovni osib qo‘yadi. Express 5 ga codemod bilan ko‘chish rejasi kerak.
4. Standard Schema nima va u ekotizimda qanday tarqaldi?
   = Validatsiya kutubxonalari uchun umumiy interfeys: sxema obyektida `~standard` maydoni bor va u `validate` funksiyasini beradi. Shu tufayli framework qaysi kutubxona ishlatilganini bilishi shart emas: NestJS 12, tRPC, Hono, forma kutubxonalari Zod, Valibot va ArkType’ni bir xil qabul qiladi.
5. OWASP Top 10:2025 dagi yangi bandlar backend uchun nimani anglatadi?
   = **A03 Software Supply Chain Failures** — bog‘liqliklar ham sizning hujum yuzangiz: lockfile, install skriptlari, kutish muddati, CI token’lari. **A10 Mishandling of Exceptional Conditions** — xato holatlari: tekshiruv xato bersa ruxsat berib yubormaslik (**fail closed**), ichki tafsilotni oshkor qilmaslik, yarim bajarilgan ishni qaytarish.
6. 2025–2026 dagi npm hujumlaridan qanday saboqlar olindi?
   = - Hujum mashhur paketning **o‘g‘irlangan maintainer hisobi** orqali keladi — paket mashhurligi kafolat emas.
   - Zararli kod ko‘pincha **install skriptida** — ularni o‘chirish va faqat ruxsat etilganlarni ochish.
   - Nishon — CI va dasturchi **token’lari**: qisqa umrli, eng kam huquqli; almashtirish rejasi tayyor tursin.
   - Yangi versiyani kutish muddati bilan olish, lockfile’ni qulflash.
7. Yangiliklarni kuzatish va yangilash strategiyangiz qanday?
   = Runtime — faqat LTS, eskisi tugashidan kamida 6 oy oldin ko‘chish. Framework major — alohida branch, rasmiy qo‘llanma, e2e va kontrakt testlari, staging. Critical xavfsizlik relizi — 24–72 soat ichida. Patch’lar avtomatik (Renovate), minor’lar oyiga bir. Manbalar: nodejs.org blogi va `nodejs-sec`, GitHub Releases va Advisories, endoflife.date.
:::

::: src
- [Node.js: Evolving the Release Schedule](https://nodejs.org/en/blog/announcements/evolving-the-nodejs-release-schedule)
- [Node.js Releases](https://nodejs.org/en/about/previous-releases)
- [NestJS v12.0.0 release](https://newreleases.io/project/github/nestjs/nest/release/v12.0.0)
- [InfoQ: NestJS 12 roadmap — ESM (2026-04)](https://www.infoq.com/news/2026/04/nestjs-12-roadmap-esm/)
- [InfoQ: NestJS 12 — observability (2026-10)](https://www.infoq.com/news/2026/10/nestjs-12-observability/)
- [Express: v5.1 va LTS jadvali](https://expressjs.com/en/blog/2025-03-31-v5-1-latest-release)
- [Prisma ORM 7.0.0 e’loni](https://www.prisma.io/blog/announcing-prisma-orm-7-0-0)
- [Anthropic acquires Bun](https://www.anthropic.com/news/anthropic-acquires-bun-as-claude-code-reaches-usd1b-milestone)
- [OWASP Top 10:2025](https://owasp.org/Top10/2025/0x00_2025-Introduction/)
- [OpenAPI Specification 3.2.0](https://spec.openapis.org/oas/v3.2.0.html)
- [endoflife.date: Node.js](https://endoflife.date/nodejs)
:::
