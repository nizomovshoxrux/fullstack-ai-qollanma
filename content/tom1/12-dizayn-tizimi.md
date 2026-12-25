---
num: 12
title: Dizayn tizimi: tokenlar, komponentlar va qoidalar
short: Dizayn tizimi
en: Design systems
zone: navy
zonename: Muhandislik
roadmap: 3-hafta · capstone interfeysi
time: 8–10 soat
versions: DTCG 2025.10 · Tailwind CSS 4.3 · Reka UI 2.12 · Storybook 11.1
lead: Dizayn tizimi — interfeys haqidagi qarorlarni bitta joyga yozib, maketda ham, kodda ham bir xil ishlatish usuli. Bu bobda tokenlardan boshlab o‘z komponentlar kutubxonangizgacha boramiz: rang va kontrast, shrift shkalasi, harakat, komponent API’si, klaviatura va ekran o‘quvchi, hujjat, vizual testlar, versiyalar va yangi komponentga qachon “yo‘q” deyish.
---

## Dizayn tizimi nima

**Vazifasi:** bir marta qabul qilingan qarorni — qaysi ko‘k, qancha oraliq, oyna qanday yopiladi — hamma ekranga bir xil yetkazish.

Uchta narsa ko‘p aralashtiriladi:

| | Bu nima | Nimasi yetishmaydi |
|---|---|---|
| **UI kit** | Figma’dagi tayyor shakllar | Kod bilan bog‘lanmagan: bir necha oyda ikkisi ikki xil bo‘lib qoladi |
| **Komponentlar kutubxonasi** | Kod paketi: `UiButton`, `UiDialog` | Qaysi birini qachon ishlatish va nega shunday ekani yozilmagan |
| **Dizayn tizimi** | Tokenlar, komponentlar, qoidalar, hujjat va **egasi** | Doimiy mehnat: u loyiha emas, mahsulot |

Foydasi yangi sahifa chizishda emas, **o‘zgarishda** bilinadi. Brend rangini almashtirish kerak bo‘lgan kunni ko‘ring:

::: sim dizayn-tizimi | Avval “Tizim bilan”, keyin “Tizimsiz”: bir xil topshiriq, bir kun va uch hafta.
:::

### Qachon kerak, qachon erta

| Vaziyat | Nima qilish kerak |
|---|---|
| Bitta ilova, 1–3 dasturchi, MVP | Tayyor to‘plam (Nuxt UI) va o‘z tokenlaringiz. Kutubxona yozmang |
| Bitta ilova, 5+ dasturchi, brend bor | Tokenlar, `components/ui` papkasi va hujjat — shu loyihaning ichida |
| Ikki va undan ko‘p ilova yoki jamoa | Alohida paket: versiya, changelog, vizual test, egasi |
| Bir nechta brend yoki “oq yorliq” | Umumiy komponentlar, har brendga alohida semantik tokenlar |

::: rule Qoida: tokenlardan boshlang, komponentlardan emas
Ellikta komponentli kutubxona yozish oylab vaqt oladi va u tayyor bo‘lguncha mahsulot o‘zgarib ketadi. Tokenlar esa bir haftada kiritiladi va foydasi o‘sha zahoti bilinadi: qorong‘i mavzu, brend almashishi, bir xil oraliqlar. Komponentlar keyin, bittadan qo‘shiladi.
:::

## Dizayn tokenlari

**Vazifasi:** dizayn qarorini nomlash. Kodda `#2261dd` emas, `action.bg` yoziladi: qiymat bir joyda o‘zgaradi, ma’nosi esa hamma joyda ko‘rinib turadi.

### Uch qavat

| Qavat | Nimani aytadi | Misol | Kim ishlatadi |
|---|---|---|---|
| **Primitiv** | Nima bor | `brand.600`, `gray.900`, `space.4` | Faqat semantik tokenlar |
| **Semantik** | Nima uchun | `action.bg`, `text.muted`, `surface.card` | Komponentlar va sahifalar |
| **Komponent** | Aynan qayerda | `button.bg`, `input.border` | Bitta komponent, faqat zarur bo‘lsa |

::: sim token-lab | Kartadagi istalgan qismni bosing va ipdan pastga yuring. Keyin mavzuni almashtiring.
:::

Uchinchi qavat shart emas. Ko‘p tizim ikki qavat bilan yashaydi va komponent tokenini faqat bitta komponent boshqacha bo‘lishi kerak bo‘lganda qo‘shadi. Har tokenga uch nom o‘ylab topish — ortiqcha yuk.

::: warn Tipik tuzoq: komponent primitivni chaqiradi
`background: var(--blue-600)` ishlaydi, lekin mavzu almashtiriladigan joyning o‘zi yo‘qoladi. Qorong‘i mavzuda bu tugma eski rangda qoladi. Yuqoridagi simulyatsiyada “Xato” katagini belgilab, mavzuni almashtiring — aynan shu holat.
:::

### Nom qo‘yish

Nom ko‘rinishni emas, **vazifani** aytadi: ko‘rinish o‘zgaradi, vazifa qoladi.

| Yomon | Yaxshi | Nega |
|---|---|---|
| `gray-text-2` | `text.muted` | Qorong‘i mavzuda bu rang och kulrang bo‘ladi |
| `red` | `text.danger`, `surface.danger` | Matn va fon uchun ikki xil qizil kerak |
| `big-padding` | `space.6` | “Katta” nechta ekanini hech kim eslamaydi |
| `blue-button` | `action.bg` | Brend yashilga o‘tsa, nom yolg‘on gapiradi |

Qolip: **toifa → vazifa → holat**. Masalan: `action.bg`, `action.bg-hover`, `text.on-action`, `border.focus`.

### Fayl formati: DTCG

Ilgari har vosita tokenni o‘zicha yozardi. 2025-yil 28-oktabrda Design Tokens Community Group birinchi **barqaror** versiyani chiqardi: `2025.10`. Endi Figma, kod va hujjat bitta faylni tushunadi.

```json [tokens/light.tokens.json]
{
  "brand": {
    "$type": "color",
    "400": { "$value": { "colorSpace": "srgb", "components": [0.424, 0.624, 1], "hex": "#6c9fff" } },
    "600": { "$value": { "colorSpace": "srgb", "components": [0.133, 0.38, 0.867], "hex": "#2261dd" } }
  },
  "space": {
    "$type": "dimension",
    "4": { "$value": { "value": 16, "unit": "px" } }
  },
  "action": {
    "$type": "color",
    "bg": { "$value": "{brand.600}", "$description": "Asosiy tugma foni" }
  },
  "primary": { "$type": "color", "$value": "{action.bg}", "$deprecated": "action.bg ishlating" }
}
```

| Qoida | Tafsiloti |
|---|---|
| `$value` majburiy | Ichida `$value` bor obyekt — token, yo‘g‘i — guruh |
| `$type` meros bo‘ladi | Tokenning o‘zi → havola qilingan token → eng yaqin guruh |
| `{a.b}` — havola | Aylana havola — xato |
| `$deprecated` | `true` yoki izoh matni |
| Nomlar | `$` bilan boshlanmaydi, ichida `{`, `}` va `.` bo‘lmaydi |
| Fayl | `.tokens.json`, turi `application/design-tokens+json` |

::: note Bu W3C standartimi?
Yo‘q. Bu — hamjamiyat guruhining yakuniy hisoboti: standartlar yo‘lida emas, lekin barqaror deb e’lon qilingan va aynan ishlatish uchun yozilgan. Vositalar uni qo‘llay boshlagan.
:::

Mavzular uchun alohida modul bor — **resolver**. U qaysi fayllar qaysi sharoitda birlashishini aytadi:

```json [tokens/theme.resolver.json]
{
  "version": "2025.10",
  "sets": { "base": { "sources": [{ "$ref": "./light.tokens.json" }] } },
  "modifiers": {
    "theme": {
      "default": "light",
      "contexts": { "light": [], "dark": [{ "$ref": "./dark.tokens.json" }] }
    }
  },
  "resolutionOrder": [{ "$ref": "#/sets/base" }, { "$ref": "#/modifiers/theme" }]
}
```

`dark.tokens.json` da faqat farq yoziladi: `action.bg` endi `{brand.400}`. Keyingi manba oldingisini almashtiradi.

### Quvur: JSON’dan CSS’gacha

::: sim token-quvuri | Uch ssenariy: rang o‘zgardi, nom o‘chirildi, nom bosqichma-bosqich almashtirildi.
:::

| Vosita | Qisqacha |
|---|---|
| **Terrazzo 2** | DTCG 2025.10 ni resolver bilan birga to‘liq tushunadi; CSS, Tailwind, JS chiqaradi |
| **Style Dictionary 5** | Eng ko‘p tarqalgani: veb, iOS, Android uchun tayyor formatlar, o‘zingiznikini yozish oson |
| **Tokens Studio** | Figma plagini: tokenlarni maket ichida boshqaradi va repo bilan sinxronlaydi |

```ts [terrazzo.config.ts]
import { defineConfig } from '@terrazzo/cli'
import css from '@terrazzo/plugin-css'

export default defineConfig({
  tokens: ['./tokens/theme.resolver.json'],
  outDir: './dist/',
  plugins: [
    css({
      filename: 'tokens.css',
      permutations: [
        { input: { theme: 'light' }, prepare: css => `:root {\n${css}\n}` },
        { input: { theme: 'dark' }, prepare: css => `[data-theme='dark'] {\n${css}\n}` },
      ],
    }),
  ],
})
```

`npx tz build` natijasi (qisqartirilgan). Havolalar `var()` bo‘lib qolganiga e’tibor bering — zanjir CSS’da ham saqlanadi:

```css [dist/tokens.css]
:root {
  --brand-600: rgb(13.3% 38% 86.7%);
  --action-bg: var(--brand-600);
  --space-4: 16px;
}
[data-theme='dark'] {
  --action-bg: var(--brand-400);
}
```

::: tip Generatorsiz ham bo‘ladi
Bitta veb-ilova uchun tokenlarni to‘g‘ridan-to‘g‘ri CSS o‘zgaruvchilari qilib yozing. JSON va generator ikkinchi platforma (mobil, email, hujjat) yoki Figma bilan almashinuv kerak bo‘lganda o‘zini oqlaydi.
:::

### CSS’da mavzu

```css [assets/tokens.css]
:root {
  color-scheme: light;               /* scrollbar, input va select ham mavzuga moslashadi */
  --surface-card: #ffffff;
  --text-default: #303339;
  --action-bg: #2261dd;
  --action-text: #ffffff;
}
[data-theme='dark'] {
  color-scheme: dark;
  --surface-card: #303339;
  --text-default: #f6f7f8;
  --action-bg: #6c9fff;
  --action-text: #1d1f23;
}
```

Komponent faqat o‘zgaruvchini biladi, mavzu haqida esa hech narsa bilmaydi. Tugmani bosib ko‘ring:

```vue
<script setup>
import { ref } from 'vue'
const dark = ref(false)
</script>

<template>
  <section class="page" :data-theme="dark ? 'dark' : null">
    <article class="card">
      <b>Sprint rejasi</b>
      <p>12 ta vazifa, juma kuni yakun</p>
      <button @click="dark = !dark">{{ dark ? 'Yorug‘' : 'Qorong‘i' }} mavzu</button>
    </article>
  </section>
</template>

<style>
.page { --surface: #f6f7f8; --card: #ffffff; --text: #303339; --muted: #666c77; --action: #2261dd; --on-action: #ffffff }
.page[data-theme='dark'] { --surface: #1d1f23; --card: #303339; --text: #f6f7f8; --muted: #bdc1c9; --action: #6c9fff; --on-action: #1d1f23 }

.page { background: var(--surface); padding: 24px; border-radius: 14px; transition: background .4s }
.card { background: var(--card); color: var(--text); padding: 18px; border-radius: 12px; transition: background .4s, color .4s }
.card p { color: var(--muted); margin: 4px 0 14px }
.card button { background: var(--action); color: var(--on-action); border: 0; border-radius: 9px; padding: 10px 16px; font: 600 15px system-ui; cursor: pointer }
</style>
```

| Usul | Qachon |
|---|---|
| `[data-theme]` atributi | Foydalanuvchi o‘zi tanlaydi, uchinchi mavzu ham bo‘lishi mumkin |
| `light-dark(#fff, #303339)` | Faqat ikki mavzu bor va u `color-scheme` ga ergashadi |
| `@media (prefers-color-scheme: dark)` | Faqat tizim sozlamasi, sahifada tugmasi yo‘q |

::: warn Tipik tuzoq: sahifa ochilganda “oq chaqnash”
Mavzu `localStorage` dan Vue ishga tushgandan keyin o‘qilsa, qorong‘i mavzudagi odam har safar yorug‘ sahifani bir lahza ko‘radi. Atribut birinchi chizishdan **oldin** qo‘yilishi kerak: `<head>` dagi kichik inline skript yoki Nuxt’da `@nuxtjs/color-mode` moduli (CSP uchun unga nonce kerak, [9-bob](#bob-9)).
:::

### Tailwind bilan

Tailwind 4 o‘z tokenlarini `@theme` dan oladi. `inline` so‘zi muhim: utility ichiga qiymat emas, **sizning o‘zgaruvchingiz** yoziladi va mavzu almashganda o‘zi yangilanadi.

```css [assets/main.css]
@import "tailwindcss";
@import "./tokens.css";

@theme inline {
  --color-*: initial;                      /* standart palitra o‘chdi: bg-blue-500 endi yo‘q */
  --color-surface: var(--surface-card);
  --color-body: var(--text-default);
  --color-action: var(--action-bg);
  --color-action-hover: color-mix(in oklch, var(--action-bg) 88%, black);
  --color-on-action: var(--action-text);
}
```

Endi `bg-action text-on-action` ishlaydi, `bg-blue-500` esa umuman klass yaratmaydi. Bitta qator butun jamoani palitradan tashqariga chiqishdan to‘xtatadi.

## Rang va kontrast

### Palitra: nega OKLCH

`hsl()` da 50 % yorqinlikdagi sariq va ko‘k ko‘zga butunlay boshqacha ko‘rinadi. **OKLCH** da esa `L` — ko‘z sezadigan yorqinlik: har tusning 600-pog‘onasi oq fonda deyarli bir xil o‘qiladi.

```css
:root {
  --brand-600: oklch(0.53 0.2 262);                       /* yorqinlik, to‘yinganlik, tus */
  --brand-600-hover: oklch(from var(--brand-600) calc(l - 0.06) c h);
  --overlay: color-mix(in oklch, var(--gray-950) 55%, transparent);
}
```

Tajribada foydali qoida: palitrani shunday tuzingki, **600 va undan to‘q** pog‘onalar oq fonda matn uchun, **400 va undan och** pog‘onalar qorong‘i fonda matn uchun yarasin. Shunda dizayner ham, dasturchi ham kontrastni har safar hisoblamaydi.

::: sim kontrast | Tusni suring: chegaradan o‘tadigan pog‘ona deyarli o‘zgarmaydi. Fonni almashtirsangiz-chi?
:::

### Kontrast talablari (WCAG 2.2)

| Nima | Kamida | Mezon |
|---|---|---|
| Oddiy matn | 4,5 : 1 | 1.4.3, AA |
| Yirik matn: 24 px dan yoki 18,66 px qalin | 3 : 1 | 1.4.3, AA |
| Ikonka, maydon chegarasi, fokus halqasi | 3 : 1 | 1.4.11, AA |
| Kuchaytirilgan talab, oddiy matn | 7 : 1 | 1.4.6, AAA |

O‘chirilgan tugma, logotip va bezak bu talabga kirmaydi. Rang **yagona** belgi bo‘lmasin: xato maydonda qizil chegaradan tashqari matn va ikonka ham bo‘ladi (1.4.1).

Formulasi qisqa: har rangning yorqinligi topiladi, keyin ochrog‘i to‘qrog‘iga bo‘linadi.

```js
const luminance = hex => {
  const [r, g, b] = [1, 3, 5].map(i => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b        // yashil eng “og‘ir”: ko‘z unga eng sezgir
}
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

console.log(contrast('#2261dd', '#ffffff').toFixed(2))   // 5.49 — matnga yetadi
console.log(contrast('#6c9fff', '#ffffff').toFixed(2))   // 2.61 — yetmaydi
console.log(contrast('#d00000', '#008000').toFixed(2))   // 1.11 — rang boshqa, yorqinlik bir xil
```

::: api contrast-color(<rang>) ¦ CSS, Baseline 2026-aprel
Berilgan fon uchun qora yoki oqdan kontrasti kattasini tanlaydi. Foydalanuvchi o‘zi rang tanlaydigan joyda qo‘l keladi: teg, avatar, kalendar hodisasi.

```css
.tag { background: var(--tag-color); color: contrast-color(var(--tag-color)); }
```

**Qachon:** fon rangi oldindan noma’lum. **Qachon emas:** tizimning o‘z ranglari — ularda matn rangi tokenda yozilgan va tekshirilgan.

**Tipik xato:** natijani tekshirmaslik. O‘rtacha yorqinlikdagi fonda (masalan, `#808080`) qora ham, oq ham juda baland kontrast bermaydi.
:::

::: note WCAG 3 haqida
WCAG 3 — hali qoralama. W3C uni “yana bir necha yil”dan keyin standart bo‘ladi deydi va u chiqqach ham WCAG 2 darhol bekor bo‘lmaydi. Shuning uchun hozir tayanadigan hujjat — WCAG 2.2.
:::

### Qorong‘i mavzu — teskari ranglar emas

- **Balandlikni yorug‘lik ko‘rsatadi.** Qora fonda soya ko‘rinmaydi: dialog kartadan, karta sahifadan biroz ochroq bo‘ladi.
- **To‘yinganlik kamayadi.** Oq fondagi `brand.600` qorong‘ida “yonib” ketadi, o‘rniga `brand.400` olinadi.
- **Toza oq matn emas.** `#ffffff` o‘rniga `gray.50`: uzoq o‘qiganda ko‘z charchamaydi.
- **Rasm va logotip.** Oq fonli PNG qora sahifada to‘rtburchak bo‘lib qoladi — shaffof SVG yoki ikkinchi nusxa kerak.

## Shrift, oraliq va harakat

### Shrift va oraliq shkalasi

Shkala — oldindan kelishilgan qiymatlar ro‘yxati. Shrift o‘lchamlari **ko‘paytirish** bilan (`16 × 1,25`), oraliqlar esa 4 ga karrali sonlar bilan o‘sadi.

::: sim shkala | Nisbatni 1,333 qiling, ekranni 360 px gacha suring: “Autentifikatsiya” sig‘maydi. Keyin `clamp()` ni yoqing.
:::

```css
:root {
  --text-md: 1rem;                                          /* rem: foydalanuvchi sozlamasiga ergashadi */
  --text-3xl: clamp(1.75rem, 1.3587rem + 1.7391vw, 2.75rem);  /* 360 px da 28, 1280 px da 44 px */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px;  --space-4: 16px;  --space-6: 24px;
}
```

- **`rem`, `px` emas.** Brauzerda shriftni kattalashtirgan odam uchun `px` dagi matn o‘zgarmaydi.
- **Qator balandligi ham token.** Matn uchun 1,5 atrofida, sarlavha uchun 1,15–1,25.
- **Raqamlar jadvalda** — `font-variant-numeric: tabular-nums`: ustunlar “sakramaydi”.
- **O‘zbekcha matn uzunroq.** “Save” — 4 harf, “Saqlash” — 7; “Settings” va “Sozlamalar”. Tugma va tablarga qat’iy en bermang, uzun so‘zga `overflow-wrap: anywhere` qo‘ying. `hyphens: auto` ga tayanmang: brauzerlarda `uz` uchun bo‘g‘in ko‘chirish lug‘ati odatda yo‘q.

### Soya, radius, qatlam

| Token | Nima uchun |
|---|---|
| `radius.sm/md/lg/full` | Element qanchalik katta bo‘lsa, radius ham shuncha katta. Ichki burchak = tashqi radius − chekinish |
| `shadow.1/2/3` | Balandlik: karta, ochilgan menyu, dialog. Uchtasi yetadi |
| `z.menu`, `z.dialog`, `z.toast` | Tartib ro‘yxati bitta joyda. `z-index: 9999` poygasi shu bilan tugaydi |

### Harakat

Harakat ham token: **davomiylik** va **egri chiziq** (easing). Ular kelishilmagan bo‘lsa, bir ilovada menyu 100 ms da, ikkinchisi yarim soniyada ochiladi.

::: sim harakat | Yo‘lakni bosib tanlang. Nuqtalar teng vaqt oralig‘ida: qayerda siyrak bo‘lsa, o‘sha yerda tez.
:::

| Token | Qiymat | Qayerda |
|---|---|---|
| `duration.fast` | 100–150 ms | Hover, bosilish, rang |
| `duration.base` | 200–300 ms | Menyu, tooltip, akkordeon |
| `duration.slow` | 350–500 ms | Dialog, yon panel, katta ko‘chish |
| `ease.enter` | `cubic-bezier(.16, 1, .3, 1)` | Paydo bo‘lish |
| `ease.exit` | `cubic-bezier(.7, 0, .84, 0)` | Yo‘qolish, taxminan chorakka qisqaroq |
| `ease.move` | `cubic-bezier(.65, 0, .35, 1)` | Ekrandagi narsa joyini o‘zgartirganda |

```css
.panel { transition: transform var(--duration-slow) var(--ease-enter), opacity var(--duration-base) linear; }

@media (prefers-reduced-motion: reduce) {
  :root { --duration-base: 1ms; --duration-slow: 1ms; }   /* tokenlar tufayli bitta joyda */
}
```

Animatsiyani faqat `transform` va `opacity` da qiling: ular layout’ni qayta hisoblatmaydi ([1-bobdagi](#bob-1) rendering zanjiri). `prefers-reduced-motion` esa bezak emas: vestibulyar muammosi bor odamda katta siljishlar bosh aylantiradi.

## Komponentlar

### Anatomiya

Oddiy tugma ham bir nechta qavatdan iborat va har biri o‘z tokeniga ega:

::: sim tugma-anatomiya | Qavatlarni birma-bir ajrating. Qaysi biri ko‘rinmaydi, lekin baribir kerak?
:::

### API: variant, o‘lcham, slot

Komponentning prop’lari — uning **ommaviy API’si**. Bir marta chiqarilgan prop’ni o‘chirish hamma mijozni buzadi, shuning uchun u kam va aniq bo‘ladi.

| Qaror | Yaxshi | Yomon |
|---|---|---|
| Ko‘rinish turi | `variant="danger"` | `danger outlined rounded` — uchta boolean |
| O‘lcham | `size="sm"` | `height="32"` |
| Mazmun | slot: `<template #icon>` | `iconName`, `iconColor`, `iconSize` prop’lari |
| Teg | `as="a"` yoki `asChild` | `UiButtonLink`, `UiButtonRouter` nusxalari |
| Tashqi uslub | faqat joylashuv: `class="mt-4"` | `class="bg-red-500"` bilan bo‘yash |

Boolean prop’lar nega xavfli ekanini ko‘ring:

::: sim matritsa | “Yana boolean prop”ni 3 gacha suring. Keyin “Har o‘qni alohida” ni tanlang: nechta surat yetadi?
:::

::: api tv({ base, variants, compoundVariants, defaultVariants }) ¦ tailwind-variants 4
Variantlarni bitta obyektda e’lon qiladi va klass satrini qaytaradigan **tiplangan** funksiya beradi. Zid klasslarni (`px-4` va `px-8`) ichidagi `tailwind-merge` hal qiladi.

```ts [components/ui/button.variants.ts]
import { tv, type VariantProps } from 'tailwind-variants'

export const button = tv({
  base: 'inline-flex items-center justify-center gap-2 rounded-control font-medium',
  variants: {
    variant: {
      primary: 'bg-action text-on-action hover:bg-action-hover',
      ghost: 'text-body hover:bg-hover',
      danger: 'bg-danger text-on-danger',
    },
    size: { sm: 'h-8 px-3 text-sm', md: 'h-10 px-4' },
  },
  compoundVariants: [{ variant: 'ghost', size: 'sm', class: 'px-2' }],
  defaultVariants: { variant: 'primary', size: 'md' },
})
export type ButtonVariants = VariantProps<typeof button>

button({ variant: 'ghost', size: 'sm' })   // '… h-8 text-sm px-2'
button({ class: 'px-8 mt-4' })             // px-4 yo‘qoldi, px-8 qoldi
```

**Qachon:** Tailwind ishlatadigan har qanday kutubxona. **Muqobili:** `class-variance-authority` — kichikroq, lekin zid klasslarni o‘zi birlashtirmaydi.

**Tipik xato:** klassni bo‘laklab yig‘ish (`` `bg-${color}` ``): Tailwind uni topa olmaydi ([7-bob](#bob-7)).
:::

```vue [components/ui/UiButton.vue]
<script setup lang="ts">
import { Primitive, type PrimitiveProps } from 'reka-ui'
import { button, type ButtonVariants } from './button.variants'

const { as = 'button', asChild, variant, size, loading = false } =
  defineProps<PrimitiveProps & { variant?: ButtonVariants['variant']; size?: ButtonVariants['size']; loading?: boolean }>()
</script>

<template>
  <Primitive :as="as" :as-child="asChild" :class="button({ variant, size })"
    :aria-busy="loading || undefined" :aria-disabled="loading || undefined">
    <slot name="icon" />
    <slot />
  </Primitive>
</template>
```

`asChild` teg almashtiradi, ko‘rinish esa qoladi: `<UiButton as-child><NuxtLink to="/new">Yangi vazifa</NuxtLink></UiButton>` — natijada bitta `<a>` chiqadi, ichma-ich tugma emas.

### Uslubsiz (headless) asos

Dialog, menyu, combobox kabi komponentlarda ko‘rinish — ishning kichik qismi. Qolgani: fokus, klaviatura, ekran o‘quvchi.

::: sim headless | Avval “Qo‘lbola div” ni ko‘ring: oyna chiroyli, lekin klaviatura bilan ishlab bo‘lmaydi.
:::

**Headless kutubxona** shu xulqni beradi, uslubni esa bermaydi. Vue’da bu — **Reka UI**: Nuxt UI ham, shadcn-vue ham uning ustiga qurilgan.

::: api <DialogRoot> · <DialogContent> · data-state ¦ Reka UI 2
Komponent bo‘laklarga ajratilgan: har birini o‘zingiz joylashtirasiz va bo‘yaysiz. Holat `data-state="open | closed"` atributi bilan beriladi.

```vue [components/ui/UiDialog.vue]
<script setup lang="ts">
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from 'reka-ui'

const open = defineModel<boolean>('open', { default: false })
defineProps<{ title: string; description?: string }>()
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogTrigger as-child><slot name="trigger" /></DialogTrigger>
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 bg-overlay data-[state=open]:animate-fade-in" />
      <DialogContent class="fixed top-1/2 left-1/2 -translate-1/2 rounded-card bg-surface p-6">
        <DialogTitle class="text-lg font-semibold">{{ title }}</DialogTitle>
        <DialogDescription v-if="description" class="text-muted">{{ description }}</DialogDescription>
        <slot />
        <footer class="mt-4 flex justify-end gap-2">
          <DialogClose as-child><UiButton variant="ghost">Bekor qilish</UiButton></DialogClose>
          <slot name="actions" />
        </footer>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
```

**Tekin keladi:** `role="dialog"`, nom va tavsif bog‘lanishi, fokusni ichkariga ko‘chirish, ushlab turish va qaytarish, Esc, orqa fonni o‘chirish.

**Tipik xato:** `DialogTitle` ni tashlab ketish. Ko‘rinmasin desangiz — `VisuallyHidden` ichiga oling, lekin o‘chirmang.
:::

::: tip Oddiy oynaga kutubxona shart emas
Brauzerning `<dialog>` elementi `showModal()` bilan ochilsa, orqa sahifa `inert` bo‘ladi, Esc ishlaydi va fokus qaytadi. Popover uchun `popover` atributi bor ([0-tom, 5-bob](#t0-bob-5)). Kutubxona combobox, menyu, sana tanlagich kabi murakkablariga kerak.
:::

### Komponentlarni qayerdan olamiz

::: sim kutubxona-tanlov | Uch savolga javob bering. Javob texnologiyaga emas, jamoangizga bog‘liq.
:::

## Hamma uchun qulaylik

Dizayn tizimining eng katta foydasi shu: qulaylik (accessibility) bir marta, komponent ichida hal qilinadi va hamma sahifaga tarqaladi.

| Talab | WCAG 2.2 | Qayerda hal bo‘ladi |
|---|---|---|
| Matn va chegara kontrasti | 1.4.3, 1.4.11 | Tokenlarda |
| Hamma narsa klaviaturada ishlaydi | 2.1.1 | Headless asosda |
| Fokus ko‘rinadi | 2.4.7 | Komponentda: `:focus-visible` |
| Fokusni yopishqoq header to‘sib qo‘ymaydi | 2.4.11, AA | Sahifa tuzilishida: `scroll-padding-top` |
| Bosish maydoni kamida 24 × 24 px | 2.5.8, AA | Komponentda |
| Nom, rol, holat dasturga ma’lum | 4.1.2 | Komponentda |
| Xato matni maydonga bog‘langan | 1.3.1, 3.3.1 | `UiField` da |

Tizim **hal qilmaydigan** narsalar ham bor: sarlavhalar tartibi, havola matnining ma’nosi, sahifadagi fokus tartibi. Bular mahsulot jamoasida qoladi.

::: sec Kutubxona ham hujum yuzasi
Paketni yangilaganingizda uning butun daraxti yangilanadi. `UiMarkdown` yoki `UiRichText` kabi komponent ichidagi `v-html` bitta joyda tozalanmasa, XSS hamma mahsulotga birdan tarqaladi. Bunday komponent bitta bo‘lsin, ichida DOMPurify, atrofida testlar ([9-bob](#bob-9)).
:::

## Hujjat: Storybook

Hujjat bo‘lmasa, odamlar bor komponentni topolmaydi va yangisini yozadi. Storybook har ko‘rinishni alohida sahifada ko‘rsatadi, prop’lar jadvalini tiplardan o‘zi chiqaradi.

::: api preview.meta() · meta.story() ¦ Storybook 11, CSF 4
Bitta **story** — komponentning bitta ko‘rinishi. U hujjat, qo‘lda sinash maydoni va avtomatik test bo‘lib bir vaqtda xizmat qiladi.

```ts [components/ui/UiButton.stories.ts]
import preview from '../../.storybook/preview'
import { expect, fn } from 'storybook/test'
import UiButton from './UiButton.vue'

const meta = preview.meta({
  component: UiButton,
  tags: ['autodocs'],
  argTypes: { variant: { control: 'select', options: ['primary', 'ghost', 'danger'] } },
  args: { default: 'Saqlash', onClick: fn() },
})

export const Primary = meta.story()
export const Danger = meta.story({ args: { variant: 'danger', default: 'O‘chirish' } })
export const Klaviatura = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab()
    await expect(canvas.getByRole('button')).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
})
```

**Qo‘shimchalar:** `@storybook/addon-a11y` — axe tekshiruvi, `@storybook/addon-vitest` — har story’ni haqiqiy brauzerda test qilib yurgizadi.
:::

Yaxshi komponent sahifasida olti narsa bo‘ladi: **qachon** ishlatiladi, **qachon emas**, jonli misollar, prop’lar, klaviatura, matn qoidalari (“Ha” emas, “Loyihani o‘chirish”). Eng ko‘p unutiladigani — “qachon emas”.

## Testlar

| Qatlam | Vosita | Nimani ushlaydi |
|---|---|---|
| Tiplar | TypeScript, `vue-tsc` | Yo‘q variant, unutilgan majburiy prop |
| Xulq | Vitest brauzer rejimi, story’dagi `play` | Klaviatura, fokus, hodisalar |
| Qulaylik | axe | Rol, nom, kontrast. Faqat bir qismini: qolganini odam klaviatura va ekran o‘quvchi bilan sinaydi |
| Ko‘rinish | Playwright `toHaveScreenshot`, Chromatic | Kutilmagan siljish, yo‘qolgan halqa, o‘ralib ketgan matn |

::: sim vizual-test | Tugma chekinishini o‘zgartiring va 24 ta suratdan haqiqiy xatoni toping. “Hammasini tasdiqlash”ga shoshilmang.
:::

```ts [tests/visual.spec.ts]
import { expect, test } from '@playwright/test'

for (const theme of ['light', 'dark'])
  for (const story of ['uibutton--primary', 'uibutton--danger', 'uidialog--open'])
    test(`${story} · ${theme}`, async ({ page }) => {
      await page.goto(`/iframe.html?id=${story}&globals=theme:${theme}`)
      await page.evaluate(() => document.fonts.ready)               // shrift yuklansin
      await expect(page.locator('#storybook-root')).toHaveScreenshot({
        animations: 'disabled',                                     // yarim yo‘ldagi animatsiya yo‘q
        maxDiffPixelRatio: 0.001,
      })
    })
```

Namuna suratlar CI bilan **bir xil muhitda** olinadi: macOS va Linux shriftni boshqacha chizadi. Odatda buning uchun Playwright’ning rasmiy Docker image’i ishlatiladi.

## Paket va versiyalar

### Tuzilma

```text
packages/
  tokens/          JSON manba → dist/tokens.css, dist/tokens.ts
  ui/              komponentlar; vue — peerDependency
    src/button/    UiButton.vue · button.variants.ts · UiButton.stories.ts · UiButton.test.ts
apps/
  docs/            Storybook
  web/  admin/     mahsulotlar: "@taskflow/ui": "workspace:*"
```

```json [packages/ui/package.json]
{
  "name": "@taskflow/ui",
  "version": "4.3.0",
  "type": "module",
  "exports": {
    ".": { "types": "./dist/index.d.ts", "import": "./dist/index.js" },
    "./tokens.css": "./dist/tokens.css"
  },
  "sideEffects": ["*.css"],
  "peerDependencies": { "vue": "^3.5" },
  "dependencies": { "reka-ui": "^2.12.0" }
}
```

::: warn Tipik tuzoq: ikki nusxa Vue
`vue` paketning `dependencies` ida tursa, ilovada ikkita Vue paydo bo‘lishi mumkin: `inject()` bo‘sh qaytaradi, reaktivlik “ba’zan ishlamaydi”. Framework doim **peer** bog‘liqlik bo‘ladi, build’da esa `external`.
:::

### Nima buzuvchi o‘zgarish?

UI paketida “buzuvchi” degani faqat TypeScript xatosi emas:

| O‘zgarish | Versiya |
|---|---|
| Prop yoki token nomi o‘chdi | major |
| Standart `size` boshqacha bo‘ldi | major: kod o‘zgarmaydi, ekran o‘zgaradi |
| `peerDependencies` dagi eng kichik versiya ko‘tarildi | major |
| Yangi ixtiyoriy prop, yangi variant | minor |
| Eski nom `$deprecated` bo‘ldi, ikkalasi ham ishlaydi | minor |
| Fokus halqasi yoki ARIA tuzatildi | patch |

Versiyani qo‘lda hisoblamaslik uchun **changesets** ishlatiladi: har PR’da `npx changeset` o‘zgarish turini va izohini so‘raydi, relizda esa `changeset version` raqamni oshirib, `CHANGELOG.md` ni yozadi.

Eskirtirish yo‘li doim uch bosqich: **qo‘shish** (yangi nom, eskisi unga havola), **ko‘chirish** (linter va codemod), **olib tashlash** (keyingi major).

## Boshqaruv: kim qaror qiladi

::: sim yangi-komponent | O‘z loyihangizdagi oxirgi “buni kutubxonaga qo‘shaylik” degan gapni shu daraxtdan o‘tkazing.
:::

| Model | Qanday ishlaydi | Xavfi |
|---|---|---|
| Markazlashgan | Alohida jamoa hammasini yozadi | Navbat: mahsulotlar kutib qoladi |
| Federativ | Mahsulot jamoalari hissa qo‘shadi, kichik yadro ko‘rib chiqadi | Yadroga vaqt ajratilmasa, sifat tarqalib ketadi |
| “Yulduzli odam” | Bitta ishqiboz | U ketsa, tizim to‘xtaydi |

Tizim ishlayotganini uch raqam ko‘rsatadi:

- **Qamrov** — ekrandagi komponentlarning necha foizi kutubxonadan.
- **Xom qiymatlar** — koddagi hex va shkaladan tashqari piksellar soni. U kamayishi kerak.
- **Yangilanish kechikishi** — mahsulotlar oxirgi versiyadan nechta major orqada.

Qoidani odam emas, CI eslatadi: xom rang va oraliqni linter to‘xtatadi, Reka UI’ni kutubxonadan tashqarida to‘g‘ridan-to‘g‘ri import qilishni ESLint’dagi `no-restricted-imports` taqiqlaydi. Istisno kerak bo‘lsa — sababi yozilgan izoh bilan.

## Figma va kod

| Figma’da | Kodda |
|---|---|
| O‘zgaruvchi (variable) | Token |
| Rejim (mode): yorug‘, qorong‘i | Resolver konteksti, `[data-theme]` |
| Komponent xossasi | Prop |
| Slot | Slot |
| Code Connect | Maketdagi komponent yonida haqiqiy kod namunasi |

2025-yil oxiridan Figma o‘zgaruvchilarni JSON qilib import va eksport qiladi, shuning uchun alohida plagin har doim ham shart emas. Lekin eng muhimi vosita emas, **yo‘nalish**: manba bitta bo‘ladi va o‘zgarish undan ikkinchisiga PR orqali boradi. Ikki tomonga ham erkin yoziladigan “sinxron”da kim yutishi tasodifga qoladi.

## AI agentlar va dizayn tizimi

Kod agenti qoidani bilmasa, eng ko‘p uchraydigan yo‘ldan ketadi: `bg-blue-600`, yangi `<div class="modal">`, tasodifiy oraliq. Uni tizim ichida ushlaydigan to‘rt narsa:

1. **`CLAUDE.md` da uch qator:** “Faqat `@taskflow/ui`. Xom rang yozma. Yangi komponentdan oldin hujjatdan qidir” ([5-tom, 4-bob](#t5-bob-4)).
2. **Mashina o‘qiydigan hujjat.** Storybook 11 da agentlar uchun rasmiy skill’lar chiqdi: story yozish, sinash va ko‘rinishni tekshirish.
3. **Figma MCP serveri** — agent maketdagi rangni emas, **token nomini** o‘qiydi.
4. **Linter xabarida yechim.** “`#1d4fd8` o‘rniga `var(--action-bg)`”: agent ham, odam ham shu zahoti tuzatadi.

## TaskFlow’da birinchi oy

1. **Sanab chiqing.** `grep -rhoiE '#[0-9a-f]{6}' src | sort | uniq -c | sort -rn | head -30` — nechta “bir xil ko‘k” borligini ko‘rsatadi. Shu ro‘yxat bilan rahbarni ham ishontirish oson.
2. **Tokenlar.** 12–15 ta semantik rang, 8 ta oraliq, 7 ta shrift, 3 ta radius. Qorong‘i mavzu shu bosqichda tekinga chiqadi.
3. **To‘rtta komponent:** `UiButton`, `UiField`, `UiDialog`, `UiToast`. Ular ekranlarning katta qismini yopadi.
4. **Hujjat va testlar:** Storybook, axe, vizual suratlar CI’da.
5. **Linter “ogohlantirish” rejimida,** keyin yangi fayllar uchun “xato” rejimida. Eski kod sahifama-sahifa ko‘chadi.

## Tipik xatolar

| Xato | Oqibati | To‘g‘risi |
|---|---|---|
| Birdan 50 ta komponent rejalash | Yarim yil ish, hech kim ishlatmaydi | Tokenlar, keyin eng ko‘p takrorlangan 4–5 tasi |
| Har so‘rovga yangi prop | `UiButton` da 27 ta prop | Slot, kompozitsiya, yangi variant uchun RFC |
| Qorong‘i mavzuni “keyin” ga qoldirish | Xom ranglar yuzlab joyda | Semantik tokenlar birinchi kundan |
| Hujjat faqat prop’lar jadvali | “Toast’mi, dialogmi?” degan savol har hafta | “Qachon” va “qachon emas” bo‘limlari |
| Majburlash bilan kiritish | Jamoalar aylanib o‘tadi | Kutubxona ishni tezlashtirsin, keyin qoida |

::: rare
`@property` bilan tiplangan o‘zgaruvchi · `@container style()` so‘rovlari · CSS `@scope` · web component’larda `::part` · `forced-colors` (Windows kontrast rejimi) · Style Dictionary’da o‘z transform’ingiz · Tokens Studio matematikasi · Chromatic’ning TurboSnap’i · ko‘p brendli Figma’da extended collections.
:::

::: new 2025–2026: nima o‘zgardi
- **2025-oktabr:** DTCG’ning birinchi barqaror versiyasi — format, rang va resolver modullari.
- **2025-oktabr:** Figma o‘zgaruvchilarni JSON bilan import/eksport qilish, kengaytiriladigan kolleksiyalar va slotlarni e’lon qildi.
- **2026-mart:** Terrazzo 2 — resolverlar bilan to‘liq DTCG 2025.10.
- **2026-aprel:** `contrast-color()` — Baseline, hamma asosiy brauzerda.
- **2026-oktabr:** tailwind-variants 4.
- **2026-dekabr:** Storybook 11 — CSF 4 barqaror, `@storybook/test-runner` o‘rniga `addon-vitest`, agentlar uchun skill’lar.
:::

## Mashqlar

:::: ex oson | Token qaysi qavatda
Primitiv, semantik va komponent tokenlarini ajrating, qorong‘i mavzuda nima o‘zgarishini ayting va yomon nomga yaxshisini toping.
::: ans
Semantik: `text.muted`, `action.bg`, `surface.card` — ular vazifani aytadi. Qorong‘i mavzuda aynan shu qavatning havolalari boshqa pog‘onalarga ulanadi; palitra ham, komponentlar ham o‘zgarmaydi. `red-dark-2` o‘rniga `text.danger`: ertaga xato rangi to‘q sariq bo‘lsa ham nom to‘g‘ri qoladi.
:::
::::

:::: ex o‘rta | Havolalarni yechish
DTCG faylini `{ 'button.bg': { type, value } }` ko‘rinishidagi tekis ro‘yxatga aylantiradigan `resolveTokens()` ni yozing. Havolalar zanjiri oxirigacha yechilsin, yo‘q token va aylana havola tushunarli xato bersin.
::: ans
Avval daraxtni aylanib, hamma tokenni tekis ro‘yxatga yig‘amiz va yo‘l-yo‘lakay guruh turini uzatamiz. Keyin har nomni rekursiv yechamiz: ko‘rilgan nomlar ro‘yxati (`seen`) aylanani ushlaydi. Turi spetsifikatsiyadagi tartibda: o‘ziniki → havoladagi tokenniki → guruhniki.
:::
::::

:::: ex o‘rta | Kontrastni hisoblash
`contrast(a, b)`, `textOn(fon)` va palitradan birinchi o‘qiladigan pog‘onani topadigan `firstReadable()` ni yozing.
::: ans
Kanalni 0–1 oralig‘iga keltirib, gamma egri chizig‘ini “yechamiz”, keyin yorqinlikni og‘irliklar bilan yig‘amiz: yashil 0,7152, qizil 0,2126, ko‘k 0,0722. `firstReadable` — talabdan o‘tganlar ichida kontrasti **eng kichigi**: u fonga eng yaqin, lekin hali o‘qiladi. Shu sababli bitta funksiya yorug‘ va qorong‘i fonda ham ishlaydi.
:::
::::

:::: ex o‘rta | Ikkinchi mavzu
Kartadagi xom ranglarni semantik o‘zgaruvchilarga ko‘chiring va `[data-theme="dark"]` ni qo‘shing. Mavzu ichida komponent qoidalari takrorlanmasin.
::: ans
Yetti o‘zgaruvchi yetadi: ikki sirt, chegara, ikki matn, tugma foni va matni. Qorong‘ida `--action-bg` ochroq pog‘onaga, `--action-text` esa to‘q rangga o‘tadi: oq matn och ko‘kda o‘qilmaydi. `color-scheme: dark` ni unutmang — u scrollbar va standart maydonlarni ham moslaydi.
:::
::::

:::: ex qiyin | variants(): tipli variantlar
`tailwind-variants` ning kichik nusxasini yozing: standart qiymatlar, `compound` qoidalari, tashqi `class` va xato variantni rad etadigan tiplar.
::: ans
Kaliti — generik: `V extends Record<string, Record<string, string>>` va undan kelib chiqqan `{ [K in keyof V]?: keyof V[K] }`. Shunda tip konfiguratsiyaning o‘zidan chiqadi, alohida yozilmaydi. Ishlash paytida `props[key] ?? defaults[key]`: `undefined` ham standartga qaytadi. `compound` faqat **hamma** sharti mos kelganda qo‘shiladi.
:::
::::

:::: ex o‘rta | UiField
Yorliq, izoh va xatoni maydonga bog‘laydigan `UiField` komponentini yozing. Slot `{ id, describedby, invalid }` olsin.
::: ans
`useId()` SSR’da ham bir xil noyob id beradi — `Math.random()` esa hydration xatosini keltirib chiqaradi. `aria-describedby` faqat ekranda bor elementlarning id’laridan yig‘iladi, hech biri bo‘lmasa `undefined`: Vue bunday atributni umuman yozmaydi. Slotga prop berilgani uchun `UiField` input, select yoki istalgan maydon bilan ishlaydi.
:::
::::

:::: ex qiyin | UiTabs va klaviatura
WAI-ARIA naqshi bo‘yicha tablar yozing: rollar, `aria-controls`, ← → Home End, aylanuvchi `tabindex`.
::: ans
“Aylanuvchi tabindex” (roving tabindex): guruhda faqat bitta element Tab navbatida turadi, ichida esa strelkalar yuritadi. Tanlov o‘zgargach, `nextTick()` dan keyin fokus ham ko‘chiriladi. `preventDefault()` faqat o‘zingiz ishlatadigan klavishlarga: Tab’ni ushlab qolsangiz, odam komponent ichida qamalib qoladi.
:::
::::

:::: ex o‘rta | Tokendan CSS’ga
DTCG faylidan `:root` va mavzu bloklarini yaratadigan kichik generator yozing. Havolalar `var(--…)` bo‘lib qolsin, mavzuda faqat farq yozilsin.
::: ans
Havolani yechib qiymatini yozsangiz, mavzu ishlamay qoladi: `--primary` ko‘k bo‘lib “qotib” qoladi. `var(--action-bg)` esa zanjirni brauzerga topshiradi. Farqni topish uchun asosiy tokenlar `Map` ga yig‘iladi va mavzudagi qiymat bilan solishtiriladi.
:::
::::

:::: ex o‘rta | Qaysi versiya?
UI paketidagi oltita o‘zgarish uchun `patch`, `minor` yoki `major` ni tanlang.
::: ans
Yangi ixtiyoriy prop — minor; standart o‘lcham almashdi — **major** (kod o‘sha, ekran boshqa); fokus halqasi tuzatildi — patch; token eskirgan deb belgilandi — minor; token o‘chirildi — major; peer Vue ko‘tarildi — major. Mezon bitta: yangilagan odamning **ekrani yoki kodi** undan so‘ramasdan o‘zgaradimi?
:::
::::

:::: ex oson | PR’ni ko‘rib chiqish
Yangi `UiSaveButton.vue` keldi. Dizayn tizimi qoidalarini buzadigan qatorlarni toping va to‘g‘ri yo‘lni tanlang.
::: ans
`<div @click>`, xom `#1d4fd8`, 17 px chekinish va `outline: none`. Lekin to‘g‘ri javob ularni tuzatish emas, komponentni **o‘chirib**, `UiButton` ishlatish: unda klaviatura, fokus, mavzu va yuklanish holati bor. Takrorlanmasligi uchun esa qoidani linterga topshiramiz.
:::
::::

:::: ex qiyin | Dizayn linteri
CSS’dagi xom ranglar va shkaladan tashqari oraliqlarni topib, eng yaqin tokenni taklif qiladigan `lint()` ni yozing.
::: ans
Izohlarni o‘chirmasdan **bo‘sh joyga** almashtirish kerak — shunda qator raqamlari saqlanadi. Yaqinlik uchun RGB kanallari farqining kvadratlari yig‘indisi yetadi (aniqrog‘i — OKLab masofasi). `ds-ignore` esa zaruriy istisno yo‘li: u bo‘lmasa, odamlar linterni butunlay o‘chirib qo‘yadi.
:::
::::

:::: ex o‘rta | Suyuq o‘lcham
Ikki ekran kengligi uchun berilgan o‘lchamlardan `clamp()` satrini yasaydigan `fluid(min, max)` ni yozing.
::: ans
To‘g‘ri chiziq tenglamasi: qiyalik = (max − min) / (to − from), boshlanishi = min − qiyalik × from. Boshlanishi `rem` ga (÷ 16), qiyaligi `vw` ga (× 100) aylantiriladi. `rem` qismi shart: faqat `vw` bo‘lsa, foydalanuvchi matnni kattalashtira olmaydi.
:::
::::

::: q
1. UI kit, komponentlar kutubxonasi va dizayn tizimi nimasi bilan farq qiladi?
   = **UI kit** — maketdagi shakllar, **kutubxona** — kod paketi, **dizayn tizimi** — ikkalasini bog‘laydigan tokenlar, qoidalar, hujjat va ularning egasi. Asosiy farq qarorda: tizim “qanday chiziladi” dan tashqari “qachon ishlatiladi va kim o‘zgartiradi” degan savolga ham javob beradi.
2. Tokenlarning uch qavati nima va mavzu almashganda qaysi biri o‘zgaradi?
   = **Primitiv** — nima bor (`brand.600`), **semantik** — nima uchun (`action.bg`), **komponent** — aynan qayerda (`button.bg`). Mavzu almashganda faqat semantik qavatning havolalari boshqa primitivlarga ulanadi. Komponent primitivni to‘g‘ridan-to‘g‘ri chaqirsa, unga mavzu yetib bormaydi.
3. Token nomini o‘chirish nega vebda ayniqsa xavfli?
   = `var(--primary)` topilmasa, CSS xato bermaydi: xossa jim bekor bo‘ladi va tugma shaffof qoladi. Swift yoki Kotlin’da esa kompilyator to‘xtatadi. Shuning uchun nom — API: avval eskisi yangisiga havola bo‘ladi, linter ogohlantiradi, hamma ko‘chgach keyingi major’da o‘chiriladi.
4. Oddiy matn, yirik matn va maydon chegarasi uchun eng kam kontrast qancha?
   = Oddiy matn — **4,5 : 1**, yirik matn (24 px dan yoki 18,66 px qalin) — **3 : 1**, interfeys elementlari va ma’noli grafika — **3 : 1**. O‘chirilgan element va bezak bundan mustasno. Rang yagona belgi bo‘lmasligi kerak.
5. Headless kutubxona nimani beradi va nimani bermaydi?
   = Beradi: xulq — fokusni ko‘chirish va qaytarish, klaviatura, ARIA rollari va bog‘lanishlari, Esc. Bermaydi: ko‘rinish. Shuning uchun u o‘z brendi bor dizayn tizimiga poydevor bo‘la oladi, tayyor to‘plamda esa ko‘rinish ham birga keladi.
6. Nega uchta boolean prop o‘rniga bitta `variant` yaxshiroq?
   = Boolean’lar ko‘payadi: uchtasi — 8 ta birikma va ularning yarmi ma’nosiz (`danger` + `success`). `variant` da faqat ma’noli ko‘rinishlar bor, tip qolganini rad etadi, test va hujjat hajmi ham kichik qoladi.
7. Vizual testda chegarani 1 % ga ko‘tarish nega yomon yechim?
   = Butun sahifa suratida 1 % — minglab piksel: yo‘qolgan fokus halqasi unga bemalol yashirinadi. “Yolg‘on qizil”ning sababi chegarada emas, muhitda: shrift, animatsiya, sana, rasm. Avval muhit muzlatiladi, komponent alohida suratga olinadi va chegara kichik qoladi.
8. UI paketida kod buzilmasa ham major bo‘ladigan o‘zgarishga misol keltiring.
   = Standart `size` ning `sm` dan `md` ga almashishi: TypeScript jim, lekin hamma sahifada tugmalar kattalashadi va tartib siljiydi. Yana bir misol — DOM tuzilishi o‘zgarishi: mijozning CSS’i yoki testi eski tuzilishga tayangan bo‘lishi mumkin.
9. Yangi komponentni kutubxonaga qo‘shishdan oldin nimalar so‘raladi?
   = Bor komponentlarni birlashtirib bo‘lmaydimi; kamida ikki jamoa yoki uch joyga **hozir** kerakmi; ichida biznes qoidasi yo‘qmi; dizayni, hujjati, testi va egasi bormi. Bittasi “yo‘q” bo‘lsa, u mahsulot kodida yoki naqsh sifatida qoladi: qo‘shish oson, olib tashlash qiyin.
:::

::: src
- [Design Tokens Format Module 2025.10](https://w3c.github.io/cg-reports/design-tokens/CG-FINAL-format-20251028/)
- [Design Tokens Resolver Module 2025.10](https://www.w3.org/community/reports/design-tokens/CG-FINAL-resolver-20251028/)
- [W3C: Design Tokens specification reaches first stable version](https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/)
- [Terrazzo: resolvers](https://terrazzo.app/docs/guides/resolvers/)
- [Reka UI](https://reka-ui.com/docs/overview/introduction)
- [Storybook: CSF 4](https://storybook.js.org/docs/api/csf/csf-next)
- [InfoQ: Storybook 11](https://infoq.com/news/2026/12/storybook-11-agent-skills)
- [web.dev: contrast-color() — Baseline](https://web.dev/blog/web-platform-04-2026)
- [What’s New in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)
- [WCAG 3 Introduction](https://www.w3.org/WAI/WCAG3)
- [Figma: Schema 2025](https://www.figma.com/blog/schema-2025-design-systems-recap/)
:::
