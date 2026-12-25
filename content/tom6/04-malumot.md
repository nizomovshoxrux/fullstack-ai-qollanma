---
num: 4
title: Ma’lumotlar: baza tanlash va replikatsiya
short: Ma’lumotlar
en: Data — choosing a store, replication, failover, search
zone: teal
zonename: Ma’lumotlar
roadmap: System Design: 9–10, 20-haftalar
time: 6–7 soat
versions: PostgreSQL 19 · Redis 8 · pgvector 0.8
lead: Servisni besh daqiqada almashtirsa bo‘ladi, bazani — yillar davomida ham emas. Shuning uchun bu — dizayndagi eng uzoq yashaydigan qaror. Bu bobda qaysi ma’lumot qaysi omborda yashashi, nusxalar (replika) nima beradi va nima uchun “yozdim, lekin ko‘rinmayapti” degan shikoyat paydo bo‘lishini ko‘rasiz.
---

## Avval savol, keyin baza

**Vazifasi.** Bazani mashhurligiga emas, ma’lumot **qanday so‘ralishiga** qarab tanlash.

::: sim baza-tanlov | Eng ko‘p ishlatiladigan so‘rovingizdan boshlang.
:::

Yetti savol bering:

1. Qaysi so‘rovlar eng ko‘p? (id bo‘yicha, filtr, JOIN, agregat, matn qidirish)
2. Bir amalda nechta narsa **birga** o‘zgarishi shart? (tranzaksiya)
3. Hajm va o‘sish?
4. O‘qish va yozish nisbati?
5. Eskirgan ma’lumot mumkinmi?
6. Tuzilishi qanchalik tez-tez o‘zgaradi?
7. Kim ekspluatatsiya qiladi? Tunda kim uyg‘onadi?

### SQL yoki NoSQL

| | Relyatsion (PostgreSQL) | Hujjat (MongoDB) | Kalit-qiymat (Redis, DynamoDB) | Ustunli (ClickHouse) |
|---|---|---|---|---|
| Kuchli tomoni | JOIN, cheklovlar, ACID, moslashuvchan so‘rov | Ichma-ich hujjat bitta o‘qishda | Bashorat qilinadigan ms, cheksiz miqyos | Milliardlab qatorda agregat |
| Zaif tomoni | Bitta yozuvchi server | JOIN va hujjatlararo qoidalar qiyin | Faqat oldindan o‘ylangan so‘rov | Bitta qatorni yangilash |
| Sxema | Bazada | Ilovada | Ilovada | Bazada |

“NoSQL tezroq” — noto‘g‘ri umumlashma. Kalit-qiymat ombori tez, chunki u **kamroq ish qiladi**: filtrlamaydi, birlashtirmaydi. Shu ishni ilovada qilsangiz, tezlik yo‘qoladi.

::: tip PostgreSQL’dan boshlang
`jsonb` — hujjat, `tsvector` — matn qidiruv, pgvector — ma’no bo‘yicha qidiruv, `SKIP LOCKED` — navbat, partition — vaqt qatori. Har biri ixtisoslashgan ombordan biroz zaif, lekin **bitta** backup, bitta tranzaksiya, bitta monitoring. Yillik millionlab foydalanuvchigacha shuning o‘zi yetadi.
:::

### ADR misoli: TaskFlow bazasi

> **Kontekst.** Vazifa, loyiha, a’zolar kuchli bog‘langan. Tashkilot (tenant) filtri har so‘rovda. Hajm 3 yilda ~260 GB, yozish 6 /s. Jamoada bitta backend dasturchi.
> **Qaror.** PostgreSQL. Ixtiyoriy maydonlar — `jsonb`.
> **Muqobillar.** MongoDB — tenant va a’zolik cheklovlarini ilovada takrorlash kerak bo‘lardi. DynamoDB — hisobot va filtrlar oldindan rejalashtirilishi kerak.
> **Oqibatlar.** + cheklovlar, tranzaksiya, RLS, pgvector bitta joyda. − yozish bitta serverga bog‘liq.
> **Qayta ko‘rish.** Yozish 3 000 /s dan yoki hajm 2 TB dan oshsa.

## Qidiruv arxitekturasi

Uch xil qidiruv bor va ular bir-birini almashtirmaydi:

| | Nimani topadi | Nima topolmaydi | Vosita |
|---|---|---|---|
| Matnli (FTS, BM25) | Aniq so‘z, kod, ism: `ERR_4012` | “Pul qaytarish” so‘ralganda “refund” | PG `tsvector`, Elasticsearch |
| Vektor | Ma’nosi yaqin | Aniq raqam va kodlar | pgvector |
| **Gibrid** | Ikkalasi, RRF bilan birlashtirilgan | — | PG’da bitta SQL ([4-tom, 7-bob](#t4-bob-7)) |

Alohida qidiruv serveri (Elasticsearch, OpenSearch) — **ikkinchi nusxa**: uni bazadan yangilab turish, orqada qolish va farqni topish sizning zimmangizda. PG’dagi qidiruv p95 ga sig‘may qolganda yoki murakkab tahlil (xatolarga chidamli, fasetlar, tillar) kerak bo‘lganda qo‘shiladi.

## Replikatsiya

**Vazifasi.** Ma’lumotning bir nechta nusxasini saqlash. Ikki xil maqsad bor, ularni aralashtirmang:

| | O‘qish replikasi | Zaxira nusxa (standby) |
|---|---|---|
| Nima uchun | O‘qishni ko‘paytirish | Asosiy yiqilsa, o‘rnini egallash |
| Odatda | Asinxron | Sinxron |
| O‘qishga ochiqmi | Ha | Ba’zan |
| Yozishni tezlashtiradimi | **Yo‘q**: har yozuv hamma nusxada takrorlanadi | Yo‘q |

PostgreSQL’da asosiy server har o‘zgarishni **WAL** jurnaliga yozadi, replikalar shu jurnalni olib, o‘zida takrorlaydi (streaming replication).

::: sim replikatsiya | To‘rt holatni ko‘ring. Ikkinchisida savolga javob bering: eskirgan ma’lumotni kim sezadi?
:::

### Kechikish (lag)

Odatda millisoniyalar. Lekin katta migratsiya, uzoq `SELECT` yoki to‘yingan disk uni soniya, hatto daqiqagacha cho‘zadi. Shuning uchun lag — **alert qo‘yiladigan metrika**:

```sql
SELECT application_name, state,
       pg_wal_lsn_diff(pg_current_wal_lsn(), replay_lsn) AS orqada_bayt,
       replay_lag
FROM pg_stat_replication;
```

### O‘z yozuvini o‘qish

Uch usul, oddiysidan boshlab:

1. **Vaqt oynasi.** Yozgan foydalanuvchi 5 soniya asosiydan o‘qiydi (cookie’da belgi). Lag 5 soniyadan oshsa — xato qaytadi.
2. **Qaysi o‘qish muhimligini ajratish.** Tahrirlash sahifasi, to‘lov, ruxsat — har doim asosiydan. Ro‘yxat, hisobot — replikadan.
3. **LSN bo‘yicha.** Yozgandan keyin jurnaldagi o‘rinni eslab qolish va replika o‘sha yerga yetganini kutish.

::: api WAIT FOR LSN 'lsn' [ WITH ( TIMEOUT '…', NO_THROW ) ] ¦ PostgreSQL 19
```sql
-- asosiyda, yozgandan keyin:
SELECT pg_current_wal_insert_lsn();              -- 0/306EE20 → mijozga (cookie, token)

-- replikada, o‘qishdan oldin:
WAIT FOR LSN '0/306EE20' WITH (TIMEOUT '100ms', NO_THROW);
--  status: success → o‘qiyvering;  timeout → asosiyga boring
```
2026-yil noyabrda chiqqan 19-versiyada paydo bo‘ldi. Tranzaksiya ichida emas, alohida buyruq sifatida yuboriladi; `REPEATABLE READ` va undan yuqorida ishlamaydi.
:::

### Failover

Asosiy yiqildi. Ketma-ketlik: sezish (10–30 s) → eng oldinda turgan nusxani tanlash → uni asosiy qilish → ilovani yangi manzilga ulash. Boshqariladigan xizmatlarda odatda 20–120 soniya.

Eng xavfli holat — **split brain**: eski asosiy o‘lmagan, faqat tarmoqdan uzilgan edi. U qaytib keldi va o‘zini hali ham asosiy deb biladi. Ikkita asosiy — ikki xil haqiqat. Himoya:

- Qaror **ko‘pchilik ovozi** bilan: 3 ta kuzatuvchidan 2 tasi “o‘ldi” desa (Patroni + etcd).
- **Fencing.** Har yangi asosiyga o‘sib boruvchi raqam (epoch) beriladi. Ombor eski raqamli yozuvni rad etadi — eski asosiy yozmoqchi bo‘lsa ham yoza olmaydi.

Bu g‘oya bazadan tashqarida ham ishlaydi: taqsimlangan qulf, rejalashtirilgan vazifa, deploy — hammasida “eskirgan egasi” muammosi bor.

## Backup — replika emas

Replika xatoni ham bir zumda nusxalaydi: `DELETE FROM users` hamma nusxada 50 ms da bajariladi. Backup — vaqtda orqaga qaytish imkoni. 3-2-1 qoidasi: 3 nusxa, 2 xil joy, 1 tasi boshqa hisob yoki provayderda. Tiklab ko‘rilmagan backup — umid, xolos: [9-bob](#t6-bob-9).

## Tipik xatolar

- **Hamma narsani replikaga yuborish.** Kirish sahifasi: ro‘yxatdan o‘tdi → darhol kirdi → “bunday foydalanuvchi yo‘q”.
- **Ikki joyga yozish.** `db.save()` keyin `elastic.index()` — orada yiqilsa, ikkisi farq qiladi. Outbox yoki CDC ([8-bob](#t6-bob-8)).
- **Hisobot production bazada.** 40 soniyalik `GROUP BY` buferni siqib chiqaradi. Hisobot — replikada yoki tungi agregat jadvalda.
- **“Har ehtimolga” ikkinchi baza.** Bitta jadval uchun MongoDB qo‘shildi: endi ikkita backup, ikkita monitoring, ikki xil bilim.

## Mashqlar

:::: ex o‘rta | Qaysi nusxadan o‘qish
`Router` sinfini yozing. LSN matni `"0/3A0F"` ko‘rinishida: `/` dan oldin — yuqori 32 bit, keyin — quyi 32 bit, ikkalasi o‘n oltilikda.

- `lsn(text)` — statik metod: LSN’ni taqqoslash uchun `BigInt` ga aylantiradi;
- `new Router(replicas)` — `replicas`: `{ name, replayed, up }` massivi, `replayed` — LSN matni;
- `wrote(user, lsn)` — foydalanuvchining oxirgi yozuvi (faqat oldinga siljiydi);
- `read(user)` — `user` ning yozuvini **ko‘rgan** tirik replikalardan navbatma-navbat birini qaytaradi, hech biri yetib olmagan bo‘lsa — `"primary"`. Hech narsa yozmagan foydalanuvchi istalgan tirik replikadan o‘qiydi.
::: ans
```js
class Router {
  static lsn(text) {
    const [hi, lo] = text.split('/')
    return (BigInt('0x' + hi) << 32n) + BigInt('0x' + lo)
  }
  constructor(replicas) { this.replicas = replicas; this.seen = new Map(); this.i = 0 }
  wrote(user, lsn) {
    const v = Router.lsn(lsn)
    if (v > (this.seen.get(user) ?? 0n)) this.seen.set(user, v)
  }
  read(user) {
    const need = this.seen.get(user) ?? 0n
    const ok = this.replicas.filter(r => r.up && Router.lsn(r.replayed) >= need)
    if (!ok.length) return 'primary'
    return ok[this.i++ % ok.length].name
  }
}
```
LSN’ni matn sifatida solishtirish xato: `"0/9"` > `"0/10"`. Oddiy `Number` esa 2⁵³ dan katta qiymatlarda aniqlikni yo‘qotadi — shuning uchun `BigInt`.
:::
::::

:::: ex o‘rta | Hisobotlar o‘qishni bosib ketdi
**1 600** so‘rov/s, 97 % i o‘qish va har kim o‘z ma’lumotini o‘qiydi — kesh yordam bermaydi. Bazani kattalashtirmasdan (`size: m`) p95 ni 120 ms ga tushiring. Xato 1 % gacha, byudjet — **$520**. API 8 ta `m` nusxada yetarli.
::: ans
```yaml
components:
  lb:  { type: lb, managed: true }
  api: { type: service, replicas: 8, size: m }
  db:  { type: db, size: m, replicas: 2 }

routes:
  read:  { path: [lb, api, db], share: 0.97 }
  write: { path: [lb, api, db], share: 0.03, write: true }
```
O‘qish: 1 552 × 2 ms = 3,1 yadro — bitta `m` (2 yadro) ko‘tarmaydi. Ikki replika uni bo‘lib oladi: har birida ~80 %. Asosiy server faqat 48 yozuvni bajaradi — 12 %. Yozish 30 % bo‘lganda bu yo‘l ishlamasdi: har yozuv hamma nusxada takrorlanadi.
:::
::::

:::: ex qiyin | Eski egasi qaytib keldi
Bitta worker hisobotni yozadi. U qotib qoldi, vazifa boshqasiga berildi — shu payt birinchisi “uyg‘onib”, eski natijani ustidan yozib yubordi. Fencing token bilan himoya qiling.

`LeaseService` (vaqt — `now()` funksiyasi, ms):

- `new LeaseService(now, ttl)`;
- `acquire(owner)` — ijara bo‘sh yoki muddati o‘tgan bo‘lsa: `{ token, expires }`, `token` har safar **1 ga oshadi**. Band bo‘lsa — `null` (o‘sha egasi so‘rasa ham);
- `renew(token)` — hozirgi egasining muddatini uzaytiradi: `true`; eskirgan token yoki muddat tugagan bo‘lsa — `false`.

`Store`:

- `write(token, value)` — shu paytgacha ko‘rilgan eng katta tokendan kichigi kelsa, xato tashlaydi (`Error('stale token')`), aks holda yozadi;
- `value` — oxirgi qiymat.
::: ans
```js
class LeaseService {
  constructor(now, ttl) { this.now = now; this.ttl = ttl; this.token = 0; this.expires = -Infinity }
  acquire() {
    if (this.now() < this.expires) return null
    this.token++
    this.expires = this.now() + this.ttl
    return { token: this.token, expires: this.expires }
  }
  renew(token) {
    if (token !== this.token || this.now() >= this.expires) return false
    this.expires = this.now() + this.ttl
    return true
  }
}
class Store {
  constructor() { this.max = 0; this.value = undefined }
  write(token, value) {
    if (token < this.max) throw new Error('stale token')
    this.max = token
    this.value = value
  }
}
```
Muddatli qulfning o‘zi yetmaydi: egasi GC pauzasi yoki uxlagan virtual mashina tufayli muddat tugaganini **bilmay qolishi** mumkin. Shuning uchun oxirgi tekshiruv qulfda emas, **ma’lumot yoziladigan joyda** bo‘ladi. SQL’da bu: `UPDATE … SET value = $1, token = $2 WHERE id = $3 AND token <= $2`.
:::
::::

:::: ex oson | Qaysi ombor?
Har biriga ombor tanlang va bir jumlada asoslang: (1) buyurtmalar va to‘lovlar; (2) foydalanuvchi sessiyalari, 24 soatdan keyin o‘chadi; (3) kuniga 2 milliard bosish hodisasi, hisobot kun va mamlakat bo‘yicha; (4) mahsulot xususiyatlari: telefonda — batareya, kitobda — sahifalar soni; (5) foydalanuvchi yuklagan videolar; (6) “shunga o‘xshash vazifalar”.
::: ans
1. **PostgreSQL** — tranzaksiya, cheklovlar, `numeric`.
2. **Redis** — kalit bo‘yicha, TTL o‘zi o‘chiradi. Yo‘qolsa, odamlar qayta kiradi — chidasa bo‘ladi.
3. **ClickHouse** (ustunli) — faqat qo‘shiladi, agregat bo‘yicha o‘qiladi. PostgreSQL’da bu hajm qatorma-qator o‘qishda sekin va qimmat.
4. **PostgreSQL `jsonb`** + GIN indeks: umumiy maydonlar (narx, nom) — ustun, xususiyatlar — hujjat.
5. **Obyekt ombori** (S3/MinIO), bazada faqat kalit va hajm.
6. **pgvector** shu PostgreSQL ichida: tenant filtri va tranzaksiya bir joyda.
:::
::::

::: q
1. Bazani tanlashda eng birinchi savol nima?
   = Ma’lumot qanday so‘raladi: kalit bo‘yichami, filtr va JOIN bilanmi, agregatmi. So‘rov naqshi baza turini belgilaydi, hajm va mashhurlik — keyingi savollar.
2. O‘qish replikasi yozishni tezlashtiradimi?
   = Yo‘q. Har yozuv hamma nusxada takrorlanadi, shuning uchun yozish sig‘imi o‘zgarmaydi. Replika faqat o‘qishni bo‘lib oladi. Yozish uchun — kattaroq server, to‘plab yozish, sharding.
3. Foydalanuvchi izoh yozdi, ro‘yxatda ko‘rinmadi. Nima bo‘ldi va qanday tuzatasiz?
   = O‘qish kechikkan replikadan bo‘ldi. Yozgan odamni qisqa vaqt asosiydan o‘qitish yoki LSN’ni eslab, replika yetib olganini kutish (`WAIT FOR LSN`). [Simulyatsiya](#lab-replikatsiya)
4. Replika bor ekan, backup nega kerak?
   = Replika xato buyruqni ham darhol takrorlaydi: noto‘g‘ri `DELETE` hamma nusxada bajariladi. Backup vaqtda orqaga qaytaradi. Ikkalasi har xil falokatdan himoya qiladi.
5. Split brain nima va fencing uni qanday to‘xtatadi?
   = Uzilgan eski asosiy o‘zini hali ham asosiy deb biladi — ikki server yozadi. Fencing’da har yangi egaga kattaroq raqam beriladi, ombor kichik raqamli yozuvni rad etadi.
6. Elasticsearch qo‘shishning yashirin narxi nima?
   = U bazaning ikkinchi nusxasi: sinxronlash, orqada qolish, farqni topib tuzatish, alohida backup va monitoring. PG’dagi qidiruv yetmaguncha qo‘shilmaydi.
:::

::: src
- [PostgreSQL 19: WAIT FOR](https://www.postgresql.org/docs/19/sql-wait-for.html)
- [PostgreSQL 19: Release notes](https://www.postgresql.org/docs/19/release-19.html)
- [PostgreSQL: High Availability, Replication](https://www.postgresql.org/docs/19/high-availability.html)
- [Reading your own writes with WAIT FOR LSN](https://rednafi.com/system/pg-wait-for-lsn/)
- [Martin Kleppmann: How to do distributed locking](https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html)
- [Patroni](https://patroni.readthedocs.io/)
:::
