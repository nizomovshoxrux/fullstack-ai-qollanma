---
num: 10
title: API xavfsizligi: OWASP API Top 10, rate limit, SSRF, injeksiyalar va webhook’lar
short: Xavfsizlik
en: API security
zone: coral
zonename: Xavfsizlik
roadmap: 13-hafta
time: 10–12 soat
versions: OWASP API Security Top 10 (2023) · @nestjs/throttler · NestJS 12.1 · Cloudflare Turnstile
lead: Kirish va ruxsat tayyor, lekin API’ni boshqa yo‘llar bilan ham buzsa bo‘ladi: minglab so‘rov yuborib to‘xtatish, SMS’lar bilan hisobingizni bo‘shatish, havola orqali ichki tarmoqqa kirish, matn ichiga SQL yozib bazani o‘qish, soxta “to‘lov o‘tdi” xabarini yuborish. Bobda har hujum qanday ishlashi va undan himoya tushuntiriladi, oxirida TaskFlow uchun tekshiruv ro‘yxati bor.
---

::: oddiy laptop:evil / Hujumchi / sinab ko‘radi | darvoza / API himoyasi / cheklaydi | server / Server / ishlayveradi
Do‘konga kirgan odam o‘g‘ri bo‘lmasligi mumkin, lekin mingta savol berib sotuvchini band qilsa, zarar baribir bor. API’ga ham shunday “xushmuomala” hujumlar bo‘ladi: ko‘p so‘rov, soxta xabar, aldovchi havola. Har biriga qarshi aniq to‘siq bor.
- So‘rovlar sonini cheklaysiz
- Soxta “to‘lov o‘tdi” xabarini taniysiz
- O‘nta asosiy xavfni ro‘yxat bo‘yicha tekshirasiz
:::

## Xarita: OWASP API Security Top 10 (2023)

**OWASP** — xavfsizlik mutaxassislari tashkiloti. U API’larda eng ko‘p uchraydigan o‘nta xatoning ro‘yxatini yuritadi.

::: sim owasp-api | Avval hujumga qarab xatoni toping, keyin kartochkani aylantiring.
:::

| № | Inglizcha nomi | Oddiy tilda |
|---|---|---|
| API1 | Broken Object Level Authorization | Raqamni almashtirib, birovning ma’lumotini ochish (9-bob) |
| API2 | Broken Authentication | Kirish, token yoki parolni tiklash zaif (8-bob) |
| API3 | Broken Object Property Level Authorization | Ortiqcha maydonni o‘qish yoki yozish (7, 9-boblar) |
| API4 | Unrestricted Resource Consumption | So‘rov, hajm va xarajat cheklanmagan |
| API5 | Broken Function Level Authorization | Oddiy odam admin ishini qiladi (6, 9-boblar) |
| API6 | Unrestricted Access to Sensitive Business Flows | Botlar odamlar uchun qilingan ishni egallab oladi |
| API7 | Server Side Request Forgery | Server foydalanuvchi bergan ichki manzilni ochadi |
| API8 | Security Misconfiguration | Sozlama xatolari: headerlar, CORS, xato matnlari |
| API9 | Improper Inventory Management | Unutilgan eski versiya va manzillar (7-bob) |
| API10 | Unsafe Consumption of APIs | Boshqa tizimning javobiga tekshirmasdan ishonish |

## Tahdid modeli: avval o‘ylash

**Nima bu.** Yangi narsa yozishdan oldin 15 daqiqa “bu yerda nima yomon bo‘lishi mumkin?” deb o‘ylash. **STRIDE** — hech narsa esdan chiqmasligi uchun oltita savol:

| Harf | Savol | TaskFlow’dagi misol | Himoya |
|---|---|---|---|
| **S** (spoofing) | Kimdir o‘zini boshqa qilib ko‘rsata oladimi? | Soxta “to‘lov o‘tdi” xabari | Imzoni tekshirish |
| **T** (tampering) | Ma’lumotni o‘zgartira oladimi? | `orgId` ni almashtirish | Faqat ruxsat berilgan maydonlar |
| **R** (repudiation) | “Men qilmadim” deya oladimi? | Kim o‘chirgani noma’lum | Kim nima qilganini yozib borish |
| **I** (information disclosure) | Ortiqcha narsa ko‘radimi? | Xato javobida SQL matni | Qisqa xato, javob sxemasi |
| **D** (denial of service) | Xizmatni to‘xtata oladimi? | 10 000 ta eksport so‘rovi | Cheklov va navbat |
| **E** (elevation of privilege) | Huquqini oshira oladimi? | A’zo o‘zini admin qiladi | Ruxsat tekshiruvlari |

## API4: resurs iste’moli

Server cheksiz emas: xotira, vaqt, baza ulanishlari **va pul** (SMS, xat, AI) tugaydi. Shuning uchun har narsaga yuqori chegara qo‘yiladi:

| Nima | TaskFlow’da chegara | Qayerda yoziladi |
|---|---|---|
| So‘rov matni (JSON) | 100 KB | `express.json({ limit })` / Nest `bodyParser` |
| Fayl | 10 MB, bittadan | multer `limits` (7-bob) |
| Bir sahifadagi qatorlar | 100 tagacha | So‘rov sxemasi |
| So‘rovga ketadigan vaqt | 5–30 soniya | Interceptor (6-bob), nginx |
| Kirish urinishlari | Daqiqada 5 ta | Rate limit |
| Oddiy so‘rovlar | Odamga daqiqada 300 ta | Rate limit |
| SMS va xat | Raqamga soatiga 3 ta, kunlik umumiy byudjet | O‘z kodingiz |
| Eksport | Bir vaqtda 1 ta | Navbat (3-tom) |
| Bazaga so‘rov | `statement_timeout` | Baza sozlamasi (3-tom) |

### Rate limit

**Rate limit** — bir odam yoki manzil ma’lum vaqtda nechta so‘rov yubora olishini cheklash. Chegaradan oshsa, `429` qaytadi. Parolni sinab topish, botlar va tasodifiy cheksiz sikldan saqlaydi.

::: sim rate-limit | “Oyna chegarasi” tugmasini bosing: birinchi usul nega ikki baravar ko‘p o‘tkazadi?
:::

| Usul | Qanday ishlaydi | Yaxshi tomoni | Kamchiligi |
|---|---|---|---|
| **Fixed window** | Har daqiqa uchun alohida sanaydi | Eng sodda (4-bobdagi mashq) | Daqiqa chegarasida ikki baravar o‘tib ketadi |
| **Sliding window** | Oxirgi 60 soniyani sanaydi | Adolatli | Ko‘proq hisob |
| **Token bucket** | “Chipta”lar vaqt o‘tishi bilan qo‘shiladi, so‘rov bittasini oladi | Qisqa muddat tez yuborsa bo‘ladi | Sozlash qiyinroq |

::: api ThrottlerModule / @Throttle() / @SkipThrottle() ¦ @nestjs/throttler
NestJS’da so‘rovlarni sanaydigan tayyor guard. Umumiy chegara modulda, alohidasi manzil ustida yoziladi.

```ts
ThrottlerModule.forRoot({
  throttlers: [
    { name: 'short', ttl: seconds(1), limit: 10 },          // portlashga qarshi
    { name: 'long', ttl: minutes(1), limit: 300 },
  ],
  storage: new ThrottlerStorageRedisService(redis),        // bir nechta server — umumiy hisoblagich (3-tom)
})
// providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }]

@Controller('auth')
export class AuthController {
  @Throttle({ short: { limit: 3, ttl: seconds(1) }, long: { limit: 5, ttl: minutes(1) } })
  @Post('login') login() {}
}

@SkipThrottle()
@Controller('health') export class HealthController {}
```

::: izoh
`{ name: 'short', ttl: seconds(1), limit: 10 }` :: Bir soniyada 10 tadan oshmasin — birdan yog‘dirishga qarshi.
`{ name: 'long', ttl: minutes(1), limit: 300 }` :: Bir daqiqada 300 tadan oshmasin. Ikkala chegara birga ishlaydi.
`new ThrottlerStorageRedisService(redis)` :: Hisob Redis’da: serverlar bir nechta bo‘lsa, hammasi bitta sonni ko‘radi.
`@Throttle({ short: { limit: 3,…` :: Kirish manziliga qattiqroq chegara: daqiqada 5 ta.
`@SkipThrottle()` :: Bu yerda cheklov yo‘q: server tirikligini tekshiruvchi tez-tez so‘raydi.
:::

**Kim bo‘yicha sanaladi:** odatda IP manzil bo‘yicha, kirgan odam uchun esa uning `id` si bo‘yicha yaxshiroq (`getTracker`). **Tipik xato:** server nginx orqasida tursa-yu, `trust proxy` sozlanmagan bo‘lsa, hamma foydalanuvchi bitta IP bo‘lib ko‘rinadi va birga bloklanadi.
:::

## API6: sezgir biznes oqimlari

Ba’zan kodda xato yo‘q, lekin odamga mo‘ljallangan ishni **bot minglab marta** bajaradi: soxta hisoblar ochadi, chegirmali tovarni sotib oladi, o‘zining pullik raqamiga SMS yubortirib, sizning hisobingizdan pul ishlaydi.

Himoya:
1. **Qaysi joylar xavfli ekanini aniqlang** — ro‘yxatdan o‘tish, taklif, SMS, to‘lov, eksport.
2. **IP emas, narsa bo‘yicha cheklang** — bitta telefonga soatiga 3 ta SMS, kunlik umumiy byudjet, faqat kerakli davlatlar.
3. **Odam ekanini tekshiring** — CAPTCHA, lekin faqat shu joylarda.
4. **G‘ayrioddiy holatni kuzating** — birdan ko‘p ro‘yxatdan o‘tish.

::: api Turnstile siteverify ¦ Cloudflare
Turnstile — Cloudflare’ning CAPTCHA’si, odatda odam hech narsa bosmaydi. Saytdagi qismi token beradi, serveringiz uni Cloudflare’da tekshirtiradi. Token 5 daqiqa va **bir marta** ishlaydi.

```ts
const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ secret: config.TURNSTILE_SECRET, response: token, remoteip: req.ip }),
  signal: AbortSignal.timeout(3000),
})
const out = await r.json()   // { success, challenge_ts, hostname, action, 'error-codes': [...] }
if (!out.success || out.hostname !== 'app.taskflow.uz' || out.action !== 'signup') throw new ForbiddenException()
```

**Qachon:** ro‘yxatdan o‘tish, parolni tiklash, SMS yuborish. **Har so‘rovga qo‘ymang** — odamlarga xalaqit beradi, mobil ilovada ishlamaydi. **Tipik xato:** faqat saytda tekshirish: server so‘ramasa, bot to‘g‘ridan-to‘g‘ri so‘rov yuboradi.
:::

## API7: SSRF

**Nima bu.** Serveringiz foydalanuvchi yozgan havolani o‘zi ochadi: webhook manzili, “rasmni havoladan yuklash”, havola ko‘rinishi, PDF yasash. Hujumchi u yerga **ichki** manzil yozadi: `http://localhost:6379` (Redis), `http://10.0.0.12/admin` yoki bulut kalitlarini beradigan `http://169.254.169.254/`. Tashqaridan bularga kirib bo‘lmaydi, server esa ichkarida turibdi.

::: sim ssrf | Himoyasiz, himoya bilan va aldov: nom tekshirilgandan keyin o‘zgarsa.
:::

Nega oddiy tekshiruv yetmaydi:
- **Bitta manzil ko‘p xil yoziladi:** `http://2130706433/`, `http://0x7f.1/`, `http://127.1/` — hammasi `127.0.0.1`. Matnni solishtirmang, `new URL()` bilan o‘qib, IP oralig‘ini tekshiring.
- **Nom o‘zgarib qoladi (DNS rebinding):** tekshirganda tashqi manzil edi, ulanganda ichkisi chiqdi. Himoya: nomni bir marta aniqlab, **aynan shu IP’ga** ulaning.
- **Yo‘naltirish:** tashqi sayt “endi `169.254.169.254` ga o‘ting” deydi. `redirect: 'manual'` yozing va har manzilni qayta tekshiring.
- **Eng ishonchlisi** — faqat ma’lum saytlar ro‘yxati (`hooks.slack.com`, `api.telegram.org`) va server ichki tarmoqqa umuman chiqa olmasligi.

## Injeksiyalar

**Nima bu.** Foydalanuvchi yozgan matn **buyruqqa** aylanib ketishi. Matn SQL, terminal buyrug‘i yoki HTML ichiga qo‘shib yuborilsa, hujumchi u yerga o‘z buyrug‘ini yozadi.

::: api Parametrlangan so‘rovlar ¦ pg / Prisma
SQL matni va foydalanuvchi qiymati **alohida** yuboriladi. Baza qiymatni buyruq deb emas, oddiy matn deb oladi, ichida nima yozilgan bo‘lsa ham.

```ts
// ✗ SQL injeksiya: q = "x' OR 1=1 --"
await pool.query(`SELECT * FROM tasks WHERE title LIKE '%${q}%'`)

// ✓ node-postgres: $1, $2 …
await pool.query('SELECT * FROM tasks WHERE org_id = $1 AND title ILIKE $2', [orgId, `%${q}%`])

// ✓ Prisma: tagged template avtomatik parametrlaydi
await prisma.$queryRaw`SELECT * FROM tasks WHERE org_id = ${orgId} AND title ILIKE ${'%' + q + '%'}`
// ✗ $queryRawUnsafe(`… ${q} …`) — nomi bejiz “Unsafe” emas
```

::: izoh
`q = "x' OR 1=1 --"` :: Hujumchi qidiruvga shuni yozdi. Matnga qo‘shilsa, shart doim to‘g‘ri bo‘ladi va hamma qator qaytadi.
`$1 AND title ILIKE $2` :: Qiymatlar o‘rniga raqamli joylar. Haqiqiy qiymatlar ikkinchi argumentda, alohida ketadi.
`prisma.$queryRaw` :: Prisma’da shunday yozilsa, `${...}` lar o‘zi parametrga aylanadi.
`$queryRawUnsafe` :: Bunda aylanmaydi — ishlatmang.
:::

**Ustun nomini** parametr qilib bo‘lmaydi. Uni tayyor ro‘yxatdan oling: `const col = { createdAt: 'created_at', priority: 'priority' }[sort]`. `LIKE` da `%` va `_` maxsus belgi, ularni ham ekranlang.
:::

Boshqa turlari ham shu mantiqda:

| Turi | Hujumchi nima yozadi | Himoya |
|---|---|---|
| **NoSQL** | Parol o‘rniga `{ "$ne": null }` — “bo‘sh bo‘lmasa bo‘ldi” | Sxema: `password: z.string()` |
| **Terminal buyrug‘i** | Fayl nomi: `a.png; rm -rf /` | `execFile` — nom alohida argument bo‘lib ketadi |
| **Fayl yo‘li** | `../../etc/passwd` | Papkadan chiqib ketmaganini tekshirish (2-bob) |
| **Prototype pollution** | `{"__proto__": {"isAdmin": true}}` — hamma obyektga maydon qo‘shiladi | Shu kalitlarni tashlab yuborish, sxema |
| **ReDoS** | Regex soniyalab o‘ylab qoladigan uzun matn | Uzunlikni cheklash, oddiy regex |
| **Saqlangan XSS** | Izohga `<script>`, admin ochganda ishlaydi | Vue o‘zi ekranlaydi; HTML kerak bo‘lsa DOMPurify |
| **Jurnalga soxta qator** | Ismda yangi qator va yolg‘on yozuv | Jurnal JSON ko‘rinishida |

::: api execFile / spawn ¦ node:child_process
Boshqa dasturni ishga tushiradi. `exec` dan farqi: buyruq terminal orqali o‘tmaydi, argumentlar ro‘yxat bo‘lib boradi. Shuning uchun `;` yoki `|` oddiy belgi bo‘lib qoladi.

```ts
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
const run = promisify(execFile)

await run('pdftoppm', ['-png', '-r', '96', inputPath, outPrefix], { timeout: 30_000, maxBuffer: 10 * 1024 * 1024 })
// ✗ exec(`pdftoppm -png ${inputPath} ${outPrefix}`) — shell orqali, injeksiya
```

**Qachon:** rasm yoki PDF ishlash, arxivlash. **Tuzoq:** nom `-` bilan boshlansa, dastur uni sozlama deb tushunadi. Fayl nomlarini o‘zingiz yarating yoki oldiga `--` qo‘ying.
:::

## API8: noto‘g‘ri sozlash

::: api app.useSecurityHeaders() ¦ NestJS 12.1+
Javoblarga xavfsizlik headerlarini qo‘shadi. Ular brauzerga “buni qilma” deb ko‘rsatma beradi. `NestFactory.create()` dan keyin darhol, bir marta yoziladi. Helmet kutubxonasi bilan bir xil.

| Header | Odatiy qiymati | Brauzerga nima deydi |
|---|---|---|
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | Bu saytga faqat `https` bilan kir |
| `Content-Security-Policy` | `default-src 'self'; …` | Begona skriptni ishga tushirma |
| `X-Content-Type-Options` | `nosniff` | Fayl turini o‘zingcha taxmin qilma |
| `X-Frame-Options` | `SAMEORIGIN` | Boshqa sayt bu sahifani o‘z ichiga joylay olmasin |
| `Referrer-Policy` | `no-referrer` | Boshqa saytga o‘tganda manzilni aytma |
| `Cross-Origin-Opener-Policy`, `-Resource-Policy` | `same-origin` | Boshqa saytlardan ajratib tur |
| `X-Powered-By` | olib tashlanadi | Qaysi texnologiya ekani ko‘rinmasin |

```ts
const app = await NestFactory.create(AppModule)
app.useSecurityHeaders({
  strictTransportSecurity: { maxAge: 63072000, preload: true },
  contentSecurityPolicy: false,          // sof JSON API — HTML bermaydi; /docs uchun alohida sozlash
})
// Nest 12.1 dan oldin yoki Express’da: app.use(helmet())
```
:::

Boshqa sozlama xatolari:
- **CORS’da hammaga ruxsat** (4-bob).
- **Xatoda ortiqcha ma’lumot** — kod qatorlari yoki SQL matni ko‘rinadi (6-bob).
- **`trust proxy` noto‘g‘ri** — hamma odam bitta IP bo‘lib ko‘rinadi.
- **Ochiq qolgan sahifalar** — `/debug/env`, `/metrics`, `/docs`.
- **Internetga ochiq baza** yoki odatiy parol bilan (3-tom).
- **`https` yo‘q** yoki eski shifrlash.

## API10: tashqi API’lardan xavfsiz foydalanish

Hamkorning javobi ham begona ma’lumot: u xato qilishi yoki buzilgan bo‘lishi mumkin. Javobini sxema bilan tekshiring, kutish vaqtini cheklang, u ishlamasa ham o‘zingiz ishlab turing (11-bob).

```ts
const res = await fetch(`${PARTNER}/rates`, { signal: AbortSignal.timeout(3000), redirect: 'error' })
if (!res.ok) throw new BadGatewayException()
const rates = RatesSchema.parse(await res.json())       // kutilmagan shakl — xato, bazaga yozilmaydi
```

### Kiruvchi webhook’lar

**Webhook** — boshqa tizim (Payme, Click, Telegram, GitHub) serveringizga o‘zi yuboradigan xabar: “to‘lov o‘tdi”. Manzil ochiq bo‘lgani uchun uni hujumchi ham chaqirishi mumkin. Himoya:

1. **Imzo:** yuboruvchi xabar va maxfiy so‘zdan imzo hisoblaydi. Siz ham hisoblab, solishtirasiz.
2. **Vaqt:** 5 daqiqadan eski xabar qabul qilinmaydi — ushlab olib, qayta yuborishga qarshi.
3. **Takror:** xabar raqami saqlanadi, ikkinchi marta kelsa, ish bajarilmaydi.
4. **Tez javob:** darhol `200`, og‘ir ish navbatda (3-tom).
5. **Maxfiy so‘zni almashtirish:** bir muddat eskisi ham, yangisi ham qabul qilinadi.

::: api NestFactory.create(AppModule, { rawBody: true }) ¦ @nestjs/core
Imzo xabarning **aynan kelgan baytlaridan** hisoblanadi. JSON’ga aylantirib qayta yozsangiz, bo‘shliqlar o‘zgaradi va imzo mos kelmaydi. `rawBody: true` asl baytlarni `req.rawBody` da saqlab turadi.

```ts
const app = await NestFactory.create(AppModule, { rawBody: true })

@Public()
@Post('webhooks/payments')
@HttpCode(200)
async payments(@Req() req: RawBodyRequest<Request>, @Headers('x-signature') sig: string) {
  await this.webhooks.verify(req.rawBody!, sig)        // HMAC + vaqt + doimiy vaqtli solishtirish
  await this.webhooks.enqueue(req.body)                 // idempotentlik: event.id bo‘yicha
}
```
:::

::: sim webhook | Haqiqiy, soxta va takrorlangan webhook.
:::

## Sirlar va ta’minot zanjiri

Ikki narsa ko‘p sizib chiqadi: kodga yozib qo‘yilgan kalit va ishonib o‘rnatilgan begona paket. Ikkalasini ham avtomatik tekshiruv ushlaydi.

- **Maxfiy qiymatlar** (parol, kalit) kodda ham, git’da ham turmasin: muhit o‘zgaruvchilari yoki maxsus saqlagich (Vault, bulutning Secret Manager’i). `gitleaks` ularni commit’dan oldin topadi. Bilib qolingan kalitni **almashtiring** — o‘chirish yetmaydi, git tarixida qoladi.
- **Eng kam huquq:** dastur bazaga hammasini qila oladigan foydalanuvchi bilan ulanmasin.
- **Paketlar:** siz o‘rnatgan paketning o‘zi buzilgan bo‘lishi mumkin. 2025-yilda mashhur npm paketlarining egalaridan hisob o‘g‘irlanib, ichiga maxfiy kalitlarni o‘g‘irlaydigan kod qo‘yilgan (“Shai-Hulud”). Himoya: lockfile, yangi versiyani bir necha kun kutib o‘rnatish (`minimumReleaseAge`), `pnpm audit`, o‘rnatish skriptlarini cheklash.

## Xavfsizlikni tekshirish

| Nima | Asbob | Qachon |
|---|---|---|
| Kodni o‘qib tekshirish (SAST) | Semgrep, CodeQL, `eslint-plugin-security` | Har pull request |
| Paketlar | `pnpm audit`, Socket, Dependabot | Har pull request va har kuni |
| Maxfiy qiymatlar | gitleaks, GitHub secret scanning | Commit oldidan |
| Ishlab turgan saytni sinash (DAST) | OWASP ZAP | Sinov serverida, haftada |
| Ruxsatlar | O‘z testlaringiz: har manzil × “boshqa tashkilot” × “past rol” | Har pull request (12-bob) |
| Mutaxassis tekshiruvi (pentest) | Xavfsizlik kompaniyasi | Yilda bir marta |

**Kuzatib boring:** birdan ko‘paygan 401, 403 va 429 javoblar, bitta IP’dan ko‘p xato parol, noto‘g‘ri webhook imzolari, admin amallari. Biror narsa bo‘lsa, kim nima qilishi oldindan yozib qo‘yilsin (3-tom).

::: rare
- **IETF RateLimit header’lari** (`RateLimit-Policy`, `RateLimit`) — standartlashtirish jarayonida; hozircha ko‘p API `X-RateLimit-*` ishlatadi. [Draft](https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/)
- **mTLS** — servislar orasida ikki tomonlama sertifikat. [Cloudflare](https://www.cloudflare.com/learning/access-management/what-is-mutual-tls/)
- **Request signing (HTTP Message Signatures, RFC 9421)** — so‘rovning o‘zini imzolash. [RFC 9421](https://www.rfc-editor.org/rfc/rfc9421)
- **WAF** (Cloudflare, AWS WAF) — ma’lum hujum naqshlarini chekkada to‘xtatish; kodni tuzatish o‘rnini bosmaydi. [OWASP CRS](https://coreruleset.org/)
- **`--disable-proto=delete`** — Node’da `__proto__` ni butunlay o‘chirish (prototype pollution’ga qarshi qo‘shimcha qatlam). [Node CLI](https://nodejs.org/api/cli.html#--disable-protomode)
- **Permission Model** (`--permission`) — Node jarayoniga fayl, tarmoq, child_process huquqlarini cheklash. [Node](https://nodejs.org/api/permissions.html)
:::

## Tipik xatolar

1. **So‘rovlarni faqat IP bo‘yicha cheklash**, proksi esa sozlanmagan.
2. **SMS va xatga byudjet yo‘q** — bir kechada katta hisob keladi.
3. **Havolani matn sifatida tekshirish** (`url.includes('localhost')`).
4. **SQL ichida `${}`**, `ORDER BY` ga foydalanuvchi yozgan qiymat.
5. **`exec` bilan buyruq ishga tushirish.**
6. **So‘rovni sozlamaga birlashtirish** (`merge(config, req.body)`).
7. **Webhook imzosini qayta yozilgan JSON’dan hisoblash**, vaqtni tekshirmaslik.
8. **Hamkor javobini tekshirmay bazaga yozish.**
9. **Xavfsizlik sozlamalarini “keyinroq”ga qoldirish.**

## TaskFlow xavfsizlik tekshiruv ro‘yxati

Bobdagi hamma himoya bitta ro‘yxatda. Har relizdan oldin o‘tib chiqing.

- [ ] **API1–3, 5:** 8–9-boblar ro‘yxatlari bajarilgan; har manzil uchun ruxsat testlari bor.
- [ ] **API4:** so‘rov, fayl, sahifa va vaqtga chegara; umumiy va kirish uchun rate limit; SMS va xat byudjeti.
- [ ] **API6:** xavfli joylar ro‘yxati; ro‘yxatdan o‘tish va tiklashda Turnstile.
- [ ] **API7:** havolalar — tayyor ro‘yxat yoki to‘liq tekshiruv (IP, yo‘naltirish, vaqt).
- [ ] **API8:** `useSecurityHeaders()`, aniq CORS, qisqa xato matni, `trust proxy`, ochiq qolgan sahifa yo‘q.
- [ ] **API9:** hujjat to‘liq va solishtiriladi; eski versiyalar o‘chirish sanasi bilan (7-bob).
- [ ] **API10:** tashqi javoblar sxema va vaqt chegarasi bilan; webhook: imzo, vaqt, takror.
- [ ] **Injeksiyalar:** faqat parametrli so‘rovlar, `execFile`, sxemalar.
- [ ] **Maxfiy qiymatlar va paketlar:** gitleaks, audit, kutish muddati, bazaga eng kam huquq.

::: new 2025–2026
- **NestJS 12.1** — `useSecurityHeaders()` va `enableCsrfProtection()` ichida bor.
- **@nestjs/throttler** — IPv6 manzillarni guruhlab sanaydi, hujumchi manzilini almashtirib qochib qutulmaydi.
- **npm paketlariga hujumlar (2025)** — shundan keyin npm’da token va nashr qilish qoidalari qattiqlashdi.
- **Node `--permission`** barqaror bo‘ldi (22.13+/23.5+) — dasturga fayl va tarmoqdan foydalanishni cheklaydi.
:::

## Mashqlar

:::: ex oson | Qaysi band?
OWASP API Top 10 ning qaysi bandi:

1. `POST /api/auth/otp` — bitta raqamga daqiqasiga 500 ta SMS
2. avatar “URL’dan yuklash” `http://169.254.169.254/` ni qabul qildi
3. 500 javobida `QueryFailedError: relation "taskz" does not exist`
4. bot 3 daqiqada 2000 ta bepul hisob ochib, har birida sinov AI kreditlarini ishlatdi
5. to‘lov hamkoridan kelgan `amount` maydoni tekshirilmasdan balansga qo‘shildi
6. `/api/v1` o‘chirilgan deb o‘ylangan, lekin eski server hali ishlayapti
::: ans
1) API4 (va API6 — SMS pumping). 2) API7 (SSRF). 3) API8 (batafsil xato). 4) API6 (biznes oqimi). 5) API10 (tashqi API’ga ishonish). 6) API9 (inventarizatsiya).
:::
::::

:::: ex o‘rta | Token bucket
`createTokenBucket({ capacity, refillPerSec, now })` yozing: `take(key, cost = 1)` → `{ allowed, remaining, retryAfterMs }`. Har kalitning chelagi to‘la boshlanadi, to‘ldirish uzluksiz (`elapsed × refillPerSec`), `capacity` dan oshmaydi; `remaining` — butun qismi; rad etilganda `retryAfterMs` — yetarli token bo‘lguncha (yuqoriga yaxlitlangan).
::: ans
```js
function createTokenBucket({ capacity, refillPerSec, now = () => Date.now() }) {
  const buckets = new Map()
  return {
    take(key, cost = 1) {
      const t = now()
      const b = buckets.get(key) ?? { tokens: capacity, at: t }
      b.tokens = Math.min(capacity, b.tokens + ((t - b.at) / 1000) * refillPerSec)
      b.at = t
      buckets.set(key, b)
      if (b.tokens >= cost) {
        b.tokens -= cost
        return { allowed: true, remaining: Math.floor(b.tokens), retryAfterMs: 0 }
      }
      return { allowed: false, remaining: Math.floor(b.tokens), retryAfterMs: Math.ceil(((cost - b.tokens) / refillPerSec) * 1000) }
    },
  }
}
```
Redis’da xuddi shu mantiq Lua skripti bilan atomik bajariladi (3-tom).
:::
::::

:::: ex o‘rta | Ichki manzilmi?
`isPrivateAddress(ip)` yozing: IPv4 (`0/8`, `10/8`, `100.64/10`, `127/8`, `169.254/16`, `172.16/12`, `192.168/16`, `224/4` va undan yuqori) va IPv6 (`::`, `::1`, `fc00::/7`, `fe80::/10`, `ff00::/8`, IPv4-mapped `::ffff:…` — ichidagi IPv4 bo‘yicha) — `true`. Kvadrat qavslar bo‘lishi mumkin.
::: ans
```js
function isPrivateV4(ip) {
  const p = ip.split('.').map(Number)
  if (p.length !== 4 || p.some(n => !Number.isInteger(n) || n < 0 || n > 255)) return true   // shubhali — rad
  const [a, b] = p
  return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)
}
function isPrivateAddress(ip) {
  const s = String(ip).replace(/^\[|\]$/g, '').toLowerCase()
  if (!s.includes(':')) return isPrivateV4(s)
  if (s === '::' || s === '::1') return true
  const mapped = s.match(/^::ffff:(.+)$/)
  if (mapped) {
    const m = mapped[1]
    if (m.includes('.')) return isPrivateV4(m)
    const [hi, lo] = m.split(':').map(h => parseInt(h, 16))
    return isPrivateV4([hi >> 8, hi & 255, lo >> 8, lo & 255].join('.'))
  }
  const first = parseInt(s.split(':')[0] || '0', 16)
  return (first & 0xfe00) === 0xfc00 || (first & 0xffc0) === 0xfe80 || (first & 0xff00) === 0xff00
}
```
:::
::::

:::: ex qiyin | SSRF filtri
Foydalanuvchi havola beradi, server uni o‘zi ochadi. Hujumchi ichki tarmoq manzilini berib, maxfiy ma’lumotni olishi mumkin — bu **SSRF**. Undan himoyalovchi `checkOutboundUrl(input, { resolve, allowPorts = [443] })` ni yozing.

Xato bo‘lsa `status: 400` va `code`:

- `invalid` — manzilni o‘qib bo‘lmadi;
- `scheme` — `https:` emas;
- `credentials` — ichida login yoki parol bor;
- `port` — ruxsat etilmagan port;
- `private` — ichki manzil: to‘g‘ridan-to‘g‘ri IP yozilgan yoki DNS qaytarganlaridan **birortasi** ichki;
- `dns` — manzil topilmadi.

Hammasi joyida bo‘lsa `{ url, address }`: `address` — ulanish uchun birinchi IP. `isPrivateAddress` tayyor.
::: ans
```js
const IP_LITERAL = /^(\d{1,3}(\.\d{1,3}){3}|\[[0-9a-f:.]+\])$/i
async function checkOutboundUrl(input, { resolve, allowPorts = [443] }) {
  const bad = code => Object.assign(new Error('URL rad etildi: ' + code), { status: 400, code })
  let url
  try { url = new URL(input) } catch { throw bad('invalid') }
  if (url.protocol !== 'https:') throw bad('scheme')
  if (url.username || url.password) throw bad('credentials')
  const port = url.port ? Number(url.port) : 443
  if (!allowPorts.includes(port)) throw bad('port')
  const host = url.hostname
  const addresses = IP_LITERAL.test(host) ? [host] : await resolve(host)
  if (!addresses?.length) throw bad('dns')
  if (addresses.some(isPrivateAddress)) throw bad('private')
  return { url, address: addresses[0].replace(/^\[|\]$/g, '') }
}
```
`new URL()` `2130706433`, `0x7f.1`, `127.1` ni `127.0.0.1` ga normallashtiradi — tekshiruv satr emas, haqiqiy IP bo‘yicha. Keyin so‘rov **aynan `address` ga** yuboriladi (DNS rebinding), redirect o‘chiq.
:::
::::

:::: ex o‘rta | Webhook imzosi
**Webhook** — boshqa xizmat yuborgan xabar. U haqiqatan o‘sha xizmatdan kelganini imzo isbotlaydi. `verifyWebhook({ secrets, header, body, now, toleranceSec = 300 })` ni yozing.

- `header` shunday keladi: `t=<unix>,v1=<hex>[,v1=<hex>…]` — vaqt va bir yoki bir nechta imzo.
- To‘g‘ri imzo — `HMAC-SHA256(secret, `${t}.${body}`)`, hex ko‘rinishida.
- Har sirni har `v1` bilan solishtiring, doimiy vaqtli usulda (javob vaqtidan taxmin qilib bo‘lmasin).
- Xatolar `status: 400` va `code`: `header` — shakli noto‘g‘ri, `timestamp` — juda eski yoki kelajakda (|now − t| > tolerance), `signature` — imzo mos emas.
- To‘g‘ri bo‘lsa `true`.
::: ans
```js
async function hmacHex(secret, msg) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(msg)))].map(b => b.toString(16).padStart(2, '0')).join('')
}
async function verifyWebhook({ secrets, header, body, now = Date.now(), toleranceSec = 300 }) {
  const bad = code => Object.assign(new Error('Webhook: ' + code), { status: 400, code })
  const parts = String(header ?? '').split(',').map(p => p.trim().split('='))
  const t = Number(parts.find(([k]) => k === 't')?.[1])
  const sigs = parts.filter(([k]) => k === 'v1').map(([, v]) => v)
  if (!Number.isInteger(t) || sigs.length === 0) throw bad('header')
  if (Math.abs(now / 1000 - t) > toleranceSec) throw bad('timestamp')
  for (const secret of secrets) {
    const expected = await hmacHex(secret, `${t}.${body}`)
    if (sigs.some(s => safeEqualStr(s, expected))) return true
  }
  throw bad('signature')
}
```
:::
::::

:::: ex o‘rta | Xavfsiz birlashtirish
`safeMerge(target, source)` yozing: oddiy obyektlarni chuqur birlashtiradi (massivlar almashtiriladi), `__proto__`, `constructor`, `prototype` kalitlarini o‘tkazib yuboradi, faqat o‘z (own) kalitlar; `target` ni qaytaradi.
::: ans
```js
const BLOCKED = new Set(['__proto__', 'constructor', 'prototype'])
const isPlain = v => v !== null && typeof v === 'object' && !Array.isArray(v)
function safeMerge(target, source) {
  for (const key of Object.keys(source)) {
    if (BLOCKED.has(key)) continue
    const v = source[key]
    if (isPlain(v)) {
      if (!isPlain(target[key]) || !Object.hasOwn(target, key)) target[key] = {}
      safeMerge(target[key], v)
    } else target[key] = v
  }
  return target
}
```
`JSON.parse('{"__proto__": {...}}')` `__proto__` ni **o‘z kalit** sifatida yaratadi — xavf aynan keyingi birlashtirishda: `target['__proto__']` — bu `Object.prototype`.
:::
::::

:::: ex o‘rta | Parametrlangan qidiruv
Vazifalarni qidiradigan SQL’ni xavfsiz yasaydigan `buildTaskSearch(orgId, { q, status, sort = '-createdAt', limit = 20 })` ni yozing. Foydalanuvchi yozgan qiymat SQL matniga qo‘shilmaydi, alohida ro‘yxatda boradi: natija `{ text, values }`.

Matn shu tartibda yig‘iladi:

- `SELECT id, title, status, created_at FROM tasks WHERE org_id = $1`;
- `q` bo‘lsa — `AND title ILIKE $n`, qiymati `%…%`. Ichidagi `\`, `%`, `_` belgilari oddiy belgi bo‘lib qolsin (qochiriladi);
- `status` bo‘lsa — `AND status = ANY($n)`, qiymati massiv;
- `ORDER BY <ustun> ASC|DESC` — faqat `createdAt`, `priority`, `title`;
- `LIMIT $n` — 1 dan 100 gacha.

Ruxsat etilmagan `sort` yoki `limit` — `status: 400`.
::: ans
```js
const SORT = { createdAt: 'created_at', priority: 'priority', title: 'title' }
function buildTaskSearch(orgId, { q, status, sort = '-createdAt', limit = 20 } = {}) {
  const bad = m => Object.assign(new Error(m), { status: 400 })
  const values = [orgId]
  const where = ['org_id = $1']
  if (q) { values.push('%' + q.replace(/[\\%_]/g, c => '\\' + c) + '%'); where.push(`title ILIKE $${values.length}`) }
  if (status?.length) { values.push(status); where.push(`status = ANY($${values.length})`) }
  const desc = sort.startsWith('-')
  const col = SORT[sort.replace(/^[-+]/, '')]
  if (!col) throw bad('Saralash maydoni ruxsat etilmagan')
  const n = Number(limit)
  if (!Number.isInteger(n) || n < 1 || n > 100) throw bad('limit 1–100')
  values.push(n)
  return {
    text: `SELECT id, title, status, created_at FROM tasks WHERE ${where.join(' AND ')} ORDER BY ${col} ${desc ? 'DESC' : 'ASC'} LIMIT $${values.length}`,
    values,
  }
}
```
:::
::::

:::: ex o‘rta | Operator injeksiyasi
Kirish sahifasi parol o‘rniga `{ "password": { "$ne": null } }` yuborib aldanmoqda: baza buni “paroli bo‘sh emas” deb tushunadi va hammani kiritadi (prelude’dagi `findOne` `$ne`, `$gt`, `$regex` ni tushunadi). Tuzating:

- `LoginBody` — Zod sxemasi: `email` — e-pochta, `password` — 1–256 belgili **satr**, boshqa maydon mumkin emas;
- `login(body)` — sxemadan o‘tmasa `status: 400`, foydalanuvchi topilmasa `401`.
::: ans
```js
const LoginBody = z.strictObject({ email: z.email(), password: z.string().min(1).max(256) })
function login(body) {
  const r = LoginBody.safeParse(body)
  if (!r.success) throw Object.assign(new Error('So‘rov noto‘g‘ri'), { status: 400 })
  const user = findOne(USERS, { email: r.data.email.toLowerCase(), password: r.data.password })
  if (!user) throw Object.assign(new Error('E-pochta yoki parol noto‘g‘ri'), { status: 401 })
  return { id: user.id }
}
```
Asosiy saboq — **tur**: kutilgan joyda obyekt kelishi mumkin emas. (Haqiqiy loyihada parol, albatta, xeshlangan — 8-bob.)
:::
::::

:::: ex o‘rta | Turnstile tekshiruvi
**Turnstile** — “odammisiz?” tekshiruvi. Brauzer bergan belgini (token) server Cloudflare’dan so‘rab tekshiradi. `verifyTurnstile(token, { secret, remoteip, expectedAction, expectedHostname, fetchFn, now })` ni yozing.

- Belgi yo‘q — `fetch` chaqirilmaydi, sababi `missing`.
- Bor bo‘lsa, siteverify manziliga `POST` JSON yuboriladi: `secret`, `response`, `remoteip`.
- Natija: `{ ok: true }` yoki `{ ok: false, reason }`.
- `reason`: `failed` — o‘tmadi, `hostname` — boshqa sayt uchun, `action` — boshqa amal uchun, `expired` — 300 soniyadan eski (`challenge_ts`), `unavailable` — tarmoq xatosi. Tekshirib bo‘lmasa ham o‘tkazib yubormang (fail closed).
::: ans
```js
const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
async function verifyTurnstile(token, { secret, remoteip, expectedAction, expectedHostname, fetchFn = fetch, now = Date.now() }) {
  if (!token) return { ok: false, reason: 'missing' }
  let out
  try {
    const r = await fetchFn(SITEVERIFY, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ secret, response: token, remoteip }) })
    out = await r.json()
  } catch { return { ok: false, reason: 'unavailable' } }
  if (!out?.success) return { ok: false, reason: 'failed' }
  if (out.hostname !== expectedHostname) return { ok: false, reason: 'hostname' }
  if (out.action !== expectedAction) return { ok: false, reason: 'action' }
  if (now - Date.parse(out.challenge_ts) > 300_000) return { ok: false, reason: 'expired' }
  return { ok: true }
}
```
:::
::::

:::: ex o‘rta | STRIDE: ilovalar (attachments)
TaskFlow’ga “vazifaga fayl biriktirish” qo‘shilmoqda: yuklash, ko‘rish, o‘chirish, rasm uchun preview. STRIDE bo‘yicha har toifaga kamida bitta tahdid va himoyani yozing.
::: ans
**S:** boshqa foydalanuvchi nomidan yuklash → autentifikatsiya, `uploadedBy` serverda. **T:** faylni almashtirish → obyekt omborida versiya/xesh, yozish faqat server orqali (presigned URL qisqa muddatli, aniq kalit bilan). **R:** “men o‘chirmadim” → audit log. **I:** begona tashkilot fayliga havola → BOLA tekshiruvi, presigned URL’lar 5 daqiqalik, `Content-Disposition: attachment`, ombor ommaviy emas. **D:** ulkan fayllar, minglab yuklash → hajm chegarasi, kvota tashkilotga, rate limit, preview navbatda va timeout bilan. **E:** HTML/SVG fayl orqali XSS (bir domendan ko‘rsatilsa) → fayllar alohida domenda (`files.taskflow-cdn.uz`), turni magic number bo‘yicha tekshirish, SVG’ni rasm sifatida ko‘rsatmaslik yoki tozalash; preview generatori (ImageMagick) — `execFile`, cheklangan konteyner.
:::
::::

:::: ex oson | Javobni tahlil qiling
Production javobi: `HTTP/1.1 500`, `X-Powered-By: Express`, `Access-Control-Allow-Origin: *`, `Access-Control-Allow-Credentials: true`, tana: `{"error":"ER_ACCESS_DENIED_ERROR: Access denied for user 'root'@'10.0.3.7'","stack":"Error: … at /srv/app/node_modules/mysql2/…"}`. Nechta muammo bor va har birini qanday tuzatasiz?
::: ans
1) `X-Powered-By` — texnologiya oshkor: `useSecurityHeaders()`/helmet. 2) `*` + `Credentials: true` — CORS noto‘g‘ri (brauzer baribir rad etadi, lekin sozlama xato): aniq ruxsat ro‘yxati. 3) Xato matni va stack — ichki tafsilotlar: problem filter, 500 da umumiy matn, tafsilot logda `requestId` bilan. 4) Baza foydalanuvchisi `root` — eng kam huquq tamoyili buzilgan. 5) Ichki IP manzili oshkor. 6) Xavfsizlik header’lari (HSTS, `nosniff`) yo‘q.
:::
::::

::: q
1. OWASP API Top 10 (2023) bandlari va TaskFlow’da har biri qayerda yopiladi?
   = API1 BOLA — so‘rovdagi `org_id` sharti (9-bob); API2 autentifikatsiya — 8-bob; API3 maydon darajasi — qat’iy sxemalar; API4 resurs iste’moli — limitlar; API5 funksiya darajasi — global guard; API6 sezgir biznes oqimlari — obyekt bo‘yicha kvota; API7 SSRF — URL va IP tekshiruvi; API8 sozlamalar — header’lar, CORS, xato matni; API9 inventar — OpenAPI va eskirish jarayoni; API10 tashqi API’lar — javobni sxema bilan tekshirish.
2. STRIDE nima va yangi funksiya uchun tahdid modelini qanday tuzasiz?
   = Tahdidlarning olti turi: **S**poofing (o‘zini boshqa ko‘rsatish), **T**ampering (o‘zgartirish), **R**epudiation (“men qilmadim”), **I**nformation disclosure (sizish), **D**enial of service, **E**levation of privilege. Yangi funksiya uchun 15 daqiqa: ma’lumot qayerdan qayerga oqishini chizing → har o‘qda olti savolni bering → eng ehtimolli va eng qimmat 3–5 tasini tanlang → himoyani vazifa qilib yozing.
3. API4’da qaysi resurslar cheklanadi; rate limit algoritmlari farqi; proxy ortida nimaga e’tibor beriladi?
   = So‘rov hajmi, fayl, sahifa kattaligi (`limit ≤ 100`), bajarilish vaqti, login urinishlari, pullik amallar (SMS, AI). **Fixed window** — sodda, lekin oyna chegarasida ikki baravar o‘tib ketadi; **sliding window** — aniqroq; **token bucket** — qisqa “portlash”ga ruxsat berib, o‘rtachani ushlaydi. Proxy ortida `trust proxy` aniq sozlanmasa, hamma bitta IP bo‘lib ko‘rinadi yoki IP soxtalashtiriladi. [Uch algoritmni solishtiring](#lab-rate-limit)
4. API6 qanday hujumlar va nega IP bo‘yicha limit yetarli emas?
   = Har so‘rov o‘zi to‘g‘ri, lekin oqim suiiste’mol qilinadi: chiptalarni bot sotib olishi, soxta ro‘yxatlar, bonus yig‘ish, SMS yuborish orqali zarar yetkazish. Hujumchida minglab IP bo‘ladi, bitta ofisda esa yuzlab odam bitta IP’da — demak IP limiti hujumchini to‘xtatmaydi, odamlarga xalaqit beradi. Limit **obyekt** bo‘yicha: raqamga soatiga 3 SMS, kunlik byudjet, qurilma signali, faqat shu oqimda CAPTCHA.
5. SSRF nima; IP yozilishlari, DNS rebinding va redirect’lar nega xavfli?
   = Server foydalanuvchi bergan URL’ga so‘rov yuboradi va shu orqali ichki tarmoqqa kiriladi: `http://169.254.169.254` (bulut kalitlari), `http://redis:6379`. Matn bo‘yicha tekshirish yetmaydi: `127.1`, `2130706433`, IPv6 ham o‘sha manzil. **Rebinding** — tekshirishda ochiq IP, ulanishda ichki IP qaytadi. **Redirect** ham ichkariga olib borishi mumkin. Himoya: DNS’ni o‘zingiz yechib, IP’ni tekshirib, aynan **shu IP’ga** ulanish; redirect’larni o‘chirish yoki har birini qayta tekshirish.
6. SQL, NoSQL, buyruq va prototype pollution injeksiyalaridan qanday himoyalanasiz?
   = - **SQL** — parametrlangan so‘rov; `ORDER BY` ustuni — ruxsat ro‘yxatidan.
   - **NoSQL** — tip tekshiruvi: satr kutilgan joyga `{ "$ne": null }` kelmasin.
   - **Buyruq** — `exec` emas, `execFile` va argumentlar massivi.
   - **Prototype pollution** — `__proto__`, `constructor` kalitlarini rad etish, chuqur birlashtirishdan qochish, qat’iy sxema.

   Hammasida bitta g‘oya: ma’lumot hech qachon **buyruqqa** aylanmasin.
7. Webhook’ni qanday xavfsiz qabul qilasiz?
   = Xom tanadan HMAC imzosini tekshirish (`timingSafeEqual`), vaqt belgisi 5 daqiqadan eski bo‘lsa rad etish, `event.id` ni saqlab takrorini o‘tkazib yuborish, darhol `200` qaytarib ishni navbatga berish. Muhim holatni (to‘lov) webhook matniga ishonmasdan, provayder API’sidan qayta so‘rash ham yaxshi. [Simulyatsiya](#lab-webhook)
8. Qaysi xavfsizlik header’lari muhim va ular nimadan himoya qiladi?
   = `Strict-Transport-Security` — HTTP’ga tushirishdan; `Content-Security-Policy` — XSS’dan (API uchun `default-src 'none'`); `X-Content-Type-Options: nosniff` — turini taxmin qilib bajarishdan; `frame-ancestors` — clickjacking’dan; `Referrer-Policy` — URL’dagi ma’lumot sizishidan; shaxsiy javobga `Cache-Control: no-store`. `X-Powered-By` ni olib tashlang.
:::

::: src
- [OWASP API Security Top 10 (2023)](https://owasp.org/API-Security/editions/2023/en/0x11-t10/)
- [OWASP: SSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)
- [OWASP: Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Injection_Prevention_Cheat_Sheet.html)
- [OWASP: Prototype Pollution Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Prototype_Pollution_Prevention_Cheat_Sheet.html)
- [OWASP: Threat Modeling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html)
- [NestJS: Rate limiting](https://docs.nestjs.com/security/rate-limiting)
- [NestJS: Security headers](https://docs.nestjs.com/security/helmet)
- [NestJS: Raw body](https://docs.nestjs.com/faq/raw-body)
- [Cloudflare Turnstile: server-side validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
- [Stripe: webhook imzolarini tekshirish](https://docs.stripe.com/webhooks#verify-events)
- [Prisma: raw queries va SQL injeksiya](https://www.prisma.io/docs/orm/prisma-client/using-raw-sql/raw-queries)
- [Node.js: child_process.execFile](https://nodejs.org/api/child_process.html#child_processexecfilefile-args-options-callback)
:::
