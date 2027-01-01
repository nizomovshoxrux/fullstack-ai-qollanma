---
num: 1
title: Node.js runtime: event loop, modullar va jarayon
short: Node.js runtime
en: How Node.js runs your server
zone: blue
zonename: Poydevor
roadmap: 4-hafta
time: 8–10 soat
versions: Node.js 26 LTS (24 LTS) · libuv · V8 14
lead: Node.js — JavaScript’ni serverda ishga tushiradigan dastur. Til o‘sha, lekin oyna va tugmalar o‘rniga fayllar, tarmoq va ko‘p foydalanuvchi bor. Bobda uning ishlarni qanday navbat bilan bajarishi, qaysi kod butun serverni to‘xtatib qo‘yishi, fayllarni ulash, sozlamalar va xatolarni boshqarish tushuntiriladi.
---

::: oddiy odam / So‘rovlar / navbatda | protsessor / Node.js / bitta ishchi, tez | hdd / Og‘ir ish / chetda bajariladi
Kafeda bitta ofitsiant 30 stolga xizmat qiladi. Siri oddiy: buyurtmani oshxonaga beradi va kutib turmay, keyingi stolga o‘tadi. Lekin u bitta stolda o‘tirib qolsa, hamma kutadi. Node.js ham shunday: kutadigan ishda zo‘r, uzoq hisob-kitobda esa butun kafe to‘xtaydi.
- Serverni nima to‘xtatib qo‘yishini bilasiz
- Og‘ir ishni chetga chiqarasiz
- Dasturni xatosiz o‘chirib-yoqasiz
:::

## Node.js nima va qachon to‘g‘ri tanlov

**Nima bu.** Brauzerda JavaScript faqat sahifa ichida ishlaydi. Node.js uni brauzersiz, serverda ishga tushiradi va fayl o‘qish, tarmoq, shifrlash kabi imkoniyatlarni beradi.

**Asosiy g‘oyasi.** Server vaqtining ko‘pi kutishga ketadi: baza javob bersin, fayl o‘qilsin. Node.js kutib o‘tirmaydi, shu paytda boshqa foydalanuvchiga xizmat qiladi. Shuning uchun bitta dastur minglab odamga yetadi. Bu **bloklanmaydigan I/O** deyiladi (I/O — kirish-chiqish: tarmoq, disk).

**Qachon mos:**
- Kutish ko‘p, hisob kam: API, chat, boshqa xizmatlarni birlashtiradigan server.
- Sayt ham JavaScript’da: bitta til va umumiy tiplar.
- Tez boshlash kerak: tayyor kutubxonalar juda ko‘p.

**Qachon mos emas:**
- Har so‘rovda og‘ir hisob: video qayta ishlash, katta matematika. Bunda alohida xizmat (Go, Rust, Python) yoki navbat kerak.
- Javob millisekund aniqligida kelishi shart bo‘lgan tizimlar.

::: sim node-tuzilma | Uch xil ish: tarmoq so‘rovi, parol xeshlash va og‘ir hisob. Qaysi biri serverni band qiladi?
:::

## Arxitektura: V8, libuv va thread pool

Node.js uch qismdan iborat:

| Qism | Nima qiladi | Qachon duch kelasiz |
|---|---|---|
| **V8** | JavaScript kodini bajaradi va xotirani boshqaradi | Xotira to‘lib ketganda |
| **Tayyor modullar** | Fayl, tarmoq, shifrlash: `node:fs`, `node:http`, `node:crypto` | Har kuni |
| **libuv** | Navbatni boshqaradi (event loop) va ayrim ishlarni orqa fonda bajaradi | Server sekinlashganda |

**Thread pool nima.** Tarmoq javobini kutishni operatsion tizim o‘zi eplaydi. Lekin fayl o‘qish, parol xeshlash (`scrypt`, `pbkdf2`), siqish (`zlib`) va domen nomini aniqlash (`dns.lookup`) uchun haqiqiy ishchi kerak. libuv ularni orqa fondagi **4 ta** oqimda bajaradi — shu to‘rttalik **thread pool** deyiladi. Sonini `UV_THREADPOOL_SIZE` o‘zgaruvchisi bilan, dastur boshlanishidan oldin o‘zgartirsa bo‘ladi.

::: note “Bitta oqimli” degani nima
**Sizning kodingiz** bittadan bajariladi. Shuning uchun og‘ir ishning asinxron turi (`scrypt`) serverni to‘xtatmaydi — u orqa fonga ketadi. Sinxron turi (`scryptSync`) esa to‘xtatadi.
:::

## Event loop: fazalar va navbatlar

**Nima bu.** Event loop — Node.js’ning ish tartibi: tayyor bo‘lgan ishlarni navbatdan bittadan olib, bajaradi va shunday aylanaveradi. Navbat bir nechta, har aylanishda ular shu tartibda ko‘riladi:

::: sim node-loop | Navbatlar tartibi, serverni to‘xtatadigan kod va uning yechimi.
:::

| Navbat (faza) | Nimalar turadi |
|---|---|
| **timers** | Vaqti kelgan `setTimeout` va `setInterval` |
| **pending callbacks** | Ayrim kechikkan tizim xatolari |
| **poll** | Kelgan javoblar: tarmoq, fayl. Ish bo‘lmasa, Node.js shu yerda kutadi |
| **check** | `setImmediate` |
| **close callbacks** | Ulanish yopilgani haqidagi xabarlar |

**Bulardan ham oldin turadigan ikki navbat bor.** Har funksiya tugashi bilan avval `process.nextTick`, keyin Promise navbati (`then`, `await` dan keyingi kod) to‘liq bajariladi. Shuning uchun bu tartib doim bir xil:

```js
setTimeout(() => console.log('timeout'), 0)
setImmediate(() => console.log('immediate'))
Promise.resolve().then(() => console.log('promise'))
process.nextTick(() => console.log('nextTick'))
console.log('sync')
// sync → nextTick → promise → keyin timeout va immediate
```

`timeout` va `immediate` ning o‘zaro tartibi bu yerda **aniq emas**: dastur qanchalik tez boshlanganiga bog‘liq. Lekin fayl yoki so‘rov funksiyasi **ichida** `setImmediate` doim birinchi ishlaydi: u “poll” dan keyingi navbatda turadi.

### Event loop’ni to‘sish — eng qimmat xato

Navbat bitta. Funksiyangiz 200 ms hisoblasa, shu vaqtda **boshqa hech kim** javob olmaydi. Server tirikligini tekshiradigan so‘rov ham kutadi va serveringizni o‘chgan deb hisoblashlari mumkin.

| Serverni to‘xtatadi | O‘rniga |
|---|---|
| `readFileSync`, `pbkdf2Sync`, `gzipSync` | Asinxron turi: `node:fs/promises`, `crypto.scrypt` |
| 100 000 dan ko‘p elementni bitta siklda aylanish | Bo‘lib olish, stream yoki `worker_threads` |
| O‘nlab megabaytli JSON’ni o‘qish | Javobni kichraytirish, sahifalash |
| Yomon yozilgan regex: ba’zi matnda juda uzoq ishlaydi (**ReDoS**) | Oddiyroq regex, matn uzunligini cheklash |
| Ko‘p jurnalni sinxron yozish | Tez jurnal kutubxonasi: `pino` |

To‘xtash bor-yo‘qligini `perf_hooks.monitorEventLoopDelay()` o‘lchaydi. Ishlab turgan serverda buni kuzatuv tizimi ko‘rsatadi (11-bob).

Loop sog‘ligini o‘lchash: `perf_hooks.monitorEventLoopDelay()` p99 kechikishni beradi; production’da APM yoki OpenTelemetry metrikalari bilan kuzatiladi (11-bob).

## API kartalari: vaqt va navbatlar

::: api process.nextTick(fn, ...args) ¦ Node.js
Funksiyani hozirgi ish tugashi bilan, **hamma Promise’dan ham oldin** bajaradi.

**Qaytaradi:** `undefined`.

```js
function emitLater(emitter) {
  // listener’lar ulanib olishi uchun hodisani keyingi “tik”ga qoldiramiz
  process.nextTick(() => emitter.emit('ready'))
}
```

**Qachon:** kutubxona yozayotganda: obyekt yaratib bo‘lingach xabar yuborish. **Qachon emas:** oddiy dasturda, `await` yetadi.

**Tipik xato:** `nextTick` ichida yana `nextTick` chaqirish: navbat hech qachon bo‘shamaydi, server so‘rovlarga javob bermay qo‘yadi.
:::

::: api setImmediate(fn, ...args) ¦ Node.js
Funksiyani navbatdagi javoblar ko‘rib bo‘lingandan **keyin** bajaradi. Ya’ni “hozir emas, lekin kutmasdan”.

**Qaytaradi:** `Immediate` obyekti; `clearImmediate(obj)` bilan bekor qilinadi.

```js
// og‘ir ishni bo‘laklab, orada I/O’ga yo‘l berish
function processChunks(items, i = 0) {
  const end = Math.min(i + 1000, items.length)
  for (; i < end; i++) handle(items[i])
  if (i < items.length) setImmediate(() => processChunks(items, i))
}
```

**Qachon:** uzun ishni bo‘lib, orasida boshqa so‘rovlarga yo‘l berish. **Qachon emas:** ma’lum vaqt kutish kerak bo‘lsa — `setTimeout`.

**Tipik xato:** brauzerda ham ishlaydigan kodda yozish: brauzerda `setImmediate` yo‘q.
:::

::: api setTimeout(fn, ms) / timer.unref() ¦ Node.js
Kamida `ms` millisekunddan keyin funksiyani bajaradi. Brauzerda raqam qaytadi, Node.js’da esa **obyekt**: uning `unref()` metodi bor.

**Qaytaradi:** `Timeout`. `clearTimeout(t)` — bekor qilish, `t.unref()` — “faqat shu taymer qolsa, dastur tugayversin”.

```js
const t = setInterval(flushMetrics, 10_000)
t.unref()   // faqat shu taymer qolgan bo‘lsa, jarayon tugashiga to‘sqinlik qilmasin
```

**Qachon:** kechiktirish va takroriy ishlar. `unref()` — orqa fondagi taymer dasturni ochiq ushlab turmasligi uchun. **Qachon emas:** aniq soatda bajariladigan ish: server band bo‘lsa, taymer kechikadi.

**Tipik xato:** test yoki skriptda `setInterval` ni to‘xtatmaslik: dastur hech qachon tugamaydi.
:::

::: api import { setTimeout as sleep } from 'node:timers/promises' ¦ Node 16+
`await` bilan kutish: `await sleep(200)`. `signal` berilsa, kutishni bekor qilish mumkin.

**Qaytaradi:** `Promise<value>`.

```js
import { setTimeout as sleep } from 'node:timers/promises'

for (let attempt = 1; attempt <= 3; attempt++) {
  try { return await callPartner() }
  catch { await sleep(200 * 2 ** attempt) }      // 400, 800, 1600 ms
}
```

**Qachon:** xato bo‘lsa biroz kutib, qayta urinish; testda kutish. **Qachon emas:** brauzer bilan umumiy kodda: `new Promise(r => setTimeout(r, ms))` yozing.

**Tipik xato:** `signal` bermaslik: foydalanuvchi ketib qolgan bo‘lsa ham kutish davom etadi.
:::

::: api AbortSignal.timeout(ms) ¦ Node 17.3+
“Shuncha vaqtdan keyin to‘xtat” degan belgi yaratadi. Uni `fetch` va boshqa uzoq ishlaydigan funksiyalarga berasiz.

**Qaytaradi:** `AbortSignal`. Vaqt tugasa, ish `TimeoutError` xatosi bilan to‘xtaydi.

```js
const res = await fetch('https://partner.uz/api/rates', { signal: AbortSignal.timeout(3000) })
// 3 soniyada javob bo‘lmasa: TimeoutError

const signal = AbortSignal.any([req.signal, AbortSignal.timeout(5000)])   // ikkalasidan biri
```

**Qachon:** boshqa serverga yuborilgan **har** so‘rovda. Usiz `fetch` javob kelmasa cheksiz kutishi mumkin va serveringiz “osilib” qoladi.

**Tipik xato:** `AbortError` bilan `TimeoutError` ni bir xil ko‘rish. Birinchisi — foydalanuvchi ketib qoldi, ikkinchisi — boshqa server sekin.
:::

## Modullar: CommonJS va ES modules

**Modul** — kodning alohida fayli. Fayllarni ulashning ikki usuli bor: yangi `import` (ES modules, **ESM**) va eski `require` (**CommonJS**). Eski kodda ikkinchisi hali ko‘p uchraydi.

::: sim modul-tizimi | Fayl nomi va `"type"`: to‘g‘ri yozilgan, unutilgan va ikkalasi aralash holat.
:::

**Qaysi biri ishlashini** fayl kengaytmasi va eng yaqin `package.json` dagi `"type"` hal qiladi:

| Fayl | Modul tizimi |
|---|---|
| `.mjs`, `.mts` | Har doim ESM |
| `.cjs`, `.cts` | Har doim CommonJS |
| `.js`, `.ts` | `"type": "module"` bo‘lsa ESM, aks holda CommonJS |

Yangi loyihada **ESM** ni tanlang: `"type": "module"`. NestJS 12 ham shu usulga o‘tgan.

::: api import / export ¦ ESM
`export` — fayldan tashqariga berish, `import` — boshqa fayldan olish. Fayl tepasida `await` ni funksiyasiz ham yozsa bo‘ladi.

```js
// src/config.js
export const port = Number(process.env.PORT ?? 3000)
export default function loadConfig() { /* ... */ }

// src/server.js
import loadConfig, { port } from './config.js'     // kengaytma majburiy
import { readFile } from 'node:fs/promises'         // core modullar "node:" bilan
const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
```

**Qachon:** har yangi loyihada. **Qachon emas:** faqat eski usulni tushunadigan muhitda.

**Tipik xato:** kengaytmasiz yozish: `import './config'`. Node.js’da `ERR_MODULE_NOT_FOUND` chiqadi, `'./config.js'` yozing.
:::

::: api require(id) / module.exports ¦ CommonJS
Eski usul: faylni ochib, undagi `module.exports` ni qaytaradi. Fayl bir marta bajariladi, keyingi `require` tayyor natijani beradi.

```js
const { join } = require('node:path')
const db = require('./db.cjs')
module.exports = { findTask }
```

**Qachon:** eski loyihalarda. **Qachon emas:** yangi kodda.

**Tipik xato:** boshida `await` bor ESM paketni `require` qilish: `ERR_REQUIRE_ASYNC_MODULE`. `await import('paket')` yozing.
:::

::: api import.meta.dirname / import.meta.filename ¦ Node 20.11+
Shu fayl turgan papka va faylning to‘liq yo‘li. Eski usulda ular `__dirname` va `__filename` deyilardi.

```js
import { join } from 'node:path'
const templates = join(import.meta.dirname, 'templates')   // fayl qayerdan chaqirilishidan qat’i nazar
```

**Qachon:** kod yonida turgan shablon yoki namuna faylni ochish. **Qachon emas:** foydalanuvchi bergan nomni unga qo‘shib ochish: begona faylga yo‘l ochiladi (2-bob).

**Tipik xato:** o‘rniga `process.cwd()` ishlatish: u dastur **qayerdan ishga tushirilganini** beradi, fayl turgan joyni emas.
:::

::: api package.json: "type", "exports", "imports", "engines" ¦ Node.js
Loyiha qanday yuklanishini belgilaydigan sozlamalar.

```json
{
  "type": "module",
  "engines": { "node": ">=24" },
  "imports": { "#db": "./src/db/index.js", "#config": "./src/config.js" },
  "exports": { ".": "./dist/index.js", "./testing": "./dist/testing.js" },
  "scripts": { "dev": "node --watch --env-file=.env src/main.ts", "start": "node dist/main.js" }
}
```

- **`imports`** — loyiha ichida qisqa yo‘l: `../../db/index.js` o‘rniga `#db`.
- **`exports`** — paketingizdan nimalarni ishlatish mumkin. Ro‘yxatda yo‘q faylni tashqaridan olib bo‘lmaydi.
- **`engines`** — qaysi Node.js versiyasi kerak.
- **`scripts`** — buyruqlar: `--watch` faylni saqlaganda qayta ishga tushiradi, `--env-file` sozlamalarni o‘qiydi.

**Tipik xato:** tayyor paketga keyin `"exports"` qo‘shish: ichki faylini ishlatganlarning kodi sinadi.
:::

### TypeScript’ni bevosita ishga tushirish

Node.js endi TypeScript faylni o‘zi ochadi: `node src/main.ts` (22.18 va 23.6 dan yoqilgan, 24.12 va 25.2 dan barqaror). U tiplarni shunchaki **olib tashlaydi**, xatolarni tekshirmaydi va `tsconfig.json` ni o‘qimaydi.

| Ishlaydi | Ishlamaydi |
|---|---|
| Tiplar, `interface`, `type`, generic’lar, `satisfies`, `as` | `enum`, `namespace`, constructor ichidagi `private x` |
| `import type { Task } from './task.ts'` | Dekoratorlar (`@Controller` — NestJS!) |
| Kengaytmali import: `'./db.ts'` | `tsconfig` dagi qisqa yo‘llar; `.tsx` |

Demak, skript va Express serverida `node --watch src/main.ts` yetadi, **NestJS uchun** esa `nest start` kerak. `tsconfig` ga `"erasableSyntaxOnly": true` yozsangiz, TypeScript ishlamaydigan yozuvni oldindan ko‘rsatadi.

## Jarayon: `process`, muhit va signallar

**Jarayon** (process) — ishlab turgan bitta dastur. `process` obyekti orqali uning sozlamalarini o‘qiysiz va uni to‘g‘ri to‘xtatasiz.

::: api process.env ¦ Node.js
Dasturga tashqaridan berilgan sozlamalar: port, baza manzili, maxfiy kalitlar. Ular kodga yozilmaydi, chunki kompyuteringizda bitta, serverda boshqa bo‘ladi. Qiymat **doim matn** (yoki `undefined`).

```js
const port = Number(process.env.PORT ?? 3000)
const isProd = process.env.NODE_ENV === 'production'
const debug = process.env.DEBUG === 'true'      // 'false' satri ham truthy!
```

**Qachon:** joyga qarab o‘zgaradigan hamma sozlama uchun. **Qachon emas:** foydalanuvchi ma’lumoti uchun, u bazada turadi.

**Tipik xato:** `if (process.env.FEATURE)`: `'false'` ham matn, demak shart bajariladi. Sozlamalarni dastur boshida **bir marta** o‘qib, tekshirib, bitta `config` obyektiga soling (Zod bilan, 7-bob).
:::

::: api node --env-file=.env / process.loadEnvFile() ¦ Node 20.6+ / 20.12+
`.env` faylidagi `NOMI=qiymat` qatorlarini o‘qib, `process.env` ga soladi. Alohida `dotenv` paketi kerak emas.

```bash
node --env-file=.env --env-file-if-exists=.env.local src/main.ts
```

```js
import { loadEnvFile } from 'node:process'
loadEnvFile('.env.test')        // testlarda
```

**Qachon:** o‘z kompyuteringizda va testlarda. **Qachon emas:** haqiqiy serverda: u yerda maxfiy qiymatlarni platforma beradi.

**Tipik xato:** `.env` ni git’ga qo‘shib yuborish. `.gitignore` ga yozing, namunasini `.env.example` qilib saqlang.
:::

::: api process.exitCode / process.exit(code) ¦ Node.js
Dastur qanday tugaganini bildiradi: `0` — yaxshi, boshqasi — xato. `exitCode` — ishlar tugagach shu kod bilan chiqadi. `exit()` — **darhol** to‘xtatadi.

```js
try {
  await runMigrations()
} catch (e) {
  console.error(e)
  process.exitCode = 1          // log va boshqa asinxron ishlar tugaydi, keyin chiqadi
}
```

**Qachon:** skriptlar, baza yangilash buyruqlari. **Qachon emas:** server ichida `process.exit()`: javob olayotgan odamlar va yozilayotgan ma’lumot uzilib qoladi.

**Tipik xato:** `process.exit(0)` oldidan yozilgan oxirgi xabar ekranga chiqmay qolishi.
:::

::: api process.on('SIGTERM', handler) ¦ Node.js
“To‘xta” degan signalni ushlaydi. Yangi versiya chiqarilganda Docker yoki Kubernetes eski serverga `SIGTERM` yuboradi va odatda 30 soniya kutadi. Shu vaqtda boshlangan so‘rovlarni tugatib olasiz.

```js
const server = app.listen(port)

async function shutdown(signal) {
  console.log(`${signal}: yangi so‘rovlar qabul qilinmaydi`)
  server.close()                          // yangi ulanishlarni to‘xtatadi, joriylarini kutadi
  await queue.close()                     // fon vazifalari
  await db.end()                          // baza ulanishlari
  process.exit(0)
}
process.once('SIGTERM', shutdown)
process.once('SIGINT', shutdown)          // Ctrl+C
```

::: izoh
`server.close()` :: Yangi so‘rov qabul qilinmaydi, boshlanganlari oxirigacha bajariladi.
`await db.end()` :: Baza ulanishlari to‘g‘ri yopiladi.
`process.once('SIGTERM', shutdown)` :: Platforma “to‘xta” deganda.
`process.once('SIGINT', shutdown)` :: Terminalda Ctrl+C bosilganda.
:::

**Qachon:** har qanday serverda. Bu **graceful shutdown** (toza to‘xtash) deyiladi. `SIGKILL` ni esa ushlab bo‘lmaydi: dastur darhol o‘ldiriladi.

**Tipik xato:** vaqt chegarasi yo‘qligi: bitta osilib qolgan so‘rov tufayli dastur to‘xtamaydi. Qo‘shing: `setTimeout(() => process.exit(1), 10_000).unref()`. NestJS’da — `app.enableShutdownHooks()` (5-bob).
:::

## Xatolarni boshqarish

Serverda xato ikki xil bo‘ladi va har biriga boshqacha yondashiladi:

| Turi | Misol | Nima qilish kerak |
|---|---|---|
| **Kutiladigan xato** | Boshqa server javob bermadi, foydalanuvchi noto‘g‘ri ma’lumot yubordi, fayl yo‘q | Ushlab, tushunarli javob qaytarish yoki qayta urinish |
| **Kod xatosi** (bug) | `undefined.map`, noto‘g‘ri argument | Jurnalga yozish, dasturni qayta ishga tushirish, kodni tuzatish |

::: api try / catch bilan async xatolar ¦ ES2017
`await` qilingan ish xato bilan tugasa, `catch` ga tushadi. `await` yozilmasa, xato **hech qayerga** tushmaydi va siz bilmay qolasiz.

```js
async function getTask(id) {
  try {
    return await repo.findById(id)       // "return await" — xato shu catch’ga tushadi
  } catch (e) {
    throw new Error(`Vazifani o‘qib bo‘lmadi: ${id}`, { cause: e })   // sabab saqlanadi
  }
}
```
<!--try
await getTask('t2')
repo.findById = async () => { throw new Error('ECONNREFUSED 10.0.0.5:5432') }
try { await getTask('t2') } catch (e) { console.log(e.message, '| sababi:', e.cause.message) }
-->

**Qachon:** xato bilan nima qilishni bilgan joyda: qayta urinish, boshqa qiymat berish. **Qachon emas:** har funksiyada “ehtiyot uchun”: xato yashirinib qoladi.

**Tipik xato:** `catch (e) { console.log(e) }` deb davom etish: foydalanuvchi `200` va noto‘g‘ri ma’lumot oladi. Yana biri — `try` ichida `return repo.findById(id)`: `await` bo‘lmagani uchun xato `catch` ga tushmaydi.
:::

::: api new Error(message, { cause }) ¦ ES2022
Yangi, tushunarliroq xato yaratadi va aslini `cause` ichida saqlaydi: jurnalda ikkalasi ham ko‘rinadi.

```js
catch (e) {
  throw new PaymentError('To‘lovni yuborib bo‘lmadi', { cause: e })
}
// log: PaymentError: To‘lovni yuborib bo‘lmadi
//      [cause]: FetchError: connect ECONNREFUSED 10.0.0.5:443
```

**Qachon:** texnik xatoni (“ulanish rad etildi”) tushunarlisiga (“to‘lov yuborilmadi”) aylantirishda. **Qachon emas:** foydalanuvchiga javobda `cause` ni ko‘rsatish: ichida ichki manzil yoki maxfiy ma’lumot bo‘lishi mumkin (10-bob).
:::

::: api process.on('unhandledRejection') / 'uncaughtException' ¦ Node.js
Hech kim ushlamagan xatolar shu yerga keladi. Hech narsa yozmasangiz, bunday xato **dasturni to‘xtatadi**.

```js
process.on('unhandledRejection', (reason) => {
  logger.fatal({ err: reason }, 'Ushlanmagan Promise xatosi')
  process.exitCode = 1
  shutdown('unhandledRejection')          // toza to‘xtash, keyin orkestrator qayta ishga tushiradi
})
```

**Qachon:** xatoni jurnalga yozib, toza to‘xtash uchun. **Qachon emas:** hech narsa bo‘lmagandek davom etish uchun: ma’lumot yarim yozilgan bo‘lishi mumkin.

**Tipik xato:** `items.forEach(async i => save(i))`: `forEach` kutmaydi va xatolar shu yerga tushib, server birdan yiqiladi. `for...of` va `await` yoki `Promise.all` yozing.
:::

## CPU-og‘ir ish: worker threads

Og‘ir hisob serverni to‘xtatmasligi uchun uni **alohida oqimga** berish kerak. `worker_threads` shunday oqim ochadi: u mustaqil ishlaydi va natijani xabar qilib yuboradi.

```js
// main.js
import { Worker } from 'node:worker_threads'
export function resizeInWorker(file) {
  return new Promise((resolve, reject) => {
    const w = new Worker(new URL('./resize.worker.js', import.meta.url), { workerData: { file } })
    w.once('message', resolve)
    w.once('error', reject)
  })
}

// resize.worker.js
import { parentPort, workerData } from 'node:worker_threads'
parentPort.postMessage(await resize(workerData.file))
```

::: izoh
`new Worker(new URL('./resize.worker.js', import.meta.url)…` :: Yangi oqim ochadi va unda shu faylni ishga tushiradi. `workerData` — unga beriladigan ma’lumot.
`w.once('message', resolve)` :: Oqim natija yuborsa, Promise bajariladi.
`w.once('error', reject)` :: Oqimda xato bo‘lsa, u ham yetib keladi.
`parentPort.postMessage(…` :: Oqim ichidan natijani qaytarish.
:::

| Usul | Nima qiladi | Qachon |
|---|---|---|
| `worker_threads` | Shu dastur ichida yana bitta oqim | Rasm, PDF, katta hisob; amalda `piscina` kutubxonasi bilan |
| `child_process` | Boshqa dasturni ishga tushiradi | `ffmpeg`, `git`; foydalanuvchi matnini buyruqqa qo‘shmang |
| Bir necha nusxa | Bir xil serverni bir necha marta ishga tushirish | So‘rov ko‘p bo‘lsa; Docker yoki Kubernetes boshqaradi |
| Navbat (BullMQ, 3-tom) | Ishni “keyin bajar” deb ro‘yxatga qo‘yish | Natija darhol kerak bo‘lmasa. Ko‘pincha eng to‘g‘ri yechim |

::: rare
- **`node:cluster`** — bitta portni bir nechta jarayon o‘rtasida bo‘lish; konteyner davrida kam ishlatiladi. [Hujjat](https://nodejs.org/api/cluster.html)
- **`node:async_hooks` / `AsyncLocalStorage`** — so‘rov kontekstini (request id, tenant) asinxron chaqiruvlar bo‘ylab tashish; 9-bobda multi-tenancy uchun ko‘ramiz. [Hujjat](https://nodejs.org/api/async_context.html)
- **`node:vm`** — kodni alohida kontekstda bajarish; **xavfsizlik chegarasi emas**. [Hujjat](https://nodejs.org/api/vm.html)
- **Permission model** (`--permission`, `--allow-fs-read`) — jarayonga fayl/tarmoq ruxsatlarini cheklash. [Hujjat](https://nodejs.org/api/permissions.html)
- **Single executable applications** — ilovani bitta bajariladigan faylga yig‘ish. [Hujjat](https://nodejs.org/api/single-executable-applications.html)
- **`node --run <script>`** — `package.json` skriptlarini npm’siz tez ishga tushirish. [Hujjat](https://nodejs.org/api/cli.html#--run)
:::

## Versiyalar va relizlar

**LTS** — uzoq vaqt tuzatib turiladigan versiya. Haqiqiy serverda faqat shunisini ishlating.

| Versiya | Holati (2026-yil dekabr) | Izoh |
|---|---|---|
| **26** | LTS (2026-yil oktabrdan) | Yangi loyihalar uchun; `Temporal` tayyor |
| **24** | LTS | Ko‘p serverlarda; 2028-yil aprelgacha |
| **22** | LTS, faqat tuzatishlar | 2027-yil aprelda tugaydi — o‘tishni rejalashtiring |
| **20** | Tugagan (EOL) | Xavfsizlik tuzatishlari chiqmaydi |

**Tartib o‘zgaradi:** 27-versiyadan boshlab yiliga **bitta** katta versiya (aprelda) chiqadi va hammasi LTS bo‘ladi. Raqami yilga mos: 27 — 2027.

## Muqobillar

JavaScript’ni serverda ishlatadigan boshqa dasturlar va boshqa tillar:

| Nima | Yaxshi tomoni | Qachon |
|---|---|---|
| **Node.js** | Eng ko‘p kutubxona, hamma joyda ishlaydi | Odatiy tanlov |
| **Bun** | Tez boshlanadi, ko‘p asbob ichida | Skriptlar, tez sinash; serverda oldin tekshirib |
| **Deno** | Ruxsatlar odatda yopiq, TypeScript tayyor | Kichik xizmatlar |
| **Go / Rust / Java** | Og‘ir hisobni tez bajaradi | Katta yuk va hisob |

## Tipik xatolar

1. **So‘rov ichida `…Sync` funksiya** — bitta odam hammani kutdiradi.
2. **`await` unutilgan** (`forEach(async …)`) — xatolar ko‘rinmaydi, tartib buziladi.
3. **Boshqa serverga vaqt chegarasisiz so‘rov** — u osilib qolsa, siz ham osilasiz.
4. **`process.env` kodning hamma joyida** — tekshirilmagan matnlar. Bitta `config` qiling.
5. **Toza to‘xtash yo‘q** — yangi versiya chiqqanda so‘rovlar uziladi.
6. **Jiddiy xatodan keyin davom etish** — dastur holati noma’lum. Yozib, qayta ishga tushiring.
7. **ESM’da `__dirname`** yoki kengaytmasiz import — `import.meta.dirname` va `'./file.js'`.
8. **Eski versiya** (Node 20) — xavfsizlik tuzatishlari yo‘q.

## Xavfsizlik

- **Serverni to‘xtatib qo‘yish hujumi (DoS).** Juda katta JSON yoki yomon regex bitta so‘rov bilan serverni band qiladi. So‘rov hajmini cheklang: `express.json({ limit: '100kb' })`.
- **Maxfiy qiymatlar** kodda va git’da bo‘lmasin. `process.env` ni jurnalga to‘liq chiqarmang.
- **Buyruq qo‘shib yuborish.** Foydalanuvchi matnini `exec` ga bersangiz, u o‘z buyrug‘ini qo‘shadi. `execFile` yoki `spawn` ga argumentlarni massiv qilib bering.
- **Xato tafsilotlari** foydalanuvchiga chiqmasin (4 va 6-boblar).
- **Paketlar.** 1-tom, 9-bobdagi qoidalar bu yerda ham kerak: zararli paket serverdagi hamma maxfiy qiymatni o‘qiy oladi.
- **Yangilash.** Node.js xavfsizlik tuzatishlarini kechiktirmang.

::: new Node.js 2025–2026
- **Node.js 26** (2026-yil may): sana bilan ishlaydigan `Temporal` tayyor, yangi JavaScript imkoniyatlari (`Map.getOrInsert`, `Iterator.concat`).
- **TypeScript faylni to‘g‘ridan-to‘g‘ri ochish** barqaror (24.12 va 25.2): `node main.ts`.
- **`require` bilan ESM paketni ochish** barqaror (25.4), 22.12 va 20.19 dan beri ishlaydi.
- **Yangi tartib:** 27-versiyadan yiliga bitta katta versiya, hammasi LTS.
- **Node.js 20** ga tuzatishlar to‘xtadi (2026-yil aprel).
:::

## Mashqlar

:::: ex oson | Tartibni ayting
Node.js’da konsolga qanday tartibda chiqadi?

```js
setTimeout(() => console.log('A'), 0)
Promise.resolve().then(() => console.log('B'))
process.nextTick(() => console.log('C'))
console.log('D')
```
::: ans
`D C B A`. Avval sinxron kod (`D`), keyin `process.nextTick` navbati (`C`), keyin Promise microtask’lari (`B`), oxirida timers fazasi (`A`).
:::
::::

:::: ex o‘rta | I/O ichida setImmediate
Fayl o‘qilgandan keyin qaysi biri birinchi chiqadi va nega? Asosiy modulda (fayl o‘qimasdan) xuddi shu ikki qator bo‘lsa-chi?

```js
import { readFile } from 'node:fs'
readFile(import.meta.filename, () => {
  setTimeout(() => console.log('timeout'), 0)
  setImmediate(() => console.log('immediate'))
})
```
::: ans
I/O callback’i poll fazasida bajariladi; undan keyin check fazasi keladi, shuning uchun **har doim** `immediate`, keyin `timeout`. Asosiy modulda tartib kafolatlanmagan: loop boshlanguncha 1 ms o‘tgan bo‘lsa — `timeout` birinchi, aks holda — `immediate`.
:::
::::

:::: ex o‘rta | Nega server muzladi
`/api/report` endpoint’i 50 000 ta vazifadan hisobot tuzadi (sinxron sikl, ~400 ms). Shu so‘rov ishlayotganda boshqa foydalanuvchilarning oddiy `GET /api/tasks/1` so‘rovlari ham 400 ms kutmoqda. Sababini tushuntiring va uchta yechim taklif qiling.
::: ans
JS bitta oqimda: sikl tugamaguncha event loop boshqa callback’ni olmaydi. Yechimlar: 1) hisobotni fon vazifasiga (navbat) chiqarib, natijani keyin berish (`202 Accepted` + status endpoint); 2) `worker_threads` pool’ida hisoblash; 3) ishni bo‘laklarga bo‘lib, orasida `setImmediate` bilan loop’ga yo‘l berish; qo‘shimcha — baza darajasida agregatsiya (3-tom) va natijani keshlash.
:::
::::

:::: ex oson | Thread pool’ga tushadimi
Quyidagilardan qaysilari libuv thread pool’ida bajariladi:

1. `fetch` bilan HTTP so‘rov
2. `fs.promises.readFile`
3. `crypto.scrypt`
4. `dns.lookup`
5. `setTimeout`
6. TCP serverga kelgan ulanish
::: ans
2, 3, 4 — thread pool’da. 1 va 6 — OS asinxron tarmoq I/O’si (epoll/kqueue/IOCP), 5 — event loop’ning timers fazasi. Shuning uchun bir vaqtda ko‘p `scrypt` (parol xeshlash) va fayl amallari 4 ta oqimni band qilib, bir-birini kutishi mumkin.
:::
::::

:::: ex o‘rta | Konfiguratsiyani tekshiring
`process.env` dan konfiguratsiya obyektini yasaydigan `loadConfig(env)` funksiyasini yozing: `PORT` (son, standart 3000), `NODE_ENV` (`development` / `test` / `production`, standart `development`), `DATABASE_URL` (majburiy), `CORS_ORIGINS` (vergul bilan ajratilgan ro‘yxat). Noto‘g‘ri qiymatda aniq xato tashlansin.
::: ans
```js
const ENVS = ['development', 'test', 'production']
export function loadConfig(env) {
  const errors = []
  const port = env.PORT === undefined ? 3000 : Number(env.PORT)
  if (!Number.isInteger(port) || port < 1 || port > 65535) errors.push('PORT: 1–65535 oralig‘idagi butun son')
  const nodeEnv = env.NODE_ENV ?? 'development'
  if (!ENVS.includes(nodeEnv)) errors.push(`NODE_ENV: ${ENVS.join(' | ')}`)
  if (!env.DATABASE_URL) errors.push('DATABASE_URL majburiy')
  if (errors.length) throw new Error('Konfiguratsiya xato:\n- ' + errors.join('\n- '))
  const corsOrigins = (env.CORS_ORIGINS ?? '').split(',').map(s => s.trim()).filter(Boolean)
  return Object.freeze({ port, nodeEnv, databaseUrl: env.DATABASE_URL, corsOrigins })
}
```
Hamma xatolarni birdan yig‘ish — deploy’da bir urinishda tuzatiladi. Ilova boshida bir marta chaqiriladi; amalda Zod sxemasi bilan (7-bob).
:::
::::

:::: ex o‘rta | Timeout bilan chaqiruv
`withTimeout(promiseFactory, ms)` yozing: `promiseFactory(signal)` ni chaqiradi va `ms` ichida tugamasa `TimeoutError` nomli xato bilan reject qiladi, bunda `signal` ham bekor qilinsin (so‘rov haqiqatan to‘xtasin).
::: ans
```js
export async function withTimeout(factory, ms) {
  const signal = AbortSignal.timeout(ms)
  try {
    return await factory(signal)
  } catch (e) {
    if (signal.aborted) {
      const err = new Error(`${ms} ms ichida javob bo‘lmadi`, { cause: e })
      err.name = 'TimeoutError'
      throw err
    }
    throw e
  }
}
// await withTimeout(signal => fetch(url, { signal }), 3000)
```
Factory’ga `signal` uzatilgani muhim: faqat `Promise.race` qilinsa, so‘rov fonda davom etadi va resurs sarflaydi.
:::
::::

:::: ex oson | Ushlanmagan rad etish
Node.js 26’da quyidagi kod nima bilan tugaydi? Qanday tuzatiladi?

```js
const ids = ['t1', 't2', 'bad']
ids.forEach(async id => { await saveTask(id) })   // 'bad' da reject
console.log('tayyor')
```
::: ans
`tayyor` chiqadi, keyin `'bad'` uchun rad etish hech qayerda ushlanmaydi → `unhandledRejection` → jarayon yiqiladi (Node 15+ standart). `forEach` Promise’larni kutmaydi. Tuzatish: `for (const id of ids) await saveTask(id)` (ketma-ket) yoki `await Promise.all(ids.map(saveTask))` (parallel), xatoni `try/catch` bilan ushlash.
:::
::::

:::: ex o‘rta | ESM’ga ko‘chirish
Eski CommonJS faylni ESM’ga o‘tkazing va nima o‘zgarishini izohlang:

```js
const path = require('path')
const { loadUsers } = require('./users')
const tpl = path.join(__dirname, 'templates', 'mail.html')
module.exports = { sendWelcome }
```
::: ans
```js
import { join } from 'node:path'
import { loadUsers } from './users.js'
const tpl = join(import.meta.dirname, 'templates', 'mail.html')
export { sendWelcome }
```
`package.json` ga `"type": "module"`; core modullar `node:` prefiksi bilan; nisbiy import’da kengaytma majburiy; `__dirname` o‘rniga `import.meta.dirname`; `module.exports` o‘rniga `export`. `./users` hali CJS bo‘lsa, ESM uni `import` qila oladi (default yoki nomli eksport sifatida, Node statik tahlil qila olsa).
:::
::::

:::: ex o‘rta | Graceful shutdown
Kubernetes pod’ni to‘xtatayotganda `SIGTERM` yuboradi va 30 soniya kutadi. Server HTTP so‘rovlarga javob beradi, BullMQ worker’i bor va Postgres pool’i ochiq. Shutdown funksiyasining qadamlarini to‘g‘ri tartibda yozing va har biri nega kerakligini ayting.
::: ans
1) Health/readiness endpoint’ni “tayyor emas” holatiga o‘tkazish — load balancer yangi so‘rov yubormasin. 2) `server.close()` — yangi ulanishlarni to‘xtatish, joriy so‘rovlarni yakunlash. 3) Worker’ni yopish — joriy vazifa tugasin, yangisini olmasin. 4) Baza pool’ini yopish — oxirgi yozuvlar tugagandan keyin. 5) Loglarni flush qilish, `process.exit(0)`. Hammasiga umumiy cheklov (masalan, 25 s) — undan keyin `process.exit(1)`. Tartib teskari bo‘lsa (avval baza), joriy so‘rovlar xato bilan tugaydi.
:::
::::

:::: ex qiyin | Bo‘laklab ishlash
`processInChunks(items, handle, chunkSize = 500)` funksiyasini yozing: elementlarni bo‘laklab qayta ishlasin va har bo‘lakdan keyin event loop’ga yo‘l bersin (boshqa callback’lar bajarilishi uchun). Natija — Promise, barcha elementlar tugaganda resolve bo‘lsin; `handle` xato tashlasa, Promise reject bo‘lsin.
::: ans
```js
const yieldToLoop = () => new Promise(r => setImmediate(r))
export async function processInChunks(items, handle, chunkSize = 500) {
  for (let i = 0; i < items.length; i += chunkSize) {
    const end = Math.min(i + chunkSize, items.length)
    for (let j = i; j < end; j++) handle(items[j], j)
    if (end < items.length) await yieldToLoop()
  }
}
```
`setImmediate` check fazasida bajariladi — orada poll fazasi (I/O) o‘tadi. `queueMicrotask` yoki `Promise.resolve()` bu yerda **ishlamaydi**: microtask’lar fazalar orasida emas, darhol bajariladi va loop’ga yo‘l bermaydi.
:::
::::

:::: ex qiyin | Thread pool to‘lib qoldi
Login endpoint’i parolni `crypto.scrypt` bilan tekshiradi (har biri ~80 ms). Yuklama testida 100 parallel login’da javob vaqti 2 soniyagacha o‘sdi, CPU esa 40% band. Nima bo‘lyapti va qanday yechimlar bor?
::: ans
`scrypt` thread pool’da ishlaydi, standart pool — 4 ta oqim. 100 so‘rov navbatda turadi: 100 / 4 × 80 ms ≈ 2 s. Shu pool’ni fayl amallari va `dns.lookup` ham ishlatadi, shuning uchun ular ham sekinlashadi. Yechimlar: `UV_THREADPOOL_SIZE` ni yadrolar soniga yaqin oshirish (jarayon boshida); servisni bir nechta nusxada (konteyner) yurgizish; login’ga rate limit (brute force himoyasi ham — 8, 10-boblar); xesh parametrlarini xavfsizlik va tezlik o‘rtasida muvozanatlash (OWASP tavsiyalari doirasida).
:::
::::

::: q
1. Node.js’da “bitta oqim” iborasi aniq nimani anglatadi va nimani anglatmaydi?
   = Sizning **JavaScript kodingiz** bitta oqimda, ketma-ket bajariladi: ikki handler bir vaqtda ishlamaydi. Bu “Node bitta ishni qiladi” degani emas: tarmoq so‘rovlarini operatsion tizim, fayl va `crypto` ishlarini libuv thread pool parallel bajaradi, garbage collector ham o‘z oqimlarida. Shuning uchun minglab so‘rovni kutish arzon, lekin 200 ms lik hisob **hamma** foydalanuvchini to‘xtatadi. [Simulyatsiya](#lab-node-loop)
2. Event loop fazalarini sanab bering. `process.nextTick` va Promise microtask’lari qachon bajariladi?
   = Fazalar aylanma tartibda: **timers** (`setTimeout`, `setInterval`) → pending callbacks → **poll** (I/O natijalari) → **check** (`setImmediate`) → close callbacks. Har callback’dan keyin avval `process.nextTick` navbati, so‘ng Promise microtask’lari **to‘liq** bo‘shaydi, shundan keyingina loop davom etadi. ESM fayl boshida esa kod o‘zi microtask ichida ishlagani uchun Promise’lar `nextTick` dan oldin chiqadi.
3. Qaysi amallar libuv thread pool’ida, qaysilari OS asinxron I/O’sida bajariladi?
   = **Thread pool** (standart 4 ta oqim): ko‘pchilik fayl amallari, `dns.lookup`, `crypto.pbkdf2` / `scrypt`, `zlib`. **OS asinxron I/O** (epoll, kqueue, IOCP): TCP/HTTP soketlari — ular uchun oqim kerak emas. Amaliy natija: bir vaqtda 5 ta `scrypt` kelsa beshinchisi navbat kutadi, fayl o‘qish ham u bilan birga sekinlashadi. O‘lcham `UV_THREADPOOL_SIZE` bilan, jarayon boshlanishidan oldin beriladi.
4. Event loop’ni to‘sadigan beshta tipik kod va ularning muqobillari.
   = 1. `readFileSync`, `pbkdf2Sync` — async variantlari.
   2. Juda katta `JSON.parse` / `JSON.stringify` — hajmni cheklash yoki oqimli tahlil.
   3. Sekin regex (ReDoS) — sodda ifoda, uzunlik chegarasi.
   4. Katta massiv ustida uzun sikl — bo‘laklab ishlash va orada `setImmediate`.
   5. Og‘ir hisob (rasm, hisobot, shifrlash) — Worker Threads yoki navbatdagi alohida worker.
5. CommonJS va ESM farqlari; `require(esm)` qanday cheklovga ega?
   = CommonJS: `require` — sinxron, istalgan joyda, `module.exports`. ESM: `import` — statik, bajarishdan oldin bog‘lanadi, top-level `await` bor, fayl kengaytmasi majburiy, `__dirname` o‘rniga `import.meta.dirname`. Hozirgi LTS versiyalarda `require()` ESM paketni ham yuklay oladi, faqat uning ichida top-level `await` bo‘lsa `ERR_REQUIRE_ASYNC_MODULE` beradi — unda `await import('paket')`.
6. Type stripping nima va NestJS loyihasida nega yetarli emas?
   = Node `.ts` faylni ishga tushirganda tiplarni bo‘sh joyga almashtiradi, xolos: tekshirmaydi, `tsconfig.json` ni o‘qimaydi, yangi kod yaratmaydi. NestJS esa dekoratorlar va konstruktor tiplarining **metadata**siga tayanadi (`emitDecoratorMetadata`), konstruktordagi `private readonly x` ham kod yaratishni talab qiladi — bularni stripping qila olmaydi. Shuning uchun Nest loyihasi build qilinadi; tip tekshiruvi esa har holda alohida `tsc --noEmit`.
7. Operatsion xato va dasturchi xatosining farqi; har biriga qanday munosabat kerak?
   = **Operatsion xato** kutiladi: hamkor API 503, baza uzildi, foydalanuvchi noto‘g‘ri ma’lumot yubordi. Ushlanadi: mazmunli javob, kerak bo‘lsa qayta urinish, log. **Dasturchi xatosi** — bug: `undefined.map`, buzilgan invariant. Uni “yutib” davom etish xavfli, chunki holat noaniq bo‘lib qoladi: log yozib, jarayonni toza qayta ishga tushirish va kodni tuzatish kerak.
8. Graceful shutdown qadamlari va ularning tartibi.
   = 1. `SIGTERM` keldi — readiness “tayyor emas” bo‘ladi, balanser yangi so‘rov yubormaydi.
   2. `server.close()` — yangi ulanish qabul qilinmaydi, joriy so‘rovlar tugaydi.
   3. Worker’lar joriy vazifani tugatib yopiladi.
   4. Baza va Redis ulanishlari — **oxirida**, chunki ular yuqoridagilarga kerak.
   5. Hammasiga umumiy taymer: 10 soniyada tugamasa — majburan chiqish.
:::

::: src
- [Node.js: The Node.js Event Loop](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick)
- [Node.js: Don’t Block the Event Loop (or the Worker Pool)](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop)
- [libuv: Design overview](https://docs.libuv.org/en/v1.x/design.html)
- [Node.js: Modules — ECMAScript modules](https://nodejs.org/api/esm.html)
- [Node.js: Modules — CommonJS (require(esm))](https://nodejs.org/api/modules.html#loading-ecmascript-modules-using-require)
- [Node.js: Modules — TypeScript](https://nodejs.org/api/typescript.html)
- [Node.js: Process](https://nodejs.org/api/process.html)
- [Node.js: Worker threads](https://nodejs.org/api/worker_threads.html)
- [Node.js 26.0.0 release notes](https://nodejs.org/en/blog/release/v26.0.0)
- [Node.js: Evolving the Node.js release schedule](https://nodejs.org/en/blog/announcements/evolving-the-nodejs-release-schedule)
- [Node.js: Releases](https://nodejs.org/en/about/previous-releases)
- [The Twelve-Factor App: Config](https://12factor.net/config)
:::
