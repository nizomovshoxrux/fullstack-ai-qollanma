---
num: 2
title: Node.js API’lari: fayllar, stream’lar, hodisalar va HTTP
short: Node.js API’lari
en: The standard library a backend actually uses
zone: blue
zonename: Poydevor
roadmap: 4-hafta
time: 8–10 soat
versions: Node.js 26 LTS · node:fs/promises · node:stream/promises · Undici 8
lead: Node.js bilan birga keladigan tayyor modullar: fayllar, yo‘llar, katta ma’lumotni bo‘lib uzatish, hodisalar, HTTP va shifrlash. Express va NestJS ham shularning ustiga qurilgan. Bobda har funksiya nima qilishi, xotirani tejash va foydalanuvchi begona faylni ochib yubormasligi ko‘rsatiladi.
---

::: oddiy hujjat / Katta fayl / 4 GB | konveyer / Oqim / bo‘lak-bo‘lak | globus / Foydalanuvchi / yuklab oladi
Hovuzdagi suvni boshqa hovuzga ikki xil ko‘chirasiz: hammasini bitta ulkan chelakka solib yoki shlang bilan oqizib. Chelak sizni yiqitadi, shlang esa qancha suv bo‘lsa ham ko‘taradi. Node.js’da shlang — stream. Katta fayl bilan ishlaydigan hamma narsa shunga qurilgan.
- Katta faylni xotirani to‘ldirmay uzatasiz
- Fayllar va papkalar bilan xavfsiz ishlaysiz
- O‘z HTTP serveringizni yozasiz
:::

## Qaysi modul nimaga kerak

**Modul** — Node.js bilan birga keladigan tayyor funksiyalar to‘plami, alohida o‘rnatilmaydi. Nomi `node:` bilan boshlanadi. Hammasini yodlamang: birinchi uchtasi har kuni kerak, qolganiga kerak bo‘lganda qaraysiz.

| Modul | Nima qiladi | Qanchalik tez-tez |
|---|---|---|
| `node:fs/promises` | Fayl va papkalar bilan ishlash | Har loyihada |
| `node:path` | Fayl yo‘lini to‘g‘ri yig‘ish | Har loyihada |
| `node:stream`, `node:stream/promises` | Katta ma’lumotni bo‘lak-bo‘lak uzatish | Har loyihada, ko‘pincha freymvork ichida |
| `node:events` | “Shunday bo‘ldi” deb xabar berish va uni tinglash | Tez-tez |
| `node:crypto` | Tasodifiy token, xesh, imzo | Har loyihada |
| `node:http` | Serverning o‘zi. Freymvorklar shuning ustida | Bilish kerak, kam yoziladi |
| `fetch` | Boshqa serverga so‘rov yuborish | Har loyihada |
| `node:buffer` | Matn bo‘lmagan ma’lumot: rasm, shifrlangan baytlar | Tez-tez |

## Fayl tizimi: `node:fs/promises`

Fayl bilan ishlashning uch turi bor: `readFile(p, cb)` — eski, `readFileSync` — kutdiradigan, `fs/promises` — `await` bilan. Serverda **uchinchisini** ishlating. `Sync` faqat dastur endi boshlanayotganda mumkin: hali hech kim kutmayapti.

::: api readFile(path, encoding) ¦ node:fs/promises
Faylni to‘liq o‘qiydi. `'utf8'` yozilsa — matn, yozilmasa — baytlar (`Buffer`) qaytadi.

**Qaytaradi:** `Promise<string | Buffer>`.

```js
import { readFile } from 'node:fs/promises'
const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
const logo = await readFile('assets/logo.png')        // Buffer
```

**Qachon:** kichik fayllar: sozlama, shablon. **Qachon emas:** katta yoki hajmi noma’lum fayl: hammasi xotiraga tushadi. Bo‘lak-bo‘lak o‘qing (stream).

**Tipik xato:** fayl yo‘qligini hisobga olmaslik. `err.code === 'ENOENT'` — fayl yo‘q, `'EACCES'` — ruxsat yo‘q. Birinchisi uchun 404 qaytaring.
:::

::: api writeFile(path, data, options) ¦ node:fs/promises
Faylga yozadi. Fayl bor bo‘lsa, **ustidan yozadi**. `flag: 'a'` — oxiriga qo‘shadi, `flag: 'wx'` — fayl bor bo‘lsa, xato beradi.

**Qaytaradi:** `Promise<void>`.

```js
import { writeFile, rename } from 'node:fs/promises'
// atomik yozish: avval vaqtinchalik faylga, keyin nomini o‘zgartirish
await writeFile(`${file}.tmp`, JSON.stringify(data))
await rename(`${file}.tmp`, file)
```

**Qachon:** kichik natijani saqlash. **Qachon emas:** bir necha dastur bitta faylga yozsa — bir-birinikini o‘chirib yuboradi, baza kerak.

**Tipik xato:** muhim faylning o‘zini yozish: dastur o‘rtada to‘xtasa, yarim fayl qoladi. Avval vaqtinchalik faylga yozib, keyin nomini almashtiring (`rename`) — bu bir lahzada bajariladi.
:::

::: api mkdir(path, { recursive: true }) / rm(path, { recursive, force }) ¦ node:fs/promises
`mkdir` papka yaratadi; `recursive: true` — oradagi papkalarni ham yaratadi va bor bo‘lsa xato bermaydi. `rm` fayl yoki papkani o‘chiradi; `force: true` — yo‘q bo‘lsa ham xato bermaydi.

```js
await mkdir(join(uploadsDir, orgId), { recursive: true })
await rm(tmpDir, { recursive: true, force: true })
```

**Qachon:** yuklangan fayllar uchun papka, vaqtinchalik fayllarni tozalash. **Tipik xato:** `rm` ga foydalanuvchi bergan nomni qo‘shish: butun papka o‘chib ketishi mumkin. Avval yo‘lni tekshiring (pastdagi `safeResolve`).
:::

::: api readdir(path, { withFileTypes: true }) / stat(path) ¦ node:fs/promises
`readdir` — papkada nimalar bor. `withFileTypes` — har biri fayl yoki papka ekanini ham aytadi. `stat` — hajmi va oxirgi o‘zgargan vaqti.

```js
const entries = await readdir(dir, { withFileTypes: true })
const files = entries.filter(e => e.isFile()).map(e => e.name)
const { size, mtime } = await stat(join(dir, files[0]))
```

**Qachon:** fayllar ro‘yxati, hajmini tekshirish. **Tipik xato:** avval “fayl bormi” deb tekshirib, keyin ochish: orada u o‘chirilishi mumkin. Darhol oching va `ENOENT` ni ushlang.
:::

::: api createReadStream / createWriteStream ¦ node:fs
Faylni birdan emas, bo‘lak-bo‘lak o‘qiydi va yozadi. Katta fayllar uchun.

```js
import { createReadStream } from 'node:fs'
import { pipeline } from 'node:stream/promises'
await pipeline(createReadStream('export.csv'), res)    // 2 GB fayl ham bir necha MB xotira bilan
```
:::

## Yo‘llar: `node:path` va path traversal

::: api path.join(...parts) / path.resolve(...parts) ¦ node:path
Yo‘l bo‘laklarini to‘g‘ri birlashtiradi: Windows va Linux’dagi `\` va `/` farqini, `..` ni o‘zi hal qiladi. `resolve` esa to‘liq yo‘lni beradi (`/` dan boshlab).

```js
join('uploads', 'org1', '../org2/a.pdf')    // 'uploads/org2/a.pdf'
resolve('/srv/app', 'uploads', 'a.pdf')     // '/srv/app/uploads/a.pdf'
resolve('/srv/app', '/etc/passwd')          // '/etc/passwd'  ← absolyut qism hammasini almashtiradi
```

**Qachon:** har qanday yo‘l yig‘ishda, qo‘lda `+ '/' +` yozmang. **Tipik xato:** foydalanuvchi bergan nomni tekshirmasdan qo‘shish. U `../../etc/passwd` deb yozsa, papkangizdan chiqib, serverning maxfiy faylini ochadi. Bu hujum **path traversal** deyiladi.
:::

::: api path.basename / extname / dirname ¦ node:path
Yo‘lning bo‘laklari: fayl nomi, kengaytmasi va papkasi.

```js
basename('/u/org1/report.final.pdf')        // 'report.final.pdf'
extname('report.final.pdf')                 // '.pdf'
dirname('/u/org1/report.pdf')               // '/u/org1'
```

**Qachon:** yuklangan faylning nomi yoki turini bilish. **Tipik xato:** turini faqat kengaytmadan aniqlash: `virus.exe` ni `photo.png` deb nomlash oson. Ichidagi birinchi baytlarni ham tekshiring va faylga nomni o‘zingiz bering (UUID).
:::

Path traversal’dan ishonchli himoya: yo‘lni to‘liq hisoblab, u **papkangiz ichida qolganini tekshirish**:

```js
import { resolve, sep } from 'node:path'
const BASE = resolve('/srv/app/uploads')
export function safeResolve(userPath) {
  const full = resolve(BASE, userPath)
  if (full !== BASE && !full.startsWith(BASE + sep)) throw new Error('Ruxsat etilmagan yo‘l')
  return full
}
```
<!--try
safeResolve('org1/hisobot.pdf')
safeResolve('../../etc/passwd')      // Error
-->

Oxiridagi `sep` (`/`) shart. Usiz `/srv/app/uploads-old/secret` ham `/srv/app/uploads` bilan boshlangani uchun o‘tib ketadi.

## Buffer: matn bo‘lmagan ma’lumot

**Nima bu.** Rasm, shifrlangan ma’lumot yoki arxiv — matn emas, baytlar (0–255 sonlar). `Buffer` — shunday baytlar ro‘yxati. Fayl, tarmoq va shifrlash funksiyalari ko‘pincha shuni qaytaradi.

::: api Buffer.from(value, encoding) / buf.toString(encoding) ¦ node:buffer
Matnni baytlarga va qaytadan matnga aylantiradi. `base64` va `hex` — baytlarni oddiy harflar bilan yozish usuli; `base64url` — manzilga qo‘yish mumkin bo‘lgani.

```js
Buffer.from('Salom, dunyo').toString('base64')        // 'U2Fsb20sIGR1bnlv'
Buffer.from('U2Fsb20sIGR1bnlv', 'base64').toString()  // 'Salom, dunyo'
Buffer.from(JSON.stringify({ id: 't42' })).toString('base64url')   // URL-xavfsiz, = belgisiz
```

**Qachon:** baytlarni matn ichida (JSON, manzil, token) uzatish kerak bo‘lsa. **Qachon emas:** brauzer bilan umumiy kodda: brauzerda `Buffer` yo‘q.

**Tipik xato:** belgi va bayt sonini aralashtirish: `'o‘'` — 2 belgi, lekin 4 bayt. `Content-Length` baytda o‘lchanadi.
:::

::: api Buffer.concat(list) / buf.subarray(start, end) ¦ node:buffer
`concat` — bir necha bo‘lakni bittaga birlashtiradi. `subarray` — bir qismini ko‘rsatadi, nusxa olmaydi.

```js
const chunks = []
for await (const chunk of req) chunks.push(chunk)     // so‘rov tanasini qo‘lda yig‘ish
const body = Buffer.concat(chunks).toString('utf8')
```

**Tipik xato:** hajmni cheklamaslik. Kimdir 2 GB yuborsa, xotira tugaydi. Yig‘ayotganda hajmni sanang va oshsa `413` qaytaring. Freymvorkda buni `limit` sozlamasi qiladi.
:::

## Stream’lar

**Nima bu.** Stream — ma’lumotni bo‘lak-bo‘lak uzatish: suvni chelakda emas, quvurda olib borgandek. Node.js’da so‘rov, javob, fayl, siqish — hammasi stream. To‘rt turi bor: **Readable** — o‘qiladi, **Writable** — yoziladi, **Duplex** — ikkalasi, **Transform** — o‘tayotganini o‘zgartiradi (masalan, siqadi).

::: sim stream | 2 GB fayl, 512 MB xotira, sekin internet. Uch usulni birma-bir ishga tushiring.
:::

**Backpressure** — tez tomon sekinini kutishi. Diskdan tez o‘qib, sekin internetga yuborsangiz, orada ma’lumot to‘planib, xotirani to‘ldiradi. `write()` `false` qaytarsa, “to‘xtab tur” degani, `'drain'` hodisasi — “davom et”. `pipeline()` buni o‘zi qiladi.

::: api pipeline(source, ...transforms, destination) ¦ node:stream/promises
Bir necha stream’ni quvurdek ulaydi: birinchisidan o‘qib, oxirgisiga yozadi. Tezlikni o‘zi moslaydi va birortasida **xato bo‘lsa, hammasini yopadi**.

**Qaytaradi:** `Promise<void>`.

```js
import { pipeline } from 'node:stream/promises'
import { createReadStream, createWriteStream } from 'node:fs'
import { createGzip } from 'node:zlib'

await pipeline(createReadStream('logs/app.log'), createGzip(), createWriteStream('logs/app.log.gz'))

// HTTP javobiga fayl uzatish; mijoz ulanishni uzsa — fayl ham yopiladi
app.get('/api/exports/:id', async (req, res) => {
  res.type('text/csv')
  await pipeline(createReadStream(exportPath(req.params.id)), res, { signal: req.signal })
})
```

**Qachon:** stream’larni ulaganda doim. **Qachon emas:** ma’lumot kichik bo‘lib, baribir to‘liq kerak bo‘lsa: `readFile` yetadi.

**Tipik xato:** `a.pipe(b)`: xato bo‘lsa, birinchi fayl ochiq qoladi va xato ko‘rinmaydi.
:::

::: api Readable.from(iterable) / for await (const chunk of readable) ¦ node:stream
Oddiy ro‘yxat yoki `yield` ishlatadigan funksiyadan stream yasaydi. `for await` — stream’dan bo‘lakma-bo‘lak o‘qish.

```js
import { Readable } from 'node:stream'

async function* rowsAsCsv(cursor) {
  yield 'id,title,status\n'
  for await (const t of cursor) yield `${t.id},${csvEscape(t.title)},${t.status}\n`
}
await pipeline(Readable.from(rowsAsCsv(repo.streamAll())), res)   // millionlab qator, oz xotira
```

**Qachon:** bazadagi millionlab qatorni fayl qilib berish: qatorlar birma-bir o‘tadi, xotira to‘lmaydi. **Tipik xato:** `for await` ichidagi xatoni ushlamaslik: stream ochiq qoladi.
:::

::: api new Transform({ transform(chunk, enc, cb) }) ¦ node:stream
O‘tayotgan ma’lumotni o‘zgartiradigan stream: katta harfga o‘tkazish, siqish, shifrlash.

```js
import { Transform } from 'node:stream'
const upper = new Transform({
  transform(chunk, _enc, cb) { cb(null, chunk.toString().toUpperCase()) },
})
```

**Qachon:** o‘zgartirish yoki hisoblash (faylning xeshi). Oddiy holatda generator yozish osonroq: `pipeline(src, async function* (s) { for await (const c of s) yield f(c) }, dst)`.
:::

::: rare
- **`stream.Duplex`, `PassThrough`** — ikki tomonlama va o‘zgartirmaydigan stream’lar; kutubxona yozganda kerak. [Hujjat](https://nodejs.org/api/stream.html#class-streamduplex)
- **Web Streams** (`ReadableStream`, `TransformStream`) — brauzer bilan umumiy API; `fetch` javobi shunday. `Readable.fromWeb()` / `toWeb()` bilan aylantiriladi. [Hujjat](https://nodejs.org/api/webstreams.html)
- **`node:readline`** — faylni qatorma-qator o‘qish (`for await (const line of rl)`). [Hujjat](https://nodejs.org/api/readline.html)
- **`fs.glob`** — shablon bo‘yicha fayl qidirish. [Hujjat](https://nodejs.org/api/fs.html#fspromisesglobpattern-options)
- **`node:sqlite`** — o‘rnatilgan SQLite moduli; prototip va testlar uchun. [Hujjat](https://nodejs.org/api/sqlite.html)
:::

## Hodisalar: `EventEmitter`

**Nima bu.** Bir joyda “vazifa bajarildi” deb e’lon qilasiz, boshqa joylar buni tinglab, o‘z ishini qiladi: biri xabar yuboradi, biri jurnalga yozadi. E’lon qilgan kod kim tinglayotganini bilmaydi. Stream va server ham ichida shundan foydalanadi.

::: api emitter.on(event, listener) / emitter.emit(event, ...args) ¦ node:events
`on` — “shunday bo‘lsa, mana buni bajar”. `emit` — “shunday bo‘ldi”: hamma tinglovchini ketma-ket chaqiradi va tugashini **kutadi** (async bo‘lmasa).

**Qaytaradi:** `on` — emitter (zanjir uchun); `emit` — tinglovchi bor bo‘lsa `true`.

```js
import { EventEmitter } from 'node:events'
const events = new EventEmitter()
events.on('task.completed', task => notifications.send(task.assigneeId, `Bajarildi: ${task.title}`))
events.on('task.completed', task => audit.log('complete', task.id))
events.emit('task.completed', task)      // ikkala tinglovchi shu yerda, ketma-ket bajariladi
```

**Qachon:** kod bo‘laklarini bir-biriga bog‘lamaslik uchun. NestJS’da — `@nestjs/event-emitter` (11-bob). **Qachon emas:** ikki alohida server orasida: u faqat bitta dastur ichida ishlaydi. Boshqa server uchun navbat kerak (3-tom).

**Tipik xato:** tinglovchi `async` bo‘lib, xato bersa, hech kim ushlamaydi va dastur yiqilishi mumkin. Ichida `try/catch` yozing.
:::

::: api emitter.once(event, listener) / emitter.off(event, listener) ¦ node:events
`once` — faqat birinchi marta ishlaydi. `off` — tinglashni to‘xtatadi, unga aynan o‘sha funksiyani berish kerak.

```js
const onData = chunk => total += chunk.length
stream.on('data', onData)
stream.once('end', () => stream.off('data', onData))
```

**Tipik xato:** har so‘rovda tinglovchi qo‘shib, olib tashlamaslik: ular ko‘payib, xotira to‘ladi. Node.js 10 tadan oshganda `MaxListenersExceededWarning` deb ogohlantiradi.
:::

::: api once(emitter, event, { signal }) ¦ node:events
Hodisani `await` bilan kutish.

```js
import { once } from 'node:events'
const server = app.listen(0)
await once(server, 'listening')
const { port } = server.address()          // testlarda tasodifiy port
```

**Qachon:** server ishga tushishini, stream tugashini kutish. **Tipik xato:** vaqt chegarasisiz kutish: hodisa bo‘lmasa, kod abadiy turadi. `signal: AbortSignal.timeout(ms)` bering.
:::

::: warn `'error'` hodisasini albatta tinglang
Boshqa hodisani hech kim tinglamasa, hech narsa bo‘lmaydi. `'error'` ni esa hech kim tinglamasa, **dastur yiqiladi**. Har stream va o‘zingiz yaratgan emitter uchun uni ushlang yoki `pipeline` ishlating.
:::

## HTTP: `node:http` va frameworklar ostida nima bor

Express ham, NestJS ham ichida `http.createServer` ni chaqiradi. Uni bir marta qo‘lda yozib ko‘rsangiz, freymvork siz uchun nima qilayotganini tushunasiz.

::: sim http-yoli | Muvaffaqiyatli so‘rov, keyin xatolar: 401, 400, 500, 502 va 504 qayerda paydo bo‘ladi.
:::

::: api http.createServer((req, res) => {}) ¦ node:http
Server yaratadi: har so‘rov kelganda funksiyangiz chaqiriladi. `req` — kelgan so‘rov (metodi, manzili, headerlari), `res` — siz to‘ldiradigan javob.

**Qaytaradi:** `http.Server` (`listen`, `close`, `'connection'` hodisalari).

```js
import { createServer } from 'node:http'

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost')
  if (req.method === 'GET' && url.pathname === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' })
    return res.end(JSON.stringify({ status: 'ok' }))
  }
  res.writeHead(404, { 'content-type': 'application/json' })
  res.end(JSON.stringify({ title: 'Topilmadi' }))
})
server.listen(3000)
```

::: izoh
`new URL(req.url, 'http://localhost')` :: Manzilni bo‘laklarga ajratadi: yo‘l, `?` dan keyingi qismi.
`if (req.method === 'GET' && url.pathname === '/health')` :: Qaysi so‘rov ekanini o‘zingiz tekshirasiz. Express’da buni `app.get('/health', …)` qiladi.
`res.writeHead(200,…` :: Javob kodi va turi.
`res.end(JSON.stringify(…` :: Javobni yuboradi va yakunlaydi. Chaqirilmasa, brauzer kutib qolaveradi.
:::

**Qachon:** juda kichik server yoki o‘rganish uchun. **Qachon emas:** haqiqiy API: manzillar, ma’lumot o‘qish, xatolarni o‘zingiz yozib chiqasiz. Express yoki NestJS oling.

**Tipik xato:** `res.end()` ni unutish: brauzer javob kutib qoladi.
:::

**Kutish chegaralari.** Kimdir so‘rovni ataylab juda sekin yuborib, ulanishni band qilib turishi mumkin (**Slowloris** hujumi). Shuning uchun serverda chegaralar bor: `headersTimeout` — headerlar uchun (60 soniya), `requestTimeout` — butun so‘rov (300 soniya), `keepAliveTimeout` — bo‘sh ulanish (5 soniya). Oldingizda load balancer bo‘lsa, `keepAliveTimeout` unikidan **uzunroq** bo‘lsin, aks holda ba’zan 502 chiqadi.

### Tashqi API’larga so‘rov: global `fetch`

Brauzerdagi `fetch` ning o‘zi. Serverda uch qoidaga amal qiling:

```js
const res = await fetch('https://partner.uz/api/rates', {
  headers: { authorization: `Bearer ${config.partnerToken}` },
  signal: AbortSignal.timeout(3000),                   // 1) har doim timeout
})
if (!res.ok) throw new Error(`Partner API: ${res.status}`)   // 2) status tekshiruvi
const rates = RatesSchema.parse(await res.json())          // 3) tashqi javobni validatsiya
```

Boshqa serverning javobiga ham ishonmang: sxema bilan tekshirmasdan bazaga yozmang (10-bob).

## Kriptografiya: `node:crypto`

**Nima uchun.** Topib bo‘lmaydigan tasodifiy qiymat yaratish, ma’lumot o‘zgartirilmaganini tekshirish va imzo qo‘yish.

::: api crypto.randomUUID() / crypto.randomBytes(n) ¦ node:crypto
Oldindan bilib bo‘lmaydigan tasodifiy qiymat. `randomUUID` — takrorlanmas `id`, `randomBytes(32)` — maxfiy token uchun baytlar.

```js
import { randomUUID, randomBytes } from 'node:crypto'
const id = randomUUID()                                  // 'f47ac10b-58cc-4372-a567-0e02b2c3d479'
const resetToken = randomBytes(32).toString('base64url') // parol tiklash havolasi uchun
```

**Qachon:** `id`, sessiya va parol tiklash tokenlari, fayl nomlari. **Qachon emas:** `Math.random()` ni bunday joyda **hech qachon** ishlatmang, uni oldindan hisoblab topsa bo‘ladi.

**Tipik xato:** parol tiklash tokenini bazada ochiq saqlash: baza o‘g‘irlansa, hamma hisob egallanadi. Tokenning **xeshini** saqlang (8-bob).
:::

::: api createHash('sha256') / createHmac('sha256', key) ¦ node:crypto
**Xesh** — ma’lumotning “barmoq izi”: bir xil ma’lumot doim bir xil natija beradi, natijadan esa asliga qaytib bo‘lmaydi. **HMAC** — maxfiy kalit bilan qo‘yilgan imzo: ma’lumot o‘zgarmagani va kaliti bor tomondan kelganini isbotlaydi.

**Qaytaradi:** `Hash`/`Hmac` obyekti; `.update(data).digest('hex' | 'base64url')`.

```js
import { createHash, createHmac } from 'node:crypto'
const etag = createHash('sha256').update(JSON.stringify(task)).digest('base64url')
const sig = createHmac('sha256', webhookSecret).update(rawBody).digest('hex')
```

**Qachon:** fayl o‘zgarmaganini tekshirish, uzun tasodifiy tokenning xeshini saqlash, boshqa xizmatdan kelgan xabar imzosi. **Qachon emas: parollar uchun** — SHA-256 juda tez, hujumchi soniyada millionlab parolni sinaydi. Parolga Argon2id yoki scrypt kerak (8-bob).
:::

::: api timingSafeEqual(a, b) ¦ node:crypto
Ikki maxfiy qiymatni solishtiradi va **doim bir xil vaqt** sarflaydi. Uzunliklari teng bo‘lishi shart.

```js
import { createHmac, timingSafeEqual } from 'node:crypto'
export function verifyWebhook(rawBody, signatureHex, secret) {
  const expected = createHmac('sha256', secret).update(rawBody).digest()
  const given = Buffer.from(signatureHex, 'hex')
  return given.length === expected.length && timingSafeEqual(given, expected)
}
```
<!--try
const body = '{"event":"paid"}', sir = 'whsec_1'
const imzo = createHmac('sha256', sir).update(body).digest('hex')
imzo
verifyWebhook(body, imzo, sir)
verifyWebhook('{"event":"refund"}', imzo, sir)   // tana o‘zgargan — false
-->

**Qachon:** imzo, token, API kalitini tekshirishda.

**Tipik xato:** `signature === expected`: oddiy solishtirish birinchi farqli belgida to‘xtaydi. Hujumchi javob vaqtini o‘lchab, imzoni belgima-belgi topa oladi. Yana biri — imzoni JSON’dan qayta yig‘ilgan matn bo‘yicha hisoblash: u bir belgiga farq qilsa ham imzo mos kelmaydi, **kelgan matnning o‘zini** (`rawBody`) oling.
:::

::: note Brauzerda ham ishlaydigani
`crypto.subtle` Node.js’da ham, brauzerda ham bir xil ishlaydi. Kod ikkalasida kerak bo‘lsa, shuni oling; faqat serverda bo‘lsa, `node:crypto` qisqaroq.
:::

## `node:util` dan foydali yordamchilar

Kichik, lekin tez-tez kerak bo‘ladigan funksiyalar. Ko‘pchilik ular uchun paket o‘rnatadi, holbuki Node.js’da tayyori bor.

| Funksiya | Nima qiladi |
|---|---|
| `util.promisify(fn)` | Eski, callback kutadigan funksiyani `await` bilan ishlatadigan qiladi |
| `util.parseArgs({ options })` | Terminal buyrug‘idagi sozlamalarni o‘qiydi: `--port 3000` |
| `util.inspect(obj, { depth })` | Ichma-ich obyektni o‘qiladigan qilib chiqaradi |
| `util.styleText('red', s)` | Terminalda rangli matn |
| `util.types.isPromise(x)` | Qiymat turini tekshiradi |

## Muqobillar

| Ish | Node.js’ning o‘zida | Paket | Qachon paket kerak |
|---|---|---|---|
| `.env` o‘qish | `--env-file`, `loadEnvFile` | `dotenv` | Eski Node.js’da |
| So‘rov yuborish | `fetch` | `axios`, `ky`, `got` | Qayta urinish tayyor bo‘lishi kerak bo‘lsa |
| Fayl qidirish | `fs.glob` | `fast-glob` | Murakkab qidiruvda |
| Buyruq sozlamalari | `util.parseArgs` | `commander`, `yargs` | Ko‘p buyruqli dasturda |
| Testlar | `node:test` | Vitest, Jest | Ko‘pincha (12-bob) |
| Hodisalar | `EventEmitter` | `mitt` | Brauzerda ham ishlashi kerak bo‘lsa |

## Tipik xatolar

1. **Katta faylni `readFile` bilan yuborish** — xotira tugaydi. `pipeline(createReadStream(...), res)`.
2. **`.pipe()`** — xato ko‘rinmaydi, fayllar ochiq qoladi.
3. **Foydalanuvchi bergan fayl nomini tekshirmaslik** — begona fayl ochiladi.
4. **“Bormi?” deb tekshirib, keyin ochish** — orada o‘chib ketishi mumkin.
5. **`'error'` ni tinglamaslik** — dastur yiqiladi.
6. **Har so‘rovda tinglovchi qo‘shish** — xotira to‘ladi.
7. **Imzoni `===` bilan solishtirish.**
8. **`Math.random()` bilan token yaratish.**
9. **`fetch` da vaqt chegarasi va javob kodini tekshirish yo‘qligi.**

## Xavfsizlik

- **Begona faylni ochish** (path traversal). Yo‘lni to‘liq hisoblab, papka ichida qolganini tekshiring. Yaxshisi — faylni `id` bilan saqlab, nomini o‘zingiz bering.
- **Fayl yuklash.** Hajmini cheklang, turini ichidan tekshiring, sayt ochib beradigan papkadan tashqarida saqlang.
- **Resurslarni tugatish.** So‘rov va fayl hajmi, bir vaqtdagi yuklashlar soni cheklangan bo‘lsin.
- **Tasodifiy qiymat va imzo.** `randomBytes`, `randomUUID`; imzo uchun HMAC va `timingSafeEqual`; parol uchun Argon2id.
- **SSRF.** Foydalanuvchi bergan manzilga serveringiz so‘rov yuborsa, u ichki tarmoqqa kirishi mumkin. Faqat ruxsat berilgan domenlar (10-bob).
- **Buyruq qo‘shib yuborish.** `exec` ga foydalanuvchi matnini qo‘shmang, `execFile('convert', [name])` yozing.

::: new Node.js 2025–2026
- **`fetch` ning ichki qismi yangilandi** (Undici 8, Node 26).
- **Stream bo‘lagi 64 KiB** (Node 22 dan) — katta fayllar tezroq uzatiladi.
- **Eski `_stream_*` modullari olib tashlandi** (Node 26) — eski paketlar ishlamasligi mumkin.
- **`writeHeader()` olib tashlandi** — `writeHead()` yozing.
- **`localStorage` Node.js’da ham bor**, fayli ko‘rsatilmagan bo‘lsa `undefined` (Node 26).
:::

## Mashqlar

:::: ex o‘rta | Path traversal’ni yoping
`safeResolve(base, userPath)` yozing: `userPath` ni `base` papkasiga nisbatan yo‘lga aylantirsin va natija `base` ichida bo‘lmasa xato tashlasin. `uploads-old` kabi qo‘shni papka ham rad etilsin.
::: ans
```js
import { resolve, sep } from 'node:path'
export function safeResolve(base, userPath) {
  const root = resolve(base)
  const full = resolve(root, userPath)
  if (full !== root && !full.startsWith(root + sep)) throw new Error('Ruxsat etilmagan yo‘l')
  return full
}
```
`resolve` `..` larni va absolyut yo‘llarni hal qiladi; tekshiruv `root + sep` bilan — `/srv/uploads-old` rad etiladi.
:::
::::

:::: ex oson | Bayt yoki belgi
`'Toshkent ‘Yangi’'.length` va `Buffer.byteLength('Toshkent ‘Yangi’')` nima qaytaradi? Nega `Content-Length` uchun ikkinchisi kerak?
::: ans
`.length` — 16 (UTF-16 birliklar soni). `Buffer.byteLength` — 20: `‘` va `’` UTF-8’da 3 baytdan. HTTP `Content-Length` baytlarda; noto‘g‘ri bo‘lsa, javob kesiladi yoki mijoz kutib qoladi.
:::
::::

:::: ex o‘rta | 2 GB eksport
Foydalanuvchi 2 GB lik CSV eksportni yuklab olmoqda. Hozirgi kod: `const data = await readFile(path); res.send(data)`. Uchta muammoni ayting va tuzating.
::: ans
1) Butun fayl xotiraga tushadi (2 GB RAM, bir nechta foydalanuvchida — jarayon yiqiladi). 2) Mijoz sekin bo‘lsa, backpressure yo‘q. 3) Mijoz ulanishni uzsa, ish davom etadi. Tuzatish:
```js
res.type('text/csv').attachment('tasks.csv')
await pipeline(createReadStream(path), res, { signal: req.signal })
```
:::
::::

:::: ex oson | Ushlanmagan 'error'
Nima bo‘ladi va qanday tuzatiladi?
```js
import { EventEmitter } from 'node:events'
const bus = new EventEmitter()
bus.emit('error', new Error('baza uzildi'))
console.log('davom etdi')
```
::: ans
`'error'` tinglovchisi yo‘q — `emit` xatoni tashlaydi, `davom etdi` chiqmaydi, ushlanmasa jarayon yiqiladi. Tuzatish: `bus.on('error', err => logger.error(err))` yoki `emit` ni `try/catch` ichida.
:::
::::

:::: ex o‘rta | Hodisani timeout bilan kutish
`waitFor(emitter, event, ms)` yozing: hodisa kelsa uning birinchi argumenti bilan resolve; `ms` ichida kelmasa `TimeoutError` nomli xato bilan reject; emitter `'error'` chiqarsa — o‘sha xato bilan reject. Har holatda tinglovchilar olib tashlansin.
::: ans
```js
import { once } from 'node:events'
export async function waitFor(emitter, event, ms) {
  const signal = AbortSignal.timeout(ms)
  try {
    const [value] = await once(emitter, event, { signal })
    return value
  } catch (e) {
    if (signal.aborted) { const t = new Error(`${event} ${ms} ms ichida kelmadi`); t.name = 'TimeoutError'; throw t }
    throw e
  }
}
```
`once` tinglovchilarni o‘zi olib tashlaydi, `'error'` ni ham kuzatadi, `signal` bilan bekor qilinadi.
:::
::::

:::: ex o‘rta | Webhook imzosi
To‘lov tizimi `X-Signature` header’ida tananing HMAC-SHA256 imzosini (hex) yuboradi. `verifySignature(secret, rawBody, signatureHex)` ni **Web Crypto** (`crypto.subtle`) bilan yozing — Node’da ham, edge’da ham ishlasin. Solishtirish doimiy vaqtda bo‘lsin.
::: ans
```js
const enc = new TextEncoder()
export async function verifySignature(secret, rawBody, signatureHex) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(rawBody)))
  const given = (signatureHex.match(/../g) ?? []).map(h => parseInt(h, 16))
  if (given.length !== mac.length) return false
  let diff = 0
  for (let i = 0; i < mac.length; i++) diff |= mac[i] ^ given[i]
  return diff === 0
}
```
XOR yig‘indisi farq qayerdaligidan qat’i nazar hamma baytni o‘tadi. Alternativa: `crypto.subtle.verify('HMAC', key, signature, data)` — u ham doimiy vaqtda solishtiradi.
:::
::::

:::: ex o‘rta | Qo‘lda tana o‘qish
`node:http` serverida JSON tanani o‘qiydigan `readJson(req, limit)` yozing: hajm `limit` baytdan oshsa — 413 holatini bildiradigan xato, JSON buzilgan bo‘lsa — 400.
::: ans
```js
export async function readJson(req, limit = 100_000) {
  let size = 0
  const chunks = []
  for await (const chunk of req) {
    size += chunk.length
    if (size > limit) throw Object.assign(new Error('Tana juda katta'), { status: 413 })
    chunks.push(chunk)
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') }
  catch { throw Object.assign(new Error('JSON buzilgan'), { status: 400 }) }
}
```
Hajmni yig‘ish **paytida** tekshirish muhim — oxirida tekshirilsa, xotira allaqachon to‘lgan bo‘ladi. Frameworklarda bu `express.json({ limit })`.
:::
::::

:::: ex qiyin | Generator’dan CSV
`toCsv(rows)` async generator yozing: sarlavha qatorini, keyin har obyekt uchun qatorni chiqarsin; vergul, qo‘shtirnoq yoki yangi qator bo‘lgan qiymatlar RFC 4180 bo‘yicha qo‘shtirnoqqa olinsin (ichidagi `"` — `""`). Natijani `pipeline(Readable.from(toCsv(rows)), res)` bilan uzatish mumkin bo‘lsin.
::: ans
```js
const cell = v => {
  const s = v == null ? '' : String(v)
  return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s
}
export async function* toCsv(rows, columns = ['id', 'title', 'status']) {
  yield columns.join(',') + '\n'
  for await (const row of rows) yield columns.map(c => cell(row[c])).join(',') + '\n'
}
```
Qo‘shimcha xavfsizlik: Excel’da ochiladigan CSV’da `=`, `+`, `-`, `@` bilan boshlanadigan qiymat formula sifatida bajarilishi mumkin (CSV injection) — oldiga `'` qo‘yish tavsiya etiladi.
:::
::::

:::: ex oson | Qaysi API
Har vazifa uchun to‘g‘ri API’ni tanlang:

1. parol tiklash token’i
2. fayl yaxlitligini tekshirish uchun barmoq izi
3. webhook imzosini solishtirish
4. foydalanuvchi parolini saqlash
5. yangi vazifa ID’si
::: ans
1) `randomBytes(32).toString('base64url')` (bazada — SHA-256 xeshi). 2) `createHash('sha256')`. 3) `createHmac` + `timingSafeEqual`. 4) Argon2id (yoki `crypto.scrypt`) — SHA emas. 5) `randomUUID()` (yoki baza generatsiya qilgan ID).
:::
::::

:::: ex o‘rta | Load balancer va 502
Servis AWS ALB orqasida (idle timeout 60 s). Ba’zan, tasodifan, mijozlar `502 Bad Gateway` oladi, servis loglarida xato yo‘q. Ehtimoliy sabab va tuzatish?
::: ans
Node’ning `keepAliveTimeout` standart 5 s — ALB’nikidan (60 s) qisqa. Node bo‘sh ulanishni yopadi, ALB esa uni hali ochiq deb, o‘sha ulanishga so‘rov yuboradi → 502. Tuzatish: `server.keepAliveTimeout = 65_000` va `server.headersTimeout = 66_000` (headersTimeout keepAliveTimeout’dan katta bo‘lishi kerak).
:::
::::

:::: ex o‘rta | Async tinglovchi xatosi
`bus.on('task.created', async task => { await mailer.send(task) })` — mailer ishlamay qoldi. Nima bo‘ladi va xatoni to‘g‘ri boshqarishning ikki usulini ayting.
::: ans
`emit` Promise’ni kutmaydi: rad etish ushlanmaydi → `unhandledRejection` → Node 15+ da jarayon yiqiladi. 1) Tinglovchi ichida `try/catch` va log (yoki retry navbatiga qo‘yish). 2) `new EventEmitter({ captureRejections: true })` — rad etishlar emitter’ning `'error'` hodisasiga yo‘naltiriladi va o‘sha yerda bitta joyda boshqariladi.
:::
::::

::: q
1. `readFile` va `createReadStream` qachon ishlatiladi? Backpressure nima?
   = `readFile` faylni butunlay xotiraga oladi — kichik va hajmi ma’lum fayllar uchun (sozlama, shablon). `createReadStream` bo‘lak-bo‘lak beradi: katta fayl, yuklab berish, qayta ishlash; xotira hajmga bog‘liq emas. **Backpressure** — qabul qiluvchi sekin bo‘lsa manbani to‘xtatib turish mexanizmi: usiz bo‘laklar xotirada yig‘ilib, jarayon yiqiladi.
2. Nega `pipeline()` `.pipe()` dan xavfsizroq?
   = `a.pipe(b)` da `b` xato bersa `a` yopilmaydi: fayl deskriptori ochiq qoladi, xato esa ushlanmay jarayonni yiqitishi mumkin. `await pipeline(a, b)` istalgan bo‘g‘in xatosida hammasini yopadi, xatoni bitta Promise orqali beradi va backpressure’ni ham o‘zi boshqaradi.
3. Path traversal qanday ishlaydi va `startsWith(base)` nega yetarli emas?
   = Foydalanuvchi fayl nomi o‘rniga `../../etc/passwd` yuboradi va server papkadan tashqaridagi faylni beradi. To‘liq yo‘lni `resolve` bilan hisoblab, asosiy papka ichida ekanini tekshirish kerak. Faqat `startsWith('/srv/uploads')` yetarli emas: `/srv/uploads-old/secret` ham shunday boshlanadi — oxiriga ajratgich (`BASE + sep`) qo‘shiladi. Eng ishonchlisi — fayl nomini umuman foydalanuvchidan olmaslik.
4. `'error'` hodisasining boshqa hodisalardan farqi nima?
   = `'error'` hodisasiga tinglovchi bo‘lmasa, `EventEmitter` xatoni **otadi** — jarayon yiqiladi. Boshqa hodisalar tinglovchisiz jimgina o‘tib ketadi. Shuning uchun stream, soket va baza pool’iga doim `'error'` ishlovchisi qo‘yiladi yoki `pipeline` / `once` ishlatiladi.
5. Hash, HMAC va parol xeshlash funksiyalari qanday farqlanadi?
   = **Hash** (SHA-256) — tez, kalitsiz barmoq izi: fayl butunligi, kesh kaliti. **HMAC** — sirli kalit bilan hash: xabarni aynan kalit egasi yuborganini isbotlaydi (webhook imzosi). **Parol xeshi** (Argon2id, scrypt) — ataylab sekin, xotira talab qiladigan va tuzli: o‘g‘irlangan bazadan parolni topishni qimmatlashtiradi. Parolga oddiy SHA-256 yaramaydi — GPU sekundiga milliardlab variantni sinaydi.
6. `timingSafeEqual` qaysi hujumni to‘xtatadi?
   = **Timing** hujumini. Oddiy `===` birinchi farqda to‘xtaydi, shuning uchun javob vaqtidan imzoning nechta belgisi to‘g‘riligini asta-sekin bilib olish mumkin. `timingSafeEqual` har doim hamma baytni solishtiradi. Ikkala bufer uzunligi teng bo‘lishi kerak, aks holda xato beradi — avval uzunlikni tekshiring.
7. Tashqi `fetch` chaqiruvida qaysi uchta narsa majburiy?
   = 1. **Timeout** — `signal: AbortSignal.timeout(5000)`: hamkor osilib qolsa, siz ham osilmaysiz.
   2. **`res.ok` tekshiruvi** — `fetch` 404 va 500 da xato otmaydi.
   3. **Javobni sxema bilan tekshirish** — tashqi API ham ishonchsiz manba.
8. `keepAliveTimeout` noto‘g‘ri sozlansa nima bo‘ladi?
   = Load balancer ulanishni qayta ishlatmoqchi bo‘lgan lahzada Node uni yopib qo‘yadi — foydalanuvchi vaqti-vaqti bilan, sababsiz `502` ko‘radi. Qoida: `server.keepAliveTimeout` balanserning bo‘sh ulanish muddatidan **uzunroq** bo‘lsin (masalan, balanserda 60 s — Node’da 65 s). Node’dagi standart 5 s balanser ortida kamlik qiladi.
:::

::: src
- [Node.js: File system (promises API)](https://nodejs.org/api/fs.html#promises-api)
- [Node.js: Path](https://nodejs.org/api/path.html)
- [Node.js: Buffer](https://nodejs.org/api/buffer.html)
- [Node.js: Stream](https://nodejs.org/api/stream.html)
- [Node.js: Backpressuring in Streams](https://nodejs.org/en/learn/modules/backpressuring-in-streams)
- [Node.js: Events](https://nodejs.org/api/events.html)
- [Node.js: HTTP](https://nodejs.org/api/http.html)
- [Node.js: Crypto](https://nodejs.org/api/crypto.html)
- [MDN: SubtleCrypto](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto)
- [OWASP: Path Traversal](https://owasp.org/www-community/attacks/Path_Traversal)
- [OWASP: File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)
- [RFC 4180: CSV format](https://www.rfc-editor.org/rfc/rfc4180)
:::
