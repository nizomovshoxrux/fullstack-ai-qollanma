---
num: 7
title: Redis: kesh, rate limit, sessiyalar va taqsimlangan qulflar
short: Redis va kesh
en: In-memory data structures for speed and coordination
zone: teal
zonename: Kesh va navbat
roadmap: 11-hafta
time: 10–12 soat
versions: Redis 8.12 · Valkey 9.1 · node-redis 6 · ioredis 6
lead: **Redis** — ma’lumotni diskda emas, xotirada saqlaydigan juda tez ombor. Bobda u nimalarga kerakligi ko‘rsatiladi: tez-tez so‘raladigan natijani saqlab turish (kesh), so‘rovlar sonini cheklash, chiqib ketgan foydalanuvchini eslab qolish, “bu ishni faqat bitta server qilsin” degan qulf, reyting va jonli xabarlar. Har birining xavfli joyi ham bor. Mashqlar shu sahifadagi o‘quv Redis’da ishlaydi.
---

::: oddiy telefon / So‘rov / keladi | xotira / Redis / qo‘l ostida | hdd / Baza / uzoqroqda
Ko‘p ishlatadigan dorini har safar dorixonadan olib kelmaysiz, tumbada turadi. Redis — shunday tumba: tez, lekin joyi kam va eskirgani turib qolishi mumkin. Shuning uchun har narsaning muddati yozib qo‘yiladi.
- Tez-tez so‘raladigan javobni saqlab turasiz
- So‘rovlar sonini cheklaysiz
- Eskirgan ma’lumotni o‘z vaqtida tozalaysiz
:::

## Redis nima va qachon kerak

**Bu nima.** Redis kalit va qiymatni xotirada saqlaydi, javobi millisekunddan ham tez. Qiymat oddiy matn, ro‘yxat, obyekt yoki tartiblangan reyting bo‘lishi mumkin. Buyruqlar bitta-bittadan bajariladi, shuning uchun ikki so‘rov bir vaqtda kelsa ham adashmaydi.

| Nima uchun | Qanday turi | TaskFlow’da |
|---|---|---|
| Kesh | Matn, muddati bilan | Loyiha statistikasi |
| So‘rovlarni cheklash | Hisoblagich | Kirish urinishlari (2-tom 10-bob) |
| Sessiya, bekor qilingan tokenlar | Matn yoki obyekt, muddati bilan | Chiqib ketgan foydalanuvchi |
| Qulf | “Yo‘q bo‘lsa yoz” buyrug‘i | Hisobotni faqat bitta server tuzsin |
| Reyting | Tartiblangan to‘plam | Haftalik ballar |
| Navbat | Ro‘yxat (BullMQ ichida) | Email, eksport (8-bob) |
| Jonli xabarlar | Pub/Sub | Serverlar orasida xabar tarqatish |

**Asosiy baza o‘rnida ishlatmang.** Xotira cheklangan va server o‘chsa, ma’lumot yo‘qolishi mumkin. Redis’da faqat **qayta tiklasa bo‘ladigan** yoki vaqtinchalik narsa tursin. Asl ma’lumot — PostgreSQL’da.

## Redis, Valkey va litsenziya

2024-yilda Redis litsenziyasi o‘zgargach, undan **Valkey** ajralib chiqdi: deyarli bir xil, to‘liq ochiq kodli. 2025-yilda Redis ham ochiq litsenziyani (AGPLv3) qaytardi. Siz uchun farqi kam: ikkalasi bilan bir xil kutubxona ishlaydi. Bulut xizmatlari ko‘pincha Valkey beradi; Redis 8 ning eng yangi buyruqlari unda bo‘lmasligi mumkin.

## Ulanish

::: api createClient({ url }) · client.connect() ¦ node-redis (`redis` paketi)
Redis’ga ulanadi. Aloqa uzilsa, o‘zi qayta ulanadi. `error` hodisasini **albatta** tinglang, aks holda aloqa uzilganda butun dastur yiqiladi.

```ts
import { createClient } from 'redis'

export const redis = createClient({
  url: process.env.REDIS_URL,                 // redis://:parol@host:6379/0 yoki rediss:// (TLS)
  socket: { reconnectStrategy: retries => Math.min(retries * 100, 3000) },
})
redis.on('error', err => logger.error({ err }, 'redis xatosi'))
await redis.connect()

await redis.set('taskflow:health', 'ok', { EX: 30 })
```

::: izoh
`url: process.env.REDIS_URL` :: Manzil va parol. `rediss://` — shifrlangan ulanish.
`reconnectStrategy: retries => …` :: Uzilsa, har safar biroz uzoqroq kutib qayta urinadi, ko‘pi bilan 3 soniya.
`redis.on('error',…` :: Xatoni jurnalga yozadi, dastur yiqilmaydi.
`{ EX: 30 }` :: Bu qiymat 30 soniyadan keyin o‘zi o‘chadi.
:::

**Muhim:** butun dasturga bitta ulanish yetadi. Jonli xabarlarni (Pub/Sub) tinglash uchun alohidasi kerak: `redis.duplicate()`. **ioredis** — ikkinchi mashhur kutubxona, BullMQ shuni ishlatadi; yozilishi biroz boshqacha: `redis.set('k', 'v', 'EX', 30)`.
:::

## Ma’lumot turlari va buyruqlar

**Kalit nomi** qismlarga ikki nuqta bilan bo‘linadi: `taskflow:org:42:stats` — qaysi dastur, nimaning, qaysi raqamlisi. Shunda nomlar aralashmaydi.

::: api SET kalit qiymat [EX s | PX ms] [NX | XX] [GET] · GET kalit ¦ Redis
`SET` — yozadi, `GET` — o‘qiydi. `EX` — necha soniya yashasin (muddat, **TTL**). `NX` — faqat bunday kalit **yo‘q bo‘lsa** yoz. Yozilsa `'OK'`, shart bajarilmasa `null` qaytadi.

```ts
await redis.set('taskflow:task:42', JSON.stringify(task), { EX: 300 })     // 5 daqiqalik kesh
const ok = await redis.set('taskflow:lock:report', token, { NX: true, PX: 30_000 })
if (ok !== 'OK') return                                                    // boshqa nusxa bajaryapti
const raw = await redis.get('taskflow:task:42')                            // string | null
const task = raw ? JSON.parse(raw) : null
```

::: izoh
`JSON.stringify(task), { EX: 300 }` :: Obyekt matnga aylantirib yoziladi va 5 daqiqa turadi.
`{ NX: true, PX: 30_000 }` :: Qulf: birinchi kelgan yozadi, qolganlari `null` oladi. 30 soniyada o‘zi ochiladi.
`if (ok !== 'OK') return` :: Boshqa server ishlayapti, biz chiqib ketamiz.
`raw ? JSON.parse(raw) : null` :: O‘qilgani matn, uni yana obyektga aylantiramiz.
:::

**Tipik xato:** muddatni alohida `EXPIRE` bilan berish. Orada dastur o‘chsa, kalit abadiy qolib ketadi. Uni `SET` ning o‘zida yozing.
:::

::: api INCR · INCRBY · EXPIRE · TTL ¦ Redis
`INCR` — sonni bittaga oshirib, yangisini qaytaradi. Bir vaqtda kelgan ikki so‘rov hech qachon bir xil son olmaydi. `EXPIRE` — muddat qo‘yadi, `TTL` — necha soniya qolganini aytadi (`-1` — muddatsiz, `-2` — bunday kalit yo‘q).

```ts
const n = await redis.incr(`taskflow:rl:login:${ip}`)
if (n === 1) await redis.expire(`taskflow:rl:login:${ip}`, 60)     // oyna boshlandi
if (n > 10) throw new TooManyRequestsException()
```

::: izoh
`await redis.incr(…` :: Shu manzildan kelgan urinishlar soni bittaga oshdi.
`if (n === 1) await redis.expire(…, 60)` :: Birinchi urinishda 60 soniyalik hisob boshlanadi.
`if (n > 10) throw…` :: Bir daqiqada 10 tadan oshsa, rad etiladi.
:::

**Tipik xato:** `INCR` va `EXPIRE` orasida dastur o‘chsa, muddat qo‘yilmay qoladi va odam **abadiy** bloklanadi. Ikkalasini `MULTI`/`EXEC` bilan birga yuboring yoki Redis 8.8 dagi `INCREX` dan foydalaning.
:::

::: api HSET · HGET · HGETALL · HINCRBY ¦ Redis
**Hash** — kalit ichida kichik obyekt: maydon va qiymatlar. Har maydonni alohida o‘zgartirsa bo‘ladi. Diqqat: qiymatlar doim **matn** bo‘lib qaytadi (`'12'`).

```ts
await redis.hSet('taskflow:org:42:stats', { open: 12, done: 30 })
await redis.hIncrBy('taskflow:org:42:stats', 'done', 1)
const s = await redis.hGetAll('taskflow:org:42:stats')       // { open: '12', done: '31' }
```

**Qachon:** obyektning bitta-bitta maydoni tez-tez o‘zgarsa. **E’tibor bering:** muddat butun obyektga qo‘yiladi, alohida maydonga emas.
:::

::: api ZADD · ZINCRBY · ZRANGE … REV · ZRANK ¦ Redis
**Tartiblangan to‘plam** — har a’zoning bali bor va ular doim ball bo‘yicha tartibda turadi. Reyting uchun tayyor narsa.

```ts
await redis.zIncrBy('taskflow:lb:2026-w49', 20, userId)                     // +20 XP
const top = await redis.zRangeWithScores('taskflow:lb:2026-w49', 0, 9, { REV: true })  // eng yaxshi 10
const rank = await redis.zRevRank('taskflow:lb:2026-w49', userId)           // 0 dan boshlanadi
```

::: izoh
`redis.zIncrBy(…, 20, userId)` :: Odamga 20 ball qo‘shadi.
`zRangeWithScores(…, 0, 9, { REV: true })` :: Eng ko‘p ball to‘plagan 10 kishi.
`zRevRank(…` :: Shu odam nechanchi o‘rinda, 0 dan sanaladi.
:::

**Yana qayerda:** “oxirgi 1 soatdagi hodisalar” (ball o‘rnida vaqt). Millionlab a’zoni birdan o‘qimang.
:::

Boshqa turlar: **List** — oddiy navbat yoki “oxirgi 100 ta voqea”; **Set** — takrorlanmas to‘plam, masalan, hozir saytda kimlar bor; **Stream** — pastda.

## Kesh naqshlari

::: sim kesh | Birinchi so‘rov, keyingilari, ma’lumot o‘zgarganda va kesh tugaganda.
:::

Eng ko‘p ishlatiladigan usul — **cache-aside**: avval keshga qaraysiz; yo‘q bo‘lsa (**miss**), bazadan olib, keshga yozib qo‘yasiz; ma’lumot o‘zgarsa, keshdagini **o‘chirasiz**.

```ts
async function getProjectStats(orgId: string, projectId: string) {
  const key = `taskflow:org:${orgId}:project:${projectId}:stats:v1`
  const hit = await redis.get(key)
  if (hit) return JSON.parse(hit)
  const stats = await repo.loadStats(projectId)                    // og‘ir SQL
  await redis.set(key, JSON.stringify(stats), { EX: 300 + Math.floor(Math.random() * 60) })   // TTL + jitter
  return stats
}

async function updateTask(...) {
  await repo.update(...)                                           // 1) baza
  await redis.del(`taskflow:org:${orgId}:project:${projectId}:stats:v1`)  // 2) keshni o‘chirish
}
```

::: izoh
`const key = …` :: Kalitda tashkilot, loyiha va versiya bor. `v1` — javob ko‘rinishi o‘zgarsa, `v2` qilasiz, eski kesh o‘zi yo‘qoladi.
`if (hit) return JSON.parse(hit)` :: Keshda bor — bazaga bormaymiz.
`EX: 300 + Math.floor(Math.random() * 60)` :: 5 daqiqa va biroz tasodifiy vaqt: hamma kalit birdan tugamasin.
`await redis.del(…` :: Vazifa o‘zgardi — statistika eskirdi, o‘chiramiz.
:::

| Usul | Qanday | Qachon |
|---|---|---|
| **Cache-aside** | Yo‘q bo‘lsa o‘zingiz to‘ldirasiz, o‘zgarsa o‘chirasiz | Ko‘pincha |
| **Read-through** | Shu ishni kutubxona qiladi | Bir xil kod ko‘p joyda takrorlansa |
| **Write-through** | Bazaga va keshga birga yozasiz | Yozilgan narsa darhol ko‘p o‘qilsa |
| **Write-behind** | Avval keshga, bazaga keyinroq | Hisoblagichlar: ozroq yo‘qolsa ham bo‘ladi |

**Kalit javobni to‘liq bildirsin:** tashkilot, filtr, sahifa. Javob odamga qarab boshqacha bo‘lsa, kalitda odam ham bo‘lsin, aks holda birovning ma’lumoti chiqadi.

## Kesh muammolari

Kesh qo‘shish oson, lekin u bilan birga yangi xato turlari ham keladi. Nomlari qo‘rqinchli, mazmuni oddiy.

| Muammo | Nima bo‘ladi | Yechim |
|---|---|---|
| **Stampede** | Mashhur kalit tugadi, yuzlab so‘rov birdan bazaga bordi | Bittasi hisoblasin, qolgani kutsin |
| **Avalanche** | Ko‘p kalit bir vaqtda tugadi | Muddatga tasodifiy vaqt qo‘shish |
| **Penetration** | Yo‘q narsa qayta-qayta so‘raladi, har safar bazaga boriladi | “Yo‘q” degan javobni ham qisqa vaqtga saqlash |
| **Eskirgan ma’lumot** | O‘zgardi, lekin eskisi ko‘rinyapti | Yozgandan **keyin** o‘chirish, qisqa muddat |
| **Issiq kalit** | Bitta kalitga soniyada 100 000 so‘rov | Server xotirasida ham kichik kesh |
| **Xotira to‘ldi** | Yangi yozuv sig‘maydi | Nimani o‘chirish qoidasi (pastda) |

::: warn Diqqat
**Tartib muhim: avval baza, keyin keshni o‘chirish.** Teskari qilsangiz, orada kelgan so‘rov bazadan **eskisini** o‘qib, yana keshga yozib qo‘yadi. Tranzaksiya bo‘lsa, keshni `COMMIT` dan keyin o‘chiring.
:::

## Rate limiting

2-tomda so‘rovlar soni server xotirasida sanalgan edi. Serverlar bir nechta bo‘lsa, har biri o‘zicha sanaydi va chegara ishlamay qoladi. Hisob **umumiy** joyda — Redis’da bo‘lishi kerak.

::: sim rate-limit | Uch usul bir xil so‘rovlar oqimida. Endi hisob hamma serverlar uchun umumiy joyda.
:::

| Usul | Redis’da qanday | Yaxshi tomoni | Kamchiligi |
|---|---|---|---|
| **Fixed window** | `INCR` va `EXPIRE` | Juda oddiy | Daqiqa chegarasida ikki baravar o‘tib ketadi |
| **Sliding window** | Tartiblangan to‘plam: ball — vaqt | Aniq | Har so‘rov xotirada turadi |
| **Token bucket** | Hash va kichik skript yoki `INCREX` | Qisqa muddat tez yuborsa bo‘ladi | Skript kerak |

NestJS’da `@nestjs/throttler` ni Redis bilan ulasangiz, bularni o‘zi qiladi. Chegaradan oshsa, `429` va `Retry-After` qaytadi.

## Sessiyalar va token qora ro‘yxati

Access token’ni bekor qilib bo‘lmaydi, u muddati tugaguncha ishlaydi (2-tom 8-bob). Odam chiqib ketsa yoki parolni almashtirsa-chi? Tokenning raqamini Redis’dagi **qora ro‘yxatga** yozamiz va har so‘rovda tekshiramiz. Token tugagan payti yozuv ham o‘zi o‘chadi:

```ts
async function revoke(jti: string, expUnix: number) {
  await redis.set(`taskflow:revoked:${jti}`, '1', { EXAT: expUnix })   // token tugaganda kalit ham o‘chadi
}
async function isRevoked(jti: string) {
  return (await redis.exists(`taskflow:revoked:${jti}`)) === 1
}
```

Cookie va sessiya bilan ishlasangiz, sessiyaning o‘zi ham Redis’da turadi: hamma server bir xil ma’lumotni ko‘radi.

## Taqsimlangan qulf

Bir nechta server bor, lekin hisobotni **faqat bittasi** tuzishi kerak:

::: api SET qulf token NX PX ttl · DELEX qulf IFEQ token ¦ Redis 8.4+
Birinchi bo‘lib yozgan server qulfni oladi (`NX`). Muddat (`PX`) — server o‘chib qolsa, qulf abadiy qolmasligi uchun. Ochishda **faqat o‘zimizniki bo‘lsa** o‘chiramiz (`DELEX … IFEQ`).

```ts
async function withLock<T>(name: string, ttlMs: number, fn: () => Promise<T>): Promise<T | null> {
  const key = `taskflow:lock:${name}`
  const token = crypto.randomUUID()
  if ((await redis.set(key, token, { NX: true, PX: ttlMs })) !== 'OK') return null   // band
  try {
    return await fn()
  } finally {
    await redis.sendCommand(['DELEX', key, 'IFEQ', token])        // boshqasining qulfini o‘chirmaslik
  }
}
```

::: izoh
`const token = crypto.randomUUID()` :: Bizning belgimiz: qulf kimniki ekani shundan bilinadi.
`!== 'OK') return null` :: Qulf band, chiqib ketamiz.
`return await fn()` :: Asosiy ish.
`['DELEX', key, 'IFEQ', token]` :: Ichida hali ham bizning belgimiz bo‘lsagina o‘chiradi.
:::

**Qachon:** ish ikki marta bajarilsa noqulay, lekin falokat emas. **Pul va ombor uchun yetmaydi:** ish qulf muddatidan uzoqqa cho‘zilsa, ikkinchi server ham kirib qoladi. Unda bazaning qulfi kerak (5-bob).

**Tipik xato:** oddiy `DEL` bilan ochish. Muddatingiz tugab, qulfni boshqasi olgan bo‘lsa, siz **uning** qulfini ochib yuborasiz.
:::

## Pub/Sub va Streams

**Pub/Sub** — radio kabi: xabar shu paytda tinglayotgan **hammaga** boradi, hech kim tinglamasa, yo‘qoladi. Bir necha server orasida jonli xabar tarqatish uchun: foydalanuvchi A serverga ulangan, voqea esa B serverda bo‘ldi.

**Streams** — xabarlar daftari: yozilgani saqlanadi, ishchilar ularni bo‘lishib oladi va “bajardim” deb belgilaydi. Belgilanmagani qayta beriladi.

| | Pub/Sub | Streams | Navbat (BullMQ, 8-bob) |
|---|---|---|---|
| Saqlanadimi | Yo‘q | Ha | Ha |
| Kim oladi | Tinglayotgan hamma | Guruhdan bittasi | Bitta ishchi |
| Xato bo‘lsa | Yo‘qoladi | Qo‘lda qayta | O‘zi qayta urinadi |

## Production’da Redis

O‘z kompyuteringizda Redis shunchaki ishlaydi. Haqiqiy serverda esa to‘rt savolga oldindan javob kerak: o‘chib qolsa ma’lumot yo‘qoladimi, xotira to‘lsa nima bo‘ladi, kim ulana oladi va kim kuzatadi.

- **Diskka saqlash:** RDB — vaqti-vaqti bilan nusxa (oxirgi daqiqalar yo‘qolishi mumkin), AOF — har yozuv jurnalga. Faqat kesh bo‘lsa, umuman saqlamasa ham bo‘ladi.
- **Xotira to‘lsa** nimani o‘chirish: keshda `allkeys-lru` — eng ko‘p ishlatilmaganini; navbatda `noeviction` — **hech narsani**, vazifalar yo‘qolmasin. Shuning uchun kesh va navbat alohida Redis’da bo‘lgani yaxshi.
- **Server o‘chsa:** nusxa (replika) va avtomatik almashtirish; tayyor xizmatlarda bu bor.
- **Kuzatish:** `INFO` — xotira va keshdan topish foizi, `SLOWLOG` — sekin buyruqlar (12-bob).
- **Ishlatmang:** `KEYS *` — butun serverni to‘xtatib qo‘yadi, o‘rniga `SCAN`. 10 MB lik qiymat ham yozmang.

::: rare
- **Lua skriptlar va Functions** (`EVAL`, `FUNCTION LOAD`) — bir nechta buyruqni atomar bajarish (token bucket, murakkab qulflar). [Hujjat](https://redis.io/docs/latest/develop/programmability/)
- **Client-side caching** (RESP3, `CLIENT TRACKING`) — kesh klient xotirasida, server o‘zgarishda xabar beradi.
- **Redis Query Engine / JSON / vektor to‘plamlari** — Redis 8 da asosiy tarkibda (qidiruv, vektorlar, 4-tom).
- **Keyspace notifications** — kalit tugaganda/o‘zgarganda hodisa.
- **`OBJECT FREQ`, `MEMORY USAGE`, `--bigkeys`, `HOTKEYS` (8.6)** — xotira va issiq kalitlar tahlili.
- **HyperLogLog** (`PFADD`/`PFCOUNT`) — taxminiy noyob sanoq (12 KB da millionlab).
:::

## Muqobillar

| Vosita | Qachon |
|---|---|
| **Server xotirasidagi kesh** (`lru-cache`) | Bitta server yoki juda issiq, kichik ma’lumot |
| **Valkey** | Redis bilan bir xil, ochiq kodli |
| **DragonflyDB, KeyDB, Garnet** | Juda katta yuk |
| **Memcached** | Faqat oddiy kesh |
| **PostgreSQL** | Kichik loyihada qulf va navbat uchun ham yetadi |
| **CDN** | Hammaga bir xil javoblar (2-tom 3-bob) |

## Tipik xatolar

1. **Ma’lumot faqat Redis’da** — yo‘qolsa, tiklab bo‘lmaydi.
2. **Muddatsiz kalitlar** — xotira to‘ladi, eski ma’lumot qoladi.
3. **Avval kesh, keyin baza** — eskisi ko‘rinib turadi.
4. **Hamma kalitda bir xil muddat** — birdan tugaydi.
5. **Kalitda tashkilot yo‘q** — birovning ma’lumoti chiqadi.
6. **`INCR` va `EXPIRE` alohida** — abadiy blok.
7. **Qulfni oddiy `DEL` bilan ochish.**
8. **Serverda `KEYS *`.**
9. **Navbat va kesh bitta Redis’da** — vazifalar o‘chib ketadi.
10. **`error` tinglanmagan** — aloqa uzilsa, dastur yiqiladi.

## Xavfsizlik

- **Redis’ni internetga ochmang** (`6379` port) — eng ko‘p buziladigan serverlardan.
- **Parol va ruxsatlar:** dasturga faqat o‘z kalitlari (`~taskflow:*`) va kerakli buyruqlar.
- **Shifrlangan ulanish** (`rediss://`), ayniqsa bulutda.
- **Shaxsiy ma’lumot** keshda iloji boricha kam va qisqa tursin.
- **Kalitga odam yozgan matnni** to‘g‘ridan-to‘g‘ri qo‘shmang: juda uzun bo‘lishi mumkin.
- **Redis ishlamay qolsa:** kirish va parolni tiklashda rad eting, oddiy o‘qishda o‘tkazib yuboring. Buni oldindan hal qiling.

::: new Redis va Valkey 2025–2026
- **Redis 8.0** (2025): ochiq litsenziya varianti (AGPLv3); JSON va qidiruv ichida.
- **Redis 8.4:** `DELEX` va `SET … IFEQ` — qulfni skriptsiz xavfsiz ochish.
- **Redis 8.6** (2026-fevral): Streams’da takrorni o‘zi aniqlash (`IDMP`), xotira to‘lganda yangi qoidalar, `HOTKEYS` — eng ko‘p so‘raladigan kalitlar.
- **Redis 8.8:** `INCREX` — so‘rovlarni cheklash uchun bitta buyruq. Hozirgi versiya — **8.12** (2026-noyabr).
- **Valkey 9.0** (2025) va **9.1** (2026-may): ~10% kam xotira, sertifikatlarni o‘zi yangilash.
:::

## Mashqlar

Sahifada **o‘quv Redis** bor: `import { createClient } from 'redis'`, buyruqlari haqiqiysidagidek (`get`, `set`, `incr`, `hSet`, `zAdd`, `multi()` va boshqalar). Ma’lumot xotirada turadi, testlar vaqtni oldinga surib, muddatlarni tekshiradi. Skriptlar (`eval`) yo‘q.

:::: ex oson | Cache-aside
`getTask(id)` yozing: avval `task:{id}` kalitidan o‘qisin (JSON), bo‘lmasa `loadTask(id)` (sekin “baza”) dan olib, keshga **60 soniya** TTL bilan yozsin. `loadTask` `null` qaytarsa — keshlamasin va `null` qaytarsin.
::: ans
```js
async function getTask(id) {
  const key = `task:${id}`
  const hit = await redis.get(key)
  if (hit) return JSON.parse(hit)
  const task = await loadTask(id)
  if (task) await redis.set(key, JSON.stringify(task), { EX: 60 })
  return task
}
```
:::
::::

:::: ex o‘rta | Yozishda invalidatsiya
`renameTask(id, title)` yozing: avval “bazani” yangilasin (`saveTitle(id, title)`), keyin `task:{id}` kesh kalitini o‘chirsin. Keyingi `getTask(id)` yangi sarlavhani qaytarishi kerak. Nega tartib aynan shunday?
::: ans
```js
async function renameTask(id, title) {
  await saveTitle(id, title)          // 1) haqiqat manbai
  await redis.del(`task:${id}`)       // 2) eskirgan nusxani olib tashlash
}
```
Teskari tartibda (avval `del`, keyin baza) orada kelgan `getTask` eski qatorni bazadan o‘qib keshga qayta yozadi va TTL tugaguncha eski sarlavha ko‘rinadi.
:::
::::

:::: ex o‘rta | Belgilangan oyna limiti
`allow(userId)` — har foydalanuvchiga **60 soniyada 5 ta** so‘rov: `true`/`false`. Kalit: `rl:{userId}:{oyna raqami}` (`Math.floor(Date.now() / 60000)`), `INCR` va TTL — **bitta** `multi()` da (TTL birinchi so‘rovda yo‘qolib qolmasin).
::: ans
```js
async function allow(userId, limit = 5, windowSec = 60) {
  const win = Math.floor(Date.now() / (windowSec * 1000))
  const key = `rl:${userId}:${win}`
  const [count] = await redis.multi().incr(key).expire(key, windowSec).exec()
  return count <= limit
}
```
Kalitda oyna raqami bor — yangi oyna yangi kalit, eskisi TTL bilan o‘chadi. `EXPIRE` har safar chaqiriladi — bu oyna bo‘yicha zararsiz (kalit baribir oyna oxiridan oldin tugaydi).
:::
::::

:::: ex qiyin | Siljuvchi oyna
`allowSliding(userId, limit = 3, windowMs = 10000)`: oxirgi `windowMs` ichidagi so‘rovlar `limit` dan oshmasin. `ZSET` da har so‘rov — bali vaqt bo‘lgan a’zo; eskilarini `zRemRangeByScore` bilan olib tashlang, `zCard` bilan sanang. Rad etilgan so‘rov hisobga **qo‘shilmasin**. Kalitga TTL qo‘ying.
::: ans
```js
async function allowSliding(userId, limit = 3, windowMs = 10000) {
  const key = `rls:${userId}`
  const now = Date.now()
  const [, count] = await redis.multi()
    .zRemRangeByScore(key, 0, now - windowMs)
    .zCard(key)
    .exec()
  if (count >= limit) return false
  await redis.multi()
    .zAdd(key, { score: now, value: `${now}-${Math.random()}` })
    .pExpire(key, windowMs)
    .exec()
  return true
}
```
A’zo noyob bo‘lishi kerak (bir millisekundda ikki so‘rov) — tasodifiy qo‘shimcha. Haqiqiy Redis’da tekshirish va qo‘shish orasida poyga bor — production’da bularni bitta Lua skriptiga yoki `INCREX` ga o‘tkazish kerak.
:::
::::

:::: ex qiyin | Stampede’dan himoya
`getOrLoad(key, ttlSec, loader)`: kesh bo‘lsa — undan; bo‘lmasa `loader()` dan, keshga yozib. Bir vaqtda kelgan 10 ta so‘rov (`Promise.all`) uchun `loader` **bir marta** chaqirilsin (shu jarayon ichida single-flight); xatoda keyingi chaqiruv qayta urinsin.
::: ans
```js
const inflight = new Map()
async function getOrLoad(key, ttlSec, loader) {
  const hit = await redis.get(key)
  if (hit) return JSON.parse(hit)
  if (inflight.has(key)) return inflight.get(key)
  const p = (async () => {
    try {
      const value = await loader()
      await redis.set(key, JSON.stringify(value), { EX: ttlSec })
      return value
    } finally {
      inflight.delete(key)
    }
  })()
  inflight.set(key, p)
  return p
}
```
Bu bitta jarayon ichidagi himoya. Bir nechta server uchun — qisqa Redis qulfi (`SET lock:key NX PX`) bilan bitta yuklovchi va qolganlariga eski qiymatni qaytarish (stale-while-revalidate).
:::
::::

:::: ex o‘rta | Qulf va xavfsiz bo‘shatish
`acquire(name, ttlMs)` — `lock:{name}` ga tasodifiy token bilan `SET NX PX`; olinsa tokenni, aks holda `null` qaytarsin. `release(name, token)` — **faqat token mos bo‘lsa** o‘chirsin (`sendCommand(['DELEX', key, 'IFEQ', token])`), natija `true/false`.
::: ans
```js
async function acquire(name, ttlMs) {
  const token = crypto.randomUUID()
  const ok = await redis.set(`lock:${name}`, token, { NX: true, PX: ttlMs })
  return ok === 'OK' ? token : null
}
async function release(name, token) {
  return (await redis.sendCommand(['DELEX', `lock:${name}`, 'IFEQ', token])) === 1
}
```
:::
::::

:::: ex o‘rta | Haftalik reyting
`addXp(userId, xp)`, `top(n)` → `[{ userId, xp }]` (kamayish tartibida) va `rankOf(userId)` → 1 dan boshlanadigan o‘rin yoki `null`. Kalit: `lb:week`.
::: ans
```js
async function addXp(userId, xp) {
  return redis.zIncrBy('lb:week', xp, userId)
}
async function top(n) {
  const rows = await redis.zRangeWithScores('lb:week', 0, n - 1, { REV: true })
  return rows.map(r => ({ userId: r.value, xp: r.score }))
}
async function rankOf(userId) {
  const r = await redis.zRevRank('lb:week', userId)
  return r === null ? null : r + 1
}
```
Haftalik kalit odatda sanani o‘z ichiga oladi (`lb:2026-w49`) va hafta tugagach TTL bilan o‘chadi.
:::
::::

:::: ex o‘rta | Bekor qilingan token’lar
`revoke(jti, expUnix)` — `revoked:{jti}` ni token tugash vaqtigacha (`EXAT`) saqlasin; `isRevoked(jti)` — `true/false`. Token muddati o‘tgach kalit o‘zi yo‘qolishi kerak.
::: ans
```js
async function revoke(jti, expUnix) {
  await redis.set(`revoked:${jti}`, '1', { EXAT: expUnix })
}
async function isRevoked(jti) {
  return (await redis.exists(`revoked:${jti}`)) === 1
}
```
Muddati o‘tgan token baribir imzo tekshiruvida rad etiladi — shuning uchun undan keyin qora ro‘yxatda saqlash shart emas va xotira o‘z-o‘zidan tozalanadi.
:::
::::

:::: ex o‘rta | TaskFlow’da nimani keshlaysiz
TaskFlow endpoint’lari:

1. `GET /api/tasks/:id`
2. `GET /api/projects/:id/stats` (og‘ir agregatsiya)
3. `GET /api/me` (foydalanuvchi va uning tashkilotlardagi rollari)
4. `GET /api/tasks?projectId=…&status=…&cursor=…`
5. `GET /api/public/changelog` (hamma uchun bir xil)

Har biri uchun: keshlaysizmi, qayerda (Redis, CDN, yo‘q), kalit, TTL va invalidatsiya.
::: ans
1) Odatda **yo‘q** — PK bo‘yicha o‘qish allaqachon tez; kesh faqat invalidatsiya xatolarini qo‘shadi. 2) **Ha, Redis**: `taskflow:org:{org}:project:{id}:stats:v1`, TTL 5 daqiqa + jitter, vazifa o‘zgarganda `DEL` (yoki qisqa TTL’ga tayanish — statistikaga 1–2 daqiqa kechikish odatda maqbul). 3) **Ehtiyotkorlik bilan**: rollar — ruxsatlarga ta’sir qiladi; keshlansa ham qisqa TTL (30–60 s) va rol o‘zgarganda `DEL taskflow:user:{id}:me`. 4) **Yo‘q** (yoki faqat birinchi sahifa juda qisqa TTL bilan): parametr kombinatsiyalari ko‘p, hit kam, invalidatsiya murakkab — indekslar va keyset (4-bob) yaxshiroq. 5) **CDN/HTTP**: `Cache-Control: public, max-age=300` + ETag; Redis shart emas.
:::
::::

:::: ex o‘rta | Redis tushib qoldi
Production’da Redis 3 daqiqaga ishlamay qoldi. TaskFlow’da undan kesh, login rate limit, bekor qilingan token’lar ro‘yxati va BullMQ navbati uchun foydalaniladi. Har biri uchun ilova o‘zini qanday tutishi kerak (fail-open yoki fail-closed) va buni kodda qanday tashkil qilasiz?
::: ans
**Kesh** — fail-open: xatoni log qilib to‘g‘ridan-to‘g‘ri bazadan o‘qish (bazaga yuklama oshadi — qisqa timeout va circuit breaker bilan). **Login rate limit** — fail-closed yoki zaxira: Redis’siz limitni butunlay o‘chirish brute-force’ga yo‘l ochadi; jarayon ichidagi vaqtinchalik limit (har nusxada) yoki login’ni vaqtincha rad etish (`503`). **Qora ro‘yxat** — xavf baholanadi: fail-closed (token tekshirib bo‘lmasa — rad) xavfsizroq, lekin hamma chiqib ketadi; ko‘pincha access token qisqa (15 daqiqa) bo‘lgani uchun fail-open + ogohlantirish tanlanadi. **Navbat** — producer `add()` xato bersa, so‘rov `503` yoki outbox (5-bob): vazifa bazada saqlanadi va Redis qaytgach yuboriladi. Kodda: har Redis chaqiruvi qisqa timeout bilan, xatolar ushlanadi va siyosat chaqiruv joyida aniq yozilgan; monitoringda Redis xatolari uchun alert.
:::
::::

::: q
1. Redis qaysi vazifalar uchun va nega asosiy baza sifatida emas?
   = Kesh, sessiya, rate limit, qulf, navbat, pub/sub, reyting (sorted set) — tez va vaqtinchalik narsalar. Asosiy baza emas: xotira cheklangan va qimmat, murakkab so‘rov va cheklovlar yo‘q, sozlamaga qarab qayta ishga tushganda oxirgi yozuvlar yo‘qolishi mumkin. Redis’dagi ma’lumot yo‘qolsa, uni PostgreSQL’dan qayta tiklab bo‘lishi kerak.
2. Redis va Valkey farqi nima; ilova uchun bu nimani o‘zgartiradi?
   = 2024-yilda Redis litsenziyasi yopiqlashgach, Linux Foundation ostida BSD litsenziyali **Valkey** fork’i chiqdi; 2025-yilda Redis 8 AGPLv3 variantini ham qo‘shdi. Ilova uchun farq kichik: protokol bir xil, `redis` va `ioredis` ikkalasi bilan ishlaydi. Faqat Redis 8 ning yangi buyruqlari (`INCREX`, vektor to‘plami) Valkey’da bo‘lmasligi mumkin.
3. `SET` ning `EX`, `NX`, `GET` parametrlari; nega TTL `SET` ning o‘zida beriladi?
   = `EX 60` — 60 soniyadan keyin o‘chsin; `NX` — faqat kalit yo‘q bo‘lsa yoz (qulf); `GET` — eski qiymatni qaytar. TTL `SET` ning o‘zida beriladi, chunki `SET` va `EXPIRE` ikki buyruq: orada jarayon yiqilsa kalit **abadiy** qoladi — kesh eskirmaydi yoki qulf hech qachon bo‘shamaydi.
4. Cache-aside qanday ishlaydi; nega yozishda avval baza, keyin keshni o‘chirish?
   = O‘qishda: keshda bor — qaytar; yo‘q — bazadan ol, TTL bilan keshga yoz. Yozishda: avval **baza**, keyin keshni **o‘chirish**. Kesh avval o‘chirilsa, baza yangilanguncha boshqa so‘rov eski qiymatni o‘qib keshga qaytarib qo‘yadi. Yangilash o‘rniga o‘chirish esa parallel yozuvlarda eski qiymat ustun kelib qolishining oldini oladi. [Simulyatsiya](#lab-kesh)
5. Stampede, avalanche va penetration nima va ularning yechimlari?
   = - **Stampede** — mashhur kalit tugadi, minglab so‘rov birdan bazaga urildi: single-flight (bittasi hisoblaydi) yoki muddatidan oldin yangilash.
   - **Avalanche** — ko‘p kalit bir vaqtda tugadi: TTL’ga tasodifiy qo‘shimcha.
   - **Penetration** — mavjud bo‘lmagan ID’lar so‘ralaveradi: “yo‘q” javobini ham qisqa keshlash, ID formatini tekshirish.
6. Uch rate limit algoritmini solishtiring.
   = **Fixed window** — bitta hisoblagich, juda arzon; oyna chegarasida limitdan ikki baravar o‘tib ketishi mumkin. **Sliding window** — har qanday 60 soniyada aniq; ko‘proq xotira yoki taxminiy hisob. **Token bucket** — tokenlar bir tekis qo‘shiladi: qisqa portlashga ruxsat, o‘rtacha tezlik cheklangan — API uchun ko‘pincha eng qulayi. [Solishtiring](#lab-rate-limit)
7. Redis qulfini xavfsiz bo‘shatish qanday va nega to‘g‘rilik uchun u yetarli emas?
   = Qulf qiymatiga tasodifiy token yoziladi va bo‘shatishda “token meniki bo‘lsagina o‘chir” atomar bajariladi (Lua yoki yangi `DELEX`). Oddiy `DEL` boshqaning qulfini o‘chirib yuborishi mumkin. Baribir kafolat emas: jarayon GC yoki tarmoq sababli TTL’dan uzoq to‘xtab qolsa, qulf boshqaga o‘tadi va ikkalasi ishlaydi. To‘g‘rilikni baza ta’minlaydi: cheklov, versiya yoki fencing token; qulf esa ortiqcha ishni kamaytiradi.
8. Pub/Sub, Streams va navbat farqi.
   = **Pub/Sub** — hozir ulanganlarga darhol tarqatadi, saqlamaydi: chat, keshni bekor qilish. **Streams** — saqlanadigan jurnal, iste’molchi guruhlari va tasdiqlash bilan, qayta o‘qish mumkin. **Navbat** (BullMQ) — har vazifani bitta worker bajaradi, ustiga retry, kechikish, ustuvorlik va kuzatuv.
9. Eviction siyosatlari; kesh va navbat bitta Redis’da bo‘lsa nima bo‘ladi?
   = `allkeys-lru` / `allkeys-lfu` — kesh uchun: eng kam ishlatilgani o‘chadi. `volatile-*` — faqat TTL’li kalitlar. `noeviction` — yozish xato beradi, **navbat uchun** shu kerak. Bitta Redis’da kesh va navbat bo‘lsa, `allkeys-lru` navbatdagi vazifalarni jimgina o‘chirib yuboradi, `noeviction` da esa kesh to‘lib navbat ham yozolmay qoladi. Ularni alohida instansiyalarga ajrating.
:::

::: src
- [Redis: Documentation](https://redis.io/docs/latest/)
- [Redis: What’s new in 8.6](https://redis.io/docs/latest/develop/whats-new/8-6/)
- [Redis: What’s new in 8.8](https://redis.io/docs/latest/develop/whats-new/8-8/)
- [Redis 8.12 release notes](https://redis.io/docs/latest/operate/oss_and_stack/stack-with-enterprise/release-notes/redisce/redisos-8.12-release-notes/)
- [Valkey 9.1 release (Linux Foundation)](https://www.linuxfoundation.org/press/valkey-enhances-efficiency-security-and-modular-performance-with-9.1-release-and-new-ecosystem-integrations)
- [node-redis](https://github.com/redis/node-redis)
- [Martin Kleppmann: How to do distributed locking](https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html)
:::
