---
num: 14
title: Ilovalar: raqamlar, jadvallar, shablonlar
short: Ilovalar
en: Appendix — numbers, decision tables, templates, checklists, glossary
zone: navy
zonename: Ilovalar
roadmap: Butun 6-tom
time: qo‘l ostida
versions: 2026-dekabr
lead: Tizimni loyihalayotganda ochib qo‘yiladigan sahifa. Ichida: hisob uchun kerakli raqamlar, qaysi muammoga nima yordam berishi, tayyor hujjat namunasi, tekshiruv ro‘yxatlari va tomdagi hamma atamalar lug‘ati.
---

::: oddiy hujjat / Raqamlar / yodda tutish shart emas | protsessor / Hisob / tez | javon / Tizim / to‘g‘ri tanlangan
Quruvchining cho‘ntagida ruletka bor. U ko‘z bilan ham chamalaydi, lekin kesishdan oldin o‘lchaydi. Bu sahifa — tizim loyihalashning ruletkasi: tayyor raqamlar, jadvallar va hujjat namunalari.
- Hisob uchun raqamni tez topasiz
- Muammoga mos yechimni jadvaldan tanlaysiz
- Tayyor hujjat shablonidan foydalanasiz
:::

## A. Raqamlar

**Vaqt**

| | |
|---|---|
| 1 kun | 86 400 s ≈ 10⁵ |
| 1 oy | 2,6 mln s ≈ 2,5 × 10⁶ |
| 1 mln so‘rov / kun | ≈ 12 so‘rov/s |
| 1 mlrd so‘rov / oy | ≈ 400 so‘rov/s |

**Nima qancha vaqt oladi**

| Amal | Vaqt |
|---|---|
| RAM | 100 ns |
| NVMe, 4 KB | 20–100 µs |
| Bir data-markaz ichida | 0,5 ms |
| Redis | < 1 ms |
| PostgreSQL, indeks bilan | 1–5 ms |
| Yaqin mamlakat | 20–50 ms |
| Qit’alararo | 80–200 ms |
| LLM birinchi token | 0,3–2 s |

**Mavjudlik** — shu foizni va’da qilsangiz, tizim oyiga ko‘pi bilan qancha ishlamasligi mumkin:

| Foiz | Oyiga |
|---|---|
| 99 % | 7,2 soat |
| 99,9 % | 43 daqiqa |
| 99,95 % | 22 daqiqa |
| 99,99 % | 4,3 daqiqa |
| 99,999 % | 26 soniya |

**Hajm** — narsalar taxminan qancha joy oladi:

| Nima | Hajmi |
|---|---|
| UUID | 16 bayt |
| Jadvaldagi oddiy qator | 0,5–2 KB |
| JSON javob | 2–20 KB |
| Rasm | 100–500 KB |
| 1 daqiqa 1080p video | ~40 MB |
| 1536 sonli vektor | 6 KB |
| 1 sahifa matn | ~500 token |

**Server band bo‘lsa, kutish necha barobar uzayadi**: 50 % — 1 · 70 % — 2,3 · 80 % — 4 · 90 % — 9 · 95 % — 19.

## B. Qachon nima

| Muammo | Avval | Keyin | Eng oxirida |
|---|---|---|---|
| So‘rov sekin | `EXPLAIN` bilan sababini topish, indeks | Kesh | Tayyor jadval |
| O‘qish ko‘p | Kesh, CDN | O‘qish uchun nusxa | CQRS |
| Yozish ko‘p | To‘plab yozish, navbat | Kattaroq server | Sharding |
| Jadval juda katta | Oylarga bo‘lish | Eskisini S3’ga ko‘chirish | Alohida baza |
| Odam birdan ko‘payadi | CDN, zaxira serverlar | Navbat | Ortig‘ini rad etish |
| Tashqi xizmat sekin | Kutish chegarasi, breaker | Zaxira javob | Fonga chiqarish |
| Bitta server o‘chadi | Bittasi ortiqcha tursin | Bir nechta data-markaz | Bir nechta shahar |
| AI qimmat | Kichik model, prompt kesh | Savollarni saralash | Oldindan tayyorlab qo‘yish |
| “Jonli bo‘lsin” | Polling yetadimi? | SSE | WebSocket |
| Ko‘p qadamli ish | Bitta tranzaksiya | Outbox | Saga / Temporal |

### Kerak bo‘lmagan narsani rad etish

| Taklif | Qaysi savolni berasiz |
|---|---|
| “Mikroservis qilaylik” | Qaysi jamoa bir-birini kutib qolyapti? |
| “Kafka kerak” | Hodisani nechta tizim, necha marta o‘qiydi? |
| “Shard qilaylik” | Eng katta server ham yetmayaptimi? O‘lchadikmi? |
| “Kubernetes” | Nechta dastur bor va kim boqadi? |
| “NoSQL tezroq” | Qaysi so‘rov, nechta ms, indeks bormi? |
| “Agent qo‘yaylik” | Bitta oddiy so‘rov sinovda necha foiz oldi? |

## C. Dizayn shabloni

Nusxalab, loyihangizga `docs/design/NNN-nomi.md` deb saqlang va har bo‘limni to‘ldiring:

```markdown
# Dizayn: <nomi>
Muallif · sana · holat: qoralama / ko‘rildi / qabul qilindi

## 1. Funksional talablar
- Foydalanuvchi … qila oladi
- Doiraga KIRMAYDI: …

## 2. Nofunksional talablar
| Yuklama (cho‘qqi) | p95 | Mavjudlik | Hajm (3 yil) | RPO / RTO | Narx |
|---|---|---|---|---|---|

## 3. Komponentlar
(C4 Container diagrammasi — Mermaid)

## 4. Ma’lumot oqimi
Asosiy yo‘l: … → … · Fonda: …

## 5. Nosozliklar
| Nima yiqiladi | Foydalanuvchi nima ko‘radi | Tizim nima qiladi |
|---|---|---|

## 6. Xavfsizlik
Chegaralar: … · Tenant: … · Shaxsiy ma’lumot: …

## 7. Trade-off
Tanlandi: … · Qurbon qilindi: … · Muqobil: …, chunki …

## 8. Reliz
Migratsiya, flag, qaytarish yo‘li

## 9. ADR
Qaror · Qayta ko‘rish sharti (o‘lchanadigan)
```

## D. Tekshiruv ro‘yxatlari

**Dizaynni topshirishdan oldin**

- [ ] Har raqam qayerdan olingani yozilgan: o‘lchanganmi yoki taxminmi.
- [ ] Eng band qism qaysi? So‘rovlar 3 barobar ko‘paysa, birinchi nima yetmaydi?
- [ ] Har qutini barmoq bilan yoping: u bo‘lmasa nima bo‘ladi?
- [ ] O‘chsa hammasini to‘xtatadigan qismlar ro‘yxati bor: yo zaxiralangan, yo **bilib turib** shunday qoldirilgan.
- [ ] Har tashqi so‘rovda kutish chegarasi bor.
- [ ] Har yozish takror kelsa nima bo‘lishi o‘ylangan.
- [ ] Tashkilot raqami kesh, navbat, fayl va qidiruvda ham bor.
- [ ] Eskisiga bitta buyruq bilan qaytiladi, baza eski kodga ham mos.
- [ ] Olib tashlasa bo‘ladigan ortiqcha qism qolmagan.

**Ishga tushirishdan oldin**

- [ ] Eng band paytdagidan 2 barobar ko‘p so‘rov bilan sinalgan.
- [ ] Zaxira nusxadan tiklab ko‘rilgan, qancha vaqt ketgani yozilgan.
- [ ] Ogohlantirishlar foydalanuvchi sezadigan narsaga: xatolar, tezlik, navbat.
- [ ] Bitta server, Redis va AI ataylab o‘chirib ko‘rilgan.
- [ ] Oylik narx hisoblangan, oshsa ogohlantirish keladi.
- [ ] Yo‘riqnoma bor: tunda uyg‘ongan odam birinchi 5 daqiqada nima qiladi.

**Boshqaning loyihasini ko‘rayotganda so‘raladigan savollar**: Nega eng oddiy variant yetmadi? Qaysi taxmin xato chiqsa, hammasi buziladi? Buni kim boqadi? Yarim yildan keyin nimani o‘zgartirish qiyin bo‘ladi?

## E. Suhbatga tayyorgarlik

Olti hafta, haftasiga ikki marta 45 daqiqadan:

1. **1-hafta** — [hisob](#t6-bob-1) va [masshtab](#t6-bob-2). Har kuni bitta og‘zaki hisob.
2. **2-hafta** — [ma’lumot](#t6-bob-4), [sharding](#t6-bob-5), [kesh](#t6-bob-6).
3. **3-hafta** — [izchillik](#t6-bob-7), [hodisalar](#t6-bob-8), [ishonchlilik](#t6-bob-9).
4. **4–5-hafta** — [case study’lar](#t6-bob-13): haftasiga ikkitasi, avval o‘zingiz, ovoz chiqarib.
5. **6-hafta** — do‘stingiz bilan: biri suhbatdosh. Yozib olib, qayta eshiting.

Suhbatda yodlangan chizma emas, fikrlashingiz baholanadi: savol berasizmi, raqam ishlatasizmi, boshqa yo‘llarni ko‘rasizmi, “bilmayman, lekin shunday tekshirardim” deya olasizmi.

## F. Lug‘at

| Atama | Inglizcha | Ma’nosi | Bob |
|---|---|---|---|
| ADR | Architecture Decision Record | Bitta muhim qaror yozilgan bir betlik hujjat: nima tanlandi, nega, qachon qayta ko‘riladi | 10 |
| Autoscaling | autoscaling | Odam ko‘paysa, serverlar soni o‘zi oshishi, kamaysa — kamayishi | 2 |
| Backpressure | backpressure | Qabul qiluvchi ulgurmasa, yuboruvchini sekinlashtirish | 8 |
| Bounded context | bounded context | Dasturning bir so‘z bitta ma’noni bildiradigan bo‘limi | 10 |
| Bulkhead | bulkhead | Joyni bo‘lib qo‘yish: bitta sekin xizmat hammasini to‘xtatmasin | 9 |
| CAP | consistency, availability, partition tolerance | Serverlar orasidagi aloqa uzilsa, aniqlik yoki javob berishdan birini tanlash | 7 |
| CDC | Change Data Capture | Bazadagi har o‘zgarishni boshqa tizimga uzatib turish | 4 |
| Circuit breaker | circuit breaker | O‘chgan xizmatga vaqtincha umuman so‘rov yubormaslik, elektr saqlagichidek | 9 |
| CQRS | Command Query Responsibility Segregation | Yozish va o‘qishni alohida qilish: o‘qish uchun tayyor jadval | 8 |
| CRDT | Conflict-free Replicated Data Type | Bir nechta odam o‘zgartirsa ham, o‘zi ziddiyatsiz birlashadigan ma’lumot turi | 7 |
| Eventual consistency | eventual consistency | Nusxalar ertami-kechmi bir xil bo‘ladi, lekin darhol emas | 7 |
| Failover | failover | Asosiysi o‘chganda zaxiraga o‘tish | 4, 9 |
| Fan-out | fan-out | Bitta voqeani ko‘p odamga tarqatish | 13 |
| Fencing token | fencing token | Eski egasining yozuvini rad etish uchun har safar oshadigan raqam | 4 |
| Idempotent | idempotent | Ikki marta bajarilsa ham natijasi bir marta bajarilgandek | 8 |
| Kvorum | quorum | Qaror uchun yetarli nusxalar soni, odatda ko‘pchilik | 7 |
| Load shedding | load shedding | Joy qolmaganda kam muhim so‘rovlarni rad etish | 9 |
| N + 1 (zaxira) | N + 1 redundancy | Kerakligidan bitta ko‘p server: bittasi o‘chsa ham yetadi | 2 |
| Outbox | transactional outbox | Yuboriladigan xabarni ma’lumot bilan birga bazaga yozib qo‘yish, yo‘qolmasligi uchun | 8 |
| p95 / p99 | 95th / 99th percentile | 100 ta so‘rovdan 95 (99) tasi shu vaqtdan tezroq | 1 |
| Partitioning | partitioning | Katta jadvalni bitta server ichida bo‘laklarga ajratish | 5 |
| PITR | point-in-time recovery | Bazani istalgan daqiqadagi holatiga qaytarish | 9 |
| RPO / RTO | recovery point / time objective | Falokatda qancha vaqtlik ma’lumot yo‘qoladi / qancha vaqt ishlamaydi | 9 |
| Saga | saga | Ko‘p qadamli ish: xato bo‘lsa, oldingi qadamlar teskari amal bilan qaytariladi | 8 |
| Sharding | sharding | Ma’lumotni bir nechta serverga bo‘lish | 5 |
| SLI / SLO / SLA | service level indicator / objective / agreement | O‘lchov / jamoaning maqsadi / mijozga va’da | 9 |
| SPOF | single point of failure | O‘chsa, hammasini to‘xtatadigan bitta qism | 2 |
| Split brain | split brain | Ikki server ham o‘zini asosiy deb o‘ylab, har xil yozib ketishi | 4 |
| Tail latency | tail latency | Eng sekin so‘rovlar qancha vaqt olishi | 1 |
| Tenant | tenant | Umumiy tizimdan foydalanadigan bitta tashkilot | 11 |
| Thundering herd | thundering herd | Hammaning bir lahzada qayta urinishi va serverni yana to‘xtatib qo‘yishi | 9 |

## G. Keyin nima o‘qiladi

- **“Designing Data-Intensive Applications”** (Kleppmann, Riccomini, 2-nashr) — baza, bo‘lish, izchillik, hodisalar haqida chuqur. Bitta kitob o‘qisangiz, shuni.
- **Google SRE Book va Workbook** — bepul, ishonchlilik haqida.
- **Hodisa tahlillari** — Cloudflare, GitHub, AWS bloglarida. Haftasiga bittasini o‘qib, “bizda ham bo‘lishi mumkinmi?” deb so‘rang.
- **O‘z tizimingiz grafiklari** — eng yaxshi darslik. Har juma: hozir eng band qism qaysi?

::: q
1. Dizayn hujjatida “doiraga kirmaydi” bo‘limi nega kerak?
   = Kutilmagan talablarni oldindan to‘xtatadi va o‘quvchi “buni unutishibdi” deb o‘ylamaydi. Ko‘pincha hujjatning eng foydali qismi.
2. Kimdir Kafka taklif qildi. Qaysi savolni berasiz?
   = Hodisani nechta mustaqil tizim o‘qiydi va tarixni qayta o‘ynash kerakmi? Javob “bitta, yo‘q” bo‘lsa — outbox va oddiy navbat yetadi.
3. “Har qutini barmoq bilan yoping” mashqi nimani tekshiradi?
   = Har komponent yo‘qolganda tizim o‘zini qanday tutishini: yagona nuqta, fallback va keraksiz qismlar shu zahoti ko‘rinadi.
4. Yozish yuklamasi oshdi. Uch qadamni tartib bilan ayting.
   = To‘plab yozish va navbat → kattaroq server → sharding. O‘qish replikasi yozishga yordam bermaydi.
:::

::: src
- [Google SRE kitoblari (bepul)](https://sre.google/books/)
- [Designing Data-Intensive Applications](https://dataintensive.net/)
- [The Twelve-Factor App](https://12factor.net/)
- [Awesome postmortems](https://github.com/danluu/post-mortems)
- [Latency numbers — interaktiv](https://colin-scott.github.io/personal_website/research/interactive_latency.html)
:::
