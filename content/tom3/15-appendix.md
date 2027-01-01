---
num: 15
title: Ilovalar: lug‘at, cheat sheet’lar va capstone ro‘yxati
short: Ilovalar
en: Appendix
zone: blue
zonename: Ma’lumotnoma
roadmap: doimiy foydalanish uchun
time: ma’lumotnoma
versions: holat — 2026-yil dekabr
lead: Bu bobga kerak bo‘lganda qaytasiz. Ichida baza va server so‘zlari lug‘ati; SQL, psql, Prisma, Redis, Docker, nginx va GitHub Actions uchun qisqa jadvallar; loyiha uchun tekshiruv ro‘yxati va saytni odamlarga ochishdan oldingi ro‘yxat bor. Har qatorda mavzu qaysi bobda tushuntirilgani yozilgan.
---

::: oddiy hujjat / Jadvallar / buyruqlar | server / Server / sozlaysiz | qulf / Ro‘yxat / ochishdan oldin
Elektrchining sumkasida sxema bor: qaysi sim qayerga. U ishni biladi, lekin tunda, shoshilganda sxemaga qaraydi. Bu sahifalar server va baza uchun shunday sxema.
- Kerakli buyruqni tez topasiz
- Saytni ochishdan oldin hammasini tekshirasiz
- Atamaning bobiga o‘tasiz
:::

## A. Atamalar lug‘ati

| Atama | Inglizcha | Ma’nosi | Bob |
|---|---|---|---|
| ACID | Atomicity, Consistency, Isolation, Durability | Tranzaksiyaning to‘rt va’dasi: hammasi yoki hech narsa, qoidalar buzilmaydi, boshqalar xalaqit bermaydi, saqlangani yo‘qolmaydi | 5 |
| Advisory lock | Advisory lock | Ma’nosini o‘zingiz beradigan qulf: “hisobotni faqat bitta server tuzsin” | 5 |
| Anti-join | Anti-join | “Jufti yo‘qlarini top”: vazifasi yo‘q odamlar | 3 |
| At-least-once | At-least-once delivery | Xabar kamida bir marta yetib boradi, ba’zan ikki marta | 8 |
| Backoff | Backoff | Qayta urinishlar orasida har safar uzoqroq kutish | 8 |
| B-tree | B-tree | Odatiy indeks: qiymatlar tartib bilan daraxtda turadi | 4 |
| Build context | Build context | `docker build` ga beriladigan papka; keraksizi `.dockerignore` da yoziladi | 9 |
| Bucket | Bucket | Obyekt omboridagi katta “idish”, fayllar shuning ichida | 13 |
| Burn rate | Burn rate | Xato byudjeti qanchalik tez sarflanayotgani | 12 |
| Cache-aside | Cache-aside | Avval keshga qarash, yo‘q bo‘lsa bazadan olib, keshga yozib qo‘yish; o‘zgarsa, o‘chirish | 7 |
| Cardinality | Cardinality | Nechta har xil qiymat borligi | 4, 12 |
| CTE | Common Table Expression | `WITH` bilan nom berilgan oraliq natija | 3 |
| Covering index | Covering index | Ichida kerakli hamma ustun bor indeks: jadvalga borish shart emas | 4 |
| Deadlock | Deadlock | Ikki tranzaksiya bir-birini kutib qolishi | 5 |
| DLQ | Dead letter queue | Hamma urinishi tugagan, odam ko‘rishi kerak bo‘lgan vazifalar | 8 |
| Drift | Schema drift | Bazaning haqiqiy tuzilishi yozib qo‘yilgandan farq qilib qolishi | 6, 11 |
| Dual write | Dual write | Ikki tizimga ketma-ket yozish: orada uzilsa, biri yozilmay qoladi | 8 |
| Error budget | Error budget | Qancha xatoga chidasa bo‘ladi: maqsad 99,5% bo‘lsa, 0,5% | 12 |
| Eviction | Eviction | Xotira to‘lganda Redis nimani o‘chirishi | 7 |
| Expand–contract | Expand–contract | Jadvalni saytni to‘xtatmasdan o‘zgartirish: qo‘shish → ko‘chirish → olib tashlash | 6, 11 |
| Egress | Egress | Ombordan yuklab olingan ma’lumot; bulutda ko‘pincha pullik | 13 |
| Erasure coding | Erasure coding | Faylni ehtiyot qismi bilan bir nechta diskka bo‘lib yozish: biri buzilsa ham tiklanadi | 13 |
| GIN | Generalized Inverted Index | “Ichida shu so‘z bormi?” uchun indeks: JSON, teglar, matn | 4 |
| Healthcheck | Healthcheck | “Tirikmisan?” deb vaqti-vaqti bilan tekshirish | 9, 12 |
| Histogram | Histogram | Qiymatlarni oraliqlarga bo‘lib sanash, p95 ni hisoblash uchun | 12 |
| Idempotency | Idempotency | Ikki marta bajarilsa ham, natija bir marta bajarilgandagidek | 8 |
| Image / layer | Image / layer | Dasturning tayyor qutisi va uning qatlamlari | 9 |
| Isolation level | Isolation level | Tranzaksiya boshqalarning o‘zgarishini qachon ko‘rishi | 5 |
| Keyset pagination | Keyset (cursor) pagination | “Oxirgi ko‘rganimdan keyingisini ber” deb sahifalash | 4 |
| Liveness / readiness | Liveness / readiness | “Tirikmi?” va “so‘rov qabul qila oladimi?” | 12 |
| Lost update | Lost update | Ikki kishi birga o‘zgartirganda birining ishi yo‘qolishi | 5 |
| Multi-stage build | Multi-stage build | Bir bosqichda yig‘ib, ikkinchisiga faqat tayyorini olish: image kichik bo‘ladi | 9 |
| MVCC | Multi-Version Concurrency Control | O‘zgarishda yangi nusxa yoziladi, shuning uchun o‘qiyotganlar kutmaydi | 5 |
| N+1 | N+1 query problem | Ro‘yxatga bitta, har elementiga yana bittadan so‘rov | 3, 6 |
| Normalization | Normalization | Har ma’lumotni faqat bitta joyda yozish | 2 |
| OIDC (CI) | OpenID Connect | CI bulutga doimiy kalitsiz, qisqa muddatli ruxsat bilan kirishi | 11 |
| Optimistic locking | Optimistic locking | Versiya raqami bilan “orada birov o‘zgartirmadimi?” deb tekshirish | 5 |
| Outbox | Transactional outbox | Xabarni o‘zgarish bilan birga bazaga yozib, keyin yuborish | 8 |
| Partial index | Partial index | Faqat ba’zi qatorlar uchun indeks | 4 |
| Reverse proxy | Reverse proxy | Dastur oldidagi “qabulxona”: shifrlash, tayyor fayllar, yo‘naltirish | 10 |
| RLS | Row-Level Security | Bazaning o‘zi begona tashkilot qatorlarini ko‘rsatmaydi | 5 |
| SARGable | Search ARGument-able | Indeks ishlay oladigan qilib yozilgan shart: ustun funksiya ichida emas | 4 |
| Shadow database | Shadow database | Migratsiyalarni solishtirish uchun vaqtincha bo‘sh baza | 6, 11 |
| SKIP LOCKED | SKIP LOCKED | Band qatorlarni o‘tkazib yuborish, navbat uchun | 5, 8 |
| SLI / SLO | Service Level Indicator / Objective | Nimani o‘lchaymiz va maqsad qancha: “99,5% javob 500 ms dan tez” | 12 |
| S3 API | Amazon S3 API | Obyekt omborlari tushunadigan umumiy buyruqlar | 13 |
| SigV4 | Signature Version 4 | S3 so‘roviga maxfiy kalit bilan imzo qo‘yish usuli | 13 |
| Span / trace | Span / trace | Trace — so‘rovning butun yo‘li, span — bitta qadami | 12 |
| Stampede | Cache stampede | Kesh tugaganda hamma so‘rov birdan bazaga borishi | 7 |
| Stalled job | Stalled job | Ishchi olib, javob bermay qo‘ygan vazifa; boshqasiga beriladi | 8 |
| Presigned URL | Presigned URL | Bitta faylga bir necha daqiqalik ruxsat beradigan imzolangan havola | 13 |
| TTL | Time to live | Kalit yoki kesh qancha vaqt yashashi | 7 |
| Multipart upload | Multipart upload | Katta faylni bo‘laklab yuklash | 13 |
| Obyekt ombori | Object storage | Fayllar uchun ombor: bucket ichida nomi bilan saqlanadi, papkalar yo‘q | 13 |
| Upsert | Upsert | “Bor bo‘lsa yangila, yo‘q bo‘lsa qo‘sh” | 3 |
| VACUUM | VACUUM | Bazadagi eski, keraksiz nusxalarni tozalash | 4, 5 |
| Volume | Volume | Konteyner o‘chsa ham qoladigan ma’lumot joyi | 9 |
| Window function | Window function | Qatorlarni yig‘masdan, har birining yoniga o‘rni yoki jamini yozish | 3 |
| WAL | Write-Ahead Log | Bazaning jurnali: o‘zgarish avval shu yerga yoziladi, shundan tiklanadi | 5 |

## B. Cheat sheet’lar

### SQL (PostgreSQL)

| Vazifa | Sintaksis | Bob |
|---|---|---|
| Filtr, tartib, sahifa | `SELECT … WHERE … ORDER BY created_at DESC, id DESC LIMIT 20` | 1, 4 |
| Guruhlash | `SELECT status, count(*) FROM tasks GROUP BY status HAVING count(*) > 5` | 1 |
| Shartli agregat | `count(*) FILTER (WHERE status = 'done')` | 1, 3 |
| JOIN | `FROM tasks t JOIN projects p ON p.id = t.project_id LEFT JOIN users u ON …` | 1 |
| Upsert | `INSERT … ON CONFLICT (key) DO UPDATE SET v = EXCLUDED.v` / `DO SELECT RETURNING *` (19) | 3 |
| Eski/yangi qiymat | `UPDATE … RETURNING old.status, new.status` (18) | 3, 13 |
| Window | `row_number() OVER (PARTITION BY project_id ORDER BY created_at DESC)` | 3 |
| Rekursiya | `WITH RECURSIVE tree AS (… UNION ALL …) SELECT …` | 3 |
| JSON | `data->>'key'`, `jsonb_build_object(…)`, `jsonb_agg(…)`, `@>` | 2, 3 |
| Navbat ishchisi | `SELECT … FOR UPDATE SKIP LOCKED LIMIT 10` | 5, 8 |
| Tenant konteksti | `SELECT set_config('app.org_id', $1, true)` + RLS siyosati | 5 |

### psql

| Buyruq | Nima |
|---|---|
| `\l`, `\c baza`, `\dn` | Bazalar, ulanish, sxemalar |
| `\dt`, `\d jadval`, `\di`, `\df` | Jadvallar, tuzilish, indekslar, funksiyalar |
| `\x auto`, `\timing on` | Keng natijalar vertikal, vaqtni ko‘rsatish |
| `\e`, `\i fayl.sql` | Tahrirlovchida yozish, fayldan bajarish |
| `\copy tasks TO 'tasks.csv' CSV HEADER` | Klient tomonda eksport |
| `SELECT * FROM pg_stat_activity WHERE state <> 'idle'` | Hozir nima bajarilmoqda |

### EXPLAIN o‘qish

| Rejada nima yozilgan | Ma’nosi | Nima qilish |
|---|---|---|
| `Seq Scan`, ko‘p qator tashlab yuborilgan | Butun jadval o‘qilgan | Indeks qo‘shish |
| `Index Scan` / `Index Only Scan` | Indeks ishlagan (Only — jadvalga bormagan) | Yaxshi |
| `Bitmap Heap Scan` | Ko‘proq qator, indeks orqali | Odatda yaxshi |
| `Sort` + `external merge` | Saralash xotiraga sig‘magan | `ORDER BY` ga mos indeks |
| `Nested Loop`, `loops` katta | Ichki qism juda ko‘p takrorlangan | `JOIN` ustuniga indeks |
| `rows=` taxmini haqiqatdan uzoq | Bazaning ma’lumoti eskirgan | `ANALYZE` |
| `shared read` ko‘p | Diskdan ko‘p o‘qilgan | Indeks yoki kesh |

### Prisma 7

| Buyruq / API | Nima | Bob |
|---|---|---|
| `prisma migrate dev --name x` | Lokal: migratsiya yaratish va qo‘llash | 6 |
| `prisma migrate deploy` | CI/production: qo‘llanmaganlarini qo‘llash | 6, 11 |
| `prisma migrate diff --from-migrations … --to-schema … --exit-code` | Drift tekshiruvi | 11 |
| `prisma generate` | Client’ni `output` ga generatsiya | 6, 9 |
| `findMany({ where, select, orderBy, take, cursor })` | Ro‘yxat, keyset | 6 |
| `$transaction(async tx => …, { isolationLevel })` | Interaktiv tranzaksiya | 6 |
| `$queryRaw` va `TypedSQL` | Xom SQL, tiplangan | 6 |
| `$extends({ query: … })` | Middleware o‘rniga (`$use` yo‘q) | 6 |

### Redis

| Buyruq | Nima | Bob |
|---|---|---|
| `SET k v EX 300 NX` | TTL bilan, faqat yo‘q bo‘lsa | 7 |
| `INCR k` + `EXPIRE k 60 NX` | Hisoblagich / belgilangan oyna | 7 |
| `ZADD`, `ZRANGE … REV WITHSCORES`, `ZREMRANGEBYSCORE` | Reyting, siljuvchi oyna | 7 |
| `DELEX k IFEQ token` (8.4+) | Xavfsiz qulf bo‘shatish | 7 |
| `SCAN 0 MATCH taskflow:* COUNT 100` | `KEYS` o‘rniga | 7 |
| `INFO memory`, `SLOWLOG GET 10`, `--bigkeys` | Diagnostika | 7 |

### Docker va Compose

| Buyruq | Nima | Bob |
|---|---|---|
| `docker build --target runtime -t api:dev .` | Bosqich bo‘yicha build | 9 |
| `docker history --no-trunc image` | Qatlamlar (sir qolmaganini tekshirish) | 9 |
| `docker compose up -d --watch` / `down` / `down -v` | Ko‘tarish (dev sinxron) / o‘chirish / volume’lar bilan | 9 |
| `docker compose logs -f api`, `ps`, `exec db psql -U taskflow` | Loglar, holat, konteyner ichida | 9 |
| `docker compose run --rm migrate` | Bir martalik servis | 9, 11 |
| `docker compose config` | Interpolyatsiyadan keyingi yakuniy fayl | 9 |
| `docker system df`, `docker image prune` | Disk joyi | 9 |

### nginx

| Direktiva | Nima | Bob |
|---|---|---|
| `try_files $uri $uri/ /index.html;` | SPA marshrutlari | 10 |
| `proxy_pass http://upstream;` (yo‘lsiz) | URI o‘zgarmaydi | 10 |
| `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;` | Mijoz IP’si | 10 |
| `add_header … always;` + `add_header_inherit merge;` (1.29.3+) | Xavfsizlik header’lari merosi | 10 |
| `limit_req_zone` / `limit_req zone=… burst=… nodelay;` | Chekkada rate limit | 10 |
| `nginx -t && nginx -s reload` | Tekshirish va uzilishsiz yuklash | 10 |

### GitHub Actions

| Kalit | Nima | Bob |
|---|---|---|
| `permissions: { contents: read }` | Minimal token huquqlari | 11 |
| `concurrency: { group, cancel-in-progress }` | Takroriy ishga tushishlarni boshqarish | 11 |
| `services:` | Job yonida PostgreSQL/Redis | 11 |
| `uses: owner/action@<40 belgili SHA> # vX.Y.Z` | Mahkamlangan action | 11 |
| `env: { TITLE: ${{ github.event.pull_request.title }} }` | Ishonchsiz kirish — faqat env orqali | 11 |
| `environment: { name: production, url }` | Himoyalangan deploy muhiti | 11 |

### PromQL

| So‘rov | Nima | Bob |
|---|---|---|
| `sum(rate(http_requests_total[5m]))` | Sekundiga so‘rovlar | 12 |
| `sum(rate(http_requests_total{status_class="5xx"}[5m])) / sum(rate(http_requests_total[5m]))` | Xatolar ulushi | 12 |
| `histogram_quantile(0.95, sum by (le, route) (rate(http_request_duration_seconds_bucket[5m])))` | p95 kechikish | 12 |
| `max(bullmq_queue_oldest_waiting_seconds) by (queue)` | Navbat yoshi | 8, 12 |
| `increase(x_total[1h])` | Soatdagi o‘sish | 12 |

## C. Capstone: ma’lumotlar va infratuzilma tekshiruv ro‘yxati

| Talab | Bob | ✓ |
|---|---|---|
| Jadvallar: `id`, `NOT NULL`, `CHECK`, `UNIQUE`, tashqi kalitlar, vaqt — `timestamptz` | 2 | ☐ |
| Tashkilotlar ajratilgan: har jadvalda `org_id`, ikki ustunli kalit, RLS | 2, 5 | ☐ |
| Asosiy so‘rovlar `EXPLAIN` bilan tekshirilgan, indekslar bor; cursor bilan sahifalash | 4 | ☐ |
| Bir vaqtda o‘zgartirish hal qilingan: versiya raqami yoki qulf | 5 | ☐ |
| Prisma 7 sozlangan, migratsiyalar repo’da | 6 | ☐ |
| Migratsiyalar eski kodni buzmaydi, CI’da tekshiriladi | 6, 11 | ☐ |
| Redis: kalit nomlari, muddatlar, o‘zgarsa o‘chirish, so‘rovlarni cheklash | 7 | ☐ |
| Navbat: takrorga chidamli, qayta urinish, bo‘lmaganlar kuzatiladi, outbox | 8 | ☐ |
| Docker: ko‘p bosqichli, `USER node`, `HEALTHCHECK`, `.dockerignore`, ichida parol yo‘q | 9 | ☐ |
| Compose: tayyorlikni kutish, migratsiya, ichki tarmoq, volume’lar | 9 | ☐ |
| nginx yoki Caddy: `https` o‘zi yangilanadi, `/api`, himoya headerlari, cheklov | 10 | ☐ |
| CI: testlar haqiqiy baza bilan, qadamlar aniq raqam bilan, kam huquq | 11 | ☐ |
| CD: image aniq raqam bilan, migratsiya → chiqarish → tekshirish, orqaga qaytish yo‘li bor | 11 | ☐ |
| Kuzatuv: jurnal JSON’da, sonlar, so‘rov yo‘llari, Sentry, “tirikmisan?” | 12 | ☐ |
| Ogohlantirishlar: xato, sekinlik, navbat, disk, sertifikat; har biriga nima qilish yozilgan | 12 | ☐ |
| Zaxira: har kuni, boshqa joyda, **oyda bir marta tiklab ko‘riladi** | 5, 12 | ☐ |

## D. Production’ga chiqishdan oldin

| # | Tekshiruv |
|---|---|
| 1 | `.env` faqat serverda; parollar repo’da, image’da va jurnalda yo‘q |
| 2 | Tashqariga faqat 80 va 443 ochiq; baza, Redis, `/metrics` ichkarida |
| 3 | Zaxira avtomatik va **tiklab ko‘rilgan**; qancha ma’lumot yo‘qolsa chidaymiz va necha soatda tiklaymiz — yozilgan |
| 4 | Chiqarish va orqaga qaytish sinov serverida bir marta qilib ko‘rilgan |
| 5 | Sayt tashqaridan ham tekshiriladi, muhim xabar telefonga keladi |
| 6 | Yozib qo‘yilgan: disk to‘lsa, navbat to‘xtasa, sertifikat tugasa, orqaga qaytish kerak bo‘lsa nima qilinadi |
| 7 | Image, PostgreSQL va nginx’ni yangilash jadvali bor |
| 8 | Fayllar: bucket yopiq, havolalar qisqa muddatli, keraksizlari tozalanadi, zaxirasi bor |

## E. Keyingi tom

| Tom | Mavzular | Bu tomdan nimaga tayanadi |
|---|---|---|
| **4-tom — AI Engineering** | AI modellarni kod orqali ishlatish, yaxshi ko‘rsatma yozish, o‘z hujjatlaringizdan javob topish (RAG), agentlar, MCP, xavfsizlik, sifatini o‘lchash | PostgreSQL va indekslar (1–4), navbatlar (8), Redis (7), kuzatuv (12), CI/CD (11) |

::: src
- [PostgreSQL 19 hujjatlari](https://www.postgresql.org/docs/19/)
- [Use The Index, Luke](https://use-the-index-luke.com/)
- [Prisma hujjatlari](https://www.prisma.io/docs)
- [Redis commands](https://redis.io/docs/latest/commands/)
- [Docker hujjatlari](https://docs.docker.com/)
- [nginx hujjatlari](https://nginx.org/en/docs/)
- [GitHub Actions hujjatlari](https://docs.github.com/actions)
- [Prometheus: Querying basics](https://prometheus.io/docs/prometheus/latest/querying/basics/)
- [Google SRE kitoblari](https://sre.google/books/)
:::
