---
num: 6
title: Kesh: tizim darajasida
short: Kesh
en: Caching across the system — layers, invalidation, failure, performance budget
zone: teal
zonename: Ma’lumotlar
roadmap: System Design: 15, 28-haftalar
time: 5–6 soat
versions: Redis 8 · HTTP Caching (RFC 9111) · Core Web Vitals 2026
lead: Kesh qo‘shish — bir soatlik ish, uni to‘g‘ri tozalash — bir umrlik. Redis buyruqlari va cache-aside 3-tomda bor edi. Bu yerda savol kattaroq: keshni qaysi qatlamga qo‘yamiz, qancha xotira yetadi, eskirgan ma’lumotga qancha chidaymiz va kesh yiqilganda tizim tirik qoladimi.
---

## Kesh qayerda turadi

**Vazifasi.** Bir marta bajarilgan ishning natijasini foydalanuvchiga yaqinroq joyda saqlash.

::: sim kesh-qatlam | Avval “Qayerda topildi”, keyin “Tozalash”: qaysi nusxani qaytarib olib bo‘lmaydi?
:::

Har qatlam oldidan uch savol:

1. **Javob hammaga bir xilmi?** Ha — CDN. Tashkilotga bog‘liq — Redis, kalitda `tenant`. Shaxsiy — ko‘pincha kesh shart emas.
2. **Qancha eskirsa bo‘ladi?** 1 daqiqa, 1 soat, umuman mumkin emas? Buni dasturchi emas, mahsulot egasi aytadi.
3. **Necha marta o‘qiladi, necha marta o‘zgaradi?** Bir marta o‘qilib, bir marta o‘zgaradigan narsani keshlash — zarar.

## Qancha xotira yetadi

::: sim kesh-hajmi | Hajmni 5 % dan 20 % ga suring, keyin “Ommaboplik farqi”ni 0 ga tushiring: kesh qachon yordam bermaydi?
:::

Ko‘pchilik tizimda ommaboplik keskin farq qiladi (Zipf qonuni): mashhur 20 % ma’lumot so‘rovlarning ~80 % ini oladi. Shuning uchun **ozgina** xotira katta foyda beradi, keyin egri chiziq yotib qoladi.

Hit rate’dagi oxirgi foizlar nega muhim? Bazaga tushadigan yuk — **miss** ulushi:

| Hit rate | 2 000 so‘rov/s dan bazaga |
|---|---|
| 80 % | 400 |
| 90 % | 200 |
| 95 % | 100 |
| 99 % | 20 |

90 % dan 80 % ga tushish “10 % yomonlashdi” emas — baza yuklamasi **ikki baravar** oshdi.

## Yangilash strategiyalari

| Strategiya | Qanday | Qachon |
|---|---|---|
| **Cache-aside** | Yo‘q bo‘lsa bazadan ol, saqla; yozganda **o‘chir** | Standart. [Simulyatsiya](#lab-kesh) |
| Read-through | Kesh o‘zi bazadan oladi | CDN aynan shunday |
| Write-through | Yozish ham kesh, ham bazaga | O‘qish yozishdan keyin darhol bo‘lsa |
| Write-behind | Avval kesh, keyin fonda bazaga | Hisoblagichlar: yo‘qolsa chidasa bo‘ladi |
| **Stale-while-revalidate** | Eskisini darhol ber, fonda yangila | Bosh sahifa, ro‘yxatlar: hech kim kutmaydi |

### Invalidatsiya

Uch usul, soddaligi bo‘yicha:

1. **TTL.** “60 soniya eskirsa bo‘ladi” — boshqa hech narsa kerak emas. Ko‘pincha shuning o‘zi yetadi.
2. **O‘chirish.** Yozuvdan keyin kalitni `DEL`. Muammo: bitta o‘zgarish nechta kalitga ta’sir qiladi? Vazifa nomi o‘zgardi — doska, ro‘yxat, qidiruv, hisobot…
3. **Versiya yoki teg.** Kalitga guruh versiyasi qo‘shiladi: `board:7:v42`. Guruh o‘zgarsa — `v43`, eskilar o‘z-o‘zidan ishlatilmay qoladi va TTL bilan o‘chadi. O‘chirish O(1), kalitlar ro‘yxatini yig‘ish shart emas (mashqda yozasiz).

::: warn Yangilamang, o‘chiring
Yozganda keshdagi qiymatni **yangi qiymatga almashtirish** mantiqli tuyuladi. Lekin ikki parallel yozuv bazaga A, B tartibida, keshga B, A tartibida tushishi mumkin — kesh TTL tugaguncha noto‘g‘ri. O‘chirish xavfsizroq: keyingi o‘qish bazadan oladi.
:::

### Kesh kaliti — xavfsizlik chegarasi

Kalitda javobga ta’sir qiladigan **hamma narsa** bo‘lsin: tenant, til, rol, sahifa raqami. Bittasi unutilsa — begona ma’lumot. Ortiqchasi bo‘lsa (`utm_source`, tartibi har xil parametrlar) — hit rate tushadi.

## Kesh yiqilganda

Kesh “tezlashtirgich” sifatida qo‘shiladi. Olti oydan keyin baza kichraytiriladi, chunki yuklama kam — va kesh jimgina **majburiy** qismga aylanadi. Redis qayta ishga tushsa, hamma so‘rov birdan bazaga tushadi.

Himoya:

- **Takrorlash.** Ikkinchi nusxa va avtomatik almashish.
- **Zaxira.** Baza keshsiz kamida muhim yo‘llarni ko‘tarsin — yiliga bir marta tekshirib ko‘ring.
- **Cheklash.** Kesh yo‘qligida bazaga ketadigan parallel so‘rovlarni limitlang, ortig‘iga eskirgan yoki soddalashtirilgan javob.
- **Bitta so‘rov (single-flight).** Mashhur kalit tugaganda 500 ta so‘rov emas, bittasi bazaga borsin, qolganlar kutsin.
- **TTL jitter.** Hamma kalitga aniq 3 600 s qo‘ysangiz, ular bir vaqtda tugaydi. `3600 ± 10 %`.
- **Isitish.** Deploy’dan keyin eng mashhur 1 000 kalitni oldindan to‘ldirish.

[Simulyatorning 4-topshirig‘i](#lab-arxitektura) aynan shu haqda.

## AI javoblarini keshlash

Token qimmat, shuning uchun kesh bu yerda pulni to‘g‘ridan-to‘g‘ri tejaydi. Uch xili bor:

| | Nima saqlanadi | Xavfi |
|---|---|---|
| Prompt kesh (provayderda) | Promptning o‘zgarmas boshi | Deyarli yo‘q: javob baribir yangi |
| Aniq javob keshi | `xesh(model + prompt + hujjat versiyasi)` → javob | Hujjat o‘zgarsa, kalitda versiya bo‘lsin |
| Semantik kesh | Savol **ma’nosi** yaqin bo‘lsa — eski javob | “Obunani bekor qilish” va “obunani tiklash” juda yaqin! Yuqori chegara, tor soha |

Vazifa xulosasi: `summary:{taskId}:{updatedAt}:{promptVersion}` — vazifa o‘zgarmaguncha qayta hisoblanmaydi. Batafsil — [12-bob](#t6-bob-12).

## Frontend tezligi va performance budjeti

**Vazifasi.** Tezlik asta-sekin yo‘qoladi: har hafta +20 KB. Budjet — oldindan kelishilgan chegara, undan oshgan PR to‘xtaydi.

Core Web Vitals — foydalanuvchilarning 75 % ida bajarilishi kerak:

| O‘lchov | Nima | Yaxshi |
|---|---|---|
| **LCP** | Asosiy mazmun qachon ko‘rindi | ≤ 2,5 s |
| **INP** | Bosgandan keyin ekran qachon javob berdi | ≤ 200 ms |
| **CLS** | Sahifa qanchalik “sakradi” | ≤ 0,1 |

Bularni nima buzadi va kesh qayerda yordam beradi:

- **LCP** — sekin server (CDN, SSR kesh), katta rasm (`avif`, `srcset`, `fetchpriority="high"`), bloklovchi JS.
- **INP** — asosiy oqimni band qilgan uzoq JS: bo‘laklash, web worker, kamroq hydration.
- **CLS** — o‘lchamsiz rasm va kech yuklangan shrift: `width`/`height`, `font-display`.

```json
{ "ci": { "assert": { "assertions": {
  "resource-summary:script:size": ["error", { "maxNumericValue": 180000 }],
  "largest-contentful-paint":     ["error", { "maxNumericValue": 2500 }],
  "cumulative-layout-shift":      ["error", { "maxNumericValue": 0.1 }]
} } } }
```

Bu — Lighthouse CI sozlamasi: budjetdan oshsa, CI qizil. Statik fayllar esa nomida xesh bilan bir yilga keshlanadi, `index.html` — hech qachon (`no-cache`): aks holda deploy’dan keyin brauzer eski, o‘chirilgan JS fayllarni so‘raydi.

## Tipik xatolar

- **Keshni o‘lchamaslik.** Hit rate 12 % — demak kesh faqat murakkablik qo‘shyapti.
- **Kesh bilan yomon so‘rovni yashirish.** 4 soniyalik so‘rov keshlandi. Har miss — baribir 4 soniya. Avval indeks.
- **`null` ni keshlamaslik.** Yo‘q narsani qayta-qayta so‘rash (bot, o‘chirilgan havola) har safar bazaga boradi. Qisqa TTL bilan “yo‘q”ni ham saqlang.
- **Cheksiz xotira.** `maxmemory` va siyosat qo‘yilmagan Redis to‘ladi va yozishni rad etadi. Kesh uchun `allkeys-lru`.
- **Foydalanuvchi xotirasidagi nusxa.** Brauzerga `max-age=86400` bilan yuborilgan xato sahifani qaytarib ololmaysiz.

## Mashqlar

:::: ex o‘rta | Eskisini ber, fonda yangila
`createSwr(load, { ttl, stale, now })` yozing — `get(key)` metodi bilan:

- qiymat `ttl` ms dan yangi — keshdan;
- `ttl` dan eski, lekin `ttl + stale` dan yangi — **eskisini darhol** qaytaradi va fonda bitta yangilash boshlaydi;
- undan ham eski yoki yo‘q — `load(key)` ni kutadi;
- bitta kalit uchun bir vaqtda faqat **bitta** `load` ishlaydi: parallel so‘rovlar o‘sha natijani kutadi;
- fondagi yangilash yiqilsa — eski qiymat qoladi, xato tashqariga chiqmaydi. Kutilayotgan `load` yiqilsa — `get` rad etiladi va xato keshlanmaydi.
::: ans
```js
function createSwr(load, { ttl, stale, now = Date.now }) {
  const data = new Map(), flying = new Map()
  const refresh = key => {
    if (!flying.has(key)) {
      flying.set(key, Promise.resolve().then(() => load(key))
        .then(value => { data.set(key, { value, at: now() }); return value })
        .finally(() => flying.delete(key)))
    }
    return flying.get(key)
  }
  return {
    async get(key) {
      const hit = data.get(key), age = hit ? now() - hit.at : Infinity
      if (age < ttl) return hit.value
      if (age < ttl + stale) { refresh(key).catch(() => {}); return hit.value }
      return refresh(key)
    },
  }
}
```
HTTP’dagi `stale-while-revalidate` sarlavhasi, Nuxt’ning `swr` qoidasi va TanStack Query aynan shu g‘oya. `catch(() => {})` ni unutsangiz, fondagi xato “unhandled rejection” bo‘lib, Node jarayonini yiqitadi.
:::
::::

:::: ex o‘rta | To‘g‘ri kesh kaliti
`cacheKey(req)` yozing. `req = { method, path, query, tenant, locale }`, natija — matn yoki `null` (keshlanmaydi):

- faqat `GET` va `HEAD` keshlanadi, ikkalasi bitta kalitga tushadi;
- `tenant` yo‘q bo‘lsa — `null`: noma’lum egali javob keshlanmaydi;
- `query` parametrlari nomi bo‘yicha saralanadi; `utm_…`, `fbclid`, `gclid` tashlab yuboriladi; bo‘sh qiymatlilar (`''`, `null`, `undefined`) ham;
- nom va qiymatlar `encodeURIComponent` bilan yoziladi — `a=1&b=2` degan **qiymat** boshqa so‘rov bilan adashmasin;
- yo‘l oxiridagi `/` olib tashlanadi (`/` ning o‘zi qoladi);
- format: `tenant|locale|/yo‘l?a=1&b=2`, `locale` yo‘q bo‘lsa — `uz`. Parametrsiz bo‘lsa `?` ham yo‘q.
::: ans
```js
const TRACK = /^(utm_|fbclid$|gclid$)/
function cacheKey({ method, path, query = {}, tenant, locale = 'uz' }) {
  if (!['GET', 'HEAD'].includes(method) || !tenant) return null
  const p = path.length > 1 ? path.replace(/\/+$/, '') || '/' : path
  const q = Object.keys(query)
    .filter(k => !TRACK.test(k) && query[k] !== '' && query[k] !== null && query[k] !== undefined)
    .sort()
    .map(k => `${encodeURIComponent(k)}=${encodeURIComponent(query[k])}`)
    .join('&')
  return `${encodeURIComponent(tenant)}|${locale}|${p}${q ? '?' + q : ''}`
}
```
`tenant` ni ham kodlaymiz: nomi `a|en` bo‘lgan tashkilot boshqa tashkilot kalitini yasab olmasin. Bu — kesh zaharlanishi (cache poisoning) hujumining oddiy ko‘rinishi.
:::
::::

:::: ex qiyin | Teg bo‘yicha tozalash
Bitta vazifa o‘zgarsa, unga bog‘liq hamma kesh yozuvlari eskirsin — ularni qidirib yurmasdan. `TagCache` yozing:

- `set(key, value, tags)`, `get(key)` — yo‘q yoki eskirgan bo‘lsa `undefined`;
- `invalidate(tag)` — shu tegli **hamma** yozuvlarni bekor qiladi, **O(1)** da: yozuvlarni aylanib chiqmaydi;
- `set` dan keyin bo‘lgan `invalidate` ta’sir qiladi, undan oldingisi — yo‘q;
- `size` — xotiradagi yozuvlar soni; `get` eskirganini topsa, xotiradan ham o‘chiradi.
::: ans
```js
class TagCache {
  constructor() { this.data = new Map(); this.versions = new Map() }
  #v(tag) { return this.versions.get(tag) ?? 0 }
  set(key, value, tags = []) {
    this.data.set(key, { value, tags: tags.map(t => [t, this.#v(t)]) })
  }
  get(key) {
    const e = this.data.get(key)
    if (!e) return undefined
    if (e.tags.some(([t, v]) => this.#v(t) !== v)) { this.data.delete(key); return undefined }
    return e.value
  }
  invalidate(tag) { this.versions.set(tag, this.#v(tag) + 1) }
  get size() { return this.data.size }
}
```
Yozuv tegning **o‘sha paytdagi versiyasini** eslab qoladi. Versiya oshsa, eski yozuvlar o‘z-o‘zidan yaroqsiz. Redis’da: `MGET tag:project:7 tag:user:3` va kalit ichidagi versiyalarni solishtirish. Nuxt, Next.js va CDN’lardagi “cache tags” ham shunday ishlaydi.
:::
::::

:::: ex o‘rta | Redis o‘chgan kun
Tizim keshga suyanib qolgan: 900 so‘rov/s, 95 % i o‘qish, `hit: 0.9`. 20-soniyada bitta Redis nusxasi yiqiladi. **Ikki sinov** o‘tsin: (1) nusxa yiqilganda va (2) 20-soniyada kesh butunlay **tozalanganda** (`flush`) — xato 1 % gacha, p95 400 ms gacha. Byudjet — **$430**. API: 5 ta `m`.
::: ans
```yaml
components:
  lb:    { type: lb, managed: true }
  api:   { type: service, replicas: 5, size: m }
  cache: { type: cache, hit: 0.9, replicas: 2 }
  db:    { type: db, size: l }

routes:
  read:  { path: [lb, api, cache, db], share: 0.95 }
  write: { path: [lb, api, db], share: 0.05, write: true }
```
Ikkinchi nusxa yiqilishdan himoya qiladi, lekin **tozalashdan** emas: ikkala nusxa ham bo‘shaydi. Shu payt baza hamma o‘qishni ko‘radi: 855 × 2 + 45 × 5 ≈ 1,9 yadro. `m` (2 yadro) — 97 %, navbat portlaydi; `l` — 48 %. Kesh bor ekan deb bazani kichraytirishning narxi shu.
:::
::::

::: q
1. Hit rate 90 % dan 80 % ga tushsa, baza uchun nima o‘zgaradi?
   = Bazaga miss’lar tushadi: 10 % edi, 20 % bo‘ldi — yuklama ikki baravar. Shuning uchun hit rate’ni emas, miss’lar sonini kuzatish foydaliroq.
2. Ommabopligi teng taqsimlangan ma’lumotda kesh nega yordam bermaydi?
   = 10 % xotira so‘rovlarning faqat 10 % ini yopadi. Kesh kuchi — kichik qism ko‘p so‘ralishida (Zipf). [Sinab ko‘ring](#lab-kesh-hajmi)
3. Yozganda keshni nega yangilamasdan, o‘chirish tavsiya qilinadi?
   = Parallel yozuvlar bazaga va keshga har xil tartibda tushishi mumkin — keshda eski qiymat qolib ketadi. O‘chirilsa, keyingi o‘qish bazadan to‘g‘risini oladi.
4. Stale-while-revalidate qanday ishlaydi va qayerda mumkin emas?
   = Eskirgan qiymat darhol beriladi, yangisi fonda olinadi — hech kim kutmaydi. Qoldiq, ruxsat, narx kabi eskirishi mumkin bo‘lmagan joyda ishlatilmaydi.
5. Kesh qanday qilib “tezlashtirgich”dan “majburiy qism”ga aylanadi?
   = Baza yuklamasi kamaygach, uni kichraytirishadi yoki trafik o‘sadi. Endi keshsiz baza ko‘tarmaydi: Redis yiqilishi butun tizimni yiqitadi. Yiliga bir marta keshsiz sinab ko‘ring.
6. Kesh kalitida tenant unutilsa nima bo‘ladi?
   = Bir tashkilot javobi boshqasiga ko‘rinadi — eng og‘ir sizib chiqish, log’da esa hammasi `200`. Kalitga javobga ta’sir qiladigan hamma narsa kiradi.
7. LCP, INP, CLS nimani o‘lchaydi?
   = LCP — asosiy mazmun ko‘ringan vaqt (≤ 2,5 s), INP — bosishga javob (≤ 200 ms), CLS — sahifaning kutilmagan siljishi (≤ 0,1). Foydalanuvchilarning 75 % ida bajarilsin.
:::

::: src
- [RFC 9111: HTTP Caching](https://www.rfc-editor.org/rfc/rfc9111)
- [web.dev: Web Vitals](https://web.dev/articles/vitals)
- [Lighthouse CI: Assertions](https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/configuration.md)
- [Redis: Key eviction](https://redis.io/docs/latest/develop/reference/eviction/)
- [AWS: Caching best practices](https://aws.amazon.com/caching/best-practices/)
- [Facebook: Scaling Memcache](https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf)
:::
