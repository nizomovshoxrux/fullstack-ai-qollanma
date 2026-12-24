---
num: 13
title: Fayl saqlash: obyekt ombori, S3 API va MinIO
short: Fayl saqlash
en: Object storage: S3 API, presigned URLs, MinIO and alternatives
zone: amber
zonename: DevOps
roadmap: 31-hafta · capstone
time: 6–8 soat
versions: S3 API (SigV4) · AWS SDK for JavaScript v3 · MinIO (AGPLv3) · Docker Compose
lead: TaskFlow foydalanuvchilari vazifalarga fayl biriktirmoqchi — skrinshot, shartnoma PDF, eksport arxivi. Faylni PostgreSQL’ga yozish bazani shishiradi, API konteynerining diskiga yozish esa deploy’dan keyin yo‘qoladi va ikkinchi API nusxasi uni ko‘rmaydi. Bunday ma’lumot uchun maxsus ombor bor — **obyekt ombori** (object storage). Uning amaldagi standarti — Amazon’ning **S3 API**’si. **MinIO** — shu API’ni o‘z serveringizda beradigan ombor. Bu bobda obyekt ombori nima va qanday ishlaydi, MinIO’ning vazifasi va 2025–2026-yillardagi holati, muqobillari, Node.js’dan S3 API bilan ishlash, **presigned URL** bilan brauzerdan to‘g‘ridan-to‘g‘ri yuklash, TaskFlow uchun fayl biriktirish oqimi, xavfsizlik, lifecycle va tozalash.
---

## Fayl qayerda saqlanadi

**Vazifasi.** Foydalanuvchi yuklagan fayllar uchun to‘g‘ri joy tanlash: ishonchli, kengayadigan, API nusxalari soniga bog‘liq bo‘lmagan.

| Joy | Afzalligi | Muammosi |
|---|---|---|
| **PostgreSQL** (`bytea`, large object) | Tranzaksiya, bitta zaxira | Baza va zaxira shishiradi, har yuklash — API va baza orqali; WAL va replikatsiya og‘irlashadi |
| **API diski** (`/app/uploads`) | Oddiy | Konteyner qayta yaratilganda yo‘qoladi; 2 ta API nusxasi bir-birining faylini ko‘rmaydi; zaxira alohida |
| **Umumiy disk** (NFS, volume) | Bir nechta nusxa ko‘radi | Bitta server/zona bilan bog‘langan, kengaytirish va zaxira qiyin |
| **Obyekt ombori** (S3, MinIO, R2) | Cheksiz hajm, HTTP API, presigned URL, lifecycle, replikatsiya | Fayl tizimi emas: “papka”, `rename`, qisman yozish yo‘q |

Amaliy qoida: **bazada — metadata** (kim, qaysi vazifa, nom, hajm, turi, kalit), **omborda — baytlar**. Baza ombordagi obyektga kalit orqali ishora qiladi.

## Obyekt ombori qanday tuzilgan

**Vazifasi.** S3 modelining asosiy tushunchalarini bilish — hamma S3-mos omborlar (AWS S3, MinIO, Cloudflare R2, SeaweedFS, Garage) shu model bilan ishlaydi.

- **Bucket** — obyektlar konteyneri: nomi, regioni, siyosatlari (kim nima qila oladi), versiyalash, lifecycle qoidalari. Odatda bitta ilova/muhit uchun bitta-ikkita bucket: `taskflow-files`, `taskflow-files-staging`.
- **Obyekt** — baytlar + metadata (`Content-Type`, `Content-Length`, `ETag`, `x-amz-meta-*`) + **kalit**.
- **Kalit** (key) — bucket ichidagi to‘liq nom: `org/42/task/917/01JF8…/hisobot.pdf`. Papkalar **yo‘q**: nom fazosi tekis, `/` — kalitning oddiy belgisi. Konsolda ko‘rinadigan “papkalar” — **prefiks** bo‘yicha guruhlash (`ListObjectsV2` + `Delimiter: '/'`).
- **ETag** — obyekt tarkibining identifikatori (oddiy PUT uchun odatda MD5; multipart uchun boshqacha). Kesh va shartli so‘rovlar uchun.
- **Butun obyekt yoziladi.** Obyektni o‘zgartirish = yangisini yozish; qism qo‘shish yoki o‘rtasini tahrirlash yo‘q. Katta fayllar **multipart upload** bilan bo‘laklab yuklanadi.

| Chegara (AWS S3) | Qiymat |
|---|---|
| Bitta obyekt | 5 TiB gacha |
| Bitta `PUT` | 5 GiB gacha — kattarog‘i faqat multipart |
| Multipart bo‘lagi | 5 MiB – 5 GiB, ko‘pi bilan 10 000 bo‘lak |
| Kalit uzunligi | 1 024 bayt (UTF-8) |
| Presigned URL (SigV4) | ko‘pi bilan 7 kun |

**Izchillik.** AWS S3 2020-yil dekabridan beri **kuchli read-after-write** izchillikni beradi: yozilgan obyekt darhol o‘qiladi va ro‘yxatda ko‘rinadi. 2024-yilda **shartli yozish** qo‘shildi: `If-None-Match: *` — “faqat mavjud bo‘lmasa yoz”, `If-Match: <ETag>` — “faqat o‘zgarmagan bo‘lsa yoz” (optimistic locking, 5-bob). S3-mos omborlarda bu imkoniyatlar har xil darajada — har birining hujjatini tekshiring.

::: fig Presigned URL bilan yuklash: baytlar API orqali o‘tmaydi
<!--dg:storage_upload_flow-->
:::

::: sim fayl-yuklash | Yuklash oqimi va hajm haqida aldash.
:::

## MinIO nima va vazifasi

**Vazifasi.** S3 API’ni **o‘z serveringizda** berish: lokal ishlab chiqish va testlar, internetga chiqmaydigan (on-prem) muhitlar, bulut provayderiga bog‘lanmaslik.

**MinIO** — Go’da yozilgan, S3 API bilan mos obyekt ombori serveri. Ilovangiz AWS SDK bilan MinIO’ga ham, AWS S3’ga ham bir xil kod bilan murojaat qiladi — faqat `endpoint` va kalitlar farq qiladi.

| Xususiyat | Tafsilot |
|---|---|
| API | S3 (SigV4), port **9000** |
| Konsol | Veb interfeys, port **9001** (`--console-address ":9001"`) |
| Saqlash | Disk(lar)dagi oddiy papka; bir nechta disk/serverda **erasure coding** — ma’lumot bo‘laklari va paritet: bir nechta disk ishdan chiqsa ham fayl tiklanadi |
| Rejimlar | Bitta server, bitta disk (dev); bir server, ko‘p disk; ko‘p server, ko‘p disk (distributed) |
| Boshqaruv | `mc` (MinIO Client): bucket, siyosat, lifecycle, ko‘zgu (`mirror`), foydalanuvchilar |
| Qo‘shimcha | Bucket hodisalari (webhook, navbat), versiyalash, object lock, server tomonida shifrlash, replikatsiya |
| Litsenziya | GNU AGPLv3 (tijoriy versiya — AIStor) |

Tipik vazifalar:

1. **Lokal ishlab chiqish va CI.** Compose’da MinIO — dasturchi va CI testlari haqiqiy S3 API bilan ishlaydi, bulut hisobi va internetsiz.
2. **On-prem / yopiq tarmoq.** Bank, davlat tashkiloti, ma’lumot mamlakat ichida qolishi shart bo‘lgan loyihalar.
3. **Ma’lumotlar platformasi.** Data lake, ML datasetlari, zaxira nusxalar (`pg_dump` arxivlari, log arxivlari) uchun S3-mos ombor.

::: api MinIO servisi (Compose) ¦ docker-compose
```yaml
services:
  minio:
    image: pgsty/silo:RELEASE.2026-08-06T00-00-00Z   # MinIO fork’i; mahkamlangan tag
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: ${MINIO_ROOT_USER:?}
      MINIO_ROOT_PASSWORD: ${MINIO_ROOT_PASSWORD:?}
    volumes:
      - miniodata:/data
    ports:
      - "127.0.0.1:9001:9001"        # konsol faqat lokal; API (9000) faqat Compose tarmog‘ida
    healthcheck:
      test: ["CMD", "mc", "ready", "local"]
      interval: 10s
      retries: 5

  api:
    build: ./api
    environment:
      S3_ENDPOINT: http://minio:9000
      S3_BUCKET: taskflow-files
      S3_PATH_STYLE: "1"
    depends_on:
      minio: { condition: service_healthy }

volumes:
  miniodata:
```

**Qachon:** lokal muhit, CI, on-prem. **Qachon emas:** kichik jamoaning production’i, ma’lumotni yo‘qotib bo‘lmasa va uni kuzatadigan odam bo‘lmasa — boshqariladigan ombor (S3, R2, GCS) arzonroq va ishonchliroq.

**Tipik xato:** `latest` tag (ertaga boshqa versiya yoki image umuman yo‘q — `minio/minio` bilan aynan shunday bo‘ldi), ma’lumot volume’siz (konteyner bilan yo‘qoladi), `minioadmin/minioadmin` standart parol bilan internetga ochish.
:::

Bucket’ni kim yaratadi? Lokal muhitda — API ishga tushganda (`HeadBucket` → 404 bo‘lsa `CreateBucket`, pastdagi kod), production’da — infratuzilma kodi (Terraform/OpenTofu) yoki administrator; ilova kalitiga bucket yaratish huquqi berilmaydi.

API ichidan murojaat — servis nomi orqali: `http://minio:9000`. Brauzer esa presigned URL bo‘yicha MinIO’ga **to‘g‘ridan-to‘g‘ri** boradi, shuning uchun URL brauzer ko‘ra oladigan manzil bilan imzolanishi kerak (`https://files.taskflow.uz` — nginx orqali MinIO’ga proksi, 10-bob). Ichki va tashqi manzil farq qilsa, ikkita S3 klienti tuting: biri ichki operatsiyalar uchun, biri faqat imzolash uchun (tashqi `endpoint` bilan).

::: warn MinIO’ning holati (2025–2026)
MinIO’ning bepul (community) versiyasi so‘nggi bir yilda keskin o‘zgardi:
- **2025-may** — community konsolidan boshqaruv funksiyalari (foydalanuvchilar, siyosatlar va h.k.) olib tashlandi; ular faqat tijoriy versiyada.
- **2025-oktyabr** — rasmiy Docker image’lar va tayyor binarlar chiqarilishi to‘xtadi: faqat manba kod.
- **2025-dekabr** — loyiha **maintenance mode**’ga o‘tdi: yangi funksiya yo‘q, xavfsizlik tuzatishlari — “holatga qarab”.
- **2026-yil** — GitHub repo’si arxivlandi (fevral, keyin aprel). Kod AGPLv3 ostida qoldi; kompaniya tijoriy **AIStor**’ni rivojlantiradi.
- **2026-fevral** — hamjamiyat fork’i **`pgsty/minio`** (Pigsty loyihasi): konsolni qaytardi, image va binarlar chiqaradi, CVE tuzatishlari bilan.
- **2026-avgust** — fork savdo belgisi xavfi tufayli **Silo** deb qayta nomlandi: image `pgsty/silo`, repo `github.com/pgsty/silo`. S3 API, `MINIO_*` o‘zgaruvchilari, disk formati va `mc` mosligi saqlangan; `pgsty/minio` image’lari 2026-08-04 versiyasida muzlatildi.

Amaliy xulosa: lokal ishlab chiqish va CI uchun MinIO (Silo image’i yoki o‘zingiz qurgan, **mahkamlangan** image) hali ham qulay; Compose’da ko‘pincha bitta qator — `image:` ni almashtirish yetadi. Yangi production uchun — boshqariladigan S3-mos ombor yoki faol rivojlanayotgan muqobil (pastdagi jadval). Kodingizni **MinIO’ga emas, S3 API’ga** bog‘lang — shunda omborni almashtirish konfiguratsiya o‘zgarishi bo‘lib qoladi.
:::

## Muqobillar: qaysi omborni tanlash

| Ombor | Turi | Litsenziya / narx | Qachon |
|---|---|---|---|
| **AWS S3** | Boshqariladigan | Hajm + so‘rovlar + **chiqish trafigi** (egress) | Standart tanlov, eng to‘liq API, AWS ekotizimi |
| **Cloudflare R2** | Boshqariladigan | Hajm + so‘rovlar, **egress bepul** | Ko‘p yuklab olinadigan fayllar, CDN bilan |
| **Google Cloud Storage** | Boshqariladigan | S3 bilan mos XML API (interoperability) | GCP’dagi loyihalar |
| **Backblaze B2, Hetzner, DigitalOcean Spaces** | Boshqariladigan | Arzon, S3-mos | Kichik loyihalar, zaxira |
| **MinIO** (va uning fork’i **Silo**) | O‘z serveringiz | AGPLv3 | Lokal dev, CI, on-prem (holatini yuqorida ko‘ring) |
| **SeaweedFS** | O‘z serveringiz | Apache 2.0 | Ko‘p mayda fayllar, katta hajm, faol loyiha |
| **Garage** | O‘z serveringiz | AGPLv3 | Yengil, bir nechta joyga tarqatilgan kichik klasterlar |
| **RustFS** | O‘z serveringiz | Apache 2.0 | Yangi, MinIO’ga o‘xshash; production’dan oldin sinab ko‘ring |
| **Ceph (RGW)** | O‘z serveringiz | LGPL | Katta tashkilot, blok+fayl+obyekt — alohida jamoa kerak |

Tanlash mezonlari: **kim kuzatadi** (o‘z serveringiz — zaxira, disk almashtirish, yangilash sizda), **egress narxi**, **ma’lumot qayerda bo‘lishi shart**, **API mosligi** (presigned POST, shartli yozish, lifecycle, object lock — har omborda tekshiring).

## Node.js’da S3 API

**Vazifasi.** Bitta kod bilan AWS S3’ga ham, MinIO va boshqa S3-mos omborlarga ham murojaat qilish.

::: api new S3Client({ region, endpoint?, forcePathStyle?, credentials }) ¦ @aws-sdk/client-s3
AWS SDK for JavaScript v3: har amal — alohida `Command`, `client.send(cmd)` bilan.

```ts
import { S3Client, PutObjectCommand, GetObjectCommand, HeadObjectCommand, ListObjectsV2Command, HeadBucketCommand, CreateBucketCommand } from '@aws-sdk/client-s3'

export const s3 = new S3Client({
  region: process.env.S3_REGION ?? 'us-east-1',
  endpoint: process.env.S3_ENDPOINT,                 // MinIO: http://minio:9000; AWS: berilmaydi
  forcePathStyle: process.env.S3_PATH_STYLE === '1', // MinIO: true → http://minio:9000/bucket/key
  credentials: { accessKeyId: process.env.S3_ACCESS_KEY!, secretAccessKey: process.env.S3_SECRET_KEY! },
  requestChecksumCalculation: 'WHEN_REQUIRED',       // S3-mos omborlar bilan moslik (pastda)
  responseChecksumValidation: 'WHEN_REQUIRED',
})

await s3.send(new PutObjectCommand({ Bucket, Key, Body: buffer, ContentType: 'application/pdf' }))
const head = await s3.send(new HeadObjectCommand({ Bucket, Key }))   // ContentLength, ContentType, ETag
const obj = await s3.send(new GetObjectCommand({ Bucket, Key }))     // obj.Body — stream
const list = await s3.send(new ListObjectsV2Command({ Bucket, Prefix: 'org/42/', ContinuationToken }))

// lokal muhit: bucket bo‘lmasa yaratish
export async function ensureBucket(Bucket: string) {
  try { await s3.send(new HeadBucketCommand({ Bucket })) }
  catch (e: any) {
    if (e.$metadata?.httpStatusCode !== 404) throw e
    await s3.send(new CreateBucketCommand({ Bucket }))
  }
}
```

**Qaytaradi:** har buyruq o‘z javob obyekti (`$metadata.httpStatusCode` bilan); yo‘q obyekt — `NoSuchKey` / `NotFound` xatosi. **Qachon:** server tomonidagi har qanday S3 amali.

**Qachon emas:** foydalanuvchi faylini API orqali “o‘tkazib” yuklash — katta fayllarda API xotirasi va vaqti band bo‘ladi; presigned URL ishlating.

**Tipik xato:** `ListObjectsV2` bir javobda ko‘pi bilan 1 000 kalit qaytaradi — `IsTruncated` va `NextContinuationToken` bilan sahifalang.
:::

::: warn Diqqat: standart checksum’lar
AWS SDK JS v3 2025-yil yanvaridan boshlab har yuklashga standart bo‘yicha CRC32 kabi **checksum** qo‘shadi. Ba’zi S3-mos omborlar (MinIO’ning eski versiyalari, ayrim provayderlar) bunday so‘rovlarni rad etadi yoki noto‘g‘ri ishlaydi. Belgisi — “AWS S3’da ishlaydi, MinIO/R2’da yo‘q”. Yechim: klientda `requestChecksumCalculation: 'WHEN_REQUIRED'` va `responseChecksumValidation: 'WHEN_REQUIRED'`.
:::

**Katta fayllar — stream va multipart.** Server o‘zi katta fayl yozsa (eksport arxivi, `pg_dump`), `@aws-sdk/lib-storage` dagi `Upload` stream’ni bo‘laklab multipart yuklaydi:

```ts
import { Upload } from '@aws-sdk/lib-storage'
const up = new Upload({ client: s3, params: { Bucket, Key, Body: createReadStream(path) }, partSize: 16 * 1024 * 1024, queueSize: 4 })
up.on('httpUploadProgress', p => log.info({ loaded: p.loaded }, 'upload'))
await up.done()
```

## Presigned URL

**Vazifasi.** Brauzerga **bitta aniq obyekt** uchun **qisqa muddatli** ruxsat berish — maxfiy kalitlarni bermasdan va baytlarni API orqali o‘tkazmasdan.

Presigned URL — oddiy S3 so‘rovi URL’i, uning query parametrlarida **imzo** bor: `X-Amz-Algorithm`, `X-Amz-Credential`, `X-Amz-Date`, `X-Amz-Expires`, `X-Amz-SignedHeaders`, `X-Amz-Signature`. Imzo **SigV4** algoritmi bilan maxfiy kalitdan hosil qilinadi: ombor URL’dagi hamma narsani (metod, yo‘l, parametrlar, imzolangan sarlavhalar) qayta hisoblab, imzoni tekshiradi. URL’dagi biror belgi o‘zgarsa yoki muddat o‘tsa — `403`.

::: fig SigV4: kanonik so‘rov → imzolanadigan satr → kalit hosilasi → imzo
<!--dg:sigv4_steps-->
:::

::: api getSignedUrl(client, command, { expiresIn }) ¦ @aws-sdk/s3-request-presigner
```ts
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

// yuklash: brauzer shu URL’ga PUT qiladi
const uploadUrl = await getSignedUrl(s3Public, new PutObjectCommand({ Bucket, Key, ContentType: 'application/pdf' }), { expiresIn: 300 })

// yuklab olish: brauzer ochadi, fayl nomi bilan saqlanadi
const downloadUrl = await getSignedUrl(s3Public, new GetObjectCommand({
  Bucket, Key, ResponseContentDisposition: `attachment; filename*=UTF-8''${encodeURIComponent(name)}`,
}), { expiresIn: 60 })
```

**Qaytaradi:** imzolangan URL satri (tarmoqqa so‘rov yubormaydi — hammasi lokal hisoblanadi). **Qachon:** brauzerdan yuklash va yuklab olish, vaqtinchalik ulashish havolasi.

**Qachon emas:** hajmni cheklash kerak bo‘lsa — presigned **PUT** hajmni cheklamaydi; `createPresignedPost` (`@aws-sdk/s3-presigned-post`) bilan `content-length-range` sharti yoki yuklashdan keyingi `HeadObject` tekshiruvi.

**Tipik xato:** ichki manzil (`http://minio:9000`) bilan imzolangan URL’ni brauzerga berish — brauzer bu host’ni bilmaydi, host’ni almashtirsangiz imzo buziladi.
:::

**Muddat:** yuklash uchun 5–15 daqiqa, yuklab olish uchun 1–5 daqiqa. URL — “egasi kim bo‘lsa, o‘sha foydalanadi” (bearer) havola: log’larga yozmang, uzoq muddatli qilmang. Ruxsatni **URL berishdan oldin** tekshiring: foydalanuvchi shu vazifaga kira oladimi (2-tom, avtorizatsiya).

**CORS.** Brauzer boshqa domenga (`files.taskflow.uz`) `PUT` yuboradi — bucket’da CORS qoidasi kerak: ruxsat etilgan `Origin` (faqat sizning frontend’ingiz), metodlar `PUT`, `GET`, sarlavhalar `Content-Type`, javobda `ETag` ko‘rinsin (multipart uchun).

## TaskFlow: vazifaga fayl biriktirish

**Vazifasi.** Ikki bosqichli, xavfsiz yuklash oqimi: API ruxsat beradi va hisobini yuritadi, baytlar esa to‘g‘ridan-to‘g‘ri omborga boradi.

```prisma
model Attachment {
  id          String   @id @default(uuid(7))
  taskId      String
  orgId       String
  uploaderId  String
  key         String   @unique
  name        String            // foydalanuvchi ko‘rgan nom
  size        Int
  contentType String
  status      AttachmentStatus @default(PENDING)   // PENDING → READY
  createdAt   DateTime @default(now())
  @@index([taskId])
  @@index([status, createdAt])
}
```

1. **So‘rov.** `POST /tasks/:id/attachments { name, size, type }` → API: avtorizatsiya, `size ≤ 25 MB`, `type` ruxsat etilganlar ro‘yxatida, **kalitni server yaratadi** (foydalanuvchi nomidan emas), bazada `PENDING` yozuv, presigned PUT URL (5 daqiqa) qaytaradi.
2. **Yuklash.** Brauzer `PUT uploadUrl` (`Content-Type` bilan) — baytlar omborga.
3. **Tasdiq.** `POST /attachments/:id/complete` → API `HeadObject`: obyekt bormi, `ContentLength` e’lon qilingan hajmga tengmi va chegaradan oshmaydimi, `ContentType` mosmi → `READY`. Mos kelmasa — obyektni o‘chirish va xato.
4. **Yuklab olish.** `GET /attachments/:id` → ruxsat tekshiruvi → `302` presigned GET (`Content-Disposition: attachment`) bilan.
5. **Tozalash.** Navbatdagi kunlik ish (8-bob): 24 soatdan eski `PENDING` yozuvlar va ularning obyektlari, bazada yozuvi yo‘q “yetim” obyektlar; bucket’da lifecycle: tugallanmagan multipart’lar 1 kundan keyin bekor qilinsin.

Variant: ombor **bucket hodisasi** (MinIO va S3 — obyekt yaratilganda webhook yoki navbatga xabar) bilan 3-bosqichni avtomatlashtirish — lekin klientning “tasdiq” so‘rovi soddaroq va har omborda ishlaydi.

## Xavfsizlik va tartib

- **Kalitni server yaratadi:** `org/<orgId>/task/<taskId>/<uuid>/<tozalangan-nom>`. Foydalanuvchi nomidagi `../`, `\`, boshqaruv belgilari, juda uzun nomlar — tozalanadi; asl nom bazada saqlanadi.
- **Bucket — private.** Ommaviy o‘qish kerak bo‘lsa (avatar, ommaviy rasm), faqat alohida prefiks (`public/`) uchun siyosat va CDN orqali.
- **Tenant izolyatsiyasi** — kalit prefiksi + har so‘rovda ruxsat tekshiruvi; presigned URL’ni faqat tekshiruvdan keyin bering.
- **Content-Type ga ishonmang:** fayl tarkibini (magic bytes) tekshiring; yuklab olishda `Content-Disposition: attachment` va `X-Content-Type-Options: nosniff` — HTML/SVG fayl brauzerda sizning domeningizda ishga tushmasin (1-tom, XSS).
- **Viruslar:** tashqi foydalanuvchi fayllari uchun skaner (ClamAV) — `READY` dan oldin, navbat orqali.
- **Kalitlar:** ilova uchun faqat bitta bucket’ga ruxsatli alohida foydalanuvchi/kalit; root kalitlar faqat administratorda. Kalitlar `.env`/secrets’da (11-bob).
- **Shifrlash:** tranzitda HTTPS; omborda server tomonidagi shifrlash (SSE).
- **Zaxira va himoya:** versiyalash (tasodifiy o‘chirish va qayta yozishdan), boshqa joyga replikatsiya yoki `mc mirror`/`rclone` bilan nusxa, muhim ma’lumot uchun object lock (o‘zgarmas saqlash).

::: rare
- **`createPresignedPost`** — HTML forma bilan POST yuklash; `conditions` da `content-length-range`, `starts-with $key`, `$Content-Type`.
- **Multipart’ni brauzerdan** — har bo‘lak uchun presigned `UploadPart` URL, oxirida `CompleteMultipartUpload` (1 GB+ fayllar, uzilishda davom ettirish).
- **Virtual-hosted va path style:** `bucket.s3.amazonaws.com/key` va `host/bucket/key`; MinIO va lokal muhit — path style.
- **Storage class’lar** (Standard, Infrequent Access, Glacier) — kam o‘qiladigan ma’lumot arzonroq, lekin o‘qish sekin/pullik.
- **`mc`** (MinIO Client): `mc alias set`, `mc mb`, `mc anonymous set-json` (siyosat), `mc ilm` (lifecycle), `mc event add` (bucket hodisalari), `mc mirror` — MinIO va boshqa S3-mos omborlar boshqaruvi.
- **rclone** — istalgan ikki ombor o‘rtasida ko‘chirish va sinxronlash (MinIO → R2 migratsiyasi).
:::

## Muqobillar

| Yondashuv | Qachon |
|---|---|
| **API orqali yuklash** (multer/stream → S3) | Kichik fayllar, qat’iy server tekshiruvi kerak (masalan, rasmni qayta o‘lchash) |
| **Presigned PUT** | Ko‘p holatlar uchun standart |
| **Presigned POST** | Hajm chegarasini ombor majburlasin |
| **Bazada `bytea`** | Juda kichik, kam fayllar (bir necha KB), tranzaksiya bilan birga kerak bo‘lsa |
| **Boshqariladigan media servislar** (Cloudinary va h.k.) | Rasm/video transformatsiyalari kerak |

## Tipik xatolar

1. **Fayllarni API konteyneri diskiga yozish** — deploy’dan keyin yo‘qoladi, ikkinchi nusxa ko‘rmaydi.
2. **Foydalanuvchi fayl nomini kalit qilish** — `../`, takroriy nomlar, boshqa tashkilot prefiksiga yozish.
3. **Public bucket** “qulaylik uchun” — hamma fayllar internetda.
4. **Presigned URL’ni ruxsat tekshiruvisiz berish.**
5. **Uzoq muddatli (7 kunlik) URL’lar** va ularni log’ga yozish.
6. **Presigned PUT bilan hajm cheklangan deb o‘ylash** — `HeadObject` tekshiruvi yoki POST policy kerak.
7. **Ichki host bilan imzolangan URL’ni brauzerga berish** — `403` yoki ulanib bo‘lmaydi.
8. **`ListObjectsV2` ni sahifalamaslik** — 1 000 tadan keyingilari “yo‘q”.
9. **Tozalash yo‘q** — yetim obyektlar va tugallanmagan multipart’lar pul va joy yeydi.
10. **MinIO `latest` tag, volume’siz yoki standart parol bilan** — hamda kodni MinIO’ning o‘ziga xos API’siga bog‘lash.

## Xavfsizlik

- Har yuklash va yuklab olish — **avtorizatsiyadan** keyin; presigned URL — qisqa muddatli bearer token.
- Bucket private, ilova kaliti — minimal huquqli (faqat kerakli bucket va amallar).
- Yuklangan fayl — ishonchsiz kirish: tur, hajm, tarkib tekshiruvi, `attachment` bilan berish, kerak bo‘lsa virus skaneri.
- CORS — faqat o‘z frontend domeningiz; `*` emas.
- MinIO konsoli va root hisob — internetga ochilmaydi (`127.0.0.1` yoki VPN).

::: new Obyekt ombori 2024–2026
- **S3 shartli yozish**: `If-None-Match` (2024-avgust), `If-Match` (2024-noyabr).
- **AWS SDK JS v3 standart checksum’lari** (2025-yanvar) — S3-mos omborlar bilan `WHEN_REQUIRED` sozlamasi.
- **MinIO community** — konsol funksiyalari olib tashlandi (2025-may), image’lar to‘xtadi (2025-oktyabr), maintenance mode (2025-dekabr), repo arxivlandi (2026); `pgsty/minio` fork’i (2026-fevral), u **Silo** deb qayta nomlandi (2026-avgust).
- **Muqobillar o‘sishi**: SeaweedFS, Garage, RustFS — self-hosted S3 uchun faol tanlovlar.
:::

## Mashqlar

:::: ex oson | Xavfsiz obyekt kaliti
`objectKey({ orgId, taskId, id, name })` — kalit: `org/<orgId>/task/<taskId>/<id>/<nom>`. Nomni tozalang: yo‘l qismlarini olib tashlang (`/` va `\` dan keyingi oxirgi qism), boshqaruv belgilari (`\u0000`–`\u001f`, `\u007f`) olib tashlanadi, bo‘sh joylar ketma-ketligi — bitta `-`, `[a-zA-Z0-9._-]` dan boshqa belgilar — `_`, boshidagi nuqtalar olib tashlanadi, kengaytma kichik harfga, nom (kengaytmasiz qism) ko‘pi bilan 60 belgi. Natija bo‘sh bo‘lsa — `file`. `orgId`, `taskId`, `id` faqat `[A-Za-z0-9_-]` bo‘lishi kerak, aks holda `Error('noto‘g‘ri id')`.
::: ans
```js
const ID = /^[A-Za-z0-9_-]+$/

function cleanName(name) {
  let n = String(name ?? '').split(/[\\/]/).pop()
  n = n.replace(/[\u0000-\u001f\u007f]/g, '').trim().replace(/\s+/g, '-').replace(/[^a-zA-Z0-9._-]/g, '_').replace(/^\.+/, '')
  const dot = n.lastIndexOf('.')
  let base = dot > 0 ? n.slice(0, dot) : n
  const ext = dot > 0 ? n.slice(dot).toLowerCase() : ''
  base = base.slice(0, 60)
  return base ? base + ext : 'file'
}

function objectKey({ orgId, taskId, id, name }) {
  for (const v of [orgId, taskId, id]) if (!ID.test(String(v ?? ''))) throw new Error('noto‘g‘ri id')
  return `org/${orgId}/task/${taskId}/${id}/${cleanName(name)}`
}
```
Asl nom (`Hisobot 2026 (yakuniy).PDF`) bazada qoladi va yuklab olishda `Content-Disposition` orqali qaytariladi; kalit esa faqat xavfsiz belgilardan.
:::
::::

:::: ex qiyin | Presigned URL (SigV4)
`presignGet({ host, path, region, accessKey, secretKey, amzDate, expires })` — AWS SigV4 query imzosi bilan GET URL (Web Crypto, `async`). Qadamlar: `scope = <sana>/<region>/s3/aws4_request` (`sana` — `amzDate` ning birinchi 8 belgisi); parametrlar `X-Amz-Algorithm=AWS4-HMAC-SHA256`, `X-Amz-Credential=<accessKey>/<scope>`, `X-Amz-Date`, `X-Amz-Expires`, `X-Amz-SignedHeaders=host` — nom bo‘yicha saralangan, RFC 3986 bo‘yicha kodlangan (`encodeURIComponent` + `!'()*` ham); kanonik so‘rov — `GET`, kodlangan yo‘l (`/` saqlanadi), query satri, `host:<host>` va bo‘sh qator, `host`, `UNSIGNED-PAYLOAD` — `\n` bilan; imzolanadigan satr — `AWS4-HMAC-SHA256`, `amzDate`, `scope`, kanonik so‘rovning SHA-256 hex; kalit — `HMAC("AWS4"+secret, sana)` → `region` → `s3` → `aws4_request`; imzo — HMAC hex. Qaytaradi `https://<host><yo‘l>?<query>&X-Amz-Signature=<imzo>`.
::: ans
```js
const enc = new TextEncoder()
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')
const sha256 = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)))
async function hmac(key, s) {
  const k = await crypto.subtle.importKey('raw', typeof key === 'string' ? enc.encode(key) : key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return crypto.subtle.sign('HMAC', k, enc.encode(s))
}
const rfc = s => encodeURIComponent(s).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase())
const encPath = p => p.split('/').map(rfc).join('/')

async function presignGet({ host, path, region, accessKey, secretKey, amzDate, expires }) {
  const date = amzDate.slice(0, 8)
  const scope = `${date}/${region}/s3/aws4_request`
  const q = { 'X-Amz-Algorithm': 'AWS4-HMAC-SHA256', 'X-Amz-Credential': `${accessKey}/${scope}`, 'X-Amz-Date': amzDate, 'X-Amz-Expires': String(expires), 'X-Amz-SignedHeaders': 'host' }
  const qs = Object.keys(q).sort().map(k => `${rfc(k)}=${rfc(q[k])}`).join('&')
  const canonical = ['GET', encPath(path), qs, `host:${host}`, '', 'host', 'UNSIGNED-PAYLOAD'].join('\n')
  const sts = ['AWS4-HMAC-SHA256', amzDate, scope, await sha256(canonical)].join('\n')
  let k = await hmac('AWS4' + secretKey, date)
  for (const p of [region, 's3', 'aws4_request']) k = await hmac(k, p)
  return `https://${host}${encPath(path)}?${qs}&X-Amz-Signature=${hex(await hmac(k, sts))}`
}
```
AWS hujjatidagi namuna (`examplebucket`, `test.txt`, 2013-05-24, 86 400 soniya) aynan `aeeed9bb…f604d404` imzosini beradi. Amalda buni SDK qiladi — lekin imzo nimani himoya qilishini bilish xatolarni tushunishga yordam beradi: host o‘zgarsa yoki URL qisqartirilsa, imzo yaroqsiz.
:::
::::

:::: ex o‘rta | MinIO uchun compose.yaml
TaskFlow `compose.yaml` ga MinIO qo‘shing. `minio`: `image` — **mahkamlangan** (tag bor, `latest` emas; `pgsty/silo` yoki boshqa MinIO image’i), `command` da `server /data` va `--console-address ":9001"`, `MINIO_ROOT_USER`/`MINIO_ROOT_PASSWORD` — `${…}` orqali (ochiq parol yo‘q), `/data` — named volume, healthcheck (`mc ready local` yoki `/minio/health/live`), konsol porti faqat `127.0.0.1:9001:9001`, API porti 9000 host’ga ochilmagan. `api`: `S3_ENDPOINT: http://minio:9000`, `S3_BUCKET: taskflow-files`, `S3_PATH_STYLE: "1"`, kalitlar `${…}` orqali, `minio` **sog‘lom** bo‘lgach ishga tushadi.
::: ans
```yaml
services:
  minio:
    image: pgsty/silo:RELEASE.2026-08-06T00-00-00Z
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: ${MINIO_ROOT_USER:?}
      MINIO_ROOT_PASSWORD: ${MINIO_ROOT_PASSWORD:?}
    volumes:
      - miniodata:/data
    ports:
      - "127.0.0.1:9001:9001"
    healthcheck:
      test: ["CMD", "mc", "ready", "local"]
      interval: 10s
      retries: 5

  api:
    build: ./api
    environment:
      S3_ENDPOINT: http://minio:9000
      S3_BUCKET: taskflow-files
      S3_PATH_STYLE: "1"
      S3_ACCESS_KEY: ${S3_ACCESS_KEY:?}
      S3_SECRET_KEY: ${S3_SECRET_KEY:?}
    depends_on:
      minio: { condition: service_healthy }

volumes:
  miniodata:
```
Bucket’ni lokal muhitda API ishga tushganda yaratadi (`ensureBucket`). Ilova uchun alohida, faqat `taskflow-files` ga huquqli foydalanuvchi oching — root kalitlarini API’ga bermang.
:::
::::

:::: ex o‘rta | Bucket siyosati va CORS
`taskflow-files` uchun JSON: `{ "policy": …, "cors": … }`. `policy` — S3 bucket siyosati (`Version: "2012-10-17"`): faqat bitta `Statement`, `Effect: "Allow"`, `Principal` — hamma (`"*"` yoki `{"AWS": ["*"]}`), `Action` — faqat `s3:GetObject`, `Resource` — faqat `arn:aws:s3:::taskflow-files/public/*` (butun bucket emas, ro‘yxat ham emas). `cors` — `CORSRules` massivi: bitta qoida, `AllowedOrigins` — faqat `https://app.taskflow.uz`, `AllowedMethods` — `PUT` va `GET` (boshqa yo‘q), `AllowedHeaders` da `Content-Type`, `ExposeHeaders` da `ETag`, `MaxAgeSeconds` 3000 dan oshmaydi.
::: ans
```json
{
  "policy": {
    "Version": "2012-10-17",
    "Statement": [
      {
        "Effect": "Allow",
        "Principal": { "AWS": ["*"] },
        "Action": ["s3:GetObject"],
        "Resource": ["arn:aws:s3:::taskflow-files/public/*"]
      }
    ]
  },
  "cors": {
    "CORSRules": [
      {
        "AllowedOrigins": ["https://app.taskflow.uz"],
        "AllowedMethods": ["PUT", "GET"],
        "AllowedHeaders": ["Content-Type"],
        "ExposeHeaders": ["ETag"],
        "MaxAgeSeconds": 3000
      }
    ]
  }
}
```
MinIO’da: `mc anonymous set-json policy.json local/taskflow-files`; AWS’da — `PutBucketPolicy` va `PutBucketCors`. Butun bucket’ni ommaviy qilish (`taskflow-files/*`) — eng ko‘p uchraydigan ma’lumot sizish sabablaridan biri.
:::
::::

:::: ex qiyin | Ikki bosqichli yuklash
`requestUpload(ctx, { taskId, name, size, type })` va `completeUpload(ctx, attachmentId)` — `ctx = { user, db, s3, now, newId, canAccess }` (o‘quv `db` va `s3` — “Yordamchi kod”da). **requestUpload:** `canAccess(user, taskId)` yolg‘on → `Error('403')`; `size` butun son, `1 ≤ size ≤ MAX_SIZE` emas → `Error('413')`; `type` `ALLOWED` da yo‘q → `Error('415')`; kalit `org/<user.orgId>/task/<taskId>/<id>/<nom>` (`id = newId()`, nom — `safeName(name)`); `db.insert({ id, taskId, orgId: user.orgId, key, name, size, type, status: 'PENDING', createdAt: now })`; qaytaradi `{ id, uploadUrl: s3.presignPut(key, type, 300) }`. **completeUpload:** yozuv yo‘q yoki boshqa tashkilotniki → `Error('404')`; allaqachon `READY` → yozuvni qaytar; `s3.head(key)` `null` → `Error('409')`; `head.size !== size` yoki `head.size > MAX_SIZE` yoki `head.type !== type` → `s3.delete(key)`, yozuv o‘chiriladi (`db.remove(id)`), `Error('422')`; aks holda `status: 'READY'` — `db.update(id, { status: 'READY' })` va yangilangan yozuvni qaytar.
::: ans
```js
function requestUpload(ctx, { taskId, name, size, type }) {
  const { user, db, s3, now, newId, canAccess } = ctx
  if (!canAccess(user, taskId)) throw new Error('403')
  if (!Number.isInteger(size) || size < 1 || size > MAX_SIZE) throw new Error('413')
  if (!ALLOWED.includes(type)) throw new Error('415')
  const id = newId()
  const key = `org/${user.orgId}/task/${taskId}/${id}/${safeName(name)}`
  db.insert({ id, taskId, orgId: user.orgId, key, name, size, type, status: 'PENDING', createdAt: now })
  return { id, uploadUrl: s3.presignPut(key, type, 300) }
}

function completeUpload(ctx, attachmentId) {
  const { user, db, s3 } = ctx
  const a = db.get(attachmentId)
  if (!a || a.orgId !== user.orgId) throw new Error('404')
  if (a.status === 'READY') return a
  const head = s3.head(a.key)
  if (!head) throw new Error('409')
  if (head.size !== a.size || head.size > MAX_SIZE || head.type !== a.type) {
    s3.delete(a.key)
    db.remove(a.id)
    throw new Error('422')
  }
  return db.update(a.id, { status: 'READY' })
}
```
Boshqa tashkilot yozuviga `404` (`403` emas) — yozuv borligini ham oshkor qilmaslik uchun (2-tom, IDOR).
:::
::::

:::: ex o‘rta | Yetim obyektlarni tozalash
`cleanupPlan({ objects, attachments, uploads, now, graceHours = 24 })` — kunlik tozalash ishi uchun reja. `objects`: `[{ key, lastModified }]` (ISO), `attachments`: `[{ id, key, status, createdAt }]`, `uploads` — tugallanmagan multipart’lar `[{ key, uploadId, initiated }]`. Qaytaradi `{ deleteObjects, deleteRows, abortUploads }`: `deleteRows` — `PENDING` va `createdAt` `graceHours` dan eski yozuvlar `id` lari; `deleteObjects` — (a) shu yozuvlarning kalitlari, agar obyekt mavjud bo‘lsa, va (b) hech qaysi yozuvga tegishli bo‘lmagan va `lastModified` `graceHours` dan eski obyektlar; `abortUploads` — `initiated` `graceHours` dan eski `{ key, uploadId }`. Hamma ro‘yxatlar takrorsiz, kalit (yoki `id`) bo‘yicha saralangan; chegara qat’iy (`>`).
::: ans
```js
function cleanupPlan({ objects, attachments, uploads = [], now, graceHours = 24 }) {
  const t = Date.parse(now), old = iso => t - Date.parse(iso) > graceHours * 3600e3
  const stale = attachments.filter(a => a.status === 'PENDING' && old(a.createdAt))
  const known = new Set(attachments.map(a => a.key))
  const exists = new Set(objects.map(o => o.key))
  const del = new Set(stale.map(a => a.key).filter(k => exists.has(k)))
  for (const o of objects) if (!known.has(o.key) && old(o.lastModified)) del.add(o.key)
  return {
    deleteObjects: [...del].sort(),
    deleteRows: stale.map(a => a.id).sort(),
    abortUploads: uploads.filter(u => old(u.initiated)).map(u => ({ key: u.key, uploadId: u.uploadId }))
      .sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0),
  }
}
```
“Grace” davri muhim: hozir yuklanayotgan fayl hali yozuvsiz bo‘lishi mumkin. Haqiqiy ishda ro‘yxat `ListObjectsV2` sahifalari bilan olinadi va o‘chirish `DeleteObjects` (1 000 tagacha) bilan bo‘laklarda qilinadi.
:::
::::

:::: ex o‘rta | Ombor tanlash
Uch loyiha uchun ombor tanlang va asoslang: (1) TaskFlow SaaS, 3 dasturchi, kuniga ~20 GB yuklab olinadi, DevOps mutaxassisi yo‘q; (2) bank ichki tizimi, ma’lumot faqat tashkilot serverlarida bo‘lishi shart, 200 TB, alohida infratuzilma jamoasi bor; (3) dasturchilarning lokal muhiti va CI testlari.
::: ans
(1) **Boshqariladigan ombor** — ko‘p yuklab olinadigan trafik uchun **Cloudflare R2** (egress bepul) yoki AWS S3 + CloudFront. O‘z serverida ombor yuritish (zaxira, disk, yangilash) kichik jamoa uchun qimmat va xavfli. Kod — S3 API orqali, `endpoint` konfiguratsiyada.

(2) **O‘z serverida S3-mos ombor** — faol qo‘llab-quvvatlanadigan yechim: SeaweedFS yoki Ceph RGW (katta hajm, infratuzilma jamoasi bor), yoki MinIO’ning tijoriy versiyasi (AIStor) — qo‘llab-quvvatlash shartnomasi bilan. MinIO community’ni yangi production uchun tanlash — xavf: maintenance mode, rasmiy image’lar yo‘q; Silo fork’i — kichik jamoa qo‘llab-quvvatlaydigan yosh loyiha, uni ham shu nuqtai nazardan baholang. Talablar: erasure coding, versiyalash, object lock, replikatsiya, monitoring, zaxira rejasi.

(3) **MinIO** (Silo image’i yoki o‘zingiz qurgan mahkamlangan image) Compose’da — tez, yengil, haqiqiy S3 API; muqobil — Garage yoki SeaweedFS. Testlar har ishga tushishda bo‘sh bucket yaratadi.

Umumiy qoida: hamma joyda bir xil **S3 API** — shunda dev’da MinIO, production’da R2 yoki S3 bo‘lishi mumkin, kod o‘zgarmaydi.
:::
::::

::: q
1. Nega foydalanuvchi fayllarini bazada yoki API konteyneri diskida saqlash yomon fikr?
   = Bazada: jadval va zaxira nusxalar keskin kattalashadi, har o‘qish bazaning qimmat resursini band qiladi. API diskida: konteyner almashsa fayl yo‘qoladi, ikkinchi nusxa uni ko‘rmaydi. Obyekt ombori cheksiz, arzon, HTTP orqali to‘g‘ridan-to‘g‘ri beradi; bazada esa faqat metama’lumot — kalit, nom, hajm, egasi.
2. Bucket, obyekt, kalit va prefiks nima? Nega obyekt omborida “papka” yo‘q?
   = **Bucket** — ombordagi eng yuqori “idish” (sozlama va ruxsatlar shu darajada). **Obyekt** — fayl tarkibi va metama’lumot. **Kalit** — uning to‘liq nomi: `org_7/tasks/42/a1b2.pdf`. **Prefiks** — kalitning boshi. Papka yo‘q: `/` oddiy belgi, konsol uni papka qilib ko‘rsatadi, xolos. Shuning uchun “papkani nomlash” — hamma obyektni nusxalab o‘chirish.
3. MinIO nima, qaysi vazifalar uchun ishlatiladi va qaysi portlarda ishlaydi?
   = S3 API bilan ishlaydigan, o‘zingiz o‘rnatadigan obyekt ombori. Vazifalari: lokal ishlab chiqish va CI’da bulutsiz haqiqiy S3 API; ma’lumot ichkarida qolishi shart bo‘lgan on-prem tizimlar; zaxira nusxa va data lake. **9000** — S3 API, **9001** — veb konsol; konsol internetga ochilmaydi.
4. MinIO community versiyasida 2025–2026-yillarda nima o‘zgardi va bu tanlovga qanday ta’sir qiladi?
   = 2025-yil mayda bepul konsoldan boshqaruv olib tashlandi, oktyabrda tayyor image va binarlar to‘xtadi, dekabrda loyiha faqat texnik xizmat rejimiga o‘tdi, 2026-yilda repo arxivlandi. Yangi production uchun rasmiy community versiya to‘g‘ri tanlov emas. Yo‘llar: boshqariladigan S3 yoki R2; o‘zida bo‘lsa — SeaweedFS, Garage, Ceph; mavjud o‘rnatma uchun — yangilanib turadigan fork. Kod S3 API’ga yozilgani uchun almashtirish — asosan sozlama.
5. Presigned URL qanday ishlaydi va nimani himoya qiladi? Uning muddati qanday bo‘lishi kerak?
   = Server maxfiy kalit bilan metod, yo‘l, muddat va header’lardan **imzo** hisoblab URL’ga qo‘shadi. Brauzer faylni omborga to‘g‘ridan-to‘g‘ri yuboradi yoki oladi; URL’dagi biror belgi o‘zgarsa yoki muddat o‘tsa — `403`. Kalitni oshkor qilmaydi, lekin URL kimda bo‘lsa, o‘sha ishlatadi: ruxsatni **berishdan oldin** tekshiring, logga yozmang. Muddat: yuklash 5–15 daqiqa, olish 1–5 daqiqa. [Simulyatsiya](#lab-fayl-yuklash)
6. Presigned PUT bilan fayl hajmini qanday cheklaysiz?
   = PUT URL’ning o‘zi hajmni cheklamaydi. Ikki yo‘l: `createPresignedPost` va undagi `content-length-range` sharti — ombor kattasini rad etadi; yoki yuklangandan keyin `HeadObject` bilan haqiqiy hajmni tekshirib, oshiqcha bo‘lsa obyektni o‘chirish. Mijoz aytgan hajmga ishonilmaydi.
7. TaskFlow’dagi ikki bosqichli yuklash oqimining har bosqichi nima uchun kerak?
   = 1. **So‘rov** — API ruxsat, hajm va turni tekshiradi, kalitni o‘zi yaratadi, bazaga `PENDING` yozadi, URL beradi.
   2. **Yuklash** — baytlar to‘g‘ridan-to‘g‘ri omborga: API xotirasi va vaqti sarflanmaydi.
   3. **Tasdiq** — API `HeadObject` bilan obyekt borligi va hajmini tekshirib, `READY` qiladi.

   Uchinchisisiz bazada “bor”, omborda yo‘q fayllar paydo bo‘ladi.
8. Yetim obyektlar qanday paydo bo‘ladi va ularni qanday tozalaysiz?
   = Foydalanuvchi yuklab, tasdiqlamasdan ketadi yoki bazadagi yozuv o‘chib, obyekt qoladi. Kunlik vazifa 24 soatdan eski `PENDING` yozuvlarni topib obyekti bilan o‘chiradi; bazadan o‘chirish esa navbat orqali ombordan ham o‘chirishni chaqiradi. Tugallanmagan multipart yuklashlar uchun bucket’da lifecycle qoidasi.
:::

::: src
- [Amazon S3: Authenticating requests — query parameters (SigV4)](https://docs.aws.amazon.com/AmazonS3/latest/API/sigv4-query-string-auth.html)
- [Amazon S3: Sharing objects with presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/ShareObjectPreSignedURL.html)
- [AWS SDK for JavaScript v3: @aws-sdk/client-s3](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/s3/)
- [MinIO (GitHub, arxivlangan)](https://github.com/minio/minio)
- [InfoQ: MinIO enters maintenance mode, S3 API alternatives (2025-12)](https://www.infoq.com/news/2025/12/minio-s3-api-alternatives)
- [MinIO CE in 2026: retired upstream, source-only, and what to use](https://dev.to/rosgluk/minio-ce-in-2026-retired-upstream-source-only-and-what-to-use-1k02)
- [MinIO Is Dead, Long Live MinIO — pgsty/minio fork’i](https://blog.vonng.com/en/db/minio-resurrect/)
- [Silo: A Maintained, MinIO-Compatible Object Store (2026-08)](https://vonng.com/en/db/long-live-silo/)
- [SeaweedFS](https://github.com/seaweedfs/seaweedfs) · [Garage](https://garagehq.deuxfleurs.fr/) · [RustFS](https://github.com/rustfs/rustfs)
- [Cloudflare R2](https://developers.cloudflare.com/r2/)
:::
