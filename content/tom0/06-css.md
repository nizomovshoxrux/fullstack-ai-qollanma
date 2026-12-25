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
lead: CSS “sehrli” ko‘rinadi, chunki uchta qoidasi aytilmagan: qaysi uslub yutadi (kaskad), o‘lcham qanday hisoblanadi (quti modeli), joy qanday taqsimlanadi (Flexbox va Grid). Bu bobda shu uchtasini qo‘lingiz bilan surib ko‘rasiz — qolgani ma’lumotnomadan topiladi.
---

## Selektor va kaskad

**Vazifasi.** Selektor — qaysi elementlarga, qoida — nima. Bitta elementga bir necha qoida to‘g‘ri kelsa, **kaskad** g‘olibni tanlaydi.

```css
.card { padding: 16px; border-radius: 12px }     /* sinf — asosiy usul */
.card > h2 { margin: 0 }                         /* bevosita bola */
.card:hover { box-shadow: 0 8px 24px #0002 }     /* holat */
.card:has(img) { padding-top: 0 }                /* ichida rasm bor kartochka */
input:user-invalid { border-color: crimson }     /* foydalanuvchi tegib, xato qoldirgan */
.list > li + li { margin-top: 8px }              /* birinchisidan boshqalari */
```

::: sim kaskad | `#buy` ni yoqing, keyin `.btn` ga `!important` bering. So‘ng uni `@layer base` ga olib boring — kim yutadi?
:::

Hakam to‘rt bosqichda, **shu tartibda** qaror qiladi; birinchi farqda to‘xtaydi:

1. **Muhimlik** — `!important` bor qoidalar yutadi.
2. **Qatlam** — qatlamsiz uslub `@layer` dagidan kuchli; qatlamlar orasida — keyin e’lon qilingani.
3. **Aniqlik** (specificity) — `(id, sinf, teg)` uchlik, chapdan solishtiriladi: `(0,1,0)` har qanday `(0,0,99)` dan kuchli.
4. **Tartib** — teng bo‘lsa, pastda yozilgani.

::: api @layer · :where() · :is() ¦ kaskadni boshqarish
```css
@layer reset, base, ui;                 /* tartib shu yerda belgilanadi */
@layer base { a { color: var(--link) } }
@layer ui   { .btn { background: var(--brand) } }

:where(ul, ol).toza { padding: 0 }      /* :where aniqligi doim 0 — ustidan yozish oson */
```

**Nega kerak.** Kutubxona uslubi bilan “aniqlik urushi”ga kirmaslik uchun: uni `@layer vendor` ga joylasangiz, o‘zingizning oddiy `.btn` ingiz doim yutadi. Tailwind 4 ham `theme, base, components, utilities` qatlamlarini ishlatadi.
:::

**Meros.** Matnga tegishli xossalar (`color`, `font`, `line-height`) bolalarga o‘tadi, quti xossalari (`padding`, `border`, `background`) — yo‘q. Shuning uchun shriftni `body` ga bir marta yozasiz. `button` va `input` bundan mustasno: ularga `font: inherit` kerak.

### O‘zgaruvchilar

```css
:root {
  --brand: #1d4ed8;
  --radius: 12px;
  --gap: clamp(12px, 2vw, 24px);
}
.btn { background: var(--brand); border-radius: var(--radius) }
.danger { --brand: #b3261e }            /* faqat shu bo‘lak ichida boshqa qiymat */
```

Sass o‘zgaruvchisidan farqi — brauzerda **jonli**: mavzu almashganda, sinf qo‘shilganda darhol qayta hisoblanadi.

## Quti modeli va birliklar

::: sim quti | `width: 100%` ni yoqing va paddingni oshiring: element otasidan qachon chiqib ketadi?
:::

Har loyihaning boshida:

```css
*, *::before, *::after { box-sizing: border-box }
body { margin: 0; font: 16px/1.6 system-ui, sans-serif }
img, video, svg { max-width: 100%; height: auto; display: block }
button, input, select, textarea { font: inherit }
```

| Birlik | Nimaga nisbatan | Qayerda |
|---|---|---|
| `px` | mutlaq | chegara, soya, kichik oraliq |
| `rem` | `html` shrifti (odatda 16px) | shrift va oraliqlar: foydalanuvchi shriftni kattalashtirsa, hammasi o‘sadi |
| `em` | shu elementning shrifti | tugma ichidagi padding |
| `%` | ota element | kenglik |
| `fr` | grid’dagi bo‘sh joy ulushi | ustunlar |
| `dvh` / `svh` | ekran balandligi, manzil satri hisobga olingan | to‘liq ekranli sahifa (`100vh` telefonda pastini yashiradi) |
| `cqi` | konteyner kengligining 1 % i | komponent ichidagi shrift |
| `ch` | “0” belgisi kengligi | matn ustuni: `max-width: 65ch` |

::: api clamp(min, istak, max) · min() · max() ¦ moslashuvchan o‘lcham
```css
h1 { font-size: clamp(1.75rem, 1rem + 3vw, 3rem) }   /* telefonda 28px, katta ekranda 48px */
.box { width: min(100% - 32px, 720px); margin-inline: auto }
```

Ikkinchi qator — “markazdagi ustun” retsepti: chetdan kamida 16px, kengligi ko‘pi bilan 720px, media query’siz.
:::

## Flexbox: bitta o‘q

**Vazifasi.** Elementlarni **qatorga yoki ustunga** terib, bo‘sh joyni bo‘lishish.

::: sim flex-oqlar | `row` va `column` ni almashtiring: `justify` va `align` ham o‘rin almashadi.
:::

::: sim flexbox | Sakkiz topshiriq. Oxirgisi — uzun matn tuzog‘i — amalda eng ko‘p uchraydigani.
:::

::: api flex: <o‘sish> <qisqarish> <asos> ¦ element qancha joy oladi
| Yozuv | Ma’nosi |
|---|---|
| `flex: none` | o‘z o‘lchamida, o‘zgarmaydi |
| `flex: 1` | asos 0, bo‘sh joyni teng bo‘lishadi |
| `flex: auto` | o‘z o‘lchamidan boshlab o‘sadi |
| `flex: 0 0 240px` | aynan 240px |
| `margin-left: auto` | qolgan bo‘sh joyni chapga oladi — element o‘ngga suriladi |

**Tipik xato.** Matnli element qisqarmaydi, chunki standart `min-width: auto`. Yechim — `min-width: 0`.
:::

## Grid: ikki o‘lcham

**Vazifasi.** Ustun va qatorlarni birga boshqarish: sahifa qolipi, kartochkalar, jadvalsimon formalar.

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

`auto-fill` bo‘sh ustunlarni **saqlaydi**, `auto-fit` ularni yopib, mavjud kartochkalarni cho‘zadi. Bitta mahsulot butun qatorni egallab ketmasin desangiz — `auto-fill`.

**Flex yoki Grid?** Tugmalar qatori, menyu, ikonka + matn — Flex. Kartochkalar ro‘yxati, sahifa, forma — Grid. Bir-birining ichida bemalol ishlaydi.

## Joylashtirish: position va qatlamlar

::: sim pozitsiya | Sahifani aylantiring: sariq quti nimaga yopishganini ko‘rasiz. Ikkinchi bo‘lim — `z-index`.
:::

`z-index` faqat **o‘z guruhi** ichida solishtiriladi (stacking context). `opacity < 1`, `transform`, `filter`, `position: sticky` yangi guruh ochadi — shuning uchun `z-index: 9999` ham boshqa guruh ustiga chiqa olmaydi. Oyna va menyularda bu bilan kurashmang: `<dialog>` va `popover` brauzerning eng ustki qatlamida (top layer) chiqadi. Kerak bo‘lsa guruhni ataylab oching: `isolation: isolate`.

::: api anchor-name · position-anchor · position-area ¦ tooltip va menyu
```css
.btn  { anchor-name: --hisob }
.menu { position: absolute; position-anchor: --hisob;
        position-area: bottom span-left; margin-top: 6px;
        position-try-fallbacks: flip-block }     /* pastda sig‘masa — tepaga */
```

2026-yil dekabridan hamma asosiy brauzerda bor. Ilgari buning uchun Floating UI kutubxonasi kerak edi.
:::

## Responsiv dizayn

**Vazifasi.** Bitta sahifa 320px telefonda ham, 2560px monitorda ham qulay bo‘lsin.

1. **Telefondan boshlang** (mobile first): asosiy uslub — tor ekran, `@media (width >= 768px)` bilan **qo‘shasiz**.
2. **Avval media query’siz** yechimni qidiring: `flex-wrap`, `auto-fill`, `clamp`, `min()`.
3. **Komponent o‘z konteyneriga** qarasin, ekranga emas:

```css
.panel { container-type: inline-size }
.mahsulot { display: grid; gap: 12px }
@container (width >= 420px) {
  .mahsulot { grid-template-columns: 160px 1fr }    /* keng joyda — yonma-yon */
}
```

Bitta kartochka asosiy qismda keng, yon panelda tor ko‘rinadi — hech qanday qo‘shimcha sinfsiz.

4. **Barmoq uchun joy**: bosiladigan narsa kamida 24×24px (WCAG), qulayi — 44×44px.
5. **Gorizontal surish bo‘lmasin**: 320px da tekshiring. Jadval va kodni o‘z ichida suring: `overflow-x: auto`.

## Holatlar, mavzu, harakat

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

`outline: none` yozib qo‘yib, o‘rniga hech narsa bermaslik — klaviatura foydalanuvchisini ko‘r qilish degani.

**Animatsiyada** faqat `transform` (`translate`, `scale`) va `opacity` ni o‘zgartiring: ular layoutni qayta hisoblamaydi. `height`, `top`, `width` animatsiyasi telefonda qotadi.

::: new 2026-yilda hamma brauzerda
Konteyner uslub so‘rovlari (`@container style(--tur: xavfli)`, may), `contrast-color()` — fonga mos qora yoki oq matn (aprel), `@scope` — uslubni bo‘lak ichida cheklash (mart), `sibling-index()` — nechanchi element ekanini bilish (avgust), skrollga bog‘langan animatsiya (`animation-timeline: scroll()`, oktabr), langarli joylashtirish (dekabr). `if()` va `@function` Safari 27.3 ga ham keldi, lekin hali Baseline emas.
:::

## Yozish usullari

| Usul | Qachon |
|---|---|
| **Oddiy CSS + `@layer`** | Kichik sayt, o‘rganish |
| **Vue `<style scoped>` / CSS Modules** | Komponentga bog‘langan uslub, nomlar to‘qnashmaydi |
| **Tailwind** | Jamoa va dizayn tizimi: qiymatlar cheklangan, o‘lik CSS yo‘q. CSS’ni bilmasdan o‘rganib bo‘lmaydi — [1-tom, 7-bob](#bob-7) |
| **Tayyor komponentlar** (shadcn-vue, Nuxt UI) | Tez boshlash kerak bo‘lsa |

## Tipik xatolar

| Belgi | Sabab | Yechim |
|---|---|---|
| Telefonda gorizontal surish | `100vw`, qat’iy kenglik, uzun so‘z, `content-box` | DevTools’da eng keng elementni toping; `max-width: 100%`, `overflow-wrap: anywhere` |
| `margin-top` otasini surib yubordi | Margin qo‘shilib ketishi | `gap`, ota elementga `display: flow-root` yoki padding |
| `height: 100%` ishlamadi | Otasining balandligi berilmagan | `min-height: 100dvh`, grid yoki flex |
| `position: sticky` yopishmadi | `top` yo‘q yoki otada `overflow: hidden` | `top: 0`, `overflow: clip` |
| `z-index: 9999` foyda bermadi | Boshqa stacking context | `popover`/`dialog` yoki `isolation` |
| Uslub “ishlamayapti” | Boshqa qoida yutgan | DevTools → Styles: chizib tashlangan qator va uni yutgan selektor |
| Rasm cho‘zilib ketdi | `width` va `height` ikkalasi qat’iy | `object-fit: cover` yoki `aspect-ratio` |

## Xavfsizlik

::: sec E’tibor bering
- **Foydalanuvchi matnini `style` atributiga** qo‘ymang: `background: url(https://yomon.uz/?…)` orqali so‘rov yuboriladi. Rang tanlash kerak bo‘lsa, `#rrggbb` formatini tekshiring.
- **Clickjacking:** sahifangizni begona sayt shaffof `<iframe>` ga solib, tugmangizni “bostiradi”. Himoya — `Content-Security-Policy: frame-ancestors 'none'`.
- **`display: none`** maxfiy narsani yashirmaydi: u HTML’da turibdi. Ruxsatsiz ma’lumot serverdan umuman kelmasin.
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
`.btn` ga uslub bering: balandligi kamida 44px; `:hover` da fon o‘zgarsin; klaviatura fokusida ko‘rinadigan `outline` (kamida 2px); `:disabled` da `cursor: not-allowed` va xiraroq; `prefers-reduced-motion` da o‘tish animatsiyasi bo‘lmasin. Ranglar `--brand` o‘zgaruvchisidan olinsin: `.danger` sinfi faqat shu o‘zgaruvchini almashtirsin.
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
Kutubxona tugmani `#app .lib-btn.lib-btn--md { background: gray; padding: 4px }` qilib bo‘yagan. HTML va kutubxona qoidasining **o‘zini** (selektor va qiymatlarini) o‘zgartirmasdan, uni qatlamga joylang va o‘zingizning oddiy `.btn` sinfingiz (fon `rgb(29, 78, 216)`, padding `12px 20px`) yutadigan qiling. `!important`, `#id` va inline uslub ishlatmang.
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
