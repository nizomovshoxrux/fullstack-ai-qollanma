---
num: 6
title: Nuxt: full-stack Vue framework
short: Nuxt
en: Rendering, data fetching and the server layer
zone: navy
zonename: Nuxt
roadmap: 2–3-haftalar · capstone frontend
time: 18–20 soat
versions: Nuxt 4.7 · Nitro 2 (v3 — eksperimental)
lead: Nuxt — Vue ustiga qurilgan freymvork. U sahifani serverda tayyorlaydi, papkalardan manzillar yasaydi va loyihaga o‘z serverini qo‘shadi. Bobda har funksiya, komponent va server yordamchisi alohida kartada: nima qiladi, qachon kerak va ko‘p uchraydigan uch xato — ikki marta so‘ralgan ma’lumot, foydalanuvchilar orasida aralashgan holat va brauzerga chiqib ketgan maxfiy kalit.
---

::: oddiy server / Server / sahifani tayyorlaydi | telefon / Brauzer / darhol ko‘rsatadi | protsessor / Vue / jonlantiradi
Uyga mebel ikki xil keladi: yig‘ilgan holda yoki qutida, o‘zingiz yig‘asiz. Oddiy Vue sahifasi — qutidagi mebel: brauzer yig‘guncha ekran bo‘sh. Nuxt sahifani serverda yig‘ib yuboradi, odam darhol ko‘radi. Qidiruv tizimi ham tayyor sahifani o‘qiydi.
- Tez ochiladigan va qidiruvda topiladigan sayt yasaysiz
- Har sahifa uchun qanday tayyorlashni tanlaysiz
- Maxfiy kalitni brauzerga chiqarib yubormaysiz
:::

## Nuxt nima qo‘shadi

**Nima bu.** Vue’ning o‘zi faqat brauzerda ishlaydigan ekranni beradi. Nuxt unga sayt uchun kerak bo‘lgan qolgan hamma narsani qo‘shadi: sahifalar, serverda tayyorlash, ma’lumot yuklash va o‘z API’ngiz.

::: sim nuxt-tuzilma | Birinchi kirish qaysi papkalardan o‘tadi va maxfiy kalit qanday sizib chiqadi.
:::

| Ish | Faqat Vue (Vite) bilan | Nuxt bilan |
|---|---|---|
| Manzillar | Vue Router’ni o‘zingiz sozlaysiz | `pages/` papkasidagi fayllardan o‘zi yasaladi |
| Sahifani tayyorlash | Faqat brauzerda | Serverda, brauzerda yoki oldindan — har sahifa uchun alohida tanlanadi |
| Ma’lumot yuklash | `fetch` va holatlarni o‘zingiz yozasiz | `useFetch`, `useAsyncData` |
| Server va API | Alohida loyiha | `server/` papkasi |
| Google va Telegram uchun sarlavha, rasm | O‘zingiz | `useSeoMeta`, `useHead` |
| `import` yozish | Har faylda | Komponentlar va funksiyalar o‘zi topiladi |
| Serverga qo‘yish | Faqat tayyor fayllar | Node server, tayyor fayllar yoki bulut platformasi |

**Qachon Nuxt kerak emas:** faqat xodimlar kiradigan ichki tizim, Google’da chiqishi shart emas va alohida server allaqachon bor bo‘lsa. Unda oddiy Vite + Vue yetadi.

::: tip `import` yozish shart emas
`app/components/`, `app/composables/`, `app/utils/` papkalaridagi hamma narsa, Vue funksiyalari (`ref`, `computed`) va Nuxt funksiyalari (`useFetch`) **import qilmasdan** ishlaydi. Komponent nomi papka yo‘lidan yasaladi: `components/task/Card.vue` → `<TaskCard />`. Aniq yozmoqchi bo‘lsangiz: `import { useFetch } from '#imports'`.
:::

## Loyiha tuzilmasi (Nuxt 4)

Nuxt’da papka nomi — buyruq: faylni qaysi papkaga qo‘ysangiz, Nuxt undan shunga mos narsa yasaydi. Nomlarni o‘zingiz o‘zgartirmaysiz.

```text
my-app/
├── app/                      # Vue ilova (srcDir)
│   ├── app.vue               # ildiz komponent
│   ├── error.vue             # xato sahifasi
│   ├── app.config.ts         # build-time ommaviy konfiguratsiya (mavzu va h.k.)
│   ├── pages/                # route’lar
│   ├── layouts/              # sahifa karkaslari
│   ├── components/           # auto-import: <TaskCard />, <BoardColumn />
│   ├── composables/          # auto-import: useTasks()
│   ├── utils/                # auto-import: formatDate()
│   ├── middleware/           # route middleware
│   ├── plugins/              # ilova ishga tushganda
│   └── assets/               # build orqali o‘tadigan CSS, rasmlar
├── server/                   # Nitro backend
│   ├── api/                  # /api/* endpointlar
│   ├── routes/               # /api prefiksisiz route’lar
│   ├── middleware/           # har so‘rovda ishlaydi
│   ├── plugins/              # Nitro plaginlari
│   └── utils/                # server uchun auto-import
├── shared/                   # app va server uchun umumiy: types/, utils/ (Zod sxemalar)
├── layers/                   # Nuxt layer’lar (avtomatik ulanadi)
├── public/                   # o‘zgarishsiz beriladigan fayllar: favicon, robots.txt
└── nuxt.config.ts
```

::: note Nuxt 3 dan farqi
Nuxt 4 da sayt kodi `app/` papkasida, `server/` va `shared/` esa undan tashqarida — qaysi kod brauzerga borishi darhol ko‘rinadi. Nuxt 3 ga 2026-yil 31-iyuldan beri yangilanish chiqmaydi, yangi loyihani Nuxt 4 da boshlang.
:::

## Sahifalar, layout’lar va navigatsiya

### Fayl asosidagi routing

`pages/` ga fayl qo‘shsangiz, shu nomli manzil paydo bo‘ladi, alohida ro‘yxat yozilmaydi. Kvadrat qavsdagi nom — manzilning o‘zgaruvchan qismi.

| Fayl | Route |
|---|---|
| `pages/index.vue` | `/` |
| `pages/projects/index.vue` | `/projects` |
| `pages/projects/[projectId]/index.vue` | `/projects/:projectId` |
| `pages/projects/[projectId]/tasks/[taskId].vue` | `/projects/:projectId/tasks/:taskId` |
| `pages/[[lang]]/about.vue` | `/about` va `/uz/about` (qo‘sh qavs — bo‘lmasa ham bo‘ladigan qism) |
| `pages/[...slug].vue` | Boshqa hech qaysi faylga mos kelmagan hamma manzil: 404 sahifa |
| `pages/settings.vue` + `pages/settings/profile.vue` | Sahifa ichidagi sahifa: ichkisi `settings.vue` dagi `<NuxtPage />` o‘rnida chiqadi |

Manzildagi qiymatlarni `useRoute()`, koddan o‘tishni `useRouter()` beradi — 5-bobdagi Vue Router’ning o‘zi.

::: api definePageMeta({ layout, middleware, validate, name, alias })
Sahifa haqidagi sozlamalar: qaysi umumiy karkas (**layout**) ichida chiqadi, ochilishidan oldin qaysi tekshiruv (**middleware**) ishlaydi. Faqat `pages/` dagi fayllarda yoziladi.

```vue [app/pages/projects/[projectId]/tasks/[taskId].vue]
<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',                                    // app/layouts/dashboard.vue
  middleware: ['auth'],                                   // app/middleware/auth.ts
  validate: route => /^t_\w+$/.test(route.params.taskId as string),   // false → 404
  keepalive: false,
})
const route = useRoute()
const taskId = computed(() => route.params.taskId as string)
</script>
```

::: izoh
`layout: 'dashboard'` :: Sahifa `app/layouts/dashboard.vue` ichida chiqadi: yon menyu va tepa qism o‘sha faylda.
`middleware: ['auth']` :: Sahifa ochilishidan oldin `app/middleware/auth.ts` ishlaydi: kirmagan odamni o‘tkazmaydi.
`validate: route =>…` :: Manzildagi `taskId` `t_` bilan boshlanmasa, sahifa ochilmaydi va 404 chiqadi.
:::

**Tipik xato:** ichida sahifadagi o‘zgaruvchi yoki funksiyani ishlatish. Bu sozlamalar loyiha yig‘ilganda sahifadan ajratib olinadi, u paytda o‘zgaruvchilar hali yo‘q. `validate` esa himoya emas: u faqat manzil shaklini tekshiradi, ruxsatni emas.
:::

::: api <NuxtLink :to="…" :prefetch> · <NuxtPage /> · <NuxtLayout>
`NuxtLink` — sayt ichidagi havola. Ekranda ko‘ringan zahoti ichidagi sahifa kodini **oldindan yuklab qo‘yadi**, shuning uchun bosilganda tez ochiladi. `NuxtPage` — hozirgi sahifa chiqadigan joy. `NuxtLayout` — sahifani umumiy karkas bilan o‘raydi: tepa qism, menyu.

```vue [app/app.vue]
<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
```

```vue [app/layouts/dashboard.vue]
<template>
  <div class="shell">
    <AppSidebar />
    <main><slot /></main>            <!-- sahifa shu yerga tushadi -->
  </div>
</template>
```

```vue
<NuxtLink to="/projects">Loyihalar</NuxtLink>
<NuxtLink :to="{ name: 'projects-projectId', params: { projectId } }">{{ project.name }}</NuxtLink>
<NuxtLink to="https://nuxt.com" external target="_blank">Nuxt</NuxtLink>   <!-- rel="noopener" o‘zi qo‘shiladi -->
<NuxtLink to="/reports" :prefetch="false">Hisobotlar</NuxtLink>
```

**Tipik xato:** ichki sahifaga oddiy `<a href>` qo‘yish: sayt butunlay qayta yuklanadi. Route nomi papka yo‘lidan yasaladi (`projects-projectId`), shuning uchun ko‘pincha manzilning o‘zini yozish osonroq: `/projects/${id}`.
:::

::: api navigateTo(to, { replace, redirectCode, external, open })
Koddan boshqa sahifaga o‘tkazadi. Farqi shundaki, u **serverda ham** ishlaydi: sahifa serverda tayyorlanayotgan bo‘lsa, brauzerga “boshqa manzilga bor” degan javob qaytadi. Natijasini doim `return` yoki `await` qiling.

```ts
await navigateTo(`/projects/${project.id}`)
await navigateTo({ path: '/login', query: { next: route.fullPath } })
return navigateTo('/login', { redirectCode: 302 })                 // middleware ichida — return!
await navigateTo('https://pay.provider.uz/checkout', { external: true })   // tashqi URL — aniq ruxsat
await navigateTo('/reports/42', { open: { target: '_blank' } })
```

**Qachon:** forma saqlangach, kirgandan keyin, middleware ichida yo‘naltirish. Nuxt’da `router.push` o‘rniga shuni ishlating.

**Tipik xato:** middleware’da `return` ni unutish: yo‘naltirish ishlamaydi va sahifa baribir ochiladi. Yana biri — foydalanuvchi bergan manzilga `external: true` bilan o‘tish: begona saytga yoki zararli kodga yo‘l ochiladi (2026-yil may, pastdagi jadval). Avval `safeRedirect` bilan tekshiring (9-bob).
:::

## Sahifani tayyorlash usullari

**Nima bu.** Rendering — komponentlardan tayyor HTML yasash. Uni server ham, brauzer ham qilishi mumkin. Nuxt’da usulni butun sayt uchun emas, **har sahifa uchun alohida** tanlaysiz (`routeRules`).

::: sim nuxt-render | Kontent va interaktivlik vaqtini to‘rt usulda solishtiring.
:::

| Usul | HTML qachon tayyorlanadi | Yaxshi tomoni | Yomon tomoni | Misol |
|---|---|---|---|---|
| **SSR** (odatiy) | Har so‘rovda, serverda | Matn tez ko‘rinadi, Google o‘qiydi, ma’lumot yangi | Server har safar ishlaydi | Katalog, ochiq profil |
| **CSR** (`ssr: false`) | Brauzerda | Serverga yuk tushmaydi | Birinchi ko‘rinish sekin, Google uchun yomon | Admin panel |
| **SSG / prerender** | Bir marta, loyiha yig‘ilganda | Eng tez va arzon | Ma’lumot keyingi yig‘ishgacha eski | Bosh sahifa, hujjatlar |
| **SWR / ISR** | Birinchi so‘rovda, keyin saqlangani beriladi va orqa fonda yangilanadi | Tez va o‘zi yangilanadi | Qisqa vaqt eskirgan bo‘lishi mumkin | Yangiliklar, mahsulot sahifasi |
| **Islands** | Komponent faqat serverda, brauzerga JavaScript’siz | Sahifa juda yengil | Bosilmaydi, o‘zgarmaydi | Uzun matn, Markdown |

::: api routeRules: { '/yo‘l/**': { prerender, swr, isr, ssr, redirect, headers, cors } }
Qaysi manzil qanday tayyorlanishi, qancha saqlanishi va qayerga yo‘naltirilishini belgilaydi. `**` — shu yo‘l ichidagi hamma manzil.

```ts [nuxt.config.ts]
export default defineNuxtConfig({
  routeRules: {
    '/': { prerender: true },                          // landing — build vaqtida
    '/docs/**': { prerender: true },
    '/blog/**': { swr: 600 },                          // 10 daqiqa kesh, fonda yangilash
    '/app/**': { ssr: false },                         // ichki ilova — faqat CSR
    '/api/**': { headers: { 'cache-control': 'no-store' } },
    '/old-dashboard': { redirect: { to: '/app', statusCode: 301 } },
  },
})
```

| Qoida | Nima qiladi |
|---|---|
| `prerender: true` | HTML loyiha yig‘ilganda bir marta tayyorlanadi |
| `swr: 600` / `isr: 600` | 600 soniya saqlangan nusxa beriladi, keyin orqa fonda yangilanadi (`isr` — bulut platformasining CDN’ida) |
| `ssr: false` | Bu sahifalarni brauzer o‘zi quradi |
| `redirect` | Eski manzildan yangisiga yo‘naltiradi |
| `headers`, `cors` | Javobga header qo‘shadi |

**Tipik xato:** shaxsiy ma’lumotli sahifaga `swr` yoki `isr` qo‘yish: bitta odamning sahifasi saqlanib, boshqalarga beriladi. Yana biri — `routeRules` ni ruxsat tekshiruvi deb o‘ylash: ruxsatni har server funksiyasi o‘zi tekshiradi.
:::

### Hydration va uning xatolari

**Nima bu.** Serverdan kelgan sahifa ko‘rinadi, lekin tugmalari ishlamaydi. Vue shu tayyor HTML’ga ulanib, uni ishlaydigan qiladi — bu **hydration**. Buning uchun brauzerdagi birinchi natija serverdagisi bilan **aynan bir xil** chiqishi kerak. Farq qilsa — *hydration mismatch*: konsolda ogohlantirish, ekranda miltillash.

| Nega farq qiladi | Misol | Nima qilish kerak |
|---|---|---|
| Vaqt | `new Date().toLocaleTimeString()` | Serverda bir marta olib uzatish yoki `<ClientOnly>` |
| Tasodifiy qiymat | `Math.random()`, `crypto.randomUUID()` | `useId()` |
| Faqat brauzerda bor narsa | `window.innerWidth`, `localStorage` | `onMounted` ichida o‘qish yoki `<ClientOnly>` |
| Vaqt mintaqasi | Server UTC da, brauzer Toshkent vaqtida | Mintaqani aniq ko‘rsatish |
| Noto‘g‘ri HTML | `<p>` ichida `<div>` | Teglarni to‘g‘ri joylash |

::: api <ClientOnly> · import.meta.client · import.meta.server
`<ClientOnly>` — ichidagini faqat brauzerda chizadi, serverda o‘rniga `#fallback` dagi narsa chiqadi. `import.meta.client` va `import.meta.server` — kod hozir qayerda ishlayotganini bildiradi: `true` yoki `false`.

```vue
<ClientOnly>
  <ThemeToggle />                                          <!-- localStorage’ga bog‘liq -->
  <template #fallback><span class="skeleton" /></template>
</ClientOnly>
```

```ts
if (import.meta.client) {
  window.addEventListener('online', refresh)
}
const ua = import.meta.server ? useRequestHeaders(['user-agent'])['user-agent'] : navigator.userAgent
```

**Qachon:** faqat brauzerda ishlaydigan narsalar: xarita, matn muharriri, mavzu tugmasi.

**Tipik xato:** muhim matnni `<ClientOnly>` ichiga qo‘yish: Google uni ko‘rmaydi. Yana biri — `setup` da `window` ni tekshirmasdan ishlatish: serverda `window is not defined` xatosi chiqadi.
:::

::: api <LazyKomponent hydrate-on-visible | hydrate-on-interaction | hydrate-on-idle />
`Lazy` qo‘shimchasi — komponent kodini alohida faylga ajratadi va kerak bo‘lganda yuklaydi. `hydrate-*` — HTML darhol ko‘rinadi, lekin JavaScript’i keyinroq keladi: ekranda ko‘ringanda, birinchi marta bosilganda yoki brauzer bo‘shaganda.

```vue
<LazyBurndownChart v-if="showStats" :data="burndown" />   <!-- faqat v-if true bo‘lganda yuklanadi -->
<LazyBurndownChart hydrate-on-visible />                  <!-- ko‘ringanda yuklanadi va hydrate qilinadi -->
<LazyCommentsPanel hydrate-on-interaction />              <!-- birinchi bosish/hover’da -->
<LazyFooterLinks hydrate-on-idle />
```

**Qachon:** og‘ir va sahifaning pastida turgan narsalar: grafik, izohlar; kam ochiladigan oynalar.
:::

## Ma’lumot yuklash: `$fetch`, `useFetch`, `useAsyncData`

Bu Nuxt’dagi eng muhim mavzu. Uch funksiya bor, tanlash uchun bitta savol yetadi: **ma’lumot sahifa ochilishi bilan kerakmi yoki foydalanuvchi biror narsani bosgandan keyinmi?**

- Sahifa ochilishi bilan — `useFetch` (bitta so‘rov) yoki `useAsyncData` (bir nechtasi).
- Tugma bosilgach — `$fetch`.

| | `$fetch` | `useFetch` | `useAsyncData` |
|---|---|---|---|
| Nima bu | Oddiy so‘rov | Sahifa uchun so‘rov | Istalgan async funksiyani sahifaga moslaydi |
| Serverda olingan natija brauzerga o‘tadimi | ✗ | ✓ | ✓ |
| Yuklanish va xato holati | ✗ | ✓ | ✓ |
| Natija saqlanadigan kalit | ✗ | Manzildan o‘zi yasaladi | O‘zingiz berasiz |
| Qayerda | Tugma bosilganda, server kodida | Sahifaning `setup` ida | Bir nechta so‘rov, tayyor kutubxona (SDK) |

::: api $fetch(url, { method, query, body, headers, baseURL, onResponseError })
Nuxt’ning so‘rov yuboradigan funksiyasi. Oddiy `fetch` dan qulayliklari: JSON’ni o‘zi o‘qiydi va o‘zi yozadi, server **xato qaytarsa (4xx, 5xx), xato tashlaydi**, `server/api` dagi javob tipini biladi.

**Qaytaradi:** Promise, ichida tayyor javob. Xato bo‘lsa — `FetchError`: `statusCode` va `data` (server aytgan sabab).

```ts
const task = await $fetch(`/api/tasks/${id}`)                       // GET; tip server handler’dan
await $fetch('/api/tasks', { method: 'POST', body: { title, projectId } })
await $fetch('/api/tasks', { query: { status: 'todo', page: 2 } })  // ?status=todo&page=2 — o‘zi kodlaydi

try {
  await $fetch(`/api/tasks/${id}`, { method: 'PATCH', body: { status, version } })
} catch (e) {
  if (e instanceof FetchError && e.statusCode === 409) showConflict(e.data)   // import { FetchError } from 'ofetch'
  else throw e
}

const api = $fetch.create({ baseURL: '/api', onResponseError({ response }) { /* umumiy xato ishlash */ } })
```

**Qachon:** foydalanuvchi bosgan ishlar: yaratish, saqlash, o‘chirish; server kodi ichida; `useAsyncData` ichida.

**Qachon emas:** sahifa ma’lumotini `setup` da yuklash uchun — sababi pastda.
:::

::: warn Eng ko‘p uchraydigan Nuxt xatosi: `setup` ichida `$fetch`

```ts [bad: serverda ham, brauzerda ham yuklanadi]
const tasks = ref(await $fetch('/api/tasks'))
```
So‘rov avval serverda bajariladi, lekin natijasi brauzerga uzatilmaydi. Brauzer sahifani jonlantirayotganda **yana** so‘rov yuboradi: ikki baravar yuk va miltillash. `setup` da doim `useFetch` yoki `useAsyncData` yozing.
:::

::: api const { data, status, error, refresh, execute, clear } = await useFetch(url, opsiyalar)
Sahifa ma’lumotini yuklaydi. Serverda bir marta so‘raydi va natijani brauzerga sahifa bilan birga beradi, shuning uchun qayta so‘ralmaydi. `query` dagi `ref` o‘zgarsa (masalan, filtr), o‘zi qaytadan yuklaydi.

**Qaytaradi:** `data` — ma’lumot, `status` — holati (`'idle' | 'pending' | 'success' | 'error'`), `error` — xato, `refresh()` — qayta yuklash, `clear()` — tozalash.

```vue [app/pages/projects/[projectId]/index.vue]
<script setup lang="ts">
const route = useRoute()
const projectId = computed(() => route.params.projectId as string)
const status = ref<TaskStatus | 'all'>('all')

const { data: tasks, status: loadState, error, refresh } = await useFetch('/api/tasks', {
  query: { projectId, status },               // reaktiv — o‘zgarsa avtomatik qayta yuklanadi
  default: () => [] as Task[],
  transform: (res: Paginated<Task>) => res.data,
})

async function create(input: CreateTaskInput) {
  await $fetch('/api/tasks', { method: 'POST', body: { ...input, projectId: projectId.value } })   // hodisada — $fetch
  await refresh()
}
</script>

<template>
  <p v-if="loadState === 'pending'">Yuklanmoqda…</p>
  <ErrorState v-else-if="error" :error="error" @retry="refresh" />
  <EmptyState v-else-if="!tasks.length" />
  <TaskList v-else :tasks="tasks" />
</template>
```

::: izoh
`query: { projectId, status }` :: Manzilga `?projectId=…&status=…` qo‘shiladi. `ref` ning o‘zi berilgani uchun u o‘zgarsa, ro‘yxat o‘zi qayta yuklanadi.
`default: () => [] as Task[]` :: Ma’lumot kelguncha `data` bo‘sh ro‘yxat bo‘ladi, `undefined` emas.
`transform: (res: Paginated<Task>) => res.data` :: Javobdan faqat kerakli qismini oladi.
`await $fetch('/api/tasks', { method: 'POST'…` :: Yangi vazifa — foydalanuvchi bosgan ish, shuning uchun `$fetch`.
`await refresh()` :: Qo‘shilgandan keyin ro‘yxatni qaytadan yuklaydi.
`<p v-if="loadState === 'pending'">` :: To‘rt holat alohida ko‘rsatiladi: yuklanmoqda, xato, bo‘sh, ro‘yxat.
:::

| Sozlama | Nima qiladi |
|---|---|
| `query`, `method`, `body`, `headers` | So‘rovning o‘zi, `$fetch` dagidek |
| `key` | Natija saqlanadigan nom. Bir xil kalitli chaqiruvlar bitta natijani bo‘lishadi |
| `server: false` | Faqat brauzerda yuklaydi |
| `lazy: true` | Sahifa ma’lumotni kutmasdan ochiladi, “yuklanmoqda” ni o‘zingiz ko‘rsatasiz |
| `immediate: false` | O‘zi boshlamaydi, `execute()` ni chaqirasiz |
| `default` | Ma’lumot kelguncha turadigan qiymat |
| `transform` / `pick` | Faqat kerakli qismini oladi, sahifa yengil bo‘ladi |
| `watch` | Yana nimalar o‘zgarganda qayta yuklash (`false` — o‘zi qayta yuklamasin) |
| `deep: true` | `data` ichidagi o‘zgarishlarni ham kuzatadi (odatda faqat butunlay almashsa) |
| `dedupe` | Bir xil so‘rov ketayotgan bo‘lsa: `'cancel'` — eskisini bekor qiladi, `'defer'` — kutadi |
| `getCachedData` | Qachon saqlangan nusxani berishni o‘zingiz hal qilasiz |
| `enabled` | Shart bajarilmaguncha yuklamaydi (4.5) |
| `serialize: false` | Ma’lumotni sahifa ichiga yozmaydi (4.6) |

**Qachon:** sahifa ochilganda kerak bo‘ladigan har qanday ma’lumot.

**Tipik xato:**

- `query: { status: status.value }` — bu bir martalik nusxa, filtr o‘zgarsa qayta yuklanmaydi. `ref` ning o‘zini bering.
- `data.value.push(x)` — ekran yangilanmaydi. Yangi massiv bering yoki `deep: true` yozing.
- Bitta kalitni har xil sozlama bilan ikki joyda ishlatish — ma’lumotlar aralashadi.
- `lazy` da “yuklanmoqda” holatini ko‘rsatmaslik — ekran bo‘sh turadi.
:::

::: api const { data, … } = await useAsyncData(kalit, () => promise, opsiyalar)
`useFetch` bitta manzil uchun, `useAsyncData` esa **istalgan** async funksiya uchun: bir necha so‘rovni birga yuborish yoki tayyor kutubxona (SDK) dan ma’lumot olish. Birinchi qiymati — kalit: natija shu nom ostida saqlanadi.

```ts
// Bir nechta mustaqil so‘rov — bitta kalit ostida, parallel
const { data } = await useAsyncData(() => `dashboard:${projectId.value}`, async () => {
  const [project, members, stats] = await Promise.all([
    $fetch(`/api/projects/${projectId.value}`),
    $fetch(`/api/projects/${projectId.value}/members`),
    $fetch(`/api/projects/${projectId.value}/stats`),
  ])
  return { project, members, stats }
})                                              // kalit funksiya — projectId o‘zgarsa qayta yuklanadi

const { data: user } = await useAsyncData('me', () => useRequestFetch()('/api/me'))
```

**Qachon:** bir necha so‘rovni birga kutish (`Promise.all`), Supabase yoki Stripe kabi kutubxonalar.

**Tipik xato:** kalitni o‘zgarmas matn qilib yozish (`'project'`): birinchi loyihaning ma’lumoti ikkinchisida ham ko‘rinadi. Kalitga `id` ni qo‘shing yoki funksiya bering.
:::

::: api refreshNuxtData(kalit?) · clearNuxtData(kalit?)
`refreshNuxtData` — boshqa komponentdagi ma’lumotni kaliti bo‘yicha qayta yuklaydi. `clearNuxtData` — saqlangan ma’lumotni o‘chiradi.

```ts
await $fetch('/api/tasks', { method: 'POST', body })
await refreshNuxtData('tasks')                  // shu kalitli barcha komponentlar yangilanadi
clearNuxtData()                                 // logout’dan keyin hamma keshni tozalash
```

**Qachon:** vazifa oynada yaratildi, ro‘yxat esa sahifada — ro‘yxatni yangilash kerak.
:::

::: note Nuxt 4 da nima o‘zgardi
`data` ning faqat o‘zi almashsa ekran yangilanadi, ichidagi maydon o‘zgarsa — yo‘q (`deep: true` buni yoqadi). Ma’lumot kelguncha `data` va `error` — `undefined` (Nuxt 3 da `null` edi). Bir xil kalitli chaqiruvlar bitta `data` ni bo‘lishadi.
:::

::: api useRequestFetch() · useRequestHeaders(['cookie']) · useRequestEvent()
Sahifa serverda tayyorlanganda so‘rovni brauzer emas, server yuboradi. Unda foydalanuvchining cookie’si yo‘q, shuning uchun API uni tanimaydi. `useRequestFetch` — foydalanuvchi cookie’si qo‘shilgan `$fetch`. `useRequestHeaders` — brauzerdan kelgan headerlar. `useRequestEvent` — kelgan so‘rovning o‘zi.

```ts
const requestFetch = useRequestFetch()            // SSR’da cookie bilan; brauzerda oddiy $fetch
const { data } = await useAsyncData('me', () => requestFetch('/api/me'))

const headers = useRequestHeaders(['cookie'])     // tashqi API’ga qo‘lda uzatish uchun
```

**Qachon:** kirgan foydalanuvchining ma’lumotini `useAsyncData` ichida yuklashda. `useFetch` cookie’ni o‘zi qo‘shadi.

**Tipik xato:** `useRequestHeaders()` ni nomlarni ko‘rsatmasdan begona API’ga yuborish: foydalanuvchining cookie’si ham ketadi. Faqat kerakli headerni va faqat o‘z serveringizga bering.
:::

## Holat va SSR: nega global o‘zgaruvchi xavfli

Brauzerda har odamning o‘z sahifasi bor. Serverda esa bitta dastur hammaga xizmat qiladi, shuning uchun fayl boshidagi o‘zgaruvchi ham **hammaga bitta** bo‘ladi.

::: sim holat-aralash | Ikki foydalanuvchi bir vaqtda kirdi. “Modul darajasida” va “useState” ni solishtiring.
:::

```ts [bad: composables/useCurrentUser.ts — serverda hamma so‘rovlar bo‘lishadi]
const user = ref<User | null>(null)            // modul darajasida: Node jarayonida bitta nusxa
export const useCurrentUser = () => user
```

```ts [good: har so‘rov uchun alohida, payload orqali brauzerga uzatiladi]
export const useCurrentUser = () => useState<User | null>('current-user', () => null)
```

::: api useState<T>(kalit, () => boshlang‘ich)
Bir necha komponent bo‘lishadigan qiymat. Serverda **har so‘rovga alohida** nusxa yaratiladi, shuning uchun odamlar ma’lumoti aralashmaydi. Bir xil kalit yozilgan hamma joyda bitta `ref` qaytadi.

```ts [app/composables/useLocale.ts]
export const useLocale = () => useState<'uz' | 'ru' | 'en'>('locale', () => 'uz')
```

```ts
const locale = useLocale()
locale.value = 'ru'                                // hamma joyda yangilanadi
```

**Qachon:** kichik umumiy qiymatlar: kim kirgan, til, mavzu. Ma’lumot va amallar ko‘p bo‘lsa — Pinia (`@pinia/nuxt`).

**Tipik xato:** ichiga funksiya, klass nusxasi yoki `Map` solish: qiymat brauzerga JSON bo‘lib boradi, ular esa JSON’ga aylanmaydi. Maxfiy narsa ham solmang: sahifa kodida ko‘rinadi.
:::

::: api useCookie<T>(nom, { maxAge, sameSite, secure, httpOnly, default })
Cookie’ni oddiy `ref` kabi o‘qish va yozish. Cookie har so‘rov bilan serverga borgani uchun qiymat **serverda ham** ma’lum bo‘ladi.

```ts
const theme = useCookie<'light' | 'dark'>('theme', {
  default: () => 'light',
  maxAge: 60 * 60 * 24 * 365,
  sameSite: 'lax',
})
theme.value = 'dark'

const locale = useCookie('i18n_locale')            // SSR’da ham o‘qiladi — hydration farqi yo‘q
```

**Qachon:** sahifa serverda tayyorlanayotganda ham kerak sozlamalar: til, mavzu. `localStorage` serverda yo‘q, shuning uchun u bilan sahifa miltillaydi, cookie bilan — yo‘q.

**Tipik xato:** kirish tokenini `useCookie` bilan brauzerdan yozish: bunday cookie `HttpOnly` bo‘la olmaydi va begona skript uni o‘qiydi. Sessiya cookie’sini faqat server qo‘ysin.
:::

| Nima kerak | Nima ishlatiladi |
|---|---|
| Kichik umumiy qiymat: kim kirgan, til | `useState(key, init)` |
| Ko‘p ma’lumot va uni o‘zgartiradigan amallar | Pinia (`@pinia/nuxt`) |
| Serverda ham, brauzerda ham o‘qiladigan sozlama | `useCookie(name, opts)` |
| Kelgan so‘rovning headerlari | `useRequestHeaders`, `useRequestEvent` |

::: sec Sahifa ichiga yozilgan ma’lumotni hamma ko‘radi
`useState`, Pinia va `useFetch` dagi qiymatlar HTML ichidagi `__NUXT_DATA__` ga yoziladi. Uni “Sahifa kodini ko‘rish” bilan istalgan odam o‘qiydi. Token, parol, boshqa odamlarning ma’lumoti u yerga tushmasin. API javobidan `pick` yoki `transform` bilan faqat kerakli maydonlarni oling.
:::

## Server qatlami: Nitro

**Nima bu.** Nitro — Nuxt ichidagi server. `server/api/` ga fayl qo‘shsangiz, shu nomli API manzili paydo bo‘ladi. Fayl nomidagi `.get`, `.post`, `.delete` — qaysi HTTP metodiga javob berishi.

| Fayl | Natija |
|---|---|
| `server/api/x.get.ts` | `GET /api/x` |
| `server/api/x/[id].delete.ts` | `DELETE /api/x/:id` |
| `server/api/x/index.post.ts` | `POST /api/x` |
| `server/routes/sitemap.xml.ts` | `/sitemap.xml` — oldida `/api` yo‘q |
| `server/middleware/log.ts` | Har so‘rovdan oldin ishlaydi, hech narsa qaytarmasa, so‘rov davom etadi |
| `server/plugins/*.ts` | Server ishga tushganda bir marta: bazaga ulanish |
| `server/utils/*.ts` | Server kodida `import` siz ishlaydigan funksiyalar |

::: api export default defineEventHandler(async (event) => javob)
Bitta API manziliga javob beradigan funksiya. `event` — kelgan so‘rov: manzil, cookie, body. Qaytargan obyektingiz JSON bo‘lib ketadi, xato uchun `throw createError(...)`.

```ts [server/api/tasks/index.get.ts]
import { z } from 'zod'
const Query = z.object({ projectId: z.string(), status: z.enum(['todo', 'in_progress', 'done']).optional() })

export default defineEventHandler(async event => {
  const session = await requireUserSession(event)               // 1) kim? — kirmagan bo‘lsa 401
  const query = await getValidatedQuery(event, Query.parse)      // 2) kiruvchi ma’lumot — noto‘g‘ri bo‘lsa 400
  await assertProjectMember(session.user.id, query.projectId)    // 3) ruxsat bormi? — 403
  return taskRepo.list(query)                                    // 4) faqat kerakli maydonlar (DTO)
})
```

::: izoh
Loyiha vazifalarini qaytaradi. Tartib muhim: kim → nima so‘radi → ruxsati bormi → javob.
`z.object({ projectId: z.string(),…` :: So‘rovda nima bo‘lishi kerak: `projectId` majburiy, `status` ixtiyoriy va faqat shu uch qiymatdan biri.
`await requireUserSession(event)` :: Kim so‘rayapti. Kirmagan bo‘lsa, 401 qaytadi va qolgani bajarilmaydi.
`await getValidatedQuery(event, Query.parse)` :: So‘rovni tekshiradi, noto‘g‘ri bo‘lsa — 400.
`await assertProjectMember(…` :: Shu odam bu loyiha a’zosimi. Bo‘lmasa — 403.
`return taskRepo.list(query)` :: Bazadan ro‘yxatni olib, JSON qilib qaytaradi.
:::

**Qachon:** sayt uchun API, tashqi xizmatlar yuboradigan xabarlar (webhook), sitemap.

**Tipik xato:** “buni faqat bizning sahifa chaqiradi” deb himoyasiz qoldirish. `server/api` dagi har manzilni internetdan istalgan odam chaqira oladi. Har birida: kim → ma’lumot to‘g‘rimi → ruxsati bormi.
:::

::: api getValidatedQuery(event, s.parse) · readValidatedBody(event, s.parse) · getRouterParam(event, 'id')
So‘rovdan ma’lumot olish: `getValidatedQuery` — manzildagi `?…` dan, `readValidatedBody` — so‘rov tanasidan, `getRouterParam` — yo‘lning o‘zidan. `Validated` li turlari sxema bilan tekshiradi va xato bo‘lsa, o‘zi 400 qaytaradi.

```ts [server/api/tasks/[id].patch.ts]
import { UpdateTaskSchema } from '#shared/schemas/task'

export default defineEventHandler(async event => {
  const { user } = await requireUserSession(event)
  const id = getRouterParam(event, 'id')!                              // [id] fayl nomidan
  const body = await readValidatedBody(event, UpdateTaskSchema.parse)  // faqat ruxsat etilgan maydonlar
  const task = await taskRepo.find(id)
  if (!task) throw createError({ statusCode: 404, statusMessage: 'Vazifa topilmadi' })
  await assertProjectMember(user.id, task.projectId)
  if (task.version !== body.version) throw createError({ statusCode: 409, statusMessage: 'Versiya eskirgan' })
  return taskRepo.update(id, body)
})
```

::: izoh
`getRouterParam(event, 'id')!` :: Manzildagi `[id]` qismi: `/api/tasks/t1` da — `t1`.
`readValidatedBody(event, UpdateTaskSchema.parse)` :: Sxemada yo‘q maydonlar olib tashlanadi, foydalanuvchi `role` kabi ortiqcha narsa yubora olmaydi.
`if (!task) throw createError({ statusCode: 404…` :: Bunday vazifa bo‘lmasa — 404.
`if (task.version !== body.version)` :: Siz tahrirlayotganda boshqa odam o‘zgartirib ulgurgan. Uning ishini o‘chirib yubormaslik uchun 409 qaytadi.
:::

**Qachon:** har server funksiyasida, tekshiruvsiz `getQuery` va `readBody` o‘rniga.

**Tipik xato:** `readBody` natijasini to‘g‘ridan-to‘g‘ri bazaga yozish. Foydalanuvchi so‘rovga `role: 'admin'` qo‘shib yuborsa, u ham yoziladi. Bu hujum **mass assignment** deyiladi. Sxema faqat ruxsat etilgan maydonlarni o‘tkazadi.
:::

::: api throw createError({ statusCode, statusMessage, data })
HTTP xatosini yaratadi: status kodi va izohi. Serverda — javob shu status bilan qaytadi. Sahifada — Nuxt xato sahifasini ko‘rsatadi (brauzerda ham to‘liq xato sahifasi chiqishi uchun `fatal: true`).

```ts
throw createError({ statusCode: 404, statusMessage: 'Vazifa topilmadi' })
throw createError({ statusCode: 422, statusMessage: 'Validatsiya xatosi', data: { errors: { title: 'Bu nom band' } } })

// sahifada: topilmasa to‘liq ekranli xato sahifasi
if (!task.value) throw createError({ statusCode: 404, statusMessage: 'Vazifa topilmadi', fatal: true })
```

Brauzerda bu ma’lumot `$fetch` xatosidagi `e.data` da bo‘ladi: forma maydonlari yonida ko‘rsatish uchun.

**Tipik xato:** xatoga ichki tafsilotlarni (SQL matni, fayl yo‘llari) qo‘yish: ularni foydalanuvchi ham, hujumchi ham ko‘radi. 500 da umumiy gap yozing, tafsilotni serverdagi jurnalga.
:::

::: api getCookie · setCookie(event, nom, qiymat, opts) · deleteCookie · setHeader · setResponseStatus
Server javobini boshqarish: cookie o‘qish, qo‘yish, o‘chirish; header va status kodini belgilash.

```ts
setCookie(event, 'last_project', projectId, { httpOnly: true, secure: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 30 })
const last = getCookie(event, 'last_project')
deleteCookie(event, 'last_project')

setResponseStatus(event, 201)
setHeader(event, 'cache-control', 'private, no-store')
```

**Qachon:** `HttpOnly` cookie qo‘yish (buni faqat server qila oladi), “yaratildi” uchun 201 qaytarish.
:::

::: api requireUserSession(event) · useUserSession() ¦ nuxt-auth-utils
**Sessiya** — “bu odam kirgan” degan yozuv. `nuxt-auth-utils` uni shifrlab, `HttpOnly` cookie’da saqlaydi. Serverda: `requireUserSession` — kirmagan bo‘lsa 401, `setUserSession` — kiritish, `clearUserSession` — chiqarish. Brauzerda: `useUserSession()` — kim kirgani.

```ts [server/api/auth/login.post.ts]
export default defineEventHandler(async event => {
  const { email, password } = await readValidatedBody(event, LoginSchema.parse)
  const user = await verifyCredentials(email, password)          // xato bo‘lsa 401 — qaysi maydon xatoligini aytmang
  await setUserSession(event, {
    user: { id: user.id, name: user.name, role: user.role },      // brauzerga ko‘rinadi — faqat ommaviy ma’lumot
    secure: { accessToken: user.backendToken },                    // faqat serverda
  })
  return { ok: true }
})
```

```ts
const { loggedIn, user, clear } = useUserSession()          // komponentda
async function logout() { await clear(); await navigateTo('/login') }
```

**Qachon:** saytga kirish, jumladan Google va GitHub orqali. Nuxt 4.6 da o‘zining `useSession` funksiyasi ham bor (`nuxt/server`).

**Tipik xato:** cookie’ni shifrlaydigan `NUXT_SESSION_PASSWORD` (kamida 32 belgi) ni repo’ga yozish. Yana biri — `user` ichiga maxfiy narsa qo‘yish: u brauzerda ko‘rinadi.
:::

::: api defineCachedEventHandler(handler, { maxAge, swr, getKey })
Javobni serverda ma’lum vaqt saqlab turadi. Keyingi so‘rovlar bazaga bormaydi, tayyor javobni oladi.

```ts [server/api/public/stats.get.ts]
export default defineCachedEventHandler(async () => {
  return await statsRepo.publicSummary()                    // og‘ir so‘rov
}, { maxAge: 60 * 10, swr: true, name: 'public-stats' })
```

**Qachon:** hammaga bir xil va tayyorlanishi og‘ir javob: umumiy statistika, katalog.

**Tipik xato:** har kimga har xil bo‘ladigan javobni saqlash: birinchi odamning ma’lumoti qolganlarga ham beriladi.
:::

::: rare
`useStorage()` (Nitro KV: Redis, fayl, xotira), `defineTask` (rejali vazifalar), WebSocket handler’lari (`defineWebSocketHandler`), `sendStream`, `server/plugins` dagi hook’lar, `event.waitUntil`. [Nitro documentation](https://nitro.build/)
:::

### BFF: Nuxt server alohida backend oldida

Loyihamizda asosiy server — NestJS. Nuxt server esa **BFF** (Backend for Frontend): brauzer bilan NestJS orasida turadi. Brauzer faqat Nuxt bilan gaplashadi, NestJS’ga kirish tokeni esa serverda qoladi va brauzerga chiqmaydi.

::: sim bff | Token qayerda turishiga qarab, begona skript nimani o‘g‘irlay oladi.
:::

```ts [server/api/[...path].ts]
export default defineEventHandler(async event => {
  const session = await requireUserSession(event)
  const { apiBase } = useRuntimeConfig(event)                         // maxfiy, faqat server
  const path = getRouterParam(event, 'path')
  return proxyRequest(event, `${apiBase}/${path}`, {
    headers: { authorization: `Bearer ${session.secure?.accessToken}` },
  })
})
```

::: izoh Bu fayl nima qiladi
`/api/` dan keyin nima yozilgan bo‘lsa, shu so‘rovni NestJS’ga o‘tkazadi va tokenni o‘zi qo‘shadi.
`const session = await requireUserSession(event)` :: Kirmagan odamning so‘rovi NestJS’ga yetib bormaydi.
`const { apiBase } = useRuntimeConfig(event)` :: NestJS manzili. Faqat serverda ma’lum.
`getRouterParam(event, 'path')` :: `/api/tasks/t1` da — `tasks/t1`.
`headers: { authorization:…` :: Token shu yerda qo‘shiladi. Brauzer uni ko‘rmaydi.
:::

## Middleware, plaginlar va konfiguratsiya

::: api defineNuxtRouteMiddleware((to, from) => …)
Sahifa ochilishidan oldin ishlaydigan tekshiruv, Vue Router’dagi guard’ning o‘zi (5-bob), faqat serverda ham ishlaydi. `navigateTo(...)` qaytarsa — boshqa sahifaga yo‘naltiradi, `abortNavigation()` — to‘xtatadi, hech narsa qaytarmasa — sahifa ochiladi.

```ts [app/middleware/auth.ts]
export default defineNuxtRouteMiddleware(to => {
  const { loggedIn } = useUserSession()
  if (!loggedIn.value) return navigateTo({ path: '/login', query: { next: to.fullPath } })
})
```

| Qayerda yozilgan | Qaysi sahifada ishlaydi |
|---|---|
| `middleware/auth.ts` | `definePageMeta({ middleware: ['auth'] })` yozilgan sahifalarda |
| `middleware/analytics.global.ts` | Hamma sahifada (`.global`) |
| `definePageMeta({ middleware: [(to) => …] })` | Faqat shu sahifada |

**Tipik xato:** buni himoya deb hisoblash. U faqat sahifani ochmaydi, `server/api` dagi manzillar esa ochiq qoladi. Yana biri — `navigateTo` oldida `return` ni unutish.
:::

::: api defineNuxtPlugin((nuxtApp) => { return { provide: { … } } })
**Plagin** — dastur ishga tushganda bir marta bajariladigan kod: tashqi kutubxonani ulash, umumiy so‘rov funksiyasi, xatolarni yig‘ish. `provide` qilingan narsani istalgan joyda `useNuxtApp().$nom` bilan olasiz. Fayl nomidagi `.client` yoki `.server` — faqat o‘sha tomonda ishlasin.

```ts [app/plugins/api.ts]
export default defineNuxtPlugin(() => {
  const api = $fetch.create({
    baseURL: '/api',
    onResponseError({ response }) {
      if (response.status === 401) navigateTo('/login')
    },
  })
  return { provide: { api } }               // useNuxtApp().$api
})
```

```ts [app/plugins/sentry.client.ts]
export default defineNuxtPlugin(nuxtApp => {
  nuxtApp.hook('vue:error', err => report(err))       // faqat brauzerda
})
```

**Qachon:** umumiy HTTP klient, xatolarni kuzatish xizmati, Vue plaginlarini ulash.

**Tipik xato:** plaginda uzoq ishni `await` qilish: saytning har ochilishi shuni kutadi. Ko‘pincha oddiy composable yetadi.
:::

::: api useRuntimeConfig() · runtimeConfig: { maxfiy, public: { … } }
Muhitga qarab o‘zgaradigan sozlamalar: API manzili, kalitlar. To‘g‘ridan-to‘g‘ri `runtimeConfig` ichiga yozilgani **faqat serverda** ko‘rinadi, `public` ichidagisi — brauzerda ham, ya’ni hammaga. Haqiqiy qiymatlar serverdagi `NUXT_` bilan boshlanadigan o‘zgaruvchilardan olinadi.

```ts [nuxt.config.ts]
export default defineNuxtConfig({
  runtimeConfig: {
    apiBase: 'http://localhost:3001',       // faqat server — NUXT_API_BASE bilan almashtiriladi
    session: { password: '' },              // NUXT_SESSION_PASSWORD
    public: { appName: 'PM SaaS', sentryDsn: '' },   // brauzerga ham chiqadi — NUXT_PUBLIC_SENTRY_DSN
  },
})
```

```ts
const config = useRuntimeConfig()
config.public.appName                        // hamma joyda
config.apiBase                               // faqat serverda; brauzerda — undefined
// server handler’da: useRuntimeConfig(event)
```

| Qayerda | Qachon o‘qiladi | Maxfiy narsa mumkinmi | Misol |
|---|---|---|---|
| `runtimeConfig` | Dastur ishlaganda, faqat serverda | ✓ | API kaliti, baza manzili |
| `runtimeConfig.public` | Dastur ishlaganda, brauzerda ham | ✗ | Sayt nomi, Sentry manzili |
| `app.config.ts` (`useAppConfig()`) | Loyiha yig‘ilganda, hamma joyda | ✗ | Mavzu ranglari |
| `.env` | Ishlab chiqishda | ✓ (repo’ga qo‘shilmaydi) | `NUXT_*` qiymatlar |

**Tipik xato:** maxfiy kalitni `public` ga qo‘yish: u har sahifaning HTML’ida ketadi. Yana biri — o‘zgaruvchi nomida xato (`NUXT_APIBASE`): qiymat almashmaydi va serverda sinov manzili qolib ketadi. Nuxt 4.7 bunday sozlamalarni sxema bilan tekshira oladi.
:::

## SEO va meta

::: api useSeoMeta({ title, description, ogTitle, ogImage, robots }) · useHead({ … })
Sahifaning ko‘rinmaydigan ma’lumotlari: brauzer tabidagi sarlavha, Google’dagi izoh, Telegram’ga tashlanganda chiqadigan rasm. `useSeoMeta` — shular uchun, nomlarida xato qilsangiz TypeScript aytadi. `useHead` — `<head>` dagi qolgan hamma narsa.

```ts
useSeoMeta({
  title: () => `${project.value?.name} — vazifalar`,
  description: 'Loyiha vazifalari va jamoa progressi',
  ogTitle: () => project.value?.name,
  ogImage: '/og/project.png',
  twitterCard: 'summary_large_image',
})
useHead({ htmlAttrs: { lang: 'uz' }, link: [{ rel: 'canonical', href: canonicalUrl }] })

useSeoMeta({ robots: 'noindex, nofollow' })            // login ortidagi sahifalar
```

**Qachon:** hamma ko‘radigan sahifalarda: bosh sahifa, blog, ochiq profil.

**Tipik xato:** qiymatni to‘g‘ridan-to‘g‘ri berish: `title: project.value?.name`. Ma’lumot kelgandan keyin yangilanmaydi, funksiya qilib yozing: `() => …`. Foydalanuvchi matnini `script` ichiga qo‘yish esa begona kodni ishga tushiradi.
:::

::: tip SEO kerak bo‘lmagan joy
Faqat kirgan odamlar ko‘radigan sahifalarga `robots: 'noindex'` qo‘ying: Google ularni ko‘rsatmaydi. Sarlavha va izohlarga ortiqcha vaqt sarflamang.
:::

## Xatolar

::: api app/error.vue · showError(err) · clearError({ redirect })
`error.vue` — xato bo‘lganda butun sayt o‘rnida chiqadigan sahifa: 404, 500. `showError` — uni koddan ko‘rsatish, `clearError` — xatoni yopib, boshqa sahifaga o‘tkazish.

```vue [app/error.vue]
<script setup lang="ts">
import type { NuxtError } from '#app'
const props = defineProps<{ error: NuxtError }>()
const handle = () => clearError({ redirect: '/' })
</script>
<template>
  <main>
    <h1>{{ error.statusCode === 404 ? 'Sahifa topilmadi' : 'Xatolik yuz berdi' }}</h1>
    <button @click="handle">Bosh sahifa</button>
  </main>
</template>
```

**Tipik xato:** foydalanuvchiga `error.stack` yoki `error.message` ni ko‘rsatish: ichki tuzilish oshkor bo‘ladi.
:::

::: api <NuxtErrorBoundary @error="fn"> · #error="{ error, clearError }"
Sahifaning bir bo‘lagidagi xatoni shu bo‘lak ichida ushlab qoladi: grafik chizilmasa, faqat o‘rnida xabar chiqadi, sahifaning qolgani ishlayveradi.

```vue
<NuxtErrorBoundary @error="report">
  <BurndownChart />
  <template #error="{ error, clearError }">
    <p>Grafik yuklanmadi</p>
    <button @click="clearError">Qayta urinish</button>
  </template>
</NuxtErrorBoundary>
```

**Qachon:** grafiklar, begona vidjetlar — ishlamasa ham sahifa ochilishi kerak bo‘lgan bo‘laklar.
:::

## Modullar ekotizimi

**Modul** — Nuxt’ga bitta qator bilan qo‘shiladigan tayyor imkoniyat: `nuxt.config.ts` dagi `modules` ro‘yxatiga yoziladi.

| Modul | Nima beradi |
|---|---|
| `@nuxt/ui` | Tayyor tugma, forma, jadval, qorong‘i rejim (Tailwind v4) |
| `@pinia/nuxt` | Pinia, serverda ham xavfsiz ishlaydi |
| `@vueuse/nuxt` | VueUse funksiyalari `import` siz |
| `@nuxt/image` | `<NuxtImg>`: rasmni kerakli o‘lcham va yengil formatda beradi |
| `@nuxt/fonts` | Shriftlarni o‘zi yuklab, tez ko‘rinadigan qiladi (v1 — barqaror) |
| `@nuxt/content` | Markdown fayllardan sahifalar |
| `@nuxtjs/i18n` | Bir necha til, har tilga alohida manzil |
| `nuxt-auth-utils` | Saytga kirish, shifrlangan sessiya, Google va GitHub |
| `nuxt-security` | Himoya headerlari, so‘rovlar sonini cheklash |
| `@nuxt/eslint` | Kod qoidalarini tekshirish |
| `@nuxt/test-utils` | Nuxt kodini test qilish |
| `@nuxtjs/seo` | Sitemap, robots, ulashish rasmlari |

## Layer’lar va deploy

**Layer** — asosiy loyihaga qo‘shiladigan kichik Nuxt loyihasi: o‘z sahifalari, komponentlari va API’si bor. `layers/` papkasidagilar o‘zi ulanadi. Katta loyihani mavzular bo‘yicha bo‘lish uchun: `layers/tasks`, `layers/billing` (8-bob).

| Buyruq | Natija | Qachon |
|---|---|---|
| `nuxt build` | `.output/` papkasi, `node .output/server/index.mjs` bilan ishga tushadi | Serverda ishlaydigan sayt |
| `nuxt generate` | `.output/public/` — tayyor fayllar, server kerak emas | Blog, hujjatlar |
| `NITRO_PRESET=vercel nuxt build` | Tanlangan bulut platformasiga mos natija | Vercel, Netlify, Cloudflare |

```dockerfile [Dockerfile]
FROM node:26-alpine AS build
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN corepack enable && pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM node:26-alpine
WORKDIR /app
COPY --from=build /app/.output ./.output
ENV NODE_ENV=production PORT=3000
USER node
CMD ["node", ".output/server/index.mjs"]
```

::: izoh Bu Dockerfile nima qiladi
Ikki bosqich: birinchisida sayt yig‘iladi, ikkinchisiga faqat tayyor natija olinadi. Shunda image kichik chiqadi.
`COPY package.json pnpm-lock.yaml ./` :: Avval faqat paketlar ro‘yxati ko‘chiriladi. U o‘zgarmasa, keyingi safar paketlar qayta yuklanmaydi.
`pnpm install --frozen-lockfile` :: Paketlarni lock fayldagi aynan shu versiyalarda o‘rnatadi.
`COPY --from=build /app/.output ./.output` :: Birinchi bosqichdan faqat tayyor sayt olinadi, manba kod va `node_modules` qolib ketadi.
`USER node` :: Dastur `root` emas, oddiy foydalanuvchi nomidan ishlaydi — buzib kirilsa, zarar kamroq.
:::

## Performance

Sahifa sekin ochilsa, sababi ko‘pincha uchta: serverdan ortiqcha ma’lumot ketyapti, brauzerga ko‘p kod yuklanyapti yoki rasm og‘ir. Jadvalda har birining yechimi bor.

| Muammo | Nima qilish kerak |
|---|---|
| HTML juda katta | Javobdan faqat kerakli maydonlarni olish: `pick`, `transform`, `serialize: false` (4.6) |
| Bosh sahifa ko‘p JavaScript yuklaydi | Og‘ir komponentlarga `Lazy` qo‘shish |
| Katta rasm sekin chiqadi | `<NuxtImg>`: `format`, `sizes`, `preload` |
| Bir xil sahifa har so‘rovda qayta tayyorlanadi | `routeRules` da `prerender` yoki `swr` |
| Sahifalar orasida o‘tish sekin | `<NuxtLink>` oldindan yuklaydi; `lazy` va skeleton |
| Server javobi kech boshlanadi | Bo‘lib-bo‘lib yuborish (SSR streaming, 4.5 da sinov holatida), javoblarni saqlash |

## Tipik xatolar

| Kodda nima bor | Nima ko‘rinadi | Qanday yozish kerak |
|---|---|---|
| `setup` ichida `$fetch` | So‘rov ikki marta ketadi | `useFetch` |
| Fayl boshida `ref` | Foydalanuvchilar ma’lumoti aralashadi | `useState` yoki Pinia |
| `setup` da `window` yoki `localStorage` | Serverda `window is not defined` | `onMounted`, `import.meta.client`, `<ClientOnly>` |
| Maxfiy kalit `runtimeConfig.public` da | Kalitni hamma ko‘radi | `public` dan tashqariga olib, server faylida ishlatish |
| Bitta kalit, har xil sozlama | Boshqa ro‘yxat ko‘rinib qoladi | Har so‘rovga o‘z kaliti |
| Tekshiruv faqat middleware’da | Sahifa yopiq, API ochiq | Har server funksiyasida `requireUserSession` va ruxsat |
| Shaxsiy sahifaga `swr` yoki `isr` | Birovning sahifasi ko‘rinadi | Faqat hammaga bir xil sahifani saqlash |
| API javobi to‘liq uzatilgan | Sahifa og‘ir, ortiqcha ma’lumot oshkor | `pick` yoki `transform` |

## Xavfsizlik: Nuxt’ga xos hujumlar va himoya

::: sec Nuxt loyihasidagi xavfli joylar
1. **`server/api` hammaga ochiq.** Har faylni internetdan chaqirish mumkin. Har birida: kim → ma’lumot to‘g‘rimi → ruxsati bormi. Middleware faqat sahifalarni yopadi.
2. **Maxfiy ma’lumot brauzerga chiqishi:** `runtimeConfig.public`, nomi `NUXT_PUBLIC_` yoki `VITE_` bilan boshlanadigan o‘zgaruvchilar, sahifa ichidagi ma’lumot, ochiq qolgan source map.
3. **Foydalanuvchilar ma’lumoti aralashishi:** fayl boshidagi o‘zgaruvchi va saqlangan shaxsiy sahifalar.
4. **SSRF** — foydalanuvchi bergan manzilga serveringiz so‘rov yuborishi. Hujumchi shu yo‘l bilan ichki tarmoqqa kiradi (`169.254.169.254`, `localhost:5432`). Faqat ruxsat berilgan domenlar ro‘yxati bo‘lsin.
5. **Begona saytga yo‘naltirish:** `navigateTo(userInput, { external: true })` — faqat tekshirilgan manzil bilan.
6. **Ishlab chiqish vositalari:** DevTools va `nuxt dev --host` ochiq tarmoqda ishlamasin.
7. **Eski versiya:** 2026-yilda Nuxt’da bir necha jiddiy zaiflik topildi, yangilab turish shart.
:::

**2026-yilda topilgan zaifliklar.** Versiyangiz oxirgi ustundagidan eski bo‘lsa, yangilang:

| Oy | Nima mumkin edi | Turi | Tuzatilgan versiya |
|---|---|---|---|
| May | Island sahifalar orqali middleware tekshiruvini chetlab o‘tish (CVE-2026-47200) | Ruxsatsiz kirish | 4.4.6 / 3.21.6 |
| May | Island orqali saqlangan sahifaga begona kod qo‘shish (CVE-2026-46342) | XSS | 4.4.6 / 3.21.6 |
| May | `navigateTo(…, { external: true })` orqali kod ishga tushirish (CVE-2026-45669) | XSS | 4.4.6 / 3.21.6 |
| May | Ishlab chiqish serverida manba kodini ko‘rish (CVE-2026-45670) | Ma’lumot sizishi | 4.4.6 / 3.21.6 |
| Iyul | Island orqali **serverda** kod bajarish (GHSA-9473-5f9j-94wq) | Eng xavflisi, RCE | 4.5.1 / 3.21.10 |
| Iyul | Saqlangan sahifa ma’lumoti boshqa odamga ochilishi (4.4.0+) | Ma’lumot sizishi | 4.5.1 |
| Iyul | `routeRules` dagi ruxsatni chetlab o‘tish | Ruxsatsiz kirish | 4.5.1 / 3.21.10 |
| Iyul | Nuxt DevTools’da kod bajarish (faqat ishlab chiqishda) | RCE | `@nuxt/devtools` 3.3.1 |
| Noyabr | To‘rtta zaiflik, biri `_payload.json` va route qoidalari haqida | Turli | 4.7.0 |

::: rule Uch qoida
1) Ruxsatni ma’lumot beradigan har server funksiyasi o‘zi tekshirsin, middleware yoki `routeRules` ga ishonmang. 2) Shaxsiy sahifalarni CDN’da saqlamang. 3) `npx nuxt upgrade --dedupe` bilan muntazam yangilang va GitHub’dagi xavfsizlik xabarlariga obuna bo‘ling.
:::

## Yangi: Nuxt 4.5 – 4.7

::: new Nuxt 4.7 — 2026-yil 23-noyabr (4.7.1 — 30-noyabr)
Serverning yangi avlodi — Nitro v3 (sinov holatida), sahifa funksiyalarini AI agentlarga ochish — **WebMCP** (`experimental.webmcp`), serverdagi xatoni bitta bo‘lak ichida ushlash (`experimental.ssrErrorBoundary`), `runtimeConfig` ni sxema bilan tekshirish, `builder: 'rsbuild'` va to‘rtta xavfsizlik tuzatishi.
:::

| Versiya | Sana | Asosiy yangiliklar |
|---|---|---|
| 4.5 | 2026-yil iyul | Vite 8; sahifani bo‘lib-bo‘lib yuborish (sinov); xatolarga doimiy kodlar (`NUXT_E1001`); `useLayout()`; `useFetch` da `enabled` |
| 4.6 | 2026-yil oktyabr | O‘z sessiyasi: `useSession` (`nuxt/server`); `runtimeConfig.appSecret`; `$fetch` tiplari (sinov); Vue Vapor’ni sinash; `serialize: false` |
| 4.7 | 2026-yil noyabr | Nitro v3, WebMCP, serverda xatoni ajratish, sozlamalarni tekshirish |
| Nuxt 3 | 2026-yil 31-iyul | Yangilanishlar to‘xtadi; oxirgisi 3.21.11 |
| Nuxt 5 | sanasi aytilmagan | Nitro v3 asosida; `future.compatibilityVersion: 5` bilan oldindan sinash mumkin |

## Mashqlar

:::: ex oson | Rendering rejimini tanlang
Har sahifa uchun `routeRules` yozing:

- **a)** `/` — marketing landing
- **b)** `/pricing` — haftada bir o‘zgaradi
- **c)** `/blog/**` — kuniga bir necha maqola
- **d)** `/app/**` — login ortidagi ilova, SEO kerak emas
- **e)** `/p/:slug` — ommaviy loyiha sahifasi, tez-tez yangilanadi
::: ans
```ts
routeRules: {
  '/': { prerender: true },
  '/pricing': { prerender: true },
  '/blog/**': { swr: 600 },
  '/app/**': { ssr: false },
  '/p/**': { swr: 60 },
}
```
(d) uchun SSR ham mumkin (tezroq birinchi ko‘rinish), lekin CSR server yukini kamaytiradi. (e) shaxsiy ma’lumot bo‘lmasagina keshlanadi.
:::
::::

:::: ex o‘rta | Ikki marta so‘rov
Network panelida `/api/tasks` sahifa yuklanganda ikki marta chaqirilmoqda: bir marta server, bir marta brauzer. Kod: `const tasks = ref<Task[]>([]); tasks.value = await $fetch('/api/tasks')`. Sababi va tuzatishi?
::: ans
`$fetch` natijasi payload’ga tushmaydi — hydration’da `setup` qayta ishlaganda yana so‘rov ketadi. Tuzatish: `const { data: tasks } = await useFetch('/api/tasks', { default: () => [] })`. Server natijasi `__NUXT_DATA__` ga yoziladi va brauzer uni qayta ishlatadi.
:::
::::

:::: ex qiyin | Holat aralashuvi
Production’da foydalanuvchilar vaqti-vaqti bilan boshqa birovning ismini ko‘rmoqda, dev’da esa muammo yo‘q. `composables/useAuth.ts` da: `const user = ref(null); export function useAuth() { return { user, setUser: (u) => (user.value = u) } }`. Nega faqat production’da va qanday tuzatiladi?
::: ans
Modul darajasidagi `ref` Node jarayonida bitta — server barcha so‘rovlarga xizmat qilgani uchun bir so‘rovda yozilgan foydalanuvchi boshqa so‘rovning render’ida ko‘rinadi (cross-request state pollution). Dev’da odatda bitta foydalanuvchi bo‘lgani uchun sezilmaydi. Tuzatish: `const user = useState<User | null>('auth:user', () => null)` yoki Pinia store; har ikkisi so‘rov kontekstiga bog‘langan.
:::
::::

:::: ex oson | runtimeConfig
Qaysi qiymat qayerga yoziladi:

- **a)** NestJS API manzili (ichki tarmoq)
- **b)** Stripe public key
- **c)** sessiya shifrlash paroli
- **d)** Sentry DSN
- **e)** OpenAI API kaliti
::: ans
Serverda (ildiz `runtimeConfig`): (a), (c), (e). `runtimeConfig.public`: (b), (d) — ular ommaviy bo‘lishi uchun mo‘ljallangan. Qiymatlar `.env`/deploy muhitidan `NUXT_*` o‘zgaruvchilari orqali beriladi, repo’ga yozilmaydi.
:::
::::

:::: ex o‘rta | Xavfsiz server handler
`DELETE /api/tasks/:id` handler’ini yozing: sessiya tekshiruvi, id formati, vazifa mavjudligi, foydalanuvchi loyiha a’zosi va kamida `admin` roli, muvaffaqiyatda `204`.
::: ans
```ts [server/api/tasks/[id].delete.ts]
const Params = z.object({ id: z.string().regex(/^t_\w+$/) })
export default defineEventHandler(async event => {
  const { user } = await requireUserSession(event)
  const { id } = await getValidatedRouterParams(event, Params.parse)
  const task = await taskRepo.find(id)
  if (!task) throw createError({ statusCode: 404, statusMessage: 'Topilmadi' })
  const role = await memberRole(user.id, task.projectId)
  if (role !== 'admin' && role !== 'owner') throw createError({ statusCode: 403, statusMessage: 'Ruxsat yo‘q' })
  await taskRepo.remove(id)
  setResponseStatus(event, 204)
  return null
})
```
:::
::::

:::: ex o‘rta | Hydration mismatch
Konsolda “Hydration text content mismatch” chiqdi. Komponentda: `<span>{{ new Date().toLocaleTimeString('uz-UZ') }}</span>`. Ikki sababni va ikki yechimni ayting.
::: ans
Sabablar: server va brauzer turli vaqtda render qiladi; server vaqt zonasi (UTC) brauzerniki (Asia/Tashkent) bilan farq qiladi. Yechimlar: 1) `<ClientOnly>` bilan faqat brauzerda ko‘rsatish (fallback bilan); 2) vaqtni serverda hisoblab `useState`/payload orqali uzatish va zonani aniq berish (`timeZone: 'Asia/Tashkent'`); jonli soat kerak bo‘lsa — `onMounted` dan keyin yangilanadigan `useNow`.
:::
::::

:::: ex o‘rta | `useAsyncData` bilan parallel
Loyiha sahifasi uchun loyiha, a’zolar va statistika kerak; ular mustaqil. SSR’da bitta kalit bilan parallel yuklang, `projectId` o‘zgarsa qayta yuklansin.
::: ans
Bobdagi `useAsyncData(\`dashboard:${id}\`, () => Promise.all([...]), { watch: [projectId] })` misoli. Diqqat: kalitda `projectId` qatnashsin (aks holda turli loyihalar keshi aralashadi) va kalit reaktiv bo‘lishi uchun getter ishlating: `useAsyncData(() => \`dashboard:${projectId.value}\`, …)`.
:::
::::

:::: ex qiyin | BFF tanlovi
Capstone’da ikki variant bor: (A) brauzer NestJS’ga to‘g‘ridan-to‘g‘ri murojaat qiladi, access token `localStorage` da; (B) Nuxt server BFF, sessiya `HttpOnly` cookie’da, token serverda. Ikkalasini xavfsizlik, CORS, SSR va murakkablik bo‘yicha solishtiring va tanlang.
::: ans
(A): CORS sozlash kerak, token XSS’da o‘g‘irlanadi, SSR paytida foydalanuvchi nomidan so‘rov uchun tokenni serverga yetkazish qiyin; oddiyroq. (B): bitta origin — CORS yo‘q, token JS uchun ko‘rinmaydi, SSR’da sessiya mavjud, keshlash va ma’lumotni qisqartirish Nuxt’da; lekin qo‘shimcha qatlam va latency. Capstone uchun (B) — xavfsizlik va SSR yutug‘i murakkablikdan ustun. Qaror ADR’da yoziladi.
:::
::::

:::: ex oson | Fayldan route’ga
Quyidagi fayllar qanday URL beradi? `pages/index.vue`, `pages/projects/[id].vue`, `pages/projects/[id]/settings.vue` (va `[id].vue` ichida `<NuxtPage />` bor), `pages/[...slug].vue`, `server/api/tasks/[id].get.ts`.
::: ans
`/`; `/projects/:id`; `/projects/:id/settings` — `[id].vue` ning bolasi sifatida ichida render bo‘ladi; qolgan barcha mos kelmagan yo‘llar (masalan, 404 sahifa); `GET /api/tasks/:id`.
:::
::::

:::: ex qiyin | Payload’ni kichraytiring
Sahifa `useFetch('/api/projects/p_1/tasks')` bilan 500 ta vazifani to‘liq (har birida tavsif, izohlar soni, tarix) yuklaydi; HTML 1,8 MB. Ro‘yxatda faqat `id`, `title`, `status`, `priority` ko‘rsatiladi. Uchta yaxshilashni yozing.
::: ans
1) `pick: ['data']` yoki `transform: r => r.data.map(({ id, title, status, priority }) => ({ id, title, status, priority }))` — payload faqat kerakli maydonlar. 2) Server endpointida `fields` yoki alohida “ro‘yxat” DTO — keraksiz ma’lumot umuman kelmasin. 3) Pagination yoki virtual scroll; kerak bo‘lsa `serialize: false` (ma’lumot payload’ga yozilmaydi, brauzer o‘zi yuklaydi). Bonus: maxfiy maydonlar ham sahifa manbasidan yo‘qoladi.
:::
::::

:::: ex o‘rta | SSRF’ni toping
`server/api/preview.get.ts` havola uchun sarlavha va rasmni oladi: `return $fetch(getQuery(event).url as string)`. Xavfni tushuntiring va himoyani yozing.
::: ans
Hujumchi `?url=http://169.254.169.254/latest/meta-data/` yoki `http://localhost:5432` beradi — server ichki tarmoqqa so‘rov yuborib, javobni qaytaradi (SSRF). Himoya: autentifikatsiya; faqat `https:`; domen allowlist’i yoki DNS orqali IP’ni tekshirib xususiy diapazonlarni (`10.*`, `172.16–31.*`, `192.168.*`, `127.*`, `169.254.*`) rad etish; yo‘naltirishlarni o‘chirish; timeout va javob hajmi limiti; faqat kerakli maydonlarni qaytarish.
:::
::::

:::: ex o‘rta | Yangilash siyosati
Loyihangiz Nuxt 4.4.2 da. Iyul advisory’sida cross-user payload disclosure (4.4.0+) bor va siz autentifikatsiyali sahifalarni CDN’da keshlaysiz. Qanday harakatlar ketma-ketligini bajarasiz?
::: ans
1) `npx nuxt upgrade --dedupe` bilan kamida 4.5.1 ga (yaxshisi oxirgi 4.7.x) yangilash, lockfile commit. 2) Testlar va deploy. 3) CDN keshini tozalash — tuzatishdan oldin yaratilgan payload’lar keshda qolgan bo‘lishi mumkin. 4) Autentifikatsiyali route’lardan `swr/isr` ni olib tashlash yoki `private, no-store`. 5) Advisory’larga obuna va Renovate/Dependabot sozlash. 6) Qisqa post-mortem: nega shaxsiy sahifa keshlangan edi.
:::
::::

:::: ex o‘rta | `useCookie` yoki `localStorage`
Foydalanuvchi tanlagan til (`uz`/`ru`/`en`) sahifa yangilanganda saqlanishi va **server render qilgan HTML ham shu tilda** bo‘lishi kerak. Qaysi vositani tanlaysiz va nega? Kodni yozing.
::: ans
`useCookie` — cookie har so‘rov bilan serverga boradi, shuning uchun SSR birinchi HTML’ni to‘g‘ri tilda chiqaradi; `localStorage` serverda yo‘q — server standart tilda chizadi, brauzer keyin almashtiradi (miltillash va hydration farqi).
```ts
export const useLocale = () => {
  const cookie = useCookie<'uz' | 'ru' | 'en'>('locale', { default: () => 'uz', maxAge: 31_536_000, sameSite: 'lax' })
  return cookie
}
const locale = useLocale()
locale.value = 'ru'          // cookie yangilanadi; keyingi SSR so‘rovi ruscha
```
Til — maxfiy emas, shuning uchun JS o‘qiy oladigan cookie mos. `@nuxtjs/i18n` modulida bu tayyor (`detectBrowserLanguage.useCookie`).
:::
::::

:::: ex qiyin | Xavfsiz PATCH handler
Vazifani o‘zgartiradigan `PATCH /api/tasks/:id` manzilining kodini yozing. Tartib bilan tekshiring:

- tizimga kirmagan — 401;
- yuborilgan ma’lumot sxemaga mos emas yoki begona maydon bor — 400;
- vazifa yo‘q yoki foydalanuvchi loyiha a’zosi emas — 404;
- roli `viewer` (faqat ko‘ruvchi) — 403;
- `version` eskirgan, ya’ni orada kimdir o‘zgartirgan — 409;
- aks holda vazifa yangilanadi, `version` bittaga oshadi. Javobda ichki maydonlar bo‘lmasin.
::: ans
```ts [server/api/tasks/[id].patch.ts]
const Body = z.strictObject({
  title: z.string().trim().min(1).max(200).optional(),
  status: z.enum(['todo', 'in_progress', 'done']).optional(),
  version: z.number().int(),
})

export default defineEventHandler(async event => {
  const { user } = await requireUserSession(event)
  const { version, ...changes } = await readValidatedBody(event, Body.parse)

  const task = await taskRepo.find(getRouterParam(event, 'id')!)
  const role = task && await projectRepo.memberRole(task.projectId, user.id)
  if (!task || !role) throw createError({ statusCode: 404, statusMessage: 'Vazifa topilmadi' })
  if (role === 'viewer') throw createError({ statusCode: 403 })
  if (task.version !== version) throw createError({ statusCode: 409 })

  const { internalNote, ...saved } = await taskRepo.save({ ...task, ...changes, version: version + 1 })
  return saved
})
```
Tartib muhim: avval kim ekani, keyin tana shakli, so‘ng resurs va a’zolik, oxirida rol va versiya. Begona vazifa uchun ham 404: 403 qaytarsangiz, uning borligini aytib qo‘yasiz.

`strictObject` begona maydonni rad etadi. U bo‘lmasa, `{ "projectId": "…" }` yuborib vazifani boshqa loyihaga ko‘chirib olish mumkin (mass assignment).
:::
::::

::: q
1. SSR va hydration qanday ishlaydi; payload nima uchun kerak?
   = **SSR** — server komponentlarni bajarib tayyor HTML qaytaradi: kontent JavaScript yuklanmasdan ko‘rinadi. **Hydration** — brauzerda o‘sha komponentlar qayta ishga tushib, mavjud DOM’ga hodisalarni ulaydi; ikki tomonda natija farq qilsa, hydration xatosi chiqadi. **Payload** — serverda yuklangan ma’lumotning HTML ichidagi nusxasi: usiz brauzer hamma so‘rovni qayta yuborar edi. [To‘rt usulni solishtiring](#lab-nuxt-render)
2. `$fetch`, `useFetch` va `useAsyncData` qachon ishlatiladi? `useFetch` ning qaysi opsiyalari eng ko‘p kerak?
   = `$fetch` — hodisada (tugma, forma) va server kodida. `useFetch` — sahifa ochilishida URL bo‘yicha ma’lumot: serverda yuklab, payload orqali brauzerga uzatadi. `useAsyncData` — shuning umumiy shakli: istalgan async funksiya yoki bir nechta so‘rov. Eng ko‘p kerak bo‘ladigan opsiyalar: `query` (ref’ning o‘zi bilan, `.value` siz), `key`, `lazy`, `default`, `pick` yoki `transform`, `immediate`, `server`.
3. `navigateTo` ni middleware’da ishlatganda nimaga e’tibor berish kerak?
   = Uni **`return`** qilish shart: `return navigateTo('/login')` — aks holda middleware davom etib, sahifa baribir ochiladi. Aylanib qolmaslik uchun `/login` ning o‘zini istisno qiling. Tashqi manzil uchun `{ external: true }` kerak; foydalanuvchidan kelgan `redirect` parametrini esa faqat o‘z yo‘llaringizga cheklang, aks holda open redirect bo‘ladi.
4. `routeRules` bilan qaysi sahifalarni keshlash mumkin va qaysilarini mumkin emas?
   = Mumkin: hamma uchun **bir xil** sahifalar — landing (`prerender`), blog va katalog (`swr`, `isr`). Mumkin emas: shaxsiy ma’lumotli sahifalar — kabinet, savat, `/app/**`: bir foydalanuvchining tayyor HTML’i keshga tushib, boshqasiga beriladi. Ularga keshsiz SSR yoki `ssr: false`.
5. Cross-request state pollution qanday paydo bo‘ladi va `useState` uni qanday hal qiladi?
   = Modul darajasida `const user = ref(null)` yozilsa, u serverda **bitta** bo‘ladi: Node jarayoni hamma so‘rovga shu bitta moduldan xizmat qiladi va Alining ma’lumoti Valining sahifasiga tushadi. `useState('user', () => null)` holatni har so‘rovning o‘z kontekstida saqlaydi va payload orqali brauzerga uzatadi; Pinia ham shunday ishlaydi.
6. `useCookie` va `localStorage` SSR nuqtai nazaridan qanday farq qiladi?
   = Cookie har so‘rov bilan serverga boradi, shuning uchun `useCookie` qiymati SSR paytida ham ma’lum — mavzu yoki til miltillamaydi. `localStorage` serverda yo‘q: natijada hydration farqi yoki miltillash. Lekin cookie kichik (4 KB atrofida) va har so‘rovga yuk qo‘shadi; `HttpOnly` sessiya cookie’sini esa brauzer kodi `useCookie` bilan ham o‘qiy olmaydi.
7. Server handler’da qaysi to‘rt qadam har doim bo‘lishi kerak?
   = 1. **Kim?** — sessiya: `requireUserSession` (yo‘q bo‘lsa 401).
   2. **Kiruvchi ma’lumot** — sxema bilan tekshirish: `getValidatedQuery` / `readValidatedBody` (400).
   3. **Ruxsat bormi?** — shu foydalanuvchi aynan shu resursga kira oladimi (403).
   4. **Javob** — faqat kerakli maydonlar.

   `server/api` dagi har fayl internetdan to‘g‘ridan-to‘g‘ri chaqiriladi, “uni faqat bizning sahifa chaqiradi” degan himoya yo‘q.
8. `runtimeConfig` va `runtimeConfig.public` farqi nima?
   = `runtimeConfig` dagi qiymat faqat serverda ko‘rinadi: baza paroli, API kaliti; muhitda `NUXT_…` o‘zgaruvchisi bilan beriladi. `runtimeConfig.public` brauzerga ham yuboriladi va uni har kim o‘qiy oladi: API manzili, analytics ID. Sirni `public` ga qo‘yish — uni e’lon qilish bilan barobar.
9. Nega route middleware API’ni himoya qilmaydi?
   = Route middleware sahifalar orasidagi navigatsiyada ishlaydi. `/api/*` ga `curl` yoki `fetch` bilan to‘g‘ridan-to‘g‘ri murojaat qilinganda u umuman ishga tushmaydi. Ruxsat har server handler’ning o‘zida tekshiriladi, middleware esa faqat qulay yo‘naltirish.
10. BFF patterni qanday muammolarni hal qiladi?
   = Token brauzerga chiqmaydi: sessiya `HttpOnly` cookie’da, backend tokenini Nuxt server o‘zi qo‘shadi. Brauzer bitta domen bilan gaplashgani uchun CORS kerak emas. Bir nechta backend so‘rovini bitta javobga yig‘ish va faqat kerakli maydonlarni qoldirish mumkin. Narxi — yana bitta server qatlami va biroz kechikish.
:::

::: src
- [Nuxt documentation](https://nuxt.com/docs)
- [Nuxt: Data fetching](https://nuxt.com/docs/getting-started/data-fetching)
- [Nuxt: Rendering modes](https://nuxt.com/docs/guide/concepts/rendering)
- [Nuxt: State management](https://nuxt.com/docs/getting-started/state-management)
- [Nuxt: Server directory](https://nuxt.com/docs/guide/directory-structure/server)
- [Nuxt 4.5 release](https://nuxt.com/blog/v4-5)
- [Nuxt 4.6.0 release notes](https://newreleases.io/project/npm/nuxt/release/4.6.0)
- [Nuxt releases (GitHub)](https://github.com/nuxt/nuxt/releases)
- [Netlify: Nuxt security vulnerabilities (2026-05)](https://www.netlify.com/changelog/2026-05-19-nuxt-security-vulnerabilities/)
- [Vercel: Nuxt July 2026 security advisory](https://vercel.com/changelog/nuxt-july-2026-security-advisory)
- [nuxt-auth-utils](https://github.com/atinux/nuxt-auth-utils)
:::
