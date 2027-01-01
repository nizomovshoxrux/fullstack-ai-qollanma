---
num: 1
title: Talablar va hisob-kitob
short: Talablar va hisob-kitob
en: Requirements and back-of-the-envelope estimation
zone: blue
zonename: Asoslar
roadmap: System Design: 31-hafta (hajm hisobi)
time: 4–5 soat
versions: Raqamlar 2026-yil uskunalari uchun
lead: “Tizim tez va ishonchli bo‘lsin” — bu talab emas, istak: uni tekshirib bo‘lmaydi. Bobda istakni raqamga aylantirasiz va shu raqamlardan besh daqiqada nechta server, qancha disk va qancha pul kerakligini hisoblaysiz. Ko‘pincha hisob “hech qanday murakkab narsa kerak emas” deb chiqadi, va bu eng foydali natija.
---

::: oddiy odam / Odamlar / necha kishi | protsessor / Hisob / 5 daqiqa | server / Serverlar / nechta kerak
To‘yga necha qozon osh kerak? “Ko‘p” deb javob bermaysiz: necha mehmon, har biriga qancha, bir qozonga qancha sig‘adi. Tizimda ham shunday. Ko‘pincha hisob bitta server yetishini ko‘rsatadi, va bu eng yaxshi yangilik.
- “Tez bo‘lsin” ni raqamga aylantirasiz
- Server, disk va pulni hisoblaysiz
- Ortiqcha murakkablikdan saqlanasiz
:::

## Nofunksional talablar

**Bu nima.** Tizim **nima** qilishi emas, **qanday** ishlashi kerakligi: qanchalik tez, qanchalik ishonchli, qancha pulga. O‘lchab bo‘ladigan qilib yoziladi.

| O‘lchov | Savol | Misol: TaskFlow |
|---|---|---|
| Yuklama | Eng band paytda soniyasiga nechta so‘rov? | 60 so‘rov/s |
| Kechikish | 100 ta so‘rovdan 95 tasi qancha vaqtda bitsin (p95)? | API 0,2 s, sahifa 2,5 s |
| Mavjudlik | Oyiga necha daqiqa ishlamasa bo‘ladi? | 99,9 % — 43 daqiqa |
| Hajm | 3 yildan keyin nechta gigabayt? | ~260 GB |
| Yo‘qotish (RPO) | Falokatda necha daqiqalik ma’lumot yo‘qolsa chidaymiz? | 5 daqiqa |
| Tiklanish (RTO) | Qancha vaqtda qayta ishga tushiramiz? | 1 soat |
| Izchillik | Biroz eski ma’lumot ko‘rinsa bo‘ladimi? | Hisobotda — ha, to‘lovda — yo‘q |
| Narx | Oyiga qancha? | $300 gacha |
| Xavfsizlik | Kimning ma’lumoti, qayerda turadi? | Tashkilotlar ajratilgan, shaxsiy ma’lumot bor |

Mijoz bu raqamlarni aytib bera olmaydi. Shuning uchun variant taklif qiling: “99,9 % — oyiga 43 daqiqa to‘xtash, $300. 99,99 % — 4 daqiqa, $1 200. Qaysi biri kerak?” Narxini ko‘rgach, tanlash oson bo‘ladi.

## Persentillar: nega o‘rtacha yolg‘on gapiradi

**Bu nima.** p95 = 180 ms degani: 100 ta so‘rovdan 95 tasi 180 ms dan tez, qolgan 5 tasi sekinroq. O‘rtacha son esa sekinlarni yashirib qo‘yadi.

::: sim persentil | Sekin so‘rovlar ulushini 0 dan 6 % ga suring: qaysi bayroqcha birinchi siljiydi, qaysisi oxirgi?
:::

- **O‘rtacha aldaydi.** 99 ta so‘rov 50 ms, bittasi 10 soniya bo‘lsa, o‘rtacha 150 ms chiqadi. Yaxshi ko‘rinadi, lekin bitta odam kutib charchab ketdi.
- **Sekin so‘rovga deyarli hamma duch keladi.** Sahifa 20 ta so‘rov yuborsa, kamida bittasi sekin chiqish ehtimoli 1 − 0,95²⁰ = **64 %**. Shuning uchun p99 ga ham qaraladi. Eng sekin so‘rovlar muammosi **tail latency** deyiladi.
- **p95 larni o‘rtachalab bo‘lmaydi.** Uch serverniki 100, 100 va 900 ms bo‘lsa, umumiysi 367 emas. Avval hamma o‘lchovlar birlashtiriladi, keyin hisoblanadi: Prometheus’da `histogram_quantile`.

## Yoddan bilish kerak bo‘lgan raqamlar

::: sim kechikish | Sakkizta amal. Har birini bosing: eng tezi 1 soniya bo‘lsa, qolganlari qancha bo‘lardi?
:::

Uch xulosa:

1. **Tarmoqqa chiqish** xotiradan minglab marta sekin. Sikl ichida bazaga 100 marta murojaat qilsangiz (N+1), kod to‘g‘ri, sahifa esa sekin bo‘ladi.
2. **Masofani** kod bilan qisqartirib bo‘lmaydi. Uzoqdagi odamga faqat yaqinroq joydan berish yordam beradi: CDN yoki yaqin shahardagi server.
3. **AI javobi** bazadan yuzlab marta sekin. Uni kutib turadigan qilsangiz, butun sahifa AI tezligida ishlaydi.

Bitta server taxminan nimaga ulguradi (oddiy so‘rovlarda):

| Nima | Taxminan |
|---|---|
|---|---|
| Node.js API, bitta yadro, bazaga 1–2 so‘rov | 100–500 so‘rov/s |
| PostgreSQL, 8 yadro, indeks bo‘yicha o‘qish | 10 000–50 000 so‘rov/s |
| PostgreSQL, alohida yozish tranzaksiyalari | 1 000–10 000 /s |
| Redis, bitta nusxa | 100 000+ amal/s |
| Nginx, statik fayl | 10 000+ so‘rov/s |

## Hajm hisobi: besh qadam

**Nega kerak.** Aniq sonni emas, **tartibni** bilish uchun: o‘ntami, mingtami yoki yuz mingtami. Shunga qarab oddiy yoki murakkab yechim tanlanadi.

::: sim hisob | Tayyor misollardan birini tanlang, keyin kunlik foydalanuvchilarni (DAU) suring: qachon bitta baza yetmay qoladi?
:::

Qo‘lda hisoblash uchun oson qoidalar:

- Bir kunda 86 400 soniya, ya’ni taxminan **100 000**. Kuniga 1 mln so‘rov — soniyasiga atigi 12 ta.
- Eng band payt o‘rtachadan odatda **3–5 barobar** ko‘p. Ish vaqtida ishlatiladigan ilovada — 4–6, butun dunyoga xizmatda — 2.
- Kuniga 1 GB — uch yilda taxminan 1 TB. Indeks va zaxira nusxalar bilan yana 3 barobar.
- 1 MB/s = 8 Mbit/s.
- Millionta 1 KB lik qator = 1 GB.

### Little qonuni

> **Ichkaridagi so‘rovlar soni = soniyasiga keladigani × har biri turadigan vaqt**

Do‘kondagi odamlar soniga ham to‘g‘ri: daqiqasiga 10 kishi kirib, har biri 5 daqiqa tursa, ichkarida 50 kishi bo‘ladi. Dasturda uch savolga javob beradi:

- 200 so‘rov/s, har biri bazada 10 ms turadi → bir vaqtda atigi 200 × 0,01 = **2 ta** ulanish band. 100 ta ulanish ochib qo‘yish ortiqcha.
- 50 so‘rov/s AI’ga ketadi, javob 4 soniya → bir vaqtda **200 ta** so‘rov kutib turadi. Xotira shunga yetishi kerak.
- 20 ta ulanish bor, har so‘rov uni 50 ms band qiladi → ko‘pi bilan 20 ÷ 0,05 = **400 so‘rov/s**. Server qancha kuchli bo‘lsa ham.

::: warn Tipik xato
Tranzaksiya ichida tashqi xizmatni chaqirish. Ulanish 5 ms o‘rniga 2 soniya band turadi va ulguradigan so‘rovlar soni 400 barobar kamayadi. Baza bo‘sh, dastur esa bo‘sh ulanish kutib turadi.
:::

## Misol: TaskFlow, 1000 tashkilot

Faraz qilamiz: 1000 ta tashkilot, har birida 20 kishi, har kishi kuniga 60 ta so‘rov yuboradi, shundan 10 % i yozish. Odamlarning 5 % i kuniga 5 marta AI’dan so‘raydi.

```text
DAU             = 1000 × 20              = 20 000
so‘rov / kun    = 20 000 × 60            = 1,2 mln
o‘rtacha        = 1,2 mln ÷ 86 400       ≈ 14 so‘rov/s
cho‘qqi (×4)                             ≈ 56 so‘rov/s
yozish          = 56 × 10 %              ≈ 6 yozuv/s
disk / kun      = 120 000 × 2 KB         = 240 MB → 3 yilda ~260 GB
AI so‘rov / kun = 1000 kishi × 5         = 5 000
AI token        = 5 000 × 10 000 (kirish) = 50 mln token/kun
AI narxi        = 50 mln × $2 ÷ 1 mln    = $100/kun ≈ $3 000/oy  (Sonnet 5.6, keshsiz)
```

::: izoh
`DAU             = 1000 × 20` :: DAU — kunlik foydalanuvchilar soni.
`cho‘qqi (×4)` :: Eng band payt o‘rtachadan 4 barobar ko‘p deb oldik.
`disk / kun      = 120 000 × 2 KB` :: Har yozuv taxminan 2 KB.
`AI token        = 5 000 × 10 000 (kirish)` :: Har savolga 10 000 token matn yuboriladi.
:::

**Xulosa.** Serverlarga juda kam yuk tushadi: bitta PostgreSQL va ikkita kichik API yetadi. Murakkab yechimlar haqida gaplashishning hojati yo‘q. Pulning 90 % i **AI’ga** ketadi, demak e’tiborni shunga qaratish kerak: takrorlanadigan matnni keshlash, arzonroq model, kamroq matn yuborish ([12-bob](#t6-bob-12)).

Hisobning foydasi shu: noto‘g‘ri muammo ustida vaqt sarflamaysiz.

## Tipik xatolar

- **Soxta aniqlik.** “13,89 so‘rov/s” emas, “~15”. Farazlar ikki barobar xato bo‘lishi mumkin, natija ham.
- **O‘rtachaga qarab qurish.** Tizim o‘rtacha paytda emas, eng band paytda to‘xtab qoladi.
- **Faqat bugungi songa qurish.** 1–2 yillik o‘sishni hisobga oling, 10 yillikni emas.
- **Faqat odamlarning so‘rovlarini sanash.** Fon ishlari, hisobotlar, qidiruv botlari ham bor. Ba’zan botlar yarmini tashkil qiladi.
- **Farazlarni yozmaslik.** “Har kishi 60 ta so‘rov” deb yozib qo‘ying: natija xato chiqsa, qaysi faraz noto‘g‘riligi ko‘rinadi.

## Mashqlar

:::: ex oson | Foydalanuvchidan RPS’gacha
`traffic({ dau, perUser, peak, writeShare })` yozing. Natija: `{ avg, peak, writes }` — soniyasiga so‘rovlar, `writes` — cho‘qqidagi yozishlar. Uchalasi **yuqoriga** butun songacha yaxlitlansin.
::: ans
```js
function traffic({ dau, perUser, peak, writeShare }) {
  const avg = (dau * perUser) / 86_400
  return { avg: Math.ceil(avg), peak: Math.ceil(avg * peak), writes: Math.ceil(avg * peak * writeShare) }
}
```
Yaxlitlash oxirida: oraliq natijani yaxlitlasangiz, xato ko‘payib boradi. `avg` ni avval 14 qilib, keyin 4 ga ko‘paytirsangiz 56 — bu yerda farq kichik, lekin 0,2 so‘rov/s da 5 baravar xato chiqadi.
:::
::::

:::: ex o‘rta | Disk qancha kerak
Loyihaga qancha disk kerakligini hisoblang. Ikki funksiya yozing.

**`storage({ perDay, bytes, months, growth, copies })`** — jami necha bayt:

- `perDay` — kuniga nechta yozuv, `bytes` — har biri necha bayt, `months` — necha oy saqlanadi;
- `growth` — kunlik son har oy qancha ko‘payadi (`0.1` — 10 %);
- `copies` — nechta nusxada saqlanadi. Bir oy — 30 kun.

**`human(bytes)`** — sonni o‘qishga qulay qiladi: `999` → `"999 B"`, `1500` → `"1.5 KB"`, `240000000` → `"240 MB"`. 1 KB = 1000 B, ko‘pi bilan bitta kasr raqam, `.0` yozilmaydi.
::: ans
```js
function storage({ perDay, bytes, months, growth = 0, copies = 1 }) {
  let total = 0, day = perDay
  for (let m = 0; m < months; m++) { total += day * 30 * bytes; day *= 1 + growth }
  return Math.round(total * copies)
}
function human(bytes) {
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
  let i = 0
  while (bytes >= 1000 && i < units.length - 1) { bytes /= 1000; i++ }
  return Number(bytes.toFixed(1)) + ' ' + units[i]
}
```
Oyiga 10 % o‘sish — yiliga 3,1 baravar. Chiziqli hisob bunday o‘sishda ikki-uch baravar kam ko‘rsatadi.
:::
::::

:::: ex o‘rta | Little qonuni
Uch funksiya yozing:

- `inFlight(rps, ms)` — bir vaqtda ochiq so‘rovlar soni (o‘rtacha);
- `maxRps(pool, ms)` — `pool` ta ulanish bilan nazariy shift;
- `poolSize({ rps, ms, instances, target })` — **har nusxaga** nechta ulanish kerak, toki pool `target` (masalan `0.7`) dan ortiq band bo‘lmasin. Yuqoriga yaxlitlang, kamida 1.
::: ans
```js
const inFlight = (rps, ms) => (rps * ms) / 1000
const maxRps = (pool, ms) => (pool * 1000) / ms
const poolSize = ({ rps, ms, instances, target = 0.7 }) =>
  Math.max(1, Math.ceil(inFlight(rps, ms) / target / instances))
```
2 000 so‘rov/s × 5 ms = 10 ta band ulanish. Ko‘pchilik “har ehtimolga” 100 talik pool qo‘yadi — PostgreSQL uchun bu sekinroq: yuzlab jarayon protsessorni talashadi.
:::
::::

:::: ex oson | O‘rtacha va persentil
Kod nima chiqarishini ayting.
```js
const t = [40, 45, 50, 50, 55, 60, 60, 65, 70, 4000]
const sorted = [...t].sort((a, b) => a - b)
const p = q => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))]
console.log(t.reduce((a, b) => a + b) / t.length)
console.log(p(0.5), p(0.95))
console.log(Math.round((1 - 0.95 ** 20) * 100) + '%')
```
::: ans
```text
449.5
60 4000
64%
```
O‘rtacha 449,5 ms — bunday javobni **hech kim** olmagan: to‘qqiz kishi 40–70 ms, bittasi 4 soniya kutgan. Mediana va p95 ikkala guruhni ham ko‘rsatadi. 64 % — 20 ta so‘rovli sahifada kamida bitta p95 dan sekin javobga tushish ehtimoli.
:::
::::

:::: ex o‘rta | Tilakdan talabga
Buyurtmachi yozdi: “Klinika uchun onlayn navbat. 400 klinika, har birida kuniga 150 bemor, bemor boshiga 12 ta so‘rov. Ertalab 8–10 da hammasi birdan kiradi — kunlik yuklamaning 30 % i shu ikki soatda. Oyiga yarim soatdan ortiq ishlamay qolmasin. Navbat yozuvi yo‘qolmasin — ko‘pi bilan 1 daqiqa. Yiqilsa, yarim soatda tursin.”

Buni raqamga aylantiring:

```yaml
talablar:
  dau:            # kunlik bemorlar
  peak_rps:       # 8–10 oralig‘idagi o‘rtacha so‘rov/s, butun son
  availability:   # %, standart “to‘qqizlar”dan eng yaqin yetarlisi: 99, 99.9, 99.95, 99.99
  rpo_min:
  rto_min:
  p95_ms:         # o‘zingiz taklif qiling: odam bosganda “darhol” deb sezadigan chegara
```
::: ans
```yaml
talablar:
  dau: 60000          # 400 × 150
  peak_rps: 30        # 60 000 × 12 × 0,3 ÷ 7 200 s
  availability: 99.95 # oyiga 22 daqiqa; 99.9 — 43 daqiqa, yarim soatdan ko‘p
  rpo_min: 1
  rto_min: 30
  p95_ms: 300
```
Cho‘qqini “×4” deb taxmin qilish shart emas edi: buyurtmachi aniq taqsimotni aytgan. 30 so‘rov/s — kichik yuklama. Bu yerdagi asosiy talab — tezlik emas, **yo‘qotmaslik**: RPO 1 daqiqa oddiy tungi backup bilan bajarilmaydi, WAL arxivi yoki zaxira nusxa kerak ([9-bob](#t6-bob-9)).
:::
::::

::: q
1. p95 = 200 ms nimani anglatadi va nega o‘rtachadan foydaliroq?
   = So‘rovlarning 95 % i 200 ms dan tez tugaydi. O‘rtacha bir nechta juda sekin so‘rovni ko‘pchilik ichida yashiradi; p95 aynan qiynalayotgan foydalanuvchilarni ko‘rsatadi.
2. Kuniga 5 mln so‘rov — cho‘qqida taxminan nechta so‘rov/s?
   = 5 mln ÷ 100 000 ≈ 50–60 o‘rtacha, ×4 ≈ 200–240. Aniq hisob: 58 va 231. Tartib bir xil — yuzlab.
3. Little qonuni nima va qayerda ishlatiladi?
   = Tizimdagi so‘rovlar soni = kelish tezligi × o‘tkazilgan vaqt. Pool hajmi, ochiq ulanishlar soni, navbat uzunligi va kechikishni bir-biridan hisoblash uchun. [Simulyatsiya](#lab-navbat)
4. RPO va RTO farqi nima?
   = RPO — qancha ma’lumot yo‘qolsa chidaymiz (oxirgi nusxadan beri o‘tgan vaqt). RTO — qancha vaqtda yana ishlaymiz. Birinchisini backup chastotasi, ikkinchisini tiklash jarayoni belgilaydi.
5. Nega uch serverning p95 larini o‘rtachalab umumiy p95 olib bo‘lmaydi?
   = Persentil — tartiblangan ro‘yxatdagi o‘rin, yig‘indi emas. Serverlarning yuklamasi va taqsimoti har xil. Gistogrammalarni qo‘shib, keyin persentil hisoblanadi.
6. Hisob “bitta baza yetadi” dedi. Bu natija nimasi bilan foydali?
   = Sharding, Kafka, mikroservislar kabi murakkablikni qo‘shmaslikka asos beradi va kuchni haqiqiy muammoga yo‘naltiradi — masalan, AI xarajatiga.
:::

::: src
- [Google SRE Workbook: Implementing SLOs](https://sre.google/workbook/implementing-slos/)
- [Gil Tene: How NOT to Measure Latency](https://www.youtube.com/watch?v=lJ8ydIuPFeU)
- [Jeff Dean: The Tail at Scale](https://research.google/pubs/the-tail-at-scale/)
- [Prometheus: Histograms and summaries](https://prometheus.io/docs/practices/histograms/)
- [HikariCP: About Pool Sizing](https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing)
:::
