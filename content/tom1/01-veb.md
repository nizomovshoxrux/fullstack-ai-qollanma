---
num: 1
title: Veb asoslari: brauzer, HTTP va rendering
short: Veb asoslari
en: How the web actually works
zone: blue
zonename: Poydevor
roadmap: 1-hafta · System Design: client-server
time: 5–6 soat
lead: Vue va Nuxt’dagi ko‘p muammolarning ildizi frameworkda emas, platformada: CORS xatosi, eskirgan kesh, sekin LCP, ishlamayotgan cookie. Bu bob ana shu platformani — brauzer va HTTP qanday ishlashini — tushuntiradi.
---

::: oddiy telefon / Brauzer / so‘raydi | globus / DNS / manzilni topadi | server / Server / javob beradi | xotira / Kesh / eslab qoladi
Kutubxonaga borib kitob so‘raysiz. Kutubxonachi avval katalogdan javonini topadi, keyin olib keladi. Ertasi kuni o‘sha kitob kerak bo‘lsa, uyingizda turgan nusxasini ochasiz. Brauzer ham shunday: so‘raydi, kutadi, oladi va yaqinda saqlab qo‘yadi. Ko‘p “g‘alati” xatolar shu yo‘lning biror joyida.
- Manzil yozilgandan sahifa chiqquncha nima bo‘lishini aytasiz
- CORS va kesh xatosini tuzatasiz
- Sahifa nega sekinligini o‘lchaysiz
:::

## URL kiritilgandan sahifa chizilguncha

**Nima bu.** Manzil yozib Enter bosganingizdan sahifa chiqquncha ikki katta ish bo‘ladi. Birinchisi — **tarmoq**: sahifa fayllari serverdan olib kelinadi. Ikkinchisi — **rendering**: kelgan fayllar ekranda rasmga aylantiriladi.

**Nega bilish kerak.** Sayt sekin ochilsa, sababi shu ikki ishning biror bosqichida bo‘ladi. Bosqichlarni bilsangiz, qayerdan qidirishni ham bilasiz.

::: sim url-sahifa | Tarmoq qismi. Birinchi kirish, qayta kirish va CDN — uch ssenariyni solishtiring.
:::

::: sim render-quvur | Rendering qismi. Keyin `width`, `color` va `transform` o‘zgarganda zanjir qayerdan boshlanishini solishtiring.
:::

| Bosqich | Nima bo‘ladi | Siz nima qila olasiz |
|---|---|---|
| DNS | Sayt nomi IP manzilga aylanadi | Boshqa domenlardan kam foydalanish; `<link rel="dns-prefetch">` — manzilni oldindan so‘rab qo‘yish |
| TCP + TLS | Server bilan ulanish ochiladi va shifrlanadi | `<link rel="preconnect">` — muhim domenga (API, shrift) oldindan ulanib qo‘yish |
| HTTP | So‘rov ketadi, javob keladi | Fayllarni kichraytirish va qayta yuklanmaydigan qilish (kesh) |
| HTML o‘qiladi | Undan DOM — elementlar daraxti tuziladi | HTML’ni serverda tayyorlab yuborish (SSR) |
| CSS o‘qiladi | Har elementning uslubi hisoblanadi | Ishlatilmaydigan CSS’ni olib tashlash |
| Chizish | O‘lcham va joy hisoblanadi, ekranga bo‘yaladi | Rasmga joy ajratish, og‘ir animatsiyalardan qochish |

::: why Nega bu muhim
Vue bilan yozilgan oddiy ilova (SPA) avval bo‘sh sahifa oladi, keyin JavaScript’ni yuklaydi, keyin ma’lumot uchun yana serverga so‘rov yuboradi. Ya’ni foydalanuvchi bu yo‘lni ikki marta kutadi. Nuxt sahifani serverda tayyorlab yuboradi (SSR) va ikkinchi kutishni yo‘qotadi — 6-bobda batafsil.
:::

::: sim dns | DNS so‘rovini daraxt bo‘ylab kuzating; “Server ko‘chdi” ssenariysi — TTL tuzog‘i.
:::

## HTTP: so‘rov va javob anatomiyasi

**Nima bu.** HTTP — brauzer va server gaplashadigan til. Brauzer **so‘rov** yuboradi, server **javob** qaytaradi. So‘rovda to‘rt narsa bo‘ladi: **metod** (nima qilmoqchiman), **yo‘l** (nima ustida), **sarlavhalar** (qo‘shimcha ma’lumot, inglizcha header) va ba’zan **tana** (yuboriladigan ma’lumot). Javobda **status kodi** (natija qanday bo‘ldi), sarlavhalar va tana bo‘ladi.

Quyida yangi vazifa yaratish so‘rovi va unga kelgan javob:

```http
POST /api/tasks HTTP/1.1
Host: app.uz
Content-Type: application/json
Cookie: session=Fe26.2**...
Accept: application/json

{"title":"Login sahifasi","projectId":"p_12","priority":1}

HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8
Location: /api/tasks/t_981
Cache-Control: no-store

{"data":{"id":"t_981","title":"Login sahifasi","status":"todo"}}
```

::: izoh Bu xabarda nima yozilgan
`POST /api/tasks HTTP/1.1` :: Metod — `POST` (yaratish), yo‘l — `/api/tasks`.
`Host: app.uz` :: Qaysi saytga. Bitta serverda bir nechta sayt bo‘lishi mumkin.
`Content-Type: application/json` :: Yuborilayotgan ma’lumot JSON ko‘rinishida.
`Cookie: session=…` :: Foydalanuvchi kim ekanini bildiradigan belgi. Brauzer uni o‘zi qo‘shadi.
`{"title":"Login sahifasi"…` :: Tana: yangi vazifaning nomi, loyihasi va muhimligi.
`201 Created` :: Javob kodi: “yaratildi”.
`Location: /api/tasks/t_981` :: Yangi vazifaning manzili.
`Cache-Control: no-store` :: Bu javobni saqlab qo‘yma.
:::

### Metodlar

**Metod nima.** So‘rovning maqsadini bildiradigan so‘z: o‘qish, yaratish, o‘zgartirish, o‘chirish. Jadvaldagi ikki xususiyat muhim:

- **Safe** (xavfsiz) — serverda hech narsani o‘zgartirmaydi, faqat o‘qiydi.
- **Idempotent** — bir xil so‘rovni ikki marta yuborsangiz ham natija bir marta yuborgandek. Internet uzilib, javob kelmay qolsa, bunday so‘rovni bemalol qayta yuborish mumkin. `POST` ni esa yo‘q: ikkita vazifa yaratilib qolishi mumkin.

| Metod | Vazifasi | Safe | Idempotent | Tana |
|---|---|---|---|---|
| `GET` | Resursni o‘qish | ✓ | ✓ | yo‘q |
| `POST` | Yaratish yoki amal bajarish | ✗ | ✗ | bor |
| `PUT` | Resursni to‘liq almashtirish | ✗ | ✓ | bor |
| `PATCH` | Qisman yangilash | ✗ | odatda ✗ | bor |
| `DELETE` | O‘chirish | ✗ | ✓ | odatda yo‘q |
| `HEAD` | Faqat headerlar (fayl hajmini bilish) | ✓ | ✓ | yo‘q |
| `OPTIONS` | Imkoniyatlar; CORS preflight | ✓ | ✓ | yo‘q |

### Status kodlar: eng ko‘p uchraydiganlari

Javobning birinchi raqami umumiy natijani aytadi: `2xx` — bajarildi, `3xx` — boshqa joyga qarang, `4xx` — so‘rovda xato, `5xx` — serverda xato.

| Kod | Ma’nosi | Frontendda nima qilinadi |
|---|---|---|
| `200 OK` | Bajarildi | Ma’lumotni ko‘rsatish |
| `201 Created` | Yaratildi | Ro‘yxatni yangilash yoki yangi elementni ochish |
| `204 No Content` | Bajarildi, javobda ma’lumot yo‘q | `response.json()` chaqirmaslik: o‘qiydigan narsa yo‘q, xato beradi |
| `301 / 308` | Sahifa butunlay boshqa manzilga ko‘chgan | Brauzer o‘zi o‘tadi. 308 da so‘rov metodi saqlanadi |
| `302 / 307` | Vaqtincha boshqa manzilda | Brauzer o‘zi o‘tadi. 307 da metod va tana saqlanadi |
| `304 Not Modified` | Sizdagi nusxa eskirmagan | Hech narsa: brauzer saqlangan nusxani ishlatadi |
| `400 Bad Request` | So‘rov noto‘g‘ri yozilgan | Xatoni ko‘rsatish |
| `401 Unauthorized` | Kim ekaningiz noma’lum: kirilmagan yoki muddati tugagan | Tokenni yangilash yoki kirish sahifasini ochish |
| `403 Forbidden` | Kim ekaningiz ma’lum, lekin ruxsatingiz yo‘q | “Ruxsat yo‘q” deb yozish. Qayta kirish yordam bermaydi |
| `404 Not Found` | Bunday narsa yo‘q | “Topilmadi” sahifasi |
| `409 Conflict` | To‘qnashuv: kimdir sizdan oldin o‘zgartirib qo‘ygan | Sahifani yangilashni taklif qilish |
| `422 Unprocessable Content` | Maydonlar noto‘g‘ri to‘ldirilgan | Har maydon ostida xatosini ko‘rsatish |
| `429 Too Many Requests` | Juda ko‘p so‘rov yuborildi | `Retry-After` da aytilgan vaqtcha kutish |
| `500 / 502 / 503 / 504` | Serverda xato | “Keyinroq urinib ko‘ring”. Faqat idempotent so‘rovlarni o‘zi qayta yuborish mumkin |

::: warn 401 va 403 ni adashtirmang
401 — “siz kimsiz?”: foydalanuvchi kirishi kerak. 403 — “kimligingizni bilamiz, lekin bunga ruxsatingiz yo‘q”. 403 kelganda kirish sahifasini ochish xato: odam qayta kiradi va yana o‘sha 403 ni oladi.
:::

### Eng muhim sarlavhalar (header)

Sarlavha — so‘rov yoki javobga qo‘shiladigan qo‘shimcha ma’lumot: `nomi: qiymati`. DevTools’ning Network bo‘limida hammasini ko‘rish mumkin.

| Sarlavha | Kim yuboradi | Vazifasi |
|---|---|---|
| `Content-Type` | ikkalasi | Tanadagi ma’lumot qanday ko‘rinishda: `application/json` — JSON, `multipart/form-data` — fayl bilan forma |
| `Accept` | brauzer | Qaysi ko‘rinishdagi javobni kutayotgani |
| `Authorization` | brauzer | Foydalanuvchini tanitadigan token: `Bearer <token>` |
| `Cookie` / `Set-Cookie` | brauzer / server | Brauzerda saqlanadigan kichik ma’lumot: server yozadi, brauzer har so‘rovda qaytaradi |
| `Cache-Control` | ikkalasi | Javobni qancha vaqt saqlab turish mumkin |
| `ETag` / `If-None-Match` | server / brauzer | Fayl versiyasining belgisi: “o‘zgardimi?” deb so‘rash uchun |
| `Location` | server | Yangi yaratilgan narsaning yoki ko‘chgan sahifaning manzili |
| `Origin` | brauzer | So‘rov qaysi saytdan yuborilgani |
| `Retry-After` | server | 429 yoki 503 dan keyin necha soniya kutish kerakligi |
| `Content-Security-Policy` | server | Sahifada qaysi skriptlar ishlashi mumkinligi (9-bob) |

### HTTP/1.1, HTTP/2, HTTP/3

HTTP’ning uch versiyasida so‘rov va javob ko‘rinishi bir xil, farqi — fayllar tarmoqdan qanday uzatilishida:

| | HTTP/1.1 | HTTP/2 | HTTP/3 |
|---|---|---|---|
| Nima ustida ishlaydi | TCP | TCP | QUIC (UDP ustida) |
| Bitta ulanishda | Bir vaqtda bitta fayl, qolganlari kutadi | Ko‘p fayl birga keladi | Ko‘p fayl birga, paket yo‘qolsa faqat bittasi kutadi |
| Amalda | Fayllarni bittaga birlashtirish foydali edi | Ko‘p kichik fayl muammo emas | Mobil internetda tezroq |

::: tip Sizdan nima talab qilinadi
Versiyani server yoki CDN tanlaydi, kodda hech narsa yozilmaydi. HTTP/2 dan boshlab JavaScript’ni sahifalar bo‘yicha bo‘laklarga ajratish mumkin. Faqat juda mayda bo‘laklarga ajratmang: biri kelgandan keyin ikkinchisi so‘ralsa, umumiy vaqt cho‘ziladi.
:::

## Keshlash: tezlikning eng arzon manbai

**Nima bu.** Kesh — yuklangan faylning saqlab qo‘yilgan nusxasi. Keyingi safar internetdan emas, shu nusxadan olinadi.

**Qanday ishlaydi.** Server javob bilan birga ikki narsani aytishi mumkin: nusxa necha soniya yaroqli (`max-age`) va uning versiya belgisi (`ETag`). Muddat tugamagan bo‘lsa, brauzer serverdan umuman so‘ramaydi. Tugagan bo‘lsa, “menda shu versiya bor, o‘zgardimi?” deb so‘raydi. O‘zgarmagan bo‘lsa, server `304` qaytaradi va fayl qayta yuklanmaydi.

::: sim http-kesh | Uch holat: hash’li fayl, HTML va “tezroq bo‘lsin” deb qo‘yilgan bir kunlik kesh.
:::

| `Cache-Control` qiymati | Ma’nosi | Qayerga qo‘yiladi |
|---|---|---|
| `max-age=N` | N soniya davomida so‘ramasdan ishlat | Rasmlar, shriftlar |
| `immutable` | Bu fayl hech qachon o‘zgarmaydi | Nomida xesh bor fayllar: `app.3f9a.js` |
| `no-cache` | Saqla, lekin har safar “o‘zgardimi?” deb so‘ra | HTML sahifalar |
| `no-store` | Hech qayerga saqlama | Bank hisobi, token kabi maxfiy javoblar |
| `private` | Faqat brauzer saqlasin, CDN emas | Foydalanuvchining shaxsiy sahifasi |
| `public` | CDN ham saqlashi mumkin | Hammaga bir xil sahifa |
| `s-maxage=N` | CDN uchun alohida muddat | CDN orqali beriladigan sahifalar |
| `stale-while-revalidate=N` | Eskisini darhol ber, yangisini orqada ol | Yangiliklar, katalog |

**Vite yoki Nuxt loyihasida.** Loyiha yig‘ilganda fayl nomiga mazmunidan hisoblangan xesh qo‘shiladi: `entry.B7x2k.js`. Mazmun o‘zgarsa, nom ham o‘zgaradi. Shuning uchun JavaScript va CSS’ga `max-age=31536000, immutable` (bir yil), HTML’ga esa `no-cache` qo‘yiladi. Yangi versiya chiqqanda HTML darhol yangilanadi va yangi nomli fayllarni ko‘rsatadi.

::: sec Shaxsiy ma’lumot CDN keshida
Foydalanuvchining shaxsiy sahifasiga (`/dashboard`) `public` yoki `s-maxage` qo‘yilsa, CDN uni saqlab, boshqa odamga berib yuborishi mumkin. Bu real xavf: 2026-yilda Nuxt’da shunga o‘xshash kamchilik topilgan (6- va 9-boblar). Qoida: kirgan foydalanuvchiga tegishli javoblarga faqat `private` yoki `no-store`.
:::

## Brauzer xotiralari: qaysi ma’lumot qayerda

**Nima bu.** Brauzer sayt uchun ma’lumot saqlab turishi mumkin: “foydalanuvchi kirgan”, “tungi rejim yoqilgan”, “yarim yozilgan xat”. Buning bir nechta joyi bor. Farqi — qancha sig‘ishi, serverga o‘zi yuborilishi va JavaScript o‘qiy olishida.

| Joyi | Hajmi | Serverga o‘zi ketadimi | JavaScript o‘qiydimi | Nima uchun |
|---|---|---|---|---|
| Cookie | ~4 KB | ha, har so‘rovda | `HttpOnly` bo‘lsa, yo‘q | Foydalanuvchi kirganini eslab turish |
| `localStorage` | ~5–10 MB | yo‘q | ha | Mavzu, til, qoralama — maxfiy bo‘lmagan sozlamalar |
| `sessionStorage` | ~5 MB, faqat shu tab | yo‘q | ha | Tab yopilguncha kerak bo‘ladigan narsa |
| IndexedDB | katta, diskka bog‘liq | yo‘q | ha, asinxron | Internetsiz ishlash, katta ma’lumot |
| Cache API | katta | yo‘q | ha | Internetsiz ochiladigan ilova (PWA) fayllari |

### Cookie atributlari

**Cookie nima.** Server brauzerga saqlab qo‘yishni buyuradigan kichik matn. Brauzer uni o‘sha saytga har so‘rovda qaytarib yuboradi, server esa shunga qarab foydalanuvchini taniydi. Atributlar uni kim o‘qishi va qachon yuborilishini cheklaydi:

| Atribut | Nima qiladi | Tavsiya |
|---|---|---|
| `HttpOnly` | JavaScript (`document.cookie`) uni o‘qiy olmaydi | Kirish cookie’si uchun **majburiy**: saytga zararli kod tushsa ham o‘g‘irlay olmaydi |
| `Secure` | Faqat HTTPS orqali yuboriladi | Doim qo‘ying |
| `SameSite=Lax` | Boshqa saytdan kelgan so‘rovda yuborilmaydi, faqat havola bosib o‘tilganda yuboriladi | Ko‘p holatda shu |
| `SameSite=Strict` | Boshqa saytdan umuman yuborilmaydi | Bank, admin panel |
| `SameSite=None` | Doim yuboriladi (`Secure` bilan birga) | Faqat sayt va API boshqa-boshqa saytda bo‘lsa |
| `Max-Age` / `Expires` | Qachon o‘chishi | Kirish uchun qisqaroq |
| `Path`, `Domain` | Qaysi manzillarga yuborilishi | `Domain` ni keng bermang |
| `__Host-` (nom boshida) | Brauzer `Secure`, `Path=/` va `Domain` yo‘qligini talab qiladi | Kirish cookie’sining nomi: `__Host-session` |

::: sec Tokenni localStorage’da saqlamang
`localStorage` ni sahifadagi istalgan JavaScript o‘qiydi. Saytga begona kod tushsa (bu hujum XSS deyiladi) yoki biror kutubxona buzilgan bo‘lsa, token o‘g‘irlanadi. `HttpOnly` cookie’ni esa JavaScript umuman ko‘rmaydi. Bizning loyihada shu yo‘l tanlangan: `HttpOnly; Secure; SameSite=Lax` cookie. Hamma variantlar solishtiruvi — 9-bobda.
:::

## Same-origin siyosati va CORS

**Origin nima.** Manzilning uch qismi birga: protokol + domen + port. `https://app.uz` va `https://api.app.uz` — ikki xil origin, chunki domeni boshqa.

**Same-origin siyosati.** Brauzer bir origin’dagi JavaScript’ga boshqa origin’ning javobini o‘qishni **taqiqlaydi**. Bo‘lmasa, siz ochgan istalgan sayt pochtangizni o‘qib olardi.

**CORS nima.** Shu taqiqqa istisno: server “falon saytga javobimni o‘qish mumkin” deb sarlavha yuboradi. Sizning saytingiz va API’ingiz boshqa-boshqa origin’da bo‘lsa, CORS sozlanishi kerak.

::: sim cors | Bir xil so‘rov to‘rt xil natija: qaysi header nimani hal qiladi.
:::

**Preflight nima.** Ba’zi so‘rovlardan oldin brauzer serverdan ruxsat so‘raydi: `OPTIONS` so‘rovini yuborib, “shuni yuborsam bo‘ladimi?” deydi. Bu uch holatda bo‘ladi: metod `GET`, `HEAD`, `POST` dan boshqa; `Content-Type: application/json`; yoki `Authorization` kabi qo‘shimcha sarlavha bor. Ya’ni JSON bilan ishlaydigan deyarli har bir API so‘rovida.

| Serverning javob sarlavhasi | Nimani bildiradi |
|---|---|
| `Access-Control-Allow-Origin` | Qaysi saytga ruxsat. Cookie bilan ishlaganda `*` (hammaga) yozib bo‘lmaydi |
| `Access-Control-Allow-Credentials: true` | Cookie bilan yuborilgan so‘rovga ham ruxsat |
| `Access-Control-Allow-Methods` | Qaysi metodlar mumkin |
| `Access-Control-Allow-Headers` | Qaysi sarlavhalarni yuborish mumkin |
| `Access-Control-Max-Age` | Shu ruxsatni necha soniya eslab turish: har safar qayta so‘ramasin |

```ts [bad: CORS xatosini “mode” bilan yashirish]
// Javob o‘qib bo‘lmaydigan "opaque" bo‘ladi — muammo hal bo‘lmaydi
await fetch('https://api.app.uz/tasks', { mode: 'no-cors' })
```

```ts [good: dev’da proxy, prod’da bitta origin yoki to‘g‘ri CORS]
// nuxt.config.ts — brauzer faqat /api ga murojaat qiladi, CORS kerak emas
export default defineNuxtConfig({
  routeRules: { '/api/**': { proxy: 'http://localhost:3001/api/**' } },
})
```

::: izoh
`mode: 'no-cors'` :: Xato xabari yo‘qoladi, lekin javobni JavaScript baribir o‘qiy olmaydi. Muammo hal bo‘lmaydi, faqat yashiriladi.
`routeRules` :: Nuxt’da manzillar uchun qoidalar yoziladigan joy.
`proxy: 'http://localhost:3001/api/**'` :: `/api/` bilan boshlangan so‘rovni Nuxt serveri API’ga o‘zi uzatadi. Brauzer uchun sayt ham, API ham bitta manzilda, shuning uchun CORS umuman kerak bo‘lmaydi.
:::

::: sec CORS serverni himoya qilmaydi
CORS faqat **brauzerdagi JavaScript** javobni o‘qishini cheklaydi. `curl`, Postman yoki boshqa server uni tekshirmaydi va so‘rovni bemalol yuboradi. Kim nima qila olishini serverning o‘zi tekshirishi shart.

**Xavfli sozlama:** so‘rovdagi `Origin` ni tekshirmasdan `Access-Control-Allow-Origin` ga qaytarish va yoniga `Allow-Credentials: true` qo‘yish. Bunda istalgan sayt foydalanuvchining ma’lumotini o‘qiy oladi.
:::

## Rendering: brauzer sahifani qanday chizadi

### Skriptlar va CSS yuklanishi

**Muammo nimada.** Brauzer HTML’ni o‘qib borayotganda CSS yoki skriptga duch kelsa, kutib qolishi mumkin va shu paytda ekran bo‘sh turadi. Quyidagi atributlar kutishni yo‘qotadi:

::: sim script-yuklash | Bitta skript, to‘rt atribut. Qizil bo‘lak — sahifa qotgan payt.
:::

| Qanday ulangan | Nimani to‘xtatadi | Qachon ishlatiladi |
|---|---|---|
| `<link rel="stylesheet">` | Ekranga chizishni | Doim, lekin CSS kichik bo‘lsin |
| `<script>` (atributsiz) | HTML o‘qilishini | `<head>` ichida ishlatmang |
| `<script defer>` | Hech narsani: HTML o‘qilgandan keyin bajariladi | O‘z dasturingiz kodi |
| `<script async>` | Faqat bajarilayotgan qisqa paytda | Mustaqil skript: analitika |
| `<script type="module">` | Hech narsani, `defer` kabi | Vite va Nuxt shuni ishlatadi |
| `<link rel="preload">` | Hech narsani: “bu fayl hozir kerak bo‘ladi, oldindan yukla” | Sahifadagi eng katta rasm, asosiy shrift |

### Reflow, repaint, composite

**Nima bu.** Sahifa chizilgandan keyin biror narsa o‘zgarsa, brauzer ishning bir qismini qaytadan bajaradi. Qaysi qismi ekani o‘zgarishga bog‘liq:

- **Reflow** (layout) — o‘lcham yoki joy o‘zgarganda: `width`, `height`, `top`, `font-size`, yangi element. Eng qimmati: qo‘shni elementlar ham qayta hisoblanadi.
- **Repaint** (paint) — faqat ko‘rinish o‘zgarganda: `color`, `background`, `box-shadow`.
- **Composite** — `transform` va `opacity` o‘zgarganda. Eng arzoni: videokarta tayyor rasmni suradi. Shuning uchun animatsiya shular bilan qilinadi.

```js [bad: layout thrashing — har iteratsiyada o‘qish va yozish aralash]
for (const el of cards) {
  el.style.height = el.offsetHeight + 10 + 'px'   // o‘qish → layout → yozish → ...
}
```

```js [good: avval hammasini o‘qing, keyin yozing]
const heights = cards.map(el => el.offsetHeight)   // bitta layout
cards.forEach((el, i) => { el.style.height = heights[i] + 10 + 'px' })
```

::: izoh
`el.style.height = el.offsetHeight + 10 + 'px'` :: `offsetHeight` — elementning hozirgi balandligini **o‘qish**, `style.height` — **yozish**. Har yozishdan keyin keyingi o‘qish brauzerni hammasini qayta hisoblashga majbur qiladi. 100 ta kartochkada bu 100 marta takrorlanadi.
`cards.map(el => el.offsetHeight)` :: To‘g‘ri usul: avval hamma balandlik o‘qib olinadi, hisoblash bir marta bo‘ladi.
`cards.forEach(…` :: Keyin hammasiga yangi balandlik yoziladi.
:::

## Core Web Vitals: foydalanuvchi tajribasining uch o‘lchovi

**Nima bu.** Google saytning foydalanuvchiga qanchalik qulayligini uchta son bilan o‘lchaydi. Ular qidiruvdagi o‘ringa ham ta’sir qiladi. Baho haqiqiy foydalanuvchilar bo‘yicha beriladi: ularning 75 % ida natija “yaxshi” chegarada bo‘lishi kerak.

| O‘lchov | Qaysi savolga javob beradi | Yaxshi | Yomon | Qanday yaxshilanadi |
|---|---|---|---|---|
| **LCP** (Largest Contentful Paint) | Asosiy narsa (eng katta rasm yoki matn) necha soniyada chiqdi? | ≤ 2,5 s | > 4 s | Sahifani serverda tayyorlash, katta rasmni kichraytirish va birinchi navbatda yuklash |
| **INP** (Interaction to Next Paint) | Tugma bosilgandan keyin ekran qancha vaqtda o‘zgaradi? | ≤ 200 ms | > 500 ms | Uzoq bajariladigan JavaScript’ni bo‘laklarga bo‘lish |
| **CLS** (Cumulative Layout Shift) | Sahifa yuklanayotganda narsalar sakrab ketadimi? | ≤ 0,1 | > 0,25 | Rasm va reklamaga oldindan joy ajratish (`width`, `height`) |

::: tip Qanday o‘lchanadi
O‘z kompyuteringizda: Chrome DevTools → Lighthouse yoki Performance. Haqiqiy foydalanuvchilarda: `web-vitals` kutubxonasi. Kompyuteringizda natija yaxshi, foydalanuvchilarda yomon bo‘lishi mumkin: ularning telefoni sekinroq. DevTools’da sekin internetni (Network throttling) yoqib tekshiring.
:::

## DevTools: eng ko‘p ishlatiladigan panellar

**Nima bu.** DevTools — brauzer ichidagi dasturchi vositalari: sahifa kodi, so‘rovlar, xatolar. Ochish: F12 yoki sahifada o‘ng tugma → Inspect.

| Panel | Nimani ko‘rsatadi | Qachon ochiladi |
|---|---|---|
| **Network** | Hamma so‘rovlar: kodi, sarlavhalari, vaqti | Ma’lumot kelmayapti, CORS xatosi, sekin API |
| **Console** | Xatolar va `console.log` natijasi | Sahifa ishlamayapti |
| **Elements** | HTML va har elementga qaysi CSS ishlayotgani | Element noto‘g‘ri joyda yoki uslub ishlamayapti |
| **Application** | Cookie, localStorage va boshqa saqlangan ma’lumot | Kirish muammolari, saqlanganni tozalash |
| **Performance** | JavaScript qaysi paytda nima qilgani | Sahifa qotyapti |
| **Lighthouse** | Tezlik, qulaylik va qidiruv bo‘yicha baho | Saytni chiqarishdan oldin |
| **Vue DevTools** | Vue komponentlari va ularning ma’lumotlari | Ekran yangilanmayapti (4-bob) |

::: tip Kichik, lekin foydali
Network panelidagi uch foydali narsa. **Disable cache** — DevTools ochiq turganda hamma fayl qayta yuklanadi. **Preserve log** — boshqa sahifaga o‘tilganda ham so‘rovlar ro‘yxati o‘chmaydi, kirish jarayonini tekshirishda kerak. So‘rovni o‘ng tugma bilan bosib, **Copy as cURL** tanlansa, uni terminalda qaytarish mumkin.
:::

## Xavfsizlik asoslari: platforma darajasi

::: sec Har frontend loyihada platformadan boshlanadigan himoya
- **HTTPS va HSTS.** `Strict-Transport-Security: max-age=63072000; includeSubDomains` sarlavhasi brauzerga “bu saytga faqat HTTPS bilan kir” deydi va u ikki yil eslab turadi.
- **Aralash manba (mixed content).** HTTPS sahifadan `http://` skript yoki API chaqirilsa, brauzer uni bloklaydi.
- **Faqat HTTPS’da ishlaydigan imkoniyatlar:** shifrlash (`crypto.subtle`), internetsiz ishlash (Service Worker), nusxalash (clipboard). `localhost` bundan mustasno.
- **Cookie atributlari** (`HttpOnly`, `Secure`, `SameSite`) — o‘g‘irlash va soxta so‘rovlardan birinchi himoya.
- **Ruxsatni server tekshiradi.** CORS bu ishni bajarmaydi.
- **Himoya sarlavhalari** (CSP, `X-Content-Type-Options`, `Referrer-Policy`, `frame-ancestors`) — to‘liq ro‘yxati va Nuxt’da sozlash 9-bobda.
:::

## Mashqlar

:::: ex oson | Status kodni tanlang
Quyidagi holatlarda API qaysi status kodni qaytarishi kerak?

- **a)** Foydalanuvchi boshqa tashkilotning vazifasini o‘chirmoqchi
- **b)** Token muddati tugagan
- **c)** `title` maydoni bo‘sh yuborilgan
- **d)** Ikki foydalanuvchi bitta vazifani bir vaqtda tahrirladi, ikkinchisining versiyasi eskirgan
- **e)** Vazifa muvaffaqiyatli o‘chirildi
::: ans
(a) `403` (yoki resurs mavjudligini yashirish uchun `404`). (b) `401` — frontend tokenni yangilashga urinadi. (c) `400` yoki `422` — API bo‘yicha bittasini izchil tanlang. (d) `409 Conflict`. (e) `204 No Content` — tana yo‘q, `response.json()` chaqirilmaydi.
:::
::::

:::: ex oson | Idempotentlik va retry
Tarmoq uzilib qoldi va javob kelmadi. Qaysi so‘rovlarni avtomatik qayta yuborish xavfsiz: `GET /tasks`, `POST /tasks`, `PUT /tasks/1`, `DELETE /tasks/1`, `PATCH /tasks/1`? Nega?
::: ans
`GET`, `PUT`, `DELETE` — idempotent, qayta yuborish natijani o‘zgartirmaydi. `POST` ikkinchi vazifani yaratib qo‘yishi mumkin; `PATCH` ham operatsiyaga qarab (masalan, “+1”) xavfli. `POST` ni xavfsiz qayta yuborish uchun server `Idempotency-Key` headerini qo‘llab-quvvatlashi kerak (2-tom).
:::
::::

:::: ex o‘rta | Kesh siyosatini yozing
Nuxt ilovangizda uch turdagi javob bor:

1. `/_nuxt/entry.B7x2k.js`
2. `/` bosh sahifa HTML’i (hammaga bir xil)
3. `/api/me` (joriy foydalanuvchi)

Har biri uchun `Cache-Control` qiymatini yozing va sababini tushuntiring.
::: ans
(1) `public, max-age=31536000, immutable` — nomida hash bor, kontent o‘zgarsa nom ham o‘zgaradi. (2) `public, max-age=0, s-maxage=60, stale-while-revalidate=600` yoki shunchaki `no-cache` — HTML har deploy’da yangi fayllarga havola qiladi, CDN qisqa muddat saqlashi mumkin. (3) `private, no-store` — shaxsiy ma’lumot, CDN’da ham, diskda ham saqlanmasligi kerak.
:::
::::

:::: ex o‘rta | CORS xatosini tahlil qiling
Konsolda shunday xato chiqdi:

> Access to fetch at 'https://api.app.uz/tasks' from origin 'https://app.uz' has been blocked by CORS policy: The value of the 'Access-Control-Allow-Origin' header in the response must not be the wildcard `*` when the request's credentials mode is 'include'.

 Muammo nimada va qayerda tuzatiladi?
::: ans
So‘rov `credentials: 'include'` bilan (cookie bilan) yuborilgan, server esa `Access-Control-Allow-Origin: *` qaytargan. Cookie bilan ishlaganda server aniq origin (`https://app.uz`) va `Access-Control-Allow-Credentials: true` qaytarishi shart. Tuzatish — **serverda**, frontendda emas. Muqobil: Nuxt orqali proxy qilib, so‘rovni bitta origin’dan yuborish.
:::
::::

:::: ex o‘rta | Preflight bo‘ladimi?
Qaysi so‘rovlardan oldin brauzer `OPTIONS` preflight yuboradi (cross-origin holatda)?

- **a)** `GET /tasks` hech qanday maxsus headersiz
- **b)** `POST /tasks` `Content-Type: application/json` bilan
- **c)** `GET /tasks` `Authorization: Bearer ...` bilan
- **d)** `POST /upload` `multipart/form-data` bilan
::: ans
(a) Yo‘q — oddiy (simple) so‘rov. (b) Ha — `application/json` “oddiy” content-type’lar ro‘yxatida yo‘q. (c) Ha — `Authorization` maxsus header. (d) Yo‘q — `multipart/form-data` oddiy content-type hisoblanadi (maxsus header qo‘shilmasa).
:::
::::

:::: ex o‘rta | Cookie’ni sozlang
Sessiya cookie’si uchun to‘liq `Set-Cookie` headerini yozing: nomi `__Host-session`, JS o‘qiy olmasin, faqat HTTPS, boshqa saytlardan POST so‘rovlarda yuborilmasin, 7 kun yashasin.
::: ans
`Set-Cookie: __Host-session=<qiymat>; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=604800`. `__Host-` prefiksi `Domain` atributisiz va `Path=/` bo‘lishini talab qiladi. `SameSite=Lax` cross-site POST’da cookie’ni yubormaydi, lekin oddiy havoladan o‘tganda (GET) yuboradi.
:::
::::

:::: ex oson | Skriptni qanday ulash kerak
Uchta skript bor:

1. ilovaning asosiy bundle’i
2. Google Analytics
3. sahifa boshida bajarilishi shart bo‘lgan kichik mavzu (theme) skripti — u “miltillash”ning oldini oladi

Har biriga `defer`, `async` yoki inline’ni tanlang.
::: ans
(1) `type="module"` yoki `defer` — tartib saqlanadi, parse bloklanmaydi. (2) `async` — mustaqil, tartib muhim emas. (3) `<head>` ichida kichik inline skript — u chizishdan oldin ishlashi kerak, shuning uchun bloklashi maqsadga muvofiq (juda kichik bo‘lsa zarari yo‘q).
:::
::::

:::: ex qiyin | Layout thrashing’ni toping
Quyidagi kodda nima sekin ishlaydi va qanday tuzatiladi?
```js
items.forEach(item => {
  const el = document.getElementById(item.id)
  el.style.width = container.clientWidth / 3 + 'px'
  el.classList.add('ready')
})
```
::: ans
Har iteratsiyada `container.clientWidth` o‘qiladi (layout hisoblashni talab qiladi), keyin `style.width` yoziladi (layout’ni yaroqsiz qiladi). Natijada N marta majburiy layout. Tuzatish: `const w = container.clientWidth / 3` ni sikldan oldin bir marta o‘qing. Yaxshiroq yechim — CSS’da `width: calc(100% / 3)` yoki grid: JS umuman kerak emas.
:::
::::

:::: ex o‘rta | LCP’ni yaxshilang
Vazifalar sahifasining LCP’si mobil qurilmada 4,8 s. Lighthouse ko‘rsatadi: LCP elementi — banner rasmi (1,2 MB PNG); sahifa SPA rejimida; shrift `font-display` siz yuklanadi. Uchta eng samarali chorani tartib bilan yozing.
::: ans
1) Rasmni optimallashtirish: AVIF/WebP, to‘g‘ri o‘lcham (`srcset`), `fetchpriority="high"` yoki `preload` — eng katta yutuq. 2) Sahifani SSR/SSG qilish (Nuxt) — HTML va LCP elementi JS kutmasdan keladi. 3) Shrift uchun `font-display: swap` va `preload` (yoki `@nuxt/fonts`). Shundan keyin qayta o‘lchang — taxmin emas, o‘lchov.
:::
::::

:::: ex o‘rta | 304 nimani anglatadi
Network panelida bitta so‘rov `304`, boshqasi `200 (from disk cache)` ko‘rsatilgan. Ularning farqi nimada va qaysi biri tezroq?
::: ans
`(from disk cache)` — so‘rov tarmoqqa umuman chiqmagan, `max-age` hali amal qilmoqda: eng tez. `304` — muddat tugagan, brauzer `If-None-Match`/`If-Modified-Since` bilan serverdan so‘ragan, server “o‘zgarmagan” deb tanasiz javob bergan: bitta tarmoq aylanishi bor, lekin ma’lumot qayta yuklanmaydi.
:::
::::

:::: ex qiyin | Xavfsiz konfiguratsiyani tanlang
Jamoadoshingiz shunday taklif qildi: “API’da CORS’ni yoqamiz: `Access-Control-Allow-Origin` ga so‘rovdagi `Origin` qiymatini qaytaramiz va `Allow-Credentials: true` qo‘yamiz — shunda hamma frontendlarimiz ishlaydi.” Bu nimaga olib keladi va to‘g‘ri yechim qanday?
::: ans
Har qanday sayt (shu jumladan zararli sayt) foydalanuvchi brauzeri orqali uning cookie’lari bilan API’ga so‘rov yuborib, **javobni o‘qiy oladi** — bu shaxsiy ma’lumotlar oqishiga olib keladi. To‘g‘ri yechim: ruxsat etilgan origin’lar ro‘yxati (allowlist) bilan tekshirish va faqat mos kelganda shu origin’ni qaytarish; yoki frontend va API’ni bitta origin ortida (Nginx/Nuxt proxy) joylashtirish.
:::
::::

::: q
1. URL kiritilgandan to birinchi piksel chizilguncha bo‘lgan bosqichlarni ketma-ket ayting.
   = 1. Brauzer URL’ni tahlil qiladi va keshini tekshiradi.
   2. **DNS** domenni IP manzilga aylantiradi.
   3. **TCP** ulanishi va **TLS** kelishuvi (HTTP/3 da ikkalasi QUIC ichida).
   4. HTTP so‘rov ketadi, server HTML qaytaradi — birinchi baytgacha bo‘lgan vaqt TTFB.
   5. HTML’dan DOM, CSS’dan CSSOM quriladi; `defer` siz skript tahlilni to‘xtatib turadi.
   6. Ikkalasidan render tree, keyin layout → paint → composite: birinchi piksel shu yerda chiqadi.

   Har bosqichni [simulyatsiyada](#lab-url-sahifa) o‘ynatib ko‘ring.
2. `no-cache` va `no-store` farqi nima?
   = `no-store` — javob hech qayerda saqlanmaydi: shaxsiy va maxfiy ma’lumot uchun. `no-cache` — saqlanadi, lekin har ishlatishdan oldin serverdan so‘raladi (`ETag` bilan); o‘zgarmagan bo‘lsa `304` keladi va tana qayta yuklanmaydi. Shuning uchun `index.html` ga `no-cache`, hisob ko‘chirmasiga `no-store` mos.
3. Nega CORS server xavfsizligini ta’minlamaydi?
   = CORS — **brauzer** qoidasi: begona sahifadagi JavaScript javobni o‘qiy olishini cheklaydi. `curl`, Postman yoki boshqa server uni umuman tekshirmaydi, “oddiy” so‘rovlar esa (masalan, forma yuborish) baribir serverga yetib boradi. Kim nimani qila olishini autentifikatsiya va avtorizatsiya hal qiladi, soxta so‘rovlardan esa SameSite cookie va `Origin` tekshiruvi himoya qiladi. [CORS simulyatsiyasi](#lab-cors)
4. Qaysi CSS xususiyatlarini animatsiya qilish arzon va nega?
   = `transform` va `opacity`. Ular layout va paint’ni qayta hisoblatmaydi: element alohida qatlamga chiqadi va uni compositor (odatda GPU) siljitadi, shuning uchun asosiy oqim band bo‘lsa ham harakat silliq qoladi. `width`, `top`, `margin` har kadrda butun joylashuvni, `box-shadow` va `background` esa bo‘yashni qayta hisoblatadi.
5. INP yomon bo‘lsa, birinchi navbatda nimani tekshirasiz?
   = Asosiy oqimni to‘sayotgan uzun vazifalarni. DevTools → **Performance** da sekin bosishni yozib oling va 50 ms dan uzun JavaScript ishini toping. Odatdagi sabablar: hodisa ishlovchisidagi og‘ir hisob, bir vaqtda juda ko‘p komponentning qayta chizilishi, uchinchi tomon skriptlari. Yechim — ishni bo‘laklash va oraliqda brauzerga navbat berish, og‘ir hisobni Web Worker’ga chiqarish. Yaxshi qiymat: 200 ms gacha.
:::

::: src
- [MDN: An overview of HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview)
- [MDN: HTTP caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching)
- [MDN: Cross-Origin Resource Sharing (CORS)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)
- [MDN: Using HTTP cookies](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies)
- [web.dev: Web Vitals](https://web.dev/articles/vitals)
- [web.dev: Critical rendering path](https://web.dev/learn/performance)
- [Chrome DevTools documentation](https://developer.chrome.com/docs/devtools)
:::
