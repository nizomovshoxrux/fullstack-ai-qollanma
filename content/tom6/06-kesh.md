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
lead: **Kesh** — bir marta tayyorlangan javobni eslab qolish, keyingi safar qayta hisoblamaslik uchun. Uni qo‘shish oson, eskirganini o‘z vaqtida tozalash qiyin. Bobda keshni qayerga qo‘yish, qancha joy yetishi, ma’lumot qancha eskirsa bo‘lishi va kesh o‘chib qolsa tizim nima qilishi tushuntiriladi.
---

::: oddiy telefon / Savol / takrorlanadi | xotira / Kesh / eslab turadi | server / Server / kamroq ishlaydi
Kimdir kuniga yuz marta soat so‘rasa, har safar o‘rningizdan turib qaramaysiz: bir daqiqa oldingi javobni aytasiz. Kesh shu. Muammo — javob eskirib qolishi. Shuning uchun har javobning yoshi bo‘ladi.
- Keshni qaysi qavatga qo‘yishni bilasiz
- Qancha eskirsa bo‘lishini belgilaysiz
- Kesh o‘chganda tizim yiqilmaydigan qilasiz
:::

## Kesh qayerda turadi

Tayyor javob besh joyda turishi mumkin: brauzerda, CDN’da, serverning xotirasida, Redis’da va bazaning o‘zida. Foydalanuvchiga yaqin bo‘lgani sari tezroq.

::: sim kesh-qatlam | Avval “Qayerda topildi”, keyin “Tozalash”: qaysi nusxani qaytarib olib bo‘lmaydi?
:::

Keshlashdan oldin uch savol:

1. **Javob hammaga bir xilmi?** Ha bo‘lsa — CDN’da. Tashkilotga bog‘liq bo‘lsa — Redis’da, kalitda tashkilot raqami bilan. Bitta odamniki bo‘lsa, ko‘pincha kesh kerak emas.
2. **Qancha eskirsa bo‘ladi?** 1 daqiqa, 1 soat, umuman mumkin emasmi? Buni dasturchi emas, loyiha egasi aytadi.
3. **Necha marta o‘qiladi, necha marta o‘zgaradi?** Bir marta o‘qilib, bir marta o‘zgaradigan narsani keshlashdan foyda yo‘q.

## Qancha xotira yetadi

::: sim kesh-hajmi | Hajmni 5 % dan 20 % ga suring, keyin “Ba’zilari qanchalik ko‘proq so‘raladi” surgichini 0 ga tushiring: kesh qachon yordam bermaydi?
:::

Odatda ma’lumotning 20 foizi so‘rovlarning 80 foizini oladi: mashhur mahsulotlar, bosh sahifa (Zipf qonuni). Shuning uchun **ozgina** joy katta foyda beradi, undan keyin yana qo‘shish deyarli yordam bermaydi.

**Hit rate** — so‘rovlarning qancha foiziga javob keshdan topilgani. Oxirgi foizlar nega muhim? Bazaga **topilmaganlari** tushadi:

| Keshdan topildi | Soniyasiga 2 000 so‘rovdan bazaga |
|---|---|
| 80 % | 400 |
| 90 % | 200 |
| 95 % | 100 |
| 99 % | 20 |

90 dan 80 foizga tushsa, “10 foiz yomonlashdi” emas — bazaga tushadigan yuk **ikki barobar** oshdi.

## Yangilash strategiyalari

Ma’lumot o‘zgardi, keshda esa eskisi turibdi. Uni kim va qachon yangilaydi? Besh xil kelishuv bor, ko‘pchilikka birinchisi yetadi.

| Nomi | Qanday ishlaydi | Qachon |
|---|---|---|
| **Cache-aside** | Keshda yo‘q bo‘lsa, bazadan olib qo‘yadi; yozganda keshdan **o‘chiradi** | Odatdagi tanlov. [Simulyatsiya](#lab-kesh) |
| Read-through | Kesh bazadan o‘zi oladi | CDN shunday ishlaydi |
| Write-through | Yozganda ham keshga, ham bazaga | Yozgan zahoti ko‘p o‘qilsa |
| Write-behind | Avval keshga, bazaga keyinroq fonda | Hisoblagichlar: ozgina yo‘qolsa mayli |
| **Stale-while-revalidate** | Eskisini darhol beradi, yangisini fonda oladi | Bosh sahifa, ro‘yxatlar: hech kim kutmaydi |

### Invalidatsiya

**Bu nima.** Eskirgan javobni keshdan olib tashlash. Uch usul, osonidan boshlab:

1. **Muddat (TTL).** “60 soniya eski bo‘lsa mayli” — vaqti tugasa, o‘zi o‘chadi. Ko‘pincha shu yetadi.
2. **O‘chirish.** Ma’lumot o‘zgarganda kalit o‘chiriladi (`DEL`). Qiyin joyi: vazifa nomi o‘zgarsa, u doskada, ro‘yxatda, qidiruvda, hisobotda ham bor — hammasini eslash kerak.
3. **Versiya.** Kalitga guruh versiyasi qo‘shiladi: `board:7:v42`. O‘zgarsa, `v43` bo‘ladi va eskilari shunchaki ishlatilmay qoladi. Qaysi kalitlarni o‘chirishni eslab yurish shart emas (mashqda yozasiz).

::: warn Yangilamang, o‘chiring
Yozganda keshdagini yangi qiymatga almashtirish mantiqli ko‘rinadi. Lekin ikki kishi bir vaqtda yozsa, bazaga A, keyin B, keshga esa B, keyin A tushishi mumkin va kesh noto‘g‘ri qoladi. O‘chirib tashlash xavfsizroq: keyingi o‘qish bazadan yangisini oladi.
:::

### Kesh kaliti — xavfsizlik chegarasi

Kalitda javobga ta’sir qiladigan **hamma narsa** bo‘lsin: tashkilot, til, rol, sahifa raqami. Bittasi unutilsa, odam begona ma’lumotni ko‘radi. Keraksizi qo‘shilsa (masalan, reklama belgisi `utm_source`), kesh kamroq topadi.

## Kesh yiqilganda

Kesh avval faqat tezlashtirish uchun qo‘shiladi. Yarim yildan keyin baza kichraytiriladi, chunki yuk kam. Shunday qilib kesh **majburiy** qismga aylanadi: Redis qayta ishga tushsa, hamma so‘rov birdan bazaga tushadi.

Himoya:

- **Ikkinchi nusxa.** Bittasi o‘chsa, ikkinchisi o‘zi o‘rniga o‘tadi.
- **Bazada zaxira.** Baza keshsiz ham eng muhim sahifalarga yetsin. Yiliga bir marta sinab ko‘ring.
- **Cheklash.** Kesh yo‘q paytda bazaga bir vaqtda boradigan so‘rovlar sonini cheklang.
- **Bittasi borsin (single-flight).** Mashhur kalitning muddati tugaganda 500 ta so‘rov emas, bittasi bazaga borsin, qolganlari uni kutsin.
- **Har xil muddat.** Hamma kalitga aniq 3 600 soniya qo‘ysangiz, hammasi birdan tugaydi. `3600 ± 10 %` qiling.
- **Oldindan to‘ldirish.** Yangilashdan keyin eng mashhur 1 000 tasini oldindan yuklab qo‘ying.

[Simulyatorning 4-topshirig‘i](#lab-arxitektura) aynan shu haqda.

## AI javoblarini keshlash

AI javobi pullik, shuning uchun kesh bu yerda to‘g‘ridan-to‘g‘ri pul tejaydi. Uch xili bor:

| | Nima saqlanadi | Xavfi |
|---|---|---|
| Prompt kesh (AI kompaniyasida) | So‘rovning o‘zgarmaydigan boshi | Deyarli yo‘q: javob baribir yangi yoziladi |
| Aynan bir xil savol | Savol va hujjat versiyasi bo‘yicha tayyor javob | Hujjat o‘zgarsa, kalit ham o‘zgarsin |
| O‘xshash savol (semantik) | **Ma’nosi** yaqin savolga eski javob | “Obunani bekor qilish” va “obunani tiklash” o‘xshash, javobi teskari! |

Vazifa xulosasi uchun kalit: `summary:{taskId}:{updatedAt}:{promptVersion}`. Vazifa o‘zgarmaguncha qayta yozilmaydi va pul ketmaydi. Batafsil — [12-bob](#t6-bob-12).

## Frontend tezligi va performance budjeti

**Nega kerak.** Sayt birdan emas, asta-sekin sekinlashadi: har hafta 20 KB qo‘shiladi. **Budjet** — oldindan kelishilgan chegara, undan oshirgan o‘zgarish qabul qilinmaydi.

**Core Web Vitals** — Google’ning uchta o‘lchovi. Foydalanuvchilarning 75 foizida yaxshi bo‘lishi kerak:

| O‘lchov | Nimani bildiradi | Yaxshi |
|---|---|---|
| **LCP** | Asosiy narsa qachon ko‘rindi | ≤ 2,5 s |
| **INP** | Bosgandan keyin ekran qachon javob berdi | ≤ 200 ms |
| **CLS** | Sahifa yuklanayotganda qancha siljidi | ≤ 0,1 |

Nima buzadi va qanday tuzatiladi:

- **LCP** — sekin server (CDN va kesh yordam beradi), katta rasm (`avif`, `srcset`, `fetchpriority="high"`), sahifani to‘xtatib turadigan JavaScript.
- **INP** — uzoq ishlaydigan JavaScript: uni bo‘laklarga bo‘ling yoki fonga (web worker) o‘tkazing.
- **CLS** — o‘lchami yozilmagan rasm va kech yuklangan shrift: `width`/`height`, `font-display`.

```json
{ "ci": { "assert": { "assertions": {
  "resource-summary:script:size": ["error", { "maxNumericValue": 180000 }],
  "largest-contentful-paint":     ["error", { "maxNumericValue": 2500 }],
  "cumulative-layout-shift":      ["error", { "maxNumericValue": 0.1 }]
} } } }
```

::: izoh
`"resource-summary:script:size": ["error", { "maxNumericValue": 180000 }]` :: JavaScript 180 KB dan oshsa, xato.
`"largest-contentful-paint":     ["error"` :: Asosiy narsa 2,5 soniyadan kech ko‘rinsa, xato.
`"cumulative-layout-shift":` :: Sahifa ko‘p siljisa, xato.
:::

Bu — Lighthouse CI sozlamasi: har o‘zgarishda saytni o‘lchaydi, chegaradan oshsa, to‘xtatadi. Nomida kodi bor fayllar bir yilga saqlanadi, `index.html` esa hech qachon (`no-cache`): aks holda yangilashdan keyin brauzer o‘chirilgan eski fayllarni so‘raydi.

## Tipik xatolar

- **O‘lchamaslik.** Keshdan faqat 12 % topilsa, u foyda emas, ortiqcha murakkablik.
- **Sekin so‘rovni kesh bilan yashirish.** Topilmagan har safar baribir 4 soniya. Avval indeks.
- **“Yo‘q” degan javobni saqlamaslik.** O‘chirilgan havola qayta-qayta so‘ralsa, har safar bazaga boradi. “Yo‘q” ni ham qisqa muddatga saqlang.
- **Cheksiz xotira.** Redis to‘lib, yozishni rad etadi. `maxmemory` va `allkeys-lru` (joy tugasa, eng keraksizini o‘chirish) ni sozlang.
- **Brauzerga uzoq muddatga yuborilgan xato sahifa.** Uni qaytarib ololmaysiz.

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
Sayt keshga suyanib qolgan: soniyasiga 900 so‘rov, 95 % i o‘qish, `hit: 0.9`. Kesh ishlamay qolsa ham, sayt to‘xtamasin. Ikki sinov o‘tsin:

1. 20-soniyada bitta Redis nusxasi o‘chadi;
2. 20-soniyada kesh butunlay **tozalanadi** (`flush`): hamma so‘rov bazaga tushadi.

Ikkalasida ham xato 1 % gacha, p95 400 ms gacha. API: 5 ta `m`. Pul — **$430** gacha.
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
