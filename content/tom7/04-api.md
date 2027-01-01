---
num: 4
title: API va biznes mantiq: kod to‘g‘ri, qoida noto‘g‘ri
short: API va mantiq
en: Broken access control, IDOR, race conditions, mass assignment, business logic, uploads
zone: amber
zonename: Hujumlar
roadmap: Istalgan paytda
time: 3–4 soat
versions: OWASP Top 10:2025 (A01, A06) · OWASP API Top 10
lead: Bu bobdagi xatolarni skaner topmaydi, WAF to‘xtatmaydi. So‘rov tashqaridan butunlay to‘g‘ri, kod ham yozilganidek ishlayapti. Faqat bitta savol berilmagan: “bu odamga shu narsa mumkinmi?”
---

::: oddiy telefon / Mijoz / 1042-chek | server / API / “kimniki?” deb so‘ramadi | hujjat / Begona chek / ochilib ketdi
Kiyim garderobida jeton raqami bo‘yicha palto berishadi. Siz 42 o‘rniga 43 desangiz va garderobchi jetonni ko‘rmay beraversa, birovning paltosi ketadi. U “to‘g‘ri” ishladi: raqam bor, palto bor. Faqat bitta savol berilmadi: bu siznikimi?
- Har so‘rovda “kimniki?” deb tekshirasiz
- Bir vaqtda kelgan ikki so‘rov pulni ikki marta yechmaydigan qilasiz
- Ortiqcha ma’lumot chiqib ketishini to‘xtatasiz
:::

## Birinchi o‘rindagi xato

OWASP — eng ko‘p uchraydigan zaifliklar ro‘yxatini yuritadigan tashkilot. 2025-yilgi ro‘yxatning **birinchi** o‘rnida yana ruxsat xatolari turibdi. Sababi oddiy: “tizimga kirganmi?” ni tekshirish oson, “bu **unikimi**?” esa har bir joyda alohida yoziladi va bir joyda unutiladi.

::: sim idor | Raqamni 1041 dan 1042 ga o‘zgartirish yetdi. Ikkinchi variantda savol qayerga qo‘yilganiga qarang.
:::

**Davosi.** Egalik shartini so‘rovning **ichiga** yozing, alohida `if` qilib emas:

```js [bad: avval olib, keyin o‘ylash]
const inv = await db.invoice.findUnique({ where: { id } })
if (!inv) return notFound()
return inv                       // kimniki ekani so‘ralmadi
```
```js [good: savol so‘rovning ichida]
const inv = await db.invoice.findFirst({ where: { id, orgId: user.orgId } })
if (!inv) return notFound()      // yo‘q ham, begona ham — bir xil 404
return inv
```
::: izoh
`orgId: user.orgId` :: tashkilot raqami **sessiyadan** olinadi, so‘rovdan emas
`return notFound()` :: `403` desak, “bunday hujjat bor, lekin sizniki emas” degan bo‘lamiz
:::

Undan ham ishonchlisi — bazaning o‘zi tekshirsin: PostgreSQL’da RLS ([6-tom, 11-bob](#t6-bob-11)). Shunda unutilgan bitta shart ham sizib chiqishga olib kelmaydi.

### Testi — bitta shablon

Har manzil uchun bitta test yozing: “A foydalanuvchi B’ning narsasini so‘rasa — 404”. Bu testlarni jadvaldan avtomatik yasash mumkin: [ruxsatlar jadvali](#lab-ruxsat-matritsa). Yangi manzil jadvalga qo‘shilmagan bo‘lsa, test yiqilsin.

## Ortiqcha maydonlar

Foydalanuvchi profilini o‘zgartiradi: `{ "name": "Ali" }`. U shunga `"role": "admin"` ni ham qo‘shib yuborsa-chi?

```js [bad: kelgan hamma narsani yozish]
await db.user.update({ where: { id: me.id }, data: req.body })
```
```js [good: faqat ruxsat etilganlari]
const Body = z.strictObject({ name: z.string().min(1).max(80), phone: z.string().optional() })
await db.user.update({ where: { id: me.id }, data: Body.parse(req.body) })
```
::: izoh
`z.strictObject({` :: ro‘yxatda yo‘q maydon kelsa — xato
`Body.parse(req.body)` :: bazaga faqat shu ikki maydon yetib boradi
:::

Chiqishda ham shunday: `SELECT *` bilan olingan foydalanuvchini butunlay qaytarsangiz, parol xeshi va ichki belgilar ham ketadi. Javob uchun alohida ro‘yxat.

## Ishonib bo‘lmaydigan raqamlar

Brauzerdan kelgan **narx, chegirma, umumiy summa, rol, holat** — taklif, haqiqat emas. Server ularni qaytadan hisoblaydi:

| Kelgan narsa | Nima bo‘lishi mumkin | To‘g‘ri yo‘l |
|---|---|---|
| `price: 1` | 2 million so‘mlik telefon 1 so‘mga | Narxni bazadan oling |
| `quantity: -5` | Manfiy summa: do‘kon sizga qarz | `1 … 99` oralig‘i |
| `status: "paid"` | To‘lovsiz yetkazish | Holatni faqat to‘lov tizimi o‘zgartiradi |
| `userId: 7` | Boshqa odam nomidan | Sessiyadan oling |
| `discount: 100` | Bepul | Kuponni serverda tekshiring |

Bunday xatolar **biznes mantiq** xatosi deyiladi. Ularni topish uchun kodni emas, **qoidalarni** o‘qing va har biriga “teskarisini qilsam-chi?” deb savol bering: avval to‘lovni o‘tkazib yuborsam? Kuponni ikki marta ishlatsam? Qadamlarni tartibsiz bajarsam?

### Holatlar jadvali

Buyurtma holatini istalgan qiymatga o‘zgartirib bo‘lmasin. Ruxsat etilgan o‘tishlar qisqa jadval bo‘ladi:

```js
const NEXT = { yangi: ['tolangan', 'bekor'], tolangan: ['yuborilgan', 'qaytarildi'], yuborilgan: ['yetkazildi', 'qaytarildi'] }
const can = (from, to) => (NEXT[from] ?? []).includes(to)
```
::: izoh
`yangi: ['tolangan', 'bekor']` :: yangi buyurtmadan faqat shu ikki holatga o‘tiladi
`?? []` :: ro‘yxatda yo‘q holatdan hech qayerga o‘tib bo‘lmaydi
= `can('yangi', 'yetkazildi')` → `false`: to‘lovni chetlab o‘tish yo‘li yopiq
:::

## Poyga

**Bu nima.** Tekshirish va yozish orasidagi kichik tirqishga ikki so‘rovni birdan tushirish.

::: sim poyga | Kodda xato yo‘qdek: har so‘rov alohida olganda to‘g‘ri ishlaydi. Unda nega 200 000 so‘m ketdi?
:::

**Misolda.** Kupon, bonus ball, hisobdagi pul, oxirgi chipta, “birinchi 100 kishiga bepul”.

**Davosi.** Ikkalasini bitta amalga aylantirish:

```sql
UPDATE coupons SET used_by = $1, used_at = now()
WHERE code = $2 AND used_by IS NULL
RETURNING id;
```
::: izoh
`AND used_by IS NULL` :: “agar hali ishlatilmagan bo‘lsa”: shart yozishning ichida
`RETURNING id` :: qator qaytdi — kupon sizniki, qaytmadi — kimdir oldin olgan
:::

Hisobdan pul yechishda — `WHERE balance >= $1`. Ro‘yxatdan o‘tishda — unikal indeks. Murakkabroq holatda — qulf yoki tranzaksiya darajasi ([3-tom, 5-bob](#t3-bob-5)). Testda **20 ta so‘rovni birdan** yuborib tekshiring: bittasi o‘tsin.

## Fayl yuklash

Foydalanuvchi bergan fayl — eng ko‘p savol tug‘diradigan narsa:

- **Turi.** Nomi `rasm.png`, ichi esa HTML bo‘lishi mumkin. Birinchi baytlariga qarang: PNG doim `89 50 4E 47` bilan boshlanadi. `Content-Type` sarlavhasiga ishonmang, uni yuboruvchi yozadi.
- **Nomi.** Foydalanuvchi bergan nomni diskda ishlatmang. Tasodifiy nom bering, aslini bazada saqlang.
- **Hajmi.** Chegara **yuklash boshlanishidan oldin**. Rasmda o‘lcham ham: 2 KB li fayl ochilganda 50 000 × 50 000 piksel bo‘lib, xotirani to‘ldirishi mumkin.
- **Joyi.** Boshqa domendan tarqating va `Content-Disposition: attachment` qo‘ying. SVG ichida skript bo‘lishi mumkin, uni rasm deb o‘z domeningizda ochmang.

To‘g‘ridan-to‘g‘ri omborga yuklash — [3-tom, 13-bob](#t3-bob-13).

## Server boshqa manzilga borganda

Foydalanuvchi havola beradi, server uni ochadi: havola ko‘rinishi, webhook, rasm import. Havola o‘rniga `http://169.254.169.254/` (bulutning ichki xizmati) yoki `http://localhost:6379` yozilsa, server **o‘z ichki tarmog‘ini** ochib beradi. Bu SSRF, 2025-yilgi ro‘yxatda u ham ruxsat xatolari ichida. [Simulyatsiya](#lab-ssrf) va himoya — [2-tom, 10-bob](#t2-bob-10).

## Suiiste’mol

Hech narsa buzilmaydi, lekin zarar bor: SMS yuborish tugmasini ming marta bosish (har SMS pullik), bron qilib, to‘lamaslik, soxta hisoblar ochib bonus yig‘ish.

Har pullik yoki cheklangan amal uchun uch savol: **bitta odam** kuniga necha marta qila oladi? **Butun sayt** bo‘yicha odatda nechta bo‘ladi? G‘ayrioddiy ko‘paysa, **kim biladi**? API’lar uchun to‘liq ro‘yxat: [o‘nta xavf](#lab-owasp-api).

## Tipik xatolar

- **Tugma yashirilgan, manzil ochiq.** `/admin/export` tugmasi oddiy odamga ko‘rinmaydi, lekin manzilni to‘g‘ridan-to‘g‘ri chaqirsa ishlaydi.
- **UUID — ruxsat emas.** Taxmin qilish qiyin, lekin havola xatda, jurnalda, ekran rasmida sizib chiqadi.
- **Tekshiruv faqat ro‘yxatda.** Ro‘yxat to‘g‘ri, lekin `/:id`, `/:id/file`, `/:id/comments` da unutilgan.
- **Xato bo‘lsa — ruxsat.** `try { tekshir() } catch { /* davom */ }`. 2025-yilgi ro‘yxatda bu alohida band: xato paytida eshik **yopilsin**.

## Mashqlar

:::: ex o‘rta | Savatni hisoblash
`checkout(body, { products, coupons })` yozing. `body` — brauzerdan kelgan, `products` — `{ id: { price, stock } }`, `coupons` — `{ CODE: percent }`.

- Narx faqat `products` dan olinadi, `body` dagi `price` va `total` e’tiborga olinmaydi;
- `quantity` butun son, 1 dan 99 gacha va ombordagidan ko‘p emas;
- notanish mahsulot, bo‘sh savat, noto‘g‘ri son — `{ error: '…' }`;
- bitta mahsulot ikki qatorda kelsa, sonlari qo‘shilib tekshiriladi;
- kupon bo‘lsa foiz chegiriladi (butun so‘mga yaxlitlab), notanish kupon — xato;
- natija: `{ total }`.
::: ans
```js
function checkout(body, { products, coupons }) {
  const items = Array.isArray(body.items) ? body.items : []
  if (!items.length) return { error: 'savat bo‘sh' }
  const sum = new Map()
  for (const { id, quantity } of items) {
    if (!Object.hasOwn(products, id)) return { error: 'mahsulot yo‘q' }
    if (!Number.isInteger(quantity) || quantity < 1) return { error: 'son noto‘g‘ri' }
    sum.set(id, (sum.get(id) ?? 0) + quantity)
  }
  let total = 0
  for (const [id, n] of sum) {
    if (n > 99 || n > products[id].stock) return { error: 'buncha yo‘q' }
    total += products[id].price * n
  }
  if (body.coupon !== undefined) {
    if (!Object.hasOwn(coupons, body.coupon)) return { error: 'kupon noto‘g‘ri' }
    total = Math.round(total * (1 - coupons[body.coupon] / 100))
  }
  return { total }
}
```
Ikki qatorda 60 tadan kelgan bitta mahsulot — chegarani chetlab o‘tishning oddiy usuli. Shuning uchun avval qo‘shib, keyin tekshiriladi.
:::
::::

:::: ex o‘rta | Bitta kupon — bitta odam
`coupons(code, used_by, used_at)` va `redemptions(code, user_id)` jadvallari bor. Bitta so‘rov yozing: `SALE100` kuponini `7`-foydalanuvchiga bersin, lekin **faqat hali ishlatilmagan bo‘lsa**. Qaytgan qatorda `code` bo‘lsin. Ikkinchi marta bajarilganda hech qanday qator qaytmasin.
::: ans
```sql
UPDATE coupons SET used_by = 7, used_at = now()
WHERE code = 'SALE100' AND used_by IS NULL
RETURNING code;
```
Ikki so‘rov bir vaqtda kelsa, ikkinchisi birinchisi tugashini kutadi, keyin shartni **qaytadan** tekshiradi: `used_by` endi bo‘sh emas, 0 ta qator.
:::
::::

:::: ex qiyin | Fayl aslida nima?
`sniff(bytes)` yozing: birinchi baytlarga qarab turini aytsin — `'png'` (`89 50 4E 47 0D 0A 1A 0A`), `'jpg'` (`FF D8 FF`), `'pdf'` (`%PDF-`), `'zip'` (`50 4B 03 04`), aks holda `null`. Keyin `accept({ name, bytes }, rules)` yozing, `rules = { types: ['png', 'jpg'], maxBytes, }`:

- hajmi katta — `{ error: 'hajm' }`;
- haqiqiy turi ruxsat etilmagan — `{ error: 'tur' }`;
- hammasi joyida — `{ name: '<tasodifiy 32 belgi>.<haqiqiy tur>', original }`. `original` — asl nom, lekin yo‘l qismi (`C:\…\`, `/…/`) va boshqaruv belgilarisiz, 100 belgigacha.

Tasodif uchun `crypto.getRandomValues` bor.
::: ans
```js
const SIG = { png: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], jpg: [0xff, 0xd8, 0xff], pdf: [0x25, 0x50, 0x44, 0x46, 0x2d], zip: [0x50, 0x4b, 0x03, 0x04] }
function sniff(bytes) {
  for (const [type, sig] of Object.entries(SIG)) if (bytes.length >= sig.length && sig.every((b, i) => bytes[i] === b)) return type
  return null
}
function accept({ name, bytes }, { types, maxBytes }) {
  if (bytes.length > maxBytes) return { error: 'hajm' }
  const type = sniff(bytes)
  if (!types.includes(type)) return { error: 'tur' }
  const id = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('')
  const original = name.split(/[\\/]/).pop().replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 100)
  return { name: `${id}.${type}`, original }
}
```
Kengaytma ham haqiqiy turdan olindi, foydalanuvchi yozganidan emas: `rasm.png.html` degan nom diskda `….png` bo‘lib yotadi.

Birinchi baytlar — birinchi elak, xolos. Rasmlarni qayta saqlash (qayta kodlash) ichidagi begona qismni ham yo‘qotadi.
:::
::::

:::: ex o‘rta | Qaysi tekshiruv yetishmayapti?
Oltita voqea. Har birida qaysi himoya unutilganini toping.
::: ans
Voqealarning umumiy belgisi: so‘rovning shakli to‘g‘ri, yetishmagan narsa — **qoida**. Kimniki (egalik), kim qila oladi (rol), qachon mumkin (holat), necha marta (bir martalik), qancha (chegara).
:::
::::

::: q
1. IDOR nima va nega skaner uni topa olmaydi?
   = Manzildagi raqamni almashtirib begona narsani ochish. Javob texnik jihatdan to‘g‘ri, qoidani esa skaner bilmaydi. [Simulyatsiya](#lab-idor)
2. `403` va `404` dan qaysi birini qaytarasiz, nega?
   = Begona obyekt uchun `404`: bunday narsa borligini ham aytmaymiz.
3. Poygani `if` bilan tuzatib bo‘ladimi?
   = Yo‘q, tirqish qoladi. Shart yozish amalining ichida bo‘lishi kerak: `UPDATE … WHERE`, unikal indeks yoki qulf. [Simulyatsiya](#lab-poyga)
4. Brauzerdan kelgan `price` bilan nima qilasiz?
   = E’tiborga olmayman. Narx bazadan, summa serverda hisoblanadi.
5. Mass assignment nima?
   = Kelgan obyektni butunlay bazaga yozish: foydalanuvchi `role: admin` qo‘shib yuboradi. Ruxsat etilgan maydonlar ro‘yxati bilan to‘xtatiladi.
6. Yuklangan faylning turini qanday bilasiz?
   = Birinchi baytlaridan. Nomi va `Content-Type` ni yuboruvchi yozadi.
7. Tekshiruv kodi xato bersa, javob qanday bo‘lishi kerak?
   = “Mumkin emas”. Eshik xato paytida yopilsin.
:::

::: src
- [OWASP Top 10:2025 — Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/)
- [OWASP API Security Top 10](https://owasp.org/API-Security/editions/2023/en/0x11-t10/)
- [OWASP: Insecure Direct Object Reference Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html)
- [PortSwigger: Race conditions](https://portswigger.net/web-security/race-conditions)
- [OWASP: File Upload](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)
- [PostgreSQL: UPDATE … RETURNING](https://www.postgresql.org/docs/19/sql-update.html)
:::
