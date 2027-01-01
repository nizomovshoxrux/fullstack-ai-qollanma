---
num: 5
title: Tranzaksiyalar, qulflar va Row-Level Security
short: Tranzaksiyalar
en: Transactions, concurrency and isolation
zone: amber
zonename: Ma’lumotlar
roadmap: 10-hafta
time: 12–14 soat
versions: PostgreSQL 19 · node-postgres 8 · PgBouncer 1.2x
lead: Bitta odam ishlaganda hammasi yaxshi. Muammo ikki so‘rov **bir vaqtda** kelganda chiqadi: ikki xaridor oxirgi tovarni oladi, biri ikkinchisining o‘zgarishini o‘chirib yuboradi, pul bir hisobdan chiqib, ikkinchisiga tushmaydi. Bobda bularning hammasiga yechim bor: tranzaksiyalar, qulflar, versiya raqami, navbat, xabarni yo‘qotmaslik va tashkilotlarni bazaning o‘zida ajratish.
---

::: oddiy odam / 1-xaridor / oladi | qulf / Navbat / bittadan | hdd / Baza / xato qilmaydi
Ikki kassir bitta oxirgi chiptani bir vaqtda sotib qo‘ydi. Ikkalasi ham “joy bor” deb ko‘rgan edi. Bazada buni to‘xtatadigan asboblar bor: “men tugatgunimcha kutib tur” va “yo hammasi, yo hech narsa”. Pul o‘tkazishda ikkinchisi ayniqsa kerak.
- Pul yarim yo‘lda yo‘qolmaydigan qilasiz
- Ikki odam bir narsani o‘zgartirsa, to‘g‘ri hal qilasiz
- Tashkilotlarni bazaning o‘zida ajratasiz
:::

## Tranzaksiya: hammasi yoki hech narsa

**Bu nima.** Tranzaksiya — bir nechta amalni bitta butun qilish: yo hammasi bajariladi (`COMMIT`), yo hech biri (`ROLLBACK`). Masalan, pul o‘tkazish: birinchi hisobdan ayirildi, ikkinchisiga qo‘shishdan oldin server o‘chib qoldi. Tranzaksiya bo‘lsa, birinchisi ham bekor bo‘ladi va pul yo‘qolmaydi.

Tranzaksiya to‘rt narsani kafolatlaydi (**ACID**):

| | Ma’nosi | Nima ta’minlaydi |
|---|---|---|
| **A**tomicity | Hammasi yoki hech narsa | `ROLLBACK`, xato bo‘lsa o‘zi bekor qiladi |
| **C**onsistency | Qoidalar hech qachon buzilmaydi | `NOT NULL`, `CHECK`, `UNIQUE` |
| **I**solation | Bir vaqtda ishlaganlar bir-biriga xalaqit bermaydi | Izolyatsiya darajalari (pastda) |
| **D**urability | Saqlangan narsa server o‘chsa ham yo‘qolmaydi | O‘zgarishlar avval diskdagi jurnalga yoziladi |

::: api BEGIN … COMMIT | ROLLBACK ¦ PostgreSQL
`BEGIN` — boshlash, `COMMIT` — saqlash, `ROLLBACK` — bekor qilish. Ichidagi bitta buyruq xato bersa, qolganlari ham bajarilmaydi: `ROLLBACK` qilmaguningizcha baza hammasini rad etadi (`25P02`).

```sql
BEGIN;
UPDATE accounts SET balance = balance - 300 WHERE id = 1;
UPDATE accounts SET balance = balance + 300 WHERE id = 2;
INSERT INTO transfers (from_id, to_id, amount) VALUES (1, 2, 300);
COMMIT;
```

**Qachon:** bitta ish bir necha yozuvdan iborat bo‘lsa: buyurtma, uning mahsulotlari va ombordagi qoldiq. `BEGIN` yozilmasa, har buyruq alohida saqlanadi.

**Tipik xato:** tranzaksiya ichida xat yuborish yoki boshqa saytga so‘rov. U bir necha soniya ochiq turadi va boshqalarni kuttiradi. Ichida faqat bazaga oid qisqa ish bo‘lsin.
:::

::: api SAVEPOINT nom · ROLLBACK TO SAVEPOINT nom · RELEASE SAVEPOINT nom ¦ PostgreSQL
Tranzaksiya ichidagi “saqlash nuqtasi”, o‘yindagidek. Keyingi qism xato bersa, hammasini emas, faqat shu nuqtagacha qaytasiz.

```sql
BEGIN;
INSERT INTO orders (id, customer_id) VALUES (10, 1);
SAVEPOINT gift;
INSERT INTO order_items (order_id, product_id, qty) VALUES (10, 99, 1);   -- sovg‘a: ombor yo‘q → xato
ROLLBACK TO SAVEPOINT gift;                                                 -- faqat sovg‘a bekor
INSERT INTO order_items (order_id, product_id, qty) VALUES (10, 1, 2);
COMMIT;
```

**Qachon:** qo‘shimcha qism bajarilmasa ham, asosiysi saqlanishi kerak. Bu yerda sovg‘a qo‘shilmadi, lekin buyurtma qoldi. Minglab qatorda har biriga savepoint qo‘ymang, sekinlashadi.
:::

## Node.js’da tranzaksiya

Dasturda bir nechta tayyor ulanish bor (**pool**). Oddiy `pool.query` istalgan bo‘shini oladi. Tranzaksiyaning hamma buyrug‘i esa **bitta ulanishdan** ketishi shart. Shuning uchun ulanish alohida olinadi va oxirida qaytariladi:

::: api pool.connect() → client.query('BEGIN') … client.release() ¦ pg (node-postgres)
`pool.connect()` — bitta ulanishni oladi, `release()` — qaytaradi. Qaytarish `finally` ichida bo‘lsin: unutilsa, ulanishlar tugab, sayt qotib qoladi.

```js
export async function withTransaction(pool, fn) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await fn(client)
    await client.query('COMMIT')
    return result
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {})
    throw err
  } finally {
    client.release()
  }
}

await withTransaction(pool, async tx => {
  await tx.query('UPDATE accounts SET balance = balance - $1 WHERE id = $2', [300, 1])
  await tx.query('UPDATE accounts SET balance = balance + $1 WHERE id = $2', [300, 2])
})
```

::: izoh
`const client = await pool.connect()` :: Bitta ulanishni o‘zimizga olamiz.
`const result = await fn(client)` :: Asosiy ish shu yerda, u shu ulanishdan foydalanadi.
`await client.query('COMMIT')` :: Hammasi yaxshi — saqlaymiz.
`await client.query('ROLLBACK')` :: Xato bo‘ldi — hammasini bekor qilamiz.
`client.release()` :: Nima bo‘lsa ham, ulanishni qaytaramiz.
:::

Prisma’da buning tayyori bor: `prisma.$transaction(async tx => …)`, Drizzle’da — `db.transaction(async tx => …)` (6-bob).

**Tipik xato:** tranzaksiya ichida `tx` o‘rniga `pool.query(…)` yozish. U **boshqa ulanishdan** ketadi va tranzaksiyaga kirmaydi.
:::

## MVCC: o‘quvchilar yozuvchilarni kutmaydi

**Bu nima.** PostgreSQL qatorni o‘zgartirganda eskisini o‘chirmaydi, yoniga **yangi nusxa** yozadi. Shuning uchun kimdir uzun hisobotni o‘qib turganda, boshqasi bemalol o‘zgartira oladi: hisobot eski nusxani ko‘raveradi.

::: sim mvcc | Eski nusxalar qanday to‘planadi va yopilmagan tranzaksiya nega tozalashga xalaqit beradi.
:::

Bundan kelib chiqadi:

- **O‘qish yozishga, yozish o‘qishga xalaqit bermaydi.**
- **Ikki kishi bitta qatorni o‘zgartirsa**, ikkinchisi birinchisini kutadi.
- **Eski nusxalar** joy egallab turadi. Ularni **VACUUM** o‘zi tozalaydi.
- **Uzoq ochiq qolgan tranzaksiya** tozalashni to‘xtatadi va jadval kattalashib boraveradi. Ko‘pincha sababi — kodda yopilmay qolgani.

```sql
-- Uzoq ochiq tranzaksiyalar va "idle in transaction" ulanishlar
SELECT pid, state, now() - xact_start AS davomiylik, left(query, 60) AS sorov
FROM pg_stat_activity
WHERE xact_start IS NOT NULL
ORDER BY xact_start
LIMIT 10;
```

Himoya: `idle_in_transaction_session_timeout = '30s'` — unutilganini baza o‘zi yopadi. Kattalashib ketgan jadvalni PG 19 dagi `REPACK (CONCURRENTLY)` saytni to‘xtatmasdan siqadi.

## Izolyatsiya darajalari

Tranzaksiya ishlab turganda boshqalarning o‘zgarishini ko‘radimi? Buni **izolyatsiya darajasi** belgilaydi:

| Daraja | Nimani ko‘radi | Qanday xato bo‘lishi mumkin | Qachon |
|---|---|---|---|
| **Read Committed** (odatiy) | Har buyruqda eng oxirgi saqlangan holat | O‘qib, hisoblab, yozsangiz, birovning ishini o‘chirib yuborishingiz mumkin | Ko‘p ilovalarda |
| **Repeatable Read** | Boshidan oxirigacha bitta holat | Ikki qatorga bog‘liq qoida buzilishi mumkin; to‘qnashsa `40001` | Bir necha so‘rovli hisobot |
| **Serializable** | Go‘yo hamma birma-bir ishlagandek | Yo‘q, lekin `40001` ko‘proq chiqadi | Murakkab qoidalar |

Saqlanmagan o‘zgarishni boshqalar PostgreSQL’da hech qachon ko‘rmaydi.

::: api SET TRANSACTION ISOLATION LEVEL … · BEGIN ISOLATION LEVEL SERIALIZABLE ¦ PostgreSQL
Shu tranzaksiya uchun darajani tanlaydi. Kuchli darajada to‘qnashuv bo‘lsa, baza `40001` xatosini beradi: “boshqasi o‘zgartirib qo‘ydi, boshidan urinib ko‘ring”. **Qayta urinishni kodda o‘zingiz yozasiz.**

```js
async function serializable(pool, fn, attempts = 3) {
  for (let i = 1; ; i++) {
    try {
      return await withTransaction(pool, async tx => {
        await tx.query('SET TRANSACTION ISOLATION LEVEL SERIALIZABLE')
        return fn(tx)
      })
    } catch (e) {
      if (e.code !== '40001' || i >= attempts) throw e
      await new Promise(r => setTimeout(r, 20 * 2 ** i + Math.random() * 20))   // backoff + jitter
    }
  }
}
```

::: izoh
`SET TRANSACTION ISOLATION LEVEL SERIALIZABLE` :: Eng kuchli daraja yoqiladi.
`if (e.code !== '40001' || i >= attempts) throw e` :: Boshqa xato bo‘lsa yoki 3 marta urinib bo‘lingan bo‘lsa, taslim bo‘ladi.
`20 * 2 ** i + Math.random() * 20` :: Har safar uzoqroq va biroz tasodifiy kutadi, yana to‘qnashib qolmaslik uchun.
:::

**Qachon:** qoida bir necha qatorga bog‘liq bo‘lsa: “navbatchi shifokorlar bittadan kam bo‘lmasin”. Oddiy hisoblagichga kerak emas.

**Tipik xato:** `SERIALIZABLE` qo‘yib, qayta urinishni yozmaslik: foydalanuvchi tushunarsiz xatolar ko‘radi.
:::

## Poyga holatlari va ularning yechimlari

**Poyga holati** (race condition) — natija kim birinchi ulgurganiga bog‘liq bo‘lib qolishi. Eng ko‘p uchraydigani: kodda **o‘qib, hisoblab, keyin yozish**.

::: sim izolyatsiya | Pul yo‘qolishi va uch yechim. Oxirida — ikkalasi bir-birini kutib qolsa.
:::

```js
// ✗ Poyga holati: ikki parallel so‘rov ikkalasi stock = 1 ni o‘qiydi, ikkalasi sotadi
const { rows } = await db.query('SELECT stock FROM products WHERE id = $1', [id])
if (rows[0].stock < 1) throw new Error('Tugagan')
await db.query('UPDATE products SET stock = $1 WHERE id = $2', [rows[0].stock - 1, id])
```

To‘rt yechim bor, birinchisidan boshlang:

| Yechim | Qanday | Qachon |
|---|---|---|
| **1. Hisobni bazaga topshirish** | `UPDATE products SET stock = stock - 1 WHERE id = $1 AND stock > 0 RETURNING stock` — qator qaytmasa, tovar tugagan | Qoldiq, hisoblagich. Eng oddiy va tez |
| **2. Bazadagi qoida** | `CHECK (stock >= 0)`, `UNIQUE` | Baza o‘zi yo‘l qo‘ymaydi |
| **3. Oldindan qulflash** (pessimistik) | `SELECT … FOR UPDATE`, keyin hisob, keyin yozish | Hisob murakkab, to‘qnashuv ko‘p |
| **4. Versiya raqami** (optimistik) | `WHERE id = $1 AND version = $2`; qator qaytmasa — `409` | Odam tahrirlaydigan formalar |

::: api UPDATE … SET …, version = version + 1 WHERE id = $1 AND version = $2 ¦ optimistic locking
Har qatorda versiya raqami bor. Sahifa ochilganda u brauzerga ham boradi va saqlashda qaytib keladi. Orada boshqa odam o‘zgartirgan bo‘lsa, raqam mos kelmaydi va hech narsa yozilmaydi.

```js
const { rows } = await db.query(
  `UPDATE tasks SET title = $3, version = version + 1, updated_at = now()
   WHERE id = $1 AND version = $2
   RETURNING id, title, version`, [id, version, title])
if (!rows.length) {
  const exists = await db.query('SELECT 1 FROM tasks WHERE id = $1', [id])
  return exists.rowCount ? { status: 409 } : { status: 404 }
}
return { status: 200, task: rows[0] }
```

::: izoh
`version = version + 1` :: Har o‘zgarishda raqam bittaga oshadi.
`WHERE id = $1 AND version = $2` :: Faqat foydalanuvchi ko‘rgan versiya hali ham shu bo‘lsa yozadi.
`if (!rows.length)` :: Hech narsa yozilmadi. Endi sababini aniqlaymiz:
`{ status: 409 } : { status: 404 }` :: Vazifa bor — demak, boshqasi o‘zgartirgan (409). Yo‘q bo‘lsa — o‘chirilgan (404).
:::

**Tipik xato:** versiyani brauzerdan emas, shu so‘rovning ichida o‘qib olish. Bunda foydalanuvchi eski matnni ko‘rib turgani bilinmay qoladi.
:::

## Qulflar

**Qulf** — “bu qator bilan ishlayapman, kutib turing” degani. `UPDATE` va `DELETE` uni o‘zi oladi. Oldindan olish uchun `SELECT` ga qo‘shiladi:

| Yozuv | Nima qiladi | Qachon |
|---|---|---|
| `FOR UPDATE` | Boshqalar bu qatorni o‘zgartira olmaydi, kutadi | O‘qib, keyin o‘zgartirmoqchisiz |
| `FOR NO KEY UPDATE` | Shunga o‘xshash, lekin yengilroq | `UPDATE` ning o‘zi ko‘pincha shuni oladi |
| `FOR SHARE` | Hech kim o‘zgartirmasin, lekin o‘qisa bo‘ladi | “Shu loyiha o‘chib ketmasin” |
| `NOWAIT` · `SKIP LOCKED` | Kutmasdan xato berish · band qatorlarni o‘tkazib yuborish | Tez javob · **navbatlar** |

::: api SELECT … FOR UPDATE SKIP LOCKED LIMIT n ¦ PostgreSQL
Boshqalar olib qo‘ygan qatorlarni **o‘tkazib yuborib**, bo‘shini oladi. Bir nechta ishchi bitta ro‘yxatdan vazifa olganda, ular bir-birini kutmaydi va bitta ishni ikki marta bajarmaydi (8-bob).

```sql
UPDATE jobs SET status = 'running', locked_by = $1, started_at = now()
WHERE id = (
  SELECT id FROM jobs
  WHERE status = 'queued' AND run_at <= now()
  ORDER BY priority, id
  FOR UPDATE SKIP LOCKED
  LIMIT 1
)
RETURNING id, kind, payload;
```

::: izoh
`WHERE status = 'queued' AND run_at <= now()` :: Navbatda turgan va vaqti kelgan ishlar.
`FOR UPDATE SKIP LOCKED` :: Boshqa ishchi olganlarini o‘tkazib yubor.
`UPDATE jobs SET status = 'running'` :: Olingani darhol “bajarilmoqda” deb belgilanadi.
:::

**Tipik xato:** `(status, run_at)` ga indeks qo‘ymaslik va bajarilganlarni jadvalda abadiy qoldirish: navbat sekinlashib boradi.
:::

**Jadvalning o‘zi ham qulflanadi** — uning tuzilishini o‘zgartirganda (`ALTER TABLE`). Eng xavflisi: o‘zgartirish uzun so‘rov tugashini kutadi, uning ortidan esa **hamma** oddiy so‘rovlar ham navbatga turadi va sayt to‘xtaydi. Himoya: `SET lock_timeout = '3s'` — ulgurmasa, voz kechadi (2-bob).

**Deadlock** — ikki tranzaksiya bir-birini kutib qolishi. Baza 1 soniyada payqab, bittasini to‘xtatadi (`40P01`). Oldini olish: qatorlarni **doim bir xil tartibda** qulflang (`ORDER BY id`) va bu xatoda qayta urining.

```sql
-- Kim kimni kutyapti
SELECT a.pid, a.wait_event_type, a.state, pg_blocking_pids(a.pid) AS kutadi, left(a.query, 60) AS sorov
FROM pg_stat_activity a
WHERE cardinality(pg_blocking_pids(a.pid)) > 0;
```

## Advisory qulflar

::: api pg_advisory_xact_lock(kalit) · pg_try_advisory_lock(kalit) · pg_advisory_unlock(kalit) ¦ PostgreSQL
Hech qaysi qatorga bog‘lanmagan qulf, ma’nosini o‘zingiz berasiz: “kunlik hisobotni kim tuzyapti”. `_xact_` — tranzaksiya tugashi bilan o‘zi ochiladi. `try` — kutmaydi, darhol “oldim” yoki “band” deydi.

```sql
-- Cron vazifasi: 3 ta ilova nusxasidan faqat bittasi bajarsin
BEGIN;
SELECT pg_try_advisory_xact_lock(hashtext('daily-report')) AS olindi;   -- false → boshqasi bajaryapti
-- … hisobot …
COMMIT;
```

**Qachon:** bir nechta serverdan **faqat bittasi** bajarishi kerak bo‘lgan ish: vaqtli vazifa, jadvallarni yangilash. Shu qo‘llanma serveri ham migratsiyada shundan foydalanadi. **Tipik xato:** PgBouncer bilan `_xact_` siz turini ishlatish: qulf boshqa ulanishda osilib qoladi.
:::

## Tranzaksion outbox

Vazifani bazaga yozdingiz, endi “yaratildi” degan xabarni navbatga yuborasiz. Bular ikki alohida tizim: orada server o‘chsa, vazifa bor, xabar yo‘q bo‘ladi. Yechim: xabarni ham **shu tranzaksiyada** `outbox` jadvaliga yozing, alohida jarayon esa uni o‘qib, navbatga yuboradi:

```sql
BEGIN;
INSERT INTO tasks (id, project_id, title) VALUES ($1, $2, $3);
INSERT INTO outbox (aggregate, aggregate_id, type, payload)
VALUES ('task', $1, 'task.created', jsonb_build_object('id', $1, 'title', $3));
COMMIT;

-- relay (har soniyada yoki LISTEN/NOTIFY bilan uyg‘onib):
WITH batch AS (
  SELECT id FROM outbox WHERE published_at IS NULL ORDER BY id FOR UPDATE SKIP LOCKED LIMIT 100
)
UPDATE outbox o SET published_at = now() FROM batch WHERE o.id = batch.id
RETURNING o.id, o.type, o.payload;
-- … navbatga yuborish; muvaffaqiyatsiz bo‘lsa — tranzaksiya ROLLBACK, keyinroq qayta
```

::: izoh
`INSERT INTO outbox (aggregate,…` :: Vazifa bilan bir tranzaksiyada: yo ikkalasi, yo hech biri.
`WHERE published_at IS NULL` :: Yuboruvchi jarayon hali ketmagan xabarlarni oladi.
`SET published_at = now()` :: Yuborilganini belgilaydi.
:::

Xabar **kamida bir marta** yetib boradi, ba’zan ikki marta. Shuning uchun qabul qiluvchi raqamiga qarab takrorini tashlab yuborsin (8-bob).

## Row-Level Security

**Bu nima.** Bazaning o‘zidagi filtr: “bu ulanish faqat o‘z tashkiloti qatorlarini ko‘radi”. Kodda `WHERE org_id = …` esdan chiqsa ham, begona qator chiqmaydi. Bu — 2-bobdagi himoyalarning uchinchisi.

::: api ALTER TABLE … ENABLE ROW LEVEL SECURITY · CREATE POLICY … USING (…) WITH CHECK (…) ¦ PostgreSQL
Jadvalda yoqiladi va qoida yoziladi. `USING` — qaysi qatorlar ko‘rinadi, `WITH CHECK` — qanday qatorlarni yozsa bo‘ladi. Hozirgi tashkilot har tranzaksiya boshida bazaga aytib qo‘yiladi.

```sql
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON tasks
  USING (org_id = current_setting('app.org_id')::uuid)
  WITH CHECK (org_id = current_setting('app.org_id')::uuid);

-- ilovada, har so‘rov tranzaksiyasi boshida:
SELECT set_config('app.org_id', $1, true);
SELECT * FROM tasks;          -- faqat shu tashkilot vazifalari
```

::: izoh
`ENABLE ROW LEVEL SECURITY` :: Shu jadvalda filtr yoqildi.
`USING (org_id = current_setting('app.org_id')::uuid)` :: Faqat hozirgi tashkilot qatorlari ko‘rinadi.
`SELECT set_config('app.org_id', $1, true)` :: “Hozir shu tashkilot nomidan ishlayapman”. `true` — faqat shu tranzaksiya uchun.
`SELECT * FROM tasks;` :: Filtr yozilmagan, lekin baza baribir faqat o‘zinikini beradi.
:::

**Muhim:** jadval egasi va admin bu filtrni chetlab o‘tadi. Dastur **boshqa rol** bilan ulansin yoki `FORCE ROW LEVEL SECURITY` yozing.

**Tipik xato:** `set_config` o‘rniga oddiy `SET`. Ulanish pool’ga qaytadi va keyingi foydalanuvchi **oldingi tashkilot** nomidan ishlab qoladi.
:::

## Ulanishlar va havza

Har ulanish bazada alohida jarayon va xotira oladi, soni cheklangan (odatda 100–200). 10 ta server × 20 ta ulanish — chegaraga yetdik. Qoidalar:

- **Pool kichik bo‘lsin**: 5–20 ta yetadi. Ko‘p ulanish tezlik bermaydi, bazaning protsessori baribir bitta.
- **PgBouncer** — minglab ulanishni o‘nlabiga yig‘adigan oraliq dastur. U bilan oddiy `SET` va ba’zi qulflar ishlamaydi.
- **Serverless** (Lambda) — har chaqiruvda yangi ulanish ochiladi, tayyor pooler kerak.
- **Vaqt chegaralari**: `statement_timeout`, `idle_in_transaction_session_timeout`, `lock_timeout` ni rolga yozib qo‘ying.

::: rare
- **`LISTEN` / `NOTIFY`** — bazadan ilovaga xabar (outbox relay’ni uyg‘otish, kesh tozalash). PG 19 da ko‘p kanalli yuklamada tezlashdi. [Hujjat](https://www.postgresql.org/docs/current/sql-notify.html)
- **`SET TRANSACTION READ ONLY, DEFERRABLE`** + `SERIALIZABLE` — uzun hisobot konflikt xatolarisiz.
- **Ikki fazali commit** (`PREPARE TRANSACTION`) — taqsimlangan tranzaksiyalar; deyarli kerak emas, xavfli.
- **`pg_stat_lock`** (PG 19) — qulf turlari bo‘yicha statistika; **`WAIT FOR LSN`** (PG 19) — replikada “o‘z yozganingni o‘qish”.
- **Transaction ID wraparound** — autovacuum’ni o‘chirib qo‘ygan bazalarda xavf; monitoringda `age(datfrozenxid)`.
- **`SECURITY DEFINER` funksiyalar** — chaqiruvchi emas, egasi huquqi bilan; doim `SET search_path` bilan.
:::

## Muqobillar

| Vosita | Qachon | E’tibor bering |
|---|---|---|
| **Baza tranzaksiyasi** | Hammasi bitta bazada | Qisqa bo‘lsin |
| **Saga** | Bir necha xizmat: to‘lov va ombor | Har qadamning “orqaga qaytarish”i bo‘lsin |
| **Outbox va navbat** | Bazaga yozish va tashqariga xabar | Xabar ikki marta kelishi mumkin |
| **Redis qulfi** | Bazaga aloqasi yo‘q narsalar | Pul kabi muhim ishda bazaning qulfi yaxshiroq (7-bob) |
| **Versiya raqami yoki qulf** | To‘qnashuv kam — versiya, ko‘p — qulf | 409 ni odamga tushunarli ko‘rsating |

## Tipik xatolar

1. **Kodda o‘qib, hisoblab, yozish.**
2. **Tranzaksiya ichida `pool.query`** — boshqa ulanish.
3. **`release()` `finally` da emas** — ulanishlar tugaydi.
4. **Tranzaksiya ichida xat yuborish yoki tashqi so‘rov.**
5. **`SERIALIZABLE` qayta urinishsiz.**
6. **Qulflar har xil tartibda** — deadlock.
7. **Migratsiyada `lock_timeout` yo‘q** — sayt to‘xtab qoladi.
8. **Yopilmagan tranzaksiya** — jadval kattalashadi.
9. **RLS bilan oddiy `SET`** — tashkilotlar aralashadi.
10. **Juda katta pool.**

## Xavfsizlik

- **RLS** yoqilgan, dasturning roli jadval egasi emas.
- **Tashkilot** faqat tranzaksiya ichida o‘rnatiladi (`set_config(…, true)`).
- **Pul amallari:** tranzaksiya, `CHECK (balance >= 0)` va takrorga qarshi kalit (2-tom 3-bob).
- **Vaqt chegaralari** — osilib qolgan so‘rov bazani band qilmasin.
- **Advisory qulf kaliti** foydalanuvchi matnidan to‘g‘ridan-to‘g‘ri olinmasin.
- **Qulf xatosi** foydalanuvchiga “birozdan keyin urinib ko‘ring” deb ko‘rsatiladi.

::: new PostgreSQL 18–19
- **PG 19:** `REPACK (CONCURRENTLY)` — jadvalni saytni to‘xtatmasdan siqish; `pg_stat_lock` — qulflar statistikasi; tozalash (autovacuum) tezlashdi; `LISTEN/NOTIFY` tezlashdi.
- **PG 18:** o‘qish tezlashdi; `md5` parollar eskirgan.
:::

## Mashqlar

Brauzerdagi baza **bitta ulanish** bilan ishlaydi, shuning uchun ikki odam bir vaqtda ishlaydigan holatlar simulyatsiya va savollarda. Kompyuteringizda ikkita `psql` oynasini ochib, ularni o‘zingiz ham takrorlab ko‘ring. SQL mashqlarida buyruqlar birma-bir bajariladi: xatodan keyin ham davom etadi, tranzaksiya ichida esa `ROLLBACK` gacha hammasi rad etiladi.

:::: ex oson | Pul o‘tkazish
`accounts (id, owner, balance)` da `balance >= 0` cheklovi bor. 1-hisobdan 2-hisobga 300 o‘tkazing va `transfers (from_id, to_id, amount)` ga yozuv qo‘shing — uchala amal bitta tranzaksiyada.
::: ans
```sql
BEGIN;
UPDATE accounts SET balance = balance - 300 WHERE id = 1;
UPDATE accounts SET balance = balance + 300 WHERE id = 2;
INSERT INTO transfers (from_id, to_id, amount) VALUES (1, 2, 300);
COMMIT;
```
Agar 1-hisobda mablag‘ yetmasa, birinchi `UPDATE` `CHECK` ni buzadi, tranzaksiya bekor holatga o‘tadi va `COMMIT` hech narsani saqlamaydi — pul “yarim yo‘lda” qolmaydi.
:::
::::

:::: ex o‘rta | Sovg‘asiz bo‘lsa ham buyurtma
Sovg‘a qo‘shib bo‘lmasa ham, buyurtma saqlanib qolsin. Hammasi bitta tranzaksiyada:

1. 10-buyurtmani qo‘shing: `orders (id, customer_id)`, mijoz 1.
2. Sovg‘ani qo‘shib ko‘ring: `order_items`, mahsulot 99, 1 dona. Bunday mahsulot yo‘q, xato **kutiladi**.
3. Faqat sovg‘ani bekor qiling (savepoint), buyurtma qolsin.
4. Asosiy mahsulotni qo‘shing: mahsulot 1, 2 dona. Saqlang.

Natijada bitta buyurtma va bitta qator bo‘lishi kerak.
::: ans
```sql
BEGIN;
INSERT INTO orders (id, customer_id) VALUES (10, 1);
SAVEPOINT gift;
INSERT INTO order_items (order_id, product_id, qty) VALUES (10, 99, 1);
ROLLBACK TO SAVEPOINT gift;
INSERT INTO order_items (order_id, product_id, qty) VALUES (10, 1, 2);
COMMIT;
```
Savepoint’siz `ROLLBACK` butun buyurtmani bekor qilardi, `ROLLBACK` siz esa tranzaksiya bekor holatda qolib, keyingi `INSERT` `25P02` bilan rad etilardi.
:::
::::

:::: ex o‘rta | transfer() — JavaScript’da
Bir hisobdan ikkinchisiga pul o‘tkazadigan `transfer(fromId, toId, amount)` ni yozing. Pul yarim yo‘lda yo‘qolib qolmasin.

- Hammasi `db.transaction(async tx => …)` ichida: ikkita `UPDATE` va `transfers` ga yozuv.
- Pul yetmasa (`CHECK` buzilsa) — `Error('Mablag‘ yetarli emas')`, hisob topilmasa — `Error('Hisob topilmadi')`. Ikkalasida ham **hech narsa o‘zgarmasin**.
- Uddalansa, yangi qoldiqlarni qaytaring: `{ from, to }`.
::: ans
```js
async function transfer(fromId, toId, amount) {
  return db.transaction(async tx => {
    let from, to
    try {
      from = await tx.query('UPDATE accounts SET balance = balance - $2 WHERE id = $1 RETURNING balance', [fromId, amount])
    } catch (e) {
      if (e.code === '23514') throw new Error('Mablag‘ yetarli emas')
      throw e
    }
    to = await tx.query('UPDATE accounts SET balance = balance + $2 WHERE id = $1 RETURNING balance', [toId, amount])
    if (!from.rowCount || !to.rowCount) throw new Error('Hisob topilmadi')
    await tx.query('INSERT INTO transfers (from_id, to_id, amount) VALUES ($1, $2, $3)', [fromId, toId, amount])
    return { from: Number(from.rows[0].balance), to: Number(to.rows[0].balance) }
  })
}
```
`throw` `db.transaction` ichida `ROLLBACK` ga olib keladi — birinchi `UPDATE` bajarilgan bo‘lsa ham bekor bo‘ladi.
:::
::::

:::: ex o‘rta | Oxirgi mahsulot
`products (id, name, stock)` da 1-mahsulot qoldig‘i 2. Uch marta ketma-ket “bitta sotish” buyrug‘ini yozing — har biri **bitta atomar** `UPDATE`, qoldiq manfiy bo‘lmasin va yangi qoldiqni qaytarsin. Uchinchisi hech narsa o‘zgartirmasligi (0 qator) kerak.
::: ans
```sql
UPDATE products SET stock = stock - 1 WHERE id = 1 AND stock > 0 RETURNING stock;
UPDATE products SET stock = stock - 1 WHERE id = 1 AND stock > 0 RETURNING stock;
UPDATE products SET stock = stock - 1 WHERE id = 1 AND stock > 0 RETURNING stock;
```
Shart va o‘zgarish bitta buyruqda: ikki parallel so‘rov kelsa, ikkinchisi birinchisining qator qulfini kutadi va **yangi** qiymatni qayta tekshiradi (Read Committed’dagi “qayta tekshirish”). Ilova 0 qatorni “tugagan” deb ko‘rsatadi.
:::
::::

:::: ex qiyin | Optimistik tahrir
Ikki kishi bitta vazifani bir vaqtda tahrirlasa, ikkinchisi birinchisining o‘zgarishini o‘chirib yubormasin. Buning uchun `version` ustuni bor. `updateTask(id, version, title)` ni yozing:

- versiya mos — sarlavha yangilanadi, `version` bittaga oshadi: `{ status: 200, task: { id, title, version } }`;
- vazifa bor, lekin versiya eskirgan — `{ status: 409 }`;
- vazifa yo‘q — `{ status: 404 }`.

Tekshirish va yozish bitta `UPDATE` da bo‘lsin.
::: ans
```js
async function updateTask(id, version, title) {
  const { rows } = await db.query(
    `UPDATE tasks SET title = $3, version = version + 1
     WHERE id = $1 AND version = $2
     RETURNING id, title, version`, [id, version, title])
  if (rows.length) return { status: 200, task: rows[0] }
  const exists = await db.query('SELECT 1 FROM tasks WHERE id = $1', [id])
  return { status: exists.rowCount ? 409 : 404 }
}
```
:::
::::

:::: ex qiyin | Navbatdan vazifa olish
Fon dasturi navbatdan bitta ish oladigan `claimJob(worker)` ni yozing. Jadval: `jobs (id, kind, status, priority, run_at, locked_by)`.

- Vaqti kelgan (`run_at <= now()`) `queued` ishlardan eng muhimini tanlang: `priority` kichigi, teng bo‘lsa `id` kichigi.
- Shu so‘rovning o‘zida uni `running` qiling va `locked_by = worker` yozing.
- `{ id, kind }` qaytaring, ish bo‘lmasa — `null`.
- Bir nechta dastur bir vaqtda ishlasa, bittasi olgan ishni boshqasi kutmasdan o‘tkazib yuborsin: `FOR UPDATE SKIP LOCKED`.
::: ans
```js
async function claimJob(worker) {
  const { rows } = await db.query(
    `UPDATE jobs SET status = 'running', locked_by = $1
     WHERE id = (
       SELECT id FROM jobs
       WHERE status = 'queued' AND run_at <= now()
       ORDER BY priority, id
       FOR UPDATE SKIP LOCKED
       LIMIT 1
     )
     RETURNING id, kind`, [worker])
  return rows[0] ?? null
}
```
:::
::::

:::: ex qiyin | Tashkilotlar ko‘rinmasin (RLS)
`tasks (id, org_id, title)` tayyor, unda ikki tashkilot vazifalari bor. `taskflow_app` rolini yarating, unga `tasks` da `SELECT, INSERT, UPDATE, DELETE` huquqini bering, RLS’ni yoqing va siyosat yozing: rol faqat `current_setting('app.org_id')::int` ga teng `org_id` li qatorlarni ko‘rsin va faqat shundaylarini yoza olsin.
::: ans
```sql
CREATE ROLE taskflow_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON tasks TO taskflow_app;

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON tasks
  USING (org_id = current_setting('app.org_id')::int)
  WITH CHECK (org_id = current_setting('app.org_id')::int);
```
Tekshirish: `SET ROLE taskflow_app; SELECT set_config('app.org_id', '1', false); SELECT * FROM tasks;` — faqat 1-tashkilot. Boshqa tashkilot qatorini qo‘shish — `42501` (`new row violates row-level security policy`). Superuser (siz) siyosatni chetlab o‘tadi — shuning uchun ilova alohida rol bilan ishlaydi.
:::
::::

:::: ex o‘rta | Outbox bilan vazifa yaratish
Bitta tranzaksiyada `tasks` ga `id = 100`, `project_id = 1`, `title = 'Hisobot'` vazifasini va `outbox (aggregate, aggregate_id, type, payload)` ga `('task', 100, 'task.created', {"id": 100, "title": "Hisobot"})` hodisasini yozing. `payload` ni `jsonb_build_object` bilan yasang.
::: ans
```sql
BEGIN;
INSERT INTO tasks (id, project_id, title) VALUES (100, 1, 'Hisobot');
INSERT INTO outbox (aggregate, aggregate_id, type, payload)
VALUES ('task', 100, 'task.created', jsonb_build_object('id', 100, 'title', 'Hisobot'));
COMMIT;
```
Ilova kodida qiymatlar `$1…` parametrlar bilan beriladi va ikkala `INSERT` bitta `tx` orqali bajariladi.
:::
::::

:::: ex o‘rta | Yo‘qolgan yangilanish
Omborda 5 ta mahsulot bor (`stock = 5`). Ikki so‘rov bir vaqtda ishlaydi (Read Committed):

1. A o‘qidi: 5. B ham o‘qidi: 5.
2. A 1 dona sotdi: `UPDATE products SET stock = 4`.
3. B 2 dona sotdi: `UPDATE products SET stock = 3`.
4. Ikkalasi ham saqladi (`COMMIT`).

Oxirida qancha bo‘ladi va aslida qancha bo‘lishi kerak edi? Uch xil tuzatishni yozing.
::: ans
Yakuniy `stock = 3` (B, A’ning yozganini ustidan yozdi), to‘g‘risi `2`. B’ning `UPDATE` i A’ning qulfini kutadi, lekin `SET stock = 3` — **doimiy qiymat**, eski o‘qishdan hisoblangan, shuning uchun qayta tekshirish yordam bermaydi.

1) Atomar: `UPDATE products SET stock = stock - $1 WHERE id = $2 AND stock >= $1` — hisob bazada, yangi qiymat ustida.
2) Pessimistik: tranzaksiyada `SELECT stock FROM products WHERE id = $1 FOR UPDATE` — B A tugashini kutadi va 4 ni o‘qiydi.
3) Optimistik: `version` ustuni bilan `UPDATE … WHERE id = $1 AND version = $2` — B 0 qator oladi va qayta o‘qib urinadi (yoki `REPEATABLE READ` — B `40001` oladi va qayta uradi).
:::
::::

:::: ex qiyin | Deadlock
Ikki pul o‘tkazish parallel ishlaydi: T1 — 1-hisobdan 2-ga, T2 — 2-hisobdan 1-ga. Har biri avval “jo‘natuvchi”ni, keyin “qabul qiluvchi”ni `UPDATE` qiladi. Nima bo‘ladi, PostgreSQL buni qanday hal qiladi va kodni qanday o‘zgartirasiz?
::: ans
T1 1-qatorni qulflaydi, T2 — 2-qatorni; keyin T1 2-qatorni, T2 1-qatorni kutadi — **deadlock**. PostgreSQL `deadlock_timeout` (1 s) dan keyin aylanmani topib, tranzaksiyalardan birini `40P01` bilan bekor qiladi; ikkinchisi davom etadi.

Tuzatish: qulflarni **bir xil tartibda** olish — kichik `id` doim birinchi: tranzaksiya boshida `SELECT id FROM accounts WHERE id IN ($1, $2) ORDER BY id FOR UPDATE`, keyin ikkala `UPDATE`. Shunda T2 T1 tugashini kutadi, aylana bo‘lmaydi. Qo‘shimcha: `40P01` va `40001` ni ilovada qayta urinish.
:::
::::

:::: ex o‘rta | Shishayotgan jadval
Monitoring `tasks` jadvali 3 kunda 2 GB dan 14 GB ga o‘sganini, autovacuum esa ishlab turgan bo‘lsa-da hech narsani tozalamayotganini ko‘rsatdi. `pg_stat_activity` da bitta ulanish `idle in transaction` holatida 3 kundan beri turibdi. Bog‘liqlikni tushuntiring va qisqa hamda uzoq muddatli choralarni yozing.
::: ans
Ochiq tranzaksiyaning snapshot’i hali “tirik”: undan keyin o‘chirilgan/yangilangan qator versiyalarini u ko‘rishi mumkin, shuning uchun VACUUM ularni tozalay olmaydi — har `UPDATE` yangi versiya qo‘shadi, eskisi qoladi, jadval va indekslar shishadi.

Darhol: `SELECT pg_terminate_backend(pid)` bilan ulanishni uzish (ilova xatolarini tekshirib); keyin VACUUM o‘lik versiyalarni tozalaydi (joy qayta ishlatiladi, fayl kichraymaydi). Hajmni qaytarish — `REPACK (CONCURRENTLY)` (PG 19) yoki `pg_repack`.

Uzoq muddat: `idle_in_transaction_session_timeout = '60s'` (rol yoki baza darajasida); ilovada tranzaksiya ichida tashqi kutishlar yo‘qligi va `release()` `finally` da ekanini tekshirish; monitoringda `now() - xact_start` va `n_dead_tup` uchun ogohlantirish (12-bob).
:::
::::

::: q
1. ACID ning har bir harfi PostgreSQL’da qanday ta’minlanadi?
   = **A** — atomarlik: `COMMIT` bo‘lmagan o‘zgarish hech kimga ko‘rinmaydi, xatoda hammasi bekor. **C** — izchillik: cheklovlar buzilsa tranzaksiya o‘tmaydi. **I** — izolyatsiya: MVCC va qulflar. **D** — mustahkamlik: `COMMIT` javobi o‘zgarish WAL jurnali diskka yozilgandan keyin keladi, elektr o‘chsa ham tiklanadi.
2. Node.js’da tranzaksiya nega `pool.connect()` bilan yoziladi; `release()` qayerda bo‘ladi?
   = `BEGIN`, so‘rovlar va `COMMIT` **bitta ulanishda** bo‘lishi shart. `pool.query()` har safar bo‘sh ulanishni oladi — `BEGIN` birida, `UPDATE` boshqasida bajarilib ketadi. `pool.connect()` ulanishni o‘zingizga ajratadi. `release()` — `finally` da: aks holda xatoda ulanish qaytmaydi va havza tugab, ilova osilib qoladi.
3. MVCC qanday ishlaydi; VACUUM nima uchun kerak va uzoq tranzaksiya unga qanday xalal beradi?
   = `UPDATE` eski qatorni o‘chirmaydi — yangi **versiya** yozadi; har tranzaksiya o‘z suratiga mos versiyani ko‘radi, shuning uchun o‘qish yozishni, yozish o‘qishni to‘smaydi. Hech kimga kerak bo‘lmay qolgan eski versiyalarni VACUUM tozalaydi. Uzoq ochiq tranzaksiya “men hali eski holatni ko‘rayapman” degani: VACUUM tozalay olmaydi, jadval va indeks shishadi.
4. Uch izolyatsiya darajasi va har birida qanday anomaliyalar mumkin? `40001` bilan nima qilinadi?
   = **Read Committed** (standart) — har buyruq yangi surat: takrorlanmaydigan o‘qish va yo‘qolgan yangilanish mumkin. **Repeatable Read** — butun tranzaksiya bitta suratda; write skew mumkin. **Serializable** — go‘yo ketma-ket bajarilgandek. Oxirgi ikkitasida to‘qnashuv `40001` beradi: tranzaksiyani **boshidan**, kichik kechikish bilan qayta bajarasiz. [To‘rt ssenariy](#lab-izolyatsiya)
5. Read-modify-write poyga holatining to‘rt yechimi va har biri qachon?
   = 1. **Atomar `UPDATE`** — `SET stock = stock - 1 WHERE stock > 0`: birinchi tanlov, hisoblagichlar uchun.
   2. **Cheklov** — `CHECK (stock >= 0)`, `UNIQUE`: baza kafolati.
   3. **Pessimistik** — `SELECT … FOR UPDATE`: mantiq murakkab, to‘qnashuv tez-tez.
   4. **Optimistik** — `version` ustuni: foydalanuvchi formasi, to‘qnashuv kam; 0 qator — `409`.
6. `FOR UPDATE SKIP LOCKED` qanday ishlaydi va nima uchun navbatga mos?
   = `FOR UPDATE` tanlangan qatorni qulflaydi, `SKIP LOCKED` esa boshqa worker qulflaganlarini **kutmasdan** o‘tkazib yuboradi. Natijada 5 ta worker bir vaqtda so‘rasa, har biri boshqa vazifani oladi, hech kim kutmaydi va bitta ish ikki marta bajarilmaydi. Worker yiqilsa tranzaksiya bekor bo‘lib, qator yana bo‘shaydi.
7. Deadlock qanday paydo bo‘ladi va oldini qanday olasiz?
   = A 1-qatorni qulflab 2-sini kutadi, B 2-qatorni qulflab 1-sini kutadi — ikkalasi abadiy kutadi. PostgreSQL buni taxminan 1 soniyada sezib, bittasini `40P01` bilan bekor qiladi. Oldini olish: qatorlarni doim **bir xil tartibda** qulflash (masalan, `ORDER BY id`), tranzaksiyani qisqa tutish, `40P01` da qayta urinish.
8. Tranzaksion outbox qaysi muammoni hal qiladi; nega iste’molchi idempotent bo‘lishi kerak?
   = “Bazaga yozish” va “hodisa yuborish” ikki xil tizim — orada server yiqilsa bittasi qoladi. Outbox hodisani o‘sha tranzaksiyada jadvalga yozadi, alohida jarayon keyin yetkazadi. U yetkazib, “yuborildi” deb belgilashga ulgurmasdan yiqilsa — qayta yuboradi. Shuning uchun iste’molchi hodisa ID’sini eslab, takrorini o‘tkazib yuborishi shart. [Simulyatsiya](#lab-outbox)
9. RLS siyosatini havza bilan xavfsiz ishlatish uchun nimalarga e’tibor berasiz?
   = Tashkilot ID’si `SET LOCAL app.org_id` yoki `set_config(…, true)` bilan **tranzaksiya ichida** beriladi: oddiy `SET` ulanishda qolib, havzadan keyingi foydalanuvchiga o‘tadi. Ilova roli jadval egasi yoki superuser bo‘lmasin (`FORCE ROW LEVEL SECURITY`). O‘zgaruvchi berilmagan bo‘lsa siyosat hech narsa ko‘rsatmasin. Siyosatdagi ustunga indeks kerak.
:::

::: src
- [PostgreSQL: Transactions (tutorial)](https://www.postgresql.org/docs/current/tutorial-transactions.html)
- [PostgreSQL: Concurrency Control (MVCC, izolyatsiya, qulflar)](https://www.postgresql.org/docs/current/mvcc.html)
- [PostgreSQL: Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html)
- [PostgreSQL: Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
- [PostgreSQL: Routine Vacuuming](https://www.postgresql.org/docs/current/routine-vacuuming.html)
- [node-postgres: Transactions](https://node-postgres.com/features/transactions)
- [microservices.io: Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html)
:::
