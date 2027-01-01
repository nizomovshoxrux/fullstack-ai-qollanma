---
num: 2
title: JavaScript: til va runtime
short: JavaScript
en: The language underneath every framework
zone: blue
zonename: Poydevor
roadmap: 1-hafta
time: 16–20 soat
versions: ES2026 · Temporal (ES2027)
lead: JavaScript — sahifani jonlantiradigan til: tugma bosilganda nima bo‘lishi, ma’lumot qanday olinishi va ko‘rsatilishi shu tilda yoziladi. Vue va Nuxt ham uning ustida ishlaydi. Bobda ishda kerak bo‘ladigan har bir funksiya alohida kartada: nima qiladi, nima qaytaradi, misoli, qachon kerak va qayerda xato qilinadi.
---

::: oddiy odam / Foydalanuvchi / tugmani bosadi | protsessor / JavaScript / nima qilishni hal qiladi | laptop / Sahifa / o‘zgaradi
HTML — uy, CSS — bezagi, JavaScript — elektri: tugmani bossangiz chiroq yonadi. U bitta oshpazga o‘xshaydi: bir vaqtda bitta ish qiladi, lekin choynakni qo‘yib, qaynaguncha salat to‘g‘raydi. “Kutish” va “bajarish” farqini tushungan odam tilning yarmini tushungan bo‘ladi.
- Ma’lumotni saqlaysiz, saralaysiz va o‘zgartirasiz
- Serverdan javob kutib, ekranga chiqarasiz
- Nega natija kutilmagan tartibda chiqqanini tushunasiz
:::

## JavaScript qanday ishlaydi

**Nima bu.** JavaScript — brauzer tushunadigan dasturlash tili. U **bir vaqtda faqat bitta** ish bajaradi (single thread). Serverdan javob kutish kabi uzoq ishlarni esa brauzerga topshiradi va o‘zi keyingi qatorga o‘tadi. Shuning uchun so‘rov ketayotganda sahifa qotmaydi. Lekin og‘ir hisob-kitobni JavaScript’ning o‘zi bajaradi va shu paytda sahifa muzlab qoladi.

::: sim js-runtime | Avval umumiy manzara. Tartibni qatorma-qator bob oxiridagi “Event loop” simulyatsiyasida ko‘rasiz.
:::

| Qism | Vazifasi |
|---|---|
| **Engine** (V8 va boshqalar) | Yozgan kodingizni o‘qib, bajaradigan dastur. Chrome va Node.js’da — V8 |
| **Call stack** | Hozir bajarilayotgan funksiyalar ro‘yxati. Funksiya chaqirilsa qo‘shiladi, tugasa olinadi |
| **Heap** | Obyekt va massivlar turadigan xotira. Keraksizlarini JavaScript o‘zi tozalaydi (garbage collector) |
| **Web API** | Brauzer bajaradigan ishlar: taymer (`setTimeout`), tarmoq (`fetch`), bosishlarni kuzatish |
| **Microtask navbati** | `Promise` va `await` dan keyingi kod kutadigan joy. Birinchi bo‘shatiladi |
| **Task navbati** | Taymer va bosish funksiyalari kutadigan joy. Bittadan olinadi |
| **Event loop** | Stack bo‘shaganda navbatdan keyingi ishni olib beradigan mexanizm |

**Amalda nimani bildiradi.** 100 000 qatorni saralaydigan kod ishlayotganda tugma bosilmaydi va animatsiya qotadi. Bunday ishni bo‘laklarga bo‘lish yoki alohida oqimga (Web Worker) chiqarish kerak.

## O‘zgaruvchilar va scope

**Nima bu.** O‘zgaruvchi — qiymatga berilgan nom: `const title = 'Login'`. **Scope** — shu nom ko‘rinadigan joy. Odatda bu jingalak qavslar `{ }` orasi: ichida e’lon qilingan nom tashqarida ko‘rinmaydi. O‘zgaruvchi e’lon qilishning uch so‘zi bor:

| | `var` | `let` | `const` |
|---|---|---|---|
| Qayerda ko‘rinadi | Butun funksiyada | Faqat `{ }` ichida | Faqat `{ }` ichida |
| Bir nomni ikki marta e’lon qilish | mumkin (xatoga olib keladi) | yo‘q | yo‘q |
| Boshqa qiymat berish | mumkin | mumkin | yo‘q |
| E’londan oldin ishlatilsa | `undefined` beradi, xato chiqmaydi | xato | xato |
| Qachon ishlatiladi | ishlatmang | qiymat keyin o‘zgaradigan bo‘lsa | **odatda shu** |

```js
console.log(a)   // undefined — var “ko‘tariladi” (hoisting)
console.log(b)   // ReferenceError — TDZ (Temporal Dead Zone): e’longacha ishlatib bo‘lmaydi
var a = 1
let b = 2

if (true) {
  const inner = 'blok ichida'
  let total = 0
}
console.log(inner)   // ReferenceError — blokdan tashqarida ko‘rinmaydi

const task = { title: 'Login' }
task.title = 'Ro‘yxatdan o‘tish'   // ✓ const obyekt ICHINI o‘zgartirishni taqiqlamaydi
task = {}                            // ✗ TypeError — o‘zgaruvchini boshqa qiymatga ulab bo‘lmaydi
```

::: izoh
`console.log(a)` :: `var` bilan e’lon qilingan nom faylning boshidan mavjud, faqat qiymati hali yo‘q. Shuning uchun xato emas, `undefined` chiqadi. Bu hodisa **hoisting** deyiladi.
`console.log(b)` :: `let` va `const` ni e’lon qilingan qatordan oldin ishlatib bo‘lmaydi: xato chiqadi. E’longacha bo‘lgan oraliq **TDZ** deyiladi.
`const inner = 'blok ichida'` :: `if` ning jingalak qavsi ichida e’lon qilingan, tashqarida ko‘rinmaydi.
`task.title = 'Ro‘yxatdan o‘tish'` :: `const` faqat boshqa qiymat berishni taqiqlaydi. Obyektning **ichini** o‘zgartirish mumkin.
`task = {}` :: Bu esa mumkin emas: `const` ga yangi qiymat berilyapti.
:::

**Shadowing.** Ichki blokda tashqaridagi bilan bir xil nomli o‘zgaruvchi e’lon qilinsa, ichkarida yangisi ishlaydi, tashqaridagisi o‘zgarmaydi. Taqiqlanmagan, lekin o‘qiganni chalg‘itadi — boshqa nom bering.

::: rule Qoida
Hamma joyda `const`. Qiymat haqiqatan qayta beriladigan bo‘lsa (hisoblagich, sikl o‘zgaruvchisi) — `let`. `var` — faqat eski kodni o‘qish uchun bilish kerak.
:::

## Turlar va qiymatlar

**Nima bu.** Har qiymatning turi bor: matn, son, ha-yo‘q va hokazo. JavaScript’da 7 ta oddiy (**primitiv**) tur bor: `string` — matn, `number` — son, `bigint` — juda katta butun son, `boolean` — `true` yoki `false`, `undefined`, `null`, `symbol`. Qolgan hammasi — **obyekt**: massiv, funksiya, sana.

**Eng muhim farq.** Oddiy qiymat o‘zgaruvchining o‘zida turadi, `y = x` uni nusxalaydi. Obyekt esa xotirada alohida turadi, o‘zgaruvchida faqat uning manzili (**havola**) bo‘ladi, `b = a` faqat manzilni nusxalaydi. Shuning uchun ikkala nom bitta obyektni ko‘rsatadi.

::: sim havola | Xotirada nima sodir bo‘ladi: `=`, spread va `structuredClone`.
:::

```js
const a = { status: 'todo' }
const b = a            // havola nusxalandi, obyekt emas
b.status = 'done'
console.log(a.status)  // 'done' — ikkalasi bitta obyekt

const c = { ...a }     // yangi obyekt (sayoz nusxa)
c.status = 'todo'
console.log(a.status)  // 'done'

let x = 5
let y = x              // primitiv — qiymat nusxalandi
y = 10
console.log(x)         // 5
```

::: izoh
`const b = a` :: Yangi obyekt yaratilmadi. `a` va `b` — bitta obyektning ikki nomi.
`b.status = 'done'` :: Shu yagona obyekt o‘zgardi, shuning uchun `a.status` ham `'done'`.
`const c = { ...a }` :: Yangi obyekt yaratildi, `a` ning maydonlari unga ko‘chirildi. Endi `c` ni o‘zgartirish `a` ga ta’sir qilmaydi.
`let y = x` :: Son — oddiy qiymat, u to‘liq nusxalandi. `y` ni o‘zgartirsak, `x` 5 ligicha qoladi.
:::

**`undefined` va `null` farqi.** Ikkalasi ham “qiymat yo‘q” degani, lekin sababi boshqa:

| Qiymat | Nimani bildiradi |
|---|---|
| `undefined` | Hali hech narsa berilmagan: qiymatsiz e’lon qilingan o‘zgaruvchi, obyektda yo‘q maydon, `return` yozilmagan funksiya natijasi |
| `null` | Ataylab bo‘sh qoldirilgan: “bu vazifaga hech kim biriktirilmagan” — `assigneeId: null` |

::: why Nega bu Vue uchun muhim
Vue’da ota komponent bolasiga obyekt bersa, bola o‘sha obyektning o‘zini oladi, nusxasini emas. Uni o‘zgartirsangiz, otaning ma’lumoti ham o‘zgaradi. Umumiy ombordan (Pinia store) olingan massivda ham shunday. “Nega boshqa joyda ham o‘zgarib ketdi?” degan xatolarning sababi shu.
:::

::: api typeof x
Qiymatning turini matn qilib aytadi. Tashqaridan kelgan, turi noma’lum qiymatni ishlatishdan oldin tekshirish uchun kerak.

**Qaytaradi:** `'string'`, `'number'`, `'boolean'`, `'undefined'`, `'object'`, `'function'`, `'bigint'`, `'symbol'`.

```js
typeof 'a'            // 'string'
typeof 42             // 'number'
typeof NaN            // 'number'   — NaN ham son turi
typeof undefined      // 'undefined'
typeof null           // 'object'   — tilning tarixiy xatosi
typeof []             // 'object'   — massiv ham obyekt
typeof (() => {})     // 'function'
```

**Qachon:** `typeof value === 'string'`, `typeof cb === 'function'` kabi primitiv va funksiya tekshiruvlari.

**Tipik xato:** `null` va massivni `typeof` bilan tekshirish. Ikkalasiga ham `'object'` degan javob keladi va farqi bilinmaydi. `null` uchun `x === null`, massiv uchun `Array.isArray(x)` yozing. Oddiy obyekt kerak bo‘lsa: `x !== null && typeof x === 'object'`.
:::

::: api a === b · a !== b
Ikki qiymat tengligini tekshiradi. Turi ham, qiymati ham bir xil bo‘lsa — `true`. Obyektlarda ichidagi ma’lumotni emas, **aynan bitta obyekt** ekanini solishtiradi.

```js
1 === 1                 // true
'1' === 1               // false — turlar har xil
'1' == 1                // true  — == turlarni o‘zgartirib taqqoslaydi (ishlatmang)
{ id: 1 } === { id: 1 } // false — ikki xil obyekt
const t = tasks[0]
t === tasks[0]          // true  — bitta havola
NaN === NaN             // false — NaN hech narsaga teng emas; Number.isNaN(x) ishlating
```

**Qachon:** har doim. Yagona istisno: `x == null` — `null` va `undefined` ni birga tekshirishning qisqa yozuvi.

**Tipik xato:** ichidagi ma’lumoti bir xil ikki obyektni `===` bilan solishtirish. Natija doim `false`, chunki ular xotirada ikki alohida obyekt. Maydonlarini yoki `id` sini solishtiring.
:::

### Truthy va falsy

**Nima bu.** `if (x)` da `x` `true` yoki `false` bo‘lishi shart emas. JavaScript istalgan qiymatni “ha” yoki “yo‘q” deb baholaydi. “Yo‘q” deb baholanadiganlari (**falsy**) atigi 8 ta: `false`, `0`, `-0`, `0n`, `''` (bo‘sh matn), `null`, `undefined`, `NaN`. Qolgan hammasi “ha” (**truthy**), hatto `'0'`, bo‘sh massiv `[]` va bo‘sh obyekt `{}` ham.

```js
if (tasks.length) render()      // bo‘sh massiv uzunligi 0 — falsy
if ([]) console.log('ha')       // 'ha' — bo‘sh massivning o‘zi truthy!
!!'matn'                        // true — qiymatni boolean’ga aylantirish
Boolean(0)                      // false
```

::: api a || b · a && b · !a
**`a || b`** — “`a` bo‘lsa `a`, bo‘lmasa `b`”. **`a && b`** — “`a` bo‘lsa, `b` ni ol”. **`!a`** — teskarisi: “ha” ni “yo‘q” ga aylantiradi.

**Qaytaradi:** `||` va `&&` `true`/`false` emas, ikki qiymatdan **birining o‘zini** qaytaradi. Shuning uchun ular zaxira qiymat berishda ishlatiladi.

```js
const name = user.nickname || user.email      // nickname bo‘sh bo‘lsa email
isAdmin && showAdminPanel()                   // isAdmin truthy bo‘lsa chaqiradi
const label = task.dueDate && formatDate(task.dueDate)   // sana bo‘lmasa — null/undefined
```

**Qachon:** `||` — bo‘sh satr ham “yo‘q” deb hisoblanishi kerak bo‘lsa. `&&` — shartli chaqiruv yoki qiymat.

**Tipik xato:** zaxira qiymatni son uchun `||` bilan berish. `count || 10` da `count` nol bo‘lsa ham 10 chiqadi, chunki `||` nolni “yo‘q” deb hisoblaydi. Son va matnda `??` yozing: `count ?? 10`.
:::

::: api a ?? b ¦ ES2020
“`a` bor bo‘lsa — `a`, yo‘q bo‘lsa — `b`”. `||` dan farqi: faqat `null` va `undefined` ni “yo‘q” deb hisoblaydi. `0`, `''` va `false` esa haqiqiy qiymat bo‘lib qoladi.

```js
const limit = query.limit ?? 20       // limit = 0 bo‘lsa → 0 (|| bo‘lganda 20 bo‘lardi)
const title = task.title ?? 'Nomsiz'  // '' bo‘lsa → '' (bo‘sh satr saqlanadi)

settings.pageSize ??= 20              // ??= : faqat null/undefined bo‘lsa qiymat beradi
cache[key] ||= compute()              // ||= : falsy bo‘lsa beradi
```

**Qachon:** API va formadan kelgan qiymatlarga default berish — deyarli har doim `||` dan to‘g‘riroq.

**Tipik xato:** `??` ni `||` yoki `&&` bilan qavssiz yozish: `a || b ?? c` xato beradi, chunki qaysi biri birinchi bajarilishi noaniq. Qavs qo‘ying: `(a || b) ?? c`.
:::

::: api obj?.prop · obj?.[key] · fn?.() ¦ ES2020
“Agar bor bo‘lsa, davom et”. Nuqtadan chapdagi qiymat `null` yoki `undefined` bo‘lsa, xato chiqmaydi, `undefined` qaytadi va qolgani tekshirilmaydi.

```js
const city = user?.address?.city        // address yo‘q → undefined (TypeError emas)
const first = tasks?.[0]?.title         // massiv elementi
props.onSave?.(task)                    // funksiya berilgan bo‘lsa chaqiradi
const n = res.data?.items.length ?? 0   // ?. va ?? — doimiy juftlik
```

**Qachon:** ixtiyoriy ma’lumot (API’dagi nullable maydonlar, ixtiyoriy callback’lar).

**Qachon emas:** qiymat albatta bo‘lishi kerak bo‘lgan joyda. `?.` xatoni yashirib qo‘yadi: `undefined` jim o‘tib ketadi va muammo butunlay boshqa joyda chiqadi. Majburiy ma’lumotni kelgan joyidayoq tekshiring (3-bobdagi Zod).

**Tipik xato:** chap tomonga qiymat berish: `user?.name = 'Ali'` — sintaksis xatosi.
:::

### Sonlar

JavaScript’da butun son ham, kasr son ham bitta tur — `number`. Butun sonlar 9 007 199 254 740 991 gacha aniq saqlanadi, kasrlarda esa juda kichik xato bo‘ladi: `0.1 + 0.2` natijasi `0.30000000000000004` (sababi — [Poydevor, 4-bob](#t0-bob-4)).

::: api Number(x) · parseInt(s, 10) · parseFloat(s)
Matnni songa aylantiradi. `Number` butun matn son bo‘lishini talab qiladi. `parseInt` va `parseFloat` esa boshidagi sonni o‘qiydi, qolganini tashlab yuboradi: `'12px'` → 12.

**Qaytaradi:** son. O‘girib bo‘lmasa — `NaN` (Not a Number, “son emas”).

```js
Number('42')          // 42
Number('12px')        // NaN — butun satr son emas
Number('')            // 0   — e’tibor bering!
Number(null)          // 0
parseInt('12px', 10)  // 12
parseInt('08', 10)    // 8   — 10-sanoq tizimi doim ko‘rsating
parseFloat('3.5 soat')// 3.5
+'42'                 // 42 — unary plyus, Number() bilan bir xil
```

**Qachon:** `Number` — forma va URL parametrlari (`Number(route.query.page) || 1`). `parseInt` — CSS qiymatlari kabi birlik bilan kelgan satrlar.

**Tipik xato:** natijani tekshirmaslik. Matnni songa aylantirib bo‘lmasa, xato chiqmaydi, `NaN` (“son emas”) qaytadi va keyingi hamma hisob ham `NaN` bo‘ladi. `Number.isNaN(n)` bilan tekshiring. Eski `isNaN('abc')` ni ishlatmang: u avval matnni songa aylantirib, chalg‘itadi.
:::

::: api Number.isInteger(n) · Number.isFinite(n) · Number.isNaN(n)
Qiymat haqiqatan son ekanini tekshiradi: `isInteger` — butun sonmi, `isFinite` — oddiy (cheksiz emas) sonmi, `isNaN` — `NaN` mi. Matnni songa aylantirib ko‘rmaydi, shuning uchun `'5'` uchun `false`.

```js
Number.isInteger(5)       // true
Number.isInteger(5.5)     // false
Number.isFinite(1 / 0)    // false — Infinity
Number.isFinite('5')      // false — satr son emas
Number.isNaN(Number('x')) // true
```

**Qachon:** forma va query validatsiyasi: `Number.isInteger(page) && page > 0`.
:::

::: api n.toFixed(raqamlar)
Sonni berilgan kasr xonasigacha yaxlitlab, **satr** qaytaradi.

```js
(3.14159).toFixed(2)   // '3.14'
(2).toFixed(2)         // '2.00'
(1.005).toFixed(2)     // '1.00' — 1.005 aslida 1.00499… ko‘rinishida saqlanadi
```

**Qachon:** foiz, o‘lcham kabi oddiy ko‘rsatish. Pul va lokal formatlash uchun — `Intl.NumberFormat` (pastda).

**Tipik xato:** natijani son deb o‘ylash. `toFixed` **matn** qaytaradi, shuning uchun `x.toFixed(2) + 1` qo‘shmaydi, yoniga yozib qo‘yadi: `'3.141'`. Hisobni davom ettirish kerak bo‘lsa: `Number(x.toFixed(2))`.
:::

::: api Math.round · Math.floor · Math.ceil · Math.trunc · Math.min · Math.max · Math.abs
Eng ko‘p ishlatiladigan matematik funksiyalar.

```js
Math.round(2.5)        // 3   — eng yaqin butun
Math.floor(2.9)        // 2   — pastga
Math.ceil(2.1)         // 3   — yuqoriga (sahifalar soni: Math.ceil(total / perPage))
Math.trunc(-2.9)       // -2  — kasr qismini tashlash
Math.max(3, 9, 4)      // 9
Math.max(...[3, 9, 4]) // 9   — massiv uchun spread
Math.max()             // -Infinity — bo‘sh massivda ehtiyot bo‘ling
Math.min(Math.max(value, 0), 100)   // qiymatni 0..100 oralig‘ida ushlash (clamp)
Math.abs(-7)           // 7
```

**Tipik xato:** juda katta massivni `...` bilan berish: `Math.max(...arr)`. Har element alohida argument bo‘ladi va 100 000 tadan oshsa, xotira to‘lib, xato chiqadi. Bunda `reduce` ishlating.
:::

::: api Math.random()
`0` (shu jumladan) va `1` (bundan tashqari) orasida tasodifiy son.

```js
Math.floor(Math.random() * 6) + 1     // 1..6 butun son
items[Math.floor(Math.random() * items.length)]   // tasodifiy element
```

**Qachon:** UI effektlari, test ma’lumotlari, retry’dagi jitter.

**Qachon emas:** token, parol, id, kod — **xavfsiz emas**. Buning uchun `crypto.randomUUID()` yoki `crypto.getRandomValues()`.
:::

::: tip Pul hisoblash
`0.1 + 0.2 === 0.3` → `false` (`0.30000000000000004`). Summalarni eng kichik birlikda (tiyin) **butun son** sifatida saqlang va hisoblang, faqat ko‘rsatishda formatlang. Serverdan kelgan juda katta id’larni JSON’da string sifatida oling — `JSON.parse` ularni yaxlitlab yuboradi.
:::

::: rare
`BigInt` (`10n`) — `MAX_SAFE_INTEGER` dan katta butun sonlar; frontendda kam kerak. Bitli operatorlar (`&`, `|`, `<<`). `Math.pow` — o‘rniga `**`. `Number.EPSILON`, `toPrecision`, `toString(2)`. [MDN: Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number)
:::

## Funksiyalar, `this` va closure

**Nima bu.** Funksiya — nom berilgan kod bo‘lagi. Bir marta yozasiz, keyin nomi bilan istalgancha chaqirasiz. Unga qiymat beriladi (**parametr**), u ish bajarib, natija qaytaradi (`return`). Boshqa funksiyaga argument qilib beriladigan funksiya **callback** deyiladi: `setTimeout(callback, 1000)` — “bir soniyadan keyin shuni chaqir”.

### E’lon qilish usullari

| Turi | Yozilishi | E’londan oldin chaqirsa bo‘ladimi | O‘zining `this` i | Qachon |
|---|---|---|---|---|
| Declaration | `function save() {}` | ha | bor | Fayldagi asosiy yordamchi funksiyalar |
| Expression | `const save = function () {}` | yo‘q | bor | Kam uchraydi |
| Arrow | `const save = () => {}` | yo‘q | yo‘q, tashqaridan oladi | Callback va qisqa funksiyalar |

::: api (param) => ifoda · (param) => { … }
Funksiyaning qisqa yozuvi (strelkali funksiya). Strelkadan keyin bitta ifoda bo‘lsa, uning natijasi o‘zi qaytariladi. Jingalak qavs ochilsa, `return` yozish kerak.

```js
const double = n => n * 2                    // bitta parametr — qavssiz
const add = (a, b) => a + b
const toItem = t => ({ id: t.id, label: t.title })   // obyekt qaytarish — qavs ichida!
const log = () => { console.log('ok') }      // return yo‘q → undefined

tasks.filter(t => t.status === 'todo').map(t => t.title)
```

**Oddiy funksiyadan farqi:** o‘zining `this` i yo‘q, uni tashqaridagi koddan oladi. `new` bilan chaqirib bo‘lmaydi.

**Qachon:** callback’lar (`map`, `filter`, `then`, `setTimeout`), composables ichidagi funksiyalar.

**Tipik xato:** obyekt qaytarmoqchi bo‘lib `t => { id: t.id }` deb yozish. Jingalak qavs bu yerda obyekt emas, funksiya tanasi deb tushuniladi va natija `undefined` chiqadi. Obyektni oddiy qavsga oling: `t => ({ id: t.id })`.
:::

::: api function f(a = 1, { x, y } = {}, ...rest)
Parametrlarda uch imkoniyat bor. **Default qiymat** (`a = 1`) — berilmasa, shu ishlatiladi. **Destructuring** (`{ x, y }`) — obyekt berilsa, maydonlarini darhol alohida nomlarga ajratadi. **Rest** (`...rest`) — qolgan hamma argumentni massivga yig‘adi.

```js
function createTask(title, { priority = 2, status = 'todo' } = {}) {
  return { id: crypto.randomUUID(), title, priority, status }
}
createTask('Dizayn')                      // priority: 2, status: 'todo'
createTask('API', { priority: 1 })        // priority: 1, status: 'todo'

function sum(...nums) {                   // rest: qolgan argumentlar massivga
  return nums.reduce((s, n) => s + n, 0)
}
sum(1, 2, 3)                              // 6
sum(...[4, 5])                            // 9 — spread: massivni argumentlarga yoyish
```

**Qachon:** 2–3 dan ortiq ixtiyoriy parametr bo‘lsa — **options obyekti** (`{ priority, status }`): chaqiruvda nima nimaligi ko‘rinadi va tartib muhim emas.

**Tipik xato:** destructuring parametrga default `= {}` bermaslik: `createTask('x')` → `TypeError: Cannot destructure property 'priority' of 'undefined'`.
:::

### `this` qanday aniqlanadi

**Nima bu.** `this` — funksiya ichida “hozir qaysi obyekt bilan ishlayapman” degan so‘z. Uning qiymati funksiya **qayerda yozilganiga emas, qanday chaqirilganiga** bog‘liq. `task.save()` deb chaqirilsa, `this` — `task`. Strelkali funksiya bundan mustasno: u `this` ni o‘zi yozilgan joydan oladi.

| Chaqiruv | `this` | Misol |
|---|---|---|
| Metod sifatida | nuqtadan oldingi obyekt | `task.save()` → `task` |
| Oddiy funksiya | `undefined` (strict/ESM) | `save()` |
| `call/apply/bind` | berilgan obyekt | `save.call(task)` |
| `new` bilan | yangi obyekt | `new Task()` |
| Arrow funksiya | tashqi scope’dagi `this` | klass metodi ichidagi callback |
| DOM hodisasi (oddiy funksiya) | hodisa elementi | `btn.addEventListener('click', function () { this })` |

```js
const timer = {
  seconds: 0,
  start() {
    setInterval(function () { this.seconds++ }, 1000)   // ✗ this = undefined
    setInterval(() => { this.seconds++ }, 1000)         // ✓ arrow tashqi this’ni oladi
  },
}
const start = timer.start
start()                                                  // ✗ metod “uzilib” qoldi, this yo‘q
```

::: izoh
`setInterval(function () { this.seconds++ }, 1000)` :: Oddiy funksiyani `setInterval` chaqiradi, `timer` emas. Shuning uchun `this` bo‘sh va xato chiqadi.
`setInterval(() => { this.seconds++ }, 1000)` :: Strelkali funksiya `this` ni `start()` dan oladi, u yerda `this` — `timer`. Hisob ishlaydi.
`const start = timer.start` :: Metod obyektdan ajratib olindi. Endi `start()` deb chaqirilsa, qaysi obyektniki ekani noma’lum — `this` yo‘q.
:::

::: api fn.bind(thisArg, ...args)
Funksiyaning `this` i oldindan biriktirilgan **yangi nusxasini** qaytaradi. Uni keyin kim chaqirsa ham `this` o‘zgarmaydi.

```js
const save = api.save.bind(api)          // metodni boshqa joyga uzatishdan oldin
button.addEventListener('click', save)   // ichida this === api

const logError = console.log.bind(console, '[xato]')
logError('timeout')                      // [xato] timeout
```

**Qachon:** klass metodini callback sifatida uzatish (event listener, `setTimeout`). Ko‘pincha arrow funksiya bilan almashtirish soddaroq: `() => api.save()`.

**Tipik xato:** qo‘shishda ham, olib tashlashda ham `.bind(...)` yozish. Har `bind` **yangi** funksiya yaratadi, `removeEventListener` esa aynan o‘shasini qidiradi, topmaydi va tinglovchi qolib ketadi. Bog‘langan funksiyani bitta o‘zgaruvchida saqlang va ikkala joyda shuni bering.
:::

### Closure

**Nima bu.** Closure — funksiya o‘zi yaratilgan joydagi o‘zgaruvchilarni “eslab qolishi”. Tashqi funksiya allaqachon tugagan bo‘lsa ham, ichkaridagisi uning o‘zgaruvchilaridan foydalanaveradi.

**Nega kerak.** Shu yo‘l bilan tashqaridan ko‘rinmaydigan, faqat bitta funksiya o‘zgartira oladigan qiymat yasaladi. Vue’dagi `useCounter()` kabi funksiyalar ham shunga tayanadi.

::: sim closure | Muhit funksiya bilan birga yashaydi. “var tuzog‘i” ni ham sinang.
:::

```js
function createCounter(start = 0) {
  let count = start                // tashqaridan ko‘rinmaydi
  return {
    inc: () => ++count,
    get: () => count,
  }
}
const c = createCounter(10)
c.inc(); c.inc()
c.get()        // 12
c.count        // undefined — maxfiy holat

const c2 = createCounter()   // har chaqiruv — o‘z alohida count’i
c2.get()       // 0
```

::: izoh
`let count = start` :: Hisoblagich qiymati. Funksiya tashqarisidan unga murojaat qilib bo‘lmaydi: `c.count` — `undefined`.
`inc: () => ++count` :: Qaytarilgan funksiya `count` ni eslab qoladi va bittaga oshiradi.
`c.inc(); c.inc()` :: Ikki marta chaqirildi: 10 → 11 → 12.
`const c2 = createCounter()` :: Har chaqiruv o‘zining alohida `count` ini yaratadi. `c` va `c2` bir-biriga ta’sir qilmaydi.
:::

```js [bad: klassik tuzoq — var bilan sikl]
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i))   // 3 3 3
```

```js [good: let har iteratsiyada yangi bog‘lanish yaratadi]
for (let i = 0; i < 3; i++) setTimeout(() => console.log(i))   // 0 1 2
```

::: warn Closure va xotira
Closure ushlab turgan katta obyekt (masalan, butun ro‘yxat) funksiya tirik ekan, xotiradan o‘chmaydi. Global event listener yoki `setInterval` ichidagi closure’ni komponent yo‘q qilinganda tozalang (`removeEventListener`, `clearInterval`) — 4-bobda `onUnmounted` bilan.
:::

::: rare
`arguments` obyekti (o‘rniga `...rest`), `fn.call` / `fn.apply` (o‘rniga arrow yoki spread), generator funksiyalar (`function*`, `yield`) — ilova kodida kam; kutubxonalarda uchraydi. IIFE (`(() => { … })()`) — modullar paydo bo‘lgach deyarli kerak emas. [MDN: Functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions)
:::

## Obyektlar bilan ishlash

**Nima bu.** Obyekt — bir narsaga tegishli ma’lumotlarni nomlari bilan birga saqlash: vazifaning nomi, holati, egasi. Har maydonda **kalit** (nomi) va **qiymat** bor. Serverdan keladigan ma’lumotning deyarli hammasi obyekt ko‘rinishida.

```js
const field = 'priority'
const task = {
  id: 't_1',
  title,                         // shorthand: title: title
  [field]: 1,                    // hisoblangan kalit → priority: 1
  'due-date': null,              // tire bor kalit — qo‘shtirnoqda
  isDone() { return this.status === 'done' },   // metod
}
task.title                       // nuqta bilan o‘qish
task['due-date']                 // kvadrat qavs: maxsus belgili yoki o‘zgaruvchidagi kalit
task[field]                      // 1
task.missing                     // undefined — xato emas
delete task['due-date']          // xususiyatni o‘chirish
```

::: api const { a, b: nom = default, ...rest } = obj ¦ ES2015
**Destructuring** — obyekt maydonlarini bitta qatorda alohida o‘zgaruvchilarga ajratib olish. `const title = task.title` o‘rniga `const { title } = task`. Yo‘l-yo‘lakay nomini o‘zgartirish va zaxira qiymat berish ham mumkin.

```js
const task = { id: 't_1', title: 'Dizayn', status: 'todo', assignee: null }

const { title, status } = task                    // title = 'Dizayn', status = 'todo'
const { assignee: owner = 'belgilanmagan' } = task
// owner = null  — default faqat undefined bo‘lganda ishlaydi, null’da emas!
const { id, ...fields } = task                    // fields = { title, status, assignee }
const { project: { name } = {} } = task           // ichma-ich; project yo‘q bo‘lsa xato bermaydi

const [first, second, ...others] = ['a', 'b', 'c', 'd']   // massivda — tartib bo‘yicha
const [, , third] = ['a', 'b', 'c']                        // o‘tkazib yuborish
```

**Qachon:** funksiya parametrlari, API javobidan kerakli maydonlarni olish, `const [a, b] = await Promise.all(...)`.

**Tipik xato:** standart qiymat `null` bo‘lganda ham ishlaydi deb o‘ylash. U faqat maydon yo‘q bo‘lganda (`undefined`) qo‘yiladi, `null` esa “bor, lekin bo‘sh” deb o‘tib ketadi. Bunday joyda `?? 'default'` yozing. Vue’da yana bir tuzoq: `reactive` obyektni bo‘laklab olsangiz, ekran yangilanmay qoladi (4-bob, `toRefs`).
:::

::: api { ...obj, kalit: qiymat } ¦ ES2018
**Object spread** — uch nuqta obyektning hamma maydonini yangi obyektga ko‘chiradi. Bir xil nomli maydon ikki marta kelsa, keyin yozilgani qoladi. Nusxa **yuzaki**: ichidagi obyekt va massivlar ko‘chirilmaydi, ikkalasida umumiy bo‘lib qoladi.

```js
const updated = { ...task, status: 'done', updatedAt: Date.now() }   // task o‘zgarmaydi
const withDefaults = { pageSize: 20, sort: 'createdAt', ...userPrefs } // foydalanuvchi qiymati ustun
const merged = { ...a, ...b }                                          // b ning kalitlari ustun

const copy = { ...task }
copy.labels.push('urgent')      // ✗ task.labels ham o‘zgaradi — massiv umumiy
```

**Qachon:** obyektni o‘zgartirmasdan yangilangan nusxa yaratish (immutable update), default sozlamalarni birlashtirish.

**Tipik xato:** spread’ni chuqur nusxa deb o‘ylash. Ichki massiv yoki obyektni ham yangilash kerak: `{ ...task, labels: [...task.labels, 'urgent'] }` yoki `structuredClone`.
:::

::: api Object.keys(obj) · Object.values(obj) · Object.entries(obj)
Obyektni massivga aylantiradi, shunda uni sikl yoki `map` bilan aylanib chiqish mumkin bo‘ladi. `keys` — faqat nomlar, `values` — faqat qiymatlar, `entries` — `[nom, qiymat]` juftliklari.

```js
const counts = { todo: 4, in_progress: 2, done: 7 }
Object.keys(counts)      // ['todo', 'in_progress', 'done']
Object.values(counts)    // [4, 2, 7]
Object.entries(counts)   // [['todo', 4], ['in_progress', 2], ['done', 7]]

const total = Object.values(counts).reduce((s, n) => s + n, 0)   // 13
for (const [status, n] of Object.entries(counts)) {
  console.log(`${status}: ${n}`)
}
Object.keys(obj).length === 0    // obyekt bo‘shmi
```

**Qachon:** obyekt ustida aylanish, statistikani jadvalga aylantirish, bo‘shligini tekshirish.

**Tipik xato:** kalitlar yozilgan tartibda keladi deb ishonish. Songa o‘xshagan kalitlar (`'2'`, `'10'`) doim birinchi va o‘sish tartibida chiqadi. Tartib muhim bo‘lsa, massiv yoki `Map` ishlating.
:::

::: api Object.fromEntries(juftliklar) ¦ ES2019
`Object.entries` ning teskarisi: `[nom, qiymat]` juftliklari ro‘yxatidan obyekt yasaydi. Odatda uchtasi birga ishlatiladi: obyekt → juftliklar → keraksizini olib tashlash → yana obyekt.

```js
const filters = { status: 'todo', q: '', assignee: null }
// Bo‘sh filtrlarni olib tashlash:
const clean = Object.fromEntries(
  Object.entries(filters).filter(([, v]) => v !== '' && v != null)
)                                                    // { status: 'todo' }

const byId = Object.fromEntries(tasks.map(t => [t.id, t]))   // { t_1: {...}, t_2: {...} }
Object.fromEntries(new URLSearchParams('page=2&q=api'))      // { page: '2', q: 'api' }
```

**Qachon:** obyektni `entries` → `filter`/`map` → `fromEntries` orqali o‘zgartirish; query string yoki `Map` ni oddiy obyektga aylantirish.
:::

::: api Object.hasOwn(obj, kalit) · kalit in obj ¦ ES2022
Obyektda shunday maydon bormi, tekshiradi (qiymati `undefined` bo‘lsa ham). `Object.hasOwn` faqat obyektning o‘ziga qaraydi, `in` esa meros olingan maydonlarni ham hisobga oladi.

```js
const patch = { title: 'Yangi', dueDate: undefined }
Object.hasOwn(patch, 'dueDate')   // true  — kalit bor (qiymati undefined bo‘lsa ham)
patch.dueDate !== undefined       // false — farqni ko‘rmaydi
'toString' in patch               // true  — prototipdan meros
Object.hasOwn(patch, 'toString')  // false
```

**Qachon:** PATCH so‘rovlarida “maydon yuborilmagan” va “maydon bo‘shatildi” farqini aniqlash; tashqaridan kelgan obyektni tekshirish.

**Tipik xato:** eski `obj.hasOwnProperty(k)` usuli. Ba’zi obyektlarda bu metodning o‘zi yo‘q, JSON’da esa xuddi shu nomli maydon kelib qolishi mumkin: ikkalasida ham kod buziladi. `Object.hasOwn(obj, k)` har doim ishlaydi.
:::

::: api structuredClone(qiymat) ¦ Baseline 2022
Qiymatning **to‘liq** (chuqur) nusxasini yaratadi: ichidagi obyekt, massiv, sana, `Map` va `Set` ham yangidan yaratiladi. Nusxani o‘zgartirsangiz, asliga umuman ta’sir qilmaydi.

**Qaytaradi:** mustaqil nusxa. Funksiya, DOM element yoki klass metodlari bo‘lsa — `DataCloneError`; klass prototipi yo‘qoladi (oddiy obyekt bo‘ladi).

```js
const draft = structuredClone(task)        // forma uchun mustaqil qoralama
draft.labels.push('urgent')                // task.labels o‘zgarmaydi
structuredClone({ d: new Date(), m: new Map([[1, 'a']]) })   // Date va Map saqlanadi
```

| Usul | Chuqurligi | Nimani yo‘qotadi |
|---|---|---|
| `{ ...obj }`, `[...arr]` | sayoz (1 daraja) | ichki obyektlar umumiy qoladi |
| `structuredClone(obj)` | chuqur | funksiyalar, DOM, klass prototipi |
| `JSON.parse(JSON.stringify(obj))` | chuqur | `Date` → satr, `undefined`, `Map`, `Set` — ishlatmang |

**Qachon:** forma qoralamasi (“Bekor qilish” tugmasi bilan), undo tarixi, test ma’lumotlari.

**Tipik xato:** Vue’dagi reaktiv obyektni to‘g‘ridan-to‘g‘ri berish. U oddiy obyekt emas, maxsus o‘ram (Proxy), nusxa olishda `DataCloneError` chiqishi mumkin. Avval o‘ramdan chiqaring: `structuredClone(toRaw(state))` (4-bob).
:::

::: api JSON.stringify(qiymat, null, bo‘shliq) · JSON.parse(satr)
**JSON** — ma’lumotni matn qilib yozish usuli: `{"id":1}`. Tarmoqdan va `localStorage` ga faqat matn o‘tadi, shuning uchun `stringify` obyektni matnga, `parse` matnni obyektga aylantiradi.

```js
JSON.stringify({ id: 1, tags: ['ui'] })          // '{"id":1,"tags":["ui"]}'
JSON.stringify(task, null, 2)                    // chiroyli formatlangan (log, debug)
JSON.stringify({ d: new Date(0), u: undefined, f() {} })
// '{"d":"1970-01-01T00:00:00.000Z"}' — Date satrga aylanadi, undefined va funksiya tushib qoladi

JSON.parse('{"id":1}')                           // { id: 1 }
JSON.parse('noto‘g‘ri')                          // SyntaxError — try/catch kerak
```

**Qachon:** `localStorage.setItem('prefs', JSON.stringify(prefs))`, `fetch` body’si (`body: JSON.stringify(data)`).

**Tipik xatolar:**

- `JSON.parse` ni `try/catch` siz chaqirish. Saqlangan matn buzilgan bo‘lsa, xato butun ilovani to‘xtatadi.
- O‘qilgan ma’lumotga ishonish. U tashqaridan kelgan, maydonlari boshqacha bo‘lishi mumkin. Sxema bilan tekshiring (Zod, 3-bob).
:::

::: api Object.freeze(obj)
Obyektni “muzlatadi”: maydon qo‘shib, o‘chirib yoki o‘zgartirib bo‘lmaydi. Faqat birinchi qavatga ta’sir qiladi, ichidagi obyektlar o‘zgaraveradi.

```js
const STATUSES = Object.freeze(['todo', 'in_progress', 'done'])
STATUSES.push('x')        // TypeError
const cfg = Object.freeze({ api: { url: '/api' } })
cfg.api.url = '/v2'       // ✓ ishlaydi — ichki obyekt muzlamagan
```

**Qachon:** konstantalar va konfiguratsiya. Vue’da katta, o‘zgarmaydigan ma’lumotni reaktivlikdan chiqarish uchun ham ishlatiladi (`markRaw` bilan birga, 4-bob). TypeScript’da ko‘pincha `as const` yetarli.
:::

::: rare
`Object.assign(target, …)` — spread’ning eski shakli; mavjud obyektni joyida o‘zgartirish kerak bo‘lganda. `Object.defineProperty`, `getOwnPropertyNames`, `Object.seal`, `Object.create`, getter/setter’larni qo‘lda belgilash, `Symbol` kalitlar, `Proxy` va `Reflect` (Vue ichida ishlatiladi — 4-bob) — ilova kodida kam. [MDN: Object](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object)
:::

## Massivlar

**Nima bu.** Massiv — tartib bilan turgan ro‘yxat. Frontend ishining katta qismi shu: serverdan kelgan ro‘yxatdan keraklisini tanlash, tartiblash, guruhlash va ekranga chiqarish. Quyidagi misollarning hammasi shu to‘rtta vazifa ustida:

```js
const tasks = [
  { id: 't1', title: 'Dizayn',  status: 'done',        priority: 2, estimate: 3, assigneeId: 'u1', labels: ['ui'] },
  { id: 't2', title: 'API',     status: 'in_progress', priority: 1, estimate: 5, assigneeId: 'u2', labels: ['api'] },
  { id: 't3', title: 'Testlar', status: 'todo',        priority: 3, estimate: 2, assigneeId: null, labels: [] },
  { id: 't4', title: 'Deploy',  status: 'todo',        priority: 1, estimate: 1, assigneeId: 'u1', labels: ['ops', 'api'] },
]
```

**Avval bir narsani bilib oling: metod massivning o‘zini o‘zgartiradimi yoki yangisini qaytaradimi?** Ota komponentdan yoki umumiy ombordan olingan massivni bilmasdan o‘zgartirib qo‘yish — Vue’dagi eng ko‘p uchraydigan xatolardan biri.

| Aslini o‘zgartirmaydi, yangisini qaytaradi | Aslining o‘zini o‘zgartiradi |
|---|---|
| `map`, `filter`, `reduce`, `find`, `some`, `every`, `includes`, `slice`, `concat`, `flat`, `flatMap`, `join`, `toSorted`, `toReversed`, `toSpliced`, `with`, `at` | `push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`, `fill` |

::: api arr.map((el, i, arr) => yangi)
Har elementni boshqa narsaga aylantiradi va natijalardan **yangi massiv** yasaydi. Elementlar soni o‘zgarmaydi: 4 ta vazifadan 4 ta sarlavha chiqadi.

**Parametrlar:** siz bergan funksiya har element uchun chaqiriladi va uchta narsa oladi: `(element, tartib raqami, massivning o‘zi)`. **Qaytaradi:** yangi massiv.

```js
tasks.map(t => t.title)                        // ['Dizayn', 'API', 'Testlar', 'Deploy']
tasks.map(t => ({ ...t, overdue: false }))     // har vazifaga maydon qo‘shish (nusxa)
tasks.map((t, i) => `${i + 1}. ${t.title}`)    // ['1. Dizayn', '2. API', …]
['1', '2', '3'].map(Number)                    // [1, 2, 3]
```

**Qachon:** har elementdan yangi ko‘rinish: API javobini UI modeliga aylantirish, `v-for` uchun tayyorlash.

**Qachon emas:** natija kerak bo‘lmasa (faqat yon ta’sir) — `for...of` yoki `forEach`. Elementlar sonini kamaytirish kerak bo‘lsa — avval `filter`.

**Tipik xato:** `['1', '2', '3'].map(parseInt)` deb yozish. Natija kutilmagan: `[1, NaN, NaN]`. `map` funksiyaga elementdan keyin uning **raqamini** ham beradi, `parseInt` esa uni “sanoq tizimi” deb tushunadi. To‘g‘risi: `map(Number)` yoki `map(s => parseInt(s, 10))`.
:::

::: api arr.filter((el, i) => shart)
Shartga mos kelgan elementlarni qoldiradi, qolganini tashlaydi. Siz bergan funksiya “ha” (truthy) qaytarsa, element qoladi.

**Qaytaradi:** yangi massiv, mos element bo‘lmasa — bo‘sh massiv. Elementlarning o‘zi nusxalanmaydi: ular aslidagi o‘sha obyektlar.

```js
tasks.filter(t => t.status === 'todo')              // t3, t4
tasks.filter(t => t.labels.includes('api'))         // t2, t4
tasks.filter(t => t.id !== removedId)               // elementni “o‘chirish” (immutable)
[0, 'a', '', null, 'b'].filter(Boolean)             // ['a', 'b'] — falsy’larni tozalash
```

**Qachon:** qidiruv, filtrlar, ro‘yxatdan elementni o‘chirish (o‘zgartirmasdan).

**Tipik xatolar:**

- Bitta element kerak bo‘lganda `filter(...)[0]` yozish: butun ro‘yxat bekorga aylanib chiqiladi. `find` birinchisini topgach to‘xtaydi.
- `filter(Boolean)` bo‘sh qiymatlar bilan birga `0` ni ham olib tashlaydi.
:::

::: api arr.find(fn) · arr.findIndex(fn) · arr.findLast(fn)
Shartga mos **birinchi** elementni topadi. `find` elementning o‘zini, `findIndex` uning tartib raqamini qaytaradi. `findLast` va `findLastIndex` oxiridan boshlab qidiradi.

**Qaytaradi:** element yoki `undefined`; indeks yoki `-1`.

```js
tasks.find(t => t.id === 't2')                // { id: 't2', … }
tasks.find(t => t.id === 'yo‘q')              // undefined
tasks.findIndex(t => t.id === 't3')           // 2
tasks.findLast(t => t.status === 'todo')      // t4 — oxirgi mos

const i = tasks.findIndex(t => t.id === id)
if (i !== -1) tasks[i] = { ...tasks[i], status: 'done' }   // topilganini almashtirish
```

**Qachon:** id bo‘yicha bitta elementni topish, joyini bilish.

**Qachon emas:** ko‘p marta id bo‘yicha qidirish (har drag-and-drop’da) — `Map` (pastda) O(1) da topadi.

**Tipik xatolar:**

- `if (tasks.findIndex(...))` deb yozish. Element birinchi o‘rinda bo‘lsa natija `0` — bu “yo‘q” deb tushuniladi, topilmasa `-1` — bu esa “ha”. Hammasi teskari ishlaydi. Har doim solishtiring: `!== -1`.
- `find` natijasini tekshirmaslik: topilmasa `undefined` keladi.
:::

::: api arr.some(fn) · arr.every(fn)
Butun ro‘yxat haqida “ha-yo‘q” savoliga javob beradi. `some` — “kamida bittasi mosmi?”, `every` — “hammasi mosmi?”. Javob aniq bo‘lishi bilan to‘xtaydi, qolganini tekshirmaydi.

```js
tasks.some(t => t.priority === 1)        // true  — shoshilinch vazifa bormi
tasks.every(t => t.status === 'done')    // false — hammasi tugaganmi
[].every(t => false)                     // true  — bo‘sh massiv uchun har doim true!
[].some(t => true)                       // false
```

**Qachon:** tugmani yoqish/o‘chirish (`:disabled="!selected.some(...)"`), validatsiya (“barcha maydonlar to‘ldirilganmi”).

**Tipik xato:** bo‘sh ro‘yxatni hisobga olmaslik. Ro‘yxatda hech narsa bo‘lmasa, `every` baribir `true` qaytaradi va “hamma vazifa bajarildi” degan xabar bekorga chiqadi. Avval borligini tekshiring: `list.length > 0 && list.every(...)`.
:::

::: api arr.includes(qiymat) · arr.indexOf(qiymat) ¦ ES2016
Qiymat ro‘yxatda bormi, tekshiradi. `includes` — `true` yoki `false`, `indexOf` — nechanchi o‘rinda turgani (`-1` — yo‘q). Solishtirish `===` bilan bo‘ladi, shuning uchun obyektlar uchun yaramaydi.

```js
const allowed = ['todo', 'in_progress', 'done']
allowed.includes(route.query.status)     // query qiymatini allowlist bo‘yicha tekshirish
['a', 'b'].indexOf('b')                  // 1
[NaN].includes(NaN)                      // true  (indexOf → -1)
[{ id: 1 }].includes({ id: 1 })          // false — boshqa havola
```

**Qachon:** primitiv qiymatlar ro‘yxati: statuslar, rollar, tanlangan id’lar.

**Qachon emas:** obyektni maydon bo‘yicha qidirish — `some(t => t.id === id)`. Katta ro‘yxatda ko‘p marta tekshirish — `Set.has`.
:::

::: api arr.reduce((acc, el, i) => acc, boshlang‘ich)
Butun massivni **bitta natijaga** yig‘adi: yig‘indi, sanoq, obyekt. Funksiyangiz har elementda hozirgacha yig‘ilgan natijani (`acc`, accumulator) oladi va yangilangan holatini qaytaradi.

**Parametrlar:** `fn(acc, element, tartib raqami)` va boshlang‘ich qiymat — birinchi `acc`. **Qaytaradi:** oxirgi `acc`.

```js
tasks.reduce((sum, t) => sum + t.estimate, 0)
// 0 + 3 = 3 → 3 + 5 = 8 → 8 + 2 = 10 → 10 + 1 = 11   ⇒ 11

// Status bo‘yicha sanash:
tasks.reduce((acc, t) => {
  acc[t.status] = (acc[t.status] ?? 0) + 1
  return acc                                  // har doim acc’ni qaytaring!
}, {})                                        // { done: 1, in_progress: 1, todo: 2 }

// Eng yuqori prioritetli (eng kichik raqam):
tasks.reduce((best, t) => (t.priority < best.priority ? t : best))   // t2
```

**Qachon:** yig‘indi, o‘rtacha, minimum/maksimum, sanash, massivdan obyekt (indeks) yasash.

**Qachon emas:** oddiy guruhlash — `Object.groupBy` aniqroq. Mantiq murakkab va o‘qish qiyin bo‘lsa — `for...of` sikl ko‘pincha tushunarliroq.

**Tipik xatolar:**

- Boshlang‘ich qiymatni bermaslik: massiv bo‘sh bo‘lsa, xato chiqadi.
- Funksiyadan `acc` ni qaytarishni unutish: keyingi qadamda u `undefined` bo‘ladi va hisob buziladi.
:::

::: api arr.toSorted(cmp) · arr.sort(cmp) ¦ ES2023
Massivni tartiblaydi. `toSorted` **yangi** massiv qaytaradi, `sort` esa aslining o‘zini o‘zgartiradi.

**Parametrlar:** ikki elementni solishtiradigan funksiya. U manfiy son qaytarsa, `a` oldin turadi, musbat bo‘lsa — `b`, `0` bo‘lsa — tartibi o‘zgarmaydi. Sonlar uchun qisqasi: `a - b` — o‘sish, `b - a` — kamayish tartibi.

```js
tasks.toSorted((a, b) => a.priority - b.priority)            // o‘sish: 1, 1, 2, 3
tasks.toSorted((a, b) => b.estimate - a.estimate)            // kamayish
tasks.toSorted((a, b) => a.title.localeCompare(b.title, 'uz'))   // alifbo bo‘yicha
tasks.toSorted((a, b) =>
  a.priority - b.priority || a.title.localeCompare(b.title, 'uz'))   // avval prioritet, teng bo‘lsa nom
tasks.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))     // ISO sana: yangilari oldin

[10, 9, 1].sort()            // [1, 10, 9] — komparatorsiz satr sifatida!
```

**Qachon:** `toSorted` — deyarli har doim (computed, props, store ma’lumoti). `sort` — faqat o‘zingiz yaratgan lokal massivni saralashda.

**Tipik xatolar:**

- Sonlarni shunchaki `sort()` bilan saralash. U qiymatlarni matn deb solishtiradi va 10 ni 9 dan oldin qo‘yadi. Solishtirish funksiyasini bering: `sort((a, b) => a - b)`.
- Vue’da `computed` ichida `props.items.sort()` yozish. `sort` asl massivni o‘zgartiradi, ya’ni ota komponentning ma’lumotiga tegadi. `toSorted()` ishlating.
:::

::: api arr.slice(boshi, oxiri)
Massivning bir bo‘lagini **yangi massiv** qilib beradi. `boshi` kiradi, `oxiri` kirmaydi. Manfiy son oxiridan sanaydi: `slice(-2)` — oxirgi ikkitasi.

```js
const arr = ['a', 'b', 'c', 'd', 'e']
arr.slice(1, 3)        // ['b', 'c']
arr.slice(-2)          // ['d', 'e'] — oxirgi ikkitasi
arr.slice()            // sayoz nusxa
tasks.slice(0, 5)      // birinchi 5 ta (preview, “yana ko‘rsatish”)

const page = 2, size = 10
items.slice((page - 1) * size, page * size)   // 2-sahifa elementlari
```

**Qachon:** sahifalash, “eng so‘nggi N ta”, nusxa olish.

**Tipik xato:** `slice` va `splice` ni adashtirish. Nomi o‘xshash, ishi boshqa: `slice` nusxa oladi, `splice` esa asl massivdan kesib oladi.
:::

::: api arr.splice(indeks, o‘chirishSoni, ...qo‘shiladigan) · arr.toSpliced(…)
`splice` massivning o‘rtasidan element **o‘chiradi**, shu joyga yangisini **qo‘shadi** yoki ikkalasini birga bajaradi. Massivning o‘zini o‘zgartiradi va o‘chirilganlarni qaytaradi. `toSpliced` xuddi shuni bajaradi, lekin aslini o‘zgartirmay, yangi massiv beradi.

```js
const cols = ['todo', 'review', 'done']
cols.splice(1, 1)                    // ['review'] qaytaradi; cols = ['todo', 'done']
cols.splice(1, 0, 'in_progress')     // o‘chirmasdan qo‘shish; cols = ['todo', 'in_progress', 'done']

const next = cols.toSpliced(0, 1)    // ['in_progress', 'done'], cols o‘zgarmaydi

// Drag-and-drop: elementni from → to ga ko‘chirish (o‘zgartirmasdan)
function move(list, from, to) {
  const copy = [...list]
  const [item] = copy.splice(from, 1)
  copy.splice(to, 0, item)
  return copy
}
```

**Qachon:** ro‘yxat ichida joylashtirish va ko‘chirish (kanban, sortable ro‘yxat).

**Tipik xato:** `splice` natijasini yangi massiv deb o‘ylash — u **o‘chirilgan** elementlarni qaytaradi.
:::

::: api arr.push(…) · arr.pop() · arr.unshift(…) · arr.shift()
Massiv oxiri yoki boshiga qo‘shish va olish. Hammasi asl massivni o‘zgartiradi.

| Metod | Nima qiladi | Qaytaradi |
|---|---|---|
| `push(a, b)` | oxiriga qo‘shadi | yangi uzunlik |
| `pop()` | oxirgisini oladi | olingan element |
| `unshift(a)` | boshiga qo‘shadi | yangi uzunlik |
| `shift()` | birinchisini oladi | olingan element |

```js
const stack = []
stack.push('a', 'b')     // 2; stack = ['a', 'b']
stack.pop()              // 'b'; stack = ['a']
const queue = ['t1', 't2']
queue.shift()            // 't1' — navbatdan olish
```

**Qachon:** lokal massivni bosqichma-bosqich to‘ldirish (sikl ichida), stek va navbat. Vue’da reaktiv massivga `push` to‘g‘ri ishlaydi.

**Tipik xato:** `const list = props.items; list.push(x)`. Bu nusxa emas, o‘sha massivning ikkinchi nomi, demak ota komponentning ma’lumoti o‘zgaradi. Yangi massiv yasang: `[...items, x]` (oxiriga) yoki `[x, ...items]` (boshiga).
:::

::: api [...a, ...b] · arr.concat(b) · arr.join(ajratgich)
Massivlarni birlashtirish va massivni satrga aylantirish.

```js
const all = [...todo, ...done]               // yangi massiv
const withNew = [newTask, ...tasks]          // boshiga qo‘shish (immutable)
todo.concat(done)                            // spread bilan bir xil
['ui', 'api'].join(', ')                     // 'ui, api'
['2026', '12', '01'].join('-')               // '2026-12-01'
[1, 2, 3].join('')                           // '123'
```

**Qachon:** ro‘yxatlarni birlashtirish, teglarni ko‘rsatish, CSV qatori.
:::

::: api arr.flat(chuqurlik) · arr.flatMap(fn) ¦ ES2019
`flat` ichma-ich massivlarni bitta tekis ro‘yxatga aylantiradi. `flatMap` — har elementdan massiv qaytarib, natijalarni bitta ro‘yxatga birlashtiradi: hamma vazifalarning teglari bitta ro‘yxatda.

```js
[[1, 2], [3], []].flat()                    // [1, 2, 3]
[1, [2, [3]]].flat(Infinity)                // [1, 2, 3]
tasks.flatMap(t => t.labels)                // ['ui', 'api', 'ops', 'api'] — barcha teglar
new Set(tasks.flatMap(t => t.labels))       // takrorlarsiz: Set {'ui', 'api', 'ops'}
tasks.flatMap(t => t.assigneeId ? [t.assigneeId] : [])   // filter + map bitta qadamda
```

**Qachon:** ichma-ich ro‘yxatlar (loyiha → vazifalar → teglar), bitta elementdan 0 yoki bir nechta natija.
:::

::: api arr.at(indeks) · arr.with(indeks, qiymat) · arr.toReversed() ¦ ES2022–2023
`at` — tartib raqami bo‘yicha element, manfiy son oxiridan sanaydi. `with` — bitta elementi almashtirilgan **nusxa**. `toReversed` — teskari tartibdagi nusxa. Uchalasi ham asliga tegmaydi.

```js
tasks.at(0)                  // birinchi
tasks.at(-1)                 // oxirgi (tasks[tasks.length - 1] o‘rniga)
const next = tasks.with(1, { ...tasks[1], status: 'done' })   // 2-element yangilangan nusxa
tasks.toReversed()           // tasks o‘zgarmaydi
```

**Qachon:** o‘zgarmas yangilash (Pinia, `props` dan hisoblangan qiymat), oxirgi elementni olish.
:::

::: api Array.from(iterable, mapFn) · Array.isArray(x)
`Array.from` massivga o‘xshagan narsadan (`Set`, `Map`, sahifadan topilgan elementlar, matn) haqiqiy massiv yasaydi, chunki `map` va `filter` faqat massivda bor. Ikkinchi argument har elementga qo‘llanadi. `Array.isArray` — “bu massivmi?”.

```js
Array.from(new Set(['a', 'a', 'b']))          // ['a', 'b']
Array.from({ length: 5 }, (_, i) => i + 1)    // [1, 2, 3, 4, 5] — sahifa raqamlari
Array.from(document.querySelectorAll('li'))   // NodeList → massiv
Array.from(map.values())                      // Map qiymatlari
new Array(3).fill(0)                          // [0, 0, 0]
Array.isArray([])                             // true
Array.isArray({ length: 0 })                  // false
```

**Qachon:** raqamlar ketma-ketligi, `Set`/`Map`/NodeList bilan massiv metodlarini ishlatish, kiruvchi ma’lumotni tekshirish.

**Tipik xato:** `new Array(3).fill({})`. Uchala o‘rinda ham **bitta** obyekt turadi: birini o‘zgartirsangiz, hammasi o‘zgaradi. Har biri alohida bo‘lsin desangiz: `Array.from({ length: 3 }, () => ({}))`.
:::

::: api Object.groupBy(arr, fn) · Map.groupBy(arr, fn) ¦ ES2024
Elementlarni guruhlarga ajratadi. Siz bergan funksiya har element uchun guruh nomini qaytaradi: `t => t.status`. `Object.groupBy` natijani obyekt, `Map.groupBy` — `Map` qilib beradi.

```js
const byStatus = Object.groupBy(tasks, t => t.status)
// { done: [t1], in_progress: [t2], todo: [t3, t4] }
byStatus.todo?.length                         // 2
byStatus.review                               // undefined — guruh bo‘lmasa kalit ham yo‘q

const byAssignee = Object.groupBy(tasks, t => t.assigneeId ?? 'belgilanmagan')
```

**Qachon:** kanban ustunlari, sana bo‘yicha guruhlangan ro‘yxat, statistikaning asosi.

**Tipik xatolar:**

- Natijada `byStatus.hasOwnProperty(...)` ni chaqirish: bu obyektda u metod yo‘q, xato chiqadi. `Object.hasOwn(byStatus, 'done')` yozing.
- Guruh har doim bor deb o‘ylash. Birorta ham “review” vazifa bo‘lmasa, `byStatus.review` — `undefined`. Zaxira bering: `byStatus.review ?? []`.
:::

::: api for (const el of arr) · arr.forEach(fn)
Elementlarni birma-bir aylanib chiqadi. `for...of` ni `break` bilan to‘xtatish, `continue` bilan o‘tkazib yuborish va ichida `await` ishlatish mumkin. `forEach` ni to‘xtatib bo‘lmaydi va u `await` ni kutmaydi.

```js
for (const t of tasks) {
  if (t.status === 'done') continue
  if (t.priority === 1) { notify(t); break }
}
for (const [i, t] of tasks.entries()) console.log(i, t.title)   // indeks bilan
for (const [id, task] of byId) { … }                            // Map ustida

for (const t of tasks) await save(t)          // ✓ ketma-ket, har biri kutiladi
tasks.forEach(async t => await save(t))       // ✗ hech narsa kutilmaydi
```

**Qachon:** yon ta’sirlar (log, DOM, so‘rovlar), erta to‘xtash, `await` bilan ketma-ket ish.

**Tipik xato:** massivni `for...in` bilan aylanish. U elementlarni emas, ularning raqamlarini, yana matn ko‘rinishida beradi. Massiv uchun — `for...of`.
:::

### Qaysi metodni tanlash

| Maqsad | Metod |
|---|---|
| Har elementdan yangi qiymat | `map` |
| Ba’zilarini qoldirish | `filter` |
| Bitta elementni topish | `find` (id bo‘yicha ko‘p qidirsangiz — `Map`) |
| “Bormi?” savoli | `some` / `includes` |
| “Hammasimi?” savoli | `every` |
| Yig‘indi, min/max, sanash | `reduce` |
| Guruhlash | `Object.groupBy` |
| Saralash | `toSorted` |
| Qism olish / sahifalash | `slice` |
| Ichida joylashtirish yoki ko‘chirish | `toSpliced` yoki nusxa + `splice` |
| Faqat yon ta’sir (log, DOM) | `for...of` yoki `forEach` |
| `await` bilan ketma-ket | `for...of` (`forEach` `await`ni kutmaydi) |

::: rare
`reduceRight`, `lastIndexOf`, `copyWithin`, `Array.of`, `arr.keys()`/`values()`, `fill` (oddiy holatlardan tashqari), typed array’lar (`Uint8Array` — fayl va binar ma’lumot bilan ishlaganda). Iterator helpers (`iter.map().take()`, ES2025) — yangi, hozircha kam ishlatiladi. [MDN: Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)
:::

## Map va Set

**Nima bu.** **`Map`** — kalit bo‘yicha qiymat saqlaydigan lug‘at: `id` beriladi, vazifa darhol topiladi. **`Set`** — takrorlanmaydigan qiymatlar to‘plami: bir xil narsani ikki marta qo‘shsangiz ham bitta bo‘lib qoladi. Ikkalasi ham ro‘yxat qancha uzun bo‘lsa ham bir xil tez ishlaydi.

| | Oddiy obyekt `{}` | `Map` |
|---|---|---|
| Kalit turi | string / symbol | istalgan qiymat (obyekt ham) |
| Tartib | butun songa o‘xshash kalitlar oldin | qo‘shilish tartibida |
| Hajm | `Object.keys(o).length` | `map.size` |
| Tez-tez qo‘shish/o‘chirish | sekinroq | shu uchun mo‘ljallangan |
| JSON | to‘g‘ridan-to‘g‘ri | `Object.fromEntries(map)` orqali |
| Qachon | qayd (record), konfiguratsiya, API ma’lumoti | kesh, indeks, id → obyekt |

::: api new Map(juftliklar) · map.get · set · has · delete · size ¦ ES2015
Kalit–qiymat lug‘ati. Obyektdan farqi: kalit istalgan narsa bo‘lishi mumkin (hatto obyekt), soni `size` da turadi va juda ko‘p element bo‘lganda ham tez topadi.

**Asosiy metodlar:** `set(k, v)` (map’ni qaytaradi — zanjir mumkin), `get(k)` (qiymat yoki `undefined`), `has(k)`, `delete(k)` (`boolean`), `clear()`, `size`.

```js
const byId = new Map(tasks.map(t => [t.id, t]))   // id → vazifa indeksi
byId.get('t2')            // { id: 't2', … }
byId.has('t9')            // false
byId.set('t5', newTask).set('t6', other)
byId.delete('t1')         // true
byId.size                 // 5

for (const [id, task] of byId) console.log(id, task.title)
[...byId.values()]        // qiymatlar massivi
Object.fromEntries(byId)  // oddiy obyektga (JSON uchun)
```

**Qachon:** id bo‘yicha tez-tez qidirish (kanban, normalizatsiya qilingan kesh), obyektni kalit qilish, qo‘shilish tartibi muhim bo‘lgan lug‘at.

**Tipik xatolar:**

- `map[key] = v` deb yozish. Qiymat Map ichiga emas, yonidagi oddiy maydonga tushadi va `map.get(key)` uni topmaydi. Yozish uchun `map.set(key, v)`.
- `Map` ni to‘g‘ridan-to‘g‘ri JSON’ga aylantirish: natija bo‘sh `{}`. Avval obyektga o‘tkazing: `Object.fromEntries(map)`.
:::

::: api new Set(qiymatlar) · set.add · has · delete · size ¦ ES2015
Takrorlanmaydigan qiymatlar to‘plami. “Bu narsa bormi?” (`has`) degan savolga ro‘yxat uzunligidan qat’i nazar darhol javob beradi.

```js
const ids = new Set(['t1', 't2'])
ids.add('t3').add('t1')        // t1 qayta qo‘shilmaydi
ids.has('t2')                  // true
ids.delete('t2')               // true
ids.size                       // 2
[...new Set(['ui', 'api', 'ui'])]            // ['ui', 'api'] — takrorlarni olib tashlash

// Tanlangan qatorlar (checkbox):
const selected = new Set()
function toggle(id) { selected.has(id) ? selected.delete(id) : selected.add(id) }
```

**ES2025 to‘plam amallari:**

```js
const a = new Set([1, 2, 3]), b = new Set([2, 3, 4])
a.union(b)                // Set {1, 2, 3, 4}
a.intersection(b)         // Set {2, 3}
a.difference(b)           // Set {1}
a.isSubsetOf(new Set([1, 2, 3, 4]))   // true
```

**Qachon:** noyob qiymatlar, tanlangan elementlar, “ko‘rilgan” id’lar, katta ro‘yxatda `includes` o‘rniga.

**Tipik xato:** bir xil obyektlar `Set` da bitta bo‘ladi deb kutish. Har obyekt alohida hisoblanadi: `new Set([{id:1}, {id:1}]).size` — 2. `id` bo‘yicha takrorini olib tashlash uchun: `new Map(arr.map(x => [x.id, x])).values()`.
:::

::: rare
`WeakMap` va `WeakSet` — kaliti faqat obyekt, obyekt o‘chsa yozuv ham o‘chadi (DOM elementiga metama’lumot biriktirish, kutubxona ichki keshi). `WeakRef`, `FinalizationRegistry` — juda kam. [MDN: Keyed collections](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Keyed_collections)
:::

## Satrlar

Satr — o‘zgarmas (immutable): barcha metodlar yangi satr qaytaradi, aslini o‘zgartirmaydi.

::: api `matn ${ifoda}` ¦ ES2015
**Template literal** — teskari qo‘shtirnoq ichidagi satr: `${}` bilan qiymat qo‘yish va ko‘p qatorli matn.

```js
const msg = `${user.name}, sizda ${count} ta vazifa bor`
const url = `/api/projects/${projectId}/tasks?page=${page}`
const cls = `badge badge-${task.status}`
const sql = `
  ko‘p qatorli
  matn`
```
<!--try
msg
url
cls
sql
-->

**Tipik xato:** odam yozgan matnni manzilga shundayligicha qo‘yish: `` `/api/tasks?q=${q}` ``. Ichida `&`, `#` yoki bo‘sh joy bo‘lsa, manzil buziladi. `encodeURIComponent(q)` bilan o‘rang yoki `URLSearchParams` ishlating (pastda).
:::

::: api s.trim() · s.trimStart() · s.trimEnd()
Matnning boshi va oxiridagi bo‘sh joylarni olib tashlaydi, o‘rtasidagilariga tegmaydi.

```js
'  Dizayn  '.trim()      // 'Dizayn'
'\n kod \t'.trim()       // 'kod'
if (!title.trim()) error.value = 'Sarlavha bo‘sh'   // faqat bo‘shliqdan iborat kiritishni rad etish
```

**Qachon:** forma qiymatlarini tekshirish va yuborishdan oldin. Vue’da `v-model.trim` shu ishni avtomatik qiladi.
:::

::: api s.includes(x) · s.startsWith(x) · s.endsWith(x)
Matn ichida shu bo‘lak bormi (`includes`), shu bilan boshlanadimi (`startsWith`), shu bilan tugaydimi (`endsWith`). Katta va kichik harfni farqlaydi.

```js
'Login sahifasi'.includes('sahifa')     // true
'Login'.includes('login')               // false — registr farq qiladi
title.toLowerCase().includes(q.toLowerCase())   // registrsiz qidiruv
'task_123'.startsWith('task_')          // true
file.name.endsWith('.pdf')              // fayl turi (faqat UI uchun — xavfsizlik tekshiruvi emas)
```

**Qachon:** oddiy qidiruv va filtrlash, prefiks/suffiks tekshiruvi.
:::

::: api s.slice(boshi, oxiri) · s.at(i) · s.length
`slice` — matnning bir bo‘lagi (qoidasi massivdagidek), `at` — bitta belgi, `length` — uzunligi.

```js
'2026-12-01'.slice(0, 4)     // '2026'
'2026-12-01'.slice(-2)       // '01'
'Dizayn'.at(0)               // 'D'
'Dizayn'.at(-1)              // 'n'

const short = s => (s.length > 40 ? s.slice(0, 39) + '…' : s)   // qisqartirish
```

**Tipik xato:** emoji bor matnda `length` ga ishonish. U ko‘zga ko‘rinadigan belgini emas, xotiradagi bo‘laklarni sanaydi: `'👍'.length` — 2. Belgilar soni muhim bo‘lsa: `[...s].length`, murakkab emojilar uchun `Intl.Segmenter`.
:::

::: api s.split(ajratgich, limit)
Matnni berilgan belgi bo‘yicha bo‘laklarga ajratib, massiv qaytaradi: `'ui,api'` → `['ui', 'api']`.

```js
'ui,api,ops'.split(',')               // ['ui', 'api', 'ops']
'ui, api , ops'.split(',').map(s => s.trim()).filter(Boolean)   // teg kiritish maydoni
'2026-12-01'.split('-').map(Number)   // [2026, 12, 1]
'Ali Valiyev'.split(' ')              // ['Ali', 'Valiyev']
'abc'.split('')                       // ['a', 'b', 'c']
''.split(',')                         // [''] — bo‘sh satr ham bitta element!
```

**Qachon:** CSV, teglar, sana qismlari, ism-familiya.

**Tipik xato:** bo‘sh matnni bo‘laklash: `''.split(',')` bo‘sh massiv emas, ichida bitta bo‘sh matn bor massiv beradi. Keraksizini olib tashlang: `.filter(Boolean)`.
:::

::: api s.replace(nima, nimaga) · s.replaceAll(nima, nimaga) ¦ ES2021
`replace` — satr bilan **faqat birinchi** moslikni, regex `/g` bilan barchasini almashtiradi. `replaceAll` — barcha mosliklarni.

```js
'a-b-c'.replace('-', ' ')          // 'a b-c'
'a-b-c'.replaceAll('-', ' ')       // 'a b c'
'a-b-c'.replace(/-/g, ' ')         // 'a b c'
'  ko‘p    bo‘shliq '.replace(/\s+/g, ' ').trim()   // 'ko‘p bo‘shliq'
'Hello World'.replace(/(\w+) (\w+)/, '$2 $1')       // 'World Hello'
title.replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()   // slug: harf va raqamdan boshqasini '-'
```

**Tipik xatolar:**

- `replace('-', ' ')` hammasini almashtiradi deb o‘ylash. U faqat **birinchisini** almashtiradi, hammasi uchun `replaceAll` bor.
- `replaceAll` ga regex berganda `/g` ni unutish: xato chiqadi.
:::

::: api s.toLowerCase() · s.toUpperCase() · s.localeCompare(b, 'uz')
`toLowerCase` va `toUpperCase` harflarni kichik yoki katta qiladi. `localeCompare` ikki matnni **alifbo bo‘yicha** solishtiradi va saralash uchun kerakli sonni qaytaradi: manfiy, 0 yoki musbat.

```js
'Dizayn'.toLowerCase()                      // 'dizayn'
'a'.localeCompare('b', 'uz')                // -1
names.toSorted((a, b) => a.localeCompare(b, 'uz', { sensitivity: 'base' }))   // registrsiz
const collator = new Intl.Collator('uz')    // ko‘p marta solishtirish uchun tezroq
names.toSorted(collator.compare)
```

**Qachon:** foydalanuvchiga ko‘rsatiladigan matnni saralash — oddiy `<` operatori Unicode kodlari bo‘yicha solishtiradi va o‘zbekcha `oʻ`, `gʻ`, `sh`, katta-kichik harflarni noto‘g‘ri tartiblaydi.
:::

::: api s.padStart(uzunlik, belgi) · s.padEnd(…)
Satrni kerakli uzunlikkacha boshidan yoki oxiridan to‘ldiradi.

```js
String(7).padStart(3, '0')        // '007'
String(5).padStart(2, '0')        // '05' — soat, daqiqa
`#${String(id).padStart(5, '0')}` // '#00042'
```
:::

### Regular expression: eng kerakli minimum

**Nima bu.** Regex — matn qolipini yozish usuli: “to‘rtta raqam, chiziqcha, ikkita raqam”. U bilan matn shu qolipga mosligi tekshiriladi, ichidan mos bo‘laklar topiladi yoki almashtiriladi. Qolip ikki `/` orasiga yoziladi: `/^\d{4}-\d{2}$/`.

| Naqsh | Ma’nosi | Naqsh | Ma’nosi |
|---|---|---|---|
| `\d` | raqam | `^` / `$` | satr boshi / oxiri |
| `\w` | harf, raqam, `_` (faqat lotin) | `+` / `*` / `?` | 1+ / 0+ / 0 yoki 1 marta |
| `\s` | bo‘shliq | `{2,5}` | 2 dan 5 gacha marta |
| `[a-z]` | oraliqdagi belgi | `( )` | guruh (natijada alohida olinadi) |
| `[^…]` | ro‘yxatdagidan boshqa | `\|` | yoki |
| `\p{L}` | istalgan tildagi harf (`u` bayroq bilan) | `.` | istalgan belgi |

Bayroqlar: `g` — barcha mosliklar, `i` — registrsiz, `u` — Unicode.

::: api /naqsh/.test(s) · s.match(re) · s.matchAll(re)
`test` — matn qolipga mosmi: `true` yoki `false`. `match` — birinchi mos bo‘lakni (`g` bilan — hammasini) beradi, topilmasa `null`. `matchAll` — hamma mos bo‘laklar, qavs ichidagi guruhlari bilan.

```js
/^\+998\d{9}$/.test('+998901234567')         // true — telefon formati
/^\d{4}-\d{2}-\d{2}$/.test('2026-12-01')     // true — sana formati

const m = 'PRJ-142'.match(/^([A-Z]+)-(\d+)$/)
m[1]                                          // 'PRJ'
Number(m[2])                                  // 142
'#ui va #api'.match(/#\w+/g)                  // ['#ui', '#api']
'yo‘q'.match(/\d/)                            // null — natijani tekshiring!

for (const [, user] of 'salom @ali va @vali'.matchAll(/@(\w+)/g)) console.log(user)   // ali, vali
```

**Qachon:** format tekshiruvi (UX uchun), teglar va mention’larni ajratish.

**Tipik xatolar:**

- `match` natijasini tekshirmaslik: mos kelmasa, massiv emas, `null` qaytadi.
- Email’ni “mukammal” regex bilan tekshirishga urinish. `/^[^\s@]+@[^\s@]+$/` yetadi, haqiqiy tekshiruv esa — tasdiqlash xati.
- Odam yozgan matndan regex yasash: `new RegExp(q)`. U `(` yoki `.` yozsa, qidiruv buziladi. `RegExp.escape(q)` bilan o‘rang (ES2025).
:::

::: rare
`substring`, `substr` (eskirgan), `charAt`, `charCodeAt`, `codePointAt`, `normalize`, `repeat`, `search`, `concat`, tagged template’lar (`` html`…` `` — kutubxonalarda), lookbehind va nomli guruhlar (`(?<yil>\d{4})`) — kerak bo‘lganda. [MDN: String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String) · [javascript.info: Regular expressions](https://javascript.info/regular-expressions)
:::

## Formatlash: `Intl`

**Nima bu.** `Intl` — son, pul va sanani tanlangan til qoidasi bo‘yicha yozib beradigan tayyor vosita: o‘zbekchada minglar bo‘sh joy bilan ajratiladi, inglizchada vergul bilan. Buni qo‘lda yozish shart emas, brauzerning o‘zida bor. `Intl` obyektini bir marta yaratib, qayta-qayta ishlating — har safar yaratish sekin.

::: api new Intl.NumberFormat(lokal, opsiyalar).format(son)
Sonni lokal qoidalari bo‘yicha formatlaydi: minglar ajratgichi, valyuta, foiz, qisqa yozuv.

**Asosiy sozlamalar:**

| Sozlama | Nima qiladi |
|---|---|
| `style: 'currency'`, `currency: 'UZS'` | Pul ko‘rinishida yozadi |
| `style: 'percent'` | Foiz: `0.25` → `25%` |
| `style: 'unit'`, `unit: 'kilobyte'` | O‘lchov birligi bilan |
| `maximumFractionDigits: 1` | Verguldan keyin ko‘pi bilan bitta raqam |
| `notation: 'compact'` | Qisqa: 12 400 → `12 ming` |

```js
const som = new Intl.NumberFormat('uz-UZ', { style: 'currency', currency: 'UZS', maximumFractionDigits: 0 })
som.format(1250000)            // “1 250 000 so‘m” ko‘rinishida (aniq yozuv brauzerga bog‘liq)

new Intl.NumberFormat('uz-UZ').format(1234567.891)                    // minglar ajratilgan
new Intl.NumberFormat('uz-UZ', { style: 'percent' }).format(0.875)    // “88%”
new Intl.NumberFormat('uz-UZ', { notation: 'compact' }).format(15300) // qisqa yozuv (“15 ming” kabi)
new Intl.NumberFormat('en', { style: 'unit', unit: 'megabyte' }).format(2.4)   // '2.4 MB'
```

**Qachon:** foydalanuvchiga ko‘rinadigan har qanday son va summa.

**Tipik xato:** testlarda formatlangan natijani qat’iy satr bilan solishtirish — bo‘shliq turi va valyuta yozilishi brauzerdagi CLDR versiyasiga bog‘liq.
:::

::: api new Intl.DateTimeFormat(lokal, opsiyalar).format(sana)
Sanani lokal qoidalari bo‘yicha formatlaydi.

**Asosiy sozlamalar:**

| Sozlama | Nima qiladi |
|---|---|
| `dateStyle: 'long'` | Sanani to‘liq yozadi; `'short'` — qisqa |
| `timeStyle: 'short'` | Yoniga vaqtni qo‘shadi |
| `day`, `month`, `year`, `weekday` | Qaysi qismlari va qanday yozilishini alohida tanlash |
| `timeZone: 'Asia/Tashkent'` | Vaqtni shu shahar soati bo‘yicha ko‘rsatadi |

```js
const d = new Date('2026-12-15T09:30:00+05:00')
new Intl.DateTimeFormat('uz-UZ', { dateStyle: 'long' }).format(d)               // “15-dekabr, 2026” ko‘rinishida
new Intl.DateTimeFormat('uz-UZ', { day: 'numeric', month: 'short' }).format(d)
new Intl.DateTimeFormat('uz-UZ', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tashkent' }).format(d)  // 09:30
d.toLocaleDateString('uz-UZ')     // qisqa yozuv — ichida shu API ishlaydi
```

**Qachon:** UI’dagi barcha sana va vaqtlar. SSR’da server va brauzer vaqt zonasi har xil bo‘lsa, `timeZone` ni aniq bering — aks holda hydration nomuvofiqligi (6-bob).
:::

::: api new Intl.RelativeTimeFormat(lokal, { numeric: 'auto' }).format(qiymat, birlik)
“2 kun oldin”, “ertaga” kabi nisbiy vaqt. Birliklar: `'second'`, `'minute'`, `'hour'`, `'day'`, `'week'`, `'month'`, `'year'`.

```js
const rtf = new Intl.RelativeTimeFormat('uz', { numeric: 'auto' })
rtf.format(-1, 'day')     // “kecha”
rtf.format(2, 'hour')     // “2 soatdan keyin”
rtf.format(-3, 'week')

function timeAgo(date, now = Date.now()) {
  const sec = Math.round((date.getTime() - now) / 1000)
  const steps = [[60, 'second'], [60, 'minute'], [24, 'hour'], [7, 'day'], [4.35, 'week'], [12, 'month'], [Infinity, 'year']]
  let value = sec
  for (const [size, unit] of steps) {
    if (Math.abs(value) < size) return rtf.format(value, unit)
    value = Math.round(value / size)
  }
}
```

**Qachon:** izohlar, faollik lentasi, “oxirgi yangilanish” yozuvlari.
:::

::: rare
`Intl.PluralRules` (birlik/ko‘plik shakllari — i18n kutubxonalari ichida), `Intl.ListFormat` (“A, B va C”), `Intl.Segmenter` (so‘z va belgilarga to‘g‘ri bo‘lish), `Intl.DisplayNames`. Ko‘p tilli ilovada bularni `vue-i18n` / `@nuxtjs/i18n` boshqaradi. [MDN: Intl](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl)
:::

## Sana va vaqt: `Date` va Temporal

::: api new Date(…) · Date.now() · d.getTime() · d.toISOString()
`Date` — aniq bir lahza. Ichida 1970-yil 1-yanvardan beri o‘tgan millisekundlar soni turadi. Yaratish usullari va eng kerakli metodlari:

```js
new Date()                         // hozir
Date.now()                         // hozirgi vaqt millisekundlarda (son) — o‘lchash uchun qulay
new Date('2026-12-15T09:30:00Z')   // ISO satr, UTC
new Date('2026-12-15T09:30')       // ISO satr, MAHALLIY vaqt
new Date('2026-12-15')             // ⚠ faqat sana → UTC yarim tun (Toshkentda 05:00)
new Date(2026, 0, 15)              // 15-YANVAR: oy 0 dan boshlanadi
new Date(1765790000000)            // millisekunddan

const d = new Date('2026-12-15T09:30:00+05:00')
d.getFullYear()   // 2026
d.getMonth()      // 11 — dekabr (0 dan!)
d.getDate()       // 15 — oyning kuni
d.getDay()        // 2  — hafta kuni: 0 = yakshanba
d.getHours()      // mahalliy soat
d.toISOString()   // '2026-12-15T04:30:00.000Z' — har doim UTC; serverga shu shaklda yuboring

const diffMs = new Date(task.dueDate).getTime() - Date.now()
const daysLeft = Math.ceil(diffMs / 86_400_000)    // 1 kun = 86 400 000 ms
```

**Qachon:** vaqt belgilari (`createdAt`), server bilan almashish (ISO satr), muddat hisoblash.

**Tipik xatolar:**

- Oylar 0 dan boshlanishini unutish: `getMonth()` yanvar uchun `0` beradi.
- Faqat sana yozilgan matnni `new Date('2026-12-01')` ga berish. U London vaqti deb o‘qiladi va boshqa mintaqada bir kun oldingi sana chiqib qolishi mumkin.
- `setDate()` bilan umumiy sanani surish. `Date` o‘zi o‘zgaradi, yangisi yaratilmaydi: shu obyektdan foydalanayotgan hamma joyda sana siljiydi.
:::

::: api Temporal.PlainDate · Temporal.Now · date.until · date.add ¦ ES2027
**Temporal** — `Date` o‘rnini bosadigan yangi vosita. `Date` sana, vaqt va lahzani bitta turga aralashtirgan, Temporal har biriga alohida tur beradi va qiymatni hech qachon joyida o‘zgartirmaydi. 2026-yil martida til standarti uchun tasdiqlandi va **ES2027** ga kiradi. Chrome 144, Firefox 139 va Safari 27.3 dan boshlab bor. Eskiroq brauzerlar uchun `temporal-polyfill` kutubxonasi qo‘shiladi.

| Tur | Nimani ifodalaydi | Misol |
|---|---|---|
| `PlainDate` | vaqtsiz, zonasiz sana | muddat: `2026-12-15` |
| `PlainTime` | sanasiz vaqt | ish boshlanishi: `09:00` |
| `ZonedDateTime` | zona bilan aniq vaqt | uchrashuv: Toshkent vaqti bilan |
| `Instant` | aniq vaqt nuqtasi (UTC) | `createdAt` |
| `Duration` | davomiylik | `{ days: 3, hours: 4 }` |

```js
const due = Temporal.PlainDate.from('2026-12-15')
const today = Temporal.Now.plainDateISO('Asia/Tashkent')
today.until(due).days                         // necha kun qoldi
due.add({ weeks: 1 }).toString()              // '2026-12-22' — due o‘zgarmaydi
Temporal.PlainDate.compare(today, due)        // -1 / 0 / 1 — saralash uchun
Temporal.Now.zonedDateTimeISO('Asia/Tashkent').hour
```

**Qachon:** yangi kodda muddat, kalendar va vaqt zonasi bilan ishlash (polyfill bilan). Mavjud kodda `Date` + `Intl` yetarli; murakkab hisoblar uchun `date-fns`.
:::

## Klasslar va prototiplar

**Nima bu.** Klass — bir xil tuzilishdagi obyektlarni yasash uchun qolip: qanday maydonlari va metodlari bo‘lishini bir marta yozasiz, keyin `new` bilan istalgancha obyekt yaratasiz. Bitta klass boshqasidan **meros olishi** (`extends`) mumkin: uning hamma metodlari yangisida ham ishlaydi.

::: api class Nom extends Ota { #maxfiy; static f() {}; constructor() { super() }; get x() {} } ¦ ES2015–2022
Klassning qismlari quyidagi jadvalda. Misolda serverdan kelgan xatoni ifodalaydigan `ApiError` klassi yaratiladi: u oddiy xatodan meros oladi va ustiga javob kodini qo‘shadi.

| Qism | Ma’nosi |
|---|---|
| `constructor(…)` | `new` chaqirilganda ishlaydi; maydonlarni to‘ldiradi |
| `extends` / `super(…)` | meros olish; ota konstruktorini chaqirish (`this` dan oldin shart) |
| metod `save() {}` | barcha nusxalar uchun umumiy (prototipda) |
| `get x()` / `set x(v)` | xususiyat ko‘rinishidagi hisoblangan qiymat |
| `static` | klassning o‘ziga tegishli: `ApiError.fromResponse()` |
| `#maydon` | maxfiy — klassdan tashqarida ko‘rinmaydi |

```js
class ApiError extends Error {
  #requestId
  constructor(message, status, { code, requestId } = {}) {
    super(message)                       // Error’ning konstruktori: message, stack
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.#requestId = requestId
  }
  static async fromResponse(res) {       // fabrika: Response’dan xato yasash
    const body = await res.json().catch(() => null)
    return new ApiError(body?.message ?? res.statusText, res.status, { code: body?.code })
  }
  get isAuth() { return this.status === 401 }
  get isRetriable() { return this.status >= 500 || this.status === 429 }
}

const e = new ApiError('Topilmadi', 404)
e instanceof ApiError     // true
e instanceof Error        // true — meros
e.isAuth                  // false — getter, qavssiz
e.#requestId              // SyntaxError — tashqaridan kirib bo‘lmaydi
```

**Qachon:** xato turlari (`ApiError`, `ValidationError`), tashqi SDK adapterlari, holatli parserlar.

**Qachon emas:** Vue komponent logikasi va Pinia store’lar — Composition API funksiya va closure’ga tayanadi.

**Tipik xatolar:**

- Metodni boshqa funksiyaga shunchaki berish: `setTimeout(obj.method)`. Keyin chaqirilganda u qaysi obyektniki ekanini bilmaydi va `this` yo‘qoladi. Strelkali funksiya bilan o‘rang: `setTimeout(() => obj.method())`.
- Konstruktorda `super()` dan oldin `this` ga yozish: xato chiqadi.
:::

**Klass ichida nima bo‘ladi.** Metodlar har obyektga nusxalanmaydi, bitta umumiy obyektda — **prototipda** turadi. Obyektda maydon topilmasa, JavaScript uni prototipidan, keyin prototipning prototipidan qidiradi. Bu yo‘l **prototip zanjiri** deyiladi.

::: sim prototip | Uchta murojaat, uch xil natija: shar xususiyatni qavatma-qavat qidiradi.
:::

::: api x instanceof Klass
Obyekt shu klassdan (yoki uning merosxo‘ridan) yaratilganmi — prototip zanjiri bo‘yicha tekshiradi.

```js
try { await save() }
catch (e) {
  if (e instanceof ApiError && e.status === 409) showConflict()
  else if (e instanceof TypeError) showNetworkError()   // fetch tarmoq xatosi — TypeError
  else throw e
}
[] instanceof Array        // true (lekin Array.isArray ishonchliroq — iframe’lar orasida ham)
```

**Qachon:** `catch` blokida xato turini ajratish.
:::

::: rare
Prototiplarni qo‘lda boshqarish (`Object.setPrototypeOf`, `__proto__`), mixin’lar, dekoratorlar (TypeScript/NestJS’da — 2-tom), statik bloklar (`static { }`). [MDN: Classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes)
:::

## Asinxron JavaScript

**Nima bu.** Ba’zi ishlarning natijasi darhol kelmaydi: serverdan javob, taymer, fayl o‘qish. Bunday ishlar **asinxron** deyiladi. JavaScript kutib turmaydi, keyingi qatorga o‘tadi, natija tayyor bo‘lganda esa siz ko‘rsatgan kodni bajaradi.

::: api setTimeout(fn, ms) · clearTimeout(id) · setInterval(fn, ms) · clearInterval(id)
`setTimeout` — `fn` ni kamida `ms` millisekunddan keyin **bir marta** chaqiradi. `setInterval` — har `ms` da **takroran**. Ikkalasi id qaytaradi; u orqali bekor qilinadi.

```js
const id = setTimeout(() => toast.hide(), 3000)
clearTimeout(id)                                // hali bajarilmagan bo‘lsa — bekor

const poll = setInterval(refreshNotifications, 30_000)
onUnmounted(() => clearInterval(poll))           // Vue: komponent yo‘q qilinganda to‘xtatish

setTimeout(() => console.log('keyin'), 0)
console.log('avval')                             // 'avval', keyin 'keyin' — 0 ms ham navbatdan keyin
```

**Qachon:** kechiktirish (toast, debounce), davriy yangilash (polling).

**Tipik xatolar:**

- `clearInterval` ni unutish. Sahifa yopilgach ham so‘rovlar ketaveradi.
- Aniq vaqtga ishonish. `ms` — eng kamida shuncha kutish degani, orqa fondagi oynada brauzer taymerni sekinlashtiradi.
- Kodni matn qilib berish: `setTimeout('…', 100)`. U matnni buyruq kabi bajaradi, bu xavfli.
:::

::: api new Promise((resolve, reject) => …) · p.then · p.catch · p.finally ¦ ES2015
**Promise** — hali tayyor bo‘lmagan natija o‘rnida turadigan obyekt, “natijani beraman” degan va’da. Uch holatda bo‘ladi: kutilyapti (`pending`), natija tayyor (`fulfilled`) yoki xato chiqdi (`rejected`). `then` — tayyor bo‘lganda nima qilish, `catch` — xato bo‘lsa, `finally` — ikkalasida ham.

```js
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))   // callback API’ni Promise’ga o‘rash

fetch('/api/tasks')
  .then(res => res.json())            // then qaytargan qiymat keyingi then’ga o‘tadi
  .then(tasks => render(tasks))
  .catch(err => showError(err))       // zanjirdagi istalgan xatoni ushlaydi
  .finally(() => (loading = false))   // natijadan qat’i nazar
```

**Qachon:** callback asosidagi API’ni o‘rash (`sleep`, `FileReader`, `Image.onload`). Kundalik kodda zanjir o‘rniga `async/await` o‘qilishi osonroq.

**Tipik xatolar:**

- `then` ichida `return` ni unutish: keyingi `then` ga hech narsa kelmaydi va ichkaridagi so‘rovni hech kim kutmaydi.
- `catch` qo‘ymaslik: xato hech qayerda ushlanmay qoladi (“Unhandled promise rejection”).
:::

::: api async function f() { const x = await p } ¦ ES2017
Asinxron kodni oddiy koddek yuqoridan pastga yozish usuli. `await` natija tayyor bo‘lguncha **shu funksiyani** to‘xtatib turadi, dasturning qolgan qismi ishlayveradi. Xato chiqsa, uni `try/catch` ushlaydi. `async` deb yozilgan funksiya **har doim Promise qaytaradi**.

```js
async function loadTask(id) {
  const res = await fetch(`/api/tasks/${id}`)
  if (!res.ok) throw await ApiError.fromResponse(res)
  return res.json()                    // qaytarilgan qiymat Promise ichida bo‘ladi
}

const task = await loadTask('t2')      // ESM modul darajasida yoki async funksiya ichida
loadTask('t2').then(t => …)            // async funksiya natijasi — oddiy Promise
```

**Qachon:** deyarli barcha asinxron kod.

**Tipik xatolar:**

- `await` ni unutish. O‘zgaruvchida natija emas, “kutilyapti” degan va’da turadi: `Promise {<pending>}`.
- Bir-biriga bog‘liq bo‘lmagan so‘rovlarni navbat bilan kutish. Uchta 1 soniyalik so‘rov 3 soniya bo‘ladi, `Promise.all` bilan — 1 soniya (pastda).
- `forEach(async …)` yozish: u hech kimni kutmaydi. `for...of` yoki `Promise.all` ishlating.
:::

::: api try { … } catch (e) { … } finally { … }
Xato chiqishi mumkin bo‘lgan kodni `try` ichiga yozasiz. Xato chiqsa, dastur yiqilmaydi, `catch` ishlaydi. `finally` ichidagi kod xato bo‘lsa ham, bo‘lmasa ham bajariladi.

```js
loading.value = true
try {
  const task = await loadTask(id)
  form.value = task
} catch (e) {
  if (e instanceof ApiError && e.status === 404) notFound.value = true
  else throw e                          // tushunmagan xatoni yuqoriga uzating
} finally {
  loading.value = false                 // xato bo‘lsa ham spinner o‘chadi
}

try { JSON.parse(raw) } catch { /* xato obyekti kerak bo‘lmasa (ES2019) */ }
```
<!--try
form.value
loading.value
-->

**Qachon:** xatoni foydalanuvchiga ko‘rsatish, muqobil qiymat berish, resursni tozalash.

**Tipik xatolar:**

- Bo‘sh `catch {}`: xato bo‘lgani hech kimga bilinmaydi.
- “Yuklanmoqda” belgisini `finally` siz o‘chirish: xato chiqsa, u abadiy aylanib turadi.
:::

::: api fetch(url, { method, headers, body, signal, credentials })
Serverga so‘rov yuboradigan funksiya. Javob haqidagi ma’lumotni (**Response**) qaytaradi. Diqqat: faqat tarmoq uzilganda xato beradi. Server 404 yoki 500 qaytarsa, `fetch` uchun bu **xato emas** — javob keldi.

| Response | Ma’nosi |
|---|---|
| `res.ok` | status 200–299 bo‘lsa `true` |
| `res.status` | `200`, `404`, `500`… |
| `res.headers.get('content-type')` | header qiymati |
| `await res.json()` / `res.text()` / `res.blob()` | body’ni o‘qish (faqat bir marta) |

```js
// GET + query
const params = new URLSearchParams({ status: 'todo', page: '2' })
const res = await fetch(`/api/tasks?${params}`)
if (!res.ok) throw await ApiError.fromResponse(res)
const data = await res.json()

// POST JSON
await fetch('/api/tasks', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ title: 'Yangi', priority: 2 }),
  credentials: 'include',            // boshqa domenga cookie bilan (CORS sozlangan bo‘lsa)
})

// Fayl yuklash — Content-Type’ni brauzer o‘zi qo‘yadi
const fd = new FormData()
fd.append('file', input.files[0])
await fetch('/api/attachments', { method: 'POST', body: fd })
```

**Qachon:** kutubxonasiz HTTP so‘rovlar. Nuxt’da odatda `$fetch` (ofetch) ishlatiladi: u JSON’ni o‘zi parse qiladi va 4xx/5xx da xato tashlaydi (6-bob).

**Tipik xatolar:**

- `res.ok` ni tekshirmaslik. `fetch` 404 yoki 500 da xato bermaydi, xato sahifasi ham ma’lumot deb qabul qilinadi.
- JSON yuborganda `Content-Type: application/json` ni qo‘ymaslik: server tanani o‘qiy olmaydi.
- `FormData` yuborganda `Content-Type` ni qo‘lda yozish. Uni brauzer o‘zi qo‘yishi kerak, aks holda server faylni ajrata olmaydi.
:::

::: warn `fetch` 404 da xato bermaydi
Server “topilmadi” yoki “ichki xato” deb javob bersa ham, `fetch` uchun hammasi joyida: javob yetib keldi. Shuning uchun har safar `res.ok` ni tekshiring. Nuxt’dagi `$fetch` esa 4xx va 5xx javoblarda o‘zi xato beradi.
:::

### Ketma-ket va parallel

```js [bad: 3 ta mustaqil so‘rov ketma-ket — vaqtlar qo‘shiladi]
const user = await getUser()
const projects = await getProjects()
const stats = await getStats()          // jami ≈ 300 + 400 + 250 ms
```

```js [good: mustaqil so‘rovlar parallel — eng sekini qadar]
const [user, projects, stats] = await Promise.all([getUser(), getProjects(), getStats()])   // ≈ 400 ms
```

::: api Promise.all(promislar) · Promise.allSettled(promislar)
Bir nechta Promise’ni birga kutadi. `all` — hammasi tayyor bo‘lganda natijalar massivini beradi, **bittasi** xato bersa, darhol xato qaytaradi. `allSettled` — hammasi tugashini kutadi va har biri uchun “o‘tdimi yoki yiqildimi” deb yozilgan hisobot beradi.

```js
const [user, projects] = await Promise.all([getUser(), getProjects()])

const results = await Promise.allSettled(widgets.map(w => w.load()))
// [{ status: 'fulfilled', value: … }, { status: 'rejected', reason: Error }, …]
results.forEach((r, i) => {
  if (r.status === 'fulfilled') widgets[i].data = r.value
  else widgets[i].error = r.reason
})
```
<!--try
results
widgets.map(w => w.data ?? w.error.message)
-->

**Qachon:** `all` — natijalarning hammasi kerak bo‘lsa (sahifa ma’lumoti). `allSettled` — mustaqil qismlar, biri yiqilsa qolganlari ko‘rinishi kerak (dashboard vidjetlari, ommaviy amallar natijasi).

**Tipik xatolar:**

- So‘rovlar o‘rniga funksiyalarning o‘zini berish: `[getUser, getProjects]`. Ular chaqirilmaydi. Qavs qo‘ying: `[getUser(), getProjects()]`.
- Bittasi xato bo‘lsa, qolganlari to‘xtaydi deb o‘ylash. Ular davom etadi, faqat natijasi sizga kelmaydi.
:::

::: api Promise.race(promislar) · Promise.any(promislar)
Bir nechta Promise’dan bittasini oladi. `race` — **birinchi tugagani** (natija yoki xato bo‘lishidan qat’i nazar). `any` — **birinchi muvaffaqiyatlisi**, faqat hammasi yiqilsa xato beradi.

```js
const timeout = ms => new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), ms))
await Promise.race([fetch('/api/slow'), timeout(5000)])     // 5 s dan oshsa — xato

const fastest = await Promise.any([fetch(cdnA), fetch(cdnB)])   // qaysi biri tez javob bersa
```

**Qachon:** `race` — timeout (yangi kodda `AbortSignal.timeout` yaxshiroq: so‘rovni haqiqatan to‘xtatadi). `any` — zaxira manbalar.
:::

### Event loop: tartibni oldindan aytish

::: sim event-loop | Chiqish tartibini avval o‘zingiz taxmin qiling, keyin o‘ynating.
:::

```js
console.log('1')
setTimeout(() => console.log('2'), 0)
Promise.resolve().then(() => console.log('3'))
queueMicrotask(() => console.log('4'))
;(async () => { console.log('5'); await null; console.log('6') })()
console.log('7')
// 1 5 7 3 4 6 2
```

::: izoh Nega 1 5 7 3 4 6 2
`console.log('1')`, `console.log('7')` :: Oddiy qatorlar darhol bajariladi. `5` ham shu qatorda: `async` funksiya `await` gacha oddiy funksiya kabi ishlaydi.
`Promise.resolve().then` :: `3`, `4` va `6` — microtask’lar. Oddiy kod tugagach, qo‘shilgan tartibida bajariladi.
`await null` :: `await` dan keyingi qism (`6`) navbatga qo‘yiladi, shuning uchun `7` dan keyin chiqadi.
`setTimeout(() => console.log('2'), 0)` :: Taymer funksiyasi task navbatida. U hamma microtask’lardan keyin ishlaydi, 0 ms yozilgan bo‘lsa ham.
:::

::: tip Vue’dagi `nextTick`
Vue ma’lumot o‘zgarganda ekranni darhol emas, hamma o‘zgarishni yig‘ib, bitta microtask’da yangilaydi. Shuning uchun `count.value++` dan keyingi qatorda sahifadagi matn hali eski bo‘ladi. Yangilangan holatini o‘qish kerak bo‘lsa, `await nextTick()` yozing.
:::

::: api new AbortController() · controller.abort() · AbortSignal.timeout(ms) · AbortSignal.any([…])
Boshlangan ishni bekor qilish vositasi. `controller.signal` ni `fetch` ga berasiz, keyin `controller.abort()` chaqirilsa, so‘rov to‘xtaydi va `AbortError` xatosi chiqadi. `AbortSignal.timeout(ms)` — vaqti o‘tganda o‘zi bekor bo‘ladi.

```js
let controller
async function search(q) {
  controller?.abort()                                  // oldingi so‘rovni bekor qilish
  controller = new AbortController()
  const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(8000)])
  try {
    const res = await fetch(`/api/tasks?q=${encodeURIComponent(q)}`, { signal })
    return await res.json()
  } catch (e) {
    if (e.name === 'AbortError') return null           // foydalanuvchi yangi so‘z yozdi
    if (e.name === 'TimeoutError') throw new Error('Server javob bermadi')
    throw e
  }
}
```
<!--try
const birinchi = search('lo')
const ikkinchi = search('login')      // birinchisi bekor bo‘ladi
await birinchi                        // null
await ikkinchi
-->

**Qachon:** qidiruvda eski so‘rovni bekor qilish (aks holda eski javob yangisidan keyin kelib, noto‘g‘ri natija ko‘rsatadi), timeout, komponent yo‘q qilinganda so‘rovni to‘xtatish.

**Tipik xato:** `AbortError` ni foydalanuvchiga xato sifatida ko‘rsatish — bu kutilgan holat, jim qaytaring.
:::

### Parallellikni cheklash

**Muammo nimada.** 100 ta faylni bir vaqtda yuklash serverni ham, brauzerni ham band qilib qo‘yadi. Quyidagi funksiya bir vaqtda faqat belgilangan sondagi ishni bajaradi:

```js
async function mapLimit(items, limit, fn) {
  const results = new Array(items.length)
  let next = 0
  async function worker() {
    while (next < items.length) {
      const i = next++
      results[i] = await fn(items[i], i)
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker))
  return results
}
await mapLimit(files, 3, uploadFile)          // bir vaqtda ko‘pi bilan 3 ta
```

::: izoh
`const results = new Array(items.length)` :: Natijalar uchun joy: har natija o‘z elementining o‘rniga yoziladi.
`async function worker()` :: Bitta “ishchi”: navbatdagi elementni oladi, bajaradi, keyingisini oladi — elementlar tugaguncha.
`const i = next++` :: Navbatdagi element raqamini olib, hisoblagichni bittaga suradi. Shuning uchun ikki ishchi bitta elementni olmaydi.
`Array.from({ length: Math.min(limit, items.length) }, worker)` :: `limit` ta ishchini birdan ishga tushiradi.
= `mapLimit(files, 3, uploadFile)` — hamma fayl yuklanadi, lekin bir vaqtda ko‘pi bilan uchtasi.
:::

::: rare
`Promise.withResolvers()` (ES2024) — `resolve`/`reject` ni tashqariga chiqarish; `Promise.try` (ES2025); `queueMicrotask`; async iterator’lar va `for await…of` (stream o‘qishda kerak bo‘ladi — 4-tomdagi AI streaming); Web Workers. [MDN: Using promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)
:::

## Modullar

**Nima bu.** Modul — alohida fayl. Undagi funksiya va o‘zgaruvchilar boshqa fayllarga ko‘rinmaydi. Kerakligini `export` bilan tashqariga chiqarasiz, boshqa faylda `import` bilan olasiz. Shu tufayli katta dastur kichik, tushunarli fayllarga bo‘linadi.

::: api export · export default · import { a } from · import * as · export { a } from ¦ ES2015
Har fayl — alohida modul: ichidagi nomlar faqat `export` qilinganda tashqariga ko‘rinadi.

```js
// features/tasks/api.js
export async function listTasks() { /* … */ }       // named export
export const TASK_LIMIT = 100
export default function createClient() { /* … */ }  // default export — faylda bittagina

// features/tasks/index.js — feature’ning public API’si (re-export)
export { listTasks, TASK_LIMIT } from './api.js'
export * as taskUtils from './utils.js'

// iste’mol
import createClient, { listTasks, TASK_LIMIT as LIMIT } from './api.js'
import * as api from './api.js'                     // api.listTasks()
import { listTasks } from '@/features/tasks'        // alias (Vite/TS sozlamasi)
```

**Qachon:** named export — tavsiya: IDE avtomatik import qiladi, nom hamma joyda bir xil, tree-shaking yaxshi ishlaydi. Default — Vue SFC va konfiguratsiya fayllari (`export default defineNuxtConfig(…)`).

**Tipik xato:** aylanma import: `a` fayl `b` ni, `b` esa `a` ni oladi. Biri ikkinchisini hali tayyor bo‘lmasdan ko‘radi va `undefined` oladi. Umumiy kodni uchinchi faylga chiqaring.
:::

::: api await import('./modul.js')
Faylni dastur ochilganda emas, **kerak bo‘lganda** yuklaydi. Katta kutubxona birinchi ochilishni sekinlashtirmaydi: foydalanuvchi tugmani bosganda keladi.

```js
async function exportPdf(report) {
  const { jsPDF } = await import('jspdf')      // 300 KB kutubxona faqat tugma bosilganda
  const doc = new jsPDF()
  …
}
// Vue’da: defineAsyncComponent(() => import('./HeavyChart.vue')) — 4-bob
```

**Qachon:** og‘ir kutubxonalar (grafik, PDF, rich text editor), kam ochiladigan modal va sahifalar.
:::

::: rare
Top-level `await` (modul darajasida — import qilganlarni ham kutdiradi), import attributes (`import data from './x.json' with { type: 'json' }`), `import.meta.url`, CommonJS (`require`, `module.exports` — Node’dagi eski kod; 2-tom). [MDN: Modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)
:::

## Xatolar bilan ishlash

::: api throw new Error(xabar, { cause }) ¦ ES2022
Xato yaratib, dasturni shu joyda to‘xtatadi. Xato yuqoriga ko‘tarilib, eng yaqin `catch` ga yetadi. `Error` obyektida xabar (`message`), nomi va qaysi qatorda chiqqani (`stack`) saqlanadi. `cause` — asl xatoni yangisiga biriktirish: sababi yo‘qolmaydi.

```js
throw new Error('Vazifa topilmadi')            // ✓
throw 'Vazifa topilmadi'                       // ✗ stack yo‘q, instanceof ishlamaydi

try { await saveTask(t) }
catch (e) { throw new Error('Vazifani saqlab bo‘lmadi', { cause: e }) }   // e saqlanadi

function toMessage(e) {                        // noma’lum xatoni matnga aylantirish
  if (Error.isError(e)) return e.message       // ES2026; aks holda e instanceof Error
  if (typeof e === 'string') return e
  return 'Noma’lum xato'
}
```

**Qachon:** kutilmagan holat (yo‘q ma’lumot, noto‘g‘ri argument), quyi darajadagi xatoni ma’noli xabar bilan o‘rash.

**Tipik xato:** `e.message` ni tekshirmasdan ishlatish. `throw` bilan istalgan narsani, hatto matnni ham tashlash mumkin, unda `message` bo‘lmaydi. Avval tekshiring: `if (e instanceof Error)`. TypeScript ham shuni talab qiladi.
:::

::: api window.addEventListener('error' | 'unhandledrejection', fn)
Hech qayerda ushlanmagan xatolarni tutib oladi. Foydalanuvchiga ko‘rsatish uchun emas, xatoni yozib borish va dasturchiga xabar yuborish uchun.

```js
window.addEventListener('unhandledrejection', e => report(e.reason))   // catch’siz Promise
window.addEventListener('error', e => report(e.error))                 // sinxron xato
// Vue’da: app.config.errorHandler; Nuxt’da: vue:error hook va <NuxtErrorBoundary> (6-bob)
```
:::

::: rule Qoida
Xatoni faqat **ma’noli ish qila oladigan** joyda ushlang: foydalanuvchiga xabar ko‘rsatish, qayta urinish, muqobil qiymat. Ushlab, hech narsa qilmaslik (`catch {}`) — xatoni yashirish.
:::

## DOM va brauzer API’lari

**Nima bu.** DOM — sahifaning brauzer xotirasidagi ko‘rinishi: har teg — bitta obyekt. JavaScript sahifani shu obyektlar orqali o‘qiydi va o‘zgartiradi. Vue buni o‘zi bajaradi, shuning uchun qo‘lda element yaratish kam kerak bo‘ladi. Lekin quyidagilar Vue’da ham uchraydi: hodisalarni tinglash, manzil bilan ishlash, saqlash, nusxalash.

::: api document.querySelector(css) · el.querySelectorAll(css) · el.closest(css)
Elementni CSS selektori bo‘yicha topadi. `querySelector` — birinchi mos kelgani yoki `null`. `querySelectorAll` — hammasi. `closest` — elementning o‘zidan boshlab **yuqoriga** qarab, eng yaqin mos otasi.

```js
document.querySelector('#app')
document.querySelector('.task-card[data-id="t2"]')
document.querySelectorAll('input[required]').forEach(el => el.classList.add('req'))
[...document.querySelectorAll('li')].map(li => li.textContent)   // massiv metodlari uchun

e.target.closest('[data-task-id]')    // bosilgan elementning karta ota-elementi
```

**Qachon:** Vue’dan tashqaridagi DOM bilan ishlash, testlarda, event delegation. Vue komponent ichida — `useTemplateRef` (4-bob).

**Tipik xatolar:**

- Natijani tekshirmaslik. Element topilmasa `null` keladi va `Cannot read properties of null` xatosi chiqadi.
- Komponent ichida butun sahifadan qidirish (`document.querySelector`). Sahifada bir xil komponentdan ikkita bo‘lsa, birinchisi topiladi, sizniki emas.
:::

::: api el.addEventListener(tur, fn, { once, passive, signal, capture }) · el.removeEventListener(tur, fn)
Elementga “shu voqea bo‘lganda bu funksiyani chaqir” deb aytish (`click` — bosish, `keydown` — tugma bosilishi, `scroll` — aylantirish) va buni bekor qilish.

| Opsiya | Ma’nosi |
|---|---|
| `once: true` | bir marta ishlagach o‘zi olib tashlanadi |
| `passive: true` | `preventDefault` chaqirilmaydi — scroll silliqroq |
| `signal` | `AbortController` signal’i — `abort()` bilan olib tashlash |
| `capture: true` | capturing fazasida ishlaydi |

```js
function onKey(e) { if (e.key === 'Escape') closeModal() }
window.addEventListener('keydown', onKey)
window.removeEventListener('keydown', onKey)        // xuddi o‘sha funksiya havolasi kerak

const ctrl = new AbortController()
window.addEventListener('scroll', onScroll, { passive: true, signal: ctrl.signal })
window.addEventListener('resize', onResize, { signal: ctrl.signal })
ctrl.abort()                                         // ikkalasini birdan olib tashlaydi
```

**Qachon:** `window`/`document` darajasidagi hodisalar (klaviatura yorliqlari, tashqariga bosish, scroll), Vue’siz DOM. Vue template’ida — `@click` va boshqalar.

**Tipik xato:** listener’ni olib tashlamaslik — komponent qayta ochilgan sari listener ko‘payadi, handler 2–3 marta ishlaydi. `removeEventListener` ga yangi arrow funksiya berish — u boshqa funksiya.
:::

::: sim dom-hodisa | Hodisa pastga tushadi, yuqoriga ko‘tariladi. “Delegation” va “stopPropagation” ni ham sinang.
:::

::: api event.target · event.currentTarget · event.preventDefault() · event.stopPropagation()
Hodisa obyektining eng kerakli qismlari.

| Xususiyat | Ma’nosi |
|---|---|
| `target` | hodisa **haqiqatan** sodir bo‘lgan element (ichki `<span>` bo‘lishi mumkin) |
| `currentTarget` | listener **biriktirilgan** element |
| `preventDefault()` | brauzerning standart amalini to‘xtatadi: forma yuborish, havolaga o‘tish |
| `stopPropagation()` | hodisaning ota elementlarga ko‘tarilishini to‘xtatadi |
| `key`, `ctrlKey`, `metaKey`, `shiftKey` | klaviatura hodisasi |

```js
// Event delegation: 500 ta qator uchun bitta listener
list.addEventListener('click', e => {
  const row = e.target.closest('[data-task-id]')
  if (row) openTask(row.dataset.taskId)
})

form.addEventListener('submit', e => {
  e.preventDefault()                                  // sahifa qayta yuklanmaydi
  save(new FormData(form))
})

window.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); openSearch() }
})
```

**Vue’da:** `@submit.prevent`, `@click.stop`, `@keydown.esc`, `@keydown.ctrl.k` — xuddi shu narsalarning qisqa yozuvi.

**Tipik xatolar:**

- `stopPropagation` ni o‘ylamay ishlatish. “Tashqariga bosilsa, menyu yopilsin” degan kod bu bosishni ko‘rmay qoladi.
- `target` va `currentTarget` ni adashtirish: birinchisi — **bosilgan** element (tugma ichidagi belgi ham bo‘lishi mumkin), ikkinchisi — tinglovchi qo‘yilgan element.
:::

::: api el.textContent · el.classList · el.dataset · el.focus()
Elementning eng ko‘p ishlatiladigan xususiyatlari.

```js
el.textContent = userInput              // ✓ matn sifatida — XSS xavfsiz
el.innerHTML = userInput                // ✗ HTML sifatida — XSS (9-bob)

el.classList.add('active')
el.classList.remove('active')
el.classList.toggle('open', isOpen)     // ikkinchi argument: majburan qo‘shish/olib tashlash
el.classList.contains('open')

// <li data-task-id="t2" data-status="todo">
el.dataset.taskId                       // 't2' — data-task-id → taskId (camelCase)
el.dataset.status = 'done'

input.focus()                           // fokus (modal ochilganda, xatoli maydonga)
el.scrollIntoView({ behavior: 'smooth', block: 'center' })
```

**Qachon:** custom directive, Vue’dan tashqaridagi widget, fokusni boshqarish (accessibility).
:::

::: api new URL(url, base) · url.searchParams · new URLSearchParams(…)
Manzil (URL) bilan ishlash: qismlarga ajratish, parametr qo‘shish yoki o‘chirish. Qo‘lda matn ulashdan yaxshi, chunki `&`, bo‘sh joy va o‘zbekcha harflarni o‘zi to‘g‘ri yozadi.

```js
const url = new URL('https://app.uz/tasks?status=todo&page=2')
url.pathname                        // '/tasks'
url.searchParams.get('page')        // '2' — har doim satr yoki null
url.searchParams.set('q', 'login sahifasi')
url.searchParams.delete('page')
url.toString()                      // 'https://app.uz/tasks?status=todo&q=login+sahifasi'

const qs = new URLSearchParams({ status: 'todo', q: 'a&b' })
`/api/tasks?${qs}`                  // '/api/tasks?status=todo&q=a%26b'

new URL(link).origin === location.origin      // havola ichkimi (open redirect tekshiruvi, 9-bob)
new URL('/api', 'https://app.uz').href        // nisbiy yo‘lni to‘liqqa aylantirish
```

**Qachon:** query string yasash, tashqi havolani tekshirish, URL qismlarini olish. Vue Router ishlatilsa, `route.query` ko‘pincha yetarli (5-bob).

**Tipik xatolar:**

- Manzildagi qiymatni son deb ishlatish. `searchParams.get` doim matn beradi: `Number(params.get('page')) || 1`.
- Odam yozgan manzilni tekshirmasdan `new URL()` ga berish: noto‘g‘ri bo‘lsa, xato chiqadi. Avval `URL.canParse(s)` bilan tekshiring.
:::

::: api localStorage.setItem(k, v) · getItem(k) · removeItem(k) · sessionStorage
Brauzerda kichik ma’lumot saqlash. `localStorage` brauzer yopilsa ham qoladi, `sessionStorage` tab yopilguncha yashaydi. Faqat **matn** saqlaydi, sig‘imi taxminan 5 MB.

```js
localStorage.setItem('theme', 'dark')
localStorage.getItem('theme')               // 'dark' yoki null
localStorage.removeItem('theme')

function loadPrefs() {
  try { return JSON.parse(localStorage.getItem('prefs') ?? '{}') }
  catch { return {} }                       // buzilgan qiymat yoki taqiqlangan saqlash (private rejim)
}
localStorage.setItem('prefs', JSON.stringify({ pageSize: 50 }))
```

**Qachon:** UI sozlamalari (mavzu, ustunlar kengligi, yig‘ilgan panel), forma qoralamasi. Vue’da qulay o‘rovchi — VueUse `useLocalStorage` (5-bob).

**Qachon emas:** token va sessiya — har qanday XSS ularni o‘qiydi (9-bob); shaxsiy ma’lumot; SSR’da — serverda `localStorage` yo‘q (6-bob).

**Tipik xatolar:**

- Obyektni shundayligicha saqlash: o‘rniga `'[object Object]'` degan matn yozilib qoladi. Avval `JSON.stringify(x)`.
- Katta ma’lumotni shu yerda saqlash. Yozish paytida sahifa kutib turadi, kattasi uchun IndexedDB bor.
:::

::: api navigator.clipboard.writeText(matn) · crypto.randomUUID()
Ikki kichik, lekin tez-tez kerak bo‘ladigan API. `writeText` — matnni clipboard’ga yozadi (Promise; faqat HTTPS va foydalanuvchi harakatidan keyin). `randomUUID` — kriptografik tasodifiy UUID.

```js
async function copyLink(id) {
  await navigator.clipboard.writeText(`${location.origin}/tasks/${id}`)
  toast('Havola nusxalandi')
}
const tempId = crypto.randomUUID()   // '3b241101-e2bb-4255-8caf-4136c566a962' — optimistic yaratishda vaqtinchalik id
```

**Tipik xato:** nusxalashni tugma bosilmasdan chaqirish: sahifa ochilganda yoki uzoq so‘rovdan keyin. Brauzer buni rad etadi, chunki nusxalash faqat odam hozirgina biror narsani bosgan bo‘lsa mumkin.
:::

::: api new IntersectionObserver(callback, { rootMargin, threshold })
Element ekranda ko‘ringanini yoki chiqib ketganini kuzatadi. Sahifa aylantirilganda qo‘lda hisoblashdan ancha yengil.

```js
const io = new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) loadMore()          // ro‘yxat oxiridagi “sentinel” ko‘rindi
}, { rootMargin: '200px' })                     // 200px oldinroq yuklash
io.observe(sentinel)
io.disconnect()                                 // komponent yo‘q qilinganda
```

**Qachon:** cheksiz scroll, rasmlarni kechiktirib yuklash, ko‘rinish statistikasi, “sticky” sarlavha holati. VueUse’da — `useIntersectionObserver`.
:::

| `preventDefault()` | `stopPropagation()` |
|---|---|
| Brauzerning standart amalini to‘xtatadi (forma yuborish, havolaga o‘tish) | Hodisaning yuqoriga ko‘tarilishini to‘xtatadi |
| Vue: `@submit.prevent` | Vue: `@click.stop` — ehtiyot bo‘ling, analytics va tashqi bosishni aniqlashni buzadi |

::: rare
`document.createElement` / `append` / `remove` (Vue o‘zi qiladi), `innerHTML` (faqat tozalangan HTML bilan — 9-bob), `MutationObserver`, `ResizeObserver` (VueUse `useResizeObserver`), `requestAnimationFrame`, `history.pushState` (router boshqaradi), `matchMedia`, `IndexedDB`, `BroadcastChannel`, Web Workers, `FileReader`. [MDN: Web APIs](https://developer.mozilla.org/en-US/docs/Web/API)
:::

## Retseptlar: tez-tez kerak bo‘ladigan funksiyalar

Quyidagi kichik funksiyalar deyarli har loyihada kerak bo‘ladi. Ularni nusxalab ishlatish mumkin, lekin avval qanday ishlashini tushunib oling.

```js [utils/async.js]
export function debounce(fn, ms = 300) {             // oxirgi chaqiruvdan ms o‘tgach
  let t
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms) }
}

export function throttle(fn, ms = 200) {             // ms ichida ko‘pi bilan bir marta
  let last = 0
  return (...args) => {
    const now = Date.now()
    if (now - last >= ms) { last = now; fn(...args) }
  }
}

export const sleep = ms => new Promise(r => setTimeout(r, ms))

export async function retry(fn, { retries = 3, base = 300 } = {}) {
  for (let attempt = 0; ; attempt++) {
    try { return await fn() }
    catch (e) {
      const retriable = e?.status == null || e.status >= 500 || e.status === 429
      if (!retriable || attempt >= retries) throw e
      const delay = base * 2 ** attempt + Math.random() * base   // exponential backoff + jitter
      await sleep(delay)
    }
  }
}
```
<!--try
// uch marta tez-tez chaqirildi, bajarilgani — oxirgisi
const qidir = debounce(q => console.log('qidirilyapti:', q), 100)
qidir('l'); qidir('lo'); qidir('login')
await sleep(150)

let n = 0
await retry(async () => { n++; console.log(n + '-urinish'); if (n < 3) throw new Error('band'); return 'tayyor' }, { base: 20 })
-->

```js [utils/collections.js]
export const uniqueBy = (arr, key) => [...new Map(arr.map(x => [x[key], x])).values()]
export const chunk = (arr, n) => Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, i * n + n))
export function safeJson(text, fallback = null) {
  try { return JSON.parse(text) } catch { return fallback }
}
```
<!--try
uniqueBy([{ id: 1, v: 'a' }, { id: 2, v: 'b' }, { id: 1, v: 'c' }], 'id')
chunk([1, 2, 3, 4, 5], 2)
safeJson('{"a":1}')
safeJson('buzilgan', {})
-->

::: izoh Oxirgi fayldagi uch funksiya
`uniqueBy` :: Takrorlarni olib tashlaydi: `key` maydoni bir xil bo‘lsa, oxirgisi qoladi.
`chunk` :: Ro‘yxatni `n` tadan bo‘laklarga ajratadi: `[1,2,3,4,5]` → `[[1,2],[3,4],[5]]`.
`safeJson` :: JSON buzilgan bo‘lsa, xato o‘rniga zaxira qiymat qaytaradi.
:::

**Birinchi fayldagi to‘rt funksiya:**

- `debounce` — tez-tez kelgan chaqiruvlardan faqat **oxirgisini** bajaradi: foydalanuvchi yozishdan 300 ms to‘xtagandan keyin.
- `throttle` — belgilangan vaqt ichida **ko‘pi bilan bir marta** bajaradi, qolganini o‘tkazib yuboradi.
- `sleep` — berilgan vaqt kutadi: `await sleep(1000)`.
- `retry` — xato chiqsa, qayta urinadi. Har safar uzoqroq kutadi (300, 600, 1200 ms) va ozgina tasodifiy vaqt qo‘shadi, shunda hamma foydalanuvchi serverga bir paytda qayta urilmaydi. 400-xatolarda qayta urinmaydi: so‘rovning o‘zi noto‘g‘ri.

| | `debounce` | `throttle` |
|---|---|---|
| Qachon bajariladi | Chaqiruvlar to‘xtagach, bir marta | Muntazam, lekin belgilangandan tez emas |
| Misol | Qidiruv maydoni, avtomatik saqlash | Sahifani aylantirish, element surish |

## Tipik xatolar

| Kodda nima bor | Nima bo‘ladi | Qanday tuzatiladi |
|---|---|---|
| `forEach` ichida `await` | So‘rovlar kutilmaydi, kod oldinga o‘tib ketadi | `for...of` yoki `Promise.all` |
| `res.ok` tekshirilmagan | 500 xatosi oddiy ma’lumot deb ko‘rsatiladi | `if (!res.ok) throw …` yoki `$fetch` |
| `props` yoki store’dagi massivga `sort()` | Ota komponentdagi ma’lumot ham o‘zgarib qoladi | `toSorted()` |
| Zaxira qiymat `\|\|` bilan berilgan | `0` va bo‘sh matn ham “yo‘q” deb hisoblanadi | `??` |
| Yuzaki nusxa olingan | Nusxadagi ichki massiv o‘zgarsa, asli ham o‘zgaradi | `structuredClone` |
| Metod obyektdan ajratib berilgan | `this` yo‘qoladi | Strelkali funksiya yoki `.bind` |
| `new Date('2026-12-15')` | Vaqt zonasi tufayli sana bir kunga siljishi mumkin | Sanani matn holida yoki `PlainDate` bilan |
| Tinglovchi yoki taymer to‘xtatilmagan | Komponent yopilgach ham ishlayveradi, xotira to‘ladi | `AbortController`, `onUnmounted` |
| Pul kasr son bilan hisoblangan | `0.1 + 0.2` xatosi | Tiyinda, butun son |

## Xavfsizlik: JavaScript darajasidagi xavflar

::: sec Kod bajarish va HTML kiritish
`eval(str)`, `new Function(str)` va `setTimeout('kod', …)` matnni **kod sifatida bajaradi**. `innerHTML`, `outerHTML` va `document.write` matnni **HTML sifatida** sahifaga qo‘yadi. Shu joylarga foydalanuvchi yozgan matn tushsa, u o‘z skriptini boshqa odamlarning brauzerida ishga tushira oladi (**XSS**). Matn uchun doim `textContent` ishlating. HTML haqiqatan kerak bo‘lsa, avval DOMPurify bilan tozalang (9-bob).
:::

::: sec Prototype pollution
JavaScript’da hamma obyektlar bitta umumiy prototipdan meros oladi. Foydalanuvchidan kelgan JSON’da `__proto__` degan kalit bo‘lsa va uni obyektga ko‘r-ko‘rona ko‘chirsangiz, o‘sha umumiy prototip o‘zgaradi. Natijada **hamma** obyektlarda, masalan, `isAdmin === true` paydo bo‘ladi. Himoya: `__proto__`, `constructor`, `prototype` kalitlarini o‘tkazib yuborish, kelgan ma’lumotni sxema bilan tekshirish (Zod), lug‘at uchun `Map` ishlatish.

```js
function safeMerge(target, src) {
  for (const key of Object.keys(src)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue
    const v = src[key]
    target[key] = v && typeof v === 'object' && !Array.isArray(v)
      ? safeMerge(target[key] ?? {}, v) : v
  }
  return target
}
```
<!--try
safeMerge({ theme: { dark: false, size: 14 } }, { theme: { dark: true } })
safeMerge({}, JSON.parse('{"__proto__": {"isAdmin": true}}')).isAdmin   // undefined — hujum o‘tmadi
-->
:::

::: sec Boshqa JS xavflari
- **`Math.random()`** natijasini oldindan hisoblash mumkin. Token, parol va id uchun `crypto.randomUUID()` yoki `crypto.getRandomValues()`.
- **ReDoS** — `/(a+)+$/` kabi regex uzun matnda juda uzoq hisoblaydi va sahifani qotiradi. Foydalanuvchi matnining uzunligini cheklang.
- **`postMessage`** (oynalar orasida xabar yuborish) — xabar kimdan kelganini `event.origin` bilan tekshiring, yuborayotganda manzil o‘rniga `'*'` yozmang.
- **Ochiq yo‘naltirish** — `location.href = params.get('next')` foydalanuvchini soxta saytga olib ketishi mumkin. Faqat `/` bilan boshlanadigan (lekin `//` emas) ichki manzillarga ruxsat bering.
- **Frontend kodidagi kalit maxfiy emas.** Brauzerga yuborilgan hamma narsani istalgan odam ochib o‘qiydi.
:::

## Yangi: ES2023–ES2026

::: new ECMAScript 2026 — 2026-yil 30-iyunda tasdiqlandi
`Math.sumPrecise`, `Iterator.concat`, `Array.fromAsync`, `Error.isError`, `Map`/`WeakMap` uchun `getOrInsert` va `getOrInsertComputed`, `Uint8Array` uchun base64/hex o‘girish, `JSON.parse` reviver’ida manba matni va `JSON.rawJSON`. Yangi sintaksis yo‘q — faqat standart kutubxona.
:::

| Versiya | Eng foydali qo‘shimchalar | Misol |
|---|---|---|
| ES2023 | o‘zgartirmaydigan massiv metodlari, `findLast` | `arr.toSorted()`, `arr.with(0, x)` |
| ES2024 | `Object.groupBy`, `Promise.withResolvers` | `Object.groupBy(tasks, t => t.status)` |
| ES2025 | Iterator helpers, `Set` metodlari, `Promise.try`, `RegExp.escape`, JSON modullari | `set.union(other)`, `iter.map(f).take(5).toArray()` |
| ES2026 | `Math.sumPrecise`, `Map.getOrInsert`, `Error.isError`, `Array.fromAsync`, base64 | `counts.getOrInsert(key, 0)` |
| ES2027 (kutilmoqda) | **Temporal** | `Temporal.PlainDate.from('2026-12-15')` |

```js
Math.sumPrecise([0.1, 0.2, 0.3])                      // 0.6 — oraliq yaxlitlash xatosisiz
const index = new Map()
index.getOrInsertComputed(task.projectId, () => []).push(task)   // “bo‘lmasa yarat” bitta qatorda
const bytes = Uint8Array.fromBase64(payload)
const all = await Array.fromAsync(paginate('/api/tasks'))       // async iterator → massiv
```

::: tip Yangi API’ni ishlatishdan oldin
Brauzer qo‘llab-quvvatlashini **Baseline** belgisi bo‘yicha tekshiring (MDN va web.dev). Vite/TypeScript sintaksisni eski brauzerga moslashtiradi, lekin yangi **API**larni (masalan `Set.union`) emas — ular uchun polyfill yoki minimal brauzer versiyasi kerak.
:::

## Mashqlar

:::: ex oson | Natijani oldindan ayting: scope
```js
let x = 1
{
  let x = 2
  console.log(x)
}
console.log(x)
const obj = { n: 1 }
const copy = obj
copy.n = 5
console.log(obj.n)
```
::: ans
`2`, `1`, `5`. Blok ichidagi `let x` tashqi `x` ni yashiradi. `copy` va `obj` — bitta obyektga havola, shuning uchun `obj.n` ham 5.
:::
::::

:::: ex o‘rta | Event loop tartibi
Konsolda qanday tartibda chiqadi?
```js
setTimeout(() => console.log('A'), 0)
Promise.resolve().then(() => console.log('B')).then(() => console.log('C'))
console.log('D')
queueMicrotask(() => console.log('E'))
```
::: ans
`D B E C A`. Avval sinxron `D`. Keyin microtask’lar navbat tartibida: `B` (birinchi `then`), `E`; `B` bajarilgach ikkinchi `then` (`C`) navbat oxiriga qo‘shiladi. Microtask’lar tugagach — task: `A`.
:::
::::

:::: ex oson | `this` qayerga ishora qiladi
```js
const project = {
  name: 'CRM',
  print() { return this?.name },
  printLater() { return new Promise(r => setTimeout(() => r(this.name), 0)) },
}
const p = project.print
console.log(project.print(), p())
project.printLater().then(console.log)
```
::: ans
`CRM undefined`, keyin `CRM`. `p()` — oddiy chaqiruv, modul/strict rejimda `this === undefined`, `this?.name` → `undefined`. `printLater` ichidagi arrow funksiya metodning `this` ini oladi.
:::
::::

:::: ex o‘rta | Sayoz nusxa xatosi
Forma qoralamasi uchun `const draft = { ...task }` qilindi va `draft.labels.push('urgent')` bajarildi. Foydalanuvchi “Bekor qilish” bosdi, lekin ro‘yxatda vazifaga `urgent` qo‘shilib qolgan. Sababi va ikkita tuzatish usulini yozing.
::: ans
Spread — sayoz nusxa: `draft.labels` va `task.labels` bitta massiv. Tuzatish: 1) `const draft = structuredClone(toRaw(task))` (Vue’da reaktiv bo‘lsa `toRaw`); 2) o‘zgarmas yangilash: `draft.labels = [...draft.labels, 'urgent']`.
:::
::::

:::: ex oson | Saralash
`[25, 100, 3, 1000].sort()` nima qaytaradi? Asl massivni o‘zgartirmasdan sonlar bo‘yicha o‘sish tartibida saralang.
::: ans
`[100, 1000, 25, 3]` — string sifatida saralanadi. To‘g‘ri: `arr.toSorted((a, b) => a - b)` → `[3, 25, 100, 1000]`.
:::
::::

:::: ex o‘rta | `reduce` va `groupBy`
`tasks` massividan quyidagi obyektni yasang: har `assigneeId` bo‘yicha bajarilmagan vazifalar soni, `null` assignee’lar `"belgilanmagan"` kaliti ostida. Avval `reduce`, keyin `Object.groupBy` bilan yozing.
::: ans
```js
const counts = tasks
  .filter(t => t.status !== 'done')
  .reduce((acc, t) => {
    const k = t.assigneeId ?? 'belgilanmagan'
    acc[k] = (acc[k] ?? 0) + 1
    return acc
  }, {})

const grouped = Object.groupBy(tasks.filter(t => t.status !== 'done'), t => t.assigneeId ?? 'belgilanmagan')
const counts2 = Object.fromEntries(Object.entries(grouped).map(([k, v]) => [k, v.length]))
```
:::
::::

:::: ex o‘rta | Ketma-ket yoki parallel
Sahifa ochilganda `getUser()` (300 ms), `getProjects(userId)` (400 ms, foydalanuvchi id’si kerak) va `getNotifications()` (250 ms) chaqiriladi. Eng tez variantni yozing va umumiy vaqtni hisoblang.
::: ans
```js
const [user, notifications] = await Promise.all([getUser(), getNotifications()])
const projects = await getProjects(user.id)
```
`getUser` va `getNotifications` parallel: max(300, 250) = 300 ms, keyin `getProjects` 400 ms — jami ≈ 700 ms. Yanada yaxshisi: `notifications` ni kutmasdan `Promise.all([getUser().then(u => getProjects(u.id)), getNotifications()])` — max(700, 250) = 700 ms, lekin bildirishnomalar loyihalarni to‘smaydi.
:::
::::

:::: ex o‘rta | `allSettled` qachon kerak
Dashboard’da 5 ta mustaqil vidjet bor. Bittasining API’si 500 qaytarsa, qolganlari baribir ko‘rinishi kerak. `Promise.all` ishlatilsa nima bo‘ladi? To‘g‘ri kodni yozing.
::: ans
`Promise.all` birinchi xatoda reject qiladi — qolgan muvaffaqiyatli natijalar ham yo‘qoladi. To‘g‘ri:
```js
const results = await Promise.allSettled(widgets.map(w => w.load()))
results.forEach((r, i) => {
  if (r.status === 'fulfilled') widgets[i].data = r.value
  else widgets[i].error = r.reason
})
```
:::
::::

:::: ex qiyin | Debounce + bekor qilish
Qidiruv maydoni uchun funksiya yozing: foydalanuvchi yozishni to‘xtatgandan 300 ms o‘tgach so‘rov yuborilsin; yangi so‘rov ketsa eskisi bekor qilinsin; 2 belgidan qisqa so‘rov yuborilmasin.
::: ans
```js
let controller
const runSearch = async q => {
  controller?.abort()
  if (q.trim().length < 2) return []
  controller = new AbortController()
  try {
    const res = await fetch(`/api/tasks?q=${encodeURIComponent(q)}`, { signal: controller.signal })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch (e) {
    if (e.name === 'AbortError') return null
    throw e
  }
}
export const search = debounce(q => runSearch(q).then(r => r && render(r)), 300)
```
Vue’da xuddi shu narsa `watchDebounced` (VueUse) va `onWatcherCleanup` bilan qisqaroq yoziladi — 4–5-boblar.
:::
::::

:::: ex qiyin | Prototype pollution’ni toping
Quyidagi funksiya URL query’dan sozlamalarni birlashtiradi. Hujumchi qanday so‘rov yuboradi va natija nima bo‘ladi? Tuzating.
```js
function merge(t, s) {
  for (const k in s) {
    if (typeof s[k] === 'object') merge(t[k] ??= {}, s[k])
    else t[k] = s[k]
  }
}
merge(settings, JSON.parse(params.get('prefs')))
```
::: ans
`?prefs={"__proto__":{"isAdmin":true}}` — `JSON.parse` `__proto__` ni oddiy kalit sifatida yaratadi, `t['__proto__']` esa `Object.prototype` ga ishora qiladi va `isAdmin: true` hamma obyektlarga qo‘shiladi. Tuzatish: `Object.keys` bilan aylanib, `__proto__`/`constructor`/`prototype` kalitlarini o‘tkazib yuborish (bobdagi `safeMerge`), yaxshisi — kiruvchi ma’lumotni Zod sxemasi bilan faqat ruxsat etilgan maydonlarga cheklash.
:::
::::

:::: ex oson | Pul hisoblash
Savatchada narxlar so‘mda kasr bilan keladi: `[19999.9, 0.1, 0.2]`. Yig‘indini to‘g‘ri hisoblash uchun ikki usulni ayting.
::: ans
1) Butun birlikka o‘tkazish: `prices.reduce((s, p) => s + Math.round(p * 100), 0) / 100`. 2) ES2026 `Math.sumPrecise(prices)`. Eng to‘g‘ri yechim — serverdan summalarni butun son (tiyin) sifatida olish va faqat ko‘rsatishda `Intl.NumberFormat` bilan formatlash.
:::
::::

:::: ex o‘rta | Map yoki obyekt
Kanban doskasida 2000 ta vazifa bor. Drag & drop paytida id bo‘yicha vazifani tez-tez topish va yangilash kerak, hamda ustunlar tartibini saqlash kerak. Qaysi tuzilmani tanlaysiz va nega?
::: ans
`Map<id, Task>` — id bo‘yicha O(1) qidiruv va yangilash, qo‘shilish tartibi saqlanadi, tez-tez qo‘shish/o‘chirishga mo‘ljallangan. Ustunlar uchun alohida `Record<Status, string[]>` (faqat id’lar tartibi). `tasks.find(...)` har harakatda 2000 elementni aylanadi. Vue’da katta `Map` uchun `shallowRef` bilan almashtirish usulini 4-bobda ko‘ramiz.
:::
::::

:::: ex oson | Satr va regex
Foydalanuvchi teglarni bitta maydonga yozadi: `" ui, API ,, ops "`. Undan kichik harfli, takrorlanmaydigan, bo‘sh elementsiz massiv yasang. Keyin vazifa kodi `"PRJ-142"` dan loyiha prefiksi va raqamini ajrating.
::: ans
```js
const tags = [...new Set(
  input.split(',').map(s => s.trim().toLowerCase()).filter(Boolean)
)]                                              // ['ui', 'api', 'ops']

const m = 'PRJ-142'.match(/^([A-Z]+)-(\d+)$/)
if (m) { const [, prefix, num] = m; console.log(prefix, Number(num)) }   // 'PRJ' 142
```
`split` bo‘sh elementlar beradi (`,,`) — `filter(Boolean)` ularni olib tashlaydi; `Set` takrorlarni. `match` mos kelmasa `null` qaytaradi — tekshirmasdan destructure qilish xato beradi.
:::
::::

:::: ex o‘rta | `fetch` o‘rovchisi
`api(path, { method, body, query })` funksiyasini yozing: JSON yuborsin va qabul qilsin, query parametrlarini to‘g‘ri kodlasin, 4xx/5xx javobda `ApiError` (status bilan) tashlasin, 204 javobda `null` qaytarsin.
::: ans
```js
async function api(path, { method = 'GET', body, query } = {}) {
  const url = new URL(path, location.origin)
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v != null && v !== '') url.searchParams.set(k, String(v))
  }
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) throw await ApiError.fromResponse(res)
  if (res.status === 204) return null
  return res.json()
}
await api('/api/tasks', { query: { status: 'todo', q: 'a&b', page: 2 } })
```
`URLSearchParams` `&` ni `%26` ga kodlaydi; bo‘sh filtrlar yuborilmaydi; `res.ok` tekshiruvi 404/500 ni xatoga aylantiradi. Nuxt’dagi `$fetch` xuddi shu ishlarni bajaradi (6-bob).
:::
::::

:::: ex o‘rta | Sozlamalarni saqlash
Jadval ustunlari ko‘rinishi `{ title: true, assignee: true, dueDate: false }` ko‘rinishida `localStorage` da saqlansin. Yangi ustun (`priority`) qo‘shilganda eski saqlangan sozlama bilan ham ishlashi, buzilgan qiymatda esa ilova yiqilmasligi kerak.
::: ans
```js
const DEFAULT_COLS = { title: true, assignee: true, dueDate: true, priority: true }
function loadCols() {
  try {
    const saved = JSON.parse(localStorage.getItem('cols') ?? '{}')
    return { ...DEFAULT_COLS, ...saved }          // yangi ustunlar default bilan to‘ladi
  } catch {
    return { ...DEFAULT_COLS }                     // buzilgan JSON yoki saqlash taqiqlangan
  }
}
const saveCols = cols => localStorage.setItem('cols', JSON.stringify(cols))
```
Spread tartibi muhim: default oldin, saqlangan qiymat keyin — foydalanuvchi tanlovi ustun bo‘ladi, yangi kalitlar esa defaultdan keladi.
:::
::::

:::: ex oson | Sana hisoblash
`dueDate: '2026-12-15'` (faqat sana). Toshkent vaqti bilan bugun 2026-yil 13-dekabr. Nechi kun qolganini hisoblaydigan funksiya yozing va `new Date('2026-12-15')` nega xavfli ekanini tushuntiring.
::: ans
```js
function daysLeft(due, today = new Date()) {
  const [y, m, d] = due.split('-').map(Number)
  const end = new Date(y, m - 1, d)                       // mahalliy yarim tun
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  return Math.round((end - start) / 86_400_000)           // 2
}
// Temporal bilan: Temporal.Now.plainDateISO('Asia/Tashkent').until(Temporal.PlainDate.from(due)).days
```
`new Date('2026-12-15')` UTC yarim tun sifatida o‘qiladi; UTC dan g‘arbdagi zonalarda bu 14-dekabr bo‘lib ko‘rinadi, vaqt qismi tufayli kunlar farqi ham kasr chiqadi. Sana va vaqtni aralashtirmaslik uchun qismlardan mahalliy sana yasash yoki Temporal `PlainDate`.
:::
::::

:::: ex o‘rta | Event delegation
Kanban ustunida 300 ta karta bor. Har kartaning “O‘chirish” tugmasi va kartaning o‘ziga bosish (ochish) bor. Vue’siz, bitta listener bilan ikkalasini ajratib ishlaydigan kod yozing.
::: ans
```js
column.addEventListener('click', e => {
  const card = e.target.closest('[data-task-id]')
  if (!card) return
  const id = card.dataset.taskId
  if (e.target.closest('[data-action="delete"]')) {
    deleteTask(id)                       // tugma bosildi — kartani ochmaymiz
    return
  }
  openTask(id)
})
```
Hodisa bubbling tufayli ustunga yetib keladi; `closest` bosilgan joydan yuqoriga qarab tugma yoki kartani topadi. `stopPropagation` kerak emas — `return` yetarli.
:::
::::

::: q
1. Closure nima va Vue composables unga qanday tayanadi?
   = Closure — funksiya o‘zi yaratilgan muhitdagi o‘zgaruvchilarni tashqi funksiya tugaganidan keyin ham eslab qolishi. Composable aynan shunga tayanadi: `useCounter()` ichidagi `const count = ref(0)` qaytarilgan `inc` funksiyasi orqali yashab qoladi va har chaqiruv **o‘z** holatini oladi. [Qatorma-qator ko‘ring](#lab-closure)
2. `this` qanday aniqlanadi — to‘rtta qoidani ayting.
   = Funksiya **qanday chaqirilganiga** qarab:

   1. `new Fn()` — yangi yaratilgan obyekt;
   2. `fn.call(x)`, `apply`, `bind` — aniq berilgan `x`;
   3. `obj.fn()` — nuqtadan oldingi obyekt;
   4. oddiy `fn()` — strict rejimda `undefined`.

   Arrow funksiya bu qoidalardan tashqarida: uning o‘z `this` i yo‘q, yozilgan joydagi tashqi `this` ni oladi.
3. `??` va `||` qachon har xil natija beradi?
   = Chap tomonda `0`, `''`, `false` yoki `NaN` turganda. `||` har qanday falsy qiymatda o‘ng tomonni oladi, `??` esa faqat `null` va `undefined` da. Masalan, chegirma 0 bo‘lsa `discount || 10` xato ravishda 10 beradi, `discount ?? 10` esa 0 ni saqlaydi.
4. Qaysi massiv metodlari asl massivni o‘zgartiradi? Vue’da bu nega muhim?
   = `push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`, `fill`, `copyWithin`. Yangi nusxa qaytaradigan juftlari: `toSorted`, `toReversed`, `toSpliced`, `with`. Vue’da `props.tasks.sort()` yozsangiz, ota komponent yoki store’dagi massivni bildirmasdan o‘zgartirasiz; `computed` ichida esa har hisoblashda yon ta’sir beradi. `toSorted()` yoki `[...tasks].sort()` ishlating.
5. `map`, `filter`, `find`, `reduce` — har biri nima qaytaradi?
   = - `map` — xuddi shu uzunlikdagi **yangi massiv**.
   - `filter` — shartga mos elementlardan yangi massiv (bo‘sh bo‘lishi mumkin).
   - `find` — birinchi mos **element** yoki `undefined`.
   - `reduce` — bitta yig‘ilgan **qiymat**: son, obyekt, `Map` — nimani boshlang‘ich qilib bersangiz.
6. Nega `forEach` ichidagi `await` kutilgandek ishlamaydi?
   = `forEach` callback qaytargan Promise’ni tashlab yuboradi: hech kimni kutmaydi, undan keyingi qator darhol ishlaydi, xatolar esa ushlanmay qoladi. Ketma-ket kerak bo‘lsa — `for (const x of xs) await save(x)`, parallel — `await Promise.all(xs.map(save))`.
7. `fetch` qachon reject qiladi va 404 javobni qanday aniqlaysiz?
   = Faqat javob umuman kelmaganda: tarmoq yo‘q, DNS yoki TLS xatosi, CORS blokladi, `AbortController` bekor qildi. 404 va 500 — kelgan javob, shuning uchun `res.ok` ni o‘zingiz tekshirasiz: `if (!res.ok) throw new Error('HTTP ' + res.status)`.
8. `Promise.all` va `Promise.allSettled` farqi nima?
   = `Promise.all` bittasi rad etilsa darhol rad etiladi (qolganlari davom etadi, lekin natijasi yo‘qoladi) — hammasi birga kerak bo‘lganda. `Promise.allSettled` hammasini kutadi va har biri uchun `{ status, value }` yoki `{ status, reason }` beradi — dashboard’dagi mustaqil bloklar kabi qisman natija ham foydali bo‘lganda.
9. Microtask va task farqi nima; `nextTick` qaysi biriga tayanadi?
   = **Task** — event loop har aylanishda bittadan oladigan ish: `setTimeout`, hodisa, tarmoq callback’i. **Microtask** — Promise `then`, `await` davomi, `queueMicrotask`: joriy kod tugashi bilan navbat butunlay bo‘shaguncha, keyingi task va ekranni chizishdan oldin bajariladi. Vue yangilanishlarni microtask’da yig‘ib qo‘llaydi, `nextTick` ham o‘sha Promise’ga ulanadi. [Event loop simulyatsiyasi](#lab-event-loop)
10. `structuredClone` va spread nusxaning farqi nima?
   = Spread (`{...a}`) faqat birinchi qavatni nusxalaydi: ichki obyekt va massivlar umumiy qoladi, ularni o‘zgartirsangiz asl ham o‘zgaradi. `structuredClone(a)` hamma qavatni, `Date`, `Map`, `Set` va aylanma havolalarni ham mustaqil nusxalaydi. Lekin funksiya, DOM tugun yoki Vue proxy’sini nusxalay olmaydi — xato beradi (avval `toRaw`). [Xotirada ko‘ring](#lab-havola)
11. `localStorage` ga nima saqlash mumkin va nima mumkin emas?
   = Mumkin: shu brauzerga tegishli, maxfiy bo‘lmagan qulayliklar — mavzu, filtr, qoralama, yopilgan banner. U faqat satr saqlaydi (taxminan 5 MB) va sinxron ishlaydi, shuning uchun `JSON.stringify` va `try/catch` bilan. Mumkin emas: token, parol, shaxsiy ma’lumot — sahifadagi har qanday skript, jumladan XSS, uni o‘qiy oladi.
:::

::: src
- [MDN: JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)
- [javascript.info — The Modern JavaScript Tutorial](https://javascript.info/)
- [MDN: The event loop](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model)
- [MDN: Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)
- [MDN: Intl](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl)
- [MDN: String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)
- [MDN: Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
- [MDN: Web Storage API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API)
- [javascript.info: Regular expressions](https://javascript.info/regular-expressions)
- [TC39: finished proposals](https://github.com/tc39/proposals/blob/main/finished-proposals.md)
- [InfoWorld: ECMAScript 2026 specification approved (2026-07)](https://www.infoworld.com/article/4193461/ecmascript-2026-specification-approved.html)
- [Igalia: Temporal reaches Stage 4 (2026-03)](https://www.igalia.com/chats/temporal-stage-4)
- [OWASP: Prototype Pollution Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Prototype_Pollution_Prevention_Cheat_Sheet.html)
:::
