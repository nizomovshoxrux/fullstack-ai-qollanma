---
num: 5
title: HTML: ma’noli sahifa, formalar, qulaylik
short: HTML
en: HTML — semantics, forms, accessibility, native interactivity
zone: amber
zonename: Sahifa
roadmap: Frontend: HTML
time: 5–6 soat
versions: HTML Living Standard · WCAG 2.2 · Baseline 2026
lead: “HTML’ni bilaman” deganlarning ko‘pi `<div>` ni biladi. To‘g‘ri teg esa tekinga beradi: klaviatura bilan ishlash, telefonda kerakli klaviatura, brauzerning o‘z tekshiruvi, qidiruv tizimida tushunarli natija, ko‘rmaydigan odam uchun ishlaydigan sayt. Bularning hammasini JavaScript’da qayta yozish mumkin — lekin nega?
---

## Skelet va elementlar

**Vazifasi.** HTML — sahifaning **ma’nosi**: bu sarlavha, bu menyu, bu tugma. Ko‘rinish — CSS’niki, harakat — JavaScript’niki.

::: sim html-element | Har qismni bosing: teg, atribut, qiymat, mazmun.
:::

Har sahifa shu qoliptan boshlanadi:

```html [index.html]
<!doctype html>
<html lang="uz">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Savatcha — Do‘kon.uz</title>
  <meta name="description" content="Tanlangan mahsulotlar va to‘lov">
  <link rel="stylesheet" href="/style.css">
  <script type="module" src="/main.js"></script>
</head>
<body>
  …
</body>
</html>
```

| Qator | Unutilsa nima bo‘ladi |
|---|---|
| `<!doctype html>` | Brauzer 1990-yillar rejimiga tushadi (quirks mode): o‘lchamlar boshqacha hisoblanadi |
| `lang="uz"` | Ekran o‘quvchi matnni ingliz talaffuzida o‘qiydi, brauzer “tarjima qilaymi?” deydi |
| `charset` | `O‘zbek` o‘rniga `Oâ€˜zbek` |
| `viewport` | Telefon sahifani kompyuter kengligida kichraytirib ko‘rsatadi |
| `<title>` | Tab, xatcho‘p va Google natijasida nom yo‘q |

`type="module"` skript sahifani bloklamaydi va HTML tayyor bo‘lgach ishlaydi.

## Ma’noli teglar

**Vazifasi.** Brauzer, qidiruv tizimi va ekran o‘quvchi sahifani **daraxt** qilib o‘qiydi. To‘g‘ri teg shu daraxtga ma’no beradi.

::: sim semantika | Besh qatorni birma-bir to‘g‘rilang. Har safar Tab va Enter’ni bosib, ekran o‘quvchini tinglang.
:::

::: sim sahifa-qismlari | Sahifani aylantiring va har qismni ko‘tarib ko‘ring.
:::

::: api <a href> · <button> ¦ eng ko‘p adashtiriladigan juftlik
**Qoida:** manzil o‘zgarsa — havola, nimadir **sodir bo‘lsa** — tugma.

```html
<a href="/buyurtma/42">Buyurtmani ko‘rish</a>
<button type="button">Savatga qo‘shish</button>
```

Havolani o‘rta tugma bilan yangi tabda ochish, nusxalash mumkin; tugmani Space bilan bosish mumkin. `<div onclick>` da ikkalasi ham yo‘q. Form ichida `<button>` ning standart turi — `submit`: shunchaki tugma kerak bo‘lsa `type="button"` yozing.
:::

::: api <h1>–<h6> · <ul> · <table> · <time> · <figure> ¦ tarkib
```html
<h2>Yetkazib berish</h2>
<ul><li>Toshkent — 1 kun</li><li>Viloyatlar — 3 kun</li></ul>

<figure>
  <img src="xarita.png" alt="Yetkazish hududlari: 12 viloyat" width="800" height="450">
  <figcaption>2026-yil dekabr holati</figcaption>
</figure>

<p>Chegirma <time datetime="2026-12-31T23:59+05:00">31-dekabrgacha</time></p>
```

Sarlavha darajasini kattaligi uchun tanlamang: `<h2>` dan keyin `<h3>`, `<h4>` ga sakrash mumkin emas. O‘lchamni CSS beradi.
:::

## Rasm

**Vazifasi.** Sahifa og‘irligining yarmidan ko‘pi — rasm. To‘rtta atribut ko‘p muammoni yopadi.

```html
<img
  src="/img/choynak-800.avif"
  srcset="/img/choynak-400.avif 400w, /img/choynak-800.avif 800w, /img/choynak-1600.avif 1600w"
  sizes="(max-width: 600px) 100vw, 50vw"
  width="800" height="600"
  alt="Ko‘k gulli rishton choynagi"
  loading="lazy">
```

| Atribut | Vazifasi |
|---|---|
| `alt` | Rasm ko‘rinmaganda o‘rniga o‘qiladigan matn. Bezak rasmga — `alt=""` (bo‘sh, lekin bor) |
| `width`, `height` | Brauzer joyni oldindan ajratadi — matn sakramaydi (CLS) |
| `srcset` + `sizes` | Telefon kichik faylni oladi |
| `loading="lazy"` | Ekrandan pastdagi rasm kerak bo‘lganda yuklanadi. **Birinchi ekrandagi katta rasmga qo‘ymang** — unga `fetchpriority="high"` |

## Formalar

**Vazifasi.** Foydalanuvchidan ma’lumot olish. Brauzer tekshiruv, avtomatik to‘ldirish va klaviaturani o‘zi beradi — agar siz unga nima so‘rayotganingizni aytsangiz.

```html
<form method="post" action="/royxat">
  <label for="email">Email</label>
  <input id="email" name="email" type="email" autocomplete="email" required
         aria-describedby="email-izoh">
  <p id="email-izoh">Tasdiqlash xati shu manzilga boradi</p>

  <label for="parol">Yangi parol</label>
  <input id="parol" name="password" type="password" autocomplete="new-password" minlength="12" required>

  <fieldset>
    <legend>Yetkazish usuli</legend>
    <label><input type="radio" name="usul" value="kuryer" checked> Kuryer</label>
    <label><input type="radio" name="usul" value="punkt"> Punktdan olish</label>
  </fieldset>

  <button>Ro‘yxatdan o‘tish</button>
</form>
```

| Atribut | Nima beradi |
|---|---|
| `name` | Serverga shu nom bilan ketadi. **Usiz maydon umuman yuborilmaydi** |
| `type` | `email`, `tel`, `number`, `date`, `search`, `url`: klaviatura, tekshiruv, tanlagich |
| `inputmode="numeric"` | Raqamli klaviatura, lekin matn maydoni: karta raqami, SMS-kod, STIR uchun (`type="number"` emas!) |
| `autocomplete` | Brauzer va parol menejeri to‘g‘ri to‘ldiradi: `tel`, `street-address`, `one-time-code`, `current-password` |
| `required`, `minlength`, `pattern` | JavaScript’siz tekshiruv. Holati CSS’da: `:user-invalid` |

::: warn Brauzer tekshiruvi — qulaylik, himoya emas
Uni DevTools’da bir soniyada o‘chirish yoki so‘rovni `curl` bilan yuborish mumkin. Server hamma maydonni **qaytadan** tekshiradi: [2-tom](#t2-bob-3).
:::

**Xato xabari** maydonga bog‘lansin: `aria-invalid="true"` va `aria-describedby` orqali. Faqat qizil rang yetmaydi — uni hamma ham ajrata olmaydi. Matnda **nima qilish kerakligini** yozing: “Noto‘g‘ri format” emas, “Raqam +998 bilan boshlanib, 12 ta raqamdan iborat bo‘lsin”.

## JavaScript’siz interaktivlik

2026-yilga kelib brauzer oynalar, menyular va akkordeonlarni o‘zi bajaradi:

::: api <dialog> · popover · <details name> · commandfor ¦ tayyor komponentlar
```html
<button commandfor="savat" command="show-modal">Savatcha</button>
<dialog id="savat" closedby="any" aria-labelledby="savat-t">
  <h2 id="savat-t">Savatcha</h2>
  <form method="dialog"><button value="ok">Yopish</button></form>
</dialog>

<button popovertarget="menyu">Hisobim</button>
<div id="menyu" popover>…</div>

<details name="faq"><summary>Qaytarish mumkinmi?</summary>14 kun ichida</details>
<details name="faq"><summary>Kafolat bormi?</summary>1 yil</details>
```

| Element | Tekinga nima beradi |
|---|---|
| `<dialog>` + `show-modal` | Fokus ichkarida qoladi, orqa fon o‘chadi, Esc yopadi, yopilgach fokus tugmaga qaytadi |
| `popover` | Hamma narsadan ustida chiqadi, chetni bosish va Esc yopadi |
| `<details name>` | Bittasi ochilsa, shu nomdagi boshqalari yopiladi |
| `commandfor` / `command` | Tugmani oynaga ulash — JavaScript’siz (2025-yil dekabridan hamma brauzerda) |
| `closedby="any"` | Oynani chetini bosib yopish (2026-yil dekabridan) |
:::

::: new 2026-yilda hamma brauzerga yetib kelganlar
`field-sizing: content` (matnga qarab o‘sadigan `<textarea>`, iyun), `:open` (may), langarli joylashtirish — tooltip va menyuni tugmaga “bog‘lash” (`anchor-name`, dekabr), `<dialog closedby>` (14-dekabr). Ro‘yxatni [webstatus.dev](https://webstatus.dev) da tekshiring: “Baseline” belgisi — hamma asosiy brauzerda bor degani.
:::

## Qulaylik (accessibility)

**Vazifasi.** Sayt ko‘rmaydigan, sichqoncha ishlata olmaydigan, quyoshda telefon ushlab turgan odam uchun ham ishlasin. Yevropa Ittifoqida bu 2025-yildan qonuniy talab (EAA).

Besh daqiqalik tekshiruv:

1. **Faqat klaviatura.** Tab bilan hamma tugma va maydonga yetib boring. Fokus ko‘rinib turibdimi? Oynadan Esc bilan chiqiladimi?
2. **200 % kattalashtirish** (Ctrl +). Matn kesilmaydimi, gorizontal surish chiqmaydimi?
3. **Kontrast.** Oddiy matn 4,5:1, katta matn 3:1 dan kam bo‘lmasin (DevTools ko‘rsatadi).
4. **Rasmlarni o‘chiring.** `alt` lar ma’noni beryaptimi?
5. **Lighthouse yoki axe.** Muammolarning uchdan birini avtomatik topadi, qolgani — qo‘lda.

::: api aria-label · aria-describedby · aria-live · aria-expanded ¦ ARIA
Tayyor teg yetmaganda qo‘shiladi. **Birinchi qoida: tayyor teg bo‘lsa, ARIA ishlatmang.** `<button>` — `<div role="button" tabindex="0" onkeydown=…>` dan yaxshi.

```html
<button aria-label="Yopish">✕</button>            <!-- faqat belgili tugmaga nom -->
<div role="status" aria-live="polite"></div>       <!-- “Saqlandi” xabari o‘qib eshittiriladi -->
<button aria-expanded="false" aria-controls="m">Filtr</button>
```

Noto‘g‘ri ARIA umuman yo‘q ARIA’dan yomonroq: `role="button"` deb e’lon qilsangiz-u, Enter ishlamasa — foydalanuvchi aldanadi.
:::

## Qidiruv va ulashish

```html
<title>Ko‘k rishton choynagi, 1,2 l — Do‘kon.uz</title>
<meta name="description" content="Qo‘lda bo‘yalgan, yetkazib berish 1 kun. 180 000 so‘m.">
<link rel="canonical" href="https://dokon.uz/choynak-kok">
<meta property="og:title" content="Ko‘k rishton choynagi">
<meta property="og:image" content="https://dokon.uz/og/choynak-kok.jpg">
```

`title` — har sahifada boshqa va 60 belgigacha. `og:*` — Telegram’da havola yuborilganda chiqadigan kartochka; `og:image` manzili **to‘liq** bo‘lsin. Mahsulot, maqola, savol-javob uchun JSON-LD qo‘shiladi. SPA’da bu teglar serverda chiqishi shart: ko‘p botlar JavaScript’ni bajarmaydi ([1-tom, Nuxt](#bob-6)).

## Tipik xatolar

| Xato | Oqibat | To‘g‘risi |
|---|---|---|
| `<div onclick>` | Klaviatura va o‘quvchi uchun yo‘q | `<button type="button">` |
| Yorliqsiz `placeholder` | Yozishni boshlagach nima so‘ralgani yo‘qoladi | `<label for>` |
| Maydonda `name` yo‘q | Serverga bormaydi | `name="phone"` |
| `<button>` form ichida `type` siz | Kutilmaganda formani yuboradi | `type="button"` |
| Bir xil `id` ikki marta | `label`, `aria-*`, langar havola noto‘g‘risiga bog‘lanadi | Unikal `id` |
| `<a>` ichida `<button>` | Noto‘g‘ri HTML, qaysi biri bosilishi noaniq | Bittasini tanlash |
| `<p>` ichida `<div>` | Brauzer `<p>` ni o‘zi yopib qo‘yadi — daraxt siz yozgandek emas | `<div>` ichida `<p>` |
| `maximum-scale=1` | Kattalashtirishni taqiqlaydi | Olib tashlash |

## Xavfsizlik

::: sec Hujum va himoya
- **XSS.** Foydalanuvchi matnini HTML qilib qo‘ymang: `innerHTML` emas, `textContent`. Batafsil — [1-tom](#bob-9).
- **`target="_blank"`** zamonaviy brauzerlarda xavfsiz, lekin begona saytga `rel="noreferrer"` qo‘shsangiz, manzilingiz ham bormaydi.
- **Yashirin maydon** (`type="hidden"`) maxfiy emas: narx yoki `isAdmin` u yerda bo‘lmasin — har kim o‘zgartiradi.
- **`<iframe>`** begona tarkib uchun — `sandbox` bilan: `<iframe sandbox="allow-scripts" src="…">`.
- **Tashqi skript** — `integrity` (SRI) bilan: CDN buzilsa ham, o‘zgargan fayl ishlamaydi.
:::

## Mashqlar

HTML yozing — natija pastdagi oynada chiqadi, testlar hujjat daraxtini tekshiradi.

:::: ex oson | Sahifa skeleti
To‘liq hujjat yozing: `doctype`, `lang="uz"`, `charset`, `viewport`, “Do‘kon” so‘zi bor `<title>`, 50–160 belgili `description`. `body` da: `header` (ichida `nav` va kamida 2 ta havola), bitta `main` (ichida yagona `h1`) va `footer`.
::: ans
```html
<!doctype html>
<html lang="uz">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Do‘kon — uy uchun idishlar</title>
  <meta name="description" content="Rishton kulolchiligi: choynak, piyola va laganlar. Toshkent bo‘ylab bir kunda yetkazib beramiz.">
</head>
<body>
  <header>
    <nav aria-label="Asosiy">
      <a href="/">Bosh sahifa</a>
      <a href="/katalog">Katalog</a>
    </nav>
  </header>
  <main>
    <h1>Uy uchun idishlar</h1>
  </main>
  <footer>© 2026 Do‘kon</footer>
</body>
</html>
```
`user-scalable=no` va `maximum-scale=1` qo‘ymang: ular kattalashtirishni taqiqlaydi.
:::
::::

:::: ex o‘rta | div’lardan maqolaga
Berilgan kodda hamma narsa `<div>`. Ko‘rinish matnini o‘zgartirmasdan uni ma’noli qiling: `article`, `h1` va `h2` lar, `time` (mashina o‘qiydigan `datetime` bilan), `figure` + `figcaption`, `ul`/`li`. `<div>` qolmasin.
::: ans
```html
<article>
  <h1>Palov sirlari</h1>
  <time datetime="2026-12-24">24-dekabr, 2026</time>
  <figure>
    <img src="palov.jpg" width="800" height="450" alt="Qozondagi to‘y oshi">
    <figcaption>Farg‘ona usuli</figcaption>
  </figure>
  <h2>Masalliqlar</h2>
  <ul>
    <li>Guruch — 1 kg</li>
    <li>Sabzi — 1 kg</li>
    <li>Go‘sht — 800 g</li>
  </ul>
  <h2>Tayyorlash</h2>
  <p>Avval zirvakni qovuramiz.</p>
</article>
```
Endi ekran o‘quvchi “ro‘yxat, 3 element” deydi, qidiruv tizimi esa sanani tushunadi.
:::
::::

:::: ex o‘rta | Buyurtma formasi
Forma yozing (`method="post"`): ism (`name`), telefon (`phone`), email (`email`, ixtiyoriy), SMS-kod (`code`, 6 raqam), yetkazish usuli (`delivery`: `courier` yoki `pickup`, radio) va yuborish tugmasi. Har maydonda bog‘langan `<label>`, to‘g‘ri `type`, `autocomplete`; majburiylarida `required`. Radio’lar `fieldset` + `legend` ichida. SMS-kod raqamli klaviatura ochsin, lekin `type="number"` bo‘lmasin.
::: ans
```html
<form method="post" action="/buyurtma">
  <label for="name">Ism</label>
  <input id="name" name="name" autocomplete="name" required>

  <label for="phone">Telefon</label>
  <input id="phone" name="phone" type="tel" autocomplete="tel" required>

  <label for="email">Email (ixtiyoriy)</label>
  <input id="email" name="email" type="email" autocomplete="email">

  <label for="code">SMS-kod</label>
  <input id="code" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" required>

  <fieldset>
    <legend>Yetkazish usuli</legend>
    <label><input type="radio" name="delivery" value="courier" checked> Kuryer</label>
    <label><input type="radio" name="delivery" value="pickup"> Punktdan olish</label>
  </fieldset>

  <button>Buyurtma berish</button>
</form>
```
`type="number"` kodda yaramaydi: `012345` dagi nol yo‘qoladi, sichqoncha g‘ildiragi qiymatni o‘zgartiradi. `one-time-code` telefonda SMS’dan avtomatik to‘ldiradi.
:::
::::

:::: ex o‘rta | Narxlar jadvali
Uch shahar va ikki usul bo‘yicha yetkazish narxlari jadvalini tuzing: `caption`, `thead`, `tbody`, ustun va qator sarlavhalari `th` + `scope` bilan. Ustunlar: Shahar, Kuryer, Punkt. Qatorlar: Toshkent (20 000, 0), Samarqand (45 000, 25 000), Nukus (60 000, 35 000).
::: ans
```html
<table>
  <caption>Yetkazib berish narxi, so‘m</caption>
  <thead>
    <tr><th scope="col">Shahar</th><th scope="col">Kuryer</th><th scope="col">Punkt</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Toshkent</th><td>20 000</td><td>0</td></tr>
    <tr><th scope="row">Samarqand</th><td>45 000</td><td>25 000</td></tr>
    <tr><th scope="row">Nukus</th><td>60 000</td><td>35 000</td></tr>
  </tbody>
</table>
```
`scope` tufayli o‘quvchi har katakda “Samarqand, Punkt, 25 000” deydi. Jadval — faqat ma’lumot uchun, sahifa joylashuvi uchun emas.
:::
::::

:::: ex o‘rta | Rasmlarni to‘g‘ri yuklash
Uchta rasm bor: sahifa boshidagi katta banner (`banner.jpg`, 1200×500), pastdagi mahsulot (`choynak.jpg`, 600×600) va bezak chiziq (`naqsh.svg`, 600×20). Har biriga o‘lcham bering. Banner birinchi navbatda yuklansin (`fetchpriority="high"`, `lazy` emas) va `srcset` da kamida 2 ta kenglik + `sizes` bo‘lsin. Mahsulot `lazy`. Bezak ekran o‘quvchidan yashirin (`alt=""`).
::: ans
```html
<img src="banner.jpg"
     srcset="banner-600.jpg 600w, banner.jpg 1200w, banner-2400.jpg 2400w"
     sizes="100vw"
     width="1200" height="500" fetchpriority="high"
     alt="Yangi yil chegirmasi: hamma idishlar 20 % arzon">
<img src="choynak.jpg" width="600" height="600" loading="lazy" alt="Ko‘k gulli choynak">
<img src="naqsh.svg" width="600" height="20" alt="">
```
Birinchi ekrandagi rasmga `loading="lazy"` qo‘yish LCP’ni yarim soniyagacha yomonlashtiradi — juda keng tarqalgan xato.
:::
::::

:::: ex qiyin | JavaScript’siz oyna va akkordeon
Birorta skript yozmasdan: (1) “O‘chirish” tugmasi `dialog` ni modal qilib ochsin (`command="show-modal"`); oynaning sarlavhasi unga nom bersin (`aria-labelledby`), ichida `method="dialog"` formasi va “Bekor qilish” (`value="cancel"`) hamda “Ha, o‘chirish” (`value="ok"`) tugmalari bo‘lsin; (2) ikki savolli FAQ: bittasi ochilsa ikkinchisi yopilsin.
::: ans
```html
<button type="button" commandfor="del" command="show-modal">O‘chirish</button>
<dialog id="del" aria-labelledby="del-t">
  <h2 id="del-t">Vazifa o‘chirilsinmi?</h2>
  <form method="dialog">
    <button value="cancel" autofocus>Bekor qilish</button>
    <button value="ok">Ha, o‘chirish</button>
  </form>
</dialog>

<details name="faq"><summary>Qaytarib bo‘ladimi?</summary><p>30 kun ichida — ha.</p></details>
<details name="faq"><summary>Hamkasblar ko‘radimi?</summary><p>Yo‘q.</p></details>
```
Xavfli amalda fokus “Bekor qilish” da bo‘lsin: tasodifiy Enter hech narsani o‘chirmaydi. Natijani o‘qish kerak bo‘lsa — `dialog.returnValue`.
:::
::::

:::: ex qiyin | Yetti xatoni tuzating
Berilgan bo‘lakda yettita qulaylik xatosi bor. Hammasini tuzating, matnlarni va tartibni o‘zgartirmang.
::: ans
```html
<main>
  <h1>Profil</h1>
  <img src="aziz.jpg" width="80" height="80" alt="Aziz Karimov">
  <h2>Sozlamalar</h2>
  <label for="nick">Taxallus</label>
  <input id="nick" name="nick" aria-describedby="nick-xato" aria-invalid="true">
  <p id="nick-xato">Taxallus band. Boshqasini tanlang.</p>
  <button type="button">Saqlash</button>
  <button type="button" aria-label="Yopish">✕</button>
  <a href="/yordam">Yordam sahifasi</a>
</main>
```
Xatolar: `alt` yo‘q; `h1` dan `h4` ga sakrash; yorliq o‘rniga `placeholder`; xato matni maydonga bog‘lanmagan; `<div>` tugma; belgili tugmaning nomi yo‘q; “bu yerga” degan havola — matni ma’nosiz.
:::
::::

:::: ex oson | Qaysi teg?
Har biri uchun eng mos elementni ayting va sababini bir gapda yozing: 1) “Savatga qo‘shish”; 2) logo — bosh sahifaga olib boradi; 3) “Chegirma 31-dekabrgacha” dagi sana; 4) “Filtr” ochiladigan panel; 5) mahsulot xususiyatlari: nomi — qiymati; 6) qidiruv maydoni va tugmasi turgan blok.
::: ans
1. `<button type="button">` — amal, sahifa o‘zgarmaydi.
2. `<a href="/">` ichida `<img alt="Do‘kon.uz — bosh sahifa">` — manzilga o‘tish.
3. `<time datetime="2026-12-31">`.
4. `<details>`/`<summary>` yoki `<button popovertarget>` + `popover`.
5. `<dl>` + `<dt>`/`<dd>` — nom va qiymat juftliklari.
6. `<search>` ichida `<form>` — qidiruv belgisi (landmark).
:::
::::

::: q
1. Semantik teg nima beradi? `<div>` bilan bir xil ko‘rinsa ham, farqi nimada?
   = Brauzer, qidiruv tizimi va ekran o‘quvchi ma’noni tegdan oladi: sarlavhalar ro‘yxati, belgilar (landmark) orasida sakrash, tugmaning Enter/Space bilan ishlashi. `<div>` — ma’nosiz quti. [Farqni ko‘ring](#lab-semantika)
2. Qachon `<a>`, qachon `<button>`?
   = Manzil o‘zgarsa — `<a href>`: yangi tabda ochish, nusxalash mumkin. Shu sahifada amal bajarilsa — `<button>`. Form ichida oddiy tugmaga `type="button"`, aks holda u formani yuboradi.
3. `alt` qanday yoziladi? Bezak rasmda-chi?
   = Rasm bo‘lmasa uning o‘rnini bosadigan qisqa matn: nima ko‘rsatilgani va nega. “Rasm: …” deb boshlamang. Bezak rasmga `alt=""` — bo‘sh, lekin bor: aks holda o‘quvchi fayl nomini aytadi.
4. Rasmga `width` va `height` nega kerak, CSS baribir o‘lchamni beradi-ku?
   = Brauzer nisbatni oldindan biladi va joy ajratadi. Usiz rasm yuklanganda matn pastga sakraydi (CLS). CSS’da `height: auto` qoldirasiz.
5. Maydon serverga bormayapti. Nimani tekshirasiz?
   = Birinchi — `name` bormi: brauzer faqat `name` li maydonlarni yuboradi. Keyin — `disabled` emasmi (yuborilmaydi), `form` ichidami, `<button>` turi `submit` mi.
6. `type="number"` nega karta raqami va SMS-kod uchun yaramaydi?
   = Bu **son** maydoni: boshidagi nollar yo‘qoladi, g‘ildirak qiymatni o‘zgartiradi, uzun raqam yaxlitlanadi. Raqamli klaviatura kerak bo‘lsa: `inputmode="numeric"` + `pattern` + `autocomplete="one-time-code"`.
7. Brauzer tekshiruvi (`required`, `pattern`) bo‘lsa, serverda tekshirish kerakmi?
   = Doim. Brauzer tekshiruvi foydalanuvchiga qulaylik, uni o‘chirish yoki so‘rovni to‘g‘ridan-to‘g‘ri yuborish oson. Xavfsizlik chegarasi — server.
8. `<dialog>` ni `showModal` bilan ochish oddiy `<div>` oynadan nimasi bilan yaxshi?
   = Fokus ichkarida qoladi, orqa fon bosilmaydi, Esc yopadi, yopilganda fokus joyiga qaytadi, hamma narsaning ustida chiqadi. Bularni `<div>` da qo‘lda yozish kerak va ko‘pincha xato yoziladi.
9. ARIA’ning birinchi qoidasi nima?
   = Tayyor HTML element bo‘lsa, ARIA ishlatmang. ARIA faqat **e’lon** qiladi, xatti-harakat qo‘shmaydi: `role="button"` Enter’ni ishlatib bermaydi.
10. Sahifaning qulayligini besh daqiqada qanday tekshirasiz?
   = Faqat klaviatura bilan yurib chiqish (fokus ko‘rinadimi), 200 % kattalashtirish, kontrast, rasmsiz o‘qish, Lighthouse/axe. Avtomatik vosita muammolarning taxminan uchdan birini topadi.
11. `lang="uz"` va `viewport` meta-tegi nima uchun?
   = `lang` — to‘g‘ri talaffuz, bo‘g‘inlash va tarjima taklifi. `viewport` — telefon sahifani haqiqiy kengligida chizadi; usiz 980 pikselga cho‘zib, kichraytirib ko‘rsatadi.
:::

::: src
- [MDN: HTML](https://developer.mozilla.org/en-US/docs/Web/HTML)
- [HTML Living Standard](https://html.spec.whatwg.org/multipage/)
- [web.dev: Learn Forms](https://web.dev/learn/forms)
- [web.dev: Learn Accessibility](https://web.dev/learn/accessibility)
- [Baseline: yangi qo‘shilgan imkoniyatlar](https://web-platform-dx.github.io/web-features-explorer/newly-available)
- [WCAG 2.2 — tezkor ma’lumotnoma](https://www.w3.org/WAI/WCAG22/quickref/)
- [HTML: The Bad Parts](https://htmhell.dev/)
:::
