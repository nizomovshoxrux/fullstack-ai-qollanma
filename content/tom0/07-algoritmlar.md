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
lead: 50 ta yozuvda bir zumda ishlagan kod 50 000 tada serverni to‘xtatib qo‘yishi mumkin. Bu bobda kod ma’lumot ko‘payganda qancha sekinlashishini oldindan bilishni va qaysi tuzilma uni tezlashtirishini o‘rganasiz. Har g‘oyani avval ko‘rasiz, keyin o‘zingiz yozasiz.
---

::: oddiy javon / Ma’lumot / minglab yozuv | protsessor / Algoritm / qidirish usuli | hujjat / Javob / bir zumda
Lug‘atdan so‘zni birinchi betdan boshlab varaqlab ham topsa bo‘ladi, o‘rtasidan ochib ham. Ikkalasi to‘g‘ri, lekin 1000 betda birinchisi yarim soat, ikkinchisi yarim daqiqa. Algoritm — ish usuli. Ma’lumot kam bo‘lsa farqi sezilmaydi, ko‘paysa sayt to‘xtaydi.
- Kod ma’lumot ko‘payganda qancha sekinlashishini bilasiz
- Kerakli tuzilmani tanlaysiz: massiv, Map, daraxt
- Tanish masalada tanish usulni ishlatasiz
:::

## Big-O: ish qancha ko‘payadi

**Nima bu.** Big-O — kodning ma’lumot ko‘payganda **qancha sekinlashishini** yozish usuli. `n` — elementlar soni. `O(n)` — “element 100 baravar ko‘paysa, ish ham 100 baravar ko‘payadi”. `O(n²)` — 10 000 baravar. `O(1)` — element soniga bog‘liq emas, doim bir xil.

**Nega kerak.** Kodni ishga tushirmasdan “foydalanuvchi ko‘paysa, nima bo‘ladi?” degan savolga javob berasiz.

::: sim bigo | Elementlar sonini 10 dan 10 milliongacha suring, keyin o‘z qurilmangizda o‘lchang.
:::

**Qanday hisoblanadi.** Faqat eng tez o‘sadigan qismi olinadi, qolgani tashlanadi: `3n + 20` amal ham `O(n)` deyiladi, chunki n katta bo‘lganda 3 va 20 ning ahamiyati qolmaydi. Ko‘p uchraydigan holatlar:

| Kodda nima bor | Yozilishi | Ma’nosi |
|---|---|---|
| Oddiy amal, `map.get(k)`, `arr[i]` | O(1) | Element soni muhim emas |
| Har qadamda yarmini tashlash (ikkilik qidiruv) | O(log n) | Million element uchun 20 qadam |
| Bitta sikl, `filter`, `includes`, `indexOf`, `[...a]` | O(n) | Ro‘yxat bir marta ko‘rib chiqiladi |
| Ketma-ket ikkita sikl | O(n) | O(n) + O(n) baribir O(n) |
| `sort()` | O(n log n) | Bitta siklga qaraganda biroz ko‘proq |
| Sikl ichida sikl | O(n²) | Har element uchun butun ro‘yxat qayta ko‘riladi |

::: warn Ko‘rinmaydigan ichki sikllar
`O(n²)` har doim ham ikkita `for` bo‘lib ko‘rinmaydi. Ba’zi funksiyalar ichida o‘z sikli bor:

```js
orders.map(o => users.find(u => u.id === o.userId))        // find — sikl
list.reduce((acc, x) => [...acc, f(x)], [])                // spread har safar nusxalaydi
for (const id of ids) if (!seen.includes(id)) …            // includes — sikl
for (const o of orders) await db.query('… WHERE id = $1')  // N+1: eng qimmati
```

::: izoh
`users.find(…)` :: `find` ham ro‘yxatni birma-bir ko‘rib chiqadi. `map` ichida turgani uchun har buyurtmaga butun `users` qayta ko‘riladi: 1000 × 1000 = million.
`[...acc, f(x)]` :: Har qadamda massiv to‘liq nusxalanadi. O‘rniga `push` yoki oddiy `map`.
`seen.includes(id)` :: `includes` ham boshidan qidiradi. O‘rniga `Set` va `has`.
`await db.query(…)` :: Har buyurtma uchun bazaga alohida so‘rov. Bu **N+1** deyiladi va eng qimmati: har so‘rov tarmoqdan o‘tadi.
:::

Yechim ko‘pincha bitta: **avval `Map` yoki `Set` yasab oling**, keyin ro‘yxatni bir marta aylaning.
:::

**Xotira ham hisoblanadi.** `Set` yasash qo‘shimcha xotira oladi: vaqtni xotira evaziga tejaysiz. Teskarisi ham bo‘ladi: 10 GB faylni xotiraga to‘liq olish o‘rniga bo‘laklab o‘qilsa (stream), xotira tejaladi.

## Massiv va hash jadval

**Nima bu.** **Massiv** — tartib bilan turgan ro‘yxat: 5-element qaysi ekanini darhol olasiz, lekin “Aziz qayerda?” degan savolga birma-bir qarab chiqasiz. **Hash jadval** (`Map`, `Set`, obyekt) — kalit bo‘yicha darhol topadigan tuzilma: `map.get('Aziz')`.

::: sim hash-jadval | Bir necha ism qo‘shing, keyin “Yomon xesh” ni yoqing: zanjirlar qanday uzayadi?
:::

| Amal | Massiv | `Map` / `Set` |
|---|---|---|
| Raqami bo‘yicha olish | O(1) | bunday amal yo‘q |
| Qiymati yoki kaliti bo‘yicha topish | O(n): birma-bir qaraydi | O(1): darhol |
| Oxiriga qo‘shish | O(1) | O(1) |
| **Boshiga** qo‘shish, o‘rtasidan o‘chirish | O(n): qolgan hammasi suriladi | O(1) |
| Elementlar tartibi | Bor | Qo‘shilgan tartibda |

::: api new Map(list.map(x => [x.id, x])) · Object.groupBy() · Map.getOrInsert() ¦ uch qolip
**Nima bu.** Har kuni kerak bo‘ladigan uchta ish: `id` bo‘yicha tez topish, guruhlash va sanash.

```js
const byId = new Map(users.map(u => [u.id, u]))               // indeks
orders.map(o => ({ ...o, user: byId.get(o.userId) }))         // JOIN, O(n + m)

const byCity = Object.groupBy(users, u => u.city)             // guruhlash
const count = new Map()                                       // sanash
for (const w of words) count.set(w, (count.get(w) ?? 0) + 1)
```

::: izoh
`new Map(users.map(u => [u.id, u]))` :: Foydalanuvchilar ro‘yxatidan “id → foydalanuvchi” jadvalini yasaydi. Endi `byId.get(5)` darhol topadi.
`{ ...o, user: byId.get(o.userId) }` :: Har buyurtmaga egasini qo‘shadi. Ichida `find` yo‘q, shuning uchun ro‘yxat bir marta aylaniladi.
`Object.groupBy(users, u => u.city)` :: Foydalanuvchilarni shahar bo‘yicha guruhlaydi: `{ Toshkent: […], Buxoro: […] }`.
`(count.get(w) ?? 0) + 1` :: So‘z birinchi marta uchrasa, `get` `undefined` beradi, `?? 0` uni nolga almashtiradi. Keyin bitta qo‘shiladi.
:::

2026-yildan hamma brauzerda `count.getOrInsert(w, 0)` ham bor: “bo‘lsa ber, bo‘lmasa 0 qo‘shib ber”.

**Obyekt yoki `Map`?** Maydon nomlari oldindan ma’lum bo‘lsa (`user.name`) — obyekt. Kalitlar ma’lumotdan kelsa (foydalanuvchi yozgan so‘zlar) — `Map`: kalit istalgan turda bo‘ladi, soni `size` da turadi va `__proto__` kabi maxsus nomlar muammo chiqarmaydi.
:::

## Saralash va ikkilik qidiruv

**Nima bu.** **Saralash** — ro‘yxatni tartibga solish. **Ikkilik qidiruv** — saralangan ro‘yxatda o‘rtadagi elementga qarab, keraksiz yarmini tashlab yuborish. Million element ichidan 20 qadamda topadi.

::: sim ikkilik | Sonni bosing va `lo`, `mid`, `hi` ni kuzating. Pastda o‘yin bor: 1000 tadan 10 urinishda toping.
:::

**Yana qayerda ishlaydi.** Ikkilik qidiruv “yo‘q, yo‘q, yo‘q, ha, ha” ko‘rinishidagi har qanday qatorda birinchi “ha” ni topadi. `git bisect` xato paydo bo‘lgan commit’ni shunday topadi, baza indeksi ham shu g‘oyada ishlaydi.

Quyidagi funksiya saralangan massivda `x` dan kichik bo‘lmagan birinchi o‘rinni topadi:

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

::: izoh
`let lo = 0, hi = a.length` :: Qidirilayotgan oraliq: `lo` — boshi, `hi` — oxiridan keyingi joy. Boshida butun massiv.
`(lo + hi) >> 1` :: O‘rtadagi o‘rin. `>> 1` — ikkiga bo‘lib, kasrini tashlash.
`if (a[mid] < x) lo = mid + 1` :: O‘rtadagi son kichik ekan, demak javob undan o‘ngda. Chap yarmi tashlanadi.
`else hi = mid` :: Aks holda javob shu o‘rinda yoki undan chapda. O‘ng yarmi tashlanadi.
`return lo` :: Oraliq bitta nuqtaga kelganda javob — `lo`.
:::

::: sim saralash | “Deyarli saralangan” ma’lumotda kim yutadi? Teskarisida-chi?
:::

::: api arr.toSorted((a, b) => …) ¦ amalda
**Nima bu.** Massivni tartiblangan nusxasini beradigan tayyor funksiya. Unga ikki elementni solishtiradigan funksiya berasiz: manfiy son qaytarsa — `a` oldin, musbat bo‘lsa — `b` oldin.

```js
[10, 9, 1].sort()                                   // [1, 10, 9] — matn sifatida!
[10, 9, 1].toSorted((a, b) => a - b)                // [1, 9, 10], asl massiv o‘zgarmaydi
users.toSorted((a, b) => a.city.localeCompare(b.city, 'uz') || b.age - a.age)
```

::: izoh
`[10, 9, 1].sort()` :: Solishtirish funksiyasi berilmasa, sonlar **matn** deb solishtiriladi: `"10"` `"9"` dan oldin turadi, chunki `1` belgisi `9` dan kichik.
`(a, b) => a - b` :: Sonlarni o‘sish tartibida saralaydi. `b - a` — kamayish tartibida.
`a.city.localeCompare(b.city, 'uz')` :: Matnni o‘zbek alifbosi bo‘yicha solishtiradi.
`|| b.age - a.age` :: Shahar bir xil bo‘lsa (natija 0), yoshi kattasi oldin tursin.
:::

**`sort()` va `toSorted()` farqi.** `sort()` massivning **o‘zini** o‘zgartiradi. Vue yoki React’da bu ekranda kutilmagan o‘zgarishga olib keladi. `toSorted()` esa yangi massiv beradi, eskisi joyida qoladi.

**Katta jadvalni** brauzerda emas, bazada saralang: `ORDER BY … LIMIT`.
:::

## Stek, navbat, uyum

**Nima bu.** Elementlarni qaysi tartibda olish bilan farq qiladigan uchta tuzilma:

| Tuzilma | Qaysi element birinchi chiqadi | O‘xshatish | Qayerda |
|---|---|---|---|
| **Stek** (`push`, `pop`) | Oxirgi qo‘yilgani | Ustma-ust likopchalar | `Ctrl+Z`, qavslarni tekshirish, funksiya chaqiruvlari |
| **Navbat** | Birinchi qo‘yilgani | Do‘kondagi navbat | Vazifalarni kelgan tartibda bajarish |
| **Uyum** (heap) | Eng muhimi | Kasalxona navbati: og‘irroq bemor oldin | Muddatli vazifalar, eng katta 10 tasi |

JavaScript’da navbatni massiv bilan yasab, boshidan `shift()` bilan olish mumkin. Lekin `shift()` qolgan hamma elementni suradi, ya’ni O(n). Navbat juda uzun bo‘lsa, boshqa tuzilma kerak.

::: sim uyum | 3 ni qo‘shing, keyin eng kichigini oling: daraxt va massiv birga o‘zgaradi.
:::

**Uyum qachon foydali.** Million yozuvdan eng katta 10 tasi kerak bo‘lsa, hammasini saralash shart emas: uyum faqat eng kattalarini ushlab turadi. Eng arzon yo‘lni qidirish (Dijkstra) ham unga tayanadi.

## Rekursiya va daraxtlar

**Nima bu.** **Rekursiya** — funksiyaning o‘zini o‘zi chaqirishi. **Daraxt** — ichida o‘ziga o‘xshash qismlar bor ma’lumot: papka ichida papka, izoh ostida izoh, menyu ichida menyu. Necha qavat ekani oldindan noma’lum, shuning uchun oddiy sikl yetmaydi, rekursiya esa har qavatda bir xil ishni takrorlaydi.

::: sim rekursiya | Stek varaqlarini kuzating. Ikkinchi ssenariy — unutilgan baza, uchinchisi — memo bilan tejash.
:::

**Bazadan daraxt qanday keladi.** Bazada daraxt odatda **tekis ro‘yxat** bo‘lib turadi: har qatorda o‘zining `id` si va otasining `parentId` si bor. Uni daraxtga aylantirish kerak (mashqda o‘zingiz yozasiz):

```js
const byId = new Map(rows.map(r => [r.id, { ...r, children: [] }]))
const roots = []
for (const n of byId.values()) (byId.get(n.parentId)?.children ?? roots).push(n)
```

::: izoh
`{ ...r, children: [] }` :: Har qatorga bo‘sh `children` ro‘yxatini qo‘shib, `id` bo‘yicha `Map` ga soladi.
`const roots = []` :: Otasi yo‘q, ya’ni eng yuqoridagi elementlar uchun.
`byId.get(n.parentId)?.children ?? roots` :: Otasini topadi va uning `children` ro‘yxatini oladi. Otasi topilmasa (`?.` `undefined` beradi), `roots` olinadi. Keyin element shu ro‘yxatga qo‘shiladi.
= Ro‘yxat bir marta aylaniladi, daraxt necha qavat bo‘lsa ham.
:::

Daraxtni ikki tartibda aylanib chiqish mumkin:

| Aylanish usuli | Qanday yuradi | Qachon kerak |
|---|---|---|
| **Chuqurlikka** (DFS) | Bitta shoxning oxirigacha tushadi, keyin qaytadi. Rekursiya yoki stek bilan | Papka hajmini hisoblash, daraxtni chiqarish |
| **Kenglikka** (BFS) | Avval hamma yaqin elementlar, keyin ularning bolalari. Navbat bilan | Eng qisqa yo‘l, qavatma-qavat ko‘rsatish |

## Graflar

**Nima bu.** **Graf** — nuqtalar (tugunlar) va ular orasidagi bog‘lanishlar. Daraxtdan farqi: elementning bir nechta “otasi” bo‘lishi va bog‘lanishlar aylana hosil qilishi mumkin. Misollar: kim kimga obuna, qaysi kutubxona qaysisiga bog‘liq, shaharlar orasidagi yo‘llar.

::: sim graf | Botqoq xaritasida BFS va Dijkstra’ni solishtiring. Keyin o‘zingiz devor chizing.
:::

| Savol | Usul |
|---|---|
| Eng kam qadamli yo‘l qaysi? | BFS |
| Eng arzon yo‘l qaysi (yo‘llar narxi har xil)? | Dijkstra, A* |
| Nimani nimadan oldin bajarish kerak? (npm paketlari, migratsiyalar) | Topologik tartiblash: avval hech narsaga bog‘liq bo‘lmaganlari, keyin ulardan keyingilari |
| Aylana bog‘liqlik bormi? | DFS |
| Nechta alohida guruh bor? | Har ko‘rilmagan tugundan BFS yoki DFS boshlash |

`circular dependency` xatosi aynan shu: A fayl B ni, B esa A ni import qiladi — grafda aylana hosil bo‘lgan. Git tarixida esa aylana bo‘lmaydi: har commit faqat oldingisiga ishora qiladi.

::: sim tuzilmalar | Avval toping, keyin kartochkani aylantiring.
:::

## O‘nta naqsh

Ko‘p masala shu o‘nta qolipdan biriga tushadi. Masalani o‘qib, avval qaysi belgi borligini toping:

| Masaladagi belgi | Nima ishlatiladi | Misol |
|---|---|---|
| “Bormi?”, “takrorlanganmi?”, “nechta?” | Hash jadval | takror email, so‘zlar soni |
| Ma’lumot saralangan, chegarani topish kerak | Ikkilik qidiruv | narx oralig‘i, `git bisect` |
| Ketma-ket kelgan bo‘lak, “eng uzun”, “eng ko‘p” | Sirpanuvchi oyna: boshi va oxiri suriladigan oraliq | oxirgi daqiqadagi so‘rovlar soni |
| Saralangan massivda juftlik | Ikki ko‘rsatkich: biri boshidan, biri oxiridan yuradi | yig‘indisi berilgan ikki son |
| Ochilgan narsa yopilishi kerak | Stek | qavslar, HTML teglari, `Ctrl+Z` |
| Eng katta 10 tasi | Uyum | eng ko‘p sotilgan mahsulotlar |
| Ichida o‘ziga o‘xshash qismi bor | Rekursiya | izohlar daraxti |
| Eng qisqa yo‘l, qavatma-qavat | BFS | do‘stning do‘stlari |
| “Avval bu, keyin u” | Topologik tartiblash | CI bosqichlari |
| Bir xil kichik masala qayta-qayta chiqadi | Natijani saqlab qo‘yish (dinamik dasturlash) | ikki matn o‘xshashligi, pulni tangalarga maydalash |

::: tip Suhbatda qanday javob berish
1. Shartni o‘z so‘zingiz bilan qayta ayting. Chekka holatlarni so‘rang: ro‘yxat bo‘sh bo‘lsa, bitta element bo‘lsa, takrorlar bo‘lsa-chi?
2. Avval oddiy yechimni ayting va bahosini bering: “bu O(n²), ishlaydi, lekin katta ma’lumotda sekin”.
3. Jadvaldagi qaysi naqshga o‘xshashini topib, yaxshilang, keyin yozing.
4. Kichik misolda kodni qadamma-qadam ovoz chiqarib o‘qib chiqing. Suhbatdosh yozgan kodingizdan ko‘ra qanday o‘ylashingizni ko‘rmoqchi.
:::

## Tipik xatolar

- **Kerak bo‘lmagan joyni tezlashtirish.** 200 ta elementda `find` muammo emas. Avval o‘lchang (DevTools → Performance, bazada `EXPLAIN ANALYZE`), keyin tuzating.
- **Aylanayotgan massivni o‘zgartirish.** `forEach` ichida `splice` qilinsa, elementlar suriladi va ba’zilari o‘tkazib yuboriladi. `filter` bilan yangi massiv yasang.
- **Ikkilik qidiruvda `<=` va `<` ni adashtirish.** Oraliqning oxirgi elementi ham kiradimi yoki yo‘qmi — boshida hal qiling va butun funksiyada shunga amal qiling.
- **Rekursiyada to‘xtash sharti yo‘q** yoki chaqiruvlar unga yaqinlashmaydi: dastur `Maximum call stack size exceeded` bilan yiqiladi.
- **BFS’da tugunni kech belgilash.** Tugunni navbatdan olganda emas, **qo‘yganda** “ko‘rildi” deb belgilang. Aks holda bitta tugun navbatga minglab marta tushadi.
- **Foydalanuvchi matni uzunligini cheklamaslik.** O(n²) kod yoki `(a+)+$` kabi regex’ga uzun matn yuborib, serverni to‘xtatib qo‘yish mumkin (bu hujum ReDoS deyiladi). Matn uzunligiga chegara qo‘ying.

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
Loyihani yig‘ishda ba’zi bosqichlar boshqasidan oldin bajarilishi kerak. `order(jobs)` funksiyasi ularning to‘g‘ri tartibini topsin.

`jobs` shunday obyekt: `{ test: ['build'], deploy: ['test', 'lint'], build: [], lint: [] }`. Kalit — bosqich nomi, qiymat — undan **oldin** bajarilishi shart bo‘lganlar.

- Bajarish tartibini massiv qilib qaytaring. Bir vaqtda bir nechtasi mumkin bo‘lsa, alifbo bo‘yicha.
- Bosqichlar bir-birini kutib, aylanib qolsa — `Error`, xabarida `aylana` so‘zi bo‘lsin.
- Ro‘yxatda yo‘q bosqich yozilgan bo‘lsa ham `Error`.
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
