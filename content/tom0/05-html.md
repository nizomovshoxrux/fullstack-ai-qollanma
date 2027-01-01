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
lead: HTML — sahifada nima borligini brauzerga aytadigan til: bu sarlavha, bu rasm, bu tugma. Bu bobda har teg va atributning vazifasini, forma yozishni va sahifani hamma — klaviatura yoki ekran o‘quvchi bilan ishlaydigan odam ham — foydalana oladigan qilishni o‘rganasiz.
---

::: oddiy hujjat / HTML / nima borligi | laptop / Brauzer / sahifa yasaydi | odam / O‘quvchi / tushunadi
Uyning chizmasida “bu — oshxona, bu — eshik” deb yozilgan bo‘ladi. Rangi va mebeli keyin. HTML ham shunday: “bu sarlavha, bu tugma, bu rasm”. To‘g‘ri yozilsa, ko‘zi ojiz odamga ovoz bilan o‘qib beradigan dastur ham, qidiruv tizimi ham sahifani tushunadi.
- Sahifa va forma yozasiz
- Klaviatura bilan ham ishlaydigan qilasiz
- Har tegni o‘z vazifasida ishlatasiz
:::

## Skelet va elementlar

**Nima bu.** HTML (HyperText Markup Language) — sahifa tuzilishini yozadigan til. Unda “bu matn — sarlavha”, “bu — rasm”, “bu — tugma” deb belgilanadi. Dasturlash tili emas: hisoblamaydi va qaror qabul qilmaydi, faqat tasvirlaydi.

**Uch til — uch vazifa.** Bitta “Savatga qo‘shish” tugmasi misolida:

| Til | Vazifasi | Tugma misolida |
|---|---|---|
| HTML | Nima borligini aytadi | “Bu yerda tugma bor, ustida ‘Savatga qo‘shish’ deb yozilgan” |
| CSS | Ko‘rinishini beradi | “Tugma ko‘k, burchaklari yumaloq” |
| JavaScript | Harakatini belgilaydi | “Bosilganda mahsulot savatga qo‘shilsin” |

**Element nima.** Sahifadagi har bir bo‘lak — element. U ochuvchi teg, mazmun va yopuvchi tegdan iborat. Quyida bitta havolani qismlarga ajratib ko‘ramiz:

::: sim html-element | Har qismni bosing: u nima deb ataladi, nima qiladi va bo‘lmasa nima bo‘ladi.
:::

Har qanday HTML sahifa quyidagi qolipdan boshlanadi. `<head>` ichidagilar sahifada ko‘rinmaydi — ular brauzer va qidiruv tizimi uchun ma’lumot. Foydalanuvchi ko‘radigan hamma narsa `<body>` ichida yoziladi.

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

::: izoh
`<!doctype html>` :: Brauzerga “bu — zamonaviy HTML” deb aytadi. Yozilmasa, brauzer 1990-yillardagi eski qoidalar bilan ishlaydi va o‘lchamlar siz kutgandek chiqmaydi.
`<html lang="uz">` :: Butun sahifani o‘rab turadi. `lang="uz"` — matn o‘zbekcha. Bo‘lmasa, ekran o‘quvchi matnni inglizcha talaffuzda o‘qiydi.
`<meta charset="utf-8">` :: Harflar qanday kodlanganini aytadi. Bo‘lmasa, `O‘zbek` o‘rniga `Oâ€˜zbek` kabi buzilgan belgilar chiqishi mumkin.
`<meta name="viewport"…` :: Telefonda sahifa ekran kengligiga moslansin. Bo‘lmasa, telefon sahifani kompyuterdagidek keng deb hisoblaydi va juda mayda qilib ko‘rsatadi.
`<title>Savatcha — Do‘kon.uz</title>` :: Sahifa nomi. Brauzer tabida, xatcho‘pda va Google natijasida shu yozuv chiqadi.
`<meta name="description"…` :: Sahifa haqida bir-ikki gap. Google uni sarlavha ostida ko‘rsatishi mumkin.
`<link rel="stylesheet"…` :: Ko‘rinish yozilgan CSS faylini ulaydi.
`<script type="module"…` :: JavaScript faylini ulaydi. `type="module"` bo‘lgani uchun u sahifa chizilishini to‘xtatib turmaydi va HTML to‘liq o‘qilgandan keyin ishga tushadi.
`<body>` :: Ekranda ko‘rinadigan hamma narsa shu yerda.
:::

## Ma’noli teglar

**Nima bu.** Ma’noli (semantik) teg — nomidan vazifasi bilinadigan teg: `<nav>` — menyu, `<button>` — tugma, `<main>` — asosiy mazmun. `<div>` esa ma’nosiz: u shunchaki quti.

**Nega kerak.** Sahifani faqat odam emas, dasturlar ham o‘qiydi: qidiruv tizimi, brauzerning o‘zi va **ekran o‘quvchi** — ko‘zi ojiz odamga sahifani ovoz chiqarib o‘qib beradigan dastur. Ular rang va joylashuvga emas, tegga qaraydi. Menyu `<div>` bilan yozilsa, ko‘zga menyu, dasturlar uchun esa oddiy matn bo‘ladi.

::: sim semantika | Besh qatorni birma-bir to‘g‘rilang. Har safar Tab va Enter’ni bosib, ekran o‘quvchi nima deyishini ko‘ring.
:::

Sahifaning katta qismlari uchun ham alohida teglar bor:

::: sim sahifa-qismlari | Sahifani aylantiring va har qismni ko‘tarib, vazifasini o‘qing.
:::

::: api <a href> · <button> ¦ eng ko‘p adashtiriladigan juftlik
**Nima bu.** `<a>` — boshqa sahifaga olib boradigan havola. `<button>` — shu sahifada biror ishni bajaradigan tugma. Ikkalasini CSS bilan bir xil ko‘rinishga keltirish mumkin, shuning uchun ko‘p adashtiriladi.

**Qaysi birini tanlash.** Bosilganda manzil o‘zgarsa — havola. Sahifada biror narsa sodir bo‘lsa (savatga qo‘shildi, oyna ochildi) — tugma.

```html
<a href="/buyurtma/42">Buyurtmani ko‘rish</a>
<button type="button">Savatga qo‘shish</button>
```

::: izoh
`href="/buyurtma/42"` :: Bosilganda ochiladigan manzil. Havolani yangi tabda ochish yoki manzilini nusxalash mumkin.
`type="button"` :: “Oddiy tugma” degani. Bu muhim: `<form>` ichidagi tugma `type` siz yozilsa, standart qiymati `submit` bo‘ladi va bosilganda formani yuborib yuboradi.
:::

`<div onclick>` bilan ham tugma yasash mumkindek ko‘rinadi, lekin unga klaviatura bilan o‘tib bo‘lmaydi va ekran o‘quvchi uni tugma deb aytmaydi.
:::

::: api <h1>–<h6> · <ul> · <table> · <time> · <figure> ¦ tarkib
**Nima bu.** Matnni tartibga soladigan teglar. Har biri o‘z ichidagi narsaning turini bildiradi: sarlavha, ro‘yxat, jadval, sana, izohli rasm.
```html
<h2>Yetkazib berish</h2>
<ul><li>Toshkent — 1 kun</li><li>Viloyatlar — 3 kun</li></ul>

<figure>
  <img src="xarita.png" alt="Yetkazish hududlari: 12 viloyat" width="800" height="450">
  <figcaption>2026-yil dekabr holati</figcaption>
</figure>

<p>Chegirma <time datetime="2026-12-31T23:59+05:00">31-dekabrgacha</time></p>
```

::: izoh
`<h2>` :: Bo‘lim sarlavhasi. `<h1>` — sahifaning bosh sarlavhasi, `<h2>` — bo‘limlar, `<h3>` — bo‘lim ichidagi mavzular.
`<ul>`, `<li>` :: `<ul>` — belgili ro‘yxat, ichidagi har `<li>` — uning bitta bandi. Ekran o‘quvchi “ro‘yxat, 2 ta element” deb aytadi. Raqamli ro‘yxat uchun `<ol>` ishlatiladi.
`<figure>`, `<figcaption>` :: Rasm va uning ostidagi izohni birga saqlaydi: `<figcaption>` aynan shu rasmga tegishli ekani bilinadi.
`datetime="2026-12-31T23:59+05:00"` :: Odam “31-dekabrgacha” deb o‘qiydi, dastur esa aniq vaqtni shu atributdan oladi. `+05:00` — Toshkent vaqti.
:::

**Ko‘p uchraydigan xato.** Sarlavha darajasini harf kattaligiga qarab tanlash. `<h2>` dan keyin `<h3>` keladi, `<h4>` ga sakralmaydi: daraja mundarijadagi o‘rnini bildiradi, harf o‘lchamini esa CSS beradi.
:::

## Rasm

**Nima bu.** `<img>` sahifaga rasm qo‘yadi. Uning mazmuni bo‘lmaydi, shuning uchun yopuvchi tegi ham yo‘q: hammasi atributlarda yoziladi.

**Nega alohida bo‘lim.** Ko‘p sahifalarda yuklanadigan ma’lumotning katta qismi rasmga to‘g‘ri keladi. Quyidagi atributlar rasmni tez yuklaydi, matn sakrab ketishining oldini oladi va rasmni ko‘rmaydigan odamga ham tushunarli qiladi.

```html
<img
  src="/img/choynak-800.avif"
  srcset="/img/choynak-400.avif 400w, /img/choynak-800.avif 800w, /img/choynak-1600.avif 1600w"
  sizes="(max-width: 600px) 100vw, 50vw"
  width="800" height="600"
  alt="Ko‘k gulli rishton choynagi"
  loading="lazy">
```

::: izoh
Bitta rasm, lekin uch xil kenglikda tayyorlangan. Brauzer ekranga qarab keraklisini o‘zi tanlaydi.
`src` :: Rasm fayli manzili. Brauzer `srcset` dan tanlay olmasa, shuni yuklaydi.
`srcset` :: Tayyor nusxalar ro‘yxati. `400w` — “bu faylning kengligi 400 piksel” degani. Telefon kichik faylni oladi, internet tejaladi.
`sizes` :: Rasm ekranda qancha joy egallashini aytadi: 600 pikselgacha bo‘lgan ekranda butun kenglikni (`100vw`), kattaroq ekranda yarmini (`50vw`). Brauzer shunga qarab `srcset` dan mos faylni tanlaydi.
`width="800" height="600"` :: Rasm hali yuklanmasdan brauzer unga joy ajratib qo‘yadi. Bo‘lmasa, rasm kelganda pastdagi matn birdan surilib ketadi (bu hodisa **CLS** deyiladi).
`alt` :: Rasm o‘rnini bosadigan matn: ekran o‘quvchi uni o‘qiydi, rasm yuklanmasa ekranda chiqadi. Rasm faqat bezak bo‘lsa, `alt=""` deb bo‘sh qoldiring.
`loading="lazy"` :: Rasm foydalanuvchi unga yaqinlashgandagina yuklanadi. Ekranning pastidagi rasmlar uchun foydali.
:::

::: warn Birinchi ekrandagi katta rasmga `lazy` qo‘ymang
Foydalanuvchi sahifani ochishi bilan ko‘radigan rasm darhol yuklanishi kerak. `lazy` uni kechiktiradi. Aksincha, unga `fetchpriority="high"` qo‘ying: brauzer uni birinchi navbatda yuklaydi.
:::

## Formalar

**Nima bu.** `<form>` — foydalanuvchidan ma’lumot olib, serverga yuboradigan qism: ro‘yxatdan o‘tish, qidiruv, buyurtma. Ichida maydonlar (`<input>`), ularning nomlari (`<label>`) va yuborish tugmasi bo‘ladi.

**Nima uchun atributlar ko‘p.** Har maydonga unga nima yozilishini aytsangiz, brauzer ko‘p ishni o‘zi qiladi: kerakli klaviaturani ochadi, saqlangan ma’lumotni to‘ldiradi, noto‘g‘ri yozilganini ko‘rsatadi.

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

::: izoh
Ro‘yxatdan o‘tish formasi: email, parol va yetkazish usuli so‘raladi.
`method="post"`, `action="/royxat"` :: Tugma bosilganda ma’lumot shu saytning `/royxat` manziliga yuboriladi. `post` — ma’lumot manzil qatorida ko‘rinmaydi, so‘rov ichida ketadi.
`<label for="email">` :: Maydonning nomi. `for` qiymati maydonning `id` siga teng bo‘lsa, ikkisi bog‘lanadi: nomni bossangiz ham maydon ochiladi, ekran o‘quvchi maydon nomini aytadi.
`name="email"` :: Serverga ketadigan kalit: `email=ali@misol.uz`. **`name` yozilmagan maydon umuman yuborilmaydi.**
`type="email"` :: Maydon turi. Telefonda `@` belgisi bor klaviatura chiqadi, `@` siz yozilsa, brauzer yuborishga qo‘ymaydi. Boshqa turlar: `tel`, `number`, `date`, `search`, `url`.
`autocomplete="email"` :: Brauzer saqlab qo‘ygan emailni taklif qiladi. Parolda `new-password` — “yangi parol o‘ylab top”, `current-password` — “saqlangan parolni qo‘y”.
`required` :: Bo‘sh qoldirilsa, forma yuborilmaydi.
`minlength="12"` :: Kamida 12 belgi yozilishi kerak.
`aria-describedby="email-izoh"` :: Maydonni pastdagi izoh matniga bog‘laydi: ekran o‘quvchi maydonga o‘tganda izohni ham o‘qiydi.
`<fieldset>`, `<legend>` :: Bir savolga tegishli maydonlar guruhi va guruhning nomi: “Yetkazish usuli”.
`type="radio" name="usul"` :: Bir nechta variantdan bittasini tanlash. `name` bir xil bo‘lgani uchun brauzer faqat bittasini belgilashga ruxsat beradi. `checked` — boshida tanlangani.
:::

Yana ikki foydali atribut:

| Atribut | Nima qiladi | Qachon kerak |
|---|---|---|
| `inputmode="numeric"` | Telefonda raqamli klaviatura ochadi, lekin maydon matnligicha qoladi | Karta raqami, SMS-kod, STIR. Bu yerda `type="number"` yaramaydi: u boshidagi nollarni yo‘qotadi |
| `pattern="[0-9]{6}"` | Yozilgan matn shu qolipga mos kelishini tekshiradi | Aniq shakli bor qiymatlar: 6 xonali kod |

::: warn Brauzer tekshiruvi foydalanuvchiga yordam, himoya emas
`required` va `type="email"` halol foydalanuvchining xatosini tez ko‘rsatadi. Lekin ularni brauzerning DevTools oynasida o‘chirib tashlash yoki so‘rovni formasiz, `curl` bilan yuborish mumkin. Shuning uchun server hamma maydonni **qaytadan** tekshiradi: [2-tom](#t2-bob-3).
:::

**Xato xabarini qanday yozish kerak.** Uch qoida:

1. Xabar maydonga bog‘lansin: maydonga `aria-invalid="true"` (qiymat noto‘g‘ri) va `aria-describedby` (xabar matnining `id` si) yoziladi. Shunda ekran o‘quvchi xatoni ham aytadi.
2. Faqat qizil rangga ishonmang: rangni ajrata olmaydigan odamlar bor. Yoniga matn yoki belgi qo‘ying.
3. Nima qilish kerakligini yozing. “Noto‘g‘ri format” emas, “Raqam +998 bilan boshlanib, 12 ta raqamdan iborat bo‘lsin”.

## JavaScript’siz interaktivlik

**Nima bu.** Oyna, ochiladigan menyu va “savol-javob” ro‘yxati uchun ilgari JavaScript yozilardi. Endi brauzerning o‘zida shular uchun tayyor teg va atributlar bor. Siz faqat HTML yozasiz, ochish-yopish va klaviatura bilan ishlashni brauzer bajaradi.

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

::: izoh
Uchta tayyor narsa: ustiga chiqadigan oyna, kichik menyu va ochilib-yopiladigan savollar.
`<dialog id="savat"…` :: Sahifa ustida ochiladigan oyna. Boshida yopiq turadi va ko‘rinmaydi.
`commandfor="savat" command="show-modal"` :: Tugmani oynaga ulaydi: `commandfor` — qaysi element (`id` si bo‘yicha), `command` — nima qilish. Bosilganda oyna ochiladi, orqadagi sahifa bosilmaydigan bo‘ladi, Esc oynani yopadi.
`closedby="any"` :: Oynadan tashqarini bossa ham yopilsin.
`aria-labelledby="savat-t"` :: Oynaning nomi `id="savat-t"` bo‘lgan sarlavhadan olinadi. Ekran o‘quvchi oyna ochilganda uni aytadi.
`<form method="dialog">` :: Bu forma serverga hech narsa yubormaydi, faqat oynani yopadi.
`popovertarget="menyu"` :: `id="menyu"` bo‘lgan bo‘lakni ochadi va yopadi. `popover` atributi bor element hamma narsaning ustida chiqadi, tashqarisi bosilsa, yopiladi.
`<details name="faq">` :: Bosilganda ochiladigan savol. `<summary>` — doim ko‘rinib turadigan qismi. `name` bir xil bo‘lsa, biri ochilganda ikkinchisi yopiladi.
:::

**Qachon qaysi biri.** Foydalanuvchi javob bermaguncha davom etolmaydigan holat (“O‘chirilsinmi?”) — `<dialog>` va `show-modal`. Menyu yoki qo‘shimcha ma’lumot — `popover`. Uzun matnni qismlab yashirish — `<details>`.
:::

::: new 2026-yilda hamma asosiy brauzerda ishlay boshlaganlar
- `field-sizing: content` — `<textarea>` yozilgan matnga qarab o‘zi kattalashadi (iyun).
- `:open` — CSS’da ochiq turgan `<details>` yoki `<dialog>` ni tanlash (may).
- `anchor-name` — menyu yoki maslahat oynasini tugma yoniga “bog‘lab” qo‘yish (dekabr).
- `<dialog closedby>` — oynani tashqarisini bosib yopish (14-dekabr).

Biror imkoniyat hamma brauzerda bor-yo‘qligini [webstatus.dev](https://webstatus.dev) da tekshiring: “Baseline” belgisi — Chrome, Edge, Firefox va Safari’ning hammasida ishlaydi degani.
:::

## Qulaylik (accessibility)

**Nima bu.** Qulaylik (accessibility, qisqacha a11y) — saytdan har xil sharoitdagi odam foydalana olishi: ko‘zi ojiz, sichqoncha ushlay olmaydigan, rangni ajratmaydigan yoki quyoshda telefon ekranini yaxshi ko‘rmayotgan odam.

**Nega kerak.** Bu odamlar ham mijoz. Yevropa Ittifoqida esa 2025-yildan qonun talabi (European Accessibility Act). Yaxshi tomoni: to‘g‘ri teg ishlatsangiz, ishning katta qismi o‘zi bajariladi.

Saytingizni besh daqiqada tekshirish:

1. **Faqat klaviatura bilan ishlating.** Tab bilan hamma tugma va maydonga yetib boring. Hozir qaysi element tanlangani ko‘rinib turibdimi (bu belgi **fokus** deyiladi)? Ochilgan oynadan Esc bilan chiqiladimi?
2. **Sahifani 200 % kattalashtiring** (Ctrl va +). Matn kesilib qolmaydimi, sahifa yon tomonga surilmaydimi?
3. **Kontrastni tekshiring.** Matn va fon rangi orasidagi farq oddiy matnda kamida 4,5:1, katta matnda 3:1 bo‘lsin. Nisbatni DevTools ko‘rsatadi.
4. **Rasmlarni o‘chirib ko‘ring.** O‘rniga chiqqan `alt` matnlardan sahifa mazmuni tushunarlimi?
5. **Lighthouse yoki axe’ni ishga tushiring.** Bu dasturlar xatolarning taxminan uchdan birini avtomatik topadi, qolganini yuqoridagi qadamlar bilan o‘zingiz topasiz.

::: api aria-label · aria-describedby · aria-live · aria-expanded ¦ ARIA
**Nima bu.** ARIA — nomi `aria-` bilan boshlanadigan atributlar. Ular ekranda hech narsani o‘zgartirmaydi, faqat ekran o‘quvchiga qo‘shimcha ma’lumot beradi: nomi, holati, izohi.

**Qachon kerak.** Oddiy HTML yetmaganda. Mos teg bo‘lsa, ARIA shart emas: `<button>` ni brauzer o‘zi tugma deb e’lon qiladi. Aksincha, `<div role="button">` yozsangiz, klaviatura bilan bosilishini ham o‘zingiz dasturlashingiz kerak bo‘ladi.

```html
<button aria-label="Yopish">✕</button>            <!-- faqat belgili tugmaga nom -->
<div role="status" aria-live="polite"></div>       <!-- “Saqlandi” xabari o‘qib eshittiriladi -->
<button aria-expanded="false" aria-controls="m">Filtr</button>
```

::: izoh
`aria-label="Yopish"` :: Tugmada faqat `✕` belgisi bor. Usiz ekran o‘quvchi “ko‘paytirish belgisi, tugma” kabi tushunarsiz narsa aytadi. `aria-label` tugmaga nom beradi: “Yopish, tugma”.
`aria-live="polite"` :: Bu yerdagi matn o‘zgarsa, ekran o‘quvchi uni o‘zi o‘qisin. “Saqlandi” kabi xabarlar uchun. `polite` — odam eshitayotgan gapni bo‘lmasdan, navbati bilan.
`aria-expanded="false"` :: Tugma ochadigan qism hozir yopiq. Ochilganda JavaScript bu qiymatni `true` ga o‘zgartirishi kerak.
`aria-controls="m"` :: Tugma qaysi bo‘lakni ochib-yopishi: `id="m"` bo‘lgan element.
:::
:::

::: warn Noto‘g‘ri ARIA — umuman yozmagandan yomonroq
`role="button"` deb yozilgan, lekin Enter bosilganda ishlamaydigan elementni ekran o‘quvchi “tugma” deb aytadi. Foydalanuvchi bosadi — hech narsa bo‘lmaydi.
:::

## Qidiruv va ulashish

**Nima bu.** `<head>` ichidagi bu teglar sahifada ko‘rinmaydi. Ularni ikki xil dastur o‘qiydi: qidiruv tizimi (Google natijasida nima chiqishi) va messenjer (Telegram’da havola yuborilganda qanday kartochka ko‘rinishi).

```html
<title>Ko‘k rishton choynagi, 1,2 l — Do‘kon.uz</title>
<meta name="description" content="Qo‘lda bo‘yalgan, yetkazib berish 1 kun. 180 000 so‘m.">
<link rel="canonical" href="https://dokon.uz/choynak-kok">
<meta property="og:title" content="Ko‘k rishton choynagi">
<meta property="og:image" content="https://dokon.uz/og/choynak-kok.jpg">
```

::: izoh
`<title>` :: Google natijasidagi ko‘k sarlavha va brauzer tabidagi nom. Har sahifada boshqa bo‘lsin, 60 belgidan oshmasin — uzunini Google qirqib qo‘yadi.
`name="description"` :: Google’da sarlavha ostida chiqishi mumkin bo‘lgan matn.
`rel="canonical"` :: Bitta mahsulot bir nechta manzilda ochilsa (`?utm=…`, `?rang=kok`), qaysi biri asosiy ekanini qidiruv tizimiga aytadi.
`og:title`, `og:image` :: Telegram yoki Facebook’da havola yuborilganda chiqadigan kartochkaning sarlavhasi va rasmi. Rasm manzili `https://` bilan **to‘liq** yozilishi kerak.
:::

**Bu teglar qayerda paydo bo‘lishi muhim.** Ko‘p dastur (messenjerlar ham) JavaScript’ni bajarmaydi: serverdan kelgan HTML’ni o‘qiydi, xolos. Faqat brauzerda chiziladigan saytda (SPA) ular bo‘sh sahifani ko‘radi. Shuning uchun bu teglar serverda yozilishi kerak — buni qanday qilish [1-tom, Nuxt bobida](#bob-6).

Mahsulot, maqola yoki savol-javob sahifasiga **JSON-LD** ham qo‘shiladi. Bu — sahifa haqidagi ma’lumotning Google tushunadigan shakli: narxi, bahosi, muallifi. U bo‘lsa, natijada yulduzcha yoki narx chiqishi mumkin.

## Tipik xatolar

| Nima yozilgan | Nima yomon bo‘ladi | Qanday yozish kerak |
|---|---|---|
| `<div onclick>` | Klaviatura bilan bosib bo‘lmaydi, ekran o‘quvchi tugma deb aytmaydi | `<button type="button">` |
| Yorliq o‘rniga faqat `placeholder` | Birinchi harf yozilishi bilan namuna yo‘qoladi va maydonda nima so‘ralgani esdan chiqadi | `<label for>` |
| Maydonda `name` yo‘q | Yozilgan qiymat serverga yuborilmaydi | `name="phone"` |
| Form ichida `type` siz `<button>` | Bosilganda forma kutilmaganda yuborilib ketadi | `type="button"` |
| Bir xil `id` ikki marta | `<label>` va `#` havola faqat birinchisini topadi, ikkinchisi ishlamaydi | Har `id` sahifada bitta bo‘lsin |
| `<a>` ichida `<button>` | Bosilganda qaysi biri ishlashi noaniq, HTML qoidasiga ham zid | Bittasini tanlash |
| `<p>` ichida `<div>` | Brauzer `<p>` ni `<div>` oldida o‘zi yopib qo‘yadi, tuzilish siz yozgandek chiqmaydi | `<div>` ichida `<p>` |
| `maximum-scale=1` | Telefonda sahifani kattalashtirib bo‘lmaydi | Olib tashlash |

## Xavfsizlik

::: sec Hujum va himoya
- **XSS** — begona odam saytingizda o‘z JavaScript kodini ishga tushirishi. Foydalanuvchi yozgan matnni sahifaga `innerHTML` bilan qo‘ysangiz, matn ichidagi `<script>` yoki `onerror` ishlab ketishi mumkin. `textContent` ishlating: u hamma narsani oddiy matn deb chiqaradi. Batafsil — [1-tom](#bob-9).
- **Yashirin maydon** (`type="hidden"`) maxfiy emas: DevTools’da ko‘rinadi va o‘zgartiriladi. Narx yoki `isAdmin` kabi qiymatni u yerga yozmang, serverning o‘zi hisoblasin.
- **`<iframe>`** — sahifa ichida boshqa saytni ochish. Begona sayt bo‘lsa, `sandbox` atributi bilan uning huquqlarini cheklang: `<iframe sandbox="allow-scripts" src="…">` faqat skript ishlatishga ruxsat beradi.
- **Tashqi skript** — boshqa serverdan yuklanadigan JavaScript. `integrity` atributiga faylning kutilgan “barmoq izi” (xesh) yoziladi: fayl o‘zgartirilgan bo‘lsa, brauzer uni ishga tushirmaydi. Bu SRI deyiladi.
- **`target="_blank"`** — havolani yangi tabda ochadi. Zamonaviy brauzerda xavfsiz. `rel="noreferrer"` qo‘shilsa, ochilgan sayt foydalanuvchi qaysi sahifangizdan kelganini bilmaydi.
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
Buyurtma formasini yozing (`method="post"`). Maydonlar:

- ism — `name`
- telefon — `phone`
- email — `email`, to‘ldirish shart emas
- SMS-kod — `code`, 6 ta raqam
- yetkazish usuli — `delivery`: `courier` yoki `pickup`, radio tugmalar
- yuborish tugmasi

Shartlar:

- har maydonga bog‘langan `<label>`, to‘g‘ri `type` va `autocomplete`;
- to‘ldirilishi shart bo‘lganlarida `required`;
- radio tugmalar `fieldset` va `legend` ichida;
- SMS-kod telefonda raqamli klaviatura ochsin, lekin `type="number"` bo‘lmasin.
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
Uchta rasm bor. Har biriga o‘lcham yozing va o‘ziga mos usulda yuklang:

- **Banner** (`banner.jpg`, 1200×500, sahifa boshida) — birinchi bo‘lib yuklansin: `fetchpriority="high"`, `lazy` emas. `srcset` da kamida 2 ta kenglik va `sizes` bo‘lsin.
- **Mahsulot** (`choynak.jpg`, 600×600, pastda) — `lazy`: ekranga yaqinlashganda yuklansin.
- **Bezak chiziq** (`naqsh.svg`, 600×20) — ekran o‘quvchi uni o‘qimasin: `alt=""`.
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
Har biri uchun eng mos elementni ayting va sababini bir gapda yozing:

1. “Savatga qo‘shish”
2. logo — bosh sahifaga olib boradi
3. “Chegirma 31-dekabrgacha” dagi sana
4. “Filtr” ochiladigan panel
5. mahsulot xususiyatlari: nomi — qiymati
6. qidiruv maydoni va tugmasi turgan blok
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
