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
lead: Dastur kodini istalgan payt qayta yozsa bo‘ladi, bazani almashtirish esa juda qiyin: ichida yillar davomida yig‘ilgan ma’lumot bor. Shuning uchun uni to‘g‘ri tanlash muhim. Bobda qaysi ma’lumot qaysi bazaga mosligi, bazaning nusxalari nima uchun kerakligi va “yozdim, lekin ko‘rinmayapti” degan holat qayerdan chiqishi tushuntiriladi.
---

::: oddiy hdd / Asosiy baza / yozadi | hdd / Nusxa / o‘qishga yordam | javon / Zaxira / kutib turadi
Muhim hujjatning nusxasini boshqa joyda ham saqlaysiz. Lekin aslini tuzatsangiz, nusxada eskisi qoladi — yangilab chiqmaguningizcha. Bazaning nusxalarida ham “yozdim, lekin ko‘rinmayapti” degan holat shundan chiqadi.
- Ma’lumotga mos bazani tanlaysiz
- Nusxa nima beradi va nima bermaydi — bilasiz
- Kechikishni foydalanuvchiga sezdirmaysiz
:::

## Avval savol, keyin baza

Bazani mashhurligiga emas, ma’lumotni **qanday so‘rashingizga** qarab tanlang.

::: sim baza-tanlov | Eng ko‘p ishlatiladigan so‘rovingizdan boshlang.
:::

Yetti savol bering:

1. Qanday so‘rovlar eng ko‘p? (raqami bo‘yicha, filtr, jadvallarni birlashtirish, yig‘indi, matn qidirish)
2. Bir amalda nechta narsa **birga** o‘zgarishi shart? (tranzaksiya)
3. Hozir qancha ma’lumot, yiliga qancha qo‘shiladi?
4. O‘qish ko‘pmi yoki yozish?
5. Biroz eski ma’lumot ko‘rinsa bo‘ladimi?
6. Maydonlar qanchalik tez-tez o‘zgaradi?
7. Kim boqadi? Tunda buzilsa, kim uyg‘onadi?

### SQL yoki NoSQL

| | Jadvalli (PostgreSQL) | Hujjatli (MongoDB) | Kalit bo‘yicha (Redis, DynamoDB) | Ustunli (ClickHouse) |
|---|---|---|---|---|
| Qanday saqlaydi | Bir-biriga bog‘langan jadvallar | Har yozuv — bitta JSON | Kalit → qiymat | Har ustun alohida |
| Yaxshi tomoni | Jadvallarni birlashtiradi, qoidalarni tekshiradi, istalgan savolga javob beradi | Murakkab yozuv bitta o‘qishda keladi | Juda tez, istalgancha kengayadi | Milliard qatorda yig‘indi — soniyada |
| Yomon tomoni | Yozadigan server bitta | Yozuvlarni bir-biriga bog‘lash qiyin | Faqat oldindan o‘ylangan so‘rov | Bitta qatorni o‘zgartirish sekin |
| Qoidalarni kim tekshiradi | Baza | Dasturingiz | Dasturingiz | Baza |

“NoSQL tezroq” degan gap noto‘g‘ri. Kalit bo‘yicha baza tez, chunki **kamroq ish qiladi**: saralamaydi, birlashtirmaydi. Shu ishni kodda o‘zingiz qilsangiz, tezlik yo‘qoladi.

::: tip PostgreSQL’dan boshlang
U ko‘p narsani o‘zi qila oladi: `jsonb` — JSON saqlash, `tsvector` — matn qidirish, pgvector — ma’no bo‘yicha qidirish, `SKIP LOCKED` — navbat, partition — vaqt bo‘yicha bo‘lish. Har biri maxsus bazadan biroz kuchsizroq, lekin bitta zaxira nusxa va bitta kuzatuv yetadi. Ko‘p loyiha umr bo‘yi shunda qoladi.
:::

### ADR misoli: TaskFlow bazasi

**ADR** — qaror yozib qo‘yiladigan qisqa hujjat: nima tanlandi, nega va qachon qayta ko‘riladi.

> **Vaziyat.** Vazifa, loyiha, a’zolar bir-biriga bog‘liq. Har so‘rovda tashkilot bo‘yicha filtr bor. 3 yilda ~260 GB, soniyasiga 6 ta yozuv. Jamoada bitta backend dasturchi.
> **Qaror.** PostgreSQL. Har xil bo‘ladigan maydonlar — `jsonb` da.
> **Yana nima bor edi.** MongoDB — bog‘lanish qoidalarini kodda yozish kerak bo‘lardi. DynamoDB — hisobotlarni oldindan rejalashtirish kerak.
> **Natija.** + qoidalar, tranzaksiya, tashkilotlarni ajratish, qidiruv — bitta joyda. − yozish bitta serverga bog‘liq.
> **Qayta ko‘rish.** Soniyasiga 3 000 yozuvdan yoki 2 TB dan oshsa.

## Qidiruv arxitekturasi

Uch xil qidiruv bor, ular bir-birining o‘rnini bosmaydi:

| | Nimani topadi | Nimani topolmaydi | Vosita |
|---|---|---|---|
| So‘z bo‘yicha (FTS, BM25) | Aniq so‘z, kod, ism: `ERR_4012` | “Pul qaytarish” so‘ralganda “refund” ni | PostgreSQL `tsvector`, Elasticsearch |
| Ma’no bo‘yicha (vektor) | Boshqa so‘z bilan aytilgan o‘sha narsani | Aniq raqam va kodlarni | pgvector |
| **Ikkalasi birga** (gibrid) | Ikkalasini | — | PostgreSQL’da bitta so‘rov ([4-tom, 7-bob](#t4-bob-7)) |

Alohida qidiruv serveri (Elasticsearch, OpenSearch) — ma’lumotning **ikkinchi nusxasi**. Uni bazadan yangilab turish va farq chiqsa topish sizga qoladi. Uni faqat PostgreSQL’dagi qidiruv sekinlashganda yoki murakkab talablar chiqqanda qo‘shing.

## Replikatsiya

**Bu nima.** Bazaning bir nechta nusxasini ushlash. Ikki xil maqsadi bor:

| | O‘qish uchun nusxa (replika) | Zaxira nusxa (standby) |
|---|---|---|
| Nima uchun | O‘qishlarni bo‘lishib olish | Asosiysi o‘chsa, o‘rniga o‘tish |
| Asosiy baza uni kutadimi | Odatda yo‘q | Odatda ha |
| Undan o‘qisa bo‘ladimi | Ha | Ba’zan |
| Yozishni tezlashtiradimi | **Yo‘q**: har yozuv unga ham yoziladi | Yo‘q |

Qanday ishlaydi: asosiy baza har o‘zgarishni **WAL** degan jurnalga yozib boradi, nusxalar shu jurnalni olib, o‘zida takrorlaydi.

::: sim replikatsiya | To‘rt holatni ko‘ring. Ikkinchisida savolga javob bering: eskirgan ma’lumotni kim sezadi?
:::

### Kechikish (lag)

Nusxa asosiydan qancha ortda qolgani **lag** deyiladi. Odatda millisekundlar, lekin og‘ir ish paytida soniya, hatto daqiqa bo‘lib ketadi. Shuning uchun uni kuzatib, ko‘payganda ogohlantirish oling:

```sql
SELECT application_name, state,
       pg_wal_lsn_diff(pg_current_wal_lsn(), replay_lsn) AS orqada_bayt,
       replay_lag
FROM pg_stat_replication;
```

::: izoh
`pg_wal_lsn_diff(pg_current_wal_lsn(), replay_lsn)` :: Nusxa necha bayt ortda.
`replay_lag` :: Necha vaqt ortda.
`FROM pg_stat_replication` :: Hamma nusxalar ro‘yxati, asosiy bazada so‘raladi.
:::

### O‘z yozuvini o‘qish

Odam o‘zi yozgan narsani darhol ko‘rishi kerak. Uch usul, osonidan boshlab:

1. **Vaqt bo‘yicha.** Yozgan odam 5 soniya asosiy bazadan o‘qiydi (belgi cookie’da). Nusxa 5 soniyadan ko‘p kechiksa, baribir ko‘rinmaydi.
2. **Muhimligiga qarab.** Tahrirlash, to‘lov, ruxsat — doim asosiydan. Ro‘yxat, hisobot — nusxadan.
3. **Aniq joyi bo‘yicha.** Yozgandan keyin jurnaldagi o‘rin (LSN) eslab qolinadi va nusxa o‘sha yerga yetishi kutiladi.

::: api WAIT FOR LSN 'lsn' [ WITH ( TIMEOUT '…', NO_THROW ) ] ¦ PostgreSQL 19
```sql
-- asosiyda, yozgandan keyin:
SELECT pg_current_wal_insert_lsn();              -- 0/306EE20 → mijozga (cookie, token)

-- replikada, o‘qishdan oldin:
WAIT FOR LSN '0/306EE20' WITH (TIMEOUT '100ms', NO_THROW);
--  status: success → o‘qiyvering;  timeout → asosiyga boring
```
2026-yil noyabrda chiqqan 19-versiyada paydo bo‘ldi: “nusxa shu joygacha yetib olguncha kut, 100 ms da ulgurmasa, xabar ber”. Tranzaksiya ichida emas, alohida buyruq qilib yuboriladi, `REPEATABLE READ` va undan yuqorida ishlamaydi.
:::

### Failover

**Bu nima.** Asosiy baza o‘chganda zaxiraga o‘tish. Tartibi: o‘chganini sezish (10–30 soniya) → eng yangi nusxani tanlash → uni asosiy qilish → dasturni unga ulash. Bulutda odatda 20–120 soniya.

Eng xavfli holat — **split brain**: eski asosiy o‘chmagan, faqat aloqadan uzilgan ekan. U qaytib keldi va o‘zini hali ham asosiy deb o‘ylaydi. Endi ikkita asosiy baza bor va ularga har xil yoziladi. Himoya:

- Qarorni **ko‘pchilik** qabul qiladi: 3 ta kuzatuvchidan 2 tasi “o‘chdi” desa (Patroni + etcd).
- **Fencing** — har yangi asosiyga kattaroq raqam beriladi, eski raqam bilan kelgan yozuv rad etiladi. Eski asosiy yozmoqchi bo‘lsa ham, yoza olmaydi.

Shu fikr boshqa joylarda ham kerak: bir vaqtda bittasi bajarishi kerak bo‘lgan ishlar, qulflar.

## Backup — replika emas

Nusxa (replika) xatoni ham bir zumda ko‘chiradi: adashib `DELETE FROM users` qilsangiz, hamma nusxada o‘chadi. **Backup** — ma’lumotning oldingi holati, unga qaytsa bo‘ladi. 3-2-1 qoidasi: 3 ta nusxa, 2 xil joyda, 1 tasi butunlay boshqa hisobda. Tiklab ko‘rilmagan backup’ga ishonib bo‘lmaydi: [9-bob](#t6-bob-9).

## Tipik xatolar

- **Hamma o‘qishni nusxaga yuborish.** Odam ro‘yxatdan o‘tdi, darhol kirdi va “bunday foydalanuvchi yo‘q” degan xabarni ko‘rdi.
- **Ikki joyga ketma-ket yozish.** Avval bazaga, keyin qidiruvga: orada dastur o‘chsa, ikkalasi har xil bo‘lib qoladi. Yechimi [8-bobda](#t6-bob-8).
- **Og‘ir hisobotni asosiy bazada hisoblash.** 40 soniyalik hisob hammani sekinlashtiradi. Nusxada yoki tunda hisoblang.
- **“Har ehtimolga” ikkinchi baza.** Bitta jadval uchun MongoDB qo‘shildi: endi ikkita zaxira, ikkita kuzatuv, ikki xil bilim kerak.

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
Har biriga ombor tanlang va bir jumlada asoslang:

1. buyurtmalar va to‘lovlar
2. foydalanuvchi sessiyalari, 24 soatdan keyin o‘chadi
3. kuniga 2 milliard bosish hodisasi, hisobot kun va mamlakat bo‘yicha
4. mahsulot xususiyatlari: telefonda — batareya, kitobda — sahifalar soni
5. foydalanuvchi yuklagan videolar
6. “shunga o‘xshash vazifalar”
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
