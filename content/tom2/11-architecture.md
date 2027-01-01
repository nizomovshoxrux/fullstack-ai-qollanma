---
num: 11
title: Backend arxitekturasi: modulli monolit, domen, hodisalar va ishonchlilik
short: Arxitektura
en: Architecture and reliability
zone: navy
zonename: Muhandislik
roadmap: 14-hafta
time: 10–12 soat
versions: NestJS 12 · @nestjs/event-emitter · cockatiel 4 · OpenTelemetry JS 3 · OpenFeature
lead: TaskFlow katta bo‘lib qoldi. Endi ikkita savol bor: bir yildan keyin ham uni o‘zgartirish oson bo‘ladimi va to‘lov xizmati ishdan chiqsa, saytimiz ham to‘xtaydimi? Bobda kodni bo‘limlarga ajratish, qoidalarni alohida saqlash, modullar orasida xabarni yo‘qotmasdan yetkazish va tashqi xizmatlardagi nosozlikdan himoya tushuntiriladi. Oxirida — muhim qarorlarni yozib qo‘yish.
---

::: oddiy server / Modullar / alohida bo‘limlar | konveyer / Hodisalar / xabar yetkazadi | qulf / Chidamlilik / bittasi yiqilsa ham
Uy simlari bitta avtomatga ulansa, choynak kuysa butun uy qorong‘i bo‘ladi. Shuning uchun har xonaga alohida avtomat qo‘yiladi. Dastur ham shunday bo‘linadi: to‘lov xizmati o‘chsa, vazifalar ro‘yxati ochilaversin. Yana bir foyda — bitta xonani buzmay, ikkinchisini ta’mirlaysiz.
- Kodni mustaqil bo‘limlarga ajratasiz
- Tashqi xizmat yiqilganda ham ishlaysiz
- Muhim qarorni sababi bilan yozasiz
:::

## Monolit, modulli monolit yoki mikroservislar?

Bular — katta dasturni bo‘lishning uch yo‘li:

- **Monolit** — hammasi bitta dastur.
- **Modulli monolit** — bitta dastur, lekin ichida aniq bo‘limlar bor va ular bir-birining ichiga qaramaydi.
- **Mikroservislar** — har bo‘lim alohida dastur, ular tarmoq orqali gaplashadi.

| | Monolit | **Modulli monolit** | Mikroservislar |
|---|---|---|---|
| Ishga tushirish | Bitta | Bitta | Har biri alohida |
| Bo‘limlar orasidagi chegara | Og‘zaki kelishuv | Dastur tekshiradi | Tarmoq |
| Bir nechta jadvalni birga o‘zgartirish | Oson | Oson | Qiyin |
| Yuritish | Oson | Oson | Qiyin: o‘nlab server, kuzatuv, versiyalar |
| Jamoa | 10 kishigacha | 30 kishigacha | Ko‘p mustaqil jamoa |
| Xavfi | Hammasi chigallashib ketadi | — | Kichik jamoa eplay olmaydi |

**TaskFlow — modulli monolit.** Mikroservislar ko‘p jamoa bir-birini kutmasdan ishlashi uchun kerak; kichik jamoaga faqat qiyinchilik qo‘shadi. Keyin ajratish kerak bo‘lsa, tayyor bo‘limni olib chiqish oson.

::: sim modul-monolit | Vazifa biriktirilganda xabar qanday boradi va chegara buzilsa nima bo‘ladi.
:::

### Modul chegaralari

- Har modulning **o‘z jadvallari** bor. Boshqasi ularga so‘rov yozmaydi, baza bitta bo‘lsa ham.
- Tashqariga faqat **ochiq qism** (`public/index.ts`) ko‘rinadi: kerakli funksiyalar va hodisalar. Qolgan fayllarni import qilib bo‘lmaydi.
- Buni **dastur tekshiradi** (`dependency-cruiser`, `eslint-plugin-boundaries`): qoida buzilsa, pull request o‘tmaydi.
- A modul B’ga, B esa yana A’ga bog‘lansa, bo‘linish noto‘g‘ri: umumiy qismni uchinchi modulga chiqaring yoki hodisadan foydalaning.

```text
src/modules/
  identity/        public/index.ts   (UsersFacade, AuthUser turi)   internal/…
  organizations/   public/index.ts   (MembershipsFacade, Role)      internal/…
  work/            public/index.ts   (TasksFacade, hodisa turlari)   internal/ domain/ application/ infra/ http/
  notifications/   public/index.ts                                   internal/…
```

## Qatlamlar: biznes qoidalar framework’dan alohida

**Biznes qoida** — dasturning o‘z ishiga oid qoida: “bajarilgan vazifani faqat admin qayta ochadi”. U NestJS’ga ham, bazaga ham aloqador emas, shuning uchun alohida joyda turgani yaxshi.

::: sim arxitektura-uslub | Bir xil dastur uch uslubda. “Baza almashdi” qadamini solishtiring.
:::

| Qatlam | Vazifasi | TaskFlow’da | Nimani biladi |
|---|---|---|---|
| **Domen** | Qoidalar: vazifa qanday holatlarga o‘ta oladi | `Task.moveTo()` | Hech narsani, oddiy TypeScript |
| **Ilova** (use case) | Foydalanuvchining bitta amalini boshidan oxirigacha bajaradi | `CompleteTaskHandler` | Domenni va talablarni (interfeyslarni) |
| **Infratuzilma** | Tashqi narsalar bilan ishlaydi: baza, email | `PrismaTasksRepository`, `SmtpMailer` | Kutubxonalarni |
| **Interfeys** | Tashqaridan kelgan so‘rovni qabul qiladi | `TasksController` | Ilova qatlamini |

**Nega kerak.** Qoida bitta joyda turadi va uni bazasiz, NestJS’siz test qilsa bo‘ladi (12-bob). Baza yoki framework almashsa, qoidalar o‘zgarmaydi.

**Hamma joyda shart emas.** Oddiy ro‘yxat va sozlamalar uchun controller, servis va repository yetadi. Bu usulni qoidalar ko‘p joyda ishlating: vazifalar holati, to‘lov.

### Domen modeli

```ts
// work/domain/task.ts — framework’siz
export type TaskStatus = 'todo' | 'doing' | 'review' | 'done' | 'archived'
const TRANSITIONS: Record<TaskStatus, TaskStatus[]> = {
  todo: ['doing', 'archived'],
  doing: ['todo', 'review', 'done'],
  review: ['doing', 'done'],
  done: ['archived'],                 // qayta ochish — alohida amal (reopen), faqat admin
  archived: [],
}

export class Task {
  private events: DomainEvent[] = []
  private constructor(private props: TaskProps) {}

  static create(input: NewTask, now: Date): Task { … }

  moveTo(to: TaskStatus, actor: Actor, now: Date) {
    if (!TRANSITIONS[this.props.status].includes(to)) throw new DomainError('invalid_transition', `${this.props.status} → ${to} mumkin emas`)
    if (to === 'done' && this.props.assigneeId === null) throw new DomainError('no_assignee', 'Biriktirilmagan vazifani yakunlab bo‘lmaydi')
    this.props = { ...this.props, status: to, updatedAt: now }
    if (to === 'done') this.events.push({ type: 'task.completed', taskId: this.props.id, by: actor.id, at: now })
  }

  pullEvents() { const e = this.events; this.events = []; return e }
}
```

::: izoh
`const TRANSITIONS: Record<TaskStatus, TaskStatus[]>` :: Qaysi holatdan qaysisiga o‘tsa bo‘ladi. `todo` dan to‘g‘ridan-to‘g‘ri `done` ga o‘tib bo‘lmaydi.
`private constructor(private props: TaskProps)` :: Vazifani tashqaridan `new` bilan yasab bo‘lmaydi, faqat `Task.create()` orqali — u qoidalarni tekshiradi.
`moveTo(to: TaskStatus, actor: Actor, now: Date)` :: Holatni o‘zgartirishning yagona yo‘li. `task.status = 'done'` deb yozib bo‘lmaydi.
`throw new DomainError('no_assignee',…` :: Hech kimga berilmagan vazifani yakunlab bo‘lmaydi.
`this.events.push({ type: 'task.completed',…` :: “Vazifa bajarildi” deb yozib qo‘yadi, boshqa modullar shundan xabar topadi.
:::

Bu yerdagi atamalar:

- **Invariant** — har doim to‘g‘ri bo‘lishi shart bo‘lgan qoida. Yuqoridagi `moveTo` uni qo‘riqlaydi.
- **Value object** — o‘zgarmaydigan va yaratilganda tekshiriladigan qiymat: `Email`, `Money`.
- **Domen xatosi** — “mumkin emas” degan xato. U HTTP haqida bilmaydi; 409 yoki 422 ga keyin filter aylantiradi (6-bob).
- **Domen hodisasi** — “nima bo‘ldi” degan yozuv: `task.completed`.

## Modullar orasidagi aloqa

Bo‘limlar ajratildi, lekin ular bir-biridan xabar olishi kerak: vazifa biriktirilsa, xat ketsin. Uch yo‘li bor, farqi — javobni kutasizmi yoki yo‘qmi.

| Usul | Qachon | Kamchiligi |
|---|---|---|
| **To‘g‘ridan-to‘g‘ri chaqirish** | Javob hozir kerak: “bu odam a’zomi?” | U sekinlashsa, siz ham sekinlashasiz |
| **Dastur ichidagi hodisa** (EventEmitter) | Yo‘qolsa ham zarari kam: bildirishnoma | Server o‘chsa, hodisa yo‘qoladi |
| **Outbox va navbat** | Yo‘qolishi mumkin emas: to‘lov, muhim xat | Murakkabroq, xabar ikki marta kelishi mumkin |

::: api EventEmitterModule / EventEmitter2 / @OnEvent() ¦ @nestjs/event-emitter
Bir modul “shunday bo‘ldi” deb e’lon qiladi, boshqasi eshitib, o‘z ishini qiladi. Ular bir-birini import qilmaydi.

```ts
// app.module.ts
EventEmitterModule.forRoot()

// work moduli
await this.events.emitAsync('task.completed', new TaskCompletedEvent(task.id, actor.id))

// notifications moduli
@Injectable()
export class TaskNotifications {
  @OnEvent('task.completed', { async: true, promisify: true })
  async onCompleted(e: TaskCompletedEvent) {
    await this.telegram.notifyWatchers(e.taskId)        // xato bo‘lsa — log, asosiy amal bekor bo‘lmaydi
  }
}
```

::: izoh
`this.events.emitAsync('task.completed',…` :: Vazifalar moduli e’lon qiladi: vazifa bajarildi.
`@OnEvent('task.completed', {…` :: Xabarlar moduli shu nomni kutib turadi. Nomlar aynan bir xil bo‘lishi shart.
`await this.telegram.notifyWatchers(e.taskId)` :: Telegram ishlamasa ham, vazifa baribir bajarilgan bo‘lib qoladi.
:::

**Qachon:** bildirishnoma, xotirani tozalash. **Ishlatmang:** hodisa yo‘qolishi mumkin bo‘lmagan joyda, server aynan shu paytda o‘chib qolsa, u izsiz ketadi. Unda outbox kerak.
:::

### Transactional outbox

::: sim outbox | Server ikki yozuv orasida o‘chib qolsa: oddiy usulda va outbox bilan.
:::

**Muammo.** Vazifani bazaga yozdingiz, endi “bajarildi” xabarini navbatga yuborasiz. Bular ikki alohida tizim. Server aynan orasida o‘chsa, vazifa bor, xabar yo‘q bo‘lib qoladi.

**Yechim.** Xabarni ham bazaga, `outbox` jadvaliga yozing — vazifa bilan **bitta tranzaksiyada**, ya’ni yo ikkalasi yoziladi, yo hech biri. Alohida jarayon shu jadvaldan yuborilmaganlarini olib, navbatga uzatadi. Xabar ba’zan ikki marta kelishi mumkin, shuning uchun qabul qiluvchi `event.id` ga qarab takrorini tashlab yuboradi. To‘liq kodi 3-tomda.

## Ishonchlilik naqshlari

To‘lov tizimi, SMS, Telegram — hammasi bir kun **albatta** sekinlashadi yoki ishlamay qoladi. Savol: shunda sizning saytingiz nima qiladi?

| Usul | Nima qiladi | Qoidasi |
|---|---|---|
| **Timeout** | Kutishni cheklaydi: “3 soniyada javob bo‘lmasa, bas” | Har tashqi so‘rovda bo‘lsin |
| **Retry** | Xato bo‘lsa, qayta urinadi | Faqat vaqtinchalik xatoda va takrorlansa zarari yo‘q ishda; har safar uzoqroq va tasodifiy vaqt kutadi |
| **Circuit breaker** | Ishlamayotgan xizmatga urilishni to‘xtatadi | Ketma-ket N ta xatodan keyin uziladi, keyin bitta sinov |
| **Bulkhead** | Bir vaqtdagi so‘rovlar sonini cheklaydi | Bitta sekin hamkor hamma joyni band qilmasin |
| **Fallback** | Zaxira javob beradi | Valyuta kursi — oxirgi saqlangani |
| **Idempotentlik** | Takror so‘rov natijani o‘zgartirmaydi | Maxsus kalit bilan (3-bob) |

::: sim saqlagich | Hamkor ishdan chiqdi: saqlagichsiz va saqlagich bilan nima bo‘ladi.
:::

::: sim retry | Qayta urinish usulini almashtiring: xizmat tiklangach nima bo‘ladi?
:::

::: warn Qayta urinishlar bo‘roni
Sayt 3 marta, API 3 marta, uning ichidagi kod yana 3 marta urinsa, bitta so‘rov 27 taga aylanadi. 1000 ta mijozda — 27 000 so‘rov, u ham ishdan chiqqan xizmatga. Qoidalar: qayta urinish **faqat bitta joyda** bo‘lsin, kutish vaqti **tasodifiy** bo‘lsin, `Retry-After` ga amal qiling.
:::

::: api retry / circuitBreaker / timeout / bulkhead / wrap ¦ cockatiel
Yuqoridagi himoyalarni tayyor holda beradigan kutubxona. Ularni bir-biriga o‘rab, bitta qoida yasaysiz.

```ts
import { retry, circuitBreaker, timeout, bulkhead, wrap, handleWhen, ExponentialBackoff, ConsecutiveBreaker, TimeoutStrategy } from 'cockatiel'

const transient = handleWhen(err => err instanceof TransientError)       // faqat vaqtinchalik xatolar
const policy = wrap(
  bulkhead(10, 50),                                                       // 10 parallel, 50 navbatda
  circuitBreaker(transient, { halfOpenAfter: 30_000, breaker: new ConsecutiveBreaker(5) }),
  retry(transient, { maxAttempts: 2, backoff: new ExponentialBackoff({ initialDelay: 200, maxDelay: 2_000 }) }),
  timeout(3_000, TimeoutStrategy.Aggressive),
)

const rates = await policy.execute(({ signal }) => partner.getRates({ signal }))
```

::: izoh
`handleWhen(err => err instanceof TransientError)` :: Faqat vaqtinchalik xatolar hisobga olinadi.
`bulkhead(10, 50)` :: Bir vaqtda 10 ta so‘rov, yana 50 tasi navbatda kutadi, qolgani rad etiladi.
`circuitBreaker(transient, {…` :: 5 ta ketma-ket xatodan keyin 30 soniyaga uziladi.
`retry(transient, { maxAttempts: 2,…` :: Yana ikki marta urinadi, kutish 0,2 soniyadan boshlab ortib boradi.
`timeout(3_000, TimeoutStrategy.Aggressive)` :: Har urinishga 3 soniya.
`policy.execute(({ signal }) => …` :: So‘rov shu himoyalar ichida bajariladi. `signal` vaqt tugasa, uni bekor qiladi.
:::

**Qachon:** har tashqi xizmat uchun, bitta joyda (o‘sha xizmat bilan gaplashadigan klass ichida). **Tipik xato:** timeout’siz qayta urinish yoki to‘lovni takrorlanmas kalitsiz qayta yuborish — odamdan ikki marta pul yechiladi.
:::

### Timeout byudjeti

Foydalanuvchi 10 soniya kutadi. Shu vaqtga hammasi sig‘ishi kerak: baza (1 soniyagacha), hamkor (3 soniya × 2 urinish), xatni navbatga qo‘yish. Ichki kutishlar yig‘indisi tashqisidan **kichik** bo‘lsin, aks holda odam ketib bo‘lgan, server esa ishlab yotadi. `AbortSignal` ni hamma ichki so‘rovga uzating (2-bob).

## Fon ishlari

::: api ScheduleModule / @Cron() / @Interval() ¦ @nestjs/schedule
Belgilangan vaqtda o‘zi ishga tushadigan vazifa: har kecha soat 3 da eski sessiyalarni o‘chirish.

```ts
@Injectable()
export class CleanupJobs {
  @Cron(CronExpression.EVERY_DAY_AT_3AM, { name: 'purge-expired-sessions', timeZone: 'Asia/Tashkent' })
  async purgeSessions() { await this.sessions.deleteExpired() }
}
```

**Diqqat:** dastur 3 ta serverda ishlasa, bu vazifa ham **3 marta** bajariladi. Yechim: Redis’dagi qulf, alohida bitta server yoki navbat (3-tom). Uzoq ishlarni (eksport, hisobot) so‘rov ichida emas, navbatda bajaring.
:::

## Konfiguratsiya va feature flag’lar

**Sozlamalar** kodda emas, muhit o‘zgaruvchilarida tursin (5-bob). Server o‘zida hech narsa saqlamasin: sessiya Redis yoki bazada, jurnal ekranga chiqsin. Shunda serverni istalgan payt almashtirsa yoki ko‘paytirsa bo‘ladi. Bu qoidalar to‘plami **12-factor** deyiladi.

**Feature flag** — kod ichidagi kalit: “yangi taxta yoqilganmi?”. Kod serverga chiqadi, lekin o‘chiq turadi; keyin uni avval o‘z jamoangizga, keyin 10% odamga, keyin hammaga yoqasiz. **OpenFeature** — buning umumiy usuli, orqasida Unleash, Flagsmith yoki GrowthBook turishi mumkin. Keraksiz bo‘lgan kalitlarni o‘chirib boring.

## Kuzatiluvchanlik (observability)

Server ishlayotganini va nega sekinlashganini tashqaridan ko‘rib turish. Uch xil ma’lumot kerak:

- **Loglar** — nima bo‘ldi (7-bob).
- **Metrikalar** — qancha: so‘rovlar, xatolar soni, javob vaqti.
- **Trace** — bitta so‘rov qayerlardan o‘tgani va vaqt qayerda ketgani.

Uchalasini `traceId` bog‘laydi: bitta so‘rovning hamma yozuvida bir xil raqam.

::: api startNodeSdk() ¦ @opentelemetry/sdk-node
**OpenTelemetry** — shu ma’lumotlarni yig‘ishning umumiy standarti. Kodni o‘zgartirmasdan HTTP, baza va Redis chaqiruvlarini o‘lchaydi va istalgan tizimga (Grafana, Jaeger, Datadog) yuboradi.

```js
// instrumentation.mjs — ilovadan OLDIN yuklanadi
import { startNodeSdk } from '@opentelemetry/sdk-node'
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node'

const sdk = startNodeSdk({                           // manzil — OTEL_EXPORTER_OTLP_ENDPOINT muhitdan
  resourceAttributes: { 'service.name': 'taskflow-api' },
  instrumentations: getNodeAutoInstrumentations(),
})
process.on('SIGTERM', () => sdk.shutdown())          // oxirgi span’lar yuborilib ulgursin

// node --import ./instrumentation.mjs dist/main.js
```

::: izoh
`resourceAttributes: { 'service.name': 'taskflow-api' }` :: Ma’lumot qaysi dasturdan kelayotgani.
`instrumentations: getNodeAutoInstrumentations()` :: Mashhur kutubxonalarni o‘zi kuzata boshlaydi.
`process.on('SIGTERM', () => sdk.shutdown())` :: Server o‘chayotganda oxirgi ma’lumotlar ham yuborilib ulguradi.
`--import ./instrumentation.mjs` :: Bu fayl dasturdan **oldin** yuklanishi shart, aks holda hech narsa o‘lchanmaydi.
:::

**NestJS 12** da o‘zining `@nestjs/observe` paketi ham bor: controller va servislarni batafsil ko‘rsatadi. Boshqa xizmatlar bilan bog‘lash uchun OpenTelemetry qoladi. To‘liq sozlash 3-tomda.
:::

## Arxitektura qarorlarini yozish: ADR

**ADR** (Architecture Decision Record) — bitta muhim qaror haqida qisqa yozuv: nima qaror qilindi, nega, yana qanday yo‘llar bor edi va oqibati nima. Olti oydan keyin “nega shunday qilganmiz?” degan savolga javob shu yerda bo‘ladi. Fayl repo’da turadi va keyin **o‘zgartirilmaydi**: qaror almashsa, yangisi yoziladi.

```markdown
# 0007. Modulli monolit

- Holat: Qabul qilindi (2026-11-20)
- Qaror qabul qiluvchilar: backend jamoasi

## Kontekst
3 dasturchi, MVP 3 oyda. Kutilayotgan yuklama — 50 so‘rov/s. Billing keyinchalik alohida jamoaga o‘tishi mumkin.

## Qaror
Bitta NestJS ilova, to‘rtta modul (identity, organizations, work, notifications). Modullar faqat public API va hodisalar orqali; chegaralar dependency-cruiser bilan CI’da tekshiriladi.

## Ko‘rilgan muqobillar
- Mikroservislar — operatsion xarajat jamoa hajmiga mos emas.
- Oddiy monolit — chegaralar majburlanmaydi, billing’ni ajratish qiyinlashadi.

## Oqibatlar
+ Bitta deploy, oddiy tranzaksiyalar, tez ishlab chiqish.
− Bitta modulni alohida masshtablab bo‘lmaydi; chegaralarga rioya qilish intizom talab qiladi.
```

::: rare
- **`@nestjs/cqrs`** — buyruq/so‘rov/hodisa bus’lari va saga’lar; o‘qish modeli yozishdan juda farq qilsa. [Hujjat](https://docs.nestjs.com/recipes/cqrs)
- **Event sourcing** — holat o‘rniga hodisalar ketma-ketligi saqlanadi; audit va vaqt bo‘yicha qayta tiklash kerak bo‘lsa, murakkab. [Martin Fowler](https://martinfowler.com/eaaDev/EventSourcing.html)
- **Saga** — taqsimlangan tranzaksiya: har qadam va uning bekor qiluvchi (kompensatsiya) amali. [microservices.io](https://microservices.io/patterns/data/saga.html)
- **Strangler fig** — eski tizimni bosqichma-bosqich almashtirish. [Martin Fowler](https://martinfowler.com/bliki/StranglerFigApplication.html)
- **BFF** (Backend for Frontend) — har mijoz turi uchun yupqa qatlam. [Sam Newman](https://samnewman.io/patterns/architectural/bff/)
- **dependency-cruiser** — import qoidalari va grafini tekshirish. [GitHub](https://github.com/sverweij/dependency-cruiser)
- **Temporal / Restate** — uzoq davom etadigan ish oqimlari (durable execution) dvigatellari. [temporal.io](https://temporal.io/)
:::

## Muqobillar

| Yo‘l | Qachon |
|---|---|
| Qatlamli (controller → service → repository) | Ko‘p API’lar uchun yetarli |
| Hexagonal / Clean | Qoidalar ko‘p, uzoq yashaydigan dastur |
| Vertical slice (har imkoniyat o‘z papkasida) | Ko‘p mustaqil amal, umumiy qismi kam |
| Mikroservislar | Ko‘p mustaqil jamoa |
| Serverless | Yuk notekis, kichik alohida ishlar |

## Tipik xatolar

1. **Mikroservisni juda erta boshlash** — hammasi baribir birga chiqariladi, ustiga tarmoq xatolari qo‘shiladi.
2. **Modul boshqasining jadvaliga yozadi.**
3. **Qoida controller yoki SQL ichida** — test qilish qiyin.
4. **Bitta servis hammasini qiladi** — `TasksService` 2000 qator.
5. **Hodisani saqlashdan oldin yuborish** — bo‘lmagan ish haqida xabar ketadi.
6. **Timeout’siz tashqi so‘rov**, hamma qatlamda qayta urinish.
7. **Vaqtli vazifa bir necha serverda** takrorlanadi.
8. **Qarorlar yozilmagan.**

## Xavfsizlik va arxitektura

- **Qayerda kimga ishonish** aniq bo‘lsin: tashqaridan kelgan narsa controller’da tekshiriladi, boshqa API’dan kelgani ham (10-bob).
- **Tashkilot (`orgId`)** hodisa va fon vazifalariga ham uzatiladi (9-bob).
- **Kim nima qilgani** (audit) domen hodisalaridan yoziladi.
- **Maxfiy kalitlar** faqat infratuzilma qatlamida.
- **Circuit breaker va bulkhead** xavfsizlikka ham xizmat qiladi: bitta sekin hamkor butun saytni to‘xtata olmaydi.

::: new 2025–2026
- **NestJS 12** — `@nestjs/observe`, `nest deploy` buyrug‘i, ESM.
- **OpenTelemetry JS 3.0** (2026-noyabr) — Node 22.15+, sozlash `startNodeSdk()` bilan qisqardi.
- **cockatiel 4** (2026-may) — Node 22+, faqat ESM; ishlatilishi o‘zgarmadi.
- **Temporal, Restate, Inngest** — uzoq davom etadigan jarayonlarni qo‘lda yozish o‘rniga shular ishlatilmoqda.
- **AI agentlar uchun backend** — ularga ham kutish chegarasi, rate limit va eng kam ruxsat kerak (4-tom).
:::

## Mashqlar

:::: ex oson | Monolitmi, mikroservismi?
Qaysi arxitektura va nega:

1. 2 dasturchi, MVP 2 oyda, CRM
2. 40 dasturchi, 6 jamoa, har jamoa haftasiga bir necha marta mustaqil deploy qilishi kerak
3. TaskFlow: video qayta ishlash funksiyasi qo‘shilmoqda — CPU’ni juda ko‘p ishlatadi va soatlab davom etadi
4. kichik jamoa “zamonaviy bo‘lsin” deb 12 ta servis qurgan, har reliz hamma servislarni birga deploy qilishni talab qiladi
::: ans
1) Modulli monolit (yoki oddiy monolit). 2) Mikroservislar (yoki har jamoaga bitta modulli monolit) — tashkiliy mustaqillik asosiy sabab. 3) Monolit + alohida worker servisi (navbat orqali): boshqa masshtablash profili — ajratish uchun haqiqiy sabab. 4) “Taqsimlangan monolit” — servislarni birlashtirish (modulli monolitga qaytish) ko‘rib chiqiladi; ADR bilan.
:::
::::

:::: ex o‘rta | Status mashinasi
Vazifa holatini qoidalar bo‘yicha o‘zgartiradigan `transition(task, to, actor, now)` ni yozing.

- Qaysi holatdan qaysisiga o‘tish mumkinligi `TRANSITIONS` jadvalida.
- `done → todo` (qayta ochish) — faqat `admin` uchun.
- `done` ga faqat ijrochisi bor vazifa o‘tadi.
- `archived` — umuman o‘zgarmaydi.

Xatolar — `DomainError`, `code`: `invalid_transition`, `no_assignee`, `forbidden`.

Muvaffaqiyatda **yangi** obyekt (`status`, `updatedAt`) va `events` qaytadi: yopilsa `task.completed`, qayta ochilsa `task.reopened`.
::: ans
```js
function transition(task, to, actor, now) {
  const reopen = task.status === 'done' && to === 'todo'
  if (reopen) {
    if (actor.role !== 'admin') throw new DomainError('forbidden', 'Faqat admin qayta ochadi')
  } else if (!TRANSITIONS[task.status]?.includes(to)) {
    throw new DomainError('invalid_transition', `${task.status} → ${to} mumkin emas`)
  }
  if (to === 'done' && !task.assigneeId) throw new DomainError('no_assignee', 'Biriktirilmagan vazifa')
  const events = []
  if (to === 'done') events.push({ type: 'task.completed', taskId: task.id, by: actor.id, at: now })
  if (reopen) events.push({ type: 'task.reopened', taskId: task.id, by: actor.id, at: now })
  return { task: { ...task, status: to, updatedAt: now }, events }
}
```
:::
::::

:::: ex o‘rta | Retry: eksponensial kechikish va jitter
Vaqtinchalik xatoda birozdan keyin qayta urinadigan `retry(fn, { retries = 3, baseMs = 100, maxMs = 2000, isRetryable, sleep, random })` ni yozing.

- `fn(attempt)` xato bersa va `isRetryable(err)` “ha” desa, kutib, qayta uriniladi.
- Kutish vaqti har safar uzayadi va tasodifiy: `delay = random() × min(maxMs, baseMs × 2^attempt)`. Tasodifiyligi hamma bir paytda qayta urinmasligi uchun (jitter).
- Urinishlar tugasa yoki xato vaqtinchalik bo‘lmasa, oxirgi xatoni tashlaydi.
- `sleep` va `random` tashqaridan beriladi, testda ularni almashtirish mumkin.
::: ans
```js
async function retry(fn, { retries = 3, baseMs = 100, maxMs = 2000, isRetryable = () => true, sleep = ms => new Promise(r => setTimeout(r, ms)), random = Math.random } = {}) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn(attempt)
    } catch (err) {
      if (attempt >= retries || !isRetryable(err)) throw err
      await sleep(Math.round(random() * Math.min(maxMs, baseMs * 2 ** attempt)))
    }
  }
}
```
Full jitter (0 dan to‘liq chegaragacha tasodifiy) mijozlarni vaqt bo‘ylab eng yaxshi tarqatadi — AWS Architecture Blog’dagi mashhur tahlil.
:::
::::

:::: ex qiyin | Circuit breaker
**Circuit breaker** — elektr saqlagichidek: xizmat ketma-ket xato bersa, unga vaqtincha umuman murojaat qilmaydi. `createBreaker(fn, { failureThreshold = 5, resetMs = 30_000, now })` ni yozing. `call(...args)` uch holatda boshqacha ishlaydi:

- `closed` (odatdagi) — `fn` chaqiriladi. Ketma-ket xatolar `failureThreshold` ga yetsa, `open` ga o‘tadi.
- `open` — `fn` chaqirilmaydi, darhol `code: 'circuit_open'` xatosi. `resetMs` o‘tgach, `half_open` bo‘ladi.
- `half_open` — **bitta** sinov chaqiruvi o‘tkaziladi, shu payt kelgan boshqalari `circuit_open` oladi. Uddalansa — `closed` va hisob 0 dan, xato bo‘lsa — yana `open`.

`state()` hozirgi holatni qaytaradi.
::: ans
```js
function createBreaker(fn, { failureThreshold = 5, resetMs = 30_000, now = () => Date.now() } = {}) {
  let state = 'closed', failures = 0, openedAt = 0, trial = false
  const open = () => { state = 'open'; openedAt = now(); trial = false }
  return {
    state: () => (state === 'open' && now() - openedAt >= resetMs ? 'half_open' : state),
    async call(...args) {
      if (state === 'open') {
        if (now() - openedAt < resetMs || trial) throw Object.assign(new Error('Circuit open'), { code: 'circuit_open' })
        trial = true
      }
      try {
        const r = await fn(...args)
        state = 'closed'; failures = 0; trial = false
        return r
      } catch (err) {
        if (trial) open()
        else if (++failures >= failureThreshold) open()
        throw err
      }
    },
  }
}
```
:::
::::

:::: ex o‘rta | Bulkhead
`createLimiter({ concurrency, queueLimit = Infinity })` yozing: `run(fn)` — bir vaqtda ko‘pi bilan `concurrency` ta `fn` ishlaydi, qolganlari FIFO navbatda; navbat to‘lsa — darhol `code: 'queue_full'` xato; `stats()` → `{ active, queued }`. Xato bergan `fn` ham joyni bo‘shatadi.
::: ans
```js
function createLimiter({ concurrency, queueLimit = Infinity }) {
  let active = 0
  const queue = []
  const next = () => {
    if (active >= concurrency || queue.length === 0) return
    const { fn, resolve, reject } = queue.shift()
    active++
    Promise.resolve().then(fn).then(resolve, reject).finally(() => { active--; next() })
  }
  return {
    run(fn) {
      if (active >= concurrency && queue.length >= queueLimit) return Promise.reject(Object.assign(new Error('Navbat to‘la'), { code: 'queue_full' }))
      return new Promise((resolve, reject) => { queue.push({ fn, resolve, reject }); next() })
    },
    stats: () => ({ active, queued: queue.length }),
  }
}
```
:::
::::

:::: ex qiyin | Outbox
Vazifa yopilganda xabar ham yuborilishi kerak. Ikkalasi birga saqlanib, xabar keyin yuborilsa, hech narsa yo‘qolmaydi — bu **outbox**. Xotiradagi “baza” berilgan: `db.transaction(fn)` ichida xato bo‘lsa, o‘zgarishlar bekor bo‘ladi. Uch funksiya yozing:

1. `completeTask(db, taskId, actorId)` — vazifani `done` qiladi va `outbox` ga `{ id, type: 'task.completed', payload, sentAt: null }` yozadi, ikkalasi **bitta tranzaksiyada**.
2. `relayOnce(db, publish)` — yuborilmaganlarni `id` tartibida yuboradi va har biriga `sentAt` qo‘yadi. `publish` xato bersa, to‘xtaydi: qolganlari keyingi safar. Nechta yuborilganini qaytaradi.
3. `createConsumer(handler)` — xabarni qabul qiluvchi. `event.id` ga qarab, takror kelganini o‘tkazib yuboradi.
::: ans
```js
function completeTask(db, taskId, actorId) {
  return db.transaction(tx => {
    const task = tx.tasks.find(t => t.id === taskId)
    if (!task) throw new Error('Topilmadi')
    task.status = 'done'
    tx.outbox.push({ id: tx.nextId(), type: 'task.completed', payload: { taskId, by: actorId }, sentAt: null })
    return task
  })
}
async function relayOnce(db, publish) {
  let sent = 0
  for (const e of db.state.outbox.filter(e => e.sentAt === null).sort((a, b) => a.id - b.id)) {
    try { await publish(e) } catch { break }
    e.sentAt = Date.now()
    sent++
  }
  return sent
}
function createConsumer(handler) {
  const seen = new Set()
  return async event => {
    if (seen.has(event.id)) return false
    await handler(event)
    seen.add(event.id)
    return true
  }
}
```
`seen` ga ishlov **muvaffaqiyatli** bo‘lgandan keyin qo‘shiladi — xato bo‘lsa, takror yetkazishda qayta uriniladi. Haqiqiy tizimda `seen` — bazadagi `processed_events` jadvali.
:::
::::

:::: ex qiyin | Chegaralarni tekshirish
Kod bo‘limlari bir-birining ichki fayllariga tegmasligini tekshiradigan `checkBoundaries(imports, rules)` ni yozing (dependency-cruiser’ning kichik nusxasi).

`imports` — kim kimni ishlatgani: `[{ from: 'work/internal/tasks.service', to: 'identity/public' }, …]`. Bo‘lim (modul) nomi — yo‘lning birinchi qismi.

- Bitta bo‘lim ichida — mumkin.
- Boshqa bo‘limdan faqat `<modul>/public` (yoki uning ichi) ishlatiladi, aks holda `not-public`.
- `rules.allow[from]` — shu bo‘lim qaysilariga murojaat qila oladi, ro‘yxatda bo‘lmasa `not-allowed`.

Natija: `{ violations: [{ from, to, reason: 'not-public' | 'not-allowed' }], cycles: [['a','b','a'], …] }`. `cycles` — bo‘limlar bir-biriga aylanib bog‘langan joylar.
::: ans
```js
function checkBoundaries(imports, rules) {
  const mod = p => p.split('/')[0]
  const violations = [], graph = new Map()
  for (const { from, to } of imports) {
    const a = mod(from), b = mod(to)
    if (a === b) continue
    if (!(to === b + '/public' || to.startsWith(b + '/public/'))) violations.push({ from, to, reason: 'not-public' })
    else if (!(rules.allow[a] ?? []).includes(b)) violations.push({ from, to, reason: 'not-allowed' })
    if (!graph.has(a)) graph.set(a, new Set())
    graph.get(a).add(b)
  }
  const cycles = [], seen = new Set()
  const dfs = (node, path) => {
    for (const next of graph.get(node) ?? []) {
      const i = path.indexOf(next)
      if (i >= 0) {
        const cyc = [...path.slice(i), next]
        const key = [...cyc.slice(0, -1)].sort().join('|')
        if (!seen.has(key)) { seen.add(key); cycles.push(cyc) }
      } else dfs(next, [...path, next])
    }
  }
  for (const start of [...graph.keys()].sort()) dfs(start, [start])
  return { violations, cycles }
}
```
:::
::::

:::: ex o‘rta | ADR yozing
TaskFlow uchun ADR yozing: “Validatsiya uchun Zod + StandardSchemaValidationPipe (class-validator o‘rniga)”. Kontekst, qaror, kamida ikki muqobil va ijobiy/salbiy oqibatlar bo‘lsin.
::: ans
**0004. Validatsiya: Zod + Standard Schema.** *Holat:* qabul qilindi. *Kontekst:* frontend (1-tom) Zod ishlatadi; sxemalar va TS tiplari ikki joyda takrorlanmoqda; NestJS 12 Standard Schema’ni qo‘llab-quvvatlaydi; OpenAPI kerak. *Qaror:* barcha kiritma va javob sxemalari Zod 4 da, `shared/contracts` paketida; Nest’da `StandardSchemaValidationPipe` global, `@Body({ schema })`; OpenAPI — `standardSchemaConverter` + zod-openapi. *Muqobillar:* class-validator (Nest hujjatlarida standart, lekin frontend bilan bo‘lishish qiyin, dekoratorlar + reflect-metadata); Valibot (kichikroq bundle, lekin jamoa Zod’ni biladi). *Oqibatlar:* + bitta manba, tiplar avtomatik, frontend bilan umumiy; − Nest hujjatlaridagi ko‘p misollar class-validator’da, yangi a’zolar uchun moslashish; Swagger plagini DTO’larni avtomatik ko‘rmaydi — konverter sozlanishi kerak.
:::
::::

:::: ex oson | Qaysi qatlam?
Har kod bo‘lagi qaysi qatlamga tegishli (domen, ilova, infratuzilma, interfeys):

1. `if (this.status === 'archived') throw new DomainError(...)`
2. `@Patch(':id') update(@Body({ schema }) dto)`
3. `prisma.task.update({ where: { id, version }, data })`
4. “vazifani olish, ruxsatni tekshirish, `task.moveTo()`, saqlash, hodisalarni outbox’ga yozish” — bitta funksiyada
5. Telegram Bot API’ga `sendMessage` so‘rovi
6. `class Email { static parse(s) {...} }`
::: ans
1) Domen. 2) Interfeys (HTTP adapter). 3) Infratuzilma (repository). 4) Ilova (use case handler). 5) Infratuzilma (chiquvchi adapter, `Notifier` porti). 6) Domen (value object).
:::
::::

:::: ex o‘rta | Timeout byudjeti
`POST /api/orders/:id/pay` uchun mijoz (mobil ilova) 15 s kutadi. Ichida: baza o‘qish (p99 50 ms), to‘lov provayderi (odatda 1–2 s, ba’zan 20 s osiladi), kvitansiya PDF (3 s), e-pochta (1 s). Timeout’lar, retry va qaysi qismlar sinxron/asinxron bo‘lishini taklif qiling.
::: ans
Sinxron yo‘lda faqat zarurlari: baza (timeout 1 s) va to‘lov provayderi. Provayder: timeout 8 s, **retry yo‘q** (yoki faqat idempotentlik kaliti bilan va ulanish xatolarida 1 marta), circuit breaker. Natija noma’lum bo‘lsa (timeout) — `202 Accepted` + “tekshirilmoqda” holati va keyin webhook/so‘rov orqali aniqlash (ikki marta yechib olmaslik uchun). PDF va e-pochta — outbox/navbat orqali asinxron (foydalanuvchi kutmaydi). Umumiy: 1 + 8 + zaxira < 15 s; `AbortSignal` mijoz uzilganda ichki chaqiruvlarni to‘xtatadi.
:::
::::

::: q
1. Modulli monolit oddiy monolit va mikroservislardan nimasi bilan farq qiladi? Qachon modulni servisga ajratish asosli?
   = Uchalasi ham bitta mahsulot; farq — chegara qayerda. Oddiy monolitda chegara faqat kelishuv; modulli monolitda deploy bitta, lekin modullar bir-biriga faqat ommaviy API orqali kiradi va buni CI tekshiradi; mikroservislarda chegara — tarmoq, tranzaksiyalar taqsimlangan, operatsion xarajat yuqori. Ajratish asosli: boshqa masshtablash profili, boshqa til, alohida jamoa va reliz sur’ati, qat’iy izolyatsiya talabi.
2. Modul chegaralari qanday majburlanadi?
   = Har modul o‘z jadvallariga ega — boshqasiniki SQL bilan o‘qilmaydi; tashqariga faqat fasad yoki hodisalar ochiq (`index.ts`); Nest’da `exports` faqat shu fasadni beradi; CI’da `dependency-cruiser` yoki `eslint-plugin-boundaries` taqiqlangan import’da build’ni yiqitadi. Avtomatik tekshiruvsiz chegara bir necha oyda yo‘qoladi.
3. Hexagonal arxitekturada port va adapter nima; bog‘liqliklar qoidasi.
   = **Port** — domen e’lon qilgan interfeys: “menga vazifani saqlaydigan narsa kerak”. **Adapter** — uni aniq texnologiya bilan bajaruvchi: Prisma repository, testda xotiradagi fake. Qoida: bog‘liqlik **ichkariga** yo‘naladi — domen Nest, Prisma yoki HTTP’ni bilmaydi. Natija: biznes qoidalar bazasiz, tez testlanadi, texnologiya almashsa domen o‘zgarmaydi.
4. Invariant, value object va domen hodisasi nima?
   = **Invariant** — doim to‘g‘ri bo‘lishi shart qoida: “arxivlangan loyihaga vazifa qo‘shilmaydi”. **Value object** — ID’siz, o‘zgarmas, o‘z qoidasini o‘zi tekshiradigan qiymat: `Email`, `Money`. **Domen hodisasi** — bo‘lib o‘tgan muhim fakt, o‘tgan zamonda: `TaskCompleted`; boshqa modullar unga javob beradi, lekin yuborgan modul ularni bilmaydi.
5. Jarayon ichidagi hodisa va outbox farqi; at-least-once va idempotent iste’molchi.
   = Jarayon ichidagi hodisa (`EventEmitter`) tez va sodda, lekin server yiqilsa yo‘qoladi. **Outbox** hodisani biznes o‘zgarishi bilan **bitta tranzaksiyada** jadvalga yozadi, keyin alohida jarayon yetkazadi — yo‘qolmaydi. Lekin yetkazib, belgilab ulgurmasdan yiqilsa qayta yuboradi: **at-least-once**. Shuning uchun iste’molchi `event_id` ni eslab qoladi va takrorini o‘tkazib yuboradi. [Simulyatsiya](#lab-outbox)
6. Retry qachon zararli; jitter nima uchun kerak?
   = Xato vaqtinchalik bo‘lmasa (400, 401), amal idempotent bo‘lmasa yoki servis allaqachon ezilgan bo‘lsa: 3 qatlam × 3 urinish — 27 baravar yuk. Bitta qatlamda, kam marta, `Retry-After` ga rioya qilib urining. **Jitter** — tasodifiy qo‘shimcha kechikish: usiz bir vaqtda yiqilgan mingta mijoz bir vaqtda qaytib, servisni yana yiqitadi. [Buni ko‘ring](#lab-retry)
7. Circuit breaker holatlari va bulkhead nimadan himoya qiladi?
   = **Closed** — so‘rovlar o‘tadi, xatolar sanaladi; chegaradan oshsa **open** — so‘rov yuborilmay darhol xato qaytadi; belgilangan vaqtdan keyin **half-open** — bittasi sinab ko‘riladi, muvaffaqiyatli bo‘lsa yopiladi. Yiqilgan hamkorni kutib oqimlaringiz tugab qolishining oldini oladi. **Bulkhead** har bog‘liqlikka alohida limit beradi: PDF servisi osilsa, login baribir ishlaydi.
8. ADR nima, qanday tuziladi va nega o‘zgartirilmaydi?
   = **ADR** — bitta muhim qaror haqida 1 sahifa: kontekst, qaror, ko‘rilgan muqobillar, oqibatlar, holati. Repo’da `docs/adr/0007-….md`. O‘zgartirilmaydi, chunki uning qiymati — **o‘sha paytdagi** sabablar; fikr o‘zgarsa yangi ADR yoziladi va eskisi “bekor qilingan” deb belgilanadi. Yarim yildan keyin “nega bunday qilinganini” so‘ramaslik uchun.
:::

::: src
- [Martin Fowler: MonolithFirst](https://martinfowler.com/bliki/MonolithFirst.html)
- [Alistair Cockburn: Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/)
- [microservices.io: Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html)
- [AWS Architecture Blog: Exponential Backoff and Jitter](https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/)
- [Martin Fowler: CircuitBreaker](https://martinfowler.com/bliki/CircuitBreaker.html)
- [cockatiel](https://github.com/connor4312/cockatiel)
- [NestJS: Events](https://docs.nestjs.com/techniques/events)
- [NestJS: Task scheduling](https://docs.nestjs.com/techniques/task-scheduling)
- [OpenTelemetry: Node.js getting started](https://opentelemetry.io/docs/languages/js/getting-started/nodejs/)
- [OpenTelemetry JS SDK 3.0](https://opentelemetry.io/blog/2026/otel-js-sdk-3-0/)
- [OpenFeature](https://openfeature.dev/)
- [ADR: Michael Nygard — Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions)
- [The Twelve-Factor App](https://12factor.net/)
- [InfoQ: NestJS 12 — observability (2026-10)](https://www.infoq.com/news/2026/10/nestjs-12-observability/)
:::
