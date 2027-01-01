---
num: 8
title: Navbatlar va fon vazifalari: BullMQ, pg-boss, outbox va idempotentlik
short: Navbatlar
en: Background jobs, retries, outbox and idempotent consumers
zone: teal
zonename: Kesh va navbat
roadmap: 11-hafta
time: 10–12 soat
versions: BullMQ 6.9 · pg-boss 12 · @nestjs/bullmq 12
lead: Odam “Eksport” tugmasini bosdi, tayyorlash 40 soniya oladi. Uni shuncha kuttirib bo‘lmaydi. Yechim — **navbat**: server ishni yozib qo‘yib, darhol “qabul qilindi” deydi, alohida dastur (**ishchi**) esa uni orqa fonda bajaradi va xato bo‘lsa, qayta urinadi. Bobda BullMQ bilan navbat qurish, qayta urinish qoidalari, ishning ikki marta bajarilib qolishi va xabarni yo‘qotmaslik (outbox) tushuntiriladi.
---

::: oddiy telefon / Siz / topshirasiz | konveyer / Navbat / kutib turadi | protsessor / Ishchi / bajaradi | hujjat / Natija / xabar keladi
Poyabzal ustasiga tuflini qoldirib, kvitansiya olasiz va ketasiz. U tayyor bo‘lguncha do‘konda o‘tirmaysiz. Saytda ham uzoq ish shunday topshiriladi: “qabul qildik” deb darhol javob, ish esa orqada bajariladi va o‘xshamasa qaytadan uriniladi.
- Uzoq ishni orqa fonga o‘tkazasiz
- Xatoda qayta urinishni sozlaysiz
- Ish ikki marta bajarilib qolishidan saqlanasiz
:::

## Nega fon vazifalari

Javob tez kelishi kerak bo‘lgan so‘rov ichida sekin ish bajarmang. So‘rov navbatga kichik yozuv (**job** — vazifa) qo‘yadi va `202 Accepted` qaytaradi, qolganini ishchi qiladi.

| Ish | Qayerda | Nega |
|---|---|---|
| Vazifani saqlash, ruxsatni tekshirish | So‘rovning o‘zida | Javob darhol kerak |
| Email, bildirishnoma | Navbatda | Pochta sekin va ba’zan ishlamaydi |
| CSV yoki PDF tayyorlash | Navbatda, foizini ko‘rsatib | Uzoq davom etadi |
| Telegram yoki Slack’ka xabar | Navbatda | Begona xizmat, xato berishi mumkin |
| AI xulosasi (4-tom) | Navbatda | Sekin va qimmat |
| Har kecha tozalash, hisobot | Vaqt bo‘yicha vazifa | Bir marta bajarilsin |

Yana foydasi: birdan 1000 ta so‘rov kelsa, ishchi ularni o‘z tezligida bajaradi; pochta ishlamasa ham, sayt ishlayveradi; ishchilarni alohida ko‘paytirsa bo‘ladi.

**Eng muhim gap.** Navbat ishni **kamida bir marta** bajaradi. Ishchi ishni qilib, “bajardim” deb yozishga ulgurmay o‘chsa, vazifa yana beriladi. Demak, har vazifa **takrorlansa ham zarar qilmaydigan** (idempotent) bo‘lishi kerak.

## Tushunchalar va vazifa hayoti

Navbat — pochta bo‘limiga o‘xshaydi: kimdir xat topshiradi, xat kutib turadi, kimdir olib borib beradi. Har ishtirokchining o‘z nomi bor:

::: sim vazifa-hayoti | Muvaffaqiyat, qayta urinish va yarim yo‘lda o‘chgan ishchi.
:::

- **Producer** — vazifa qo‘shuvchi, odatda API.
- **Queue** — navbat, nomi bor: `emails`, `exports`. Redis yoki PostgreSQL’da saqlanadi.
- **Worker** — ishchi: navbatdan olib, bajaradigan dastur.
- **Job** — vazifa: nomi, ma’lumoti (faqat JSON), nechta urinish, natijasi yoki xatosi.
- **Holatlar:** `waiting` — navbatda → `active` — bajarilyapti → `completed` — tayyor yoki `failed` — bo‘lmadi. `delayed` — belgilangan vaqtini kutib turibdi.
- **Stalled** — ishchi olib, keyin javob bermay qo‘ygan vazifa. U boshqasiga beriladi.

## Vosita tanlash

Navbatni noldan yozmaydi, tayyor kutubxona oladi. Asosiy savol — navbat qayerda saqlansin: alohida Redis’dami yoki allaqachon bor PostgreSQL’dami?

| | **BullMQ + Redis** | **BullMQ 6 + PostgreSQL** | **pg-boss 12** |
|---|---|---|---|
| Qayerda saqlanadi | Redis | O‘zingizning PostgreSQL | O‘zingizning PostgreSQL |
| Tezligi | Eng tez | 1,5–2 marta sekinroq | O‘rtacha, ko‘pchilikka yetadi |
| Bazaga yozish bilan bitta tranzaksiyada qo‘shish | Yo‘q | Yo‘q | **Ha** |
| Imkoniyatlari | Eng ko‘p | Xuddi shunday | Asosiylari bor |
| NestJS | `@nestjs/bullmq` | `@nestjs/bullmq` (`backendFactory`) | Qo‘lda ulanadi |

**TaskFlow’da** Redis kesh uchun baribir bor, shuning uchun **BullMQ + Redis**. Redis’siz kichik loyihada pg-boss qulay: vazifani bazadagi o‘zgarish bilan birga yozadi.

## BullMQ: producer

::: api new Queue(name, { connection, defaultJobOptions }) ¦ bullmq 6
Navbatni ochadi. Nomi bir xil bo‘lsa, boshqa serverdagi `Worker` ham shu navbatni ko‘radi. `ioredis` paketini alohida o‘rnatish kerak.

```ts
import { Queue } from 'bullmq'

export const emailQueue = new Queue('emails', {
  connection: { host: 'redis', port: 6379 },
  defaultJobOptions: {
    attempts: 5,
    backoff: { type: 'exponential', delay: 1000 },     // 1 s, 2 s, 4 s, 8 s
    removeOnComplete: { count: 1000 },                 // oxirgi 1000 tasi qoladi
    removeOnFail: { age: 7 * 24 * 3600 },              // xatolar — 7 kun
  },
})
```

::: izoh
`attempts: 5` :: Xato bo‘lsa, jami 5 marta urinadi.
`backoff: { type: 'exponential', delay: 1000 }` :: Urinishlar orasida 1, 2, 4, 8 soniya kutadi.
`removeOnComplete: { count: 1000 }` :: Bajarilganlardan oxirgi 1000 tasi qoladi, qolgani o‘chadi. Usiz xotira to‘lib ketadi.
`removeOnFail: { age: 7 * 24 * 3600 }` :: Bo‘lmaganlari 7 kun saqlanadi, sababini ko‘rish uchun.
:::

**Tipik xato:** navbat nomida ikki nuqta (`:`) ishlatish — BullMQ ruxsat bermaydi.
:::

::: api queue.add(name, data, opts?) ¦ bullmq 6
Navbatga vazifa qo‘shadi. Sozlamalari: `attempts` — nechta urinish, `delay` — qancha kutib boshlash, `priority` — muhimligi (1 — eng yuqori), `jobId` — o‘z raqamingiz, `deduplication` — takrorini qo‘shmaslik.

```ts
// taklif emaili: bitta foydalanuvchiga bitta — qayta bosilsa ham
await emailQueue.add('invite', { inviteId: invite.id, to: invite.email }, { jobId: `invite-${invite.id}` })

// eksport: tashkilot uchun bitta kutilayotgan eksport, pullik tarifga ustuvorlik
await exportQueue.add('csv', { orgId, projectId }, {
  deduplication: { id: `export-${orgId}` },
  priority: org.plan === 'pro' ? 1 : 10,
})
```

::: izoh
`{ inviteId: invite.id, to: invite.email }` :: Butun taklif emas, faqat raqami va manzil. Qolganini ishchi bazadan o‘qiydi.
``{ jobId: `invite-${invite.id}` }`` :: Tugma ikki marta bosilsa ham, shu raqamli vazifa bitta bo‘ladi.
``deduplication: { id: `export-${orgId}` }`` :: Tashkilotning eksporti tayyor bo‘lguncha ikkinchisi qo‘shilmaydi.
`priority: org.plan === 'pro' ? 1 : 10` :: Pullik tarifdagilar oldinroq.
:::

**Farqi:** `jobId` — shu raqamli vazifa **saqlanib turgan** bo‘lsa (tugagan bo‘lsa ham), yangisi qo‘shilmaydi. `deduplication` — faqat oldingisi **tugaguncha**.

**Tipik xato:** `jobId` ga oddiy son berish (`42`) — xato chiqadi, `invite-42` deb yozing. Vazifa ichiga katta fayl ham solmang.
:::

## BullMQ: worker

::: api new Worker(name, processor, { connection, concurrency, limiter }) ¦ bullmq 6
Navbatdan olib bajaradigan ishchi. Ikkinchi argument — ishning o‘zi: natija qaytarsa, tayyor; xato tashlasa, qayta uriniladi. `concurrency` — bir vaqtda nechta, `limiter` — soniyada nechta.

```ts
import { Worker, UnrecoverableError } from 'bullmq'

const worker = new Worker('emails', async job => {
  const invite = await invites.findById(job.data.inviteId)
  if (!invite) throw new UnrecoverableError('Taklif o‘chirilgan')   // qayta urinish befoyda
  if (invite.sentAt) return { skipped: true }                       // takroriy bajarilish — idempotent
  const { messageId } = await mailer.send(invite.email, 'TaskFlow’ga taklif', render(invite))
  await invites.markSent(invite.id, messageId)
  return { messageId }
}, { connection, concurrency: 10, limiter: { max: 50, duration: 1000 } })

worker.on('failed', (job, err) => logger.warn({ jobId: job?.id, attempt: job?.attemptsMade, err }, 'email xatosi'))
worker.on('error', err => logger.error({ err }, 'worker xatosi'))
```

::: izoh
`await invites.findById(job.data.inviteId)` :: Raqami bo‘yicha eng yangi ma’lumotni bazadan oladi.
`throw new UnrecoverableError('Taklif o‘chirilgan')` :: Doimiy xato: qayta urinishdan foyda yo‘q, darhol to‘xtaydi.
`if (invite.sentAt) return { skipped: true }` :: Oldin yuborilgan bo‘lsa, ikkinchi marta yubormaydi.
`await invites.markSent(…` :: “Yuborildi” deb belgilab qo‘yadi.
`limiter: { max: 50, duration: 1000 }` :: Soniyada 50 tadan oshmasin, pochta xizmati bloklab qo‘ymasligi uchun.
`worker.on('failed',…` :: Har xato jurnalga yoziladi.
:::

**Tipik xato:** og‘ir hisobni (katta PDF, rasm) shu yerning o‘zida qilish. Ishchi qotib qoladi, tizim uni “o‘chgan” deb o‘ylab, vazifani **ikkinchi marta** boshlatadi. Uni alohida oqimda bajaring.
:::

::: api job.updateProgress(n) · QueueEvents · job.waitUntilFinished(events) ¦ bullmq 6
Uzoq ishning foizini bildirish. Ishchi `updateProgress(45)` deydi, API vazifani raqami bo‘yicha topib, foizini saytga beradi.

```ts
// worker
for (const [i, chunk] of chunks.entries()) {
  await writeChunk(chunk)
  await job.updateProgress(Math.round(((i + 1) / chunks.length) * 100))
}
// API: GET /api/exports/:jobId
const job = await exportQueue.getJob(id)
return { state: await job.getState(), progress: job.progress, url: job.returnvalue?.url }
```
:::

### Rejalashtirilgan vazifalar

`@nestjs/schedule` ning `@Cron()` i **har serverda** ishlaydi: 3 ta server bo‘lsa, hisobot 3 marta yuboriladi. Navbatning o‘z jadvali buni hal qiladi: vazifa bitta qo‘shiladi va bitta ishchi bajaradi:

```ts
// ilova ishga tushganda (har nusxa chaqirsa ham — bitta scheduler, “upsert”)
await maintenanceQueue.upsertJobScheduler(
  'cleanup-sessions',
  { pattern: '0 0 3 * * *', tz: 'Asia/Tashkent' },          // har kuni 03:00 (soniya maydoni bilan)
  { name: 'cleanup-sessions', data: { olderThanDays: 30 }, opts: { removeOnComplete: true } },
)
```

`upsert` — “bor bo‘lsa yangila”: har server chaqirsa ham, jadval bitta bo‘lib qoladi. BullMQ 6 da eski `repeat` sozlamasi olib tashlangan, faqat shu usul bor.

## NestJS bilan

Ikki qism bor: API vazifani navbatga **qo‘shadi**, ishchi uni navbatdan **olib bajaradi**. Quyidagi kodda ikkalasi ham ko‘rinadi.

```ts
// app.module.ts
@Module({
  imports: [
    BullModule.forRoot({ connection: { url: env.REDIS_URL } }),
    BullModule.registerQueue({ name: 'emails' }, { name: 'exports' }),
  ],
})
export class AppModule {}

// invites.service.ts — producer
@Injectable()
export class InvitesService {
  constructor(@InjectQueue('emails') private readonly emails: Queue) {}
  async invite(dto: InviteDto) {
    const invite = await this.repo.create(dto)
    await this.emails.add('invite', { inviteId: invite.id }, { jobId: `invite-${invite.id}` })
    return invite
  }
}

// emails.processor.ts — worker
@Processor('emails', { concurrency: 10 })
export class EmailsProcessor extends WorkerHost {
  async process(job: Job<{ inviteId: string }>) {
    switch (job.name) {
      case 'invite': return this.sendInvite(job.data.inviteId)
      default: throw new UnrecoverableError(`Noma’lum vazifa: ${job.name}`)
    }
  }
  @OnWorkerEvent('failed')
  onFailed(job: Job, err: Error) { this.logger.warn({ jobId: job.id, err }, 'email xatosi') }
}
```

::: izoh
`BullModule.registerQueue({ name: 'emails' },…` :: Qanday navbatlar borligini aytadi.
`@InjectQueue('emails')` :: Servisga navbatni beradi, u vazifa qo‘shadi.
`@Processor('emails', { concurrency: 10 })` :: Bu klass — `emails` navbatining ishchisi.
`switch (job.name)` :: Bitta navbatda har xil vazifa bo‘lsa, nomiga qarab bajaradi.
:::

**Ishchini alohida dastur qilib ishga tushiring.** Kod bitta, lekin kirish joyi ikkita: `main.ts` — sayt uchun, `main.worker.ts` — ishchi uchun (HTTP’siz). Shunda og‘ir eksport saytni sekinlashtirmaydi va ishchilarni alohida ko‘paytirsa bo‘ladi (9-bob). PostgreSQL bilan: `BullModule.forRoot({ connection: env.DATABASE_URL, backendFactory: createPostgresBackend })`.

## Qayta urinish va backoff

Xato ikki xil bo‘ladi. **Vaqtinchalik** — aloqa uzildi, `503`, `429`: qayta urinsa, o‘tishi mumkin. **Doimiy** — manzil noto‘g‘ri, obyekt o‘chirilgan: 100 marta urinsangiz ham bir xil. Birinchisiga oddiy xato, ikkinchisiga `UnrecoverableError` tashlang.

**Backoff** — urinishlar orasida kutish. Har safar ikki baravar uzoqroq (**exponential**). **Jitter** — kutishga tasodifiy vaqt qo‘shish: 1000 ta vazifa birdan xato bergan bo‘lsa, hammasi birdan qaytib kelib, xizmatni yana yiqitmasin.

| Urinish | Doim 5 soniya | Ortib boradi | Ortib boradi + tasodifiy |
|---|---|---|---|
| 2 | 5 s | 1 s | 0–1 s |
| 3 | 5 s | 2 s | 0–2 s |
| 5 | 5 s | 8 s | 0–8 s |
| 8 | 5 s | 64 s | 0–64 s |

Xizmat `Retry-After` yuborsa, o‘sha vaqtni kuting. **Nechta urinish:** email — 5–8, to‘lov xabari — 10 va undan ko‘p (bir necha kun), AI — 2–3.

### Yakuniy xato va DLQ

Hamma urinish tugadi. Vazifa yo‘qolmasin: uni ko‘rib, sababini tuzatib, qayta yuborish kerak. Bunday vazifalar ro‘yxati **DLQ** (dead letter queue) deyiladi. BullMQ’da bu `failed` holati, `job.retry()` bilan qaytariladi. **Kuzating:** `failed` ko‘payyaptimi va navbatda eng uzoq kutayotgan vazifa necha daqiqadan beri turibdi (12-bob).

## Idempotentlik

**Idempotent** — ikki marta bajarilsa ham, natija bir marta bajarilgandagidek. Vazifa takrorlanishi **odatiy hol**: ishchi xatni yubordi, lekin belgilashdan oldin o‘chib qoldi. Himoya uch joyda:

1. **Qo‘shishda:** bitta voqeaga bitta vazifa (`jobId`).
2. **Bajarishda:** avval tekshirish (`if (invite.sentAt) return`); “bittaga oshir” emas, “holatini shunday qil” deb yozish.
3. **Jadval bilan:** bajarilgan xabarlarning raqami `processed_messages` jadvaliga **shu o‘zgarish bilan bitta tranzaksiyada** yoziladi. Ikkinchi marta kelsa, baza takrorni yozmaydi va ish qilinmaydi.

To‘lov kabi tashqi xizmatlarga **idempotency key** yuboring (`Idempotency-Key: job-…`): ular takrorini yangi to‘lov deb hisoblamaydi. Xatni butunlay takrorlanmaydigan qilib bo‘lmaydi, kamdan-kam ikkita kelsa mayli, yo‘qolishi esa yomon.

## Transactional outbox

::: sim outbox | Yo‘qolgan xat, outbox va qayta urinishlar.
:::

**Muammo.** “Bazaga yozish” va “navbatga qo‘yish” — ikki alohida tizim. Bazaga yozildi, navbatga qo‘yishda Redis ishlamadi — xabar yo‘qoldi. Teskari tartibda esa yo‘q vazifa haqida xabar ketadi.

**Yechim.** Xabar navbatga emas, **shu tranzaksiyaning o‘zida** bazadagi `outbox` jadvaliga yoziladi. Alohida jarayon (**relay**) undan yuborilmaganlarini olib, navbatga qo‘yadi va belgilaydi. U o‘chib qolsa, keyin davom etadi:

```sql
CREATE TABLE outbox (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  event_type   text  NOT NULL,              -- 'task.created'
  payload      jsonb NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz,
  attempts     int NOT NULL DEFAULT 0,
  last_error   text
);
CREATE INDEX outbox_unpublished ON outbox (id) WHERE published_at IS NULL;
```

```ts
// so‘rov ichida — bitta tranzaksiya
await prisma.$transaction(async tx => {
  const task = await tx.task.create({ data })
  await tx.outbox.create({ data: { eventType: 'task.created', payload: { taskId: task.id, orgId } } })
})

// relay (worker jarayonida, har soniya yoki LISTEN/NOTIFY bilan)
const rows = await tx.$queryRaw`SELECT * FROM outbox WHERE published_at IS NULL
                                ORDER BY id LIMIT 100 FOR UPDATE SKIP LOCKED`
for (const r of rows) {
  await eventsQueue.add(r.eventType, r.payload, { jobId: `outbox-${r.id}` })   // takror bo‘lsa ham bitta job
  await tx.outbox.update({ where: { id: r.id }, data: { publishedAt: new Date() } })
}
```

::: izoh
`await tx.outbox.create(` :: Vazifa bilan bitta tranzaksiyada: yo ikkalasi yoziladi, yo hech biri.
`WHERE published_at IS NULL` :: Hali yuborilmaganlar.
`FOR UPDATE SKIP LOCKED` :: Ikkita relay bo‘lsa, bir-birinikini olmaydi (5-bob).
``{ jobId: `outbox-${r.id}` }`` :: Ikki marta yuborilsa ham, navbatda bitta vazifa bo‘ladi.
:::

**Qisqaroq yo‘l — pg-boss.** Uning navbati PostgreSQL’ning o‘zida, shuning uchun vazifani to‘g‘ridan-to‘g‘ri shu tranzaksiyada qo‘shsa bo‘ladi, outbox kerak emas:

```ts
import { PgBoss, fromPrisma } from 'pg-boss'

await prisma.$transaction(async tx => {
  const task = await tx.task.create({ data })
  await boss.send('task-created', { taskId: task.id }, { db: fromPrisma(tx) })   // COMMIT bo‘lsa — vazifa ham
})
```

**Qachon outbox kerak:** xabar yo‘qolishi mumkin bo‘lmasa (to‘lov, tashqi tizimlar). Oddiy bildirishnomaga `COMMIT` dan keyin `queue.add` yetadi.

## Worker’lar production’da

**Worker** (ishchi) — navbatdagi vazifalarni bajaradigan alohida dastur. Foydalanuvchi uni ko‘rmaydi, shuning uchun o‘chib qolsa ham hech kim sezmaydi. Quyidagilar shuning oldini oladi.

- **To‘g‘ri to‘xtash.** Yangi versiya chiqayotganda server ishchiga “to‘xta” deydi (`SIGTERM`). `await worker.close()` yangi vazifa olmaydi va boshlaganini tugatadi. Docker’da kutish vaqti (`stop_grace_period`) eng uzun vazifadan katta bo‘lsin.
- **Qotib qolgan vazifa.** Ishchi 30 soniya xabar bermasa, vazifa boshqasiga beriladi. Sababi ko‘pincha og‘ir hisob.
- **Kutish chegarasi.** Tashqi so‘rovlarga `AbortSignal.timeout(10_000)`.
- **Redis sozlamasi.** `maxmemory-policy noeviction` — xotira to‘lsa ham vazifalar o‘chmasin; `ioredis` da `maxRetriesPerRequest: null`.
- **Tugaganlarini o‘chirish.** `removeOnComplete`, `removeOnFail`.
- **Kuzatish.** Navbatda nechta turibdi, eng eskisi necha daqiqa kutyapti, nechta xato (12-bob). Oynada ko‘rish uchun Bull Board, faqat admin uchun.
- **Ko‘paytirish.** Ishchilar soni × `concurrency` = bir vaqtdagi vazifalar. Baza ulanishlari ham shunga yetsin.

::: rare
- **Flow’lar** (`FlowProducer`) — ota-bola vazifalar: bolalar tugagach ota bajariladi (masalan, 10 ta bo‘lak eksport → birlashtirish). [Hujjat](https://docs.bullmq.io/guide/flows)
- **Sandboxed processor** — processor alohida jarayon/worker thread’da (fayl yo‘li bilan), CPU-og‘ir ishlar uchun.
- **Guruhlar va batch’lar** — BullMQ Pro (tijoriy): tenant bo‘yicha adolatli taqsimlash.
- **BullMQ Relay** (6.4, eksperimental) — jarayonlar orasida mavzu bo‘yicha xabarlar (progress, kesh invalidatsiyasi) navbat ombori orqali.
- **pg-boss policy’lari:** `singleton`, `stately`, `exclusive`, `key_strict_fifo` — navbat darajasida takrorlarni va tartibni boshqarish.
- **Temporal / Restate / Inngest** — uzoq, ko‘p bosqichli **workflow**’lar (kunlar davom etadigan jarayonlar, kompensatsiyalar, saga).
- **CDC (Debezium)** — outbox relay o‘rniga WAL’dan o‘qib Kafka’ga uzatish.
:::

## Muqobillar

| Vosita | Qachon |
|---|---|
| **BullMQ + Redis** | Node.js’da birinchi tanlov |
| **BullMQ + PostgreSQL** (6.0+) | Redis’siz, lekin BullMQ qulayliklari kerak |
| **pg-boss** | PostgreSQL ichida, tranzaksiyada qo‘shish |
| **Graphile Worker** | PostgreSQL, juda tez boshlanadi |
| **RabbitMQ, NATS JetStream** | Ko‘p xizmat o‘zaro xabar almashsa |
| **Kafka / Redpanda** | Juda katta voqealar oqimi |
| **AWS SQS, Google Cloud Tasks** | Tayyor bulut xizmati |
| **Temporal, Inngest** | Kunlab davom etadigan ko‘p bosqichli jarayonlar |

## Tipik xatolar

1. **Sekin ishni so‘rov ichida qilish.**
2. **Takrorga tayyor emas** — ikkita xat, ikkita to‘lov.
3. **Bazaga yozib, keyin navbatga qo‘yish** — orada xabar yo‘qoladi.
4. **Vazifa ichida butun obyekt** — eskirib qoladi; raqamini yuboring.
5. **Doimiy xatoni qayta urish.**
6. **Hamma bir vaqtda qayta uradi** — jitter qo‘shing.
7. **`removeOnComplete` yo‘q** — xotira to‘ladi.
8. **Ishchi birdan o‘chiriladi** — yarim qolgan ishlar.
9. **`@Cron()` bir necha serverda.**
10. **Redis’da `allkeys-lru`** — vazifalar jimgina o‘chib ketadi.

## Xavfsizlik

- **Vazifadagi ma’lumotga ishonmang:** ishchi uni Zod bilan tekshirsin va ruxsatni **qaytadan** ko‘rsin: orada odam o‘chirilgan bo‘lishi mumkin.
- **Parol, token, karta raqami** vazifa ichida bo‘lmasin: Redis’da va jurnalda ko‘rinib qoladi.
- **Tashkilot (`orgId`)** vazifada yozilsin va ishchi shu tashkilot nomidan ishlasin (5-bob).
- **Navbat oynasi** faqat admin uchun: undan vazifani o‘chirsa bo‘ladi.
- **Foydalanuvchi bergan havolaga** xabar yuborishda ichki manzillarni bloklang (SSRF, 2-tom 10-bob).
- **Bitta tashkilot** minglab vazifa bilan hammani kuttirib qo‘ymasin.

::: new BullMQ, pg-boss va NestJS 2025–2026
- **BullMQ 6.0** (2026-iyul): Redis o‘rniga **PostgreSQL** ham bo‘ladi; `ioredis` alohida o‘rnatiladi; eski `repeat` o‘rniga `upsertJobScheduler`; `debounce` o‘rniga `deduplication`. Hozirgi versiya — **6.9**.
- **@nestjs/bullmq 12** (2026-avgust): NestJS 12 va BullMQ 6.
- **pg-boss 12** (hozir 12.43): Node 22.12+, faqat ESM; Prisma, Drizzle va Kysely tranzaksiyasida vazifa qo‘shish; tayyor oyna (`@pg-boss/dashboard`).
- **Redis 8.6** — Streams’da takrorni o‘zi aniqlaydi (7-bob).
:::

## Mashqlar

Sahifada **o‘quv BullMQ** bor: `import { Queue, Worker, UnrecoverableError } from 'bullmq'`. Buyruqlari haqiqiysidagidek, lekin navbat xotirada, Redis kerak emas. Testlar vaqtni oldinga surib, qayta urinishlarni tekshiradi. Outbox mashqlarida haqiqiy PostgreSQL ishlaydi (`db.query`, `db.transaction`).

:::: ex oson | Taklif emaili navbatga
`enqueueInvite(invite)` yozing: `emails` navbatiga `invite` nomli vazifa, `data` — faqat `{ inviteId }`, `attempts: 5`, exponential backoff 1000 ms bilan, `jobId` — `invite-{id}` (ikki marta chaqirilsa ham bitta vazifa). Natija — `Job`.
::: ans
```js
const emails = new Queue('emails', { connection })
async function enqueueInvite(invite) {
  return emails.add('invite', { inviteId: invite.id }, {
    jobId: `invite-${invite.id}`,
    attempts: 5,
    backoff: { type: 'exponential', delay: 1000 },
  })
}
```
`data` ga email va matn emas, id yoziladi — worker taklifni bazadan o‘qiydi (o‘chirilgan yoki allaqachon yuborilgan bo‘lsa — biladi). `jobId` da `:` va sof son bo‘lmasin.
:::
::::

:::: ex o‘rta | Email worker
Taklif xatlarini fonda yuboradigan `startEmailWorker()` ni yozing: `emails` navbati uchun `Worker`, bir vaqtda 5 ta ish (`concurrency: 5`). Har ish uchun:

- taklifni oling: `invites.get(job.data.inviteId)`. Yo‘q bo‘lsa — `UnrecoverableError`: qayta urinishdan foyda yo‘q;
- `sentAt` bor, ya’ni oldin yuborilgan — `{ skipped: true }`;
- aks holda `mailer.send(email)`. Ba’zan xato beradi, navbat o‘zi qayta urinadi;
- yuborilgach, `sentAt` ni yozing va `{ messageId }` qaytaring.
::: ans
```js
function startEmailWorker() {
  return new Worker('emails', async job => {
    const invite = invites.get(job.data.inviteId)
    if (!invite) throw new UnrecoverableError(`Taklif yo‘q: ${job.data.inviteId}`)
    if (invite.sentAt) return { skipped: true }
    const { messageId } = await mailer.send(invite.email)
    invite.sentAt = Date.now()
    return { messageId }
  }, { connection, concurrency: 5 })
}
```
`sentAt` tekshiruvi — idempotentlik: vazifa qayta berilsa ikkinchi email ketmaydi. Haqiqiy loyihada `sentAt` bazada, `UPDATE … WHERE sent_at IS NULL` bilan.
:::
::::

:::: ex o‘rta | Backoff va qayta urinish qarori
Ish bajarilmay qolganda qayta urinish kerakmi va qancha kutib? Ikki funksiya yozing.

- `retryDelay(attempt, { base = 1000, cap = 60000 } = {}, rand = Math.random)` — necha millisekund kutish: `Math.floor(rand() * min(cap, base * 2^(attempt − 1)))`. Har safar uzayadi va tasodifiy bo‘ladi, hamma bir paytda urinmasligi uchun (**full jitter**).
- `isRetryable(err)` — qayta urinishdan foyda bormi: `err.status` 429 yoki 5xx, yoki `err.code` `ECONNRESET`/`ETIMEDOUT` — `true`; boshqa 4xx — `false` (so‘rovning o‘zi noto‘g‘ri); ikkalasi ham yo‘q — `true` (vaqtinchalik deb hisoblaymiz).
::: ans
```js
function retryDelay(attempt, { base = 1000, cap = 60000 } = {}, rand = Math.random) {
  const exp = Math.min(cap, base * 2 ** (attempt - 1))
  return Math.floor(rand() * exp)
}

function isRetryable(err) {
  if (err.code === 'ECONNRESET' || err.code === 'ETIMEDOUT') return true
  if (typeof err.status === 'number') return err.status === 429 || err.status >= 500
  return true
}
```
:::
::::

:::: ex qiyin | Outbox
Vazifa va “vazifa yaratildi” degan xabar birga saqlanadi, xabar keyin yuboriladi — bu **outbox**. Jadvallar tayyor.

- `createTask(title)` — bitta tranzaksiyada `tasks` ga qator va `outbox` ga `task.created` hodisasi (`payload: { taskId, title }`). Yangi `id` ni qaytaradi.
- `relayOnce(publish, limit = 10)` — yuborilmaganlarni `id` tartibida oladi (`FOR UPDATE SKIP LOCKED`), har biri uchun `await publish(row)` va `published_at = now()`. `publish` xato bersa — `attempts + 1`, `last_error` yoziladi va **to‘xtaydi**: tartib buzilmasin. Nechta yuborilganini qaytaradi.
::: ans
```js
async function createTask(title) {
  return db.transaction(async tx => {
    const { rows } = await tx.query('INSERT INTO tasks (title) VALUES ($1) RETURNING id', [title])
    const id = rows[0].id
    await tx.query("INSERT INTO outbox (event_type, payload) VALUES ('task.created', $1)",
      [JSON.stringify({ taskId: id, title })])
    return id
  })
}

async function relayOnce(publish, limit = 10) {
  return db.transaction(async tx => {
    const { rows } = await tx.query(
      `SELECT id, event_type, payload FROM outbox
       WHERE published_at IS NULL ORDER BY id LIMIT $1 FOR UPDATE SKIP LOCKED`, [limit])
    let sent = 0
    for (const row of rows) {
      try {
        await publish(row)
      } catch (e) {
        await tx.query('UPDATE outbox SET attempts = attempts + 1, last_error = $2 WHERE id = $1', [row.id, e.message])
        break
      }
      await tx.query('UPDATE outbox SET published_at = now() WHERE id = $1', [row.id])
      sent++
    }
    return sent
  })
}
```
`publish` va `published_at` orasida yiqilish — hodisa qayta yuboriladi (at-least-once). Shuning uchun navbatga `jobId: outbox-{id}` bilan qo‘shiladi va iste’molchi idempotent.
:::
::::

:::: ex qiyin | Idempotent iste’molchi
To‘lov haqidagi xabar bir necha marta kelishi mumkin, pul esa bir marta hisoblanishi kerak. `handlePayment(msg)` ni yozing, `msg` — `{ id, orderId, amount }`. Hammasi bitta tranzaksiyada:

- `msg.id` ni `processed_messages` ga yozing (`ON CONFLICT DO NOTHING`);
- yozilmasa, demak oldin ishlangan — `'duplicate'`;
- yozilsa — buyurtmada `paid_amount + amount` va `status = 'paid'`, natija `'processed'`;
- buyurtma topilmasa — xato tashlang: hammasi bekor bo‘ladi va xabar keyin qayta ishlanadi.
::: ans
```js
async function handlePayment(msg) {
  return db.transaction(async tx => {
    const ins = await tx.query(
      'INSERT INTO processed_messages (id) VALUES ($1) ON CONFLICT DO NOTHING RETURNING id', [msg.id])
    if (ins.rowCount === 0) return 'duplicate'
    const upd = await tx.query(
      "UPDATE orders SET paid_amount = paid_amount + $2, status = 'paid' WHERE id = $1", [msg.orderId, msg.amount])
    if (upd.rowCount === 0) throw new Error(`Buyurtma yo‘q: ${msg.orderId}`)
    return 'processed'
  })
}
```
Kalit — `processed_messages` yozuvi va biznes o‘zgarish **bitta tranzaksiyada**: biri bo‘lib, ikkinchisi bo‘lmasligi mumkin emas. Tekshirish (`SELECT`) va yozishni alohida qilish — ikki parallel nusxa ikkalasi ham “yangi” deb o‘ylaydi.
:::
::::

:::: ex o‘rta | Eksport: dedup va ustuvorlik
`requestExport(org)` — `exports` navbatiga `csv` vazifasi, `data: { orgId }`; tashkilot uchun kutilayotgan yoki bajarilayotgan eksport bo‘lsa yangisi qo‘shilmasin (`deduplication: { id: 'export-{orgId}' }`), tugagach yana mumkin; `pro` tarif — `priority: 1`, qolganlar — `10`.
::: ans
```js
const exportsQ = new Queue('exports', { connection })
async function requestExport(org) {
  return exportsQ.add('csv', { orgId: org.id }, {
    deduplication: { id: `export-${org.id}` },
    priority: org.plan === 'pro' ? 1 : 10,
  })
}
```
`jobId` bu yerda mos emas: tugagan vazifa saqlanib turganda (`removeOnComplete` o‘chirmaguncha) yangi eksportni ham bloklaydi. Deduplication oddiy rejimda faqat vazifa tugaguncha amal qiladi.
:::
::::

:::: ex o‘rta | Bitta nusxada rejalashtirish
Dasturning uch nusxasi ishlayapti, har birida `setInterval` bor va har soatda tozalash ishini qo‘shadi. Natijada ish 3 marta bajariladi. `scheduleCleanup(queue)` ni navbatning o‘z rejalashtiruvchisi bilan qayta yozing: `upsertJobScheduler('cleanup-sessions', { every: 3_600_000 }, { name: 'cleanup', data: { olderThanDays: 30 } })`. Uni necha nusxa chaqirsa ham, jadval bitta bo‘ladi.
::: ans
```js
async function scheduleCleanup(queue) {
  await queue.upsertJobScheduler(
    'cleanup-sessions',
    { every: 3_600_000 },
    { name: 'cleanup', data: { olderThanDays: 30 }, opts: { removeOnComplete: true } },
  )
}
```
Production’da aniq vaqt uchun `{ pattern: '0 0 3 * * *', tz: 'Asia/Tashkent' }`. Scheduler id’si bir xil — “upsert” mavjudini yangilaydi, yangisini yaratmaydi.
:::
::::

:::: ex o‘rta | Qaysi ish qayerda
TaskFlow amallari:

1. vazifa yaratish
2. tayinlanganga email
3. loyihani PDF’ga eksport (30–60 s)
4. Slack webhook’i (foydalanuvchi bergan URL)
5. har kecha muddati o‘tgan vazifalar haqida xulosa
6. to‘lov provayderidan kelgan webhook (`payment.succeeded`)
7. vazifa matnidan AI xulosa

Har biri uchun: so‘rov ichida, navbat yoki scheduler; urinishlar/backoff; idempotentlik qanday ta’minlanadi.
::: ans
1) **So‘rov ichida** (+ outbox’ga `task.created`). 2) **Navbat**: `jobId: assign-email-{taskId}-{assigneeId}`, 5 urinish, exponential; worker `notifications` jadvalida yuborilganini belgilaydi. 3) **Navbat + progress**: `deduplication` (tashkilot bo‘yicha), 2–3 urinish, natija — fayl URL’i; idempotent — bir xil fayl nomi, qayta yozish xavfsiz. 4) **Navbat**: `limiter` (Slack limitlari), 8 urinish + jitter, `404/410` → `UnrecoverableError` va integratsiyani o‘chirish; SSRF himoyasi. 5) **Job scheduler** (`pattern`, `tz: 'Asia/Tashkent'`), bitta vazifa; idempotent — `digest_sent (user_id, date)` unikal kaliti. 6) **So‘rov ichida faqat qabul**: imzoni tekshirish, `processed_messages` ga `event.id`, `200` qaytarish; og‘ir ish — navbatga; provayder qayta yuborsa — `duplicate`. 7) **Navbat**: 2–3 urinish, `429` da `Retry-After`; natija bazada, `content_hash` bo‘yicha — matn o‘zgarmagan bo‘lsa qayta chaqirilmaydi (4-tom).
:::
::::

:::: ex qiyin | Deploy paytida yo‘qolgan va takrorlangan email’lar
Har deploy’dan keyin foydalanuvchilar ba’zan bir xil taklifni ikki marta oladi, ba’zan esa umuman olmaydi. Worker konteyneri `docker compose up -d` bilan yangilanadi, `stop_grace_period` — standart 10 s, worker kodi `SIGTERM` ni tinglamaydi, vazifa qo‘shish `prisma.$transaction` ichida. Sabablarni toping va tuzatishlarni yozing.
::: ans
**Takrorlar:** `SIGTERM` tinglanmaydi → 10 soniyadan keyin `SIGKILL`; email yuborilgan, lekin vazifa `completed` bo‘lmagan → qulf muddati tugagach “stalled” deb qayta beriladi. Tuzatish: `process.on('SIGTERM', async () => { await worker.close(); process.exit(0) })` (Nest’da `enableShutdownHooks()`), `stop_grace_period` eng uzun vazifadan katta; handler idempotent (`sentAt` tekshiruvi, `UPDATE … WHERE sent_at IS NULL RETURNING`). **Yo‘qolishlar:** `queue.add` tranzaksiya **ichida** — tranzaksiya keyin bekor bo‘lsa worker yo‘q taklifni oladi (`UnrecoverableError`), yoki `add` Redis vaqtincha ishlamagani uchun xato berib, tranzaksiyani ham bekor qiladi/yoki xato yutiladi. Tuzatish: outbox (yoki pg-boss `send` + `db: fromPrisma(tx)`) — hodisa tranzaksiya bilan birga saqlanadi, relay `jobId: outbox-{id}` bilan yuboradi. Qo‘shimcha: deploy vaqtida `failed` va “stalled” sonini kuzatish, alert.
:::
::::

::: q
1. Qaysi ishlar so‘rov ichida, qaysilari navbatda bajariladi va nega?
   = So‘rov ichida — foydalanuvchi natijasini **hozir** kutadigan va tez ishlar: tekshirish, bazaga yozish. Navbatda — sekin, tashqi servisga bog‘liq yoki qayta urinish talab qiladigan ishlar: email, hisobot, rasm, webhook, AI. API vazifani yozib `202` qaytaradi, email provayderi ishlamay qolsa ham foydalanuvchi xato ko‘rmaydi.
2. At-least-once yetkazish nimani anglatadi va handler’ga qanday talab qo‘yadi?
   = Har vazifa **kamida bir marta** yetkaziladi: worker ishni bajarib, tasdiqlashga ulgurmasdan yiqilsa, vazifa qaytadan beriladi. Demak handler ikki marta bajarilsa ham natija bir xil bo‘lishi kerak: “holatni o‘rnatish” (`status = 'sent'`), bajarilganini tekshirish, `ON CONFLICT DO NOTHING`, tashqi API’ga idempotency key.
3. BullMQ (Redis), BullMQ PostgreSQL backend’i va pg-boss’ni solishtiring.
   = **BullMQ + Redis** — eng tez va imkoniyatlari ko‘p; Redis kerak va baza bilan bitta tranzaksiyada emas. **BullMQ + PostgreSQL** (6-versiya) — o‘sha API, Redis’siz; keyin Redis’ga oson o‘tiladi. **pg-boss** — PostgreSQL’da, vazifani **o‘z tranzaksiyangizda** qo‘shish mumkin, ya’ni outbox kerak emas; o‘tkazuvchanligi pastroq. TaskFlow’da Redis baribir bor — BullMQ.
4. `jobId` va `deduplication` farqi.
   = `jobId` — shu ID’li vazifa navbatda **saqlanib turgan** ekan (tugagani ham, `removeOnComplete` o‘chirmaguncha) yangisi qo‘shilmaydi. `deduplication` — faqat oldingisi tugaguncha yoki berilgan `ttl` davomida. Birinchisi “bu hodisa uchun hech qachon ikkinchi marta”, ikkinchisi “bir necha soniyadagi takrorlarni bittaga yig‘”.
5. Exponential backoff va jitter nima uchun; qaysi xatolar qayta urilmaydi?
   = Har urinishdan keyin kutish ikki baravar uzayadi — tiklanayotgan servisga nafas beriladi. Jitter — tasodifiy qism: bir vaqtda yiqilgan mingta vazifa bir vaqtda qaytmasin. Qayta urilmaydi: doimiy xatolar — `400`, `404`, noto‘g‘ri email, validatsiya; ular `UnrecoverableError` bilan darhol “failed” bo‘ladi. [Ko‘ring](#lab-retry)
6. Dual write muammosi va transactional outbox; pg-boss bu muammoni qanday hal qiladi?
   = Bazaga yozish va navbatga qo‘shish — ikki tizim: orada yiqilsa yo hodisa yo‘qoladi, yo mavjud bo‘lmagan yozuv haqida xabar ketadi. **Outbox** hodisani o‘sha tranzaksiyada jadvalga yozadi, relay keyin navbatga ko‘chiradi. pg-boss’da navbatning o‘zi PostgreSQL jadvalida: `send` ni sizning tranzaksiyangiz ichida chaqirib, ikkalasini birga `COMMIT` qilasiz. [Simulyatsiya](#lab-outbox)
7. `processed_messages` jadvali qanday ishlaydi va nega bitta tranzaksiyada?
   = Xabar ID’si `PRIMARY KEY` bo‘lgan jadval. Handler `INSERT … ON CONFLICT DO NOTHING` qiladi: qator qo‘shilmasa — xabar avval ishlangan, chiqib ketadi. U biznes o‘zgarishi bilan **bitta tranzaksiyada** bo‘lishi shart: alohida yozilsa, “belgilandi, lekin ish bajarilmadi” yoki aksincha holat qoladi.
8. Graceful shutdown va stalled vazifalar.
   = `SIGTERM` kelganda `worker.close()` yangi vazifa olishni to‘xtatib, joriylarini tugatadi; konteynerning to‘xtash muddati eng uzun vazifadan katta bo‘lsin. Worker to‘satdan yiqilsa yoki event loop to‘silib qulfni yangilay olmasa, vazifa **stalled** deb hisoblanib boshqa worker’ga beriladi — ya’ni ikki marta bajarilishi mumkin; idempotentlik shuning uchun ham kerak.
9. Nega `@Cron()` ko‘p replikada xavfli va job scheduler buni qanday hal qiladi?
   = `@Cron()` har nusxada ishlaydi: API 3 replikada bo‘lsa, tungi hisobot 3 marta yuboriladi. Job scheduler (`upsertJobScheduler`) jadvalni navbatning o‘zida saqlaydi: belgilangan vaqtda **bitta** vazifa paydo bo‘ladi va uni bitta worker oladi. Muqobili — Redis yoki advisory qulf bilan himoyalangan cron.
:::

::: src
- [BullMQ: Documentation](https://docs.bullmq.io/)
- [BullMQ: PostgreSQL backend](https://docs.bullmq.io/guide/postgresql)
- [BullMQ: Retrying failing jobs](https://docs.bullmq.io/guide/retrying-failing-jobs)
- [BullMQ: Going to production](https://docs.bullmq.io/guide/going-to-production)
- [BullMQ changelog](https://docs.bullmq.io/changelog)
- [pg-boss](https://pgboss.io/)
- [NestJS: Queues](https://docs.nestjs.com/techniques/queues)
- [AWS: Exponential backoff and jitter](https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/)
- [microservices.io: Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html)
:::
