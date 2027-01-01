---
num: 0
title: 2-tom haqida: backend’ni qanday o‘rganamiz
short: Kirish
en: How this volume works
zone: blue
zonename: Kirish
roadmap: 4–8 va 12–14-haftalar
time: 30 daqiqa
versions: Node.js 26 LTS · Express 5 · NestJS 12 · TypeScript 6
lead: 1-tomda siz API’dan ma’lumot **oladigan** tomonda edingiz. Bu tomda o‘sha API’ni **o‘zingiz yozasiz**: Node.js qanday ishlashi, manzillar va javoblarni loyihalash, Express va NestJS, saytga kirish, ruxsatlar, xavfsizlik va testlar. Ishda kerak bo‘ladigan har funksiya to‘liq tushuntiriladi, kam ishlatiladigani uchun havola beriladi.
---

::: oddiy telefon / Ilova / so‘raydi | server / Siz yozgan API / qaror qiladi | hdd / Baza / saqlaydi
Restoranning zali chiroyli bo‘lishi mumkin, lekin ovqatni oshxona pishiradi. Shu paytgacha zalni yasadingiz. Endi oshxonaga kirasiz: buyurtmani qabul qilish, tekshirish, tayyorlash va to‘g‘ri stolga berish. Mehmon oshxonani ko‘rmaydi, lekin ovqat kechiksa, darrov sezadi.
- Backend nima ish qilishini aytasiz
- Bu tomning tartibini bilasiz
- Ish muhitini tayyorlaysiz
:::

## Bu tom nimani beradi

**Backend** — foydalanuvchi ko‘rmaydigan tomon: serverda ishlaydigan dastur. U so‘rovni qabul qiladi, kim yuborganini va ruxsatini tekshiradi, bazadan ma’lumot oladi va javob qaytaradi.

Bu tom reja bo‘yicha 4–8 va 12–14-haftalarga to‘g‘ri keladi. Ma’lumotlar bazasi ataylab **3-tomga** qoldirilgan: bu yerda ma’lumot xotirada saqlanadi, keyin bitta faylni almashtirib haqiqiy bazaga o‘tasiz.

Tom oxirida quyidagilarni qila olasiz:

- Qaysi kod serverni to‘xtatib qo‘yishini bilish va undan qochish.
- So‘rovga to‘g‘ri javob kodi qaytarish: 200, 201, 404, 422 va boshqalar.
- API manzillarini loyihalash: sahifalash, filtr, saralash, xatolar ko‘rinishi.
- Express va NestJS’da ma’lumotni tekshiradigan, xatolarni to‘g‘ri qaytaradigan, hujjati bor API yozish.
- Parolni xavfsiz saqlash, kirish va chiqish, rol va tashkilot bo‘yicha ruxsatlar.
- API’ni eng ko‘p uchraydigan o‘nta hujumga tekshirish.
- Kodni qatlamlarga bo‘lish va xizmat uzilib qolganda ham ishlaydigan qilish.
- Testlar yozish.

## Loyiha: TaskFlow API

1-tomdagi sayt vazifalarni `/api/tasks` dan olgan edi va `409` (boshqa odam o‘zgartirgan), `422` (ma’lumot noto‘g‘ri), `401` (kirilmagan) javoblarini ko‘rgandi. Endi shu API’ni server tomonda quramiz. Hamma misol shu ma’lumotlar bilan:

| Resurs | Maydonlar | Qaysi bobda chuqurlashadi |
|---|---|---|
| `users` | `id`, `email`, `name`, `passwordHash`, `role` | 8 — parol va token’lar |
| `organizations` | `id`, `name`, a’zolar va ularning rollari | 9 — tenant ajratish |
| `projects` | `id`, `orgId`, `name`, `ownerId` | 3 — resurs dizayni, 9 — ruxsatlar |
| `tasks` | `id`, `projectId`, `title`, `status`, `priority`, `assigneeId`, `dueDate`, `version` | 3–7 — CRUD, pagination, validatsiya, optimistic locking |
| `comments` | `id`, `taskId`, `authorId`, `body` | 10 — XSS va mass assignment |

O‘quv rejasidagi yakuniy loyihaning (26–32-haftalar) server qismi 5–9-boblarga tayanadi.

## Har mavzu bitta tartibda

**Nima bu** va nega kerak, **qachon ishlatiladi**, **qanday ishlaydi** (simulyatsiya bilan), **kartalar**, **tipik xatolar**, **xavfsizlik**, **mashqlar**. Karta — bitta funksiya haqida hammasi: nima qiladi, nima qaytaradi, misol, qachon kerak va qayerda xato qilinadi. Masalan:

::: api res.status(code).json(body) ¦ Express
Foydalanuvchiga javob yuboradi: javob kodi (`201`) va ma’lumot (JSON). Obyektni matnga aylantirish va “bu JSON” degan headerni qo‘yish ishini o‘zi bajaradi.

**Qaytaradi:** `res` ning o‘zini, shuning uchun `status()` dan keyin nuqta qo‘yib davom ettiriladi. `json()` dan keyin javob ketib bo‘lgan bo‘ladi.

```js
app.post('/api/tasks', (req, res) => {
  const task = tasks.create(req.body)
  res.status(201).json(task)          // 201 Created + JSON tana
})
```

**Qachon:** JSON qaytaradigan deyarli har manzilda. **Qachon emas:** fayl yuborishda — `res.sendFile()`.

**Tipik xato:** bitta so‘rovga ikki marta javob berish, odatda `return` unutilgani uchun: `ERR_HTTP_HEADERS_SENT`.
:::

## Mashqlar bu tomda qanday ishlaydi

Mashqlar shu sahifaning o‘zida tekshiriladi. Server kodi odatda brauzerda ishlamaydi, shuning uchun bir nechta narsaning o‘quv nusxasi qo‘shilgan:

- **Express** — manzillar, middleware va xatolarni ushlash ishlaydi. Haqiqiy tarmoq yo‘q: so‘rov `request(app).get('/api/tasks')` bilan yuboriladi (haqiqiy loyihada buni `supertest` kutubxonasi qiladi). Javobda `status`, `body`, `headers` bor.
- **Node.js’ning ayrim qismlari** — `process.env`, `EventEmitter`, `setImmediate`. Fayl tizimi va haqiqiy tarmoq yo‘q, ular kerak bo‘lgan mashqlar savol ko‘rinishida.
- **NestJS** — modullar, guard, pipe, interceptor va testlar ishlaydi, xato matnlari ham asl nusxadagidek. So‘rov `call(app, 'GET /tasks', { headers })` bilan yuboriladi.
- **“Natijani toping” mashqlari** — javobingiz haqiqiy Node.js 26 bergan natija bilan solishtiriladi.

Matndagi Express misollarida **▶ Sinab ko‘rish** tugmasi bor. Kattaroq narsani [Konsol](#konsol) da yozing: Express va NestJS namunalari tayyor.

::: tip O‘z kompyuteringizda ham yozing
Brauzerdagi mashq g‘oyani tez sinash uchun. Haqiqiy loyihani ham birga yuritib boring: Node.js 26, `pnpm` va so‘rov yuborish uchun [Bruno](https://www.usebruno.com/) yoki VS Code’dagi REST Client.
:::

## Ish muhiti

Mashqlarni shu sahifaning o‘zida bajarsa bo‘ladi. O‘z kompyuteringizda ham ishlamoqchi bo‘lsangiz, quyidagilarni o‘rnating.

| Nima | Versiya | Nima uchun |
|---|---|---|
| Node.js | 26 LTS (yoki 24 LTS) | Server kodini ishga tushiradi |
| Paket menejer | pnpm 12 | Kutubxonalarni o‘rnatadi |
| TypeScript | 6.0 (Nest 12 shuni o‘rnatadi) | Kod xatolarini oldindan ko‘rsatadi |
| NestJS CLI | 12 | Yangi loyiha va fayllar yaratadi: `nest new` |
| So‘rov yuboradigan dastur | Bruno, REST Client yoki `curl` | API’ni qo‘lda tekshirish |
| Docker | — | 3-tomda kerak bo‘ladi |

Kompyuterda bir necha Node.js versiyasini saqlash uchun [fnm](https://github.com/Schniz/fnm) yoki [nvm](https://github.com/nvm-sh/nvm) qulay. Loyihadagi `.node-version` faylida kerakli versiya yoziladi va jamoada hamma bir xilida ishlaydi.

## Bob va hafta xaritasi

Hafta — bobning 32 haftalik umumiy rejadagi o‘rni. Vaqtingiz kam bo‘lsa, shoshilmang: tartib o‘sha, faqat muddat uzayadi. Oxirgi ustun bobdan keyin TaskFlow’da nima paydo bo‘lishini ko‘rsatadi.

| Bob | Hafta | Yakuniy loyihada nima uchun |
|---|---|---|
| 1–2 · Node.js | 4-hafta | Fayl yuklash, serverni toza to‘xtatish |
| 3 · HTTP va REST | 5-hafta | Manzillar, sahifalash, xatolar |
| 4 · Express | 5-hafta | So‘rov qanday bosqichlardan o‘tishini tushunish |
| 5–6 · NestJS | 6–7-haftalar | Loyihaning asosi |
| 7 · API muhandisligi | 7–8-haftalar | Ma’lumotni tekshirish, hujjat, jurnal |
| 8–9 · Kirish va ruxsatlar | 12–13-haftalar | Login, rollar, tashkilotlar |
| 10 · Xavfsizlik | 13-hafta | Hujumlarga tekshirish |
| 11 · Arxitektura | 14-hafta | Kodni bo‘lish, ishonchlilik |
| 12 · Testlash | 8- va 31-haftalar | Testlar |


::: src
- [Node.js: Releases](https://nodejs.org/en/about/previous-releases)
- [Express: Getting started](https://expressjs.com/en/starter/installing.html)
- [NestJS: Documentation](https://docs.nestjs.com/)
- [OWASP API Security Top 10 (2023)](https://owasp.org/API-Security/editions/2023/en/0x11-t10/)
:::
