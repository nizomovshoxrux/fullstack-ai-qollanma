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
lead: Kompyuter faqat 0 va 1 ni saqlaydi: son, matn, sana va rasm ham shular bilan yoziladi. Savatdagi 1 tiyinlik xato, `Oâ€˜zbekiston` bo‘lib chiqqan matn yoki bir kunga adashgan hisobot — shu yozish qoidasini bilmaslikdan. Bobda har birining sababini va to‘g‘ri yo‘lini o‘rganasiz.
---

::: oddiy odam / Siz / “Salom” deysiz | protsessor / Kompyuter / sonlarga aylantiradi | xotira / Xotira / 0 va 1 saqlanadi
Morze alifbosida har harf nuqta va chiziqlardan iborat. Ikki tomon bir xil jadvalni ishlatsa, hammasi tushunarli. Jadvallari har xil bo‘lsa, xat g‘alati belgilarga aylanadi. Kompyuter ham matn, son va sanani shunday jadval bilan 0 va 1 ga aylantiradi, buzilgan matn esa jadval adashganidan chiqadi.
- Buzilgan matn qayerdan chiqqanini topasiz
- Pulni xatosiz hisoblaysiz
- Toshkent va London vaqtini adashtirmaysiz
:::

## Ikkilik va o‘n oltilik

**Nima bu.** Kompyuter xotirasi 0 yoki 1 turadigan katakchalardan iborat. Bitta katakcha — **bit**. Sakkizta bit — **bayt**, unda 0 dan 255 gacha son saqlash mumkin. Har qanday ma’lumot — baytlar qatori.

**O‘n oltilik (hex) yozuv.** Baytni sakkizta 0 va 1 bilan yozish uzun. Shuning uchun uni ikki belgi bilan yozishadi: raqamlar 0–9 va harflar A–F. Masalan, 255 = `FF`. Rang kodlari (`#FF0000`), xesh va xotira manzillari shunday yoziladi.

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

::: izoh
`(255).toString(2)` :: Sonni ikkilik ko‘rinishdagi matnga aylantiradi: `'11111111'`. Qavs ichidagi 2 — sanoq asosi.
`(255).toString(16)` :: O‘n oltilik ko‘rinishi: `'ff'`.
`parseInt('ff', 16)` :: Teskarisi: o‘n oltilik matnni oddiy songa o‘giradi — 255.
`0b1010 + 0xff` :: Kodda to‘g‘ridan-to‘g‘ri yozish: `0b` — ikkilik (10), `0x` — o‘n oltilik (255). Yig‘indisi 265.
:::

**Birliklar.** 1 KB = 1000 bayt, 1 KiB = 1024 bayt. Internet tezligi **bit**da, fayl hajmi esa **bayt**da aytiladi. 1 bayt = 8 bit, shuning uchun 100 Mbit/s internet bir soniyada ko‘pi bilan 12,5 MB yuklaydi.

## Sonlar va pul

**Muammo nimada.** Son uchun kompyuterda 64 ta bit ajratiladi. Kasrlarning ko‘pi (0,1 ham) ikkilik yozuvda cheksiz davom etadi va bu joyga sig‘maydi. Shuning uchun kompyuter **eng yaqin** sonni saqlaydi. Farq juda kichik, lekin hisob-kitobda ko‘rinib qoladi.

::: sim float | 0.1 ni kiriting, keyin bitta bitni bosib ko‘ring. `9007199254740993` nima uchun saqlanmaydi?
:::

JavaScript’da oddiy son (`number`) doim shu usulda saqlanadi. Uning nomi — IEEE 754 `double`. Bundan uchta amaliy qoida chiqadi:

1. **Kasrlar taxminiy.** `0.1 + 0.2` natijasi `0.30000000000000004`. Ikki kasrni `===` bilan solishtirmang, farqi juda kichikligini tekshiring: `Math.abs(a - b) < 1e-9`.
2. **Butun sonlar 9 007 199 254 740 991 gacha aniq** (2⁵³ − 1, kodda `Number.MAX_SAFE_INTEGER`). Undan katta sonlar yaxlitlanib ketadi. Bazadagi `bigint` ID yoki Telegram ID’si bundan katta bo‘lishi mumkin: ularni JSON’da **matn** qilib uzating yoki `BigInt` ishlating.
3. **Pulni kasr son qilib saqlamang.** Tiyinda, butun son qilib saqlang: 12 500,50 so‘m = `1250050` tiyin. PostgreSQL’da esa aniq kasrli tur bor: `numeric(14,2)`.

```js
0.1 + 0.2 === 0.3                       // false
19.99 * 100                             // 1998.9999999999998
Math.round(19.99 * 100)                 // 1999 — tiyinga o‘tkazishda yaxlitlash shart
9007199254740993                        // 9007199254740992 (!)
JSON.parse('{"id":9007199254740993}')   // { id: 9007199254740992 } — ID jim buzildi
```

::: izoh
`0.1 + 0.2 === 0.3` :: `false`: chap tomonda `0.30000000000000004` turibdi.
`19.99 * 100` :: 1999 o‘rniga `1998.9999999999998`. Bu sonni butunga aylantirsangiz, 1998 bo‘lib qoladi — bir tiyin yo‘qoladi.
`Math.round(19.99 * 100)` :: Eng yaqin butun songa yaxlitlaydi: 1999. Tiyinga o‘tkazganda doim shunday yozing.
`9007199254740993` :: Oxiri 3 edi, 2 bo‘lib qoldi: bu son chegaradan katta.
`JSON.parse('{"id":9007199254740993}')` :: ID ham xuddi shunday buziladi va hech qanday xato chiqmaydi.
:::

::: warn Bo‘lishda tiyin yo‘qolmasin
100 so‘mni uch kishiga bo‘lsangiz, har biriga 33,33 so‘mdan tushadi, jami esa 99,99. Bir tiyin yo‘qoldi. Yechim: qoldiqni aniq qoida bilan bering, masalan birinchi odamga bir tiyin ko‘proq. Testda bo‘laklar yig‘indisi **doim** asl summaga teng ekanini tekshiring. Quyidagi mashqda shuni yozasiz.
:::

## Matn: Unicode va UTF-8

**Nima bu.** Kompyuter harfni emas, sonni saqlaydi. **Unicode** — dunyodagi hamma belgilarga raqam berilgan jadval: `A` — 65, `ʻ` — 699 (`U+02BB` deb yoziladi). Bu raqam **kod nuqta** deyiladi. **UTF-8** — shu raqamni baytlarga aylantirish qoidasi: lotin harfi 1 bayt, kirill harfi 2 bayt, emoji 4 bayt.

::: sim baytlar | O‘z ismingizni yozing. Keyin “To‘rt xil apostrof” va “Ikki xil é” ni oching.
:::

**Matn “uzunligi” to‘rt xil.** Emoji qo‘shilgan matnda ular bir-biriga teng chiqmaydi va ko‘p xato shundan kelib chiqadi:

| Nima sanaladi | Kod | `"Oʻzbek 👋🏽"` uchun |
|---|---|---|
| Odam ko‘radigan belgilar | `[...new Intl.Segmenter('uz').segment(s)].length` | 8 |
| Kod nuqtalar (Unicode raqamlari) | `[...s].length` | 9 |
| JavaScript’dagi `length` (16 bitlik bo‘laklar) | `s.length` | 11 |
| Bazada va tarmoqda egallaydigan baytlar | `new TextEncoder().encode(s).length` | 16 |

**Amalda nima muhim.** Matnni `slice` bilan kesganda emoji o‘rtasidan bo‘linib qolishi mumkin va o‘rnida <code>&#xFFFD;</code> belgisi chiqadi. Push-xabar yoki sarlavhani qisqartirishda `Intl.Segmenter` ishlating: u belgilarni odam ko‘rgandek ajratadi.

### O‘zbekcha matnning o‘ziga xos muammosi

`o‘` harfidagi belgi amalda to‘rt xil yoziladi: `'` (klaviaturadan), `‘` va `’` (telefon o‘zi qo‘yadi), `ʻ` (`U+02BB`, rasmiy variant). Odam uchun farqi yo‘q, kompyuter uchun esa to‘rtta boshqa-boshqa so‘z. Natijada qidiruv “o‘quvchi” so‘zini topmaydi, bitta odam ikki xil nom bilan ro‘yxatdan o‘tadi.

**Yechim — normalizatsiya:** matnni bazaga saqlashdan **oldin** hamma variantni bittasiga almashtirish. Qidiruvga yozilgan matnni ham xuddi shu funksiyadan o‘tkazish kerak.

Shunga o‘xshash yana bir holat: `é` ikki usulda yoziladi — tayyor bitta belgi yoki `e` va ustiga alohida urg‘u belgisi. `s.normalize('NFC')` ikkalasini bir xil ko‘rinishga keltiradi.

### Buzilgan matn (mojibake)

`Oâ€˜zbek` ko‘rinishidagi matn **mojibake** deyiladi. Sababi: matn UTF-8 da saqlangan, lekin boshqa qoida (Windows-1252) bilan o‘qilgan. Baytlar buzilmagan, faqat noto‘g‘ri o‘qilgan.

**Oldini olish — hamma joyda UTF-8:** sahifada `<meta charset="utf-8">`, server javobida `Content-Type: …; charset=utf-8`, bazada `UTF8`. Excel uchun CSV fayl boshiga maxsus belgi (BOM, `\uFEFF`) qo‘shing, aks holda Excel uni eski kodlashda ochadi.

## Base64, URL va JSON

**Nima bu.** Ma’lumotni boshqa joyga o‘tkazish uchun yozish usullari. Masalan, JSON ichiga faqat matn yozish mumkin, rasm esa baytlardan iborat. Rasmni JSON’ga solish uchun uni avval harflarga aylantirish kerak — Base64 shuni qiladi.

| Usul | Vazifasi | Narxi |
|---|---|---|
| **Base64** | Baytlarni oddiy harf va raqamlar bilan yozish: JSON ichidagi rasm, JWT token | hajm 33 % oshadi |
| **Base64url** | Shuning manzilda (URL) ishlatsa bo‘ladigan turi: `+` va `/` o‘rniga `-` va `_` | hajm 33 % oshadi |
| **URL kodlash** | Manzilga sig‘maydigan belgilarni almashtirish: bo‘sh joy → `%20` | o‘zbekcha matn 3 baravar uzayadi |
| **JSON** | Dasturlar orasida ma’lumot almashish | sana, `BigInt` va fayl uchun alohida turi yo‘q |

::: sec Base64 — shifrlash emas
Uni istalgan odam bir soniyada qaytarib o‘qiydi, kalit kerak emas. JWT tokenning o‘rta qismi ham shunchaki base64url. Shuning uchun u yerga parol yoki passport raqami yozilmaydi. Mashqlardan birida JWT ichini kalitsiz o‘qiysiz.
:::

## Xesh, HMAC, imzo, shifrlash

**Nima bu.** Ma’lumotni himoyalashning to‘rt usuli. Hammasi matnni tushunarsiz belgilarga aylantiradi, lekin har biri boshqa savolga javob beradi. Qaysi biri kerakligini quyidagi savol-javobda aniqlang:

::: sim kripto-tanlov | Vazifangizga qarab javob bering — qaysi vosita kerakligi chiqadi.
:::

::: sim xesh | Uch bo‘lim: ko‘chki effekti, webhook imzosi, parolni topish vaqti.
:::

| Usul | Qaysi savolga javob beradi | Kalit bormi | Qayerda ishlatiladi |
|---|---|---|---|
| **Xesh** (SHA-256) | Ma’lumot o‘zgardimi? | Yo‘q | Git commit’lari, yuklangan faylni tekshirish |
| **HMAC** | O‘zgardimi **va** uni kalitni biladigan tomon yubordimi? | Bitta, ikkala tomonda | Webhook, JWT `HS256`, presigned URL |
| **Raqamli imzo** | Buni aynan shu odam yozganmi? | Ikkita: maxfiy imzolaydi, ochiq tekshiradi | TLS sertifikati, SSH, passkey, JWT `ES256` |
| **Shifrlash** (AES-GCM) | Begona o‘qiy olmaydimi? | Ha, kaliti bor odam qaytarib o‘qiydi | HTTPS ichidagi ma’lumot, zaxira nusxalar |

**Xeshning xususiyatlari.** Natija doim bir xil uzunlikda (SHA-256 da 32 bayt), undan asl matnni qaytarib bo‘lmaydi, bitta harf o‘zgarsa, butun natija o‘zgaradi.

**Parol uchun oddiy xesh yaramaydi.** SHA-256 juda tez: bitta videokarta soniyasiga 28 milliard variantni sinab chiqadi. Parol uchun ataylab sekin ishlaydigan funksiya kerak: **Argon2id** yoki bcrypt — [2-tom, autentifikatsiya](#t2-bob-8).

**MD5 va SHA-1** xavfsizlik uchun ishlatilmaydi: ularda ikki xil faylga bir xil xesh yasash mumkin.

::: api crypto.subtle · node:crypto ¦ kodda
**Nima bu.** `node:crypto` — Node.js’ning xesh, HMAC va tasodifiy qiymatlar uchun tayyor moduli. Quyida to‘rtta eng ko‘p kerak bo‘ladigan amal:

```js
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

createHash('sha256').update(fayl).digest('hex')
const mac = createHmac('sha256', process.env.WEBHOOK_SECRET).update(rawBody).digest()
timingSafeEqual(mac, Buffer.from(imzo, 'hex'))      // === emas: vaqt orqali sizib chiqmasin
randomBytes(32).toString('base64url')               // token uchun; Math.random() emas
```

::: izoh
`createHash('sha256').update(fayl).digest('hex')` :: Fayl xeshini hisoblaydi va o‘n oltilik matn qilib beradi. `update` — ma’lumotni beradi, `digest` — natijani oladi.
`createHmac('sha256', process.env.WEBHOOK_SECRET)` :: Xuddi shu, lekin maxfiy kalit bilan. Kalit kodda emas, muhit o‘zgaruvchisida turadi.
`update(rawBody)` :: So‘rovning kelgan holdagi matni. JSON’ni o‘qib, qaytadan yozsangiz, bitta bo‘sh joy farq qilib, xesh mos kelmay qoladi.
`timingSafeEqual(…)` :: Ikki imzoni solishtiradi. `===` birinchi farqda to‘xtaydi, hujumchi javob vaqtiga qarab imzoni bo‘lak-bo‘lak topishi mumkin. Bu funksiya doim bir xil vaqt ishlaydi.
`randomBytes(32).toString('base64url')` :: 32 ta tasodifiy bayt — token uchun. `Math.random()` yaramaydi: uning natijasini oldindan hisoblash mumkin.
:::

Brauzerda shu ishlar `crypto.subtle` va `crypto.getRandomValues()` bilan bajariladi.
:::

## Vaqt

**Muammo nimada.** Bir lahzada Toshkentda kech, Londonda kunduz. Vaqtni qaysi soat bo‘yicha yozilganini bilmay saqlasangiz, keyin uni to‘g‘ri ko‘rsatib bo‘lmaydi. **UTC** — butun dunyo uchun umumiy hisob vaqti. Dasturlar vaqtni UTC’da saqlaydi, ekranga chiqarishda esa foydalanuvchining shahri vaqtiga o‘giradi.

::: sim vaqt | Vaqtni kechga suring: Toshkentda sana almashadi, UTC’da — yo‘q. Keyin yozgi vaqtga o‘tish kunini oching.
:::

“Vaqt” deganda uch xil narsa nazarda tutiladi, har biri boshqacha saqlanadi:

| Tushuncha | Misol | Bazada qaysi tur |
|---|---|---|
| **Lahza** — butun dunyoda bitta | To‘lov o‘tgan payt | `timestamptz` (UTC’da saqlanadi) |
| **Mahalliy vaqt** — joyga bog‘liq | “Har dushanba soat 09:00, Toshkent” | `time` va zona nomi `Asia/Tashkent` |
| **Sana** — soati yo‘q | Tug‘ilgan kun | `date` |

**Qoidalar:**

1. Vaqtni UTC’da saqlang va shu ko‘rinishda uzating: `2026-12-24T16:30:00Z`. Oxiridagi `Z` — “bu UTC”.
2. Mahalliy vaqtga faqat **ekranga chiqarishda** o‘giring: `Intl.DateTimeFormat('uz-UZ', { timeZone: 'Asia/Tashkent' })`.
3. Kelajakdagi uchrashuvni `+05:00` kabi farq bilan emas, **zona nomi** (`Asia/Tashkent`) bilan saqlang. Mamlakat soat qoidasini o‘zgartirsa, farq noto‘g‘ri bo‘lib qoladi.
4. Kunlik hisobotda qaysi shahar kuni ekanini yozing: `date_trunc('day', created_at AT TIME ZONE 'Asia/Tashkent')`. Aks holda kun UTC bo‘yicha, ya’ni Toshkentda soat 05:00 da boshlanadi.

```js
new Date('2026-12-24')            // UTC yarim tuni → Toshkentda 05:00
new Date('2026-12-24T00:00')      // mahalliy yarim tun (!) — bitta belgi, boshqa ma’no
```

::: izoh
`new Date('2026-12-24')` :: Faqat sana yozilsa, JavaScript uni UTC yarim tuni deb oladi. Toshkentda bu soat 05:00.
`new Date('2026-12-24T00:00')` :: Soat ham yozilsa, kompyuterning mahalliy vaqti deb oladi. Ikki yozuv deyarli bir xil ko‘rinadi, natija esa 5 soat farq qiladi.
:::

::: new Temporal — `Date` o‘rnini bosadigan yangi vosita
`Date` lahza, mahalliy vaqt va sanani bitta turga aralashtirib yuborgan, xatolarning ko‘pi shundan. **Temporal** har biriga alohida tur beradi: `Temporal.Instant` — lahza, `Temporal.ZonedDateTime` — zonasi bilan vaqt, `Temporal.PlainDate` — sana. 2026-yil 14-dekabrdan hamma asosiy brauzerda bor (Chrome 144, Firefox 139, Safari 27.3 dan), Node.js’da — 26-versiyadan. Eskiroq brauzer uchun uni qo‘shib beradigan kutubxona (polyfill) kerak.

```js
const uchrashuv = Temporal.ZonedDateTime.from('2026-12-28T09:00[Asia/Tashkent]')
uchrashuv.add({ weeks: 1 }).toInstant().toString()   // '2027-01-04T04:00:00Z'
Temporal.PlainDate.from('2026-12-24').until('2027-01-01').days   // 8
```

::: izoh
`ZonedDateTime.from('2026-12-28T09:00[Asia/Tashkent]')` :: 28-dekabr soat 09:00, Toshkent vaqti bilan.
`uchrashuv.add({ weeks: 1 })` :: Bir hafta qo‘shadi. `toInstant()` natijani UTC lahzaga o‘giradi: Toshkentda 09:00 — UTC’da 04:00.
`PlainDate.from('2026-12-24').until('2027-01-01').days` :: Ikki sana orasida necha kun borligi: 8.
:::
:::

## Tipik xatolar

| Nima ko‘rinadi | Sababi | Nima qilish kerak |
|---|---|---|
| Savat jami 1 tiyinga farq qiladi | Pul kasr son (`float`) qilib saqlangan | Butun tiyin yoki bazada `numeric` |
| Uzun `id` ning oxirgi raqamlari o‘zgarib qolgan | 2⁵³ dan katta son JSON’da oddiy son bo‘lib kelgan | ID’ni matn qilib uzatish |
| `Oâ€˜zbek` yoki `????` | Yozgan va o‘qigan tomon har xil kodlash ishlatgan | Hamma joyda UTF-8, `charset` sarlavhasi |
| Qidiruv “oʻquvchi” so‘zini topmaydi | Apostrof boshqa belgi bilan yozilgan | Saqlash va qidirishdan oldin bitta ko‘rinishga keltirish |
| Tungi buyurtmalar boshqa kunga tushgan | Kunlar UTC bo‘yicha guruhlangan | `AT TIME ZONE 'Asia/Tashkent'` |
| Tug‘ilgan kun bir kun oldin chiqadi | `date` turi `Date` ga o‘girilgan, u esa soat qo‘shib yuborgan | `PlainDate` yoki matn holida ishlatish |
| Muddati o‘tgan token hali ham qabul qilinadi | Tokendagi `exp` — sekundda, `Date.now()` — millisekundda | `exp * 1000` bilan solishtirish |

## Xavfsizlik

::: sec Hujum va himoya
- **Maxfiy qiymatni `===` bilan solishtirmang.** `===` birinchi farq qilgan belgida to‘xtaydi. Hujumchi javob qancha vaqtda kelishini o‘lchab, qiymatni bittalab topishi mumkin. `timingSafeEqual` ishlating.
- **`Math.random()` tasodifiy emas:** natijasini oldindan hisoblash mumkin. Token, tasdiqlash kodi va parol tiklash havolasi uchun `crypto.randomUUID()` yoki `randomBytes`.
- **Ko‘rinishi bir xil harflar.** Kirillcha `а` va lotincha `a` ko‘zga bir xil. Kimdir kirill harfi bilan `аdmin` deb ro‘yxatdan o‘tib, odamlarni aldashi mumkin. Login uchun ruxsat etilgan belgilarni cheklang.
- **Ko‘rinmas belgilar** (`U+200B` va boshqalar) matn ichida yashirin turadi, masalan AI’ga beriladigan matnda yashirin buyruq bo‘lishi mumkin. Kelgan matnni tozalang.
- **O‘zingiz shifrlash usuli o‘ylab topmang.** Tekshirilgan tayyor kutubxona va usullarni ishlating: AES-GCM, Argon2id, Ed25519.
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
