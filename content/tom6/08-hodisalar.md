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
lead: Vazifa yaratildi. Endi jurnalga yozish, xabar yuborish, qidiruvni yangilash kerak. Hammasini bitta funksiyada qilsangiz, email xizmati o‘chganda vazifa ham yaratilmaydi. Yechim — **hodisa**: “vazifa yaratildi” deb e’lon qilinadi, kimga kerak bo‘lsa, eshitib, o‘z ishini qiladi. Bobda shu usul, uning qiyinchiliklari (tartib, takrorlanish) va ko‘p qadamli ish yarmida to‘xtab qolsa nima qilish tushuntiriladi.
---

::: oddiy server / Voqea / “vazifa yaratildi” | konveyer / E’lon / tarqaladi | odam / Eshitganlar / o‘z ishini qiladi
Maktabda qo‘ng‘iroq chalinadi. Direktor har sinfga alohida bormaydi: kim eshitsa, o‘z ishini qiladi. Dasturda ham “vazifa yaratildi” deb e’lon qilinsa, xat yuboruvchi, qidiruv va jurnal o‘zi harakat qiladi. Bittasi kasal bo‘lsa, qolganlar davom etadi.
- Qismlarni bir-biridan mustaqil qilasiz
- Ko‘p qadamli ishni xatoda qaytarasiz
- Takror kelgan xabardan qo‘rqmaysiz
:::

## Buyruq va hodisa

Ikkalasi ham xabar, ma’nosi teskari: biri kimdandir ish so‘raydi, ikkinchisi bo‘lib o‘tgan ishni e’lon qiladi. Farqni bilmasangiz, qismlar yana bir-biriga bog‘lanib qoladi.

| | Buyruq | Hodisa |
|---|---|---|
| Ma’nosi | “Shuni qil” | “Shunday bo‘ldi” |
| Nomi | `SendInvoice` | `TaskCompleted` — bo‘lib o‘tgan ish |
| Kim oladi | Bitta aniq bajaruvchi | Hech kim yoki o‘nta eshituvchi |
| Rad etsa bo‘ladimi | Ha | Yo‘q, bo‘lib o‘tgan |
| Kim kimni biladi | Yuboruvchi bajaruvchini biladi | Yuboruvchi kim eshitishini **bilmaydi** |

**Nega kerak.** Qismlar bir-biriga bog‘lanib qolmaydi. Vazifalar bo‘limi “vazifa yakunlandi” deydi va ishini tugatadi. Ertaga yana bir eshituvchi qo‘shilsa, uning kodi o‘zgarmaydi.

### “Vazifa yaratildi” — to‘liq oqim

1. Vazifa va “vazifa yaratildi” degan yozuv **birga** saqlanadi: yo ikkalasi, yo hech biri. Yozuvlar turadigan jadval **outbox** deyiladi.
2. Alohida dastur bu jadvaldan o‘qib, navbatga qo‘yadi. O‘chib qolsa, qaytadan yuboradi, shuning uchun hodisa **kamida bir marta** ketadi (ba’zan ikki).
3. Uchta mustaqil eshituvchi: faollik jurnali, xabarnoma, qidiruv. Bittasi buzilsa, qolganlari ishlaydi.
4. Har biri `event_id` ga qarab, bu hodisani oldin ko‘rgan-ko‘rmaganini biladi.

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

::: izoh
`"id": "0193e7a2-…"` :: Takrorlanmas raqami: ikkinchi marta kelsa, taniladi.
`"version": 2` :: Hodisa shaklining versiyasi.
`"aggregate": { "type": "task", "id": "t_9001", "seq": 7 }` :: Qaysi vazifa va uning nechanchi o‘zgarishi.
`"data": { "completedBy": "u_7"` :: Hodisaning o‘zi: kim tugatdi.
:::

- **Qisqa** hodisada faqat raqam bo‘ladi, eshituvchi qolganini o‘zi so‘raydi. **To‘liq** hodisada hamma ma’lumot bor, lekin uning shaklini keyin o‘zgartirish qiyin.
- Yangi maydon **qo‘shish** mumkin. Nomini o‘zgartirish yoki o‘chirish — yangi versiya.
- Shaxsiy ma’lumot qo‘ymang: hodisalar yillab saqlanadi, odam “ma’lumotimni o‘chiring” desa, bajarib bo‘lmaydi.
- Eshituvchi ulgurmasa, navbat to‘lib boradi. Yo dasturlarni ko‘paytirasiz, yo yuboruvchini sekinlatasiz (**backpressure**), masalan, `429` qaytarib.

## Navbat yoki jurnal

Navbatdagi vazifa bajarilgach o‘chiriladi. Jurnaldagi yozuv esa qoladi va uni har kim o‘z tezligida qayta o‘qiy oladi.

| | Navbat (BullMQ, SQS, RabbitMQ) | Jurnal (Kafka, Redis Streams) |
|---|---|---|
| Nimaga o‘xshaydi | Vazifalar ro‘yxati | Kundalik |
| O‘qilgach | Xabar o‘chadi | Turaveradi: kunlar, oylar |
| Bir nechta eshituvchi | Har biriga alohida nusxa | Har biri qayergacha o‘qiganini eslaydi |
| Boshidan qayta o‘qish | Yo‘q | Ha: yangi dastur butun tarixni o‘qiydi |
| Tartib | Odatda va’da qilinmaydi | Bitta bo‘lak (partition) ichida qat’iy |
| Qachon | Ish taqsimlash: email, hisobot | Hodisalar oqimi, statistika |

Kafka’ni “zamonaviy” deb olmang, uni boqish alohida mutaxassislik. Soniyasiga minglab hodisagacha PostgreSQL va BullMQ yetadi.

### Tartib

“Yaratildi” va “o‘chirildi” teskari tartibda kelsa, o‘chirilgan vazifa qayta paydo bo‘ladi. Uch yechim:

- Bitta vazifaning hodisalari bitta bo‘lakka (partition) tushsin, u yerda tartib saqlanadi.
- Hodisada tartib raqami bor (`seq`): eshituvchi eskisini tashlab yuboradi, orada bittasi yo‘q bo‘lsa, kutadi (mashqda).
- Hodisa faqat “nimadir o‘zgardi” desin, eshituvchi hozirgi holatni bazadan o‘qisin.

## Saga: ko‘p qadamli amal

**Bu nima.** Bir nechta tizimga tegadigan ishni oxiriga yetkazish usuli: hammasi bajarilsin yoki bajarilganlari **teskari amal bilan qaytarilsin**.

::: sim saga | Uch holat. Ikkinchisida savolga javob bering, uchinchisida ish nega boshidan boshlanmaganiga e’tibor bering.
:::

::: sim hodisa-uslubi | Bir xil buyurtma ikki uslubda. “Nega to‘xtab qoldi?” degan savolga qayerda javob topiladi?
:::

Qoidalar:

1. Har qadamning qaytaruvchi amali bor: band qilish ↔ bandni bekor qilish, to‘lov ↔ pulni qaytarish. Qaytarib bo‘lmaydigani (yuborilgan SMS) eng oxirida tursin.
2. Qaytarishning o‘zi ham bajarilmay qolishi mumkin. Oxirigacha qayta uriniladi, bo‘lmasa, odamga xabar beriladi.
3. Har qadam ikki marta bajarilsa ham zararsiz bo‘lsin, buning uchun kalit beriladi: `order-77-pay`.
4. Holat har qadamdan **oldin va keyin** saqlanadi.
5. Oraliq holat foydalanuvchiga ko‘rinsin: “tasdiqlanmoqda” — xato emas, haqiqat.

::: tip Avval tranzaksiya
Hammasi bitta bazada bo‘lsa, Saga kerak emas: `BEGIN … COMMIT` yetadi.
:::

AI agentning ko‘p qadamli ishi ham shunday: “loyiha yarat → 5 ta vazifa qo‘sh → odamlarga ber → xabar yubor”. Uchinchi qadamda xato chiqsa, yarim loyiha qoladimi? Qaytarsa bo‘ladiganlari oldin, qaytmaydigani (xabar) oxirida va **odam tasdig‘i** bilan bo‘lsin.

**Tayyor vositalar.** Temporal, Inngest, Restate: kodni oddiy funksiya kabi yozasiz, har qadamdan keyin holat o‘zi saqlanadi, o‘chib qolsa, qolgan joyidan davom etadi. Besh va undan ko‘p qadamli ishlar uchun qo‘lda yozgandan ishonchliroq.

## CQRS

**Bu nima.** Yozish va o‘qishni **alohida** qilish. Yozganda qoidalar tekshiriladi, o‘qiganda esa ekran uchun oldindan tayyorlangan ma’lumot beriladi.

::: sim cqrs | Buyruq va so‘rov ikki alohida yo‘ldan yuradi. Keyin kechikish paytida ekranni ko‘ring.
:::

Uch daraja bor, hammasi birdan kerak emas:

1. Kodda ajratish: yozuvchi `CreateTask` va o‘quvchi `BoardQuery` — alohida funksiyalar, baza bitta. **Tekin** va deyarli doim foydali.
2. Shu bazada tayyor jadval (materialized view).
3. O‘qish uchun alohida baza, hodisalar bilan yangilanadi. Narxi: biroz kechikadi, ikki xil tuzilishni boqish kerak.

Uchinchisi — o‘qish yozishdan 100 barobar ko‘p bo‘lsa yoki ekranlar juda boshqacha bo‘lsa.

## Event sourcing

**Bu nima.** Hozirgi holatni emas, unga olib kelgan **hamma o‘zgarishlarni** saqlash. Bank hisobidek: qoldiq alohida yozilmaydi, u o‘tkazmalar yig‘indisidan chiqadi.

| Foydasi | Narxi |
|---|---|
| To‘liq tarix: kim, qachon, nima qildi | Hozirgi holatni bilish uchun yig‘ish kerak |
| Istalgan sanadagi holatni ko‘rish | Eski hodisa shakllarini **umrbod** tushunish kerak |
| Yangi hisobotni o‘tgan ma’lumotdan yasash | Shaxsiy ma’lumotni o‘chirish qiyin |
| Xatoni qayta takrorlab topish | Har ekran uchun alohida tayyor jadval |

### ADR: faollik jurnali uchun event sourcing kerakmi?

> **Vaziyat.** Mijozlar “kim nimani o‘zgartirdi” ni ko‘rmoqchi. Kuniga 1,2 mln o‘zgarish.
> **Qaror.** Yo‘q. Oddiy jadvallar, har o‘zgarishda `activity_logs` ga ham yozuv (bitta tranzaksiyada).
> **Yana nima bor edi.** To‘liq event sourcing: tarix o‘zi chiqadi, lekin har ekran uchun tayyor jadval, hodisa versiyalari kerak, butun jamoa o‘rganishi kerak.
> **Natija.** + oddiy so‘rovlar. − jurnal bilan holat farq qilib qolishi mumkin (test bilan tekshiriladi).
> **Qayta ko‘rish.** Qonun “istalgan sanadagi holatni isbotlash” ni talab qilsa, faqat to‘lov bo‘limi uchun.

Odatda javob shunday: tarix kerak, event sourcing — yo‘q. Hisob-kitob, ombor kabi **tarixning o‘zi asosiy** bo‘lgan joylar bundan mustasno.

## Tipik xatolar

- **Hodisa niqobidagi buyruq.** `UserCreated` ni faqat bitta dastur eshitsa va u ishlamasa hamma narsa buzilsa, bu aslida buyruq. To‘g‘ridan-to‘g‘ri chaqiring.
- **Uzun zanjir.** A → B → C → D → A. Hech kim to‘liq yo‘lni bilmaydi, aylanib qolishi ham mumkin. Har hodisaga umumiy raqam (`correlationId`) bering va boshqaruvchi qo‘ying.
- **Saqlashdan oldin e’lon qilish.** Hodisa ketdi, keyin saqlash bekor bo‘ldi. Hamma aslida yo‘q vazifa haqida biladi.
- **Bajarilmaganlar ro‘yxatiga (DLQ) qaramaslik.** 3 oydan keyin 40 000 ta yetib bormagan hodisa topiladi.
- **“Aynan bir marta yetadi” deb ishonish.** Hodisa kamida bir marta keladi, takrori zarar qilmasligini o‘zingiz ta’minlaysiz.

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
Soniyasiga 150 ta so‘rov keladi. 5 % i — import, har biri serverni **800 ms** band qiladi va oddiy sahifalar ham qotadi. Importni fonga chiqaring: navbat va fon dasturi (worker) orqali.

- Import API’da atigi 4 ms, worker’da 800 ms oladi (`ms` maydoni).
- `read` p95 i 150 ms gacha, xatosiz.
- Navbat yig‘ilib qolmasin: 5 soniyadan ko‘p kutilmasin.
- Pul — **$260** gacha.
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
