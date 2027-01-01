---
num: 3
title: Murakkab so‘rovlar: CTE, window funksiyalar, UPSERT, JSONB va qidiruv
short: Murakkab so‘rovlar
en: Queries that replace pages of application code
zone: amber
zonename: Ma’lumotlar
roadmap: 9–10-haftalar
time: 12–14 soat
versions: PostgreSQL 19 · pg_trgm · SQL/JSON
lead: Ko‘pchilik bazadan minglab qatorni olib kelib, qolganini JavaScript’da sikl bilan qiladi: guruhlaydi, saralaydi, kesadi. Ko‘pincha buni bitta SQL so‘rovi tezroq bajaradi. Bobda shunday so‘rovlar tushuntiriladi: “bormi?” deb tekshirish, uzun so‘rovni qismlarga bo‘lish, ichma-ich izohlar, reyting va yig‘ma jami, “bor bo‘lsa yangila, yo‘q bo‘lsa qo‘sh”, JSON, matn qidirish va tez sahifalash.
---

::: oddiy hdd / Baza / hamma ma’lumot | protsessor / So‘rov / joyida hisoblaydi | hujjat / Javob / tayyor hisobot
Ombordan mingta qutini uyga tashib, uyda sanash mumkin. Yoki omborning o‘zida sanab, bitta qog‘oz olib ketish mumkin. Ko‘pchilik birinchisini qiladi: hamma qatorni dasturga olib kelib, sikl bilan hisoblaydi. Bob ikkinchisini o‘rgatadi.
- Reyting va yig‘ma jamini bitta so‘rovda olasiz
- “Bor bo‘lsa yangila, yo‘q bo‘lsa qo‘sh” ni yozasiz
- Matn va JSON ichidan qidirasiz
:::

## Nega murakkab so‘rov bazada yoziladi

Ma’lumot bazada turibdi. Uni to‘liq olib kelib, keyin hisoblash — ortiqcha yo‘l va xotira. 10 000 vazifadan “har loyihaning eng shoshilinch 3 tasi” kerak bo‘lsa, JavaScript’ga hammasini olib kelish kerak, SQL esa darhol 30 ta qator beradi.

| Nima kerak | JavaScript’da | SQL’da |
|---|---|---|
| Guruh bo‘yicha soni | Hammasini olib, `reduce` | `GROUP BY` (1-bob) |
| “Bormi?” | Ro‘yxatni olib, `some` | `EXISTS` |
| Har guruhdan eng yaxshi 3 tasi | Hammasini olib, saralab, kesish | Window funksiya yoki `LATERAL` |
| Izohga javob, javobga javob | Har biriga alohida so‘rov | `WITH RECURSIVE` |
| “Bor bo‘lsa yangila, yo‘q bo‘lsa qo‘sh” | Avval so‘rab, keyin yozish — ikki so‘rov to‘qnashib qoladi | `ON CONFLICT` |
| Loyiha ichida vazifalar ro‘yxati | Ko‘p so‘rov | `json_agg` |

SQL **ma’lumotni tanlash va tayyorlash** uchun. Dastur qoidalari va boshqa xizmatlar bilan ishlash kodda qoladi.

## `JOIN` lar chuqurroq

1-bobda `INNER` va `LEFT` ni ko‘rdik. Qolganlari:

## `JOIN` lar chuqurroq

1-bobdagi `INNER` va `LEFT` dan tashqari:

| Turi | Nima beradi | Misol |
|---|---|---|
| `RIGHT JOIN` | O‘ngdagi jadvaldan hammasi | Kam kerak: joyini almashtirib `LEFT` yozing |
| `FULL JOIN` | Ikkala tomondan hammasi | Eski va yangi narxlar ro‘yxatini solishtirish |
| `CROSS JOIN` | Hammasini hammasi bilan juftlaydi | Har kun × har loyiha jadvali |
| O‘zi bilan (self-join) | Jadval o‘ziga bog‘lanadi | Izoh va u javob bergan izoh |

::: warn Diqqat
**Qatorlar ko‘payib ketadi.** Vazifada 3 ta izoh va 2 ta belgi bo‘lsa, ikkalasini birga `JOIN` qilsangiz, 3 × 2 = 6 qator chiqadi. Endi `sum(estimate)` ham 6 marta oshgan bo‘ladi. Har birini **alohida** hisoblab, keyin birlashtiring.
:::

## Ichki so‘rovlar va `EXISTS`

**Ichki so‘rov** — so‘rov ichidagi yana bir `SELECT`. Uch xil ishlatiladi:

- **Bitta qiymat o‘rnida:** `SELECT title, (SELECT count(*) FROM comments c WHERE c.task_id = t.id) AS izohlar FROM tasks t` — har vazifa yonida izohlari soni.
- **Ro‘yxat o‘rnida:** `IN (SELECT …)`.
- **“Bormi?” degan savol:** `EXISTS (SELECT 1 …)`.

::: api EXISTS (SELECT 1 FROM … WHERE …) · NOT EXISTS ¦ PostgreSQL
Shunday qator **bormi** degan savolga “ha” yoki “yo‘q” deydi. Birinchisini topishi bilan to‘xtaydi, shuning uchun tez. Qaysi ustun yozilishi muhim emas, odatda `SELECT 1` yoziladi.

```sql
-- Kamida bitta ochiq vazifasi bor loyihalar
SELECT p.name FROM projects p
WHERE EXISTS (SELECT 1 FROM tasks t WHERE t.project_id = p.id AND t.status <> 'done');

-- Hech qachon izoh yozmagan foydalanuvchilar
SELECT u.name FROM users u
WHERE NOT EXISTS (SELECT 1 FROM comments c WHERE c.author_id = u.id);
```

**Tipik xatolar:** 1) `NOT IN (SELECT …)`: ichida bitta bo‘sh qiymat bo‘lsa ham, natija butunlay bo‘sh chiqadi (1-bob). `NOT EXISTS` da bunday muammo yo‘q. 2) “Bormi?” uchun `count(*) > 0`: u hammasini sanab chiqadi, `EXISTS` esa birinchisida to‘xtaydi.
:::

## CTE: `WITH` bilan so‘rovni qismlarga bo‘lish

**CTE** — so‘rov ichida nom berilgan oraliq natija. Uzun so‘rovni “avval buni top, keyin undan foydalan” degan qadamlarga bo‘ladi, o‘qish oson bo‘ladi.

::: api WITH nom AS (SELECT …) SELECT … FROM nom ¦ PostgreSQL
`WITH` dan keyin nom va qavs ichida so‘rov yoziladi. Keyin shu nomni oddiy jadval kabi ishlatasiz. Tezlikka ta’siri yo‘q, faqat o‘qishga qulay.

```sql
WITH open_tasks AS (
  SELECT * FROM tasks WHERE status <> 'done'
),
per_user AS (
  SELECT assignee_id, count(*) AS n, sum(estimate) AS hours
  FROM open_tasks
  GROUP BY assignee_id
)
SELECT u.name, p.n, p.hours
FROM per_user p JOIN users u ON u.id = p.assignee_id
ORDER BY p.hours DESC NULLS LAST;
```

::: izoh
`WITH open_tasks AS (` :: 1-qadam: faqat bajarilmagan vazifalar.
`per_user AS (` :: 2-qadam: ularni odamlar bo‘yicha sanaymiz va soatini qo‘shamiz.
`FROM per_user p JOIN users u…` :: Oxirida ismlarni qo‘shib, natijani chiqaramiz.
:::

**Qachon:** hisobot bir necha qadamdan iborat bo‘lsa yoki bitta natija ikki marta kerak bo‘lsa.
:::

`WITH` ichida **o‘chirish va qo‘shish** ham mumkin. Bu yerda eski vazifalar bir jadvaldan ikkinchisiga ko‘chiriladi, hammasi bitta buyruqda:

```sql
-- Bajarilgan eski vazifalarni arxiv jadvaliga ko‘chirish — bitta buyruq
WITH moved AS (
  DELETE FROM tasks
  WHERE status = 'done' AND due_date < date '2026-01-01'
  RETURNING *
)
INSERT INTO tasks_archive SELECT * FROM moved;
```

::: izoh
`DELETE FROM tasks` :: Eski bajarilgan vazifalarni o‘chiradi…
`RETURNING *` :: …va o‘chirilgan qatorlarni qaytaradi.
`INSERT INTO tasks_archive SELECT * FROM moved` :: Ular darhol arxiv jadvaliga yoziladi. Orada uzilib qolsa, hech biri bajarilmaydi.
:::

## Rekursiv CTE: daraxtlar va graflar

::: api WITH RECURSIVE nom AS (boshlang‘ich UNION ALL rekursiv qism) ¦ PostgreSQL
Ichma-ich narsalar uchun: izohga javob, unga yana javob; kategoriya ichida kategoriya. Avval birinchi qavat topiladi, keyin har safar “endi topilganlarining bolalari” qidiriladi, yangisi qolmaguncha.

```sql
WITH RECURSIVE thread AS (
  SELECT id, parent_id, body, 0 AS depth, ARRAY[id] AS path
  FROM comments WHERE task_id = 2 AND parent_id IS NULL      -- ildiz izohlar
  UNION ALL
  SELECT c.id, c.parent_id, c.body, t.depth + 1, t.path || c.id
  FROM comments c JOIN thread t ON c.parent_id = t.id         -- ularning javoblari
)
SELECT repeat('  ', depth) || body AS izoh
FROM thread
ORDER BY path;                                                 -- daraxt tartibi
```

::: izoh
`WHERE task_id = 2 AND parent_id IS NULL` :: Boshlanishi: hech kimga javob bo‘lmagan izohlar.
`JOIN thread t ON c.parent_id = t.id` :: Keyingi qadam: topilganlarga yozilgan javoblar. Shu qism qayta-qayta bajariladi.
`t.depth + 1` :: Nechanchi qavat ekani.
`t.path || c.id` :: Shu izohgacha bo‘lgan yo‘l. U bo‘yicha saralansa, javoblar o‘z izohining tagida turadi.
:::

**Tipik xato:** aylana bo‘lib qolsa (A → B → A), so‘rov hech qachon tugamaydi. Himoya: chuqurlikni cheklang (`WHERE depth < 20`) yoki yo‘lda bor `id` ni o‘tkazib yuboring (`WHERE NOT c.id = ANY(t.path)`).
:::

## Window funksiyalar

`GROUP BY` qatorlarni bittaga **yig‘ib qo‘yadi**. Window funksiya esa har qatorni **qoldiradi** va yoniga hisob yozadi: guruhdagi o‘rni, oldingi qatordagi qiymat, shu paytgacha jami.

::: sim window | Funksiyani tanlab, qatorni bosing: hisobga qaysi qatorlar kirdi? `sum` da teng natijalarga e’tibor bering.
:::

::: api funksiya() OVER (PARTITION BY … ORDER BY …) ¦ PostgreSQL
`OVER` — “qaysi qatorlarga qarab hisoblash”. `PARTITION BY` — guruhlarga bo‘lish (har loyiha alohida), `ORDER BY` — guruh ichidagi tartib.

| Funksiya | Nima beradi |
|---|---|
| `row_number()` | 1, 2, 3… Tenglarga ham har xil raqam |
| `rank()` · `dense_rank()` | O‘rin. Tenglar bir xil: `rank` — 1, 1, 3; `dense_rank` — 1, 1, 2 |
| `lag(x)` · `lead(x)` | Oldingi yoki keyingi qatordagi qiymat |
| `first_value(x)` · `last_value(x)` | Guruhdagi birinchi yoki oxirgi qiymat |
| `sum(x)`, `count(*)`, `avg(x)` | Jami, soni, o‘rtachasi — har qatorning yonida |

```sql
SELECT p.name AS loyiha, t.title, t.priority, t.due_date,
       row_number() OVER (PARTITION BY t.project_id ORDER BY t.priority, t.due_date) AS orin
FROM tasks t JOIN projects p ON p.id = t.project_id
WHERE t.status <> 'done';
```

::: izoh
`PARTITION BY t.project_id` :: Har loyihada raqamlash 1 dan qayta boshlanadi.
`ORDER BY t.priority, t.due_date` :: Loyiha ichida avval shoshilinchlari, keyin muddati yaqinlari.
`AS orin` :: Natija: “bu vazifa o‘z loyihasida nechanchi o‘rinda”.
:::

**Tipik xato:** natijani darhol `WHERE orin <= 3` deb tanlash. U hali hisoblanmagan bo‘ladi. So‘rovni ichkariga oling: `SELECT * FROM (… AS rn) s WHERE rn <= 3`.
:::

**Yig‘ilib boruvchi jami.** `sum(x) OVER (ORDER BY day)` — shu kungacha bo‘lganlarning yig‘indisi. Faqat oxirgi 7 kun kerak bo‘lsa, oraliq yoziladi: `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`.

```sql
SELECT day, done,
       sum(done) OVER (ORDER BY day)                                          AS jami,
       round(avg(done) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 1) AS ortacha_7
FROM daily_done;
```

::: tip Maslahat
**Bo‘sh kunlar.** Hech narsa bo‘lmagan kun natijada umuman chiqmaydi va grafik buziladi. Avval hamma kunlar ro‘yxatini yarating: `generate_series(date '2026-11-23', date '2026-11-29', interval '1 day')`, keyin ma’lumotni unga `LEFT JOIN` qiling.
:::

## `DISTINCT ON` va `LATERAL`: har guruhdan eng yaxshisi

“Har loyihaning eng yaqin muddatli vazifasi”, “har odamning oxirgi kirishi” — juda ko‘p so‘raladigan savol. Window funksiyadan tashqari yana ikki qisqa yo‘li bor.

::: api SELECT DISTINCT ON (guruh) … ORDER BY guruh, tartib ¦ PostgreSQL
Har guruhdan **birinchi** qatorni qoldiradi. Qaysi biri birinchi ekanini `ORDER BY` belgilaydi. Faqat PostgreSQL’da bor.

```sql
SELECT DISTINCT ON (project_id) project_id, id, title, due_date
FROM tasks
WHERE status <> 'done' AND due_date IS NOT NULL
ORDER BY project_id, due_date, id;          -- har loyihada eng yaqin muddat
```

**Qachon:** har guruhdan aynan bitta kerak bo‘lsa. Bir nechta kerak bo‘lsa — keyingi usul.

**Tipik xato:** `ORDER BY` da guruhdan keyingi tartibni yozmaslik: qaysi qator qolishi tasodifiy bo‘ladi.
:::

::: api FROM a CROSS JOIN LATERAL (SELECT … WHERE … = a.id LIMIT n) b ¦ PostgreSQL
“Har loyiha uchun shu so‘rovni alohida bajar”. Ichki so‘rov tashqaridagi qatorni (`p.id`) ko‘ra oladi, oddiy ichki so‘rov bunday qila olmaydi.

```sql
SELECT p.name, t.title, t.priority
FROM projects p
CROSS JOIN LATERAL (
  SELECT title, priority FROM tasks
  WHERE project_id = p.id AND status <> 'done'
  ORDER BY priority, id
  LIMIT 2
) t;
-- vazifasiz loyihalar ham kerak bo‘lsa: LEFT JOIN LATERAL (…) t ON true
```

::: izoh
`CROSS JOIN LATERAL (` :: Har loyiha uchun qavs ichidagi so‘rov bajariladi.
`WHERE project_id = p.id` :: Aynan shu loyihaning vazifalari.
`LIMIT 2` :: Har loyihadan faqat 2 tasi.
:::

**Tipik xato:** vazifasi yo‘q loyihalar natijadan tushib qoladi. Ular ham kerak bo‘lsa, `LEFT JOIN LATERAL (…) t ON true` yozing.
:::

## UPSERT: `ON CONFLICT`

“Bor bo‘lsa yangila, yo‘q bo‘lsa qo‘sh”. Kodda avval so‘rab, keyin yozsangiz, ikki so‘rov bir vaqtda kelganda ikkalasi ham “yo‘q” degan javobni oladi va biri xato beradi. Bazada buni bitta buyruq qiladi.

::: api INSERT … ON CONFLICT (ustunlar) DO UPDATE SET … | DO NOTHING | DO SELECT ¦ PostgreSQL 9.5+ / 19
Qo‘shmoqchi bo‘lgan qator allaqachon bor bo‘lsa, xato o‘rniga nima qilishni aytasiz: yangilash (`DO UPDATE`), hech narsa qilmaslik (`DO NOTHING`) yoki borini qaytarish (`DO SELECT`, PG 19).

```sql
-- Foydalanuvchi sozlamasi: bor bo‘lsa — yangilash
INSERT INTO user_settings (user_id, key, value)
VALUES ($1, 'theme', 'dark')
ON CONFLICT (user_id, key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();

-- Teg: bor bo‘lsa — o‘shaning id’si, bo‘lmasa — yangisi (PG 19)
INSERT INTO labels (org_id, name) VALUES ($1, $2)
ON CONFLICT (org_id, name) DO SELECT
RETURNING id;
```

::: izoh
`ON CONFLICT (user_id, key)` :: Shu odamning shu sozlamasi allaqachon bor bo‘lsa…
`DO UPDATE SET value = EXCLUDED.value` :: …yangi qiymat bilan almashtir. `EXCLUDED` — biz qo‘shmoqchi bo‘lgan qator.
`DO SELECT` :: Teg bor bo‘lsa, yangisini yaratmay, borining `id` sini qaytaradi.
:::

`ON CONFLICT` dagi ustunlarda `UNIQUE` bo‘lishi shart, baza takrorni shundan biladi.

**Tipik xato:** `DO NOTHING … RETURNING id`: qator bor bo‘lsa, **hech narsa qaytmaydi**. PG 19 da `DO SELECT`, eskisida `DO UPDATE SET name = EXCLUDED.name RETURNING id` yozing.
:::

`MERGE` — kengroq buyruq: ikki ro‘yxatni solishtirib, borini yangilaydi, yo‘g‘ini qo‘shadi, ortig‘ini o‘chiradi. Import skriptlari uchun; oddiy holatda `ON CONFLICT` yetadi.

## To‘plam amallari

Ikki so‘rov natijasini birlashtirish: `UNION` — qo‘shadi va takrorlarni olib tashlaydi, `UNION ALL` — hammasini qo‘shadi (tezroq). `INTERSECT` — ikkalasida ham borlari, `EXCEPT` — birinchisida bor, ikkinchisida yo‘qlari. Ustunlar soni va turi bir xil bo‘lsin.

```sql
-- Faoliyat lentasi: izohlar va bajarilgan vazifalar bitta ro‘yxatda
SELECT 'izoh' AS tur, created_at AS vaqt, body AS matn FROM comments
UNION ALL
SELECT 'bajarildi', updated_at, title FROM tasks WHERE status = 'done'
ORDER BY vaqt DESC
LIMIT 20;
```

## JSONB: hujjat bazaning ichida

`jsonb` — erkin tuzilishdagi ma’lumot (JSON) saqlanadigan ustun: har qatorda har xil maydon bo‘lishi mumkin. Ichidan qidirsa ham bo‘ladi. (`json` turi ham bor, u matnni o‘zgartirmay saqlaydi, kam kerak.)

| Yozuv | Nima qiladi | Misol |
|---|---|---|
| `->` · `->>` | Maydonni oladi: JSON holida · matn holida | `settings->>'theme'` → `dark` |
| `#>>` | Ichma-ich maydonni oladi | `payload #>> '{user,email}'` |
| `@>` | Ichida shular bormi | `meta @> '{"source":"import"}'` |
| `?` | Shunday kalit bormi | `meta ? 'external_id'` |
| `jsonb_build_object(k, v, …)` | Obyekt yasaydi | |
| `jsonb_agg(x)` · `json_agg(x)` | Qatorlarni ro‘yxatga yig‘adi | |
| `jsonb_set(doc, path, value)` · `doc \|\| '{"a":1}'` | O‘zgartiradi · birlashtiradi | |
| `JSON_TABLE(…)` (PG 17+) | JSON’ni jadvalga aylantiradi | Import uchun |

**Qachon JSONB:** tuzilishi oldindan noma’lum — boshqa tizimdan kelgan xabar, foydalanuvchi sozlamalari. **Qachon oddiy ustun:** qidiriladigan, saralanadigan va majburiy maydonlar: ularga tur va qoida kerak.

::: api jsonb_build_object(…) · json_agg(…) — javobni SQL’da yig‘ish ¦ PostgreSQL
Loyiha va uning ichida vazifalari ro‘yxatini **bitta so‘rovda** tayyor JSON qilib beradi. Aks holda loyihaga bitta, vazifalarga yana bitta so‘rov kerak.

```sql
SELECT jsonb_build_object(
  'id', p.id,
  'name', p.name,
  'tasks', COALESCE(
    (SELECT json_agg(json_build_object('id', t.id, 'title', t.title, 'status', t.status) ORDER BY t.id)
     FROM tasks t WHERE t.project_id = p.id),
    '[]')
) AS project
FROM projects p
WHERE p.id = $1;
```

::: izoh
`jsonb_build_object(` :: Obyekt yasaydi: kalit, qiymat, kalit, qiymat…
`(SELECT json_agg(…` :: Shu loyihaning vazifalarini ro‘yxatga yig‘adi.
`'[]')` :: Vazifa bo‘lmasa, `NULL` emas, bo‘sh ro‘yxat bo‘lsin (`COALESCE`).
:::

**Qachon:** ko‘p ma’lumotli sahifalar va eksport. Javob ko‘rinishi tez-tez o‘zgarsa, kodda yig‘ish qulayroq.
:::

## Matn qidiruvi

`ILIKE '%so‘z%'` kichik jadvalga yetadi. Kattasida sekin, xato yozilgan so‘zni ham topmaydi. PostgreSQL’da ikki kuchli usul bor.

**1. To‘liq matnli qidiruv.** Matn oldindan so‘zlarga ajratib qo‘yiladi, qidiruv shu tayyor ro‘yxatdan bo‘ladi va eng mosi birinchi chiqadi.

::: api to_tsvector(konfig, matn) @@ websearch_to_tsquery(konfig, so‘rov) ¦ PostgreSQL
`to_tsvector` — matnni so‘zlarga ajratadi, `websearch_to_tsquery` — odam yozgan qidiruvni bazaga tushunarli qiladi, `@@` — mos keladimi, `ts_rank` — qanchalik mos.

```sql
ALTER TABLE tasks ADD COLUMN search tsvector GENERATED ALWAYS AS (
  setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
  setweight(to_tsvector('simple', coalesce(description, '')), 'B')
) STORED;
CREATE INDEX tasks_search_idx ON tasks USING gin (search);

SELECT id, title, ts_rank(search, q) AS rank
FROM tasks, websearch_to_tsquery('simple', $1) q
WHERE search @@ q
ORDER BY rank DESC, id
LIMIT 20;
```

::: izoh
`ALTER TABLE tasks ADD COLUMN search tsvector…` :: Tayyor so‘zlar ustuni. Vazifa o‘zgarsa, o‘zi yangilanadi.
`setweight(…, 'A')` :: Sarlavhadagi so‘z tavsifdagidan (`'B'`) muhimroq.
`USING gin (search)` :: Shu ustun uchun qidiruv indeksi, usiz sekin bo‘ladi.
`websearch_to_tsquery('simple', $1)` :: Foydalanuvchi yozgan matn. `simple` — tilga bog‘lanmagan sozlama.
:::

PostgreSQL’da o‘zbek tili lug‘ati yo‘q: “hisobotlar” deb qidirilsa, “hisobot” topilmaydi. So‘z boshidan qidirish yordam beradi: `to_tsquery('simple', 'hisobot:*')`.

**Tipik xato:** odam yozgan matnni `to_tsquery` ga berish: undagi `&` yoki `(` xato chiqaradi. `websearch_to_tsquery` ishlating.
:::

**2. Trigram (`pg_trgm`).** Matn uch harfli bo‘laklarga bo‘linadi va o‘xshashligi o‘lchanadi. Shuning uchun `hisbot` deb xato yozilsa ham “hisobot” topiladi.

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX tasks_title_trgm ON tasks USING gin (title gin_trgm_ops);

SELECT title, similarity(title, $1) AS sim
FROM tasks
WHERE title % $1                     -- o‘xshashlik chegarasidan (0.3) yuqori
ORDER BY sim DESC
LIMIT 10;
```

## Keyset sahifalash

`OFFSET 100000` da baza 100 000 qatorni o‘qib, tashlab yuboradi — sekin. Orada yangi qator qo‘shilsa, bittasi takrorlanadi. **Keyset** usulida “oxirgi ko‘rganimdan keyingisini ber” deyiladi.

::: api WHERE (ustun, id) < ($1, $2) ORDER BY ustun DESC, id DESC LIMIT n ¦ PostgreSQL
Sahifaning oxirgi qatoridagi vaqt va `id` eslab qolinadi, keyingi sahifa shundan davom etadi. Vaqti bir xil qatorlar adashmasligi uchun `id` ham qo‘shiladi. Shu ikki ustunga indeks bo‘lsa, har sahifa bir xil tez ochiladi.

```sql
-- 1-sahifa
SELECT id, title, created_at FROM tasks ORDER BY created_at DESC, id DESC LIMIT 20;
-- keyingi sahifa: oxirgi qatorning (created_at, id) qiymatlari bilan
SELECT id, title, created_at FROM tasks
WHERE (created_at, id) < ($1, $2)
ORDER BY created_at DESC, id DESC
LIMIT 20;
```

**Qachon:** cheksiz lenta, API ro‘yxatlari. “7-sahifaga o‘tish” kerak bo‘lsa, `OFFSET` qoladi.

**Tipik xato:** tartib va belgi mos emas: `DESC` bo‘lsa `<`, `ASC` bo‘lsa `>`. Yana sahifa bor-yo‘qligini bilish uchun bittasini ortiqcha so‘rang: `LIMIT n + 1`.
:::

## View va materialized view

**View** — nom berib saqlangan so‘rov. Uni jadval kabi ishlatasiz, u esa har safar qayta bajariladi. Uzun so‘rovni yashirish yoki faqat ba’zi ustunlarni ko‘rsatish uchun.

**Materialized view** — natijasi ham saqlab qo‘yilgan so‘rov. O‘qish juda tez, lekin ma’lumot oxirgi yangilangan paytdagidek bo‘ladi. Og‘ir hisobotlar uchun: masalan, har 5 daqiqada yangilanadi.

```sql
CREATE MATERIALIZED VIEW project_stats AS
SELECT project_id, count(*) AS total, count(*) FILTER (WHERE status = 'done') AS done
FROM tasks GROUP BY project_id;
CREATE UNIQUE INDEX ON project_stats (project_id);        -- CONCURRENTLY uchun shart
REFRESH MATERIALIZED VIEW CONCURRENTLY project_stats;      -- o‘qishlarni bloklamaydi (navbatdan, har 5 daqiqada)
```

::: rare
- **`GROUPING SETS`, `ROLLUP`, `CUBE`** — bitta so‘rovda bir nechta darajadagi jamlar (loyiha bo‘yicha + umumiy). [Hujjat](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-GROUPING-SETS)
- **`MERGE … RETURNING merge_action()`** (PG 17+) — import/sinxron skriptlari. [Hujjat](https://www.postgresql.org/docs/current/sql-merge.html)
- **`JSON_TABLE`** (PG 17+) — JSON hujjatni jadvalga aylantirish. [Hujjat](https://www.postgresql.org/docs/current/functions-json.html#FUNCTIONS-SQLJSON-TABLE)
- **`SEARCH DEPTH/BREADTH FIRST`, `CYCLE`** (PG 14+) — rekursiv CTE’da tartib va aylanmani aniqlash.
- **`TABLESAMPLE`** — katta jadvaldan tasodifiy namuna (taxminiy statistika).
- **`crosstab`** (`tablefunc`) — pivot jadval; ko‘pincha `count(*) FILTER (…)` bilan ham bo‘ladi.
- **`string_agg(x, ', ' ORDER BY x)`**, **`array_agg`** — qatorlarni matn yoki massivga yig‘ish.
:::

## Muqobillar

| Yo‘l | Yaxshi tomoni | Kamchiligi | Qachon |
|---|---|---|---|
| **SQL (shu bob)** | Tez, bitta so‘rov | Murakkabini o‘qish qiyinroq | Hisobot, reyting, qidiruv |
| **ORM** (Prisma, Drizzle, Kysely) | Tiplar, oddiy ishlarda qulay | Window va rekursiyani baribir SQL’da yozasiz | Oddiy qo‘shish va o‘qish (6-bob) |
| **Kodda hisoblash** | Har qanday qoida | Ko‘p ma’lumot tashiladi | Ma’lumot kam bo‘lsa |
| **Qidiruv dasturi** (Meilisearch, Typesense, OpenSearch) | Juda tez, xatoga chidamli | Yana bitta server, ma’lumotni unga ham yuborib turish kerak | Qidiruv — saytning asosiy ishi bo‘lsa |
| **Tahliliy baza** (ClickHouse, DuckDB) | Milliardlab qatorni sanaydi | Kundalik yozish uchun emas | Katta hisobotlar |

## Tipik xatolar

1. **Ikkita “ko‘p” jadvalni birga `JOIN`** qilib sanash — natija ko‘payib ketadi.
2. **`NOT IN` va bo‘sh qiymat** — `NOT EXISTS` yozing.
3. **Window funksiyani `WHERE` da ishlatish.**
4. **`DISTINCT ON` da tartib to‘liq emas.**
5. **Avval so‘rab, keyin yozish** — `ON CONFLICT` kerak.
6. **`DO NOTHING RETURNING`** ba’zan bo‘sh qaytishini unutish.
7. **`json_agg` bo‘sh bo‘lsa `NULL`** — `COALESCE(…, '[]')`.
8. **Odam matnini `to_tsquery` ga berish.**
9. **`UNION ALL` yetadigan joyda `UNION`** — ortiqcha ish.
10. **Katta `OFFSET`.**

## Xavfsizlik

- **Saralash ustuni** faqat tayyor ro‘yxatdan; qiymatlar `$n` bilan.
- **`LIKE` ga odam yozgan matn:** `%` hamma narsani topadi. Belgilarni ekranlang yoki to‘liq matnli qidiruvdan foydalaning.
- **Odam yozgan regex** bazani band qilib qo‘yishi mumkin; `statement_timeout` bilan vaqtni cheklang.
- **SQL’da yig‘ilgan JSON** ham API javobi: ustunlarni birma-bir yozing, parol xeshi tushib qolmasin.
- **Hisobotlar** faqat o‘qiydigan rol bilan va vaqt chegarasi bilan bajarilsin.
- **Materialized view** ga ruxsat alohida: u asosiy jadvaldagi RLS’ni chetlab o‘tishi mumkin (5-bob).

::: new PostgreSQL 17–19
- **PG 19:** `ON CONFLICT DO SELECT`; `lag`, `lead` da bo‘shlarni o‘tkazib yuborish (`IGNORE NULLS`); `NOT IN` tezlashdi.
- **PG 18:** `RETURNING old.*, new.*`; indeks birinchi ustun yozilmasa ham ishlashi mumkin (4-bob).
- **PG 17:** `JSON_TABLE`; `MERGE … RETURNING`.
:::

## Mashqlar

Jadvallar: 1-bobdagi `users`, `projects`, `tasks`, qo‘shimcha ravishda `comments (id, task_id, author_id, parent_id, body, created_at)` — `parent_id` javob berilgan izoh, `labels (id, name)` va `task_labels (task_id, label_id)`.

:::: ex oson | Jim a’zolar
Hech qachon izoh yozmagan foydalanuvchilarning `name` ustunini alifbo tartibida chiqaring. `NOT EXISTS` bilan yozing.
::: ans
```sql
SELECT u.name
FROM users u
WHERE NOT EXISTS (SELECT 1 FROM comments c WHERE c.author_id = u.id)
ORDER BY u.name;
```
:::
::::

:::: ex o‘rta | Har loyihaning eng yaqin muddati
Har loyiha uchun muddati bor ochiq vazifalardan eng yaqin muddatlisini toping: `loyiha` (nomi), `title`, `due_date`. Muddat teng bo‘lsa — kichik `id`. Loyiha nomi bo‘yicha tartiblang. `DISTINCT ON` dan foydalaning.
::: ans
```sql
SELECT * FROM (
  SELECT DISTINCT ON (p.id) p.name AS loyiha, t.title, t.due_date
  FROM tasks t
  JOIN projects p ON p.id = t.project_id
  WHERE t.status <> 'done' AND t.due_date IS NOT NULL
  ORDER BY p.id, t.due_date, t.id
) s
ORDER BY loyiha;
```
`DISTINCT ON` ning o‘z `ORDER BY` si guruh ustunidan boshlanishi shart — boshqa tartib kerak bo‘lsa, natijani ichki so‘rovga o‘rab qayta tartiblanadi.
:::
::::

:::: ex o‘rta | Ijrochilar reytingi
Bajarilgan vazifalar soni bo‘yicha ijrochilar reytingi: `orin` (`dense_rank`), `name`, `bajarilgan`. Bajarilgan vazifasi yo‘qlar chiqmasin. Tartib: `orin`, keyin `name`.
::: ans
```sql
SELECT dense_rank() OVER (ORDER BY count(*) DESC) AS orin,
       u.name,
       count(*) AS bajarilgan
FROM tasks t
JOIN users u ON u.id = t.assignee_id
WHERE t.status = 'done'
GROUP BY u.id, u.name
ORDER BY orin, u.name;
```
Window funksiya `GROUP BY` dan keyin hisoblanadi, shuning uchun `count(*)` ni uning ichida ishlatish mumkin.
:::
::::

:::: ex o‘rta | Kunlik bajarilganlar va yig‘ma jami
`task_events (task_id, kind, at timestamptz)` jadvalida `kind = 'done'` hodisalari bor. 2026-11-23 dan 2026-11-29 gacha **har kun** uchun (hodisa bo‘lmagan kunlar ham): `kun` (`date`), `bajarildi` (soni) va `jami` (shu kungacha yig‘ma). Kun — Toshkent vaqti bo‘yicha.
::: ans
```sql
WITH days AS (
  SELECT d::date AS kun
  FROM generate_series(date '2026-11-23', date '2026-11-29', interval '1 day') d
), done AS (
  SELECT (at AT TIME ZONE 'Asia/Tashkent')::date AS kun, count(*) AS n
  FROM task_events
  WHERE kind = 'done'
  GROUP BY 1
)
SELECT d.kun,
       COALESCE(x.n, 0) AS bajarildi,
       sum(COALESCE(x.n, 0)) OVER (ORDER BY d.kun) AS jami
FROM days d
LEFT JOIN done x ON x.kun = d.kun
ORDER BY d.kun;
```
`at AT TIME ZONE 'Asia/Tashkent'` — vaqt nuqtasini Toshkent devor soatiga aylantiradi; usiz kun chegarasi sessiya zonasiga bog‘liq bo‘lib qoladi.
:::
::::

:::: ex o‘rta | Sozlamalar: upsert
`user_settings (user_id, key, value, updated_at)` da `(user_id, key)` noyob. Uchta buyruq yozing: 1-foydalanuvchi uchun `theme = 'dark'` va `lang = 'uz'`, keyin `theme = 'light'` — oxirgisi mavjud qatorni yangilasin (`updated_at` ham). Har biri `ON CONFLICT` bilan.
::: ans
```sql
INSERT INTO user_settings (user_id, key, value) VALUES (1, 'theme', 'dark')
ON CONFLICT (user_id, key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();
INSERT INTO user_settings (user_id, key, value) VALUES (1, 'lang', 'uz')
ON CONFLICT (user_id, key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();
INSERT INTO user_settings (user_id, key, value) VALUES (1, 'theme', 'light')
ON CONFLICT (user_id, key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();
```
:::
::::

:::: ex o‘rta | Get or create (PG 19)
`labels (id identity, name noyob)` da `backend` tegi bor. Bitta `INSERT` bilan `backend` tegining `id` sini oling: bor bo‘lsa — mavjudini, yo‘q bo‘lsa — yangisini. Keyin xuddi shunday `devops` uchun. Ikkalasi ham `id` ni qaytarsin.
::: ans
```sql
INSERT INTO labels (name) VALUES ('backend')
ON CONFLICT (name) DO SELECT
RETURNING id, name;

INSERT INTO labels (name) VALUES ('devops')
ON CONFLICT (name) DO SELECT
RETURNING id, name;
```
`DO NOTHING RETURNING` birinchi holatda bo‘sh natija berardi. Identity ketma-ketligi to‘qnashuvda ham bitta raqamni “yeydi” — `id` larda bo‘shliq paydo bo‘lishi normal.
:::
::::

:::: ex qiyin | Izohlar daraxti
2-vazifaning izohlarini daraxt tartibida chiqaring: `id`, `chuqurlik` (ildiz — 0) va `body`. Tartib: har izohdan keyin uning javoblari (chuqurlik bo‘yicha birinchi), bir darajadagilar `id` bo‘yicha.
::: ans
```sql
WITH RECURSIVE thread AS (
  SELECT id, body, 0 AS chuqurlik, ARRAY[id] AS path
  FROM comments
  WHERE task_id = 2 AND parent_id IS NULL
  UNION ALL
  SELECT c.id, c.body, t.chuqurlik + 1, t.path || c.id
  FROM comments c
  JOIN thread t ON c.parent_id = t.id
)
SELECT id, chuqurlik, body
FROM thread
ORDER BY path;
```
`path` massivini solishtirish elementma-element bo‘ladi — `{1,2,3}` `{1,4}` dan oldin keladi, ya’ni daraxtning “chuqurlik bo‘yicha” tartibi.
:::
::::

:::: ex qiyin | Har loyihadan 2 ta
Har loyihadan eng shoshilinch 2 ta ochiq vazifa (`priority`, keyin `id` bo‘yicha): `loyiha`, `title`, `priority`. Ochiq vazifasi yo‘q loyiha chiqmasin. Tartib: loyiha nomi, keyin `priority`, `title`.
::: ans
```sql
SELECT p.name AS loyiha, t.title, t.priority
FROM projects p
CROSS JOIN LATERAL (
  SELECT title, priority FROM tasks
  WHERE project_id = p.id AND status <> 'done'
  ORDER BY priority, id
  LIMIT 2
) t
ORDER BY loyiha, t.priority, t.title;
```
Muqobil — `row_number() OVER (PARTITION BY project_id ORDER BY priority, id) AS rn` va tashqi `WHERE rn <= 2`.
:::
::::

:::: ex o‘rta | Javob SQL’da yig‘iladi
1-loyiha uchun bitta qator, bitta ustun — `project`: `{"id": 1, "name": "…", "tasks": [{"id": …, "title": …, "status": …}, …]}`, vazifalar `id` tartibida. Vazifasiz loyiha uchun `tasks` — bo‘sh massiv bo‘lishi kerak (4-loyihada tekshiring: alohida ikkinchi so‘rov ham yozing).
::: ans
```sql
SELECT jsonb_build_object(
  'id', p.id,
  'name', p.name,
  'tasks', COALESCE(
    (SELECT json_agg(json_build_object('id', t.id, 'title', t.title, 'status', t.status) ORDER BY t.id)
     FROM tasks t WHERE t.project_id = p.id),
    '[]')
) AS project
FROM projects p
WHERE p.id = 1;
-- xuddi shu so‘rov WHERE p.id = 4 bilan
```
:::
::::

:::: ex o‘rta | Vazifalardan qidirish
Vazifalardan so‘z bo‘yicha qidirishni qo‘shing. Jadval: `tasks (id, title, description)`.

1. `search tsvector` ustunini qo‘shing. U o‘zi hisoblanadigan bo‘lsin (generated), `simple` sozlamasi bilan. Sarlavhadagi so‘z muhimroq: `title` — `A`, `description` — `B`.
2. Unga GIN indeks qo‘ying: qidiruv tez bo‘ladi.
3. **`hisobot eksport`** deb qidiring (`websearch_to_tsquery`, ikkala so‘z ham bo‘lishi shart). Natija: `id`, `title`, eng mosi birinchi, teng bo‘lsa `id` bo‘yicha.
::: ans
```sql
ALTER TABLE tasks ADD COLUMN search tsvector GENERATED ALWAYS AS (
  setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
  setweight(to_tsvector('simple', coalesce(description, '')), 'B')
) STORED;
CREATE INDEX tasks_search_idx ON tasks USING gin (search);

SELECT id, title
FROM tasks, websearch_to_tsquery('simple', 'hisobot eksport') q
WHERE search @@ q
ORDER BY ts_rank(search, q) DESC, id;
```
:::
::::

:::: ex qiyin | Keyset: keyingi sahifa
Uzun ro‘yxatni sahifalab beradigan `listTasks({ limit = 3, after })` ni JavaScript’da yozing. Keyingi sahifa “shundan keyingisi” deb so‘raladi, `OFFSET` ishlatilmaydi: u katta ro‘yxatda sekin.

- Tartib: `due_date` bo‘yicha o‘sish, teng bo‘lsa `id` bo‘yicha. Muddati yo‘qlar chiqmaydi.
- `after` — oldingi javobdagi `nextCursor`: `{ due, id }` yoki `undefined`.
- Javob: `{ items: [{ id, title, due }], nextCursor }`. Oxirgi sahifada `nextCursor` — `null`.
- `due` — `'YYYY-MM-DD'` ko‘rinishidagi satr.
::: ans
```js
async function listTasks({ limit = 3, after } = {}) {
  const values = [limit + 1]
  let where = 'due_date IS NOT NULL'
  if (after) {
    values.push(after.due, after.id)
    where += ' AND (due_date, id) > ($2::date, $3)'
  }
  const { rows } = await db.query(
    `SELECT id, title, to_char(due_date, 'YYYY-MM-DD') AS due
     FROM tasks WHERE ${where}
     ORDER BY due_date, id
     LIMIT $1`, values)
  const items = rows.slice(0, limit)
  const last = items[items.length - 1]
  return { items, nextCursor: rows.length > limit ? { due: last.due, id: last.id } : null }
}
```
`limit + 1` ta olib, ortiqchasi bormi — keyingi sahifa borligini bildiradi (alohida `COUNT` siz). API’da cursor odatda base64url matn bo‘lib boradi (2-tom 3-bob).
:::
::::

:::: ex o‘rta | Ko‘payish xatosini tuzating
Hisobot har loyiha uchun izohlar soni va vazifalar baholari yig‘indisini ko‘rsatishi kerak edi, lekin raqamlar noto‘g‘ri. Xatoni toping va to‘g‘ri so‘rov yozing (`loyiha`, `soat`, `izohlar`; loyiha nomi bo‘yicha; vazifasiz loyiha — `0` va `0`).

```sql
SELECT p.name AS loyiha, COALESCE(sum(t.estimate), 0) AS soat, count(c.id) AS izohlar
FROM projects p
LEFT JOIN tasks t ON t.project_id = p.id
LEFT JOIN comments c ON c.task_id = t.id
GROUP BY p.id, p.name
ORDER BY p.name;
```
::: ans
Har vazifa izohlari soniga ko‘payadi: 3 izohli vazifaning bahosi `sum` ga 3 marta kiradi. Har “ko‘p” tomonni alohida agregatlang:

```sql
SELECT p.name AS loyiha,
       COALESCE((SELECT sum(estimate) FROM tasks t WHERE t.project_id = p.id), 0) AS soat,
       (SELECT count(*) FROM comments c JOIN tasks t ON t.id = c.task_id WHERE t.project_id = p.id) AS izohlar
FROM projects p
ORDER BY p.name;
```
:::
::::

:::: ex qiyin | Bir buyruqda arxivlash
`tasks_archive` jadvali `tasks` bilan bir xil tuzilmada (`archived_at` ustuni qo‘shimcha, standart `now()`). Bajarilgan va muddati 2026-11-26 dan oldin bo‘lgan vazifalarni bitta SQL buyrug‘ida `tasks` dan o‘chirib `tasks_archive` ga ko‘chiring va ko‘chirilganlar `id` larini qaytaring.
::: ans
```sql
WITH moved AS (
  DELETE FROM tasks
  WHERE status = 'done' AND due_date < date '2026-11-26'
  RETURNING id, project_id, title, status, priority, assignee_id, due_date, estimate, created_at
), ins AS (
  INSERT INTO tasks_archive (id, project_id, title, status, priority, assignee_id, due_date, estimate, created_at)
  SELECT * FROM moved
  RETURNING id
)
SELECT id FROM ins ORDER BY id;
```
O‘chirish va qo‘shish bitta buyruq — bitta tranzaksiya: oraliqda xato bo‘lsa, hech narsa o‘zgarmaydi. Ustunlarni aniq sanash — jadvallarga ustun qo‘shilganda ham ishlaydi.
:::
::::

::: q
1. `EXISTS` va `IN` farqi; nega `NOT IN` xavfli?
   = Ikkalasi ham “mos keladigani bormi” deb so‘raydi va planner ularni ko‘pincha bir xil bajaradi; `EXISTS` bir nechta ustunli shart uchun qulayroq. Farq inkorda: ichki natijada bitta `NULL` bo‘lsa ham `NOT IN` hech narsa qaytarmaydi. `NOT EXISTS` da bunday tuzoq yo‘q — inkorda doim shuni ishlating.
2. CTE qachon “inline” qilinadi, `MATERIALIZED` nimani o‘zgartiradi? Ma’lumot o‘zgartiruvchi CTE nima beradi?
   = PG 12+ da bir marta ishlatilgan oddiy CTE asosiy so‘rovga qo‘shib yuboriladi (inline) — tezlikda ichki so‘rovdan farqi yo‘q. `AS MATERIALIZED` uni bir marta hisoblab saqlaydi: og‘ir natija bir necha marta kerak bo‘lsa yoki planner noto‘g‘ri tanlasa. `WITH del AS (DELETE … RETURNING *) INSERT … SELECT * FROM del` — ma’lumotni o‘zgartirib, natijasini o‘sha so‘rovda ishlatish: arxivga ko‘chirish bitta atomar buyruqda.
3. Rekursiv CTE qanday ishlaydi va aylanmadan qanday himoyalanasiz?
   = Boshlang‘ich so‘rov natijasi ishchi jadvalga tushadi; rekursiv qism faqat **oxirgi** qo‘shilgan qatorlarga murojaat qilib yangisini topadi; yangi qator chiqmay qolsa — to‘xtaydi. Aylanma havola bo‘lsa cheksiz davom etadi: `CYCLE id SET is_cycle USING path`, yoki yo‘l massivini tekshirish, yoki chuqurlik chegarasi (`WHERE depth < 20`).
4. Window funksiya va `GROUP BY` farqi; `rank` va `dense_rank` farqi; freym nima?
   = `GROUP BY` qatorlarni bittaga yig‘adi, window funksiya esa har qatorni **saqlab**, yoniga guruh bo‘yicha hisobni qo‘shadi. Tenglikda `rank` keyingi o‘rinlarni o‘tkazib yuboradi (1, 1, 3), `dense_rank` — yo‘q (1, 1, 2). **Freym** — joriy qator uchun qaysi qatorlar hisobga olinishi; `ORDER BY` bo‘lsa standart freym boshidan joriy qatorgacha, shuning uchun `last_value` ko‘pincha kutilmagan natija beradi.
5. “Har guruhdan top-N” ning uch usuli va har birining afzalligi.
   = - **`row_number() OVER (PARTITION BY …)`** va `WHERE rn <= n` — universal, standart SQL; hamma guruhni to‘liq o‘qiydi.
   - **`CROSS JOIN LATERAL (… LIMIT n)`** — guruhlar kam, har biri katta va indeks bo‘lsa eng tez: har guruhdan faqat n qator o‘qiydi.
   - **`DISTINCT ON`** — faqat top-1 uchun eng qisqa yozuv (PostgreSQL’ga xos).
6. `ON CONFLICT DO UPDATE/DO NOTHING/DO SELECT` — har biri qachon; `EXCLUDED` nima?
   = `DO UPDATE` — bor bo‘lsa yangila (upsert): `SET name = EXCLUDED.name`. `DO NOTHING` — bor bo‘lsa e’tibor berma (idempotent yozish); lekin `RETURNING` hech narsa qaytarmaydi. `DO SELECT` (PG 19) — mavjud qatorni qaytar: “ol yoki yarat” bitta so‘rovda. `EXCLUDED` — siz qo‘shmoqchi bo‘lgan, lekin to‘qnashgan qator.
7. JSONB qachon to‘g‘ri tanlov va qachon oddiy ustun kerak?
   = To‘g‘ri: shakli oldindan noma’lum yoki har yozuvda boshqa ma’lumot — integratsiya sozlamalari, tashqi webhook tanasi, foydalanuvchi maydonlari. Oddiy ustun: filtrlaysiz, bog‘laysiz, cheklov qo‘yasiz yoki hamma qatorda bor bo‘lsa. JSONB’da tip, `NOT NULL` va FK yo‘q, planner statistikasi ham yomonroq.
8. FTS va trigram farqi; o‘zbek matni uchun qaysi konfiguratsiya va nega?
   = **FTS** matnni so‘zlarga ajratib, so‘zlarni qidiradi va moslik bo‘yicha tartiblaydi — uzun matnlar uchun. **Trigram** matnni uch harfli bo‘laklarga ajratadi — so‘z o‘rtasi, xato yozilgan nomlar, `ILIKE '%…%'` uchun. PostgreSQL’da o‘zbekcha lug‘at yo‘q, shuning uchun `simple` olinadi: inglizcha konfiguratsiya qo‘shimchalarni noto‘g‘ri kesadi. `-lar`, `-ni` uchun prefiks qidiruvi (`hisobot:*`) yoki trigram.
9. Keyset sahifalash qanday ishlaydi va offset’dan nimasi bilan yaxshi?
   = Oxirgi ko‘rilgan qatorning saralash qiymatlari eslab qolinadi: `WHERE (created_at, id) < ($1, $2) ORDER BY created_at DESC, id DESC LIMIT 20`. Baza indeksdan to‘g‘ridan-to‘g‘ri shu joyga tushadi — 1000-sahifa ham birinchisidek tez. `OFFSET 20000` esa 20 000 qatorni o‘qib tashlaydi va oraliqda yozuv qo‘shilsa qatorlar takrorlanadi.
:::

::: src
- [PostgreSQL: Subquery Expressions](https://www.postgresql.org/docs/current/functions-subquery.html)
- [PostgreSQL: WITH Queries (CTE)](https://www.postgresql.org/docs/current/queries-with.html)
- [PostgreSQL: Window Functions](https://www.postgresql.org/docs/current/tutorial-window.html)
- [PostgreSQL: INSERT … ON CONFLICT](https://www.postgresql.org/docs/19/sql-insert.html#SQL-ON-CONFLICT)
- [PostgreSQL: JSON Functions and Operators](https://www.postgresql.org/docs/current/functions-json.html)
- [PostgreSQL: Full Text Search](https://www.postgresql.org/docs/current/textsearch.html)
- [PostgreSQL: pg_trgm](https://www.postgresql.org/docs/current/pgtrgm.html)
- [Use The Index, Luke: Paging Through Results](https://use-the-index-luke.com/no-offset)
:::
