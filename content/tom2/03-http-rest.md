---
num: 3
title: HTTP va REST: API dizayni qoidalari
short: HTTP va REST
en: Designing HTTP APIs that age well
zone: blue
zonename: Poydevor
roadmap: 5-hafta
time: 8–10 soat
versions: RFC 9110 (HTTP Semantics) · RFC 9457 (Problem Details) · OpenAPI 3.2
lead: API — server bilan uni ishlatadiganlar (sayt, telefon ilovasi) orasidagi kelishuv: qaysi manzilga nima yuborilsa, nima qaytadi. Uni keyin o‘zgartirsangiz, hamma ilova buziladi. Bobda so‘rov va javob qismlari, qaysi kodni qachon qaytarish, manzillarni nomlash, sahifalash, takroriy so‘rovdan himoya va xatolar ko‘rinishi TaskFlow misolida tushuntiriladi.
---

::: oddiy telefon / Mijoz / so‘raydi | hujjat / Kelishuv / API qoidasi | server / Server / javob beradi
Pochtada blankaning joylari aniq: kimga, qayerdan, og‘irligi. Har kim o‘zicha yozsa, xat yetib bormaydi. REST — saytlar uchun shunday kelishuv: qaysi manzil nimani bildiradi, muvaffaqiyat va xato qanday aytiladi. Kelishuv yaxshi bo‘lsa, uni ko‘rmagan odam ham ishlata oladi.
- Manzil va javob kodlarini to‘g‘ri tanlaysiz
- Xatoni tushunarli qaytarasiz
- To‘lov ikki marta o‘tib ketishining oldini olasiz
:::

## HTTP: so‘rov va javob

**Nima bu.** HTTP — brauzer va server gaplashadigan til. So‘rovda **metod** (nima qilish), **manzil** (nima ustida), **headerlar** (qo‘shimcha ma’lumot) va ba’zan **tana** (yuborilayotgan ma’lumot) bo‘ladi. Javobda — **kod** (qanday tugadi), headerlar va tana.

```http
POST /api/projects/p1/tasks HTTP/1.1
Host: api.taskflow.uz
Authorization: Bearer eyJhbGciOi…
Content-Type: application/json
Idempotency-Key: 9f1c4e0a-7b6e-4a51-9d0e-2f3a1c5b8e77

{"title":"Hisobotni tayyorlash","priority":2}
```

```http
HTTP/1.1 201 Created
Location: /api/tasks/t42
Content-Type: application/json
ETag: "v1"

{"id":"t42","projectId":"p1","title":"Hisobotni tayyorlash","status":"todo","priority":2,"version":1}
```

Yuqoridagi so‘rov: “p1 loyihasida yangi vazifa yarat”. Javob: “yaratildi, manzili `/api/tasks/t42`”. 1-tomda bu so‘rovni brauzer tomonidan ko‘rgan edingiz, endi server tomonidan.

## Metodlar semantikasi

**Nega muhim.** Metod nima qilinishini bildiradi va brauzer, proxy, kesh shunga ishonadi. Masalan, `GET` xato bersa, brauzer uni o‘zi qayta yuborishi mumkin.

| Metod | Nima qiladi | Hech narsa o‘zgartirmaydimi (safe) | Takrorlasa bo‘ladimi (idempotent) | Misol |
|---|---|---|---|---|
| `GET` | O‘qiydi | ha | ha | `GET /api/tasks/t42` |
| `HEAD` | `GET` kabi, lekin faqat headerlar | ha | ha | Fayl hajmini bilish |
| `POST` | Yangisini yaratadi yoki ish bajaradi | yo‘q | **yo‘q** | `POST /api/projects/p1/tasks` |
| `PUT` | **To‘liq** almashtiradi | yo‘q | ha | `PUT /api/tasks/t42/settings` |
| `PATCH` | **Bir qismini** o‘zgartiradi | yo‘q | odatda yo‘q | `PATCH /api/tasks/t42` `{ "status": "done" }` |
| `DELETE` | O‘chiradi | yo‘q | ha | `DELETE /api/tasks/t42` |
| `OPTIONS` | Nima mumkinligini so‘raydi (CORS uchun) | ha | ha | Brauzer o‘zi yuboradi |

- **Safe** — serverda hech narsa o‘zgarmaydi. `GET` bilan o‘chirish yoki yozish — xato: qidiruv robotlari va brauzer havolalarni oldindan ochib qo‘yadi.
- **Idempotent** — bir marta yuborilgani bilan besh marta yuborilgani bir xil natija beradi. Internet uzilsa, bunday so‘rovni bemalol qayta yuborish mumkin. `POST` ni esa yo‘q: ikkinchisi yana bitta vazifa yaratadi. Yechimi pastda — **Idempotency-Key**.

::: tip `PATCH` da nimalar yuboriladi
Faqat o‘zgarayotgan maydonlar. Yuborilmagani o‘zgarmaydi, `null` — maydonni bo‘shatadi. Bu **JSON Merge Patch** deyiladi (RFC 7396). Massiv ichidagi bitta elementni o‘zgartirish uchun JSON Patch (RFC 6902) bor, lekin kam ishlatiladi.
:::

## Status kodlar

**Nima bu.** Javobdagi uch xonali son: so‘rov qanday tugaganini bildiradi. Sayt unga qarab qaror qiladi: xato ko‘rsatadi, kirish sahifasiga yuboradi yoki qayta urinadi. 2 bilan boshlansa — yaxshi, 4 — so‘rov yuborgan xato qildi, 5 — server xato qildi.

| Kod | Ma’nosi | Qachon |
|---|---|---|
| **200 OK** | Bajarildi, natija javobda | O‘qish, o‘zgartirish |
| **201 Created** | Yaratildi, manzili `Location` da | `POST` bilan yaratish |
| **202 Accepted** | Qabul qilindi, keyin bajariladi | Uzoq hisobot tayyorlash |
| **204 No Content** | Bajarildi, qaytaradigan narsa yo‘q | O‘chirish |
| **304 Not Modified** | O‘zgarmagan, o‘zingizdagini ishlating | Saqlangan nusxa hali yangi |
| **400 Bad Request** | So‘rovni tushunib bo‘lmadi | JSON buzilgan |
| **401 Unauthorized** | **Kimligingiz noma’lum**, kiring | Token yo‘q yoki eskirgan |
| **403 Forbidden** | Kimligingiz ma’lum, lekin **ruxsatingiz yo‘q** | Rol yetmaydi |
| **404 Not Found** | Bunday narsa yo‘q | Noma’lum `id` |
| **409 Conflict** | Hozirgi holatga to‘g‘ri kelmaydi | Bu email band |
| **412 Precondition Failed** | Siz o‘qiganingizdan beri o‘zgargan | Eski versiyani saqlamoqchisiz |
| **413 Content Too Large** | Juda katta | Fayl chegaradan oshdi |
| **415 Unsupported Media Type** | Bu turdagi ma’lumot qabul qilinmaydi | JSON kutilgan edi |
| **422 Unprocessable Content** | Tushunarli, lekin qiymati noto‘g‘ri | `title` bo‘sh, sana o‘tib ketgan |
| **428 Precondition Required** | Versiyani ko‘rsatish shart | `If-Match` siz o‘zgartirish |
| **429 Too Many Requests** | Juda ko‘p so‘rov, biroz kuting | Parolni ketma-ket urinish |
| **500 Internal Server Error** | Serverda kutilmagan xato | Koddagi bug |
| **502 / 503 / 504** | Dastur o‘chiq / vaqtincha ishlamayapti / juda uzoq javob bermadi | Yangi versiya chiqarilayotganda, yuk ko‘pligida |

::: warn 401 va 403 ni aralashtirmang
401 — “kimsiz, bilmayman”: sayt kirish sahifasini ko‘rsatadi. 403 — “bilaman, lekin mumkin emas”: qayta kirish yordam bermaydi. **Boshqa tashkilotning** ma’lumoti so‘ralsa, ko‘pincha **404** qaytariladi: 403 desangiz, bunday `id` borligini aytib qo‘ygan bo‘lasiz.
:::

## Header’lar: backend uchun muhimlari

**Header** — so‘rov yoki javobga qo‘shiladigan qisqa ma’lumot: turi, tili, kim yuborgani.

| Header | Qayerda | Nima bildiradi |
|---|---|---|
| `Content-Type` | ikkalasida | Yuborilgan ma’lumot turi: `application/json` |
| `Accept` | so‘rovda | Javob qaysi ko‘rinishda kerak |
| `Authorization` | so‘rovda | Kim ekani: `Bearer <token>` (8-bob) |
| `Location` | javobda | Yaratilgan narsaning manzili |
| `Cache-Control` | javobda | Javobni saqlab qo‘yish mumkinmi va qancha |
| `ETag` / `If-None-Match` | javob / so‘rov | Versiya belgisi: “o‘zgarmagan bo‘lsa, qayta yuborma” |
| `If-Match` | so‘rovda | “Faqat shu versiya bo‘lsa, o‘zgartir” |
| `Retry-After` | javobda | Necha soniyadan keyin qayta urinish mumkin |
| `Idempotency-Key` | so‘rovda | Takroriy so‘rovni tanish uchun belgi |
| `X-Request-Id` / `traceparent` | ikkalasida | Bitta so‘rovni jurnaldan topish uchun raqam |
| `Deprecation` / `Sunset` | javobda | Bu manzil eskirgan va qachon o‘chiriladi |

### Keshlash va shartli so‘rovlar

**ETag** — ma’lumot versiyasining belgisi. Brauzer uni eslab qoladi va keyingi safar “menda v1 bor” deb yuboradi (`If-None-Match`). Hech narsa o‘zgarmagan bo‘lsa, server **304** deydi va ma’lumotni qayta yubormaydi: trafik va vaqt tejaladi.

```js
app.get('/api/tasks/:id', async (req, res) => {
  const task = await tasks.get(req.params.id)
  const etag = `"v${task.version}"`
  res.set('ETag', etag).set('Cache-Control', 'private, no-cache')   // har safar tekshirib ol
  if (req.get('If-None-Match') === etag) return res.status(304).end()
  res.json(task)
})
```

::: izoh
`` const etag = `"v${task.version}"` `` :: Versiya raqamidan belgi yasaladi: `"v3"`.
`.set('Cache-Control', 'private, no-cache')` :: Brauzer saqlasin, lekin har safar “o‘zgarmadimi?” deb so‘rasin.
`if (req.get('If-None-Match') === etag) return res.status(304).end()` :: Brauzerdagi nusxa yangi — bo‘sh javob ketadi.
:::

O‘sha belgi **o‘zgartirishda** ham foydali: ikki odam bir vaqtda tahrirlasa, biri ikkinchisining ishini o‘chirib yubormaydi.

```js
app.patch('/api/tasks/:id', async (req, res) => {
  const ifMatch = req.get('If-Match')
  if (!ifMatch) return res.status(428).json(problem(428, 'If-Match header’i majburiy'))
  const task = await tasks.get(req.params.id)
  if (ifMatch !== `"v${task.version}"`) return res.status(412).json(problem(412, 'Vazifa boshqa foydalanuvchi tomonidan o‘zgartirilgan'))
  const saved = await tasks.update(task.id, req.body, task.version)
  res.set('ETag', `"v${saved.version}"`).json(saved)
})
```

::: izoh
`if (!ifMatch) return res.status(428)` :: Qaysi versiyani tahrirlaganini aytmagan so‘rov qabul qilinmaydi.
``if (ifMatch !== `"v${task.version}"`) return res.status(412)`` :: Siz ochganingizdan beri boshqa odam o‘zgartirgan. Saqlanmaydi, sayt yangisini ko‘rsatadi.
`tasks.update(task.id, req.body, task.version)` :: Versiya mos — saqlanadi va raqami bittaga oshadi.
:::

**`Cache-Control` qiymatlari:**

- `no-store` — umuman saqlanmasin: shaxsiy ma’lumot, token.
- `no-cache` — saqlansin, lekin har safar tekshirilsin.
- `private` — faqat foydalanuvchining brauzerida.
- `public, max-age=300` — hamma joyda 5 daqiqa: hammaga bir xil ro‘yxat.

Kirgan odamga beriladigan javob hech qachon `public` bo‘lmasin.

## REST resurslarini loyihalash

**Nima bu.** REST — API manzillarini tartibli nomlash uslubi. Manzil **nima** ekanini aytadi (vazifa, loyiha), metod **nima qilishni** (o‘qish, yaratish, o‘chirish). Shunda API’ni ko‘rgan odam qolganini taxmin qila oladi.

| Qoida | Yaxshi | Yomon |
|---|---|---|
| Manzilda ot, ko‘plikda | `/api/tasks`, `/api/tasks/t42` | `/api/getTasks`, `/api/task/42/get` |
| Ichma-ich — ko‘pi bilan ikki qavat | `/api/projects/p1/tasks` | `/api/orgs/o1/projects/p1/tasks/t42/comments/c9` |
| Harakat metodda | `PATCH /api/tasks/t42 { "status": "done" }` | `POST /api/tasks/t42/markDone` |
| O‘zgartirishga o‘xshamaydigan ish — alohida narsa sifatida | `POST /api/exports` | — |
| Kichik harf va chiziqcha | `/api/time-entries` | `/api/TimeEntries` |
| Filtr `?` dan keyin | `/api/tasks?status=todo&assigneeId=u1` | `/api/tasks/todo/u1` |
| Hamma ro‘yxat bir xil ko‘rinishda | Pastdagi misol | Har manzil o‘zicha |

**Ro‘yxatni obyekt ichida qaytaring.** Oddiy massiv qaytarsangiz, keyin “yana bormi?” degan ma’lumotni qo‘shib bo‘lmaydi:

```json
{
  "data": [{ "id": "t42", "title": "Hisobot", "status": "todo" }],
  "page": { "limit": 20, "nextCursor": "eyJjIjoiMjAyNi0xMi0wMVQwOTowMDowMFoiLCJpIjoidDQyIn0", "hasMore": true }
}
```

## Pagination, filtrlash, saralash

**Pagination** — uzun ro‘yxatni bo‘lib berish.

::: sim sahifalash | O‘qib turganingizda yangi yozuv qo‘shilsa, ikkinchi sahifa nima ko‘rsatadi?
:::

**Har ro‘yxatda chegara shart.** Bo‘lmasa, `GET /api/tasks` bir kun 100 000 qator qaytaradi va server ham, baza ham to‘xtab qoladi.

- `limit` ning odatiy qiymati (20) va **eng kattasi** (100) bo‘lsin.
- **Offset** (`?page=3&limit=20`) — sahifa raqami kerak bo‘lgan kichik ro‘yxat va admin jadvallar uchun.
- **Cursor** (`?after=<belgi>&limit=20`) — katta va tez o‘zgaradigan ro‘yxat, “yana yuklash” tugmasi uchun. Belgi — oxirgi elementning vaqti va `id` si, kodlangan holda.
- Saralashda ikkinchi mezon ham bo‘lsin (`id`). Vaqti bir xil ikki vazifaning tartibi har safar almashib qolmasin.

**Filtr va saralash yozilishi:**

```text
GET /api/tasks?status=todo,in_progress&assigneeId=u1&dueBefore=2026-12-31&q=hisobot&sort=-priority,createdAt&limit=20
```

- Bir maydonga bir necha qiymat — vergul bilan: `status=todo,in_progress`.
- `sort` da `-` — kamayish tartibida: `-priority`.
- **Faqat siz ruxsat bergan maydonlar.** Istalgan nomni qabul qilsangiz, `sort=passwordHash` yoki bazaga zararli buyruq kelishi mumkin.

## Versiyalash

API o‘zgaradi, uni ishlatayotgan eski ilovalar esa buzilmasligi kerak.

| Usul | Misol | Yaxshi tomoni | Yomon tomoni |
|---|---|---|---|
| Manzilda | `/api/v1/tasks` | Ko‘rinib turadi, oson | Bitta narsaning ikki manzili bo‘ladi |
| Headerda | `Api-Version: 2026-12-01` | Manzil o‘zgarmaydi | Ko‘rinmaydi, sinash qiyinroq |
| Versiyasiz, faqat qo‘shib borish | Yangi maydon qo‘shiladi, eskisi o‘chirilmaydi | Eng oddiy | Yillar davomida keraksizlari yig‘iladi |

**Tavsiya:** ko‘p o‘zgarish hech kimni buzmaydigan bo‘lsin: yangi ixtiyoriy maydon, yangi manzil. Buzadigani kerak bo‘lsa — `/api/v2` oching, eskisiga `Deprecation` va `Sunset` headerlarini qo‘ying va o‘tish uchun vaqt bering.

**Nima buzadi:** maydonni o‘chirish yoki nomini almashtirish, turini o‘zgartirish (`"high"` → `2`), yangi majburiy maydon, boshqa javob kodi, odatiy saralashni almashtirish.

## Idempotency: `POST` ni xavfsiz qayta yuborish

**Muammo.** “Saqlash” bosildi, server vazifani yaratdi, lekin internet uzilib, javob yetib kelmadi. Ilova qayta yuboradi va **ikkita** vazifa paydo bo‘ladi. To‘lovda bu pulning ikki marta yechilishi.

::: sim idempotentlik | Javob yo‘qolganda: belgisiz va `Idempotency-Key` bilan.
:::

**Yechim.** Ilova har amal uchun takrorlanmas belgi (UUID) yaratadi va qayta yuborganda ham **o‘shani** `Idempotency-Key` headerida beradi. Server belgini va birinchi javobni saqlab qo‘yadi:

| Holat | Server nima qiladi |
|---|---|
| Belgi yangi | Bajaradi, javobni 24 soatga saqlaydi |
| Belgi bor, ma’lumot o‘sha | Bajarmaydi, saqlangan javobni qaytaradi |
| Belgi bor, ma’lumot **boshqa** | `422`: bu belgi boshqa amalniki |
| Belgi bor, birinchisi hali tugamagan | `409`: ozroq kuting |

Belgi foydalanuvchiga bog‘lab saqlanadi, aks holda ikki odamniki to‘qnashadi. Haqiqiy loyihada Redis yoki bazada (3-tom), bu tomda oddiy `Map` da turadi. Stripe va PayPal shunday ishlaydi.

## Xatolar formati: Problem Details (RFC 9457)

Har manzil xatoni o‘zicha qaytarsa (`{ error }`, `{ message }`, `{ errors }`), sayt har biri uchun alohida kod yozadi. **RFC 9457** — xatoning umumiy ko‘rinishi:

```json
{
  "type": "https://taskflow.uz/problems/validation",
  "title": "Validatsiya xatosi",
  "status": 422,
  "detail": "2 ta maydon noto‘g‘ri",
  "instance": "/api/projects/p1/tasks",
  "errors": [
    { "pointer": "/title", "detail": "Sarlavha bo‘sh bo‘lmasligi kerak" },
    { "pointer": "/dueDate", "detail": "Sana o‘tmishda bo‘lmasligi kerak" }
  ],
  "requestId": "req_01JE8Z…"
}
```

- `type` — xato turi: shu xato tushuntirilgan sahifa manzili;
- `title` — turining qisqa nomi;
- `status` — javob kodi;
- `detail` — aynan shu safar nima bo‘lgani;
- `instance` — qaysi manzilda bo‘lgani.
- O‘zingiz ham maydon qo‘shishingiz mumkin: `errors` — qaysi maydon xato, `requestId` — jurnaldan topish uchun raqam.
- **500 xatoda** ichki tafsilot (SQL, fayl yo‘li) chiqmasin: faqat umumiy gap va `requestId`.

## OpenAPI: shartnomani yozib qo‘yish

**Nima bu.** OpenAPI — API’ning mashina o‘qiy oladigan tavsifi: qanday manzillar bor, nima yuboriladi, nima qaytadi. Undan hujjat sahifasi, sayt uchun TypeScript tiplari va soxta server o‘zi yasaladi. Oxirgi versiyasi — 3.2 (2025-yil sentyabr), ko‘p asboblar hali 3.1 bilan ishlaydi.

```yaml
paths:
  /api/tasks/{id}:
    get:
      summary: Vazifani olish
      parameters:
        - { name: id, in: path, required: true, schema: { type: string } }
      responses:
        '200': { description: Vazifa, content: { application/json: { schema: { $ref: '#/components/schemas/Task' } } } }
        '404': { description: Topilmadi, content: { application/problem+json: { schema: { $ref: '#/components/schemas/Problem' } } } }
```

Buni qo‘lda yozmaysiz: NestJS’da koddan o‘zi yasaladi (`@nestjs/swagger`, 7-bob), Express’da Zod sxemalaridan. Sayt esa undan tiplarni oladi (`openapi-typescript`).

## REST, GraphQL va boshqalar

Ilova bilan server gaplashishining bir necha uslubi bor. REST — eng keng tarqalgani va bu kitobda ham shu ishlatiladi. Qolganlarini nomi chiqqanda tanish uchun bilib qo‘ying.

| Usul | Yaxshi tomoni | Qachon |
|---|---|---|
| **REST + OpenAPI** | Oddiy, hamma tilda ishlaydi, javobni saqlash oson | Odatiy tanlov |
| **GraphQL** | Kerakli maydonlarni so‘rov yuborgan o‘zi tanlaydi | Sayt va mobil ilovaga har xil ma’lumot kerak bo‘lsa, murakkabligiga tayyor bo‘lsangiz |
| **tRPC / oRPC** | Server tiplari saytga o‘zi o‘tadi | Bitta jamoa, hammasi TypeScript’da |
| **gRPC** | Juda tez, qat’iy sxema | Serverlar o‘zaro gaplashishi uchun |
| **WebSocket / SSE** | Server o‘zi xabar yuboradi | Chat, bildirishnoma, AI javobi (4-tom) |

::: rare
- **HTTP `QUERY` metodi** — tanali, xavfsiz va idempotent qidiruv so‘rovi; IETF loyihasi, OpenAPI 3.2 qo‘llab-quvvatlaydi. [Draft](https://datatracker.ietf.org/doc/draft-ietf-httpbis-safe-method-w-body/)
- **HATEOAS** — javobda keyingi amallar havolalari; amalda kam ishlatiladi. [Wikipedia](https://en.wikipedia.org/wiki/HATEOAS)
- **`Link` header** bilan pagination (RFC 8288) — GitHub API uslubi. [RFC 8288](https://www.rfc-editor.org/rfc/rfc8288)
- **`RateLimit` / `RateLimit-Policy` header’lari** — standartlashtirilayotgan rate limit ma’lumoti. [Draft](https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/)
- **Content negotiation** (`Accept: text/csv`) — bitta resursning bir nechta formati. [MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Content_negotiation)
:::

## Tipik xatolar

1. **Doim `200`**, ichida `{ success: false }` — sayt ham, kuzatuv ham xatoni ko‘rmaydi.
2. **`GET` bilan o‘zgartirish** — qidiruv roboti ma’lumotni o‘chirib yuboradi.
3. **Chegarasiz ro‘yxat** — bir kun server to‘xtaydi.
4. **Saralashda `id` yo‘q** — elementlar takrorlanadi yoki yo‘qoladi.
5. **Istalgan maydon bo‘yicha saralash** — maxfiy maydonlar oshkor bo‘ladi.
6. **401 va 403 aralash.** Birovning ma’lumotiga 403 — borligini aytib qo‘yadi.
7. **Xato har joyda har xil**, 500 da ichki tafsilot.
8. **Takroriy `POST` dan himoya yo‘q** — ikki marta to‘lov.
9. **Maydon nomini indamay o‘zgartirish** — ilovalar buziladi.
10. **Shaxsiy javobda `public`** — bir odamning ma’lumoti boshqasiga beriladi.

## Xavfsizlik

- **Birovning ma’lumotini ochish (BOLA, API1).** `GET /api/tasks/t42` da `id` ni almashtirib ko‘rish oson. Har so‘rovda bu vazifa so‘ragan odamga tegishlimi, tekshiring (9-bob). `1, 2, 3` o‘rniga UUID yaxshiroq, lekin u tekshiruv o‘rnini bosmaydi.
- **Ortiqcha maydonlar (BOPLA, API3).** Javobda `passwordHash` ketmasin, so‘rovda kelgan `role` yoki `orgId` qabul qilinmasin. Kirish va chiqish uchun alohida sxema yozing (7-bob).
- **Resurslarni tugatish (API4).** Ro‘yxat chegarasi, so‘rov hajmi, kutish vaqti, so‘rovlar soni cheklangan bo‘lsin.
- **Unutilgan manzillar (API9).** Eski `/api/v1` va sinov manzillari himoyasiz qoladi. OpenAPI hujjati hammasini ko‘rsatib turadi.
- **Xato matnlari.** “Email topilmadi” va “parol xato” ni ajratmang: hujumchi qaysi email borligini bilib oladi (8-bob).
- **CORS** — aniq saytlar ro‘yxati, `*` va `credentials` birga emas.

::: new 2025–2026
- **OpenAPI 3.2** (2025-yil sentyabr): bo‘lib-bo‘lib keladigan javoblar va yangi `QUERY` metodini ham tasvirlaydi.
- **`Deprecation` headeri** (RFC 9745, 2025-yil mart): manzil eskirganini standart usulda aytish.
- **`Idempotency-Key`** va **`RateLimit`** headerlari standart bo‘lish yo‘lida.
:::

## Mashqlar

:::: ex oson | Status kodni tanlang
Har holat uchun status kod:

1. vazifa yaratildi
2. `title` bo‘sh
3. token muddati o‘tgan
4. boshqa tashkilotning loyihasi
5. JSON buzilgan
6. `If-Match` eskirgan
7. eksport fonda boshlandi
8. login urinishlari chegaradan oshdi
9. vazifa o‘chirildi
10. hamkor API 30 soniyada javob bermadi
::: ans
1) 201 + `Location`. 2) 422. 3) 401. 4) 404 (mavjudlikni oshkor qilmaslik uchun; ichki ilovalarda 403 ham qabul qilinadi). 5) 400. 6) 412. 7) 202 + status manzili. 8) 429 + `Retry-After`. 9) 204. 10) 504 (gateway timeout) yoki 503.
:::
::::

:::: ex oson | URL’larni tuzating
REST qoidalari bo‘yicha qayta yozing: `GET /api/getAllTasks`, `POST /api/tasks/42/delete`, `GET /api/user/5/tasks/done`, `POST /api/updateTaskStatus`, `GET /api/Tasks?page_size=1000`.
::: ans
`GET /api/tasks`; `DELETE /api/tasks/42`; `GET /api/tasks?assigneeId=5&status=done` (yoki `GET /api/users/5/tasks?status=done`); `PATCH /api/tasks/:id` `{ "status": "…" }`; `GET /api/tasks?limit=100` — kichik harf, bir xil nomlash va maksimal limit (1000 emas).
:::
::::

:::: ex o‘rta | Pagination parametrlari
Ro‘yxat so‘ralganda manzildagi sozlamalarni o‘qiydigan `parsePage(query)` funksiyasini yozing. Natija: `{ limit, offset, sort: [{ field, dir }] }`.

- `limit` — nechta yozuv. Odatda 20, 1 dan 100 gacha: chegaradan chiqsa, chegaraga keltiriladi. Son bo‘lmasa, 20.
- `offset` — nechtasi o‘tkazib yuboriladi. Odatda 0, manfiy bo‘lmaydi.
- `sort` — saralash. Faqat shu maydonlar mumkin: `createdAt`, `priority`, `dueDate`, `title`. Oldida `-` bo‘lsa, kamayish tartibida. Berilmasa — `-createdAt`.
- Ro‘yxatda yo‘q maydon so‘ralsa, jim o‘tkazib yubormang, xato bering.
::: ans
```js
const SORTABLE = new Set(['createdAt', 'priority', 'dueDate', 'title'])
export function parsePage(q) {
  const n = Number.parseInt(q.limit, 10)
  const limit = Number.isNaN(n) ? 20 : Math.min(100, Math.max(1, n))
  const o = Number.parseInt(q.offset, 10)
  const offset = Number.isNaN(o) || o < 0 ? 0 : o
  const sort = String(q.sort || '-createdAt').split(',').filter(Boolean).map(s => {
    const field = s.replace(/^-/, '')
    if (!SORTABLE.has(field)) throw Object.assign(new Error(`Saralab bo‘lmaydi: ${field}`), { status: 400 })
    return { field, dir: s.startsWith('-') ? 'desc' : 'asc' }
  })
  return { limit, offset, sort }
}
```
Allowlist — injeksiyadan va maxfiy maydonlar bo‘yicha saralashdan himoya.
:::
::::

:::: ex qiyin | Cursor pagination
Ro‘yxatni sahifalab beradigan `paginate(items, { after, limit })` funksiyasini yozing. Keyingi sahifa “oxirgi ko‘rganimdan keyingisi” deb so‘raladi — bu belgi **cursor** deyiladi.

- `items` allaqachon saralangan: `createdAt` (ISO satr) bo‘yicha **kamayish**, teng bo‘lsa `id` bo‘yicha kamayish.
- `after` — oldingi sahifa qaytargan cursor: base64url ko‘rinishidagi JSON `{ c, i }` (vaqt va id).
- Natija: `{ data, nextCursor, hasMore }`.
- Cursor buzilgan bo‘lsa — `status: 400` xato.
::: ans
```js
const enc = o => btoa(JSON.stringify(o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const dec = s => JSON.parse(atob(s.replace(/-/g, '+').replace(/_/g, '/')))
export function paginate(items, { after, limit = 20 } = {}) {
  let start = 0
  if (after) {
    let cur
    try { cur = dec(after) } catch { throw Object.assign(new Error('Cursor buzilgan'), { status: 400 }) }
    start = items.findIndex(t => t.createdAt < cur.c || (t.createdAt === cur.c && t.id < cur.i))
    if (start === -1) start = items.length
  }
  const page = items.slice(start, start + limit + 1)
  const hasMore = page.length > limit
  const data = page.slice(0, limit)
  const last = data.at(-1)
  return { data, hasMore, nextCursor: hasMore ? enc({ c: last.createdAt, i: last.id }) : null }
}
```
`limit + 1` ta olish — `hasMore` ni alohida `COUNT` siz bilish usuli. SQL’da: `WHERE (created_at, id) < ($1, $2) ORDER BY created_at DESC, id DESC LIMIT $3` (3-tom).
:::
::::

:::: ex o‘rta | Problem Details
Express uchun `problem(status, title, extras)` yordamchisi va oxirgi xato middleware’ini yozing: `err.status` bo‘lsa — shu kod va `err.message` (`detail`), aks holda 500 va umumiy matn (ichki xabar chiqmasin). Javob `application/problem+json`, `instance` — so‘rov yo‘li.
::: ans
```js
export const problem = (status, title, extras = {}) => ({ type: 'about:blank', title, status, ...extras })

export function errorHandler(err, req, res, next) {
  const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 600 ? err.status : 500
  const body = status >= 500
    ? problem(500, 'Ichki xato', { instance: req.path })
    : problem(status, err.title ?? err.message, { detail: err.message, instance: req.path, ...(err.errors ? { errors: err.errors } : {}) })
  if (status >= 500) console.error(err)
  res.status(status).type('application/problem+json').json(body)
}
```
:::
::::

:::: ex o‘rta | ETag va 304
`GET /api/tasks/:id` handler’ini yozing: `ETag: "v<version>"` qaytarsin; `If-None-Match` mos kelsa — tanasiz `304`. Sandbox’da `tasks` massivi va `express` tayyor.
::: ans
```js
app.get('/api/tasks/:id', (req, res) => {
  const task = tasks.find(t => t.id === req.params.id)
  if (!task) return res.status(404).json({ title: 'Topilmadi', status: 404 })
  const etag = `"v${task.version}"`
  res.set('ETag', etag).set('Cache-Control', 'private, no-cache')
  if (req.get('If-None-Match') === etag) return res.status(304).end()
  res.json(task)
})
```
:::
::::

:::: ex qiyin | If-Match bilan optimistic locking
`PATCH /api/tasks/:id`: `If-Match` yo‘q — `428`; eskirgan — `412`; mos kelsa — maydonlarni qo‘llab `version` ni oshirsin, yangi `ETag` bilan `200`. Faqat `title`, `status`, `priority` o‘zgartirilishi mumkin (boshqa maydonlar e’tiborsiz qoladi).
::: ans
```js
const EDITABLE = ['title', 'status', 'priority']
app.patch('/api/tasks/:id', (req, res) => {
  const task = tasks.find(t => t.id === req.params.id)
  if (!task) return res.status(404).json({ title: 'Topilmadi', status: 404 })
  const ifMatch = req.get('If-Match')
  if (!ifMatch) return res.status(428).json({ title: 'If-Match majburiy', status: 428 })
  if (ifMatch !== `"v${task.version}"`) return res.status(412).json({ title: 'Versiya eskirgan', status: 412 })
  for (const k of EDITABLE) if (k in (req.body ?? {})) task[k] = req.body[k]
  task.version++
  res.set('ETag', `"v${task.version}"`).json(task)
})
```
Allowlist — mass assignment’dan himoya (`version`, `projectId` ni mijoz o‘zgartira olmaydi).
:::
::::

:::: ex qiyin | Idempotency-Key middleware
`idempotency()` middleware’ini yozing: `POST` so‘rovda `Idempotency-Key` bo‘lsa, birinchi javob (status + tana) saqlansin va xuddi shu kalit + tana bilan kelgan takroriy so‘rovga saqlangan javob qaytsin (handler qayta chaqirilmasin); kalit bir xil, tana boshqa bo‘lsa — `422`. Kalit bo‘lmasa — oddiy ishlov.
::: ans
```js
export function idempotency(store = new Map()) {
  return (req, res, next) => {
    const key = req.get('Idempotency-Key')
    if (req.method !== 'POST' || !key) return next()
    const fingerprint = JSON.stringify(req.body ?? null)
    const saved = store.get(key)
    if (saved) {
      if (saved.fingerprint !== fingerprint) return res.status(422).json({ title: 'Kalit boshqa so‘rov uchun ishlatilgan', status: 422 })
      return res.status(saved.status).set('Idempotent-Replayed', 'true').json(saved.body)
    }
    const json = res.json.bind(res)
    res.json = body => { store.set(key, { fingerprint, status: res.statusCode, body }); return json(body) }
    next()
  }
}
```
Production’da kalit foydalanuvchi ID’si bilan birlashtiriladi, Redis’da muddat (TTL) bilan saqlanadi va “bajarilmoqda” holati ham yoziladi (parallel takror uchun `409`).
:::
::::

:::: ex o‘rta | Versiyalash qarori
Mobil ilova versiyalari 6 oy yangilanmay ishlaydi. `Task.priority` ni `"low" | "medium" | "high"` dan `1 | 2 | 3` ga o‘zgartirish kerak. Qanday qilasiz?
::: ans
Bu buzadigan o‘zgarish. Variantlar: 1) maydonni o‘zgartirmay, yangi `priorityLevel: 1|2|3` qo‘shish va eski maydonni ham to‘ldirib turish; eskisini `Deprecation` bilan belgilash va 6+ oydan keyin olib tashlash. 2) `/api/v2/tasks` da yangi shakl, `/api/v1` uchun `Sunset` sanasi. Eski mobil versiyalar uzoq yashashi tufayli 1-variant arzonroq va xavfsizroq. Hech qanday holatda eski maydon turini “jimgina” almashtirmang.
:::
::::

:::: ex o‘rta | REST yoki GraphQL
TaskFlow’ning web va mobil ilovalari bor; mobil kanban ekrani uchun bir so‘rovda loyiha, ustunlar, vazifalar, ularning ijrochilari va izohlar soni kerak. Jamoa 3 kishi, hammasi TypeScript. REST’da qolasizmi yoki GraphQL’ga o‘tasizmi? Asoslang.
::: ans
Kichik jamoa va bitta asosiy mijoz turi uchun REST + OpenAPI yetarli: maxsus “ko‘rinish” endpoint’i (`GET /api/projects/p1/board`) kerakli ma’lumotni bitta javobda beradi, HTTP keshi va mavjud vositalar ishlaydi. GraphQL qo‘shimcha murakkablik olib keladi: kesh, N+1 (DataLoader), so‘rov murakkabligini cheklash, maydon darajasidagi ruxsatlar. Agar mijozlar soni va turlari ko‘paysa (ommaviy API, turli hamkor ilovalar), GraphQL’ni qayta ko‘rib chiqish mumkin.
:::
::::

:::: ex oson | Kesh sarlavhalari
Har javob uchun `Cache-Control`:

1. foydalanuvchining vazifalar ro‘yxati
2. ommaviy narxlar sahifasi API’si (soatda bir yangilanadi)
3. login javobi (token bilan)
4. ETag bilan tekshiriladigan vazifa
::: ans
1) `private, no-cache` (yoki `no-store`, ma’lumot sezgir bo‘lsa). 2) `public, max-age=300, stale-while-revalidate=3600`. 3) `no-store`. 4) `private, no-cache` + `ETag`.
:::
::::

::: q
1. Safe va idempotent metodlar farqi; nega `POST` ni avtomatik qayta yuborib bo‘lmaydi?
   = **Safe** — holatni o‘zgartirmaydi: `GET`, `HEAD`, `OPTIONS`. **Idempotent** — bir marta ham, besh marta ham bajarilsa natija bir xil: `PUT`, `DELETE` va barcha safe metodlar. `POST` idempotent emas: javob yo‘lda yo‘qolib, mijoz qayta yuborsa, ikkita buyurtma yaraladi. Uni xavfsiz takrorlash uchun `Idempotency-Key` kerak. [Simulyatsiya](#lab-idempotentlik)
2. 400, 401, 403, 404, 409, 412, 422 qachon qaytariladi?
   = - **400** — so‘rovning o‘zi buzilgan (JSON o‘qilmaydi).
   - **401** — kimligi noma’lum, kirish kerak; **403** — kimligi ma’lum, lekin mumkin emas.
   - **404** — yo‘q yoki ko‘rishga haqqi yo‘q.
   - **409** — joriy holatga zid (nom band, parallel takror).
   - **412** — `If-Match` dagi versiya eskirgan.
   - **422** — format to‘g‘ri, qiymatlar qoidaga mos emas.
3. ETag o‘qishda va yozishda qanday ishlatiladi?
   = O‘qishda: server `ETag: "v7"` beradi, mijoz keyingi safar `If-None-Match: "v7"` yuboradi; o‘zgarmagan bo‘lsa `304` — tana qayta uzatilmaydi. Yozishda: mijoz `If-Match: "v7"` yuboradi; boshqa kishi oraliqda o‘zgartirgan bo‘lsa `412` — uning ishini bilmasdan bosib ketmaysiz (optimistic locking).
4. Offset va cursor pagination’ning kuchli va zaif tomonlari.
   = **Offset** (`?page=5`) — sodda, istalgan sahifaga o‘tish va “jami” oson; lekin chuqur sahifa sekin (baza oldingi qatorlarni ham o‘qiydi) va oraliqda yozuv qo‘shilsa qatorlar takrorlanadi yoki tushib qoladi. **Cursor** — oxirgi elementdan davom etadi: doim tez va barqaror, cheksiz lenta uchun yaxshi; lekin “37-sahifaga o‘t” yo‘q va cursor saralashga bog‘langan.
5. Nega saralash barqaror bo‘lishi kerak?
   = `ORDER BY created_at` da bir xil vaqtli qatorlar tartibi kafolatlanmagan: ikki so‘rovda turlicha chiqib, sahifalar orasida qator takrorlanadi yoki yo‘qoladi. Yechim — oxiriga noyob ustun qo‘shish: `ORDER BY created_at DESC, id DESC`. Cursor ham shu ikki qiymatni saqlaydi.
6. Qaysi o‘zgarishlar API’ni buzadi va ularni qanday chiqarish kerak?
   = Maydonni o‘chirish yoki nomini o‘zgartirish, turini o‘zgartirish, yangi **majburiy** kirish maydoni, status kod yoki standart saralashni o‘zgartirish. Buzmaydigan yo‘l — qo‘shish: yangi ixtiyoriy maydon, yangi endpoint. Buzish shart bo‘lsa: yangi versiya (`/v2`), eskisiga `Deprecation` va `Sunset` header’lari, muddat va kim hali ishlatayotganini loglardan kuzatish.
7. `Idempotency-Key` qanday ishlaydi; kalit bir xil, tana boshqa bo‘lsa nima qilinadi?
   = Mijoz har amal uchun noyob kalit yaratadi va takrorlaganda **o‘shani** yuboradi. Server birinchi marta bajarib, javobni kalit bilan saqlaydi (masalan, 24 soat); takrorda amalni bajarmasdan saqlangan javobni qaytaradi. Kalit bir xil, tana boshqa bo‘lsa — `422`: bu xato, chunki kalit boshqa amal uchun ishlatilgan. Birinchisi hali tugamagan bo‘lsa — `409`.
8. RFC 9457 xato formatining maydonlari va 500 xatoda nimani ko‘rsatmaslik kerak?
   = `type` (xato turi URI’si), `title` (tur uchun qisqa matn), `status`, `detail` (shu holat izohi), `instance` (qaysi so‘rov) va qo‘shimchalar — `errors`, `requestId`. 500 xatoda stack trace, SQL matni, fayl yo‘li va kutubxona versiyasi chiqmasin: umumiy matn va `requestId` yetarli, tafsilotni shu ID bilan logdan topasiz.
:::

::: src
- [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110)
- [RFC 9111: HTTP Caching](https://www.rfc-editor.org/rfc/rfc9111)
- [RFC 9457: Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457)
- [RFC 7396: JSON Merge Patch](https://www.rfc-editor.org/rfc/rfc7396)
- [RFC 9745: The Deprecation HTTP Response Header Field](https://www.rfc-editor.org/rfc/rfc9745)
- [IETF draft: The Idempotency-Key HTTP Header Field](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/)
- [OpenAPI Specification v3.2.0](https://spec.openapis.org/oas/v3.2)
- [MDN: HTTP response status codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status)
- [MDN: HTTP conditional requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Conditional_requests)
- [Stripe: Idempotent requests](https://docs.stripe.com/api/idempotent_requests)
- [Microsoft REST API Guidelines](https://github.com/microsoft/api-guidelines)
- [OWASP API Security Top 10 (2023)](https://owasp.org/API-Security/editions/2023/en/0x11-t10/)
:::
