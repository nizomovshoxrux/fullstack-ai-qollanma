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
lead: Foydalanuvchilar vazifaga fayl biriktirmoqchi: rasm, PDF, arxiv. Uni bazaga yozsangiz, baza shishib ketadi. Server diskiga yozsangiz, yangi versiya chiqqanda yo‘qoladi. Fayllar uchun alohida joy bor — **obyekt ombori**. Eng mashhuri Amazon S3, uni o‘z serveringizda ishlatish uchun esa **MinIO**. Bobda bu ombor qanday tuzilgan, MinIO nima va hozirgi ahvoli, fayl brauzerdan omborga qanday xavfsiz boradi va eskilari qanday tozalanadi — hammasi tushuntiriladi.
---

::: oddiy telefon / Foydalanuvchi / rasm yuboradi | darvoza / Ruxsat / havola beriladi | javon / Ombor / fayl turadi
Kiyimni ish stolida emas, garderobda qoldirasiz va raqamli jeton olasiz. Obyekt ombori — fayllar garderobi: server faqat jetonni saqlaydi, faylning o‘zi alohida, arzon va katta joyda. Fayl serverdan o‘tmaydi ham, to‘g‘ri omborga boradi.
- Fayllarni to‘g‘ri joyda saqlaysiz
- Yuklash uchun vaqtinchalik havola berasiz
- MinIO va muqobillaridan birini tanlaysiz
:::

## Fayl qayerda saqlanadi

Uch xil joyni solishtiramiz:

| Qayerda | Yaxshi tomoni | Muammosi |
|---|---|---|
| **Bazada** (`bytea`) | Hammasi bir joyda | Baza va zaxira nusxa shishadi, sekinlashadi |
| **Server diskida** (`/app/uploads`) | Oddiy | Konteyner yangilansa, yo‘qoladi; ikkinchi server ko‘rmaydi |
| **Umumiy diskda** | Bir necha server ko‘radi | Kattalashtirish va zaxira qiyin |
| **Obyekt omborida** (S3, MinIO, R2) | Hajmi cheksiz, brauzer to‘g‘ridan-to‘g‘ri yuklay oladi | Oddiy disk emas: faylning bir qismini o‘zgartirib bo‘lmaydi |

**Qoida:** bazada fayl **haqidagi ma’lumot** (kim, qaysi vazifa, nomi, hajmi, manzili), omborda — **faylning o‘zi**.

## Obyekt ombori qanday tuzilgan

Hamma shunday omborlar bir xil tushunchalar bilan ishlaydi:

- **Bucket** — katta “idish”: `taskflow-files`. Kim nima qila olishi shu yerda belgilanadi. Bitta loyihaga odatda bir-ikkitasi yetadi.
- **Obyekt** — faylning o‘zi va u haqidagi ma’lumot (turi, hajmi).
- **Kalit** (key) — obyektning to‘liq nomi: `org/42/task/917/01JF8…/hisobot.pdf`. Aslida papkalar **yo‘q**, `/` — nomdagi oddiy belgi. Dasturda papka bo‘lib ko‘rinishi — nomning boshiga qarab guruhlash.
- **ETag** — obyekt ichidagisining belgisi: fayl o‘zgarsa, u ham o‘zgaradi.
- **Butunligicha yoziladi.** O‘zgartirish — yangisini yozish. Katta fayl bo‘laklab yuklanadi (**multipart**).

| Chegara (AWS S3) | Qiymat |
|---|---|
| Bitta obyekt | 5 TiB gacha |
| Bitta `PUT` | 5 GiB gacha — kattarog‘i faqat multipart |
| Multipart bo‘lagi | 5 MiB – 5 GiB, ko‘pi bilan 10 000 bo‘lak |
| Kalit uzunligi | 1 024 bayt (UTF-8) |
| Presigned URL (SigV4) | ko‘pi bilan 7 kun |

**Yozilgan fayl darhol ko‘rinadi.** “Faqat yo‘q bo‘lsa yoz” (`If-None-Match: *`) yoki “faqat o‘zgarmagan bo‘lsa yoz” (`If-Match`) deb shart qo‘ysa ham bo‘ladi. Boshqa omborlarda bular bo‘lmasligi mumkin, hujjatini ko‘ring.

::: sim fayl-yuklash | Yuklash yo‘li va hajm haqida yolg‘on.
:::

## MinIO nima va vazifasi

**Bu nima.** **MinIO** — Amazon S3 qiladigan ishni o‘z serveringizda qiladigan ochiq kodli dastur. Uning buyruqlari S3 bilan bir xil, shuning uchun kodingiz ikkalasida ham o‘zgarmasdan ishlaydi: faqat manzil va kalit boshqa.

| | |
|---|---|
| Nima bilan gaplashadi | S3 buyruqlari, **9000**-port |
| Boshqaruv sahifasi | **9001**-port |
| Qayerda saqlaydi | Oddiy diskda. Bir nechta disk bo‘lsa, fayl bo‘laklarga bo‘linib, ehtiyot qismi bilan yoziladi: bitta disk buzilsa ham tiklanadi |
| Qanday ishlatiladi | Bitta kompyuterda (sinov uchun) yoki bir nechta serverda |
| Terminaldan boshqarish | `mc` dasturi |
| Litsenziya | Ochiq kodli (AGPLv3), pullik versiyasi — AIStor |

Qayerda kerak bo‘ladi:

1. **O‘z kompyuteringizda va testlarda.** Internet va bulut hisobisiz, haqiqiy S3 kabi ishlaydi.
2. **Ma’lumot tashqariga chiqmasligi kerak bo‘lsa:** bank, davlat tashkiloti.
3. **Katta arxivlar:** baza zaxiralari, jurnallar, AI uchun ma’lumotlar.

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

::: izoh
`image: pgsty/silo:RELEASE…` :: MinIO’ning hozir rivojlanayotgan nusxasi (pastda), aniq versiya bilan.
`command: server /data --console-address ":9001"` :: `/data` da saqla, boshqaruv sahifasini 9001 da och.
`${MINIO_ROOT_USER:?}` :: Login va parol `.env` dan. Yozilmagan bo‘lsa, ishga tushmaydi.
`miniodata:/data` :: Fayllar konteynerdan tashqarida saqlanadi, o‘chib ketmaydi.
`"127.0.0.1:9001:9001"` :: Boshqaruv sahifasi faqat shu kompyuterdan ochiladi.
`S3_ENDPOINT: http://minio:9000` :: API omborni shu nom bilan topadi.
:::

**Qachon kerak emas:** kichik jamoaning haqiqiy sayti uchun. Uni kuzatadigan odam bo‘lmasa, tayyor ombor (S3, R2) arzonroq va ishonchliroq.

**Tipik xato:** `latest` versiya, volume’siz ishlatish, `minioadmin/minioadmin` parolini almashtirmay internetga ochish.
:::

**Bucket’ni kim yaratadi?** O‘z kompyuteringizda — API ishga tushganda o‘zi (pastdagi kod). Haqiqiy serverda — administrator; dastur kalitiga bunday huquq berilmaydi.

**Ikki xil manzil.** API omborni ichki nom bilan topadi: `http://minio:9000`. Brauzer esa bu nomni bilmaydi, unga tashqi manzil kerak: `https://files.taskflow.uz` (nginx orqali, 10-bob). Havola aynan tashqi manzil bilan imzolanishi shart, shuning uchun kodda ikkita ulanish bo‘ladi.

::: warn MinIO’ning holati (2025–2026)
MinIO’ning bepul versiyasi keskin o‘zgardi:
- **2025-may** — boshqaruv sahifasidan ko‘p imkoniyat olib tashlandi, ular pullik versiyada qoldi.
- **2025-oktyabr** — tayyor Docker image’lar chiqmay qoldi, faqat kodning o‘zi.
- **2025-dekabr** — loyiha rivojlanishdan to‘xtadi, faqat ayrim xavfsizlik tuzatishlari.
- **2026-yil** — GitHub’dagi repo yopildi (arxivlandi). Kompaniya pullik **AIStor** ni rivojlantiradi.
- **2026-fevral** — boshqalar uning davomini chiqardi: **`pgsty/minio`**, boshqaruv sahifasi va image’lar qaytdi.
- **2026-avgust** — bu davom **Silo** deb nomlandi: `pgsty/silo`. Buyruqlari, sozlamalari va fayllari MinIO bilan bir xil.

**Xulosa:** o‘z kompyuteringiz va testlar uchun MinIO (Silo image’i) hali ham qulay, `compose.yaml` da faqat `image:` qatori almashadi. Yangi haqiqiy loyiha uchun tayyor ombor yoki faol rivojlanayotganini oling. Kodingizni **MinIO’ga emas, S3 buyruqlariga** bog‘lang, shunda almashtirish — bitta sozlama.
:::

## Muqobillar: qaysi omborni tanlash

| Ombor | Turi | Narxi yoki litsenziyasi | Qachon |
|---|---|---|---|
| **AWS S3** | Tayyor xizmat | Hajm, so‘rovlar va **yuklab olish** uchun to‘lov | Eng to‘liq, odatiy tanlov |
| **Cloudflare R2** | Tayyor xizmat | **Yuklab olish bepul** | Fayllar ko‘p yuklab olinsa |
| **Google Cloud Storage** | Tayyor xizmat | S3 buyruqlarini ham tushunadi | Loyiha Google bulutida |
| **Backblaze B2, Hetzner, DigitalOcean Spaces** | Tayyor xizmat | Arzon | Kichik loyiha, zaxira |
| **MinIO** (davomi — **Silo**) | O‘z serveringiz | AGPLv3 | Sinov, testlar, yopiq tarmoq |
| **SeaweedFS** | O‘z serveringiz | Apache 2.0 | Juda ko‘p mayda fayl, faol rivojlanadi |
| **Garage** | O‘z serveringiz | AGPLv3 | Yengil, bir necha joyga tarqatilgan |
| **RustFS** | O‘z serveringiz | Apache 2.0 | Yangi, avval sinab ko‘ring |
| **Ceph** | O‘z serveringiz | LGPL | Katta tashkilot, alohida jamoa kerak |

Tanlashda so‘rang: uni **kim kuzatadi**, yuklab olish **qancha turadi**, ma’lumot **qayerda turishi shart** va kerakli imkoniyat (masalan, presigned POST) **bormi**.

## Node.js’da S3 API

Amazon’ning kutubxonasi (`@aws-sdk/client-s3`) hamma shunday omborlar bilan ishlaydi.

::: api new S3Client({ region, endpoint?, forcePathStyle?, credentials }) ¦ @aws-sdk/client-s3
Omborga ulanish. Har amal — alohida buyruq (`PutObjectCommand` — yozish, `GetObjectCommand` — o‘qish, `HeadObjectCommand` — ma’lumotini so‘rash), ular `s3.send(...)` bilan yuboriladi.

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

::: izoh
`endpoint: process.env.S3_ENDPOINT` :: Ombor manzili. Amazon’ning o‘zi bo‘lsa, yozilmaydi.
`forcePathStyle: …` :: MinIO uchun kerak: bucket nomi manzilning ichida yoziladi.
`requestChecksumCalculation: 'WHEN_REQUIRED'` :: Boshqa omborlar bilan mos ishlashi uchun (pastda).
`new HeadObjectCommand({ Bucket, Key })` :: Faylni yuklab olmasdan, hajmi va turini so‘raydi.
`new ListObjectsV2Command({…` :: Nomi `org/42/` bilan boshlanadiganlar ro‘yxati.
`if (e.$metadata?.httpStatusCode !== 404) throw e` :: Bucket yo‘q bo‘lsa yaratadi, boshqa xato bo‘lsa, yuqoriga uzatadi.
:::

**Foydalanuvchi faylini server orqali o‘tkazmang**: katta fayl uning xotirasini band qiladi. Havola bering (pastda).

**Tipik xato:** ro‘yxat bir safar ko‘pi bilan 1000 ta qaytaradi. Qolganini `NextContinuationToken` bilan so‘rang.
:::

::: warn Diqqat: standart checksum’lar
2025-yil yanvaridan kutubxona har yuklashga tekshiruv yig‘indisini (**checksum**) qo‘shadi. Ba’zi omborlar buni tushunmaydi va xato beradi: “Amazon’da ishlaydi, MinIO’da yo‘q”. Yechim: ikkala sozlamani `'WHEN_REQUIRED'` qiling.
:::

**Katta fayllar.** Server o‘zi katta fayl yozsa (eksport, baza zaxirasi), `Upload` uni bo‘laklab yuklaydi, xotirani band qilmaydi:

```ts
import { Upload } from '@aws-sdk/lib-storage'
const up = new Upload({ client: s3, params: { Bucket, Key, Body: createReadStream(path) }, partSize: 16 * 1024 * 1024, queueSize: 4 })
up.on('httpUploadProgress', p => log.info({ loaded: p.loaded }, 'upload'))
await up.done()
```

## Presigned URL

**Bu nima.** Imzolangan havola — brauzerga **bitta aniq fayl** uchun **bir necha daqiqalik** ruxsat. Maxfiy kalit berilmaydi, fayl ham server orqali o‘tmaydi.

Havolaning oxirida imzo bor. Ombor uni qaytadan hisoblab tekshiradi: manzil, amal yoki muddatda bitta belgi o‘zgarsa — `403`.

::: sim sigv4 | Imzo to‘rt qadamda yasaladi. Keyin havolada bitta harfni o‘zgartirib ko‘ring.
:::

::: api getSignedUrl(client, command, { expiresIn }) ¦ @aws-sdk/s3-request-presigner
Berilgan buyruq uchun imzolangan havola yasaydi. Internetga chiqmaydi, hammasi serverning o‘zida hisoblanadi.

```ts
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

// yuklash: brauzer shu URL’ga PUT qiladi
const uploadUrl = await getSignedUrl(s3Public, new PutObjectCommand({ Bucket, Key, ContentType: 'application/pdf' }), { expiresIn: 300 })

// yuklab olish: brauzer ochadi, fayl nomi bilan saqlanadi
const downloadUrl = await getSignedUrl(s3Public, new GetObjectCommand({
  Bucket, Key, ResponseContentDisposition: `attachment; filename*=UTF-8''${encodeURIComponent(name)}`,
}), { expiresIn: 60 })
```

::: izoh
`getSignedUrl(s3Public,…` :: `s3Public` — tashqi manzil bilan sozlangan ulanish: havolani brauzer ochadi.
`{ expiresIn: 300 }` :: 300 soniya, ya’ni 5 daqiqa ishlaydi.
`ResponseContentDisposition:…` :: Fayl brauzerda ochilmasdan, asl nomi bilan yuklab olinadi.
:::

**Hajmni cheklamaydi.** Bunday havolaga istalgan kattalikdagi fayl yuklasa bo‘ladi. Yuklangach tekshiring yoki `createPresignedPost` dan foydalaning.

**Tipik xato:** ichki manzil (`http://minio:9000`) bilan imzolash. Brauzer uni ocholmaydi, manzilni almashtirsangiz esa imzo buziladi.
:::

**Muddat:** yuklash uchun 5–15 daqiqa, yuklab olish uchun 1–5. Havola kimda bo‘lsa, o‘sha ishlata oladi: jurnalga yozmang. Ruxsatni **havola berishdan oldin** tekshiring.

**CORS.** Brauzer boshqa domenga yuklagani uchun bucket’da ruxsat kerak: faqat sizning saytingiz, faqat `PUT` va `GET`.

## TaskFlow: vazifaga fayl biriktirish

Bazada har fayl uchun bitta yozuv. Unda holat bor: `PENDING` (kutilmoqda) → `READY` (tayyor):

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

1. **So‘rov.** Brauzer fayl nomi, hajmi va turini yuboradi. Server ruxsatni, hajmni (25 MB gacha) va turini tekshiradi, faylga **o‘zi nom beradi**, bazaga `PENDING` yozadi va 5 daqiqalik havola qaytaradi.
2. **Yuklash.** Brauzer faylni shu havolaga yuboradi.
3. **Tasdiq.** Brauzer “tayyor” deydi. Server ombordan so‘raydi: fayl bormi, hajmi va turi to‘g‘rimi? To‘g‘ri bo‘lsa `READY`, aks holda faylni o‘chiradi.
4. **Yuklab olish.** Ruxsat tekshiriladi va 1 daqiqalik havolaga o‘tkaziladi.
5. **Tozalash.** Har kecha: 24 soatdan beri `PENDING` turganlar va bazada yozuvi yo‘q fayllar o‘chiriladi (8-bob).

## Xavfsizlik va tartib

- **Nomni server beradi:** `org/<orgId>/task/<taskId>/<uuid>/<nom>`. Foydalanuvchi yozgan nomda `../` bo‘lishi mumkin, u tozalanadi; asl nom bazada turadi.
- **Bucket yopiq.** Hammaga ochiq kerak bo‘lsa (avatar), alohida `public/` qismi.
- **Tashkilotlar** nom boshida ajratilgan va har so‘rovda ruxsat tekshiriladi.
- **Fayl turiga ishonmang:** ichini tekshiring. Yuklab olishda `Content-Disposition: attachment`, aks holda HTML fayl saytingiz nomidan ishga tushib ketadi (1-tom, XSS).
- **Virus:** begonalar yuklaydigan bo‘lsa, `READY` dan oldin skaner (ClamAV).
- **Kalit:** dastur uchun faqat bitta bucket’ga ruxsati bor kalit.
- **Shifrlash:** yo‘lda `https`, omborda ham shifrlangan.
- **Zaxira:** eski versiyalarni saqlash va boshqa joyga nusxa (`rclone`).

::: rare
- **`createPresignedPost`** — HTML forma bilan POST yuklash; `conditions` da `content-length-range`, `starts-with $key`, `$Content-Type`.
- **Multipart’ni brauzerdan** — har bo‘lak uchun presigned `UploadPart` URL, oxirida `CompleteMultipartUpload` (1 GB+ fayllar, uzilishda davom ettirish).
- **Virtual-hosted va path style:** `bucket.s3.amazonaws.com/key` va `host/bucket/key`; MinIO va lokal muhit — path style.
- **Storage class’lar** (Standard, Infrequent Access, Glacier) — kam o‘qiladigan ma’lumot arzonroq, lekin o‘qish sekin/pullik.
- **`mc`** (MinIO Client): `mc alias set`, `mc mb`, `mc anonymous set-json` (siyosat), `mc ilm` (lifecycle), `mc event add` (bucket hodisalari), `mc mirror` — MinIO va boshqa S3-mos omborlar boshqaruvi.
- **rclone** — istalgan ikki ombor o‘rtasida ko‘chirish va sinxronlash (MinIO → R2 migratsiyasi).
:::

## Muqobillar

| Yo‘l | Qachon |
|---|---|
| **Server orqali yuklash** | Kichik fayl, server uni o‘zgartirishi kerak (rasmni kichraytirish) |
| **Presigned PUT** | Ko‘pincha shu |
| **Presigned POST** | Hajmni omborning o‘zi cheklasin desangiz |
| **Bazada** | Bir necha KB lik kam fayl |
| **Tayyor xizmat** (Cloudinary) | Rasm va videoni qayta ishlash kerak |

## Tipik xatolar

1. **Faylni server diskiga yozish** — yangi versiyada yo‘qoladi.
2. **Foydalanuvchi bergan nomni ishlatish.**
3. **Ochiq bucket** — hamma fayl internetda.
4. **Havolani ruxsatni tekshirmasdan berish.**
5. **7 kunlik havolalar** va ularni jurnalga yozish.
6. **Hajm cheklangan deb o‘ylash** — keyin tekshirish kerak.
7. **Ichki manzil bilan imzolash.**
8. **Ro‘yxatni sahifalamaslik** — 1000 tadan keyingisi ko‘rinmaydi.
9. **Tozalash yo‘q** — keraksiz fayllar joy va pul yeydi.
10. **MinIO `latest`, volume’siz yoki odatiy parol bilan.**

## Xavfsizlik

- Yuklash ham, yuklab olish ham faqat **ruxsat tekshirilgandan** keyin; havola qisqa muddatli.
- Bucket yopiq, dastur kaliti faqat kerakli amallarga.
- Fayl — begona ma’lumot: turi, hajmi va ichi tekshiriladi.
- CORS — faqat o‘z saytingiz, `*` emas.
- MinIO’ning boshqaruv sahifasi internetga ochilmaydi.

::: new Obyekt ombori 2024–2026
- **S3’da shartli yozish** (2024): “faqat yo‘q bo‘lsa” va “faqat o‘zgarmagan bo‘lsa”.
- **AWS kutubxonasida tekshiruv yig‘indisi** (2025-yanvar) — boshqa omborlarda `WHEN_REQUIRED` kerak.
- **MinIO** — bepul versiyasi to‘xtadi (2025-dekabr), davomi — **Silo** (2026-avgust).
- **SeaweedFS, Garage, RustFS** — o‘z serveringiz uchun faol rivojlanayotgan omborlar.
:::

## Mashqlar

:::: ex oson | Xavfsiz obyekt kaliti
Yuklangan fayl omborda qaysi nom bilan turishini aniqlaydigan `objectKey({ orgId, taskId, id, name })` ni yozing. Kalit: `org/<orgId>/task/<taskId>/<id>/<nom>`. Foydalanuvchi bergan nom xavfli bo‘lishi mumkin, tozalang:

- papka qismlari olib tashlanadi: `/` va `\` dan keyingi oxirgi qism qoladi;
- ko‘rinmas belgilar (`\u0000`–`\u001f`, `\u007f`) o‘chiriladi;
- ketma-ket bo‘sh joylar — bitta `-`, `[a-zA-Z0-9._-]` dan boshqa belgilar — `_`;
- boshidagi nuqtalar olib tashlanadi;
- kengaytma kichik harfda, nom (kengaytmasiz) ko‘pi bilan 60 belgi;
- hech narsa qolmasa — `file`.

`orgId`, `taskId`, `id` faqat `[A-Za-z0-9_-]` dan iborat bo‘lsin, aks holda `Error('noto‘g‘ri id')`.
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
Yopiq faylni vaqtincha ochib beradigan imzoli havolani o‘zingiz yasang: `presignGet({ host, path, region, accessKey, secretKey, amzDate, expires })`. AWS SigV4 usuli, Web Crypto bilan, `async`.

1. `scope = <sana>/<region>/s3/aws4_request`. `sana` — `amzDate` ning birinchi 8 belgisi.
2. Parametrlar: `X-Amz-Algorithm=AWS4-HMAC-SHA256`, `X-Amz-Credential=<accessKey>/<scope>`, `X-Amz-Date`, `X-Amz-Expires`, `X-Amz-SignedHeaders=host`. Nomi bo‘yicha saralanadi va kodlanadi (`encodeURIComponent` va `!'()*` ham).
3. Kanonik so‘rov, qatorlar `\n` bilan: `GET`, kodlangan yo‘l (`/` qoladi), parametrlar, `host:<host>` va bo‘sh qator, `host`, `UNSIGNED-PAYLOAD`.
4. Imzolanadigan matn: `AWS4-HMAC-SHA256`, `amzDate`, `scope`, kanonik so‘rovning SHA-256 (hex).
5. Kalit ketma-ket yasaladi: `HMAC("AWS4"+secret, sana)` → `region` → `s3` → `aws4_request`.
6. Imzo — shu kalit bilan HMAC, hex.

Natija: `https://<host><yo‘l>?<query>&X-Amz-Signature=<imzo>`.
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
TaskFlow’ning `compose.yaml` fayliga MinIO fayl omborini qo‘shing.

**`minio`:**

- `image` — aniq versiya bilan, `latest` emas (`pgsty/silo` yoki boshqa MinIO image’i);
- `command` — `server /data` va `--console-address ":9001"`;
- `MINIO_ROOT_USER`/`MINIO_ROOT_PASSWORD` — `${…}` orqali, ochiq parol yo‘q;
- `/data` — nomli volume’da;
- tekshiruv — `mc ready local` yoki `/minio/health/live`;
- boshqaruv sahifasi faqat o‘z kompyuteringizdan: `127.0.0.1:9001:9001`. 9000-port tashqariga ochilmaydi.

**`api`:** `S3_ENDPOINT: http://minio:9000`, `S3_BUCKET: taskflow-files`, `S3_PATH_STYLE: "1"`, kalitlar `${…}` orqali. `minio` **tayyor** bo‘lgach ishga tushadi.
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
`taskflow-files` ombori uchun ikki qoidani JSON’da yozing: `{ "policy": …, "cors": … }`.

**`policy`** — kim nimani o‘qiy oladi. Hamma faqat `public/` papkasidagi fayllarni o‘qisin: `Version: "2012-10-17"`, bitta `Statement`, `Effect: "Allow"`, `Principal` — `"*"` yoki `{"AWS": ["*"]}`, `Action` — faqat `s3:GetObject`, `Resource` — faqat `arn:aws:s3:::taskflow-files/public/*`.

**`cors`** — qaysi saytdan yuklash mumkin. `CORSRules` da bitta qoida: `AllowedOrigins` — faqat `https://app.taskflow.uz`, `AllowedMethods` — faqat `PUT` va `GET`, `AllowedHeaders` da `Content-Type`, `ExposeHeaders` da `ETag`, `MaxAgeSeconds` 3000 dan oshmaydi.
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
Fayl ikki bosqichda yuklanadi: avval ruxsat olinadi, brauzer faylni omborga yuklaydi, keyin server tekshirib, tayyor deb belgilaydi. Ikki funksiya yozing. `ctx = { user, db, s3, now, newId, canAccess }`, o‘quv `db` va `s3` — “Yordamchi kod”da.

**`requestUpload(ctx, { taskId, name, size, type })`** — ruxsat berish:

- `canAccess(user, taskId)` “yo‘q” desa — `Error('403')`;
- `size` butun son va `1 ≤ size ≤ MAX_SIZE` bo‘lmasa — `Error('413')`;
- `type` `ALLOWED` da bo‘lmasa — `Error('415')`;
- kalit: `org/<user.orgId>/task/<taskId>/<id>/<nom>`, `id = newId()`, nom — `safeName(name)`;
- `db.insert({ id, taskId, orgId: user.orgId, key, name, size, type, status: 'PENDING', createdAt: now })`;
- qaytaradi: `{ id, uploadUrl: s3.presignPut(key, type, 300) }`.

**`completeUpload(ctx, attachmentId)`** — yuklanganini tekshirish:

- yozuv yo‘q yoki boshqa tashkilotniki — `Error('404')`;
- allaqachon `READY` — yozuvni qaytaring;
- `s3.head(key)` `null`, ya’ni fayl yo‘q — `Error('409')`;
- `head.size !== size`, `head.size > MAX_SIZE` yoki `head.type !== type` — fayl va yozuv o‘chiriladi (`s3.delete(key)`, `db.remove(id)`), `Error('422')`;
- hammasi joyida — `db.update(id, { status: 'READY' })` va yangilangan yozuv.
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
Omborda egasiz fayllar yig‘ilib qoladi: yuklash boshlanib tugamagan yoki yozuvi o‘chgan. Kunlik tozalash nimalarni o‘chirishini aniqlaydigan `cleanupPlan({ objects, attachments, uploads, now, graceHours = 24 })` ni yozing.

Kiradi: `objects` — `[{ key, lastModified }]` (ISO), `attachments` — `[{ id, key, status, createdAt }]`, `uploads` — tugamagan bo‘lakli yuklashlar `[{ key, uploadId, initiated }]`.

Chiqadi: `{ deleteObjects, deleteRows, abortUploads }`:

- `deleteRows` — `PENDING` va `graceHours` dan eski (`createdAt`) yozuvlarning `id` lari;
- `deleteObjects` — shu yozuvlarning fayllari (omborda bo‘lsa) va hech qaysi yozuvga tegishli bo‘lmagan, `graceHours` dan eski (`lastModified`) fayllar;
- `abortUploads` — `graceHours` dan eski (`initiated`) `{ key, uploadId }` lar.

Ro‘yxatlar takrorsiz, kalit (yoki `id`) bo‘yicha saralangan. Chegara qat’iy (`>`).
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
Uch loyiha uchun ombor tanlang va asoslang:

1. TaskFlow SaaS, 3 dasturchi, kuniga ~20 GB yuklab olinadi, DevOps mutaxassisi yo‘q
2. bank ichki tizimi, ma’lumot faqat tashkilot serverlarida bo‘lishi shart, 200 TB, alohida infratuzilma jamoasi bor
3. dasturchilarning lokal muhiti va CI testlari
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
