---
num: 6
title: So‘rov hayot sikli: middleware, guard, pipe, interceptor va filter
short: So‘rov sikli
en: Request lifecycle
zone: teal
zonename: Framework
roadmap: 7-hafta
time: 10–12 soat
versions: NestJS 12 · RxJS 7 · Zod 4 · class-validator 0.15
lead: So‘rov sizning kodingizga yetguncha NestJS’da bir necha bosqichdan o‘tadi va har birining bitta vazifasi bor: guard — ruxsatni, pipe — ma’lumotni tekshiradi, interceptor — ishdan oldin va keyin ishlaydi, filter — xatoni javobga aylantiradi. Bobda har biri nima qilishi, qaysi tartibda ishlashi va qaysi ishni qaysi biriga berish kerakligi tushuntiriladi.
---

::: oddiy telefon / So‘rov / keldi | darvoza / Guard / ruxsat bormi | konveyer / Pipe / to‘g‘ri yozilganmi | server / Kodingiz / bajaradi
Shifoxonada avval ro‘yxatga olishadi, keyin navbatchi hamshira ko‘radi, undan keyin shifokor. Har birining savoli bitta. Shifokor pasport tekshirmaydi, ro‘yxatchi tashxis qo‘ymaydi. NestJS’da ham so‘rov shunday bosqichlardan o‘tadi, kod toza qoladi.
- Ruxsat va tekshiruvni to‘g‘ri bosqichga qo‘yasiz
- Hamma xatoni bir xil ko‘rinishda qaytarasiz
- Qaysi bosqich qachon ishlashini bilasiz
:::

## So‘rov qayerdan o‘tadi

Har bosqich bitta savol beradi. Javob “yo‘q” bo‘lsa, so‘rov shu yerda to‘xtaydi va kodingizgacha yetmaydi. Tartibi doim shunday, yuqoridan pastga.

::: sim nest-pipeline | Avval to‘g‘ri so‘rovni kuzating, keyin tokensiz, noto‘g‘ri ma’lumotli va yo‘q vazifali so‘rovni sinang.
:::

| Bekat | Qaysi savolga javob beradi | O‘tkazmasa | Nima uchun ishlatiladi |
|---|---|---|---|
| **Middleware** | Hamma so‘rovga umumiy ish bormi? | Javobni o‘zi qaytaradi | Jurnal, himoya headerlari, so‘rov raqami |
| **Guard** | Bu odam buni qila oladimi? | 401 yoki 403 | Kirganini va rolini tekshirish |
| **Interceptor** | Ishdan oldin va keyin nima qilish kerak? | — | Vaqt o‘lchash, javobni o‘rash, saqlash, uzoq kutmaslik |
| **Pipe** | Kelgan ma’lumot to‘g‘rimi? | 400 | Tekshirish, matnni songa aylantirish |
| **Exception filter** | Xato qanday javob bo‘lib ketadi? | — | Xatolarni bir xil ko‘rinishga keltirish |

**Tartibi:** middleware → guard → interceptor (oldin) → pipe → kodingiz → interceptor (keyin) → filter (xato bo‘lsa). Bir turdagi bir nechtasi bo‘lsa: avval hammaga umumiysi, keyin controller’niki, keyin metodniki. Filter’da aksincha: **eng yaqini** ushlaydi va faqat bittasi ishlaydi.

## ExecutionContext va ArgumentsHost

::: api ExecutionContext ¦ @nestjs/common
Guard va interceptor’ga beriladigan obyekt: hozir qaysi so‘rov va **qaysi metod** ishlayotganini aytadi.

| Metod | Nima beradi |
|---|---|
| `switchToHttp().getRequest()` / `.getResponse()` | `req` va `res` |
| `getHandler()` | Chaqiriladigan metod, unga qo‘yilgan belgilar |
| `getClass()` | Controller klassi, unga qo‘yilgan belgilar |
| `getType()` | Oddiy so‘rovmi (`'http'`) yoki chat (`'ws'`) |

```ts
canActivate(ctx: ExecutionContext) {
  const req = ctx.switchToHttp().getRequest<Request>()
  const roles = this.reflector.getAllAndOverride<Role[]>(ROLES, [ctx.getHandler(), ctx.getClass()])
  ...
}
```

**Nega muhim:** middleware qaysi metod ishlashini bilmaydi, guard esa biladi. Shuning uchun u `@Roles('admin')` belgisiga qarab qaror qiladi.
:::

## Middleware

::: api NestMiddleware va configure(consumer) ¦ @nestjs/common
Express’dagi middleware’ning o‘zi, lekin klass ko‘rinishida. Qaysi manzillarda ishlashini modulning `configure()` metodida yozasiz.

```ts
@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const id = req.get('X-Request-Id') ?? crypto.randomUUID()
    req.id = id
    res.set('X-Request-Id', id)
    next()
  }
}

@Module({ ... })
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*splat')          // Express 5 yo‘l sintaksisi (Nest 11+)
    consumer.apply(AuditMiddleware).exclude({ path: 'health', method: RequestMethod.GET }).forRoutes(TasksController)
  }
}
// global, DI’siz: app.use(helmet())
```

**Qachon:** qaysi metod ishlashi muhim bo‘lmagan umumiy ishlar: so‘rov raqami, jurnal, `helmet`. **Qachon emas:** ruxsat — guard, ma’lumot — pipe, javobni o‘zgartirish — interceptor.

**Tipik xato:** eski `forRoutes('*')`. NestJS 11 dan boshlab `'*splat'` yoziladi.
:::

## Guard’lar

::: api CanActivate va @UseGuards() ¦ @nestjs/common
**Guard** — so‘rovni o‘tkazish yoki to‘xtatishni hal qiladi. `true` qaytsa — o‘tadi, `false` — NestJS 403 qaytaradi. 401 kerak bo‘lsa, xatoni o‘zingiz tashlaysiz.

```ts
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly tokens: TokenService, private readonly reflector: Reflector) {}

  async canActivate(ctx: ExecutionContext) {
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [ctx.getHandler(), ctx.getClass()])) return true
    const req = ctx.switchToHttp().getRequest()
    const token = req.get('Authorization')?.match(/^Bearer (.+)$/)?.[1]
    if (!token) throw new UnauthorizedException()
    req.user = await this.tokens.verifyAccess(token)        // yaroqsiz bo‘lsa — 401 (8-bob)
    return true
  }
}

@UseGuards(JwtAuthGuard, RolesGuard)                        // klass yoki metod darajasida; tartib — chapdan o‘ngga
@Controller('admin/users') export class AdminUsersController {}
```

::: izoh Kirishni tekshiradigan guard
`this.reflector.getAllAndOverride<boolean>(IS_PUBLIC,…` :: Metodda `@Public()` belgisi bo‘lsa, tekshirmasdan o‘tkazadi.
`req.get('Authorization')?.match(…` :: `Bearer eyJ…` dan tokenning o‘zini ajratib oladi.
`if (!token) throw new UnauthorizedException()` :: Token yo‘q — 401.
`req.user = await this.tokens.verifyAccess(token)` :: Token to‘g‘ri bo‘lsa, kim ekani keyingi bosqichlar uchun saqlanadi.
`@UseGuards(JwtAuthGuard, RolesGuard)` :: Avval kirgani, keyin roli tekshiriladi.
:::

**Qachon:** kirgani, roli, tarifi. **Qachon emas:** “bu vazifa aynan shu odamnikimi” degan tekshiruv: buning uchun vazifani bazadan olish kerak, u servisda qilinadi (9-bob).

**Tipik xato:** 401 va 403 ni aralashtirish. Token yo‘q — 401. Kimligi ma’lum, lekin huquqi yo‘q — 403.
:::

### Belgilar: `@Roles()`, `@Public()` va Reflector

Guard qaysi metodga nima kerakligini metod ustidagi **belgidan** (metadata) biladi. Belgini dekorator qo‘yadi, `Reflector` o‘qiydi.

::: api Reflector.createDecorator() / SetMetadata() / getAllAndOverride() ¦ @nestjs/core
`Reflector.createDecorator<T>()` — yangi belgi yaratadi. `SetMetadata` — eski usuli. `getAllAndOverride` — belgini avval metoddan, u yerda bo‘lmasa, klassdan o‘qiydi.

```ts
export const Roles = Reflector.createDecorator<Role[]>()
export const IS_PUBLIC = 'isPublic'
export const Public = () => SetMetadata(IS_PUBLIC, true)

@Roles(['member', 'admin'])
@Controller('tasks')
export class TasksController {
  @Public() @Get('stats/public') publicStats() {}
  @Roles(['admin']) @Delete(':id/purge') purge() {}       // metod qiymati klassnikini bekor qiladi
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(ctx: ExecutionContext) {
    const roles = this.reflector.getAllAndOverride(Roles, [ctx.getHandler(), ctx.getClass()])
    if (!roles?.length) return true
    const user = ctx.switchToHttp().getRequest().user
    return roles.some(r => user?.roles?.includes(r))
  }
}
```

**Qachon:** rollar, `@Public()`, tarif. **Tipik xato:** tartibni almashtirish: `[getClass(), getHandler()]` — unda klassdagi belgi metoddagisidan ustun bo‘lib qoladi.
:::

::: tip Hammasini yoping, keraklisini oching
Guard’ni har controller’ga qo‘lda qo‘yib chiqmang, birortasi esdan chiqadi. Uni **hammaga umumiy** qiling (`APP_GUARD`), ochiq manzillarga `@Public()` qo‘ying. Shunda yangi manzil doim himoyalangan bo‘ladi.
:::

## Pipe’lar va validatsiya

::: api PipeTransform ¦ @nestjs/common
**Pipe** — metod parametriga kelgan qiymatni tekshiradi va kerak bo‘lsa aylantiradi. To‘g‘ri bo‘lsa — qaytaradi, noto‘g‘ri bo‘lsa — xato tashlaydi.

```ts
@Injectable()
export class ParseTaskIdPipe implements PipeTransform<string, string> {
  transform(value: string) {
    if (!/^t_[0-9a-z]{10}$/.test(value)) throw new BadRequestException('Vazifa ID formati noto‘g‘ri')
    return value
  }
}

@Get(':id') get(@Param('id', ParseTaskIdPipe) id: string) {}
```

**Qachon:** metod faqat to‘g‘ri qiymat olishi uchun. “Loyiha arxivlangan” kabi qoidalar esa servisda tekshiriladi.
:::

::: api Ichki pipe’lar: ParseIntPipe, ParseUUIDPipe, ParseEnumPipe, DefaultValuePipe… ¦ @nestjs/common
Tayyor pipe’lar. Xato bo‘lsa, 400 qaytadi.

| Pipe | Nima qiladi |
|---|---|
| `ParseIntPipe`, `ParseFloatPipe`, `ParseBoolPipe` | Matnni songa yoki `true`/`false` ga aylantiradi |
| `ParseUUIDPipe({ version: '7' })` | UUID ekanini tekshiradi |
| `ParseEnumPipe(Status)` | Ruxsat berilgan qiymatlardan birimi |
| `ParseArrayPipe({ items: Number, separator: ',' })` | `?ids=1,2,3` → `[1, 2, 3]` |
| `ParseDatePipe` | Matnni sanaga aylantiradi |
| `DefaultValuePipe(20)` | Yuborilmagan bo‘lsa, shu qiymat. Boshqa pipe’dan **oldin** yoziladi |
| `ParseFilePipe` | Yuklangan faylning hajmi va turi |

```ts
@Get()
list(
  @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  @Query('status', new ParseEnumPipe(TaskStatus, { optional: true })) status?: TaskStatus,
) {}
```
:::

Butun ma’lumotni (`body`, `query`) tekshirish uchun **validatsiya pipe’i** kerak. NestJS 12 da ikki usul bor.

::: api StandardSchemaValidationPipe va @Body({ schema }) ¦ @nestjs/common
Yangi usul: Zod sxemasini parametrning o‘ziga yozasiz. Pipe tekshiradi va metodga **tozalangan** qiymatni beradi: bo‘shliqlar olingan, sonlar aylantirilgan, yuborilmaganiga odatiy qiymat qo‘yilgan.

| Sozlama | Odatda | Nima qiladi |
|---|---|---|
| `transform` | `true` | Tozalangan qiymatni berish; `false` — kelganini |
| `errorHttpStatusCode` | `400` | Xato bo‘lsa qaytadigan kod |
| `exceptionFactory` | — | Xato javobini o‘zingizcha yasash |
| `validateCustomDecorators` | `false` | O‘z dekoratorlaringiz qiymatini ham tekshirish |

```ts
// main.ts
app.useGlobalPipes(new StandardSchemaValidationPipe())

// dto/create-task.schema.ts
export const CreateTaskSchema = z.strictObject({         // noma’lum maydon — xato (mass assignment’ga qarshi)
  title: z.string().trim().min(1).max(200),
  priority: z.coerce.number().int().min(1).max(3).default(2),
  dueDate: z.iso.date().optional(),
})
export type CreateTask = z.infer<typeof CreateTaskSchema>

// controller
@Post()
create(@Body({ schema: CreateTaskSchema }) dto: CreateTask) {}
@Get()
list(@Query({ schema: ListQuerySchema }) q: ListQuery) {}
```

Xato bo‘lsa, 400 qaytadi va har maydonning nimasi noto‘g‘ri ekani yoziladi.

**Sxemada yo‘q maydon kelsa:** `z.object` — indamay olib tashlaydi, `z.strictObject` — xato beradi, `z.looseObject` — qoldiradi.

**Qachon:** yangi loyihada: bitta sxemadan tekshiruv ham, tip ham, hujjat ham chiqadi va uni sayt bilan bo‘lishasiz.
:::

::: api ValidationPipe + class-validator DTO ¦ @nestjs/common
Eski usul: qoidalar klass maydonlari ustiga dekorator qilib yoziladi. **DTO** — so‘rovda qanday maydonlar kelishini tasvirlaydigan klass. Ko‘p tayyor loyiha shu usulda, shuning uchun o‘qib tushunish kerak.

```ts
export class CreateTaskDto {
  @IsString() @Length(1, 200) title!: string
  @IsOptional() @IsInt() @Min(1) @Max(3) priority?: number
}

app.useGlobalPipes(new ValidationPipe({
  whitelist: true,              // dekoratorsiz maydonlarni olib tashlash
  forbidNonWhitelisted: true,   // …yoki ular bo‘lsa 400 (whitelist bilan birga)
  transform: true,              // DTO nusxasi va primitiv tur o‘girish
}))
```

`whitelist` va `forbidNonWhitelisted` — foydalanuvchi ortiqcha maydon qo‘sha olmasin. `transform` — `id: number` haqiqatan songa aylansin. `disableErrorMessages` — tafsilotni yashirish.

**Tipik xato:** `@IsOptional()` `null` ni ham o‘tkazib yuboradi.
:::

| | Zod sxemasi | class-validator |
|---|---|---|
| Tip | Sxemadan o‘zi chiqadi | Klassning o‘zi tip |
| Sayt bilan bo‘lishish | Oson | Qiyin |
| Murakkab qoida | `refine`, `transform` | Alohida klass yozish |
| API hujjati | `z.toJSONSchema()` (7-bob) | `@nestjs/swagger` |
| Qachon | Yangi loyiha, TaskFlow | Tayyor loyihada |

Bu qo‘llanmada **Zod** ishlatiladi.

## Interceptor’lar

::: sim interceptor | Odatdagi yo‘l, saqlangan javob va uzoq kutish: qaysi qavat ishladi, qaysi biri ishlamadi.
:::

::: api NestInterceptor: intercept(context, next) ¦ @nestjs/common
**Interceptor** — kodingizni o‘rab oladi. `next.handle()` dan oldingi qism ishdan oldin, `.pipe(...)` ichidagisi ishdan keyin bajariladi. `next.handle()` chaqirilmasa, kodingiz umuman ishlamaydi. Natija **Observable** (RxJS) ko‘rinishida keladi: qiymat tayyor bo‘lganda ustida amal bajarish mumkin.

```ts
@Injectable()
export class TimingInterceptor implements NestInterceptor {
  constructor(private readonly logger: Logger) {}
  intercept(ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    const t0 = performance.now()
    const { method, url } = ctx.switchToHttp().getRequest()
    return next.handle().pipe(
      tap({
        next: () => this.logger.log({ method, url, ms: Math.round(performance.now() - t0) }),
        error: err => this.logger.warn({ method, url, ms: Math.round(performance.now() - t0), err: err.name }),
      }),
    )
  }
}

@Injectable()
export class TimeoutInterceptor implements NestInterceptor {
  intercept(_: ExecutionContext, next: CallHandler) {
    return next.handle().pipe(
      timeout(5_000),
      catchError(err => throwError(() => err instanceof TimeoutError ? new RequestTimeoutException() : err)),
    )
  }
}
```

::: izoh
`const t0 = performance.now()` :: Ishdan oldin vaqtni belgilaydi.
`return next.handle().pipe(` :: Kodingizni ishga tushiradi va natija bilan nima qilishni yozadi.
`tap({` :: Natijani o‘zgartirmaydi, faqat ketgan vaqtni jurnalga yozadi. Xato bo‘lsa ham yozadi.
`timeout(5_000)` :: 5 soniyadan ortiq kutmaydi.
`new RequestTimeoutException()` :: Vaqt tugasa, 408 qaytadi.
:::

| Amal (RxJS) | Nima qiladi |
|---|---|
| `map(fn)` | Javobni o‘zgartiradi, masalan `{ data }` ichiga oladi |
| `tap(fn)` | Javobga tegmaydi, faqat yozib qo‘yadi |
| `catchError(fn)` | Xatoni boshqasiga almashtiradi |
| `timeout(ms)` | Uzoq kutmaydi |
| `of(value)` | Kodni ishlatmasdan tayyor qiymat beradi |

**Qachon:** vaqt o‘lchash, javob ko‘rinishi, saqlash, uzoq kutmaslik. **Qachon emas:** ruxsat — guard, ma’lumot — pipe, xato ko‘rinishi — filter.
:::

## Exception filter’lar

Qayerda xato tashlansa ham, u **exception filter** ga boradi. Odatdagi filter NestJS xatolarini o‘z kodiga (404, 403) aylantiradi, boshqa har qanday xatoni 500 qiladi va ichki matnini yashiradi.

::: api HttpException va ichki xatolar ¦ @nestjs/common
Javob kodi oldindan belgilangan tayyor xatolar. Kerakli joyda tashlaysiz, javobni NestJS yasaydi.

| Klass | Status |
|---|---|
| `BadRequestException` | 400 |
| `UnauthorizedException` | 401 |
| `ForbiddenException` | 403 |
| `NotFoundException` | 404 |
| `ConflictException` | 409 |
| `PreconditionFailedException` | 412 |
| `UnprocessableEntityException` | 422 |
| `RequestTimeoutException` | 408 |
| `InternalServerErrorException` | 500 |

```ts
const task = await this.repo.findById(id)
if (!task) throw new NotFoundException(`Vazifa ${id} topilmadi`)
// standart javob: { "statusCode": 404, "message": "Vazifa t_1 topilmadi", "error": "Not Found" }
```

**Qachon:** kutilgan xatolar uchun. **Tipik xato:** `throw new Error('Not found')`: u 500 bo‘lib chiqadi. `NotFoundException` yozing.
:::

::: api ExceptionFilter va @Catch() ¦ @nestjs/common
O‘z filter’ingiz: hamma xato bir xil ko‘rinishda chiqadi. `@Catch()` — hammasini ushlaydi, `@Catch(BirXato)` — faqat shunisini.

```ts
@Catch()
export class ProblemFilter implements ExceptionFilter {
  constructor(private readonly logger: Logger) {}
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const req = ctx.getRequest<Request>(), res = ctx.getResponse<Response>()
    const status = exception instanceof HttpException ? exception.getStatus() : 500
    if (status >= 500) this.logger.error({ err: exception, requestId: req.id })
    const body = exception instanceof HttpException ? exception.getResponse() : null
    const message = typeof body === 'string' ? body : (body as any)?.message
    res.status(status).type('application/problem+json').json({
      type: 'about:blank',
      title: STATUS_TEXT[status] ?? 'Error',
      status,
      detail: status >= 500 ? 'Kutilmagan xato' : Array.isArray(message) ? 'Validatsiya xatosi' : message,
      ...(Array.isArray(message) && { errors: message }),
      instance: req.originalUrl,
      requestId: req.id,
    })
  }
}
```

::: izoh
`exception instanceof HttpException ? exception.getStatus() : 500` :: NestJS xatosi bo‘lsa — o‘z kodi, noma’lum xato — 500.
`if (status >= 500) this.logger.error(` :: Bizning xatomiz bo‘lsa, to‘liq tafsiloti jurnalga.
`detail: status >= 500 ? 'Kutilmagan xato'` :: Foydalanuvchiga umumiy gap.
`requestId: req.id` :: Shu raqam bo‘yicha jurnaldan topasiz.
:::

**Servis HTTP’ni bilmasin.** U `TaskNotFoundError`, `VersionConflictError` kabi o‘z xatolarini tashlaydi, filter ularni 404 va 409 ga aylantiradi. Shunda servisni saytsiz, orqa fondagi ishda ham ishlatasiz (11-bob). Bazadagi “bunday qiymat bor” xatosi ham shu yerda 409 bo‘ladi.

**Tipik xato:** 500 javobga `exception.message` ni qo‘yish: ichida SQL yoki fayl yo‘li bo‘lishi mumkin.
:::

## Maxsus dekoratorlar

::: api createParamDecorator() / applyDecorators() ¦ @nestjs/common
`createParamDecorator` — o‘z belgingiz: `@CurrentUser()` hozirgi foydalanuvchini beradi. `applyDecorators` — bir necha belgini bittaga yig‘ish: `@Auth('admin')`.

```ts
export const CurrentUser = createParamDecorator((field: keyof User | undefined, ctx: ExecutionContext) => {
  const user = ctx.switchToHttp().getRequest().user
  return field ? user?.[field] : user
})

export function Auth(...roles: Role[]) {
  return applyDecorators(Roles(roles), ApiBearerAuth(), ApiForbiddenResponse({ description: 'Ruxsat yo‘q' }))
}

@Auth('admin')
@Get('audit')
audit(@CurrentUser('id') userId: string) {}
```

**Qachon:** `req.user` ni har metodda qo‘lda olmaslik va bir xil belgilar to‘plamini takrorlamaslik uchun.
:::

## Qayerga ulash mumkin

Bitta tekshiruvni bitta manzilga ham, butun dasturga ham ulasa bo‘ladi. Qoida: hammaga kerak bo‘lsa — umumiy, faqat bitta joyga kerak bo‘lsa — o‘sha metod ustiga.

| Qayerga | Qanday yoziladi | NestJS kerakli obyektlarni beradimi |
|---|---|---|
| Bitta metodga | `@UseGuards(X)`, `@UsePipes`, `@UseInterceptors`, `@UseFilters` | Ha |
| Butun controller’ga | O‘sha dekoratorlar klass ustida | Ha |
| Hammaga, `main.ts` da | `app.useGlobalGuards(new X())` | **Yo‘q**, o‘zingiz yaratasiz |
| Hammaga, modulda | `{ provide: APP_GUARD, useClass: X }` (`APP_PIPE`, `APP_INTERCEPTOR`, `APP_FILTER`) | **Ha** — shuni ishlating |

```ts
@Module({
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },          // tartib: ro‘yxatdagi tartib
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_INTERCEPTOR, useClass: TimingInterceptor },
    { provide: APP_FILTER, useClass: ProblemFilter },
  ],
})
export class AppModule {}
```

Dekoratorga klassning o‘zini bering: `@UseGuards(RolesGuard)`. `new RolesGuard()` yozsangiz, NestJS unga kerakli obyektlarni bera olmaydi.

::: rare
- **`ClassSerializerInterceptor`** + `@Exclude()` / `@Expose()` — entity’dan maxfiy maydonlarni (parol xeshi) avtomatik olib tashlash; Zod bilan esa javob sxemasi orqali (7-bob). [Hujjat](https://docs.nestjs.com/techniques/serialization)
- **`CacheInterceptor`** (`@nestjs/cache-manager`) — GET javoblarini keshlash; 3-tomda Redis bilan. [Hujjat](https://docs.nestjs.com/techniques/caching)
- **`@nestjs/throttler`** — rate limit guard’i; 10-bobda. [Hujjat](https://docs.nestjs.com/security/rate-limiting)
- **`BaseExceptionFilter`** — standart filter’ni kengaytirish (`super.catch()`). [Hujjat](https://docs.nestjs.com/exception-filters#inheritance)
- **`nestjs-cls`** — `AsyncLocalStorage` asosidagi so‘rov konteksti (request id, tenant) — request scope’siz. [GitHub](https://github.com/Papooch/nestjs-cls)
- **`RouterModule`** — modul bo‘yicha yo‘l prefikslari (`/admin/...`). [Hujjat](https://docs.nestjs.com/recipes/router-module)
- **`@Sse()`** — Server-Sent Events endpoint’i (Observable qaytaradi). [Hujjat](https://docs.nestjs.com/techniques/server-sent-events)
:::

## Muqobillar

| Yo‘l | Qanday | Farqi |
|---|---|---|
| **Express middleware** (4-bob) | Hammasi bitta turdagi funksiya | Oddiy, lekin tartibni o‘zingiz kuzatasiz |
| **Fastify** | `onRequest`, `preValidation`, `preHandler`, `onSend` | Bosqichlar bor, tekshiruv ichida |
| **tRPC / oRPC** | Funksiya atrofida zanjir | Tiplari to‘liq |
| **Hono** | `async (c, next)` | Yengil |

## Tipik xatolar

1. **Hammasini middleware’da qilish** — u `@Roles`, `@Public` belgilarini ko‘rmaydi.
2. **Validatsiya ulanmagan** — DTO faqat tip, foydalanuvchi istalgan narsani yuboradi.
3. **`z.object` ortiqcha maydonni indamay tashlaydi** — xato chiqishi kerak bo‘lsa, `z.strictObject`.
4. **`app.useGlobalGuards(new X())`** — guard’ga kerakli obyektlar berilmaydi, `APP_GUARD` yozing.
5. **401 o‘rniga 403** yoki aksincha.
6. **`next.handle()` unutilgan** — kodingiz ishlamaydi.
7. **500 javobda ichki matn.**
8. **`DefaultValuePipe` `ParseIntPipe` dan keyin** — bo‘sh qiymat oldin xato beradi.
9. **`getAllAndOverride` da tartib teskari** — metoddagi belgi ishlamaydi.

## Xavfsizlik

- **Hammasi yopiq bo‘lsin:** kirish guard’i umumiy, ochiq manzillar faqat `@Public()` bilan.
- **Har ma’lumot sxemadan o‘tsin,** ortiqcha maydon qabul qilinmasin.
- **500 da umumiy gap,** tafsilot jurnalda.
- **Vaqt va hajm cheklansin.**
- **Javobda ham ortiqcha maydon bo‘lmasin:** `passwordHash` ketib qolmasin.
- **Tartib:** avval kim ekani, keyin roli.

::: new NestJS 11–12
- **Ichida Express 5** (NestJS 11): manzillar `*splat`, `{:id}` ko‘rinishida.
- **`ParseDatePipe`** (NestJS 11).
- **`@Body({ schema })`** va `StandardSchemaValidationPipe` (NestJS 12): Zod to‘g‘ridan-to‘g‘ri.
- **`ConsoleLogger`** JSON ko‘rinishida yoza oladi.
- **12.1** — cookie, CSRF va himoya headerlari yordamchilari.
:::

## Mashqlar

:::: ex oson | Tartibni ayting
Quyidagi ilovada `GET /tasks/1` so‘rovi kelganda konsolga nima chiqadi? (`LogGuard` `canActivate` da nomini chiqaradi, `LogPipe` — `transform` da, `LogInterceptor` — `next.handle()` dan oldin “oldin”, `tap` da “keyin”.)

```ts
// main.ts
app.use((req, res, next) => { console.log('middleware'); next() })
app.useGlobalGuards(new LogGuard('global guard'))
app.useGlobalInterceptors(new LogInterceptor('global interceptor'))
app.useGlobalPipes(new LogPipe('global pipe'))

@Controller('tasks')
@UseGuards(new LogGuard('controller guard'))
@UseInterceptors(new LogInterceptor('controller interceptor'))
export class TasksController {
  @Get(':id')
  @UseGuards(new LogGuard('method guard'))
  get(@Param('id', new LogPipe('param pipe')) id: string) {
    console.log('handler')
    return { id }
  }
}
```
::: ans
`middleware` → `global guard` → `controller guard` → `method guard` → `global interceptor oldin` → `controller interceptor oldin` → `global pipe` → `param pipe` → `handler` → `controller interceptor keyin` → `global interceptor keyin`. Interceptor’lar piyoz kabi: kim avval kirsa, oxirida chiqadi.
:::
::::

:::: ex oson | Qaysi qurilma?
Har vazifa uchun middleware, guard, pipe, interceptor yoki filter’dan birini tanlang:

1. `X-Request-Id` header’ini qo‘yish
2. faqat `admin` roli `DELETE /users/:id` ni chaqira olsin
3. `?limit=abc` — 400
4. har javobni `{ data, meta }` ga o‘rash
5. `TaskNotFoundError` → 404 problem javob
6. 3 soniyadan uzun handler → 408
7. `helmet()` header’lari
8. obuna rejasi `free` bo‘lsa eksport endpoint’i yopiq
::: ans
1) Middleware. 2) Guard (`@Roles('admin')` + `RolesGuard`). 3) Pipe (`ParseIntPipe` yoki sxema). 4) Interceptor (`map`). 5) Exception filter. 6) Interceptor (`timeout`). 7) Middleware (`app.use(helmet())`). 8) Guard (`@RequirePlan('pro')` metadata’si bilan).
:::
::::

:::: ex o‘rta | Rollar guard’i
So‘rovni o‘tkazish yoki rad etishni hal qiladigan `AuthRolesGuard` ni yozing (Nest guard’ining soddalashtirilgan muhitida). Tartib bilan:

- handler yoki klass `@Public()` bilan belgilangan — o‘tkazadi;
- foydalanuvchi tizimga kirmagan — `401`;
- `roles` belgilanmagan — o‘tkazadi (metodda ham, klassda ham yozilgan bo‘lsa, metoddagisi hisob);
- foydalanuvchida kerakli rollardan biri bor — o‘tkazadi;
- aks holda — `403`.
::: ans
```js
class AuthRolesGuard {
  constructor(reflector) { this.reflector = reflector }
  canActivate(ctx) {
    const targets = [ctx.getHandler(), ctx.getClass()]
    if (this.reflector.getAllAndOverride('isPublic', targets)) return true
    const user = ctx.switchToHttp().getRequest().user
    if (!user) throw httpError(401, 'Autentifikatsiya kerak')
    const roles = this.reflector.getAllAndOverride('roles', targets)
    if (!roles?.length) return true
    if (roles.some(r => user.roles?.includes(r))) return true
    throw httpError(403, 'Ruxsat yo‘q')
  }
}
```
Nest’da `false` qaytarish ham 403 beradi; 401 uchun esa `UnauthorizedException` ni o‘zingiz tashlaysiz.
:::
::::

:::: ex o‘rta | Standard Schema pipe
Kelgan ma’lumotni sxema bo‘yicha tekshiradigan `StandardSchemaValidationPipe` ning kichik nusxasini yozing: `transform(value, metadata)`.

- `metadata.schema` yo‘q — qiymat o‘zgarmasdan qaytadi.
- Sxema bor — `schema['~standard'].validate(value)` chaqiriladi. Natijasi Promise bo‘lishi mumkin.
- Xato bo‘lsa — `errorHttpStatusCode` (odatda 400) statusli xato tashlanadi, tanasi `{ statusCode, error: 'Bad Request', message: ['yo‘l: xabar', ...] }`.
- To‘g‘ri bo‘lsa — `transform: true` da sxema bergan qiymat, aks holda asl qiymat qaytadi.
::: ans
```js
class SchemaValidationPipe {
  constructor({ transform = true, errorHttpStatusCode = 400 } = {}) { this.opts = { transform, errorHttpStatusCode } }
  async transform(value, metadata) {
    const schema = metadata?.schema
    if (!schema) return value
    const result = await schema['~standard'].validate(value)
    if (result.issues) {
      const message = result.issues.map(i => {
        const path = (i.path ?? []).map(s => (typeof s === 'object' ? s.key : s)).join('.')
        return path ? `${path}: ${i.message}` : i.message
      })
      throw httpError(this.opts.errorHttpStatusCode, { statusCode: this.opts.errorHttpStatusCode, error: 'Bad Request', message })
    }
    return this.opts.transform ? result.value : value
  }
}
```
Standard Schema — kutubxonalararo umumiy interfeys: pipe Zod’ni bilmaydi, faqat `~standard.validate` ni chaqiradi; Valibot yoki ArkType sxemasi ham shu pipe’dan o‘tadi.
:::
::::

:::: ex o‘rta | Problem filter
Hamma xatolarni bir xil ko‘rinishdagi javobga aylantiradigan `ProblemFilter` ni yozing.

- `HttpException` — o‘z statusi bilan. `detail` — undagi `message`. U massiv bo‘lsa, `detail: 'Validatsiya xatosi'` va qo‘shimcha `errors` maydoni.
- `code: 'P2002'` li xato (bazada takrorlangan qiymat) — `409`.
- Boshqa har qanday xato — `500`, `detail: 'Kutilmagan xato'`, asli logger’ga yoziladi: tafsilotini foydalanuvchi ko‘rmasin.

Javob turi — `application/problem+json`, maydonlari: `type`, `title`, `status`, `detail`, `instance` (so‘rov manzili), `requestId`.
::: ans
```js
const TITLES = { 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 409: 'Conflict', 422: 'Unprocessable Entity', 500: 'Internal Server Error' }
class ProblemFilter {
  constructor(logger) { this.logger = logger }
  catch(exception, host) {
    const http = host.switchToHttp(), req = http.getRequest(), res = http.getResponse()
    let status = 500, detail = 'Kutilmagan xato', errors
    if (exception instanceof HttpException) {
      status = exception.getStatus()
      const r = exception.getResponse()
      const msg = typeof r === 'string' ? r : r?.message
      if (Array.isArray(msg)) { detail = 'Validatsiya xatosi'; errors = msg } else detail = msg
    } else if (exception?.code === 'P2002') {
      status = 409; detail = 'Bunday yozuv allaqachon mavjud'
    }
    if (status >= 500) this.logger.error(exception, { requestId: req.id })
    res.status(status).type('application/problem+json').json({
      type: 'about:blank', title: TITLES[status] ?? 'Error', status, detail, ...(errors && { errors }), instance: req.url, requestId: req.id,
    })
  }
}
```
:::
::::

:::: ex qiyin | Interceptor zanjiri
Interceptor’lar bir-birini o‘rab turadi, piyoz qavatlaridek: birinchisi eng tashqi. Shuni ikki funksiya bilan yozib ko‘ring.

- `runChain(interceptors, ctx, handler)` — har interceptor `{ intercept(ctx, next) }` ko‘rinishida. `next.handle()` keyingisini ishga tushiradi, oxirida esa handler’ni, va Promise qaytaradi.
- `timeoutInterceptor(ms)` — handler `ms` dan uzoq ishlasa `status: 408` xato, aks holda natijasini beradi. Taymer har holda tozalansin.
::: ans
```js
function runChain(interceptors, ctx, handler) {
  const call = i => i === interceptors.length
    ? Promise.resolve().then(() => handler(ctx))
    : Promise.resolve().then(() => interceptors[i].intercept(ctx, { handle: () => call(i + 1) }))
  return call(0)
}

const timeoutInterceptor = ms => ({
  intercept(ctx, next) {
    let timer
    const limit = new Promise((_, reject) => { timer = setTimeout(() => reject(Object.assign(new Error('Request Timeout'), { status: 408 })), ms) })
    return Promise.race([next.handle(), limit]).finally(() => clearTimeout(timer))
  },
})
```
Nest’da `next.handle()` Observable qaytaradi — `map`, `tap`, `timeout` operatorlari xuddi shu “oldin → keyingi → keyin” tuzilmasini beradi; Observable’ning afzalligi — bekor qilish va oqimlar (SSE) bilan ishlash.
:::
::::

:::: ex o‘rta | @CurrentUser va @Auth
1. `@CurrentUser()` dekoratorini yozing: argument berilsa (`@CurrentUser('id')`) faqat o‘sha maydon, aks holda butun `req.user`
2. `@Auth(...roles)` kompozit dekoratorini yozing: `Roles`, `ApiBearerAuth()` va `ApiUnauthorizedResponse()` ni birlashtirsin
3. Nega `@Req() req` va `req.user` dan ko‘ra bu yaxshiroq?
::: ans
```ts
export const CurrentUser = createParamDecorator((field: keyof AuthUser | undefined, ctx: ExecutionContext) => {
  const user = ctx.switchToHttp().getRequest().user as AuthUser | undefined
  return field ? user?.[field] : user
})
export const Auth = (...roles: Role[]) => applyDecorators(Roles(roles), ApiBearerAuth(), ApiUnauthorizedResponse())
```
3) Handler Express `req` ga bog‘lanmaydi (Fastify yoki WebSocket’ga o‘tishda o‘zgarmaydi), tiplangan, testda oddiy argument sifatida uzatiladi; `@Auth` — xavfsizlik va hujjat talablarini bitta joyda saqlaydi, birini unutish ehtimoli kamayadi.
:::
::::

:::: ex o‘rta | Global guard DI bilan
Jamoadosh `main.ts` da `app.useGlobalGuards(new JwtAuthGuard())` yozgan, lekin guard ichida `this.tokens` `undefined`. Nega? To‘g‘ri yozing va `@Public()` bilan `GET /health` ni oching.
::: ans
`new JwtAuthGuard()` — Nest DI’sidan tashqarida yaratilgan nusxa, konstruktor bog‘liqliklari (`TokenService`, `Reflector`) uzatilmagan. To‘g‘risi — modulda: `providers: [{ provide: APP_GUARD, useClass: JwtAuthGuard }]`. Guard ichida `reflector.getAllAndOverride(IS_PUBLIC, [ctx.getHandler(), ctx.getClass()])` tekshiriladi; `HealthController` da `@Public() @Get() check() {}`.
:::
::::

:::: ex qiyin | Timeout interceptor (RxJS)
Nest uchun `TimeoutInterceptor` yozing: standart 5 s, metadata orqali o‘zgartiriladi (`@Timeout(30_000)` — eksport endpoint’i uchun); vaqt tugasa `RequestTimeoutException`; boshqa xatolar o‘zgarmasdan o‘tsin.
::: ans
```ts
export const Timeout = Reflector.createDecorator<number>()

@Injectable()
export class TimeoutInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}
  intercept(ctx: ExecutionContext, next: CallHandler) {
    const ms = this.reflector.getAllAndOverride(Timeout, [ctx.getHandler(), ctx.getClass()]) ?? 5_000
    return next.handle().pipe(
      timeout(ms),
      catchError(err => throwError(() => (err instanceof TimeoutError ? new RequestTimeoutException() : err))),
    )
  }
}
```
Eslatma: timeout faqat javobni to‘xtatadi — handler ichidagi ish (baza so‘rovi) davom etishi mumkin; uni ham to‘xtatish uchun `AbortSignal` uzatiladi (2-bob).
:::
::::

:::: ex o‘rta | Validatsiya natijasini bashorat qiling
`CreateTaskSchema = z.strictObject({ title: z.string().trim().min(1), priority: z.coerce.number().int().min(1).max(3).default(2) })`, global `StandardSchemaValidationPipe()`. Qaysi so‘rov qanday natija beradi?

- **a)** `{ "title": " Hisobot " }`
- **b)** `{ "title": "A", "priority": "3" }`
- **c)** `{ "title": "A", "role": "admin" }`
- **d)** `{ "title": "", "priority": 7 }`
- **e)** sxema `z.object` bo‘lsa, (c) qanday bo‘ladi?
::: ans
a) O‘tadi: `{ title: 'Hisobot', priority: 2 }`. b) O‘tadi: `priority: 3` (son). c) `400`: `Unrecognized key: "role"`. d) `400`, ikkita xabar: `title: …>=1 characters` va `priority: …<=3`. e) O‘tadi, `role` jim tashlanadi: `{ title: 'A', priority: 2 }`.
:::
::::

::: q
1. So‘rov hayot siklidagi bosqichlar tartibi qanday; filter’lar nega teskari tartibda tanlanadi?
   = Middleware → guard → interceptor (oldin) → pipe → handler → interceptor (keyin) → xato bo‘lsa filter. Har tur ichida tartib: global → controller → metod. Filter’lar teskari: eng **yaqini** (metod, keyin controller, keyin global) birinchi tekshiriladi, chunki aniqroq ishlovchi umumiysidan ustun turishi kerak; xatoni faqat bittasi ushlaydi. [Qadamma-qadam ko‘ring](#lab-nest-pipeline)
2. Middleware va guard farqi nima; nega ruxsat tekshiruvi guard’da?
   = Middleware faqat `req` va `res` ni ko‘radi: qaysi handler ishlashini va uning `@Roles()` metadata’sini bilmaydi. Guard `ExecutionContext` orqali aynan qaysi klass va metod chaqirilayotganini biladi, `true` / `false` yoki xato bilan qaror beradi va DI’dan foydalanadi. Shuning uchun ruxsat — guard’da, umumiy texnik ishlar (request id, siqish) — middleware’da.
3. `ExecutionContext` nima beradi va `Reflector.getAllAndOverride` qanday ishlaydi?
   = Joriy chaqiruv haqida ma’lumot: `getClass()`, `getHandler()` va transport (`switchToHttp()`). `Reflector.getAllAndOverride(KALIT, [handler, klass])` metadata’ni avval metoddan, topilmasa klassdan oladi: klassda `@Roles('admin')`, bitta metodda `@Public()` bo‘lsa, metodniki ustun keladi.
4. `StandardSchemaValidationPipe` va `ValidationPipe` farqlari; noma’lum maydonlar har birida qanday boshqariladi?
   = `ValidationPipe` — `class-validator` dekoratorli klass DTO’lar uchun; noma’lum maydonlar `whitelist: true` bilan tashlanadi, `forbidNonWhitelisted: true` bilan rad etiladi. `StandardSchemaValidationPipe` (Nest 12) — Zod, Valibot, ArkType sxemalari uchun; qaror sxemada: `z.object` jim tashlaydi, `z.strictObject` rad etadi, `z.looseObject` qoldiradi.
5. Interceptor’da `next.handle()` dan oldingi va keyingi kod qachon ishlaydi; kesh interceptor’i qanday ishlaydi?
   = `next.handle()` gacha yozilgan kod handler’dan oldin ishlaydi; u qaytargan Observable ustidagi operatorlar (`map`, `tap`, `catchError`, `timeout`) — natija tayyor bo‘lgach. Kesh interceptor’i keshdan topsa `next.handle()` ni chaqirmasdan `of(kesh)` qaytaradi — handler umuman ishlamaydi.
6. Exception filter’ni domen xatolari va baza xatolari uchun qanday ishlatasiz?
   = Domen xatosi (`TaskNotFoundError`) HTTP haqida bilmaydi; filter uni status va Problem Details javobiga aylantiradi: topilmadi → 404, qoidaga zid → 409. Baza xatosi uchun alohida filter: noyoblik buzilishi (`23505`) → 409, FK (`23503`) → 409 yoki 422, qolgani → 500 va umumiy matn, tafsilot faqat logda.
7. `app.useGlobalGuards()` va `APP_GUARD` farqi.
   = `app.useGlobalGuards(new AuthGuard())` — obyektni o‘zingiz yaratasiz, DI yo‘q. `{ provide: APP_GUARD, useClass: AuthGuard }` — konteyner yaratadi: `Reflector`, `JwtService` kabi bog‘liqliklarni oladi va testda almashtiriladi. Shuning uchun ikkinchisi tavsiya etiladi; `APP_PIPE`, `APP_INTERCEPTOR`, `APP_FILTER` ham shunday.
8. “Secure by default” qanday amalga oshiriladi?
   = Autentifikatsiya guard’i **global** qilinadi, ochiq yo‘llar esa `@Public()` bilan aniq belgilanadi. Shunda yangi endpoint yozgan odam himoyani unutsa ham u yopiq bo‘ladi — xato “ishlamayapti” ko‘rinishida darhol chiqadi, “hammaga ochiq” ko‘rinishida emas.
:::

::: src
- [NestJS: Request lifecycle](https://docs.nestjs.com/faq/request-lifecycle)
- [NestJS: Middleware](https://docs.nestjs.com/middleware)
- [NestJS: Guards](https://docs.nestjs.com/guards)
- [NestJS: Pipes](https://docs.nestjs.com/pipes)
- [NestJS: Validation](https://docs.nestjs.com/techniques/validation)
- [NestJS: Interceptors](https://docs.nestjs.com/interceptors)
- [NestJS: Exception filters](https://docs.nestjs.com/exception-filters)
- [NestJS: Custom decorators](https://docs.nestjs.com/custom-decorators)
- [NestJS: Execution context](https://docs.nestjs.com/fundamentals/execution-context)
- [Standard Schema spetsifikatsiyasi](https://standardschema.dev/)
- [RxJS operatorlari](https://rxjs.dev/guide/operators)
- [NestJS 11 migration guide (Express 5)](https://docs.nestjs.com/migration-guide)
:::
