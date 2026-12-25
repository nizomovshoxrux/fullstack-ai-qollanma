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
lead: Oldingi tomlar “qanday yozaman” degan savolga javob berdi. Bu tom “nima quraman va nega aynan shunday” haqida: nechta server, qaysi baza, kesh kerakmi, bittasi yiqilsa nima bo‘ladi. Chizmani chizib qo‘yish bilan tugamaydi — dizayningizni simulyatorda yuklama ostida ishlatib, qayerda sinishini o‘zingiz ko‘rasiz.
---

## System design nima

**Vazifasi.** Talabdan tizimgacha bo‘lgan yo‘l: qaysi qismlar bo‘ladi, ular qanday gaplashadi va biri ishlamay qolsa nima bo‘ladi.

Kod yozishdan farqi — bitta to‘g‘ri javob yo‘q. Har qaror **savdo**: tezlik uchun izchillikni, arzonlik uchun mavjudlikni, soddalik uchun masshtabni berasiz. Yaxshi dizayner “eng zo‘r texnologiya”ni emas, **shu vaziyatga yetadigan eng oddiysini** tanlaydi va qachon qayta ko‘rish kerakligini oldindan aytadi.

| Savol | Yomon javob | Yaxshi javob |
|---|---|---|
| Kesh kerakmi? | “Ha, Redis zamonaviy” | “Baza 30 % band, p95 40 ms. Hozircha yo‘q. 70 % ga yetsa — qaytamiz” |
| Mikroservismi? | “Netflix shunday qiladi” | “Uch dasturchi, bitta mahsulot. Modulli monolit” |
| Baza yiqilsa? | “Yiqilmaydi” | “Zaxira nusxa 30 soniyada ishga tushadi, shu vaqt faqat o‘qish ishlaydi” |

## To‘qqiz qadam

Har dizayn mashqi shu tuzilmada bajariladi. Suhbatda ham, ishdagi hujjatda ham tartib bir xil.

::: sim dizayn-usuli | To‘qqiz bekat bo‘ylab yuring: har birida bitta misol — “izoh yozilsa, xabar borsin”.
:::

### Kichik misol: vazifaga izoh yozilsa, xabar borsin

1. **Funksional.** Izoh yozilganda vazifa ishtirokchilariga saytda va emailda xabar boradi. Foydalanuvchi emailni o‘chira oladi.
2. **Nofunksional.** 20 000 kunlik foydalanuvchi, kuniga ~15 000 izoh — cho‘qqida soniyasiga 1 tadan kam. Izoh saqlash p95 < 200 ms. Email 1 daqiqagacha kechiksa bo‘ladi. Xabar yo‘qolmasin.
3. **Komponentlar.** API, PostgreSQL, outbox jadvali, worker, tashqi email xizmati, saytga — SSE.
4. **Oqim.** `POST /comments` → bitta tranzaksiyada izoh va hodisa yoziladi → `201`. Keyin fonda: worker hodisani oladi → ishtirokchilarni topadi → SSE va email.
5. **Nosozlik.** Email xizmati ishlamasa — navbatda kutadi, backoff bilan qayta uriniladi, 24 soatdan keyin DLQ. Worker ikki marta yuborishi mumkin — `(hodisa, odam)` bo‘yicha unique.
6. **Chegara.** Ishtirokchi ro‘yxati tenant ichidan olinadi. Izoh matni emailda escape qilinadi.
7. **Trade-off.** Sinxron yuborsak, kod oddiyroq bo‘lardi, lekin email xizmati 5 soniya javob bermasa, izoh ham saqlanmaydi.
8. **Diagramma.** Uch quti va ikki strelka — shuning o‘zi yetadi.
9. **ADR.** “Outbox + BullMQ. Muqobil: to‘g‘ridan-to‘g‘ri chaqiruv. Kuniga 1 mln hodisadan oshsa, qayta ko‘ramiz.”

Butun dizayn bir betga sig‘di. Ko‘pchilik funksiyalar uchun shu hajm to‘g‘ri.

## Simulyator va dizayn yozuvi

Bu tomdagi mashqlarning bir qismida dizaynni **YAML** ko‘rinishida yozasiz, tekshiruvchi esa unga yuklama beradi, nusxalarni “o‘ldiradi”, zonani uzadi va kechikish, xato, narxni o‘lchaydi. Yozayotganingizda muharrir ostida **jonli sxema** chiziladi: qaysi qism qizarganini, narxni va zaxirasiz nuqtalarni darhol ko‘rasiz, sinovlarni esa tugma bilan o‘ynatasiz. Xuddi shu model — [Arxitektura simulyatorida](#lab-arxitektura).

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

::: api components: <nom>: { type, … } ¦ dizayn qismlari
| `type` | Nima | Asosiy maydonlar | Oyiga |
|---|---|---|---|
| `lb` | Load balancer | `managed: true` — provayder o‘zi takrorlaydi | $20 |
| `service` | API | `replicas`, `size`, `zones`, `autoscale: { min, max, target, delay }`, `pool` | $15 dan |
| `cache` | Redis | `replicas`, `size`, `hit` (0…1) | $15 dan |
| `db` | PostgreSQL | `size`, `replicas` (o‘qish nusxalari), `standby`, `pooler`, `shards` | $30 dan |
| `queue` | Navbat | — | $15 |
| `worker` | Fon ishchisi | `replicas`, `size`, `ms` (bitta ish) | $15 dan |
| `cdn` | CDN | `hit` | $25 |
| `external` | Tashqi API, AI | `latency`, `timeout`, `breaker`, `fallback`, `limit` | `price` |
| `storage` | S3 | — | $10 |

`size`: `xs` 0,5 · `s` 1 · `m` 2 · `l` 4 · `xl` 8 yadro. Narx hajmga qarab o‘sadi: `s` API — $15, `m` — $30, `l` — $60; baza: `s` $30, `m` $75, `l` $180, `xl` $420.
:::

::: api routes: <nom>: { path, share, write } ¦ yo‘llar
- `path` — tartib bilan: birinchi qism so‘rovni qabul qiladi.
- `share` — shu yo‘lga tushadigan ulush, yig‘indisi 1.
- `write: true` — yozish: CDN va kesh yordam bermaydi, o‘qish replikasiga bormaydi.
- `ms: { api: 300 }` — shu yo‘l uchun ish vaqti boshqacha bo‘lsa.

Navbatdan (`queue`) keyingi qismlar **fonda** ishlaydi: foydalanuvchi ularni kutmaydi.
:::

Standart taxminlar: API bitta so‘rovga 8 ms protsessor sarflaydi, baza o‘qishga 2 ms, yozishga 5 ms. Ya’ni bitta `s` API ~125, bitta `s` baza ~500 o‘qishga yetadi — nazariy chegarada. Amalda 70 % dan oshirmaysiz: sababini [2-bobda](#t6-bob-2) ko‘rasiz.

::: note Model haqida
Simulyator — soddalashtirilgan hisob, haqiqiy tizimning nusxasi emas. U sizga **sabab va oqibatni** ko‘rsatadi. Aniq raqamni faqat o‘z tizimingizdagi yuklama testi (k6, autocannon) beradi.
:::

## 32 hafta: qaysi mavzu qayerda

System design alohida bosqich emas: boshqa tomlar bilan yonma-yon, har juma bitta mashq (~95 daqiqa). Har dizaynni [14-bobdagi](#t6-bob-14) shablon bo‘yicha bir betga yozib, loyihangiz repo’sida saqlang.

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
