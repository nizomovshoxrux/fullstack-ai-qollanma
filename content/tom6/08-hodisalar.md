---
num: 8
title: Hodisalar, Saga, CQRS va event sourcing
short: Hodisalar
en: Event-driven architecture, sagas, CQRS, event sourcing
zone: coral
zonename: Taqsimlangan tizim
roadmap: System Design: 18–19, 21, 23, 29-haftalar
time: 6–7 soat
versions: BullMQ 6 · Redis Streams · Kafka 4 · Temporal
lead: Vazifa yaratildi — endi log yozilishi, xabar yuborilishi, qidiruv indeksi yangilanishi kerak. Hammasini bitta funksiyaga tiqsangiz, email xizmati yiqilganda vazifa ham yaratilmaydi. Hodisalar bu bog‘lanishni uzadi. Evaziga yangi savollar keladi: tartib, takror, yarim bajarilgan amal. Navbatning o‘zi 3-tomda edi — bu yerda uning ustiga quriladigan arxitektura.
---

## Buyruq va hodisa

| | Buyruq | Hodisa |
|---|---|---|
| Ma’nosi | “Shuni qil” | “Shunday bo‘ldi” |
| Nomi | `SendInvoice` | `TaskCompleted` — o‘tgan zamon |
| Kim oladi | Bitta aniq bajaruvchi | Hech kim yoki o‘nta tinglovchi |
| Rad etsa bo‘ladimi | Ha | Yo‘q — bo‘lib o‘tdi |
| Kim kimni biladi | Yuboruvchi bajaruvchini biladi | Yuboruvchi tinglovchilarni **bilmaydi** |

**Vazifasi.** Hodisa qismlarni ajratadi: Tasks moduli “vazifa yakunlandi” deydi va ishini tugatadi. Ertaga beshinchi tinglovchi (gamifikatsiya, analitika) qo‘shilsa, Tasks kodi o‘zgarmaydi.

### “Vazifa yaratildi” — to‘liq oqim

Roadmap’ning 21-haftalik mashqi:

1. Bitta tranzaksiya: `tasks` ga qator + `outbox` ga hodisa. Ikkalasi yoki hech biri.
2. Relay outbox’dan o‘qib, navbatga qo‘yadi. Yiqilsa — qayta: hodisa **kamida bir marta** ketadi.
3. Uch mustaqil iste’molchi: faollik jurnali, xabarnoma, qidiruv indeksi. Har birining o‘z navbati, o‘z tezligi, o‘z xatosi.
4. Har iste’molchi `event_id` bo‘yicha takrorni taniydi.

Outbox nega kerakligi — [simulyatsiya](#lab-outbox), kodi — [3-tom, 8-bob](#t3-bob-8).

### Hodisa ichida nima bo‘ladi

```json
{
  "id": "0193e7a2-…",            // takrorni tanish uchun
  "type": "task.completed",
  "version": 2,                   // sxema versiyasi
  "occurredAt": "2026-12-24T09:15:02Z",
  "tenantId": "t_42",
  "aggregate": { "type": "task", "id": "t_9001", "seq": 7 },   // shu vazifaning 7-o‘zgarishi
  "data": { "completedBy": "u_7", "title": "Hisobot" }
}
```

- **Yupqa** hodisa (faqat id) — iste’molchi qolganini so‘raydi: har doim yangi holat, lekin qo‘shimcha so‘rov. **Boy** hodisa — mustaqil, lekin sxemasi — ochiq shartnoma.
- O‘zgartirish qoidasi: maydon **qo‘shish** mumkin, nomini o‘zgartirish yoki o‘chirish — yangi versiya.
- Shaxsiy ma’lumotni solmang: hodisalar yillab saqlanadi, “meni o‘chiring” degan talabni bajarib bo‘lmay qoladi.
- Iste’molchi ulgurmasa-chi? Navbat o‘sa boshlaydi. Yechim — worker qo‘shish yoki **backpressure**: yuboruvchini sekinlatish, sig‘maganini `429` bilan qaytarish. Cheksiz navbat muammoni yo‘q qilmaydi, faqat kechiktiradi.

## Navbat yoki jurnal

| | Navbat (BullMQ, SQS, RabbitMQ) | Jurnal (Kafka, Redis Streams) |
|---|---|---|
| O‘qilgach | Xabar o‘chadi | Turaveradi (kunlar, oylar) |
| Bir nechta iste’molchi guruhi | Har biriga nusxa kerak | Har guruh o‘z joyini (offset) eslaydi |
| Qayta o‘ynash | Yo‘q | Ha: yangi servis tarixni boshidan o‘qiydi |
| Tartib | Odatda kafolatsiz | Bitta partition ichida qat’iy |
| Qachon | Ish taqsimlash: email, hisobot | Hodisalar oqimi, analitika, ko‘p tizim |

Kafka’ni “zamonaviy” deb olmang: uni ekspluatatsiya qilish alohida mutaxassislik. Soniyasiga minglab hodisagacha PostgreSQL outbox + BullMQ yetadi.

### Tartib

“Yaratildi” va “o‘chirildi” teskari tartibda kelsa — o‘chirilgan vazifa qayta paydo bo‘ladi. Uch yo‘l:

- Bitta obyektning hodisalari bitta **partition**ga (kalit = `task_id`) — tartib saqlanadi.
- Hodisada `seq` bor: iste’molchi eskisini tashlab yuboradi, orada bo‘shliq bo‘lsa — kutadi yoki qayta so‘raydi (mashqda).
- Tartibga bog‘liq bo‘lmagan ishlov: hodisa “nimadir o‘zgardi” deydi, iste’molchi hozirgi holatni bazadan o‘qiydi.

## Saga: ko‘p qadamli amal

**Vazifasi.** Bir nechta bazaga tegadigan amalni tranzaksiyasiz izchil tugatish: hammasi bajarilsin yoki bajarilgani **qoplansin** (kompensatsiya).

::: sim saga | Uch holat. Ikkinchisida savolga javob bering, uchinchisida orkestrator nega boshidan boshlamaganiga e’tibor bering.
:::

::: sim hodisa-uslubi | Bir xil buyurtma ikki uslubda. “Nega to‘xtab qoldi?” degan savolga qayerda javob topiladi?
:::

Qoidalar:

1. Har qadamning **kompensatsiyasi** bor: band qilish ↔ bandni yechish, to‘lov ↔ qaytarish. Yo‘q bo‘lsa (yuborilgan SMS) — uni eng oxiriga qo‘ying.
2. Kompensatsiya ham yiqilishi mumkin — u **oxirigacha** qayta uriniladi, keyin odamga xabar beriladi.
3. Har qadam idempotent, kaliti amaldan yasalgan: `order-77-pay`.
4. Holat har qadamdan **oldin va keyin** saqlanadi.
5. Oraliq holat foydalanuvchiga ko‘rinadi: “tasdiqlanmoqda” degan status — xato emas, haqiqat.

::: tip Avval tranzaksiya
Hammasi bitta PostgreSQL’da bo‘lsa, Saga kerak emas: `BEGIN … COMMIT`. Mikroservisga bo‘lingan jamoalar ko‘pincha bepul turgan narsani qaytadan yozadi.
:::

AI agentning ko‘p qadamli amali ham Saga: “loyiha yarat → 5 vazifa qo‘sh → odamlarga tayinla → xabar yubor”. Uchinchi qadamda xato — yarim loyiha qoldimi? Reja: qaytarsa bo‘ladigan amallar oldin, qaytmaydigani (xabar) — oxirida va **odam tasdig‘i** bilan.

**Tayyor vositalar.** Temporal, Inngest, Restate — “durable execution”: kodni oddiy funksiya kabi yozasiz, har `await` dan keyin holat saqlanadi, yiqilsa o‘sha joydan davom etadi. 5+ qadamli yoki kunlab davom etadigan jarayonlar uchun qo‘lda yozgandan ishonchliroq.

## CQRS

**Vazifasi.** O‘qish va yozish uchun **alohida model**: yozish — qoidalar va normallashgan jadvallar, o‘qish — ekranga tayyor ko‘rinish.

::: sim cqrs | Buyruq va so‘rov ikki alohida yo‘ldan yuradi. Keyin kechikish paytida ekranni ko‘ring.
:::

Darajalari bor, hammasi bir zumda kerak emas:

1. Kodda ajratish: `CreateTask` buyrug‘i va `BoardQuery` — boshqa funksiyalar, bitta baza. **Bepul**, deyarli har doim foydali.
2. Bitta bazada materialized view yoki agregat jadval.
3. Alohida o‘qish ombori (Elasticsearch, Redis), hodisalar bilan yangilanadi. Narxi: eventual consistency, proyeksiyani qayta qurish, ikki sxema.

Uchinchi daraja — o‘qish va yozish yuklamasi 100 baravar farq qilsa yoki ko‘rinishlar juda boshqacha bo‘lsa.

## Event sourcing

**Vazifasi.** Holatni emas, unga olib kelgan **hodisalarni** saqlash. Hozirgi holat — ularning yig‘indisi. Bank hisobi: qoldiq emas, o‘tkazmalar ro‘yxati haqiqat.

| Beradi | Narxi |
|---|---|
| To‘liq audit: kim, qachon, nega | “Hozirgi holat” uchun yig‘ish yoki snapshot |
| Istalgan sanadagi holat | Hodisa sxemasini **abadiy** qo‘llab-quvvatlash |
| Yangi hisobotni tarixdan qurish | Shaxsiy ma’lumotni o‘chirish qiyin (kripto-o‘chirish) |
| Xatoni takrorlab topish | Har bir so‘rov uchun proyeksiya |

### ADR: faollik jurnali uchun event sourcing kerakmi?

> **Kontekst.** Mijozlar “kim nimani o‘zgartirdi” ni so‘rayapti. Kuniga 1,2 mln o‘zgarish.
> **Qaror.** Yo‘q. Oddiy jadvallar + har o‘zgarishda `activity_logs` ga yozuv (o‘sha tranzaksiyada).
> **Muqobil.** To‘liq event sourcing: audit bepul keladi, lekin har ekran uchun proyeksiya, hodisa versiyalari, jamoaning hammasi o‘rganishi kerak.
> **Oqibatlar.** + oddiy so‘rovlar. − jurnal bilan holat farq qilib qolishi mumkin (test bilan qoplanadi).
> **Qayta ko‘rish.** Qonuniy talab “istalgan sanadagi holatni isbotlash” paydo bo‘lsa — faqat billing moduli uchun.

Odatda javob shunday: audit kerak, event sourcing — yo‘q. Hisob-kitob, ombor, sud ishlari kabi **tarixning o‘zi mahsulot** bo‘lgan joylar istisno.

## Tipik xatolar

- **Hodisa orqali buyruq.** `UserCreated` ni eshitib, faqat bitta servis ishlasa va u ishlamasa hamma narsa buzilsa — bu yashirin buyruq. Ochiq chaqiring.
- **Hodisalar zanjiri.** A → B → C → D → A. Hech kim to‘liq oqimni bilmaydi, cheksiz aylana paydo bo‘ladi. `correlationId` va orkestrator.
- **Tranzaksiyadan oldin e’lon qilish.** Hodisa ketdi, keyin `ROLLBACK`. Hamma mavjud bo‘lmagan vazifa haqida biladi.
- **DLQ’ni kuzatmaslik.** 3 oydan keyin 40 000 ta yetib bormagan hodisa topiladi.
- **“Exactly once” ga ishonish.** Yetkazish — kamida bir marta, natija — idempotentlik bilan bir marta.

## Mashqlar

:::: ex o‘rta | Tartibsiz kelgan hodisalar
Iste’molchi vazifaning ko‘rinishini yangilaydi, lekin hodisalar takror va tartibsiz kelishi mumkin. `createProjection()` yozing:

- `apply(event)` — `event = { id, seq, patch }`, `id` — obyekt, `seq` — 1 dan boshlab o‘suvchi;
- faqat **navbatdagi** `seq` qo‘llanadi: `patch` ko‘rinishga `Object.assign` qilinadi;
- eskisi yoki takrori — e’tiborsiz: `'dup'`; oldinga o‘tib ketgani — saqlab qo‘yiladi: `'held'`; qo‘llangani — `'ok'` va undan keyin navbati kelgan saqlanganlar ham ketma-ket qo‘llanadi;
- `view(id)` — ko‘rinish yoki `undefined`; `gaps()` — kutib turgan obyektlar: `[{ id, need }]`, `need` — yetishmayotgan `seq`.
::: ans
```js
function createProjection() {
  const items = new Map()
  const at = id => { if (!items.has(id)) items.set(id, { seq: 0, view: undefined, held: new Map() }); return items.get(id) }
  return {
    apply({ id, seq, patch }) {
      const it = at(id)
      if (seq <= it.seq || it.held.has(seq)) return 'dup'
      if (seq > it.seq + 1) { it.held.set(seq, patch); return 'held' }
      let next = patch
      while (next !== undefined) {
        it.view = Object.assign(it.view ?? {}, next)
        it.seq++
        next = it.held.get(it.seq + 1)
        it.held.delete(it.seq + 1)
      }
      return 'ok'
    },
    view: id => items.get(id)?.view,
    gaps: () => [...items].filter(([, it]) => it.held.size).map(([id, it]) => ({ id, need: it.seq + 1 })),
  }
}
```
`gaps()` bir daqiqadan ko‘p bo‘sh bo‘lmasa — hodisa yo‘qolgan: obyektni to‘liq qayta yuklash kerak. Shuning uchun “tarixni qayta so‘rash” yo‘li har doim bo‘lsin.
:::
::::

:::: ex qiyin | Saga orkestratori
`runSaga(steps, ctx, journal)` yozing. `steps` — `{ name, run(ctx), undo(ctx) }` massivi, `undo` bo‘lmasligi mumkin. `journal` — oldingi urinishdan qolgan yozuvlar massivi (bo‘sh bo‘lishi mumkin), unga `{ step, status }` qo‘shib borasiz.

- Qadam boshlanishidan oldin `started`, tugagach `done` yoziladi. Jurnalda `done` bo‘lgan qadam **qayta bajarilmaydi**; `started` bo‘lib qolgani — qaytadan (qadamlar idempotent).
- Qadam xato tashlasa: `failed` yoziladi, so‘ng `done` bo‘lganlarning `undo` si **teskari tartibda** chaqiriladi, har biridan keyin `undone`. `undone` bo‘lgani qayta qaytarilmaydi.
- `undo` yiqilsa — ko‘pi bilan 3 marta uriniladi; baribir bo‘lmasa `stuck` yoziladi va qolganlari davom etadi.
- Natija: `{ ok: true }` yoki `{ ok: false, error, stuck: [nomlar] }`. Jurnalda `failed` bor holda qayta chaqirilsa — oldinga emas, qaytarishda davom etadi (`error` — `null`).
::: ans
```js
async function runSaga(steps, ctx, journal) {
  const has = (step, status) => journal.some(j => j.step === step && j.status === status)
  const log = (step, status) => journal.push({ step, status })
  let error = null, failed = journal.some(j => j.status === 'failed')
  if (!failed) {
    for (const s of steps) {
      if (has(s.name, 'done')) continue
      log(s.name, 'started')
      try { await s.run(ctx); log(s.name, 'done') }
      catch (e) { log(s.name, 'failed'); error = e; failed = true; break }
    }
  }
  if (!failed) return { ok: true }
  const stuck = []
  for (const s of [...steps].reverse()) {
    if (!has(s.name, 'done') || has(s.name, 'undone')) continue
    let ok = !s.undo
    for (let i = 0; i < 3 && !ok; i++) { try { await s.undo(ctx); ok = true } catch { /* qayta uriniladi */ } }
    log(s.name, ok ? 'undone' : 'stuck')
    if (!ok) stuck.push(s.name)
  }
  return { ok: false, error, stuck }
}
```
`started` nega yoziladi? Yiqilgandan keyin “so‘raldi, javob noma’lum” holatini bilish uchun: to‘lov provayderidan **o‘sha kalit** bilan qayta so‘raysiz. Haqiqiy tizimda jurnal — baza jadvali, urinishlar orasida backoff, `stuck` — odamga alert.
:::
::::

:::: ex o‘rta | Hodisalardan holat
`task_events (id, task_id, seq, type, data jsonb, at)` jadvalida hodisalar bor: `created` (`{"title","status"}`), `renamed` (`{"title"}`), `moved` (`{"status"}`), `deleted`. **Bitta so‘rov** bilan hozirgi doskani chiqaring: `task_id`, `title`, `status`, `changes` (hodisalar soni). O‘chirilgan vazifalar chiqmasin, tartib — `task_id`.
::: ans
```sql
SELECT task_id,
       (array_agg(data->>'title'  ORDER BY seq DESC) FILTER (WHERE data ? 'title'))[1]  AS title,
       (array_agg(data->>'status' ORDER BY seq DESC) FILTER (WHERE data ? 'status'))[1] AS status,
       count(*)::int AS changes
FROM task_events
GROUP BY task_id
HAVING NOT bool_or(type = 'deleted')
ORDER BY task_id;
```
“Oxirgi ma’lum qiymat” — har maydon uchun alohida: nom 1-hodisada, status 5-hodisada o‘zgargan bo‘lishi mumkin. Har o‘qishda bunday yig‘ish qimmat — shuning uchun event sourcing’da natija **proyeksiya** jadvalida saqlanadi.
:::
::::

:::: ex oson | Og‘ir ish API ichida
150 so‘rov/s, shundan 5 % i — import: har biri **800 ms** protsessor oladi va shu tufayli oddiy sahifalar ham qotadi. Dizaynni tuzating: import navbat va worker orqali o‘tsin. API’da import yo‘li atigi 4 ms oladi, worker’da — 800 ms (`ms` maydoni). Talab: `read` p95 i 150 ms gacha, xatosiz, navbat o‘smasin (kechikish 5 s gacha), byudjet — **$260**.
::: ans
```yaml
components:
  lb:     { type: lb, managed: true }
  api:    { type: service, replicas: 3, size: s }
  jobs:   { type: queue }
  worker: { type: worker, replicas: 8, size: s, ms: 800 }
  db:     { type: db, size: s }

routes:
  read:   { path: [lb, api, db], share: 0.95 }
  import: { path: [lb, api, jobs, worker, db], share: 0.05, write: true, ms: { api: 4, worker: 800, db: 10 } }
```
7,5 import/s × 0,8 s = 6 yadro ish. 6 ta worker — 100 %: navbat asta o‘sadi va hech qachon bo‘shamaydi. 8 ta — 75 %. Navbat **ishni kamaytirmaydi**, faqat uni foydalanuvchi yo‘lidan chetga oladi va cho‘qqini tekislaydi.
:::
::::

::: q
1. Buyruq va hodisa farqi nima?
   = Buyruq — kelajak uchun iltimos, bitta bajaruvchi bor va rad etishi mumkin. Hodisa — bo‘lib o‘tgan fakt, kim tinglashini yuboruvchi bilmaydi.
2. Navbat va jurnal (log) orasida qanday tanlaysiz?
   = Ishni taqsimlab, bajarilgach unutish kerak bo‘lsa — navbat. Bir nechta mustaqil tizim o‘qishi, tarixni qayta o‘ynash yoki qat’iy tartib kerak bo‘lsa — jurnal.
3. Saga’da kompensatsiya nega “o‘chirish” emas?
   = Boshqa bazalar allaqachon `COMMIT` qilgan va ta’siri tashqarida: pul yechilgan, xabar ketgan. Kompensatsiya — yangi, qoplaydigan amal; tarixda ikkalasi ham qoladi. [Simulyatsiya](#lab-saga)
4. Orkestratsiya va xoreografiya: qaysi biri qachon?
   = Qadamlar ketma-ketligi muhim, xatoda qaytarish kerak — orkestratsiya: oqim bitta joyda. Mustaqil reaksiyalar (log, indeks, xabar) — xoreografiya.
5. CQRS’ning eng arzon ko‘rinishi qanday?
   = Bitta bazada, kodda ajratilgan: buyruqlar qoidalarni tekshiradi, so‘rovlar to‘g‘ridan-to‘g‘ri ekranga mos SQL yozadi. Alohida o‘qish ombori — keyingi, qimmat daraja.
6. Audit kerak. Event sourcing kerakmi?
   = Odatda yo‘q: o‘zgarish bilan bitta tranzaksiyada audit jadvaliga yozish yetadi. Event sourcing — tarixning o‘zi mahsulot bo‘lgan joyda (hisob-kitob) va narxi yuqori.
7. Hodisalar tartibsiz kelsa, iste’molchi nima qiladi?
   = Har obyekt uchun `seq` ni tekshiradi: eskisini tashlaydi, oldinga o‘tganini ushlab turadi, bo‘shliq to‘lmasa — holatni qayta yuklaydi. Yoki bitta obyektni bitta partition’ga yuborib, tartibni saqlaydi.
:::

::: src
- [Martin Fowler: What do you mean by “Event-Driven”?](https://martinfowler.com/articles/201701-event-driven.html)
- [microservices.io: Saga](https://microservices.io/patterns/data/saga.html)
- [Martin Fowler: CQRS](https://martinfowler.com/bliki/CQRS.html)
- [Martin Fowler: Event Sourcing](https://martinfowler.com/eaaDev/EventSourcing.html)
- [Temporal: Documentation](https://docs.temporal.io/)
- [Jay Kreps: The Log](https://engineering.linkedin.com/distributed-systems/log-what-every-software-engineer-should-know-about-real-time-datas-unifying)
:::
