---
num: 8
title: Frontend arxitekturasi: qaysi loyihaga qaysi tuzilma
short: Arxitektura
en: Frontend architecture and decisions
zone: navy
zonename: Muhandislik
roadmap: 3-hafta · System Design haftalari · capstone
time: 6–8 soat
versions: Nuxt 4.7 · Vue 3.5 · pnpm workspaces
lead: Arxitektura — keyin o‘zgartirish qiyin bo‘lgan qarorlar: sahifa qayerda tayyorlanadi, fayllar qanday papkalarga bo‘linadi, ma’lumot qanday yo‘ldan o‘tadi, ruxsat qayerda tekshiriladi. Bobda har qarorning variantlari, narxi va qaysi loyihaga qaysi biri mosligi ko‘rsatiladi. Server arxitekturasi 2-tomda.
---

::: oddiy hujjat / Talab / nima kerak | konveyer / Tuzilma / qayerda nima turadi | laptop / Loyiha / oson o‘sadi
Kichik kvartirada buyumlar istalgan joyda tursa ham topasiz. Omborda esa javonlarning raqami bo‘lmasa, bitta qutini topishga yarim kun ketadi. Loyiha ham shunday o‘sadi. Arxitektura — qaysi narsa qayerda turishini va keyin nimani o‘zgartirish oson bo‘lishini oldindan kelishish.
- Loyihangizga mos tuzilmani tanlaysiz
- Papkalarni kim kelsa ham tushunadigan qilasiz
- Qarorlaringizni sababi bilan yozib qo‘yasiz
:::

## Arxitektura qaysi savollarga javob beradi

Uy qurishda devorni bo‘yash oson, poydevorni ko‘chirish qiyin. Kodda ham shunday: tugma rangi bir daqiqada o‘zgaradi, papkalar tuzilishi esa haftalab. Shuning uchun quyidagi savollarga boshida javob beriladi:

| Savol | Variantlar | Noto‘g‘ri tanlansa |
|---|---|---|
| Sahifa qayerda tayyorlanadi? | Brauzerda (CSR), serverda (SSR), oldindan (SSG, ISR) | Google topmaydi, sekin ochiladi yoki server bekorga ishlaydi |
| Fayllar qanday bo‘linadi? | Turi bo‘yicha, imkoniyat bo‘yicha, FSD, Nuxt layer | Bitta o‘zgarish uchun o‘nlab papkaga kirasiz |
| Ma’lumot qanday olinadi? | Komponentda, composable’da, alohida API modulida, BFF orqali | Bir xil kod ko‘p joyda, tokenlar brauzerda |
| Holat qayerda saqlanadi? | Komponentda, manzilda, saqlangan server javobida, store’da | Eskirgan ma’lumot (5-bob) |
| Bitta dasturmi yoki bir nechta? | Bitta, modullarga bo‘lingan bitta, bir repo’da bir nechta, micro-frontend | Ortiqcha murakkablik yoki jamoalar bir-birini kutadi |
| Ruxsat qayerda tekshiriladi? | Brauzer, BFF, API | Faqat brauzerda bo‘lsa — himoya umuman yo‘q |

::: rule Eng oddiy ishlaydigan variantdan boshlang
Arxitektura bugungi muammoni hal qilsin, kelajakda bo‘lishi mumkin bo‘lganini emas. Yangi qatlam yoki asbob qo‘shishdan oldin so‘rang: “Bu qaysi aniq qiyinchilikni yo‘qotadi?” Javob bo‘lmasa, qo‘shmang.
:::

## Rendering arxitekturalari

**Nima bu.** Rendering — kod va ma’lumotdan tayyor sahifa (HTML) yasash. Uni server ham, brauzer ham, oldindan yig‘ish ham bajarishi mumkin. Tanlov to‘rt narsaga ta’sir qiladi: sahifa qancha tez ochiladi, Google topadimi, server qancha ishlaydi, ma’lumot qanchalik yangi.

::: sim nuxt-render | Bir xil sahifa to‘rt usulda: HTML qanchalik oldin tayyor bo‘lsa, shunchalik tez, lekin ma’lumot shunchalik eskiroq.
:::

| Usul | Qanday ishlaydi | Yaxshi tomoni | Yomon tomoni | Qachon |
|---|---|---|---|---|
| **MPA** | Har sahifa serverda, har o‘tishda to‘liq yuklanadi | Oddiy, Google o‘qiydi | O‘tganda hamma narsa qaytadan yuklanadi | Matnli saytlar, oddiy formalar |
| **SPA / CSR** | Bo‘sh HTML va katta JavaScript, hammasi brauzerda | Dasturdek ishlaydi, server oddiy | Birinchi ochilish sekin, Google uchun yomon | Admin panel, ichki tizim |
| **SSR + hydration** | Har so‘rovda serverda HTML, keyin brauzerda jonlanadi | Tez ko‘rinadi, ma’lumot yangi | Server doim ishlaydi | Katalog, ochiq profil |
| **SSG** (prerender) | HTML loyiha yig‘ilganda tayyorlanadi | Eng tez, eng arzon | Yangilash uchun qayta yig‘ish kerak | Bosh sahifa, hujjatlar, blog |
| **ISR / SWR** | Saqlangan nusxa beriladi, orqa fonda yangilanadi | SSG kabi tez, o‘zi yangilanadi | Qisqa vaqt eskirgan bo‘ladi | Mahsulot sahifasi, yangiliklar |
| **Islands** | Sahifa oddiy HTML, faqat kerakli bo‘laklari jonlanadi | JavaScript juda kam | Bo‘laklar ma’lumot almashishi qiyin | Matn ko‘p, tugma kam (Astro, Nuxt islands) |
| **Streaming SSR / RSC** | HTML bo‘lib-bo‘lib keladi; React’da ba’zi komponentlar faqat serverda ishlaydi | Sekin bo‘lak qolganini kutdirmaydi | Tushunish qiyin, o‘ziga xos xavflari bor (9-bob) | Next.js |

::: why Nuxt’da bittasini tanlash shart emas
`routeRules` bilan har sahifaga alohida usul berasiz: bosh sahifa — oldindan, blog — saqlangan nusxadan, `/app/**` — brauzerda, katalog — serverda (6-bob). Shuning uchun savol “SSR yoki SPA?” emas, “qaysi sahifaga qaysi biri?”.
:::

### Tanlash uchun 4 savol

1. **Sahifa Google’da chiqishi kerakmi?** Ha — SSR, SSG yoki ISR. Yo‘q, faqat kirganlar ko‘radi — CSR yetadi.
2. **Ma’lumot qanchalik tez eskiradi?** Deyarli o‘zgarmaydi — SSG. Daqiqalarda — ISR. Har odamga har xil — SSR yoki CSR.
3. **Bosiladigan narsa ko‘pmi?** Kam — SSG yoki islands. Ko‘p (doska, muharrir) — SSR yoki CSR.
4. **Serverda dastur ishlata olasizmi?** Faqat tayyor fayl qo‘yish mumkin bo‘lsa — SSG va CSR. Node server bo‘lsa — hammasi mumkin.

::: sim render-tanlov | Loyihangizdan bitta sahifani o‘ylang va savollarga javob bering.
:::

## Kod tuzilmasi: papkalar arxitekturasi

**Nega kerak.** Fayllarni qanday joylashingiz ikki narsani belgilaydi: kerakli kodni qancha tez topasiz va bitta joyni o‘zgartirsangiz nechta joy sinadi. Yaxshi tuzilmada bitta imkoniyatni o‘zgartirish uchun bitta papka yetadi. To‘rt usul bor, oddiysidan boshlaymiz.

### 1. Tur bo‘yicha (type-based) — Nuxt standarti

Fayl **nima ekaniga** qarab joylanadi: komponentlar bitta papkada, composable’lar boshqasida.

```text
app/
  components/   TaskCard.vue, TaskList.vue, ProjectHeader.vue, UiButton.vue …
  composables/  useTasks.ts, useProjects.ts, useAuth.ts
  stores/       auth.ts, ui.ts
  pages/        index.vue, projects/[id].vue
```

Kichik va o‘rta loyihaga eng mosi: Nuxt fayllarni o‘zi topadi, o‘rganish oson. Kamchiligi: komponentlar 100 tadan oshsa, `components/` omborga aylanadi va qaysi fayl qaysi ishga tegishli ekani ko‘rinmaydi.

### 2. Feature bo‘yicha (feature-based)

Fayl **qaysi imkoniyatga (feature) tegishli ekaniga** qarab joylanadi: vazifalarga oid hamma narsa — `tasks/` papkasida.

```text
app/
  features/
    tasks/
      components/  TaskCard.vue, TaskForm.vue
      composables/ useTasks.ts
      api.ts       createTaskApi($fetch)
      schema.ts    Zod sxema
      index.ts     ← tashqi dunyo uchun ochiq API
    projects/ …
    auth/ …
  components/ui/   umumiy UI kit (UiButton, UiModal)
  pages/           feature’larni yig‘adigan yupqa sahifalar
```

Boshqa papkalar vazifalar kodini faqat `index.ts` orqali oladi, ichidagi fayllarga to‘g‘ridan-to‘g‘ri kirmaydi. Shunda ichkarini bemalol o‘zgartirasiz. Nuxt bu papkalarni ham o‘zi topishi uchun `components.dirs` va `imports.dirs` ga `features/*/components` va `features/*/composables` qo‘shiladi.

### 3. Feature-Sliced Design (FSD)

Katta jamoalar uchun tayyor qoidalar to‘plami. Kod qavatlarga bo‘linadi: yuqorida — sahifalar, pastda — umumiy tugma va funksiyalar. Bitta asosiy qoida bor: **yuqoridagi pastdagini ishlatadi, aksincha emas**. Bir qavatdagi qo‘shnilar ham bir-birini ishlatmaydi.

Shunda pastdagi narsa yuqoridagiga bog‘lanmaydi va uni istalgan joyda ishlatish mumkin.

::: sim import-qoida | Avval ishlatuvchini, keyin ishlatiladiganni bosing va nega mumkin yoki mumkin emasligini ko‘ring.
:::

```ts
// ✓ features/task-assign → entities/task, entities/user, shared
import { TaskCard, type Task } from '@/entities/task'
import { UserAvatar } from '@/entities/user'
import { UiSelect } from '@/shared/ui'

// ✕ entities/task → features/... (yuqoriga import) yoki entities/task → entities/user/model/internal.ts (public API’ni chetlab o‘tish)
```

### 4. Nuxt Layers — modulli monolit

**Layer** — asosiy loyihaga ulanadigan kichik Nuxt loyihasi. Har mavzu (kirish, vazifalar, to‘lov) alohida layer bo‘ladi: o‘z sahifalari, komponentlari va API’si bilan. Asosiy loyiha ularni `extends` bilan birlashtiradi.

```ts [nuxt.config.ts]
export default defineNuxtConfig({
  extends: [
    './layers/base',        // UI kit, umumiy composables, dizayn tokenlari
    './layers/auth',        // login sahifalari, sessiya, middleware
    './layers/tasks',       // vazifalar domeni: sahifalar, API route’lar
  ],
})
```

| Tuzilma | Qancha odam | Yaxshi tomoni | Narxi |
|---|---|---|---|
| Tur bo‘yicha | 1–3 dasturchi, 50 tagacha komponent | Oddiy, Nuxt’da odatiy | Kattalashganda chalkashadi |
| Feature bo‘yicha | 3–10 dasturchi | Bitta o‘zgarish — bitta papka | Umumiy kod qayerda turishini kelishish kerak |
| FSD | 5+ dasturchi, uzoq yashaydigan loyiha | Qoidalar aniq, dastur tekshiradi | O‘rganish kerak, kichik loyihada ortiqcha |
| Nuxt Layers | Bir necha katta mavzu yoki bir necha sayt | Mavzuni alohida paket qilib chiqarsa bo‘ladi | Layer’lar orasidagi bog‘liqlikni kuzatish |

::: tip Qoidani dastur tekshirsin
Og‘zaki kelishuv tez unutiladi. `eslint-plugin-boundaries` yoki `import/no-restricted-paths` taqiqlangan `import` ni ko‘rib, xato beradi. FSD uchun alohida `steiger` asbobi bor.
:::

## Komponent arxitekturasi

Komponentlarni uch darajaga ajrating. Farqi — har biri nimani **bilishi**:

| Daraja | Vazifasi | Nimani biladi | Misol |
|---|---|---|---|
| **UI kit** | Ko‘rinish: tugma, oyna, ro‘yxat | Faqat o‘ziga berilgan props. Loyiha haqida hech narsa | `UiButton`, `UiModal`, `UiSelect` |
| **Domen komponenti** | Bitta narsani ko‘rsatish: vazifa, loyiha | Vazifa qanday tuzilganini. Ma’lumotni o‘zi yuklamaydi | `TaskCard`, `TaskStatusBadge` |
| **Sahifa** | Ma’lumotni yuklash va qolganlarini birga yig‘ish | Manzil, store, composable | `pages/projects/[id].vue`, `TaskBoard` |

```vue [app/pages/projects/[id]/board.vue]
<script setup lang="ts">
// Konteyner: ma’lumot va hodisalar shu yerda, ko‘rinish — pastdagi komponentlarda
const route = useRoute()
const { tasks, pending, error, moveTask } = useProjectTasks(() => route.params.id as string)
</script>

<template>
  <UiErrorState v-if="error" :error="error" />
  <TaskBoardSkeleton v-else-if="pending" />
  <TaskBoard v-else :tasks="tasks" @move="moveTask" />
</template>
```

```vue [app/components/TaskBoard.vue]
<script setup lang="ts">
// Presentational: props oladi, emit qiladi; $fetch, store, route — yo‘q. Test va Storybook uchun oson.
const props = defineProps<{ tasks: Task[] }>()
const emit = defineEmits<{ move: [id: string, status: TaskStatus] }>()
const columns = computed(() => Object.groupBy(props.tasks, t => t.status))   // ES2024
</script>
```

::: izoh Ikki faylning farqi
Birinchisi — **sahifa**: ma’lumotni oladi va qaysi ko‘rinishni chiqarishni hal qiladi. Ikkinchisi — **ko‘rinish**: tayyor ro‘yxatni oladi va chizadi, uni qayerdan olishni bilmaydi.
`defineProps<{ tasks: Task[] }>()` :: Vazifalar tashqaridan beriladi. Shuning uchun komponentni soxta ro‘yxat bilan ham tekshirsa bo‘ladi.
`defineEmits<{ move:…` :: Karta ko‘chirilganda faqat xabar beradi, saqlashni sahifa qiladi.
`Object.groupBy(props.tasks, t => t.status)` :: Vazifalarni holati bo‘yicha ustunlarga ajratadi.
:::

::: tip Ish composable’da, ko‘rinish komponentda
Ma’lumot yuklash va hisoblash — composable’da (`useProjectTasks`), chizish — komponentda. Composable’ni ekransiz ham test qilish mumkin (10-bob).
:::

## Ma’lumot qatlami: API bilan ishlash arxitekturasi

**Muammo.** `$fetch('/api/tasks')` ni har komponentda yozsangiz, manzil o‘zgarganda o‘nlab faylni tuzatasiz va xatoni har kim har xil ushlaydi. **Yechim** — so‘rovni alohida faylga chiqarish: komponent faqat “vazifalarni ber” deydi, qayerdan va qanday olishni boshqa fayl biladi.

::: sim qatlamlar | Kartani ko‘chirish: hammasi joyida bo‘lgan holat va hamkasb oldinroq o‘zgartirib qo‘ygan holat (409).
:::

```ts [app/features/tasks/api.ts]
import { z } from 'zod'
import { TaskSchema } from '#shared/schemas/task'

const TaskPage = z.object({ data: z.array(TaskSchema), meta: z.object({ nextCursor: z.string().nullable() }) })

// Repository: endpoint’lar bir joyda; $fetch tashqaridan beriladi — testda almashtirish oson
export function createTaskApi(http: typeof $fetch) {
  return {
    list: async (projectId: string, cursor?: string) =>
      TaskPage.parse(await http(`/api/projects/${projectId}/tasks`, { query: { cursor } })),
    update: async (id: string, patch: Partial<Pick<Task, 'status' | 'title'>>, version: number) =>
      TaskSchema.parse(await http(`/api/tasks/${id}`, { method: 'PATCH', body: { ...patch, version } })),
  }
}
```

```ts [app/features/tasks/composables/useProjectTasks.ts]
export function useProjectTasks(projectId: MaybeRefOrGetter<string>) {
  const api = createTaskApi(useRequestFetch())        // SSR’da cookie’lar uzatiladi (6-bob)
  const { data, pending, error, refresh } = useAsyncData(
    () => `tasks:${toValue(projectId)}`,
    () => api.list(toValue(projectId)),
  )
  async function moveTask(id: string, status: TaskStatus) {
    const task = data.value?.data.find(t => t.id === id)
    if (!task) return
    const prev = task.status
    task.status = status                                // optimistic update
    try { await api.update(id, { status }, task.version) }
    catch (e) { task.status = prev; throw normalizeError(e) }   // orqaga qaytarish
  }
  return { tasks: computed(() => data.value?.data ?? []), pending, error, refresh, moveTask }
}
```

::: izoh Ikki fayl nima qiladi
Birinchisi serverga so‘rov yuborishni biladi, ikkinchisi natijani saqlaydi va ekranga beradi.
`createTaskApi(useRequestFetch())` :: So‘rov yuboradigan funksiya tashqaridan beriladi. Testda uning o‘rniga soxtasini berasiz.
`` () => `tasks:${toValue(projectId)}` `` :: Saqlash kaliti: har loyihaning ro‘yxati alohida turadi.
`task.status = status` :: Kartani server javobini kutmasdan ko‘chiradi.
`task.status = prev; throw normalizeError(e)` :: Server rad etsa, eski joyiga qaytaradi va xatoni bir xil ko‘rinishda yuqoriga uzatadi.
:::

| Qatlam | Ishi | Bilmasligi kerak |
|---|---|---|
| Komponent | Chizish, bosilganda xabar berish | Manzil, header, xato ko‘rinishi |
| Composable | Ma’lumotni saqlash, yuklanish va xato holati, orqaga qaytarish | So‘rov tafsilotlari |
| API moduli | Qaysi manzilga nima yuborish, javobni Zod bilan tekshirish | Ekran va Vue |
| HTTP klient (`$fetch`) | Umumiy manzil, header, qayta urinish | Vazifa nima ekanini |
| BFF / API | Kim ekani, **ruxsati bormi**, biznes qoidalar | Ekran qanday ko‘rinishini |

::: sec Ma’lumotni ikki tomonda tekshiring
Brauzerda javobni Zod bilan tekshirish ekranni kutilmagan ma’lumotdan saqlaydi: masalan, API o‘zgarib ketsa. Lekin bu **himoya emas**: brauzerdagi tekshiruvni foydalanuvchi chetlab o‘ta oladi. Kelgan ma’lumotni server yana tekshiradi, ruxsatni esa faqat server hal qiladi.
:::

## Katta loyihalar: monorepo va micro-frontendlar

Loyiha o‘sganda uni bo‘lish kerak bo‘ladi. Uch usul bor, oddiysidan murakkabiga:

| Usul | Nima bu | Qachon kerak | Narxi |
|---|---|---|---|
| **Modulli monolit** | Bitta dastur, ichida aniq chegarali bo‘limlar | Deyarli har doim — shundan boshlang | Chegaraga rioya qilish |
| **Monorepo** | Bitta repo’da bir necha dastur va umumiy paketlar: `apps/web`, `apps/admin`, `packages/ui` | Sayt va admin panel bir xil tugma va tiplarni ishlatsa | Yig‘ish va tekshirishni sozlash (Turborepo, Nx) |
| **Micro-frontend** | Bitta sahifaning qismlarini turli jamoalar alohida chiqaradi | Ko‘p mustaqil jamoa, har birining o‘z reliz vaqti | Takroriy kod, dizayn va kirishni moslash qiyin |

```yaml [pnpm-workspace.yaml]
packages:
  - apps/*          # web (Nuxt), admin (Nuxt), api (NestJS — 2-tom)
  - packages/*      # ui (Nuxt layer), shared (Zod sxemalar, tiplar), eslint-config
```

```json [apps/web/package.json]
{ "dependencies": { "@acme/shared": "workspace:*", "@acme/ui": "workspace:*" } }
```

::: warn Micro-frontend odamlar muammosini hal qiladi, kod muammosini emas
U ko‘p jamoa bir-birini kutmasligi uchun kerak. Jamoa bitta bo‘lsa, faqat qiyinchilik qo‘shadi: bir necha Vue nusxasi, har xil dizayn, chalkash kirish tizimi. Avval modulli monolit yoki Nuxt Layers bilan ishlang.
:::

## Qaror matritsasi: loyiha turi bo‘yicha

Loyihangizga eng yaqin qatorni toping:

| Loyiha | Sahifa qanday tayyorlanadi | Papkalar | Ma’lumot | Nega shunday |
|---|---|---|---|---|
| Bosh sahifa, reklama sayti | Oldindan (SSG) | Tur bo‘yicha | Deyarli yo‘q, forma server funksiyasiga | Google va tezlik muhim, kam o‘zgaradi |
| Blog, hujjatlar | SSG yoki SWR, Nuxt Content | Tur bo‘yicha | Markdown fayllar | Matn oldindan ma’lum |
| Internet-do‘kon | Katalog — SWR/ISR, savat va to‘lov — SSR/CSR | Feature bo‘yicha | Saqlangan server javobi, savat cookie yoki serverda | Google kerak, narx yangi bo‘lsin, to‘lov xavfsiz |
| SaaS (kirib ishlatiladigan xizmat) | Bosh sahifa — SSG, `/app/**` — SSR yoki CSR | Feature yoki FSD | `useAsyncData` yoki Pinia Colada; kim kirgani — Pinia | Ichkarisi Google’ga kerak emas, bosiladigan narsa ko‘p |
| Admin panel | CSR | Tur yoki feature | Jadval filtri — manzilda | Foydalanuvchi kam, eng oddiy yechim yetadi |
| Real vaqt: chat, umumiy doska | Karkasi SSR, qolgani CSR | Feature | WebSocket yoki SSE | Ma’lumot har soniyada o‘zgaradi |
| AI chat | Karkasi SSR, javob oqib keladi | Feature | SSE; suhbat tarixi serverda | API kaliti faqat serverda bo‘lishi shart (4-tom) |
| Ko‘p jamoali katta portal | Sahifaga qarab aralash | Monorepo va Nuxt Layers | Umumiy kirish va dizayn paketlari | Jamoalar bir-birini kutmasin |

## Arxitektura qarorlarini yozib borish: ADR

**Nima bu.** ADR (Architecture Decision Record) — bitta muhim qaror yozilgan qisqa fayl: vaziyat qanday edi, nima tanlandi, oqibati nima. Olti oydan keyin “nega bunday qilinganmiz?” degan savolga javob shu yerda bo‘ladi. Fayllar repo’dagi `docs/adr/` papkasida turadi.

```markdown [docs/adr/0003-rendering-strategiyasi.md]
# 3. Rendering strategiyasi: route bo‘yicha aralash

Holat: qabul qilindi · Sana: 2026-12-01

## Kontekst
Marketing sahifalari SEO talab qiladi; /app login ortida va juda interaktiv.
Hosting: Node server (Docker).

## Qaror
`/`, `/pricing`, `/docs/**` — prerender; `/blog/**` — swr: 600; `/app/**` — SSR.

## Oqibatlar
+ Marketing sahifalari CDN’dan; /app’da sessiya SSR’da mavjud.
− Node server kerak; hydration xatolarini kuzatish kerak.
Ko‘rib chiqilgan muqobil: butun ilova SPA — SEO yo‘qolgani uchun rad etildi.
```

## Tipik xatolar (anti-patternlar)

| Xato | Qanday tanish mumkin | Nima qilish kerak |
|---|---|---|
| Hamma ishni qiladigan komponent | 800 qatorli `.vue`, 15 ta `ref` | Composable va kichik komponentlarga bo‘lish |
| Props’ni qavatma-qavat uzatish | Bir xil prop 4–5 komponentdan o‘tadi, o‘rtadagilar ishlatmaydi | `provide/inject`, composable yoki store |
| Hamma narsa Pinia’da | Oyna ochiqligi, forma matni, server ma’lumoti — bir joyda | Har birining joyini aniqlash (5-bob) |
| Har joyda `$fetch` | API manzili o‘nlab faylda | API moduli va composable |
| `utils/` ombori | 60 funksiyali `helpers.ts` | Funksiyani ishlatiladigan joyi yoniga ko‘chirish |
| Papkalar bir-birining ichiga kiradi | `features/a` ichida `features/b/components/X.vue` | `index.ts` orqali olish, linter qoidasi |
| Erta murakkablashtirish | 2 dasturchi, micro-frontend | Bitta dasturdan boshlash |
| Ruxsat faqat ekranda | Tugma yashirilgan, API esa tekshirmaydi | Har API manzilida server tekshiruvi |

## Xavfsizlik arxitekturasi: ishonch chegaralari

::: sec Brauzerga ishonmang
Brauzerdagi hamma narsani foydalanuvchi ko‘ra oladi va o‘zgartira oladi: kod, `localStorage`, Pinia, yuborilayotgan so‘rov. Bundan uch qoida chiqadi:

1. **Ruxsatni faqat server tekshiradi.** Yashirilgan tugma — qulaylik, himoya emas.
2. **Maxfiy ma’lumot brauzerga bormaydi.** API kaliti, boshqa odamlarning ma’lumoti, ichki xato matni serverda olib tashlanadi.
3. **Token JavaScript’ga ko‘rinmaydi.** Sessiya — `HttpOnly; Secure; SameSite` cookie’da, tashqi API tokeni — serverda (6-bob). Shunda sahifaga begona skript tushsa ham, tokenni olib keta olmaydi.

Sahifani serverda tayyorlashning ham o‘z xavflari bor: server begona manzilga so‘rov yuborib qo‘yishi (SSRF), saqlangan sahifa orqali birovning ma’lumoti chiqishi. Batafsil — 9-bobda.
:::

## Yangi tendensiyalar

::: new 2026-yilda nima o‘zgarayapti
- **Har sahifaga alohida usul** odatiy bo‘ldi: Nuxt’da `routeRules`, Next.js’da `cacheComponents`.
- **JavaScript kamayyapti:** Vue 3.6 Vapor Mode (hali sinovda), islands va faqat serverda ishlaydigan komponentlar.
- **Yig‘ish asboblari tezlashdi:** Vite 8, Vite+ — katta repo’ni yig‘ish endi kamroq to‘siq.
- **Nuxt Layers** katta loyihani bo‘limlarga ajratishning asosiy usuli bo‘lib boryapti.
- **Server tomonidagi zaifliklar ko‘paydi:** React Server Components va Nuxt islands’da jiddiy xatolar topildi (9-bob). Serverda tayyorlanadigan saytni yangilab turish shart.
:::

## Mashqlar

:::: ex oson | Rendering tanlash
Uchta sahifa uchun rendering strategiyasini tanlang va asoslang:

1. `/pricing` — narxlar oyda bir marta o‘zgaradi
2. `/app/projects/:id` — login ortidagi kanban
3. `/blog/:slug` — har kuni yangi maqola
::: ans
1) Prerender (SSG): SEO kerak, ma’lumot kam o‘zgaradi — CDN’dan eng tez. 2) SSR yoki CSR: SEO kerak emas, har foydalanuvchiga xos; sessiya cookie’si bilan SSR birinchi ko‘rinishni tezlashtiradi, CSR esa oddiyroq. 3) SWR/ISR (`swr: 600`): SEO kerak, yangi maqola tez paydo bo‘lishi kerak, lekin har so‘rovda render qilish shart emas.
:::
::::

:::: ex oson | Komponent darajasi
Quyidagilar qaysi darajaga tegishli (UI kit, domen, konteyner): `UiDatePicker`, `TaskCard`, `pages/projects/[id].vue`, `ProjectMembersList` (props orqali `members` oladi), `UiConfirmDialog`?
::: ans
UI kit: `UiDatePicker`, `UiConfirmDialog`. Domen: `TaskCard`, `ProjectMembersList` (domen tipini ko‘rsatadi, lekin o‘zi yuklamaydi). Konteyner: `pages/projects/[id].vue`.
:::
::::

:::: ex o‘rta | Feature tuzilmasiga o‘tkazish
Loyiha tur bo‘yicha tuzilgan: `components/` (80 fayl), `composables/` (25), `stores/` (8). Uni feature bo‘yicha tuzilmaga bosqichma-bosqich o‘tkazish rejasini yozing.
::: ans
1) Domenlarni aniqlash: tasks, projects, auth, comments. 2) `components/ui/` ga domenga bog‘liq bo‘lmagan base komponentlarni ajratish. 3) Har sprintda bitta feature: `features/tasks/` yaratib, tegishli komponent, composable, store va API kodni ko‘chirish, `index.ts` public API qo‘shish. 4) Nuxt `components.dirs`/`imports.dirs` sozlash. 5) Linter qoidasi bilan feature ichki fayllariga import’ni taqiqlash. 6) Har qadamdan keyin testlar — katta “big bang” ko‘chirish emas.
:::
::::

:::: ex o‘rta | FSD qoidasi
FSD loyihasida `entities/task/ui/TaskCard.vue` ichida “Vazifani o‘zimga olish” tugmasi kerak, u `features/task-assign` dagi logikani ishlatadi. Nega to‘g‘ridan-to‘g‘ri import qilib bo‘lmaydi va qanday yechiladi?
::: ans
Entities qatlami features’dan pastda — yuqoriga import taqiqlangan (aylanma bog‘liqlik va chegaralar buzilishi). Yechim: `TaskCard` ga slot (`#actions`) qo‘shish; uni yuqoriroq qatlam (widget yoki page) `features/task-assign` dagi `AssignButton` bilan to‘ldiradi. Shunda entity feature’ni bilmaydi.
:::
::::

:::: ex o‘rta | API qatlami
Komponentlarda 30 joyda `$fetch('/api/...')` yozilgan, xato bo‘lsa har joyda boshqacha toast chiqadi. Qatlamli yechimning tuzilmasini (fayllar va ularning vazifasi) tavsiflang.
::: ans
1) `plugins/api.ts` — umumiy `$fetch.create({ baseURL, onResponseError })`: 401 → login’ga, xatoni yagona formatga keltirish. 2) `features/*/api.ts` — endpoint’lar va Zod bilan javobni tekshirish. 3) `features/*/composables/use*.ts` — `useAsyncData`, kesh kaliti, optimistic update. 4) Komponentlar faqat composable chaqiradi. 5) Xato ko‘rsatish — bitta `useErrorToast` yoki error boundary orqali.
:::
::::

:::: ex qiyin | Optimistic update xavfi
`moveTask` optimistic update qiladi. Ikki foydalanuvchi bir vaqtda bitta vazifani turli ustunlarga sudrasa nima bo‘ladi? Arxitekturada buni qanday hal qilasiz?
::: ans
Oxirgi yozuv g‘olib bo‘ladi va birinchi foydalanuvchi eskirgan holatni ko‘radi. Yechim: `version` maydoni bilan optimistic locking — server `version` mos kelmasa 409 Conflict qaytaradi; frontend o‘zgarishni orqaga qaytaradi, yangi ma’lumotni qayta yuklaydi va xabar ko‘rsatadi. Real vaqt kerak bo‘lsa — WebSocket/SSE orqali boshqalarning o‘zgarishlari keshga qo‘llanadi.
:::
::::

:::: ex o‘rta | Monorepo yoki yo‘q
Jamoa: 4 dasturchi. Mahsulot: Nuxt mijoz ilovasi, Nuxt admin panel, NestJS API. Zod sxemalar va UI kit ikki frontendda takrorlanmoqda. Qanday tuzilma taklif qilasiz?
::: ans
pnpm workspaces monorepo: `apps/web`, `apps/admin`, `apps/api`, `packages/shared` (Zod sxemalar, tiplar — frontend va backend birga ishlatadi), `packages/ui` (Nuxt layer: UI kit va dizayn tokenlari). Micro-frontend kerak emas — bitta jamoa, umumiy reliz. Build uchun Turborepo yoki Nx (kesh va faqat o‘zgargan paketlarni build qilish).
:::
::::

:::: ex qiyin | Micro-frontend so‘rovi
Rahbar 6 dasturchili jamoaga “zamonaviy bo‘lishi uchun” micro-frontend arxitekturasini taklif qilmoqda. Qarshi va tarafdor argumentlarni yozing va o‘z tavsiyangizni bering.
::: ans
Tarafdor: mustaqil deploy, texnologiya erkinligi, katta kodni bo‘lish. Qarshi: bitta jamoa — tashkiliy muammo yo‘q; bundle takrorlanishi va sekinlashish; umumiy auth, routing, dizayn tizimini sinxronlash; versiya mosligi; murakkab lokal dev va E2E test. Tavsiya: modulli monolit (feature yoki FSD) + Nuxt Layers; ADR yozish va “jamoalar soni 3+ va reliz sikllari mustaqil bo‘lsa qayta ko‘rib chiqiladi” sharti.
:::
::::

:::: ex oson | Anti-pattern topish
`TaskPage.vue` — 950 qator: 4 ta `$fetch`, 18 ta `ref`, 3 ta modal, filtr holati `ref` da (URL’da emas), drag-and-drop logikasi. Qaysi anti-patternlar bor va birinchi uchta qadam nima?
::: ans
Xudo komponent, to‘g‘ridan-to‘g‘ri `$fetch`, URL holati lokal `ref` da (havolani ulashib bo‘lmaydi, orqaga tugmasi ishlamaydi). Qadamlar: 1) ma’lumot yuklash va mutatsiyalarni `useProjectTasks` composable’ga; 2) filtrni `route.query` ga (5-bob); 3) modal va drag-and-drop’ni alohida komponent/composable’ga ajratish.
:::
::::

:::: ex o‘rta | Xavfsizlik chegarasi
Loyihada admin sahifasi `middleware/admin.ts` bilan himoyalangan: `if (user.role !== 'admin') return navigateTo('/')`. `/api/admin/users` endpoint’i esa faqat login bo‘lganini tekshiradi. Muammo nima?
::: ans
Middleware — faqat UX: oddiy foydalanuvchi endpoint’ga to‘g‘ridan-to‘g‘ri (`curl` yoki DevTools orqali) murojaat qilib, barcha foydalanuvchilar ro‘yxatini oladi (Broken Access Control — OWASP Top 10’da 1-o‘rin). Yechim: server handler’da rolni tekshirish (`requireUserSession` + `role === 'admin'`, aks holda 403), javobdan faqat kerakli maydonlarni qaytarish.
:::
::::

:::: ex qiyin | ADR yozish
Capstone loyihangiz uchun “Holat boshqaruvi: Pinia + Pinia Colada” mavzusida ADR yozing (kontekst, qaror, oqibatlar, ko‘rib chiqilgan muqobil).
::: ans
Namuna: **Kontekst** — server ma’lumoti ko‘p (vazifalar, loyihalar), kesh va invalidatsiya kerak; global mijoz holati kam (user, mavzu). **Qaror** — server holati: Pinia Colada (yoki Nuxt `useAsyncData`), kalitlar `['tasks', projectId]`; global mijoz holati: Pinia setup store; filtrlar: URL. **Oqibatlar** — (+) qayta yuklash va invalidatsiya avtomatik, store’lar kichik; (−) jamoa ikki vositani o‘rganadi. **Muqobil** — hammasi Pinia’da: kesh va eskirishni qo‘lda yozish kerak bo‘lgani uchun rad etildi.
:::
::::

::: q
1. Rendering strategiyasini tanlashda qaysi 4 savol beriladi?
   = 1. **Qidiruvda chiqishi kerakmi?** Ha — SSR, SSG yoki ISR; login ortida — CSR yetarli.
   2. **Ma’lumot qanchalik tez eskiradi?** Kam — SSG, daqiqalar — ISR/SWR, har kimga boshqacha — SSR yoki CSR.
   3. **Sahifa qanchalik interaktiv?** Kam — SSG yoki islands, ko‘p — to‘liq hydration.
   4. **Hosting nimani ko‘taradi?** Faqat statik bo‘lsa — SSG va CSR.

   Javob butun ilova uchun emas, har sahifa guruhi uchun alohida beriladi (`routeRules`).
2. Tur bo‘yicha, feature bo‘yicha va FSD tuzilmalari qaysi hajmdagi jamoaga mos?
   = **Tur bo‘yicha** (`components/`, `composables/`) — 1–3 dasturchi, 50 tagacha komponent: oddiy va Nuxt standarti. **Feature bo‘yicha** — 3–10 dasturchi: bitta o‘zgarish bitta papkada. **FSD** — 5 va undan ko‘p dasturchi, uzoq yashaydigan mahsulot: qat’iy qoidalar linter bilan tekshiriladi, lekin o‘rganish vaqti kerak. Kichik loyihada FSD ortiqcha yuk.
3. FSD’da import yo‘nalishi qoidasi nima va u nimani oldini oladi?
   = Import faqat **pastga** yo‘naladi: `app → pages → widgets → features → entities → shared`; bitta qatlamdagi bo‘laklar bir-birini import qilmaydi. Shu tufayli aylanma bog‘liqlik va “bitta feature’ni o‘zgartirdim, uchinchisi sindi” holati yo‘qoladi, bo‘lakni olib tashlash yoki ko‘chirish esa oson. Tashqaridan faqat `index.ts` dagi ommaviy API ko‘rinadi.
4. API qatlamida komponent, composable va repository’ning javobgarligi qanday bo‘linadi?
   = **Komponent** chizadi va foydalanuvchi hodisasini uzatadi; URL yoki header haqida bilmaydi. **Composable** holatni boshqaradi: kesh kaliti, yuklanish, xato, optimistic yangilanish; HTTP tafsilotini bilmaydi. **Repository** (API moduli) endpoint va parametrlarni biladi, javobni Zod bilan tekshiradi; UI haqida bilmaydi. Endpoint o‘zgarsa, bitta faylga tegasiz.
5. Micro-frontend qachon asosli va qachon ortiqcha?
   = Asosli: bir nechta mustaqil jamoa bitta katta mahsulotning turli qismlarini **alohida reliz qilishi** kerak bo‘lsa yoki eski ilova bo‘lak-bo‘lak ko‘chirilayotgan bo‘lsa. Ortiqcha: bitta-ikkita jamoada — takroriy kutubxonalar, versiya nomuvofiqligi va murakkab test hamda deploy foydadan oshib ketadi. Avval modulli monolit yoki monorepo’ni sinang.
6. Nega avtorizatsiya faqat serverda bo‘lishi kerak?
   = Brauzerdagi har narsa foydalanuvchi qo‘lida: yashirilgan tugma API’ni yopmaydi, so‘rovni `curl` bilan ham yuborish mumkin. Frontenddagi tekshiruv faqat qulaylik — nima ko‘rsatishni hal qiladi. Kim nimani ko‘radi va o‘zgartiradi — har endpoint’da server tekshiradi.
:::

::: src
- [web.dev: Rendering on the Web](https://web.dev/articles/rendering-on-the-web)
- [Nuxt: Rendering modes](https://nuxt.com/docs/guide/concepts/rendering)
- [Nuxt: Layers](https://nuxt.com/docs/getting-started/layers)
- [Feature-Sliced Design](https://feature-sliced.design/)
- [patterns.dev: Islands Architecture](https://patterns.dev/vanilla/islands-architecture)
- [Martin Fowler: Micro Frontends](https://martinfowler.com/articles/micro-frontends.html)
- [Vue: Composables](https://vuejs.org/guide/reusability/composables.html)
- [pnpm: Workspaces](https://pnpm.io/workspaces)
- [ADR (Architecture Decision Records)](https://adr.github.io/)
- [OWASP Top 10: Broken Access Control](https://owasp.org/Top10/A01_2021-Broken_Access_Control/)
:::
