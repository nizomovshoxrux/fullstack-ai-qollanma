---
num: 14
title: Yangiliklar: ma’lumotlar va DevOps ekotizimi 2026-yil dekabr holatida
short: Yangiliklar
en: What changed in data and DevOps, 2025–2026
zone: blue
zonename: Ma’lumotnoma
roadmap: har oy qayta ko‘rib chiqish
time: 2 soat
versions: holat — 2026-yil 25-dekabr
lead: Baza va serverlar saytga qaraganda sekinroq o‘zgaradi, lekin har o‘zgarishi qimmatroq: baza versiyasini yangilash uchun reja va zaxira kerak. So‘nggi 15 oyda PostgreSQL’ning ikki yangi versiyasi chiqdi, Prisma qaytadan yozildi, MinIO’ning bepul versiyasi to‘xtadi, GitHub xavfli sozlamani o‘chirdi. Bobda shularning hammasi bir joyda: nima o‘zgardi, TaskFlow’ga ta’siri va xavfsiz yangilash tartibi.
---

::: oddiy hdd / Baza / yangi versiya | hujjat / Reja / zaxira bilan | server / Server / xavfsiz yangilanadi
Yurak jarrohligini shoshib qilishmaydi: avval tahlil, zaxira qon, keyin operatsiya. Bazani yangilash ham shunga o‘xshaydi. Bob nima o‘zgarganini aytadi va har biriga shoshilinchmi yoki kutsa bo‘ladimi — belgilab beradi.
- Nima o‘zgarganini bir joyda ko‘rasiz
- Bazani yangilash rejasini tuzasiz
- Xavfli sozlamalarni almashtirasiz
:::

## 15 oylik xronologiya

::: sim yangilik-data | O‘n olti voqea: baza, kesh, konteyner, CI va kuzatuvda nima o‘zgardi.
:::

## Joriy versiyalar

**EOL** — bu versiyaga endi tuzatish chiqmaydi degani, yangilash shart.

| Texnologiya | Holati (2026-12-25) | Izoh | Bob |
|---|---|---|---|
| PostgreSQL | **19.0** (2026-11-19); 18.7, 17.12 | 14 — 2026-11-12 dan EOL; 15 — 2027-yil noyabrgacha | 1–5 |
| Prisma ORM | **8.0** (2026-12-22); 7.10 | 8 da so‘rovlar boshqacha, faqat PostgreSQL uchun tayyor; 6 — EOL | 6 |
| Drizzle / Kysely / TypeORM | 0.45 / 0.29 / 1.1 | Prisma o‘rniga ishlatsa bo‘ladi | 6 |
| Redis | **8.12** (2026-11) | Yangi buyruqlar: `DELEX`, `INCREX` | 7 |
| Valkey | **9.1** (2026-05) | Redis’ning to‘liq ochiq nusxasi | 7 |
| node-redis / ioredis | 6.4 / 6.2 | BullMQ ioredis ishlatadi | 7–8 |
| BullMQ / pg-boss | **6.9** / 12.43 | BullMQ PostgreSQL bilan ham ishlaydi | 8 |
| Docker Engine / Compose | **29.10** / **5.8** | — | 9 |
| nginx | **1.30.8** / sinov tarmog‘i 1.31.10 | Noyabrda xavfsizlik teshiklari yopildi | 10 |
| Caddy / Traefik | 2.11 / 3.8 | `https` o‘zi sozlanadi | 10 |
| GitHub Actions | checkout v7, setup-node v7, build-push v7 | `ubuntu-latest` endi 26.04 | 11 |
| OpenTelemetry JS | **3.x** | Node 22.15+ | 12 |
| Prometheus / Grafana | 3.16 / 13.3 | — | 12 |
| pino / Sentry JS | 10 / 11 | — | 12 |
| MinIO (bepul) | rivojlanishi to‘xtagan | Davomi — **Silo** (`pgsty/silo`, RELEASE.2026-08-06) | 13 |

## PostgreSQL 18 va 19

::: new PostgreSQL 18 (2025-sentabr) va 19 (2026-noyabr)
- **18:** o‘qish 2–3 baravargacha tez; `uuidv7()`; `UPDATE` dan eski va yangi qiymatni birga olish; vaqt oraliqlari ustma-ust tushmasin degan kalit (`WITHOUT OVERLAPS`); yangi versiyaga o‘tgandan keyin baza darhol tez ishlaydi; eski `md5` parollar o‘rniga SCRAM.
- **19:** “bor bo‘lsa ol, yo‘q bo‘lsa yarat” (`ON CONFLICT DO SELECT`); jadvalni to‘xtatmasdan siqish (`REPACK (CONCURRENTLY)`); `lag`/`lead` da bo‘shlarni o‘tkazib yuborish; tashqi kalit tekshiruvi tezlashdi.
- **Docker’da diqqat** (18 dan): volume `/var/lib/postgresql` ga ulanadi. Eski `…/data` yo‘li qolsa, baza **bo‘m-bo‘sh** ochiladi (9-bob).
:::

**TaskFlow uchun:** yangi loyiha — PG 19 yoki 18; `id` lar — `uuidv7()`. Bazangiz 14 da bo‘lsa, unga endi tuzatish chiqmaydi, yangilash rejasini tuzing (mashqlarda bor).

## ORM va ma’lumotlarga kirish

Kod bilan baza orasidagi kutubxonalarda nima o‘zgardi. Prisma ishlatsangiz, birinchi bandni albatta o‘qing.

- **Prisma 7** (2025-noyabr) to‘liq TypeScript’da. **Prisma 6** ga xavfsizlik tuzatishlari ham chiqmaydi. **Prisma 8** (2026-12-22) qaytadan yozilgan va hozircha faqat PostgreSQL uchun tayyor. `npm i prisma` endi 8 ni o‘rnatadi, mavjud loyihada `@7` deb yozib qo‘ying; 7 yana 18 oy tuzatib boriladi.
- **Prisma Accelerate** alohida xizmat sifatida 2026-12-01 da yopildi: ulanishlarni PgBouncer yoki Prisma Postgres’ga o‘tkazing.
- **Drizzle** 1.0 ga yaqinlashyapti, **Kysely 0.29** va **TypeORM 1.x** ham rivojlanyapti.

## Kesh va navbatlar

Tez xotira va orqa fondagi ishlar uchun ishlatiladigan dasturlar:

- **Redis 8.x** — har uch oyda yangi versiya. Eng foydalilari: 8.4 da qulfni xavfsiz ochish (`DELEX`), 8.8 da so‘rovlarni cheklash uchun bitta buyruq (`INCREX`).
- **Valkey 9.0** va **9.1**: kamroq xotira, sertifikatlarni o‘zi yangilaydi.
- **BullMQ 6** (2026-iyul): navbat PostgreSQL’da ham bo‘ladi; `repeat` o‘rniga job scheduler. **pg-boss 12**: vazifani bazadagi o‘zgarish bilan bitta tranzaksiyada qo‘shadi, outbox kerak emas.

## Konteynerlar, proxy va TLS

Dasturni qadoqlaydigan, tashqaridan himoya qiladigan va `https` beradigan vositalar:

- **Docker Engine 29** (2025-11): image’lar yangi usulda saqlanadi.
- **Compose v5** (2025-12): 2.40 dan keyin darhol 5; ishlatilishi o‘zgarmadi.
- **nginx 1.30** (2026-04): ichkariga ulanishlar o‘zi tezlashadi, `add_header_inherit` header tuzog‘ini hal qiladi. nginx sertifikatni ham o‘zi olishi mumkin (ACME moduli).
- **`https` sertifikatlari qisqaryapti:** Let’s Encrypt 90 kundan 64 (2027-02), keyin 45 kunga (2028-02) o‘tadi. Avtomatik yangilash shart.

## CI/CD

Kodni o‘zi tekshirib, o‘zi chiqaradigan xizmatlarda nima yangi:

- **GitHub Actions:** arzonlashdi; jadvalda vaqt mintaqasi bor; qadamlar bir vaqtda bajarilishi mumkin; ochiq repo’larda xavfli `pull_request_target` 2026-12-02 dan odatda o‘chiq; `ubuntu-latest` — Ubuntu 26.04.
- **Tayyor qadamlar:** `checkout@v7` begona odamning kodini xavfli joyda ishga tushirishga yo‘l qo‘ymaydi.

## Kuzatuv

Serverning ahvolini ko‘rsatib turadigan asboblar:

- **OpenTelemetry JS 3.0** (2026-11): Node 22.15+, sozlash qisqardi (`startNodeSdk()`).
- **Grafana 13**, **Prometheus 3.x**, **Sentry JS 11**, **pino 10** chiqdi.

## Obyekt ombori

Fayllar saqlanadigan joyda eng katta o‘zgarish shu yili bo‘ldi: bepul MinIO tarqatilmay qoldi.

- **MinIO** ning bepul versiyasi: 2025-oktyabrdan tayyor image’lar yo‘q, dekabrdan rivojlanmaydi, 2026-yilda repo yopildi.
- **Silo** — uning davomi, buyruq va fayllari bir xil.
- **O‘rniga:** o‘z serveringizda SeaweedFS, Garage, RustFS; tayyor xizmatlardan Cloudflare R2 da yuklab olish bepul (13-bob).

## Xavfsizlik voqealari

| Nima | Nima bo‘ldi | Saboq | Bob |
|---|---|---|---|
| **RediShell** (CVE-2025-49844, 2025-10) | Redis’dagi 13 yillik xato: ichkariga kira olgan odam serverda buyruq bajara olgan | Redis internetga ochiq bo‘lmasin, tez yangilang | 7 |
| **PostgreSQL teshiklari** (2026) | Yil davomida ~90 ta; begona zaxira faylini tiklash orqali ham buyruq bajarilishi mumkin edi | Kichik yangilanishlarni har uch oyda o‘rnating, begona dump’ni tiklamang | 5 |
| **nginx** (2026-10/11) | HTTP/2, HTTP/3 va `try_files` + `alias` dagi teshiklar | `nginx:stable-alpine` ni yangilab turing | 10 |
| **tj-actions/changed-files** (2025-03) | Mashhur tayyor qadam buzildi, repo’larning kalitlari jurnallarga chiqdi | Qadamlarni aniq raqam bilan yozing | 11 |
| **Shai-Hulud** (2025-09, 2025-11) | npm’dagi o‘zi tarqaladigan qurt kalitlarni o‘g‘irladi | `npm ci --ignore-scripts`, yangi versiyani darhol o‘rnatmang (2-tom) | 9, 11 |

## Yangiliklarni qanday kuzatish

| Qayerdan | Nima bilasiz | Qanchada bir |
|---|---|---|
| **postgresql.org/about/news** | Yangi va xavfsizlik versiyalari | Uch oyda bir chiqadi |
| **postgresql.org/support/versioning**, **endoflife.date** (`/postgresql`, `/redis`, `/nginx`, `/nodejs`) | Qaysi versiya qachon to‘xtaydi | Uch oyda |
| GitHub → Watch → **Releases**: `prisma/prisma`, `taskforcesh/bullmq`, `docker/compose`, `nginx/nginx` | Yangi versiyalar | O‘zi xabar beradi |
| **GitHub Changelog** | CI’dagi o‘zgarishlar | Haftada |
| **Dependabot / Renovate** | Loyihangizdagi eski paket va image’lar | Haftada |
| Postgres Weekly, SRE Weekly | Umumiy ko‘rinish | Haftada |

::: rule Ma’lumotlar va infratuzilmani yangilash strategiyasi
1) **PostgreSQL’ning kichik versiyasi** (18.6 → 18.7) — har uch oyda, xavfsizlik tuzatishi bo‘lsa 1–2 haftada: image versiyasini almashtirib, qayta ishga tushirasiz. 2) **Katta versiyasi** (18 → 19) — muddati tugashidan kamida 6 oy oldin: avval sinov serverida, zaxiradan tiklab ko‘rib, testlarni yangi versiyada o‘tkazib. 3) **ORM’ning katta versiyasi** — alohida branch’da, qo‘llanmasini o‘qib. 4) **Image’lar** — Dependabot orqali. 5) **CI qadamlari** — aniq raqam bilan, yangisini bir necha kun kutib. 6) Har katta yangilanishni yozib qo‘ying (ADR) va orqaga qaytish rejasi bo‘lsin.
:::

## Mashqlar

:::: ex oson | PG 18: uuidv7 va virtual ustunlar
Hisob-fakturalar uchun `invoices` jadvalini yarating:

- `id uuid` — o‘zi yaratiladi: `uuidv7()`;
- `net int NOT NULL` — soliqsiz summa, so‘mda;
- `vat` — soliq, o‘qilganda hisoblanadi (**virtual** generated): `net * 12 / 100`;
- `gross` — jami, yozilganda hisoblanib saqlanadi (**stored** generated): `net + net * 12 / 100`.

Keyin ikkita qator qo‘shing: `net` 1000 va 2500.
::: ans
```sql
CREATE TABLE invoices (
  id    uuid PRIMARY KEY DEFAULT uuidv7(),
  net   int  NOT NULL,
  vat   int  GENERATED ALWAYS AS (net * 12 / 100) VIRTUAL,
  gross int  GENERATED ALWAYS AS (net + net * 12 / 100) STORED
);
INSERT INTO invoices (net) VALUES (1000);
INSERT INTO invoices (net) VALUES (2500);
```
Virtual ustun diskda saqlanmaydi — o‘qilganda hisoblanadi (yozish arzon, o‘qish biroz qimmat); stored — yozishda hisoblanib saqlanadi va indekslanadi. `uuidv7` vaqt bo‘yicha o‘sadi — `ORDER BY id` qo‘shilish tartibini beradi.
:::
::::

:::: ex o‘rta | RETURNING old/new bilan audit
Bitta so‘rovda: 1-loyihadagi `done` bo‘lmagan barcha vazifalarni `done` qiling va har o‘zgargan vazifa uchun `task_audit (task_id, old_status, new_status)` ga yozuv qo‘shing (PG 18: `RETURNING old.status, new.status` + CTE).
::: ans
```sql
WITH changed AS (
  UPDATE tasks SET status = 'done'
  WHERE project_id = 1 AND status <> 'done'
  RETURNING id, old.status AS old_status, new.status AS new_status
)
INSERT INTO task_audit (task_id, old_status, new_status)
SELECT id, old_status, new_status FROM changed;
```
PG 18 gacha eski qiymatni olish uchun trigger yoki `UPDATE … FROM (SELECT … FOR UPDATE)` kerak edi.
:::
::::

:::: ex o‘rta | Qo‘llab-quvvatlash muddatlari
Loyihada ishlatilgan dasturlarning qaysi biri tez orada yangilanmay qoladi? `eolReport(stack, today, horizonDays = 180)` ni yozing. `stack` — `[{ name, version }]`, muddatlar starter’dagi `EOL` jadvalida.

Har biri uchun `{ name, version, eol, daysLeft, status }`:

- muddati o‘tgan — `'eol'`;
- `horizonDays` kun ichida tugaydi — `'soon'`;
- hali bor — `'ok'`;
- jadvalda yo‘q yoki muddati noma’lum (`null`) — `'unknown'`, `daysLeft: null`.

Tartib: `eol` sanasi bo‘yicha o‘sish, noma’lumlar oxirida.
::: ans
```js
function eolReport(stack, today, horizonDays = 180) {
  const DAY = 86_400_000
  const t = Date.parse(today)
  const rows = stack.map(({ name, version }) => {
    const eol = (EOL[name] || {})[version] ?? null
    if (!eol) return { name, version, eol: null, daysLeft: null, status: 'unknown' }
    const daysLeft = Math.round((Date.parse(eol) - t) / DAY)
    const status = daysLeft < 0 ? 'eol' : daysLeft <= horizonDays ? 'soon' : 'ok'
    return { name, version, eol, daysLeft, status }
  })
  return rows.sort((a, b) => (a.eol === null) - (b.eol === null) || (a.eol || '').localeCompare(b.eol || ''))
}
```
:::
::::

:::: ex o‘rta | Eski compose faylini yangilash
2023-yilda yozilgan `docker-compose.yml` ni bugungi talablarga moslang:

- `version` qatorini olib tashlang: Compose v5 uni o‘qimaydi va ogohlantiradi;
- `postgres:16` → `postgres:18-alpine`, volume — `pgdata:/var/lib/postgresql` (18-versiyadan joyi o‘zgargan);
- `redis:latest` → `redis:8-alpine`: versiya aniq bo‘lsin;
- `links` ni olib tashlang: servis nomi o‘zi manzil bo‘lib ishlaydi;
- `api` tayyor bo‘lishini kutsin: `db: service_healthy` (bazaga `pg_isready` tekshiruvi qo‘shing) va `redis: service_started`.
::: ans
```yaml
services:
  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?kerak}
    volumes:
      - pgdata:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      retries: 20

  redis:
    image: redis:8-alpine

  api:
    build: ./api
    environment:
      DATABASE_URL: postgresql://postgres:${POSTGRES_PASSWORD}@db:5432/postgres
      REDIS_URL: redis://redis:6379
    depends_on:
      db: { condition: service_healthy }
      redis: { condition: service_started }

volumes:
  pgdata:
```
**Diqqat:** image tag’ini 16 → 18 ga o‘zgartirish ma’lumotni yangilamaydi — PostgreSQL major’lar orasida ma’lumot papkasi formati mos emas. Avval `pg_dump`/`pg_restore` yoki `pg_upgrade` (alohida konteynerda), keyin yangi volume.
:::
::::

:::: ex o‘rta | PostgreSQL 14 dan chiqish
Mijozning TaskFlow nusxasi PostgreSQL 14 da (2026-11-12 dan EOL), baza 120 GB, kechasi 30 daqiqa to‘xtashga ruxsat bor, `pg_trgm` va `btree_gist` kengaytmalari ishlatiladi. 19 ga o‘tish rejasini tuzing: qaysi usul, qanday tekshiruvlar, ilova tomonida nimalar, qaytish rejasi.
::: ans
**Usul:** 120 GB va 30 daqiqa — `pg_upgrade --link` (hard link, ma’lumot ko‘chirilmaydi, daqiqalar) mos; to‘xtashsiz kerak bo‘lsa — logical replication (14 → 19 obuna, sinxronlangach ilovani almashtirish). **Tayyorgarlik:** 1) zaxira va **tiklash sinovi** (zaxira bor deb emas, tiklandi deb ishonish); 2) staging’da production nusxasida `pg_upgrade --check`, kengaytmalar 19 uchun mavjudligi (`pg_trgm`, `btree_gist` — contrib, bor); 3) ilova testlari 19 da (CI matrix: `postgres:19-alpine`), eskirgan narsalar: `md5` parollar → SCRAM, 19 da JIT o‘chiq (tezlik o‘zgarishini tekshirish), `EXPLAIN` bilan asosiy so‘rovlar rejasi; 4) Prisma/driver versiyalari 19 ni qo‘llab-quvvatlashi. **Kecha:** ilovani to‘xtatish (maintenance sahifa) → oxirgi zaxira → `pg_upgrade --link` → ishga tushirish → `vacuumdb --analyze-in-stages` (18+ statistikani saqlaydi, lekin kengaytma statistikasi uchun foydali) → smoke testlar → ilovani yoqish. **Qaytish:** `--link` dan keyin eski klaster ishga tushirilsa, yangi klaster buziladi — shuning uchun qaytish yo‘li **zaxiradan tiklash** yoki `--link` siz (`--copy`/`--clone`) rejim; buni oldindan tanlang. Keyin: 19.x minor’larni har chorak, keyingi major — 2–3 yildan keyin, EOL’dan oldin.
:::
::::

:::: ex oson | Prisma 6 qoldi
Loyihangiz Prisma 6.19 da, `prisma-client-js` generatori, `.env` dagi `DATABASE_URL` va CommonJS. Prisma 6 — 2026-11-19 dan EOL. Prisma 7 ga o‘tish uchun nimalar o‘zgaradi (6-bob) va qaysi tartibda qilasiz?
::: ans
1) **Node va TypeScript:** Prisma 7 talab qilgan Node (20.19+/22.12+) va TS versiyasi. 2) **ESM:** loyiha yoki hech bo‘lmaganda Prisma client import qilinadigan joy ESM bilan ishlashi; NestJS 12 allaqachon ESM. 3) **Generator:** `prisma-client-js` → `prisma-client` va majburiy `output` (client endi `node_modules` da emas, loyiha ichida); import yo‘llari o‘zgaradi. 4) **`prisma.config.ts`:** schema yo‘li, migratsiyalar, `datasource.url` (`.env` avtomatik yuklanmaydi — `dotenv` yoki `--env-file`). 5) **Driver adapter:** `@prisma/adapter-pg` bilan `new PrismaClient({ adapter })`. 6) **Olib tashlanganlar:** `$use` middleware → client extensions; `migrate dev` endi seed va generate qilmaydi — skriptlarni yangilash. 7) Testlar va CI (`prisma generate` qadami, shadow baza), staging, keyin production. Generatsiya qilingan SQL o‘zgarmaganini `migrate diff` bilan tekshirish.
:::
::::

:::: ex o‘rta | BullMQ’ni PostgreSQL’ga ko‘chiramizmi?
Jamoada taklif: “BullMQ 6 PostgreSQL’da ishlaydi — Redis’dan butunlay voz kechamiz”. TaskFlow’da Redis kesh, rate limit, sessiyalar qora ro‘yxati va BullMQ uchun ishlatiladi; navbatda kuniga ~200 ming vazifa. Qaror uchun qanday savollarni berasiz va qanday tavsiya berasiz?
::: ans
**Savollar:** 1) Redis faqat navbat uchunmi? Yo‘q — kesh, rate limit va qora ro‘yxat ham unga bog‘liq; ularni PostgreSQL’ga ko‘chirish (UNLOGGED jadvallar, advisory qulflar) mumkin, lekin kechikish va yuklama oshadi. Redis baribir qolsa, navbatni ko‘chirishdan foyda kam. 2) Yuklama: kuniga 200 ming ≈ sekundiga ~2–3 (cho‘qqida 20–50) — PG backend’i uchun yetarli, lekin baza allaqachon asosiy yuklamani ko‘taradi; vazifa jadvallari autovacuum va WAL’ga ta’sir qiladi. 3) Kafolatlar: PG backend bizning biznes tranzaksiyamizga qo‘shilmaydi (alohida ulanish) — outbox muammosini hal qilmaydi; buni pg-boss (`fromPrisma(tx)`) qiladi. 4) Eksperimentallik: PG backend 2026-yil o‘rtasida chiqqan, ba’zi imkoniyatlar (masalan, Relay) farq qiladi. 5) Operatsion narx: bitta servis kam (zaxira, monitoring, yangilash). **Tavsiya:** hozir Redis’da qolish; yangi, kichik servis yoki Redis’siz muhit (on-prem mijoz) uchun — PG backend; outbox’ni soddalashtirish kerak bo‘lsa — pg-boss. Qaror — ADR’da, yuklama sinovi (k6) natijalari bilan.
:::
::::

::: q
1. PostgreSQL 18 va 19 dagi uchta eng foydali yangilik TaskFlow uchun qaysilar va nega?
   = - **`uuidv7()`** (18) — vaqt bo‘yicha tartiblangan ID: tashqariga chiqarish xavfsiz, indeks esa sochilmaydi.
   - **`ON CONFLICT DO SELECT`** (19) — “ol yoki yarat” bitta so‘rovda, soxta `UPDATE` siz.
   - **Asinxron I/O** (18) — katta skanlar tezroq, kodga tegmasdan.

   Yaqin nomzodlar: `RETURNING old.*, new.*` (audit uchun) va `WITHOUT OVERLAPS`.
2. PostgreSQL minor va major yangilash farqi; `pg_upgrade` va logical replication qachon?
   = **Minor** (18.6 → 18.7) — faqat tuzatishlar, ma’lumot formati bir xil: yangi image va qayta ishga tushirish, har chorakda. **Major** (17 → 18) — ma’lumotlar papkasi mos emas. `pg_upgrade --link` — bir necha daqiqa to‘xtash bilan, ko‘pchilikka yetadi. Logical replication — yangi versiyali nusxa parallel to‘ldiriladi va deyarli to‘xtamasdan almashtiriladi: katta yoki to‘xtata olmaydigan baza uchun.
3. Prisma 6 EOL nimani anglatadi va 7 ga o‘tishning asosiy qadamlari?
   = 2026-yil 19-noyabrdan Prisma 6 ga xavfsizlik tuzatishlari chiqmaydi. O‘tish: Node va TypeScript versiyasini moslash → generatorni `prisma-client` ga almashtirib `output` berish → `prisma.config.ts` → driver adapter (`@prisma/adapter-pg`) → `$use` o‘rniga Client Extensions → import yo‘llarini yangilash → testlar va staging.
4. BullMQ 6 PostgreSQL backend’i va pg-boss tranzaksiya adapterlari qaysi muammolarni hal qiladi?
   = BullMQ 6 — Redis’siz loyihada ham o‘sha API: alohida servis ko‘tarish shart emas, keyin Redis’ga o‘tish oson. pg-boss’ning tranzaksiya adapterlari — Prisma, Drizzle yoki Kysely tranzaksiyasi **ichida** vazifa qo‘shish: dual write muammosi va alohida outbox jadvali yo‘qoladi.
5. Compose v5 va PostgreSQL 18 Docker image’idagi qaysi o‘zgarishlar mavjud konfiguratsiyalarga ta’sir qiladi?
   = Compose v5 `version:` maydonini e’tiborsiz qoldiradi (ogohlantiradi), build’ni Bake orqali bajaradi. PostgreSQL 18+ image’ida ma’lumot `/var/lib/postgresql/18/docker` da, volume esa `/var/lib/postgresql` ga ulanadi: eski `…/data` mount’i bilan yangi versiya **bo‘sh baza** bilan ko‘tariladi. Major versiyani almashtirishdan oldin zaxira nusxa oling.
6. `add_header_inherit` qaysi eski muammoni hal qiladi?
   = Ichki blokdagi bitta `add_header` tashqi blokdagi hamma header’ni bekor qilishini. `add_header_inherit merge;` bilan ular qo‘shiladi: CSP va HSTS’ni `server` darajasida bir marta yozib, `/assets/` ga faqat `Cache-Control` qo‘shsangiz bo‘ladi.
7. Sertifikat muddatlarining qisqarishi operatsion jihatdan nimani talab qiladi?
   = Yangilash butunlay avtomatik bo‘lishi (ACME), yangi sertifikat nginx’ga qayta yuklanishi va **yangilanmay qolgani** haqida alert bo‘lishi kerak — 47 kunlik sertifikatda bir marta e’tiborsizlik saytni to‘xtatadi. Qo‘lda o‘rnatilgan joylar (eski server, ichki tizim, mobil ilovadagi pinning) ro‘yxatga olinadi.
8. GitHub Actions’dagi xavfsizlik o‘zgarishlari (checkout v7, execution protections) qaysi hujumlarga qarshi?
   = “Pwn request”larga: begona fork PR’i asosiy repo sirlari bilan ishga tushib, kodni bajarishi. `checkout@v7` `pull_request_target` da fork kodini olishni rad etadi, ochiq repolarda bu hodisaning o‘zi standart o‘chirildi, execution protections esa kim va qaysi hodisa workflow’ni boshlashi mumkinligini siyosat bilan cheklaydi.
9. Yangiliklarni kuzatish uchun qaysi manbalar va avtomatika kerak?
   = Birlamchi: postgresql.org yangiliklari, GitHub Releases va Security advisories (`prisma`, `bullmq`, `compose`, `nginx`), nginx va Redis blogi. Muddatlar — endoflife.date. Avtomatika: Dependabot yoki Renovate (kutish muddati bilan), image skaneri, CI’da migratsiya va testlar yangi versiyada. Chorakda bir marta bitta odam qisqa sharh qilib, vazifalarga aylantiradi.
:::

::: src
- [PostgreSQL 19 Released](https://www.postgresql.org/about/news/postgresql-19-released-3449/)
- [PostgreSQL: Versioning Policy](https://www.postgresql.org/support/versioning/)
- [PostgreSQL: Security Information](https://www.postgresql.org/support/security/)
- [Prisma ORM 8 (2026-12-23)](https://www.prisma.io/blog/prisma-orm-8)
- [Prisma: Releases](https://github.com/prisma/prisma/releases)
- [BullMQ changelog](https://docs.bullmq.io/changelog)
- [Docker Engine 29 release notes](https://docs.docker.com/engine/release-notes/29/)
- [nginx CHANGES](https://nginx.org/en/CHANGES)
- [Let’s Encrypt: From 90 to 45 days](https://letsencrypt.org/2025/12/02/from-90-to-45)
- [GitHub Changelog: Actions](https://github.blog/changelog/label/actions/)
- [Redis CVE-2025-49844 (NVD)](https://nvd.nist.gov/vuln/detail/CVE-2025-49844)
- [endoflife.date](https://endoflife.date/)
:::
