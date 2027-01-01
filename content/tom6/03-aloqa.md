---
num: 3
title: Aloqa: API uslublari, gateway va real-time
short: Aloqa uslublari
en: Communication — REST, GraphQL, gRPC, messaging, real-time
zone: blue
zonename: Asoslar
roadmap: System Design: 5, 16-haftalar
time: 5–6 soat
versions: HTTP/3 · GraphQL 2025-09 · gRPC · WebTransport (Baseline 2026-03)
lead: Tizim qismlari bir-biri bilan qanday gaplashadi? Biri so‘rab, javobni kutib turadimi, xabar qoldirib ketadimi yoki ochiq aloqada turadimi? Shu tanlovdan tezlik ham, bittasi o‘chganda nima bo‘lishi ham kelib chiqadi. Bobda doskadagi karta surilganda uni boshqalar bir zumda ko‘rishi uchun nima kerakligini ham ko‘rasiz.
---

::: oddiy telefon / Ilova / so‘raydi | router / Aloqa / turi har xil | server / Xizmat / javob beradi
Do‘stingizga qo‘ng‘iroq qilasiz (hozir javob kerak), SMS yozasiz (qachon ko‘rsa ham bo‘ladi) yoki telefonni yoqiq qoldirib gaplashib o‘tirasiz (doimiy aloqa). Dastur qismlari ham shunday gaplashadi. Noto‘g‘ri usul tanlansa, biri ikkinchisini kutib qoladi.
- REST, navbat va WebSocket’dan mosini tanlaysiz
- Doskani hammada birdan yangilaysiz
- Bittasi o‘chsa nima bo‘lishini oldindan bilasiz
:::

## Birinchi savol: kutish kerakmi?

Har aloqa oldidan bitta savol bering: so‘ragan tomon javobsiz davom eta oladimi?

| | Kutib turadi (sinxron) | Xabar qoldiradi (asinxron) |
|---|---|---|
| Qachon | Javob hozir kerak: narx, ruxsat, ro‘yxat | Keyinroq bo‘lsa ham bo‘ladi: email, hisobot |
| Ikkinchi tomon o‘chsa | Bu ham to‘xtaydi yoki kutib qoladi | Xabar navbatda kutib turadi |
| Qancha vaqt oladi | Hamma qismlarning yig‘indisi | Foydalanuvchi uchun bir zumda |
| Xatoni topish | Oson | Qiyinroq: xabarni kuzatib borish kerak |

Kutib turadigan aloqaning yashirin narxi bor. A → B → C → D ketma-ket bir-birini kutsa va har biri 99,9 % ishlasa, birgalikda 99,6 % bo‘ladi. Har qo‘shilgan qism tizimni sekinlashtiradi va ishonchliligini pasaytiradi.

::: sim aloqa-uslubi | TaskFlow’dagi bitta aloqani o‘ylang (masalan, API va AI servisi) va savollarga javob bering.
:::

## REST, GraphQL, gRPC, tRPC

Dasturlar bir-biridan ma’lumot so‘rashining to‘rt yo‘li:

| | Nima | Yaxshi tomoni | Yomon tomoni | Qachon |
|---|---|---|---|---|
| **REST** | Manzil va amal: `GET /tasks` | Hamma biladi, keshlash oson | Ortiqcha ma’lumot keladi yoki bir nechta so‘rov kerak | Ko‘p hollarda |
| **GraphQL** | So‘rovda kerakli maydonlar yoziladi | Faqat keragi keladi | Keshlash va himoyani o‘zingiz qilasiz | Har xil ilovalar: sayt, telefon, soat |
| **gRPC** | Oldindan kelishilgan ixcham shakl | Juda tez, xato shaklda yuborib bo‘lmaydi | Brauzerda to‘g‘ridan-to‘g‘ri ishlamaydi | O‘z dasturlaringiz orasida |
| **tRPC / Server Functions** | Serverdagi funksiyani oddiy funksiyadek chaqirish | Turlar o‘zi mos keladi | Faqat TypeScript, bitta loyiha | Kichik jamoa |

Ikkilansangiz — REST. GraphQL’ga o‘tish uchun aniq sabab bo‘lsin: “telefon ilovasi bitta ekranga 9 ta so‘rov yuboryapti”. Versiya, sahifalash, xato shakli — [2-tom, 3-bob](#t2-bob-3).

### Gateway va BFF

**API gateway** — hamma dasturlar oldidagi bitta eshik. Kim kirayotganini tekshiradi, juda ko‘p so‘rovni cheklaydi va kerakli dasturga yuboradi. Dastur bitta bo‘lsa, bu oddiy Nginx.

**BFF** (Backend for Frontend) — bitta ilova uchun yordamchi server: bir nechta joydan ma’lumot yig‘ib, ekranga tayyor holda beradi. Nuxt’dagi `server/` papkasi aynan shu. Unga biznes qoidalarini yozmang, faqat yig‘sin.

Bitta qoida: **muhim bo‘lmagan qism muhimini to‘xtatmasin**. Vazifalar bor, AI maslahati kelmadi — sahifa baribir ochilsin (mashqda yozasiz).

## Real-time: to‘rt usul

**Bu nima.** Serverda bo‘lgan o‘zgarish foydalanuvchi ekranida o‘zi paydo bo‘lishi, sahifani yangilamasdan.

::: sim realtime | To‘rt tugmani ketma-ket o‘ynating va har birida ikkita sonni kuzating: qancha kechikadi va nechta keraksiz so‘rov ketadi.
:::

| Usul | Qanday ishlaydi | Kechikish | Qiyinligi | Qachon |
|---|---|---|---|---|
| Polling | Brauzer har necha soniyada so‘raydi | Oraliqning yarmi | Eng oson | “To‘lov o‘tdimi?”, “fayl tayyormi?” |
| Long polling | Server yangilik chiqquncha javobni ushlab turadi | Deyarli yo‘q | Oson | Eski tarmoqlar, zaxira |
| **SSE** | Server ochiq javobga yozib turadi | Deyarli yo‘q | Oson, o‘zi qayta ulanadi | Bildirishnoma, jonli doska, AI javobi |
| **WebSocket** | Ikkalasi ham gapiradigan doimiy aloqa | Deyarli yo‘q | Hammasi sizda | Chat, o‘yin, birga tahrirlash |
| WebTransport | Yangi, bir nechta oqimli aloqa | Deyarli yo‘q | HTTP/3 kerak | Video, o‘yin |
| Push xabarnoma | Telefon tizimi orqali | Soniyalar | Tashqi xizmat | Ilova yopiq bo‘lsa |

Qanday tanlash: 5–10 soniya kechiksa bo‘ladimi — **polling**. Faqat server gapiradimi — **SSE**. Ikkalasi tez-tez gapiradimi — **WebSocket**.

### Bir nechta nusxa bilan real-time

Aziz birinchi serverga ulangan, Malikaning o‘zgarishi esa ikkinchisiga keldi. Aziz buni bilishi uchun serverlar o‘zaro gaplashishi kerak:

```ts
// har nusxada: hodisani hammaga e’lon qilish va o‘z mijozlariga tarqatish
await redis.publish(`board:${id}`, JSON.stringify(event))
sub.subscribe(`board:${id}`, msg => { for (const c of clients.get(id) ?? []) c.write(`id: ${seq}\ndata: ${msg}\n\n`) })
```

::: izoh
`redis.publish(` :: O‘zgarishni hamma serverlarga e’lon qiladi.
`sub.subscribe(` :: Har server e’lonni eshitadi.
`for (const c of clients.get(id) ?? []) c.write(` :: Va o‘ziga ulangan odamlarga yuboradi.
:::

Redis bu xabarni **saqlamaydi**: server shu lahzada uzilgan bo‘lsa, xabar yo‘qoladi. Shuning uchun:

1. Haqiqiy ma’lumot — bazada. Jonli xabar faqat tezroq bildirish uchun.
2. Har xabarning tartib raqami bor. Brauzer qayta ulanganda oxirgi raqamini aytadi, server oradagilarini beradi.
3. Uzoq uzilib qolsa, hamma ma’lumotni qaytadan yuklash osonroq.

### Miqyosda nima buziladi

- **Ulanishlar ko‘payadi.** Har ochiq ulanish xotira oladi (~10–50 KB). Bitta Node serveri 10 000+ tasini ushlaydi, lekin tizim chegaralarini (`ulimit`) oshirish kerak.
- **Yangilash paytida.** Server o‘chsa, minglab odam **birdan** qayta ulanadi va ikkinchi serverni ham to‘xtatadi. Har biri tasodifiy vaqt kutib ulansin (jitter).
- **Bitta xabar ko‘payadi.** 5 000 kishilik xonada bitta xabar — 5 000 ta yuborish. Kursor harakati soniyasiga 20 marta bo‘lsa — 100 000. Yechim: har 50 ms da faqat oxirgi holatni yuborish.
- **Ruxsat eskiradi.** Aloqa ochilganda tekshirilgan huquq soatlab o‘zgarmaydi. Odam jamoadan chiqarilsa, uning ulanishini ham yopish kerak.

## Webhook: tashqi tizimga xabar

**Bu nima.** Voqea bo‘lganda boshqa kompaniyaning manziliga o‘zingiz xabar yuborasiz: `POST https://hamkor.uz/hook`. Hamkor har soniyada “to‘lov o‘tdimi?” deb so‘rab turmaydi.

U begona server, shuning uchun: xabar navbat orqali yuboriladi, 5–10 soniyadan ortiq kutilmaydi, bo‘lmasa qayta uriniladi, haqiqiyligi uchun imzo qo‘yiladi, takrorni taniy olishi uchun `event_id` beriladi. [Simulyatsiya](#lab-webhook), amaliyoti — [2-tom, 10-bob](#t2-bob-10).

## Tipik xatolar

- **Hamma joyda WebSocket.** Kuniga ikki marta o‘zgaradigan narxga doimiy ulanish kerak emas.
- **Hammasini kutib turish.** Izoh saqlash → email → AI xulosa → javob. Odam 6 soniya kutadi, email xizmati o‘chsa, izoh ham saqlanmaydi.
- **Nginx SSE xabarlarini yig‘ib qo‘yadi.** `proxy_buffering off` va `proxy_read_timeout` yozilmasa, xabarlar birdan keladi yoki 60 soniyada aloqa uziladi.
- **Faqat jonli xabarga ishonish.** Noutbuk uxlab uyg‘ondi, doska ikki soatlik eski. Sahifa qayta ochilganda (`visibilitychange`) ma’lumotni yangilang.
- **GraphQL’da cheksiz ichma-ich so‘rov.** `user { tasks { user { tasks …` bitta so‘rov bazani to‘xtatib qo‘yadi. Chuqurlikni cheklang.

::: sec
- WebSocket’da brauzerning CORS himoyasi **yo‘q**. Qaysi saytdan ulanayotganini (`Origin`) server o‘zi tekshirsin, aks holda begona sayt foydalanuvchi nomidan ulanadi.
- Kalitni manzilga yozmang (`wss://…?token=`): u yozuvlarda qoladi. Bir martalik qisqa kalit ishlating.
- Xona nomi brauzerdan kelsa, odam shu xonaning a’zosimi, har safar tekshiring.
:::

## Mashqlar

:::: ex o‘rta | Yarim javob ham javob
Dashboard uch manbadan yig‘iladi. `dashboard(deps, { timeout })` yozing: `deps = { tasks, members, ai }` — uchtasi ham Promise qaytaradigan funksiya.

- Uchalasi **parallel** chaqiriladi, har biriga `timeout` ms beriladi.
- `tasks` — majburiy: u yiqilsa yoki kechiksa, funksiya ham rad etilsin (`throw`).
- `members` va `ai` — ikkinchi darajali: ishlamasa, o‘rniga `[]` va `null`.
- Natija: `{ tasks, members, ai, degraded }`, bu yerda `degraded` — ishlamagan qismlar nomi.
::: ans
```js
const withTimeout = (p, ms) => {
  let t
  return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(new Error('timeout')), ms) })]).finally(() => clearTimeout(t))
}
async function dashboard(deps, { timeout }) {
  const call = name => withTimeout(Promise.resolve().then(deps[name]), timeout)
  const [tasks, members, ai] = await Promise.allSettled([call('tasks'), call('members'), call('ai')])
  if (tasks.status === 'rejected') throw tasks.reason
  const degraded = []
  const or = (r, name, fallback) => { if (r.status === 'fulfilled') return r.value; degraded.push(name); return fallback }
  return { tasks: tasks.value, members: or(members, 'members', []), ai: or(ai, 'ai', null), degraded }
}
```
`Promise.resolve().then(fn)` — funksiya sinxron xato tashlasa ham u rad etilgan Promise’ga aylanadi. `degraded` ni frontendga bering: “Tavsiyalar hozir mavjud emas” degan kichik yozuv jimgina yo‘qolgan blokdan yaxshi.
:::
::::

:::: ex o‘rta | O‘tkazib yuborilgan hodisalar
SSE mijozi uzilib, `Last-Event-ID` bilan qaytdi. `EventLog` sinfini yozing:

- `new EventLog(capacity)` — oxirgi `capacity` ta hodisani saqlaydi;
- `append(data)` — `1, 2, 3…` raqam beradi va `{ id, data }` qaytaradi;
- `since(lastId)` — `{ reset, events }`:
  - `lastId` dan keyingi hodisalar to‘liq bor bo‘lsa — `{ reset: false, events: […] }`;
  - oradagi hodisalar allaqachon o‘chib ketgan bo‘lsa — `{ reset: true, events: [] }`: mijoz holatni to‘liq qayta yuklasin;
  - `lastId` yo‘q (`null`) — yangi mijoz: `{ reset: true, events: [] }`;
  - `lastId` serverdagidan katta (server qayta ishga tushgan) — ham `reset`.
::: ans
```js
class EventLog {
  constructor(capacity) { this.capacity = capacity; this.items = []; this.last = 0 }
  append(data) {
    const e = { id: ++this.last, data }
    this.items.push(e)
    if (this.items.length > this.capacity) this.items.shift()
    return e
  }
  since(lastId) {
    if (lastId === null || lastId === undefined || lastId > this.last) return { reset: true, events: [] }
    const oldest = this.items.length ? this.items[0].id : this.last + 1
    if (lastId < oldest - 1) return { reset: true, events: [] }
    return { reset: false, events: this.items.filter(e => e.id > lastId) }
  }
}
```
Chegaraviy holat: eng eski saqlangan hodisa 8 bo‘lsa, `lastId = 7` ga hamma narsani bera olamiz, `6` ga — yo‘q. Redis Streams’dagi `XADD … MAXLEN` va `XREAD` aynan shu ishni bajaradi.
:::
::::

:::: ex qiyin | Kursorlarni birlashtirish
Doskada 30 kishi, har biri soniyasiga 20 marta kursor joyini yuboradi. Har harakatni alohida tarqatish — soniyasiga 18 000 xabar. `createBroadcaster(send, ms)` yozing:

- `push(key, value)` — yangi holat. Birinchi `push` dan **`ms` o‘tib** hamma yig‘ilgan narsa **bitta** `send(obj)` bilan ketadi: `{ key: oxirgi qiymat }`;
- bitta kalitning faqat oxirgi qiymati yuboriladi;
- yuborilgach, yangi `push` gacha hech qanday taymer ishlamaydi;
- `flush()` — kutmasdan darhol yuborish (bo‘sh bo‘lsa — hech narsa); `stop()` — yig‘ilganini tashlab, taymerni to‘xtatish.
::: ans
```js
function createBroadcaster(send, ms) {
  let batch = null, timer = null
  const flush = () => {
    clearTimeout(timer); timer = null
    if (!batch) return
    const out = Object.fromEntries(batch); batch = null
    send(out)
  }
  return {
    push(key, value) {
      batch ??= new Map()
      batch.set(key, value)
      timer ??= setTimeout(flush, ms)
    },
    flush,
    stop() { clearTimeout(timer); timer = null; batch = null },
  }
}
```
Bu debounce emas: debounce har yangi harakatda taymerni orqaga suradi va to‘xtovsiz oqimda **hech qachon** yubormaydi. Bizga esa har 50 ms da kafolatli yangilanish kerak. Oraliq holatlarni tashlab yuborish faqat **holat** uchun mumkin (kursor joyi); **hodisa**lar uchun (“izoh qo‘shildi”) — yo‘q.
:::
::::

:::: ex o‘rta | Qaysi kanal?
TaskFlow uchun har vaziyatga aloqa usulini tanlang va bir jumlada asoslang:

1. eksport fayli tayyor bo‘lganini bilish
2. AI javobining so‘zma-so‘z chiqishi
3. ikki kishi bitta hujjatni birga tahrirlashi
4. ilova yopiq bo‘lganda “sizga vazifa berildi”
5. billing servisi identity’dan ruxsat so‘rashi (ichki, sekundiga 5 000)
6. hamkor CRM’ga yangi mijoz haqida xabar
::: ans
1. **Polling** har 3–5 s (`ETag` bilan) yoki SSE. Eksport daqiqalab davom etadi, 3 soniya farq qilmaydi.
2. **SSE**: faqat server gapiradi, bitta javob.
3. **WebSocket** + CRDT kutubxonasi (Yjs): ikki tomon ham tez-tez yozadi, ziddiyatlarni CRDT hal qiladi.
4. **Push xabarnoma** (web push / FCM): ulanish yo‘q, brauzer yopiq.
5. **gRPC** yoki ichki HTTP keep-alive bilan, natijani 30–60 s keshlab. Yaxshirog‘i — ruxsatlarni token’ga yozib, chaqiruvning o‘zini yo‘q qilish.
6. **Webhook**: navbat, imzo, retry. Hamkor bizdan so‘ramaydi, biz ham uni kutmaymiz.
:::
::::

::: q
1. Sinxron va asinxron aloqa orasida qanday tanlaysiz?
   = Chaqiruvchi javobsiz davom eta oladimi? Javob hozir kerak bo‘lsa — sinxron. Keyinroq bo‘lsa ham bo‘ladi — navbat: qabul qiluvchi yiqilsa ham xabar kutadi, foydalanuvchi esa tez javob oladi.
2. GraphQL’ning REST’ga nisbatan narxi nimada?
   = HTTP kesh ishlamaydi (hammasi `POST /graphql`), N+1 ni DataLoader bilan yechish, chuqur va qimmat so‘rovlardan himoya, maydon darajasida ruxsat — hammasini o‘zingiz qilasiz.
3. SSE yetadigan joyda nega WebSocket olmaysiz?
   = SSE — oddiy HTTP: cookie, proksi, HTTP/2 ishlaydi va brauzer o‘zi qayta ulanib, `Last-Event-ID` yuboradi. WebSocket’da qayta ulanish, ping, tiklash va ruxsatni o‘zingiz yozasiz. [Solishtiring](#lab-realtime)
4. API ikki nusxada, WebSocket xabari yarim foydalanuvchiga yetmayapti. Nega?
   = Mijozlar turli nusxalarga ulangan, hodisa faqat bittasiga keldi. Nusxalar orasida Redis pub/sub (yoki Socket.IO adapter) kerak.
5. Real-time kanalga nega haqiqat manbai sifatida ishonib bo‘lmaydi?
   = Xabar yo‘qolishi mumkin: uzilish, uxlagan noutbuk, pub/sub saqlamaydi. Haqiqat — bazada. Mijoz raqam bo‘yicha o‘tkazib yuborganini so‘raydi yoki holatni qayta yuklaydi.
6. BFF nima va unga nima yozilmaydi?
   = Bitta mijoz turi uchun yig‘uvchi qatlam: bir nechta manbani parallel chaqirib, ekranga mos shakl beradi. Biznes qoidalar yozilmaydi — ular servisda, aks holda har BFF’da takrorlanadi.
:::

::: src
- [MDN: Server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events)
- [MDN: WebSocket](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)
- [WebTransport — Baseline holati](https://web-platform-dx.github.io/web-features-explorer/features/webtransport/)
- [GraphQL spetsifikatsiyasi](https://spec.graphql.org/)
- [gRPC: Core concepts](https://grpc.io/docs/what-is-grpc/core-concepts/)
- [Sam Newman: Backends For Frontends](https://samnewman.io/patterns/architectural/bff/)
:::
