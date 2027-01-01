---
num: 0
title: 6-tom haqida: tizim loyihalash
short: Kirish
en: System design — method, notation, simulator
zone: blue
zonename: Kirish
roadmap: System Design: 1–32-haftalar bilan parallel
time: 1–2 soat
versions: Sxemalar 2026-dekabr holatiga
lead: Oldingi tomlarda kod yozishni o‘rgandik. Bu tomda boshqa savollar: tizimga nechta server kerak, qaysi baza to‘g‘ri keladi, kesh kerakmi, bittasi o‘chib qolsa nima bo‘ladi? Bularga javob topish **tizimni loyihalash** (system design) deyiladi. Chizma chizish bilan tugamaydi: dizayningizni simulyatorda ishlatib, qayerda to‘xtab qolishini o‘zingiz ko‘rasiz.
---

::: oddiy hujjat / Talab / nima kerak | javon / Tizim / qismlari | protsessor / Simulyator / sinab ko‘rasiz
Me’mor uy qurmaydi, lekin qaysi devor yuk ko‘tarishini va zilzilada nima bo‘lishini oldindan biladi. Tizimni loyihalash — dasturning me’morligi. Xatosini qog‘ozda topsangiz — bir soat, qurilganda topsangiz — bir yil.
- To‘qqiz qadamli tartibni bilasiz
- Simulyatorda dizayn sinaysiz
- Chizmani boshqalar tushunadigan qilasiz
:::

## System design nima

**Bu nima.** Kod yozishdan oldin tizim qanday qismlardan iborat bo‘lishini, ular qanday gaplashishini va biri ishlamay qolsa nima bo‘lishini o‘ylab chiqish.

Kod yozishdan farqi: bitta to‘g‘ri javob yo‘q. Har qarorda nimadir olasiz va nimadir berasiz. Tezroq ishlasin desangiz, ma’lumot biroz eski bo‘lishi mumkin, arzonroq bo‘lsin desangiz, zaxira kamroq bo‘ladi. Yaxshi qaror — eng mashhur texnologiya emas, **shu vaziyatga yetadigan eng oddiysi**.

| Savol | Yomon javob | Yaxshi javob |
|---|---|---|
| Kesh kerakmi? | “Ha, Redis zamonaviy” | “Baza 30 % band, p95 40 ms. Hozircha yo‘q. 70 % ga yetsa — qaytamiz” |
| Mikroservismi? | “Netflix shunday qiladi” | “Uch dasturchi, bitta mahsulot. Modulli monolit” |
| Baza yiqilsa? | “Yiqilmaydi” | “Zaxira nusxa 30 soniyada ishga tushadi, shu vaqt faqat o‘qish ishlaydi” |

## To‘qqiz qadam

Har loyihani shu tartibda o‘ylab chiqing. Ishda ham, ishga kirish suhbatida ham tartib bir xil.

::: sim dizayn-usuli | To‘qqiz qadamni ketma-ket oching. Misol bitta: “izoh yozilsa, xabar borsin”.
:::

### Kichik misol: vazifaga izoh yozilsa, xabar borsin

1. **Tizim nima qiladi.** Izoh yozilsa, ishtirokchilarga saytda va emailda xabar boradi. Email’ni o‘chirib qo‘ysa bo‘ladi.
2. **Qanchalik katta va tez.** Kuniga 20 000 odam, 15 000 izoh — eng band paytda ham soniyasiga bittadan kam. Izoh 0,2 soniyada saqlansin. Email 1 daqiqa kechiksa mayli, lekin yo‘qolmasin.
3. **Qanday qismlar.** API, PostgreSQL, yuboriladigan xabarlar jadvali (outbox), fon dasturi (worker), email xizmati, saytga jonli xabar (SSE).
4. **Ma’lumot yo‘li.** `POST /comments` → izoh va “xabar yuborish kerak” degan yozuv birga saqlanadi → foydalanuvchiga `201`. Keyin fonda: fon dasturi yozuvni oladi, ishtirokchilarni topadi, xabar yuboradi.
5. **Nima buzilishi mumkin.** Email xizmati o‘chsa, xabar kutib turadi va qayta uriniladi, 24 soatda ham bo‘lmasa, alohida ro‘yxatga (DLQ) tushadi. Bitta xat ikki marta ketmasligi uchun `(hodisa, odam)` juftligi takrorlanmas qilinadi.
6. **Kim nimani ko‘radi.** Xabar faqat shu tashkilot odamlariga boradi. Izoh matni emailga qo‘yishdan oldin zararsizlantiriladi.
7. **Nimani berdik.** Email’ni darhol yuborish osonroq edi. Lekin email xizmati 5 soniya javob bermasa, izoh ham saqlanmasdi.
8. **Chizma.** Uchta quti va ikkita strelka yetadi.
9. **Qarorni yozib qo‘yish.** “Outbox + BullMQ. Yana bir yo‘l: darhol yuborish. Kuniga 1 mln xabardan oshsa, qayta ko‘ramiz.” Bu qisqa hujjat **ADR** deyiladi.

Hammasi bir betga sig‘di. Ko‘p ishga shu yetadi.

## Simulyator va dizayn yozuvi

Ba’zi mashqlarda tizimni **YAML** ko‘rinishida yozasiz: qanday qismlar bor va so‘rov qaysi yo‘ldan o‘tadi. Tekshiruvchi unga so‘rov yuboradi, serverlarni o‘chiradi va tezlik, xato, narxni o‘lchaydi. Yozayotganingizda pastda jonli rasm chiziladi: qaysi qism to‘lib qolgani darhol ko‘rinadi. Xuddi shu narsani tugmalar bilan [arxitektura simulyatorida](#lab-arxitektura) sinasa bo‘ladi.

```yaml
components:
  lb:    { type: lb, managed: true }
  api:   { type: service, replicas: 3, size: s }
  cache: { type: cache, hit: 0.8 }
  db:    { type: db, size: m, standby: true }

routes:                      # so‘rov qaysi qismlardan o‘tadi
  read:  { path: [lb, api, cache, db], share: 0.9 }
  write: { path: [lb, api, db], share: 0.1, write: true }
```

::: izoh
`lb:    { type: lb` :: So‘rovlarni serverlar orasida taqsimlovchi.
`api:   { type: service, replicas: 3, size: s }` :: Dastur serveri: 3 ta, kichik o‘lchamli.
`cache: { type: cache, hit: 0.8 }` :: Tayyor javoblar ombori: 10 so‘rovdan 8 tasiga javob shu yerda.
`db:    { type: db, size: m, standby: true }` :: Baza, zaxira nusxasi bilan.
`path: [lb, api, cache, db], share: 0.9` :: So‘rovlarning 90 % i shu yo‘ldan o‘tadi: o‘qish.
`write: true` :: Bu yo‘l — yozish, kesh unga yordam bermaydi.
:::

::: api components: <nom>: { type, … } ¦ dizayn qismlari
| `type` | Nima | Nimani sozlash mumkin | Oyiga |
|---|---|---|---|
| `lb` | So‘rovlarni taqsimlovchi | `managed: true` — provayder o‘zi zaxiralaydi | $20 |
| `service` | Dastur serveri (API) | `replicas` — nechta, `size` — kattaligi, `zones` — nechta data-markazda, `autoscale: { min, max, target, delay }` — o‘zi ko‘payishi, `pool` — bazaga ulanishlar | $15 dan |
| `cache` | Tayyor javoblar (Redis) | `replicas`, `size`, `hit` — qancha qismiga javob beradi (0…1) | $15 dan |
| `db` | Baza (PostgreSQL) | `size`, `replicas` — o‘qish uchun nusxalar, `standby` — zaxira, `pooler` — ulanishlarni birlashtiruvchi, `shards` — necha serverga bo‘lingan | $30 dan |
| `queue` | Navbat | — | $15 |
| `worker` | Fon dasturi | `replicas`, `size`, `ms` — bitta ishga ketadigan vaqt | $15 dan |
| `cdn` | Fayllarni yaqin joydan berish | `hit` | $25 |
| `external` | Tashqi xizmat, AI | `latency` — javob vaqti, `timeout` — kutish chegarasi, `breaker`, `fallback` — himoyalar, `limit` | `price` |
| `storage` | Fayl ombori (S3) | — | $10 |

`size` — serverning kattaligi, ya’ni nechta protsessor yadrosi: `xs` — 0,5, `s` — 1, `m` — 2, `l` — 4, `xl` — 8. Kattasi qimmatroq: bitta API serveri oyiga `s` — $15, `m` — $30, `l` — $60. Baza qimmatroq turadi: `s` — $30, `m` — $75, `l` — $180, `xl` — $420.
:::

::: api routes: <nom>: { path, share, write } ¦ yo‘llar
- `path` — so‘rov qaysi qismlardan qaysi tartibda o‘tadi.
- `share` — so‘rovlarning qancha qismi shu yo‘ldan ketadi. Hammasini qo‘shsa, 1 chiqadi.
- `write: true` — bu yozish: CDN va kesh yordam bermaydi, o‘qish nusxasiga ham bormaydi.
- `ms: { api: 300 }` — shu yo‘ldagi ish boshqacha vaqt olsa.

Navbatdan (`queue`) keyingi qismlar **fonda** ishlaydi, foydalanuvchi ularni kutmaydi.
:::

Hisobda shunday olingan: API bitta so‘rovga 8 ms sarflaydi, baza o‘qishga 2 ms, yozishga 5 ms. Demak bitta kichik API soniyasiga ~125 so‘rovga, bitta kichik baza ~500 o‘qishga ulguradi. Amalda 70 % dan oshirmaslik kerak, sababi [2-bobda](#t6-bob-2).

::: note Model haqida
Simulyator — soddalashtirilgan hisob, haqiqiy tizim nusxasi emas. U **sabab va oqibatni** ko‘rsatadi. Aniq raqamni faqat o‘z tizimingizni sinab olasiz (k6, autocannon).
:::

## 32 hafta: qaysi mavzu qayerda

Bu mavzular alohida emas, boshqa tomlar bilan yonma-yon o‘rganiladi: har juma bitta mashq (~95 daqiqa). Har loyihani [14-bobdagi](#t6-bob-14) namuna bo‘yicha bir betga yozib, o‘z loyihangizda saqlang.

| Hafta | Mavzu | Qayerda |
|---|---|---|
| 1–2 | Client-server, rendering, CDN | [1-tom, 1-bob](#bob-1), [Nuxt](#bob-6), shu tom [2](#t6-bob-2) |
| 3–4 | Frontend va qatlamli arxitektura | [1-tom, 8-bob](#bob-8), [2-tom, 11-bob](#t2-bob-11), shu tom [10](#t6-bob-10) |
| 5–7 | API kontraktlari, DI, naqshlar | [2-tom, 3-](#t2-bob-3) va [5-boblar](#t2-bob-5), shu tom [3](#t6-bob-3) |
| 8 | Vertikal va gorizontal masshtab | [2](#t6-bob-2) |
| 9–11 | SQL/NoSQL, replikatsiya, partition, sharding | [4](#t6-bob-4), [5](#t6-bob-5) |
| 12–14 | Auth arxitekturasi, modullar, DDD | [2-tom, 8-bob](#t2-bob-8), shu tom [10](#t6-bob-10) |
| 15–16 | Kesh, load balancing | [6](#t6-bob-6), [3-tom, 10-bob](#t3-bob-10) |
| 17–19 | Tashqi API, navbat, idempotentlik | [9](#t6-bob-9), [8](#t6-bob-8), [3-tom, 8-bob](#t3-bob-8) |
| 20 | Qidiruv arxitekturasi | [4](#t6-bob-4), [4-tom, 7-bob](#t4-bob-7) |
| 21–23 | Hodisalar, CAP, Saga | [8](#t6-bob-8), [7](#t6-bob-7) |
| 24–25 | Kuzatuv, SLO, degradatsiya | [9](#t6-bob-9), [3-tom, 12-bob](#t3-bob-12) |
| 26–27 | C4, ishonch chegaralari, multi-tenancy | [10](#t6-bob-10), [11](#t6-bob-11) |
| 28 | Kesh sarlavhalari, performance budjeti | [6](#t6-bob-6), [2](#t6-bob-2) |
| 29 | CQRS va event sourcing | [8](#t6-bob-8) |
| 30 | AI tizim dizayni | [12](#t6-bob-12) |
| 31 | Hajm hisobi | [1](#t6-bob-1) |
| 32 | Deploy arxitekturasi | [11](#t6-bob-11) |

## Mashqlar

:::: ex oson | Birinchi dizayn
API va PostgreSQL’dan iborat dizayn yozing: **100** so‘rov/s, 80 % i o‘qish. Talab: p95 100 ms gacha, xatosiz, oyiga $80 gacha. Komponent nomlari — `api` va `db`, yo‘llar — `read` va `write`. (Load balancer’siz ham bo‘ladi: simulyator so‘rovni nusxalarga o‘zi taqsimlaydi.)
::: ans
```yaml
components:
  api: { type: service, replicas: 2, size: s }
  db:  { type: db, size: s }

routes:
  read:  { path: [api, db], share: 0.8 }
  write: { path: [api, db], share: 0.2, write: true }
```
100 × 8 ms = 0,8 yadro. Bitta `s` nusxa 80 % band bo‘lardi: ishlaydi, lekin kutish vaqti p95 ni 100 ms dan oshiradi. Ikkinchi nusxa bandlikni 40 % ga tushiradi. Baza: 80 × 2 + 20 × 5 = 260 ms/s — 26 %, kattalashtirish shart emas.
:::
::::

::: q
1. System design’da nega “eng yaxshi” javob yo‘q?
   = Har qaror savdo: tezlik, narx, izchillik, soddalik bir-biriga qarshi tortadi. Javob talablarga bog‘liq: 100 foydalanuvchiga to‘g‘ri yechim 10 milliontaga noto‘g‘ri va aksincha.
2. Nega dizayn komponentlardan emas, talablardan boshlanadi?
   = Raqam bo‘lmasa, “kesh kerak” degan gap taxmin. p95, yuklama, hajm va ruxsat etilgan yo‘qotish ma’lum bo‘lsa, ko‘p komponent o‘z-o‘zidan keraksiz bo‘lib chiqadi.
3. Funksional va nofunksional talab farqi nima? Bittadan misol.
   = Funksional — tizim nima qiladi: “izoh yozilsa, xabar boradi”. Nofunksional — qanchalik yaxshi: “xabar 1 daqiqada yetadi, yo‘qolmaydi”. Arxitekturani asosan ikkinchisi belgilaydi.
4. ADR’da “qayta ko‘rib chiqish sharti” nega kerak?
   = Qaror bugungi raqamlarga to‘g‘ri. “Bo‘laklar 10 mln dan oshsa” kabi o‘lchanadigan shart qarorni abadiy haqiqatdan vaqtincha tanlovga aylantiradi va keyin behuda bahsning oldini oladi.
5. Simulyatorda navbatdan keyingi qism sekin bo‘lsa, nega foydalanuvchi p95 i oshmaydi?
   = API ishni navbatga qo‘yib, darhol javob beradi. Worker sekinlashsa, javob emas, **navbat uzunligi** o‘sadi. Shuning uchun fon ishlarida p95 emas, navbat kechikishi (lag) kuzatiladi.
:::

::: src
- [C4 model](https://c4model.com/)
- [Google SRE Book](https://sre.google/sre-book/table-of-contents/)
- [Martin Kleppmann: Designing Data-Intensive Applications](https://dataintensive.net/)
- [AlgoMaster: system design animatsiyalari](https://algomaster.io/animations/system-design)
:::
