---
num: 4
title: Baytlar va kodlash: son, matn, xesh, vaqt
short: Baytlar va kodlash
en: Bits and bytes — numbers, UTF-8, hashing, time zones
zone: teal
zonename: Kompyuter ichida
roadmap: Kompyuter asoslari
time: 5–6 soat
versions: IEEE 754 · Unicode · UTF-8 (RFC 3629) · Temporal
lead: Savatda 0,1 so‘mlik xato, “O‘zbekiston” o‘rniga `Oâ€˜zbekiston`, bir kun kam chiqqan hisobot, muddati o‘tgan-u hali ishlayotgan token. Bularning bitta ildizi bor: ma’lumot aslida qanday saqlanishi bilinmagan. Bu bobda har birini o‘z qo‘lingiz bilan buzib, tuzatib ko‘rasiz.
---

## Ikkilik va o‘n oltilik

**Vazifasi.** Kompyuter xotirasi — 0 va 1 lar qatori. **Bit** — bitta shunday katak, **bayt** — 8 bit, ya’ni 0 dan 255 gacha son. O‘n oltilik (hex) yozuv — baytlarni qisqa ko‘rsatish usuli: bitta bayt — aynan ikki belgi.

| O‘nlik | Ikkilik | Hex | Qayerda uchraydi |
|---|---|---|---|
| 0 | `00000000` | `00` | |
| 10 | `00001010` | `0A` | yangi qator belgisi (`\n`) |
| 65 | `01000001` | `41` | `A` harfi |
| 255 | `11111111` | `FF` | `#FF0000` — qizil rang |

```js
(255).toString(2)        // '11111111'
(255).toString(16)       // 'ff'
parseInt('ff', 16)       // 255
0b1010 + 0xff            // 265 — kodda to‘g‘ridan-to‘g‘ri yozish
```

**Birliklar.** 1 KB = 1000 bayt, 1 KiB = 1024 bayt. Internet tezligi **bit**da, fayl hajmi **bayt**da o‘lchanadi: 100 Mbit/s kanal sekundiga ko‘pi bilan 12,5 MB yuklaydi.

## Sonlar va pul

**Vazifasi.** Cheksiz sonlar 64 bitga sig‘maydi, shuning uchun kompyuter **eng yaqin** qiymatni saqlaydi.

::: sim float | 0.1 ni kiriting, keyin bitta bitni bosib ko‘ring. `9007199254740993` nima uchun saqlanmaydi?
:::

JavaScript’dagi har `number` — IEEE 754 `double`: 1 bit ishora, 11 bit daraja, 52 bit kasr. Bundan uch amaliy xulosa:

1. **Kasrlar taxminiy.** `0.1 + 0.2` → `0.30000000000000004`. Kasrlarni `===` bilan solishtirmang: `Math.abs(a - b) < 1e-9`.
2. **Butun sonlar 2⁵³ gacha aniq** (`Number.MAX_SAFE_INTEGER` = 9 007 199 254 740 991). Bazadagi `bigint` ID’lar, Telegram va Twitter ID’lari undan katta bo‘lishi mumkin — JSON’da ularni **matn** qilib uzating yoki `BigInt` ishlating.
3. **Pul — butun son yoki `numeric`.** Narxni tiyinda saqlang (`1250050` = 12 500,50 so‘m) yoki PostgreSQL’da `numeric(14,2)`.

```js
0.1 + 0.2 === 0.3                       // false
19.99 * 100                             // 1998.9999999999998
Math.round(19.99 * 100)                 // 1999 — tiyinga o‘tkazishda yaxlitlash shart
9007199254740993                        // 9007199254740992 (!)
JSON.parse('{"id":9007199254740993}')   // { id: 9007199254740992 } — ID jim buzildi
```

::: warn Bo‘lishda tiyin yo‘qolmasin
100 so‘mni uch kishiga bo‘lsangiz: 33,33 × 3 = 99,99. Qoldiqni aniq qoida bilan taqsimlang (birinchi odamga bir tiyin ko‘p) va yig‘indi **doim** asl summaga teng ekanini testda tekshiring. Quyidagi mashqda shuni yozasiz.
:::

## Matn: Unicode va UTF-8

**Vazifasi.** Unicode har belgiga raqam beradi (**kod nuqta**, `U+02BB`). UTF-8 o‘sha raqamni baytlarga aylantiradi.

::: sim baytlar | O‘z ismingizni yozing. Keyin “To‘rt xil apostrof” va “Ikki xil é” ni oching.
:::

::: fig Birinchi bayt belgi uzunligini aytadi, davomchilar `10` bilan boshlanadi
<!--dg:utf8_layout-->
:::

**“Uzunlik” to‘rt xil bo‘ladi**, va xatolar aynan ularni adashtirishdan:

| Savol | Kod | `"Oʻzbek 👋🏽"` uchun |
|---|---|---|
| Odam nechta belgi ko‘radi | `[...new Intl.Segmenter('uz').segment(s)].length` | 8 |
| Nechta kod nuqta | `[...s].length` | 9 |
| JavaScript `length` (UTF-16) | `s.length` | 11 |
| Bazada, tarmoqda necha bayt | `new TextEncoder().encode(s).length` | 16 |

Emoji’ni `slice` bilan kessangiz, yarmi qoladi va o‘rnida <code>&#xFFFD;</code> (U+FFFD) belgisi chiqadi. SMS, push-xabar yoki sarlavha uchun kesishda `Intl.Segmenter` ishlating.

### O‘zbekcha matnning maxsus muammosi

`o‘` harfidagi belgi kamida to‘rt xil yoziladi: `'` (klaviatura), `‘` va `’` (telefon avtomatik qo‘yadi), `ʻ` (`U+02BB`, rasmiy variant). Odamga bir xil, kompyuterga — to‘rt xil matn. Natija: qidiruvda “o‘quvchi” topilmaydi, bitta foydalanuvchi ikki marta ro‘yxatdan o‘tadi. Yechim — **saqlashdan oldin** bittaga keltirish (normalizatsiya) va qidiruvda ham xuddi shu funksiyani ishlatish.

Boshqa ko‘rinmas tuzoq: `é` ikki usulda yoziladi — bitta tayyor belgi yoki `e` + ustiga qo‘yiluvchi urg‘u. `s.normalize('NFC')` ikkalasini bir xil qiladi.

### Buzilgan matn (mojibake)

`Oâ€˜zbek` — UTF-8 baytlari boshqa kodlashda (Windows-1252) o‘qilgan. Sababi doim bitta: yozgan va o‘qigan tomon kelishmagan. Qoida: **hamma joyda UTF-8** — `<meta charset="utf-8">`, `Content-Type: …; charset=utf-8`, baza `UTF8`. Excel uchun CSV’ga boshida BOM (`\uFEFF`) qo‘shiladi, aks holda Excel uni Windows-1251 deb ochadi.

## Base64, URL va JSON

| Kodlash | Vazifasi | Narxi |
|---|---|---|
| **Base64** | Baytlarni oddiy matn ichida uzatish: JSON’dagi rasm, `data:` URL, JWT | hajm +33 % |
| **Base64url** | URL uchun xavfsiz varianti: `+/` o‘rniga `-_`, `=` siz | +33 % |
| **URL kodlash** | Manzildagi maxsus belgilar: bo‘shliq → `%20` | o‘zbekcha matnda 3 baravar |
| **JSON** | Ma’lumot almashish | sana, `BigInt`, `undefined`, fayl yo‘q |

::: sec Base64 — shifrlash emas
Uni istalgan odam qaytarib o‘qiydi. JWT’ning o‘rta qismi ham shunchaki base64url: unga parol, passport raqami yozilmaydi. Mashqlardan birida JWT ichini kalitsiz o‘qiysiz.
:::

## Xesh, HMAC, imzo, shifrlash

::: fig Qaysi savolga qaysi vosita
<!--dg:crypto_kinds-->
:::

::: sim xesh | Uch bo‘lim: ko‘chki effekti, webhook imzosi, parolni topish vaqti.
:::

- **Xesh** (SHA-256) — matnning barmoq izi: doim 32 bayt, orqaga yo‘l yo‘q, bitta harf o‘zgarsa hammasi o‘zgaradi. Git commit’lari, fayl yaxlitligi, kesh kaliti.
- **HMAC** — xesh + umumiy sir. Xabarni sirni biladigan odam yozgani va yo‘lda o‘zgarmaganini isbotlaydi. Webhook, JWT `HS256`, presigned URL.
- **Raqamli imzo** — kalit juftligi: maxfiy qism imzolaydi, ochiq qism bilan **hamma** tekshiradi. TLS sertifikati, SSH, passkey, JWT `ES256`.
- **Shifrlash** — qaytarib o‘qish mumkin, lekin faqat kalit bilan.

**Parol uchun oddiy xesh yaramaydi**: SHA-256 juda tez, bitta videokarta sekundiga 28 milliardta tekshiradi. Parolga ataylab sekin va xotira talab qiladigan funksiya kerak: **Argon2id** (yoki bcrypt) — [2-tom, autentifikatsiya](#t2-bob-8).

**MD5 va SHA-1** xavfsizlik uchun yopilgan: ularda ikki xil faylga bir xil xesh yasash mumkin. Eski fayllarni tekshirishda uchrasa — boshqa gap.

::: api crypto.subtle · node:crypto ¦ kodda
```js
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

createHash('sha256').update(fayl).digest('hex')
const mac = createHmac('sha256', process.env.WEBHOOK_SECRET).update(rawBody).digest()
timingSafeEqual(mac, Buffer.from(imzo, 'hex'))      // === emas: vaqt orqali sizib chiqmasin
randomBytes(32).toString('base64url')               // token uchun; Math.random() emas
```

Brauzerda — `crypto.subtle` (asinxron) va `crypto.getRandomValues()`.
:::

## Vaqt

**Vazifasi.** Lahzani bir xil saqlash va har kimga o‘z soatida ko‘rsatish.

::: sim vaqt | Vaqtni kechga suring: Toshkentda sana almashadi, UTC’da — yo‘q. Keyin yozgi vaqtga o‘tish kunini oching.
:::

Uch xil tushuncha bor, ularni aralashtirmang:

| Tushuncha | Misol | Bazada |
|---|---|---|
| **Lahza** — hamma joyda bitta | to‘lov o‘tgan payt | `timestamptz` (UTC’da saqlanadi) |
| **Mahalliy vaqt** — joyga bog‘liq | “har dushanba 09:00 Toshkent” | `time` + zona nomi `Asia/Tashkent` |
| **Sana** — soati yo‘q | tug‘ilgan kun | `date` |

**Qoidalar:**

1. Saqlash va uzatish — UTC, ISO 8601: `2026-12-24T16:30:00Z`.
2. Mahalliy vaqtga faqat **ko‘rsatish** paytida o‘tkazing: `Intl.DateTimeFormat('uz-UZ', { timeZone: 'Asia/Tashkent' })`.
3. Kelajakdagi uchrashuvni siljish (`+05:00`) bilan emas, **zona nomi** bilan saqlang: qoidalar o‘zgarishi mumkin.
4. “Kun bo‘yicha” hisobotda zonani aytib guruhlang: `date_trunc('day', created_at AT TIME ZONE 'Asia/Tashkent')`.

```js
new Date('2026-12-24')            // UTC yarim tuni → Toshkentda 05:00
new Date('2026-12-24T00:00')      // mahalliy yarim tun (!) — bitta belgi, boshqa ma’no
```

::: new Temporal — `Date` o‘rnini bosadi
`Date` lahza, mahalliy vaqt va sanani bitta turga aralashtirib yuborgan. **Temporal** ularni ajratadi: `Temporal.Instant`, `Temporal.ZonedDateTime`, `Temporal.PlainDate`. 2026-yil 14-dekabrdan hamma asosiy brauzerda bor (Chrome 144, Firefox 139, Safari 27.3 dan), Node.js’da — 26-versiyadan. Eskiroq brauzerlar uchun polyfill kerak.

```js
const uchrashuv = Temporal.ZonedDateTime.from('2026-12-28T09:00[Asia/Tashkent]')
uchrashuv.add({ weeks: 1 }).toInstant().toString()   // '2027-01-04T04:00:00Z'
Temporal.PlainDate.from('2026-12-24').until('2027-01-01').days   // 8
```
:::

## Tipik xatolar

| Belgi | Sabab | Yechim |
|---|---|---|
| Savat jami 1 tiyinga farq qiladi | Pul `float` da | Butun tiyin yoki `numeric` |
| `id` oxiridagi raqamlar nolga aylangan | 2⁵³ dan katta son JSON’da `number` | Matn qilib uzatish |
| `Oâ€˜zbek`, `????` | Kodlash mos emas | Hamma joyda UTF-8, `charset` sarlavhasi |
| Qidiruvda “oʻquvchi” topilmaydi | Apostrof variantlari | Saqlashdan oldin normalizatsiya |
| Hisobotda kechki buyurtmalar ertangi kunda | UTC bo‘yicha guruhlash | `AT TIME ZONE` |
| Tug‘ilgan kun bir kun oldin chiqadi | `date` ni `Date` ga o‘girish | `PlainDate` yoki matn holida ishlatish |
| Token `exp` tekshiruvi doim o‘tadi | `exp` — sekundda, `Date.now()` — millisekundda | `exp * 1000` |

## Xavfsizlik

::: sec Hujum va himoya
- **Maxfiy qiymatlarni `===` bilan solishtirish** vaqt orqali sizadi: birinchi farq qilgan belgigacha qancha ko‘p mos kelsa, shuncha uzoq. `timingSafeEqual` ishlating.
- **`Math.random()`** — bashorat qilinadi. Token, kod, parol havolasi uchun `crypto.randomUUID()` yoki `randomBytes`.
- **Ko‘rinishi o‘xshash belgilar** (homograph): kirill `а` va lotin `a`. `аdmin` nomi bilan ro‘yxatdan o‘tish mumkin bo‘lsa, aldash ham mumkin. Login uchun ruxsat etilgan belgilarni cheklang.
- **Ko‘rinmas belgilar** (`U+200B`, yo‘nalish belgilari) kodda va promptda yashirin buyruq tashiydi. Kiritilgan matnni tozalang.
- **O‘z kriptografiyangizni yozmang.** Tayyor kutubxona va tayyor rejim: AES-GCM, Argon2id, Ed25519.
:::

## Mashqlar

:::: ex oson | Natijani taxmin qiling: sonlar
Konsolda nima chiqadi? Har qatorni alohida yozing.
::: ans
`false`, `9007199254740992`, `1999`, `NaN`, `true`.

1. Ikki taxminiy son yig‘indisi uchinchisiga teng emas.
2. 2⁵³ + 1 ni saqlab bo‘lmaydi — yaqin juft songa yaxlitlanadi.
3. `19.99 * 100` = `1998.9999999999998`, `Math.round` to‘g‘rilaydi.
4. Ichida bo‘shliq bor matn songa aylanmaydi: `Number` xato tashlamaydi, jimgina `NaN` beradi.
5. `NaN` hech narsaga teng emas, hatto o‘ziga ham. Tekshirish — `Number.isNaN`.
:::
::::

:::: ex o‘rta | Pulni to‘g‘ri hisoblash
Hamma summalar **tiyinda** (butun son). Yozing:

- `parseSum('12 500,50')` → `1250050`; `'300'` → `30000`; noto‘g‘ri matnda `null`. Ajratuvchi — oddiy yoki uzilmas bo‘shliq, kasr — vergul yoki nuqta, ko‘pi bilan ikki xona.
- `formatSum(1250050)` → `'12 500,50 so‘m'`; `30000` → `'300 so‘m'` (tiyin nol bo‘lsa yozilmaydi).
- `split(total, n)` → `n` ta bo‘lak: farqi ko‘pi bilan bir tiyin, katta bo‘laklar oldinda, **yig‘indi aynan `total`**.
::: ans
```js
function parseSum(s) {
  const m = /^(\d{1,3}(?:[ \u00a0]?\d{3})*|\d+)(?:[.,](\d{1,2}))?$/.exec(s.trim())
  if (!m) return null
  return Number(m[1].replace(/[ \u00a0]/g, '')) * 100 + Number((m[2] || '0').padEnd(2, '0'))
}
function formatSum(t) {
  const som = String(Math.trunc(t / 100)).replace(/\B(?=(\d{3})+$)/g, ' ')
  const tiyin = t % 100
  return som + (tiyin ? ',' + String(tiyin).padStart(2, '0') : '') + ' so‘m'
}
function split(total, n) {
  const asos = Math.floor(total / n), qoldiq = total % n
  return Array.from({ length: n }, (_, i) => asos + (i < qoldiq ? 1 : 0))
}
```
Butun matn regex bilan tahlil qilindi: `parseFloat('12 500,50')` jimgina `12` qaytarardi.
:::
::::

:::: ex qiyin | UTF-8 ni qo‘lda yozish
`utf8Bytes(str)` matnni UTF-8 baytlari massiviga aylantirsin. `TextEncoder` ishlatmang. Kod nuqtani olish — `ch.codePointAt(0)`.
::: ans
```js
function utf8Bytes(str) {
  const out = []
  for (const ch of str) {
    const c = ch.codePointAt(0)
    if (c < 0x80) out.push(c)
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63))
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63))
    else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63))
  }
  return out
}
```
`for…of` matnni kod nuqtalar bo‘yicha aylanadi, `str[i]` esa emoji’ni ikkiga bo‘lardi.
:::
::::

:::: ex o‘rta | O‘zbekcha matnni bittaga keltirish
`normalizeUz(s)` matnni saqlashga tayyorlasin:

1. `NFC` ga keltirish, chetidagi va ichidagi ortiqcha bo‘shliqlarni bitta qilish;
2. `o` yoki `g` (katta-kichik) dan keyingi har qanday apostrof (`'`, `` ` ``, `‘`, `’`, `ʼ`, `ʻ`) → `ʻ` (`U+02BB`);
3. qolgan harflar orasidagi apostrof (tutuq belgisi: `ma’no`, `san'at`) → `ʼ` (`U+02BC`).

`searchKey(s)` — qidiruv uchun: normalizatsiya, kichik harf, apostroflarsiz.
::: ans
```js
const APO = "['`‘’ʼʻ]"
function normalizeUz(s) {
  return s
    .normalize('NFC')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(new RegExp(`([OoGg])${APO}`, 'g'), '$1\u02bb')
    .replace(new RegExp(`(\\p{L})${APO}(?=\\p{L})`, 'gu'), (m, l) => (/[OoGg]/.test(l) ? m : l + '\u02bc'))
}
function searchKey(s) {
  return normalizeUz(s).toLowerCase().replace(/[\u02bb\u02bc]/g, '')
}
```
Bazada ikkala ustun turadi: ko‘rsatish uchun `name`, qidiruv va unikallik uchun `name_key`.
:::
::::

:::: ex o‘rta | Belgini buzmasdan kesish
`truncate(str, max)` matnni ko‘pi bilan `max` **ko‘rinadigan belgi**ga kessin va kesilgan bo‘lsa oxiriga `…` qo‘shsin (`…` ham `max` ga kiradi). `fitBytes(str, maxBytes)` esa UTF-8’da `maxBytes` dan oshmaydigan eng uzun boshlanishni qaytarsin. Hech biri emoji yoki urg‘uli harfni bo‘lib yubormasin.
::: ans
```js
const seg = new Intl.Segmenter('uz', { granularity: 'grapheme' })
const chars = s => Array.from(seg.segment(s), x => x.segment)
const bytes = s => new TextEncoder().encode(s).length

function truncate(str, max) {
  const c = chars(str)
  return c.length <= max ? str : c.slice(0, max - 1).join('') + '…'
}
function fitBytes(str, maxBytes) {
  let out = '', n = 0
  for (const c of chars(str)) {
    n += bytes(c)
    if (n > maxBytes) break
    out += c
  }
  return out
}
```
Bir SMS 160 ta lotin belgisi, lekin bitta `ʻ` yoki emoji qo‘shilsa — kodlash UCS-2 ga o‘tadi va chegara 70 ta bo‘ladi.
:::
::::

:::: ex o‘rta | JWT ichini o‘qish
`readJwt(token)` uch qismdan iborat tokenni ochib `{ header, payload }` qaytarsin, tuzilishi buzuq bo‘lsa `null`. O‘zbekcha ismlar to‘g‘ri chiqsin (`atob` baytlarni qaytaradi, matnni emas). `isExpired(token, now)` — `now` millisekundda; `exp` bo‘lmasa muddatsiz hisoblanadi.
::: ans
```js
function b64urlText(s) {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'))
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, c => c.charCodeAt(0)))
}
function readJwt(token) {
  const p = String(token).split('.')
  if (p.length !== 3) return null
  try {
    return { header: JSON.parse(b64urlText(p[0])), payload: JSON.parse(b64urlText(p[1])) }
  } catch {
    return null
  }
}
function isExpired(token, now = Date.now()) {
  const t = readJwt(token)
  return !t || (t.payload.exp !== undefined && t.payload.exp * 1000 <= now)
}
```
Bu funksiya imzoni **tekshirmaydi** — faqat ekranda ism ko‘rsatish uchun yaraydi. Ruxsat berish qarori doim serverda, imzo tekshirilgandan keyin.
:::
::::

:::: ex qiyin | Webhook imzosini tekshirish
To‘lov tizimi `X-Signature: t=<sekund>,v1=<hex>` yuboradi. Imzo — `HMAC-SHA256(sir, "<t>.<tana>")`. `verify(body, header, secret, nowSec)` async funksiyasini yozing: imzo mos va farq 300 soniyadan oshmasa `true`. `crypto.subtle` ishlating, solishtirish vaqti doimiy bo‘lsin.
::: ans
```js
const enc = new TextEncoder()

async function hmacHex(secret, text) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(text)))
  return Array.from(mac, b => b.toString(16).padStart(2, '0')).join('')
}
function safeEqual(a, b) {
  if (a.length !== b.length) return false
  let d = 0
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return d === 0
}
async function verify(body, header, secret, nowSec) {
  const p = Object.fromEntries(String(header || '').split(',').map(x => x.split('=')))
  if (!/^\d+$/.test(p.t || '') || !p.v1) return false
  if (Math.abs(nowSec - Number(p.t)) > 300) return false
  return safeEqual(await hmacHex(secret, `${p.t}.${body}`), p.v1)
}
```
Vaqt imzoga kiradi, shuning uchun hujumchi eski xabarni yangi vaqt bilan qayta yubora olmaydi.
:::
::::

:::: ex qiyin | Ertalab soat 9 da eslatma
`next9am(nowIso, timeZone)` berilgan lahzadan **keyingi** mahalliy 09:00 ni UTC ISO matn ko‘rinishida qaytarsin. `next9am('2026-12-24T16:30:00Z', 'Asia/Tashkent')` → `'2026-12-25T04:00:00.000Z'`. Yozgi vaqtga o‘tish kunlarida ham to‘g‘ri ishlasin. `Intl` yoki `Temporal` — tanlov sizda.
::: ans
```js
function offsetMin(date, timeZone) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' })
      .formatToParts(date).map(x => [x.type, Number(x.value)]))
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(date / 1000) * 1000) / 60000)
}
function next9am(nowIso, timeZone) {
  const now = new Date(nowIso)
  const local = new Date(now.getTime() + offsetMin(now, timeZone) * 60000)
  for (let d = 0; d < 2; d++) {
    const wall = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + d, 9)
    // siljish o‘sha kunniki bo‘lishi kerak: ikki marta aniqlashtiramiz
    let t = wall - offsetMin(new Date(wall), timeZone) * 60000
    t = wall - offsetMin(new Date(t), timeZone) * 60000
    if (t > now.getTime()) return new Date(t).toISOString()
  }
}
```
Temporal bilan: `Temporal.Instant.from(nowIso).toZonedDateTimeISO(timeZone)`, so‘ng `.with({ hour: 9, … })` va kerak bo‘lsa `.add({ days: 1 })` — zona qoidalarini o‘zi hisoblaydi.
:::
::::

::: q
1. Nega `0.1 + 0.2 !== 0.3`?
   = 0.1 va 0.2 ikkilik sanoqda cheksiz kasr. Kompyuter 64 bitga sig‘adigan eng yaqin qiymatni saqlaydi, yig‘indida shu farqlar qo‘shiladi va 0.3 ning yaqin qiymatidan boshqa son chiqadi. [Bitlarda ko‘ring](#lab-float)
2. Pulni qanday saqlaysiz va nega?
   = Eng kichik birlikda butun son (tiyin) yoki bazada `numeric`. `float` taxminiy: yig‘indida tiyinlar yo‘qoladi. Bo‘lishda qoldiqni aniq qoida bilan taqsimlab, yig‘indi asl summaga tengligini tekshirasiz.
3. `Number.MAX_SAFE_INTEGER` nima va API’da nimaga ta’sir qiladi?
   = 2⁵³ − 1: shungacha butun sonlar aniq. Undan katta ID (`bigint`) JSON’da `number` bo‘lib kelsa, oxirgi raqamlari jim o‘zgaradi. Yechim — ID’ni matn qilib uzatish.
4. Unicode va UTF-8 farqi nima?
   = Unicode — har belgining raqami (kod nuqta). UTF-8 — o‘sha raqamni 1–4 baytga yozish usuli. ASCII belgilar 1 bayt, o‘zbek `ʻ` — 2, ko‘p emoji — 4 va undan ko‘p.
5. `"👋🏽".length` nega 4?
   = `length` UTF-16 birliklarini sanaydi. Bu emoji ikki kod nuqtadan iborat (qo‘l va teri rangi), har biri ikkita birlik. Odam ko‘radigan belgilarni `Intl.Segmenter` sanaydi.
6. Nega o‘zbekcha matnni saqlashdan oldin normalizatsiya qilish kerak?
   = `o‘` dagi belgi klaviaturaga qarab to‘rt xil kod bo‘ladi. Normalizatsiyasiz bir xil so‘z qidiruvda topilmaydi va `UNIQUE` cheklovi ishlamaydi. Bitta ko‘rinishga keltirib, qidiruvda ham o‘sha funksiyani qo‘llaysiz.
7. Base64 ma’lumotni himoya qiladimi? U nima uchun kerak?
   = Yo‘q, uni hamma ochadi. Vazifasi — baytlarni matn o‘tadigan joydan (JSON, URL, sarlavha) uzatish. Hajmni 33 % oshiradi.
8. Xesh, HMAC va raqamli imzo farqi nima?
   = Xesh — matn o‘zgarganmi, uni hamma hisoblaydi. HMAC — xesh + umumiy sir: xabar sirni bilgan tomondan. Raqamli imzo — maxfiy kalit bilan imzolanadi, ochiq kalit bilan **hamma** tekshiradi. [Sinab ko‘ring](#lab-xesh)
9. Nega parolni SHA-256 bilan saqlash xato?
   = U juda tez: videokarta sekundiga milliardlab variantni tekshiradi. Parolga ataylab sekin, tuzli (salt) va xotira talab qiladigan funksiya kerak: Argon2id yoki bcrypt.
10. Vaqtni bazada qanday saqlaysiz va hisobotni qanday guruhlaysiz?
   = Lahza — `timestamptz`, UTC’da. Ko‘rsatishda foydalanuvchi zonasiga o‘tkaziladi. Kunlik hisobotda zonani aytasiz: `created_at AT TIME ZONE 'Asia/Tashkent'`, aks holda kechki soatlar boshqa kunga tushadi.
11. Kelajakdagi uchrashuvni nega siljish bilan emas, zona nomi bilan saqlash kerak?
   = `+05:00` — faqat bugungi siljish. Mamlakat qoidani o‘zgartirsa yoki yozgi vaqtga o‘tsa, uchrashuv bir soatga suriladi. `Europe/London` kabi nom esa qoidalarni o‘zi bilan olib yuradi.
:::

::: src
- [What Every Programmer Should Know About Floating-Point](https://floating-point-gui.de/)
- [Joel Spolsky: Unicode haqida bilish shart bo‘lgan minimum](https://www.joelonsoftware.com/2003/10/08/the-absolute-minimum-every-software-developer-absolutely-positively-must-know-about-unicode-and-character-sets-no-excuses/)
- [RFC 3629: UTF-8](https://www.rfc-editor.org/rfc/rfc3629)
- [MDN: Temporal](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal)
- [Can I use: Temporal](https://caniuse.com/mdn-javascript_builtins_temporal)
- [OWASP: Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [hashcat: RTX 5090 natijalari](https://gist.github.com/Chick3nman/09bac0775e6393468c2925c1e1363d5c)
:::
