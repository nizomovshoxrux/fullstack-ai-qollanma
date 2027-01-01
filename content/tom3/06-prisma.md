---
num: 6
title: Prisma 7: sxema, tipli so‘rovlar va migratsiyalar
short: Prisma
en: Type-safe data access and safe migrations
zone: teal
zonename: ORM va migratsiya
roadmap: 10-hafta
time: 10–12 soat
versions: Prisma ORM 7.10 · @prisma/adapter-pg · NestJS 12 · Prisma 8.0 (yangi)
lead: Oldingi boblarda SQL’ni qo‘lda yozdik. Dasturda bunday so‘rovlar yuzlab bo‘ladi va har birida ustun nomi va turi kodga to‘g‘ri kelishi kerak. **ORM** bu ishni o‘z zimmasiga oladi: bazaga TypeScript’dan murojaat qilasiz, xato yozsangiz, muharrir darhol ko‘rsatadi. Bobda Prisma 7: jadvallarni tasvirlash, o‘qish va yozish, tranzaksiya, SQL yozish kerak bo‘lgan holatlar, jadval tuzilishini xavfsiz o‘zgartirish va TaskFlow’ning saqlash qatlami.
---

::: oddiy laptop / TypeScript / yozasiz | konveyer / Prisma / SQL’ga aylantiradi | hdd / Baza / bajaradi
Chet ellik hamkor bilan tarjimon orqali gaplashasiz. U ikki tilni ham biladi va siz xato aytsangiz, darrov to‘xtatadi. Prisma — dastur bilan baza orasidagi tarjimon. Ko‘p gapga yetadi, lekin nozik joyda o‘zingiz SQL bilishingiz kerak.
- Bazaga TypeScript’dan murojaat qilasiz
- Jadval o‘zgarishini xavfsiz chiqarasiz
- Qachon SQL yozish kerakligini bilasiz
:::

## ORM nima va qachon kerak

**Bu nima.** ORM — jadval qatorlarini kod obyektlariga aylantiradigan kutubxona. `SELECT …` o‘rniga `prisma.task.findMany(…)` yozasiz, SQL’ni u o‘zi tuzadi. Uch xil yo‘l bor:

| Yo‘l | Misol | Yaxshi tomoni | Kamchiligi |
|---|---|---|---|
| **SQL’ni o‘zingiz yozasiz** | `pg` (1-bob) | Hammasi qo‘lingizda | Tiplar yo‘q, xatoni ishga tushganda bilasiz |
| **Query builder** — SQL’ni kod bilan yig‘ish | Kysely, Drizzle | SQL’ga yaqin, tiplar bor | Ba’zi ishlar qo‘lda |
| **ORM** | Prisma, TypeORM | Qulay, bog‘lanishlar va migratsiya tayyor | Murakkab so‘rovni baribir SQL’da yozasiz |

**Prisma qanday ishlaydi.** Jadvallar bitta faylda tasvirlanadi — `schema.prisma`. `prisma generate` undan tiplari bor tayyor kod yasaydi, `prisma migrate` esa bazani o‘zgartiradigan SQL yozadi. Shuning uchun kod va baza bir-biridan farq qilib qolmaydi.

## O‘rnatish va sozlash (Prisma 7)

Prisma 7 to‘liq TypeScript’da yozilgan va bazaga **adapter** orqali ulanadi (PostgreSQL uchun — `pg`).

```sh
npm install @prisma/client@7 @prisma/adapter-pg@7 dotenv
npm install -D prisma@7
npx prisma init --datasource-provider postgresql
```

::: warn `@7` ni tushirib qoldirmang
2026-yil 22-dekabrdan `npm install prisma` **8** ni o‘rnatadi, unda buyruqlar ham, so‘rovlar ham boshqacha: `prisma migrate dev` va `prisma generate` yo‘q. Bu bob 7 haqida: ko‘p loyihalar shunda va u yana 18 oy tuzatib boriladi. 8 haqida bob oxirida.
:::

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client"           // yangi generator (eski: prisma-client-js)
  output   = "../src/generated/prisma" // majburiy: client endi node_modules’da emas
}

datasource db {
  provider = "postgresql"              // url — prisma.config.ts da
}
```

```ts
// prisma.config.ts — loyiha ildizida
import 'dotenv/config'                 // Prisma 7 .env ni o‘zi o‘qimaydi
import { defineConfig, env } from 'prisma/config'

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'tsx prisma/seed.ts' },
  datasource: { url: env('DATABASE_URL') },
})
```

::: izoh
`provider = "prisma-client"` :: Qanday kod yasash kerakligi.
`"../src/generated/prisma"` :: Yasalgan kod qaysi papkaga tushishi. Yozish majburiy.
`import 'dotenv/config'` :: `.env` faylini o‘qiydi, Prisma 7 buni o‘zi qilmaydi.
`datasource: { url: env('DATABASE_URL') }` :: Bazaning manzili muhit o‘zgaruvchisidan olinadi.
:::

Kerak: Node.js 20.19+ (yaxshisi 22+), TypeScript 5.4+, `"type": "module"`. Prisma 6 dan o‘tayotgan bo‘lsangiz: `$use` o‘rniga Client Extensions, `generate` ni alohida ishga tushirish kerak.

::: api new PrismaClient({ adapter: new PrismaPg({ connectionString }) }) ¦ Prisma 7
Bazaga murojaat qiladigan asosiy obyekt. Unga adapter beriladi, ulanishlar soni ham shu yerda yoziladi.

```ts
// src/db/prisma.service.ts — NestJS
import { Injectable, OnModuleDestroy } from '@nestjs/common'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client.js'

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor() {
    super({
      adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL, max: 10 }),
      omit: { user: { passwordHash: true } },        // global: parol xeshi hech qachon tasodifan chiqmasin
    })
  }
  async onModuleDestroy() { await this.$disconnect() }
}
```

::: izoh
`extends PrismaClient` :: Servisning o‘zi Prisma obyekti bo‘ladi: `this.prisma.task…`.
`max: 10` :: Bir vaqtda 10 tagacha ulanish.
`omit: { user: { passwordHash: true } }` :: Parol xeshi hech qaysi so‘rovda tasodifan qaytmaydi.
`async onModuleDestroy()` :: Server to‘xtaganda ulanishlar yopiladi.
:::

**Muhim:** butun dasturda **bitta** nusxa bo‘lsin. Har so‘rovda `new PrismaClient()` qilsangiz, ulanishlar tez tugaydi.

**Tipik xato:** Prisma 7 ga o‘tgach, sertifikat xatosi (`P1010`). Tekshiruvni o‘chirib qo‘ymang (`rejectUnauthorized: false`), sertifikatni to‘g‘ri ko‘rsating (`NODE_EXTRA_CA_CERTS`).
:::

## Sxema: modellar va bog‘lanishlar

**Model** — bitta jadvalning tasviri. Har qatorda: maydon nomi, turi va qo‘shimcha belgilar (`@…`). Bu 2-bobdagi jadvallarning o‘zi:

```prisma
model Organization {
  id        String    @id @default(dbgenerated("uuidv7()")) @db.Uuid
  name      String
  slug      String    @unique
  createdAt DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  projects  Project[]
  members   Membership[]

  @@map("organizations")
}

model Project {
  id         String    @id @default(dbgenerated("uuidv7()")) @db.Uuid
  orgId      String    @map("org_id") @db.Uuid
  org        Organization @relation(fields: [orgId], references: [id], onDelete: Cascade)
  name       String
  archivedAt DateTime? @map("archived_at") @db.Timestamptz(6)
  tasks      Task[]

  @@unique([orgId, id])
  @@index([orgId])
  @@map("projects")
}

enum TaskStatus {
  todo
  in_progress
  done
}

model Task {
  id         String     @id @default(dbgenerated("uuidv7()")) @db.Uuid
  projectId  String     @map("project_id") @db.Uuid
  project    Project    @relation(fields: [projectId], references: [id], onDelete: Cascade)
  title      String     @db.VarChar(200)
  status     TaskStatus @default(todo)
  priority   Int        @default(2) @db.SmallInt
  assigneeId String?    @map("assignee_id") @db.Uuid
  assignee   User?      @relation(fields: [assigneeId], references: [id], onDelete: SetNull)
  dueDate    DateTime?  @map("due_date") @db.Date
  version    Int        @default(1)
  createdAt  DateTime   @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt  DateTime   @updatedAt @map("updated_at") @db.Timestamptz(6)
  labels     TaskLabel[]

  @@index([projectId, status, createdAt(sort: Desc)])
  @@index([assigneeId])
  @@map("tasks")
}

model TaskLabel {                    // aniq (explicit) oraliq model
  taskId  String @map("task_id") @db.Uuid
  labelId String @map("label_id") @db.Uuid
  task    Task   @relation(fields: [taskId], references: [id], onDelete: Cascade)
  label   Label  @relation(fields: [labelId], references: [id], onDelete: Cascade)

  @@id([taskId, labelId])
  @@index([labelId])
  @@map("task_labels")
}
```

| Belgi | Nima qiladi |
|---|---|
| `@id`, `@@id([a, b])` | Asosiy kalit, bir yoki bir nechta ustundan |
| `@default(…)` | Odatiy qiymat: `now()` — hozirgi vaqt, `dbgenerated("uuidv7()")` — baza yasaydi |
| `@unique`, `@@unique` | Takrorlanmasin |
| `@relation(fields, references, onDelete)` | Qaysi jadvalga bog‘langan va u o‘chsa nima bo‘ladi |
| `@map` / `@@map` | Kodda `projectId`, bazada `project_id` deb nomlash |
| `@db.Uuid`, `@db.Timestamptz(6)`, `@db.Date` | Bazadagi aniq turi |
| `@updatedAt` | Har o‘zgarishda vaqtni Prisma o‘zi yangilaydi |
| `@@index` | Indeks |
| `String?` | So‘roq belgisi — bo‘sh bo‘lishi mumkin |
| `Task[]` | “Bu loyihaning vazifalari”. Bazada bunday ustun yo‘q, faqat kodda qulaylik uchun |

Vazifa va belgi orasidagi jadvalni Prisma o‘zi ham yarata oladi, lekin unga ustun qo‘shib bo‘lmaydi. Shuning uchun TaskFlow’da `TaskLabel` alohida yozilgan.

::: warn Diqqat
**`DateTime` ga doim `@db.Timestamptz(6)` yozing.** Aks holda vaqt mintaqasiz saqlanadi va shaharlar orasida adashadi (1-bob).
:::

## So‘rovlar: CRUD va sahifalash

::: api prisma.task.findMany({ where, orderBy, take, cursor, skip, select | include | omit }) ¦ Prisma Client
Ro‘yxat olish — `SELECT` ning o‘zi. `where` — qaysilari, `orderBy` — tartib, `take` — nechta, `select` — qaysi maydonlar, `include` — bog‘langanlarini ham qo‘shish.

```ts
const tasks = await prisma.task.findMany({
  where: {
    projectId,
    status: { in: ['todo', 'in_progress'] },
    title: { contains: q, mode: 'insensitive' },       // ILIKE
    labels: { some: { label: { name: 'backend' } } },  // EXISTS
  },
  orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  take: 21,                                            // limit + 1 (keyingi sahifa bormi)
  ...(cursor && { cursor: { id: cursor }, skip: 1 }),  // keyset sahifalash
  select: { id: true, title: true, status: true, assignee: { select: { id: true, name: true } } },
})
```

::: izoh
`status: { in: ['todo', 'in_progress'] }` :: Holati shu ikkitadan biri.
`{ contains: q, mode: 'insensitive' }` :: Sarlavhada shu matn bor, katta-kichik harf farqsiz.
`labels: { some: {…` :: Kamida bitta belgisi “backend”.
`take: 21` :: 20 ta kerak, bittasi ortiqcha: yana sahifa bormi, shundan bilinadi.
`cursor: { id: cursor }, skip: 1` :: Oxirgi ko‘rilganidan keyingisidan davom etadi.
`assignee: { select: {…` :: Egasining faqat raqami va ismi.
= Natija tiplangan: `tasks[0].assignee?.name` deb yozsangiz, muharrir bunday maydon borligini biladi.
:::

Boshqalari: `findUnique` — `id` bo‘yicha bitta, `findFirst` — birinchi to‘g‘ri kelgani, `count` — soni, `groupBy` — guruhlab sanash.

**Tipik xato:** `include` ni o‘ylamay ishlatish: kerak bo‘lmagan minglab izoh ham keladi. Yana biri — sikl ichida `findUnique` (N+1, 4-bob); o‘rniga `findMany({ where: { id: { in: ids } } })`.
:::

::: api prisma.task.create · update · upsert · delete (… Many) ¦ Prisma Client
Yozish: `create` — qo‘shish, `update` — o‘zgartirish (topilmasa `P2025` xatosi), `upsert` — bor bo‘lsa yangilash, yo‘q bo‘lsa qo‘shish, `delete` — o‘chirish. `Many` qo‘shilsa — bir nechtasini birdan.

```ts
const task = await prisma.task.create({
  data: {
    title: dto.title,
    project: { connect: { id: projectId } },
    labels: { create: dto.labelIds.map(labelId => ({ label: { connect: { id: labelId } } })) },
  },
  select: { id: true, title: true, status: true },
})

// Optimistic locking: version mos kelsa yangilanadi
const { count } = await prisma.task.updateMany({
  where: { id, version },
  data: { title, version: { increment: 1 } },
})
if (count === 0) throw new ConflictException('Vazifa boshqa foydalanuvchi tomonidan o‘zgartirilgan')
```

::: izoh
`project: { connect: { id: projectId } }` :: Mavjud loyihaga bog‘laydi.
`labels: { create: dto.labelIds.map(…` :: Belgilarini ham shu yerning o‘zida qo‘shadi, hammasi bitta tranzaksiyada.
`updateMany({` :: Versiya ham to‘g‘ri kelganini o‘zgartiradi, nechta o‘zgarganini qaytaradi.
`if (count === 0)` :: 0 ta bo‘lsa — orada boshqa odam o‘zgartirgan (5-bob).
:::

**Tipik xato:** `data: req.body`. Odam `role` yoki `orgId` ni ham yuborishi mumkin. Faqat kerakli maydonlarni birma-bir yozing (2-tom 9-bob).
:::

Prisma’ning `upsert` i ba’zan ikki so‘rovga bo‘linadi va bir vaqtda kelganda `P2002` xatosini berishi mumkin. Muhim joyda qayta urinib ko‘ring yoki SQL yozing (3-bob).

::: sim n1 | Ro‘yxatni uzaytiring, bazani uzoqlashtiring: qachon sezila boshlaydi va `Promise.all` nega yechim emas?
:::

## Tranzaksiyalar

::: api prisma.$transaction(async tx => { … }, { isolationLevel, timeout }) ¦ Prisma Client
Ichidagi hamma ish bitta tranzaksiyada (5-bob): xato chiqsa, hammasi bekor bo‘ladi. Ichkarida `prisma` emas, **`tx`** ishlatiladi. Oddiy holat uchun ro‘yxat ham bersa bo‘ladi: `prisma.$transaction([q1, q2])`.

```ts
await prisma.$transaction(async tx => {
  const from = await tx.account.update({ where: { id: fromId }, data: { balance: { decrement: amount } } })
  if (from.balance.lt(0)) throw new BadRequestException('Mablag‘ yetarli emas')   // Decimal
  await tx.account.update({ where: { id: toId }, data: { balance: { increment: amount } } })
  await tx.outbox.create({ data: { type: 'transfer.done', payload: { fromId, toId, amount } } })
}, { isolationLevel: 'Serializable', timeout: 5_000 })
```

::: izoh
`balance: { decrement: amount }` :: Puldan ayirishni bazaning o‘zi qiladi.
`if (from.balance.lt(0)) throw…` :: Pul yetmasa, xato tashlaymiz va ayirish ham bekor bo‘ladi.
`await tx.outbox.create(` :: Xabar ham shu tranzaksiyada yoziladi.
`isolationLevel: 'Serializable', timeout: 5_000` :: Eng kuchli daraja, 5 soniyadan uzoq cho‘zilmasin.
:::

**Tipik xato:** ichkarida `tx` o‘rniga `prisma` yozish: u tranzaksiyaga kirmaydi.
:::

## Xom SQL va TypedSQL

Ba’zi so‘rovlarni Prisma’da yozib bo‘lmaydi: window funksiya, `LATERAL`, `SKIP LOCKED`. Unda SQL yoziladi:

::: api prisma.$queryRaw`…${qiymat}…` · $executeRaw · Prisma.sql / Prisma.join ¦ Prisma Client
SQL’ni o‘zingiz yozasiz. `${}` ichidagi qiymat matnga qo‘shilmaydi, **parametr** bo‘lib alohida ketadi — xavfsiz. `$queryRawUnsafe` esa qo‘shib yuboradi, uni ishlatmang.

```ts
const top = await prisma.$queryRaw<{ name: string; title: string }[]>`
  SELECT p.name, t.title
  FROM projects p
  CROSS JOIN LATERAL (
    SELECT title FROM tasks WHERE project_id = p.id AND status <> 'done'
    ORDER BY priority, id LIMIT ${perProject}
  ) t
  WHERE p.org_id = ${orgId}::uuid`
```

**Tipik xato:** ustun nomini `${}` bilan berish: u qiymat deb ketadi va ishlamaydi. Nomni tayyor ro‘yxatdan `Prisma.raw` bilan oling.
:::

**TypedSQL** — SQL’ni alohida `.sql` faylga yozasiz, `prisma generate --sql` esa natijasi va parametrlarining tiplarini o‘zi aniqlaydi. Kodda: `prisma.$queryRawTyped(topTasks(orgId, 3))`.

## Xatolar

Bazadagi xatoni Prisma o‘z kodi bilan beradi (`P` bilan boshlanadi):

| Kod | Nima bo‘ldi | Bazadagi kodi | API javobi |
|---|---|---|---|
| `P2002` | Bunday qiymat allaqachon bor (`meta.target` — qaysi maydon) | `23505` | `409 Conflict` |
| `P2003` | Bog‘langan qator yo‘q | `23503` | `422` yoki `409` |
| `P2025` | O‘zgartirmoqchi bo‘lgan qator topilmadi | — | `404` |
| `P2034` | Ikki tranzaksiya to‘qnashdi, qayta urinish kerak | `40001`, `40P01` | qayta urinish, keyin `409`/`503` |
| `P1001`, `P1017` | Bazaga ulanib bo‘lmadi yoki aloqa uzildi | — | `503` |

NestJS’da ularni bitta filterda HTTP javobga aylantiring (2-tom 6-bob), har servisda alohida ushlash shart emas.

## Client Extensions

Prisma obyektiga o‘z qoidangizni qo‘shish: masalan, “arxivlangan loyihalarni hech qachon ko‘rsatma”.

::: api prisma.$extends({ query | result | model | client }) ¦ Prisma Client
`query` — har so‘rovni yo‘lda o‘zgartirish, `result` — natijaga hisoblanadigan maydon qo‘shish, `model` — yangi metod. Natija — **yangi** obyekt, eskisi o‘zgarmaydi.

```ts
// Soft delete: o‘chirilganlar standart holatda ko‘rinmasin
export const db = prisma.$extends({
  query: {
    project: {
      async findMany({ args, query }) {
        args.where = { ...args.where, archivedAt: null }
        return query(args)
      },
    },
  },
  result: {
    task: {
      isOverdue: {
        needs: { dueDate: true, status: true },
        compute: t => t.status !== 'done' && !!t.dueDate && t.dueDate < new Date(),
      },
    },
  },
})
```

::: izoh
`args.where = { ...args.where, archivedAt: null }` :: Har `findMany` ga “arxivlanmagan” shartini qo‘shadi.
`needs: { dueDate: true, status: true }` :: Hisoblash uchun qaysi maydonlar kerak.
`compute: t => …` :: Yangi `isOverdue` maydoni: vazifa kechikkanmi.
:::

**Tipik xato:** tashkilot filtrini faqat shunga ishonib qoldirish. Bu yerda faqat `findMany` o‘zgargan; `findUnique`, `update` va SQL so‘rovlar ham bor. Bazada RLS ham bo‘lsin (5-bob).
:::

## Migratsiyalar

**Migratsiya** — baza tuzilishini o‘zgartiradigan SQL fayl. Ular repo’da tartib bilan saqlanadi va har kompyuterda, har serverda bir xil bajariladi. `schema.prisma` ni o‘zgartirasiz, faylni Prisma yozib beradi.

::: api prisma migrate dev · migrate deploy · migrate status · db push ¦ Prisma CLI
- `migrate dev --name add_labels` — **o‘z kompyuteringizda**: nima o‘zgarganini topib, SQL fayl yozadi va bajaradi. `--create-only` — faqat yozadi, bajarmaydi (tahrirlamoqchi bo‘lsangiz).
- `migrate deploy` — **serverda**: hali bajarilmagan fayllarni tartib bilan bajaradi, boshqa hech narsa qilmaydi.
- `migrate status` — qaysilari bajarilgan; `migrate resolve --applied <nom>` — qo‘lda bajarilganini belgilash.
- `db push` — faylsiz, to‘g‘ridan-to‘g‘ri o‘zgartirish: faqat sinov uchun.

```sh
npx prisma migrate dev --name add_task_labels --create-only   # SQL’ni ko‘rib chiqish/tahrirlash
npx prisma migrate dev                                         # qo‘llash
npx prisma generate                                            # client tiplari (Prisma 7 da alohida)
# CI → production:
npx prisma migrate deploy
```

**Serverda hech qachon** `migrate dev` yoki `db push` ishlatmang: ular ma’lumotni o‘chirishni taklif qilishi mumkin.

**Tipik xato:** bajarilgan migratsiya faylini tahrirlash. Boshqa serverlarda u eski holida bajarilgan, farq paydo bo‘ladi. Xato bo‘lsa, **yangi** migratsiya yozing.
:::

Prisma’da yozib bo‘lmaydigan narsalarni (partial indeks, `CHECK`, trigger, RLS) `--create-only` bilan yaratilgan faylga SQL qilib o‘zingiz qo‘shasiz. `CREATE INDEX CONCURRENTLY` esa **alohida faylda yolg‘iz** tursin, u tranzaksiya ichida ishlamaydi.

## To‘xtovsiz migratsiyalar: expand → contract

Yangi versiya chiqayotganda eski va yangi kod bir necha daqiqa **birga** ishlaydi. Shuning uchun bazadagi o‘zgarish eski kodni buzmasligi kerak. Ustun nomini almashtirish kabi xavfli o‘zgarish bir necha bosqichga bo‘linadi:

::: sim expand-contract | Avval bitta buyruq nima qilishini, keyin to‘rt bosqichni ko‘ring.
:::

| Bosqich | Bazada | Kodda |
|---|---|---|
| **1. Qo‘shish** (expand) | Yangi ustun paydo bo‘ladi, trigger ikkalasini teng ushlab turadi | Eski kod ishlayveradi |
| **2. To‘ldirish** (backfill) | Eski qatorlar bo‘lak-bo‘lak to‘ldiriladi | — |
| **3. Almashish** | — | Yangi kod yangi ustundan o‘qiydi |
| **4. Olib tashlash** (contract) | Bir necha kundan keyin eski ustun o‘chiriladi | Eski ustun haqida hech narsa qolmagan |

Yana: har migratsiyada `SET lock_timeout`; katta jadvalga indeks — `CONCURRENTLY`; `NOT NULL` va tashqi kalit — `NOT VALID`, keyin `VALIDATE` (2-bob). Ustunni bazadan o‘chirishdan oldin uni koddan olib tashlab, chiqaring.

## TaskFlow: `PrismaTasksRepository`

2-tomda servis `TasksRepository` degan talabga (interfeysga) tayangan edi va xotirada saqlardi. Endi o‘sha talabni Prisma bilan bajaradigan klass yozamiz. Servis va controller **o‘zgarmaydi**:

```ts
@Injectable()
export class PrismaTasksRepository implements TasksRepository {
  constructor(private readonly prisma: PrismaService) {}

  async list(orgId: string, q: ListTasksQuery): Promise<Page<TaskDto>> {
    const rows = await this.prisma.task.findMany({
      where: { project: { orgId }, status: q.status, assigneeId: q.assigneeId },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: q.limit + 1,
      ...(q.cursor && { cursor: { id: q.cursor }, skip: 1 }),
      select: TASK_SELECT,
    })
    const items = rows.slice(0, q.limit)
    return { items, nextCursor: rows.length > q.limit ? items.at(-1)!.id : null }
  }

  async update(orgId: string, id: string, version: number, patch: UpdateTask): Promise<TaskDto> {
    const { count } = await this.prisma.task.updateMany({
      where: { id, version, project: { orgId } },
      data: { ...pick(patch, ['title', 'status', 'priority', 'dueDate', 'assigneeId']), version: { increment: 1 } },
    })
    if (count === 0) {
      const exists = await this.prisma.task.count({ where: { id, project: { orgId } } })
      throw exists ? new VersionConflictError(id) : new TaskNotFoundError(id)
    }
    return this.prisma.task.findUniqueOrThrow({ where: { id }, select: TASK_SELECT })
  }
}
// tasks.module.ts: { provide: TASKS_REPO, useClass: PrismaTasksRepository }
```

::: izoh
`where: { project: { orgId },…` :: Faqat shu tashkilot loyihalaridagi vazifalar.
`take: q.limit + 1` :: Bittasi ortiqcha: keyingi sahifa bor-yo‘qligini bilish uchun.
`nextCursor: rows.length > q.limit ?…` :: Yana bor bo‘lsa, oxirgi vazifaning raqami, yo‘q bo‘lsa `null`.
`where: { id, version, project: { orgId } }` :: Uch shart: shu vazifa, shu versiya, shu tashkilot.
`throw exists ? new VersionConflictError(id)…` :: O‘zgarmadi: vazifa bor bo‘lsa — to‘qnashuv, yo‘q bo‘lsa — topilmadi.
`{ provide: TASKS_REPO, useClass: PrismaTasksRepository }` :: Bitta qator bilan xotira o‘rniga baza ulanadi.
:::

Buni haqiqiy PostgreSQL’da test qiling: bazani Docker’da ochib, `prisma migrate deploy` bajariladi, har fayldan oldin jadvallar tozalanadi. Shu qo‘llanma serverida ham aynan shunday.

::: rare
- **Prisma Studio** (`npx prisma studio`) — ma’lumotni brauzerda ko‘rish/tahrirlash (Prisma 7 da yangilangan).
- **`prisma format`, `prisma validate`** — sxemani formatlash va tekshirish (CI’da).
- **Views** (`view` bloki, preview) va **multiSchema** — bir nechta PostgreSQL sxemasi.
- **JSON maydonlar** — `Json` turi, `path` filtrlari; tipini `prisma-json-types-generator` bilan berish.
- **`relationLoadStrategy: 'join' | 'query'`** — bog‘lanishlarni bitta JOIN’li so‘rovda yoki alohida so‘rovlarda yuklash.
- **Prisma Postgres** — Prisma’ning boshqariladigan bazasi; standart Postgres protokoli bilan.
:::

## Muqobillar

| Vosita | Yaxshi tomoni | Kamchiligi | Qachon |
|---|---|---|---|
| **Prisma 7** | Qulay, sxemasi tushunarli, hujjati ko‘p | Murakkab so‘rov SQL’da | Ko‘p jamoalar |
| **Drizzle ORM** | SQL’ga yaqin, yengil, kod yasash shart emas | 1.0 hali chiqmagan | SQL’ni yaxshi biladigan jamoa; **shu qo‘llanma serveri ham** |
| **Kysely** | Tiplangan SQL | Migratsiya o‘zingizdan | Murakkab so‘rovlar, tayyor baza |
| **TypeORM 1.x / MikroORM 7** | Klasslar va dekoratorlar bilan | Ko‘p narsa yashirin ishlaydi | Java yoki C# dan kelganlar |
| **Prisma 8** (2026-12) | Kichik va tez, RLS va partial indeks ham sxemada | Endi chiqdi, yozilishi boshqacha, faqat PostgreSQL | Yangi loyihada sinab ko‘rish |

## Tipik xatolar

1. **Har so‘rovda yangi `PrismaClient`** — ulanishlar tugaydi.
2. **`DateTime` ga `Timestamptz` yozmaslik.**
3. **`data: req.body`** — odam ortiqcha maydon yuboradi.
4. **O‘ylamay `include`** — parol xeshi ham javobga tushadi.
5. **Sikl ichida so‘rov** — N+1.
6. **Tranzaksiyada `tx` o‘rniga `prisma`.**
7. **`$queryRawUnsafe` ga odam matni.**
8. **Serverda `migrate dev` yoki `db push`.**
9. **Bajarilgan migratsiyani tahrirlash.**
10. **Ustun nomini bitta buyruq bilan almashtirish.**

## Xavfsizlik

- **`omit` ni umumiy sozlang**: `passwordHash` hech qachon tasodifan qaytmasin.
- **SQL faqat `` $queryRaw`…` `` bilan**, `Unsafe` turlarini lint bilan taqiqlang.
- **Tashkilot filtri** hamma joyda, SQL so‘rovlarda ham; ustiga RLS.
- **Migratsiya alohida rol bilan** bajarilsin, dasturning roli jadvalni o‘zgartira olmasin.
- **`DATABASE_URL`** jurnal va xato matnida ko‘rinmasin.
- **Prisma xatosi** odamga emas, jurnalga; odamga — tushunarli matn.

::: new Prisma 2025–2026
- **Prisma 7** (2025-noyabr): to‘liq TypeScript’da, kod loyihangiz papkasiga yasaladi, `prisma.config.ts` va adapter majburiy; tezroq va kichikroq. Hozirgi barqaror versiya — **7.10**.
- **Prisma 8** (2026-yil 22-dekabr) — qaytadan yozilgan:
  - modellar `contract.prisma` da, `prisma contract emit` undan tiplarni yasaydi;
  - so‘rov zanjir ko‘rinishida: `User.where({ id: 1 }).include('posts')`;
  - migratsiya: `prisma migration plan` reja va uning o‘qiladigan ko‘rinishini (`ops.json`) yozadi, `prisma db migrate` faqat yetishmayotganini bajaradi;
  - PostgreSQL uchun tayyor, boshqa bazalar hali sinovda. Node 22.18+ kerak.
- **7 dan 8 ga:** ikkalasi bitta bazada yonma-yon ishlaydi, so‘rovlarni bittalab ko‘chirasiz. Eski buyruqlar `@prisma/prisma7@7` da: `prisma7 migrate dev`. Shoshilmang, 7 yana 18 oy tuzatib boriladi.
- **Prisma 6** — 2026-yil 19-noyabrdan **qo‘llab-quvvatlanmaydi**.
- **Prisma Accelerate** alohida xizmat sifatida 2026-yil 1-dekabrda to‘xtatildi.
:::

## Mashqlar

Prisma brauzerda ishlamaydi. Shuning uchun mashqlarning bir qismida sxema va kod yozib, javob bilan solishtirasiz, qolgani brauzerda tekshiriladi: Prisma xatolarini HTTP’ga aylantirish, `findMany` uchun shart yasash va migratsiya SQL’lari.

:::: ex o‘rta | Sxemani yozing
Vazifaga yoziladigan izohlar uchun Prisma’da `Comment` modelini yozing. Jadval nomi `comments`, ustunlar `snake_case`.

- `id` — uuid, bazaning o‘zi yaratadi: `uuidv7()`;
- `taskId` → `Task`: vazifa o‘chsa, izohlari ham o‘chadi;
- `authorId` → `User`: foydalanuvchi o‘chsa, izoh muallifsiz qoladi;
- `parentId` → `Comment`: bu qaysi izohga javob. Asosiy izoh o‘chsa, javoblar ham o‘chadi;
- `body` — matn, 5000 belgigacha;
- `createdAt` — `timestamptz`.

Vazifa va asosiy izoh bo‘yicha indeks qo‘ying.
::: ans
```prisma
model Comment {
  id        String    @id @default(dbgenerated("uuidv7()")) @db.Uuid
  taskId    String    @map("task_id") @db.Uuid
  task      Task      @relation(fields: [taskId], references: [id], onDelete: Cascade)
  authorId  String?   @map("author_id") @db.Uuid
  author    User?     @relation(fields: [authorId], references: [id], onDelete: SetNull)
  parentId  String?   @map("parent_id") @db.Uuid
  parent    Comment?  @relation("Replies", fields: [parentId], references: [id], onDelete: Cascade)
  replies   Comment[] @relation("Replies")
  body      String    @db.VarChar(5000)
  createdAt DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)

  @@index([taskId, createdAt])
  @@index([parentId])
  @@map("comments")
}
```
`SetNull` uchun maydon ixtiyoriy (`String?`) bo‘lishi shart. O‘zi-o‘ziga bog‘lanishda ikki tomonni bog‘lash uchun bog‘lanish nomi (`"Replies"`) kerak. `Task` va `User` modellariga ham `comments Comment[]` maydoni qo‘shiladi.
:::
::::

:::: ex oson | Qaysi SQL?
Quyidagi ikki so‘rov qanday natija shaklini qaytaradi va bazaga taxminan qanday SQL yuboradi? Qaysi biri API javobi uchun xavfsizroq?

```ts
const a = await prisma.user.findUnique({ where: { id }, include: { memberships: true } })
const b = await prisma.user.findUnique({ where: { id }, select: { id: true, name: true, memberships: { select: { orgId: true, role: true } } } })
```
::: ans
`a` — foydalanuvchining **hamma** ustunlari (global `omit` bo‘lmasa — `passwordHash` ham!) va hamma a’zolik ustunlari. `b` — faqat `id`, `name` va har a’zolikdan `orgId`, `role`. SQL: `users` dan `WHERE id = $1 LIMIT 1` va `memberships` dan `WHERE user_id IN (…)` (yoki `relationLoadStrategy: 'join'` da bitta `LATERAL`/JSON so‘rov); `a` da `SELECT` ro‘yxati to‘liq, `b` da — faqat tanlangan ustunlar. API uchun `b` — javob shakli aniq va sirlar chiqmaydi.
:::
::::

:::: ex o‘rta | Prisma xatolari → HTTP
Prisma xatolarini foydalanuvchiga tushunarli javobga aylantiradigan `mapPrismaError(e)` ni yozing. `e.code` ga qarab `{ status, title }` qaytaradi:

- `P2002` (takrorlangan qiymat) — `409`, `'Bunday qiymat allaqachon bor'`. `e.meta.target` ichida `email` bo‘lsa — `'Bu email band'`;
- `P2003` (bog‘langan yozuv yo‘q) — `422`, `'Bog‘langan yozuv topilmadi'`;
- `P2025` (topilmadi) — `404`, `'Topilmadi'`;
- `P2034` (ikki so‘rov to‘qnashdi) — `409`, `'Konflikt, qayta urinib ko‘ring'`;
- `P1001` yoki `P1017` (bazaga ulanib bo‘lmadi) — `503`, `'Baza vaqtincha ishlamayapti'`;
- boshqasi — `null`: uni umumiy ishlovchi 500 qilib qaytaradi.
::: ans
```js
function mapPrismaError(e) {
  switch (e && e.code) {
    case 'P2002': {
      const target = (e.meta && e.meta.target) || []
      return { status: 409, title: target.includes('email') ? 'Bu email band' : 'Bunday qiymat allaqachon bor' }
    }
    case 'P2003': return { status: 422, title: 'Bog‘langan yozuv topilmadi' }
    case 'P2025': return { status: 404, title: 'Topilmadi' }
    case 'P2034': return { status: 409, title: 'Konflikt, qayta urinib ko‘ring' }
    case 'P1001':
    case 'P1017': return { status: 503, title: 'Baza vaqtincha ishlamayapti' }
    default: return null
  }
}
```
:::
::::

:::: ex o‘rta | findMany argumentlari
Vazifalar ro‘yxati uchun Prisma’ning `findMany` funksiyasiga beriladigan obyektni yasang: `buildListArgs({ projectId, status, assigneeId, cursor, limit })`.

- `where` — `projectId` doim, qolgan filtrlar faqat berilsa;
- `orderBy: [{ createdAt: 'desc' }, { id: 'desc' }]` — yangilari birinchi;
- `take: limit + 1` — bittasi ortiqcha olinadi, keyingi sahifa bor-yo‘qligini bilish uchun. `limit` 1 dan 100 gacha, odatda 20;
- `cursor` berilsa — `cursor: { id }` va `skip: 1`;
- `select: { id: true, title: true, status: true }`.
::: ans
```js
function buildListArgs({ projectId, status, assigneeId, cursor, limit = 20 }) {
  const n = Math.min(100, Math.max(1, Number(limit) || 20))
  const where = { projectId }
  if (status !== undefined) where.status = status
  if (assigneeId !== undefined) where.assigneeId = assigneeId
  return {
    where,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: n + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    select: { id: true, title: true, status: true },
  }
}
```
Prisma’ning `cursor` i aynan shu qatordan boshlaydi — `skip: 1` uni o‘tkazib yuboradi. `createdAt` bir xil bo‘lsa tartib `id` bilan barqaror.
:::
::::

:::: ex qiyin | Injection’ni toping
Kod qidiruv endpoint’ida ishlatiladi. Muammoni toping va ikki xil to‘g‘ri variantni yozing.

```ts
const sort = req.query.sort ?? 'created_at'
const rows = await prisma.$queryRawUnsafe(
  `SELECT id, title FROM tasks WHERE title ILIKE '%${req.query.q}%' ORDER BY ${sort} LIMIT 20`)
```
::: ans
Ikkala `${}` ham foydalanuvchi matnini SQL’ga **to‘g‘ridan-to‘g‘ri** qo‘shadi: `q = "' OR 1=1 --"` yoki `sort = "(SELECT password_hash FROM users LIMIT 1)"` — injection. Qo‘shimcha: `%` va `_` wildcard’lari ekranlanmagan.

1) Tagged template + oq ro‘yxat:
```ts
const SORT = { created: Prisma.raw('created_at DESC'), due: Prisma.raw('due_date ASC NULLS LAST') }
const order = SORT[req.query.sort] ?? SORT.created
const pattern = '%' + String(req.query.q ?? '').replace(/[\\%_]/g, m => '\\' + m) + '%'
const rows = await prisma.$queryRaw`SELECT id, title FROM tasks WHERE title ILIKE ${pattern} ORDER BY ${order} LIMIT 20`
```
2) ORM API: `prisma.task.findMany({ where: { title: { contains: q, mode: 'insensitive' } }, orderBy: sort === 'due' ? { dueDate: 'asc' } : { createdAt: 'desc' }, take: 20, select: { id: true, title: true } })` — `contains` maxsus belgilarni o‘zi ekranlaydi.
:::
::::

:::: ex qiyin | Soft delete extension
`projects.archivedAt` bilan soft delete: `findMany`, `findFirst` va `count` arxivlanganlarni standart holatda **ko‘rsatmasin**, lekin chaqiruvchi `where.archivedAt` ni aniq bersa (masalan, arxiv sahifasi) — unga tegilmasin. `delete` esa o‘chirish o‘rniga `archivedAt = now` qo‘ysin. Client Extension yozing.
::: ans
```ts
export const db = prisma.$extends({
  query: {
    project: {
      async $allOperations({ operation, args, query }) {
        if (['findMany', 'findFirst', 'count'].includes(operation)) {
          const a = args as { where?: Prisma.ProjectWhereInput }
          if (!a.where || !('archivedAt' in a.where)) a.where = { ...a.where, archivedAt: null }
          return query(a)
        }
        if (operation === 'delete') {
          return prisma.project.update({ where: (args as Prisma.ProjectDeleteArgs).where, data: { archivedAt: new Date() } })
        }
        return query(args)
      },
    },
  },
})
```
`findUnique` ham bor — uni ham qamrash kerakmi, hal qiling (id bo‘yicha arxivlanganini ochish ba’zan kerak). `deleteMany`, `$queryRaw` va bog‘lanishlar orqali o‘qish (`org.projects`) extension’dan o‘tmasligi mumkin — testlar bilan tekshiring.
:::
::::

:::: ex qiyin | Expand: ustunni to‘xtovsiz qayta nomlash
`tasks.estimate` (soatlar) ustunining nomini `estimate_hours` ga o‘zgartirish kerak, sayt esa to‘xtamasligi shart. Eski va yangi kod bir muddat birga ishlaydi, shuning uchun avval ikkala ustun ham bo‘ladi. **1-bosqich** SQL’ini yozing:

1. Yangi ustunni qo‘shing.
2. Mavjud qiymatlarni ko‘chiring.
3. Trigger qo‘shing: eski kod `estimate` ga yozsa, `estimate_hours` ham yangilansin, yangi kod `estimate_hours` ga yozsa, `estimate` ham.

Eski ustun hali o‘chirilmaydi.
::: ans
```sql
ALTER TABLE tasks ADD COLUMN estimate_hours numeric(4,1);
UPDATE tasks SET estimate_hours = estimate;          -- katta jadvalda — bo‘laklab

CREATE FUNCTION tasks_sync_estimate() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.estimate_hours := COALESCE(NEW.estimate_hours, NEW.estimate);
    NEW.estimate       := COALESCE(NEW.estimate, NEW.estimate_hours);
  ELSIF NEW.estimate IS DISTINCT FROM OLD.estimate THEN
    NEW.estimate_hours := NEW.estimate;
  ELSIF NEW.estimate_hours IS DISTINCT FROM OLD.estimate_hours THEN
    NEW.estimate := NEW.estimate_hours;
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER tasks_sync_estimate
BEFORE INSERT OR UPDATE ON tasks
FOR EACH ROW EXECUTE FUNCTION tasks_sync_estimate();
```
Keyingi deploy’larda: kod `estimate_hours` ga o‘tadi → bir necha kundan keyin **contract**: `DROP TRIGGER`, `DROP FUNCTION`, `ALTER TABLE tasks DROP COLUMN estimate`.
:::
::::

:::: ex o‘rta | Prisma bilan bo‘lmaydigan migratsiya
Ba’zi narsani Prisma sxemasida yozib bo‘lmaydi, SQL’ni o‘zingiz yozasiz. `prisma migrate dev --create-only` bilan bo‘sh migratsiya yaratildi, uni to‘ldiring:

- `tasks` ga `CHECK (priority BETWEEN 1 AND 3)` qoidasini qo‘shing, nomi `tasks_priority_range`. Jadval katta, uzoq to‘xtab qolmasligi uchun ikki bosqichda: avval tekshirmasdan qo‘shish, keyin tekshirish;
- ochiq vazifalar uchun kichik indeks: `tasks_open_due (due_date) WHERE status <> 'done'`.
::: ans
```sql
ALTER TABLE tasks ADD CONSTRAINT tasks_priority_range CHECK (priority BETWEEN 1 AND 3) NOT VALID;
ALTER TABLE tasks VALIDATE CONSTRAINT tasks_priority_range;
CREATE INDEX tasks_open_due ON tasks (due_date) WHERE status <> 'done';
```
Production’da katta jadval uchun indeks — `CREATE INDEX CONCURRENTLY`, alohida migratsiyada yolg‘iz (tranzaksiyada ishlamaydi), `VALIDATE` ham alohida migratsiyada bo‘lsa, qulf qisqaroq bo‘ladi.
:::
::::

:::: ex qiyin | Bo‘laklab to‘ldirish
`tasks.org_id` yangi qo‘shilgan va hamma qatorda `NULL` (5 000 qator). `backfill_org(batch int)` **protsedurasini** yozing: har bo‘lakda `batch` tadan qatorni loyihaning `org_id` si bilan to‘ldirib `COMMIT` qilsin va `NULL` qolmaguncha davom etsin. Keyin uni 700 lik bo‘laklar bilan chaqiring.
::: ans
```sql
CREATE PROCEDURE backfill_org(batch int DEFAULT 1000) LANGUAGE plpgsql AS $$
DECLARE n int;
BEGIN
  LOOP
    UPDATE tasks t SET org_id = p.org_id
    FROM projects p
    WHERE p.id = t.project_id
      AND t.id IN (SELECT id FROM tasks WHERE org_id IS NULL LIMIT batch);
    GET DIAGNOSTICS n = ROW_COUNT;
    EXIT WHEN n = 0;
    COMMIT;                       -- har bo‘lak alohida tranzaksiya: qulflar qisqa, WAL bo‘lak-bo‘lak
  END LOOP;
END $$;

CALL backfill_org(700);
```
`DO` blokida `COMMIT` qilib bo‘lmaydi — protsedura kerak (va `CALL` tranzaksiya blokidan tashqarida). Production’da bo‘laklar orasiga pauza (`pg_sleep(0.1)`) qo‘yiladi — replikalar ulgursin.
:::
::::

:::: ex o‘rta | dev, deploy yoki push?
Uch vaziyat:

1. lokal kompyuterda sxemaga yangi model qo‘shdingiz
2. GitHub Actions production’ga deploy qilyapti
3. e2e testlar har ishga tushganda bo‘sh test bazasini tayyorlaydi

Har birida qaysi Prisma buyrug‘i va nega? CI’da migratsiya deploy jarayonining qaysi qismida bajariladi?
::: ans
1) `prisma migrate dev --name …` (kerak bo‘lsa avval `--create-only` va SQL’ni ko‘rib chiqish) + `prisma generate` — migratsiya faylini yozadi va PR’ga kiradi.
2) `prisma migrate deploy` — faqat mavjud migratsiyalarni qo‘llaydi, hech narsa yaratmaydi va so‘ramaydi. Yangi kod ishga tushishidan **oldin** alohida qadam/konteyner sifatida (shu qo‘llanmaning `compose.yaml` idagi `migrate` servisi kabi), migratsiyalar esa expand→contract qoidasi bilan eski kodga ham mos.
3) `prisma migrate deploy` (production bilan bir xil yo‘l — migratsiyalarning o‘zi ham test qilinadi) yoki tezlik uchun `prisma db push` — lekin u migratsiya fayllarini tekshirmaydi.
:::
::::

::: q
1. Xom SQL, query builder va ORM farqi; Prisma qaysi biri va uning modeli qanday?
   = **Xom SQL** — to‘liq nazorat, tiplar qo‘lda. **Query builder** (Kysely, Drizzle) — SQL’ga yaqin, tipli. **ORM** — obyekt ko‘rinishidagi API, bog‘lanishlar va migratsiyalar. Prisma — ORM: bitta `schema.prisma` fayldan tipli client ham, SQL migratsiyalar ham hosil bo‘ladi, shuning uchun tiplar va baza bir-biridan uzoqlashmaydi.
2. Prisma 7 da nima o‘zgardi: generator, `prisma.config.ts`, driver adapter, ESM?
   = - Generator `prisma-client`: kod `node_modules` ga emas, loyihangiz ichiga yaratiladi.
   - Rust dvigateli yo‘q, client TypeScript’da — bundle kichik, so‘rovlar tez.
   - Ulanish **driver adapter** orqali (`@prisma/adapter-pg`) — majburiy.
   - Baza manzili va CLI sozlamalari — `prisma.config.ts` da, sxemada emas; `.env` ni o‘zingiz yuklaysiz.
   - Paket ESM.
3. `select`, `include`, `omit` farqi; qaysi biri API uchun xavfsizroq va nega?
   = `select` — faqat aytilgan maydonlar; `include` — hamma maydon va ustiga bog‘langan yozuvlar; `omit` — hammasi, ko‘rsatilganidan tashqari. API uchun `select` xavfsizroq: jadvalga ertaga `password_hash` yoki ichki maydon qo‘shilsa, u javobga o‘z-o‘zidan chiqmaydi. `omit` esa zaxira himoya — global sozlamada.
4. Prisma’da keyset sahifalash va optimistic locking qanday yoziladi?
   = Keyset: `orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: 21, cursor: { id }, skip: 1` — 21-qator “yana bormi” degan savolga javob. Optimistic locking: `updateMany({ where: { id, version }, data: { title, version: { increment: 1 } } })` va `count === 0` bo‘lsa — boshqasi oldinroq o‘zgartirgan, `409`.
5. Interaktiv `$transaction` va batch shakli farqi; callback ichida nimaga e’tibor berasiz?
   = **Batch** (`$transaction([q1, q2])`) — bir-biriga bog‘liq bo‘lmagan, oldindan ma’lum so‘rovlar. **Interaktiv** (`$transaction(async tx => …)`) — birinchi natijaga qarab ikkinchisini hal qilish. Ichida faqat `tx` ishlating (`prisma` tranzaksiyadan tashqarida bajaradi), HTTP yoki email yubormang: qulflar ushlab turiladi va 5 soniyalik `timeout` tugaydi.
6. `$queryRaw` va `$queryRawUnsafe` farqi; TypedSQL nima beradi?
   = `` $queryRaw`… ${id}` `` — qiymat parametr sifatida ketadi, xavfsiz. `$queryRawUnsafe(matn)` — satrni o‘zingiz yig‘asiz, foydalanuvchi matni qo‘shilsa SQL injection. **TypedSQL** — so‘rov `.sql` faylda, `prisma generate --sql` esa uning parametr va natija tiplarini yaratadi: murakkab SQL ham tipli bo‘ladi.
7. Client Extensions bilan nimalarni qilasiz va ularning chegarasi qayerda?
   = So‘rovni ushlab o‘zgartirish (`query`: tenant filtri, log), hisoblanadigan maydon (`result`), modelga o‘z metodlaringiz (`model`), client metodlari (`client`). Chegarasi: `$extends` **yangi** client qaytaradi — eskisini ishlatgan kod filtrsiz qoladi; `$queryRaw` ga filtr qo‘shilmaydi. Shuning uchun tenant himoyasi ostida RLS ham bo‘lsin.
8. `migrate dev`, `migrate deploy`, `db push` qachon? Prisma sxemasida bo‘lmaydigan narsalar qanday migratsiya qilinadi?
   = `migrate dev` — lokalda: migratsiya faylini yaratib qo‘llaydi. `migrate deploy` — CI va production’da: faqat tayyor fayllarni ketma-ket bajaradi. `db push` — migratsiyasiz tez prototip; production’da emas. Partial indeks, `CHECK`, trigger, RLS kabi narsalar: `migrate dev --create-only` bilan faylni yaratib, SQL’ni qo‘lda yozasiz.
9. Expand → contract naqshini ustunni qayta nomlash misolida tushuntiring.
   = `estimate` → `estimate_hours`:

   1. **Expand** — yangi ustun qo‘shiladi, trigger ikkalasini moslab turadi; eski kod ishlayveradi.
   2. **Backfill** — eski qatorlar bo‘laklab ko‘chiriladi.
   3. Yangi kod chiqadi: yangisini o‘qiydi, ikkalasiga yozadi.
   4. **Contract** — bir necha kundan keyin trigger va eski ustun o‘chiriladi.

   Bitta `RENAME` esa deploy lahzasida eski nusxalarni yiqitadi.
:::

::: src
- [Prisma: Upgrade to Prisma ORM 7](https://www.prisma.io/docs/guides/upgrade-prisma-orm/v7)
- [Prisma: Announcing Prisma ORM 7](https://www.prisma.io/blog/announcing-prisma-orm-7-0-0)
- [Prisma: Release status (7, 8 RC)](https://www.prisma.io/docs/prisma-orm/release-status)
- [Prisma: Schema reference (v7)](https://www.prisma.io/docs/orm/v7/reference/prisma-schema-reference)
- [Prisma: Client Extensions](https://www.prisma.io/docs/orm/prisma-client/client-extensions)
- [Prisma: TypedSQL](https://www.prisma.io/docs/orm/prisma-client/using-raw-sql/typedsql)
- [Prisma ORM 8 (2026-12-23)](https://www.prisma.io/blog/prisma-orm-8)
- [Prisma: Is Prisma 8 ready for long-lived production apps?](https://www.prisma.io/blog/is-prisma-8-ready-for-long-lived-production-apps)
- [Drizzle ORM](https://orm.drizzle.team/)
:::
