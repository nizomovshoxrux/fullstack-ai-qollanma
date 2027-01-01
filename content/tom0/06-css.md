---
num: 6
title: CSS: kaskad, joylashuv, responsiv dizayn
short: CSS
en: CSS — cascade, box model, Flexbox, Grid, responsive and states
zone: amber
zonename: Sahifa
roadmap: Frontend: CSS
time: 8–10 soat
versions: CSS Baseline 2026 · Tailwind 4 bilan mos
lead: CSS sahifaning ko‘rinishini belgilaydi: rang, o‘lcham, joylashuv. Uch narsani tushunsangiz, qolgani osonlashadi: bir nechta qoidadan qaysi biri ishlaydi (kaskad), element qancha joy oladi (quti modeli) va elementlar qanday joylashadi (Flexbox va Grid). Bobda har birini o‘zingiz o‘zgartirib ko‘rasiz.
---

::: oddiy hujjat / HTML / nima bor | konveyer / CSS / qanday ko‘rinadi | telefon / Ekran / joylashadi
Bitta xonani ikki xil bezash mumkin: devor rangi, mebel joyi, oraliq. Xona o‘sha, ko‘rinishi boshqa. CSS — shu bezak. Eng ko‘p savol uchta: qaysi qoida yutadi, narsa qancha joy oladi va kichik xonaga (telefonga) qanday sig‘adi.
- Elementlarni qator va ustunlarga joylaysiz
- Telefonda ham, kompyuterda ham chiroyli sahifa yasaysiz
- “Nega rangi o‘zgarmadi?” degan savolga javob topasiz
:::

## Selektor va kaskad

**Nima bu.** CSS qoidasi ikki qismdan iborat: **selektor** — qaysi elementlarga tegishli, jingalak qavs ichida — ular qanday ko‘rinsin. `.card { padding: 16px }` — “`class="card"` bo‘lgan hamma elementning ichki bo‘sh joyi 16 piksel bo‘lsin”.

**Kaskad nima.** Bitta elementga bir nechta qoida to‘g‘ri kelishi mumkin: biri uni ko‘k, ikkinchisi yashil qilmoqchi. Brauzer bittasini tanlaydigan tartib **kaskad** deyiladi.

```css
.card { padding: 16px; border-radius: 12px }     /* sinf — asosiy usul */
.card > h2 { margin: 0 }                         /* bevosita bola */
.card:hover { box-shadow: 0 8px 24px #0002 }     /* holat */
.card:has(img) { padding-top: 0 }                /* ichida rasm bor kartochka */
input:user-invalid { border-color: crimson }     /* foydalanuvchi tegib, xato qoldirgan */
.list > li + li { margin-top: 8px }              /* birinchisidan boshqalari */
```

::: izoh
`.card` :: Nuqta — sinf (class) bo‘yicha tanlash. HTML’da `class="card"` yozilgan hamma element. Eng ko‘p ishlatiladigan selektor.
`.card > h2` :: Faqat `.card` ning **bevosita** ichida turgan `<h2>`. Yana ichkaridagilariga tegmaydi.
`.card:hover` :: Sichqoncha kartochka ustida turgan payt. `:` bilan boshlanadiganlar — elementning holati.
`#0002` :: Soya rangi: qora, deyarli shaffof. Oxirgi raqam — shaffoflik.
`.card:has(img)` :: Ichida rasm **bor** kartochka.
`input:user-invalid` :: Foydalanuvchi to‘ldirib, noto‘g‘ri yozgan maydon. Hali tegilmagan maydon qizarmaydi.
`.list > li + li` :: Oldida boshqa `<li>` turgan `<li>`, ya’ni birinchisidan boshqa hammasi. Orasiga masofa qo‘yish uchun.
:::

::: sim kaskad | `#buy` ni yoqing, keyin `.btn` ga `!important` bering. So‘ng uni `@layer base` ga olib boring — kim yutadi?
:::

Brauzer to‘rt narsani **shu tartibda** solishtiradi. Birinchi farq topilgan joyda to‘xtaydi:

1. **Muhimlik.** `!important` yozilgan qoida yutadi.
2. **Qatlam.** `@layer` ga solinmagan qoida solinganidan kuchli. Ikkalasi ham qatlamda bo‘lsa, keyin e’lon qilingan qatlam yutadi.
3. **Aniqlik** (specificity) — selektor qanchalik aniq ko‘rsatgani. Uchta son bilan hisoblanadi: nechta `#id`, nechta sinf, nechta teg. Chapdan solishtiriladi: bitta sinf `(0,1,0)` yigirmata tegdan `(0,0,20)` ham kuchli.
4. **Tartib.** Hammasi teng bo‘lsa, kodda pastroqda yozilgani yutadi.

::: api @layer · :where() · :is() ¦ kaskadni boshqarish
**Nima bu.** `@layer` — qoidalarni qatlamlarga ajratish. Qaysi qatlam kuchliroq ekanini o‘zingiz belgilaysiz, selektorning aniqligi esa ahamiyatini yo‘qotadi.

```css
@layer reset, base, ui;                 /* tartib shu yerda belgilanadi */
@layer base { a { color: var(--link) } }
@layer ui   { .btn { background: var(--brand) } }

:where(ul, ol).toza { padding: 0 }      /* :where aniqligi doim 0 — ustidan yozish oson */
```

::: izoh
`@layer reset, base, ui;` :: Qatlamlar ro‘yxati. Keyin yozilgani kuchliroq: `ui` `base` dan, `base` `reset` dan yutadi.
`@layer base { a {…` :: Shu qoidani `base` qatlamiga soladi.
`:where(ul, ol).toza` :: `ul` yoki `ol`, sinfi `toza`. `:where()` ichidagilar aniqlikka hisoblanmaydi, shuning uchun bu qoidani keyin oson almashtirsa bo‘ladi. `:is()` ham shunday yoziladi, lekin aniqlikka hisoblanadi.
:::

**Nega kerak.** Tayyor kutubxona o‘z tugmasiga rang bergan, siz esa boshqa rang xohlaysiz. Kutubxonani `@layer vendor` ga solsangiz, sizning oddiy `.btn` qoidangiz doim yutadi va `!important` yozish shart bo‘lmaydi. Tailwind 4 ham shunday ishlaydi: `theme, base, components, utilities`.
:::

**Meros nima.** Ba’zi xossalar ota elementdan ichidagilarga o‘tadi: matnga tegishlilari (`color`, `font`, `line-height`) o‘tadi, qutiga tegishlilari (`padding`, `border`, `background`) o‘tmaydi. Shuning uchun shriftni `body` ga bir marta yozish yetadi. Istisno — `button` va `input`: ularga `font: inherit` (“otangnikini ol”) deb yoziladi.

### O‘zgaruvchilar

**Nima bu.** Ko‘p joyda takrorlanadigan qiymatga nom berish. Rangni bitta joyda o‘zgartirsangiz, hamma joyda o‘zgaradi. Nomi ikki chiziqcha bilan boshlanadi, `var()` bilan ishlatiladi.

```css
:root {
  --brand: #1d4ed8;
  --radius: 12px;
  --gap: clamp(12px, 2vw, 24px);
}
.btn { background: var(--brand); border-radius: var(--radius) }
.danger { --brand: #b3261e }            /* faqat shu bo‘lak ichida boshqa qiymat */
```

::: izoh
`:root` :: Butun sahifa. Bu yerda e’lon qilingan o‘zgaruvchi hamma joyda ishlaydi.
`--brand: #1d4ed8;` :: `--brand` degan nomga rang berildi.
`clamp(12px, 2vw, 24px)` :: Ekranga qarab o‘zgaradigan masofa: 12px dan kichik, 24px dan katta bo‘lmaydi.
`var(--brand)` :: O‘zgaruvchining qiymatini shu yerga qo‘yadi.
`.danger { --brand: #b3261e }` :: `class="danger"` ichida `--brand` boshqa rangda. Shu bo‘lakdagi tugmalar qizil bo‘ladi, qolganlari ko‘kligicha qoladi.
:::

Sass kabi vositalarning o‘zgaruvchisi sayt yig‘ilganda oddiy songa aylanib ketadi. CSS o‘zgaruvchisi esa brauzerda ishlab turadi: tungi rejim yoqilganda qiymati o‘zgaradi va sahifa darhol yangilanadi.

## Quti modeli va birliklar

**Nima bu.** Sahifadagi har element — to‘rtburchak quti. U to‘rt qavatdan iborat: ichida matn, atrofida `padding` (ichki bo‘sh joy), `border` (chegara), tashqarisida `margin` (qo‘shnilargacha masofa).

**Nima uchun bilish kerak.** Odatda `width` faqat matn qismining kengligini bildiradi, padding va chegara unga **qo‘shiladi**. `width: 100%` berib, padding qo‘shsangiz, element ekrandan chiqib ketadi. `box-sizing: border-box` buni o‘zgartiradi: `width` chegaragacha bo‘lgan hamma narsani o‘z ichiga oladi.

::: sim quti | `width: 100%` ni yoqing va paddingni oshiring: element otasidan qachon chiqib ketadi?
:::

Shu sababli har loyihaning boshiga quyidagilar yoziladi:

```css
*, *::before, *::after { box-sizing: border-box }
body { margin: 0; font: 16px/1.6 system-ui, sans-serif }
img, video, svg { max-width: 100%; height: auto; display: block }
button, input, select, textarea { font: inherit }
```

::: izoh
`*, *::before, *::after` :: `*` — sahifadagi hamma element. Hammasida kenglik padding va chegara bilan birga hisoblansin.
`body { margin: 0; …` :: Brauzer sahifa chetiga o‘zi 8px joy qo‘yadi, uni olib tashlaydi. `16px/1.6` — harf 16px, qatorlar orasi 1,6 baravar.
`img, video, svg {…` :: Rasm otasidan keng bo‘lib ketmasin (`max-width: 100%`) va bo‘yi mutanosib o‘zgarsin (`height: auto`).
`button, input, select, textarea {…` :: Bu elementlar odatda boshqa shriftda chiqadi. `inherit` — sahifadagi shriftni olsin.
:::

**O‘lchov birliklari.** Bitta masofani har xil birlikda yozish mumkin. Farqi — nimaga qarab o‘zgarishida:

| Birlik | Nimaga qarab hisoblanadi | Qayerda ishlatiladi |
|---|---|---|
| `px` | Hech narsaga, doim bir xil | Chegara chizig‘i, soya, kichik oraliq |
| `rem` | Sahifaning asosiy harf o‘lchami (odatda 16px): `2rem` = 32px | Harf va oraliqlar. Foydalanuvchi brauzerda harfni kattalashtirsa, hammasi birga kattalashadi |
| `em` | Shu elementning o‘z harf o‘lchami | Tugma ichidagi padding: harf kattalashsa, tugma ham mos o‘sadi |
| `%` | Ota elementning o‘lchami | Kenglik |
| `fr` | Grid’dagi bo‘sh joyning ulushi | Ustunlar |
| `dvh` / `svh` | Ekran balandligi, telefon brauzerining manzil satri hisobga olingan | Butun ekranni egallaydigan sahifa. `100vh` telefonda pastki qismni yashirib qo‘yadi |
| `cqi` | Ota konteyner kengligining 1 % i | Komponent ichidagi harf o‘lchami |
| `ch` | “0” belgisining kengligi | Matn ustuni: `max-width: 65ch` — qatorda taxminan 65 belgi, o‘qish qulay |

::: api clamp(min, istak, max) · min() · max() ¦ moslashuvchan o‘lcham
**Nima bu.** Ekranga qarab o‘zi o‘zgaradigan o‘lcham. `clamp` uch qiymat oladi: eng kichigi, xohlagan qiymat, eng kattasi. `min()` berilganlarning kichigini, `max()` kattasini tanlaydi.

```css
h1 { font-size: clamp(1.75rem, 1rem + 3vw, 3rem) }   /* telefonda 28px, katta ekranda 48px */
.box { width: min(100% - 32px, 720px); margin-inline: auto }
```

::: izoh
`clamp(1.75rem, 1rem + 3vw, 3rem)` :: Harf ekran kengaygani sari kattalashadi (`3vw` — ekran kengligining 3 % i), lekin 28px dan kichik va 48px dan katta bo‘lmaydi.
`width: min(100% - 32px, 720px)` :: Ikki qiymatning kichigi. Telefonda — ekran minus 32px, katta ekranda — 720px.
`margin-inline: auto` :: Chap va o‘ng masofani teng qiladi, natijada ustun markazda turadi.
= Matn ustuni har qanday ekranda markazda turadi va ekran kengligi uchun alohida qoida yozish kerak bo‘lmaydi.
:::
:::

## Flexbox: bitta yo‘nalish

**Nima bu.** Elementlarni **bitta qatorga yoki bitta ustunga** terib, ular orasidagi bo‘sh joyni boshqaradigan usul. Ota elementga `display: flex` yoziladi, ichidagilar teriladi.

**Qachon ishlatiladi.** Menyu, tugmalar qatori, belgi va matn yonma-yon, elementni markazga qo‘yish.

::: sim flex-oqlar | `row` va `column` ni almashtiring: `justify` va `align` ham o‘rin almashadi.
:::

::: sim flexbox | Sakkiz topshiriq. Oxirgisi — uzun matn tuzog‘i — amalda eng ko‘p uchraydigani.
:::

::: api flex: <o‘sish> <qisqarish> <asos> ¦ element qancha joy oladi
**Nima bu.** Flex ichidagi bitta elementga yoziladi va uchta savolga javob beradi: bo‘sh joy bo‘lsa, o‘ssinmi; joy yetmasa, kichraysinmi; boshlang‘ich kengligi qancha.

| Yozuv | Ma’nosi |
| Yozuv | Element nima qiladi |
|---|---|
| `flex: none` | O‘z kengligida turadi, o‘smaydi va kichraymaydi |
| `flex: 1` | Bo‘sh joyni egallaydi. Bir nechta elementda yozilsa, teng bo‘lishadi |
| `flex: auto` | O‘z kengligidan boshlab o‘sadi |
| `flex: 0 0 240px` | Aynan 240px, o‘zgarmaydi |
| `margin-left: auto` | Chap tomonidagi hamma bo‘sh joyni oladi, natijada element o‘ngga suriladi |

**Ko‘p uchraydigan xato.** Uzun matnli element kichraymaydi va qo‘shnilarini tashqariga surib yuboradi. Sababi: flex ichidagi element o‘z mazmunidan torroq bo‘la olmaydi (`min-width: auto`). Unga `min-width: 0` yozing.
:::

## Grid: ustun va qatorlar

**Nima bu.** Joyni ustun va qatorlarga bo‘lib, elementlarni kataklarga joylaydigan usul, jadvalga o‘xshaydi. Flexbox bitta yo‘nalishni boshqaradi, Grid ikkalasini birga.

**Qachon ishlatiladi.** Kartochkalar ro‘yxati, yon panelli sahifa, ustunlari tekis turishi kerak bo‘lgan forma.

::: sim grid | Yetti topshiriq: `fr`, `span`, `auto-fit`, nomlangan joylar, ustma-ust qo‘yish.
:::

```css
.cards {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
}
.page {
  display: grid;
  min-height: 100dvh;
  grid-template: "bosh bosh" auto
                 "yon  asos" 1fr
                 "tag  tag " auto / 240px minmax(0, 1fr);
}
.card { display: grid; grid-row: span 3; grid-template-rows: subgrid }   /* sarlavha, matn, tugma — qo‘shni kartochkalar bilan bir chiziqda */
```

::: izoh
`gap: 16px` :: Kataklar orasidagi masofa.
`repeat(auto-fill, minmax(min(100%, 240px), 1fr))` :: “Ekranga nechta sig‘sa, shuncha ustun yarat. Har biri kamida 240px bo‘lsin, ortiqcha joy teng bo‘linsin”. `min(100%, 240px)` — juda tor ekranda ustun ekrandan keng bo‘lib ketmasin.
`min-height: 100dvh` :: Sahifa kamida butun ekran balandligida bo‘lsin.
`"bosh bosh" auto` :: Sahifa xaritasi: har qo‘shtirnoq — bitta qator, har so‘z — bitta katak. `bosh` ikki katakni egallaydi. `auto` — qator balandligi mazmuniga qarab.
`"yon  asos" 1fr` :: O‘rtadagi qator bo‘sh qolgan hamma balandlikni oladi.
`/ 240px minmax(0, 1fr)` :: `/` dan keyin — ustunlar kengligi: yon panel 240px, asosiy qism — qolgani.
`grid-template-rows: subgrid` :: Kartochka o‘z qatorlarini emas, tashqi grid qatorlarini ishlatadi. Shunda yonma-yon kartochkalarning sarlavhasi, matni va tugmasi bir chiziqda turadi.
:::

**`auto-fill` va `auto-fit` farqi.** Bitta mahsulot qolganda ko‘rinadi. `auto-fill` bo‘sh ustunlarni saqlaydi, kartochka o‘z kengligida qoladi. `auto-fit` bo‘sh ustunlarni yo‘q qiladi va bitta kartochkani butun qatorga cho‘zadi.

**Flexbox yoki Grid?** Bitta qatordagi narsalar (menyu, tugmalar, belgi va matn) — Flexbox. Ustun va qatorlari tekis turishi kerak bo‘lgan narsalar (kartochkalar, sahifa, forma) — Grid. Ularni bir-birining ichida ishlatish mumkin.

## Joylashtirish: position va qatlamlar

**Nima bu.** `position` elementning **nimaga nisbatan** turishini belgilaydi:

| Qiymati | Nimaga nisbatan | Qayerda kerak |
|---|---|---|
| `static` | Oddiy navbat bilan turadi (hech narsa yozilmasa shu) | Deyarli hamma element |
| `relative` | O‘zining odatdagi joyiga | Ichidagi `absolute` element uchun tayanch bo‘lish |
| `absolute` | `position` yozilgan eng yaqin otasiga | Kartochka burchagidagi nishon |
| `fixed` | Brauzer oynasiga | Doim ko‘rinib turadigan tugma |
| `sticky` | Avval joyida, tepaga yetganda oynaga | Yopishib qoladigan sarlavha |

::: sim pozitsiya | Sahifani aylantiring: sariq quti nimaga yopishganini ko‘rasiz. Ikkinchi bo‘lim — `z-index`.
:::

**`z-index` nima.** Elementlar ustma-ust tushganda qaysi biri tepada turishini belgilaydi: soni kattasi ustida.

**Nega `z-index: 9999` ba’zan yordam bermaydi.** Elementlar guruhlarga bo‘linadi (stacking context) va `z-index` faqat **o‘z guruhi ichida** solishtiriladi. Yangi guruhni `opacity` (1 dan kichik), `transform`, `filter` va `position: sticky` ochadi. Guruhning o‘zi pastda bo‘lsa, ichidagi 9999 ham pastda qoladi.

**Yechim.** Oyna va menyu uchun `<dialog>` va `popover` ishlating: brauzer ularni hamma narsaning ustida chiqaradi. Guruhni ataylab ochish kerak bo‘lsa — `isolation: isolate`.

::: api anchor-name · position-anchor · position-area ¦ tooltip va menyu
**Nima bu.** Ochiladigan menyuni yoki maslahat oynasini tugmaga “bog‘lash”: tugma qayerda bo‘lsa, menyu ham o‘sha yerda chiqadi.

```css
.btn  { anchor-name: --hisob }
.menu { position: absolute; position-anchor: --hisob;
        position-area: bottom span-left; margin-top: 6px;
        position-try-fallbacks: flip-block }     /* pastda sig‘masa — tepaga */
```

::: izoh
`anchor-name: --hisob` :: Tugmaga nom berildi: boshqa element shu nom orqali unga bog‘lanadi.
`position-anchor: --hisob` :: Menyu aynan shu tugmaga nisbatan joylashsin.
`position-area: bottom span-left` :: Tugmaning pastida, chapga qarab yoyilgan holda.
`position-try-fallbacks: flip-block` :: Pastda joy yetmasa, menyu tepada ochilsin.
:::

2026-yil dekabridan hamma asosiy brauzerda bor. Ilgari buni Floating UI kutubxonasi hisoblab berardi.
:::

## Responsiv dizayn

**Nima bu.** Bitta sahifa kichik telefonda ham, katta monitorda ham qulay ko‘rinishi. Alohida “mobil versiya” yozilmaydi, bitta kod o‘zi moslashadi.

1. **Telefondan boshlang** (mobile first). Avval tor ekran uchun yozing. Keyin keng ekran uchun **qo‘shing**: `@media (width >= 768px) { … }` — “ekran 768px yoki undan keng bo‘lsa, shu qoidalar ham ishlasin”.
2. **Avval o‘zi moslashadigan usulni sinang:** `flex-wrap`, `auto-fill`, `clamp`, `min()`. Ko‘p hollarda `@media` umuman kerak bo‘lmaydi.
3. **Komponent ekranga emas, o‘zi turgan joyga qarasin.** Buning uchun konteyner so‘rovi bor:

```css
.panel { container-type: inline-size }
.mahsulot { display: grid; gap: 12px }
@container (width >= 420px) {
  .mahsulot { grid-template-columns: 160px 1fr }    /* keng joyda — yonma-yon */
}
```

::: izoh
`container-type: inline-size` :: “Shu elementning kengligini kuzat” degani. Ichidagilar endi unga qarab o‘zgara oladi.
`@container (width >= 420px)` :: Konteyner kengligi 420px yoki undan ortiq bo‘lsa. `@media` dan farqi: ekranga emas, konteynerga qaraydi.
`grid-template-columns: 160px 1fr` :: Keng joyda rasm va matn yonma-yon turadi.
= Bitta mahsulot kartochkasi asosiy qismda keng, yon panelda tor ko‘rinadi, qo‘shimcha sinf yozilmaydi.
:::

4. **Barmoq uchun joy qoldiring.** Bosiladigan narsa kamida 24×24px bo‘lsin (WCAG talabi), qulayi — 44×44px.
5. **Sahifa yon tomonga surilmasin.** 320px kenglikda tekshiring. Jadval va kod keng bo‘lsa, faqat o‘zining ichida surilsin: `overflow-x: auto`.

## Holatlar, mavzu, harakat

**Nima bu.** Tugma ustiga sichqoncha kelganda, bosilganda yoki o‘chirilganda boshqacha ko‘rinishi kerak — bular **holat**. **Mavzu** — kunduzgi va tungi ranglar. **Harakat** — bir holatdan ikkinchisiga silliq o‘tish.

```css
:root { color-scheme: light dark; --bg: light-dark(#fff, #0c1424); --ink: light-dark(#0f1b2d, #e8eef7) }
body { background: var(--bg); color: var(--ink) }

.btn { transition: background .15s, translate .15s }
.btn:hover { background: color-mix(in oklab, var(--brand), black 12%) }
.btn:active { translate: 0 1px }
.btn:focus-visible { outline: 3px solid var(--brand); outline-offset: 2px }   /* faqat klaviaturada */
.btn:disabled { opacity: .5; cursor: not-allowed }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important }
}
```

::: izoh
`color-scheme: light dark` :: Sahifada ikkala rejim ham borligini brauzerga aytadi.
`light-dark(#fff, #0c1424)` :: Kunduzgi rejimda birinchi rang, tungida ikkinchisi.
`transition: background .15s` :: Fon rangi birdan emas, 0,15 soniyada silliq o‘zgaradi.
`:hover`, `:active` :: Sichqoncha ustida turganda va bosib turilganda.
`color-mix(in oklab, var(--brand), black 12%)` :: Asosiy rangga 12 % qora qo‘shadi — tugma biroz to‘qroq bo‘ladi.
`:focus-visible` :: Tugmaga **klaviatura** bilan o‘tilganda atrofida chiziq chiqadi. Sichqoncha bilan bosilganda chiqmaydi.
`:disabled` :: O‘chirilgan tugma: xira va “bosib bo‘lmaydi” belgisi bilan.
`@media (prefers-reduced-motion: reduce)` :: Foydalanuvchi qurilmasida “harakatni kamaytir” sozlamasi yoqilgan bo‘lsa (ba’zi odamlarning animatsiyadan boshi aylanadi), hamma animatsiya o‘chadi.
:::

**`outline: none` yozmang.** Bu chiziq klaviatura bilan ishlaydigan odamga hozir qayerda turganini ko‘rsatadi. O‘chirsangiz, u sahifada adashib qoladi.

**Silliq animatsiya uchun** faqat `transform` (`translate`, `scale`) va `opacity` ni o‘zgartiring. `width`, `height` yoki `top` o‘zgarsa, brauzer har kadrda butun sahifani qaytadan hisoblaydi va telefonda animatsiya qotib-qotib yuradi.

::: new 2026-yilda hamma brauzerda ishlay boshlaganlar
- `@scope` — qoidalar faqat ko‘rsatilgan bo‘lak ichida ishlaydi (mart).
- `contrast-color()` — fonga qarab qora yoki oq matn rangini o‘zi tanlaydi (aprel).
- `@container style(--tur: xavfli)` — konteynerdagi o‘zgaruvchi qiymatiga qarab uslub berish (may).
- `sibling-index()` — element nechanchi ekanini bilish (avgust).
- `animation-timeline: scroll()` — animatsiya sahifa aylantirilishiga qarab yuradi (oktabr).
- Langarli joylashtirish — yuqoridagi `anchor-name` (dekabr).

`if()` va `@function` Safari 27.3 ga ham keldi, lekin hali hamma brauzerda yo‘q.
:::

## Yozish usullari

CSS’ni loyihada to‘rt xil tashkil qilish mumkin:

| Usul | Qachon tanlanadi |
|---|---|
| **Oddiy CSS va `@layer`** | Kichik sayt yoki o‘rganish uchun |
| **Vue `<style scoped>` yoki CSS Modules** | Uslub faqat o‘z komponentida ishlaydi, boshqa joydagi bir xil nomlar bilan aralashmaydi |
| **Tailwind** | Tayyor sinflar to‘plami: `p-4`, `text-red-600`. Jamoada hamma bir xil qiymat ishlatadi. Lekin CSS’ni bilmasdan ishlatib bo‘lmaydi — [1-tom, 7-bob](#bob-7) |
| **Tayyor komponentlar** (shadcn-vue, Nuxt UI) | Tugma, oyna, jadval tayyor kerak bo‘lsa |

## Tipik xatolar

| Nima ko‘rinadi | Sababi | Nima qilish kerak |
|---|---|---|
| Telefonda sahifa yon tomonga suriladi | Biror element ekrandan keng: `100vw`, aniq kenglik, uzun so‘z yoki `border-box` yo‘q | DevTools’da eng keng elementni toping; `max-width: 100%`, `overflow-wrap: anywhere` |
| Ichidagi `margin-top` otasini pastga surib yubordi | Ota va bola margini qo‘shilib ketadi | `gap` ishlating yoki otaga `display: flow-root` yoxud padding bering |
| `height: 100%` ishlamadi | Otasining balandligi belgilanmagan, 100 % nimadan olinishi noma’lum | `min-height: 100dvh`, grid yoki flex |
| `position: sticky` yopishmadi | `top` yozilmagan yoki otalaridan birida `overflow: hidden` bor | `top: 0` yozing, `overflow: hidden` o‘rniga `overflow: clip` |
| `z-index: 9999` yordam bermadi | Element boshqa guruh (stacking context) ichida | `popover` yoki `dialog` ishlating |
| Yozgan uslubingiz ishlamayapti | Boshqa qoida kuchliroq | DevTools → Styles: sizniki ustidan chizilgan bo‘ladi, yutgani uning tepasida turadi |
| Rasm cho‘zilib ketdi | `width` va `height` ikkalasi aniq berilgan, nisbati boshqa | `object-fit: cover` — ortig‘ini kesadi, yoki `aspect-ratio` |

## Xavfsizlik

::: sec E’tibor bering
- **Foydalanuvchi yozgan matnni `style` atributiga qo‘ymang.** U `background: url(https://yomon.uz/?…)` deb yozsa, sahifani ochgan har odamning brauzeri begona serverga so‘rov yuboradi. Rang tanlash kerak bo‘lsa, faqat `#rrggbb` ko‘rinishini qabul qiling.
- **Clickjacking** — begona sayt sizning sahifangizni ko‘rinmas `<iframe>` ga solib, ustiga o‘z tugmasini qo‘yadi. Odam boshqa narsani bosyapman deb, sizning saytingizdagi tugmani bosadi. Himoya — sahifani begona iframe’da ochishni taqiqlash: `Content-Security-Policy: frame-ancestors 'none'`.
- **`display: none` maxfiy narsani yashirmaydi:** u ekranda ko‘rinmaydi, lekin sahifa kodida turadi. Foydalanuvchi ko‘rishi mumkin bo‘lmagan ma’lumotni serverdan umuman yubormang.
:::

## Mashqlar

`<style>` ichiga CSS yozing. Testlar haqiqiy brauzerdagi o‘lchamlarni, ba’zilari **har xil ekran kengligida** tekshiradi. HTML’ni o‘zgartirmang, agar so‘ralmagan bo‘lsa.

:::: ex oson | Kartochka
`.card` ga uslub bering: umumiy kengligi (chegara bilan) **aynan 320px**, ichki masofa 20px, chegara 1px, burchak radiusi 12px, `h2` ning ustki margini 0. Rasm kartochkadan chiqib ketmasin va nisbati buzilmasin.
::: ans
```css
.card {
  box-sizing: border-box;
  width: 320px;
  padding: 20px;
  border: 1px solid #d8e0ea;
  border-radius: 12px;
}
.card h2 { margin-top: 0 }
.card img { max-width: 100%; height: auto; display: block }
```
`border-box` siz kenglik 320 + 40 + 2 = 362px bo‘lardi.
:::
::::

:::: ex oson | Sahifa boshi
`header` ni Flexbox bilan tuzing: logo chapda, `nav` va tugma o‘ngda, hammasi bo‘yi bo‘yicha o‘rtada, elementlar orasi 16px. Menyu havolalari ham bir qatorda, orasi 20px.
::: ans
```css
header { display: flex; align-items: center; gap: 16px; padding: 12px 16px }
nav { display: flex; gap: 20px; margin-left: auto }
```
`margin-left: auto` bo‘sh joyni o‘ziga oladi va nav bilan undan keyingilarni o‘ngga suradi.
:::
::::

:::: ex o‘rta | Uzun fayl nomi
Fayllar ro‘yxatida nom juda uzun bo‘lsa, tugma tashqariga chiqib ketyapti. Tuzating: nom bitta qatorda `…` bilan kesilsin, ikonka va tugma siqilmasin, 300px kenglikda ham ro‘yxat tashqariga chiqmasin.
::: ans
```css
.row { display: flex; align-items: center; gap: 10px }
.row .icon, .row button { flex: none }
.row .name { flex: 1; min-width: 0 }
.row .name span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap }
```
Kesish uchun uchta xossa birga kerak: `overflow: hidden`, `text-overflow: ellipsis`, `white-space: nowrap`. `min-width: 0` bo‘lmasa, flex element kichraymaydi va ular ishlamaydi.
:::
::::

:::: ex o‘rta | Media query’siz katalog
`.grid` dagi kartochkalar: kamida 220px, oraliq 16px. 1000px ekranda 4 ta, 700px da 2–3 ta, 340px da bitta ustun bo‘lsin. Hech bir kenglikda gorizontal surish chiqmasin. `@media` ishlatmang.
::: ans
```css
.grid {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr));
}
```
`min(100%, 220px)` — ekran 220px dan tor bo‘lib qolsa ham (masalan, 200px yon panel) kartochka chiqib ketmaydi.
:::
::::

:::: ex qiyin | Sahifa qolipi
`.page` ni tuzing. 768px dan kengda: tepada `header` (butun kenglik), chapda `aside` (**240px**), o‘ngda `main`, pastda `footer` (butun kenglik). Torida: `header`, `main`, `aside`, `footer` — ustma-ust, shu tartibda. Sahifa qisqa bo‘lsa ham `footer` oynaning **eng pastida** tursin.
::: ans
```css
.page {
  display: grid;
  min-height: 100dvh;
  grid-template: "header" auto "main" 1fr "aside" auto "footer" auto / minmax(0, 1fr);
}
header { grid-area: header }
main { grid-area: main }
aside { grid-area: aside }
footer { grid-area: footer }

@media (width >= 768px) {
  .page { grid-template: "header header" auto "aside main" 1fr "footer footer" auto / 240px minmax(0, 1fr) }
}
```
Tartibni CSS’da almashtirsangiz ham, Tab HTML tartibi bo‘yicha yuradi. Shuning uchun HTML’da mantiqiy tartib qoldiriladi.
:::
::::

:::: ex o‘rta | Tugma holatlari
`.btn` tugmasiga uslub bering:

- balandligi kamida 44px;
- `:hover` — sichqoncha ustida turganda fon o‘zgarsin;
- klaviatura bilan tanlanganda aniq ko‘rinadigan `outline` (kamida 2px);
- `:disabled` — xiraroq bo‘lsin va `cursor: not-allowed`;
- `prefers-reduced-motion` yoqilgan bo‘lsa, animatsiya bo‘lmasin.

Ranglar `--brand` o‘zgaruvchisidan olinsin: `.danger` sinfi faqat shu o‘zgaruvchini almashtirsin.
::: ans
```css
.btn {
  --brand: #1d4ed8;
  min-height: 44px;
  padding: 0 18px;
  border: 0;
  border-radius: 10px;
  background: var(--brand);
  color: #fff;
  font: inherit;
  cursor: pointer;
  transition: background .15s;
}
.btn.danger { --brand: #b3261e }
.btn:hover { background: color-mix(in oklab, var(--brand), black 15%) }
.btn:focus-visible { outline: 3px solid var(--brand); outline-offset: 2px }
.btn:disabled { opacity: .5; cursor: not-allowed }
@media (prefers-reduced-motion: reduce) {
  .btn { transition: none }
}
```
`:focus-visible` sichqoncha bilan bosganda chiqmaydi, Tab bilan kelganda chiqadi.
:::
::::

:::: ex qiyin | O‘z joyiga moslashadigan kartochka
Bitta `.product` komponenti keng joyda (konteyner **≥ 420px**) rasm va matnni yonma-yon (rasm 160px), torida ustma-ust ko‘rsatsin. Ekran kengligi emas, **`.slot` konteynerining** kengligi hal qilsin: `@media` ishlatmang.
::: ans
```css
.slot { container-type: inline-size }
.product { display: grid; gap: 12px }
.product img { width: 100%; height: auto; display: block }
@container (width >= 420px) {
  .product { grid-template-columns: 160px minmax(0, 1fr) }
}
```
`container-type` ota elementga qo‘yiladi: element o‘z o‘lchamiga qarab o‘zini o‘zgartira olmaydi — cheksiz aylana bo‘lardi.
:::
::::

:::: ex qiyin | Aniqlik urushini tugatish
Kutubxona tugmani shunday bo‘yagan: `#app .lib-btn.lib-btn--md { background: gray; padding: 4px }`. Uning selektori juda kuchli, shuning uchun sizning oddiy `.btn` sinfingiz ishlamayapti.

Kutubxona qoidasini **qatlamga** (`@layer`) joylang va o‘zingizning `.btn` uslubingiz (fon `rgb(29, 78, 216)`, padding `12px 20px`) yutadigan qiling.

- HTML’ni va kutubxona qoidasining **o‘zini** (selektor va qiymatlarini) o‘zgartirmang.
- `!important`, `#id` va inline uslub ishlatmang.
::: ans
```css
@layer vendor {
  #app .lib-btn.lib-btn--md { background: gray; padding: 4px }
}
.btn { background: rgb(29, 78, 216); padding: 12px 20px; color: #fff }
```
Qatlam aniqlikdan **oldin** solishtiriladi, shuning uchun `(1,2,0)` ham qatlamsiz `(0,1,0)` ga yutqazadi. Tashqi faylni ham shunday ulash mumkin: `@import url("lib.css") layer(vendor)`.
:::
::::

:::: ex oson | Nega bunday?
Har biriga sabab va yechim yozing:

1. `h1` ga `margin-top: 40px` berdim, u esa butun `.page` ni pastga surdi.
2. `aside { position: sticky }` yopishmayapti.
3. Telefonda `height: 100vh` li sahifaning pastki tugmasi manzil satri ostida qolyapti.
::: ans
1. Birinchi bolaning ustki margini otasi bilan **qo‘shilib ketadi** (padding, border yoki oraliq yo‘q). Yechim: otaga `padding-top` yoki `display: flow-root`; flex/grid + `gap`.
2. `top` berilmagan, yoki ota elementlardan birida `overflow: hidden/auto`, yoki grid katagi `stretch` bo‘lib, siljishga joy qolmagan (`align-self: start` kerak).
3. `100vh` — manzil satri **yashiringan** holatdagi balandlik. `min-height: 100dvh` yoki `100svh`.
:::
::::

::: q
1. Kaskad g‘olibni qanday tanlaydi? Tartibi bilan ayting.
   = Muhimlik (`!important`) → qatlam (qatlamsiz > keyingi `@layer` > oldingi) → aniqlik `(id, sinf, teg)` → tartib (pastdagisi). Birinchi farq chiqqan bosqichda to‘xtaydi. [Sinab ko‘ring](#lab-kaskad)
2. `(0,1,0)` va `(0,0,12)` dan qaysi biri yutadi? Nega?
   = `(0,1,0)`: uchlik chapdan solishtiriladi, o‘nlik son kabi qo‘shilmaydi. Bitta sinf istalgancha tegdan kuchli.
3. `box-sizing: border-box` nimani o‘zgartiradi?
   = `width` endi padding va border bilan **birga** hisoblanadi. Standart `content-box` da ular ustiga qo‘shiladi, shuning uchun `width: 100%` + padding otasidan chiqib ketadi. [Ko‘ring](#lab-quti)
4. `justify-content` va `align-items` farqi nima? `flex-direction: column` da nima bo‘ladi?
   = `justify-content` — asosiy o‘q bo‘ylab, `align-items` — ko‘ndalang. `column` da asosiy o‘q vertikal bo‘ladi, ya’ni `justify-content` endi yuqori-pastni boshqaradi.
5. Flex ichida uzun matn nega qutini kengaytiradi va yechimi nima?
   = Flex elementning standart `min-width: auto` i mazmunidan kichrayishga ruxsat bermaydi. `min-width: 0` va ichkarida `overflow: hidden; text-overflow: ellipsis`. Grid’da — `minmax(0, 1fr)`.
6. `repeat(auto-fill, minmax(240px, 1fr))` nima qiladi? `auto-fit` dan farqi?
   = Kamida 240px li ustunlardan sig‘ganicha teradi va bo‘sh joyni teng bo‘ladi — media query’siz moslashadi. `auto-fill` bo‘sh ustunlarni saqlaydi, `auto-fit` ularni yopib, borini cho‘zadi.
7. Qachon Flexbox, qachon Grid?
   = Bitta yo‘nalish (tugmalar qatori, menyu, ikonka + matn) — Flex. Ustun va qatorlar bir-biriga mos kelishi kerak (kartochkalar, sahifa qolipi, forma) — Grid. Birga ishlatish — odatiy hol.
8. Media query va container query farqi nima?
   = Media query **ekran** kengligiga, container query **ota element** kengligiga qaraydi. Komponent turli joylarda ishlatilsa, ikkinchisi to‘g‘ri: yon panelda tor, asosiy qismda keng ko‘rinadi.
9. `z-index: 9999` nega ba’zan yordam bermaydi?
   = U faqat o‘z stacking context’i ichida solishtiriladi. Otasi `transform`, `opacity`, `filter` bilan alohida guruh ochgan bo‘lsa, ichidagi element undan chiqa olmaydi. Oynalar uchun `dialog` yoki `popover` — top layer.
10. Nega animatsiyada `transform` va `opacity` tavsiya etiladi?
   = Ular layoutni qayta hisoblamaydi, tayyor qatlamni videokarta siljitadi. `height`, `top`, `width` har kadrda butun joylashuvni qayta hisoblatadi va telefonda qotadi.
11. `rem` va `px` ni qayerda ishlatasiz?
   = Shrift va oraliqlar — `rem`: foydalanuvchi brauzerda shriftni kattalashtirsa, sahifa ham o‘sadi. Chegara va soya kabi mayda narsalar — `px`.
:::

::: src
- [MDN: CSS](https://developer.mozilla.org/en-US/docs/Web/CSS)
- [web.dev: Learn CSS](https://web.dev/learn/css)
- [CSS Tricks: Flexbox qo‘llanmasi](https://css-tricks.com/snippets/css/a-guide-to-flexbox/)
- [CSS Tricks: Grid qo‘llanmasi](https://css-tricks.com/snippets/css/complete-guide-grid/)
- [Flexbox Froggy](https://flexboxfroggy.com/) · [Grid Garden](https://cssgridgarden.com/) — shu bobdagi topshiriqlar g‘oyasi
- [Josh Comeau: CSS haqida interaktiv maqolalar](https://www.joshwcomeau.com/css/)
- [Baseline: yangi qo‘shilgan imkoniyatlar](https://web-platform-dx.github.io/web-features-explorer/newly-available)
:::
