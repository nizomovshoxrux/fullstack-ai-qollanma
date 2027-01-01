---
num: 7
title: Styling va asboblar: Tailwind, Vite, paket menejerlar
short: Styling va asboblar
en: The toolchain around your code
zone: navy
zonename: Muhandislik
roadmap: 1–3-haftalar · capstone
time: 10–12 soat
versions: Vite 8 · Tailwind CSS 4.3 · npm 12 · pnpm 12 · ESLint 10
lead: Kod yozishdan tashqari uni o‘rnatadigan, yig‘adigan va tekshiradigan asboblar ham bor. Bu bobda paket menejer buyruqlari, Vite, zamonaviy CSS (Flexbox, Grid), Tailwind klasslari va kodni tekshiradigan ESLint tushuntiriladi. Oxirida — zararli paketlardan qanday himoyalanish.
---

::: oddiy quti / Paketlar / tayyor qismlar | konveyer / Vite / yig‘adi | laptop / Sayt / tayyor
Duradgor yog‘ochni tirnog‘i bilan kesmaydi: arrasi, randasi, o‘lchagichi bor. Dasturchining asboblari — paket menejer (qismlarni olib keladi), Vite (yig‘adi) va ESLint (o‘lchaydi, qiyshig‘ini ko‘rsatadi). Begona qismni olishdan oldin esa kim yasaganini so‘rash kerak.
- Loyihani noldan yig‘asiz
- Tailwind bilan tez bezaysiz
- Zararli paketdan saqlanasiz
:::

## Paket menejerlar

**Nima bu.** Paket — boshqalar yozib qo‘ygan tayyor kod: Vue, Zod, Pinia. Paket menejer ularni internetdan yuklaydi, versiyalarini kuzatadi va yangilaydi. To‘rttasi bor, vazifasi bir xil:

| | npm | pnpm | Yarn | Bun |
|---|---|---|---|---|
| Node bilan birga keladimi | ✓ | `corepack` orqali yoqiladi | `corepack` orqali yoqiladi | Alohida o‘rnatiladi |
| Paketlarni qanday saqlaydi | Har loyihada alohida nusxa | Bitta umumiy joyda, loyihalar unga ulanadi — disk tejaladi | O‘z formati yoki `node_modules` | Har loyihada alohida |
| Tezlik | O‘rtacha | Tez | Tez | Eng tez |
| Bitta repo’da bir necha loyiha | ✓ | ✓ eng qulay | ✓ | ✓ |
| Ro‘yxatda yo‘q paketni ishlatib yuborish | Mumkin (keyin sinadi) | Yo‘l qo‘ymaydi | O‘z formatida yo‘l qo‘ymaydi | Mumkin |
| Zararli paketdan himoya sozlamasi | `allowScripts`, `min-release-age` (kunda) | `allowBuilds`, `minimumReleaseAge` (daqiqada, odatda 1 kun), `trustPolicy` | `npmMinimalAgeGate` | `minimumReleaseAge` |
| Tavsiya | Oddiy loyiha | **Nuxt/Vue va katta loyihalar** | Allaqachon ishlatayotganlar | Sinab ko‘rish uchun |

::: api pnpm add · pnpm install · pnpm update · pnpm remove · pnpm why · pnpm dlx · pnpm --filter
Har kuni kerak bo‘ladigan buyruqlar (npm’dagi muqobillari — 14-bob jadvalida).

| Buyruq | Nima qiladi |
|---|---|
| `pnpm add zod` | Paketni qo‘shadi. Tayyor saytda ham kerak bo‘ladigan kutubxona uchun |
| `pnpm add -D vitest` | Faqat ishlab chiqishda kerak bo‘lgan paketni qo‘shadi |
| `pnpm install` | `package.json` dagi hamma paketni o‘rnatadi |
| `pnpm install --frozen-lockfile` | Aynan lock fayldagi versiyalarni o‘rnatadi, faylni o‘zgartirmaydi. Server va CI uchun (npm’da — `npm ci`) |
| `pnpm update --interactive --latest` | Eskirganlarini ko‘rsatadi, qaysi birini yangilashni tanlaysiz |
| `pnpm outdated` | Eskirgan paketlar ro‘yxati |
| `pnpm remove lodash` | Paketni olib tashlaydi |
| `pnpm why vue` | Bu paket nega bor: uni kim talab qilgan |
| `pnpm dlx nuxi@latest init app` | Paketni o‘rnatmasdan bir marta ishga tushiradi (npm’da — `npx`) |
| `pnpm --filter web dev` | Bir necha loyihali repo’da faqat `web` ichida bajaradi |
| `pnpm build` | `package.json` dagi `build` skriptini ishga tushiradi |

```bash
pnpm add zod @pinia/nuxt
pnpm add -D @nuxt/test-utils vitest
pnpm why esbuild                 # kim olib kelgan?
pnpm install --frozen-lockfile   # CI
```

**`dependencies` yoki `devDependencies`:** tayyor sayt ishlayotganda kerak bo‘lsa — birinchisi (Vue, Zod). Faqat yig‘ish va tekshirishda kerak bo‘lsa — ikkinchisi (Vitest, ESLint). Serverga `--prod` bilan o‘rnatganda ikkinchisi tashlab ketiladi.

**Tipik xato:** paketni `package.json` ga qo‘lda yozish yoki lock faylni `.gitignore` ga qo‘shish.
:::

::: api "^1.2.3" · "~1.2.3" · "1.2.3" — semver diapazonlari
**Semver** — versiya raqamini yozish qoidasi: `KATTA.KICHIK.TUZATISH`. Birinchi raqam oshsa — eski kodingiz sinishi mumkin, ikkinchisi — yangi imkoniyat qo‘shilgan, uchinchisi — xato tuzatilgan. `package.json` dagi `^` va `~` qaysi yangilanishlarni o‘zi olishi mumkinligini aytadi.

| Yozuv | Qaysi versiyalarga ruxsat | Xavfi |
|---|---|---|
| `"vue": "3.5.48"` | Faqat shu | Yangilanishni o‘zingiz kuzatasiz |
| `"vue": "~3.5.48"` | 3.5.48 dan 3.5.x gacha: faqat tuzatishlar | Kam |
| `"vue": "^3.5.48"` | 3.5.48 dan 3.x.x gacha | Odatiy tanlov, ba’zan nosoz yangilanish kelib qoladi |
| `"vue": "latest"` / `"*"` | Istalgan | **Hech qachon yozmang** |
| `"tiny-lib": "^0.4.1"` | Faqat 0.4.x | 0 bilan boshlangan paket hali o‘zgarib turadi |
| `"@acme/ui": "workspace:*"` | Shu repo’ning o‘zidagi paket | — |

**Tipik xato:** bu yozuvni “shu versiya o‘rnatiladi” deb tushunish. Aynan qaysi versiya o‘rnatilishini **lock fayl** belgilaydi.
:::

::: rule Lock faylni ham repo’ga qo‘shing
`pnpm-lock.yaml` yoki `package-lock.json` da hamma paketning aniq versiyasi yozilgan. U repo’da tursa, jamoadagi hamma va server bir xil paketni oladi. Pull request’da bu faylda kutilmagan yangi paket paydo bo‘lsa, nega kelganini tekshiring.
:::

::: api package.json → "scripts": { … }
Loyihaning buyruqlarini qisqa nom bilan yozib qo‘yasiz: `pnpm dev`, `pnpm build`. Hamma dasturchi va server bir xil buyruqni ishlatadi.

```json [package.json]
{
  "scripts": {
    "dev": "nuxt dev",
    "build": "nuxt build",
    "preview": "nuxt preview",
    "lint": "eslint .",
    "lint:fix": "eslint . --fix",
    "typecheck": "nuxt typecheck",
    "test": "vitest run",
    "test:e2e": "playwright test",
    "check": "pnpm lint && pnpm typecheck && pnpm test"
  }
}
```

**Qachon:** har loyihada. `check` kabi bitta buyruq kodni yuborishdan oldin hamma tekshiruvni birdan bajaradi.
:::

## Vite: dev server va build

**Nima bu.** Vite — yozgan kodingizni brauzer tushunadigan ko‘rinishga aylantiradigan asbob. Brauzer `.vue` va TypeScript’ni bilmaydi. Vite ishlab chiqishda ularni yo‘l-yo‘lakay o‘giradi va o‘zgarishni darhol ko‘rsatadi, saytni serverga qo‘yishda esa hamma faylni yig‘ib, yengil qiladi. Nuxt va Vitest ham uning ustiga qurilgan.

::: sim vite | Uchta rejimni almashtiring: dev, HMR va build. Deploy’dan keyingi 404 tuzog‘iga ham e’tibor bering.
:::

::: api defineConfig({ plugins, resolve.alias, server.proxy, build }) ¦ Vite 8
Vite sozlamalari turadigan fayl. Nuxt’da shu sozlamalar `nuxt.config.ts` dagi `vite: { … }` ichiga yoziladi.

```ts [vite.config.ts]
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: { alias: { '@': new URL('./src', import.meta.url).pathname } },
  server: {
    port: 5173,
    proxy: { '/api': { target: 'http://localhost:3001', changeOrigin: true } },   // dev’da CORS’siz
  },
  build: { sourcemap: 'hidden', target: 'baseline-widely-available' },
})
```

| Sozlama | Nima qiladi |
|---|---|
| `plugins` | Vite o‘zi bilmaydigan narsalarni o‘rgatadi: `.vue` fayl, Tailwind |
| `resolve.alias` | `../../components` o‘rniga `@/components` yozish. TypeScript’ga ham aytish kerak (`paths`) |
| `server.proxy` | Ishlab chiqishda `/api` so‘rovlarini boshqa portdagi serverga o‘tkazadi, CORS xatosi chiqmaydi |
| `build.sourcemap` | Yig‘ilgan koddan asl kodga ko‘rsatkich fayl. `'hidden'` — fayl bor, lekin saytda unga havola yo‘q |
| `build.target` | Qaysi brauzerlarda ishlashi kerak |

**Tipik xato:** tayyor saytda `sourcemap: true`: asl kodingizni istalgan odam o‘qiy oladi.
:::

::: api import.meta.env.MODE · .DEV · .PROD · .VITE_*
Muhitga qarab o‘zgaradigan qiymatlar: masalan, API manzili kompyuteringizda bitta, serverda boshqa. Ular `.env` fayllarida turadi. Kodga faqat `VITE_` bilan boshlanganlari kiradi va qiymat sayt **yig‘ilayotganda** yozib qo‘yiladi.

```bash [.env]
VITE_API_URL=https://api.app.uz
VITE_SENTRY_DSN=https://…
```

```ts
const api = import.meta.env.VITE_API_URL
if (import.meta.env.DEV) console.debug('dev rejim')
```

**Tipik xato:** maxfiy kalitni `VITE_` bilan yozish — pastdagi qutiga qarang. Nuxt’da buning o‘rniga `runtimeConfig` ishlating (6-bob): u saytni qayta yig‘masdan o‘zgaradi.
:::

| Yana nimalar bor | Nima qiladi |
|---|---|
| `public/` | Ichidagi fayllar o‘zgarishsiz ko‘chiriladi: `/robots.txt` |
| `src/assets/` | Rasm va uslublar qayta ishlanadi, nomiga hash qo‘shiladi |
| `import.meta.glob('./x/*.ts')` | Papkadagi hamma faylni birdan import qilish |
| `?url`, `?raw`, `?worker` | Import oxiriga yoziladi: faylning manzilini, matnini yoki Web Worker’ini olish |

::: sec `VITE_` bilan boshlangan qiymatni hamma ko‘radi
`VITE_API_KEY=...` sayt yig‘ilganda JavaScript fayliga matn bo‘lib yoziladi, uni saytga kirgan istalgan odam ochib o‘qiydi. Bu yerga faqat ochiq narsalar: API manzili, ochiq kalit. Maxfiy kalitlar faqat serverda tursin. Source map uchun `sourcemap: 'hidden'` yozing va faylni faqat xatolarni kuzatish xizmatiga yuklang.
:::

## CSS: zamonaviy asoslar

**CSS** — elementlarning ko‘rinishi va joylashuvi. Tailwind ishlatsangiz ham, har klass ortida oddiy CSS turadi. Flexbox va Grid’ni tushunmasangiz, Tailwind yodlanadigan so‘zlar ro‘yxati bo‘lib qoladi.

::: api display: flex · gap · justify-content · align-items · flex: 1
**Flexbox** — elementlarni **bir qatorga yoki bir ustunga** teradi va ular orasidagi bo‘sh joyni taqsimlaydi. Tugmalar qatori, tepa menyu, kartochka sarlavhasi uchun.

| Xossa | Nima qiladi | Ko‘p ishlatiladigan qiymati |
|---|---|---|
| `flex-direction` | Qaysi tomonga teriladi: qator yoki ustun | `row` (odatiy), `column` |
| `gap` | Elementlar orasidagi masofa | `8px`, `1rem` |
| `justify-content` | Terilgan yo‘nalish bo‘ylab qayerda turadi | `space-between`, `center`, `flex-end` |
| `align-items` | Unga ko‘ndalang yo‘nalishda: qatorda — balandlik bo‘yicha | `center`, `stretch`, `flex-start` |
| `flex-wrap` | Sig‘masa, keyingi qatorga tushsin | `wrap` |
| `flex: 1` (ichidagi elementga) | Qolgan bo‘sh joyni egallasin | Qidiruv maydoni |
| `min-width: 0` (ichidagi elementga) | Uzun matn siqilib, tashqariga chiqmasin | `text-overflow: ellipsis` bilan |

```css
.card-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.toolbar { display: flex; flex-wrap: wrap; gap: 8px; }
.search { flex: 1; min-width: 0; }
```

::: izoh
`justify-content: space-between` :: Sarlavha chapga, belgi o‘ngga suriladi, bo‘sh joy o‘rtada qoladi.
`flex-wrap: wrap` :: Tor ekranda sig‘magan tugmalar keyingi qatorga tushadi.
`.search { flex: 1; min-width: 0; }` :: Qidiruv maydoni qolgan hamma joyni egallaydi, lekin matn uzun bo‘lsa ham tashqariga chiqmaydi.
:::

**Tipik xato:** uzun matn qutidan tashqariga chiqib ketadi. Sababi: ichidagi elementga `min-width: 0` yozilmagan.
:::

::: api display: grid · grid-template-columns · repeat(auto-fit, minmax(…))
**Grid** — elementlarni **qator va ustunlardan iborat to‘rga** joylaydi. Sahifa karkasi, kartochkalar to‘ri, ikki ustunli forma uchun.

```css
.layout { display: grid; grid-template-columns: 260px 1fr; min-height: 100dvh; }   /* sidebar + kontent */
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; }   /* media query’siz responsive */
.form { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 16px; }
.form .full { grid-column: 1 / -1; }                                                  /* butun qator */
.board { display: grid; grid-auto-flow: column; grid-auto-columns: 280px; overflow-x: auto; }   /* kanban ustunlari */
```

::: izoh
`grid-template-columns: 260px 1fr` :: Ikki ustun: chapdagisi doim 260px, o‘ngdagisi qolgan hamma joy. `1fr` — “bo‘sh joyning bir ulushi”.
`repeat(auto-fit, minmax(240px, 1fr))` :: Har kartochka kamida 240px. Nechtasi sig‘sa, shuncha ustun bo‘ladi: telefonda bitta, kompyuterda to‘rtta.
`.form .full { grid-column: 1 / -1; }` :: Birinchi chiziqdan oxirgisigacha: maydon butun qatorni egallaydi.
`grid-auto-flow: column; grid-auto-columns: 280px` :: Har yangi ustun o‘ngga qo‘shiladi va 280px bo‘ladi — doska shunday quriladi.
:::

**Qachon qaysi biri:** bitta qator yoki ustun — Flexbox. Qator **va** ustun birga — Grid.

**Tipik xato:** uzun so‘z yoki jadval ustunni kengaytirib, sahifani buzadi. `1fr` o‘rniga `minmax(0, 1fr)` yozing.
:::

::: api --o‘zgaruvchi: qiymat · var(--o‘zgaruvchi, zaxira)
**CSS o‘zgaruvchisi** — qiymatni nom bilan saqlash. Rangni bir joyda yozasiz, yuz joyda ishlatasiz. Bitta joyda o‘zgartirsangiz, hammasi o‘zgaradi. Qorong‘i rejim shu bilan qilinadi.

```css
:root { --color-primary: #1d4ed8; --radius: 8px; --space: 4px; }
[data-theme="dark"] { --color-primary: #7ca8ff; }
.btn { background: var(--color-primary); border-radius: var(--radius); padding: calc(var(--space) * 2) calc(var(--space) * 4); }
.badge { background: var(--badge-bg, #eef2f7); }       /* zaxira qiymat bilan */
```

```vue
<div class="progress" :style="{ '--value': progress + '%' }" />   <!-- Vue’dan qiymat uzatish -->
```

**Qachon:** mavzu ranglari, umumiy o‘lchamlar, JavaScript’dan CSS’ga qiymat uzatish.
:::

::: api @container (min-width: …) · :has(…)
**Container query** — komponent ekranga emas, **o‘zi turgan qutining kengligiga** qarab o‘zgaradi: bitta kartochka tor yon panelda ustun, keng joyda qator bo‘lib ko‘rinadi. **`:has()`** — “ichida shunday element bor bo‘lsa” degan shart.

```css
.card-wrap { container-type: inline-size; }
@container (min-width: 420px) {
  .card { display: grid; grid-template-columns: 120px 1fr; }
}

.field:has(input:invalid) label { color: var(--danger); }     /* xatoli input’ning label’i */
.card:has(input[type="checkbox"]:checked) { opacity: .6; }    /* belgilangan vazifa kartasi */
```

::: izoh
`container-type: inline-size` :: “Mening kengligimni kuzatinglar” degan belgi. Busiz `@container` ishlamaydi.
`@container (min-width: 420px)` :: Quti 420px dan keng bo‘lsa, kartochka ikki ustunli bo‘ladi.
`.field:has(input:invalid) label` :: Ichidagi maydon noto‘g‘ri to‘ldirilgan bo‘lsa, uning yozuvi qizaradi. JavaScript kerak emas.
:::

**Qachon:** turli joylarda ishlatiladigan komponentlar, forma holatlarini JavaScript’siz ko‘rsatish.
:::

| Yana foydali | Misol | Nima qiladi |
|---|---|---|
| Ichma-ich yozish | `.card { &:hover { … } .title { … } }` | Bir komponent uslubi bir joyda turadi |
| Yo‘nalishga bog‘liq xossalar | `margin-inline`, `padding-block` | O‘ngdan chapga yoziladigan tillarda ham to‘g‘ri |
| `clamp()` | `font-size: clamp(16px, 2vw, 20px)` | O‘zgaradi, lekin 16 dan kichik, 20 dan katta bo‘lmaydi |
| `dvh` | `min-height: 100dvh` | Telefonda brauzer paneli hisobga olingan balandlik |

::: api <style scoped> · :deep(.x) · :slotted(.x) · v-bind() ¦ Vue SFC
Vue faylidagi uslublar. `scoped` — faqat shu komponentga ta’sir qiladi, boshqa joydagi bir xil nomli klassga tegmaydi. `:deep()` — ichidagi boshqa komponentga ham ta’sir qilish. `:slotted()` — tashqaridan berilgan mazmunga. `v-bind()` — CSS’da Vue qiymatini ishlatish.

```vue
<style scoped>
.task-card { padding: 12px; }
.task-card :deep(.badge) { font-weight: 600; }      /* UiBadge ichidagi element */
:slotted(p) { margin: 0; }
.bar { width: v-bind(widthPx); }                     /* const widthPx = computed(() => progress.value + '%') */
</style>
```

**Tipik xato:** `:deep()` ni ko‘p ishlatish. Ichki komponent o‘zgarsa, uslubingiz sinadi. Unga ko‘rinishni tanlaydigan prop qo‘shing: `<UiBadge variant="danger">`.
:::

## Tailwind CSS v4

**Nima bu.** Tailwind — har biri bitta ish qiladigan tayyor klasslar to‘plami: `p-4` — ichki bo‘shliq, `flex` — qatorga terish. CSS faylni alohida yozmaysiz, klasslarni HTML’ga qo‘yasiz.

**Yaxshi tomoni:** klassga nom o‘ylab topmaysiz, ishlatilmagan klass saytga tushmaydi, ranglar bir joyda. **Yomon tomoni:** `class` uzun bo‘ladi, boshida klass nomlarini o‘rganish kerak.

::: api Utility klasslar: joylashuv, o‘lcham, matn, rang, chegara
Har klass — bitta CSS xossasi. O‘lchamdagi son 4px ga ko‘paytiriladi: `p-1` = 4px, `p-4` = 16px, `p-8` = 32px.

| Guruh | Klasslar | Nimani boshqaradi |
|---|---|---|
| Joylashuv | `flex`, `grid`, `items-center`, `justify-between`, `gap-4`, `grid-cols-3`, `flex-1` | Elementlar qanday teriladi |
| Bo‘shliq | `p-4`, `px-3`, `py-2`, `m-2`, `mt-4`, `space-y-3` | `p` — ichki, `m` — tashqi; `x` — yonlari, `y` — tepa-past, `t` — tepa |
| O‘lcham | `w-full`, `w-64`, `max-w-prose`, `h-10`, `min-h-dvh`, `size-8` | `w` — eni, `h` — bo‘yi, `size` — ikkalasi |
| Matn | `text-sm`, `text-lg`, `font-medium`, `font-semibold`, `leading-6`, `truncate`, `line-clamp-2` | Kattaligi, qalinligi, qator oralig‘i, sig‘masa “…” bilan kesish |
| Rang | `text-slate-900`, `bg-white`, `bg-brand-600`, `border-slate-200`, `text-red-600/80` | Matn, fon, chegara rangi (`/80` — 80% ko‘rinsin) |
| Chegara | `border`, `rounded-lg`, `rounded-full`, `ring-2`, `divide-y` | Chiziq, burchak yumaloqligi, halqa |
| Effekt | `shadow-sm`, `opacity-60`, `transition`, `duration-200` | Soya, xiralik, silliq o‘zgarish |
| O‘rni | `relative`, `absolute`, `inset-0`, `top-2`, `z-10`, `sticky top-0` | Odatdagi tartibdan tashqari joylash |
| Ko‘rinish | `hidden`, `block`, `sr-only` | Yashirish; `sr-only` — faqat ekran o‘qigich uchun matn |

```vue
<article class="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
  <header class="flex items-center justify-between gap-2">
    <h3 class="truncate text-base font-semibold text-slate-900">{{ task.title }}</h3>
    <span :class="statusClass[task.status]" class="shrink-0 rounded-full px-2 py-0.5 text-xs font-medium">{{ label }}</span>
  </header>
  <p class="line-clamp-2 text-sm text-slate-600">{{ task.description }}</p>
</article>
```

::: izoh Vazifa kartochkasi
`flex flex-col gap-3` :: Ichidagilar ustun bo‘lib teriladi, orasi 12px.
`rounded-xl border border-slate-200 bg-white p-4 shadow-sm` :: Yumaloq burchak, och kulrang chegara, oq fon, 16px ichki bo‘shliq, yengil soya.
`truncate` :: Sarlavha sig‘masa, oxiri “…” bilan kesiladi.
`:class="statusClass[task.status]"` :: Belgi rangi vazifa holatidan olinadi.
`shrink-0` :: Joy yetmasa ham belgi siqilmaydi, sarlavha qisqaradi.
`line-clamp-2` :: Izohning faqat ikki qatori ko‘rinadi.
:::

**Tipik xato:** bir xossaga ikki klass: `p-2 p-4`. Qaysi biri ishlashi siz yozgan tartibga emas, Tailwind faylidagi tartibga bog‘liq. Komponentga tashqaridan klass berilsa, `tailwind-merge` bilan birlashtiring: keyingisi yutadi.
:::

::: api hover: · focus-visible: · disabled: · md: · dark: · group-hover: · data-[…]: — variantlar
**Variant** — klass oldiga yoziladigan shart: “sichqoncha ustida bo‘lsa”, “ekran katta bo‘lsa”, “qorong‘i rejimda”.

| Variant | Qachon ishlaydi |
|---|---|
| `hover:`, `focus-visible:`, `active:`, `disabled:` | Sichqoncha ustida; klaviatura bilan tanlanganda; bosilganda; o‘chirilgan bo‘lsa |
| `sm:` `md:` `lg:` `xl:` | Ekran shu o‘lchamdan **katta** bo‘lsa: `md:` — 768px dan |
| `@container` + `@md:` | Ekran emas, quti kengligi bo‘yicha |
| `dark:` | Qorong‘i rejimda |
| `group-hover:`, `peer-checked:` | Ota elementga (`group`) sichqoncha kelganda; yonidagi katak (`peer`) belgilanganda |
| `data-[state=open]:`, `aria-expanded:` | Elementda shunday atribut bo‘lsa, masalan, menyu ochiq |
| `first:`, `last:`, `odd:` | Ro‘yxatdagi birinchi, oxirgi, toq element |

```vue
<button class="rounded-lg bg-brand-600 px-4 py-2 text-white hover:bg-brand-700 focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:opacity-50">
  Saqlash
</button>
<div class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">…</div>
<li class="group flex items-center gap-2">
  {{ task.title }}
  <button class="invisible group-hover:visible">⋯</button>        <!-- qator ustiga kelganda -->
</li>
```

**Tipik xato:** `md:hidden` ni “telefonda yashir” deb tushunish. Aksincha: u **katta** ekranda yashiradi. Prefikssiz klass hamma ekranga, `md:` li esa 768px dan kattasiga tegishli.
:::

::: api @import "tailwindcss" · @theme { … } · @utility · @custom-variant ¦ Tailwind 4
Tailwind 4 da sozlamalar CSS faylining o‘zida yoziladi (`tailwind.config.js` kerak emas). `@theme` — loyihangiz ranglari, shriftlari: bitta rang yozsangiz, `bg-…`, `text-…`, `border-…` klasslari o‘zi paydo bo‘ladi. `@utility` — o‘z klassingiz. `@custom-variant` — o‘z shartingiz.

```css [app/assets/css/main.css]
@import "tailwindcss";

@theme {
  --color-brand-50: oklch(0.97 0.02 255);
  --color-brand-600: oklch(0.52 0.2 262);      /* → bg-brand-600, text-brand-600, border-brand-600 */
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --radius-card: 0.75rem;                       /* → rounded-card */
}

@custom-variant dark (&:where(.dark, .dark *));     /* klass asosidagi dark mode */

@utility card {                                      /* o‘z utility’ingiz: class="card" */
  border-radius: var(--radius-card);
  background: var(--color-white);
  padding: --spacing(4);
}
```

**Qachon:** loyiha boshida, brend ranglari va shriftini bir joyga yozish uchun. Vite’da `@tailwindcss/vite` plagini kerak. Nuxt UI ishlatsangiz, Tailwind o‘zi ulanadi.
:::

::: api w-[372px] · bg-(--brand) · grid-cols-[200px_1fr] — ixtiyoriy qiymatlar
Tayyor klasslar orasida yo‘q o‘lcham kerak bo‘lganda: kvadrat qavsda aniq qiymatni, oddiy qavsda CSS o‘zgaruvchisini yozasiz.

```vue
<div class="w-[372px] grid-cols-[200px_1fr] top-[calc(100%+4px)]">
<div class="bg-(--status-color)" :style="{ '--status-color': color }">
```

**Qachon:** kamdan-kam. Bir xil qiymat ikkinchi marta kerak bo‘lsa, uni `@theme` ga qo‘shing.
:::

```ts
// Shartli klasslar — map orqali: Tailwind faqat to‘liq yozilgan klass nomlarini topa oladi
const statusClass: Record<TaskStatus, string> = {
  todo: 'bg-slate-100 text-slate-700',
  in_progress: 'bg-amber-100 text-amber-800',
  done: 'bg-emerald-100 text-emerald-800',
}
```

::: warn Bo‘laklardan yig‘ilgan klass nomi ishlamaydi
Tailwind kodingizni matn sifatida o‘qib, tayyor klass nomlarini qidiradi. `` `bg-${color}-500` `` da u to‘liq nomni topa olmaydi va uslub yaratilmaydi. To‘liq nomlardan iborat ro‘yxat yozing (yuqoridagi `statusClass`) yoki CSS o‘zgaruvchisidan foydalaning: `bg-(--status-color)`.
:::

Uslub yozishning boshqa usullari ham bor:

| Usul | Qachon tanlanadi | Kamchiligi |
|---|---|---|
| **Tailwind** | Ko‘p odam ishlaydigan loyiha, tez boshlash, Nuxt UI | `class` uzun bo‘ladi |
| **Vue `<style scoped>` + CSS o‘zgaruvchilari** | Kichik loyiha, CSS’ni dizayner yozsa | Ranglar tartibini o‘zingiz saqlaysiz |
| **UnoCSS** | Tailwind’ga o‘xshash, ko‘proq moslash kerak bo‘lsa | Qo‘shimchalari kamroq |
| **SCSS** | Eski loyihalar | Ko‘p imkoniyati endi oddiy CSS’da bor |
| **CSS Modules** | React loyihalari | Vue’da `scoped` shu ishni qiladi |

::: rare
`@apply` (utility’larni CSS ichida qayta ishlatish — kamroq tavsiya), `@source` (qo‘shimcha fayllarni skanerlash), `@plugin`, `@layer`, 4.3 dagi `scrollbar-*`, `zoom-*`, `tab-*` utility’lari, animatsiya utility’lari (`animate-spin`), `prose` (typography plagini). [Tailwind CSS documentation](https://tailwindcss.com/docs)
:::

## Kod sifati: lint, format, tip tekshiruvi

::: api eslint.config.mjs — flat config ¦ ESLint 10
**ESLint** — kodni ishga tushirmasdan o‘qib, xatoga olib keladigan joylarni ko‘rsatadigan asbob: ishlatilmagan o‘zgaruvchi, xavfli `v-html`. Qoidalar `eslint.config.mjs` faylida yoziladi. Nuxt’da `@nuxt/eslint` moduli tayyor sozlamani beradi.

```js [eslint.config.mjs]
// @nuxt/eslint — Nuxt loyihasiga moslangan flat config
import withNuxt from './.nuxt/eslint.config.mjs'
export default withNuxt({
  rules: {
    'vue/no-v-html': 'error',                     // XSS xavfini ko‘rinadigan qilish
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    '@typescript-eslint/no-explicit-any': 'error',
  },
})
```

```bash
pnpm lint            # eslint .
pnpm lint --fix      # avtomatik tuzatiladiganlarni tuzatish
```

**Qachon:** har loyihada: muharrirda saqlaganda va serverdagi tekshiruvda.

**Tipik xato:** fayl boshiga `/* eslint-disable */` yozish: butun fayl tekshirilmay qoladi. Kerak bo‘lsa, bitta qatorga, sababi bilan yozing: `// eslint-disable-next-line vue/no-v-html -- DOMPurify’dan o‘tgan`.
:::

| Asbob | Nima qiladi |
|---|---|
| ESLint | Xatoga va xavfsizlik muammosiga olib keladigan kodni topadi |
| Prettier (yoki ESLint Stylistic) | Kodni bir xil ko‘rinishga keltiradi: bo‘shliqlar, tirnoqlar |
| `vue-tsc` / `nuxt typecheck` | TypeScript tiplarini `.vue` fayllar bilan birga tekshiradi |
| `lint-staged` + git hook | Commit’dan oldin faqat o‘zgargan fayllarni tekshiradi |
| EditorConfig | Hamma muharrirda bo‘shliq va qator oxiri bir xil bo‘lsin |

## Supply chain xavfsizligi

**Nima bu.** Loyihangizga o‘rnatgan har paket — begona odam yozgan va sizning kompyuteringizda ishlaydigan kod. **Supply chain hujumi** — hujumchi sizga emas, siz ishlatadigan mashhur paketga zararli kod qo‘shib yuborishi.

2025–2026-yillarda npm’da bunday hujumlar ko‘p bo‘ldi: paket egasining akkaunti yoki tokeni o‘g‘irlanib, zararli versiya chiqarildi. U o‘rnatilayotgandayoq ishga tushib, kompyuterdagi token va SSH kalitlarni o‘g‘irladi, keyin o‘sha tokenlar bilan boshqa paketlarga o‘tdi. Voqealar tafsiloti 9-bobda.

::: sec Paket menejer darajasidagi himoya
| Nima qilish kerak | Qanday |
|---|---|
| Paket o‘rnatilayotganda o‘z skriptini ishga tushirmasin | npm 12 da odatda o‘chiq (`allowScripts`); pnpm’da ruxsat berilganlar ro‘yxati — `allowBuilds` |
| Yangi chiqqan versiyani darhol olmaslik: zararlisi odatda bir necha kunda topiladi | pnpm `minimumReleaseAge` (odatda 1440 daqiqa), npm `min-release-age=3` (`.npmrc`, kunda) |
| Paketni git yoki URL’dan olishni taqiqlash | npm 12 da odatda taqiqlangan (`--allow-git`, `--allow-remote`); pnpm: `blockExoticSubdeps` |
| Avval tasdiqlangan paket birdan tasdiqsiz chiqsa, to‘xtash | pnpm `trustPolicy: no-downgrade` |
| Hamma joyda aynan bir xil versiya | Lock fayl va `--frozen-lockfile` yoki `npm ci` |
| Ma’lum zaifliklarni kuzatish | `pnpm audit`, Dependabot yoki Renovate |
| O‘z akkauntingizni himoyalash | Ikki bosqichli kirish; paket chiqarish faqat CI orqali, parolsiz (trusted publishing) |
:::

```yaml [pnpm-workspace.yaml]
minimumReleaseAge: 4320          # 3 kun: zararli versiyalar odatda shu vaqt ichida aniqlanadi
minimumReleaseAgeExclude:
  - '@my-org/*'                  # o‘z ichki paketlaringiz
allowBuilds:
  esbuild: true                  # faqat haqiqatan build skripti kerak bo‘lganlar
  sharp: true
blockExoticSubdeps: true
trustPolicy: no-downgrade
```

::: warn AI yordamchi sozlamalari ham nishon
2026-yildagi ba’zi zararli paketlar AI vositalarining sozlama fayllarini (`.claude/`, MCP) o‘g‘irladi yoki ularga o‘z buyrug‘ini yozdi, bittasi esa papka muharrirda ochilishi bilan ishga tushdi. Pull request’da bunday fayllarni ham ko‘rib chiqing, notanish repo’ni ochishda ehtiyot bo‘ling.
:::

## Yangi relizlar

::: new Vite 8 — 2026-yil 12-mart
Butun yig‘ish endi bitta tez asbobda — **Rolldown** (Rust tilida), ilgari ikkita alohida asbob ishlatilardi. Ko‘p loyiha bir necha baravar tez yig‘iladi, eski sozlamalar o‘zi moslanadi. Node 20.19 yoki 22.12 dan yangisi kerak. Dekabrda — 8.4.
:::

| Asbob | Sana | Nima yangi |
|---|---|---|
| Vite 8 | 2026-yil mart | Rolldown bilan tezroq yig‘ish, o‘zining Devtools’i |
| Vite+ 1.0 | 2026-yil sentyabr | Yig‘ish, test va tekshirish bitta asbobda |
| Tailwind CSS 4.2 / 4.3 | 2026 / 2026-yil may | Yangi ranglar; 4.3: `scrollbar-*`, `@container-size`, `zoom-*`, `tab-*` klasslari |
| npm 12 | 2026-yil iyul | Paket skriptlari, git va URL paketlari odatda taqiqlangan |
| npm (2025–2026) | — | Eski turdagi tokenlar bekor qilindi (2025-yil dekabr); `min-release-age` (npm 11.10); 2027-yil yanvardan oddiy token faqat tasdiqlash bilan paket chiqaradi |
| pnpm 11 → 12 | 2026 | `minimumReleaseAge` odatda yoqilgan |
| ESLint 10 | 2026 | Faqat `eslint.config.mjs` ko‘rinishidagi sozlama |

## Mashqlar

:::: ex oson | Qaysi paket menejer
Yangi Nuxt monorepo: `apps/web`, `apps/api` (NestJS), `packages/shared` (Zod sxemalar). Qaysi paket menejerni tanlaysiz va nega?
::: ans
pnpm: workspaces eng qulay (`workspace:*` protokoli), qat’iy `node_modules` fantom bog‘liqliklarni ushlaydi, global store diskni tejaydi va supply chain sozlamalari (`minimumReleaseAge`, `allowBuilds`) standart holatda kuchli.
:::
::::

:::: ex oson | Semver
`"zod": "^4.5.0"` qaysi versiyalarni o‘rnatishi mumkin: 4.5.3, 4.6.7, 5.0.0? Lockfile bo‘lsa, `pnpm install --frozen-lockfile` nimani o‘rnatadi?
::: ans
`^4.5.0` — 4.5.3 va 4.6.7 (5.0.0 emas). `--frozen-lockfile` esa diapazonga qaramaydi: aynan lockfile’da yozilgan versiyani o‘rnatadi; lockfile `package.json` ga mos kelmasa — xato beradi.
:::
::::

:::: ex o‘rta | `.env` dagi xato
Frontend `.env` faylida: `VITE_API_URL=https://api.app.uz`, `VITE_STRIPE_SECRET=sk_live_...`, `VITE_SENTRY_DSN=...`. Qaysisi muammo va qanday tuzatiladi?
::: ans
`VITE_STRIPE_SECRET` — maxfiy kalit, bundle’ga yoziladi va hammaga ochiq bo‘ladi. Darhol kalitni bekor qilish (rotate) kerak, so‘ng uni faqat serverda (`runtimeConfig` yoki backend) saqlash; to‘lov operatsiyalari server endpoint orqali. Qolgan ikkitasi ommaviy bo‘lishi uchun mo‘ljallangan.
:::
::::

:::: ex o‘rta | Dinamik Tailwind klass
Nega `:class="`text-${color}-600`"` ba’zi ranglarda ishlamayapti? Ikkita to‘g‘ri yechim yozing.
::: ans
Tailwind klasslarni manba kodidagi to‘liq matn bo‘yicha topadi; yig‘ilgan nomni ko‘rmaydi va CSS yaratmaydi. 1) Map: `const textClass = { red: 'text-red-600', green: 'text-green-600' }`. 2) CSS o‘zgaruvchi: `:style="{ '--c': colorValue }" class="text-(--c)"`.
:::
::::

:::: ex oson | Responsive
Kartalar mobilda bitta ustunda, 768px dan katta ekranda ikkita, 1280px dan katta ekranda to‘rtta ustunda bo‘lsin; oraliq 16px. Tailwind klasslarini yozing.
::: ans
`class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4"` (`gap-4` = 1rem = 16px). Tailwind mobile-first: prefikssiz klass — eng kichik ekran uchun.
:::
::::

:::: ex o‘rta | Dev proxy
Vite SPA `localhost:5173` da, NestJS API `localhost:3001` da. CORS xatosini dev’da konfiguratsiya bilan hal qiling; production’da nima qilasiz?
::: ans
`vite.config.ts`: `server.proxy: { '/api': { target: 'http://localhost:3001', changeOrigin: true } }` va kodda `/api/...` ga murojaat. Production’da: frontend va API bitta domen ortida (Nginx: `location /api/ { proxy_pass … }`) yoki API’da aniq origin allowlist’i bilan CORS. Nuxt’da — `routeRules` proxy yoki BFF.
:::
::::

:::: ex qiyin | Supply chain siyosati
Jamoa uchun `pnpm-workspace.yaml` dagi xavfsizlik sozlamalarini yozing va har birini bir jumlada asoslang. Talablar: yangi versiyalar 3 kun kutsin (ichki paketlardan tashqari), build skriptlari faqat `esbuild` uchun, git bog‘liqliklari taqiqlansin.
::: ans
```yaml
minimumReleaseAge: 4320            # zararli versiyalar odatda bir necha soat–kun ichida aniqlanib olib tashlanadi
minimumReleaseAgeExclude: ['@acme/*']   # ichki paketlarni kutish shart emas
allowBuilds: { esbuild: true }     # boshqa install/build skriptlari ishlamaydi
blockExoticSubdeps: true           # tranzitiv git/tarball bog‘liqliklar taqiqlanadi
trustPolicy: no-downgrade          # provenance’siz “tushgan” versiya — ogohlantirish
```
Qo‘shimcha: CI’da `--frozen-lockfile`, Renovate’da ham `minimumReleaseAge`, lockfile diff’ini review qilish.
:::
::::

:::: ex o‘rta | Lockfile diff
Renovate PR’ida faqat `@vueuse/core` patch yangilanishi kutilgan, lekin `pnpm-lock.yaml` da yangi `postinstall-helper` paketi va boshqa registry URL’i paydo bo‘lgan. Nima qilasiz?
::: ans
PR’ni merge qilmaysiz. Yangi tranzitiv paket va boshqa registry — supply chain hujumi belgisi bo‘lishi mumkin. Tekshirish: `pnpm why postinstall-helper`, paket sahifasi, chiqqan sanasi, maintainer o‘zgarishi, provenance; npm/GitHub advisories. Shubha tasdiqlansa — xabar berish, versiyani bloklash, agar biror joyda o‘rnatilgan bo‘lsa — token va kalitlarni almashtirish.
:::
::::

:::: ex oson | Scoped style
Ota komponent `TaskCard` ichidagi `UiBadge` bola komponentning `.badge` elementi rangini faqat shu kartada o‘zgartirmoqchi. `<style scoped>` bilan qanday yoziladi?
::: ans
`.task-card :deep(.badge) { background: var(--danger-bg); }` — `:deep()` scoped atributni bola ichidagi elementga ham qo‘llaydi. Yaxshiroq yo‘l: `UiBadge` ga `variant` prop berish — bola komponent ichki tuzilmasiga bog‘lanmaslik.
:::
::::

:::: ex o‘rta | CI tekshiruvlari
Har merge request’da ishlaydigan minimal tekshiruvlar ro‘yxatini va ularning tartibini yozing (tezdan sekinga).
::: ans
1) `pnpm install --frozen-lockfile` (+ audit, yangi paketlar uchun ogohlantirish). 2) `pnpm lint`. 3) `pnpm typecheck`. 4) `pnpm test` (unit). 5) `pnpm build`. 6) E2E (Playwright) — asosiy oqimlar. Tez tekshiruvlar oldin — xato tez topiladi va CI vaqti tejaladi.
:::
::::

:::: ex oson | Flex yoki Grid
Har biri uchun Flexbox yoki Grid’ni tanlang va asosiy CSS’ni yozing:

- **a)** karta sarlavhasi — chapda nom, o‘ngda belgi
- **b)** dashboard: 260px sidebar va qolgan joy kontent
- **c)** kartalar to‘ri — ekran kengligiga qarab ustunlar soni o‘zgaradi, media query’siz
::: ans
(a) Flex: `display: flex; align-items: center; justify-content: space-between; gap: 8px` (nomga `min-width: 0` + `truncate`). (b) Grid: `display: grid; grid-template-columns: 260px minmax(0, 1fr)`. (c) Grid: `grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px`. Tailwind’da (c) uchun: `grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4` yoki breakpoint’lar bilan `grid-cols-1 md:grid-cols-2 xl:grid-cols-4`.
:::
::::

:::: ex o‘rta | Tailwind tugma
Tailwind bilan `UiButton` komponentini yozing: `variant` (`primary` | `ghost` | `danger`), `size` (`sm` | `md`), `loading` holati; klaviatura fokusida aniq ko‘rinadigan halqa, `disabled` da shaffoflik. Dinamik klass nomlarini yig‘mang.
::: ans
```vue
<script setup lang="ts">
const { variant = 'primary', size = 'md', loading = false } =
  defineProps<{ variant?: 'primary' | 'ghost' | 'danger'; size?: 'sm' | 'md'; loading?: boolean }>()
const variants = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700',
  ghost: 'bg-transparent text-slate-700 hover:bg-slate-100',
  danger: 'bg-red-600 text-white hover:bg-red-700',
} as const
const sizes = { sm: 'h-8 px-3 text-sm', md: 'h-10 px-4' } as const
</script>

<template>
  <button :class="[variants[variant], sizes[size]]" :disabled="loading" :aria-busy="loading"
    class="inline-flex items-center justify-center gap-2 rounded-lg font-medium transition
           focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2
           disabled:pointer-events-none disabled:opacity-50">
    <span v-if="loading" class="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
    <slot />
  </button>
</template>
```
Har variant to‘liq klass nomi bilan map’da — Tailwind ularni topadi. `focus-visible` — sichqoncha bilan bosganda halqa chiqmaydi, klaviaturada chiqadi.
:::
::::

::: q
1. `dependencies` va `devDependencies` farqi nima? `--frozen-lockfile` nima uchun kerak?
   = `dependencies` — ishlash paytida kerak paketlar, `devDependencies` — faqat ishlab chiqish va build uchun (Vitest, ESLint, tiplar). Farq Docker’da seziladi: `pnpm install --prod` ikkinchisini o‘rnatmaydi. `--frozen-lockfile` lockfile’ni o‘zgartirmaydi, u `package.json` ga mos kelmasa — **to‘xtaydi**. Shunday qilib CI’da aynan siz tekshirgan versiyalar o‘rnatiladi.
2. `^`, `~` va aniq versiya qanday farq qiladi; haqiqiy o‘rnatiladigan versiyani nima belgilaydi?
   = `^1.4.2` — 2.0.0 gacha (minor va patch), `~1.4.2` — 1.5.0 gacha (faqat patch), `1.4.2` — aynan shu versiya. `0.x` da `^0.4.2` faqat 0.4.x ichida qoladi. Bular ruxsat etilgan **oraliq**, xolos; haqiqatda o‘rnatiladigan versiyani **lockfile** belgilaydi.
3. Vite dev serveri va production build qanday farq qiladi?
   = Dev’da Vite modulni brauzer so‘raganda o‘girib beradi: butun loyihani yig‘ib chiqmaydi, shuning uchun bir zumda ishga tushadi va HMR faqat o‘zgargan modulni almashtiradi. Build’da hammasi birlashtiriladi (Vite 8 da Rolldown bilan): tree-shaking, minifikatsiya, bo‘laklarga ajratish, hash’li nomlar. Ba’zi xatolar faqat build’da chiqadi — `pnpm build && pnpm preview` bilan ham tekshiring.
4. `VITE_` prefiksli o‘zgaruvchi qayerga tushadi?
   = Build paytida kodga matn bo‘lib qo‘yiladi, ya’ni brauzerga tushadi va uni har kim ko‘radi. Shuning uchun faqat ochiq qiymatlar: API manzili, analytics ID. Sir uchun prefiks emas, server kerak. Qiymat build’da muhrlanadi — tayyor bundle’dan keyin `.env` ni o‘zgartirish ta’sir qilmaydi.
5. Flexbox va Grid qachon ishlatiladi? Container query media query’dan nimasi bilan farq qiladi?
   = Flexbox — bitta o‘q bo‘ylab: tugmalar qatori, header, markazlash; o‘lchamni kontent belgilaydi. Grid — ikki o‘q: sahifa skeleti, kartalar to‘ri; o‘lchamni to‘r belgilaydi. Media query **oyna** kengligiga, container query esa komponent turgan **idish** kengligiga qaraydi: bitta karta keng ustunda gorizontal, tor panelda vertikal bo‘ladi.
6. Tailwind’da mobile-first variantlar qanday ishlaydi? Nega dinamik klass nomlari ishlamaydi?
   = Prefikssiz klass — hamma o‘lcham uchun, `md:` — 768px **va undan keng**: `grid-cols-1 md:grid-cols-3` telefondan boshlab kengayadi. Tailwind kodni bajarmaydi, fayllar matnidan to‘liq klass nomlarini qidiradi: `` `bg-${color}-500` `` da bunday nom yo‘q, shuning uchun CSS yaratilmaydi. Yechim — to‘liq nomli jadval: `{ red: 'bg-red-500', green: 'bg-green-500' }`.
7. Install skriptlarni o‘chirish va `minimumReleaseAge` qaysi hujumlarga qarshi?
   = Install skriptlarni o‘chirish paket o‘rnatilishi bilanoq token va kalitlarni o‘g‘irlaydigan `postinstall` ga qarshi: Shai-Hulud kabi worm’lar shunday tarqalgan. `minimumReleaseAge` buzilgan akkauntdan chiqarilgan **yangi** zararli versiyaga qarshi: ular odatda bir necha soatda aniqlanib o‘chiriladi, siz esa shu vaqt ichida ularni olmaysiz. Shoshilinch xavfsizlik yangilanishi uchun istisno qo‘shiladi.
:::

::: src
- [Vite documentation](https://vite.dev/guide/)
- [Announcing Vite 8](https://vite.dev/blog/announcing-vite8)
- [Tailwind CSS documentation](https://tailwindcss.com/docs)
- [Tailwind CSS v4.3](https://tailwindcss.com/blog/tailwindcss-v4-3)
- [pnpm: Mitigating supply chain attacks](https://pnpm.io/supply-chain-security)
- [The Hacker News: npm 12 disables install scripts by default (2026-07)](https://thehackernews.com/2026/07/npm-12-disables-install-scripts-by.html)
- [Socket: npm introduces minimumReleaseAge (2026-02)](https://socket.dev/blog/npm-introduces-minimumreleaseage-and-bulk-oidc-configuration)
- [@nuxt/eslint](https://eslint.nuxt.com/)
- [MDN: CSS layout](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout)
:::
