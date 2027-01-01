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
lead: Dizayn tizimi — saytning ranglari, o‘lchamlari, tugma va oynalari hamda ularni ishlatish qoidalari bitta joyda yig‘ilgani. Bobda ranglarga nom qo‘yishdan boshlab o‘z komponentlar kutubxonangizgacha boramiz: kontrast, shrift, animatsiya, klaviatura bilan ishlash, hujjat, testlar va versiyalar.
---

::: oddiy hujjat / Qoidalar / rang, o‘lcham | quti / Komponentlar / tugma, oyna | laptop / Hamma sahifa / bir xil ko‘rinadi
Lego g‘ishtlari bir-biriga mos keladi, chunki o‘lchami bitta. Har kim o‘z g‘ishtini yasasa, uy qulaydi. Saytda ham tugma, rang va oraliqlar bitta to‘plamdan olinsa, yangi sahifa tez chiqadi va hammasi bir uyga o‘xshaydi. Brend rangi o‘zgarsa, bitta joyda o‘zgartirasiz.
- Ranglarga nom berib, ikki mavzu qilasiz
- Hamma ishlata oladigan tugma va oyna yasaysiz
- Kutubxonani hujjat va test bilan saqlaysiz
:::

## Dizayn tizimi nima

**Nima bu.** Bir marta qabul qilingan qarorni — qaysi ko‘k, qancha masofa, oyna qanday yopiladi — hamma sahifada bir xil ishlatish usuli.

**Nega kerak.** Usiz har dasturchi tugmani o‘zicha yasaydi: saytda besh xil ko‘k va yetti xil tugma paydo bo‘ladi. Uchta narsani aralashtirmang:

| | Nima bu | Nimasi yetishmaydi |
|---|---|---|
| **UI kit** | Figma’dagi tayyor shakllar | Kodga ulanmagan: bir necha oyda ikkisi har xil bo‘lib qoladi |
| **Komponentlar kutubxonasi** | Kod: `UiButton`, `UiDialog` | Qaysi birini qachon ishlatish yozilmagan |
| **Dizayn tizimi** | Ranglar, komponentlar, qoidalar, hujjat va **mas’ul odam** | Doimiy ish: bir marta qilib tugatib bo‘lmaydi |

Foydasi yangi sahifa chizishda emas, **o‘zgarish** kerak bo‘lganda bilinadi. Brend rangi almashgan kunni ko‘ring:

::: sim dizayn-tizimi | Avval “Tizim bilan”, keyin “Tizimsiz”: bir xil topshiriq, bir kun va uch hafta.
:::

### Qachon kerak, qachon erta

| Vaziyat | Nima qilish kerak |
|---|---|
| Bitta sayt, 1–3 dasturchi | Tayyor to‘plam (Nuxt UI) va o‘z ranglaringiz. Kutubxona yozmang |
| Bitta sayt, 5 dan ortiq dasturchi, o‘z brendi bor | Ranglarga nom, `components/ui` papkasi va hujjat — shu loyihaning ichida |
| Ikki va undan ko‘p sayt | Alohida paket: versiyasi, o‘zgarishlar ro‘yxati, testlari va mas’uli bor |
| Bir necha brend | Komponentlar umumiy, har brendning o‘z ranglari |

::: rule Komponentlardan emas, ranglardan boshlang
Ellikta komponent yozish oylab vaqt oladi, sayt esa shu vaqtda o‘zgarib ketadi. Ranglarga nom qo‘yish bir haftalik ish va foydasi darhol bilinadi: qorong‘i rejim, brend almashishi, bir xil masofalar. Komponentlarni keyin bittadan qo‘shasiz.
:::

## Dizayn tokenlari

**Nima bu.** **Token** — dizayn qiymatiga qo‘yilgan nom. Kodda `#2261dd` emas, `action.bg` (“tugma foni”) yoziladi. Rang bitta joyda o‘zgaradi, nomidan esa vazifasi ko‘rinib turadi.

### Uch qavat

| Qavat | Qaysi savolga javob | Misol | Kim ishlatadi |
|---|---|---|---|
| **Primitiv** | Qanday ranglar bor | `brand.600`, `gray.900`, `space.4` | Faqat keyingi qavat |
| **Semantik** | Nima uchun ishlatiladi | `action.bg`, `text.muted`, `surface.card` | Komponentlar va sahifalar |
| **Komponent** | Aynan qayerda | `button.bg`, `input.border` | Bitta komponent, faqat kerak bo‘lsa |

::: sim token-lab | Kartadagi istalgan qismni bosing va u qaysi rangga ulanganini ko‘ring. Keyin mavzuni almashtiring.
:::

Uchinchi qavat shart emas. Ko‘p tizimda ikkitasi yetadi: komponentga alohida nom faqat u boshqalardan farq qilishi kerak bo‘lganda qo‘shiladi.

::: warn Tipik xato: komponentda aniq rang yozish
`background: var(--blue-600)` ishlaydi, lekin qorong‘i mavzuda tugma eski rangda qoladi: “tugma foni” degan umumiy nom yo‘q, almashtiradigan joy ham yo‘q. Yuqoridagi simulyatsiyada “Xato usul”ni belgilab, mavzuni almashtiring.

`background: var(--blue-600)` ishlaydi, lekin mavzu almashtiriladigan joyning o‘zi yo‘qoladi. Qorong‘i mavzuda bu tugma eski rangda qoladi. Yuqoridagi simulyatsiyada “Xato” katagini belgilab, mavzuni almashtiring — aynan shu holat.
:::

### Nom qo‘yish

Nom rangni emas, **vazifani** aytsin: rang o‘zgaradi, vazifa qoladi.

| Yomon | Yaxshi | Nega |
|---|---|---|
| `gray-text-2` | `text.muted` | Qorong‘i mavzuda bu rang butunlay boshqa bo‘ladi |
| `red` | `text.danger`, `surface.danger` | Matn uchun bir qizil, fon uchun boshqasi kerak |
| `big-padding` | `space.6` | “Katta” necha piksel ekanini hech kim eslamaydi |
| `blue-button` | `action.bg` | Brend yashil bo‘lsa, nom yolg‘on gapiradi |

Tartib: **toifa → vazifa → holat**. Masalan: `action.bg`, `action.bg-hover` (ustiga kelganda), `text.on-action` (tugma ustidagi matn), `border.focus`.

### Fayl formati: DTCG

Ilgari har asbob tokenni o‘zicha yozardi. 2025-yil 28-oktabrda umumiy formatning birinchi **barqaror** versiyasi chiqdi: DTCG `2025.10`. Endi Figma, kod va hujjat bitta JSON faylni o‘qiydi.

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

::: izoh
`"$type": "color"` :: Shu guruhdagi hamma qiymat — rang.
`"$value": { "colorSpace": "srgb",…` :: Rangning o‘zi. `hex` — odatdagi yozuvi.
`"bg": { "$value": "{brand.600}"` :: Rang yozilmagan, boshqa tokenga **havola** qilingan: `brand.600` o‘zgarsa, bu ham o‘zgaradi.
`"$deprecated": "action.bg ishlating"` :: Eski nom hali ishlaydi, lekin yangisiga o‘tish kerakligi aytilgan.
:::

| Qoida | Izohi |
|---|---|
| `$value` majburiy | Ichida `$value` bor bo‘lsa — token, bo‘lmasa — guruh |
| `$type` ni har joyda yozish shart emas | O‘zida bo‘lmasa, havola qilgan tokenidan yoki guruhidan olinadi |
| `{a.b}` | Boshqa tokenga havola. Aylanib o‘ziga qaytsa — xato |
| `$deprecated` | Eskirgan: `true` yoki izoh |
| Nomlar | `$` bilan boshlanmaydi, ichida `{`, `}` va `.` bo‘lmaydi |
| Fayl nomi | `.tokens.json` bilan tugaydi |

::: note Bu W3C standartimi?
Yo‘q, lekin W3C qoshidagi guruhning yakuniy va barqaror hujjati. Asboblar uni qo‘llay boshlagan.
:::

Yorug‘ va qorong‘i mavzu uchun ikkinchi fayl bor — **resolver**. U qaysi mavzuda qaysi fayllar ishlatilishini aytadi:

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

`dark.tokens.json` da faqat farqi yoziladi: `action.bg` endi `{brand.400}`. Keyingi fayl oldingisidagi qiymatni almashtiradi.

### JSON’dan CSS’gacha

Sayt JSON’ni tushunmaydi, unga CSS o‘zgaruvchilari kerak. Ularni maxsus asbob yasaydi:

::: sim token-quvuri | Uch holat: rang o‘zgardi, nom o‘chirildi, nom asta-sekin almashtirildi.
:::

| Asbob | Nima qiladi |
|---|---|
| **Terrazzo 2** | DTCG 2025.10 faylini mavzulari bilan o‘qiydi; CSS, Tailwind, JS chiqaradi |
| **Style Dictionary 5** | Eng ko‘p ishlatiladigani: sayt, iOS, Android uchun tayyor natija |
| **Tokens Studio** | Figma plagini: tokenlarni Figma ichida boshqaradi va repo’ga yuboradi |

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

`npx tz build` natijasi (qisqartirilgan). Havola CSS’da ham havola bo‘lib qoldi: `var(--brand-600)`.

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

::: tip JSON va asbob shart emas
Bitta sayt bo‘lsa, ranglarni to‘g‘ridan-to‘g‘ri CSS o‘zgaruvchilari qilib yozing. JSON mobil dastur, email yoki Figma bilan almashish kerak bo‘lgandagina foyda beradi.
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

::: izoh
`--action-bg: #2261dd` :: Yorug‘ mavzudagi tugma foni.
`[data-theme='dark']` :: Sahifaga shu atribut qo‘yilganda pastdagi qiymatlar ishlaydi.
`--action-bg: #6c9fff` :: Qorong‘i mavzuda **o‘sha nom**, boshqa rang. Komponent kodi o‘zgarmaydi.
`color-scheme: dark` :: Brauzerning o‘z elementlari ham qorong‘i bo‘ladi: aylantirish chizig‘i, forma maydonlari.
:::

Komponent faqat nomni biladi, qaysi mavzu yoqilganini bilmaydi. Tugmani bosib ko‘ring:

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
| `[data-theme]` atributi | Foydalanuvchi mavzuni o‘zi tanlaydi |
| `light-dark(#fff, #303339)` | Faqat ikki mavzu bor, qisqa yozish uchun |
| `@media (prefers-color-scheme: dark)` | Faqat qurilma sozlamasiga ergashadi, saytda tugma yo‘q |

::: warn Tipik xato: sahifa ochilganda oq chaqnash
Mavzu Vue ishga tushgandan keyin o‘qilsa, qorong‘i mavzudagi odam har safar bir lahza oq sahifani ko‘radi. Atribut sahifa chizilishidan **oldin** qo‘yilishi kerak: `<head>` dagi kichik skript yoki Nuxt’da `@nuxtjs/color-mode` moduli (CSP uchun nonce kerak, [9-bob](#bob-9)).
:::

### Tailwind bilan

Tailwind 4 ranglarni `@theme` dan oladi. `inline` so‘zi muhim: klass ichiga rangning o‘zi emas, **o‘zgaruvchingiz nomi** yoziladi, shuning uchun mavzu almashganda klass ham o‘zgaradi.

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

Endi `bg-action text-on-action` ishlaydi, `bg-blue-500` esa ishlamaydi: tayyor ranglar o‘chirilgan. Bitta qator butun jamoani begona rang ishlatishdan to‘xtatadi.

## Rang va kontrast

### Palitra: nega OKLCH

`hsl()` da yorqinligi 50 % bo‘lgan sariq va ko‘k ko‘zga butunlay har xil ko‘rinadi: sariq ancha yorqin. **OKLCH** da birinchi son (`L`) — ko‘z sezadigan yorqinlik. Shuning uchun har rangning 600 raqamlisi oq fonda deyarli bir xil o‘qiladi.

```css
:root {
  --brand-600: oklch(0.53 0.2 262);                       /* yorqinlik, to‘yinganlik, tus */
  --brand-600-hover: oklch(from var(--brand-600) calc(l - 0.06) c h);
  --overlay: color-mix(in oklch, var(--gray-950) 55%, transparent);
}
```

Foydali qoida: ranglarni shunday tanlangki, **600 va undan to‘q** oq fonda matn uchun, **400 va undan och** qorong‘i fonda matn uchun yarasin. Shunda har safar hisoblash shart emas.

::: sim kontrast | Rangni suring, keyin fonni almashtiring: qaysi ustunlar talabdan o‘tadi?
:::

### Kontrast talablari (WCAG 2.2)

**Kontrast** — matn bilan fon yorqinligining farqi. **WCAG** — sayt hamma uchun qulay bo‘lishi haqidagi xalqaro qoidalar. Talab qilinadigan eng kam qiymatlar:

| Nima | Kamida | Qoida |
|---|---|---|
| Oddiy matn | 4,5 : 1 | 1.4.3, AA |
| Yirik matn: 24 px dan yoki 18,66 px qalin | 3 : 1 | 1.4.3, AA |
| Belgi, maydon chegarasi, fokus halqasi | 3 : 1 | 1.4.11, AA |
| Oddiy matn, kuchaytirilgan talab | 7 : 1 | 1.4.6, AAA |

O‘chirilgan tugma, logotip va bezakka bu talab yo‘q. Rang **yagona** belgi bo‘lmasin: xato maydonda qizil chegaradan tashqari matn yoki belgi ham chiqsin (1.4.1), chunki hamma ham qizilni ajrata olmaydi.

Hisobi: har rangning yorqinligi topiladi, keyin ochrog‘i to‘qrog‘iga bo‘linadi.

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
Fon rangiga qarab matnni qora yoki oq qiladi — qaysi biri yaxshiroq o‘qilsa. Foydalanuvchi rangni o‘zi tanlaydigan joyda kerak: teg, avatar, kalendar.

```css
.tag { background: var(--tag-color); color: contrast-color(var(--tag-color)); }
```

**Qachon:** fon rangi oldindan noma’lum. **Qachon emas:** o‘z ranglaringizda — ularda matn rangi oldindan tanlangan.

**Tipik xato:** natijani tekshirmaslik. O‘rtacha kulrang fonda (`#808080`) qora ham, oq ham juda yaxshi o‘qilmaydi.
:::

::: note WCAG 3 haqida
U hali qoralama, tayyor bo‘lishiga yana bir necha yil bor. Hozir WCAG 2.2 ga tayaning.
:::

### Qorong‘i mavzu — ranglarni teskari qilish emas

- **Yaqinroq narsa ochroq.** Qora fonda soya ko‘rinmaydi, shuning uchun oyna kartadan, karta sahifadan biroz ochroq bo‘ladi.
- **Rang yumshoqroq.** Oq fondagi `brand.600` qorong‘ida ko‘zni oladi, o‘rniga `brand.400`.
- **Matn toza oq emas.** `#ffffff` o‘rniga `gray.50`: uzoq o‘qiganda ko‘z charchamaydi.
- **Rasm va logotip.** Oq fonli PNG qora sahifada oq to‘rtburchak bo‘lib qoladi, foni shaffof SVG kerak.

## Shrift, oraliq va harakat

### Shrift va oraliq shkalasi

**Shkala** — oldindan kelishilgan o‘lchamlar ro‘yxati: har safar “necha piksel?” deb o‘ylamaysiz. Matn o‘lchamlari **ko‘paytirish** bilan o‘sadi (`16 × 1,25`), masofalar 4 ga karrali sonlar bilan.

::: sim shkala | Nisbatni 1,333 qiling va ekranni 360 px gacha toraytiring: “Autentifikatsiya” sig‘maydi. Keyin `clamp()` ni yoqing.
:::

```css
:root {
  --text-md: 1rem;                                          /* rem: foydalanuvchi sozlamasiga ergashadi */
  --text-3xl: clamp(1.75rem, 1.3587rem + 1.7391vw, 2.75rem);  /* 360 px da 28, 1280 px da 44 px */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px;  --space-4: 16px;  --space-6: 24px;
}
```

- **`rem` yozing, `px` emas.** Brauzerda shriftni kattalashtirgan odam uchun `px` dagi matn o‘zgarmaydi, `rem` dagisi kattalashadi.
- **Qator balandligi:** matn uchun 1,5 atrofida, sarlavha uchun 1,15–1,25.
- **Jadvaldagi sonlar:** `font-variant-numeric: tabular-nums` — hamma raqam bir xil enda, ustun tekis turadi.
- **O‘zbekcha matn uzunroq.** “Save” — 4 harf, “Saqlash” — 7. Tugmaga qat’iy en bermang, uzun so‘zga `overflow-wrap: anywhere` qo‘ying. `hyphens: auto` ga ishonmang: brauzerlarda o‘zbekcha bo‘g‘in ko‘chirish lug‘ati odatda yo‘q.

### Soya, radius, qatlam

| Token | Nima uchun |
|---|---|
| `radius.sm/md/lg/full` | Burchak yumaloqligi. Element katta bo‘lsa, u ham kattaroq |
| `shadow.1/2/3` | Soya: karta, ochilgan menyu, oyna. Uchtasi yetadi |
| `z.menu`, `z.dialog`, `z.toast` | Qaysi biri ustida turishi bitta ro‘yxatda. `z-index: 9999` yozish kerak bo‘lmaydi |

### Harakat

Animatsiyaning ham ikki tokeni bor: **qancha davom etadi** va **qanday tezlashadi** (easing). Kelishilmagan bo‘lsa, bir menyu 100 ms da, boshqasi yarim soniyada ochiladi.

::: sim harakat | Yo‘lakni bosib tanlang. Nuqtalar teng vaqt oralig‘ida: orasi uzoq bo‘lgan joyda tez yurgan.
:::

| Token | Qiymat | Qayerda |
|---|---|---|
| `duration.fast` | 100–150 ms | Sichqoncha ustiga kelganda, bosilganda |
| `duration.base` | 200–300 ms | Menyu, kichik izoh oynasi |
| `duration.slow` | 350–500 ms | Katta oyna, yon panel |
| `ease.enter` | `cubic-bezier(.16, 1, .3, 1)` | Paydo bo‘lganda: tez boshlanib, sekin to‘xtaydi |
| `ease.exit` | `cubic-bezier(.7, 0, .84, 0)` | Yo‘qolganda, taxminan chorakka tezroq |
| `ease.move` | `cubic-bezier(.65, 0, .35, 1)` | Joyini o‘zgartirganda |

```css
.panel { transition: transform var(--duration-slow) var(--ease-enter), opacity var(--duration-base) linear; }

@media (prefers-reduced-motion: reduce) {
  :root { --duration-base: 1ms; --duration-slow: 1ms; }   /* tokenlar tufayli bitta joyda */
}
```

Animatsiyani faqat `transform` va `opacity` bilan qiling: ular sahifadagi boshqa elementlarni siljitmaydi, shuning uchun silliq ishlaydi ([1-bob](#bob-1)). `prefers-reduced-motion` ni ham hisobga oling: ba’zi odamlarda katta harakat boshini aylantiradi.

## Komponentlar

### Oddiy tugma nimalardan iborat

Tugma bitta to‘rtburchakdek ko‘rinadi, lekin besh qavatdan iborat va har birining vazifasi bor:

::: sim tugma-anatomiya | Qavatlarni birma-bir ajrating. Qaysi biri ko‘rinmaydi, lekin baribir kerak?
:::

### API: variant, o‘lcham, slot

Komponentning prop’lari — uni ishlatadiganlar bilan **kelishuv**. Bir marta chiqarilgan prop’ni o‘chirsangiz, uni ishlatgan hamma sahifa buziladi. Shuning uchun prop kam va aniq bo‘lsin.

| Nima | Yaxshi | Yomon |
|---|---|---|
| Ko‘rinishi | `variant="danger"` | `danger outlined rounded` — uchta alohida sozlama |
| O‘lchami | `size="sm"` | `height="32"` |
| Ichidagi belgi | slot: `<template #icon>` | `iconName`, `iconColor`, `iconSize` |
| Havola bo‘lib ishlashi | `as="a"` yoki `asChild` | `UiButtonLink`, `UiButtonRouter` degan nusxalar |
| Tashqaridan uslub berish | Faqat joylashuvi: `class="mt-4"` | `class="bg-red-500"` bilan bo‘yash |

“Ha/yo‘q” sozlamalar nega xavfli ekanini ko‘ring:

::: sim matritsa | “Yana boolean prop”ni 3 gacha suring. Keyin “Har o‘qni alohida” ni tanlang: nechta surat yetadi?
:::

::: api tv({ base, variants, compoundVariants, defaultVariants }) ¦ tailwind-variants 4
Tugmaning hamma ko‘rinishini bitta joyda yozasiz: qaysi variantda qaysi klasslar. Natijada klasslarni qaytaradigan funksiya chiqadi, mavjud bo‘lmagan variantni yozsangiz TypeScript xato beradi. Bir-biriga zid klasslardan (`px-4` va `px-8`) keyingisi qoladi.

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

::: izoh
`base: 'inline-flex…` :: Hamma tugmada bo‘ladigan klasslar.
`variant: {` :: Ko‘rinish turlari: asosiy, shaffof, xavfli.
`size: { sm: 'h-8 px-3 text-sm', md: 'h-10 px-4' }` :: O‘lchamlar.
`compoundVariants: [{ variant: 'ghost', size: 'sm', class: 'px-2' }]` :: Faqat shu ikkisi birga kelganda qo‘shiladigan klass.
`defaultVariants: { variant: 'primary', size: 'md' }` :: Hech narsa ko‘rsatilmasa, shu tanlanadi.
:::

**Qachon:** Tailwind ishlatadigan har qanday komponentlar to‘plamida. **O‘rnini bosadigani:** `class-variance-authority` — kichikroq, lekin zid klasslarni o‘zi hal qilmaydi.

**Tipik xato:** klass nomini bo‘laklab yig‘ish (`` `bg-${color}` ``): Tailwind uni topa olmaydi ([7-bob](#bob-7)).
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

::: izoh
`const { as = 'button', asChild, variant, size, loading = false }` :: Komponent oladigan sozlamalar va ularning odatiy qiymatlari.
`<Primitive :as="as" :as-child="asChild"` :: Qaysi teg bo‘lib chiqishini tanlaydi: odatda `<button>`.
`:class="button({ variant, size })"` :: Yuqoridagi funksiya kerakli klasslarni beradi.
`:aria-busy="loading || undefined"` :: Yuklanayotganini ekran o‘qigichga aytadi.
`<slot name="icon" />` :: Belgi uchun joy, pastdagi `<slot />` — matn uchun.
:::

`asChild` tegni almashtiradi, ko‘rinishi esa qoladi: `<UiButton as-child><NuxtLink to="/new">Yangi vazifa</NuxtLink></UiButton>` — natijada tugmaga o‘xshagan bitta havola chiqadi.

### Uslubsiz (headless) asos

Oyna, menyu, qidiriladigan ro‘yxatda ko‘rinish — ishning kichik qismi. Qolgani ko‘rinmaydi: fokus, klaviatura, ekran o‘qigich.

::: sim headless | Avval “Qo‘lbola div” ni ko‘ring: oyna chiroyli, lekin klaviatura bilan ishlab bo‘lmaydi.
:::

**Headless kutubxona** — shu ko‘rinmaydigan ishni tayyor beradi, ko‘rinishini esa siz yozasiz. Vue’da bu **Reka UI**: Nuxt UI ham, shadcn-vue ham uning ustiga qurilgan.

::: api <DialogRoot> · <DialogContent> · data-state ¦ Reka UI 2
Oyna bo‘laklarga ajratilgan: fon, oynaning o‘zi, sarlavha, yopish tugmasi. Har birini o‘zingiz joylab, bo‘yaysiz. Ochiq yoki yopiqligi `data-state="open | closed"` atributida ko‘rinadi.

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

**Tayyor keladi:** oyna ekanini ekran o‘qigichga aytish, sarlavhani unga ulash, fokusni ichkariga o‘tkazish va qaytarish, Esc bilan yopish, orqa sahifani to‘sish.

**Tipik xato:** `DialogTitle` ni olib tashlash: oyna nomsiz qoladi. Ko‘rinmasin desangiz, `VisuallyHidden` ichiga oling.
:::

::: tip Oddiy oynaga kutubxona shart emas
Brauzerning `<dialog>` elementi `showModal()` bilan ochilsa, orqa sahifa to‘siladi, Esc ishlaydi va fokus qaytadi. Kichik oynacha uchun `popover` atributi bor ([0-tom, 5-bob](#t0-bob-5)). Kutubxona qidiriladigan ro‘yxat, menyu, sana tanlagich kabi murakkablariga kerak.
:::

### Komponentlarni qayerdan olamiz

::: sim kutubxona-tanlov | Uch savolga javob bering: tanlov jamoangizga bog‘liq.
:::

## Hamma uchun qulaylik

**Accessibility** — saytni hamma ishlata olishi: ko‘rmaydigan, sichqoncha ishlatmaydigan, rangni ajratmaydigan odam ham. Dizayn tizimida bu ish bir marta, komponent ichida qilinadi va hamma sahifaga tarqaladi.

| Talab | WCAG 2.2 | Qayerda hal bo‘ladi |
|---|---|---|
| Matn va chegara fondan ajralib tursin | 1.4.3, 1.4.11 | Ranglarda |
| Hamma narsa klaviaturada ishlasin | 2.1.1 | Headless kutubxonada |
| Fokus ko‘rinib tursin | 2.4.7 | Komponentda: `:focus-visible` |
| Yopishib turadigan tepa qism fokusni to‘smasin | 2.4.11, AA | Sahifada: `scroll-padding-top` |
| Bosish joyi kamida 24 × 24 px | 2.5.8, AA | Komponentda |
| Nomi, turi va holati ekran o‘qigichga ma’lum bo‘lsin | 4.1.2 | Komponentda |
| Xato matni maydonga bog‘langan bo‘lsin | 1.3.1, 3.3.1 | `UiField` da |

Tizim hal qilmaydigan ishlar ham bor: sarlavhalar tartibi, havola matnining tushunarliligi. Ularga har sahifada o‘zingiz qaraysiz.

::: sec Umumiy komponentdagi xato hamma joyga tarqaladi
`UiMarkdown` kabi komponent ichidagi `v-html` tozalanmagan bo‘lsa, begona kod uni ishlatgan hamma saytga birdan yo‘l topadi. Bunday komponent bitta bo‘lsin, ichida DOMPurify, atrofida testlar ([9-bob](#bob-9)).
:::

## Hujjat: Storybook

**Nima bu.** Storybook — har komponentni saytdan alohida, hamma ko‘rinishida ko‘rsatadigan sahifa. Hujjat bo‘lmasa, odamlar tayyor komponent borligini bilmay, yangisini yozadi. Prop’lar jadvalini Storybook o‘zi tiplardan yasaydi.

::: api preview.meta() · meta.story() ¦ Storybook 11, CSF 4
Bitta **story** — komponentning bitta ko‘rinishi: “xavfli tugma”, “yuklanayotgan tugma”. U bir vaqtda hujjat, qo‘lda sinash joyi va avtomatik test.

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

::: izoh
`component: UiButton` :: Qaysi komponent haqida.
`argTypes: { variant: { control: 'select'…` :: Sahifada variantni ro‘yxatdan tanlab ko‘rish mumkin bo‘ladi.
`args: { default: 'Saqlash', onClick: fn() }` :: Odatiy matn va bosilganini kuzatadigan soxta funksiya.
`play: async ({ args, canvas, userEvent }) => {` :: Bu story ochilganda bajariladigan test: Tab bosadi, fokus tugmada ekanini tekshiradi, Enter bosadi.
:::

**Qo‘shimchalar:** `@storybook/addon-a11y` — qulaylikni tekshiradi, `@storybook/addon-vitest` — har story’ni haqiqiy brauzerda test qiladi.
:::

Yaxshi sahifada olti narsa bo‘ladi: **qachon** ishlatiladi, **qachon ishlatilmaydi**, jonli misollar, prop’lar, klaviatura tugmalari, matn qoidalari (“Ha” emas, “Loyihani o‘chirish”). Eng ko‘p unutiladigani — “qachon ishlatilmaydi”.

## Testlar

Bitta tugma yuzlab sahifada turadi, undagi xato ham yuzlab joyda chiqadi. Shuning uchun kutubxona komponentlari oddiy sahifadan qattiqroq tekshiriladi. Har tur boshqa xatoni topadi.

| Test turi | Asbob | Nimani topadi |
|---|---|---|
| Tiplar | TypeScript, `vue-tsc` | Yo‘q variant, unutilgan majburiy prop |
| Ishlashi | Vitest, story’dagi `play` | Klaviatura, fokus, bosilish |
| Qulaylik | axe | Nomi, turi, kontrast. Faqat bir qismini topadi, qolganini odam klaviatura bilan tekshiradi |
| Ko‘rinishi | Playwright `toHaveScreenshot`, Chromatic | Kutilmagan siljish, yo‘qolgan halqa |

::: sim vizual-test | Tugma ichidagi masofani o‘zgartiring va 24 ta suratdan haqiqiy xatoni toping. “Hammasini tasdiqlash”ga shoshilmang.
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

::: izoh
`for (const theme of ['light', 'dark'])` :: Har komponent ikki mavzuda ham suratga olinadi.
`page.evaluate(() => document.fonts.ready)` :: Shrift yuklanishini kutadi, aks holda surat har safar har xil chiqadi.
`toHaveScreenshot({` :: Suratga olib, saqlangan namuna bilan solishtiradi. Farq bo‘lsa, test yiqiladi.
`maxDiffPixelRatio: 0.001` :: Piksellarning 0,1 foizigacha farqqa ruxsat.
:::

Namuna suratlarni server bilan **bir xil muhitda** oling: macOS va Linux shriftni biroz boshqacha chizadi. Buning uchun Playwright’ning tayyor Docker image’i ishlatiladi.

## Paket va versiyalar

Kutubxona alohida **paket** bo‘lib chiqadi: loyihalar uni `npm install` bilan oladi va o‘zi xohlagan paytda yangilaydi. Quyida paket ichida nima borligi va versiya raqami nimani bildirishi.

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

::: izoh
`"exports": {` :: Paketdan nimalarni `import` qilsa bo‘ladi: komponentlar va `tokens.css`.
`"sideEffects": ["*.css"]` :: Yig‘ishda ishlatilmagan komponentlarni tashlab yuborsa bo‘ladi, CSS fayllarni esa yo‘q.
`"peerDependencies": { "vue": "^3.5" }` :: Vue’ni paket o‘zi olib kelmaydi, saytdagi Vue ishlatiladi.
:::

::: warn Tipik xato: saytda ikkita Vue paydo bo‘lishi
`vue` paketning `dependencies` ida tursa, sayt ikkita Vue’ni yuklashi mumkin: `inject()` bo‘sh qaytaradi, ekran ba’zan yangilanmaydi. Vue doim `peerDependencies` da bo‘lsin.
:::

### Qaysi o‘zgarish katta versiya hisoblanadi?

Kutubxonangizni yangilagan odamning sayti buzilsa — bu katta (**major**) o‘zgarish. TypeScript xato bermasa ham:

| O‘zgarish | Versiya |
|---|---|
| Prop yoki token nomi o‘chirildi | major |
| Odatiy `size` boshqacha bo‘ldi | major: kod o‘zgarmaydi, ekran o‘zgaradi |
| Yangiroq Vue talab qilinadigan bo‘ldi | major |
| Yangi ixtiyoriy prop yoki variant | minor |
| Eski nom “eskirgan” deb belgilandi, ikkalasi ham ishlaydi | minor |
| Fokus halqasi yoki ekran o‘qigich bilan ishlashi tuzatildi | patch |

Versiyani qo‘lda hisoblamaslik uchun **changesets** ishlatiladi: har pull request’da `npx changeset` o‘zgarish turini so‘raydi, relizda `changeset version` raqamni oshirib, `CHANGELOG.md` ni yozadi.

Eski nomdan voz kechish uch qadamda: yangisini **qo‘shish**, hammani **ko‘chirish**, keyingi katta versiyada eskisini **olib tashlash**.

## Boshqaruv: kim qaror qiladi

“Yangi tugma kerak” degan gap har hafta chiqadi. Kim yozadi, kim rozilik beradi? Javob oldindan kelishilmasa, har jamoa o‘zinikini yasab oladi va tizim parchalanadi. Uch xil tartib uchraydi.

::: sim yangi-komponent | Loyihangizdagi oxirgi “buni kutubxonaga qo‘shaylik” degan gapni shu savollardan o‘tkazing.
:::

| Kim yozadi | Qanday ishlaydi | Xavfi |
|---|---|---|
| Alohida jamoa | Hammasini o‘zi yozadi | Navbat: qolganlar kutib qoladi |
| Hamma birga | Har jamoa qo‘shadi, kichik guruh ko‘rib chiqadi | Ko‘rib chiqishga vaqt berilmasa, sifat pasayadi |
| Bitta ishqiboz | Hammasi uning qo‘lida | U ketsa, ish to‘xtaydi |

Tizim ishlayotganini uch son ko‘rsatadi:

- **Qamrov** — ekrandagi komponentlarning necha foizi kutubxonadan olingan.
- **Aniq yozilgan qiymatlar** — koddagi `#1d4ed8` kabi ranglar soni. Kamayib borishi kerak.
- **Orqada qolish** — saytlar oxirgi versiyadan nechta katta versiya orqada.

Qoidani odam emas, CI eslatsin: aniq rang yozilsa — linter xato beradi, Reka UI’ni to‘g‘ridan-to‘g‘ri ishlatishni ESLint’dagi `no-restricted-imports` taqiqlaydi. Istisno kerak bo‘lsa, sababi izohda yozilsin.

## Figma va kod

Dizaynerdagi narsaning koddagi nomi:

| Figma’da | Kodda |
|---|---|
| O‘zgaruvchi (variable) | Token |
| Rejim (mode): yorug‘, qorong‘i | `[data-theme]` |
| Komponent xossasi | Prop |
| Slot | Slot |
| Code Connect | Maketdagi komponent yonida haqiqiy kodi ko‘rinadi |

2025-yil oxiridan Figma o‘zgaruvchilarni JSON qilib chiqaradi va qabul qiladi. Eng muhimi asbob emas, **yo‘nalish**: bitta joy asosiy bo‘ladi va o‘zgarish undan ikkinchisiga pull request orqali o‘tadi. Ikkalasini ham erkin o‘zgartirsangiz, qaysi biri to‘g‘ri ekanini hech kim bilmaydi.

## AI agentlar va dizayn tizimi

AI yordamchi qoidangizni bilmasa, eng ko‘p uchraydigan kodni yozadi: `bg-blue-600`, yangi `<div class="modal">`. Uni to‘g‘ri yo‘lda ushlaydigan to‘rt narsa:

1. **`CLAUDE.md` da uch qator:** “Faqat `@taskflow/ui`. Aniq rang yozma. Yangi komponentdan oldin hujjatdan qidir” ([5-tom, 4-bob](#t5-bob-4)).
2. **AI o‘qiy oladigan hujjat.** Storybook 11 da agentlar uchun tayyor ko‘rsatmalar (skill) bor.
3. **Figma MCP serveri** — agent maketdagi rangni emas, **token nomini** o‘qiydi.
4. **Linter xabarida yechim ham bo‘lsin:** “`#1d4fd8` o‘rniga `var(--action-bg)`”.

## TaskFlow’da birinchi oy

Ishlab turgan loyihaga dizayn tizimi bir kunda emas, qadam-baqadam kiradi: avval nima borligini sanaysiz, keyin eng ko‘p takrorlanganini birlashtirasiz. Sayt shu davrda to‘xtamaydi.

1. **Sanab chiqing.** `grep -rhoiE '#[0-9a-f]{6}' src | sort | uniq -c | sort -rn | head -30` — koddagi ranglarni va har biri necha marta yozilganini ko‘rsatadi. Nechta “bir xil ko‘k” borligini ko‘rasiz.
2. **Nom qo‘ying.** 12–15 ta rang, 8 ta masofa, 7 ta matn o‘lchami, 3 ta burchak. Qorong‘i mavzu shu bosqichda deyarli tayyor bo‘ladi.
3. **To‘rtta komponent:** `UiButton`, `UiField`, `UiDialog`, `UiToast`. Ular ekranlarning katta qismini yopadi.
4. **Hujjat va testlar:** Storybook, axe, suratlarni solishtirish.
5. **Linter avval ogohlantirsin,** keyin yangi fayllarda xato bersin. Eski kodni sahifama-sahifa ko‘chirasiz.

## Tipik xatolar

| Xato | Nima bo‘ladi | Qanday qilish kerak |
|---|---|---|
| Birdan 50 ta komponent yozish | Yarim yil ketadi, hech kim ishlatmaydi | Avval ranglar, keyin eng ko‘p takrorlangan 4–5 tasi |
| Har so‘rovga yangi prop | `UiButton` da 27 ta prop | Slot yoki yangi variant |
| Qorong‘i mavzuni keyinga qoldirish | Aniq ranglar yuzlab joyda | Birinchi kundan nomli ranglar |
| Hujjatda faqat prop’lar jadvali | “Xabarmi yoki oynami?” degan savol har hafta | “Qachon” va “qachon emas” bo‘limlari |
| Majburlash | Jamoalar aylanib o‘tadi | Kutubxona ishni osonlashtirsin, qoida keyin |

::: rare
`@property` bilan tiplangan o‘zgaruvchi · `@container style()` so‘rovlari · CSS `@scope` · web component’larda `::part` · `forced-colors` (Windows kontrast rejimi) · Style Dictionary’da o‘z transform’ingiz · Tokens Studio matematikasi · Chromatic’ning TurboSnap’i · ko‘p brendli Figma’da extended collections.
:::

::: new 2025–2026-yillarda nima o‘zgardi
- **2025-yil oktabr:** token fayllari uchun birinchi barqaror umumiy format (DTCG).
- **2025-yil oktabr:** Figma o‘zgaruvchilarni JSON bilan chiqarish va qabul qilishni, slotlarni e’lon qildi.
- **2026-yil mart:** Terrazzo 2 — DTCG 2025.10 ni to‘liq tushunadi.
- **2026-yil aprel:** `contrast-color()` hamma asosiy brauzerda.
- **2026-yil oktabr:** tailwind-variants 4.
- **2026-yil dekabr:** Storybook 11 — yangi story formati (CSF 4) barqaror, agentlar uchun ko‘rsatmalar.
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
