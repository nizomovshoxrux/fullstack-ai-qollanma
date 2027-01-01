---
num: 9
title: Avtorizatsiya: rollar, obyekt ruxsatlari va tashkilotlar (multi-tenancy)
short: Avtorizatsiya
en: Authorization and multi-tenancy
zone: coral
zonename: Xavfsizlik
roadmap: 13-hafta
time: 10–12 soat
versions: OWASP API Top 10 (2023) · CASL 7 · nestjs-cls 7 · OpenFGA
lead: Oldingi bobda “bu kim?” degan savolga javob berdik. Endi savol boshqa: **“unga bu ishni qilishga ruxsat bormi?”** API’lardagi eng ko‘p uchraydigan xavfsizlik xatosi aynan shu yerda: odam o‘z hisobi bilan kiradi va birovning ma’lumotini ochadi. Bobda rollar, “faqat o‘ziniki” qoidasi, maydonlarga ruxsat va tashkilotlarni bir-biridan ajratish tushuntiriladi.
---

::: oddiy odam / Xodim / kirdi | darvoza / Ruxsat / shunga haqlimi | hujjat / Hujjat / faqat o‘ziniki
Ofisga kirish kartangiz bor, lekin u buxgalteriya seyfini ochmaydi. “Kirdi” va “mumkin” — ikki xil savol. Saytlarda ko‘p sizishlar birinchisi tekshirilib, ikkinchisi unutilganidan chiqadi: odam manzildagi raqamni o‘zgartirib, birovning hujjatini ochadi.
- Kim nima qila olishini jadval qilib yozasiz
- Har so‘rovda egasini tekshirasiz
- Tashkilotlarni bir-biridan ajratasiz
:::

## Uch daraja

Ruxsat uch joyda tekshiriladi. Har birida alohida xato turi bor (OWASP ro‘yxatidagi nomi bilan):

| Daraja | Savol | Tekshirilmasa |
|---|---|---|
| **Amal** | Bu odam vazifa o‘chira oladimi? | Oddiy a’zo admin ishini qiladi — **BFLA** (API5) |
| **Obyekt** | *Aynan shu* vazifani o‘chira oladimi? | Birovning vazifasini ochadi — **BOLA** (API1) |
| **Maydon** | Vazifaning *shu maydonini* o‘zgartira oladimi? | O‘ziga `role: admin` yozib qo‘yadi — **BOPLA** (API3) |

Eng ko‘p uchraydigani — BOLA:

```ts
@Get(':id')
get(@Param('id') id: string) {
  return this.tasks.findById(id)           // ✗ autentifikatsiya bor, lekin t_9 kimniki — tekshirilmagan
}
```

Bu kod odam kirganini biladi, lekin vazifa **kimniki** ekanini so‘ramaydi. Hujumchi o‘z hisobi bilan kirib, manzildagi raqamni almashtiradi (`t_1`, `t_2`, …) va hammasini o‘qiydi. Raqam o‘rniga uzun tasodifiy `id` (UUID) ishlatish **himoya emas**: u havola va jurnallardan bilinib qoladi. Har safar server tekshirsin.

## TaskFlow ruxsat modeli

**Rol** — ruxsatlar to‘plamining nomi. Har a’zoga tashkilot ichida bitta rol beriladi:

| Rol | Kim | Nima qila oladi |
|---|---|---|
| **owner** | Tashkilotni ochgan odam | Hammasi, shu jumladan to‘lov va tashkilotni o‘chirish |
| **admin** | Tayinlangan | Odam qo‘shish va chiqarish, hamma loyihalar, vazifani o‘chirish |
| **member** | Oddiy a’zo | O‘z loyihalarini ko‘rish, vazifa yaratish, o‘ziga berilgan yoki o‘zi yaratganini tahrirlash |
| **viewer** | Mehmon | Faqat ko‘rish |

Ikkita umumiy qoida: hamma faqat **o‘z tashkiloti** ichida ishlaydi; yopilgan (arxivdagi) loyihani faqat owner o‘zgartiradi.

::: sim ruxsat-modeli | Bitta savol, uch xil usul: rolga, shartga va bog‘lanishga qarab.
:::

| Usul | Nimaga qaraydi | Yaxshi tomoni | Kamchiligi | Qachon |
|---|---|---|---|---|
| **RBAC** | Rolga | Sodda, bitta jadval | “Faqat o‘zining vazifasi” deb ayta olmaydi | Amal darajasida |
| **ABAC** | Odam va obyekt haqidagi shartlarga | Har qanday qoida yozsa bo‘ladi | Qoidalar sochilsa, tushunish qiyin | Obyekt va maydon darajasida |
| **ReBAC** | Bog‘lanishlarga (a’zo, papka ichida) | Ulashish va ichma-ich papkalar | Alohida xizmat kerak | Google Docs kabi tizimlarda |

TaskFlow **RBAC va ABAC**ni birga ishlatadi: avval rol, keyin shart. Keyinchalik vazifani tashqi odam bilan ulashish kerak bo‘lsa, ReBAC’ga o‘tiladi.

## Funksiya darajasi: rollar va ruxsatlar

Kodda `if (user.role === 'admin')` deb yozish oson, lekin yangi rol qo‘shilsa, hamma shunday joyni topib o‘zgartirish kerak bo‘ladi. Yaxshisi: kod **ruxsatni** so‘raydi (“`tasks:delete` bormi?”), rol esa shunday ruxsatlar ro‘yxati bo‘ladi.

```ts
export const ROLES = {
  viewer: { permissions: ['tasks:read', 'projects:read'] },
  member: { inherits: ['viewer'], permissions: ['tasks:create', 'tasks:update', 'comments:*'] },
  admin:  { inherits: ['member'], permissions: ['tasks:*', 'projects:*', 'members:invite', 'members:remove'] },
  owner:  { inherits: ['admin'],  permissions: ['billing:*', 'org:delete', 'org:transfer'] },
} as const

export const RequirePermissions = Reflector.createDecorator<Permission[]>()

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(ctx: ExecutionContext) {
    const need = this.reflector.getAllAndOverride(RequirePermissions, [ctx.getHandler(), ctx.getClass()]) ?? []
    const user = ctx.switchToHttp().getRequest().user
    return need.every(p => can(user, p))           // false → 403
  }
}

@RequirePermissions(['members:invite'])
@Post('orgs/:orgId/invitations') invite() {}
```

::: izoh
`inherits: ['viewer']` :: Bu rol oldingisining hamma ruxsatini oladi, ustiga o‘zinikini qo‘shadi.
`'tasks:*'` :: Yulduzcha — vazifalar bilan bog‘liq hamma amal.
`Reflector.createDecorator<Permission[]>()` :: Manzil ustiga “qanday ruxsat kerak” deb yozib qo‘yadigan belgi yaratadi.
`this.reflector.getAllAndOverride(…` :: Guard shu belgini o‘qiydi: metodda yozilgani klassdagidan ustun.
`need.every(p => can(user, p))` :: Kerakli ruxsatlarning **hammasi** bormi? Bittasi yo‘q bo‘lsa — 403.
`@RequirePermissions(['members:invite'])` :: Shu manzilga faqat odam taklif qila oladiganlar kiradi.
:::

**Muhim:** rol odamga emas, **odam va tashkilotga birga** tegishli: Ali bir tashkilotda admin, boshqasida oddiy a’zo bo‘lishi mumkin. Shuning uchun u `memberships(userId, orgId, role)` jadvalida turadi. Rol o‘zgarsa, tez kuchga kirsin: xotirada uzoq saqlamang yoki token raqamini oshiring (8-bob).

## Obyekt darajasi: BOLA’ga qarshi

Qoida bitta: bazadan faqat `id` bo‘yicha emas, **`id` va tashkilot bo‘yicha** oling.

```ts
// ✗ avval olish, keyin tekshirish — unutish oson, vaqt orqali sizadi
const task = await this.repo.findById(id)
if (task.orgId !== user.orgId) throw new ForbiddenException()

// ✓ so‘rovning o‘zi cheklangan — begona obyekt umuman topilmaydi
const task = await this.repo.findOne({ id, orgId: user.orgId })
if (!task) throw new NotFoundException()
```

Birinchi usulda tekshiruv alohida qatorda, uni yozish esdan chiqishi oson. Ikkinchisida so‘rovning o‘zi cheklangan: birovning vazifasi shunchaki **topilmaydi**.

::: note 404 yoki 403?
Odam bu obyektni **umuman ko‘rmasligi** kerak bo‘lsa — `404` (“topilmadi”): “bor, lekin sizniki emas” deyish ham ma’lumot berib qo‘yadi. Obyektni **ko‘radi, lekin bu ishni qila olmaydi** — `403`: masalan, a’zo vazifani ko‘radi, o‘chira olmaydi. Butun API’da bir xil bo‘lsin.
:::

### Shartli qoidalar: ABAC

Ko‘p qoida shartga bog‘liq: kim yaratgan, kimga berilgan, loyiha yopilganmi. Ularni **bitta funksiyada** yig‘ing. Shunda qoida o‘zgarsa, bitta joy o‘zgaradi va uni testlash oson:

```ts
export function canEditTask(user: AuthUser, task: Task, project: Project): Decision {
  if (task.orgId !== user.orgId) return deny('tenant')
  if (project.archived) return user.role === 'owner' ? allow('owner') : deny('archived')
  if (user.role === 'admin' || user.role === 'owner') return allow('role')
  if (task.assigneeId === user.id) return allow('assignee')
  if (task.createdBy === user.id) return allow('creator')
  return deny('default')                         // standart — rad
}
```

::: izoh
`if (task.orgId !== user.orgId) return deny('tenant')` :: Boshqa tashkilotniki — darhol rad.
`if (project.archived) return…` :: Yopilgan loyihada faqat owner o‘zgartira oladi.
`if (task.assigneeId === user.id)…` :: Vazifa shu odamga berilgan bo‘lsa — mumkin.
`return deny('default')` :: Hech bir qoida to‘g‘ri kelmasa — **rad**. Teskarisi bo‘lsa, unutilgan holat ochiq eshikka aylanadi.
= Funksiya faqat “ha/yo‘q” emas, sababini ham qaytaradi. “Nega menga ruxsat yo‘q?” degan savolga jurnaldan javob topasiz.
:::

::: api AbilityBuilder / createMongoAbility / ForbiddenError ¦ @casl/ability
**CASL** — ruxsat qoidalarini yozadigan kutubxona. `can(...)` — mumkin, `cannot(...)` — mumkin emas; **keyin yozilgani ustun**. Bir xil qoidani serverda ham, saytda ham ishlatsa bo‘ladi.

```ts
import { AbilityBuilder, createMongoAbility, ForbiddenError, subject } from '@casl/ability'

export function defineAbilityFor(user: AuthUser) {
  const { can, cannot, build } = new AbilityBuilder(createMongoAbility)
  can('read', 'Task', { orgId: user.orgId })
  can('create', 'Task', { orgId: user.orgId })
  can('update', 'Task', ['title', 'description', 'status'], { orgId: user.orgId, assigneeId: user.id })
  if (user.role === 'admin' || user.role === 'owner') {
    can('manage', 'Task', { orgId: user.orgId })                 // manage = har qanday amal
  }
  cannot('delete', 'Task', { status: 'done' })                    // bajarilganlarni hech kim o‘chirmaydi
  return build()
}

const ability = defineAbilityFor(user)
ability.can('update', subject('Task', task), 'priority')           // maydon darajasida ham
ForbiddenError.from(ability).throwUnlessCan('delete', subject('Task', task))
```

::: izoh
`can('read', 'Task', { orgId: user.orgId })` :: O‘z tashkilotidagi vazifalarni o‘qiy oladi.
`can('update', 'Task', ['title', 'description', 'status'], {…` :: Faqat shu uch maydonni va faqat o‘ziga berilgan vazifada o‘zgartiradi.
`can('manage', 'Task', { orgId: user.orgId })` :: `manage` — hamma amal: admin va owner uchun.
`cannot('delete', 'Task', { status: 'done' })` :: Bajarilganini hech kim, admin ham o‘chirmaydi — oxirida yozilgani uchun ustun.
`ability.can('update', subject('Task', task), 'priority')` :: Savol: shu vazifaning muhimligini o‘zgartira oladimi?
`throwUnlessCan(…` :: Mumkin bo‘lmasa, xato tashlaydi.
:::

**Yana nima beradi:** qoidalardan bazaga filtr yasaydi (`@casl/prisma`, 3-tom), saytga yuborilsa, keraksiz tugmalarni yashiradi. Lekin tekshiruv baribir serverda qoladi. **Qachon:** shartli qoidalar ko‘p va ular saytda ham kerak bo‘lsa.
:::

::: sim authz | Tekshiruvlardan birini o‘chiring: qaysi eshiklar ochilib qoladi?
:::

## Xususiyat darajasi: BOPLA

Obyekt o‘ziniki bo‘lsa ham, hamma maydonini o‘zgartirish yoki ko‘rish mumkin degani emas. Xato ikki tomonda bo‘ladi:

- **Yozishda:** odam ortiqcha maydon yuboradi — `{ "role": "admin" }` yoki `{ "orgId": "o_2" }`, server esa borligicha saqlaydi. Himoya: sxemada faqat ruxsat berilgan maydonlar (7-bob) **va** rolga qarab cheklov.
- **O‘qishda:** javobda ko‘rinmasligi kerak bo‘lgan narsa ketadi — boshqalarning emaili, `internalNotes`. Himoya: javob sxemasi.

```ts
const WRITABLE: Record<Role, readonly (keyof Task)[]> = {
  viewer: [],
  member: ['title', 'description', 'status'],
  admin:  ['title', 'description', 'status', 'priority', 'assigneeId', 'dueDate'],
  owner:  ['title', 'description', 'status', 'priority', 'assigneeId', 'dueDate'],
}
const forbidden = Object.keys(dto).filter(k => !WRITABLE[user.role].includes(k as keyof Task))
if (forbidden.length) throw new ForbiddenException({ message: 'Bu maydonlarni o‘zgartirib bo‘lmaydi', fields: forbidden })
```

::: izoh
`const WRITABLE: Record<Role,…` :: Har rol qaysi maydonlarni o‘zgartira olishi ro‘yxati.
`Object.keys(dto).filter(…` :: Yuborilgan maydonlar ichidan ruxsat berilmaganlarini topadi.
`if (forbidden.length) throw…` :: Bittasi bo‘lsa ham so‘rov rad etiladi va qaysi maydon ekani aytiladi.
:::

Ortiqcha maydonni **indamay tashlab yubormang**, rad eting: aks holda odam o‘zgarish saqlandi deb o‘ylaydi.

## Multi-tenancy: tashkilotlarni ajratish

**Tenant** — tizimingizdan foydalanadigan alohida mijoz, TaskFlow’da bu tashkilot. **Multi-tenancy** — bitta dastur ko‘p tashkilotga xizmat qilishi. Eng og‘ir xato — birining ma’lumoti boshqasiga ko‘rinib qolishi. Ajratishning uch yo‘li bor:

| Yo‘l | Qanday | Ajratish | Narxi | Qachon |
|---|---|---|---|---|
| **Bitta jadval + `org_id`** | Har qatorda qaysi tashkilotniki ekani yozilgan | Har so‘rovdagi filtr bilan | Arzon | Ko‘pchilik, TaskFlow ham |
| **Har mijozga alohida sxema** | `org_7.tasks` | Kuchliroq | O‘rtacha | O‘nlab–yuzlab mijoz |
| **Har mijozga alohida baza** | Butunlay ajratilgan | Eng kuchli | Qimmat | Bank, davlat |

Birinchi yo‘lda har so‘rovga `org_id` filtri kerak. Uni **qo‘lda yozishga ishonmang**: bitta joyda esdan chiqsa, hamma tashkilotning ma’lumoti ko‘rinadi. Filtrni bitta umumiy qatlam o‘zi qo‘shsin:

::: sim tenant | Unutilgan filtr, ilova qatlamidagi himoya va bazaning o‘zidagi qoida (RLS).
:::

::: api ClsModule / ClsService ¦ nestjs-cls
Bitta so‘rov davomida yashaydigan “cho‘ntak”. Guard unga “bu Ali, tashkiloti o_7” deb yozadi, bazaga murojaat qiladigan klass o‘sha yerdan o‘qiydi. Tashkilotni har funksiyaga parametr qilib uzatish shart emas.

```ts
// app.module.ts
ClsModule.forRoot({ global: true, middleware: { mount: true, generateId: true } })

// JwtAuthGuard ichida, token tekshirilgandan keyin
this.cls.set('auth', { userId: payload.sub, orgId: payload.org, role: payload.role })

// tasks.repository.ts
@Injectable()
export class TasksRepository {
  constructor(private readonly db: Db, private readonly cls: ClsService) {}
  private get orgId(): string {
    const id = this.cls.get('auth')?.orgId
    if (!id) throw new Error('Tenant konteksti yo‘q')      // fail closed: kontekstsiz so‘rov — xato, “hammasi” emas
    return id
  }
  findMany(filter: TaskFilter) { return this.db.tasks.findMany({ where: { ...filter, orgId: this.orgId } }) }
  findOne(id: string) { return this.db.tasks.findFirst({ where: { id, orgId: this.orgId } }) }
}
```

::: izoh
`ClsModule.forRoot({ global: true,…` :: Har so‘rov uchun alohida cho‘ntak ochadi.
`this.cls.set('auth', {…` :: Token tekshirilgach, kim ekani yozib qo‘yiladi.
`if (!id) throw new Error(…` :: Kim ekani noma’lum bo‘lsa — **to‘xtaydi**. Filtrsiz davom etsa, hammaniki ketardi.
`{ ...filter, orgId: this.orgId }` :: Har so‘rovga tashkilot filtri o‘zi qo‘shiladi. Oxirida turgani uchun uni almashtirib bo‘lmaydi.
:::

**Qachon:** ko‘p tashkilotli har ilovada. **Tipik xato:** orqa fonda ishlaydigan vazifalarda (navbat, jadval bo‘yicha) so‘rov yo‘q, cho‘ntak ham bo‘sh. Ularga tashkilotni aniq parametr qilib bering va `cls.run()` ichida ishlating.
:::

**Ikkinchi himoya — bazaning o‘zida.** PostgreSQL’da **Row-Level Security** (RLS) degan qoida bor: “bu ulanish faqat o_7 qatorlarini ko‘radi”. Kodda xato bo‘lsa ham, baza begona qatorni bermaydi. 3-tomda quriladi.

## ReBAC va tashqi avtorizatsiya servislari

Ruxsat bog‘lanishlardan kelib chiqsa (“papkani ulashsam, ichidagilar ham ulashiladi”), rol va shartlar yetmaydi. Bunda bog‘lanishlarning o‘zi saqlanadi: “t9 vazifasi p1 loyihasida”, “Ali p1 a’zosi”. Alohida model esa ulardan ruxsat qanday chiqishini aytadi.

::: api OpenFGA modeli va check() ¦ @openfga/sdk
Shunday bog‘lanishlarni saqlaydigan va “mumkinmi?” degan savolga javob beradigan ochiq xizmat. Avval model yoziladi:

```text
model
  schema 1.1
type user
type organization
  relations
    define admin: [user]
    define member: [user] or admin
type project
  relations
    define org: [organization]
    define admin: [user] or admin from org
    define member: [user] or admin or member from org
type task
  relations
    define project: [project]
    define assignee: [user]
    define editor: assignee or admin from project
    define viewer: editor or member from project
```

```ts
await fga.write({ writes: [{ user: 'project:p1', relation: 'project', object: 'task:t9' }] })
const { allowed } = await fga.check({ user: 'user:ali', relation: 'editor', object: 'task:t9' })
const { objects } = await fga.listObjects({ user: 'user:ali', relation: 'viewer', type: 'task' })   // ro‘yxatlar uchun
```

::: izoh
`fga.write({ writes: [{…` :: Bog‘lanish yoziladi: t9 vazifasi p1 loyihasiga tegishli.
`fga.check({ user: 'user:ali', relation: 'editor',…` :: Savol: Ali t9 ni tahrirlay oladimi? Javob — `allowed`.
`fga.listObjects({…` :: Ali ko‘ra oladigan hamma vazifalar ro‘yxati.
:::

Modeldagi `admin or member from org` — “tashkilot a’zosi bo‘lsa, loyiha a’zosi ham hisoblanadi” degani.

**Qachon:** murakkab ulashish yoki bir necha xizmat bitta ruxsat manbasiga qarasa. **Narxi:** yana bitta xizmat va undagi bog‘lanishlarni o‘z bazangiz bilan bir xil ushlab turish.
:::

## NestJS’da hammasini ulash

Bitta so‘rov to‘rt tekshiruvdan ketma-ket o‘tadi. Kodda ularni raqamlar bilan belgilaganmiz:

```ts
@Controller('tasks')
export class TasksController {
  @Patch(':id')
  @RequirePermissions(['tasks:update'])                         // 1. funksiya darajasi — guard
  async update(@Param('id') id: string, @Body({ schema: UpdateTaskSchema }) dto: UpdateTask, @CurrentUser() user: AuthUser) {
    return this.tasks.update(user, id, dto)
  }
}

// tasks.service.ts
async update(user: AuthUser, id: string, dto: UpdateTask) {
  const task = await this.repo.findOne(id)                      // 2. tenant — repository avtomatik
  if (!task) throw new NotFoundException()
  const project = await this.projects.findOne(task.projectId)
  const decision = canEditTask(user, task, project)             // 3. obyekt darajasi — siyosat
  this.audit.authz(user, 'task.update', id, decision)
  if (!decision.allow) throw new ForbiddenException()
  assertWritable(user, dto)                                     // 4. xususiyat darajasi
  return this.repo.update(id, dto, task.version)
}
```

Har biri o‘z savoliga javob beradi: rol yetadimi → vazifa shu tashkilotdami → aynan shu vazifaga mumkinmi → shu maydonlarga mumkinmi. Bittasi esdan chiqsa, qolganlari zararni kamaytiradi.

::: rare
- **Cerbos** — siyosatlar YAML’da, alohida PDP servisi, ABAC uchun. [cerbos.dev](https://www.cerbos.dev/)
- **Cedar** — AWS’ning ochiq siyosat tili (Amazon Verified Permissions). [cedarpolicy.com](https://www.cedarpolicy.com/)
- **SpiceDB** — Zanzibar’ning boshqa ochiq implementatsiyasi. [authzed.com](https://authzed.com/spicedb)
- **Oso** — siyosatlar Polar tilida, ilova ichida yoki bulutda. [osohq.com](https://www.osohq.com/)
- **Impersonation (“foydalanuvchi sifatida kirish”)** — support uchun; alohida audit va vaqt cheklovi bilan. [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- **Prisma Client extensions** — tenant filtrini ORM darajasida avtomatik qo‘shish; 3-tomda. [Prisma](https://www.prisma.io/docs/orm/prisma-client/client-extensions)
:::

## Muqobillar

| Yo‘l | Qachon |
|---|---|
| O‘z funksiyangiz va guard (shu bob) | Kichik va o‘rta API, qoidalar o‘nlab |
| CASL | Shartli qoidalar ko‘p, saytda ham kerak |
| Bazadagi RLS | Tashkilotlarni ajratishning ikkinchi himoyasi |
| OpenFGA, SpiceDB | Ulashish va ichma-ich papkalar |
| Cerbos, Cedar, OPA | Qoidalar koddan alohida, ularni xavfsizlik jamoasi yuritadi |

## Tipik xatolar

1. **`id` bo‘yicha olib, kimniki ekanini tekshirmaslik** — yoki o‘qishda tekshirib, o‘zgartirish va o‘chirishda unutish.
2. **Faqat tugmani yashirish** — tugma ko‘rinmasa ham, so‘rovni qo‘lda yuborsa bo‘ladi.
3. **`if (user.role === 'admin')` kod bo‘ylab sochilgan** — yangi rol qo‘shish xavfli.
4. **Tokendagi rolga uzoq ishonish** — adminlikdan olingan odam token tugaguncha admin bo‘lib yuradi.
5. **`orgId`, `role`, `createdBy` ni so‘rovdan olish** — ularni server qo‘yishi kerak.
6. **Ro‘yxatda filtr yo‘q** — bitta vazifa himoyalangan, `GET /tasks` esa hammasini beradi.
7. **Orqa fondagi vazifa** tashkilot filtrisiz ishlaydi.
8. **Qoida topilmasa ruxsat berish** — aksincha, **rad** qilish kerak.
9. **403 va 404 ni aralashtirish** — begona obyekt borligi bilinib qoladi.

## Xavfsizlik: tekshiruv ro‘yxati

- [ ] Har manzilda uchalasi bor: amalga ruxsat, obyektga ruxsat, maydonga ruxsat.
- [ ] Tashkilot filtri umumiy qatlamda; tashkilot noma’lum bo‘lsa — xato; bazada RLS.
- [ ] Qoida topilmasa — rad; qaror sababi jurnalda.
- [ ] Rol o‘zgarsa, tez kuchga kiradi.
- [ ] Testlarda “boshqa tashkilot” va “past rol” holatlari har manzil uchun bor (12-bob).
- [ ] Admin manzillari alohida va qo‘shimcha himoyalangan (ikkinchi tasdiq).

::: new 2025–2026
- **OWASP API Top 10 (2023)** — hozirgi ro‘yxat; uchta o‘rni ruxsat xatolariga tegishli: BOLA, BOPLA, BFLA.
- **OpenFGA** — 2025-yil noyabrda CNCF’da keyingi bosqichga o‘tdi; ro‘yxatlarni filtrlash yaxshilandi.
- **CASL 7** (2026-may) — `PureAbility` endi `Ability` deb ataladi; eskisi kabi ishlashi uchun `createMongoAbility`. Shu bobdagi kod o‘zgarishsiz ishlaydi.
- **nestjs-cls 7** (2026-sentabr) — Node 22+, Nest 10–12. Faqat paketning o‘zidan import qiling, ichki `dist/…` yo‘llari yopildi.
- **AI agentlar** ham API’ni odam nomidan chaqiradi: ularga eng kam ruxsat bering va alohida yozib boring (4-tom).
:::

## Mashqlar

:::: ex oson | Qaysi zaiflik?
BOLA (API1), BOPLA (API3) yoki BFLA (API5)?

1. `GET /api/invoices/1043` — boshqa tashkilotning hisobi qaytdi
2. oddiy foydalanuvchi `POST /api/admin/users/u_5/ban` ni chaqira oldi
3. `PATCH /api/me { "emailVerified": true }` ishladi
4. `GET /api/projects/p1/members` boshqa a’zolarning telefon raqamlarini ham qaytaradi
5. `DELETE /api/tasks/t_9` — t_9 boshqa loyihaniki, lekin o‘chdi
::: ans
1) BOLA. 2) BFLA. 3) BOPLA (mass assignment). 4) BOPLA (ortiqcha ma’lumot oshkor qilish). 5) BOLA (yoki kontekstga qarab: loyiha a’zosi emas — obyekt darajasi).
:::
::::

:::: ex o‘rta | Rollar va ruxsatlar
`permissionsOf(role, roles)` (merosni hisobga olgan holda, aylanaga chidamli) va `can(user, permission, roles)` yozing: `tasks:*` — `tasks:` bilan boshlanuvchi har qanday ruxsat; noma’lum rol — hech narsa.
::: ans
```js
function permissionsOf(role, roles = ROLES, seen = new Set()) {
  if (seen.has(role) || !roles[role]) return new Set()
  seen.add(role)
  const out = new Set(roles[role].permissions ?? [])
  for (const parent of roles[role].inherits ?? []) for (const p of permissionsOf(parent, roles, seen)) out.add(p)
  return out
}
function can(user, permission, roles = ROLES) {
  const perms = permissionsOf(user?.role, roles)
  const [resource] = permission.split(':')
  return perms.has(permission) || perms.has(resource + ':*')
}
```
:::
::::

:::: ex o‘rta | BOLA’ni tuzating
Express router’dagi `GET /api/tasks/:id` va `DELETE /api/tasks/:id` ni tuzating: begona tashkilot vazifasi — `404`; o‘chirish faqat `admin` (o‘z tashkilotida, aks holda `403`).
::: ans
```js
const router = express.Router()
router.get('/:id', async (req, res) => {
  const task = await repo.findByIdInOrg(req.params.id, req.user.orgId)
  if (!task) return res.status(404).json({ title: 'Topilmadi' })
  res.json(task)
})
router.delete('/:id', async (req, res) => {
  const task = await repo.findByIdInOrg(req.params.id, req.user.orgId)
  if (!task) return res.status(404).json({ title: 'Topilmadi' })
  if (req.user.role !== 'admin') return res.status(403).json({ title: 'Ruxsat yo‘q' })
  await repo.deleteById(task.id)
  res.status(204).end()
})
```
Tartib muhim: avval tenant (404), keyin rol (403) — aks holda begona obyekt uchun 403 qaytib, uning mavjudligi oshkor bo‘ladi.
:::
::::

:::: ex o‘rta | Siyosat sabab bilan
Foydalanuvchi vazifani o‘zgartira oladimi, shuni **sababi bilan** aytadigan `canEditTask(user, task, project)` ni yozing. Natija: `{ allow, reason }`. Tartib bilan tekshiring:

- vazifa boshqa tashkilotniki — rad, `tenant`;
- loyiha arxivlangan — faqat owner mumkin (`owner`), boshqalarga rad (`archived`);
- admin yoki owner — mumkin, `role`;
- vazifa shu odamga biriktirilgan — mumkin, `assignee`;
- vazifani shu odam yaratgan — mumkin, `creator`;
- aks holda — rad, `default`.
::: ans
```js
const allow = reason => ({ allow: true, reason }), deny = reason => ({ allow: false, reason })
function canEditTask(user, task, project) {
  if (!user || task.orgId !== user.orgId) return deny('tenant')
  if (project.archived) return user.role === 'owner' ? allow('owner') : deny('archived')
  if (user.role === 'admin' || user.role === 'owner') return allow('role')
  if (task.assigneeId === user.id) return allow('assignee')
  if (task.createdBy === user.id) return allow('creator')
  return deny('default')
}
```
:::
::::

:::: ex o‘rta | Maydon ruxsatlari
`assertWritable(user, body)` — rol uchun ruxsat etilmagan maydon bo‘lsa `403` va `fields` ro‘yxati (aks holda body’ni qaytaradi); `toReadable(user, task)` — rol uchun yashirin maydonlarni olib tashlaydi (asl obyekt o‘zgarmaydi). `WRITABLE` va `HIDDEN` jadvallari tayyor.
::: ans
```js
function assertWritable(user, body) {
  const allowed = WRITABLE[user?.role] ?? []
  const fields = Object.keys(body).filter(k => !allowed.includes(k))
  if (fields.length) throw Object.assign(new Error('Bu maydonlarni o‘zgartirib bo‘lmaydi'), { status: 403, fields })
  return body
}
function toReadable(user, task) {
  const hidden = HIDDEN[user?.role] ?? Object.keys(task)
  return Object.fromEntries(Object.entries(task).filter(([k]) => !hidden.includes(k)))
}
```
Noma’lum rol uchun `toReadable` hamma maydonni yashiradi — standart rad.
:::
::::

:::: ex qiyin | Mini CASL
Ruxsatlarni qoidalar ro‘yxati bilan boshqaradigan CASL kutubxonasining kichik nusxasini yozing: `createAbility(rules)`.

**Qoida** shunday ko‘rinadi: `{ action, subject, conditions?, fields?, inverted? }`.

- `action` — nima qilish: satr, massiv yoki `'manage'` (hammasi);
- `subject` — nimaga: tur nomi yoki `'all'`;
- `inverted` — taqiqlovchi qoida.

**`can(action, subj, field?)`** ruxsat bormi, shuni aytadi. `subj` — tur nomi yoki aniq obyekt: `subject('Task', obj)`.

- Qoidalar **oxiridan** boshlab ko‘riladi, birinchi mos kelgani hal qiladi (`!inverted`).
- Aniq obyekt berilsa, shartlar tekshiriladi: tenglik va `{ $in: [...] }`. Faqat tur nomi berilsa, shartlarga qaralmaydi.
- `field` berilgan va qoidada `fields` bo‘lsa, maydon shu ro‘yxatda bo‘lishi kerak.
- Mos qoida topilmasa — `false`.
::: ans
```js
function createAbility(rules) {
  const typeOf = s => (typeof s === 'string' ? s : s?.__type)
  const matchAction = (r, a) => r.action === 'manage' || [].concat(r.action).includes(a)
  const matchSubject = (r, t) => r.subject === 'all' || r.subject === t
  const matchCond = (cond, obj) => Object.entries(cond).every(([k, v]) =>
    v && typeof v === 'object' && '$in' in v ? v.$in.includes(obj[k]) : obj[k] === v)
  return {
    can(action, subj, field) {
      const type = typeOf(subj)
      for (let i = rules.length - 1; i >= 0; i--) {
        const r = rules[i]
        if (!matchAction(r, action) || !matchSubject(r, type)) continue
        if (field && r.fields && !r.fields.includes(field)) continue
        if (r.conditions && typeof subj === 'object' && !matchCond(r.conditions, subj)) continue
        return !r.inverted
      }
      return false
    },
    cannot(...args) { return !this.can(...args) },
  }
}
```
Haqiqiy CASL’da yana: `$ne`, `$gt`, ichma-ich maydonlar, `ForbiddenError`, qoidalarni JSON’ga va Prisma filtriga aylantirish.
:::
::::

:::: ex o‘rta | Tenant repository
Dasturchi unutsa ham begona tashkilot ma’lumoti chiqib ketmaydigan ombor yozing: `createTenantRepo(rows, cls)`. Metodlari: `findMany(filter)`, `findById(id)`, `create(data)`, `update(id, patch)`.

- Hammasi faqat `cls.get('orgId')` dagi tashkilot bilan ishlaydi. Tashkilot ma’lum bo‘lmasa — xato.
- Filtrda `orgId` yuborilsa, unga qaralmaydi.
- `create` tashkilotni o‘zi qo‘yadi.
- `update` begona qatorga `null` qaytaradi va `id`/`orgId` ni o‘zgartirmaydi.
::: ans
```js
function createTenantRepo(rows, cls) {
  const org = () => {
    const id = cls.get('orgId')
    if (!id) throw new Error('Tenant konteksti yo‘q')
    return id
  }
  const strip = ({ id, orgId, ...rest }) => rest
  return {
    findMany(filter = {}) {
      const o = org()
      const { orgId, ...f } = filter
      return rows.filter(r => r.orgId === o && Object.entries(f).every(([k, v]) => r[k] === v))
    },
    findById(id) { const o = org(); return rows.find(r => r.id === id && r.orgId === o) ?? null },
    create(data) { const row = { ...strip(data), id: 't' + (rows.length + 1), orgId: org() }; rows.push(row); return row },
    update(id, patch) {
      const row = this.findById(id)
      if (!row) return null
      Object.assign(row, strip(patch))
      return row
    },
  }
}
```
:::
::::

:::: ex qiyin | ReBAC tekshiruvi
“Aziz bu hujjatni ko‘ra oladimi?” degan savolga **munosabatlar** orqali javob beradigan `check(model, tuples, user, relation, object)` ni yozing (OpenFGA uslubida). `tuples` — “kim nimaga qanday bog‘langan” degan uchliklar.

`model[tur][relation] = { direct?, union?: [relation…], from?: [[tupleRelation, targetRelation]…] }`:

- `direct` — `(object, relation, user)` uchligi bor;
- `union` — shu obyektdagi boshqa munosabat ham yetadi (masalan, tahrirlovchi ko‘ra ham oladi);
- `from` — `(object, tupleRelation, X)` orqali bog‘langan `X` ning `targetRelation` i (masalan, papka egasi ichidagi hujjatni ham ko‘radi).

Munosabatlar aylanib qolsa ham, funksiya to‘xtab qolmasin.
::: ans
```js
function check(model, tuples, user, relation, object, seen = new Set()) {
  const key = object + '#' + relation
  if (seen.has(key)) return false
  seen.add(key)
  const def = model[object.split(':')[0]]?.[relation]
  if (!def) return false
  if (def.direct && tuples.some(t => t.object === object && t.relation === relation && t.user === user)) return true
  for (const r of def.union ?? []) if (check(model, tuples, user, r, object, seen)) return true
  for (const [via, target] of def.from ?? []) {
    for (const t of tuples) {
      if (t.object === object && t.relation === via && check(model, tuples, user, target, t.user, seen)) return true
    }
  }
  return false
}
```
`seen` bitta tekshiruv daraxti uchun umumiy — bu aylanani to‘xtatadi; haqiqiy tizimlarda chuqurlik chegarasi va kesh ham bor.
:::
::::

:::: ex o‘rta | PoliciesGuard
Nest uchun `@CheckPolicies((ability) => ability.can('read', 'Report'))` dekoratori va `PoliciesGuard` ni yozing (CASL bilan). Nega obyektga bog‘liq tekshiruvlar (aniq vazifani tahrirlash) guard’da emas, servisda qilinadi?
::: ans
```ts
export type PolicyHandler = (ability: AppAbility) => boolean
export const CheckPolicies = Reflector.createDecorator<PolicyHandler[]>()

@Injectable()
export class PoliciesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, private readonly abilities: AbilityFactory) {}
  canActivate(ctx: ExecutionContext) {
    const handlers = this.reflector.get(CheckPolicies, ctx.getHandler()) ?? []
    const ability = this.abilities.createFor(ctx.switchToHttp().getRequest().user)
    return handlers.every(h => h(ability))
  }
}

@CheckPolicies([a => a.can('read', 'Report')])
@Get('reports') reports() {}
```
Guard handler’dan **oldin** ishlaydi va obyektni hali bazadan o‘qimagan — u faqat tur darajasida (“hisobot o‘qiy oladimi?”) qaror qila oladi. Aniq obyekt (`task.assigneeId === user.id`) bazadan olingach, servisda `ForbiddenError.from(ability).throwUnlessCan('update', subject('Task', task))` bilan tekshiriladi.
:::
::::

:::: ex oson | 404 yoki 403?
Qaysi status:

1. member boshqa tashkilotning vazifasini so‘radi
2. member o‘z tashkilotidagi vazifani o‘chirmoqchi (faqat admin mumkin)
3. viewer vazifa yaratmoqchi
4. mavjud bo‘lmagan vazifa
5. member o‘zi a’zo bo‘lmagan (lekin o‘z tashkilotidagi) maxfiy loyihani so‘radi
::: ans
1) `404`. 2) `403` (vazifani ko‘ra oladi, amal taqiqlangan). 3) `403` (funksiya darajasi; `POST /tasks` mavjudligi sir emas). 4) `404`. 5) `404` — maxfiy loyihaning mavjudligi ham ma’lumot; agar loyihalar ro‘yxati tashkilotda hammaga ochiq bo‘lsa — `403`. Qoidani hujjatlashtiring va izchil qo‘llang.
:::
::::

:::: ex o‘rta | Modelni tanlang
Qaysi yondashuv:

1. ichki CRM, 4 ta rol, 20 ta endpoint
2. TaskFlow’ga “vazifani tashkilotdan tashqaridagi mijoz bilan faqat ko‘rish uchun ulashish” qo‘shilmoqda
3. bank: siyosatlarni xavfsizlik bo‘limi koddan alohida tasdiqlashi va versiyalashi kerak
4. 300 ta tenant, ba’zi korporativ mijozlar “ma’lumotimiz alohida bazada bo‘lsin” deydi
::: ans
1) RBAC + oddiy siyosat funksiyalari (guard’lar). 2) ReBAC’ga yaqin: ulashish yozuvlari (`task_shares(taskId, email, role)`) yoki OpenFGA; obyekt darajasidagi tekshiruv ulashishni ham hisobga oladi, tenant filtri “ulashilgan” istisnoni aniq qo‘llaydi. 3) Tashqi siyosat dvigateli (Cerbos, Cedar, OPA) — siyosatlar alohida repoda, review va testlar bilan. 4) Gibrid: ko‘pchilik umumiy bazada `org_id` + RLS, talab qilgan mijozlar uchun alohida baza (routing tenant bo‘yicha) — narxi shartnomada.
:::
::::

::: q
1. BOLA, BOPLA va BFLA farqi; har biri qaysi qatlamda oldi olinadi?
   = - **BOLA** — boshqaning **obyektiga** ID orqali kirish: repository so‘rovida egalik sharti.
   - **BOPLA** — ko‘rmasligi yoki o‘zgartirmasligi kerak bo‘lgan **maydon**: kirishda qat’iy sxema, chiqishda alohida Response sxemasi.
   - **BFLA** — huquqi yo‘q **funksiyani** chaqirish (oddiy a’zo admin endpoint’ini): guard va rol tekshiruvi.
2. Nega “avval olib, keyin tekshirish” o‘rniga “kontekst bilan olish” yaxshiroq?
   = “Avval olib, keyin tekshirish”da tekshiruvni bitta endpoint’da unutish yetarli. `WHERE id = $1 AND org_id = $2` da esa begona qator umuman bazadan chiqmaydi: tekshiruv so‘rovning ichida, natija — oddiy `404`. Kamroq kod, unutib bo‘lmaydi va ma’lumot xotiraga ham tushmaydi.
3. 404 va 403 qachon qaytariladi?
   = **404** — foydalanuvchi obyektni **ko‘rishga ham** haqqi yo‘q: “bor, lekin sizniki emas” degan javobning o‘zi ma’lumot. **403** — obyektni ko‘ra oladi, lekin shu amalga huquqi yo‘q (a’zo vazifani ko‘radi, o‘chira olmaydi). Butun API’da bir xil qoida bo‘lsin.
4. RBAC, ABAC va ReBAC farqlari; TaskFlow nega aralash modelni tanladi?
   = **RBAC** — rol → ruxsatlar: sodda, lekin “faqat o‘z vazifasini” ni ifodalay olmaydi. **ABAC** — foydalanuvchi va resurs atributlari bo‘yicha shart: moslashuvchan, tarqab ketsa tushunish qiyin. **ReBAC** — munosabatlar grafi (papka a’zosi ichidagi fayllarni ko‘radi): ulashish uchun kuchli, alohida tizim talab qiladi. TaskFlow’ga tashkilotda rol va ustiga “muallif yoki mas’ul” sharti yetadi — RBAC + ABAC.
5. Mass assignment va ortiqcha ma’lumot oshkor qilishga qarshi qanday himoya qilasiz?
   = Kirishda faqat ruxsat etilgan maydonlar ro‘yxati (`z.strictObject`), `orgId`, `role`, `createdBy` ni mijozdan emas, sessiyadan olish; ayrim maydonlarga alohida ruxsat (mas’ulni faqat menejer o‘zgartiradi). Chiqishda bazadagi qatorni to‘g‘ridan-to‘g‘ri qaytarmaslik: Response sxemasi va `select` bilan aniq maydonlar.
6. Multi-tenancy’ning uch arxitekturasi; `org_id` yondashuvida filtr qayerda bo‘lishi kerak?
   = Umumiy jadvallar + `org_id` (arzon, ko‘p SaaS shunday), har tenant’ga alohida **sxema**, har tenant’ga alohida **baza** (eng kuchli ajratish, eng qimmat). `org_id` yondashuvida filtr har so‘rovga qo‘lda yozilmaydi — bitta unutilgan `WHERE` yetarli. U umumiy qatlamda bo‘lsin: repository bazasi, Prisma extension yoki PostgreSQL’ning o‘zidagi RLS.
7. `AsyncLocalStorage` (nestjs-cls) qanday muammoni hal qiladi; fon vazifalarida nima qilinadi?
   = So‘rov konteksti (kim, qaysi tashkilot, request id) har funksiyaga parametr bo‘lib uzatilishi yoki `REQUEST` scope kerak bo‘lishi muammosini. Guard bir marta yozadi, istalgan singleton servis o‘qiydi. Fon vazifasida HTTP so‘rov yo‘q, demak kontekst ham yo‘q: `orgId` va `userId` job ma’lumotiga yoziladi va worker ishni boshlashdan oldin kontekstni o‘zi ochadi (`cls.run`).
8. Nega standart qaror “rad” bo‘lishi kerak?
   = Xato har doim bo‘ladi: yangi rol, unutilgan holat, kutilmagan istisno. Standart “ruxsat” bo‘lsa, unutilgan har narsa — teshik va u bilinmaydi. Standart “rad” bo‘lsa, unutilgan narsa ishlamay qoladi: foydalanuvchi darhol aytadi, ma’lumot esa sizmaydi.
:::

::: src
- [OWASP API1:2023 Broken Object Level Authorization](https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/)
- [OWASP API3:2023 Broken Object Property Level Authorization](https://owasp.org/API-Security/editions/2023/en/0xa3-broken-object-property-level-authorization/)
- [OWASP API5:2023 Broken Function Level Authorization](https://owasp.org/API-Security/editions/2023/en/0xa5-broken-function-level-authorization/)
- [OWASP: Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- [NestJS: Authorization (RBAC, CASL)](https://docs.nestjs.com/security/authorization)
- [CASL](https://casl.js.org/)
- [nestjs-cls](https://papooch.github.io/nestjs-cls/)
- [OpenFGA](https://openfga.dev/docs)
- [Google Zanzibar (USENIX ATC 2019)](https://research.google/pubs/zanzibar-googles-consistent-global-authorization-system/)
- [PostgreSQL: Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
:::
