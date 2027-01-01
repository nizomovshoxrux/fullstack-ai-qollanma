---
num: 0
title: 3-tom haqida: ma’lumotlar va infratuzilma
short: Kirish
en: How this volume works
zone: blue
zonename: Kirish
roadmap: 9–11-haftalar · capstone
time: 30 daqiqa
versions: PostgreSQL 19 · Prisma 7 · Redis 8 / Valkey 9 · Docker · GitHub Actions
lead: 2-tomda TaskFlow ma’lumotni xotirada saqlagan edi: server qayta ishga tushsa, hammasi yo‘qolardi. Bu tomda ikki narsa qilamiz: ma’lumotni **bazada** doimiy saqlaymiz va ilovani **haqiqiy serverga** chiqaramiz. SQL mashqlari shu yerning o‘zida, brauzerda ishlaydigan haqiqiy PostgreSQL’da tekshiriladi.
---

::: oddiy server / API / ishlaydi | hdd / Baza / eslab qoladi | konteyner / Docker / qutiga joylaydi | javon / Server xonasi / odamlarga ochiladi
Daftarga yozilmagan qarz bir haftada esdan chiqadi. Xotirada turgan ma’lumot ham server o‘chishi bilan yo‘qoladi. Bu tomda TaskFlow daftarli bo‘ladi (baza), keyin esa uyingizdan chiqib, haqiqiy do‘konga ko‘chadi (server).
- Ma’lumotni doimiy saqlashni o‘rganasiz
- Loyihani internetga chiqarasiz
- Bobma-bob nima qo‘shilishini ko‘rasiz
:::

## Bu tom nimani beradi

Tomning birinchi yarmi — ma’lumot bilan ishlash, ikkinchi yarmi — dasturni serverda yuritish. Tom oxirida quyidagilarni qila olasiz:

- Ma’lumotni jadvallarga to‘g‘ri bo‘lish va “bunday bo‘lishi mumkin emas” degan qoidalarni bazaning o‘ziga yozish.
- SQL bilan qo‘shish, qidirish, jadvallarni birlashtirish, hisobot chiqarish.
- So‘rov nega sekinligini aniqlash va indeks bilan tezlashtirish.
- Bir vaqtda ikki odam bitta narsani o‘zgartirsa, ma’lumot buzilmasligini ta’minlash.
- Prisma bilan bazaga TypeScript’dan murojaat qilish va jadval tuzilishini xavfsiz o‘zgartirish.
- Redis bilan tezlashtirish va og‘ir ishni navbatga qo‘yish.
- Dasturni Docker konteyneriga solish va Nginx orqali saytga chiqarish.
- GitHub’ga yuborilgan kod o‘zi tekshirilib, o‘zi serverga chiqadigan qilish va serverda nima bo‘layotganini kuzatish.

## Loyiha: TaskFlow ma’lumotlar bazasi

API o‘zgarmaydi: manzillar, kirish va ruxsatlar joyida qoladi. Faqat bitta qism almashadi — **repository**, ya’ni ma’lumotni saqlaydigan qatlam. Oldin u xotiraga yozardi, endi PostgreSQL’ga yozadi. 2-tomda kod aynan shunday almashtirish uchun bo‘lingan edi.

| Jadval | Nimani saqlaydi | Asosiy ustunlar | Bob |
|---|---|---|---|
| `organizations` | Tashkilotlar | `id`, `name`, `slug` | 2 |
| `users` | Foydalanuvchilar | `id`, `email`, `name`, `password_hash` | 2 |
| `memberships` | Kim qaysi tashkilotda va qanday rolda | `org_id`, `user_id`, `role` | 2, 5 |
| `projects` | Loyihalar | `id`, `org_id`, `name`, `archived_at` | 2, 4 |
| `tasks` | Vazifalar | `id`, `project_id`, `title`, `status`, `priority`, `assignee_id`, `due_date`, `version` | 1–5 |
| `comments` | Izohlar | `id`, `task_id`, `author_id`, `body` | 3 |
| `labels`, `task_labels` | Belgilar va qaysi vazifada qaysi belgi borligi | `id`, `org_id`, `name` · `task_id`, `label_id` | 3 |
| `outbox`, `jobs` | Yuborilishi kerak xabarlar va orqa fon ishlari | — | 5, 8 |

Ikkinchi misol — **shu qo‘llanmaning o‘zi**. Uning serveri ham NestJS va PostgreSQL’da ishlaydi. 9–12-boblardagi Docker, Nginx va GitHub Actions sozlamalari aynan shu loyihadan olingan.

## Har mavzu qanday tushuntiriladi

Tartib oldingi tomlardagidek: **bu nima**, **nega kerak**, **qanday ishlaydi** (simulyatsiya bilan), kodi va u nima qilishi, ko‘p uchraydigan xatolar, mashqlar. Kartochkalarda endi ko‘pincha SQL buyrug‘i yoki sozlama turadi. Masalan:

## Har mavzu bitta shablon bo‘yicha

1–2-tomlardagi shablon saqlangan: **vazifasi**, **qachon va qayerda**, **qanday ishlaydi** (jonli simulyatsiya bilan), **API kartalari**, **kamroq kerak bo‘ladi**, **muqobillar**, **tipik xatolar**, **xavfsizlik**, **yangi**, **mashqlar** va **manbalar**. Bu tomda API kartasi ko‘pincha SQL buyrug‘i yoki konfiguratsiya direktivasi bo‘ladi: sintaksisi, nima qaytaradi, misol va natijasi, qachon kerak va qachon emas, tipik xato.

::: api INSERT INTO jadval (ustunlar) VALUES (…) RETURNING … ¦ PostgreSQL
Jadvalga yangi qator qo‘shadi. `RETURNING` yozilsa, qo‘shilgan qatorni darhol qaytaradi: bazaning o‘zi bergan `id` ni bilish uchun alohida so‘rov kerak emas.

```sql
INSERT INTO tasks (project_id, title, priority)
VALUES (1, 'Hisobot', 1), (1, 'Testlar', 3)
RETURNING id, title, status;
-- id | title    | status
--  7 | Hisobot  | todo      ← status — standart qiymat (DEFAULT 'todo')
--  8 | Testlar  | todo
```

::: izoh
`INSERT INTO tasks (project_id, title, priority)` :: Qaysi jadvalga va qaysi ustunlarga yozamiz.
`VALUES (1, 'Hisobot', 1), (1, 'Testlar', 3)` :: Ikkita yangi qator. Qiymatlar ustunlar tartibida turadi.
`RETURNING id, title, status` :: Qo‘shilgan qatorlardan shu ustunlarni qaytar.
= Biz `status` ni yozmadik, baza o‘zi odatiy qiymatni (`todo`) qo‘ydi.
:::

**Qachon:** yangi narsa yaratiladigan deyarli har joyda. Millionlab qatorni birdan yuklashda `COPY` tezroq.

**Tipik xato:** ustunlar ro‘yxatini yozmaslik (`INSERT INTO tasks VALUES (…)`). Jadvalga yangi ustun qo‘shilgan kuni qiymatlar boshqa ustunga tushib qoladi.
:::

## Mashqlar bu tomda qanday ishlaydi

SQL mashqlari brauzeringizdagi **haqiqiy PostgreSQL 19** da bajariladi ([PGlite](https://pglite.dev/)). Birinchi mashqda u bir marta yuklanadi (~5 MB), hech narsa o‘rnatish shart emas.

- **SQL mashqlari.** Har mashqda tayyor jadvallar bor. So‘rov yozasiz, natija jadval bo‘lib chiqadi, testlar uni tekshiradi. Xato bo‘lsa, bazaning xabari va o‘zbekcha izohi ko‘rinadi. Har safar baza boshidan toza yaratiladi, buzib qo‘yishdan qo‘rqmang.
- **Nima ishlamaydi.** Baza bitta ulanish bilan ishlaydi. Ikki odam bir vaqtda ishlaydigan holatlar simulyatsiyada ko‘rsatiladi. Tezlik ham serverdagidan boshqa.
- **JavaScript va baza.** Ba’zi mashqlarda kodda `db` tayyor turadi: `await db.query('SELECT … WHERE id = $1', [id])`. U haqiqiy `pg` kutubxonasi kabi ishlaydi.
- **Redis, navbat, Docker, Nginx, CI** brauzerda ishga tushmaydi. Redis uchun o‘quv nusxasi bor, qolganlarida sozlamani o‘qib, xatosini topasiz.

Matndagi SQL misollarda **▶ Sinab ko‘rish** tugmasi bor. [Konsol](#konsol) da esa 15 jadvalli tayyor bazada istagan so‘rovingizni yozib ko‘rasiz.

::: tip Maslahat
Kompyuteringizda ham PostgreSQL bo‘lsin: `docker run --name pg -e POSTGRES_PASSWORD=dev -p 127.0.0.1:5432:5432 -d postgres:19`. Keyin `psql` yoki DBeaver bilan ulanasiz. Ikki odam bir vaqtda ishlaganini faqat ikki oynada ko‘rsa bo‘ladi.
:::

## Ish muhiti

Mashqlar brauzerda, haqiqiy PostgreSQL bilan ishlaydi. Quyidagilar o‘z kompyuteringizda davom ettirmoqchi bo‘lsangiz kerak.

| Dastur | Versiya | Nima uchun |
|---|---|---|
| PostgreSQL | 19 (2026-noyabr) yoki 18 | Asosiy baza |
| `psql` | bazaga mos | Bazaga terminaldan murojaat qilish |
| DBeaver, pgAdmin 4, DataGrip yoki TablePlus | — | Jadvallarni oynada ko‘rish va tahrirlash |
| Docker Engine + Compose | 29.10 / Compose 5.8 | Baza, Redis va dasturni o‘z kompyuteringizda ishga tushirish |
| Node.js | 26 LTS | 2-tomdagi kabi |
| Prisma ORM | 7.10 (8.0 — 2026-12-22, so‘rovlar boshqacha) | Bazaga TypeScript’dan murojaat (6-bob) |
| Redis yoki Valkey | 8.x / 9.x | Tezkor xotira va navbatlar (7–8-boblar) |

::: warn Diqqat
**Haqiqiy foydalanuvchilar bazasini `docker run` bilan qo‘lda yuritmang.** Zaxira nusxa, yangilash va kuzatuv kerak. Eng oson yo‘l — tayyor xizmat (bulutdagi PostgreSQL). O‘z serveringizda bo‘lsa, 9-bobdagi sozlama va zaxira skripti bilan.
:::

## Bob va hafta xaritasi

Hafta — bobning 32 haftalik umumiy rejadagi o‘rni; sekinroq o‘qisangiz ham tartib o‘zgarmaydi. O‘ng ustun shu bobdan keyin loyihada nima paydo bo‘lishini aytadi.

| Bob | Hafta | Loyihada nima qilasiz |
|---|---|---|
| 1 · SQL asoslari | 9-hafta | So‘rov yozish, sanash, jadvallarni birlashtirish |
| 2 · Sxema dizayni | 9-hafta | TaskFlow jadvallari va qoidalari |
| 3 · Murakkab so‘rovlar | 9–10-haftalar | Hisobot, reyting, qidiruv |
| 4 · Indekslar | 10-hafta | Sekin so‘rovni tezlashtirish |
| 5 · Tranzaksiyalar | 10-hafta | Bir vaqtda o‘zgartirish, ma’lumot buzilmasligi |
| 6 · Prisma | 10-hafta | Bazaga TypeScript’dan murojaat |
| 7 · Redis va kesh | 11-hafta | Tez-tez kerak ma’lumotni xotirada saqlash |
| 8 · Navbatlar | 11-hafta | Email va hisobotni orqa fonda bajarish |
| 9–10 · Docker va Nginx | 11- va 29-haftalar | Dasturni serverda ishga tushirish, `https` |
| 11 · CI/CD | 30-hafta | Kodni o‘zi tekshirib, serverga chiqarish |
| 12 · Kuzatuv | 31-hafta | Serverda nima bo‘layotganini ko‘rish |
| 13 · Fayl saqlash: S3 va MinIO | 31-hafta | Vazifaga fayl biriktirish |

::: src
- [PostgreSQL 19 Released (2026-11-19)](https://www.postgresql.org/about/news/postgresql-19-released-3449/)
- [PostgreSQL: Documentation](https://www.postgresql.org/docs/current/)
- [PGlite — PostgreSQL in WebAssembly](https://pglite.dev/)
- [Prisma ORM: Release status](https://www.prisma.io/docs/prisma-orm/release-status)
- [Docker: Get started](https://docs.docker.com/get-started/)
:::
