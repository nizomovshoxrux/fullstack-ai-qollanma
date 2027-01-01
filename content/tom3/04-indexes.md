---
num: 4
title: Indekslar va EXPLAIN: so‘rovni tezlashtirish
short: Indekslar
en: Indexes, query plans and finding slow queries
zone: amber
zonename: Ma’lumotlar
roadmap: 10-hafta
time: 10–12 soat
versions: PostgreSQL 19 · EXPLAIN · pg_stat_statements · pg_trgm
lead: Sayt sekin bo‘lsa, sababi ko‘pincha kodda emas, bitta so‘rovda: baza 50 000 qatorni har safar boshidan oxirigacha o‘qiydi yoki kod bilinmasdan 200 ta mayda so‘rov yuboradi. Bobda ikki narsani o‘rganasiz: baza so‘rovni **qanday bajarganini** ko‘rish (`EXPLAIN`) va uni **indeks** bilan tezlashtirish.
---

::: oddiy javon / Kitoblar / millionta | hujjat / Katalog / qayerdaligini biladi | telefon / Javob / bir zumda
500 betli kitobdan bitta so‘zni topish kerak. Varaqlasangiz — bir soat. Oxiridagi so‘z ko‘rsatkichiga qarasangiz — bir daqiqa. Indeks — bazaning shunday ko‘rsatkichi. Lekin har betga ko‘rsatkich yozilsa, kitobning o‘zi qalinlashadi va yozish sekinlashadi.
- So‘rov nega sekinligini ko‘rasiz
- Mos indeksni tanlaysiz
- Keraksiz indeksni topib o‘chirasiz
:::

## Indeks nima

**Bu nima.** Jadvalda qatorlar tartibsiz yotadi. “42-odamning vazifalari” kerak bo‘lsa, baza **hammasini** o‘qib chiqadi. **Indeks** — shu jadval yonida saqlanadigan alohida, tartibli ro‘yxat: qiymatlar o‘sish tartibida yozilgan va har birining yonida o‘sha qator qayerda turgani ko‘rsatilgan. Baza undan kerakli joyni bir necha qadamda topadi.

::: sim indeks | Jadvalni 100 million qatorgacha kattalashtiring va bazaning tanlovini kuzating.
:::

Indeks tekin emas:

| Foydasi | Narxi |
|---|---|
| Kam qator so‘ralganda qidirish juda tez | Har yozishda indeks ham yangilanadi, yozish sekinlashadi |
| Tartib tayyor, saralash kerak emas | Disk va xotirada joy oladi |
| Takrorlanmaslikni ta’minlaydi (`UNIQUE`) | Ko‘p o‘zgaradigan jadval tezroq shishadi |

**Qoida:** indeks aniq bir **so‘rov** uchun yaratiladi. “Har ustunga bittadan” — yozishni sekinlashtiradi, foydasi esa kam.

## `EXPLAIN`: baza qanday bajaradi

::: api EXPLAIN [(ANALYZE, BUFFERS, FORMAT …)] so‘rov ¦ PostgreSQL
So‘rov oldiga `EXPLAIN` yozsangiz, baza uni bajarmasdan **rejasini** ko‘rsatadi: qaysi jadvalni qanday o‘qiydi, indeksdan foydalanadimi. `EXPLAIN ANALYZE` esa so‘rovni **haqiqatan bajaradi** va qancha vaqt ketganini ham yozadi.

```text
EXPLAIN ANALYZE SELECT id, title FROM tasks WHERE project_id = 7 AND status = 'todo' ORDER BY due_date LIMIT 20;

Limit  (cost=0.29..45.10 rows=20 width=27) (actual time=0.031..0.088 rows=20.00 loops=1)
  Buffers: shared hit=23
  ->  Index Scan using tasks_project_status_due_idx on tasks  (cost=0.29..112.4 rows=50 width=27) (actual … rows=20.00 loops=1)
        Index Cond: ((project_id = 7) AND (status = 'todo'))
Planning Time: 0.140 ms
Execution Time: 0.112 ms
```

| Yozuv | Nima degani |
|---|---|
| `Index Scan using …` | Indeksdan foydalandi. `Seq Scan` bo‘lsa — butun jadvalni o‘qidi |
| `cost=0.29..45.10` | Bazaning taxminiy “narxi”, vaqt emas. Kichigi yaxshi |
| `rows=20` | Nechta qator chiqadi deb **o‘yladi**; `actual … rows=` — aslida nechta chiqdi |
| `loops=1` | Shu ish necha marta takrorlandi |
| `Buffers: shared hit/read` | Nechta sahifa xotiradan (`hit`) va diskdan (`read`) o‘qildi |

**Qanday o‘qiladi:** eng ichkaridagi qator birinchi bajariladi. Eng ko‘p vaqt olgan qatorni toping. Taxmin haqiqatdan 10 baravar farq qilsa, baza adashgan: ma’lumotlari eskirgan (pastda).

**Tipik xato:** `EXPLAIN ANALYZE DELETE …` — u **haqiqatan o‘chiradi**. Bunday so‘rovni `BEGIN; … ROLLBACK;` ichida tekshiring.
:::

Rejada ko‘p uchraydigan so‘zlar:

| So‘z | Baza nima qilyapti | Qachon yaxshi |
|---|---|---|
| **Seq Scan** | Butun jadvalni boshidan oxirigacha o‘qiydi | Jadval kichik yoki qatorlarning ko‘pi kerak |
| **Index Scan** | Indeksdan joyini topib, jadvaldan qatorni oladi | Kam qator kerak |
| **Index Only Scan** | Kerakli hammasi indeksda bor, jadvalga bormaydi | Eng tezi |
| **Bitmap Scan** | Avval kerakli sahifalarni belgilab oladi, keyin tartib bilan o‘qiydi | O‘rtacha miqdor |
| **Nested Loop** | Birinchi jadvalning har qatori uchun ikkinchisidan qidiradi | Birinchisi kichik, ikkinchisida indeks bor |
| **Hash Join** | Kichik jadvalni xotiraga olib, kattasini solishtiradi | Katta jadvallar |
| **Merge Join** | Ikkalasi tartiblangan bo‘lsa, yonma-yon yuradi | Ikkalasida ham indeks bor |
| **Sort** · **Limit** · **Aggregate** | Saralash · kesish · sanash | Katta `Sort` ni indeks yo‘qotishi mumkin |

## B-tree: standart indeks

**B-tree** — odatiy indeks turi. Qiymatlar daraxt bo‘lib turadi: har qavatda “kattami, kichikmi?” deb so‘rab, 3–4 qadamda kerakli joyga tushasiz.

::: api CREATE INDEX [CONCURRENTLY] nom ON jadval [USING usul] (ustunlar) [INCLUDE (…)] [WHERE …] ¦ PostgreSQL
Indeks yaratadi. B-tree teng, katta, kichik, oraliq (`BETWEEN`), saralash va so‘z boshidan qidirish (`LIKE 'abc%'`) uchun ishlaydi.

```sql
CREATE INDEX tasks_assignee_idx ON tasks (assignee_id);                    -- FK ustuni
CREATE INDEX tasks_project_status_due_idx ON tasks (project_id, status, due_date);
CREATE INDEX CONCURRENTLY tasks_created_idx ON tasks (created_at);         -- production’da
```

**Qachon:** `WHERE`, `JOIN` va `ORDER BY` da tez-tez uchraydigan ustun, agar natija jadvalning **kichik qismi** bo‘lsa. **Kerak emas:** jadval kichik (bir necha ming qator) yoki ustunda atigi 2–3 xil qiymat bor.

**Maslahat:** indeksga o‘zingiz qisqa nom bering, keyin topish oson.
:::

### Tarkibiy indeks: ustunlar tartibi

Indeks bir necha ustundan bo‘lishi mumkin: `(project_id, status, due_date)`. Ro‘yxat avval loyiha, ichida holat, ichida muddat bo‘yicha tartiblanadi — telefon kitobidagi familiya va ism kabi.

::: sim tarkibiy-indeks | To‘rt so‘rov: kerakli qatorlar yonma-yonmi yoki sochilganmi?
:::

1. **Chapdan boshlab ishlaydi.** Loyiha bo‘yicha qidirsa bo‘ladi, loyiha va holat bo‘yicha ham. Faqat holat bo‘yicha — odatda yo‘q (familiyani bilmay, ism bo‘yicha qidirishdek).
2. **Avval aniq qiymatlar, keyin oraliq va saralash:** `project_id = ? AND status = ? ORDER BY due_date`. Shunda tartib tayyor bo‘ladi, `LIMIT 20` da 20 qator o‘qilib, to‘xtaydi.
3. Oraliqdan (`due_date > …`) keyingi ustunlar deyarli yordam bermaydi.
4. `(a, b)` indeksi bor bo‘lsa, alohida `(a)` **ortiqcha**.

## Index Only Scan va `INCLUDE`

So‘rovga kerakli **hamma** ustun indeksning o‘zida bo‘lsa, baza jadvalga umuman bormaydi. `INCLUDE` — indeksga shunday “olib ketish uchun” ustunlarni qo‘shadi, ular bo‘yicha qidirilmaydi:

```sql
CREATE INDEX tasks_project_cover ON tasks (project_id) INCLUDE (id, title);
SELECT id, title FROM tasks WHERE project_id = 7;      -- Index Only Scan
```

Tez-tez o‘zgaradigan jadvalda bu kamroq foyda beradi: baza qator eskirmaganini tekshirish uchun baribir jadvalga borishi mumkin (rejada `Heap Fetches`).

## Partial va ifoda indekslari

::: api CREATE INDEX … WHERE shart · CREATE INDEX … ON jadval (ifoda) ¦ PostgreSQL
**Partial** — faqat ba’zi qatorlar uchun indeks (masalan, bajarilmaganlar): kichik va tez. **Ifoda indeksi** — ustunning o‘zi emas, undan hisoblangan qiymat uchun: `lower(email)`.

```sql
-- Ochiq vazifalar — jadvalning 30%; “mening ochiq vazifalarim” ro‘yxati uchun
CREATE INDEX tasks_open_assignee ON tasks (assignee_id, due_date) WHERE status <> 'done';
-- Registrsiz email qidiruvi
CREATE INDEX users_email_lower ON users (lower(email));
```

**Shart:** so‘rovda ham **aynan shunday** yozilgan bo‘lsin. Indeks `lower(email)` bo‘yicha bo‘lsa, `WHERE lower(email) = $1` ishlaydi, `WHERE email ILIKE $1` — yo‘q. Partial indeksda ham so‘rov sharti indeksnikiga to‘g‘ri kelsin.

**Tipik xato:** shartni parametr qilib yuborish (`WHERE status <> $1`): baza qiymatni oldindan bilmaydi va indeksdan foydalanmaydi. Doimiy shartni so‘rov matnida qoldiring.
:::

## Planner nega indeksni ishlatmaydi

**Planner** — bazaning so‘rovni qanday bajarishni tanlaydigan qismi. Indeks bor, lekin rejada `Seq Scan` turibdi. Sabablari:

| Sababi | Misol | Yechimi |
|---|---|---|
|---|---|---|
| Ustun funksiya ichida | `WHERE created_at::date = …` | Oraliq yozing: `created_at >= $1 AND created_at < $1 + 1 kun` |
| Turi boshqa | Matn ustuni songa solishtirilgan | Turlarni moslang |
| Qidiruv `%` bilan boshlangan | `ILIKE '%hisob%'` | Trigram indeksi |
| Natija juda ko‘p | Qatorlarning 70 foizi `done` | Bu **to‘g‘ri**, hammasini o‘qish tezroq |
| Jadval kichik | 500 qator | To‘g‘ri, muammo emas |
| Baza jadval haqida eski ma’lumotga ega | Katta importdan keyin | `ANALYZE jadval` |
| `OR` bilan ikki xil ustun | `WHERE assignee_id = 1 OR author_id = 1` | Ikkalasiga indeks yoki `UNION` |
| Ustunlar bir-biriga bog‘liq | Shahar va viloyat | `CREATE STATISTICS … (dependencies) ON city, region` |

Sinab ko‘rish uchun `SET enable_seqscan = off;` yozsangiz, baza indeksni ishlatishga majbur bo‘ladi. Shunda sekinroq chiqsa, demak u to‘g‘ri tanlagan ekan. Haqiqiy serverda buni yoqmang.

## Boshqa indeks turlari

B-tree solishtirish va saralashga zo‘r. Ro‘yxat ichidan qidirish, joylashuv yoki ma’no bo‘yicha qidirish uchun esa boshqa tuzilishdagi indekslar bor.

| Turi | Nima uchun | Misol |
|---|---|---|
| **GIN** | “Ichida bormi?”: JSON, ro‘yxat, matn qidiruvi | `CREATE INDEX ON tasks USING gin (meta jsonb_path_ops)` |
| **GiST** | Vaqt oraliqlari, xarita, eng yaqini | `USING gist (during)` — xona band qilish |
| **BRIN** | Juda katta, vaqt bo‘yicha to‘lib boradigan jadval (jurnal). Indeks juda kichik | `USING brin (created_at)` |
| **Hash** | Faqat teng (`=`); kam kerak | Juda uzun qiymatlar |
| **SP-GiST, Bloom** | Maxsus tuzilmalar (IP prefikslari, ko‘p ustunli tenglik) | [Hujjat](https://www.postgresql.org/docs/current/indexes-types.html) |

::: api CREATE INDEX … USING gin (ustun [opclass]) ¦ PostgreSQL
GIN — har bir **bo‘lak** (JSON kaliti, teg, so‘z) uchun u qaysi qatorlarda borligi ro‘yxati. “Shu so‘z qayerda bor?” degan savolga tez javob beradi.

```sql
CREATE INDEX tasks_meta_gin ON tasks USING gin (meta jsonb_path_ops);      -- faqat @>, kichikroq
SELECT id FROM tasks WHERE meta @> '{"source": "import"}';

CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX tasks_title_trgm ON tasks USING gin (title gin_trgm_ops);
SELECT id FROM tasks WHERE title ILIKE '%hisobot%';
```

**Tipik xato:** `meta->>'source' = 'import'` deb yozib, GIN’dan foyda kutish. GIN `@>` ni tushunadi. `->>` uchun oddiy indeks kerak: `CREATE INDEX ON tasks ((meta->>'source'))`. GIN yozishni sekinlashtiradi, uni faqat kerakli ustunga qo‘ying.
:::

## N+1: ko‘rinmas sekinlik

**Bu nima.** Ro‘yxatni bitta so‘rov bilan olasiz, keyin har elementi uchun **yana bittadan** yuborasiz: 1 + N ta so‘rov.

```js
// N+1: 1 ta so‘rov loyihalar uchun + har loyiha uchun yana bitta
const projects = await db.query('SELECT id, name FROM projects WHERE org_id = $1', [orgId])
for (const p of projects.rows) {
  p.tasks = (await db.query('SELECT id, title FROM tasks WHERE project_id = $1', [p.id])).rows
}
```

Har biri 1 millisekund, lekin 200 ta loyihada 201 ta so‘rov bo‘ladi va sahifa sekin ochiladi. ORM’da bu ko‘rinmaydi: sikl ichida `project.tasks` deb yozsangiz, u o‘zi so‘rov yuboradi. Yechimi:

1. **Ikkita so‘rov** — ikkinchisi hamma `id` bilan birga: `WHERE project_id = ANY($1)`, keyin kodda guruhlaysiz.
2. **`JOIN`** yoki JSON yig‘ish (3-bob) — bitta so‘rov.
3. **ORM’da** buning tayyor yozuvi bor: Prisma `include`, Drizzle `with` (6-bob).

Qanday topiladi: har so‘rovda bazaga necha marta murojaat bo‘lganini yozib boring, testda cheklang (“5 tadan oshmasin”).

## Indekslarni boshqarish

::: api CREATE INDEX CONCURRENTLY · DROP INDEX CONCURRENTLY · REINDEX … CONCURRENTLY ¦ PostgreSQL
Oddiy `CREATE INDEX` tugaguncha jadvalga hech kim yoza olmaydi, katta jadvalda bu bir necha daqiqa. `CONCURRENTLY` bilan sekinroq yaratiladi, lekin sayt ishlayveradi.

```sql
SET lock_timeout = '5s';
CREATE INDEX CONCURRENTLY tasks_open_assignee ON tasks (assignee_id, due_date) WHERE status <> 'done';
-- muvaffaqiyatsiz bo‘lsa — INVALID indeks qoladi:
SELECT indexrelid::regclass FROM pg_index WHERE NOT indisvalid;
DROP INDEX CONCURRENTLY tasks_open_assignee;   -- keyin qayta urinish
```

**Qachon:** haqiqiy serverdagi har jadvalda. Tranzaksiya ichida ishlamaydi, shuning uchun migratsiya vositasida alohida sozlanadi (6-bob).

**Tipik xato:** yarim yo‘lda xato bo‘lsa, **yaroqsiz** (`INVALID`) indeks qolib ketadi: foydasi yo‘q, yozishni esa sekinlashtiradi. Yuqoridagi so‘rov bilan topib, o‘chiring.
:::

Vaqti-vaqti bilan keraksiz indekslarni qidiring:

```sql
-- Hech ishlatilmagan indekslar (statistika yig‘ilgandan beri)
SELECT relname AS jadval, indexrelname AS indeks, idx_scan,
       pg_size_pretty(pg_relation_size(indexrelid)) AS hajm
FROM pg_stat_user_indexes
WHERE idx_scan = 0
ORDER BY pg_relation_size(indexrelid) DESC;
```

O‘chirishdan oldin tekshiring: u `UNIQUE` yoki asosiy kalit emasmi, oyda bir marta ishlaydigan hisobotga kerak emasmi.

## Sekin so‘rovlarni topish

::: api pg_stat_statements ¦ PostgreSQL kengaytmasi
Har xil so‘rov necha marta bajarilgani va jami qancha vaqt olganini yozib boradi. “Bazani nima band qilyapti?” degan savolga eng aniq javob.

```sql
-- postgresql.conf: shared_preload_libraries = 'pg_stat_statements'
CREATE EXTENSION pg_stat_statements;

SELECT calls, round(total_exec_time) AS jami_ms, round(mean_exec_time, 2) AS ortacha_ms,
       rows, left(query, 80) AS sorov
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 10;
```

**Qachon:** har haqiqiy bazada yoqilgan bo‘lsin. Ro‘yxatni **jami** vaqt bo‘yicha saralang: 1 millisekundlik, lekin soniyada 5000 marta keladigan so‘rov kamdan-kam keladigan 2 soniyalikdan muhimroq.
:::

Yana: `log_min_duration_statement = '500ms'` — shundan sekin so‘rovlar jurnalga yoziladi; `auto_explain` — ularning rejasi ham.

**Ish tartibi:** 1) sekin so‘rovni toping → 2) `EXPLAIN (ANALYZE, BUFFERS)` bilan ko‘ring → 3) eng qimmat joyini aniqlang → 4) indeks qo‘shing yoki so‘rovni o‘zgartiring → 5) qayta o‘lchang.

::: rare
- **`CREATE STATISTICS`** — bog‘liq ustunlar uchun kengaytirilgan statistika (`dependencies`, `ndistinct`, `mcv`). [Hujjat](https://www.postgresql.org/docs/current/planner-stats.html#PLANNER-STATS-EXTENDED)
- **`pg_plan_advice` / `pg_stash_advice`** (PG 19) — reja tanlovini barqarorlashtirish va kod o‘zgartirmasdan sekin rejani tuzatish. [Hujjat](https://www.postgresql.org/docs/19/pgplanadvice.html)
- **`EXPLAIN (ANALYZE, IO)`** (PG 19) — asinxron I/O faoliyati; **`EXPLAIN (ANALYZE, WAL)`** — yozilgan WAL hajmi.
- **Parallel so‘rovlar** — katta skan va agregatlar bir nechta worker’da (`max_parallel_workers_per_gather`).
- **`REPACK … USING INDEX`** (PG 19; avval `CLUSTER`) — jadvalni indeks tartibida qayta yozish; oraliq so‘rovlarida kamroq sahifa.
- **HypoPG** — “gipotetik” indeks: yaratmasdan rejaga ta’sirini ko‘rish.
:::

## Muqobillar

| Yo‘l | Qachon |
|---|---|
| **Indeks** | Birinchi qadam |
| **So‘rovni boshqacha yozish** | Ustun funksiya ichida, `OR`, `NOT IN` |
| **Kesh** (Redis, 7-bob) | Bir xil natija ko‘p so‘ralsa va biroz eskirsa ham bo‘lsa |
| **Tayyor hisoblangan jadval** | Og‘ir hisobotlar |
| **O‘qish uchun nusxa baza** (replika) | O‘qish bitta serverga sig‘may qolsa |
| **Jadvalni bo‘laklash** | Yuz millionlab qator |
| **Tahliliy baza** (ClickHouse, DuckDB) | Juda katta hisobotlar |

## Tipik xatolar

1. **Tashqi kalit ustuniga indeks yo‘q.**
2. **Har ustunga bittadan indeks** — so‘rovga mos bittasi yaxshiroq.
3. **Ko‘p ustunli indeksda tartib noto‘g‘ri** — sana birinchi turibdi.
4. **Ustun funksiya ichida**, indeks esa oddiy.
5. **`LIKE '%…%'`** uchun oddiy indeks.
6. **Taxminni haqiqat deb o‘ylash** — `ANALYZE` bilan ko‘ring.
7. **Haqiqiy serverda `CONCURRENTLY` siz** indeks yaratish.
8. **Ishlatilmaydigan indekslar.**
9. **N+1** — sikl ichida so‘rov.
10. **Katta importdan keyin `ANALYZE` qilmaslik.**

## Xavfsizlik

- **Indekssiz qidiruv — hujum yo‘li:** odam istalgan ustun bo‘yicha qidira olsa, bitta so‘rov butun jadvalni o‘qitadi. Ruxsat berilgan ustunlar ro‘yxati bo‘lsin.
- **Vaqt chegarasi:** `ALTER ROLE taskflow_app SET statement_timeout = '5s'` — og‘ir so‘rov 5 soniyada to‘xtatiladi.
- **`EXPLAIN ANALYZE` so‘rovni bajaradi:** faqat o‘qiydigan rol bilan ishlating.
- **`pg_stat_statements`** da so‘rov matnlari bor, unga kirishni cheklang.
- **Juda uzun qidiruv matnini** qabul qilmang.

::: new PostgreSQL 18–19
- **PG 18:** ko‘p ustunli indeks birinchi ustun yozilmasa ham ba’zan ishlaydi (**skip scan**); `EXPLAIN ANALYZE` sahifalar sonini o‘zi ko‘rsatadi.
- **PG 19:** `EXPLAIN (ANALYZE, IO)`; rejani kod o‘zgartirmasdan tuzatish (`pg_plan_advice`); `NOT IN` tezlashdi.
:::

## Mashqlar

Bu bobning mashqlarida `tasks` jadvali katta: **50 000 qator** (200 loyiha, 2 000 foydalanuvchi, statuslar: 70% `done`, 20% `todo`, 10% `in_progress`), statistika yig‘ilgan (`ANALYZE`). Testlar so‘rov rejasini (`EXPLAIN`) tekshiradi: qaysi tugun va qaysi indeks ishlatilgani. Reja shakli serverdagi PostgreSQL 19 bilan bir xil; millisekundlar — yo‘q.

:::: ex oson | Ijrochi bo‘yicha qidiruv
`SELECT * FROM tasks WHERE assignee_id = 42` hozir butun jadvalni o‘qiydi. Unga indeks yarating (nomi `tasks_assignee_idx`) va so‘rovning rejasini `EXPLAIN` bilan ko‘ring.
::: ans
```sql
CREATE INDEX tasks_assignee_idx ON tasks (assignee_id);
EXPLAIN SELECT * FROM tasks WHERE assignee_id = 42;
-- Bitmap Heap Scan on tasks → Bitmap Index Scan on tasks_assignee_idx
```
42-foydalanuvchining ~20 ta vazifasi har xil sahifalarda — planner bitmap skanni tanlaydi: avval mos sahifalarni belgilab, keyin ularni tartib bilan o‘qiydi.
:::
::::

:::: ex o‘rta | Saralashsiz ro‘yxat
Loyiha sahifasidagi ro‘yxat: `SELECT id, title, due_date FROM tasks WHERE project_id = 7 AND status = 'todo' ORDER BY due_date LIMIT 20`. Shunday indeks yarating-ki, rejada `Sort` tuguni bo‘lmasin va jadval to‘liq o‘qilmasin.
::: ans
```sql
CREATE INDEX tasks_project_status_due_idx ON tasks (project_id, status, due_date);
```
Tenglik ustunlari (`project_id`, `status`) avval, saralash ustuni (`due_date`) — oxirida: indeks ichida bu ikki shartga mos qatorlar allaqachon `due_date` bo‘yicha tartiblangan, `LIMIT 20` 20 ta qator o‘qib to‘xtaydi.
:::
::::

:::: ex o‘rta | Faqat ochiq vazifalar
“Mening ochiq vazifalarim” so‘rovi: `SELECT id, title FROM tasks WHERE assignee_id = $1 AND status <> 'done' ORDER BY due_date`. Bajarilgan vazifalar (70%) indeksga kirmasin — partial indeks yarating (`tasks_open_assignee`).
::: ans
```sql
CREATE INDEX tasks_open_assignee ON tasks (assignee_id, due_date) WHERE status <> 'done';
```
Indeks faqat ~15 000 qatorni saqlaydi — to‘liq indeksdan 3 baravar kichik, bajarilgan vazifalar yangilanganda u umuman o‘zgarmaydi.
:::
::::

:::: ex o‘rta | Registrsiz login
Login so‘rovi `SELECT id FROM users WHERE lower(email) = lower($1)`. Rejada `users` jadvali to‘liq o‘qilmasligi uchun indeks yarating.
::: ans
```sql
CREATE INDEX users_email_lower ON users (lower(email));
```
Indeksdagi ifoda so‘rovdagi bilan aynan bir xil bo‘lishi kerak. Haqiqiy loyihada bu indeks `UNIQUE` bo‘ladi (2-bob).
:::
::::

:::: ex o‘rta | Kunlik so‘rov indeksni ishlatsin
`created_at` ga indeks bor (`tasks_created_idx`). Quyidagi so‘rov uni ishlatmaydi. Shunday qayta yozing-ki, natija bir xil bo‘lsin (o‘sha kun, Toshkent vaqti bilan — sessiya zonasi `Asia/Tashkent`), lekin reja indeksdan foydalansin. `id` va `title`, `id` bo‘yicha.

```sql
SELECT id, title FROM tasks WHERE created_at::date = date '2026-03-01' ORDER BY id;
```
::: ans
```sql
SELECT id, title FROM tasks
WHERE created_at >= timestamptz '2026-03-01 00:00+05'
  AND created_at <  timestamptz '2026-03-02 00:00+05'
ORDER BY id;
```
Ustun ifoda ichida (`created_at::date`) — indeks ustunning o‘zi bo‘yicha qurilgan, ifoda bo‘yicha emas. Oraliq `[kun boshi, keyingi kun boshi)` — ustun “toza” qoladi. Muqobil — ifoda indeksi, lekin `timestamptz::date` sessiya zonasiga bog‘liq bo‘lgani uchun indeksda ishlatib bo‘lmaydi (immutable emas).
:::
::::

:::: ex qiyin | Jadvalga tegmasdan
`SELECT id, title FROM tasks WHERE project_id = 7` uchun shunday indeks yarating-ki, reja **Index Only Scan** bo‘lsin.
::: ans
```sql
CREATE INDEX tasks_project_cover ON tasks (project_id) INCLUDE (id, title);
```
Kerakli hamma ustun (`project_id` — shartda, `id` va `title` — natijada) indeksda. Jadval yaqinda `VACUUM` qilingani uchun sahifalar “all-visible” — baza jadvalga umuman murojaat qilmaydi (`Heap Fetches: 0`).
:::
::::

:::: ex o‘rta | JSONB filtri
Import qilingan vazifalarni topish: `SELECT id FROM tasks WHERE meta @> '{"source": "import"}'`. GIN indeks yarating (faqat `@>` kerak — kichikroq operator klassini tanlang).
::: ans
```sql
CREATE INDEX tasks_meta_gin ON tasks USING gin (meta jsonb_path_ops);
```
`jsonb_path_ops` faqat `@>` (va JSONPath `@?`, `@@`) ni qo‘llaydi, lekin standart `jsonb_ops` dan ancha kichik va tez.
:::
::::

:::: ex o‘rta | Matn ichidan qidirish
`SELECT id, title FROM tasks WHERE title ILIKE '%hisobot%'` — boshida `%` bo‘lgani uchun B-tree yordam bermaydi. `pg_trgm` bilan indeks yarating.
::: ans
```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX tasks_title_trgm ON tasks USING gin (title gin_trgm_ops);
```
Trigram indeksi kamida 3 harfli qidiruvlarda ishlaydi; juda qisqa so‘rovlar (`%ab%`) baribir ko‘p qator beradi.
:::
::::

:::: ex qiyin | N+1 ni yo‘qotish
`loadProjects(ids)` loyihalarni ularning vazifalari bilan qaytaradi: `[{ id, name, tasks: [{ id, title }] }]` (loyihalar va vazifalar `id` tartibida). Hozirgi versiya har loyiha uchun alohida so‘rov yuboradi. Natijani o‘zgartirmasdan, so‘rovlar sonini loyihalar sonidan qat’i nazar **ko‘pi bilan 2 ta** qiling.
::: ans
```js
async function loadProjects(ids) {
  const { rows: projects } = await db.query(
    'SELECT id, name FROM projects WHERE id = ANY($1) ORDER BY id', [ids])
  const { rows: tasks } = await db.query(
    'SELECT id, title, project_id FROM tasks WHERE project_id = ANY($1) ORDER BY id', [ids])
  const byProject = new Map(projects.map(p => [p.id, { ...p, tasks: [] }]))
  for (const t of tasks) byProject.get(t.project_id).tasks.push({ id: t.id, title: t.title })
  return [...byProject.values()]
}
```
`= ANY($1)` — massiv parametr (`IN ($1, $2, …)` ni dinamik yasash shart emas). Muqobil — bitta so‘rov `json_agg` bilan (3-bob).
:::
::::

:::: ex o‘rta | Rejani o‘qing
Quyidagi `EXPLAIN ANALYZE` natijasida nima muammo bor va birinchi navbatda nima qilasiz?

```text
Nested Loop  (cost=0.71..16.75 rows=1 width=40) (actual time=0.05..2812.4 rows=48210 loops=1)
  ->  Index Scan using tasks_status_idx on tasks t  (cost=0.29..8.31 rows=1 width=36)
                                                    (actual time=0.03..95.2 rows=48210 loops=1)
        Index Cond: (status = 'imported')
  ->  Index Scan using projects_pkey on projects p  (… rows=1 …) (actual … rows=1 loops=48210)
```
::: ans
Planner `status = 'imported'` qatorlarini **1 ta** deb taxmin qilgan, haqiqatda 48 210 ta — 48 000 baravar xato. Shu taxmin asosida u nested loop tanlagan: `projects` ga 48 210 marta alohida murojaat (`loops=48210`). Sabab — statistika eskirgan (katta import’dan keyin autovacuum hali `ANALYZE` qilmagan). Birinchi qadam: `ANALYZE tasks;` va rejani qayta ko‘rish — to‘g‘ri taxmin bilan planner hash join tanlaydi. Doimiy yechim: import skripti oxirida `ANALYZE`; agar ustun qiymatlari juda notekis bo‘lsa — `ALTER TABLE tasks ALTER COLUMN status SET STATISTICS 1000`.
:::
::::

:::: ex o‘rta | Minimal indekslar to‘plami
`tasks` jadvali uchun API’da to‘rtta so‘rov bor. Eng kam indeks bilan hammasini tezlashtiring va har biri uchun izoh yozing:

1. `WHERE project_id = $1 ORDER BY created_at DESC LIMIT 50`
2. `WHERE project_id = $1 AND status = $2 ORDER BY created_at DESC LIMIT 50`
3. `WHERE assignee_id = $1 AND status <> 'done' ORDER BY due_date`
4. `DELETE FROM users WHERE id = $1` (`tasks.assignee_id` — FK, `ON DELETE SET NULL`)
::: ans
- `(project_id, created_at DESC)` — 1-so‘rov uchun aniq. 2-so‘rov uchun ham ishlaydi (status — filtr), lekin statuslar ko‘p bo‘lsa — alohida `(project_id, status, created_at DESC)`; u 1-so‘rovni ham qamraydi (PG 18 skip scan bilan — `status` qiymatlari kam). Odatda bitta `(project_id, status, created_at)` + kerak bo‘lsa birinchisi; o‘lchab qaror qiling.
- `(assignee_id, due_date) WHERE status <> 'done'` — 3-so‘rov uchun partial indeks.
- 4-so‘rov: `ON DELETE SET NULL` har o‘chirishda `tasks` dan `assignee_id = $1` ni qidiradi — 3-banddagi partial indeks **yordam bermaydi** (bajarilgan vazifalar unda yo‘q). FK uchun to‘liq `(assignee_id)` indeksi kerak — u 3-so‘rovga ham yordam beradi, shuning uchun ba’zan partial’siz bitta `(assignee_id, due_date)` yetarli.
:::
::::

::: q
1. Indeks qanday ishlaydi va uning narxi nima? Qachon indeks qo‘shmaslik kerak?
   = Indeks — ustun qiymatlari bo‘yicha tartiblangan alohida tuzilma (ko‘pincha B-tree): million qatordan keraklisini 3–4 qadamda topadi. Narxi: har `INSERT`, `UPDATE`, `DELETE` uni ham yangilaydi, disk va xotira oladi. Qo‘shmang: kichik jadval, kam qiymatli ustun (70% qatorga mos), deyarli o‘qilmaydigan va tez-tez yoziladigan jadval, yoki shu ustun bilan boshlanuvchi indeks allaqachon bo‘lsa. [Simulyatsiya](#lab-indeks)
2. `EXPLAIN` va `EXPLAIN ANALYZE` farqi; `cost`, `rows`, `loops`, `Buffers` nimani bildiradi?
   = `EXPLAIN` faqat **reja** va taxminni, `EXPLAIN ANALYZE` esa so‘rovni **haqiqatan bajarib** natijani ham ko‘rsatadi (o‘zgartiruvchi so‘rovni `ROLLBACK` ichida). `cost` — shartli birlikdagi taxminiy narx; `rows` — qatorlar soni (taxmin va haqiqat farqi katta bo‘lsa — statistika eskirgan); `loops` — tugun necha marta bajarilgan, vaqtni shunga ko‘paytiring; `Buffers` — necha sahifa keshdan va diskdan o‘qilgan.
3. Seq, Index, Index Only va Bitmap skanlar qachon tanlanadi?
   = - **Seq** — jadvalning katta qismi kerak yoki jadval kichik.
   - **Index** — kam qator, indeks tartibida.
   - **Index Only** — hamma kerakli ustun indeksning o‘zida.
   - **Bitmap** — o‘rtacha son yoki bir nechta indeks: avval manzillar yig‘iladi, keyin sahifalar tartib bilan bir martadan o‘qiladi.
4. Tarkibiy indeksda ustunlar tartibini qanday tanlaysiz? Skip scan nima?
   = Tenglik bilan solishtiriladigan ustunlar avval, oraliq va saralash — keyin: `(project_id, status, due_date)`. Indeks chapdan boshlab ishlaydi, faqat `status` bo‘yicha so‘rovga u odatda yordam bermaydi. **Skip scan** (PG 18+) — birinchi ustunda turli qiymat kam bo‘lsa, baza har qiymat uchun indeksga alohida sakrab, shartsiz birinchi ustunni ham “o‘tkazib” o‘qiy oladi; lekin bunga tayanib indeks loyihalamang.
5. Partial, ifoda va covering (`INCLUDE`) indekslar qanday muammolarni hal qiladi?
   = **Partial** — faqat kerakli qatorlar: `WHERE status <> 'done'` — indeks bir necha barobar kichik. **Ifoda** — o‘girilgan qiymat bo‘yicha qidiruv: `lower(email)`. **Covering** (`INCLUDE (title)`) — so‘ralgan ustun indeksning o‘zida bo‘ladi va jadvalga borilmaydi (Index Only Scan).
6. Indeks bor-u ishlatilmasligining 5 sababini ayting.
   = 1. Ustun ifoda ichida: `created_at::date = …` — oraliq shart yozing.
   2. Tur mos emas: `text` ustun son bilan.
   3. Boshida wildcard: `ILIKE '%hisob%'` — trigram.
   4. Shart qatorlarning ko‘pini qamraydi yoki jadval kichik — bu holda seq scan **to‘g‘ri**.
   5. Statistika eskirgan — `ANALYZE`.

   Yana biri: `OR` turli ustunlar bo‘yicha.
7. GIN, GiST va BRIN qachon kerak?
   = **GIN** — bir qatorda ko‘p qiymat: JSONB, massiv, FTS, trigram. **GiST** — kesishish va yaqinlik: vaqt oraliqlari, geometriya, `EXCLUDE` cheklovi. **BRIN** — juda katta va tabiiy tartibli jadval (loglar vaqt bo‘yicha): har blok uchun faqat min va max saqlaydi, hajmi minglab marta kichik.
8. N+1 ni qanday aniqlaysiz va tuzatasiz?
   = Belgisi: bitta ro‘yxat uchun logda 1 + N ta bir xil so‘rov (ORM so‘rov logi, `pg_stat_statements` da `calls` juda katta). Tuzatish: `JOIN` yoki ORM’ning `include` i, `WHERE id = ANY($1)` bilan bitta so‘rovda olish yoki DataLoader. Testda so‘rovlar sonini tekshirib qo‘yish — qaytib kelishining oldini oladi.
9. Production’da indeksni qanday xavfsiz yaratasiz va sekin so‘rovlarni qanday topasiz?
   = `CREATE INDEX CONCURRENTLY` — yozishni to‘xtatmaydi, tranzaksiyadan tashqarida bajariladi; yarmida yiqilsa `INVALID` indeks qoladi, uni o‘chirib qayta yarating. Sekin so‘rovlar: `pg_stat_statements` — **jami** vaqti eng ko‘p olgani; `auto_explain` yoki `log_min_duration_statement` — aniq so‘rov va rejasi. 1 ms lik, lekin sekundiga 5000 marta chaqiriladigan so‘rov kamyob 2 soniyalikdan muhimroq.
:::

::: src
- [PostgreSQL: Indexes](https://www.postgresql.org/docs/current/indexes.html)
- [PostgreSQL: Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html)
- [PostgreSQL: Statistics Used by the Planner](https://www.postgresql.org/docs/current/planner-stats.html)
- [PostgreSQL: pg_stat_statements](https://www.postgresql.org/docs/current/pgstatstatements.html)
- [Use The Index, Luke!](https://use-the-index-luke.com/)
- [explain.dalibo.com — rejani vizual o‘qish](https://explain.dalibo.com/)
- [PostgreSQL 18 Release Notes (skip scan)](https://www.postgresql.org/docs/18/release-18.html)
:::
