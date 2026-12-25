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
lead: “Tizim tez va ishonchli bo‘lsin” — bu talab emas, tilak. Bu bobda tilakni raqamga aylantirasiz, keyin shu raqamlardan besh daqiqada serverlar soni, disk hajmi va trafikni chiqarasiz. Ko‘pincha hisob “hech qanday murakkablik kerak emas” degan xulosaga olib keladi — va bu eng qimmatli natija.
---

## Nofunksional talablar

**Vazifasi.** Tizim qanchalik tez, barqaror va arzon bo‘lishi kerakligini o‘lchanadigan qilib yozish.

| O‘lchov | Savol | Misol: TaskFlow |
|---|---|---|
| Yuklama | Cho‘qqida soniyasiga nechta so‘rov? | 60 so‘rov/s |
| Kechikish | p95 nechta millisoniya? | API 200 ms, sahifa 2,5 s |
| Mavjudlik | Oyiga necha daqiqa ishlamasa bo‘ladi? | 99,9 % — 43 daqiqa |
| Hajm | 3 yildan keyin nechta gigabayt? | ~260 GB |
| Yo‘qotish (RPO) | Falokatda necha daqiqalik ma’lumot yo‘qolsa chidaymiz? | 5 daqiqa |
| Tiklanish (RTO) | Qancha vaqtda tiklaymiz? | 1 soat |
| Izchillik | Eski ma’lumot ko‘rinsa bo‘ladimi? | Hisobotda — ha, to‘lovda — yo‘q |
| Narx | Oyiga qancha? | $300 gacha |
| Xavfsizlik | Kimning ma’lumoti, qayerda saqlanadi? | Tashkilotlar ajratilgan, shaxsiy ma’lumot bor |

Mijoz bu raqamlarni bilmaydi. Shuning uchun variant taklif qiling: “99,9 % — oyiga 43 daqiqa uzilish, narxi $300. 99,99 % — 4 daqiqa, $1 200. Qaysi biri kerak?” Pul ko‘ringanda talab tez aniqlashadi.

## Persentillar: nega o‘rtacha yolg‘on gapiradi

**Vazifasi.** p95 = 180 ms degani — so‘rovlarning 95 % i 180 ms dan tez, har yigirmanchisi sekinroq.

::: sim persentil | Sekin so‘rovlar ulushini 0 dan 6 % ga suring: qaysi bayroqcha birinchi sakraydi, qaysisi oxirgi?
:::

- **O‘rtacha** dumni yashiradi: 99 ta 50 ms va bitta 10 soniya — o‘rtacha 150 ms. “Yaxshi” ko‘rinadi, bitta odam esa ketib qoldi.
- Bitta sahifa 20 ta API so‘rov qilsa, **p95** ga duch kelish ehtimoli 1 − 0,95²⁰ = **64 %**. Ya’ni ko‘pchilik foydalanuvchi har sahifada kamida bitta sekin so‘rovni ko‘radi. Shuning uchun p99 ham muhim — eng sekin so‘rovlar kechikishi **tail latency** (“dum” kechikishi) deyiladi.
- **p95’larni o‘rtachalab bo‘lmaydi.** Uch serverning p95 i 100, 100 va 900 ms bo‘lsa, umumiysi 367 emas. Gistogrammalarni qo‘shib, keyin persentil olinadi: Prometheus’da `histogram_quantile` shuni qiladi.

## Yoddan bilish kerak bo‘lgan raqamlar

::: sim kechikish | Sakkiz zina. Har birini bosing: 1 nanosoniya 1 soniya bo‘lsa, qolganlari qancha bo‘lardi?
:::

Bu jadvaldan uch xulosa:

1. **Tarmoqqa chiqish** — xotiradan minglab marta sekin. Siklda 100 ta so‘rov (N+1) — kod “to‘g‘ri”, sahifa esa sekin.
2. **Masofa** — tuzatib bo‘lmaydigan chegara: yorug‘lik tezligi. Uzoqdagi foydalanuvchiga faqat CDN yoki yaqin region yordam beradi.
3. **AI javobi** — bazadan yuzlab marta sekin. Uni sinxron zanjirga qo‘yish butun tizimning kechikishini belgilaydi.

Quvvat bo‘yicha dag‘al mo‘ljallar (bitta server, oddiy so‘rovlar):

| Nima | Taxminan |
|---|---|
| Node.js API, bitta yadro, bazaga 1–2 so‘rov | 100–500 so‘rov/s |
| PostgreSQL, 8 yadro, indeks bo‘yicha o‘qish | 10 000–50 000 so‘rov/s |
| PostgreSQL, alohida yozish tranzaksiyalari | 1 000–10 000 /s |
| Redis, bitta nusxa | 100 000+ amal/s |
| Nginx, statik fayl | 10 000+ so‘rov/s |

## Hajm hisobi: besh qadam

**Vazifasi.** Aniq son emas, **tartibni** topish: o‘nmi, mingmi, yuz mingmi. Kaptarga o‘q-yoy, filga to‘p kerakligini bilish.

::: sim hisob | Tayyor misollardan birini tanlang, keyin DAU’ni suring: qaysi nuqtada bitta baza yetmay qoladi?
:::

Qog‘ozda hisoblash uchun qisqa usullar:

- Bir kunda 86 400 soniya ≈ **100 000**. Ya’ni kuniga 1 mln so‘rov ≈ 12 so‘rov/s. Kam, to‘g‘rimi?
- Cho‘qqi odatda o‘rtachadan **3–5 baravar**. Bir vaqt zonasidagi ish ilovasi — 4–6, dunyo bo‘ylab xizmat — 2.
- Kuniga 1 GB ≈ yiliga 365 GB ≈ uch yilda 1 TB. Indeks, nusxa va backup — yana ×3.
- 1 MB/s = 8 Mbit/s.
- Millionta 1 KB lik qator = 1 GB.

### Little qonuni

> **Tizimdagi so‘rovlar = kelish tezligi × bitta so‘rov o‘tkazgan vaqt**

Har qanday navbat, pool, restoran uchun to‘g‘ri. Uchta amaliy savolga javob beradi:

- 200 so‘rov/s, har biri bazada 10 ms → bir vaqtda 200 × 0,01 = **2 ta** ulanish band. 100 talik pool — ortiqcha.
- 50 so‘rov/s AI’ga ketadi, javob 4 s → bir vaqtda **200 ta** ochiq so‘rov. Xotira va `inflight` limitini shunga qarab qo‘yasiz.
- Pool 20 ta, har so‘rov ulanishni 50 ms ushlaydi → shift 20 ÷ 0,05 = **400 so‘rov/s**. Server qancha kuchli bo‘lmasin.

::: warn Tipik xato
Tranzaksiya ichida tashqi API’ni chaqirish: ulanish 5 ms o‘rniga 2 soniya band bo‘ladi. Little qonuni bo‘yicha pool’ning quvvati 400 baravar tushadi — baza “bo‘sh”, ilova esa ulanish kutib turadi.
:::

## Misol: TaskFlow, 1000 tashkilot

Roadmap’ning 31-haftalik mashqi. Faraz: 1000 tashkilot, har birida 20 faol kishi, kishi boshiga kuniga 60 so‘rov, shundan 10 % i yozish, 5 % foydalanuvchi kuniga 5 marta AI’dan so‘raydi.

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

**Xulosa.** Server tomoni arzimas: bitta PostgreSQL va ikkita kichik API yetadi. Sharding, Kafka, mikroservis haqida gaplashish vaqt isrofi. Pulning 90 % i **AI’ga** ketadi — demak dizayn kuchini aynan shu yerga sarflaysiz: prompt kesh, arzon model, kontekst hajmi ([12-bob](#t6-bob-12)).

Hisobning kuchi shunda: u sizni noto‘g‘ri muammo ustida ishlashdan saqlaydi.

## Tipik xatolar

- **Aniqlik illyuziyasi.** “13,89 so‘rov/s” emas, “~15”. Taxminlar ±2 baravar xato bo‘lishi mumkin, natija ham shunday.
- **O‘rtacha yuklamaga qurish.** Tizim cho‘qqida yiqiladi, o‘rtachada emas.
- **Hozirgi songa qurish.** 1–2 yillik o‘sishni oling, 10 yillikni emas.
- **Faqat so‘rovlarni sanash.** Fon vazifalari, hisobotlar, qidiruv botlari, webhook’lar ham yuklama. Ba’zida botlar trafikning yarmi.
- **Taxminni yozmaslik.** Hisob oldida farazlar turadi: “kishi boshiga 60 so‘rov”. Xato chiqsa, qaysi faraz noto‘g‘riligi ko‘rinadi.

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
`storage({ perDay, bytes, months, growth, copies })` — `perDay` ta yozuv/kun, har biri `bytes` bayt, `months` oy, har oy kunlik son `growth` ga ko‘payadi (masalan `0.1` — 10 %), nusxalar soni `copies`. Bir oy — 30 kun. Jami baytni qaytaring.

`human(bytes)` esa uni o‘qiladigan qiladi: `999` → `"999 B"`, `1500` → `"1.5 KB"`, `240000000` → `"240 MB"`. O‘nli birliklar (1 KB = 1000 B), ko‘pi bilan bitta kasr raqam, `.0` yozilmaydi.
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
