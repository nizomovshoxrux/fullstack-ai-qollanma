---
num: 7
title: API muhandisligi: kontrakt, OpenAPI, versiyalash va loglar
short: API muhandisligi
en: Contracts, OpenAPI, versioning, logging
zone: navy
zonename: Muhandislik
roadmap: 7–8-haftalar
time: 10–12 soat
versions: OpenAPI 3.1 / 3.2 · @nestjs/swagger 12 · Zod 4 · pino 10 · @nestjs/terminus 12
lead: API ishlayapti — bu hali kam. Uni boshqalar yillab ishlatadi, shuning uchun nima yuborilishi va qaytishi aniq yozilgan, o‘zgarganda hech kim buzilmaydigan va xato bo‘lganda sababi topiladigan bo‘lishi kerak. Bobda sxemalar, avtomatik hujjat, versiyalar, jurnal, server tirikligini tekshirish va fayl yuklash tushuntiriladi.
---

::: oddiy hujjat / Shartnoma / OpenAPI | server / API / va’dasida turadi | telefon / Ilovalar / buzilmaydi
Rozetka standarti o‘zgarsa, hamma uydagi choynak ishlamay qoladi. Shuning uchun uni o‘zgartirishmaydi, yonida yangisini qo‘yishadi. Sizning API’ngiz ham rozetka: uni ulab olganlar bor. Bob uni buzmasdan o‘zgartirish va muammo chiqqanda tez topishni o‘rgatadi.
- API hujjatini koddan avtomatik yasaysiz
- Eski ilovalarni buzmay o‘zgartirasiz
- Xatoning izini jurnaldan topasiz
:::

## Kontrakt — bitta manbadan

**Nima bu.** API kontrakti — server bilan uni ishlatadiganlar orasidagi kelishuv: qanday manzillar bor, nima yuboriladi, nima qaytadi. Eng katta xavf — uni to‘rt joyda (tekshiruv, tiplar, hujjat, sayt) alohida yozish: bir-ikki oyda ular har xil bo‘lib qoladi.

::: sim api-kontrakt | Bitta manbadan va to‘rt joyda alohida: uch oydan keyin nima farq qiladi.
:::

| Yo‘l | Qanday | Qachon |
|---|---|---|
| **Avval kod** | Zod sxemasidan hujjat o‘zi yasaladi | Server va saytni bitta jamoa yozadi — TaskFlow |
| **Avval hujjat** | `openapi.yaml` yoziladi, undan kod yasaladi | Ko‘p jamoa yoki tashqi hamkorlar |
| **Aralash** | Kod asosiy, hujjat repo’da saqlanib, har o‘zgarishda solishtiriladi | Ko‘p jamoalar uchun qulay |

Qaysi birini tanlasangiz ham, **hujjat fayli repo’da tursin va har pull request’da oldingisi bilan solishtirilsin**: o‘zgarish hammaga ko‘rinadi.

## DTO’lar va sxemalar

Bitta vazifa uchun bir nechta sxema kerak: yaratishda, o‘zgartirishda va javobda maydonlar har xil. **DTO** — so‘rov yoki javobda qanday maydonlar borligining tavsifi.

| Sxema | Kim yuboradi | Nima bor | Nima bo‘lmaydi |
|---|---|---|---|
| `CreateTask` | Foydalanuvchi | `title`, `priority`, `dueDate`, `assigneeId` | `id`, `status`, `createdBy` — ularni server qo‘yadi |
| `UpdateTask` | Foydalanuvchi | O‘sha maydonlar, hammasi ixtiyoriy, va `status` | `id`, `createdBy` |
| `TaskResponse` | Server | Ko‘rsatsa bo‘ladigan maydonlar | Ichki maydonlar: `internalNotes` |
| `ListTasksQuery` | Foydalanuvchi | `limit`, `cursor`, `status`, `sort` | — |

::: api Sxema kompozitsiyasi: .pick() / .omit() / .partial() / .extend() ¦ zod
Bitta sxemadan boshqalarini yasash: `.pick()` — faqat shu maydonlar, `.omit()` — shulardan tashqari, `.partial()` — hammasi ixtiyoriy, `.extend()` — yana qo‘shish. Maydonlar bir joyda yoziladi.

```ts
export const TaskFields = z.object({
  title: z.string().trim().min(1).max(200),
  priority: z.coerce.number().int().min(1).max(3),
  dueDate: z.iso.date().nullable().optional(),
  assigneeId: z.string().nullable().optional(),
})
export const CreateTaskSchema = TaskFields
  .extend({ priority: TaskFields.shape.priority.default(2) })            // standart qiymat faqat yaratishda
  .strict()                                                                // noma’lum maydon — 400
export const UpdateTaskSchema = TaskFields
  .extend({ status: z.enum(['todo', 'doing', 'done']) })
  .partial()
  .strict()
  .refine(v => Object.keys(v).length > 0, 'Hech bo‘lmasa bitta maydon kerak')
export const TaskResponseSchema = TaskFields.extend({
  id: z.string(), status: z.enum(['todo', 'doing', 'done']), version: z.number().int(),
  createdAt: z.date().transform(d => d.toISOString()),
})
export type CreateTask = z.infer<typeof CreateTaskSchema>
```

**Tuzoq:** odatiy qiymati bor maydonni `.partial()` qilsangiz ham, Zod o‘sha qiymatni qo‘yadi. Faqat holatni o‘zgartirmoqchi bo‘lib `{ "status": "done" }` yuborsangiz, muhimlik ham 2 ga aylanib qoladi. Shuning uchun `.default()` ni faqat yaratish sxemasida yozing.

**class-validator’da** xuddi shu ishni `PartialType`, `PickType`, `OmitType` qiladi: `export class UpdateTaskDto extends PartialType(CreateTaskDto) {}`.
:::

::: api io: 'input' va io: 'output' ¦ zod
Sxemaning kirishi va chiqishi farq qiladi. Kirishda `priority` yuborilmasa ham bo‘ladi, chiqishda esa u doim bor (odatiy qiymat qo‘yilgan). Hujjatda so‘rov uchun `input`, javob uchun `output` ko‘rinishi olinadi.

```ts
z.toJSONSchema(CreateTaskSchema, { io: 'input' }).required    // ['title']
z.toJSONSchema(CreateTaskSchema, { io: 'output' }).required   // ['title', 'priority']
```
:::

### Javob sxemasi: ortiqcha ma’lumotni chiqarmaslik

Bazadagi foydalanuvchini borligicha qaytarsangiz, `passwordHash` yoki birovning emaili ham ketib qoladi. Himoya: javob uchun ham **sxema** yozing, u faqat ro‘yxatdagi maydonlarni o‘tkazadi.

::: api Javob sxemasi interceptor’i ¦ o‘z kodingiz / nestjs-zod
Metod qaytargan natijani javob sxemasidan o‘tkazadi: ortiqcha maydonlar olib tashlanadi, sanalar bir xil ko‘rinishga keladi.

```ts
export const ResponseSchema = Reflector.createDecorator<z.ZodType>()

@Injectable()
export class ResponseSchemaInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}
  intercept(ctx: ExecutionContext, next: CallHandler) {
    const schema = this.reflector.get(ResponseSchema, ctx.getHandler())
    return schema ? next.handle().pipe(map(data => schema.parse(data))) : next.handle()
  }
}

@ResponseSchema(TaskResponseSchema)
@Get(':id') get(@Param('id') id: string) { return this.tasks.get(id) }
```

**Qachon:** ma’lumot qaytaradigan har manzilda, ayniqsa foydalanuvchi va to‘lovda. **Boshqa yo‘l:** `ClassSerializerInterceptor` va `@Exclude()`. Sxema xato bersa — bu **serverning** xatosi (500): kod va’dasini buzgan.
:::

## OpenAPI hujjati

**Nima bu.** OpenAPI — API tavsifining umumiy ko‘rinishi. Undan hujjat sahifasi, sayt uchun tiplar, soxta server va “bu o‘zgarish hech kimni buzmaydimi?” degan tekshiruv yasaladi.

| Versiya | Farqi |
|---|---|
| **3.0** | Eng ko‘p asbob tushunadi |
| **3.1** (2021) | Sxemalar to‘liq JSON Schema ko‘rinishida |
| **3.2** (2025-yil sentyabr) | Bo‘lib-bo‘lib keladigan javoblar, `QUERY` metodi; asboblar asta qo‘shyapti |

::: api DocumentBuilder va SwaggerModule ¦ @nestjs/swagger
Controller va sxemalardan hujjatni yig‘adi va uni sahifa qilib ko‘rsatadi: `/docs`.

```ts
const config = new DocumentBuilder()
  .setTitle('TaskFlow API')
  .setVersion('1.4.0')
  .addBearerAuth()
  .addServer('https://api.taskflow.uz')
  .build()
const document = SwaggerModule.createDocument(app, config, { standardSchemaConverter })   // pastda
SwaggerModule.setup('docs', app, document, { jsonDocumentUrl: 'openapi.json' })            // /docs va /openapi.json
```

**Plagin** (`nest-cli.json` da `"plugins": ["@nestjs/swagger"]`) klasslardan maydonlar tavsifini o‘zi oladi, hammasiga `@ApiProperty` yozib chiqmaysiz.

**Qachon:** boshqa jamoa yoki sayt ishlatadigan har API’da. **Xavfsizlik:** haqiqiy serverda `/docs` hammaga ochiq bo‘lishini xohlaysizmi, oldindan hal qiling.
:::

::: api OpenAPI dekoratorlari ¦ @nestjs/swagger
Plagin o‘zi bila olmaydigan ma’lumotni qo‘shadi.

| Dekorator | Nima qo‘shadi |
|---|---|
| `@ApiTags('tasks')` | Hujjatdagi guruh nomi |
| `@ApiOperation({ summary, description, deprecated })` | Bu manzil nima qiladi |
| `@ApiOkResponse` / `@ApiCreatedResponse({ type })` | Yaxshi javob ko‘rinishi |
| `@ApiNotFoundResponse()`, `@ApiConflictResponse()` … | Qanday xatolar bo‘lishi mumkin |
| `@ApiBearerAuth()` | Token kerak |
| `@ApiProperty({ example, description })` | Maydon izohi va misoli |
| `@ApiQuery`, `@ApiParam`, `@ApiHeader` | Qo‘shimcha parametrlar |

```ts
@ApiTags('tasks')
@ApiBearerAuth()
@Controller('tasks')
export class TasksController {
  @Patch(':id')
  @ApiOperation({ summary: 'Vazifani qisman yangilash', description: '`If-Match` bilan optimistic locking (3-bob).' })
  @ApiOkResponse({ description: 'Yangilangan vazifa' })
  @ApiNotFoundResponse() @ApiPreconditionFailedResponse()
  update(@Param('id') id: string, @Body({ schema: UpdateTaskSchema }) dto: UpdateTask) {}
}
```
:::

::: api standardSchemaConverter + zod-openapi ¦ @nestjs/swagger 12
`@Body({ schema })` ga yozilgan Zod sxemalarini hujjatga aylantiradi. Aylantiruvchi funksiyani Zod uchun `zod-openapi` paketidan olasiz.

```ts
import { createSchema } from 'zod-openapi'

const standardSchemaConverter: StandardSchemaConverter = (schema, { schemaType }) => {
  if ((schema as any)['~standard']?.vendor !== 'zod') return undefined      // DTO’dan olingan sxemaga qaytish
  const { schema: converted, components } = createSchema(schema as z.ZodType, { io: schemaType, openapiVersion: '3.1.0' })
  return { schema: converted, components }
}
```

Sxemaga izoh `.meta()` bilan qo‘shiladi: `z.string().meta({ description: 'Sarlavha', example: 'Hisobot' })`.
:::

### Hujjatdan foydalanish

| Asbob | Nima qiladi |
|---|---|
| **Scalar** (`@scalar/nestjs-api-reference`) | Zamonaviy hujjat sahifasi, shu yerdan so‘rov yuborsa ham bo‘ladi |
| **Swagger UI** | `SwaggerModule.setup` bilan keladigan odatiy sahifa |
| **openapi-typescript** + `openapi-fetch` | Sayt uchun tiplar: `npx openapi-typescript openapi.json -o src/api/schema.d.ts` |
| **oasdiff** | Ikki versiyani solishtirib, buzadigan o‘zgarishni topadi: `oasdiff breaking main.json pr.json --fail-on ERR` |
| **Spectral** | Hujjat qoidalarga mosligini tekshiradi |
| **Prism** | Hujjatdan soxta server yasaydi: sayt server tayyor bo‘lguncha ishlay oladi |

## Versiyalash va eskirish

**Qoida:** yangi versiya faqat ishlatayotganlarni **buzadigan** o‘zgarish uchun kerak.

| Buzmaydi | Buzadi |
|---|---|
| Javobga yangi maydon qo‘shish | Maydonni o‘chirish yoki nomini almashtirish |
| So‘rovga yangi ixtiyoriy maydon | Yangi **majburiy** maydon |
| Yangi manzil | Maydon turini almashtirish (`1` → `"high"`) |
| Yangi holat qiymati — *ilova noma’lumiga tayyor bo‘lsa* | Javob kodi, xato ko‘rinishi yoki kirish usulini almashtirish |
| Chegarani kengaytirish (100 → 200) | Chegarani toraytirish (200 → 100) |

::: sim api-ozgarish | Sakkizta o‘zgarish: ikki oy oldin o‘rnatilgan ilova ishlayveradimi? Avval javob bering, keyin ekranni ko‘ring.
:::

::: api app.enableVersioning() va @Version() ¦ @nestjs/common
Bir vaqtda bir necha versiyani ishlatish. Versiya manzilda (`/v1/tasks`), headerda (`X-API-Version: 2`) yoki `Accept` da bo‘lishi mumkin.

```ts
app.setGlobalPrefix('api')
app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' })   // /api/v1/...

@Controller({ path: 'tasks', version: '2' })
export class TasksV2Controller {}

@Controller('tasks')
export class TasksController {
  @Get(':id') getV1() {}                        // defaultVersion — 1
  @Version('2') @Get(':id') getV2() {}          // /api/v2/tasks/:id
  @Version(VERSION_NEUTRAL) @Get('health') h() {}
}
```

**Qaysi birini tanlash:** manzilda — eng oddiy va jurnalda ko‘rinadi, ko‘pchilik shuni tanlaydi. **Tipik xato:** har mayda o‘zgarishda `v2`, `v3` chiqarish: odamlar ulgurmaydi, server esa hammasini saqlaydi.
:::

::: sim versiya-hayoti | Yangi versiya chiqqanidan eskisi o‘chirilguncha qadam-baqadam.
:::

**Eskisini o‘chirish tartibi:** 1) yangi versiya chiqadi; 2) eski javoblarga `Deprecation` va yangisining havolasi qo‘shiladi; 3) o‘chirish sanasi (`Sunset`) e’lon qilinadi, kim hali ishlatayotgani jurnaldan kuzatiladi; 4) muddat kelgach — `410 Gone`.

## Loglar: tuzilmali, bog‘langan, xavfsiz

**Log** (jurnal) — dastur nima qilganini yozib boradigan qatorlar. Serverda muammo bo‘lsa, sababini shundan qidirasiz. Yaxshi jurnal JSON ko‘rinishida (qidirish oson), har qatorda so‘rov raqami va foydalanuvchi bor, parol va token esa yo‘q.

```json
{"level":"info","time":"2026-12-01T09:14:03.120Z","msg":"request completed","reqId":"0b6c…","userId":"u_42","orgId":"o_7","method":"PATCH","url":"/api/v1/tasks/t_9","statusCode":412,"responseTime":18}
```

| Daraja | Qachon | Misol |
|---|---|---|
| `fatal` | Dastur ishlay olmaydi | Sozlama xato, port band |
| `error` | Kutilmagan xato, kimdir qarashi kerak | 500, baza javob bermayapti |
| `warn` | G‘alati, lekin hal bo‘ldi | Qayta urinildi, sekin so‘rov |
| `info` | Muhim voqealar | So‘rov tugadi, server ishga tushdi |
| `debug` / `trace` | Mayda tafsilot, haqiqiy serverda o‘chiq | Bazaga ketgan so‘rov matni |

::: api LoggerModule.forRoot({ pinoHttp }) ¦ nestjs-pino
Pino — tez jurnal kutubxonasi. `nestjs-pino` uni NestJS’ga ulaydi: har so‘rov uchun qator yozadi va hamma yozuvga so‘rov raqamini qo‘shadi.

```ts
LoggerModule.forRoot({
  pinoHttp: {
    level: process.env.LOG_LEVEL ?? 'info',
    genReqId: (req, res) => { const id = req.headers['x-request-id'] ?? crypto.randomUUID(); res.setHeader('X-Request-Id', id); return id },
    customProps: req => ({ userId: req.user?.id, orgId: req.user?.orgId }),
    redact: { paths: ['req.headers.authorization', 'req.headers.cookie', '*.password', '*.token'], censor: '[REDACTED]' },
    transport: process.env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined,
  },
})

// main.ts
const app = await NestFactory.create(AppModule, { bufferLogs: true })
app.useLogger(app.get(Logger))

// servisda
private readonly logger = new Logger(TasksService.name)        // @nestjs/common — pino’ga yo‘naltiriladi
this.logger.log({ taskId, from: old.status, to: 'done' }, 'Vazifa holati o‘zgardi')
```

::: izoh
`genReqId: (req, res) =>` :: Har so‘rovga raqam beradi. Oldingi server bergan bo‘lsa, o‘shani oladi va javobda ham qaytaradi.
`customProps: req => (` :: Har qatorga kim ekanini qo‘shadi.
`redact: { paths: [` :: Shu maydonlar o‘rniga `[REDACTED]` yoziladi: token va parol jurnalga tushmaydi.
`target: 'pino-pretty'` :: Faqat o‘z kompyuteringizda: chiroyli va rangli.
`this.logger.log({ taskId,…` :: Avval ma’lumot, keyin xabar matni.
:::

**Qachon:** haqiqiy ishlaydigan har API’da. Oddiyrog‘i: `new ConsoleLogger({ json: true })`. **Tipik xato:** `pino-pretty` ni serverda yoqish: sekin va JSON yo‘qoladi. Jurnalni faylga emas, ekranga (stdout) yozing, uni yig‘ish alohida xizmatning ishi (3-tom).
:::

::: warn Jurnalga nima tushmasligi kerak
Parol, token, `Authorization` va `Cookie` headerlari, karta va pasport raqami, so‘rovning to‘liq matni. Email va telefon — faqat kerak bo‘lsa va qonunga mos holda. Yashirish ro‘yxat bo‘yicha **o‘zi** ishlasin, “esdan chiqarmaymiz”ga ishonmang.
:::

## Health check’lar

**Nima bu.** Docker, Kubernetes yoki load balancer vaqti-vaqti bilan serverdan “ishlayapsanmi?” deb so‘raydi. Savol ikki xil:

| Manzil | Savol | Nimani tekshiradi | Javob yomon bo‘lsa |
|---|---|---|---|
| **Liveness** `/health/live` | Dastur tirikmi? | Faqat o‘zini | Qayta ishga tushiriladi |
| **Readiness** `/health/ready` | So‘rov qabul qila olasanmi? | Baza, Redis | So‘rov yuborilmay turadi, lekin o‘chirilmaydi |

::: api HealthCheckService va @HealthCheck() ¦ @nestjs/terminus
Bir necha tekshiruvni birga bajaradi. Hammasi joyida bo‘lsa — `200`, birortasi yiqilsa — `503`.

```ts
@Public()
@Controller('health')
export class HealthController {
  constructor(private health: HealthCheckService, private db: PrismaHealthIndicator, private prisma: PrismaService, private memory: MemoryHealthIndicator) {}

  @Get('live') live() { return { status: 'ok' } }

  @Get('ready')
  @HealthCheck()
  ready() {
    return this.health.check([
      () => this.db.pingCheck('database', this.prisma, { timeout: 1_000 }),
      () => this.memory.checkHeap('heap', 512 * 1024 * 1024),
    ])
  }
}
```

**Tipik xato:** “tirikmisan?” tekshiruvida bazani ham tekshirish. Baza bir daqiqa ishlamasa, hamma server birdan qayta ishga tushadi va ahvol yomonlashadi. Begona xizmatlarni ham tekshiruvga qo‘shmang.
:::

## Fayl yuklash

::: api FileInterceptor + @UploadedFile(ParseFilePipe) ¦ @nestjs/platform-express
Formadan yuborilgan faylni oladi va hajmi, turini tekshiradi.

```ts
@Post(':id/attachments')
@UseInterceptors(FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024, files: 1 } }))
upload(
  @Param('id') id: string,
  @UploadedFile(new ParseFilePipe({
    validators: [
      new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }),
      new FileTypeValidator({ fileType: /^(image\/(png|jpeg|webp)|application\/pdf)$/ }),
    ],
  })) file: Express.Multer.File,
) { return this.attachments.save(id, file) }
```

**Xavfsizlik:** hajm chegarasi fayl to‘liq o‘qilmasdan turib to‘xtatsin. Turi kengaytmasidan emas, ichidagi birinchi baytlardan aniqlansin. Foydalanuvchi bergan nom bilan saqlamang (2-bob). Katta fayllarni server orqali emas, to‘g‘ridan-to‘g‘ri fayl omboriga yuklating (3-tom, 13-bob).
:::

::: rare
- **`compression()`** — javobni siqish; odatda reverse proxy (Nginx, CDN) qiladi, Node’da CPU sarflanadi. [Hujjat](https://docs.nestjs.com/techniques/compression)
- **TypeSpec** — Microsoft’ning API tavsiflash tili, OpenAPI’ga kompilyatsiya qilinadi; contract-first uchun. [typespec.io](https://typespec.io/)
- **Arazzo** — OpenAPI ustidan ko‘p qadamli ish oqimlarini tasvirlash (OpenAPI Initiative). [Spec](https://spec.openapis.org/arazzo/latest.html)
- **`@nestjs/event-emitter`** — modullar orasida hodisalar (`task.completed`), 11-bobda. [Hujjat](https://docs.nestjs.com/techniques/events)
- **`HttpModule`** (axios) — tashqi API’larga so‘rov; Node 26 da `fetch` + `AbortSignal.timeout()` ko‘pincha yetadi. [Hujjat](https://docs.nestjs.com/techniques/http-module)
- **JSON:API, HAL** — javob formatlari standartlari; kam loyihada kerak. [jsonapi.org](https://jsonapi.org/)
:::

## Muqobillar

| Yo‘l | Kelishuv nimada yoziladi | Qachon |
|---|---|---|
| **REST + OpenAPI** (shu bob) | OpenAPI hujjati | Hamma uchun ochiq API |
| **GraphQL** | GraphQL sxemasi | So‘rovchilar har xil ma’lumot xohlasa |
| **tRPC / oRPC** | TypeScript tiplari | Bitta jamoa, hammasi TypeScript |
| **gRPC** | Protobuf | Serverlar o‘zaro gaplashganda |

## Tipik xatolar

1. **Bazadagi obyektni borligicha qaytarish** — ichki maydonlar ketadi.
2. **Hamma ish uchun bitta sxema** — foydalanuvchi `id`, `status`, `createdBy` ni o‘zi yozadi.
3. **Hujjatni qo‘lda yozish** — bir oyda eskiradi.
4. **Hujjat o‘zgarishi tekshirilmaydi** — buzilganini foydalanuvchilar aytadi.
5. **Har mayda o‘zgarishda yangi versiya** yoki buzadigan o‘zgarish versiyasiz.
6. **`console.log`** — darajasi ham, so‘rov raqami ham yo‘q.
7. **Token va parolni jurnalga yozish.**
8. **“Tirikmisan?” da bazani tekshirish.**
9. **Fayl turini kengaytmasidan aniqlash.**

## Xavfsizlik

- **Kirish va chiqish sxemasi:** ortiqcha maydon qabul qilinmasin va qaytmasin (API3).
- **Hamma manzil hujjatda ko‘rinsin:** eski va sinov manzillari unutilib, himoyasiz qolmasin (API9).
- **Chegaralar:** so‘rov, fayl va `limit` uchun eng katta qiymat (API4).
- **Jurnal:** maxfiy maydonlar yashirilsin, uni kim o‘qiy olishi ham cheklansin.
- **Hujjat sahifasi** ochiq bo‘lsa, unda ichki manzil va haqiqiy token bo‘lmasin.

::: new 2025–2026
- **OpenAPI 3.2** (2025-yil sentyabr) chiqdi, ko‘p loyihalar hozircha 3.1 da.
- **@nestjs/swagger 12** — Zod sxemalarini hujjatga aylantiradi (`standardSchemaConverter`).
- **`Deprecation` headeri** standart bo‘ldi (RFC 9745, 2025).
- **Zod 4** — `z.toJSONSchema()` va `.meta()` ichida.
- **NestJS 11 dan** — `ConsoleLogger({ json: true })`, fayl turini ichidan tekshirish.
:::

## Mashqlar

:::: ex oson | Yondashuvni tanlang
Code-first, contract-first yoki aralash:

1. TaskFlow — bitta jamoa, Vue frontend va Nest backend bitta monorepo’da
2. bank hamkorlarga to‘lov API’si beradi, hamkorlar integratsiyani backend tayyor bo‘lishidan oldin boshlashi kerak
3. 6 ta mikroservis, har biri boshqa jamoada, bir-birini chaqiradi
::: ans
1) Code-first (Zod sxema → OpenAPI), OpenAPI repoda va CI’da diff. 2) Contract-first: OpenAPI (yoki TypeSpec) avval kelishiladi, Prism bilan mock beriladi. 3) Aralash yoki contract-first: har servis OpenAPI’ni nashr qiladi, iste’molchilar oasdiff/kontrakt testlari bilan himoyalanadi (yoki ichki aloqa uchun gRPC + protobuf).
:::
::::

:::: ex oson | DTO’larni ajrating
`Project` resursi: `id`, `orgId`, `name`, `description`, `ownerId`, `archived`, `createdAt`, `internalBillingCode`. `CreateProject`, `UpdateProject` va `ProjectResponse` sxemalarida qaysi maydonlar bo‘ladi? Nega?
::: ans
`CreateProject`: `name`, `description` (`orgId` — URL yoki token’dagi joriy tashkilotdan, `ownerId` — joriy foydalanuvchi, mijozdan olinmaydi). `UpdateProject`: `name`, `description`, `archived` — barchasi ixtiyoriy, `strict`. `ProjectResponse`: `id`, `orgId`, `name`, `description`, `ownerId`, `archived`, `createdAt` (ISO satr). `internalBillingCode` hech qayerda — ichki maydon. Server qo‘yadigan maydonlarni mijozdan qabul qilish — mass assignment.
:::
::::

:::: ex o‘rta | Javob sxemasi
`UserResponse` Zod sxemasini va `toResponse(entity)`, `toListResponse(items, meta)` funksiyalarini yozing: faqat `id`, `email`, `name`, `role`, `createdAt` (ISO satr); `passwordHash`, `resetToken` va boshqa noma’lum maydonlar chiqmasin; ro‘yxat — `{ data: [...], meta }`.
::: ans
```js
const UserResponse = z.object({
  id: z.string(), email: z.string(), name: z.string(), role: z.enum(['member', 'admin']),
  createdAt: z.date().transform(d => d.toISOString()),
})
const toResponse = entity => UserResponse.parse(entity)
const toListResponse = (items, meta) => ({ data: items.map(toResponse), meta })
```
`z.object` noma’lum maydonlarni tashlaydi — javob uchun aynan shu kerak (kirishda esa `strict`). Entity’ga yangi maxfiy maydon qo‘shilsa ham u javobga tushmaydi.
:::
::::

:::: ex o‘rta | Saralash va filtr query’si
Manzildagi filtr va saralashni o‘qiydigan `parseListQuery(query)` ni yozing.

- `limit` — 1 dan 100 gacha, odatda 20.
- `sort` — vergul bilan ajratilgan ro‘yxat, oldidagi `-` kamayishni bildiradi: `-createdAt,priority` → `[{ field: 'createdAt', dir: 'desc' }, { field: 'priority', dir: 'asc' }]`. Faqat `createdAt`, `priority`, `dueDate` mumkin.
- `status` — vergul bilan, faqat `todo | doing | done`.
- Xato bo‘lsa — `status: 400` va qaysi maydonlar noto‘g‘riligi.
::: ans
```js
const SORTABLE = ['createdAt', 'priority', 'dueDate']
const ListQuery = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.string().optional().transform((s, ctx) => {
    if (!s) return [{ field: 'createdAt', dir: 'desc' }]
    return s.split(',').map(part => {
      const dir = part.startsWith('-') ? 'desc' : 'asc'
      const field = part.replace(/^[-+]/, '')
      if (!SORTABLE.includes(field)) ctx.addIssue({ code: 'custom', message: `Saralab bo‘lmaydi: ${field}` })
      return { field, dir }
    })
  }),
  status: z.string().optional().transform(s => s?.split(',').filter(Boolean)).pipe(z.array(z.enum(['todo', 'doing', 'done'])).optional()),
})
function parseListQuery(query) {
  const r = ListQuery.safeParse(query)
  if (!r.success) throw Object.assign(new Error('Query xato'), { status: 400, errors: r.error.issues.map(i => i.path.join('.') || 'query') })
  return r.data
}
```
Ruxsat ro‘yxati muhim: aks holda `sort=passwordHash` kabi so‘rovlar ichki ustunlar haqida ma’lumot beradi yoki indekssiz saralash bilan bazani yuklaydi.
:::
::::

:::: ex o‘rta | OpenAPI operatsiyasi
`buildOperation({ summary, body, responses })` yozing: Zod sxemalardan OpenAPI 3.1 operatsiya obyektini yasasin — `requestBody` uchun `io: 'input'`, javoblar uchun `io: 'output'` (`z.toJSONSchema`), `$schema` kaliti olib tashlansin, har javobda `description` (status matni).
::: ans
```js
const TEXT = { 200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request', 404: 'Not Found', 422: 'Unprocessable Entity' }
const toSchema = (s, io) => { const { $schema, ...rest } = z.toJSONSchema(s, { io }); return rest }
function buildOperation({ summary, body, responses = {} }) {
  const op = { summary, responses: {} }
  if (body) op.requestBody = { required: true, content: { 'application/json': { schema: toSchema(body, 'input') } } }
  for (const [code, schema] of Object.entries(responses)) {
    op.responses[code] = { description: TEXT[code] ?? 'Response', ...(schema && { content: { 'application/json': { schema: toSchema(schema, 'output') } } }) }
  }
  return op
}
```
:::
::::

:::: ex o‘rta | Log redaksiyasi
`redact(obj, paths)` yozing: nuqtali yo‘llar (`req.headers.authorization`), `*` — bir darajadagi istalgan kalit yoki massiv indeksi (`*.password`, `items.*.token`). Topilgan qiymat `'[REDACTED]'` ga almashsin, yo‘q yo‘l — e’tiborsiz; asl obyekt **o‘zgarmasin**.
::: ans
```js
function redact(obj, paths) {
  const clone = structuredClone(obj)
  const walk = (node, parts) => {
    if (node === null || typeof node !== 'object') return
    const [head, ...rest] = parts
    const keys = head === '*' ? Object.keys(node) : (Object.hasOwn(node, head) ? [head] : [])
    for (const k of keys) {
      if (rest.length === 0) node[k] = '[REDACTED]'
      else walk(node[k], rest)
    }
  }
  for (const p of paths) walk(clone, p.split('.'))
  return clone
}
```
Pino’ning `redact` opsiyasi xuddi shunday ishlaydi (tezroq — yo‘llarni oldindan kompilyatsiya qiladi).
:::
::::

:::: ex o‘rta | Deprecation middleware
Express uchun `deprecate({ deprecatedAt, sunsetAt, successor, docs })` yozing: `sunsetAt < deprecatedAt` — yaratishda xato; Sunset’gacha — `Deprecation: @<unix soniya>`, `Sunset: <HTTP-date>`, `Link: <successor>; rel="successor-version", <docs>; rel="deprecation"; type="text/html"` va `next()`; Sunset’dan keyin — `410` problem javobi (`Link` bilan).
::: ans
```js
function deprecate({ deprecatedAt, sunsetAt, successor, docs }) {
  if (sunsetAt < deprecatedAt) throw new Error('Sunset Deprecation’dan oldin bo‘lishi mumkin emas')
  const link = `<${successor}>; rel="successor-version", <${docs}>; rel="deprecation"; type="text/html"`
  return (req, res, next) => {
    res.set('Link', link)
    if (Date.now() >= sunsetAt.getTime()) {
      return res.status(410).type('application/problem+json').json({ type: 'about:blank', title: 'Gone', status: 410, detail: `Bu versiya o‘chirildi. Yangisi: ${successor}` })
    }
    res.set('Deprecation', '@' + Math.floor(deprecatedAt.getTime() / 1000))
    res.set('Sunset', sunsetAt.toUTCString())
    next()
  }
}
```
:::
::::

:::: ex qiyin | Buzuvchi o‘zgarish detektori
API o‘zgarganda eski mijozlar buzilib qoladimi, shuni aniqlaydigan `diffSchemas(oldS, newS, direction)` ni yozing. Ikki sxemani solishtiradi (`type`, `properties`, `required`; ichma-ich maydon yo‘li nuqta bilan yoziladi).

**`direction: 'request'`** — mijoz yuboradigan ma’lumot:

- buzadi: maydon olib tashlandi, turi o‘zgardi, yangi majburiy maydon qo‘shildi yoki maydon majburiy bo‘ldi;
- xavfsiz: yangi ixtiyoriy maydon, majburiy maydon ixtiyoriy bo‘ldi.

**`'response'`** — server qaytaradigan ma’lumot:

- buzadi: maydon olib tashlandi, turi o‘zgardi, majburiy maydon ixtiyoriy bo‘ldi;
- xavfsiz: yangi maydon, ixtiyoriy maydon majburiy bo‘ldi.

Natija: `{ breaking: [...], safe: [...] }`, ichida shunday xabarlar: `removed: a.b`, `type: a (integer→string)`, `required: a`, `optional: a`, `added: a`.
::: ans
```js
function diffSchemas(oldS, newS, direction) {
  const out = { breaking: [], safe: [] }
  const add = (isBreaking, msg) => out[isBreaking ? 'breaking' : 'safe'].push(msg)
  const req = direction === 'request'
  const walk = (o, n, prefix) => {
    const op = o.properties ?? {}, np = n.properties ?? {}
    const oReq = new Set(o.required ?? []), nReq = new Set(n.required ?? [])
    for (const k of Object.keys(op)) {
      const path = prefix + k
      if (!(k in np)) { add(true, `removed: ${path}`); continue }
      if (op[k].type !== np[k].type) { add(true, `type: ${path} (${op[k].type}→${np[k].type})`); continue }
      if (!oReq.has(k) && nReq.has(k)) add(req, `required: ${path}`)
      if (oReq.has(k) && !nReq.has(k)) add(!req, `optional: ${path}`)
      if (op[k].type === 'object') walk(op[k], np[k], path + '.')
    }
    for (const k of Object.keys(np)) {
      if (k in op) continue
      add(req && nReq.has(k), `added: ${prefix + k}`)
    }
  }
  walk(oldS, newS, '')
  return out
}
```
Haqiqiy oasdiff 300 dan ortiq qoidani tekshiradi (enum, format, chegaralar, parametrlar, status kodlar) — CI’da shuni ishlating, lekin mantiq shu.
:::
::::

:::: ex o‘rta | Readiness agregatori
Server tayyormi, shuni tekshiradigan `checkHealth(checks, { timeoutMs })` ni yozing. `checks` — `{ nomi: async () => {...} }`: baza, Redis kabi qismlarning tekshiruvlari.

- Hammasi **birga** (parallel) tekshirilsin.
- Biri `timeoutMs` dan uzoq cho‘zilsa — `down`, `message: 'timeout'`.
- Natija: `{ status: 'ok' | 'error', info: { nomi: { status: 'up' } }, error: { nomi: { status: 'down', message } }, httpStatus: 200 | 503 }`.
::: ans
```js
async function checkHealth(checks, { timeoutMs = 1000 } = {}) {
  const withTimeout = fn => {
    let t
    return Promise.race([
      Promise.resolve().then(fn),
      new Promise((_, rej) => { t = setTimeout(() => rej(new Error('timeout')), timeoutMs) }),
    ]).finally(() => clearTimeout(t))
  }
  const names = Object.keys(checks)
  const results = await Promise.allSettled(names.map(n => withTimeout(checks[n])))
  const info = {}, error = {}
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') info[names[i]] = { status: 'up' }
    else error[names[i]] = { status: 'down', message: r.reason?.message ?? String(r.reason) }
  })
  const ok = Object.keys(error).length === 0
  return { status: ok ? 'ok' : 'error', info, error, httpStatus: ok ? 200 : 503 }
}
```
:::
::::

:::: ex oson | Log darajasini tanlang
Qaysi daraja:

1. server 3000-portda ishga tushdi
2. Telegram API’ga so‘rov 2-urinishda muvaffaqiyatli bo‘ldi
3. baza ulanishi yo‘qoldi, 500 qaytdi
4. `JWT_SECRET` yo‘q, ilova to‘xtadi
5. SQL so‘rov matni va parametrlari
6. mijoz eskirgan `/v1` ni chaqirdi
7. foydalanuvchi parolini xato kiritdi
::: ans
1) `info`. 2) `warn` (qayta urinish — kuzatish kerak, lekin boshqarildi). 3) `error`. 4) `fatal`. 5) `debug` (production’da o‘chiq; parametrlarda shaxsiy ma’lumot bo‘lishi mumkin). 6) `warn` (yoki `info` + metrika) — kim ko‘chmaganini bilish uchun. 7) `info` yoki xavfsizlik audit logi (parolning o‘zisiz!) — ketma-ket ko‘p urinish bo‘lsa `warn` va rate limit (10-bob).
:::
::::

:::: ex o‘rta | Endpoint’ni to‘liq hujjatlang
`POST /api/v1/projects/:projectId/tasks` uchun: tag, qisqa tavsif, Bearer auth, body sxemasi, `201` javob sxemasi, `400`, `401`, `403`, `404` javoblari va `Location` header’i. Nest dekoratorlari bilan yozing.
::: ans
```ts
@ApiTags('tasks')
@ApiBearerAuth()
@Controller('projects/:projectId/tasks')
export class ProjectTasksController {
  @Post()
  @ApiOperation({ summary: 'Loyihada vazifa yaratish' })
  @ApiParam({ name: 'projectId', example: 'p_8f2k' })
  @ApiCreatedResponse({
    description: 'Yaratildi',
    headers: { Location: { description: 'Yangi vazifa manzili', schema: { type: 'string' } } },
  })
  @ApiBadRequestResponse({ description: 'Validatsiya xatosi (problem+json)' })
  @ApiUnauthorizedResponse() @ApiForbiddenResponse() @ApiNotFoundResponse({ description: 'Loyiha topilmadi' })
  create(@Param('projectId') projectId: string, @Body({ schema: CreateTaskSchema }) dto: CreateTask) {}
}
```
Body va javob sxemalari `standardSchemaConverter` orqali Zod’dan keladi; `@ResponseSchema(TaskResponseSchema)` ham qo‘shilsa, hujjat va haqiqiy javob bir xil bo‘ladi.
:::
::::

::: q
1. Kontrakt nega bitta manbadan bo‘lishi kerak; code-first va contract-first qachon tanlanadi?
   = Server tekshiruvi, TypeScript tiplari, hujjat va mijoz kodi alohida yozilsa, ular bir oyda bir-biridan uzoqlashadi. Bitta manbadan hosil qilinsa — har doim mos. **Code-first** (Zod sxema → OpenAPI) — backend va frontendni bitta jamoa yozsa, TaskFlow shunday. **Contract-first** (avval `openapi.yaml`) — ko‘p jamoa yoki tashqi hamkorlar parallel ishlasa.
2. Create, Update va Response sxemalari nega alohida; mass assignment va ortiqcha ma’lumot oshkor qilish qanday oldi olinadi?
   = Ularning maqsadi har xil: Create’da majburiy maydonlar, Update’da hammasi ixtiyoriy, Response’da `id` va sanalar bor, parol xeshi yo‘q. Bitta umumiy sxema bo‘lsa mijoz `role` yoki `orgId` yuborishi (**mass assignment**) yoki javobda ichki maydonlar chiqib ketishi mumkin. Kirishda `strictObject`, chiqishda faqat ruxsat etilgan maydonlar.
3. `io: 'input'` va `io: 'output'` farqi OpenAPI’da qanday ko‘rinadi?
   = Bitta sxemaning kirish va chiqish ko‘rinishi farq qiladi: `priority: z.number().default(2)` so‘rovda ixtiyoriy, javobda doim bor. `io: 'input'` da `required: ['title']`, `io: 'output'` da `required: ['title', 'priority']` chiqadi. So‘rov tanasi uchun `input`, javob uchun `output` ishlatiladi — aks holda hujjat yolg‘on gapiradi.
4. Qaysi o‘zgarishlar buzuvchi? So‘rov va javob uchun “majburiy ↔ ixtiyoriy” nega teskari?
   = Maydonni yo‘qotish, nom yoki turini o‘zgartirish. So‘rovda **ixtiyoriy → majburiy** buzadi (eski mijoz uni yubormaydi), teskarisi xavfsiz. Javobda aksincha: **majburiy → ixtiyoriy** buzadi (mijoz uni doim bor deb o‘qiydi). Mantiq bitta: kim ma’lumot **beradi**, undan ko‘proq talab qilib bo‘lmaydi; kim **oladi**, unga kamroq berib bo‘lmaydi.
5. Versiyalash turlari va eskirish jarayoni; `Deprecation` va `Sunset` header’lari.
   = URL (`/v2`) — eng ko‘rinadigan va keng tarqalgan; header yoki media type — URL toza, lekin sinash noqulay. Eskirish: yangi versiya chiqadi → eskisiga `Deprecation` (RFC 9745) va yangi versiya havolasi → `Sunset` (RFC 8594) bilan o‘chirish sanasi → loglardan kim hali ishlatayotgani kuzatiladi → muddatdan keyin `410 Gone`.
6. Yaxshi log qanday bo‘ladi; nimalar loglanmaydi?
   = Strukturali (JSON), har qatorda `requestId`, foydalanuvchi va tashkilot ID’si, davomiyligi va natija; daraja to‘g‘ri tanlangan (`info`, `warn`, `error`) va xabar “nima bo‘ldi”ni aytadi. Loglanmaydi: parol, token, `Authorization` va cookie, to‘liq so‘rov tanasi, karta va hujjat raqamlari, ortiqcha shaxsiy ma’lumot. Buni qo‘lda eslab emas, logger’dagi `redact` ro‘yxati bilan qiling.
7. Liveness va readiness farqi; nega liveness’da baza tekshirilmaydi?
   = **Liveness** — jarayon tirikmi; javob bo‘lmasa qayta ishga tushiriladi. **Readiness** — so‘rov qabul qila oladimi (baza, Redis); tayyor bo‘lmasa balanser unga so‘rov yubormaydi, xolos. Liveness’da baza tekshirilsa, baza bir daqiqa uzilganda **hamma** nusxa qayta ishga tushadi va kichik nosozlik to‘liq to‘xtashga aylanadi.
8. Fayl yuklashda qaysi tekshiruvlar majburiy?
   = Hajm chegarasi (to‘liq o‘qib bo‘lmasdan to‘xtatish), fayl soni, haqiqiy turi — birinchi baytlari bo‘yicha (`Content-Type` ni mijoz yozadi, unga ishonilmaydi), saqlash nomi — o‘zingiz yaratgan ID, foydalanuvchi nomi emas. Katta fayllar API xotirasidan o‘tmasin: [presigned URL](#lab-fayl-yuklash) bilan to‘g‘ridan-to‘g‘ri omborga.
:::

::: src
- [OpenAPI Specification 3.2.0](https://spec.openapis.org/oas/v3.2.0.html)
- [NestJS: OpenAPI (Swagger)](https://docs.nestjs.com/openapi/introduction)
- [@nestjs/swagger 12.0.0 release](https://newreleases.io/project/github/nestjs/swagger/release/12.0.0)
- [Zod: JSON Schema](https://zod.dev/json-schema)
- [zod-openapi](https://github.com/samchungy/zod-openapi)
- [Scalar: NestJS integratsiyasi](https://scalar.com/products/api-references/integrations/nestjs)
- [openapi-typescript](https://openapi-ts.dev/)
- [oasdiff](https://github.com/oasdiff/oasdiff)
- [NestJS: Versioning](https://docs.nestjs.com/techniques/versioning)
- [RFC 9745: The Deprecation HTTP Response Header Field](https://www.rfc-editor.org/rfc/rfc9745.html)
- [RFC 8594: The Sunset HTTP Header Field](https://www.rfc-editor.org/rfc/rfc8594.html)
- [nestjs-pino](https://github.com/iamolegga/nestjs-pino)
- [Pino: redaction](https://getpino.io/#/docs/redaction)
- [NestJS: Health checks (Terminus)](https://docs.nestjs.com/recipes/terminus)
- [NestJS: File upload](https://docs.nestjs.com/techniques/file-upload)
- [OWASP API Security Top 10 (2023)](https://owasp.org/API-Security/editions/2023/en/0x11-t10/)
:::
