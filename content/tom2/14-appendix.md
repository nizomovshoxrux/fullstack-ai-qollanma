---
num: 14
title: Ilovalar: lug‘at, cheat sheet’lar va capstone ro‘yxati
short: Ilovalar
en: Appendix
zone: blue
zonename: Ma’lumotnoma
roadmap: doimiy foydalanish uchun
time: ma’lumotnoma
versions: holat — 2026-yil dekabr
lead: Bu bobni boshidan oxirigacha o‘qish shart emas — unga kerak bo‘lganda qaytasiz. Ichida backend so‘zlari lug‘ati, HTTP kodlari, Node.js, Express, NestJS va Zod uchun qisqa jadvallar, xavfsizlik qoidalari va yakuniy loyiha uchun tekshiruv ro‘yxati bor. Har qatorda mavzu qaysi bobda tushuntirilgani yozilgan.
---

::: oddiy hujjat / Jadvallar / tez javob | server / API / yozasiz | qulf / Ro‘yxat / tekshirasiz
Uchuvchi minglab marta uchgan bo‘lsa ham, har parvozdan oldin ro‘yxatni o‘qiydi. Xotira yaxshi, ro‘yxat undan ham yaxshi. Bu sahifalarda backend uchun shunday ro‘yxatlar va qisqa jadvallar bor.
- HTTP kodini bir qarashda tanlaysiz
- Relizdan oldin hech narsani unutmaysiz
- Atamaning bobiga tez o‘tasiz
:::

## A. Atamalar lug‘ati

| Atama | Inglizcha | Ma’nosi | Bob |
|---|---|---|---|
| ABAC | Attribute-Based Access Control | Ruxsatni shartga qarab berish: vazifa o‘zinikimi, loyiha ochiqmi | 9 |
| Access token | Access token | 5–15 daqiqalik ruxsatnoma, har so‘rovga qo‘shiladi. Odatda JWT | 8 |
| ADR | Architecture Decision Record | Muhim qaror haqida bir sahifalik yozuv: nima qilindi, nega, oqibati nima | 11 |
| Adapter | Adapter | Tashqi narsa (baza, email) bilan gaplashadigan klass. Almashtirilsa, qoidalar o‘zgarmaydi | 11 |
| AsyncLocalStorage | AsyncLocalStorage | Bitta so‘rov davomida yashaydigan “cho‘ntak”: kim so‘rayotgani hamma joyda ko‘rinadi | 1, 9 |
| Backpressure | Backpressure | Qabul qiluvchi ulgurmasa, yuboruvchini sekinlatish, xotira to‘lib ketmasligi uchun | 2 |
| BFLA | Broken Function Level Authorization | Oddiy odam admin ishini qila olgan xato (API5) | 9 |
| BOLA | Broken Object Level Authorization | `id` ni almashtirib, birovning ma’lumotini ochsa bo‘ladigan xato (API1) | 9 |
| BOPLA | Broken Object Property Level Authorization | Ko‘rish yoki o‘zgartirish mumkin bo‘lmagan maydon ochiq qolgan xato (API3) | 7, 9 |
| Bulkhead | Bulkhead | Bir vaqtdagi so‘rovlarni cheklash, bitta sekin xizmat hamma joyni band qilmasligi uchun | 11 |
| Circuit breaker | Circuit breaker | Ishlamayotgan xizmatga so‘rov yuborishni vaqtincha to‘xtatadigan “saqlagich” | 11 |
| Controller | Controller | So‘rovni qabul qilib, javob qaytaradigan klass (Nest) | 5 |
| CSRF | Cross-Site Request Forgery | Begona sayt sizning brauzeringizdan, sizning nomingizdan so‘rov yuborishi | 8 |
| Cursor pagination | Cursor pagination | “Shu elementdan keyingisini ber” deb sahifalash. Ma’lumot qo‘shilsa ham adashmaydi | 3 |
| DI | Dependency Injection | Klass o‘ziga kerakli narsani o‘zi yaratmaydi, unga tashqaridan beriladi | 5 |
| DTO | Data Transfer Object | So‘rov yoki javobda qanday maydonlar borligi | 7 |
| Dynamic module | Dynamic module | Ulayotganda sozlama beriladigan Nest moduli (`forRoot`) | 5 |
| ETag | Entity Tag | Ma’lumotning versiya raqami: o‘zgarmagan bo‘lsa qayta yuborilmaydi (304), eskisini o‘zgartirsa rad etiladi (412) | 3 |
| Event loop | Event loop | Node.js’da navbatdagi ishlarni birin-ketin bajaradigan mexanizm | 1 |
| Exception filter | Exception filter | Kodda chiqqan xatoni tushunarli HTTP javobga aylantiradi | 6 |
| Fetch Metadata | Fetch Metadata | Brauzer so‘rov qaysi saytdan kelganini yozadigan headerlar (`Sec-Fetch-Site`) | 8 |
| Guard | Guard | So‘rovni kiritish yoki kiritmaslikni hal qiladigan “qorovul” | 6 |
| Hexagonal | Ports & Adapters | Qoidalar o‘rtada, baza va HTTP tashqarida turadigan tuzilish | 11 |
| Idempotency | Idempotency | So‘rov ikki marta kelsa ham, ish bir marta bajarilishi | 3, 11 |
| Interceptor | Interceptor | Controller’dan oldin va keyin ishlaydigan qism: vaqtni o‘lchash, javobni o‘zgartirish | 6 |
| Invariant | Invariant | Hech qachon buzilmasligi kerak bo‘lgan qoida | 11 |
| JWKS | JSON Web Key Set | Token imzosini tekshirish uchun e’lon qilingan ochiq kalitlar | 8 |
| JWT | JSON Web Token | Server imzo qo‘ygan matn: kim va qachongacha. O‘qisa bo‘ladi, o‘zgartirib bo‘lmaydi | 8 |
| libuv | libuv | Node.js ichidagi kutubxona: navbat va orqa fondagi ishlarni yuritadi | 1 |
| Liveness / readiness | Liveness / readiness | Ikki savol: “dastur tirikmi?” va “so‘rov qabul qila oladimi?” | 7 |
| Mass assignment | Mass assignment | So‘rovdagi ortiqcha maydon tekshirilmay saqlanib qolishi | 7, 9 |
| Middleware | Middleware | So‘rov yo‘lida turgan funksiya: ishini qiladi va keyingisiga uzatadi | 4, 6 |
| Modular monolith | Modular monolith | Bitta dastur, lekin ichida aniq ajratilgan bo‘limlar | 11 |
| Multi-tenancy | Multi-tenancy | Bitta dastur ko‘p tashkilotga xizmat qiladi, ma’lumotlari esa ajratilgan | 9 |
| OpenAPI | OpenAPI | API tavsifining umumiy ko‘rinishi; undan hujjat va tiplar yasaladi | 7 |
| OIDC | OpenID Connect | “Google bilan kirish”da odam kimligini aytadigan qism | 8 |
| Outbox | Transactional outbox | Xabarni o‘zgarish bilan birga bazaga yozib, keyin yuborish. Shunda yo‘qolmaydi | 11 |
| Passkey | Passkey (WebAuthn) | Parol o‘rniga telefondagi maxfiy kalit. Soxta saytda ishlamaydi | 8 |
| PKCE | Proof Key for Code Exchange | “Google bilan kirish”da bir martalik kodni o‘g‘irlab ishlatib bo‘lmasligi uchun himoya | 8 |
| Pipe | Pipe | Kelgan qiymatni tekshiradi yoki o‘giradi: matnni songa | 6 |
| Problem Details | RFC 9457 | Xato javobining umumiy ko‘rinishi: `application/problem+json` | 3, 6 |
| Provider | Provider | NestJS o‘zi yaratib, kerakli joyga beradigan narsa: servis, repository | 5 |
| Rate limit | Rate limit | Bir odam ma’lum vaqtda nechta so‘rov yubora olishini cheklash | 4, 10 |
| RBAC | Role-Based Access Control | Ruxsatni rolga qarab berish: admin, a’zo, mehmon | 9 |
| ReBAC | Relationship-Based Access Control | Ruxsatni bog‘lanishga qarab berish: papka a’zosi ichidagini ham ko‘radi | 9 |
| Refresh token | Refresh token | Yangi access token olish uchun uzoq muddatli token, har safar almashadi | 8 |
| RLS | Row-Level Security | Bazaning o‘zi begona qatorlarni ko‘rsatmaydigan qoida (PostgreSQL) | 9 |
| Retry + jitter | Retry with jitter | Xato bo‘lsa, tasodifiy vaqt kutib qayta urinish | 11 |
| SSRF | Server-Side Request Forgery | Foydalanuvchi bergan havola orqali server o‘z ichki tarmog‘ini ochib berishi | 10 |
| Standard Schema | Standard Schema | Zod, Valibot va ArkType sxemalarining umumiy ko‘rinishi | 6 |
| Stream | Stream | Ma’lumotni butun emas, bo‘lak-bo‘lak o‘qish va yozish | 2 |
| STRIDE | STRIDE | “Nima yomon bo‘lishi mumkin?” deb o‘ylash uchun oltita savol | 10 |
| Tenant | Tenant | Tizimdan foydalanadigan alohida mijoz; TaskFlow’da — tashkilot | 9 |
| Testcontainers | Testcontainers | Testlar uchun Docker’da vaqtincha haqiqiy baza ochadigan kutubxona | 12 |
| Thread pool | Thread pool | Node.js’ning orqa fondagi yordamchi oqimlari: fayl, shifrlash | 1 |
| TOTP | Time-based One-Time Password | Telefondagi dastur ko‘rsatadigan 6 xonali, 30 soniyada almashadigan kod | 8 |
| Value object | Value object | O‘zgarmaydigan va yaratilganda tekshiriladigan qiymat: `Email`, `Money` | 11 |

## B. Cheat sheet’lar

### HTTP status kodlari (API uchun)

| Kod | Qachon qaytadi | Bob |
|---|---|---|
| `200 OK` / `201 Created` + `Location` / `204 No Content` | Yaxshi: o‘qildi / yaratildi / bajarildi, javob matni yo‘q | 3 |
| `202 Accepted` | Qabul qilindi, keyinroq bajariladi | 3, 11 |
| `304 Not Modified` | O‘zgarmagan, brauzer o‘zidagisini ishlatsin | 3 |
| `400 Bad Request` | So‘rov noto‘g‘ri yozilgan | 3, 6 |
| `401 Unauthorized` + `WWW-Authenticate` | Kimligi noma’lum: token yo‘q yoki yaroqsiz | 8 |
| `403 Forbidden` | Kimligi ma’lum, lekin ruxsati yo‘q | 9 |
| `404 Not Found` | Yo‘q yoki ko‘rishga haqqi yo‘q | 9 |
| `409 Conflict` | Hozirgi holatga to‘g‘ri kelmaydi: takror qiymat, noto‘g‘ri o‘tish | 3, 11 |
| `410 Gone` | Bor edi, butunlay o‘chirilgan | 7 |
| `412 Precondition Failed` / `428` | Eski nusxani o‘zgartirmoqchi / versiya raqami yuborilmagan | 3 |
| `413` / `415` / `422` | Juda katta / bu turni tushunmaydi / qiymat noto‘g‘ri | 3, 7 |
| `429 Too Many Requests` + `Retry-After` | So‘rov juda ko‘p, birozdan keyin urining | 4, 10 |
| `500` / `502` / `503` + `Retry-After` / `504` | Server xatosi / orqadagi server xatosi / vaqtincha ishlamaydi / orqadagi server javob bermadi | 6, 11 |

### Node.js

| Vazifa | Kod | Bob |
|---|---|---|
| Fayl o‘qish/yozish | `await readFile(p, 'utf8')`, `await writeFile(p, data)` (`node:fs/promises`) | 2 |
| Xavfsiz yo‘l | `const full = path.resolve(root, input); if (!full.startsWith(root + path.sep)) throw …` | 2 |
| Oqim zanjiri | `await pipeline(createReadStream(a), createGzip(), createWriteStream(b))` | 2 |
| Kutish | `await setTimeout(ms, undefined, { signal })` (`node:timers/promises`) | 1 |
| Timeout | `fetch(url, { signal: AbortSignal.timeout(3000) })` | 2 |
| Hodisa bir marta | `const [value] = await once(emitter, 'ready')` | 2 |
| Tasodifiy | `crypto.randomUUID()`, `crypto.randomBytes(32).toString('base64url')` | 2, 8 |
| Doimiy vaqtli solishtirish | `crypto.timingSafeEqual(a, b)` | 2, 10 |
| Muhit | `node --env-file=.env app.js`, `process.loadEnvFile()` | 1 |
| Graceful shutdown | `process.on('SIGTERM', async () => { await server.close(); await db.end() })` | 1 |
| Kontekst | `const als = new AsyncLocalStorage(); als.run(ctx, fn); als.getStore()` | 1 |
| TypeScript to‘g‘ridan-to‘g‘ri | `node app.ts` (type stripping, Node 23.6+/22.18+) | 1 |

### Express 5

| Vazifa | Kod | Bob |
|---|---|---|
| Ilova | `const app = express(); app.use(express.json({ limit: '100kb' }))` | 4 |
| Router | `const r = express.Router({ mergeParams: true }); app.use('/api/projects/:pid/tasks', r)` | 4 |
| Yo‘l sintaksisi | `/:id`, `/{:lang}/docs` (ixtiyoriy), `/*splat` | 4 |
| Javob | `res.status(201).location(url).json(task)`; `res.sendStatus(204)` | 4 |
| Xato middleware | `app.use((err, req, res, next) => …)` — 4 argument, oxirida | 4 |
| Async xatolar | Express 5 avtomatik `next(err)` ga uzatadi | 4 |
| Proxy ortida | `app.set('trust proxy', 'loopback')` | 4, 10 |

### NestJS

| Qurilma | Asosiy API | Bob |
|---|---|---|
| Modul | `@Module({ imports, controllers, providers, exports })`, `@Global()`, `forRoot/forRootAsync` | 5 |
| Controller | `@Controller('tasks')`, `@Get/@Post/@Patch/@Delete(':id')`, `@HttpCode`, `@Header` | 5 |
| Parametrlar | `@Param('id', ParseUUIDPipe)`, `@Query({ schema })`, `@Body({ schema })`, `@Headers()` | 5, 6 |
| Provider | `@Injectable()`, `{ provide, useClass/useValue/useFactory/useExisting, inject }`, `@Inject(TOKEN)` | 5 |
| Guard | `implements CanActivate`, `@UseGuards()`, `{ provide: APP_GUARD, useClass }` | 6 |
| Metadata | `Reflector.createDecorator<T>()`, `reflector.getAllAndOverride(key, [handler, class])` | 6 |
| Pipe | `implements PipeTransform`, `StandardSchemaValidationPipe`, `ValidationPipe({ whitelist, forbidNonWhitelisted, transform })` | 6 |
| Interceptor | `intercept(ctx, next) { return next.handle().pipe(map(…), timeout(…)) }` | 6 |
| Filter | `@Catch()`, `catch(exception, host)`, `HttpException` klasslari | 6 |
| Dekoratorlar | `createParamDecorator`, `applyDecorators` | 6 |
| Lifecycle | `onModuleInit`, `onApplicationBootstrap`, `onApplicationShutdown`, `app.enableShutdownHooks()` | 5 |
| Xavfsizlik (12.1+) | `app.useSecurityHeaders()`, `app.enableCsrfProtection({ trustedOrigins })` | 8, 10 |
| Test | `Test.createTestingModule({...}).overrideProvider(X).useValue(fake).compile()` | 12 |
| CLI | `nest new`, `nest g resource tasks`, `nest upgrade`, `nest info` | 5, 13 |

### Zod 4 (backend uchun)

| Vazifa | Kod | Bob |
|---|---|---|
| Qat’iy kiritma | `z.strictObject({ title: z.string().trim().min(1).max(200) })` | 6, 7 |
| Query’dan son | `z.coerce.number().int().min(1).max(100).default(20)` | 3, 7 |
| Enum va sana | `z.enum(['todo', 'doing', 'done'])`, `z.iso.date()`, `z.iso.datetime()` | 7 |
| Kompozitsiya | `.pick()`, `.omit()`, `.extend()`, `.partial()` (default’lar bilan ehtiyot) | 7 |
| Xatosiz tekshirish | `const r = S.safeParse(x); if (!r.success) r.error.issues` | 5, 7 |
| Javob sxemasi | `z.date().transform(d => d.toISOString())` | 7 |
| JSON Schema | `z.toJSONSchema(S, { io: 'input' })` | 7 |
| Muhit | `ConfigModule.forRoot({ validate: env => EnvSchema.parse(env) })` | 5 |

### Autentifikatsiya va token’lar

| Narsa | Qoida | Bob |
|---|---|---|
| Parol | Argon2id (`m=19 MiB, t=2, p=1`), NFC, 15+ belgi (MFA bilan 8+), qora ro‘yxat | 8 |
| Login | Bir xil xabar, soxta xesh bilan vaqt tenglash, rate limit | 8 |
| Access JWT | 15 daqiqa, `algorithms` ro‘yxati (`HS256` yoki `EdDSA`), `iss`, `aud`, `exp`, kuchli kalit | 8 |
| Refresh | Tasodifiy 32 bayt, bazada SHA-256, rotatsiya + qayta ishlatishni aniqlash | 8 |
| Cookie | `HttpOnly; Secure; SameSite=Strict; Path=/api/auth`, `__Host-`/`__Secure-` prefiksi | 8 |
| CSRF | `SameSite` + Fetch Metadata (`enableCsrfProtection()`) | 8 |
| MFA | TOTP (±1 qadam, takror yo‘q) yoki passkey | 8 |
| OAuth/OIDC | Authorization Code + PKCE, `state`, `nonce`, `openid-client` | 8 |

### OWASP API Security Top 10 (2023) — bir qatorda

| Band | Asosiy himoya | Bob |
|---|---|---|
| API1 BOLA | Resursni “ID + tenant” bo‘yicha olish; begona — 404 | 9 |
| API2 Broken Authentication | Argon2id, rate limit, qisqa JWT, refresh rotatsiyasi | 8 |
| API3 BOPLA | Strict kiritma sxemasi + javob sxemasi + maydon ruxsatlari | 7, 9 |
| API4 Resource Consumption | Body/sahifa/fayl/timeout chegaralari, rate limit, byudjetlar | 10 |
| API5 BFLA | Global guard + `@Public()`, ruxsatlar (permissions) | 6, 9 |
| API6 Business Flows | Obyekt bo‘yicha limitlar, Turnstile, anomaliya kuzatuvi | 10 |
| API7 SSRF | Ruxsat ro‘yxati, IP diapazonlari, DNS pinning, redirect’siz | 10 |
| API8 Misconfiguration | Header’lar, CORS ro‘yxati, problem filter, `trust proxy` | 4, 6, 10 |
| API9 Inventory | OpenAPI CI’da, eski versiyalar Sunset bilan | 7 |
| API10 Unsafe Consumption | Tashqi javoblarni sxema bilan, timeout, webhook imzosi | 10, 11 |

### Terminalda API bilan ishlash

| Vazifa | Buyruq |
|---|---|
| GET + token | `curl -sS -H "Authorization: Bearer $TOKEN" https://api.taskflow.uz/api/v1/tasks?limit=5` |
| POST JSON | `curl -sS -X POST -H 'content-type: application/json' -d '{"title":"Hisobot"}' …/tasks` |
| Header’larni ko‘rish | `curl -sS -D - -o /dev/null …` |
| Shartli so‘rov | `curl -H 'If-None-Match: "v3"' …` → `304` |
| Vaqtni o‘lchash | `curl -w '%{time_total}\n' -o /dev/null -s …` |
| Yuklama (tez) | `npx autocannon -c 50 -d 20 http://localhost:3000/api/v1/health` |

## C. Capstone: backend qismi uchun tekshiruv ro‘yxati

| Talab | Bob | ✓ |
|---|---|---|
| Node 26 LTS, NestJS 12, TypeScript `strict`; ESM yoki CJS tanlovi yozib qo‘yilgan | 1, 5, 11 | ☐ |
| Dastur bo‘limlarga ajratilgan: `identity`, `organizations`, `work`, `notifications`; chegaralar tekshiriladi | 11 | ☐ |
| Sozlamalar Zod bilan tekshiriladi; maxfiy qiymatlar kodda yo‘q | 5, 10 | ☐ |
| API to‘g‘ri tuzilgan: manzillar, kodlar, cursor bilan sahifalash, `ETag`/`If-Match`, `Idempotency-Key` | 3 | ☐ |
| Xatolar bir xil ko‘rinishda (RFC 9457), 500 da ichki ma’lumot yo‘q, so‘rov raqami bor | 3, 6 | ☐ |
| Kirish Zod `strictObject` bilan; javob sxemasi; maydonlarga ruxsat | 6, 7, 9 | ☐ |
| OpenAPI hujjati, Scalar sahifasi, o‘zgarish `oasdiff` bilan tekshiriladi | 7 | ☐ |
| Manzilda versiya `/api/v1`, eskisini o‘chirish tartibi | 7 | ☐ |
| Kirish: Argon2id, 15 daqiqalik token, almashadigan refresh token, cookie, CSRF himoyasi | 8 | ☐ |
| Admin’larga ikkinchi tasdiq (kod yoki passkey) majburiy | 8 | ☐ |
| Hamma manzil yopiq (`@Public()` dan tashqari), rollar, “faqat o‘ziniki” qoidasi, tashkilot filtri | 9 | ☐ |
| So‘rovlar cheklangan, so‘rov va fayl hajmi chegaralangan, havolalar tekshiriladi (SSRF) | 10 | ☐ |
| `useSecurityHeaders()`, CORS aniq ro‘yxat bilan, `trust proxy` | 4, 10 | ☐ |
| Tashqi so‘rovlar: kutish chegarasi, qayta urinish, circuit breaker; webhook imzosi | 10, 11 | ☐ |
| Hodisalar outbox orqali (navbat bilan — 3-tomda) | 11 | ☐ |
| Jurnal JSON’da, so‘rov raqami bilan, maxfiy maydonlar yashirilgan; health check’lar | 7 | ☐ |
| Testlar: qoidalar, servislar, e2e, ruxsatlar jadvali | 12 | ☐ |
| Har pull request’da: lint, tiplar, testlar, xavfsizlik tekshiruvi | 10, 12 | ☐ |

## D. Keyingi tomlar

| Tom | Nima o‘rganasiz | Bu tomdan nima kerak bo‘ladi |
|---|---|---|
| **3-tom — Ma’lumotlar va DevOps** | PostgreSQL, Prisma, Redis, navbatlar, Docker, serverga chiqarish, kuzatuv, zaxira nusxa | Repository (11-bob), tashkilotlarni ajratish (9-bob), so‘rovlarni cheklash (10-bob), health check va jurnal (7-bob) |
| **4-tom — AI Engineering** | AI modellarni API orqali ishlatish, o‘z hujjatlaringizdan javob topish (RAG), agentlar, MCP, xavfsizlik | API dizayni (3, 7-boblar), kirish va ruxsatlar (8–9), xarajatni cheklash (10), kutish chegarasi (11) |

::: src
- [OWASP API Security Top 10 (2023)](https://owasp.org/API-Security/editions/2023/en/0x11-t10/)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
- [NestJS hujjatlari](https://docs.nestjs.com/)
- [Node.js API hujjatlari](https://nodejs.org/api/)
- [Express 5 hujjatlari](https://expressjs.com/en/5x/api.html)
- [MDN: HTTP status kodlari](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status)
- [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110)
- [RFC 9457: Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457)
:::
