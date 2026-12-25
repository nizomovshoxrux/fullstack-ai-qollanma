---
num: 7
title: Algoritmlar va ma’lumot tuzilmalari
short: Algoritmlar
en: Algorithms & data structures — for working developers
zone: coral
zonename: Fikrlash
roadmap: DSA asoslari
time: 8–10 soat
versions: JavaScript (ES2026) · LeetCode Easy–Medium darajasi
lead: Bu bob olimpiada uchun emas. Savol oddiy: 50 ta yozuvda uchgan kod 50 000 tada nega server vaqtini yeb qo‘yadi va qaysi tuzilma buni tuzatadi. Har g‘oyani avval ko‘z bilan ko‘rasiz, keyin yozasiz — suhbatlarda ham aynan shu o‘nta naqsh so‘raladi.
---

## Big-O: o‘sish sur’ati

**Vazifasi.** Kodni ishga tushirmasdan “ma’lumot 100 baravar ko‘paysa, nima bo‘ladi?” degan savolga javob berish.

::: sim bigo | n ni 10 dan 10 milliongacha suring, keyin o‘z qurilmangizda o‘lchang.
:::

Big-O doimiy ko‘paytuvchini va kichik qo‘shiluvchini tashlaydi: `3n + 20` → `O(n)`. Hisoblash qoidalari:

| Kod | Murakkabligi |
|---|---|
| Oddiy amal, `map.get(k)`, `arr[i]` | O(1) |
| Bitta sikl, `filter`, `includes`, `indexOf`, spread `[...a]` | O(n) |
| Sikl ichida sikl | O(n²) |
| `sort()` | O(n log n) |
| Har qadamda yarmini tashlash | O(log n) |
| Ketma-ket ikki sikl | O(n) + O(n) = O(n) |

::: warn Yashirin sikllar
Eng ko‘p uchraydigan O(n²) ikkita `for` ga o‘xshamaydi:

```js
orders.map(o => users.find(u => u.id === o.userId))        // find — sikl
list.reduce((acc, x) => [...acc, f(x)], [])                // spread har safar nusxalaydi
for (const id of ids) if (!seen.includes(id)) …            // includes — sikl
for (const o of orders) await db.query('… WHERE id = $1')  // N+1: eng qimmati
```

Yechim deyarli doim bitta: **avval `Map` yoki `Set` yasab oling**, keyin bir marta aylaning.
:::

**Xotira** ham o‘lchanadi. `Set` yasash O(n) xotira oladi — vaqtni xotira evaziga sotib olasiz. 10 GB faylni xotiraga o‘qish o‘rniga stream ishlatish — teskari savdo.

## Massiv va hash jadval

**Vazifasi.** Massiv — tartib va raqam bo‘yicha tez olish. Hash jadval (`Map`, `Set`, obyekt) — **kalit** bo‘yicha tez topish.

::: sim hash-jadval | Bir necha ism qo‘shing, keyin “Yomon xesh” ni yoqing: zanjirlar qanday uzayadi?
:::

| Amal | Massiv | `Map` / `Set` |
|---|---|---|
| Raqam bo‘yicha olish | O(1) | — |
| Qiymat bo‘yicha qidirish | O(n) | O(1) |
| Oxiriga qo‘shish | O(1) | O(1) |
| **Boshiga** qo‘shish, o‘rtadan o‘chirish | O(n) — hammasi suriladi | O(1) |
| Tartib | bor | qo‘shilish tartibi |

::: api new Map(list.map(x => [x.id, x])) · Object.groupBy() · Map.getOrInsert() ¦ uch qolip
```js
const byId = new Map(users.map(u => [u.id, u]))               // indeks
orders.map(o => ({ ...o, user: byId.get(o.userId) }))         // JOIN, O(n + m)

const byCity = Object.groupBy(users, u => u.city)             // guruhlash
const count = new Map()                                       // sanash
for (const w of words) count.set(w, (count.get(w) ?? 0) + 1)
```

2026-yildan hamma brauzerda `count.getOrInsert(w, 0)` ham bor.

**Obyektmi yoki `Map`?** Kalitlar oldindan ma’lum bo‘lsa (`user.name`) — obyekt. Kalitlar ma’lumotdan kelsa — `Map`: istalgan turdagi kalit, `size`, va `__proto__` kabi xavfli nomlar muammo emas.
:::

## Saralash va ikkilik qidiruv

::: sim ikkilik | Sonni bosing va `lo`, `mid`, `hi` ni kuzating. Pastda o‘yin bor: 1000 tadan 10 urinishda toping.
:::

Ikkilik qidiruv faqat “massivdan son topish” emas. Umumiy ko‘rinishi — **“yo‘q, yo‘q, …, ha, ha” chegarasini topish**: `git bisect` (qaysi commit buzdi), “qaysi eng kichik server yetadi”, bazadagi indeks.

```js
// x dan kichik bo‘lmagan birinchi o‘rin
function lowerBound(a, x) {
  let lo = 0, hi = a.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (a[mid] < x) lo = mid + 1
    else hi = mid
  }
  return lo
}
```
<!--try
lowerBound([1, 3, 5, 7], 5)     // 2 — topildi
lowerBound([1, 3, 5, 7], 4)     // 2 — qo‘yiladigan joyi
lowerBound([1, 3, 5, 7], 9)     // 4 — hammasi kichik
-->

::: sim saralash | “Deyarli saralangan” ma’lumotda kim yutadi? Teskarisida-chi?
:::

::: api arr.toSorted((a, b) => …) ¦ amalda
```js
[10, 9, 1].sort()                                   // [1, 10, 9] — matn sifatida!
[10, 9, 1].toSorted((a, b) => a - b)                // [1, 9, 10], asl massiv o‘zgarmaydi
users.toSorted((a, b) => a.city.localeCompare(b.city, 'uz') || b.age - a.age)
```

`sort()` massivning **o‘zini** o‘zgartiradi — Vue va React holatida xato manbai. Katta jadvalni brauzerda emas, bazada `ORDER BY … LIMIT` bilan saralang.
:::

## Stek, navbat, uyum

**Stek** — oxirgi kirgan birinchi chiqadi (`push`/`pop`): undo, qavslarni tekshirish, chuqurlikka yurish. **Navbat** — birinchi kirgan birinchi chiqadi: vazifalar, kenglikka yurish. JavaScript’da `shift()` O(n), katta navbat uchun ko‘rsatkichli massiv yoki bog‘langan ro‘yxat ishlatiladi.

::: sim uyum | 3 ni qo‘shing, keyin eng kichigini oling: daraxt va massiv birga o‘zgaradi.
:::

**Uyum (heap)** — “eng muhimini” tez beradigan navbat: muddatli vazifalar, million yozuvdan eng katta 10 tasi (to‘liq saralash shart emas), Dijkstra.

## Rekursiya va daraxtlar

**Vazifasi.** O‘ziga o‘xshash qismlardan iborat ma’lumot: papkalar, izohlar, menyu, DOM, JSON.

::: sim rekursiya | Stek varaqlarini kuzating. Ikkinchi ssenariy — unutilgan baza, uchinchisi — memo bilan tejash.
:::

Bazadan daraxt odatda **tekis ro‘yxat** bo‘lib keladi: `{ id, parentId }`. Uni bir yurishda daraxtga aylantirish — eng foydali qoliplardan biri (mashqda yozasiz):

```js
const byId = new Map(rows.map(r => [r.id, { ...r, children: [] }]))
const roots = []
for (const n of byId.values()) (byId.get(n.parentId)?.children ?? roots).push(n)
```

| Yurish | Tuzilma | Qachon |
|---|---|---|
| Chuqurlikka (DFS) | rekursiya yoki stek | hajm hisoblash, chop etish, sikl topish |
| Kenglikka (BFS) | navbat | qatlam-qatlam, eng qisqa yo‘l |

## Graflar

**Vazifasi.** Bog‘lanishlar: kim kimga obuna, qaysi paket qaysisiga bog‘liq, qaysi bosqich qaysisidan keyin.

::: sim graf | Botqoq xaritasida BFS va Dijkstra’ni solishtiring. Keyin o‘zingiz devor chizing.
:::

| Savol | Algoritm |
|---|---|
| Eng kam qadamli yo‘l | BFS |
| Eng arzon yo‘l (narxlar har xil) | Dijkstra, A* |
| Nima nimadan oldin? (npm, CI, migratsiya) | Topologik tartiblash |
| Aylana bog‘liqlik bormi? | DFS yoki topologik tartiblashdagi qoldiq |
| Nechta alohida guruh? | BFS/DFS har ko‘rilmagan tugundan |

`circular dependency` xatosi — aynan grafdagi sikl. Git tarixi — sikli yo‘q graf (DAG).

::: sim tuzilmalar | Avval toping, keyin kartochkani aylantiring.
:::

## O‘nta naqsh

Ko‘p masalalar shu qoliplardan biriga tushadi. Masalani o‘qib, avval **qaysi naqsh** ekanini ayting:

| Belgi | Naqsh | Misol |
|---|---|---|
| “Bormi?”, “takrormi?”, “nechta?” | Hash jadval | dublikat email, so‘z chastotasi |
| Saralangan ma’lumot, “chegara” | Ikkilik qidiruv | narx oralig‘i, `git bisect` |
| Ketma-ket bo‘lak, “eng uzun / eng ko‘p” | Sirpanuvchi oyna | daqiqadagi so‘rovlar soni |
| Saralangan massivda juftlik | Ikki ko‘rsatkich | yig‘indi, ikki ro‘yxatni birlashtirish |
| Ochildi — yopildi | Stek | qavslar, HTML teglari, undo |
| Eng katta k ta | Uyum | top-10 mahsulot |
| O‘ziga o‘xshash tuzilma | Rekursiya | izohlar daraxti |
| Eng qisqa yo‘l, qatlamlar | BFS | do‘stning do‘sti |
| Oldin — keyin | Topologik tartiblash | CI bosqichlari |
| Bir xil kichik masala takrorlanadi | Dinamik dasturlash (memo) | matnlar o‘xshashligi, tangalar |

::: tip Suhbatda qanday javob berish
1. Shartni o‘z so‘zingiz bilan qayta ayting, chekka holatlarni so‘rang: bo‘sh, bitta element, takrorlar.
2. Sodda yechimni ayting va murakkabligini baholang: “O(n²) ishlaydi, lekin…”.
3. Naqshni toping, yaxshilang, keyin yozing.
4. Kichik misolda qo‘lda yurib chiqing. Shu yurish jim yozilgan koddan ko‘proq ball beradi.
:::

## Tipik xatolar

- **Erta optimallashtirish.** 200 elementda `find` — muammo emas. Avval o‘lchang (DevTools → Performance, `EXPLAIN ANALYZE`), keyin tuzating.
- **Aylanayotgan massivni o‘zgartirish.** `forEach` ichida `splice` — elementlar sakrab ketadi. `filter` ishlating.
- **`<=` va `<`** ikkilik qidiruvda: oraliq `[lo, hi)` mi yoki `[lo, hi]` mi — boshida tanlang va oxirigacha amal qiling.
- **Rekursiyada baza yo‘q** yoki har chaqiruv bazaga yaqinlashmaydi.
- **BFS’da tugunni navbatdan olganda belgilash** (qo‘yganda emas): bitta tugun navbatga minglab marta tushadi.
- **Foydalanuvchi uzunligini boshqaradigan O(n²) yoki regex** — DoS. `(a+)+$` kabi regex 30 ta belgida serverni to‘xtatadi (ReDoS). Uzunlikni cheklang.

## Mashqlar

Testlar tezlikni ham o‘lchaydi: sodda O(n²) yechim katta kirishda vaqtga sig‘maydi.

:::: ex oson | Eng ko‘p uchragan so‘zlar
`topWords(text, k)` matndagi eng ko‘p uchragan `k` ta so‘zni `[so‘z, son]` juftliklari qilib qaytarsin: ko‘pidan kamiga, son teng bo‘lsa — alifbo bo‘yicha. Katta-kichik harf farqlanmaydi, so‘z — harflar va apostroflar ketma-ketligi.
::: ans
```js
function topWords(text, k) {
  const count = new Map()
  for (const w of text.toLowerCase().match(/[\p{L}‘’ʻʼ']+/gu) ?? []) count.set(w, (count.get(w) ?? 0) + 1)
  return [...count].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, k)
}
```
Sanash — O(n), saralash — O(m log m), bu yerda m — turli so‘zlar soni.
:::
::::

:::: ex oson | Yashirin sikl
Bu kod 200 ta buyurtmada ishlaydi, 50 000 tada brauzer qotadi. Natijasini o‘zgartirmasdan tezlashtiring: `attachUsers(orders, users)` har buyurtmaga `user` qo‘shadi (topilmasa — `null`), kirish massivlarini o‘zgartirmaydi.
::: ans
```js
function attachUsers(orders, users) {
  const byId = new Map(users.map(u => [u.id, u]))
  return orders.map(o => ({ ...o, user: byId.get(o.userId) ?? null }))
}
```
O(n · m) → O(n + m). Bazadagi `JOIN` ham aynan shuni qiladi (hash join).
:::
::::

:::: ex o‘rta | Ikkilik qidiruv
`lowerBound(a, x)` — saralangan massivda `x` dan **kichik bo‘lmagan** birinchi element o‘rnini qaytarsin (hammasi kichik bo‘lsa — `a.length`). Uning yordamida `countInRange(a, from, to)` ni yozing: `from <= v <= to` bo‘lgan elementlar soni. Ikkalasi O(log n).
::: ans
```js
function lowerBound(a, x) {
  let lo = 0, hi = a.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (a[mid] < x) lo = mid + 1
    else hi = mid
  }
  return lo
}
function countInRange(a, from, to) {
  let lo = 0, hi = a.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (a[mid] <= to) lo = mid + 1
    else hi = mid
  }
  return Math.max(0, lo - lowerBound(a, from))
}
```
Ikkinchi sikl — `upperBound`: `to` dan katta birinchi o‘rin. Bazada `WHERE price BETWEEN …` indeks bo‘yicha xuddi shunday ishlaydi.
:::
::::

:::: ex o‘rta | Qavslar to‘g‘rimi?
`checkBrackets(code)` — `()[]{}` juftliklarini tekshirsin. Hammasi joyida bo‘lsa `-1`, aks holda **birinchi xato belgi o‘rni**: noto‘g‘ri yopuvchi yoki yopilmay qolgan **eng birinchi** ochuvchi. Tirnoq ichidagi (`'…'`, `"…"`, `` `…` ``) qavslar hisobga olinmasin, `\` keyingi belgini ekranlaydi.
::: ans
```js
function checkBrackets(code) {
  const pair = { ')': '(', ']': '[', '}': '{' }
  const stack = []
  let quote = null
  for (let i = 0; i < code.length; i++) {
    const c = code[i]
    if (c === '\\') { i++; continue }
    if (quote) { if (c === quote) quote = null; continue }
    if (c === '"' || c === "'" || c === '`') quote = c
    else if (c === '(' || c === '[' || c === '{') stack.push([c, i])
    else if (pair[c]) {
      const top = stack.pop()
      if (!top || top[0] !== pair[c]) return i
    }
  }
  return stack.length ? stack[0][1] : -1
}
```
Muharrirdagi qizil chiziq, JSON va HTML parser’lari shu steksiz ishlamaydi.
:::
::::

:::: ex o‘rta | Eng band daqiqa
`times` — so‘rov kelgan vaqtlar (ms, o‘sish tartibida). `peak(times, windowMs)` istalgan `windowMs` uzunlikdagi oraliqda **eng ko‘p nechta** so‘rov bo‘lganini qaytarsin: oraliq `[t, t + windowMs)`. 200 000 ta yozuvda ham tez ishlasin.
::: ans
```js
function peak(times, windowMs) {
  let best = 0, left = 0
  for (let right = 0; right < times.length; right++) {
    while (times[right] - times[left] >= windowMs) left++
    best = Math.max(best, right - left + 1)
  }
  return best
}
```
Sirpanuvchi oyna: `left` va `right` faqat oldinga yuradi, shuning uchun ichidagi `while` ga qaramay jami O(n).
:::
::::

:::: ex o‘rta | Izohlar daraxti
Bazadan izohlar tekis ro‘yxat bo‘lib keladi: `{ id, parentId, text }`, tartibi ixtiyoriy. `buildTree(rows)` — ichma-ich daraxt (`children`), har qavatda `id` bo‘yicha o‘sish tartibida. Otasi topilmagan izoh ildizga tushsin. `flatten(tree)` — ekranga chiqarish uchun `[{ id, depth }]`, chuqurlikka yurish tartibida.
::: ans
```js
function buildTree(rows) {
  const sorted = rows.toSorted((a, b) => a.id - b.id)
  const byId = new Map(sorted.map(r => [r.id, { ...r, children: [] }]))
  const roots = []
  for (const n of byId.values()) (byId.get(n.parentId)?.children ?? roots).push(n)
  return roots
}
function flatten(tree, depth = 0) {
  return tree.flatMap(n => [{ id: n.id, depth }, ...flatten(n.children, depth + 1)])
}
```
Avval saralab, keyin tarqatsak, har `children` o‘zi tartibli chiqadi. Bazada xuddi shu ishni `WITH RECURSIVE` bajaradi: [3-tom](#t3-bob-1).
:::
::::

:::: ex qiyin | Bosqichlar tartibi
`order(jobs)` — `{ test: ['build'], deploy: ['test', 'lint'], build: [], lint: [] }` ko‘rinishidagi obyekt: kalit — bosqich, qiymat — undan **oldin** bajarilishi shartlar. Bajarish tartibini qaytaring (bir vaqtda bir nechta mumkin bo‘lsa — alifbo bo‘yicha). Aylana bo‘lsa — `Error`, xabarida `aylana` so‘zi bo‘lsin; noma’lum bosqichga ishora bo‘lsa ham `Error`.
::: ans
```js
function order(jobs) {
  const need = new Map(), next = new Map()
  for (const j of Object.keys(jobs)) { need.set(j, jobs[j].length); next.set(j, []) }
  for (const [j, deps] of Object.entries(jobs)) for (const d of deps) {
    if (!next.has(d)) throw new Error(`Noma’lum bosqich: ${d}`)
    next.get(d).push(j)
  }
  const ready = [...need].filter(([, n]) => n === 0).map(([j]) => j).sort()
  const out = []
  while (ready.length) {
    const j = ready.shift()
    out.push(j)
    for (const k of next.get(j)) {
      need.set(k, need.get(k) - 1)
      if (need.get(k) === 0) { ready.push(k); ready.sort() }
    }
  }
  if (out.length < need.size) throw new Error('Bog‘liqlikda aylana bor')
  return out
}
```
Kahn algoritmi: “hech kimni kutmayotganlar”ni birma-bir olamiz. Kimdir qolib ketgan bo‘lsa — ular bir-birini kutmoqda.
:::
::::

:::: ex qiyin | LRU kesh
`LRU` klassini yozing: `new LRU(sig‘im)`, `get(k)` (yo‘q bo‘lsa `undefined`), `set(k, v)`, `size`. Sig‘im to‘lsa **eng uzoq vaqt ishlatilmagan** kalit chiqarilsin; `get` ham “ishlatish” hisoblanadi. Hamma amal O(1).
::: ans
```js
class LRU {
  #m = new Map()
  constructor(cap) { this.cap = cap }
  get size() { return this.#m.size }
  get(k) {
    if (!this.#m.has(k)) return undefined
    const v = this.#m.get(k)
    this.#m.delete(k)
    this.#m.set(k, v)          // oxiriga ko‘chdi — endi eng yangisi
    return v
  }
  set(k, v) {
    this.#m.delete(k)
    this.#m.set(k, v)
    if (this.#m.size > this.cap) this.#m.delete(this.#m.keys().next().value)
  }
}
```
`Map` qo‘shilish tartibini eslab qoladi — birinchi kalit doim eng eskisi. Boshqa tillarda hash jadval + ikki tomonlama ro‘yxat kerak bo‘ladi. Redis’dagi `allkeys-lru` ham shu g‘oya.
:::
::::

:::: ex qiyin | “Balki … demoqchimisiz?”
`distance(a, b)` — bir so‘zni ikkinchisiga aylantirish uchun eng kam amal (qo‘shish, o‘chirish, almashtirish) soni. `suggest(word, dict)` — lug‘atdagi eng yaqin so‘z; masofa so‘z uzunligining yarmidan katta bo‘lsa yoki 3 dan oshsa — `null`. Teng bo‘lsa — lug‘atda birinchi kelgani.
::: ans
```js
function distance(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(
        prev[j] + 1,
        cur[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      )
    }
    prev = cur
  }
  return prev[b.length]
}
function suggest(word, dict) {
  let best = null, min = Math.min(3, Math.floor(word.length / 2)) + 1
  for (const w of dict) {
    const d = distance(word, w)
    if (d < min) { min = d; best = w }
  }
  return best
}
```
Dinamik dasturlash: har katak uch qo‘shnisidan hisoblanadi, jadvalning faqat ikki qatori kerak. `git stauts` deb yozsangiz, Git “most similar command is status” ni shu bilan topadi.
:::
::::

:::: ex oson | Qaysi naqsh?
Har biriga naqsh va taxminiy murakkablikni yozing:

1. Yangi ro‘yxatdan o‘tgan 10 000 ta email ichida takrorlar bormi?
2. 5 million buyurtmadan eng qimmat 20 tasi.
3. Foydalanuvchi oxirgi 60 soniyada 100 tadan ko‘p so‘rov yubordimi?
4. A shahardan B ga eng kam almashish bilan qanday boriladi?
5. Loglar vaqt bo‘yicha saralangan. 14:00–14:05 oralig‘ini toping.
::: ans
1. `Set` — O(n).
2. 20 o‘rinli uyum — O(n log 20), hammasini saralash shart emas. Bazada — indeks + `ORDER BY … LIMIT 20`.
3. Sirpanuvchi oyna — har so‘rovda O(1) atrofida.
4. BFS — O(tugun + bog‘lanish). Narx yoki vaqt har xil bo‘lsa — Dijkstra.
5. Ikki marta ikkilik qidiruv — O(log n), keyin oraliqni o‘qish.
:::
::::

::: q
1. Big-O nimani o‘lchaydi va nimani o‘lchamaydi?
   = Kirish o‘sganda ish qancha **tez ko‘payishini**. Aniq vaqtni, doimiy ko‘paytuvchini va kichik ma’lumotdagi tezlikni aytmaydi: 20 elementda O(n²) O(n log n) dan tez bo‘lishi mumkin. [Sinab ko‘ring](#lab-bigo)
2. `orders.map(o => users.find(...))` nega muammo va qanday tuzatiladi?
   = `find` — ichki sikl, jami O(n · m). `new Map(users.map(u => [u.id, u]))` yasab, `get` bilan olinsa — O(n + m).
3. Hash jadvalda qidirish nega O(1) va qachon O(n) ga aylanadi?
   = Katak raqami kalitning o‘zidan hisoblanadi, boshqalarini ko‘rish shart emas. Ko‘p kalit bitta katakka tushsa (yomon xesh, atayin tanlangan kalitlar), zanjir uzayib O(n) bo‘ladi. [Ko‘ring](#lab-hash-jadval)
4. Ikkilik qidiruvning sharti nima? 1 milliard elementda necha qadam?
   = Ma’lumot saralangan (aniqrog‘i, shart bir marta “yo‘q”dan “ha”ga o‘tadigan) bo‘lsin. 1 milliardda — 30 qadam: 2³⁰ ≈ 1 milliard.
5. `[10, 9, 1].sort()` nima qaytaradi va nega?
   = `[1, 10, 9]`: solishtirish funksiyasi berilmasa, elementlar matnga aylantiriladi. To‘g‘risi — `(a, b) => a - b`. `sort` massivni o‘zgartiradi, `toSorted` — yo‘q.
6. Stek va navbat farqi nima? Har biriga misol.
   = Stek — oxirgi kirgan birinchi chiqadi: chaqiruvlar, undo, qavslar. Navbat — birinchi kirgan birinchi chiqadi: vazifalar navbati, BFS.
7. Rekursiyada qanday ikki narsa shart?
   = **Baza** — chaqiruvsiz qaytadigan oddiy holat, va **kichrayish** — har chaqiruv bazaga yaqinlashadi. Bittasi bo‘lmasa — `Maximum call stack size exceeded`. [Ko‘ring](#lab-rekursiya)
8. BFS va DFS farqi nima? Eng qisqa yo‘l uchun qaysi biri?
   = BFS navbat bilan qatlam-qatlam tarqaladi va **eng kam qadamli** yo‘lni kafolatlaydi. DFS stek bilan bir yo‘nalishda oxirigacha boradi: sikl topish, daraxtni aylanish. Narxlar har xil bo‘lsa — Dijkstra. [Solishtiring](#lab-graf)
9. Eng katta 10 ta elementni topish uchun nega to‘liq saralash shart emas?
   = 10 o‘rinli min-uyum yetadi: har yangi element eng kichigi bilan solishtiriladi — O(n log 10). Xotirada ham faqat 10 ta element turadi.
10. Memoizatsiya nima? Qachon foyda beradi?
   = Funksiya natijasini argumentlari bo‘yicha saqlab qo‘yish. Bir xil kichik masala qayta-qayta chiqsa va funksiya toza bo‘lsa (bir xil kirish — bir xil natija). `fib(40)`: 331 million chaqiruv o‘rniga 79 ta.
11. Topologik tartiblash qayerda ishlatiladi?
   = “Nima nimadan oldin” savolida: npm paketlari, CI bosqichlari, migratsiyalar, jadval formulalari. Hamma tugun tartibga tushmasa — bog‘liqlikda aylana bor.
:::

::: src
- [Big-O Cheat Sheet](https://www.bigocheatsheet.com/)
- [NeetCode 150 — naqshlar bo‘yicha masalalar](https://neetcode.io/practice)
- [VisuAlgo — algoritm animatsiyalari](https://visualgo.net/)
- [MDN: Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)
- [Grokking Algorithms (kitob)](https://www.manning.com/books/grokking-algorithms-second-edition)
- [OWASP: ReDoS](https://owasp.org/www-community/attacks/Regular_expression_Denial_of_Service_-_ReDoS)
:::
