---
num: 5
title: NestJS asoslari: modullar, controller’lar va dependency injection
short: NestJS asoslari
en: Modules, controllers, providers and DI
zone: teal
zonename: Framework
roadmap: 6-hafta
time: 10–12 soat
versions: NestJS 12 · TypeScript 6 · Node.js 20.19+ / 22.12+
lead: Express’da kodni qanday joylashni o‘zingiz hal qilasiz. NestJS tayyor tartib beradi: har mavzu — modul, so‘rovni qabul qiladigan qism — controller, ishni bajaradigan qism — servis, ularni bir-biriga ulashni esa NestJS o‘zi qiladi. Loyiha va jamoa kattalashganda bu tartib katta foyda beradi. Bobda shu qismlar tushuntiriladi va 4-bobdagi API NestJS’da qayta yoziladi.
---

::: oddiy odam / Controller / qabul qiladi | server / Servis / ish qiladi | hdd / Repository / saqlaydi
Kichik do‘konda bitta odam hammasini qiladi. Katta do‘konda esa qabulxona, ombor va hisobxona alohida, har kim o‘z ishini biladi. NestJS shunday tartib beradi: bo‘limlarni ajratadi va kim kimga kerakligini o‘zi bog‘laydi. Kod ko‘payganda adashib qolmaysiz.
- Loyihani modullarga bo‘lasiz
- Qismlarni bir-biriga NestJS orqali ulaysiz
- Express’dagi API’ni qayta yozasiz
:::

## NestJS nima beradi

**Nima bu.** NestJS — server yozish uchun freymvork: TypeScript’da, ichida Express ishlaydi, ustiga **tartib** qo‘shilgan.

| Katta Express loyihasidagi qiyinchilik | NestJS’da qanday hal bo‘ladi |
|---|---|
| Har kim papkalarni o‘zicha tuzadi | Bir xil tuzilma: modul → controller → servis; fayllarni buyruq yaratadi |
| Testda haqiqiy bazani almashtirish qiyin | Kerakli obyektlarni NestJS beradi (**DI**), testda soxtasini bersa bo‘ladi |
| Tekshirish, kirish, jurnal har manzilda qayta yoziladi | Bir marta yozib, belgi bilan ulaysiz (6-bob) |
| API hujjati alohida yoziladi | Koddan o‘zi yasaladi (7-bob) |
| Chat, navbat, rejali ishlar — har xil kutubxona | Hammasi bir xil usulda, rasmiy paketlar bilan |

**Qachon mos:** o‘rta va katta API, bir necha kishi ishlaydigan, uzoq yashaydigan loyiha. **Qachon ortiqcha:** 3–4 ta manzilli kichik xizmat, Express yetadi.

## Loyiha yaratish va tuzilma

NestJS loyihasi bitta buyruq bilan ochiladi va papkalari tayyor keladi. Har mavzu (vazifalar, foydalanuvchilar) o‘z papkasida turadi: nima qayerda ekanini loyihani birinchi ko‘rgan odam ham topadi.

```bash
npm i -g @nestjs/cli
nest new taskflow-api          # ESM yoki CommonJS tanlanadi; ESM — Vitest va oxlint bilan
cd taskflow-api && npm run start:dev
nest g resource tasks          # modul, controller, servis, DTO, testlar — bitta buyruqda
```

```text
src/
  main.ts                     ← ilovani ishga tushirish (bootstrap)
  app.module.ts               ← ildiz modul
  config/                     config.module.ts, env.schema.ts
  tasks/
    tasks.module.ts
    tasks.controller.ts       ← HTTP: yo‘llar, status kodlar, DTO
    tasks.service.ts          ← biznes qoidalar
    tasks.repository.ts       ← ma’lumot saqlash (bu tomda xotirada, 3-tomda Prisma)
    dto/ create-task.dto.ts, update-task.dto.ts
    tasks.service.spec.ts
  users/ ...
```

```ts
// src/main.ts
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module.js'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  app.setGlobalPrefix('api')                    // hamma yo‘llar /api/...
  app.enableShutdownHooks()                     // SIGTERM’da lifecycle hook’lar (1-bobdagi graceful shutdown)
  await app.listen(process.env.PORT ?? 3000)
}
bootstrap()
```

::: izoh
`NestFactory.create(AppModule)` :: Asosiy moduldan boshlab hamma narsani yig‘adi.
`app.setGlobalPrefix('api')` :: Hamma manzil oldiga `/api` qo‘shiladi.
`app.enableShutdownHooks()` :: “To‘xta” signali kelganda ulanishlarni to‘g‘ri yopishga imkon beradi (1-bob).
`await app.listen(process.env.PORT ?? 3000)` :: Portni ochadi: so‘rovlar kela boshlaydi.
:::

::: note `import` da `.js` yozilishi
NestJS 12 yangi modul usulida (ESM) chiqadi. Shuning uchun yangi loyihada `'./app.module.js'` deb kengaytma bilan yoziladi, fayl `.ts` bo‘lsa ham. Eski loyihalar o‘zgarishsiz ishlayveradi. `nest upgrade` paketlarni yangilaydi, lekin loyihani ESM’ga o‘tkazmaydi.
:::

## Modullar

**Nima bu.** Modul — bir mavzuga oid hamma narsa: vazifalar moduli, foydalanuvchilar moduli. NestJS loyihasi shunday modullardan yig‘iladi. Modul ichidagi narsa tashqaridan ko‘rinmaydi, faqat ruxsat berilgani ko‘rinadi.

::: sim nest-modul | Servisni boshqa modulda ishlatish: to‘g‘ri, unutilgan va hammaga ochiq holat.
:::

::: api @Module({ imports, controllers, providers, exports }) ¦ @nestjs/common
Klass ustiga yozilib, NestJS’ga “bu modul va ichida mana bular bor” deydi.

| Maydon | Nima yoziladi |
|---|---|
| `imports` | Kerak bo‘lgan boshqa modullar |
| `controllers` | So‘rovlarni qabul qiladigan klasslar |
| `providers` | Ichkarida ishlaydigan klasslar: servis, baza bilan ishlaydigan qism |
| `exports` | Ulardan qaysilarini boshqa modullar ishlatishi mumkin |

```ts
@Module({
  imports: [UsersModule],
  controllers: [TasksController],
  providers: [TasksService, { provide: TASKS_REPO, useClass: MemoryTasksRepository }],
  exports: [TasksService],
})
export class TasksModule {}
```

**Qachon:** har mavzu uchun bitta. **Tipik xato:** bitta servisni ikki modulning `providers` iga yozish: ikkita nusxa paydo bo‘ladi va biridagi ma’lumot ikkinchisida ko‘rinmaydi. Bittasida `exports`, ikkinchisida `imports` qiling.
:::

::: api @Global() ¦ @nestjs/common
Modulni hamma joyda ko‘rinadigan qiladi: har modulda `imports` ga yozish shart emas.

```ts
@Global()
@Module({ providers: [ConfigService], exports: [ConfigService] })
export class AppConfigModule {}
```

**Qachon:** haqiqatan hamma joyda kerak narsalar: sozlamalar, jurnal, baza. **Qachon emas:** vazifalar yoki foydalanuvchilar moduli: kim kimga bog‘liqligi ko‘rinmay qoladi.
:::

## Controller’lar

**Nima bu.** Controller — so‘rovni qabul qiladigan klass: qaysi manzilga qaysi metod javob berishini belgilaydi. Ishning o‘zini servisga topshiradi.

::: api @Controller(prefix) va @Get / @Post / @Patch / @Delete(path) ¦ @nestjs/common
`@` bilan boshlanadigan yozuv **dekorator** deyiladi: klass yoki metodga belgi qo‘yadi. `@Controller('tasks')` — manzil `/tasks` bilan boshlanadi, `@Get(':id')` — `GET /tasks/t42` shu metodga keladi. Metod qaytargan qiymat o‘zi JSON bo‘lib ketadi.

**Odatdagi javob kodi:** `@Post` — 201, qolganlari — 200. `@HttpCode(204)` bilan o‘zgartiriladi.

```ts
@Controller('tasks')                       // global prefiks bilan: /api/tasks
export class TasksController {
  constructor(private readonly tasks: TasksService) {}

  @Get()
  list(@Query() query: ListTasksQuery) { return this.tasks.list(query) }

  @Get(':id')
  get(@Param('id') id: string) { return this.tasks.get(id) }      // topilmasa servis NotFoundException tashlaydi

  @Post()
  create(@Body() dto: CreateTaskDto) { return this.tasks.create(dto) }   // 201

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id') id: string) { await this.tasks.remove(id) }
}
```

**Qachon:** so‘rovdan ma’lumot olish va javob qaytarish. **Qachon emas:** qoidalar (“bajarilgan vazifani o‘chirib bo‘lmaydi”) — ular servisda turadi.

**Tipik xato:** controller’da baza bilan ishlash va ko‘p `if` yozish: uni tekshirish va qayta ishlatish qiyin bo‘ladi.
:::

::: api @Param() / @Query() / @Body() / @Headers() ¦ @nestjs/common
So‘rovning kerakli qismini metod parametriga beradi: `@Param` — manzildan, `@Query` — `?` dan keyin, `@Body` — yuborilgan ma’lumot. Yoniga tekshiruvchi ham qo‘yiladi (**pipe**, 6-bob).

```ts
@Get(':id')
get(@Param('id', ParseUUIDPipe) id: string) {}                  // UUID bo‘lmasa — 400

@Get()
list(@Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number) {}

@Post()
create(@Body({ schema: CreateTaskSchema }) dto: CreateTask) {}  // Zod sxema bilan (NestJS 12, 6–7-boblar)
```

**Tipik xato:** `@Query('limit') limit: number` deb yozib, son keladi deb o‘ylash. TypeScript tipi dastur ishlaganda hech narsa qilmaydi, qiymat matnligicha qoladi. `ParseIntPipe` qo‘shing.
:::

::: api @HttpCode(code) / @Header(name, value) / @Redirect(url) ¦ @nestjs/common
Javob kodini, headerni va yo‘naltirishni belgilaydi.

```ts
@Post(':id/archive')
@HttpCode(200)                                  // POST standart 201 o‘rniga
@Header('Cache-Control', 'no-store')
archive(@Param('id') id: string) { return this.tasks.archive(id) }
```

Har safar o‘zgaradigan header (masalan, `ETag`) uchun interceptor yoki `@Res({ passthrough: true })` ishlatiladi.
:::

::: warn `@Res()` dan ehtiyot bo‘ling
`@Res() res` ni olsangiz, NestJS javob berishni **sizga topshiradi**: metod qaytargan qiymat e’tiborga olinmaydi va `res.json()` ni o‘zingiz chaqirishingiz kerak. Faqat cookie yoki header qo‘ymoqchi bo‘lsangiz: `@Res({ passthrough: true })`.
:::

## Provider’lar va dependency injection

**Provider** — NestJS o‘zi yaratib, kerakli joyga beradigan obyekt. Ko‘pincha bu `@Injectable()` yozilgan klass: servis.

**Dependency injection (DI)** — kerakli narsani o‘zingiz `new` bilan yaratmaysiz, konstruktorda so‘raysiz, NestJS beradi. Foydasi: testda haqiqiy baza o‘rniga soxtasini berish oson.

::: sim nest-di | Obyektlar qaysi tartibda yaratiladi? Biri topilmasa, ikkisi bir-birini kutsa-chi?
:::

::: api @Injectable() va konstruktor orqali injeksiya ¦ @nestjs/common
“Bu klassni NestJS yaratsin” degan belgi. Konstruktorda yozilgan har narsani NestJS **tipiga qarab** topib beradi. Tipi klass bo‘lmasa, nomini aytasiz: `@Inject(TASKS_REPO)`.

```ts
@Injectable()
export class TasksService {
  constructor(
    @Inject(TASKS_REPO) private readonly repo: TasksRepository,   // interfeys — token orqali
    private readonly config: ConfigService,                        // klass — tipi bo‘yicha
    private readonly events: EventEmitter2,
  ) {}

  async create(dto: CreateTask, user: User) {
    const task = await this.repo.insert({ ...dto, status: 'todo', createdBy: user.id })
    this.events.emit('task.created', task)
    return task
  }
}
```

**Butun dasturda bitta nusxa** bo‘ladi va hammaga xizmat qiladi. Shuning uchun hozirgi foydalanuvchini servis ichida saqlamang: boshqa odamniki bilan aralashadi.

**Tipik xato:** klassni `import type` bilan olish: dastur ishlaganda u yo‘qoladi va `can't resolve dependencies` chiqadi. Oddiy `import` yozing.
:::

### Maxsus provider’lar

TypeScript `interface` dastur ishlaganda mavjud emas, NestJS uni topa olmaydi. Shuning uchun unga **nom** (token) beriladi va “shu nom so‘ralsa, mana buni ber” deyiladi.

::: api { provide, useClass | useValue | useFactory | useExisting } ¦ @nestjs/common
`provide` — nomi, qolgani — nimani berish.

| Ko‘rinishi | Nima beradi | Misol |
|---|---|---|
| `useClass` | Shu klassdan yaratilgan obyekt | Hozir xotiradagi nusxa, 3-tomda — haqiqiy baza |
| `useValue` | Tayyor qiymat | O‘zgarmas sozlama, testdagi soxta obyekt |
| `useFactory` + `inject` | Funksiya qaytargan narsa | Sozlamaga qarab yaratiladigan ulanish |
| `useExisting` | Bor obyektga ikkinchi nom | Kam kerak |

```ts
export const TASKS_REPO = Symbol('TASKS_REPO')
export interface TasksRepository { insert(t: NewTask): Promise<Task>; findById(id: string): Promise<Task | null> }

providers: [
  { provide: TASKS_REPO, useClass: MemoryTasksRepository },
  { provide: 'CLOCK', useValue: { now: () => new Date() } },
  {
    provide: 'PARTNER_API',
    inject: [ConfigService],
    useFactory: (config: ConfigService) => new PartnerClient({ baseUrl: config.getOrThrow('PARTNER_URL'), timeoutMs: 3000 }),
  },
]
```

**Qachon:** bazani keyin almashtirish, tashqi kutubxonani ulash, testda almashtirish. **Tipik xato:** nomni matn qilib, ikki joyda har xil yozish: `'TASKS_REPO'` va `'TaskRepo'`. Bitta `Symbol` ni eksport qiling.
:::

### Nechta nusxa yaratiladi

| Turi | Nusxa | Qachon |
|---|---|---|
| `DEFAULT` | Butun dasturga bitta | **Deyarli doim** |
| `REQUEST` | Har so‘rovga yangi | Kam: unga bog‘liq hamma narsa ham qayta yaratiladi, sekinlashadi |
| `TRANSIENT` | Har so‘ragan joyga yangi | Juda kam |

Hozirgi foydalanuvchini hamma joyda bilish uchun `REQUEST` o‘rniga `AsyncLocalStorage` ishlatiladi (`nestjs-cls` paketi, 9-bob).

## Konfiguratsiya: `@nestjs/config`

::: api ConfigModule.forRoot({ isGlobal, validate }) / ConfigService ¦ @nestjs/config
`.env` dagi sozlamalarni o‘qiydi, dastur **boshlanishidayoq tekshiradi** va `ConfigService` orqali beradi. Biror narsa yetishmasa yoki xato bo‘lsa, dastur ishga tushmaydi.

```ts
// config/env.schema.ts
import { z } from 'zod'
export const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  JWT_SECRET: z.string().min(32),
  CORS_ORIGINS: z.string().default('').transform(s => s.split(',').map(x => x.trim()).filter(Boolean)),
})                                  // Zod 4: .default() transform’dan OLDIN — aks holda '' to‘g‘ridan-to‘g‘ri qaytadi
export type Env = z.infer<typeof EnvSchema>

// app.module.ts
ConfigModule.forRoot({ isGlobal: true, validate: env => EnvSchema.parse(env) })

// ishlatish
constructor(private readonly config: ConfigService<Env, true>) {}
const port = this.config.get('PORT', { infer: true })        // number
const secret = this.config.getOrThrow('JWT_SECRET')
```

::: izoh
`z.coerce.number().int()…default(3000)` :: `PORT` matn bo‘lib keladi, songa aylantiriladi. Berilmasa — 3000.
`JWT_SECRET: z.string().min(32)` :: Majburiy va kamida 32 belgi.
`.transform(s => s.split(',')…` :: `a.uz,b.uz` ni ro‘yxatga aylantiradi.
`this.config.get('PORT', { infer: true })` :: Qiymatni tayyor son qilib beradi.
`this.config.getOrThrow('JWT_SECRET')` :: Yo‘q bo‘lsa, xato tashlaydi.
:::

**Qachon:** har loyihada. **Tipik xato:** `validate` yozmaslik: noto‘g‘ri sozlama serverga qo‘yayotganda emas, birinchi foydalanuvchi kelganda bilinadi.
:::

## Dinamik modullar

Ba’zi modul sozlama bilan ulanadi: xat yuborish moduliga “kimdan” manzili kerak. Bunday modul `forRoot({...})` metodi orqali sozlamani qabul qiladi.

```ts
@Module({})
export class MailModule {
  static forRoot(opts: { from: string; transport: 'smtp' | 'log' }): DynamicModule {
    return {
      module: MailModule,
      providers: [{ provide: MAIL_OPTIONS, useValue: opts }, MailService],
      exports: [MailService],
    }
  }
}
// AppModule: imports: [MailModule.forRoot({ from: 'no-reply@taskflow.uz', transport: 'log' })]
```

Nomlari kelishilgan: `forRoot` — butun dasturda bir marta, `forFeature` — har modul o‘z qismini qo‘shadi, `…Async` — sozlama boshqa joydan (odatda `ConfigService`) olinadi.

## Lifecycle hook’lar

Dastur boshlanganda va to‘xtayotganda bajariladigan metodlar. Servisga shu nomli metod yozsangiz, NestJS o‘zi chaqiradi:

| Metod | Qachon | Nima uchun |
|---|---|---|
| `onModuleInit` | Kerakli obyektlar tayyor bo‘lgach | Boshlang‘ich ma’lumotni yuklash |
| `onApplicationBootstrap` | Hammasi tayyor, so‘rovlar hali yo‘q | Orqa fondagi ishni boshlash |
| `onModuleDestroy` | To‘xtash signali kelgach | Taymerlarni to‘xtatish |
| `beforeApplicationShutdown(signal)` | Ulanishlar yopilishidan oldin | Boshlangan ishlarni tugatish |
| `onApplicationShutdown(signal)` | Eng oxirida | Bazadan uzilish |

```ts
@Injectable()
export class OutboxWorker implements OnApplicationBootstrap, OnModuleDestroy {
  private timer?: NodeJS.Timeout
  onApplicationBootstrap() { this.timer = setInterval(() => this.flush(), 5_000) }
  onModuleDestroy() { clearInterval(this.timer) }
}
```

To‘xtashga oid metodlar faqat `app.enableShutdownHooks()` yozilgan bo‘lsa ishlaydi. NestJS 12 da ularning chaqirilish tartibi o‘zgargan, yangilaganda tekshiring.

::: rare
- **`forwardRef(() => X)`** — ikki modul/provider bir-biriga bog‘liq bo‘lsa; odatda dizayn xatosi belgisi, hodisa yoki uchinchi modul bilan hal qilinadi. [Hujjat](https://docs.nestjs.com/fundamentals/circular-dependency)
- **`ModuleRef`** — provider’ni dinamik olish (`moduleRef.get`, `resolve`); plugin tizimlarida. [Hujjat](https://docs.nestjs.com/fundamentals/module-ref)
- **`@Optional()`** — bog‘liqlik bo‘lmasa ham xato bermaslik. [Hujjat](https://docs.nestjs.com/providers#optional-providers)
- **Lazy-loading modullar** (`LazyModuleLoader`) — serverless’da ishga tushish vaqtini qisqartirish. [Hujjat](https://docs.nestjs.com/fundamentals/lazy-loading-modules)
- **Fastify adapteri** (`@nestjs/platform-fastify`) — Express o‘rniga tezroq HTTP qatlam. [Hujjat](https://docs.nestjs.com/techniques/performance)
- **Standalone ilova** (`NestFactory.createApplicationContext`) — HTTP’siz: CLI, cron, worker. [Hujjat](https://docs.nestjs.com/standalone-applications)
- **`@nestjs/observe`** (NestJS 12) — controller va provider darajasidagi trace’lar; 11-bobda OpenTelemetry bilan taqqoslanadi. [InfoQ](https://www.infoq.com/news/2026/10/nestjs-12-observability/)
:::

## Express’dan Nest’ga: bir xil API, boshqa shakl

Yangi narsa kam: 4-bobda yozganingizning har bir qismi NestJS’da ham bor, faqat nomi va joyi boshqa. Chapdagini bilsangiz, o‘ngdagisi tushunarli.

| 4-bobdagi Express | NestJS |
|---|---|
| `createApp({ repo, logger })` — qo‘lda berish | Modul `providers` va konstruktor |
| `express.Router()` + `app.use('/api/tasks', r)` | `@Controller('tasks')` + `setGlobalPrefix('api')` |
| `r.get('/:id', handler)` | `@Get(':id') get(@Param('id') id)` |
| `validate({ body: CreateTask })` | Pipe: `@Body({ schema })` yoki `ValidationPipe` (6–7-boblar) |
| `requireAuth` | Guard (6-bob) |
| So‘rov raqami, vaqt o‘lchash | Middleware yoki interceptor (6-bob) |
| Xato funksiyasi | Exception filter (6-bob) |
| `throw new HttpError(404, …)` | `throw new NotFoundException(…)` |

## Muqobillar

| Yo‘l | Yaxshi tomoni | Qachon |
|---|---|---|
| **NestJS** | Tartib tayyor, rasmiy paketlar ko‘p | Katta API, jamoa |
| **Express yoki Fastify + o‘z tartibingiz** | Hammasi o‘zingizda | Kichik xizmat, tajribali jamoa |
| **AdonisJS** | Baza, kirish, tekshirish ichida (Laravel’ga o‘xshash) | Tez boshlanadigan sayt |
| **Hono / Elysia** | Yengil | Kichik va tez API |
| **Encore.ts** | Baza va navbatni ham koddan yaratadi | Bulutdagi ko‘p xizmatli loyiha |

## Tipik xatolar

1. **“Nest can't resolve dependencies of X (?)”** — servis `providers` da yo‘q, `exports`/`imports` unutilgan, `import type` yozilgan yoki ikkisi bir-birini kutyapti.
2. **Bitta servis ikki modulning `providers` ida** — ikki nusxa.
3. **Servisda foydalanuvchini saqlash** (`this.currentUser = …`) — odamlar ma’lumoti aralashadi.
4. **Hamma modul `@Global()`** — chegaralar yo‘qoladi.
5. **Controller’da ko‘p kod** — qoidalar servisda bo‘lsin.
6. **`@Res()`** — javobni o‘zingiz yubormasangiz, so‘rov osiladi.
7. **Tipni tekshiruv deb o‘ylash** (`@Query('limit') limit: number`).
8. **`enableShutdownHooks()` unutilgan** — to‘xtash metodlari ishlamaydi.
9. **Sozlamalar tekshirilmagan** — xato keyin, foydalanuvchida chiqadi.

## Xavfsizlik

- **Kelgan ma’lumotni tekshirishni ulash shart.** `@Body() dto: CreateTaskDto` — faqat tip, NestJS o‘zi hech narsani tekshirmaydi (6–7-boblar).
- **Eski manzillar** unutilib qolmasin.
- **Maxfiy qiymatlar** faqat `ConfigService` orqali, jurnalga chiqmasin.
- **Foydalanuvchi ma’lumoti** servisda saqlanmasin.
- **`@nestjs/*` paketlari** bir xil katta versiyada bo‘lsin.
- **NestJS 12.1** da cookie, CSRF himoyasi va himoya headerlari uchun tayyor yordamchilar bor (8 va 10-boblar).

::: new NestJS 12 (2026)
- **Yangi modul usuli (ESM).** Eski loyihalar ishlayveradi, Node 20.19 yoki 22.12 dan yangisi kerak.
- **`nest new`** qaysi usulda boshlashni so‘raydi; yangisida testlar Vitest’da.
- **Zod sxemasi bilan tekshirish** ichida: `@Body({ schema })`. Eski `class-validator` ham ishlaydi.
- **`@nestjs/observe`** — dastur ishini kuzatish; yangi buyruqlar: `nest upgrade`, `nest deploy`.
- **To‘xtash va boshlanish metodlari** boshqa tartibda chaqiriladi.
- **12.1** — cookie, CSRF va himoya headerlari yordamchilari.
:::

## Mashqlar

:::: ex oson | Xato xabarini o‘qing
Ilova ishga tushmayapti: `Nest can't resolve dependencies of the TasksService (?, ConfigService). Please make sure that the argument "TASKS_REPO" at index [0] is available in the TasksModule context.` Bu nimani anglatadi va uchta ehtimoliy sababni ayting.
::: ans
`TasksService` ning birinchi konstruktor argumenti (`@Inject(TASKS_REPO)`) uchun provider topilmadi. Sabablar: 1) `TasksModule.providers` da `{ provide: TASKS_REPO, useClass: … }` yo‘q; 2) repository boshqa modulda e’lon qilingan, lekin u modul `exports` qilmagan yoki `TasksModule` uni `imports` qilmagan; 3) token ikki joyda har xil qiymat (masalan, ikki marta `Symbol('TASKS_REPO')` yaratilgan yoki satr yozuvi farq qiladi).
:::
::::

:::: ex o‘rta | Modullarni ulang
`AuthModule` dagi `AuthService` `UsersService` ni ishlatadi; `UsersService` `UsersModule` da. `TasksModule` dagi `TasksService` ham `UsersService` ni ishlatadi. `ConfigService` hamma joyda kerak. Har modulning `imports`, `providers`, `exports` ini yozing.
::: ans
`ConfigModule.forRoot({ isGlobal: true })` — `AppModule` da (global). `UsersModule`: `providers: [UsersService, UsersRepository]`, `exports: [UsersService]`. `AuthModule`: `imports: [UsersModule]`, `providers: [AuthService]`. `TasksModule`: `imports: [UsersModule]`, `providers: [TasksService, { provide: TASKS_REPO, useClass: … }]`, `controllers: [TasksController]`. `AppModule`: `imports: [ConfigModule.forRoot(...), UsersModule, AuthModule, TasksModule]`. `UsersRepository` eksport qilinmaydi — boshqalar faqat servis orqali ishlaydi.
:::
::::

:::: ex qiyin | Mini DI konteyner
Nest kerakli obyektlarni o‘zi yaratib beradi (DI). Bu qanday ishlashini tushunish uchun kichik nusxasini yozing: `createContainer()`.

- `register(token, provider)` — qanday yaratishni ro‘yxatga oladi. Provider uch xil: `{ useValue }` — tayyor qiymat, `{ useClass, inject: [...] }` — klass, `{ useFactory, inject: [...] }` — funksiya. `inject` — unga kerakli boshqa tokenlar.
- `resolve(token)` — obyektni beradi: avval unga keraklilarini yaratadi, keyin o‘zini. Har token uchun **bitta** nusxa bo‘lsin (singleton).
- Ro‘yxatda yo‘q token — `Cannot resolve: <token>` xatosi.
- Ikkalasi bir-biriga bog‘liq bo‘lsa — `Circular dependency: A -> B -> A` xatosi.
::: ans
```js
export function createContainer() {
  const providers = new Map(), instances = new Map()
  const name = t => (typeof t === 'function' ? t.name : String(t))
  function resolve(token, path = []) {
    if (instances.has(token)) return instances.get(token)
    if (path.includes(token)) throw new Error(`Circular dependency: ${[...path, token].map(name).join(' -> ')}`)
    const p = providers.get(token)
    if (!p) throw new Error(`Cannot resolve: ${name(token)}`)
    const deps = (p.inject ?? []).map(d => resolve(d, [...path, token]))
    const value = 'useValue' in p ? p.useValue : p.useFactory ? p.useFactory(...deps) : new p.useClass(...deps)
    instances.set(token, value)
    return value
  }
  return { register: (token, provider) => providers.set(token, provider), resolve: t => resolve(t) }
}
```
Nest ham shunday ishlaydi, faqat `inject` ro‘yxatini TypeScript metadata’sidan (konstruktor parametr tiplari) va `@Inject()` dan o‘zi oladi.
:::
::::

:::: ex oson | Provider turini tanlang
Qaysi shakl (`useClass`, `useValue`, `useFactory`, `useExisting`):

1. testda repository o‘rniga tayyor obyekt
2. `PARTNER_URL` ga qarab HTTP klient yaratish
3. `TasksRepository` interfeysi uchun xotiradagi implementatsiya
4. `LegacyMailer` nomi bilan yangi `MailService` ni berish
5. Redis ulanishini asinxron ochish
::: ans
1) `useValue`. 2) `useFactory` + `inject: [ConfigService]`. 3) `useClass`. 4) `useExisting: MailService`. 5) `async useFactory` (Nest Promise’ni kutadi).
:::
::::

:::: ex o‘rta | Muhitni Zod bilan tekshiring
`validateEnv(raw)` yozing (`ConfigModule.forRoot({ validate })` uchun): `NODE_ENV` (`development | test | production`, standart `development`), `PORT` (son, standart 3000), `JWT_SECRET` (kamida 32 belgi, majburiy), `CORS_ORIGINS` (vergulli satr → massiv, standart bo‘sh). Xatoda barcha muammolar ro‘yxati bilan `Error` tashlansin, xabarda **sirning qiymati bo‘lmasin**.
::: ans
```js
import { z } from 'zod'
const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  JWT_SECRET: z.string().min(32, 'kamida 32 belgi'),
  CORS_ORIGINS: z.string().default('').transform(s => s.split(',').map(x => x.trim()).filter(Boolean)),
})
export function validateEnv(raw) {
  const r = EnvSchema.safeParse(raw)
  if (!r.success) throw new Error('Muhit xato:\n' + r.error.issues.map(i => `- ${i.path.join('.')}: ${i.message}`).join('\n'))
  return r.data
}
```
Xabarda faqat maydon nomi va qoida — qiymat yo‘q, shuning uchun sir loglarga tushmaydi.
:::
::::

:::: ex o‘rta | Singleton’dagi holat
Jamoadosh `TasksService` ga `private currentUser: User` maydoni qo‘shib, guard’dan keyin `tasksService.currentUser = req.user` qilmoqda. Yuklama ostida ba’zi foydalanuvchilar boshqalarning vazifalarini ko‘ra boshladi. Nega? Ikki to‘g‘ri yechim taklif qiling.
::: ans
`TasksService` — singleton: bitta nusxa barcha so‘rovlarga. Ikki so‘rov parallel ishlasa, `await` orasida `currentUser` boshqa so‘rov tomonidan almashtiriladi. Yechimlar: 1) foydalanuvchini metod argumenti sifatida uzatish (`list(user, query)`) — eng sodda va aniq; 2) `AsyncLocalStorage` (`nestjs-cls`) bilan so‘rov konteksti. `Scope.REQUEST` ham ishlaydi, lekin butun zanjirni har so‘rovda qayta yaratadi.
:::
::::

:::: ex o‘rta | Servis va soxta bog‘liqliklar
Vazifalar qoidalari turadigan `TasksService` klassini yozing. Konstruktor ikki narsa oladi: `(repo, clock)` — baza bilan ishlovchi va soat. Ularni tashqaridan bergani uchun testda soxtasini qo‘ysa bo‘ladi.

- `create(user, { title })` — sarlavha chetidagi bo‘shliqlarni olib tashlaydi. Bo‘sh bo‘lsa `status: 422` xato, aks holda `repo.insert({ title, status: 'todo', createdBy: user.id, createdAt: clock.now() })` natijasini qaytaradi.
- `complete(user, id)` — vazifani yopadi. Yo‘q bo‘lsa `404`, boshqa odamniki bo‘lsa `403`, aks holda `status: 'done'` va `completedAt` bilan yangilaydi.
::: ans
```js
export class TasksService {
  constructor(repo, clock) { this.repo = repo; this.clock = clock }
  async create(user, { title }) {
    const t = String(title ?? '').trim()
    if (!t) throw Object.assign(new Error('Sarlavha bo‘sh'), { status: 422 })
    return this.repo.insert({ title: t, status: 'todo', createdBy: user.id, createdAt: this.clock.now() })
  }
  async complete(user, id) {
    const task = await this.repo.findById(id)
    if (!task) throw Object.assign(new Error('Topilmadi'), { status: 404 })
    if (task.createdBy !== user.id) throw Object.assign(new Error('Ruxsat yo‘q'), { status: 403 })
    return this.repo.update(id, { status: 'done', completedAt: this.clock.now() })
  }
}
```
Vaqt (`clock`) ham bog‘liqlik — testda aniq sana beriladi. Nest’da xatolar `NotFoundException` / `ForbiddenException` bo‘ladi.
:::
::::

:::: ex oson | Hook’ni tanlang
Qaysi lifecycle hook:

1. ishga tushishda Redis kesh’ini isitish
2. har 5 soniyada outbox jadvalini tekshiradigan taymerni boshlash
3. SIGTERM’da navbatdagi joriy ishni tugatish
4. oxirida baza pool’ini yopish
::: ans
1) `onModuleInit` (yoki ilova tayyor bo‘lgach — `onApplicationBootstrap`). 2) `onApplicationBootstrap`. 3) `beforeApplicationShutdown`. 4) `onApplicationShutdown`. 3 va 4 uchun `app.enableShutdownHooks()` majburiy.
:::
::::

:::: ex o‘rta | Controller’ni yozing
TaskFlow uchun `ProjectTasksController`: `GET /api/projects/:projectId/tasks` (query: `status`, `limit`), `POST /api/projects/:projectId/tasks`, `PATCH /api/tasks/:id`, `DELETE /api/tasks/:id` (204). Dekoratorlar bilan skeletini yozing; mantiq servisda.
::: ans
```ts
@Controller()
export class ProjectTasksController {
  constructor(private readonly tasks: TasksService) {}

  @Get('projects/:projectId/tasks')
  list(@Param('projectId') projectId: string, @Query({ schema: ListQuerySchema }) q: ListQuery) {
    return this.tasks.list(projectId, q)
  }

  @Post('projects/:projectId/tasks')
  create(@Param('projectId') projectId: string, @Body({ schema: CreateTaskSchema }) dto: CreateTask) {
    return this.tasks.create(projectId, dto)
  }

  @Patch('tasks/:id')
  update(@Param('id') id: string, @Body({ schema: UpdateTaskSchema }) dto: UpdateTask) {
    return this.tasks.update(id, dto)
  }

  @Delete('tasks/:id')
  @HttpCode(204)
  async remove(@Param('id') id: string) { await this.tasks.remove(id) }
}
```
Ikki xil prefiksli yo‘llar bitta controller’da bo‘lsa, `@Controller()` bo‘sh qoldiriladi yoki ikki controller’ga bo‘linadi.
:::
::::

:::: ex qiyin | Dinamik modul
`NotificationsModule.forRoot({ channel: 'telegram' | 'log', token?: string })` ni yozing: `channel` ga qarab `TelegramNotifier` yoki `LogNotifier` ni `NOTIFIER` token’i bilan bersin; `telegram` uchun `token` majburiy (yo‘q bo‘lsa modul yaratilayotganda xato). `forRootAsync` varianti `ConfigService` dan o‘qisin.
::: ans
```ts
@Module({})
export class NotificationsModule {
  static forRoot(opts: { channel: 'telegram' | 'log'; token?: string }): DynamicModule {
    if (opts.channel === 'telegram' && !opts.token) throw new Error('NotificationsModule: telegram uchun token majburiy')
    return {
      module: NotificationsModule,
      providers: [{ provide: NOTIFIER, useFactory: () => opts.channel === 'telegram' ? new TelegramNotifier(opts.token!) : new LogNotifier() }],
      exports: [NOTIFIER],
    }
  }
  static forRootAsync(): DynamicModule {
    return {
      module: NotificationsModule,
      providers: [{
        provide: NOTIFIER,
        inject: [ConfigService],
        useFactory: (c: ConfigService) => c.get('NOTIFY_CHANNEL') === 'telegram'
          ? new TelegramNotifier(c.getOrThrow('TELEGRAM_TOKEN')) : new LogNotifier(),
      }],
      exports: [NOTIFIER],
    }
  }
}
```
:::
::::

:::: ex o‘rta | @Res() tuzog‘i
Quyidagi handler’da interceptor qo‘shgan `requestId` maydoni javobga tushmayapti va ba’zan so‘rov osilib qolmoqda. Nega va qanday tuzatiladi?
```ts
@Get(':id')
async get(@Param('id') id: string, @Res() res: Response) {
  const task = await this.tasks.get(id)
  res.setHeader('ETag', `"v${task.version}"`)
  return task
}
```
::: ans
`@Res()` olingani uchun Nest javobni yubormaydi — qaytarilgan `task` e’tiborsiz qoladi, `res.json()` chaqirilmagani uchun so‘rov osiladi; interceptor’lar natijani o‘zgartira olmaydi. Tuzatish: `@Res({ passthrough: true }) res: Response` — header qo‘yiladi, javobni esa Nest beradi; yoki ETag’ni interceptor’da qo‘yish.
:::
::::

::: q
1. NestJS Express ustiga qanday arxitektura qo‘shadi va qachon ortiqcha?
   = Modul → controller → servis → repository tuzilmasi, DI konteyneri, guard, pipe, interceptor va filter’lar, CLI. Natijada hamma loyiha bir xil ko‘rinadi, qismlar testda oson almashtiriladi. Ortiqcha: bitta webhook yoki 3 ta endpoint’li servis — Express yoki Hono yetadi. Foydasi bir necha kishi uzoq yozadigan API’da ko‘rinadi.
2. `imports`, `providers`, `exports` qanday ishlaydi; provider nega boshqa modulda ko‘rinmay qolishi mumkin?
   = `providers` — modul yaratadigan servislar, `exports` — ulardan tashqariga ochilganlari, `imports` — boshqa modul ochgan narsalarni olish. Provider standart holatda faqat o‘z moduli ichida ko‘rinadi. “Nest can’t resolve dependencies” ko‘pincha shu: egasi uni `exports` ga qo‘shmagan yoki siz o‘sha modulni `imports` qilmagansiz. Servisni ikkinchi modulning `providers` iga qayta yozmang — ikkita alohida nusxa bo‘ladi.
3. DI konteyneri bog‘liqliklarni qanday topadi va yaratadi? Nega `import type` muammo tug‘diradi?
   = TypeScript `emitDecoratorMetadata` bilan konstruktor parametrlarining **klasslarini** metadata sifatida yozib qo‘yadi. Konteyner shu klassni token sifatida qidiradi, avval uning bog‘liqliklarini yaratadi va bitta nusxani hammaga beradi. `import type` da import build’da o‘chib ketadi, metadata’ga `Object` tushadi va konteyner nimani berishni bilmaydi. Shuning uchun inject qilinadigan klass oddiy `import` bilan olinadi.
4. `useClass`, `useValue`, `useFactory`, `useExisting` farqlari va interfeys uchun token nega kerak?
   = - `useClass` — token so‘ralsa, shu klassni yarat (muhitga qarab boshqa klass).
   - `useValue` — tayyor qiymat: konfiguratsiya, testdagi fake.
   - `useFactory` — funksiya bilan, kerak bo‘lsa async va boshqa provider’lar asosida.
   - `useExisting` — mavjud provider’ga ikkinchi nom.

   Interfeys runtime’da mavjud emas, uni token qilib bo‘lmaydi — `Symbol` yoki satr token va `@Inject(TOKEN)` kerak.
5. Provider scope’lari va request holatini saqlashning to‘g‘ri usullari.
   = `DEFAULT` — ilovaga bitta (deyarli har doim shu). `REQUEST` — har so‘rovga yangi: uni ishlatgan butun zanjir ham har so‘rovda qayta yaratiladi, sekin. `TRANSIENT` — har inject qilingan joyga alohida. So‘rov holatini (foydalanuvchi, tenant, request id) singleton maydoniga yozmang — so‘rovlar aralashadi. To‘g‘risi `AsyncLocalStorage` (`nestjs-cls`) yoki parametr sifatida uzatish.
6. Dinamik modul nima; `forRoot`, `forFeature`, `forRootAsync` konvensiyasi.
   = Sozlamani parametr sifatida oladigan modul: `forRoot(options)` — ilovada bir marta, umumiy sozlama; `forFeature(…)` — har feature modulda, faqat o‘ziga kerakli qism; `forRootAsync({ useFactory, inject })` — sozlama boshqa provider’dan (masalan, `ConfigService`) kelsa. Bular shunchaki nom kelishuvi, maxsus sintaksis emas.
7. Lifecycle hook’lar va `enableShutdownHooks()` ning roli.
   = `onModuleInit` — modul bog‘liqliklari tayyor (ulanish ochish), `onApplicationBootstrap` — hammasi tayyor, `onModuleDestroy`, `beforeApplicationShutdown`, `onApplicationShutdown` — to‘xtash bosqichlari (navbat, baza, ulanishlarni yopish). `enableShutdownHooks()` chaqirilmasa, `SIGTERM` da to‘xtash hook’lari **ishlamaydi** va deploy paytida so‘rovlar uziladi.
8. NestJS 12 dagi ESM o‘zgarishi mavjud loyihalarga qanday ta’sir qiladi?
   = Core paketlar ES modul bo‘lib chiqadi. CommonJS loyiha Node 20.19+ yoki 22.12+ da `require(esm)` hisobiga kodini o‘zgartirmasdan ishlayveradi; `nest upgrade` paketlarni ko‘taradi, loyihani ESM’ga o‘tkazmaydi. O‘tishni tanlasangiz: import’larda `.js` kengaytmasi, `__dirname` o‘rniga `import.meta.dirname`, testlar — Vitest.
:::

::: src
- [NestJS: Modules](https://docs.nestjs.com/modules)
- [NestJS: Controllers](https://docs.nestjs.com/controllers)
- [NestJS: Providers](https://docs.nestjs.com/providers)
- [NestJS: Custom providers](https://docs.nestjs.com/fundamentals/custom-providers)
- [NestJS: Injection scopes](https://docs.nestjs.com/fundamentals/injection-scopes)
- [NestJS: Dynamic modules](https://docs.nestjs.com/fundamentals/dynamic-modules)
- [NestJS: Lifecycle events](https://docs.nestjs.com/fundamentals/lifecycle-events)
- [NestJS: Configuration](https://docs.nestjs.com/techniques/configuration)
- [NestJS: Validation (StandardSchemaValidationPipe)](https://docs.nestjs.com/techniques/validation)
- [InfoQ: NestJS 12 — ESM, Standard Schema, observability (2026-10)](https://www.infoq.com/news/2026/10/nestjs-12-observability/)
- [NestJS v12.0.0 release notes](https://github.com/nestjs/nest/releases)
:::
