---
num: 1
title: SQL asoslari: jadvallar, so‘rovlar va agregatlar
short: SQL asoslari
en: Relational model and everyday SQL
zone: amber
zonename: Ma’lumotlar
roadmap: 9-hafta
time: 10–12 soat
versions: PostgreSQL 19 (18 ham) · psql · node-postgres 8
lead: **SQL** — bazaga “menga nima kerak” deb yozadigan til. Qanday topishni bazaning o‘zi hal qiladi. Bobda kundalik ishning hammasi bor: jadval yaratish, ma’lumot qo‘shish, o‘qish, o‘zgartirish va o‘chirish, “qiymat yo‘q” (`NULL`) ning g‘alati tomonlari, sanash va guruhlash, ikki jadvalni birlashtirish hamda Node.js’dan xavfsiz so‘rov yuborish.
---

::: oddiy odam / Savol / “kim qarzdor?” | hujjat / SQL / aniq yozilgan savol | hdd / Baza / javob topadi
Arxivchiga “2026-yildagi, to‘lanmagan hisoblarni keltiring” deysiz. Qaysi javondan, qanday qidirishini u biladi. SQL — shunday aniq gap: nima kerakligini aytasiz, qanday topishni emas. Savol noaniq bo‘lsa, javob ham g‘alati chiqadi.
- Jadvaldan kerakli qatorlarni olasiz
- Sanaysiz, guruhlaysiz va ikki jadvalni birlashtirasiz
- Node.js’dan xavfsiz so‘rov yuborasiz
:::

## Relyatsion model: jadval, qator, kalit

**Bu nima.** Relyatsion baza ma’lumotni **jadvallarda** saqlaydi, Excel’dagi kabi. **Qator** — bitta narsa (bitta vazifa), **ustun** — uning bitta xususiyati (nomi, holati). Har ustunning turi aniq: matn, son yoki sana. Jadvallar bir-biriga **kalit** orqali bog‘lanadi: vazifadagi `project_id = 1` — “bu vazifa 1-raqamli loyihaniki” degani.

```text
projects                         tasks
┌────┬──────────────┐            ┌────┬────────────┬───────────────┬─────────────┐
│ id │ name         │            │ id │ project_id │ title         │ status      │
├────┼──────────────┤            ├────┼────────────┼───────────────┼─────────────┤
│  1 │ Mobil ilova  │◀───────────│  1 │          1 │ Login ekrani  │ done        │
│  2 │ Veb sayt     │◀──┐        │  2 │          1 │ Push xabarlar │ in_progress │
└────┴──────────────┘   └────────│  4 │          2 │ Bosh sahifa   │ done        │
  PRIMARY KEY: id                 └────┴────────────┴───────────────┴─────────────┘
                                    FOREIGN KEY: project_id → projects(id)
```

Uchta asosiy tushuncha:

- **Asosiy kalit** (`PRIMARY KEY`) — qatorning takrorlanmas raqami. Shu raqam bilan aynan bitta qatorni topasiz.
- **Tashqi kalit** (`FOREIGN KEY`) — boshqa jadvaldagi qatorning raqami. Baza bunday qator borligini o‘zi tekshiradi: yo‘q loyihaga vazifa qo‘shib bo‘lmaydi.
- **So‘rov “nima kerak”ligini aytadi**: “holati `todo` bo‘lgan vazifalarni ber”. Qayerdan va qanday tez topishni baza hal qiladi (4-bob).

**Qachon kerak.** Ma’lumotlar bir-biriga bog‘langan va adashish mumkin bo‘lmagan joyda: pul, buyurtma, ruxsat — ya’ni deyarli har ilovada. PostgreSQL erkin tuzilishdagi ma’lumotni (JSON), matn qidiruvini va xaritani ham biladi, ko‘pincha ikkinchi baza kerak bo‘lmaydi.

## PostgreSQL bilan tanishuv

Eng tez yo‘l — Docker:

```sh
docker run --name pg -e POSTGRES_PASSWORD=dev -p 127.0.0.1:5432:5432 -d postgres:19
docker exec -it pg psql -U postgres          # konteyner ichidagi psql
psql "postgres://postgres:dev@localhost:5432/postgres"   # yoki kompyuterdagi psql bilan
```

Bitta PostgreSQL serverida bir nechta **baza** bo‘ladi, bazaning ichida **sxemalar** (papkaga o‘xshaydi, odatdagisi `public`), sxemada — jadvallar. Dastur odatda bitta bazaga o‘z foydalanuvchisi bilan ulanadi.

::: api psql — meta-buyruqlar ¦ terminal klienti
**psql** — bazaga terminaldan murojaat qiladigan dastur. SQL’dan tashqari uning o‘z buyruqlari bor, ular teskari chiziq (`\`) bilan boshlanadi.

| Buyruq | Nima qiladi |
|---|---|
| `\l` · `\c baza` | Bazalar ro‘yxati · boshqa bazaga o‘tish |
| `\dt` · `\d tasks` | Jadvallar ro‘yxati · bitta jadvalning tuzilishi |
| `\x auto` | Keng natijani o‘qishga qulay qilib chiqaradi |
| `\timing on` | Har so‘rov necha millisekund ketganini yozadi |
| `\i fayl.sql` · `\e` | Fayldagi buyruqlarni bajaradi · so‘rovni muharrirda ochadi |
| `\copy tasks TO 'tasks.csv' CSV HEADER` | Jadvalni kompyuteringizga CSV fayl qilib saqlaydi |
| `\q` | Chiqish |

```text
qollanma=# \d tasks
                         Table "public.tasks"
   Column    |  Type   | Nullable |      Default
-------------+---------+----------+-------------------
 id          | integer | not null |
 status      | text    | not null | 'todo'::text
 ...
Indexes:
    "tasks_pkey" PRIMARY KEY, btree (id)
```

**Tipik xato:** oxirida `;` ni unutish. So‘rov yuborilmaydi, qator boshidagi `=#` belgisi `-#` ga aylanadi — psql davomini kutyapti.
:::

Terminal o‘rniga oynali dasturlar ham bor: DBeaver, pgAdmin, DataGrip, TablePlus. Haqiqiy bazaga ular bilan ulanganda **faqat o‘qiy oladigan** foydalanuvchi oling, tasodifan o‘zgartirib yubormaysiz.

## Ma’lumot turlari

Har ustunga tur beriladi. Tur noto‘g‘ri qiymatni o‘tkazmaydi (sanaga “salom” yozib bo‘lmaydi) va to‘g‘ri saralaydi. Ko‘p kerak bo‘ladiganlari:

| Nima saqlaysiz | Tur | Izoh |
|---|---|---|
|---|---|---|
| Matn | `text` | Uzunligini cheklash kerak bo‘lsa: `CHECK (length(x) <= 200)` |
| Butun son | `integer`, `bigint` | `id` uchun `bigint` oling: `integer` 2 milliardda tugaydi |
| Pul | `numeric(12,2)` | **`real` yoki `double precision` emas**: ularda `0.1 + 0.2` aniq `0.3` chiqmaydi |
| O‘lchov (taxminiy kasr) | `double precision` | Harorat, masofa |
| Ha yoki yo‘q | `boolean` | `true`, `false` va `NULL` |
| Sana | `date` | Tug‘ilgan kun, muddat — soatsiz |
| Aniq vaqt | **`timestamptz`** | Qachon yaratilgan, qachon kirgan. `timestamp` emas, pastda tushuntirilgan |
| Qancha vaqt | `interval` | `'3 days'`, `now() - created_at` |
| Takrorlanmas belgi | `uuid` | `uuidv7()` — vaqt bo‘yicha tartiblangan (2-bob) |
| Erkin tuzilishdagi ma’lumot | `jsonb` | Har qatorda har xil bo‘ladigan qism (3-bob) |
| Kichik ro‘yxat | `text[]`, `int[]` | Teglar. Bog‘lanish kerak bo‘lsa, alohida jadval oling |

::: warn Diqqat
**`timestamp` va `timestamptz`.** `timestamp` — shunchaki “10:00” degan yozuv, qaysi shaharda ekani noma’lum. Toshkentda yozilgan 10:00 ni Londonda ham 10:00 deb ko‘rsatadi. `timestamptz` esa aniq paytni saqlaydi va har kimga o‘z vaqtida ko‘rsatadi: Toshkentda 10:00, Londonda 5:00. Voqea vaqti uchun doim `timestamptz`.
:::

## Jadval yaratish

::: api CREATE TABLE nom (ustun tur [cheklovlar], …) ¦ PostgreSQL
Yangi jadval yaratadi: ustunlar, ularning turi va **cheklovlari**. Cheklov — bazaning o‘zi qo‘riqlaydigan qoida (2-bobda batafsil).

```sql
CREATE TABLE tasks (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,   -- baza o‘zi raqam beradi
  project_id  bigint NOT NULL REFERENCES projects (id),
  title       text   NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
  status      text   NOT NULL DEFAULT 'todo',
  priority    smallint NOT NULL DEFAULT 2,
  assignee_id bigint REFERENCES users (id),                       -- NULL = hech kimga biriktirilmagan
  due_date    date,
  created_at  timestamptz NOT NULL DEFAULT now()
);
```

::: izoh
`bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY` :: Takrorlanmas raqam, uni baza o‘zi beradi: 1, 2, 3…
`NOT NULL REFERENCES projects (id)` :: Bo‘sh bo‘lmasin va `projects` da shunday raqamli loyiha **bor** bo‘lsin.
`CHECK (length(title) BETWEEN 1 AND 200)` :: Sarlavha 1 dan 200 belgigacha, aks holda baza yozmaydi.
`NOT NULL DEFAULT 'todo'` :: Yozilmasa, baza o‘zi `todo` qo‘yadi.
`assignee_id bigint REFERENCES users (id)` :: Bu yerda `NOT NULL` yo‘q: vazifa hech kimga berilmagan bo‘lishi mumkin.
`timestamptz NOT NULL DEFAULT now()` :: Yaratilgan payti o‘zi yoziladi.
:::

Jadval allaqachon bor bo‘lsa, xato chiqadi. Haqiqiy loyihada jadvallar **migratsiya** fayllari bilan yaratiladi va o‘zgartiriladi (6-bob).

**Tipik xato:** bo‘lishi shart ustunga `NOT NULL` yozmaslik. Keyin kodning har joyida “bo‘sh emasmi?” deb tekshirishga to‘g‘ri keladi.
:::

Eski kodda `serial` uchraydi, bu ham raqamni o‘zi beradi. `IDENTITY` undan xavfsizroq: raqamni qo‘lda yozib, tartibni buzib bo‘lmaydi.

## Qo‘shish: `INSERT`

::: api INSERT INTO jadval (ustunlar) VALUES (…), (…) [RETURNING …] ¦ PostgreSQL
Bir yoki bir nechta qator qo‘shadi. Yozilmagan ustunga odatiy qiymat qo‘yiladi; odatiysi bo‘lmasa — `NULL`, bo‘sh bo‘lishi mumkin bo‘lmasa — xato. `RETURNING` qo‘shilganini qaytaradi.

```sql
INSERT INTO tasks (project_id, title, priority)
VALUES (1, 'Hisobot', 1),
       (1, 'Testlar', DEFAULT)          -- DEFAULT kalit so‘zi — standart qiymat
RETURNING id, title, status, priority;
--  id | title   | status | priority
--  10 | Hisobot | todo   |        1
--  11 | Testlar | todo   |        2
```

**Maslahat:** 100 ta qatorni bitta `INSERT` da yozing, 100 ta alohida so‘rovdan ancha tez. Juda ko‘p bo‘lsa — `COPY`. “Bor bo‘lsa yangila, yo‘q bo‘lsa qo‘sh” — `ON CONFLICT` (3-bob).

**Tipik xato:** qiymatlar tartibini adashtirish. Baza ularni nomiga emas, **o‘rniga** qarab joylaydi.
:::

## O‘qish: `SELECT`

::: api SELECT ustunlar FROM jadval WHERE shart ORDER BY … LIMIT n ¦ PostgreSQL
Jadvaldan qatorlarni o‘qiydi. `SELECT` — qaysi ustunlar, `FROM` — qaysi jadvaldan, `WHERE` — qaysi qatorlar, `ORDER BY` — qanday tartibda, `LIMIT` — nechta.

```sql
SELECT id, title, priority, due_date AS muddat
FROM tasks
WHERE status <> 'done' AND priority = 1
ORDER BY due_date NULLS LAST, id
LIMIT 20;
```

::: izoh
`due_date AS muddat` :: Ustunni natijada boshqa nom bilan ko‘rsatadi.
`WHERE status <> 'done' AND priority = 1` :: Bajarilmagan **va** shoshilinch vazifalar. `<>` — “teng emas”.
`ORDER BY due_date NULLS LAST, id` :: Muddati yaqinlari oldinda, muddatsizlari oxirida. Muddat bir xil bo‘lsa, `id` bo‘yicha.
`LIMIT 20` :: Birinchi 20 tasi.
:::

**`ORDER BY` yozilmasa, tartib kafolatlanmaydi**: bugun bir xil, ertaga boshqacha kelishi mumkin.

**Kodda `SELECT *` yozmang.** Yulduzcha hamma ustunni oladi: keraksiz katta matn va parol xeshi ham ketadi. U faqat qo‘lda ko‘rish uchun.

**Tipik xato:** sahifalashda `ORDER BY due_date` ning o‘zi. Muddati bir xil vazifalar ikki sahifada takrorlanadi yoki tushib qoladi. Oxiriga doim takrorlanmas ustun qo‘shing: `ORDER BY due_date, id`.
:::

`WHERE` da ishlatiladigan belgilar:

| Yozuv | Misol | Ma’nosi |
|---|---|---|

`WHERE` da ishlatiladigan operatorlar:

| Operator | Misol | Izoh |
|---|---|---|
| `=`, `<>`, `<`, `>=` | `priority <= 2` | Teng, teng emas, kichik, katta yoki teng |
| `AND`, `OR`, `NOT` | `a AND (b OR c)` | Va, yoki, emas. `AND` birinchi bajariladi, shuning uchun qavs qo‘ying |
| `IN (…)` | `status IN ('todo', 'in_progress')` | Ro‘yxatdagilardan biri |
| `BETWEEN a AND b` | `due_date BETWEEN '2026-12-01' AND '2026-12-31'` | Oraliqda, ikkala chegarasi ham kiradi |
| `LIKE`, `ILIKE` | `title ILIKE '%hisobot%'` | Ichida shu matn bor. `%` — istalgan matn; `ILIKE` katta-kichik harfga qaramaydi |
| `IS NULL`, `IS NOT NULL` | `assignee_id IS NULL` | Bo‘sh yoki bo‘sh emas. `= NULL` **ishlamaydi** |
| `IS DISTINCT FROM` | `city IS DISTINCT FROM 'Toshkent'` | “Teng emas”, bo‘shlarini ham hisobga oladi |

**Bo‘sh qiymatlar tartibi.** `ASC` (o‘sish) da `NULL` lar oxirida, `DESC` (kamayish) da boshida turadi. Boshqacha kerak bo‘lsa, `NULLS LAST` yoki `NULLS FIRST` deb yozing.

**Sahifalash.** `LIMIT 20 OFFSET 40` — 40 tasini o‘tkazib, keyingi 20 tasini berish. Katta ro‘yxatda sekin: baza o‘tkazib yuboriladiganlarni ham o‘qib chiqadi. Tezroq usuli 3- va 4-boblarda. `SELECT DISTINCT` takrorlarni olib tashlaydi.

## `NULL` va uch qiymatli mantiq

**Bu nima.** `NULL` — “qiymat yo‘q” yoki “noma’lum”. U nol ham, bo‘sh matn ham emas. Muammosi shu: noma’lum narsani solishtirsangiz, javob ham **noma’lum** chiqadi — “ha” ham, “yo‘q” ham emas. Shuning uchun SQL’da mantiq uch xil:

| `a` | `b` | `a AND b` | `a OR b` | `NOT a` |
|---|---|---|---|---|
| true | NULL | NULL | true | false |
| false | NULL | false | NULL | true |
| NULL | NULL | NULL | NULL | NULL |

`WHERE` faqat “ha” (`true`) bo‘lgan qatorlarni o‘tkazadi. “Noma’lum” bo‘lgani ham tushib qoladi. Shundan uchta tuzoq chiqadi:

```sql
SELECT * FROM users WHERE city = NULL;            -- 0 qator: NULL = NULL → NULL
SELECT * FROM users WHERE city <> 'Toshkent';      -- shahri NULL bo‘lganlar ham chiqmaydi!
SELECT * FROM tasks WHERE assignee_id NOT IN (SELECT id FROM users WHERE city = 'Toshkent' UNION SELECT NULL);
-- 0 qator: x NOT IN (1, NULL) → x <> 1 AND x <> NULL → … AND NULL → hech qachon true emas
```

::: izoh
`WHERE city = NULL` :: “Noma’lumga teng” — javob doim noma’lum, hech kim chiqmaydi. To‘g‘risi: `city IS NULL`.
`WHERE city <> 'Toshkent'` :: Shahri yozilmaganlar ham tushib qoladi. To‘g‘risi: `city IS DISTINCT FROM 'Toshkent'`.
`NOT IN (SELECT id…` :: Ro‘yxatda bitta `NULL` bo‘lsa ham, natija butunlay bo‘sh chiqadi. O‘rniga `NOT EXISTS` (3-bob).
:::

::: api COALESCE(a, b, …) · NULLIF(a, b) ¦ PostgreSQL
`COALESCE` — birinchi bo‘sh bo‘lmagan qiymatni oladi: “bo‘lmasa, buni qo‘y”. `NULLIF(a, b)` — ikkisi teng bo‘lsa, bo‘sh qiymat qaytaradi; ko‘pincha nolga bo‘lib qo‘ymaslik uchun.

```sql
SELECT title,
       COALESCE(estimate, 0)                AS soat,          -- NULL → 0
       COALESCE(u.name, 'Biriktirilmagan')  AS ijrochi,
       done_count / NULLIF(total_count, 0)  AS ulush          -- nolga bo‘lish o‘rniga NULL
FROM …
```

**Qachon:** hisobotda bo‘sh joy o‘rniga tushunarli yozuv chiqarish. `SUM` hech narsa topmasa `NULL` qaytaradi, shuning uchun `COALESCE(SUM(x), 0)`.

**Tipik xato:** bo‘sh bo‘lmasligi kerak ustunni `COALESCE` bilan yashirish. Yaxshisi, jadvalda `NOT NULL` qiling.
:::

## O‘zgartirish va o‘chirish

::: api UPDATE jadval SET ustun = ifoda, … WHERE shart [RETURNING …] ¦ PostgreSQL
Shartga mos qatorlarni o‘zgartiradi. Eski qiymatdan foydalansa bo‘ladi: `version = version + 1`. PostgreSQL 18 dan `RETURNING` eskisini ham (`old.status`), yangisini ham (`new.status`) beradi.

```sql
UPDATE tasks
SET status = 'done', version = version + 1
WHERE id = 2 AND version = 3          -- optimistic locking (5-bob)
RETURNING id, old.status AS edi, new.status AS boldi, version;
--  id | edi         | boldi | version
--   2 | in_progress | done  |       4
```

**Natija `UPDATE 0` bo‘lsa** — bu xato emas: shartga mos qator topilmadi. Bu yerda “versiya eskirgan, boshqa odam o‘zgartirib bo‘lgan” degani (5-bob).

**Tipik xato:** `WHERE` ni unutish — **hamma qator** o‘zgaradi. Qo‘lda ishlaganda avval `BEGIN;` yozing, natijani ko‘ring, keyin `COMMIT` (saqlash) yoki `ROLLBACK` (bekor qilish).
:::

::: api DELETE FROM jadval WHERE shart [RETURNING …] ¦ PostgreSQL
Shartga mos qatorlarni o‘chiradi. Boshqa jadval shu qatorga bog‘langan bo‘lsa, baza o‘chirishga ruxsat bermaydi (yoki `ON DELETE CASCADE` yozilgan bo‘lsa, ularni ham o‘chiradi, 2-bob).

```sql
DELETE FROM tasks
WHERE project_id = 2 AND status = 'done'
RETURNING id, title;
```

**Qachon:** haqiqatan yo‘q qilish kerak bo‘lsa. Ko‘p ilovada qator o‘chirilmaydi, faqat “arxivlangan” deb belgilanadi (`archived_at`) — **soft delete**. Butun jadvalni bo‘shatish — `TRUNCATE`.

**Tipik xato:** `WHERE` siz `DELETE`. O‘chirishdan oldin o‘sha shart bilan `SELECT count(*)` qiling: nechta qator ketishini ko‘rasiz.
:::

## Agregatlar va `GROUP BY`

**Agregat** — ko‘p qatordan bitta son chiqaradigan funksiya: soni, yig‘indisi, o‘rtachasi. `GROUP BY` qatorlarni guruhlarga ajratadi, shunda son **har guruh uchun** alohida chiqadi: “har odamda nechta vazifa bor?”

::: api count() · sum() · avg() · min() · max() [FILTER (WHERE …)] ¦ PostgreSQL
- `count(*)` — nechta qator; `count(ustun)` — shu ustuni bo‘sh bo‘lmaganlar soni; `count(DISTINCT ustun)` — nechta har xil qiymat.
- `sum`, `avg`, `min`, `max` — yig‘indi, o‘rtacha, eng kichik, eng katta. Bo‘sh qiymatlar hisobga olinmaydi.
- `FILTER (WHERE …)` — faqat shu shartga moslarini sanash.

```sql
SELECT count(*)                                   AS jami,
       count(assignee_id)                         AS biriktirilgan,
       count(*) FILTER (WHERE status = 'done')    AS bajarilgan,
       round(avg(estimate), 1)                    AS ortacha_soat,
       COALESCE(sum(estimate), 0)                 AS jami_soat
FROM tasks;
--  jami | biriktirilgan | bajarilgan | ortacha_soat | jami_soat
--     9 |             6 |          3 |          3.6 |      29.0
```

**Tipik xato:** `avg` ni o‘ylamay ko‘rsatish. Bahosi yozilmagan vazifalar o‘rtachaga **kirmagan**, buni hisobotda aytib qo‘ying.
:::

::: api GROUP BY ustunlar · HAVING shart ¦ PostgreSQL
`GROUP BY` — bir xil qiymatli qatorlarni bitta guruhga yig‘adi. `WHERE` guruhlashdan **oldin** qatorlarni tanlaydi, `HAVING` esa **keyin** guruhlarni: “2 tadan ko‘p vazifasi borlar”.

```sql
SELECT assignee_id, count(*) AS ochiq
FROM tasks
WHERE status <> 'done'            -- 1) qatorlar: faqat ochiqlari
GROUP BY assignee_id              -- 2) ijrochi bo‘yicha guruhlar
HAVING count(*) >= 2              -- 3) guruhlar: 2 tadan ko‘p ochiq ishi borlar
ORDER BY ochiq DESC;
```

**Tipik xato:** `column "tasks.title" must appear in the GROUP BY clause…` degan xabar. Guruhda bir nechta sarlavha bor, baza qaysi birini ko‘rsatishni bilmaydi. Yo uni `GROUP BY` ga qo‘shing, yo bitta qiymatga aylantiring: `string_agg(title, ', ')` — hammasini vergul bilan ulaydi.
:::

Asosiy kalit bo‘yicha guruhlasangiz (`GROUP BY p.id`), o‘sha jadvalning boshqa ustunlarini ham yozsa bo‘ladi: bitta `id` ga bitta nom to‘g‘ri keladi.

## So‘rov qaysi tartibda bajariladi

So‘rov `SELECT` dan boshlab yoziladi, lekin baza uni boshqa tartibda bajaradi: avval jadval, keyin tanlash, guruhlash, oxirida ko‘rsatish. Buni bilsangiz, ko‘p xato tushunarli bo‘ladi: masalan, `SELECT` da berilgan nom nega `WHERE` da ishlamaydi.

::: sim sql-tartib | So‘rovni o‘zgartiring va har bosqichda qaysi qatorlar qolganini kuzating.
:::

```sql
SELECT assignee_id, count(*) AS n FROM tasks WHERE n > 1 GROUP BY assignee_id;
-- ERROR: column "n" does not exist — WHERE (2-qadam) SELECT’dan (5-qadam) oldin
SELECT assignee_id, count(*) AS n FROM tasks GROUP BY assignee_id HAVING count(*) > 1 ORDER BY n DESC;
-- ✓ HAVING agregatni qayta yozadi, ORDER BY esa taxallusni ko‘radi
```

::: izoh
`WHERE n > 1` :: Xato: `n` nomi `SELECT` da paydo bo‘ladi, `WHERE` esa undan oldin bajariladi.
`HAVING count(*) > 1 ORDER BY n DESC` :: To‘g‘ri: `HAVING` da funksiya qayta yoziladi, `ORDER BY` esa eng oxirida, `n` ni biladi.
:::

## `JOIN`: jadvallarni bog‘lash

**Bu nima.** Vazifada faqat `assignee_id = 3` yozilgan, ism esa `users` jadvalida. `JOIN` ikki jadvalni shu raqam bo‘yicha birlashtirib, vazifa va ismni yonma-yon chiqaradi. Asosiysi ikkita:

- **`INNER JOIN`** (yoki shunchaki `JOIN`) — faqat jufti topilganlar. Hech kimga berilmagan vazifa **chiqmaydi**.
- **`LEFT JOIN`** — chapdagi jadvaldan **hammasi**. Jufti yo‘q bo‘lsa, ism o‘rni bo‘sh (`NULL`).

::: sim join | To‘rt turi: kim natijadan tushib qoladi, qayerda bo‘sh joy chiqadi.
:::

```sql
-- Har vazifa va ijrochisi; ijrochisizlar ham ko‘rinsin
SELECT t.id, t.title, u.name AS ijrochi
FROM tasks t
LEFT JOIN users u ON u.id = t.assignee_id
ORDER BY t.id;
```

::: izoh
`FROM tasks t` :: `tasks` ga qisqa nom beramiz: `t`.
`LEFT JOIN users u ON u.id = t.assignee_id` :: Har vazifaga egasini topadi. Egasi bo‘lmasa ham vazifa qoladi.
`u.name AS ijrochi` :: Ism `users` jadvalidan olinadi.
:::

Qisqa nomlarni doim yozing: `id` ikkala jadvalda ham bor, baza qaysi biri ekanini bilmay xato beradi (`column reference "id" is ambiguous`).

::: warn Diqqat
**`LEFT JOIN` dan keyin `WHERE` yozganda ehtiyot bo‘ling.** `… WHERE u.city = 'Toshkent'` egasi yo‘q vazifalarni tashlab yuboradi, chunki ularda shahar bo‘sh. Natijada `LEFT JOIN` oddiy `JOIN` ga aylanib qoladi. Shartni `ON` ichiga yozing: `LEFT JOIN users u ON u.id = t.assignee_id AND u.city = 'Toshkent'`. Sanashda ham `count(*)` emas, `count(t.id)`: aks holda vazifasi yo‘q odamda 1 chiqadi.
:::

Boshqa turlari va ko‘p jadvalni birlashtirish 3-bobda.

## Ifodalar: `CASE`, matn va sana

::: api CASE WHEN shart THEN qiymat … ELSE qiymat END ¦ PostgreSQL
SQL’dagi “agar … bo‘lsa”. Shartlarni tartib bilan tekshiradi va birinchi to‘g‘ri kelganining qiymatini beradi. Hech biri to‘g‘ri kelmasa — `ELSE`.

```sql
SELECT title,
       CASE
         WHEN due_date IS NULL           THEN 'muddatsiz'
         WHEN due_date < current_date    THEN 'kechikkan'
         WHEN due_date < current_date + 7 THEN 'shu hafta'
         ELSE 'keyinroq'
       END AS holat
FROM tasks
WHERE status <> 'done'
ORDER BY CASE priority WHEN 1 THEN 0 ELSE 1 END, due_date;   -- avval shoshilinchlar
```

**Tipik xato:** shartlar tartibi. “Shu hafta” birinchi tursa, kechikkanlar ham unga tushib qoladi: ularning muddati ham bir haftadan yaqin.
:::

Ko‘p kerak bo‘ladigan funksiyalar:

| Nima kerak | Funksiya | Izoh |
|---|---|---|
| Matnlarni ulash | `first_name \|\| ' ' \|\| last_name`, `concat_ws(' ', a, b)` | `\|\|` da bittasi bo‘sh bo‘lsa, hammasi bo‘sh chiqadi; `concat_ws` da yo‘q |
| Kichik yoki katta harf | `lower(email)`, `upper(code)` | Solishtirishda ikkala tomonni ham `lower` qiling |
| Uzunligi, bir qismi | `length(title)`, `left(title, 20)`, `trim(x)` | `trim` chetdagi bo‘shliqlarni oladi |
| Hozirgi vaqt | `now()` | Bitta tranzaksiya ichida o‘zgarmaydi; `clock_timestamp()` — aynan shu payt |
| Sana hisobi | `due_date + 7`, `now() - interval '30 days'` | Sanaga son qo‘shilsa — kunlar |
| Kun, oy, hafta | `extract(isodow FROM d)`, `date_part('month', d)` | Hafta kuni: 1 — dushanba |
| Hafta yoki oy boshi | `date_trunc('week', created_at)` | Haftalik hisobot uchun |
| Ko‘rinishi | `to_char(d, 'DD.MM.YYYY')` | Buni odatda sayt qiladi |

::: api date_trunc(birlik, vaqt) ¦ PostgreSQL
Vaqtni kun, hafta yoki oy **boshiga** tushiradi: 17-dekabr 14:35 → 1-dekabr 00:00 (`'month'`). Shunda bir oydagi hamma yozuv bitta guruhga tushadi.

```sql
SELECT date_trunc('week', created_at)::date AS hafta, count(*) AS yangi
FROM tasks
GROUP BY 1                      -- 1 — SELECT’dagi birinchi ifoda
ORDER BY 1;
```

**Tipik xatolar:** 1) `WHERE date_trunc('day', created_at) = '2026-12-01'` sekin ishlaydi, oraliq yozing: `created_at >= '2026-12-01' AND created_at < '2026-12-02'`. 2) Vaqt mintaqasi: server UTC’da bo‘lsa, “kun” Toshkentdan 5 soatga siljiydi. Aniq yozing: `date_trunc('day', created_at, 'Asia/Tashkent')`.
:::

## Node.js’dan SQL: node-postgres

Dastur bazaga maxsus kutubxona (**drayver**) orqali murojaat qiladi. Eng ko‘p ishlatiladigani — **node-postgres** (`pg`).

::: api pool.query(text, values) ¦ pg (node-postgres)
So‘rovni bazaga yuborib, natijasini kutadi. `$1`, `$2` — qiymatlar o‘rni: ular so‘rov matnidan **alohida** ketadi va hech qachon buyruq sifatida bajarilmaydi.

```js
import pg from 'pg'
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 })

export async function findTasks(projectId, status) {
  const { rows } = await pool.query(
    'SELECT id, title, status FROM tasks WHERE project_id = $1 AND status = $2 ORDER BY id',
    [projectId, status],
  )
  return rows                      // [{ id: 1, title: 'Login ekrani', status: 'done' }, …]
}
```

::: izoh
`new pg.Pool({ connectionString:…` :: 10 tagacha tayyor ulanish saqlaydigan “hovuz” (**pool**). Har so‘rovda yangi ulanish ochish sekin bo‘lardi.
`WHERE project_id = $1 AND status = $2` :: `$1` o‘rniga birinchi, `$2` o‘rniga ikkinchi qiymat qo‘yiladi.
`[projectId, status]` :: Shu qiymatlar, tartib bilan.
`const { rows } = await pool.query(` :: Javobdan faqat qatorlar olinadi, u oddiy obyektlar ro‘yxati.
:::

**Xato bo‘lsa** `err.code` da raqami keladi: `23505` — takror qiymat. Bir necha so‘rovni bitta tranzaksiyada bajarish 5-bobda.

**Tipik xatolar:** 1) qiymatni matnga qo‘shib yuborish: `` `… WHERE status = '${status}'` `` — hujumchi u yerga o‘z buyrug‘ini yozadi (SQL injection). 2) `bigint` va `numeric` JavaScript’ga **matn** bo‘lib keladi (`'42'`), chunki aniqligi yo‘qolmasligi kerak. Son kerak bo‘lsa, `::int` qo‘shing.
:::

Bazaning manzili bitta qatorda yoziladi: `postgres://foydalanuvchi:parol@host:5432/baza?sslmode=require`. Ichida parol bor, shuning uchun u `.env` da turadi, git’ga va jurnalga tushmaydi (2-tom, 10-bob).

::: rare
- **`COPY … FROM/TO`** — katta hajmni tez yuklash va eksport (CSV, binary; PG 19 da JSON). Klient tomonda — psql’dagi `\copy`. [Hujjat](https://www.postgresql.org/docs/current/sql-copy.html)
- **`generate_series(1, 100000)`** — test ma’lumoti yaratish: `INSERT INTO t SELECT g, 'x' || g FROM generate_series(1, 100000) g`. [Hujjat](https://www.postgresql.org/docs/current/functions-srf.html)
- **`VALUES (…), (…)`** jadval sifatida — `SELECT * FROM (VALUES (1, 'a'), (2, 'b')) AS v(id, name)`.
- **`UNION`, `INTERSECT`, `EXCEPT`** — natijalarni to‘plam sifatida birlashtirish (3-bob). [Hujjat](https://www.postgresql.org/docs/current/queries-union.html)
- **psql `\watch 2`** — so‘rovni har 2 soniyada takrorlash (masalan, navbat uzunligini kuzatish); **`\gset`** — natijani psql o‘zgaruvchisiga.
- **`TABLE tasks;`** — `SELECT * FROM tasks` ning qisqa yozuvi.
:::

## Muqobillar

| Baza | Yaxshi tomoni | Kamchiligi | Qachon |
|---|---|---|---|
| **PostgreSQL** | Turlar va imkoniyatlar ko‘p, ishonchli, JSON va qidiruv ham bor | Juda ko‘p ulanishda yordamchi dastur kerak | Ko‘p ilovalar uchun birinchi tanlov |
| **MySQL / MariaDB** | Juda keng tarqalgan, hosting oson | Imkoniyatlari biroz kamroq | WordPress va PHP saytlar |
| **SQLite** | Bitta fayl, server kerak emas | Bir vaqtda faqat bittasi yozadi | Mobil ilova, test, kichik sayt |
| **MongoDB** | Erkin tuzilishdagi hujjatlar | Bog‘lanishlar qiyinroq | Ma’lumot haqiqatan hujjat ko‘rinishida bo‘lsa |
| **Tayyor xizmat** (Neon, Supabase, AWS RDS, Cloud SQL) | Zaxira va yangilash ularning ishi | Pullik | Haqiqiy loyihada ko‘pincha eng qulayi |

## Tipik xatolar

1. **`= NULL`** o‘rniga `IS NULL` kerak; `<>` ham bo‘shlarni tashlab yuboradi.
2. **`ORDER BY` siz tartibga ishonish.**
3. **`WHERE` siz `UPDATE` yoki `DELETE`.**
4. **Pul uchun kasr tur** (`real`) — tiyinlar adashadi.
5. **Voqea vaqti uchun `timestamp`** — mintaqa yo‘qoladi.
6. **`LEFT JOIN` da `count(*)`** — jufti yo‘qlar ham 1 deb sanaladi.
7. **`LEFT JOIN` dan keyin o‘ng jadvalga `WHERE`.**
8. **`WHERE` da `sum()` yoki `SELECT` dagi nom** — tartibni eslang.
9. **Kodda `SELECT *`** — parol xeshi javobga tushib qolishi mumkin.
10. **Qiymatni SQL matniga qo‘shish** — doim `$1`.

## Xavfsizlik

- **Faqat parametrli so‘rovlar** (`$1`). Jadval yoki ustun nomini parametr qilib bo‘lmaydi, uni tayyor ro‘yxatdan oling: `const SORT = { due: 'due_date', created: 'created_at' }`.
- **Dastur admin emas.** U `postgres` foydalanuvchisi bilan emas, faqat o‘z jadvallariga ruxsati bor foydalanuvchi bilan ulansin (2-bob).
- **Bazani internetga ochmang.** `5432` port faqat ichki tarmoqda yoki `127.0.0.1` da.
- **Xato matnini foydalanuvchiga ko‘rsatmang** — unda jadval va ustun nomlari bor. Tafsilot jurnalga yoziladi.
- **Email va telefonni** keraksiz joyda so‘ramang va jurnalga yozmang.

::: new PostgreSQL 18–19
- **PG 19 (2026-noyabr):** “bor bo‘lsa olib ber, yo‘q bo‘lsa yarat” bitta so‘rovda — `ON CONFLICT DO SELECT` (3-bob); `COPY … (FORMAT json)`; `REPACK` — jadvalni siqish (5-bob).
- **PG 18 (2025-sentabr):** `uuidv7()`; `RETURNING old.*, new.*`; o‘qish tezlashdi; `md5` parollar eskirgan, SCRAM ishlating.
:::

## Mashqlar

Mashqlardagi jadvallar (har mashq o‘z nusxasida): `users` (4 ta), `projects` (4 ta, bittasi vazifasiz), `tasks` (9 ta). O‘qish oson bo‘lsin deb `id` lar kichik butun sonlar; haqiqiy sxemada — `bigint identity` yoki `uuidv7` (2-bob). “Bugun” — **2026-12-01** deb olinadi (natija har kuni o‘zgarmasin).

:::: ex oson | Ochiq vazifalar
Bajarilmagan (`status` `done` emas) vazifalarning `id`, `title`, `priority` ustunlarini chiqaring: avval eng shoshilinchlari (`priority` kichikroq), bir xil bo‘lsa — `id` bo‘yicha.
::: ans
```sql
SELECT id, title, priority
FROM tasks
WHERE status <> 'done'
ORDER BY priority, id;
```
Ikkinchi tartib ustuni (`id`) natijani **barqaror** qiladi — usiz bir xil `priority` dagilar har safar boshqa tartibda kelishi mumkin.
:::
::::

:::: ex oson | Toshkentdan bo‘lmaganlar
Shahri `Toshkent` bo‘lmagan foydalanuvchilarning ismlarini (`name`) alifbo tartibida chiqaring. Shahri noma’lum (`NULL`) foydalanuvchi ham ro‘yxatda bo‘lishi kerak — u Toshkentdan ekani ma’lum emas.
::: ans
```sql
SELECT name FROM users
WHERE city IS DISTINCT FROM 'Toshkent'
ORDER BY name;
```
`city <> 'Toshkent'` Bobur’ni (shahri `NULL`) tashlab yuboradi: `NULL <> 'Toshkent'` → `NULL` → `WHERE` o‘tkazmaydi. Muqobil: `WHERE city <> 'Toshkent' OR city IS NULL`.
:::
::::

:::: ex oson | Yangi vazifa va standart qiymatlar
2-loyihaga (`project_id = 2`) `id = 10`, sarlavhasi `Analitika ulash` bo‘lgan vazifa qo‘shing — `status` va `priority` ni yozmang, ular standart qiymatni olsin. Bitta so‘rovda qo‘shilgan qatorning `id`, `title`, `status`, `priority` ustunlarini qaytaring.
::: ans
```sql
INSERT INTO tasks (id, project_id, title)
VALUES (10, 2, 'Analitika ulash')
RETURNING id, title, status, priority;
-- 10 | Analitika ulash | todo | 2
```
:::
::::

:::: ex o‘rta | Loyihalar bo‘yicha hisobot
Har loyiha uchun: `name`, jami vazifalar (`jami`), bajarilganlar (`bajarilgan`) va baholangan soatlar yig‘indisi (`soat`, bahosi yo‘q vazifalar hisobga kirmaydi; yig‘indi bo‘lmasa — `0`). Loyiha nomi bo‘yicha tartiblang.
::: ans
```sql
SELECT p.name,
       count(t.id)                                 AS jami,
       count(t.id) FILTER (WHERE t.status = 'done') AS bajarilgan,
       COALESCE(sum(t.estimate), 0)                AS soat
FROM projects p
LEFT JOIN tasks t ON t.project_id = p.id
GROUP BY p.id, p.name
ORDER BY p.name;
```
`LEFT JOIN` — vazifasi yo‘q loyiha ham `0` bilan chiqsin; `count(t.id)` — `count(*)` bo‘lsa vazifasiz loyiha `1` ko‘rsatardi.
:::
::::

:::: ex o‘rta | Band ijrochilar
Kamida 2 ta ochiq (`done` bo‘lmagan) vazifasi bor foydalanuvchilarni toping: `name` va ochiq vazifalar soni (`ochiq`), soni bo‘yicha kamayish, keyin ism bo‘yicha.
::: ans
```sql
SELECT u.name, count(*) AS ochiq
FROM tasks t
JOIN users u ON u.id = t.assignee_id
WHERE t.status <> 'done'
GROUP BY u.id, u.name
HAVING count(*) >= 2
ORDER BY ochiq DESC, u.name;
```
Qatorlar `WHERE` da (ochiqlari), guruhlar `HAVING` da (2 tadan ko‘p) filtrlanadi.
:::
::::

:::: ex o‘rta | Hamma foydalanuvchi va ish yuki
Har foydalanuvchi uchun `name` va unga biriktirilgan ochiq vazifalar soni (`ochiq`). Ochiq vazifasi **yo‘q** foydalanuvchi ham `0` bilan chiqsin. Ism bo‘yicha tartiblang.
::: ans
```sql
SELECT u.name, count(t.id) AS ochiq
FROM users u
LEFT JOIN tasks t ON t.assignee_id = u.id AND t.status <> 'done'
GROUP BY u.id, u.name
ORDER BY u.name;
```
Status sharti `ON` ichida: `WHERE t.status <> 'done'` yozilsa, vazifasiz foydalanuvchilar (`t.status` — `NULL`) yo‘qolardi. `count(t.id)` — jufti yo‘qlar uchun `0`.
:::
::::

:::: ex o‘rta | Kechikkanlarni ko‘tarish
Muddati o‘tgan (`due_date` 2026-12-01 dan oldin) va hali bajarilmagan vazifalarning `priority` sini `1` ga o‘zgartiring. Bitta so‘rovda o‘zgargan qatorlarning `id`, eski ustuvorligi (`edi`) va yangisini (`boldi`) qaytaring, `id` bo‘yicha. (PG 18+ dagi `old`/`new` dan foydalaning.)
::: ans
```sql
UPDATE tasks
SET priority = 1
WHERE due_date < date '2026-12-01' AND status <> 'done'
RETURNING id, old.priority AS edi, new.priority AS boldi;
```
`RETURNING` tartibni kafolatlamaydi; tartib kerak bo‘lsa — CTE: `WITH u AS (UPDATE … RETURNING …) SELECT * FROM u ORDER BY id` (3-bob). Bu mashqda ham shunday yozish mumkin.
:::
::::

:::: ex o‘rta | Ikkinchi sahifa
Vazifalar ro‘yxati muddati bo‘yicha (eng yaqini birinchi, muddatsizlar oxirida), muddat bir xil bo‘lsa `id` bo‘yicha. Sahifada 3 ta. **2-sahifani** chiqaring: `id`, `title`, `due_date`.
::: ans
```sql
SELECT id, title, due_date
FROM tasks
ORDER BY due_date NULLS LAST, id
LIMIT 3 OFFSET 3;
```
`OFFSET = (sahifa − 1) × hajm`. `NULLS LAST` `ASC` da standart, lekin aniq yozilsa niyat ko‘rinadi.
:::
::::

:::: ex o‘rta | Bajarilganlarni tozalash
2-loyihaning bajarilgan vazifalarini o‘chiring va o‘chirilganlarning `id` va `title` ini qaytaring. Boshqa loyihalardagi bajarilganlar qolishi kerak.
::: ans
```sql
DELETE FROM tasks
WHERE project_id = 2 AND status = 'done'
RETURNING id, title;
```
:::
::::

:::: ex qiyin | Muddatlar bo‘yicha toifalar
Bajarilmagan vazifalarni 2026-12-01 holatiga ko‘ra toifalang: `kechikkan` (muddati undan oldin), `shu hafta` (shu kundan 7 kun ichida, ya’ni `< 2026-12-08`), `keyinroq`, `muddatsiz`. Har toifa nomi (`toifa`) va vazifalar soni (`soni`) ni chiqaring, soni bo‘yicha kamayish, keyin toifa nomi bo‘yicha.
::: ans
```sql
SELECT CASE
         WHEN due_date IS NULL                   THEN 'muddatsiz'
         WHEN due_date < date '2026-12-01'       THEN 'kechikkan'
         WHEN due_date < date '2026-12-01' + 7   THEN 'shu hafta'
         ELSE 'keyinroq'
       END AS toifa,
       count(*) AS soni
FROM tasks
WHERE status <> 'done'
GROUP BY toifa
ORDER BY soni DESC, toifa;
```
PostgreSQL `GROUP BY` da `SELECT` taxallusiga ruxsat beradi (standart SQL’da — `GROUP BY 1` yoki ifodani qayta yozish). `CASE` dagi shartlar tartibi muhim: `IS NULL` birinchi.
:::
::::

:::: ex qiyin | Xavfsiz repository: findTasks
Vazifalarni filtrlab qaytaradigan `findTasks({ status, assigneeId, limit = 20 })` ni JavaScript’da yozing. `db.query(text, values)` tayyor, u node-postgres kabi ishlaydi.

- Qaytadigan ustunlar: `id`, `title`, `status`, `assignee_id`, tartib — `id` bo‘yicha.
- Filtr berilmasa, uning sharti ham qo‘shilmaydi.
- Qiymatlar SQL matniga qo‘shilmasin, faqat `$1, $2, …` orqali borsin: aks holda bazani buzib kirish mumkin (SQL injection).
- `limit` 1 dan 100 gacha bo‘lsin, chiqib ketsa, chegaraga keltiring.
::: ans
```js
async function findTasks({ status, assigneeId, limit = 20 } = {}) {
  const where = []
  const values = []
  if (status !== undefined) { values.push(status); where.push(`status = $${values.length}`) }
  if (assigneeId !== undefined) { values.push(assigneeId); where.push(`assignee_id = $${values.length}`) }
  values.push(Math.min(100, Math.max(1, Number(limit) || 1)))   // 0, NaN → 1
  const sql = `SELECT id, title, status, assignee_id FROM tasks
    ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
    ORDER BY id LIMIT $${values.length}`
  const { rows } = await db.query(sql, values)
  return rows
}
```
SQL matniga faqat **bizning** bo‘laklarimiz (`status = $1`) qo‘shiladi, foydalanuvchi qiymati — `values` da. `"todo' OR 1=1 --"` kabi kiritma oddiy satr sifatida solishtiriladi va hech narsa topmaydi.
:::
::::

:::: ex o‘rta | Nega xato?
Quyidagi so‘rov `ERROR: column "n" does not exist` beradi. Sababini mantiqiy bajarilish tartibi bilan tushuntiring va ikki xil to‘g‘ri variant yozing.

```sql
SELECT assignee_id, count(*) AS n FROM tasks WHERE n > 1 GROUP BY assignee_id;
```
::: ans
`WHERE` (2-qadam) `GROUP BY` va `SELECT` dan (3- va 5-qadamlar) oldin bajariladi: bu paytda na guruhlar, na `n` taxallusi bor. Bundan tashqari, `WHERE` qatorlarni filtrlaydi, agregat esa guruhga tegishli.

1) `HAVING`: `SELECT assignee_id, count(*) AS n FROM tasks GROUP BY assignee_id HAVING count(*) > 1;`
2) Ichki so‘rov: `SELECT * FROM (SELECT assignee_id, count(*) AS n FROM tasks GROUP BY assignee_id) s WHERE n > 1;`
:::
::::

:::: ex qiyin | Pul, float va numeric
Onlayn do‘kon narxlarni `double precision` ustunda saqlaydi. Savatda 0.10 va 0.20 so‘mlik ikki mahsulot; kod `SELECT sum(price) = 0.30 FROM cart` bilan “chegirma kerakmi” deb tekshiradi. Natija nima bo‘ladi va nega? Sxemani qanday tuzatasiz va mavjud ma’lumotni qanday ko‘chirasiz?
::: ans
`0.1 + 0.2` ikkilik kasrda aniq ifodalanmaydi: yig‘indi `0.30000000000000004`, solishtirish **`false`**. Bunday xatolar hisobot yig‘indilarida tiyin farqlariga olib keladi.

Tuzatish: `ALTER TABLE cart ALTER COLUMN price TYPE numeric(12,2) USING round(price::numeric, 2);` — `numeric` o‘nlik kasrni aniq saqlaydi (`0.1 + 0.2 = 0.3` → `true`). Katta jadvalda bu buyruq jadvalni qayta yozadi va qulflaydi — 6-bobdagi bosqichma-bosqich migratsiya bilan (yangi ustun, to‘ldirish, almashtirish). Muqobil — summani eng kichik birlikda butun son sifatida saqlash (`bigint` tiyinlar).
:::
::::

::: q
1. Relyatsion modelda qator qanday aniqlanadi va jadvallar qanday bog‘lanadi?
   = Qatorni **asosiy kalit** (primary key) aniqlaydi: noyob va `NULL` bo‘lmaydi. Jadvaldagi joyi yoki tartib raqami hech narsani anglatmaydi. Jadvallar qiymat orqali bog‘lanadi: `tasks.project_id` loyihaning `id` sini saqlaydi, **foreign key** esa bunday loyiha haqiqatan borligini kafolatlaydi.
2. `timestamp` va `timestamptz` farqi nima; hodisa vaqti uchun qaysi biri va nega?
   = `timestamp` soat mintaqasiz “devordagi soat”ni saqlaydi: `2026-03-01 09:00` — qayerda ekani noma’lum. `timestamptz` aniq **lahzani** saqlaydi (ichkarida UTC, ko‘rsatishda sessiya mintaqasiga o‘giriladi). Hodisa vaqti uchun doim `timestamptz`: server boshqa mintaqaga ko‘chsa ham xato bo‘lmaydi. `timestamp` — “har kuni 09:00 da” kabi mahalliy soat uchun.
3. Uch qiymatli mantiq nima; `WHERE` `NULL` natijali qatorni nima qiladi? `NOT IN` tuzog‘ini tushuntiring.
   = SQL’da shart `true`, `false` yoki **`unknown`** bo‘ladi: `NULL` bilan har qanday solishtirish — `unknown`. `WHERE` faqat `true` qatorlarni qoldiradi, `unknown` ham tushib qoladi. `id NOT IN (1, 2, NULL)` — hech qachon `true` emas, natija bo‘sh. Shuning uchun `NOT EXISTS`, bo‘shni tekshirishda esa `IS NULL`.
4. `count(*)`, `count(ustun)` va `count(DISTINCT ustun)` farqi.
   = `count(*)` — hamma qator. `count(ustun)` — shu ustuni `NULL` bo‘lmagan qatorlar. `count(DISTINCT ustun)` — nechta **turli** qiymat. `LEFT JOIN` da bu muhim: vazifasi yo‘q loyihada `count(*)` 1 beradi, `count(t.id)` — to‘g‘ri 0.
5. `WHERE` va `HAVING` farqi; nega `WHERE` da agregat yozib bo‘lmaydi?
   = `WHERE` qatorlarni **guruhlashdan oldin**, `HAVING` tayyor guruhlarni **keyin** saralaydi. `WHERE` paytida guruhlar hali yo‘q, shuning uchun `WHERE count(*) > 5` ma’nosiz — `HAVING count(*) > 5`. Agregatga bog‘liq bo‘lmagan shartni `WHERE` da yozing: kamroq qator guruhlanadi. [Bosqichma-bosqich ko‘ring](#lab-sql-tartib)
6. `SELECT` ning mantiqiy bajarilish tartibini ayting.
   = `FROM` / `JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` (window funksiyalar ham shu yerda) → `DISTINCT` → `ORDER BY` → `LIMIT`. Shu sababli `SELECT` dagi taxallusni `WHERE` da ishlatib bo‘lmaydi, `ORDER BY` da esa bo‘ladi.
7. `LEFT JOIN` da o‘ng jadval sharti qayerda turishi kerak va nega?
   = `ON` da. `LEFT JOIN … WHERE t.status = 'done'` mos vazifasi yo‘q loyihalarni ham o‘chiradi: ularda `t.status` — `NULL`, shart esa `unknown`, ya’ni `INNER JOIN` ga aylanib qoladi. `ON t.project_id = p.id AND t.status = 'done'` da barcha loyihalar qoladi. [JOIN turlarini solishtiring](#lab-join)
8. Parametrlangan so‘rov SQL injection’dan qanday himoya qiladi; nima parametr bo‘la olmaydi?
   = So‘rov matni va qiymatlar alohida yuboriladi: baza avval `… WHERE email = $1` ni tahlil qiladi, qiymat esa keyin faqat **ma’lumot** sifatida qo‘yiladi — `' OR 1=1 --` ham oddiy satr. Parametr bo‘la olmaydi: jadval va ustun nomlari, `ASC` / `DESC`, kalit so‘zlar — ular uchun ruxsat ro‘yxati.
:::

::: src
- [PostgreSQL: SQL Language — Queries](https://www.postgresql.org/docs/current/queries.html)
- [PostgreSQL: Data Types](https://www.postgresql.org/docs/current/datatype.html)
- [PostgreSQL: Aggregate Functions](https://www.postgresql.org/docs/current/functions-aggregate.html)
- [PostgreSQL Wiki: Don’t Do This](https://wiki.postgresql.org/wiki/Don%27t_Do_This)
- [node-postgres: Queries](https://node-postgres.com/features/queries)
- [PostgreSQL 19 Release Notes](https://www.postgresql.org/docs/19/release-19.html)
- [Use The Index, Luke — SQL indexing and tuning](https://use-the-index-luke.com/)
:::
