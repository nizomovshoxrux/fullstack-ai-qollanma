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
lead: Dizayn paytida ochib qo‘yiladigan sahifa: yoddan bilish kerak bo‘lgan raqamlar, “qachon nimani tanlayman” jadvallari, tayyor shablon va tekshiruv ro‘yxatlari.
---

## A. Raqamlar

**Vaqt**

| | |
|---|---|
| 1 kun | 86 400 s ≈ 10⁵ |
| 1 oy | 2,6 mln s ≈ 2,5 × 10⁶ |
| 1 mln so‘rov / kun | ≈ 12 so‘rov/s |
| 1 mlrd so‘rov / oy | ≈ 400 so‘rov/s |

**Kechikish**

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

**Mavjudlik**: 99 % — oyiga 7,2 soat · 99,9 % — 43 daq · 99,95 % — 22 daq · 99,99 % — 4,3 daq · 99,999 % — 26 s.

**Hajm**: UUID — 16 B · oddiy qator — 0,5–2 KB · JSON javob — 2–20 KB · rasm — 100–500 KB · 1 daqiqa 1080p video — ~40 MB · 1536 o‘lchamli vektor — 6 KB · 1 sahifa matn ≈ 500 token.

**Bandlik → kutish**: 50 % — 1× · 70 % — 2,3× · 80 % — 4× · 90 % — 9× · 95 % — 19×.

## B. Qachon nima

| Muammo | Birinchi qadam | Keyingi | Oxirgi |
|---|---|---|---|
| So‘rov sekin | `EXPLAIN`, indeks | Kesh | Denormallashtirish |
| O‘qish ko‘p | Kesh, CDN | O‘qish replikasi | CQRS |
| Yozish ko‘p | To‘plab yozish, navbat | Kattaroq server | Sharding |
| Jadval ulkan | Partition | Arxiv (S3) | Alohida baza |
| Zarba | CDN, zaxira nusxa | Navbat | Load shedding |
| Tashqi xizmat sekin | Timeout, breaker | Fallback | Fonga chiqarish |
| Bitta nusxa yiqiladi | N + 1 | Bir nechta zona | Bir nechta region |
| AI qimmat | Kichik model, prompt kesh | Marshrutlash | Oldindan hisoblash |
| “Real-time kerak” | Polling yetadimi? | SSE | WebSocket |
| Ko‘p qadamli amal | Bitta DB tranzaksiyasi | Outbox | Saga / Temporal |

### Kerak bo‘lmagan narsani rad etish

| Taklif | Javob beradigan savol |
|---|---|
| “Mikroservis qilaylik” | Qaysi jamoa bir-birini kutyapti? |
| “Kafka kerak” | Hodisani nechta mustaqil tizim, necha marta o‘qiydi? |
| “Shard qilaylik” | Eng katta server ham yetmayaptimi? O‘lchov qani? |
| “Kubernetes” | Nechta servis va kim uni boshqaradi? |
| “NoSQL tezroq” | Qaysi so‘rov, nechta ms, indeks bormi? |
| “Agent qo‘yaylik” | Bitta chaqiruv eval’da necha foiz oldi? |

## C. Dizayn shabloni

Nusxalab, repo’ga `docs/design/NNN-nomi.md` deb saqlang:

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

- [ ] Har raqamning manbai yozilgan: o‘lchov yoki taxmin.
- [ ] Eng band qism qaysi va yuklama 3 baravar oshsa nima birinchi yetmaydi?
- [ ] Har qutini barmoq bilan yoping: u yo‘q bo‘lsa nima bo‘ladi?
- [ ] Yagona nuqtalar ro‘yxati — yopilgan yoki **ongli** qabul qilingan.
- [ ] Har tashqi chaqiruvda timeout.
- [ ] Har yozuvda takror kelishi hisobga olingan.
- [ ] Tenant kesh, navbat, fayl va qidiruvda ham bor.
- [ ] Rollback bitta buyruq, migratsiya eski kodga mos.
- [ ] Olib tashlasa bo‘ladigan komponent qolmagan.

**Production’dan oldin**

- [ ] Yuklama testi cho‘qqining 2 baravarida.
- [ ] Backup’dan tiklash bajarilgan, vaqti yozilgan.
- [ ] Alertlar foydalanuvchi ko‘radigan narsaga: xato ulushi, p95, navbat kechikishi.
- [ ] Bitta nusxa, Redis va AI o‘chirib ko‘rilgan.
- [ ] Oylik narx hisobi va byudjet alerti.
- [ ] Runbook: tunda uyg‘ongan odam birinchi 5 daqiqada nima qiladi.

**Dizaynni ko‘rib chiqayotganda beriladigan savollar**: Nega eng oddiy variant yetmadi? Qaysi taxmin noto‘g‘ri chiqsa, dizayn buziladi? Buni kim ekspluatatsiya qiladi? Olti oydan keyin nimani o‘zgartirish qiyin bo‘ladi?

## E. Suhbatga tayyorgarlik

Olti hafta, haftasiga ikki marta 45 daqiqadan:

1. **1-hafta** — [hisob](#t6-bob-1) va [masshtab](#t6-bob-2). Har kuni bitta og‘zaki hisob.
2. **2-hafta** — [ma’lumot](#t6-bob-4), [sharding](#t6-bob-5), [kesh](#t6-bob-6).
3. **3-hafta** — [izchillik](#t6-bob-7), [hodisalar](#t6-bob-8), [ishonchlilik](#t6-bob-9).
4. **4–5-hafta** — [case study’lar](#t6-bob-13): haftasiga ikkitasi, avval o‘zingiz, ovoz chiqarib.
5. **6-hafta** — do‘stingiz bilan: biri suhbatdosh. Yozib olib, qayta eshiting.

Baholanadigan narsa — yodlangan sxema emas: savol berasizmi, raqam ishlatasizmi, muqobilni ko‘rasizmi, “bilmayman, lekin shunday tekshirardim” deya olasizmi.

## F. Lug‘at

| Atama | Inglizcha | Ma’nosi | Bob |
|---|---|---|---|
| ADR | Architecture Decision Record | Bitta arxitektura qarori haqida bir betlik yozuv | 10 |
| Autoscaling | autoscaling | Nusxalar sonini yuklamaga qarab avtomatik o‘zgartirish | 2 |
| Backpressure | backpressure | Qabul qiluvchi ulgurmasa, yuboruvchini sekinlatish | 8 |
| Bounded context | bounded context | Atama va model ma’nosi bir xil bo‘lgan chegara | 10 |
| Bulkhead | bulkhead | Resursni bo‘lish: bitta qism hammani cho‘ktirmasin | 9 |
| CAP | consistency, availability, partition tolerance | Uzilish paytida izchillik yoki javob berish orasidagi tanlov | 7 |
| CDC | Change Data Capture | Bazadagi o‘zgarishlarni oqim sifatida o‘qish | 4 |
| Circuit breaker | circuit breaker | Yiqilgan xizmatga vaqtincha umuman murojaat qilmaslik | 9 |
| CQRS | Command Query Responsibility Segregation | O‘qish va yozish uchun alohida model | 8 |
| CRDT | Conflict-free Replicated Data Type | Istalgan tartibda birlashtirilsa ham bir xil natija beradigan tuzilma | 7 |
| Eventual consistency | eventual consistency | Nusxalar oxir-oqibat bir xil bo‘ladi, darhol emas | 7 |
| Failover | failover | Asosiy yiqilganda zaxiraga o‘tish | 4, 9 |
| Fan-out | fan-out | Bitta hodisaning ko‘p qabul qiluvchiga tarqalishi | 13 |
| Fencing token | fencing token | Eskirgan egani rad etish uchun o‘suvchi raqam | 4 |
| Idempotent | idempotent | Takror bajarilsa ham natija o‘zgarmaydi | 8 |
| Kvorum | quorum | Qaror uchun yetarli nusxalar soni | 7 |
| Load shedding | load shedding | To‘lib ketganda kam muhim so‘rovlarni rad etish | 9 |
| N + 1 (zaxira) | N + 1 redundancy | Bitta nusxa yo‘qolganda ham yetadigan quvvat | 2 |
| Outbox | transactional outbox | Hodisani ma’lumot bilan bitta tranzaksiyada yozish | 8 |
| p95 / p99 | 95th / 99th percentile | So‘rovlarning 95 / 99 % i shundan tez | 1 |
| Partitioning | partitioning | Jadvalni bitta server ichida bo‘laklash | 5 |
| PITR | point-in-time recovery | Bazani istalgan lahzaga tiklash | 9 |
| RPO / RTO | recovery point / time objective | Yo‘qotish chegarasi / tiklash vaqti | 9 |
| Saga | saga | Kompensatsiyali ko‘p qadamli amal | 8 |
| Sharding | sharding | Ma’lumotni bir nechta serverga bo‘lish | 5 |
| SLI / SLO / SLA | service level indicator / objective / agreement | O‘lchov / ichki maqsad / shartnoma | 9 |
| SPOF | single point of failure | Yiqilsa hammasi to‘xtaydigan yagona nuqta | 2 |
| Split brain | split brain | Ikki server o‘zini asosiy deb bilishi | 4 |
| Tail latency | tail latency | Eng sekin so‘rovlar (p99) kechikishi | 1 |
| Tenant | tenant | Umumiy tizimdagi bitta mijoz tashkilot | 11 |
| Thundering herd | thundering herd | Hamma mijozning bir lahzada qayta urinishi | 9 |

## G. Keyin nima o‘qiladi

- **“Designing Data-Intensive Applications”** (Kleppmann, Riccomini, 2-nashr) — 4, 5, 7, 8-boblarning chuqur asosi. Bitta kitob tanlasangiz — shu.
- **Google SRE Book va Workbook** — bepul, ishonchlilik haqida.
- **Postmortem’lar** — Cloudflare, GitHub, AWS bloglari. Haftasiga bittasi: “bizda shunday bo‘lishi mumkinmi?”
- **O‘z tizimingiz grafigi** — eng yaxshi darslik. Har juma bitta savol: hozir eng band qism qaysi?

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
