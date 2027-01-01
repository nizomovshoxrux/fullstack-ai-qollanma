---
num: 2
title: Sxema dizayni: kalitlar, cheklovlar va normalizatsiya
short: Sxema dizayni
en: Designing a schema that protects its data
zone: amber
zonename: Ma’lumotlar
roadmap: 9-hafta
time: 10–12 soat
versions: PostgreSQL 19 (18 ham) · uuidv7 · btree_gist
lead: **Sxema** — jadvallar qanday tuzilgani va qanday qoidalar borligi. Kod tez-tez o‘zgaradi, sxema esa yillab qoladi. Yaxshi sxemada noto‘g‘ri ma’lumotni **yozib bo‘lmaydi**: takror email, yo‘q loyihaga vazifa, manfiy narx. Bobda TaskFlow jadvallari noldan quriladi: kalitlar, qoidalar, jadvallarni to‘g‘ri bo‘lish, o‘chirish, tashkilotlarni ajratish va ishlab turgan jadvalni xavfsiz o‘zgartirish.
---

::: oddiy hujjat / Chizma / jadvallar | qulf / Qoidalar / xato yozilmaydi | hdd / Baza / toza ma’lumot
Blankada “Tug‘ilgan sana” o‘rniga “kecha” deb yozib bo‘lmaydi: katakchalar faqat sana uchun. Yaxshi chizilgan baza ham shunday: noto‘g‘ri narsani umuman qabul qilmaydi. Dasturda xato bo‘lsa ham, baza uni to‘xtatadi.
- Jadvallarni to‘g‘ri bo‘lasiz
- Takror va noto‘g‘ri yozuvning yo‘lini yopasiz
- Ishlab turgan jadvalni to‘xtatmay o‘zgartirasiz
:::

## Nega qoidalar bazada turishi kerak

Kodda ham tekshirsa bo‘ladi, lekin u faqat **shu kod orqali** kelgan ma’lumotni to‘xtatadi. Bazadagi qoida esa hammasini: boshqa dasturni ham, qo‘lda yozilgan so‘rovni ham, bir vaqtda kelgan ikki so‘rovni ham.

| Qoida | Kodda | Bazada |
|---|---|---|
| Ko‘rinishi to‘g‘rimi, tushunarli xabar | ✓ | — |
| Bo‘sh emas, oraliqda | ✓ | ✓ `NOT NULL`, `CHECK` |
| Takrorlanmas (email band emasmi) | Ishonchsiz: ikki so‘rov bir vaqtda kelsa, ikkalasi ham “bo‘sh” deb ko‘radi | ✓ `UNIQUE` — yagona ishonchli yo‘l |
| Bog‘langan qator bormi | Ishonchsiz: orada o‘chirilib qolishi mumkin | ✓ `FOREIGN KEY` |
| Murakkab qoida (“loyihada 50 tadan ko‘p vazifa bo‘lmasin”) | ✓ | Odatda kodda, tranzaksiya bilan (5-bob) |

**Qisqasi:** kodda — odamga tushunarli xabar uchun, bazada — kafolat uchun. Baza takror email haqida `23505` xatosini bersa, API uni `409 Conflict` ga aylantiradi.

## Domendan jadvalga

Avval qanday **narsalar** borligini (odam, loyiha, vazifa), keyin ular qanday bog‘langanini aniqlaysiz:

| Bog‘lanish | Misol | Jadvalda |
|---|---|---|
| Birga ko‘p (1:N) | Bitta loyihada ko‘p vazifa | Raqam “ko‘p” tomonda: `tasks.project_id` |
| Ko‘pga ko‘p (N:M) | Vazifada ko‘p belgi, belgi ko‘p vazifada | O‘rtada alohida jadval: `task_labels` |
| Birga bir (1:1) | Odam va uning sozlamalari | Ko‘pincha bitta jadval yetadi |
| Bog‘lanishning o‘z ma’lumoti bor | Odam tashkilotda **qaysi rolda** | O‘rtadagi jadvalning ustuni: `memberships.role` |

::: sim taskflow-sxema | Jadvallarni birin-ketin quring, keyin begona loyihaga yozib ko‘ring.
:::

```sql
CREATE TABLE organizations (
  id         uuid PRIMARY KEY DEFAULT uuidv7(),
  name       text NOT NULL CHECK (length(name) BETWEEN 1 AND 100),
  slug       text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]{3,40}$'),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE users (
  id            uuid PRIMARY KEY DEFAULT uuidv7(),
  email         text NOT NULL CHECK (email ~ '^[^@\s]+@[^@\s]+$'),
  name          text NOT NULL,
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX users_email_key ON users (lower(email));      -- Ali@X.uz = ali@x.uz

CREATE TABLE memberships (
  org_id  uuid NOT NULL REFERENCES organizations ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  role    text NOT NULL CHECK (role IN ('owner', 'admin', 'member', 'viewer')),
  PRIMARY KEY (org_id, user_id)
);

CREATE TABLE projects (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),
  org_id      uuid NOT NULL REFERENCES organizations ON DELETE CASCADE,
  name        text NOT NULL,
  archived_at timestamptz,
  UNIQUE (org_id, id)                                             -- tasks’ning tarkibiy FK’si uchun
);
CREATE UNIQUE INDEX projects_active_name ON projects (org_id, lower(name)) WHERE archived_at IS NULL;

CREATE TABLE tasks (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),
  org_id      uuid NOT NULL,
  project_id  uuid NOT NULL,
  title       text NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
  status      text NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done')),
  priority    smallint NOT NULL DEFAULT 2 CHECK (priority BETWEEN 1 AND 3),
  assignee_id uuid REFERENCES users ON DELETE SET NULL,
  due_date    date,
  version     integer NOT NULL DEFAULT 1,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (org_id, project_id) REFERENCES projects (org_id, id) ON DELETE CASCADE
);
```

::: izoh
`uuid PRIMARY KEY DEFAULT uuidv7()` :: Takrorlanmas raqam, baza o‘zi yasaydi.
`CHECK (slug ~ '^[a-z0-9-]{3,40}$')` :: Manzil uchun qisqa nom: faqat kichik harf, raqam va chiziqcha.
`ON users (lower(email))` :: `Ali@X.uz` va `ali@x.uz` bitta email deb hisoblanadi.
`CHECK (role IN (…` :: Rol faqat shu to‘rttadan biri bo‘la oladi.
`PRIMARY KEY (org_id, user_id)` :: Bir odam bitta tashkilotda faqat bir marta.
`WHERE archived_at IS NULL` :: Nom takrorlanmasin degan qoida faqat ochiq loyihalarga tegishli.
`REFERENCES users ON DELETE SET NULL` :: Odam o‘chirilsa, vazifa qoladi, faqat egasiz bo‘ladi.
`FOREIGN KEY (org_id, project_id)…` :: Vazifa va uning loyihasi **bir tashkilotda** bo‘lishi shart.
:::

Har qarorning sababi quyida tushuntiriladi.

## Asosiy kalit

**Asosiy kalit** (`PRIMARY KEY`) — qatorni aniq topadigan qiymat: takrorlanmaydi, bo‘sh bo‘lmaydi, o‘zgarmaydi. Uni qayerdan olamiz?

- **Haqiqiy qiymatdan** (email, pasport raqami). Yomon tanlov: email ham o‘zgaradi, maxfiy ma’lumot esa havola va jurnallarga tarqaladi.
- **Maxsus yasalgan raqamdan** — hech qanday ma’nosi yo‘q `id`. Deyarli doim shuni tanlang, email esa `UNIQUE` bo‘lib qoladi.

`id` ning uch turi bor:

| Turi | Yaxshi tomoni | Kamchiligi | Qachon |
|---|---|---|---|
| `bigint GENERATED ALWAYS AS IDENTITY` | Kichik, tez: 1, 2, 3… | Keyingisini taxmin qilsa bo‘ladi, nechtaligi ham bilinadi | Tashqariga chiqmaydigan jadvallar |
| `uuid` v4 (`gen_random_uuid()`) | Taxmin qilib bo‘lmaydi | Butunlay tasodifiy: katta jadvalda yozish sekinlashadi | Eski tizimlar |
| **`uuid` v7 (`uuidv7()`, PG 18+)** | Taxmin qilib bo‘lmaydi va vaqt bo‘yicha tartiblangan | Qachon yaratilgani bilinadi | **Yangi loyihalar**, TaskFlow ham |

::: api uuidv7() · uuid_extract_timestamp(uuid) ¦ PostgreSQL 18+
`uuidv7()` — boshi vaqt, oxiri tasodifiy bo‘lgan uzun belgi. Keyin yaratilgani oldingisidan doim “katta” chiqadi, shuning uchun baza ularni tartib bilan joylaydi. `uuid_extract_timestamp()` ichidagi vaqtni ajratib beradi.

```sql
CREATE TABLE tasks (id uuid PRIMARY KEY DEFAULT uuidv7(), …);
SELECT uuidv7();                                   -- 019a8f3e-6c2b-7d41-9c0e-3b5a1f2e7d90
SELECT uuid_extract_timestamp('019a8f3e-6c2b-7d41-9c0e-3b5a1f2e7d90');
```

**Tipik xato:** UUID’ni `text` ustunda saqlash — ikki baravar ko‘p joy oladi. Turi `uuid` bo‘lsin. PostgreSQL 17 va eskisida `uuidv7()` yo‘q, uni kodda yarating (`uuid` paketining `v7()` funksiyasi).
:::

::: warn Diqqat
**Taxmin qilib bo‘lmaydigan `id` — himoya emas.** `/api/tasks/41` ni 42 ga almashtirib birovning vazifasini ko‘rsa bo‘lsa, muammo `id` turida emas, ruxsat tekshirilmaganida (2-tom 9-bob). UUID’da ham tekshirish shart.
:::

## Foreign key va o‘chirish siyosatlari

::: api REFERENCES jadval (ustun) ON DELETE … ON UPDATE … ¦ PostgreSQL
**Tashqi kalit** — bu ustundagi raqam boshqa jadvalda haqiqatan bor bo‘lishini kafolatlaydi. Yo‘q loyihaga vazifa yozib bo‘lmaydi (`23503` xatosi). `ON DELETE` esa o‘sha qator o‘chirilsa nima bo‘lishini aytadi:

Ustun qiymati boshqa jadvaldagi mavjud qatorga ishora qilishini kafolatlaydi: yo‘q `id` ni yozib bo‘lmaydi (`23503`), havola qilingan qatorni esa siyosatga ko‘ra o‘chirish mumkin yoki mumkin emas. Havola qilinadigan ustun(lar) `PRIMARY KEY` yoki `UNIQUE` bo‘lishi shart.

| `ON DELETE` | Nima bo‘ladi | TaskFlow’da |
|---|---|---|
| `NO ACTION` (odatiy) / `RESTRICT` | O‘chirishga ruxsat bermaydi | Loyiha egasi: avval boshqasiga topshiring |
| `CASCADE` | Bog‘langanlar ham o‘chadi | Loyiha o‘chsa, vazifalari ham |
| `SET NULL` | Bog‘lanish bo‘shatiladi | Odam o‘chsa, vazifa egasiz qoladi |
| `SET DEFAULT` | Odatiy qiymat qo‘yiladi | Kam ishlatiladi |

```sql
assignee_id uuid REFERENCES users ON DELETE SET NULL,
FOREIGN KEY (org_id, project_id) REFERENCES projects (org_id, id) ON DELETE CASCADE
```

**Tipik xato:** bu ustunga **indeks** qo‘ymaslik. PostgreSQL uni o‘zi yaratmaydi. Usiz loyihani o‘chirganda baza hamma vazifani birma-bir ko‘rib chiqadi (4-bob).
:::

`CASCADE` qulay, lekin xavfli: bitta tashkilotni o‘chirsangiz, minglab qator jimgina ketadi. Shuning uchun muhim jadvallarda qator darhol o‘chirilmaydi, avval “arxivlangan” deb belgilanadi va masalan, 30 kundan keyin butunlay yo‘q qilinadi.

## Cheklovlar

**Cheklov** — bazaning o‘zi qo‘riqlaydigan qoida. Buzadigan qatorni yozmoqchi bo‘lsangiz, xato chiqadi.

::: api UNIQUE (ustunlar) [NULLS NOT DISTINCT] ¦ PostgreSQL
Qiymat takrorlanmasin. Bir necha ustun yozilsa, ularning **birgalikdagi** qiymati takrorlanmasin. Bo‘sh qiymatlar (`NULL`) odatda takror hisoblanmaydi; hisoblansin desangiz — `NULLS NOT DISTINCT`.

```sql
CREATE TABLE memberships (…, PRIMARY KEY (org_id, user_id));            -- juftlik noyob
CREATE TABLE invites (
  org_id uuid NOT NULL, email text NOT NULL, team text,
  UNIQUE NULLS NOT DISTINCT (org_id, email, team)                       -- team NULL bo‘lsa ham bitta
);
```

**Tipik xato:** avval `SELECT` bilan “bormi?” deb tekshirib, keyin yozish. Ikki so‘rov bir vaqtda kelsa, ikkalasi ham “yo‘q” degan javobni oladi va ikkita takror qator yoziladi. To‘g‘risi: `UNIQUE` qo‘ying, yozing va `23505` xatosini ushlang.
:::

::: api CREATE UNIQUE INDEX nom ON jadval (ifoda) [WHERE shart] ¦ PostgreSQL
Oddiy `UNIQUE` qila olmaydigan ikki ish: hisoblangan qiymat bo‘yicha takrorlanmaslik (`lower(email)`) va faqat **ba’zi qatorlar** uchun qoida (`WHERE` bilan).

```sql
-- Katta-kichik harfsiz email
CREATE UNIQUE INDEX users_email_key ON users (lower(email));
-- Faqat faol (arxivlanmagan) loyihalar nomi tashkilot ichida noyob
CREATE UNIQUE INDEX projects_active_name ON projects (org_id, lower(name)) WHERE archived_at IS NULL;
```

**Tipik xato:** so‘rov boshqacha yozilgan. Indeks `lower(email)` bo‘yicha, siz esa `WHERE email = $1` deb qidirasiz — indeks ishlamaydi. So‘rovda ham `lower(email) = lower($1)` yozing.
:::

::: api CHECK (shart) ¦ PostgreSQL
Shart bajarilmasa, qator yozilmaydi (`23514` xatosi). Qiymat bo‘sh bo‘lsa, tekshiruv **o‘tib ketadi**, shuning uchun `NOT NULL` ni ham alohida yozing. Faqat shu qatorning o‘zini ko‘radi, boshqa jadvalga qaray olmaydi.

```sql
priority smallint NOT NULL DEFAULT 2 CHECK (priority BETWEEN 1 AND 3),
CONSTRAINT due_after_start CHECK (due_date IS NULL OR due_date >= start_date),
CONSTRAINT price_positive CHECK (price > 0)
```

**Qachon:** oraliq (1 dan 3 gacha), ro‘yxatdagi qiymat, ikki ustun munosabati (tugash sanasi boshlanishidan keyin). Qoidaga **nom** bering (`CONSTRAINT due_after_start`), xatoda shu nom ko‘rinadi.

**Tipik xato:** `CHECK` ichida `now()`. “Muddat kelajakda bo‘lsin” degan qoida ertaga eski qatorlarni noto‘g‘ri qilib qo‘yadi. Vaqtga bog‘liq qoida kodda bo‘lsin.
:::

Yana ikkitasi bor: **`EXCLUDE`** — “vaqtlari ustma-ust tushmasin” (xona band qilish, pastdagi mashq), **`DEFERRABLE`** — tekshiruvni tranzaksiya oxirida qilish.

## Normalizatsiya: har fakt bir joyda

**Bu nima.** Har ma’lumot **faqat bitta joyda** yozilsin. Loyiha nomi yuzta vazifa qatorida takrorlansa, uni o‘zgartirganda bittasi unutiladi va ikki xil nom paydo bo‘ladi. Mana shunday yomon jadval:

```text
tasks_flat (normallashmagan)
 id | title         | project_name | project_owner_email | assignee_email
  1 | Login ekrani  | Mobil ilova  | ali@taskflow.uz     | ali@taskflow.uz
  2 | Push xabarlar | Mobil ilova  | ali@taskflow.uz     | malika@taskflow.uz
```

Bunda uch xil muammo chiqadi: nomni o‘zgartirsangiz, ko‘p qatorni tuzatish kerak; vazifasi yo‘q loyihani yozib bo‘lmaydi; oxirgi vazifa o‘chsa, loyiha haqidagi ma’lumot ham yo‘qoladi.

To‘g‘ri bo‘lish uchun uch qoida bor (**normal formalar**):

| Qoida | Oddiy tilda | Buzilgani |
|---|---|---|
| 1NF | Bitta katakda bitta qiymat | `labels = 'ui,api'` |
| 2NF | Ustun kalitning bir qismiga emas, hammasiga tegishli | `task_labels` ichida belgi nomi: u faqat belgiga tegishli |
| 3NF | Ustun boshqa oddiy ustunga emas, kalitga tegishli | `tasks` ichida loyiha nomi: u loyihaga tegishli |

::: sim normalizatsiya | Bir xil amalni ikkala usulda bajaring: nechta joy o‘zgaradi, nima yo‘qoladi?
:::

**Qachon takror yozish to‘g‘ri:**

- **O‘sha paytdagi holat** — buyurtmadagi narx. Mahsulot narxi ertaga o‘zgarsa ham, bu buyurtma o‘z narxida qoladi.
- **Tez o‘qish** uchun tayyor son (`projects.task_count`). Lekin uni yangilab turadigan narsa ham bo‘lsin.
- **Hisoblanadigan ustun** — uni bazaning o‘zi to‘g‘ri ushlab turadi:

::: api ustun tur GENERATED ALWAYS AS (ifoda) [STORED | VIRTUAL] ¦ PostgreSQL 12+ / 18+
Qiymati boshqa ustunlardan o‘zi hisoblanadigan ustun: jami = soni × narxi. Unga qo‘lda yozib bo‘lmaydi. `STORED` — hisoblab, diskka saqlaydi; `VIRTUAL` — har o‘qishda hisoblaydi (PG 18 dan odatiy).

```sql
CREATE TABLE order_items (
  order_id   bigint  NOT NULL,
  qty        integer NOT NULL CHECK (qty > 0),
  unit_price numeric(12,2) NOT NULL,
  total      numeric(14,2) GENERATED ALWAYS AS (qty * unit_price) STORED
);
INSERT INTO order_items (order_id, qty, unit_price) VALUES (1, 3, 12.50) RETURNING total;   -- 37.50
```

**Qachon:** bir xil hisob ko‘p so‘rovda takrorlansa yoki shu bo‘yicha qidirish kerak bo‘lsa. Boshqa jadvalga yoki `now()` ga bog‘liq bo‘lsa, ishlamaydi.

**Tipik xato:** ORM bu ustunga ham qiymat yubormoqchi bo‘ladi. Unda “faqat o‘qish” deb belgilang.
:::

## Ko‘pga-ko‘p: oraliq jadval

Bitta vazifada bir nechta belgi bo‘ladi, bitta belgi esa ko‘p vazifada turadi. Buni bitta ustunga sig‘dirib bo‘lmaydi. Yechim — uchinchi, **oraliq jadval**: har qatori “shu vazifada shu belgi bor” degan bitta bog‘lanish.

```sql
CREATE TABLE labels (
  id     uuid PRIMARY KEY DEFAULT uuidv7(),
  org_id uuid NOT NULL REFERENCES organizations ON DELETE CASCADE,
  name   text NOT NULL,
  UNIQUE (org_id, name)
);
CREATE TABLE task_labels (
  task_id  uuid NOT NULL REFERENCES tasks  ON DELETE CASCADE,
  label_id uuid NOT NULL REFERENCES labels ON DELETE CASCADE,
  PRIMARY KEY (task_id, label_id)                 -- bir teg bir vazifaga bir marta
);
CREATE INDEX ON task_labels (label_id);           -- “shu tegdagi vazifalar” uchun
```

::: izoh
`UNIQUE (org_id, name)` :: Bitta tashkilotda bir xil nomli belgi ikkita bo‘lmasin.
`PRIMARY KEY (task_id, label_id)` :: Bitta belgi bitta vazifaga faqat bir marta qo‘yiladi. `task_id` bo‘yicha qidirish ham tez bo‘ladi.
`CREATE INDEX ON task_labels (label_id)` :: Teskari savol uchun: “shu belgi qaysi vazifalarda?”
:::

O‘rniga `text[]` ustuni (`'{ui,api}'`) ham bor va oddiy teglar uchun qulay. Lekin tegning rangi bo‘lsa, nomi o‘zgarsa yoki “qanday teglar bor?” deb so‘ralsa, alohida jadval kerak.

## Holatlar ro‘yxati: `CHECK`, `ENUM` yoki jadval

Ustunda faqat ma’lum qiymatlar bo‘lsin (`todo`, `in_progress`, `done`). Uch yo‘li bor:

| Usul | Yangi qiymat qo‘shish | O‘chirish | Qachon |
|---|---|---|---|
| `text` + `CHECK (status IN (…))` | Oson | Oson | **Ko‘pincha eng qulayi**, TaskFlow ham |
| `CREATE TYPE … AS ENUM` | Oson | Qiyin, deyarli iloji yo‘q | Hech qachon o‘zgarmaydigan ro‘yxat |
| Alohida jadval va tashqi kalit | `INSERT` | Oson | Ro‘yxatni foydalanuvchi o‘zi boshqarsa, rang va tartib kerak bo‘lsa |

## Vaqt ustunlari, soft delete va trigger’lar

Deyarli har jadvalda `created_at` (qachon yaratilgan) va `updated_at` (qachon o‘zgargan) bo‘ladi. Ikkinchisini kodda yangilash esdan chiqadi, shuning uchun uni **trigger** qiladi.

::: api CREATE FUNCTION … RETURNS trigger · CREATE TRIGGER … BEFORE UPDATE ¦ PostgreSQL
**Trigger** — jadvalda biror narsa o‘zgarganda bazaning o‘zi ishga tushiradigan funksiya. `NEW` — yozilayotgan yangi qator, `OLD` — eskisi.

```sql
CREATE FUNCTION touch_row() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  NEW.version    := OLD.version + 1;
  RETURN NEW;
END $$;

CREATE TRIGGER tasks_touch
BEFORE UPDATE ON tasks
FOR EACH ROW EXECUTE FUNCTION touch_row();
```

::: izoh
`NEW.updated_at := now()` :: Yozilishidan oldin vaqtni qo‘yadi.
`OLD.version + 1` :: Versiya raqamini bittaga oshiradi.
`RETURN NEW` :: O‘zgartirilgan qatorni qaytaradi. Unutilsa, qator jimgina yozilmay qoladi.
`BEFORE UPDATE ON tasks` :: `tasks` dagi har o‘zgarishdan **oldin** ishlasin.
:::

**Qachon:** texnik ishlar — vaqt, versiya, kim o‘zgartirganini yozib qo‘yish. **Ishlatmang:** xat yuborish yoki boshqa xizmatga murojaat uchun: trigger kodda ko‘rinmaydi va uni topish qiyin.
:::

**Soft delete** — qatorni o‘chirmasdan, “o‘chirilgan” deb belgilash: `archived_at`. Qaytarsa bo‘ladi va tarix saqlanadi. Narxi: **har so‘rovda** `WHERE archived_at IS NULL` ni unutmaslik kerak. Foydalanuvchi “ma’lumotimni o‘chiring” desa, haqiqatan o‘chiradigan alohida jarayon ham bo‘lsin.

## Multi-tenancy: tashkilotlar ajralib tursin

Hamma tashkilotning ma’lumoti bitta jadvalda, har qatorda `org_id` yozilgan. Biri boshqasinikini ko‘rmasligi uch joyda himoyalanadi:

1. **Kodda** — har so‘rovda `WHERE org_id = …` (2-tom 9-bob).
2. **Sxemada** — ikki ustunli tashqi kalit: vazifa va loyihaning tashkiloti har xil bo‘lsa, baza yozmaydi.
3. **Bazaning o‘zida** — Row-Level Security: boshqa tashkilot qatorlari umuman ko‘rinmaydi (5-bob).

| Usul | Ajratish | Narxi | Qachon |
|---|---|---|---|

| Model | Izolyatsiya | Narxi | Qachon |
|---|---|---|---|
| Umumiy jadvallar + `org_id` | Kod, tashqi kalit va RLS bilan | Eng arzon | Ko‘pchilik, TaskFlow ham |
| Har tashkilotga alohida sxema | Kuchliroq | Minglab sxemani yangilash qiyin | Kam sonli katta mijoz |
| Har tashkilotga alohida baza | To‘liq | Eng qimmat | Bank, davlat |

## Rollar va huquqlar

Bazaning o‘z foydalanuvchilari bor, ular **rol** deyiladi. Dastur hammasini qila oladigan `postgres` bilan emas, faqat kerakli huquqi bor rol bilan ulansin. Odatda uchta rol yetadi:

::: api CREATE ROLE · GRANT … ON … TO … · ALTER DEFAULT PRIVILEGES ¦ PostgreSQL
`CREATE ROLE` — foydalanuvchi yaratadi, `GRANT` — unga ruxsat beradi, `REVOKE` — oladi. `ALTER DEFAULT PRIVILEGES` — kelajakda yaratiladigan jadvallarga ham ruxsatni oldindan belgilaydi.

```sql
CREATE ROLE taskflow_migrator LOGIN PASSWORD '…';   -- sxemani o‘zgartiradi (CI/CD’da)
CREATE ROLE taskflow_app      LOGIN PASSWORD '…';   -- ilova: faqat ma’lumot bilan ishlaydi
CREATE ROLE taskflow_readonly LOGIN PASSWORD '…';   -- hisobot, GUI, analitika

GRANT USAGE ON SCHEMA public TO taskflow_app, taskflow_readonly;
ALTER DEFAULT PRIVILEGES FOR ROLE taskflow_migrator IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO taskflow_app;
ALTER DEFAULT PRIVILEGES FOR ROLE taskflow_migrator IN SCHEMA public
  GRANT SELECT ON TABLES TO taskflow_readonly;
```

**Nega kerak:** hujumchi dastur orqali bazaga buyruq yuborsa ham, jadvalni o‘chira olmaydi. **Tipik xato:** `GRANT ALL ON ALL TABLES` faqat **hozir bor** jadvallarga ta’sir qiladi. Ertaga yaratilgan jadvalga dasturning ruxsati bo‘lmaydi, shu uchun `ALTER DEFAULT PRIVILEGES` kerak.
:::

## Ishlab turgan jadvalni o‘zgartirish

Odamlar ishlatayotgan katta jadvalni o‘zgartirish xavfli: ba’zi buyruqlar uni **qulflab** qo‘yadi, tugaguncha hech kim yoza olmaydi. Xavfsiz yo‘llari:

| O‘zgarish | Xavfi | Xavfsiz yo‘li |
|---|---|---|
| Ustun qo‘shish, odatiy qiymati oddiy (`DEFAULT 'x'`) | Yo‘q, tez | — |
| Ustun qo‘shish, qiymati hisoblanadi (`uuidv7()`) | Butun jadval qayta yoziladi | Qiymatsiz qo‘shing → bo‘lak-bo‘lak to‘ldiring → keyin `DEFAULT` |
| “Bo‘sh bo‘lmasin” (`SET NOT NULL`) | Hamma qator tekshiriladi, jadval qulflanadi | `CHECK (x IS NOT NULL) NOT VALID` → `VALIDATE` → `SET NOT NULL` (PG 18+: `NOT NULL x NOT VALID`) |
| Tashqi kalit qo‘shish | Tekshiruv uzoq, qulf bilan | `NOT VALID` → `VALIDATE CONSTRAINT` |
| Ustun turini almashtirish | Ko‘pincha qayta yoziladi | Yangi ustun ochib, asta ko‘chiring (6-bob) |
| Indeks qo‘shish | Yozish to‘xtaydi | `CREATE INDEX CONCURRENTLY` (4-bob) |

::: api ALTER TABLE … ADD CONSTRAINT … NOT VALID · VALIDATE CONSTRAINT ¦ PostgreSQL
Qoidani ikki bosqichda qo‘shadi. `NOT VALID` — faqat **yangi** qatorlar tekshiriladi, bir zumda tugaydi. `VALIDATE` — eskilarini tekshiradi, lekin bu paytda boshqalar yozaveradi.

```sql
ALTER TABLE tasks ADD CONSTRAINT tasks_priority_range CHECK (priority BETWEEN 1 AND 3) NOT VALID;
-- … eski noto‘g‘ri qatorlarni tuzatish …
ALTER TABLE tasks VALIDATE CONSTRAINT tasks_priority_range;
```

**Tipik xato:** ikkalasini bitta tranzaksiyada yozish: qulf baribir oxirigacha turadi. Alohida migratsiyalarga ajrating. Har migratsiyaga `SET lock_timeout = '3s'` qo‘shing: qulf bo‘shamasa, saytni to‘xtatib qo‘ymasdan voz kechadi.
:::

::: rare
- **`CREATE DOMAIN`** — cheklovli qayta ishlatiladigan tur: `CREATE DOMAIN email AS text CHECK (VALUE ~ '^[^@]+@[^@]+$')`. [Hujjat](https://www.postgresql.org/docs/current/sql-createdomain.html)
- **Jadval bo‘laklash (partitioning)** — juda katta jadvallarni (log, hodisalar) vaqt bo‘yicha bo‘laklarga ajratish; eski bo‘lakni bir zumda o‘chirish. [Hujjat](https://www.postgresql.org/docs/current/ddl-partitioning.html)
- **`DEFERRABLE INITIALLY DEFERRED`** — FK tekshiruvini `COMMIT` gacha kechiktirish. [Hujjat](https://www.postgresql.org/docs/current/sql-set-constraints.html)
- **Temporal cheklovlar (PG 18+)** — `PRIMARY KEY (room_id, during WITHOUT OVERLAPS)`, `FOREIGN KEY (…, PERIOD valid_at)`. [Hujjat](https://www.postgresql.org/docs/current/ddl-constraints.html)
- **`COMMENT ON TABLE/COLUMN`** — sxema ichidagi hujjat; GUI’lar va hujjat generatorlari ko‘rsatadi.
- **`citext`** kengaytmasi — registrsiz matn turi (email uchun `lower()` indeksining muqobili).
:::

## Muqobillar

| Yo‘l | Yaxshi tomoni | Kamchiligi | Qachon |
|---|---|---|---|
| **Avval SQL** (jadvallar SQL’da yoziladi) | Bazaning hamma imkoniyati ochiq | Tiplarni alohida yasash kerak | Murakkab sxema |
| **Avval ORM** (Prisma, Drizzle) | Tiplar va migratsiya o‘zi yasaladi | Ba’zi narsani SQL’da qo‘shish kerak | Ko‘p ilovalar, 6-bob |
| **Hammasi JSONB’da** | Jadvalni o‘zgartirmasdan yangi maydon | Qoidalar va bog‘lanish yo‘q | Faqat haqiqatan o‘zgaruvchan qism |
| **EAV** (“nomi, qiymati” jadvali) | Istalgan maydon | So‘rovlar juda chigal | Deyarli hech qachon |
| **ULID, Snowflake, NanoID** | Boshqa turdagi `id` lar | Bazada alohida turi yo‘q | Mavjud tizimlar |

## Tipik xatolar

1. **Qoidasiz jadval** — “kodda tekshiramiz” deb `NOT NULL`, `UNIQUE`, tashqi kalit qo‘ymaslik.
2. **Takrorni `SELECT` bilan tekshirish** — `UNIQUE` kerak.
3. **Tashqi kalit ustuniga indeks yo‘q.**
4. **Hamma joyda `CASCADE`** — bitta xato ko‘p narsani o‘chiradi.
5. **`Ali@x.uz` va `ali@x.uz` ikki hisob** bo‘lib qolgan.
6. **`org_id` bor, lekin bazada himoyasi yo‘q.**
7. **Tez o‘zgaradigan ro‘yxat uchun `ENUM`.**
8. **Takror yozilgan son** (hisoblagich) yangilanmaydi.
9. **Katta jadvalni bir yo‘la o‘zgartirish** — sayt to‘xtaydi.
10. **Dastur `postgres` foydalanuvchisi bilan ulanadi.**

## Xavfsizlik

- **Uchta rol:** jadvallarni o‘zgartiradigan, dastur uchun va faqat o‘qiydigan.
- **Maxfiy ustunlar** (`password_hash`) hech qachon API javobiga chiqmaydi; alohida jadvalga ajratsa ham bo‘ladi.
- **Tashkilotlar** uch joyda ajratilgan: kod, tashqi kalit, RLS.
- **Shaxsiy ma’lumot** qaysi ustunda ekani yozib qo‘yilgan va uni o‘chirish yo‘li bor.
- **UUID ruxsat o‘rnini bosmaydi.**
- **Baza xatosi** foydalanuvchiga tushunarli matn bilan: `users_email_key` → “Bu email band”.

::: new PostgreSQL 18–19
- **PG 18:** `uuidv7()`; o‘qishda hisoblanadigan ustunlar; vaqt oralig‘i ustma-ust tushmasin degan kalit (`WITHOUT OVERLAPS`); `NOT NULL` ni `NOT VALID` bilan qo‘shish.
- **PG 19:** tashqi kalit tekshiruvi ~2 marta tezlashdi; `REPACK (CONCURRENTLY)` — jadvalni to‘xtatmasdan siqish (5-bob).
:::

## Mashqlar

SQL mashqlarida tayyor jadvallar (masalan, `projects`, `users`) “Tayyor jadvallar” bo‘limida. Siz yozgan buyruqlardan keyin testlar bazaga to‘g‘ri va noto‘g‘ri qatorlar yozib ko‘radi va qaysi biri, qaysi **xato kodi** bilan rad etilishini tekshiradi.

:::: ex oson | Cheklovli tasks jadvali
Noto‘g‘ri ma’lumot bazaga umuman tushmaydigan `tasks` jadvalini yarating. `projects` jadvali tayyor.

- `id int` — asosiy kalit;
- `project_id int` — majburiy, `projects(id)` ga bog‘langan;
- `title text` — majburiy, uzunligi 1–200;
- `status text` — majburiy, odatda `'todo'`, faqat `todo`, `in_progress`, `done`;
- `priority int` — majburiy, odatda `2`, 1 dan 3 gacha.
::: ans
```sql
CREATE TABLE tasks (
  id         int  PRIMARY KEY,
  project_id int  NOT NULL REFERENCES projects (id),
  title      text NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
  status     text NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done')),
  priority   int  NOT NULL DEFAULT 2 CHECK (priority BETWEEN 1 AND 3)
);
```
:::
::::

:::: ex oson | Registrsiz email
`users (id, email, name)` jadvali tayyor. Shunday qiling-ki, `Ali@TaskFlow.uz` va `ali@taskflow.uz` bir vaqtda bo‘la olmasin, lekin email kiritilgan ko‘rinishda saqlansin.
::: ans
```sql
CREATE UNIQUE INDEX users_email_lower_key ON users (lower(email));
```
Muqobil: `ALTER TABLE users ALTER COLUMN email TYPE citext` + `UNIQUE (email)` (`citext` kengaytmasi bilan). Qidiruvda ham `WHERE lower(email) = lower($1)` yozing — shunda indeks ishlaydi.
:::
::::

:::: ex o‘rta | O‘chirish siyosatlari
`users` va `projects` (`owner_id` — `users` ga FK, standart siyosat) tayyor. `tasks (id, project_id, title, assignee_id)` jadvalini yarating: loyiha o‘chirilsa — uning vazifalari ham o‘chsin; foydalanuvchi o‘chirilsa — vazifalar qolsin, ijrochisiz bo‘lib.
::: ans
```sql
CREATE TABLE tasks (
  id          int  PRIMARY KEY,
  project_id  int  NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
  title       text NOT NULL,
  assignee_id int  REFERENCES users (id) ON DELETE SET NULL
);
```
Loyiha egasini o‘chirish esa baribir rad etiladi (`23503`): `projects.owner_id` standart `NO ACTION` siyosatida — avval egalikni boshqasiga o‘tkazish kerak.
:::
::::

:::: ex o‘rta | Teglar: ko‘pga-ko‘p
`tasks` tayyor. `labels (id int, name text)` — nom noyob va majburiy, va `task_labels` oraliq jadvalini yarating: bir teg bir vazifaga faqat bir marta biriktirilsin, vazifa yoki teg o‘chirilsa — bog‘lanish ham o‘chsin. Teg bo‘yicha qidiruv uchun indeks qo‘ying.
::: ans
```sql
CREATE TABLE labels (
  id   int  PRIMARY KEY,
  name text NOT NULL UNIQUE
);
CREATE TABLE task_labels (
  task_id  int NOT NULL REFERENCES tasks (id)  ON DELETE CASCADE,
  label_id int NOT NULL REFERENCES labels (id) ON DELETE CASCADE,
  PRIMARY KEY (task_id, label_id)
);
CREATE INDEX task_labels_label_idx ON task_labels (label_id);
```
:::
::::

:::: ex o‘rta | Normallashtirish
Eski tizimdan `orders_flat (order_id, customer_email, customer_name, product, qty, price)` jadvali keldi — mijoz ma’lumoti har buyurtmada takrorlanadi. `customers (id identity, email noyob, name)` va `orders (id, customer_id → customers, product, qty, price)` jadvallarini yarating va ma’lumotni ko‘chiring (`orders.id` = eski `order_id`).
::: ans
```sql
CREATE TABLE customers (
  id    int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email text NOT NULL UNIQUE,
  name  text NOT NULL
);
CREATE TABLE orders (
  id          int PRIMARY KEY,
  customer_id int NOT NULL REFERENCES customers (id),
  product     text NOT NULL,
  qty         int  NOT NULL CHECK (qty > 0),
  price       numeric(12,2) NOT NULL
);
INSERT INTO customers (email, name)
SELECT DISTINCT ON (customer_email) customer_email, customer_name
FROM orders_flat
ORDER BY customer_email, order_id DESC;          -- eng so‘nggi buyurtmadagi ism

INSERT INTO orders (id, customer_id, product, qty, price)
SELECT f.order_id, c.id, f.product, f.qty, f.price
FROM orders_flat f JOIN customers c ON c.email = f.customer_email;
```
Bir mijozning ismi turli buyurtmalarda farq qilishi mumkin — bu aynan **yangilash anomaliyasi**. Qaysi birini olishni hal qilish kerak (`DISTINCT ON` + tartib — 3-bob).
:::
::::

:::: ex o‘rta | Arxivlangan loyiha nomlari
`projects (id, org_id, name, archived_at)` tayyor. Bir tashkilotda **faol** loyihalar nomi (registrsiz) takrorlanmasin; arxivlangan loyiha nomi esa qayta ishlatilishi mumkin bo‘lsin, boshqa tashkilotlarda — ham.
::: ans
```sql
CREATE UNIQUE INDEX projects_active_name ON projects (org_id, lower(name))
WHERE archived_at IS NULL;
```
:::
::::

:::: ex o‘rta | Hisoblanadigan summa
`order_items (order_id, qty, unit_price)` jadvalini `total` ustuni bilan yarating: `qty × unit_price`, baza o‘zi hisoblab saqlasin (`STORED`), qo‘lda yozib bo‘lmasin. `qty` musbat, `unit_price` manfiy emas.
::: ans
```sql
CREATE TABLE order_items (
  order_id   int NOT NULL,
  qty        int NOT NULL CHECK (qty > 0),
  unit_price numeric(12,2) NOT NULL CHECK (unit_price >= 0),
  total      numeric(14,2) GENERATED ALWAYS AS (qty * unit_price) STORED
);
```
:::
::::

:::: ex qiyin | updated_at va version trigger’i
`tasks (id, title, version, created_at, updated_at)` tayyor. Har `UPDATE` da `updated_at` hozirgi vaqtga, `version` esa eski qiymatdan bittaga ko‘p bo‘lsin — so‘rov `version` ga nima yozishidan qat’i nazar.
::: ans
```sql
CREATE FUNCTION touch_row() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  NEW.version    := OLD.version + 1;
  RETURN NEW;
END $$;

CREATE TRIGGER tasks_touch
BEFORE UPDATE ON tasks
FOR EACH ROW EXECUTE FUNCTION touch_row();
```
`BEFORE` — chunki `NEW` ni yozishdan oldin o‘zgartiramiz. `version` ni trigger hisoblagani uchun klient uni “orqaga” qaytara olmaydi; optimistic locking’da ilova `WHERE version = $eski` bilan tekshiradi (5-bob).
:::
::::

:::: ex qiyin | Tashkilotlar aralashmasin
`projects (id, org_id, name)` tayyor. `tasks (id, org_id, project_id, title)` ni shunday yarating-ki, vazifaning `org_id` si uning loyihasining `org_id` siga teng bo‘lmasa, yozish **bazaning o‘zida** rad etilsin.
::: ans
```sql
ALTER TABLE projects ADD CONSTRAINT projects_org_id_id_key UNIQUE (org_id, id);

CREATE TABLE tasks (
  id         int PRIMARY KEY,
  org_id     int NOT NULL,
  project_id int NOT NULL,
  title      text NOT NULL,
  FOREIGN KEY (org_id, project_id) REFERENCES projects (org_id, id)
);
```
Tarkibiy FK uchun havola qilinadigan juftlik noyob bo‘lishi kerak — `id` allaqachon noyob bo‘lsa ham `(org_id, id)` ga alohida `UNIQUE` kerak.
:::
::::

:::: ex qiyin | Xonani ikki marta bron qilib bo‘lmasin
`rooms (id)` tayyor. `bookings (id, room_id, during daterange)` jadvalini yarating: bitta xonaga vaqtlari kesishadigan ikki bron yozib bo‘lmasin; ketma-ket bronlar (`[1-dek, 3-dek)` va `[3-dek, 5-dek)`) — mumkin; boshqa xonalar bir-biriga xalal bermaydi.
::: ans
```sql
CREATE EXTENSION btree_gist;                 -- GiST’da oddiy turlar uchun "=" operatori

CREATE TABLE bookings (
  id      int PRIMARY KEY,
  room_id int NOT NULL REFERENCES rooms (id),
  during  daterange NOT NULL,
  EXCLUDE USING gist (room_id WITH =, during WITH &&)
);
-- PG 18+ muqobili: UNIQUE (room_id, during WITHOUT OVERLAPS)
```
`[)` oraliq — boshi kiradi, oxiri kirmaydi, shuning uchun ketma-ket bronlar kesishmaydi. Ilovada “bo‘sh vaqtmi?” deb `SELECT` qilish poyga holatini yopmaydi — faqat cheklov yopadi (xato kodi `23P01`).
:::
::::

:::: ex o‘rta | Cheklov xatolari → HTTP javoblari
Baza rad etganda foydalanuvchiga tushunarli javob qaytaradigan `createUser({ email, name })` ni JavaScript’da yozing.

- Uddalansa — `{ status: 201, body: qator }`.
- Bunday email bor (`23505`) — `{ status: 409, body: { title: 'Bu email band' } }`.
- Qoida buzildi yoki majburiy maydon yo‘q (`23514`, `23502`) — `{ status: 422, body: { title: 'Ma’lumot noto‘g‘ri' } }`.
- Boshqa xatolarni qayta tashlang.
::: ans
```js
async function createUser({ email, name }) {
  try {
    const { rows } = await db.query(
      'INSERT INTO users (email, name) VALUES ($1, $2) RETURNING id, email, name', [email, name])
    return { status: 201, body: rows[0] }
  } catch (e) {
    if (e.code === '23505') return { status: 409, body: { title: 'Bu email band' } }
    if (e.code === '23514' || e.code === '23502') return { status: 422, body: { title: 'Ma’lumot noto‘g‘ri' } }
    throw e
  }
}
```
Haqiqiy API’da bu xaritalash bitta joyda — xatolar filtrida (2-tom 6-bob) va `e.constraint` bo‘yicha aniqroq xabar beriladi.
:::
::::

:::: ex o‘rta | ID strategiyasi
TaskFlow’ning ommaviy API’sida vazifa ID’lari URL’da ko‘rinadi (`/api/tasks/:id`), mobil ilova esa oflayn rejimda vazifa yaratib keyin sinxronlaydi. `bigint identity`, `uuid v4` va `uuid v7` dan qaysi birini tanlaysiz? Har birining bu loyihadagi aniq oqibatini yozing.
::: ans
**`uuid v7`.** Oflayn yaratish uchun ID klientda yaratilishi kerak — `bigint identity` buni qila olmaydi (server bergan raqam). v4 ham klientda yaratiladi, lekin tasodifiy qiymatlar B-tree indeksning har joyiga yoziladi: jadval o‘sgan sari indeks keshga sig‘maydi, yozish sekinlashadi. v7 ning boshi vaqt bo‘lgani uchun yangi qatorlar indeks oxiriga qo‘shiladi. Qo‘shimcha: ketma-ket raqamlar vazifalar sonini va o‘sish sur’atini oshkor qiladi (raqobatchi uchun foydali ma’lumot). v7 ning kamchiligi — yaratilgan vaqtni oshkor qiladi; vazifa uchun bu muammo emas. Har holda ruxsat tekshiruvi ID turidan qat’i nazar majburiy.
:::
::::

:::: ex o‘rta | Ishlab turgan jadvalga majburiy ustun
`tasks` jadvalida 40 million qator, tizim kechayu kunduz ishlaydi. Yangi majburiy `org_id uuid` ustuni qo‘shilishi kerak (qiymati `projects.org_id` dan). `ALTER TABLE tasks ADD COLUMN org_id uuid NOT NULL` nega ishlamaydi va nega xavfli? Qadamlarni yozing.
::: ans
Mavjud qatorlarda qiymat yo‘q — `NOT NULL` darhol buziladi; `DEFAULT` ham yo‘q (har tashkilot uchun boshqa qiymat). Bitta katta `UPDATE` esa 40 mln qatorni bitta tranzaksiyada qayta yozadi: uzoq qulf, katta WAL, replikalar orqada qoladi.

Qadamlar (har biri alohida migratsiya/deploy):
1) `ALTER TABLE tasks ADD COLUMN org_id uuid;` — `NULL` li, bir zumda.
2) Ilova yangi qatorlarga `org_id` ni yoza boshlaydi (deploy).
3) Eski qatorlarni bo‘laklab to‘ldirish: `UPDATE tasks t SET org_id = p.org_id FROM projects p WHERE p.id = t.project_id AND t.org_id IS NULL AND t.id IN (SELECT id FROM tasks WHERE org_id IS NULL LIMIT 10000)` — tsiklda, pauzalar bilan.
4) `ALTER TABLE tasks ADD CONSTRAINT tasks_org_id_nn CHECK (org_id IS NOT NULL) NOT VALID;` → `VALIDATE CONSTRAINT` (yozishlarni bloklamaydi).
5) `ALTER TABLE tasks ALTER COLUMN org_id SET NOT NULL;` — validatsiya qilingan `CHECK` bor, shuning uchun to‘liq skanersiz; keyin `CHECK` ni o‘chirish.
6) Indeks — `CREATE INDEX CONCURRENTLY`, FK — `NOT VALID` + `VALIDATE`. Har qadamda `SET lock_timeout = '3s'`.
:::
::::

::: q
1. Qaysi qoidalar bazada, qaysilari kodda bo‘lishi kerak? Noyoblikni nega faqat baza kafolatlay oladi?
   = Qulay xabar va format — kodda, **invariant** — bazada: `NOT NULL`, `CHECK`, `UNIQUE`, `FOREIGN KEY`. Noyoblikni kod tekshirolmaydi: ikki parallel so‘rov `SELECT` qilib, ikkalasi ham “email bo‘sh” deb ko‘radi va ikkalasi ham yozadi. Baza esa indeks darajasida ikkinchisini `23505` bilan rad etadi — kod uni `409` ga aylantiradi.
2. Tabiiy va surrogat kalit farqi; `bigint`, `uuid v4`, `uuid v7` ni qachon tanlaysiz?
   = **Tabiiy** kalit — domendagi haqiqiy qiymat (email, INN): o‘zgarishi mumkin va havolalarga tarqaladi. **Surrogat** — ma’nosiz ID; deyarli har doim shu, tabiiysi esa `UNIQUE` bo‘lib qoladi. `bigint` — ichki jadvallar, kichik va tez; `uuid v4` — taxmin qilib bo‘lmaydi, lekin tasodifiy tartibi katta indeksni sochadi; `uuid v7` — vaqt bo‘yicha tartiblangan, tashqariga chiqadigan ID uchun yaxshi standart.
3. `ON DELETE` siyosatlari va har birining TaskFlow’dagi o‘rni.
   = - `NO ACTION` / `RESTRICT` — bog‘langan qator bo‘lsa o‘chirish rad etiladi: loyiha egasi.
   - `CASCADE` — birga o‘chadi: loyiha → vazifalar, vazifa → izohlar.
   - `SET NULL` — havola bo‘shaydi: foydalanuvchi o‘chsa, vazifa ijrochisiz qoladi.

   `CASCADE` ni “qulaylik uchun” hamma joyga qo‘ymang: bitta xato `DELETE` katta ma’lumotni olib ketadi.
4. Nega FK ustunlariga indeks kerak va PostgreSQL uni nega avtomatik qo‘ymaydi?
   = Ota qator o‘chirilganda yoki kaliti o‘zgarganda baza bola jadvaldan mos qatorlarni **qidiradi** — indekssiz bu har safar to‘liq skan va uzoq qulf. `JOIN` lar ham shu ustun bo‘yicha. PostgreSQL uni avtomatik qo‘ymaydi, chunki indeksning yozishda narxi bor va u har doim ham kerak emas; qarorni sizga qoldiradi.
5. Partial va ifoda bo‘yicha noyob indeks qanday muammolarni hal qiladi?
   = **Partial** — faqat shartga mos qatorlar orasida noyoblik: “o‘chirilmagan loyihalar ichida nom takrorlanmasin” (`WHERE deleted_at IS NULL`), “bitta asosiy manzil” (`WHERE is_primary`). **Ifoda bo‘yicha** — o‘girilgan qiymat noyob: `UNIQUE (lower(email))`, `Ali@x.uz` va `ali@x.uz` bitta hisob. So‘rovda ham aynan `lower(email)` yozilishi kerak.
6. 1NF–3NF ni misol bilan tushuntiring; qachon denormalizatsiya to‘g‘ri?
   = **1NF** — katakda bitta qiymat: `labels = 'api,ui'` o‘rniga alohida jadval. **2NF** — ustun butun kalitga bog‘liq: `(task_id, label_id)` jadvalida `label_name` bo‘lmasin. **3NF** — ustun boshqa oddiy ustunga bog‘liq emas: `tasks` da `project_name` saqlanmaydi. Denormalizatsiya to‘g‘ri: o‘lchangan sekinlik bo‘lsa va yangilanish yo‘li aniq bo‘lsa (hisoblagich, tarixiy narx nusxasi).
7. Tarkibiy FK multi-tenancy’da qanday himoya beradi?
   = `FOREIGN KEY (org_id, project_id) REFERENCES projects (org_id, id)`: vazifaning tashkiloti loyihasinikidan farq qila **olmaydi**. Kodda filtr unutilsa ham, boshqa tashkilot loyihasiga vazifa yozilmaydi — baza rad etadi.
8. Katta jadvalga `NOT NULL` ustunni to‘xtovsiz qanday qo‘shasiz?
   = 1. Ustunni `NULL` ga ruxsat bilan (yoki doimiy `DEFAULT` bilan — u jadvalni qayta yozmaydi) qo‘shish.
   2. Eski qatorlarni bo‘laklab to‘ldirish.
   3. `CHECK (x IS NOT NULL) NOT VALID` — bir zumda, faqat yangi yozuvlar tekshiriladi.
   4. Alohida migratsiyada `VALIDATE CONSTRAINT` — yozishni bloklamaydi, keyin `SET NOT NULL`.

   Har qadamda `SET lock_timeout`.
:::

::: src
- [PostgreSQL: Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)
- [PostgreSQL: UUID Functions (uuidv7)](https://www.postgresql.org/docs/current/functions-uuid.html)
- [PostgreSQL: Generated Columns](https://www.postgresql.org/docs/current/ddl-generated-columns.html)
- [PostgreSQL: Trigger Functions (PL/pgSQL)](https://www.postgresql.org/docs/current/plpgsql-trigger.html)
- [PostgreSQL: ALTER TABLE](https://www.postgresql.org/docs/current/sql-altertable.html)
- [RFC 9562 — UUID versions 6–8](https://www.rfc-editor.org/rfc/rfc9562)
- [PostgreSQL Wiki: Don’t Do This](https://wiki.postgresql.org/wiki/Don%27t_Do_This)
:::
