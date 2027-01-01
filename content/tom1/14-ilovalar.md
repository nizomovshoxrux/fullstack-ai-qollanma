---
num: 14
title: Ilovalar: lug‘at, cheat sheet’lar va capstone ro‘yxati
short: Ilovalar
en: Appendix
zone: blue
zonename: Ma’lumotnoma
roadmap: doimiy foydalanish uchun
time: ma’lumotnoma
versions: holat — 2026-yil dekabr
lead: Bu bobni boshidan oxirigacha o‘qimaysiz, kerak bo‘lganda qaytasiz: atamalar lug‘ati, eng ko‘p ishlatiladigan funksiyalar jadvallari va loyihangiz uchun tekshiruv ro‘yxati. Har atama yonida u batafsil tushuntirilgan bob raqami bor.
---

::: oddiy hujjat / Jadval / tez topasiz | laptop / Kod / yozasiz | qulf / Tekshiruv / topshirasiz
Oshpazning devorida o‘lchovlar jadvali osilgan: bir stakan un necha gramm. U buni biladi, lekin adashmaslik uchun qaraydi. Bu sahifalar ham shunday: eng kerakli funksiyalar va loyihani topshirishdan oldingi ro‘yxat.
- Kerakli funksiyani bir daqiqada topasiz
- Loyihangizni ro‘yxat bo‘yicha tekshirasiz
- Tushunarsiz so‘zning bobiga o‘tasiz
:::

## A. Atamalar lug‘ati

| Atama | Inglizcha | Ma’nosi | Bob |
|---|---|---|---|
| ADR | Architecture Decision Record | Muhim qaror, uning sababi va oqibati yozilgan qisqa fayl. “Nega bunday qilinganmiz?” degan savolga javob | 8 |
| Auto-import | Auto-import | Komponent va funksiyalarni `import` yozmasdan ishlatish. Nuxt ularni papkalardan o‘zi topadi | 6 |
| Aylanuvchi tabindex | Roving tabindex | Tugmalar guruhiga Tab bilan bir marta kiriladi, ichida strelkalar bilan yuriladi | 12 |
| Baseline | Baseline | Imkoniyat hamma asosiy brauzerlarda ishlaydi degan belgi | 13 |
| BFF | Backend for Frontend | Brauzer bilan asosiy server orasidagi kichik server. Tokenni o‘zida saqlaydi, brauzerga bermaydi | 6, 8 |
| Bundler | Bundler | Ko‘p fayldan iborat kodni brauzer uchun bir nechta yengil faylga yig‘adigan asbob | 7 |
| Closure | Closure | Funksiya o‘zi yaratilgan joydagi o‘zgaruvchilarni eslab qolishi va keyin ham ishlata olishi | 2 |
| Code splitting | Code splitting | Sayt kodini bo‘laklarga ajratish: har sahifa faqat o‘ziga kerakli bo‘lakni yuklaydi | 7 |
| Composable | Composable | `use` bilan boshlanadigan Vue funksiyasi. Ma’lumot va u bilan ishlaydigan kodni bir necha komponentda ishlatish uchun | 4 |
| Computed | Computed property | Boshqa ma’lumotdan hisoblanadigan qiymat. Asosi o‘zgarsa, o‘zi qayta hisoblanadi | 4 |
| Core Web Vitals | Core Web Vitals | Google sayt qulayligini baholaydigan uch o‘lchov: qancha tez ko‘rinadi (LCP), bosilganda qancha tez javob beradi (INP), elementlar sakraydimi (CLS) | 1 |
| CORS | Cross-Origin Resource Sharing | Bir saytdagi kod boshqa saytdan ma’lumot o‘qishi uchun server beradigan ruxsat | 1 |
| CSP | Content Security Policy | Sahifada qaysi manzildagi skript va rasmlar ishlashi mumkinligini aytadigan header. Begona kodni to‘xtatadi | 9 |
| CSR | Client-Side Rendering | Server bo‘sh sahifa beradi, uni brauzerdagi JavaScript to‘ldiradi | 6, 8 |
| CSRF | Cross-Site Request Forgery | Begona sayt sizning cookie’ngizdan foydalanib, sizning nomingizdan so‘rov yuborishi | 9 |
| Debounce / Throttle | Debounce / Throttle | Debounce — harakat to‘xtaguncha kutib, bir marta bajarish. Throttle — belgilangan vaqtda bir martadan ko‘p bajarmaslik | 2, 5 |
| Dizayn tizimi | Design system | Ranglar, komponentlar va ularni ishlatish qoidalari bitta joyda yig‘ilgani | 12 |
| Dizayn token | Design token | Dizayn qiymatiga qo‘yilgan nom: `#2261dd` o‘rniga `action.bg` | 12 |
| DTCG | Design Tokens Community Group | Dizayn tokenlari yoziladigan umumiy JSON formati | 12 |
| DTO | Data Transfer Object | Server javobida ketadigan obyekt: bazadagi hamma maydon emas, faqat keraklilari | 8, 9 |
| E2E test | End-to-end test | Haqiqiy brauzerni ochib, saytni foydalanuvchi kabi boshidan oxirigacha tekshirish | 10 |
| Easing | Easing curve | Animatsiya tezligi qanday o‘zgarishi: tez boshlanib sekin to‘xtashi yoki aksincha | 12 |
| ESM | ECMAScript Modules | Kodni fayllarga bo‘lib, `import` va `export` bilan ulash usuli | 2, 7 |
| Event loop | Event loop | JavaScript ishlarni navbat bilan bajarishi: hozirgi kod tugagach, navbatdagisini oladi | 2 |
| Flaky test | Flaky test | Kod o‘zgarmasa ham goh o‘tib, goh yiqiladigan test | 10 |
| FSD | Feature-Sliced Design | Papkalarni qavatlarga bo‘lish qoidasi: yuqoridagi pastdagini ishlatadi, aksincha emas | 8 |
| Headless kutubxona | Headless UI | Komponentning ishlashi (fokus, klaviatura) tayyor, ko‘rinishini o‘zingiz yozadigan kutubxona | 12 |
| HMR | Hot Module Replacement | Kodni saqlaganingizda faqat o‘zgargan bo‘lak almashishi, sahifa to‘liq yangilanmasligi | 7 |
| Hook | Hook (React) | React’da `use` bilan boshlanadigan funksiya: `useState`, `useEffect`. Faqat komponent boshida chaqiriladi | 11 |
| HttpOnly | HttpOnly | Cookie belgisi: sahifadagi JavaScript uni o‘qiy olmaydi, demak begona skript o‘g‘irlay olmaydi | 1, 9 |
| Hydration | Hydration | Serverdan kelgan tayyor sahifaga JavaScript ulanib, tugmalar ishlay boshlashi | 6 |
| IDOR | Insecure Direct Object Reference | Manzildagi `id` ni almashtirib, birovning ma’lumotini ochish. Server ruxsatni tekshirmagani uchun mumkin bo‘ladi | 8, 9 |
| Islands | Islands architecture | Sahifaning ko‘p qismi oddiy HTML, faqat ayrim bo‘laklari JavaScript bilan ishlaydi | 6, 8 |
| ISR / SWR | Incremental Static Regeneration / Stale-While-Revalidate | Saqlangan sahifani darhol berish va orqa fonda yangisini tayyorlash | 6, 8 |
| Kontrast nisbati | Contrast ratio | Matn va fon yorqinligining farqi. Oddiy matn uchun kamida 4,5 : 1 | 12 |
| Layer | Nuxt Layer | Asosiy Nuxt loyihasiga ulanadigan kichik loyiha: o‘z sahifalari va komponentlari bilan | 6, 8 |
| Lockfile | Lockfile | O‘rnatilgan hamma paketning aniq versiyalari yozilgan fayl. Hamma kompyuterda bir xil versiya bo‘lishi uchun | 7 |
| Microtask | Microtask | Tugagan Promise’dan keyingi kod turadigan navbat. U taymerlardan oldin bajariladi | 2 |
| Middleware | Middleware | Sahifa ochilishidan yoki so‘rov bajarilishidan oldin ishlaydigan funksiya | 5, 6 |
| Mock | Mock | Testda haqiqiy funksiya yoki server o‘rniga qo‘yiladigan soxtasi | 10 |
| Monorepo | Monorepo | Bir necha loyiha va umumiy paketlar bitta repo’da turishi | 8 |
| MSW | Mock Service Worker | So‘rovni yo‘lda ushlab, server o‘rniga soxta javob beradigan kutubxona | 10 |
| Narrowing | Type narrowing | Shart orqali tipni aniqlashtirish: `if (typeof x === 'string')` ichida `x` — matn | 3 |
| Nitro | Nitro | Nuxt ichidagi server: `server/` papkasidagi kod shunda ishlaydi | 6 |
| Nonce | Nonce | Har so‘rovda yangi bo‘ladigan tasodifiy belgi. CSP faqat shu belgisi bor skriptlarni ishlatadi | 9 |
| OIDC (trusted publishing) | OpenID Connect | Paketni CI’dan doimiy tokensiz chiqarish: o‘g‘irlanadigan token qolmaydi | 7, 9 |
| OKLCH | OKLCH | Rangni yozish usuli: birinchi son — ko‘z sezadigan yorqinlik, keyin to‘yinganlik va rang turi | 12 |
| Optimistic update | Optimistic update | Server javobini kutmasdan natijani ekranda ko‘rsatish, xato bo‘lsa — orqaga qaytarish | 8 |
| Payload | Nuxt payload | Serverda olingan ma’lumot, sahifa bilan birga brauzerga boradi. Uni hamma ko‘ra oladi | 6, 9 |
| PKCE | Proof Key for Code Exchange | Google kabi xizmat orqali kirishda ruxsat kodini boshqa odam ishlata olmasligi uchun qo‘shimcha tekshiruv | 9 |
| Prerender / SSG | Static Site Generation | Sahifa HTML’i loyiha yig‘ilganda bir marta tayyorlanadi va hammaga o‘sha beriladi | 6, 8 |
| Promise | Promise | Hali tayyor bo‘lmagan natija: kutilyapti, tayyor yoki xato | 2 |
| Props | Props | Tashqi komponent ichkisiga beradigan ma’lumot. Ichkisi uni o‘qiydi, o‘zgartirmaydi | 4 |
| Prototype | Prototype | Obyekt o‘zida yo‘q xossa va metodni qidiradigan boshqa obyekt | 2 |
| Provenance | Provenance | Paket qaysi repo’dan va qayerda yig‘ilganini tasdiqlaydigan belgi. Zararsizligini bildirmaydi | 7, 9 |
| Proxy | Proxy (JS) | Obyekt atrofidagi o‘ram: o‘qilganini va o‘zgarganini sezadi. Vue reaktivligi shunga qurilgan | 2, 4 |
| Reactivity | Reactivity | Ma’lumot o‘zgarsa, undan foydalangan joylar o‘zi yangilanishi | 4 |
| RSC | React Server Components | Faqat serverda ishlaydigan React komponentlari. Brauzerga kodi emas, tayyor natijasi boradi | 11 |
| SameSite | SameSite | Cookie belgisi: boshqa saytdan kelgan so‘rovga cookie qo‘shilsinmi yoki yo‘q | 1, 9 |
| Sanitization | Sanitization | HTML matndan xavfli teg va atributlarni olib tashlash | 9 |
| SBOM | Software Bill of Materials | Loyihada ishlatilgan hamma paketlar va versiyalar ro‘yxati | 9 |
| Scoped style | Scoped CSS | Faqat o‘z komponentiga ta’sir qiladigan uslub | 7 |
| Semantik token | Semantic token | Rangni emas, vazifasini bildiradigan nom: `action.bg` — tugma foni | 12 |
| Semver | Semantic Versioning | Versiya raqami qoidasi: katta o‘zgarish, yangi imkoniyat, tuzatish — `3.5.48` | 7 |
| Server Action | Server Action | Next.js’da formadan to‘g‘ridan-to‘g‘ri chaqiriladigan server funksiyasi | 11 |
| Slot | Slot | Komponent ichida qoldirilgan bo‘sh joy, uni ishlatgan odam to‘ldiradi | 4 |
| SPA | Single Page Application | Bir marta yuklanib, keyin sahifalar orasida qayta yuklanmasdan o‘tadigan sayt | 8 |
| SRI | Subresource Integrity | Begona saytdan olingan faylning o‘zgartirilmaganini tekshirish: `integrity` atributi | 9 |
| SSR | Server-Side Rendering | Sahifa HTML’i har so‘rovda serverda tayyorlanishi | 6 |
| SSRF | Server-Side Request Forgery | Serveringizni aldab, uning ichki tarmog‘iga so‘rov yubortirish | 9 |
| Supply chain attack | Supply chain attack | Sizga emas, siz ishlatadigan paketga zararli kod qo‘shish orqali hujum | 7, 9 |
| Tree-shaking | Tree-shaking | Yig‘ish paytida hech kim ishlatmagan kodni tashlab yuborish | 7 |
| Trusted Types | Trusted Types | Brauzer qoidasi: `innerHTML` kabi joylarga faqat tekshiruvdan o‘tgan qiymat yoziladi | 9 |
| Type guard | Type guard | Qiymat qaysi tipda ekanini tekshiradigan funksiya: `x is Task` | 3 |
| Vapor Mode | Vapor Mode | Vue 3.6 dagi tezroq ishlash usuli: sahifa tavsifini tuzmasdan, to‘g‘ridan-to‘g‘ri o‘zgartiradi | 4, 13 |
| Variant | Variant | Komponentning oldindan kelishilgan ko‘rinishi: asosiy, shaffof, xavfli tugma | 12 |
| Virtual DOM | Virtual DOM | Sahifaning JavaScript’dagi tavsifi. Yangi va eski tavsif solishtirilib, faqat farqi sahifaga yoziladi | 4 |
| Vizual regressiya | Visual regression | Komponent suratini oldingisi bilan solishtirib, kutilmagan o‘zgarishni topadigan test | 12 |
| XSS | Cross-Site Scripting | Saytingizga begona JavaScript kiritib, uni boshqa odamning brauzerida ishga tushirish | 4, 9 |
| Zod | Zod | Ma’lumot qanday bo‘lishi kerakligini yozib, kelgan ma’lumotni shunga tekshiradigan kutubxona | 3 |

## B. Cheat sheet’lar

Yozilishi esdan chiqqanda tez topish uchun. Batafsili — tegishli bobda.

### JavaScript: eng ko‘p ishlatiladigan API’lar

| Nima kerak | Kod |
|---|---|
| Har elementni o‘zgartirish, saralab olish, yig‘ish | `arr.map(f)`, `arr.filter(f)`, `arr.reduce((acc, x) => …, init)` |
| Topish | `find`, `findIndex`, `findLast`, `some`, `every`, `includes` |
| Aslini buzmasdan o‘zgartirish | `toSorted(cmp)`, `toReversed()`, `toSpliced(i, n)`, `with(i, v)` |
| Guruhlash | `Object.groupBy(tasks, t => t.status)`, `Map.groupBy` |
| Ichma-ich massivni bitta qilish | `flat()`, `flatMap(f)` |
| Obyektning kalit va qiymatlari, nusxasi | `Object.entries/fromEntries/keys`, `{ ...a, b: 1 }`, `structuredClone(obj)` |
| Bo‘lmasligi mumkin bo‘lgan qiymat | `a?.b?.c`, `x ?? 'default'`, `x \|\|= 1`, `x ??= []` |
| Bir necha so‘rovni birga kutish | `await Promise.all([...])`, `allSettled`, `any`, `race` |
| So‘rovni bekor qilish | `const c = new AbortController(); fetch(url, { signal: c.signal }); c.abort()` |
| Uzoq kutmaslik | `AbortSignal.timeout(5000)` |
| Sanani chiqarish | `new Intl.DateTimeFormat('uz', { dateStyle: 'medium' }).format(d)` |
| Son va pulni chiqarish | `new Intl.NumberFormat('uz-UZ', { style: 'currency', currency: 'UZS' })` |

### TypeScript

| Nima kerak | Yozilishi |
|---|---|
| Hamma maydon ixtiyoriy / majburiy | `Partial<T>`, `Required<T>` |
| Faqat ayrim maydonlar / ayrimlaridan tashqari | `Pick<T, 'id' \| 'title'>`, `Omit<T, 'id'>` |
| Kalit va qiymatlar ro‘yxati | `Record<TaskStatus, string>` |
| Funksiyaning natijasi va kirishlari tipi | `ReturnType<typeof f>`, `Parameters<typeof f>`, `Awaited<P>` |
| `null` ni olib tashlash | `NonNullable<T>` |
| Qiymatlarning o‘zini tip qilish | `const STATUSES = ['todo', 'done'] as const` |
| Mosligini tekshirish, aniq tipini saqlab | `const cfg = { … } satisfies Config` |
| Tipni tekshiradigan funksiya | `function isTask(x: unknown): x is Task { … }` |
| Zod sxemasidan tip olish | `type Task = z.infer<typeof TaskSchema>` |

### Vue

| Nima kerak | API |
|---|---|
| O‘zgaradigan ma’lumot | `ref()`, `reactive()`, `shallowRef()`, `readonly()` |
| Hisoblanadigan qiymat / o‘zgarganda ish bajarish | `computed()`, `watch(src, cb, { immediate, deep, once })`, `watchEffect()` |
| Paydo bo‘lganda, yangilanganda, olib tashlanganda | `onMounted`, `onUpdated`, `onUnmounted`, `onBeforeUnmount` |
| Komponent kirish va chiqishlari | `defineProps`, `defineEmits`, `defineModel`, `defineSlots`, `defineExpose`, `withDefaults` |
| Uzoqdagi komponentga berish, elementni olish | `provide(key, val)`, `inject(key, fallback)`, `useTemplateRef('el')`, `useId()` |
| Yordamchilar | `toRef`, `toRefs`, `toValue`, `unref`, `nextTick`, `markRaw` |
| Shablondagi direktivalar | `v-if/else-if/else`, `v-show`, `v-for` + `:key`, `v-model`, `v-bind` (`:`), `v-on` (`@`), `v-slot` (`#`), `v-html` (ehtiyot!), `v-once`, `v-memo` |
| Maxsus komponentlar | `<Teleport>`, `<KeepAlive>`, `<Suspense>`, `<Transition>`, `<component :is>` |

### Nuxt

| Nima kerak | API |
|---|---|
| Ma’lumot yuklash | `useFetch(url, { key, query, pick, transform, lazy, server })`, `useAsyncData(key, fn)`, `$fetch`, `useRequestFetch()` |
| Umumiy ma’lumot | `useState(key, init)`, Pinia (`@pinia/nuxt`) |
| Sahifalar | `useRoute()`, `useRouter()`, `navigateTo()`, `definePageMeta({ middleware, layout })` |
| Google va ulashish uchun ma’lumot | `useSeoMeta({ title, description, ogImage })`, `useHead()` |
| Sozlamalar | `useRuntimeConfig()`, `useAppConfig()` |
| Xatolar | `createError()`, `showError()`, `clearError()`, `<NuxtErrorBoundary>` |
| Cookie va kirish | `useCookie()`, `useUserSession()` (nuxt-auth-utils), `useSession()` (4.6 dan) |
| Server funksiyasi | `defineEventHandler`, `readValidatedBody`, `getValidatedQuery`, `getRouterParam`, `setResponseStatus` |
| Papkalar | `app/pages`, `app/layouts`, `app/components`, `app/composables`, `app/middleware`, `app/plugins`, `server/api`, `server/middleware`, `shared/` |
| Buyruqlar | `nuxt dev`, `nuxt build`, `nuxt generate`, `nuxt preview`, `nuxt typecheck`, `nuxt upgrade --dedupe`, `nuxt info` |

### Vue Router va Pinia

| Nima kerak | Kod |
|---|---|
| Boshqa sahifaga o‘tish | `router.push({ name: 'task', params: { id } })`, `router.replace()`, `router.back()` |
| Filtrni manzilga yozish | `router.replace({ query: { ...route.query, status: 'done' } })` |
| Kirmaganlarni to‘xtatish | `router.beforeEach((to) => { if (!auth && to.meta.auth) return { name: 'login' } })` |
| Umumiy ma’lumot joyi (store) | `defineStore('tasks', () => { const items = ref([]); const done = computed(…); function add() {…}; return { items, done, add } })` |
| Store’dan yangilanib turadigan qiymat olish | `const { items } = storeToRefs(store)` |

### Test va sifat

| Nima kerak | Buyruq yoki funksiya |
|---|---|
| Testlarni ishga tushirish | `vitest`, `vitest run`, `vitest run --coverage`, `vitest -p nuxt` |
| Soxta funksiya va vaqt | `vi.fn()`, `vi.spyOn(obj, 'm')`, `vi.mock('mod')`, `vi.useFakeTimers()`, `vi.advanceTimersByTime(ms)` |
| Komponentni ochish va bosish | `mount(C, { props })`, `await trigger('click')`, `emitted('x')`, `mountSuspended(C, { route })` |
| Brauzerda tekshirish | `npx playwright test`, `--ui`, `--debug`, `codegen <url>`, `show-trace trace.zip` |
| Kod va tiplarni tekshirish | `eslint .`, `nuxt typecheck` / `vue-tsc --noEmit` |

### Xavfsizlik

| Nima kerak | Qiymati |
|---|---|
| Sessiya cookie’si | `__Host-session=…; Path=/; Secure; HttpOnly; SameSite=Lax` |
| CSP asosi | `script-src 'nonce-…' 'strict-dynamic'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'` |
| Boshqa himoya headerlari | `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` |
| Shaxsiy javobni saqlamaslik | `Cache-Control: private, no-store` |
| Zararli paketdan himoya (pnpm) | `minimumReleaseAge`, `allowBuilds`, `blockExoticSubdeps`, `trustPolicy: no-downgrade` |
| Tekshirish | `pnpm audit --prod`, securityheaders.com, Mozilla Observatory |

### Paket menejer

| Vazifa | pnpm | npm |
|---|---|---|
| O‘rnatish (CI) | `pnpm install --frozen-lockfile` | `npm ci` |
| Qo‘shish | `pnpm add x` / `-D` | `npm i x` / `-D` |
| Eskirganlar | `pnpm outdated` | `npm outdated` |
| Nega o‘rnatilgan | `pnpm why x` | `npm explain x` |
| Bir martalik buyruq | `pnpm dlx x` | `npx x` |
| Workspace’dagi paket | `pnpm --filter web dev` | `npm run dev -w web` |

## C. Capstone: frontend qismi uchun tekshiruv ro‘yxati

**Capstone** — o‘rganganlaringizni birlashtiradigan yakuniy loyiha (bizda TaskFlow). Har qatorni bajarib, belgilab boring:

| Nima bo‘lishi kerak | Bob | ✓ |
|---|---|---|
| Nuxt 4, pnpm, TypeScript `strict`, ESLint; tiplar CI’da tekshiriladi | 3, 6, 7 | ☐ |
| Bosh sahifa oldindan tayyorlanadi, `/app/**` — SSR yoki CSR; sababi ADR’da yozilgan | 6, 8 | ☐ |
| Kod imkoniyatlar bo‘yicha papkalarda, ular bir-birining ichki fayllarini ishlatmaydi | 8 | ☐ |
| `shared/` da Zod sxemalar; server javobi ham tekshiriladi | 3, 8 | ☐ |
| So‘rovlar alohida faylda, xatolar bir xil ko‘rinishda | 6, 8 | ☐ |
| Serverdan kelgan ma’lumot — `useAsyncData` yoki Pinia Colada; umumiysi — Pinia; filtr — manzilda | 5 | ☐ |
| Doskada karta darhol ko‘chadi, xato yoki 409 bo‘lsa — qaytadi | 8 | ☐ |
| Formalar Zod bilan tekshiriladi, xato maydon yonida chiqadi, har maydonning yozuvi bor | 5 | ☐ |
| Token brauzerda emas, sessiya `__Host-` cookie’da; har server funksiyasi ruxsatni tekshiradi | 6, 9 | ☐ |
| Himoya headerlari va CSP; kirish urinishlari cheklangan; CSRF tekshiriladi | 9 | ☐ |
| Ranglarga nom qo‘yilgan, qorong‘i rejim bor, kontrast 4,5 : 1, fokus ko‘rinadi | 12 | ☐ |
| Lock fayl bor, `minimumReleaseAge` sozlangan, o‘rnatish skriptlari o‘chiq, Renovate yoqilgan | 7, 9 | ☐ |
| Testlar: funksiyalar, asosiy komponentlar, brauzerda kamida 5 ta yo‘l, zararli matn testi | 10 | ☐ |
| Tezlik: LCP 2,5 soniyadan, INP 200 ms dan kam; og‘ir komponentlar keyin yuklanadi | 1, 6 | ☐ |
| Ochiq sahifalarda sarlavha, izoh, rasm; `robots.txt` va sitemap | 6 | ☐ |
| Docker’da ishlaydi, xatolar va CSP xabarlari yig‘iladi | 6, 9 | ☐ |

## D. Keyingi tomlar

Bu tom frontend qismini yakunlaydi. Keyingilari ham shu tartibda: nima, nega, qachon, xavfsizlik va mashqlar.

| Tom | Nimalar bor |
|---|---|
| **2-tom — Backend** | Server yozish: Node.js, NestJS, REST va GraphQL, kirish va ruxsatlar, server xavfsizligi |
| **3-tom — Ma’lumotlar va infratuzilma** | PostgreSQL, Redis, navbatlar, Docker, CI/CD, kuzatuv |
| **4-tom — AI Engineering** | Til modellarini dasturga ulash, prompt yozish, RAG, agentlar va MCP, AI xavfsizligi |
