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
lead: Qismlar bir-biri bilan qanday gaplashadi — so‘rab kutadimi, xabar qoldirib ketadimi yoki ochiq liniyada turadimi? Shu tanlov tizimning tezligi, chidamliligi va murakkabligini belgilaydi. Kanban doskasida karta surilganda uni boshqalar bir zumda ko‘rishi uchun nima kerakligini shu yerda ko‘rasiz.
---

## Birinchi savol: kutish kerakmi?

**Vazifasi.** Har aloqa oldidan bitta savol: chaqiruvchi javobsiz davom eta oladimi?

| | Sinxron (so‘rov-javob) | Asinxron (xabar) |
|---|---|---|
| Qachon | Javob hozir kerak: narx, ruxsat, ro‘yxat | Ish keyinroq bo‘lsa ham bo‘ladi: email, hisobot, indeks |
| Qabul qiluvchi yiqilsa | Chaqiruvchi ham yiqiladi yoki kutadi | Xabar navbatda kutadi |
| Kechikish | Zanjirdagi hamma qismlar yig‘indisi | Foydalanuvchi uchun — faqat navbatga yozish |
| Kuzatish | Oson: bitta so‘rov | Qiyinroq: trace’ni xabar orqali uzatish kerak |

Sinxron zanjirning narxi ko‘rinmaydi: A → B → C → D, har biri 99,9 % ishlasa, zanjir 99,6 %. Har qo‘shimcha sinxron chaqiruv mavjudlikni pasaytiradi, kechikishni oshiradi.

::: sim aloqa-uslubi | TaskFlow’dagi bitta aloqani o‘ylang (masalan, API va AI servisi) va savollarga javob bering.
:::

## REST, GraphQL, gRPC, tRPC

| | Kuchli tomoni | Zaif tomoni | Qachon |
|---|---|---|---|
| **REST + OpenAPI** | Hamma biladi, HTTP kesh, oddiy | Ortiqcha yoki kam ma’lumot, ko‘p so‘rov | Ochiq API, ko‘pchilik ilovalar |
| **GraphQL** | Mijoz kerakli maydonni o‘zi tanlaydi | Kesh, N+1, og‘ir so‘rov himoyasi — sizda | Ko‘p xil mijoz (web, iOS, Android), boy graf |
| **gRPC** | Tez, qat’iy sxema, oqim | Brauzerda to‘g‘ridan-to‘g‘ri yo‘q, o‘qib bo‘lmaydi | Ichki servislar orasida |
| **tRPC / Server Functions** | Sxemasiz, tiplar TypeScript’dan | Faqat TypeScript, bitta repo | Kichik jamoa, monorepo |

Ikkilansangiz — REST. GraphQL’ga o‘tish uchun aniq og‘riq bo‘lsin: “mobil ilova bitta ekranga 9 ta so‘rov yuboryapti”. Versiyalash, pagination, xato formati — [2-tom, 3-bob](#t2-bob-3).

### Gateway va BFF

**API gateway** — hamma servis oldidagi bitta eshik: TLS, autentifikatsiya, rate limit, yo‘naltirish. Bitta servis bo‘lsa, bu — oddiy Nginx.

**BFF** (Backend for Frontend) — aynan bitta mijoz uchun yupqa qatlam: bir nechta servisdan yig‘ib, ekranga mos javob beradi. Nuxt’ning `server/` papkasi — tayyor BFF. Unga biznes qoida yozmang: faqat yig‘ish va shakl.

Yig‘ishda bitta qoida bor: **ikkinchi darajali qism birinchi darajalini yiqitmasin**. Dashboard’da vazifalar bor, AI maslahati yo‘q bo‘lsa — sahifa baribir ochilsin (mashqda yozasiz).

## Real-time: to‘rt usul

**Vazifasi.** Serverda bo‘lgan o‘zgarishni foydalanuvchi so‘ramasdan yetkazish.

::: sim realtime | To‘rt tugmani ketma-ket o‘ynating va har birida ikkita sonni kuzating: kechikish va behuda so‘rovlar.
:::

| Usul | Yo‘nalish | Kechikish | Qiyinligi | Qachon |
|---|---|---|---|---|
| Polling | mijoz → server | oraliqning yarmi | eng oson | Holat kutish: to‘lov, eksport |
| Long polling | mijoz → server | ~RTT | oson | Eski proksilar, zaxira usul |
| **SSE** | server → mijoz | ~RTT | oson, o‘zi qayta ulanadi | Bildirishnoma, jonli doska, AI oqimi |
| **WebSocket** | ikki tomonlama | ~RTT/2 | hammasi sizda | Chat, kursorlar, o‘yin, birga tahrirlash |
| WebTransport | ikki tomonlama, ko‘p oqim | ~RTT/2 | yangi, HTTP/3 kerak | Video, o‘yin: yo‘qolgan paketni kutmaslik |
| Push xabarnoma | server → qurilma | soniyalar | tashqi xizmat | Ilova yopiq bo‘lsa |

Qaror tartibi: 5–10 soniya kechiksa bo‘ladimi? — **polling**. Faqat server gapiradimi? — **SSE**. Ikkalasi tez-tez gapiradimi? — **WebSocket**.

### Bir nechta nusxa bilan real-time

Ulanish — holat: Aziz 1-nusxaga ulangan, Malikaning o‘zgarishi 2-nusxaga keldi. Nusxalar o‘zaro gaplashishi kerak:

```ts
// har nusxada: hodisani hammaga e’lon qilish va o‘z mijozlariga tarqatish
await redis.publish(`board:${id}`, JSON.stringify(event))
sub.subscribe(`board:${id}`, msg => { for (const c of clients.get(id) ?? []) c.write(`id: ${seq}\ndata: ${msg}\n\n`) })
```

Redis pub/sub xabarni **saqlamaydi**: nusxa shu lahzada uzilgan bo‘lsa — yo‘qoldi. Shuning uchun:

1. Haqiqat manbai — baza. Real-time — faqat “tezroq xabar berish”.
2. Har hodisada o‘suvchi raqam bor. Mijoz qayta ulanganda oxirgi raqamini aytadi, server o‘tkazib yuborilganini beradi.
3. Uzilish uzoq bo‘lsa — hodisalarni terib o‘tirmasdan, holatni to‘liq qayta yuklash.

### Miqyosda nima buziladi

- **Ulanishlar soni.** Har ochiq ulanish — xotira (~10–50 KB) va fayl deskriptori. Bitta Node nusxasi 10 000+ ulanishni ushlaydi, lekin `ulimit` va LB limitlarini oshirish kerak.
- **Deploy.** Nusxa o‘chganda minglab mijoz **birdan** qayta ulanadi. Mijozda tasodifiy kechikish (jitter), serverda ulanishlarni asta yopish.
- **Fan-out.** 5 000 kishilik xonada bitta xabar — 5 000 ta yuborish. Soniyasiga 20 ta kursor harakati — 100 000. Yechim — **birlashtirish**: har 50 ms da oxirgi holatni bitta xabar qilib yuborish.
- **Ruxsat eskiradi.** WebSocket ochilganda tekshirilgan huquq 3 soat o‘zgarmay turadi. A’zolik bekor bo‘lsa — ulanishni yopadigan hodisa kerak.

## Webhook: tashqi tizimga xabar

Hamkor tizim “to‘lov o‘tdimi?” deb har soniyada so‘ramasin — o‘zingiz aytasiz: `POST https://hamkor.uz/hook`. Bu — begona server, demak: navbat orqali, timeout 5–10 s, retry, imzo, takrorni taniydigan `event_id`, yetkazilmaganlar ro‘yxati va “qayta yuborish” tugmasi. [Simulyatsiya](#lab-webhook), amaliyoti — [2-tom, 10-bob](#t2-bob-10).

## Tipik xatolar

- **Hamma joyda WebSocket.** Kuniga ikki marta o‘zgaradigan narx uchun doimiy ulanish.
- **Sinxron zanjir.** Izoh saqlash → email → AI xulosa → javob. Foydalanuvchi 6 soniya kutadi, email xizmati yiqilsa — izoh ham saqlanmaydi.
- **Nginx SSE’ni buferlaydi.** `proxy_buffering off` va `proxy_read_timeout` unutilgan: hodisalar to‘planib, birdan keladi yoki 60 soniyada uziladi.
- **Real-time’ga ishonib, qayta yuklamaslik.** Noutbuk uxlab uyg‘ondi, doska ikki soatlik eski. `visibilitychange` da holatni yangilang.
- **GraphQL’da cheksiz chuqurlik.** `user { tasks { user { tasks …` — bitta so‘rov bazani yiqitadi. Chuqurlik, narx limiti va faqat ro‘yxatdagi so‘rovlar (persisted queries).

::: sec
- WebSocket’da CORS **yo‘q**: `Origin` ni server o‘zi tekshiradi, aks holda begona sayt foydalanuvchi cookie’si bilan ulanadi (CSWSH).
- Token’ni URL’ga yozmang (`wss://…?token=`) — u log’larga tushadi. Qisqa muddatli bir martalik “chipta” oling.
- Xona nomini mijozdan olgan bo‘lsangiz, a’zolikni har `subscribe` da tekshiring.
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
TaskFlow uchun har vaziyatga aloqa usulini tanlang va bir jumlada asoslang: (1) eksport fayli tayyor bo‘lganini bilish; (2) AI javobining so‘zma-so‘z chiqishi; (3) ikki kishi bitta hujjatni birga tahrirlashi; (4) ilova yopiq bo‘lganda “sizga vazifa berildi”; (5) billing servisi identity’dan ruxsat so‘rashi (ichki, sekundiga 5 000); (6) hamkor CRM’ga yangi mijoz haqida xabar.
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
