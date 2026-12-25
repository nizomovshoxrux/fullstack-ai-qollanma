---
num: 5
title: Katta jadvallar: partitioning va sharding
short: Sharding
en: Partitioning, sharding, consistent hashing, distributed ids
zone: teal
zonename: Ma’lumotlar
roadmap: System Design: 11-hafta
time: 5–6 soat
versions: PostgreSQL 19 · Redis Cluster 8 · Citus, Neki
lead: `activity_logs` jadvali 400 millionga yetdi, eski yozuvlarni o‘chirish butun tunni oladi. Bu — partitioning masalasi va u bir soatda yechiladi. Sharding esa boshqa narsa: bazani bir nechta serverga bo‘lish. U ko‘p narsani yo‘qotadi va deyarli hech qachon birinchi yechim emas. Bu bobda ikkalasini ajratishni va kalit tanlashni o‘rganasiz.
---

## Ikkisini adashtirmang

::: sim bolish-turi | Ikkalasini ham oxirigacha o‘ynating: hisobot so‘rovi qayerda bitta, qayerda uchta serverga boradi?
:::

| | Partitioning | Sharding |
|---|---|---|
| Nimani yechadi | Jadval juda katta: indeks RAM’ga sig‘maydi, eski ma’lumotni o‘chirish og‘ir | Bitta server yozish yoki hajmga yetmaydi |
| JOIN, tranzaksiya | Avvalgidek | Shardlar orasida — yo‘q yoki qimmat |
| Ilova o‘zgaradimi | Deyarli yo‘q | Ha: har so‘rovda shard kaliti |
| Qaytish | Oson | Juda qiyin |
| Qachon | 50–100 mln qator yoki muddatli saqlash | Boshqa hamma yo‘l tugaganda |

## Partitioning

**Vazifasi.** Bitta mantiqiy jadvalni bir nechta fizik bo‘lakka ajratish. So‘rov faqat kerakli bo‘lakni o‘qiydi (**pruning**), eski bo‘lak esa bir zumda olib tashlanadi.

::: api CREATE TABLE … PARTITION BY RANGE | LIST | HASH (ustun) ¦ deklarativ bo‘lish
```sql
CREATE TABLE activity_logs (
  id         uuid        NOT NULL DEFAULT uuidv7(),
  tenant_id  bigint      NOT NULL,
  at         timestamptz NOT NULL DEFAULT now(),
  action     text        NOT NULL,
  PRIMARY KEY (id, at)                          -- bo‘lish ustuni kalitga kirishi shart
) PARTITION BY RANGE (at);

CREATE TABLE activity_logs_2026_12 PARTITION OF activity_logs
  FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');   -- oxiri kirmaydi

ALTER TABLE activity_logs DETACH PARTITION activity_logs_2026_01 CONCURRENTLY;
DROP TABLE activity_logs_2026_01;               -- 30 mln qator — bir zumda, VACUUM’siz
```

- **RANGE** — vaqt: loglar, hodisalar, o‘lchovlar. Eng ko‘p uchraydi.
- **LIST** — aniq qiymatlar: mamlakat, katta mijoz alohida.
- **HASH** — teng bo‘lish: `MODULUS 8, REMAINDER 0`.
:::

Ishlashi uchun uch shart:

1. **Filtr bo‘lish ustuni bo‘yicha.** `WHERE at >= …` yo‘q so‘rov **hamma** bo‘laklarni o‘qiydi — oldingidan ham sekin.
2. **Kelasi bo‘laklar oldindan yaratilgan.** Dekabr bo‘lagi yo‘q bo‘lsa, 1-dekabr yarim tunda `INSERT` lar yiqiladi. `pg_partman` yoki oylik vazifa; ehtiyot uchun `DEFAULT` bo‘lak.
3. **Unique cheklovga** bo‘lish ustuni kiradi. “Butun jadval bo‘yicha noyob email” — bo‘lingan jadvalda mumkin emas.

### TaskFlow: activity_logs rejasi

Roadmap’ning 11-haftalik mashqi. Kuniga 1,2 mln yozuv, saqlash — 12 oy, so‘rovlar: “shu vazifa tarixi” va “oxirgi 30 kun faolligi”.

- Oylik RANGE bo‘lak: har birida ~36 mln qator, 13 ta bo‘lak.
- Indeks: `(tenant_id, task_id, at DESC)` — har bo‘lakda o‘zi.
- “Shu vazifa tarixi” so‘rovi vaqtsiz bo‘lsa, 13 ta indeksni ko‘radi — chidasa bo‘ladi (har biri ~0,1 ms).
- Har oyning 25-kunida keyingi bo‘lak yaratiladi, 13 oylikdan eskisi `DETACH` qilinib, S3’ga arxivlanadi.

## Sharding

**Vazifasi.** Ma’lumotni bir nechta mustaqil bazaga bo‘lish — har biri o‘z protsessori, xotirasi, diski bilan.

Undan oldin quyidagilar tugagan bo‘lsin: indeks va so‘rovlar → kesh → o‘qish replikasi → kattaroq server (128+ yadro, terabaytlab RAM bor) → yozishni to‘plash → partitioning → katta jadvalni alohida bazaga chiqarish. Shu ro‘yxat ko‘pchilik kompaniyani umr bo‘yi ta’minlaydi.

### Shard kaliti

Eng muhim qaror, chunki keyin o‘zgartirish — hamma ma’lumotni ko‘chirish. To‘rt talab:

| Talab | Yaxshi | Yomon |
|---|---|---|
| Ko‘pchilik so‘rovda bor | `tenant_id` | `status` |
| Teng taqsimlaydi | `user_id` xeshi | `country` (90 % bitta mamlakat) |
| Birga so‘raladigan narsa birga turadi | Tashkilotning hamma vazifasi bitta shardda | `task_id` — doska uchun hamma shardga so‘rov |
| Vaqt bo‘yicha o‘smaydi | xesh | `created_at`: bugungi yozuvlarning hammasi oxirgi shardga |

B2B ilovada javob deyarli har doim `tenant_id`. Xavfi — **issiq shard**: bitta ulkan mijoz trafikning 40 % ini beradi. Yechimi: katta mijozni alohida shardga chiqarish yoki uning uchun kalitni maydalash (`tenant_id + project_id`).

### Qaysi shardda? Qoldiq va halqa

`hash(key) % N` oddiy. Lekin N 3 dan 4 ga o‘zgarsa, kalitlarning **75 %** i boshqa serverga tushadi.

::: sim konsistent-xesh | Avval “Qoldiq”da server qo‘shing. Keyin “Halqa”ga o‘tib, xuddi shuni takrorlang.
:::

- **Konsistent xesh** (halqa): faqat ~1/N qism ko‘chadi. Virtual nuqtalar taqsimotni tekislaydi. Kesh klasterlari, CDN, Cassandra.
- **Qat’iy slotlar**: kalit → slot (doimiy, masalan Redis Cluster’da 16 384 ta) → server (o‘zgaruvchan jadval). Ko‘chirish slot bo‘yicha, nazorat ostida. Baza sharding’ida ko‘pincha shu: `tenant → shard` jadvali.
- **Diapazon**: A–F, G–M… Diapazon bo‘yicha so‘rov oson, issiq joy xavfi katta.

### Nimadan voz kechasiz

- Shardlararo JOIN — ilovada ikki so‘rov yoki takrorlangan ma’lumot.
- Shardlararo tranzaksiya — Saga ([8-bob](#t6-bob-8)).
- Global unique va `serial` — boshqa ID strategiyasi.
- `ORDER BY … LIMIT 20` hamma foydalanuvchi bo‘yicha — har sharddan 20 tadan olib, birlashtirish (scatter-gather). Bitta sekin shard hammani sekinlashtiradi.
- Migratsiya — N ta bazada, qisman muvaffaqiyat bilan.

::: new 2026: PostgreSQL uchun tayyor sharding
Ilgari ilovada qo‘lda qilingan ishni endi oraliq qatlamlar bajaradi: **Citus** (kengaytma), **PgDog** va **Multigres** (proksi), PlanetScale’ning **Neki** xizmati (2026-yil sentabrdan ochiq sinovda). Ular so‘rovni o‘zi kerakli shardga yo‘naltiradi va onlayn qayta bo‘ladi. Lekin shard kalitini baribir siz tanlaysiz — bu qism avtomatlashmaydi.
:::

## Taqsimlangan ID

Bir nechta server mustaqil ravishda takrorlanmas ID berishi kerak.

| Usul | Tartibli | Hajm | Izoh |
|---|---|---|---|
| `bigserial` | ha | 8 bayt | Bitta baza kerak, soni taxmin qilinadi |
| UUIDv4 | **yo‘q** | 16 bayt | B-daraxtning tasodifiy joylariga yozadi — katta jadvalda sekin |
| **UUIDv7** | ha (ms) | 16 bayt | PostgreSQL 18 dan `uuidv7()`. Standart tanlov |
| Snowflake | ha (ms) | 8 bayt | 41 bit vaqt + 10 bit server + 12 bit hisoblagich. Server raqamini taqsimlash kerak |

JavaScript’da 8 baytli ID — `Number` ga sig‘maydi (2⁵³ dan katta). JSON’da **matn** sifatida yuboring: `"id": "7283648127364"`.

## Tipik xatolar

- **Bo‘lish ustunisiz so‘rov.** Partition bor, lekin `WHERE task_id = 7` — 60 ta bo‘lakni ko‘radi.
- **Juda mayda bo‘laklar.** Kunlik × 5 yil = 1 800 ta. Rejalashtirishning o‘zi sekinlashadi. O‘nlab, ko‘pi bilan bir necha yuzta.
- **Erta sharding.** 50 GB, 200 so‘rov/s — va besh shard. Natija: besh baravar ish, foyda yo‘q.
- **Kalitni noqulaylikka qarab tanlash.** `email` bo‘yicha bo‘lindi; foydalanuvchi emailini o‘zgartirdi — ma’lumotini boshqa serverga ko‘chirish kerak.

## Mashqlar

:::: ex o‘rta | Oylik bo‘laklar
`activity_logs` jadvalini noldan yozing: `id bigint`, `tenant_id bigint`, `at timestamptz`, `action text` — hammasi `NOT NULL`. `at` bo‘yicha **oylik** bo‘linsin: `activity_logs_2026_11`, `activity_logs_2026_12`, `activity_logs_2027_01`. Boshqa sanalar `activity_logs_default` ga tushsin. Asosiy kalit va `(tenant_id, at DESC)` indeksi bo‘lsin.
::: ans
```sql
CREATE TABLE activity_logs (
  id        bigint      NOT NULL,
  tenant_id bigint      NOT NULL,
  at        timestamptz NOT NULL,
  action    text        NOT NULL,
  PRIMARY KEY (id, at)
) PARTITION BY RANGE (at);

CREATE TABLE activity_logs_2026_11 PARTITION OF activity_logs FOR VALUES FROM ('2026-11-01') TO ('2026-12-01');
CREATE TABLE activity_logs_2026_12 PARTITION OF activity_logs FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');
CREATE TABLE activity_logs_2027_01 PARTITION OF activity_logs FOR VALUES FROM ('2027-01-01') TO ('2027-02-01');
CREATE TABLE activity_logs_default PARTITION OF activity_logs DEFAULT;

CREATE INDEX ON activity_logs (tenant_id, at DESC);
```
Ota jadvaldagi indeks har bo‘lakda avtomatik yaratiladi, keyin qo‘shilganlarida ham. `DEFAULT` bo‘lak — sug‘urta: unga qator tushsa, alert qo‘ying — demak keyingi oyni yaratish unutilgan.
:::
::::

:::: ex oson | Yozish sig‘may qoldi
IoT tizimi: **2 000** so‘rov/s, 90 % i yozish. Bazaning eng katta ruxsat etilgan hajmi — `l`. API tayyor: 24 ta `s` nusxa. Bitta yirik mijoz yukning 35 % ini beradi — u qaysi shardda bo‘lsa, o‘sha shard shuncha oladi (`hot: 0.35`, o‘zgartirmang). p95 200 ms dan, xato 1 % dan oshmasin, byudjet — **$950**. Nechta shard kerak?
::: ans
```yaml
components:
  lb:  { type: lb, managed: true }
  api: { type: service, replicas: 24, size: s }
  db:  { type: db, size: l, shards: 3, hot: 0.35 }

routes:
  read:  { path: [lb, api, db], share: 0.1 }
  write: { path: [lb, api, db], share: 0.9, write: true }
```
Ish hajmi: 1 800 × 5 ms + 200 × 2 ms = 9,4 yadro. Ikki shardda har biriga 4,7 — `l` (4 yadro) ko‘tarmaydi. Uchtada eng band shard 35 % oladi: 3,3 yadro, 82 %.

To‘rtinchi, hatto o‘ninchi shard ham hech narsani o‘zgartirmaydi: issiq mijoz baribir bitta joyda va 35 % oladi. Uni faqat maydalash (`tenant_id + project_id`) yoki alohida shardga chiqarish yengillashtiradi.
:::
::::

:::: ex qiyin | Konsistent xesh halqasi
`Ring` sinfini yozing. `hash(text)` funksiyasi tayyor: 0…2³²−1 oralig‘ida son beradi.

- `new Ring(vnodes)` — har serverga `vnodes` ta nuqta: `hash(server + '#' + i)`, `i = 0 … vnodes−1`;
- `add(server)`, `remove(server)`;
- `get(key)` — `hash(key)` dan soat mili bo‘yicha birinchi (**teng yoki katta**) nuqtaning serveri; oxiridan o‘tib ketsa — boshidagisi. Bo‘sh halqada — `null`;
- `get` tez bo‘lsin: 100 000 so‘rov, 50 server × 100 nuqta — 300 ms dan kam.
::: ans
```js
class Ring {
  constructor(vnodes = 100) { this.vnodes = vnodes; this.points = [] }
  add(server) {
    for (let i = 0; i < this.vnodes; i++) this.points.push({ h: hash(`${server}#${i}`), server })
    this.points.sort((a, b) => a.h - b.h)
  }
  remove(server) { this.points = this.points.filter(p => p.server !== server) }
  get(key) {
    const p = this.points
    if (!p.length) return null
    const h = hash(key)
    let lo = 0, hi = p.length
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (p[mid].h < h) lo = mid + 1
      else hi = mid
    }
    return p[lo === p.length ? 0 : lo].server
  }
}
```
[0-tomdagi](#t0-bob-7) `lowerBound` — aynan shu yerda ishlaydi. Chiziqli qidiruv 5 000 nuqta × 100 000 so‘rov = yarim milliard amal bo‘lardi.
:::
::::

:::: ex o‘rta | Shard kalitini tanlash
`rate(rows, keys, shards)` — har nomzod kalitni baholasin. `rows` — so‘rovlar jurnali: `{ tenant_id, user_id, country, created_day }`, `keys` — ustun nomlari. Har kalit uchun `{ key, hottest, distinct }`:

- `hottest` — eng band shardga tushgan so‘rovlar ulushi (0…1, uch xonagacha yaxlitlangan). Shard: `hash(String(qiymat)) % shards`;
- `distinct` — turli qiymatlar soni.

Natija `hottest` bo‘yicha o‘sish, tengida `distinct` ko‘pi oldin. `hash` tayyor.
::: ans
```js
function rate(rows, keys, shards) {
  return keys.map(key => {
    const load = new Array(shards).fill(0), seen = new Set()
    for (const r of rows) { load[hash(String(r[key])) % shards]++; seen.add(r[key]) }
    return { key, hottest: Number((Math.max(...load) / rows.length).toFixed(3)), distinct: seen.size }
  }).sort((a, b) => a.hottest - b.hottest || b.distinct - a.distinct)
}
```
Bu faqat **taqsimotni** o‘lchaydi. `user_id` ko‘pincha g‘olib chiqadi, lekin doska sahifasi butun tashkilot vazifasini so‘raydi — `user_id` bilan hamma shardga boradi. Shuning uchun raqamdan keyin ikkinchi savol: eng ko‘p so‘rovlar bitta shardga sig‘adimi?
:::
::::

:::: ex qiyin | Snowflake ID
`createSnowflake({ node, epoch, now })` yozing: u har chaqiruvda `BigInt` ID qaytaradigan funksiya beradi.

- Tuzilishi: `(ms − epoch) << 22 | node << 12 | hisoblagich`. `node` — 0…1023, noto‘g‘ri bo‘lsa `RangeError`;
- bir millisoniyada hisoblagich 0 dan 4095 gacha o‘sadi. To‘lib ketsa — keyingi millisoniyaga **o‘tib** davom etadi (kutmasdan, ichki vaqtni 1 ms oldinga surib);
- soat orqaga ketsa (NTP) — oxirgi ishlatilgan vaqtda davom etadi: ID’lar har doim **o‘sib boradi**.

`parse(id, epoch)` — `{ ms, node, seq }` (oddiy sonlar).
::: ans
```js
function createSnowflake({ node, epoch = 0, now = Date.now }) {
  if (!Number.isInteger(node) || node < 0 || node > 1023) throw new RangeError('node: 0…1023')
  let last = -1, seq = 0
  return () => {
    const t = now() - epoch
    if (t > last) { last = t; seq = 0 }
    else if (++seq > 4095) { last++; seq = 0 }
    return (BigInt(last) << 22n) | (BigInt(node) << 12n) | BigInt(seq)
  }
}
const parse = (id, epoch = 0) => ({
  ms: Number(id >> 22n) + epoch,
  node: Number((id >> 12n) & 1023n),
  seq: Number(id & 4095n),
})
```
Soat orqaga ketishi — nazariya emas: NTP tuzatishi va virtual mashina ko‘chishi buni qiladi. Shu holatni hisobga olmagan generator takroriy ID beradi. Ikki serverga bir xil `node` berilsa ham shunday — raqamni taqsimlash alohida masala.
:::
::::

::: q
1. Partitioning va sharding farqi nima?
   = Partitioning — bitta server ichida jadvalni bo‘laklarga ajratish: kerakli bo‘lakni o‘qish va eskisini tez o‘chirish uchun. Sharding — ma’lumotni bir nechta serverga bo‘lish: yozish yoki hajm bitta serverga sig‘maganda.
2. Partition bor, lekin so‘rov sekinlashdi. Eng ehtimoliy sabab?
   = So‘rovda bo‘lish ustuni bo‘yicha filtr yo‘q — pruning ishlamay, hamma bo‘laklar o‘qiladi. `EXPLAIN` da nechta bo‘lak ko‘rinayotganini tekshiring.
3. Yaxshi shard kalitining to‘rt belgisi?
   = Ko‘pchilik so‘rovda bor; yukni teng bo‘ladi; birga so‘raladigan ma’lumot birga turadi; vaqt bilan bir tomonga o‘smaydi. B2B’da odatda `tenant_id`.
4. `hash % N` da server qo‘shilsa nima bo‘ladi? Halqa nimani o‘zgartiradi?
   = Deyarli hamma kalitning o‘rni o‘zgaradi (3 → 4 da 75 %). Halqada faqat yangi serverga tegishli bo‘lak ko‘chadi — ~1/N. [Ko‘ring](#lab-konsistent-xesh)
5. Issiq shard nima va shard qo‘shish nega yordam bermaydi?
   = Bitta kalit (ulkan mijoz, mashhur odam) yukning katta qismini oladi. U bitta joyda turadi, shardlar soni ta’sir qilmaydi. Kalitni maydalash yoki uni alohida shardga chiqarish kerak.
6. Sharding’dan oldin nimalarni sinab ko‘rish kerak?
   = Indeks, kesh, o‘qish replikasi, kattaroq server, yozishni to‘plash, partitioning, katta jadvalni alohida bazaga ajratish. Ko‘pchilik tizim shu ro‘yxatdan chiqmaydi.
7. Nega UUIDv4 katta jadvalda asosiy kalit sifatida yomon?
   = Tasodifiy: har yangi qator B-daraxtning boshqa joyiga tushadi, kesh va diskni ko‘p ishlatadi. UUIDv7 vaqt bilan boshlanadi — yozuvlar oxiriga qo‘shiladi.
:::

::: src
- [PostgreSQL: Table Partitioning](https://www.postgresql.org/docs/19/ddl-partitioning.html)
- [pg_partman](https://github.com/pgpartman/pg_partman)
- [Citus: Choosing Distribution Column](https://docs.citusdata.com/en/stable/sharding/data_modeling.html)
- [PlanetScale: Neki](https://planetscale.com/changelog/neki)
- [Redis Cluster specification](https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/)
- [Dynamo: Amazon’s Highly Available Key-value Store](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf)
- [RFC 9562: UUIDv7](https://www.rfc-editor.org/rfc/rfc9562)
:::
