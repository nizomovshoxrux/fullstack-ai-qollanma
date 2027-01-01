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
lead: Loglar jadvali 400 million qatorga yetdi va eskisini o‘chirish butun tunni oladi. Bunga **partitioning** yordam beradi: jadvalni bitta server ichida bo‘laklarga ajratish. **Sharding** esa boshqa narsa: ma’lumotni bir nechta serverga tarqatish. U qiyin, ko‘p narsadan voz kechtiradi va deyarli hech qachon birinchi yechim emas. Bobda ikkalasining farqi va qanday bo‘lish tushuntiriladi.
---

::: oddiy javon / Katta jadval / 400 million | konveyer / Bo‘lish / oylar bo‘yicha | hdd / Bo‘laklar / tez ochiladi
Bitta ulkan daftar o‘rniga har oyga alohida daftar tutasiz: eskisini olib tashlash oson. Bu — partitioning. Daftarlarni har xil shaharga tarqatish esa boshqa gap: endi “jami qancha?” degan savolga hamma shaharga qo‘ng‘iroq qilasiz. Bu — sharding.
- Katta jadvalni bo‘laklarga ajratasiz
- Sharding kerakmi — asoslab aytasiz
- Bo‘lish kalitini to‘g‘ri tanlaysiz
:::

## Ikkisini adashtirmang

Ikkalasi ham “bo‘lish” deb tarjima qilinadi, lekin qiyinligi yer bilan osmoncha. Birinchisi — bir daftarni oylarga ajratish, ikkinchisi — daftarlarni har xil binoga tarqatish.

::: sim bolish-turi | Ikkalasini ham oxirigacha o‘ynating: hisobot so‘rovi qayerda bitta, qayerda uchta serverga boradi?
:::

| | Partitioning | Sharding |
|---|---|---|
| Nima | Bitta serverda, jadval ichida bo‘laklar | Bir nechta server, har birida bir qismi |
| Nimani hal qiladi | Jadval juda katta: qidirish sekin, eskisini o‘chirish og‘ir | Bitta server yozishga yoki hajmga yetmaydi |
| Jadvallarni birlashtirish | Avvalgidek | Serverlar orasida yo‘q yoki juda qimmat |
| Kod o‘zgaradimi | Deyarli yo‘q | Ha: har so‘rovda qaysi server ekani kerak |
| Orqaga qaytish | Oson | Juda qiyin |
| Qachon | 50–100 mln qatordan oshsa | Boshqa hamma yo‘l tugaganda |

## Partitioning

**Bu nima.** Jadval ichkarida bo‘laklarga ajraladi, masalan, oylarga. Tashqaridan u bitta jadval bo‘lib ko‘rinadi. So‘rov faqat kerakli bo‘lakni o‘qiydi (**pruning**), eski oyni esa bir zumda olib tashlasa bo‘ladi.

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

::: izoh
`PARTITION BY RANGE (at)` :: Jadval `at` (vaqt) bo‘yicha bo‘linadi.
`PRIMARY KEY (id, at)` :: Bo‘lish ustuni asosiy kalitga ham kirishi shart.
`FOR VALUES FROM ('2026-12-01') TO ('2027-01-01')` :: Bu bo‘lakda dekabr yozuvlari. 1-yanvar kirmaydi.
`DETACH PARTITION activity_logs_2026_01 CONCURRENTLY` :: Yanvar bo‘lagini jadvaldan ajratadi, boshqalar ishlab turadi.
`DROP TABLE activity_logs_2026_01` :: 30 million qator bir zumda o‘chadi.
:::

- **RANGE** — oraliq bo‘yicha, odatda vaqt. Eng ko‘p ishlatiladi.
- **LIST** — aniq qiymatlar bo‘yicha: davlat, katta mijoz alohida.
- **HASH** — teng bo‘laklarga: `MODULUS 8, REMAINDER 0`.
:::

Ishlashi uchun uch shart:

1. **So‘rovda bo‘lish ustuni bo‘lsin.** `WHERE at >= …` yozilmasa, baza **hamma** bo‘lakni o‘qiydi, oldingidan ham sekin.
2. **Keyingi oy bo‘lagi oldindan yaratilsin.** Aks holda oyning birinchi kuni tunda yozish to‘xtaydi. `pg_partman` buni o‘zi qiladi, ehtiyot uchun `DEFAULT` bo‘lak ham qo‘ying.
3. **Takrorlanmas ustunlar cheklanadi.** Unga bo‘lish ustuni ham kirishi kerak, shuning uchun “butun jadvalda bitta email” deb bo‘lmaydi.

### TaskFlow: activity_logs rejasi

Kuniga 1,2 mln yozuv qo‘shiladi, 12 oy saqlanadi. So‘rovlar: “shu vazifaning tarixi” va “oxirgi 30 kun”.

- Oylarga bo‘lamiz: har birida ~36 mln qator, jami 13 ta bo‘lak.
- Indeks `(tenant_id, task_id, at DESC)`, har bo‘lakda o‘ziniki.
- “Shu vazifaning tarixi” so‘ralsa, 13 ta bo‘lakka qaraydi. Har biriga ~0,1 ms ketadi, chidasa bo‘ladi.
- Har oyning 25-kunida keyingi bo‘lak yaratiladi, 13 oylikdan eskisi ajratilib, S3 omboriga ko‘chiriladi.

## Sharding

**Bu nima.** Ma’lumotni bir nechta alohida bazaga bo‘lish. Har birining o‘z protsessori, xotirasi va diski bor.

Undan oldin bularni shu tartibda qilib ko‘ring. Ko‘p kompaniyaga shu ro‘yxat umr bo‘yi yetadi:

1. Indekslar va sekin so‘rovlarni tuzatish.
2. Tez-tez so‘raladiganini keshlash.
3. O‘qish uchun nusxa (replika).
4. Kattaroq server: hozir 128 yadroli, terabaytlab xotirali serverlar bor.
5. Yozuvlarni bittalab emas, to‘plab yozish.
6. Partitioning.
7. Bitta katta jadvalni alohida bazaga chiqarish.

### Shard kaliti

**Shard kaliti** — yozuv qaysi serverga borishini aniqlaydigan ustun. Eng muhim qaror: keyin o‘zgartirsangiz, hamma ma’lumotni ko‘chirish kerak. To‘rt talab:

| Talab | Yaxshi | Yomon |
|---|---|---|
| Ko‘p so‘rovda bor | `tenant_id` (tashkilot) | `status` |
| Teng taqsimlaydi | `user_id` xeshi | `country`: 90 % bitta davlatdan |
| Birga so‘raladigani birga turadi | Tashkilotning hamma vazifasi bitta serverda | `task_id`: bitta doska uchun hamma serverga so‘rov |
| Vaqt bilan o‘smaydi | Xesh | `created_at`: bugungi yozuvlarning hammasi oxirgi serverga |

Kompaniyalar ishlatadigan ilovada javob deyarli doim `tenant_id`. Xavfi — **issiq shard**: bitta ulkan mijoz yukning 40 % ini beradi va uning serveri to‘lib qoladi. Yechimi: uni alohida serverga chiqarish yoki maydaroq bo‘lish (`tenant_id + project_id`).

### Qaysi shardda? Qoldiq va halqa

Eng oddiy yo‘l: kalitni songa aylantirib, serverlar soniga bo‘lish va qoldig‘ini olish, `hash(key) % N`. Muammo: serverlar 3 tadan 4 taga ko‘paysa, kalitlarning **75 %** i boshqa serverga ko‘chishi kerak.

::: sim konsistent-xesh | Avval “Oddiy usul”da server qo‘shing. Keyin “Halqa usuli”ga o‘tib, xuddi shuni takrorlang.
:::

- **Halqa** (konsistent xesh): yangi server qo‘shilsa, faqat o‘ziga tegishli qismi ko‘chadi (~1/N). Kesh serverlari, CDN, Cassandra’da ishlatiladi.
- **Doimiy bo‘laklar** (slot): kalit doim bitta bo‘lakka tushadi (Redis Cluster’da 16 384 ta), bo‘laklar esa serverlar orasida ko‘chiriladi. Bazada ko‘pincha shu: qaysi tashkilot qaysi serverda ekani jadvalda yozilgan.
- **Oraliq**: A–F, G–M… Oson, lekin bir tomoni to‘lib qolishi mumkin.

### Nimadan voz kechasiz

- Turli serverdagi jadvallarni birlashtirib bo‘lmaydi: ikki marta so‘rab, kodda yig‘asiz.
- Turli serverlarda “hammasi yoki hech biri” degan tranzaksiya yo‘q: Saga kerak ([8-bob](#t6-bob-8)).
- Ketma-ket raqamlar (`serial`) ishlamaydi, ID boshqacha yasaladi.
- “Hamma bo‘yicha oxirgi 20 ta” deyish uchun har serverdan 20 tadan olib, birlashtirish kerak. Bittasi sekin bo‘lsa, hammasi kutadi.
- Jadval tuzilishini o‘zgartirish har serverda alohida bajariladi va birida xato chiqishi mumkin.

::: new 2026: PostgreSQL uchun tayyor sharding
Endi buni o‘zi qiladigan vositalar bor: **Citus** (kengaytma), **PgDog** va **Multigres** (oraliq dastur), PlanetScale’ning **Neki** xizmati (2026-yil sentabrdan ochiq sinovda). Ular so‘rovni kerakli serverga o‘zi yuboradi. Lekin shard kalitini baribir siz tanlaysiz.
:::

## Taqsimlangan ID

Bir nechta server bir-biridan so‘ramasdan takrorlanmas raqam yasashi kerak. Yo‘llari:

| Usul | Tartib bilan o‘sadimi | Hajmi | Izoh |
|---|---|---|---|
| `bigserial` (1, 2, 3…) | Ha | 8 bayt | Bitta baza kerak, keyingi raqamni topib olish oson |
| UUIDv4 | **Yo‘q** | 16 bayt | Butunlay tasodifiy, katta jadvalda yozish sekinlashadi |
| **UUIDv7** | Ha | 16 bayt | Boshida vaqt bor. PostgreSQL 18 dan `uuidv7()`. Odatdagi tanlov |
| Snowflake | Ha | 8 bayt | Vaqt + server raqami + sanoq. Har serverga alohida raqam berish kerak |

JavaScript 8 baytli katta raqamni aniq saqlay olmaydi. Shuning uchun JSON’da uni **matn** qilib yuboring: `"id": "7283648127364"`.

## Tipik xatolar

- **Bo‘lish ustunisiz so‘rov.** Oylarga bo‘lingan, lekin `WHERE task_id = 7` deb so‘ralsa, hamma bo‘lak o‘qiladi.
- **Juda mayda bo‘laklar.** Har kunga bittadan, 5 yilda 1 800 ta. Baza qaysi birini o‘qishni o‘ylashning o‘ziga vaqt sarflaydi. O‘nlab, ko‘pi bilan bir necha yuzta bo‘lsin.
- **Erta sharding.** 50 GB, 200 so‘rov/s uchun beshta server: ish besh barobar, foyda yo‘q.
- **O‘zgaradigan narsani kalit qilish.** `email` bo‘yicha bo‘lindi, odam emailini o‘zgartirdi — hamma ma’lumotini boshqa serverga ko‘chirish kerak.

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
Datchiklardan soniyasiga **2 000** ta so‘rov keladi, 90 % i yozish. Bitta baza ulgurmaydi, ma’lumotni bir nechta serverga bo‘lish kerak. Nechtaga?

- Bazaning eng katta ruxsat etilgan o‘lchami — `l`. API tayyor: 24 ta `s` server.
- Bitta yirik mijoz yukning 35 % ini beradi: u qaysi serverda bo‘lsa, o‘sha server shuncha oladi (`hot: 0.35`, o‘zgartirmang).
- p95 200 ms dan, xato 1 % dan oshmasin. Pul — **$950** gacha.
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
