---
num: 5
title: Vue ekotizimi: Router, Pinia, VueUse va formalar
short: Vue ekotizimi
en: Routing, state, utilities and forms
zone: teal
zonename: Vue
roadmap: 2-hafta
time: 12–14 soat
versions: Vue Router 5 · Pinia 4 · Pinia Colada 2 · VueUse 15
lead: Vue’ning o‘zi faqat ekranni chizadi. Haqiqiy saytga yana to‘rt narsa kerak: sahifalar orasida o‘tish (Vue Router), umumiy ma’lumotni saqlash (Pinia), tayyor kichik funksiyalar (VueUse) va formalarni tekshirish. Bobda har biri nima qilishi, qachon kerak va qachon kerak emasligi ko‘rsatiladi.
---

::: oddiy laptop / Sahifalar / Router ochadi | xotira / Umumiy holat / Pinia eslaydi | darvoza / Forma / tekshiradi
Mashina faqat motordan iborat emas: rul, yoqilg‘i baki va kamar ham kerak. Vue — motor. Sahifalar orasida yurish uchun rul (Router), hamma joyga yetadigan bak (Pinia) va xatodan saqlaydigan kamar (forma tekshiruvi) qo‘shiladi. Hammasini birdan emas, keraklisini olasiz.
- Bir necha sahifali sayt yasaysiz
- Kirgan foydalanuvchini hamma sahifada eslaysiz
- Formani yuborishdan oldin tekshirasiz
:::

## Vue Router: sahifalar va navigatsiya

**Nima bu.** Vue Router — manzil qatoridagi yo‘lga qarab kerakli sahifani ko‘rsatadigan kutubxona. `/projects` da bir komponent, `/login` da boshqasi chiqadi. O‘tishda sahifa qaytadan yuklanmaydi, faqat o‘zgargan qismi almashadi.

**Nega kerak.** Router’siz saytda bitta ekran bo‘ladi: havolani ulashib, “orqaga” tugmasini bosib bo‘lmaydi. Router ruxsatsiz odamni sahifaga kiritmaslikni ham bajaradi. Nuxt’da u o‘zi sozlanadi (`pages/` papkasidan, 6-bob), lekin funksiyalari aynan shu.

::: api createRouter({ history, routes, scrollBehavior })
Qaysi manzilda qaysi sahifa ochilishini yozib chiqasiz. `routes` — manzillar ro‘yxati, har biri **route** deyiladi.

| Route maydoni | Nima qiladi |
|---|---|
| `path: '/projects/:projectId'` | Manzil shakli. `:projectId` — o‘zgaruvchan qism: har loyihada har xil |
| `name: 'board'` | Route’ga nom. Havolada manzil o‘rniga nom yozsangiz, manzil o‘zgarganda havola buzilmaydi |
| `component: () => import(…)` | Ochiladigan sahifa. Kodi faqat shu sahifaga kirilganda yuklanadi |
| `children: [...]` | Ichki sahifalar: ular ota sahifadagi `<RouterView />` o‘rnida chiqadi |
| `redirect` | Boshqa manzilga yo‘naltiradi |
| `meta: { requiresAuth: true }` | O‘zingizning belgingiz. Guard uni o‘qib qaror qiladi |
| `props: true` | Manzildagi `:projectId` ni komponentga prop qilib beradi |
| `'/:pathMatch(.*)*'` | Boshqa hech qaysi route’ga mos kelmagan manzil — 404 sahifa |

```ts [router/index.ts]
import { createRouter, createWebHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHistory(),                       // toza URL’lar: /projects/p1 (# siz)
  routes: [
    { path: '/', redirect: '/projects' },
    { path: '/login', name: 'login', component: () => import('@/pages/LoginPage.vue'), meta: { guestOnly: true } },
    {
      path: '/projects/:projectId',
      component: () => import('@/layouts/ProjectLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        { path: '', name: 'board', component: () => import('@/pages/BoardPage.vue') },            // /projects/p1
        { path: 'tasks/:taskId', name: 'task', component: () => import('@/pages/TaskPage.vue'), props: true },
      ],
    },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/pages/NotFound.vue') },
  ],
  scrollBehavior: (to, from, saved) => saved ?? (to.hash ? { el: to.hash } : { top: 0 }),
})
```

::: izoh
`history: createWebHistory()` :: Manzillar odatdagidek ko‘rinadi: `/projects/p1`.
`{ path: '/', redirect: '/projects' }` :: Bosh sahifaga kirgan odam darhol loyihalar ro‘yxatiga o‘tadi.
`meta: { guestOnly: true }` :: “Faqat kirmaganlar uchun” degan belgi. O‘zi hech narsa qilmaydi, pastdagi guard uni tekshiradi.
`children: [` :: Loyiha sahifasi ichida ochiladigan ikki sahifa: doska va bitta vazifa. Umumiy qism (`ProjectLayout`) joyida qoladi.
`scrollBehavior: (to, from, saved)…` :: O‘tgandan keyin sahifa qayerdan ko‘rinadi: “orqaga” bosilsa — avvalgi joyidan, `#izoh-5` bo‘lsa — o‘sha elementdan, aks holda tepadan.
:::

**Tipik xato:** sayt serverga qo‘yilgach, `/projects/p1` ni yangilasangiz 404 chiqadi, chunki serverda bunday fayl yo‘q. Server har qanday manzilga `index.html` ni qaytarishi kerak (bu **SPA fallback** deyiladi), keyin router kerakli sahifani o‘zi ochadi. Nuxt’da bu tayyor. Vue Router 5 da sahifalarni fayllardan yaratish ham bor (`vue-router/vite` plagini).
:::

::: api <RouterLink :to="…"> · <RouterView />
`RouterLink` — sayt ichidagi havola: bosilganda sahifa qaytadan yuklanmaydi. Brauzerda oddiy `<a>` bo‘lib chiqadi, shuning uchun “yangi tabda ochish” ham ishlaydi. `RouterView` — hozirgi manzilga mos sahifa chiqadigan **joy**.

```vue
<RouterLink to="/projects">Loyihalar</RouterLink>
<RouterLink :to="{ name: 'task', params: { projectId, taskId: t.id } }">{{ t.title }}</RouterLink>
<RouterLink :to="{ name: 'board', params: { projectId }, query: { status: 'todo' } }">Ochiq</RouterLink>

<RouterView />                                            <!-- layout ichida -->
<RouterView v-slot="{ Component }">                       <!-- KeepAlive yoki Transition bilan -->
  <Transition name="fade" mode="out-in"><component :is="Component" /></Transition>
</RouterView>
```

Hozirgi sahifaga olib boradigan havola `router-link-active` sinfini o‘zi oladi. Unga uslub yozib, menyuda “siz shu yerdasiz” deb ko‘rsatasiz.

**Tipik xato:** ichki sahifaga oddiy `<a href>` qo‘yish. Sayt butunlay qayta yuklanadi va eslab turgan ma’lumotlari yo‘qoladi.
:::

::: api const route = useRoute() · route.params · route.query · route.name · route.meta
Hozirgi sahifa manzilidagi ma’lumotni beradi. U **reaktiv**: manzil o‘zgarsa, qiymatlar ham yangilanadi.

| Maydon | `/projects/p1/tasks/t2?tab=comments` manzilida |
|---|---|
| `route.path` | `'/projects/p1/tasks/t2'` |
| `route.params` | `{ projectId: 'p1', taskId: 't2' }` |
| `route.query` | `{ tab: 'comments' }` |
| `route.fullPath` | `'/projects/p1/tasks/t2?tab=comments'` |
| `route.name` | `'task'` |
| `route.meta` | Shu route va uning ota route’lariga qo‘yilgan belgilar |
| `route.hash` | `'#izoh-5'` |

```ts
const route = useRoute()
const taskId = computed(() => route.params.taskId as string)          // reaktiv
watch(() => route.params.taskId, id => loadTask(id as string), { immediate: true })
const tab = computed(() => (route.query.tab as string) ?? 'details')
```

**Tipik xato:** `const id = route.params.id` — bu qiymatning bir martalik nusxasi. `/tasks/1` dan `/tasks/2` ga o‘tilganda komponent qayta yaratilmaydi va `id` 1 bo‘lib qoladi. `computed` yoki `watch(() => route.params.id, …)` yozing. `params` va `query` doim matn (yoki matnlar massivi) bo‘ladi, son kerak bo‘lsa, o‘zingiz aylantiring va tekshiring.
:::

::: api const router = useRouter() · router.push(to) · router.replace(to) · router.back()
Boshqa sahifaga **koddan** o‘tkazadi, havola bosilmasdan. `push` — o‘tadi va tarixga yozadi, “orqaga” tugmasi ishlaydi. `replace` — hozirgi yozuvning o‘rniga yozadi, “orqaga” unga qaytmaydi. Ikkalasi ham Promise qaytaradi.

```ts
const router = useRouter()
await router.push({ name: 'task', params: { projectId, taskId } })
await router.push('/projects')
router.replace({ query: { ...route.query, page: 2 } })           // filtr/sahifa — tarixni to‘ldirmaslik uchun
router.replace({ query: { ...route.query, q: undefined } })      // undefined — parametrni olib tashlaydi
router.back()                                                    // brauzer “orqaga”
```

**Qachon:** forma saqlangach boshqa sahifaga o‘tish, filtrni manzilga yozish, kirgandan keyin yo‘naltirish.

**Tipik xato:** `router.push(...)` dan keyingi qatorda `route` ni o‘qish: u hali eski bo‘ladi, `await` yozing. Yana biri — manzildagi `?next=` ga tekshirmasdan o‘tish: foydalanuvchi begona saytga ketib qolishi mumkin (pastdagi xavfsizlik qutisi).
:::

### Guard’lar: sahifaga kirishdan oldingi tekshiruv

**Nima bu.** Guard — har o‘tishdan oldin ishlaydigan funksiya. U “o‘tsin”, “o‘tmasin” yoki “boshqa sahifaga bor” deb javob beradi.

::: sim router-guard | Havola bosilgandan sahifa chiqquncha: kim ruxsat beradi, kod qachon yuklanadi, URL qachon o‘zgaradi.
:::

::: api router.beforeEach((to, from) => undefined | false | RouteLocation)
Har o‘tishdan oldin ishlaydigan umumiy tekshiruv. Natija u qaytargan qiymatga bog‘liq: hech narsa qaytmasa yoki `true` — o‘tadi; `false` — joyida qoladi; route — o‘sha sahifaga yo‘naltiriladi. `async` bo‘lishi mumkin.

```ts [router/guards.ts]
declare module 'vue-router' {
  interface RouteMeta { requiresAuth?: boolean; guestOnly?: boolean; roles?: ('owner' | 'admin' | 'member')[] }
}

router.beforeEach(async to => {
  const auth = useAuthStore()
  if (!auth.ready) await auth.fetchMe()                          // sahifa yangilanganda sessiyani tiklash
  if (to.meta.requiresAuth && !auth.user) return { name: 'login', query: { next: to.fullPath } }
  if (to.meta.guestOnly && auth.user) return { name: 'board', params: { projectId: auth.lastProjectId } }
  if (to.meta.roles && !to.meta.roles.includes(auth.user!.role)) return { name: 'not-found' }
})
```

::: izoh
`interface RouteMeta { requiresAuth?: boolean;…` :: `meta` ga qanday belgilar yozish mumkinligini TypeScript’ga aytadi.
`if (!auth.ready) await auth.fetchMe()` :: Sahifa yangilanganda dastur kim kirganini bilmaydi. Avval serverdan so‘raydi va javobini kutadi.
`return { name: 'login', query: { next: to.fullPath } }` :: Kirmagan odamni kirish sahifasiga yuboradi va qayerga bormoqchi bo‘lganini manzilga yozib qo‘yadi.
`if (to.meta.guestOnly && auth.user)` :: Kirgan odam yana kirish sahifasini ochsa, uni doskaga qaytaradi.
`!to.meta.roles.includes(auth.user!.role)` :: Roli mos kelmasa, “topilmadi” sahifasi.
:::

**Qachon:** kirgan-kirmaganini, rolini, tilini tekshirish. `afterEach` — o‘tib bo‘lingandan keyin: sahifa sarlavhasi, tashrif hisobi, fokusni yangi sarlavhaga o‘tkazish (ekran o‘qigich sahifa almashganini bilsin).

**Tipik xato:** cheksiz aylanish — kirish sahifasining o‘zi ham `requiresAuth` talab qilsa. Yana biri — eski `next()` usulini qiymat qaytarish bilan aralashtirish; bittasini tanlang: qiymat qaytaring.
:::

::: api onBeforeRouteLeave((to, from) => …) · onBeforeRouteUpdate((to) => …)
Bitta komponent ichida yoziladigan guard’lar. `Leave` — foydalanuvchi shu sahifadan chiqib ketayotganda ishlaydi, `false` qaytarsa, qoladi. `Update` — sahifa o‘sha-o‘sha, lekin manzildagi parametr o‘zgarganda: `/tasks/1` dan `/tasks/2` ga.

```ts
onBeforeRouteLeave(() => {
  if (form.dirty && !window.confirm('Saqlanmagan o‘zgarishlar yo‘qoladi. Chiqasizmi?')) return false
})
onBeforeRouteUpdate(to => loadTask(to.params.taskId as string))
```

**Qachon:** “Saqlanmagan o‘zgarishlar bor” deb ogohlantirish; bir xil sahifada boshqa vazifani ochish.
:::

| Guard | Qayerda yoziladi | Nima uchun |
|---|---|---|
| `beforeEach` | Router sozlamasida, hammaga umumiy | Kirgan-kirmagani, roli, tili |
| `beforeEnter` | Bitta route ichida | Faqat shu sahifaga tegishli tekshiruv |
| `onBeforeRouteUpdate` | Komponentda | Sahifa o‘sha, parametri o‘zgardi |
| `onBeforeRouteLeave` | Komponentda | Saqlanmagan forma haqida ogohlantirish |
| `beforeResolve` | Router sozlamasida | Hamma tekshiruvdan keyingi oxirgi tekshiruv |
| `afterEach` | Router sozlamasida | O‘tib bo‘lingach: sarlavha, tashrif hisobi, fokus |

::: sec Guard qulaylik uchun, himoya uchun emas
Brauzerdagi har qanday tekshiruvni foydalanuvchi chetlab o‘ta oladi: DevTools’da kodni o‘zgartiradi yoki serverga to‘g‘ridan-to‘g‘ri so‘rov yuboradi. Guard faqat odamga keraksiz sahifani ko‘rsatmaydi. Ma’lumotni **server** himoya qiladi: har so‘rovda ruxsatni o‘zi tekshiradi. `?next=` bilan yo‘naltirganda faqat o‘z saytingiz ichidagi yo‘llarga ruxsat bering (9-bob).
:::

::: rare
Nomli view’lar (`<RouterView name="sidebar">`), alias’lar, `router.addRoute` (dinamik route’lar), navigation failure tekshiruvi (`isNavigationFailure`), `createWebHashHistory` (`#/` li URL — faqat server sozlab bo‘lmaganda), eksperimental data loader’lar (`vue-router/experimental`). [Vue Router documentation](https://router.vuejs.org/)
:::

::: new Vue Router 5 — 2026-yil yanvar
Sahifalarni fayllardan yaratish (**file-based routing**) endi routerning o‘zida: `pages/tasks/[id].vue` fayli `/tasks/:id` manzilini beradi (`vue-router/vite` plagini). Route nomlari va parametrlari uchun tiplar ham o‘zi yaratiladi. Eski usulda yozilgan loyihalar o‘zgarishsiz ishlaydi. Keyingi katta versiya (v6) faqat ESM bo‘ladi.
:::

## Pinia: umumiy holat

**Nima bu.** Pinia — bir necha sahifa va komponentga kerak bo‘ladigan ma’lumot turadigan umumiy joy. Har bir shunday joy **store** deyiladi: ichida ma’lumot (**state**), undan hisoblanadigan qiymatlar (**getter**) va uni o‘zgartiradigan funksiyalar (**action**).

**Nega kerak.** Kim kirgani, qaysi loyiha tanlangani menyuga ham, sahifaga ham, sozlamalarga ham kerak. Pinia’siz buni har bir komponent orqali props qilib uzatib o‘tirasiz.

::: api defineStore('id', () => { …; return { … } })
Store yaratadi va uni ishlatish uchun `useXStore()` funksiyasini qaytaradi. Ichida oddiy Vue kodi yoziladi: `ref` — ma’lumot, `computed` — hisoblanadigan qiymat, funksiya — amal. Oxirida `return` qilingan hamma narsa tashqaridan ko‘rinadi.

```ts [stores/board.ts]
import { defineStore, acceptHMRUpdate } from 'pinia'

export const useBoardStore = defineStore('board', () => {
  // state
  const tasks = ref<Task[]>([])
  const selectedId = ref<string | null>(null)
  const pending = ref(false)

  // getters
  const byStatus = computed(() => Object.groupBy(tasks.value, t => t.status))
  const selected = computed(() => tasks.value.find(t => t.id === selectedId.value) ?? null)

  // actions
  async function load(projectId: string) {
    pending.value = true
    try { tasks.value = (await api.listTasks(projectId)).data }
    finally { pending.value = false }
  }

  async function move(id: string, status: TaskStatus) {
    const i = tasks.value.findIndex(t => t.id === id)
    if (i < 0) return
    const prev = tasks.value[i]!
    tasks.value = tasks.value.with(i, { ...prev, status })              // optimistic update
    try {
      const saved = await api.updateTask(id, { status, version: prev.version })
      tasks.value = tasks.value.with(i, saved)
    } catch (e) {
      tasks.value = tasks.value.with(i, prev)                           // xato bo‘lsa — orqaga qaytarish
      throw e
    }
  }

  function $reset() { tasks.value = []; selectedId.value = null }      // setup store’da $reset qo‘lda yoziladi
  return { tasks, selectedId, pending, byStatus, selected, load, move, $reset }
})

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useBoardStore, import.meta.hot))
```

::: izoh Bu store nima qiladi
Doskadagi vazifalarni saqlaydi, yuklaydi va ustundan ustunga ko‘chiradi.
`const byStatus = computed(() => Object.groupBy(…` :: Vazifalarni holatiga qarab guruhlaydi: har ustunga o‘z ro‘yxati.
`async function load(projectId: string) {` :: Vazifalarni serverdan oladi. `pending` — “yuklanyapti” belgisi, xato bo‘lsa ham `finally` da o‘chadi.
`const prev = tasks.value[i]!` :: Eski holatini eslab qoladi, xato bo‘lsa kerak bo‘ladi.
`tasks.value = tasks.value.with(i, { ...prev, status })` :: Server javobini **kutmasdan** ekranda darhol ko‘chiradi. Bu usul optimistic update deyiladi: sayt tez ishlayotgandek seziladi.
`version: prev.version` :: Serverga “men shu versiyani o‘zgartiryapman” deydi. Boshqa odam ulgurgan bo‘lsa, server rad etadi.
`tasks.value = tasks.value.with(i, prev)` :: Server rad etsa, kartochka eski joyiga qaytadi.
`import.meta.hot.accept(…` :: Faqat ishlab chiqishda: store kodi o‘zgarsa, sahifani yangilamasdan almashtiradi.
:::

Store’ni ikki xil yozish mumkin:

| | Setup store | Option store |
|---|---|---|
| Ko‘rinishi | `defineStore('id', () => {...})` | `defineStore('id', { state, getters, actions })` |
| Composable ishlatish | To‘liq: `useRoute`, VueUse, `watch` | Cheklangan |
| `$reset()` (boshlang‘ich holatga qaytarish) | O‘zingiz yozasiz | Tayyor |
| Kimga | Composition API’da yozadiganlarga — **tavsiya** | Eski Options API’dan o‘tayotganlarga |

**Tipik xato:** biror `ref` ni `return` qilishni unutish: u store’da ko‘rinmaydi va serverda tayyorlangan sahifa bilan kelmaydi. Store ichida boshqa store kerak bo‘lsa, `useOtherStore()` ni funksiya ichida chaqiring.
:::

::: api storeToRefs(store)
Store’dan qiymatlarni alohida o‘zgaruvchilarga olish, lekin ular **yangilanib turishi** uchun. Har qiymat `ref` bo‘lib chiqadi. Funksiyalarni esa oddiy usulda olasiz.

```ts
const board = useBoardStore()
const { tasks, byStatus, pending } = storeToRefs(board)   // ref’lar — template va watch’da ishlaydi
const { load, move } = board                               // funksiyalar — oddiy

board.pending                                              // destructure qilmasdan ham bo‘ladi
```

**Tipik xato:** `const { pending } = useBoardStore()`. Bu qiymatning o‘sha paytdagi nusxasi va hech qachon yangilanmaydi. `storeToRefs` orqali oling.
:::

::: api store.$patch({ … }) · store.$subscribe((mutation, state) => …)
`$patch` — bir necha maydonni birdan o‘zgartiradi, DevTools’da bitta o‘zgarish bo‘lib ko‘rinadi. `$subscribe` — store’dagi har o‘zgarishda funksiyangizni chaqiradi, masalan, uni saqlab qo‘yish uchun. Komponent olib tashlanganda kuzatish o‘zi to‘xtaydi.

```ts
settings.$patch({ theme: 'dark', pageSize: 50 })
board.$patch(state => { state.tasks.push(newTask); state.selectedId = newTask.id })

settings.$subscribe((_, state) => {
  localStorage.setItem('settings', JSON.stringify(state))
}, { detached: true })                                       // komponentdan keyin ham ishlasin
```

**Qachon:** `$patch` — bir-biriga bog‘liq maydonlarni birga o‘zgartirish. `$subscribe` — sozlamalarni brauzerda saqlash (buning uchun tayyor `pinia-plugin-persistedstate` ham bor).
:::

::: warn Hamma ma’lumotni Pinia’ga qo‘ymang
Vazifalar ro‘yxati kabi **serverdan keladigan** ma’lumotda ko‘p ish bor: nusxasini saqlash, eskirganda yangilash, bir xil so‘rovni ikki marta yubormaslik. Pinia’da bularni o‘zingiz yozasiz. Tayyor yechimlar: Nuxt’da `useFetch` va `useAsyncData`, Vue’da **Pinia Colada** yoki **TanStack Query**. Pinia’da brauzerning o‘ziga tegishli ma’lumot qolsin: kim kirgan, qaysi loyiha tanlangan, sozlamalar, ko‘p bosqichli forma.
:::

### Ma’lumotni qayerda saqlash kerak

::: sim holat-joyi | Loyihangizdagi bitta holatni o‘ylang va savollarga javob bering.
:::

| Ma’lumot turi | Misol | Qayerda |
|---|---|---|
| **Serverdan kelgan** | Vazifalar, izohlar, foydalanuvchilar | `useFetch` (Nuxt), Pinia Colada yoki TanStack Query |
| **Butun saytga umumiy** | Kim kirgan, tanlangan tashkilot, mavzu | Pinia |
| **Manzil qatoridagi** | Filtr, sahifa raqami, saralash, ochiq tab | `route.query` |
| **Bitta komponentniki** | Oyna ochiqmi, ro‘yxat yoyilganmi | Komponent ichidagi `ref` |
| **Forma** | Yozilayotgan matn, xatolar | Komponent yoki forma uchun composable |

::: tip Filtrni manzilda saqlang
Filtr va sahifa raqami `route.query` da tursa, uch narsa birdan ishlaydi: sahifa yangilansa filtr yo‘qolmaydi, havolani hamkasbga yuborsa bo‘ladi, “orqaga” tugmasi avvalgi filtrga qaytaradi.
:::

### Serverdan kelgan ma’lumot uchun: Pinia Colada

::: api useQuery({ key, query, staleTime, enabled }) ¦ Pinia Colada 2
Ma’lumotni serverdan oladi va nusxasini **kalit** ostida saqlab qo‘yadi. Shu kalit bilan yana so‘ralsa, saqlangan nusxani beradi. Eskirgan bo‘lsa, orqa fonda yangilaydi. Bir xil so‘rov bir vaqtda ikki joydan ketmaydi.

**Qaytaradi:**

- `data` — ma’lumotning o‘zi, `error` — xato;
- `isPending` — hali bir marta ham kelmagan, `isLoading` — hozir so‘rov ketyapti;
- `status` — umumiy holat: `'pending'`, `'success'` yoki `'error'`;
- `refresh()` — faqat eskirgan bo‘lsa yangilaydi, `refetch()` — baribir qayta so‘raydi.

```ts
import { useQuery } from '@pinia/colada'

const { data: tasks, isPending, error, refresh } = useQuery({
  key: () => ['tasks', projectId.value, filters.status],   // kalit o‘zgarsa — yangi so‘rov va alohida kesh
  query: () => api.listTasks(projectId.value, { status: filters.status }),
  staleTime: 30_000,                                         // 30 s ichida qayta so‘ralmaydi
  enabled: () => !!projectId.value,                          // shart bajarilmaguncha so‘rov yo‘q
})
```

**Qachon:** Nuxt ishlatilmagan Vue loyihasida. Nuxt’da shu ishni `useFetch` va `useAsyncData` bajaradi (6-bob).

**Tipik xato:** filtrni kalitga qo‘shmaslik. Filtr o‘zgarsa ham kalit o‘sha bo‘lgani uchun eski ro‘yxat ko‘rinib turaveradi.
:::

::: api useMutation({ mutation, onSettled }) · queryCache.invalidateQueries({ key })
`useMutation` — ma’lumotni **o‘zgartiradigan** so‘rov: qo‘shish, tahrirlash, o‘chirish. `invalidateQueries` — saqlab qo‘yilgan nusxani “eskirgan” deb belgilaydi, shunda ro‘yxat serverdan qayta olinadi.

```ts
import { useMutation, useQueryCache } from '@pinia/colada'

const queryCache = useQueryCache()
const { mutate: createTask, mutateAsync, isLoading } = useMutation({
  mutation: (input: CreateTaskInput) => api.createTask(projectId.value, input),
  onSettled: () => queryCache.invalidateQueries({ key: ['tasks', projectId.value] }),   // muvaffaqiyat yoki xato
})
createTask({ title: 'Yangi', priority: 2 })
```

**Tipik xato:** qo‘shgandan keyin nusxani eskirgan deb belgilamaslik: yangi vazifa ro‘yxatda ko‘rinmaydi.
:::

| | Pinia (hammasini o‘zingiz) | Pinia Colada | TanStack Query (Vue) | Nuxt `useFetch` |
|---|---|---|---|---|
| Nusxani saqlash | o‘zingiz | ✓ | ✓ | ✓ |
| Bir xil so‘rovni birlashtirish | o‘zingiz | ✓ | ✓ | ✓ |
| Eskirganda orqa fonda yangilash | o‘zingiz | ✓ | ✓ | `refresh`, `getCachedData` |
| O‘zgartirgandan keyin yangilash | o‘zingiz | ✓ | ✓ | `refreshNuxtData` |
| Serverda tayyorlangan sahifa (SSR) | o‘zingiz | ✓ | ✓ | ✓ tayyor |
| Qachon tanlanadi | Juda kichik dastur | Pinia bor Vue loyihasi | React va Vue’da birga ishlaydigan jamoa | Nuxt loyihasi |

::: rare
Option store sintaksisi, `$onAction` (action’lar atrofida log/analytics), Pinia plaginlari va `pinia-plugin-persistedstate`, `$dispose`, store’ni komponentdan tashqarida ishlatish (`useStore(pinia)`), Pinia Colada’ning `useInfiniteQuery` va optimistic update yordamchilari. [Pinia](https://pinia.vuejs.org/) · [Pinia Colada](https://pinia-colada.esm.dev/)
:::

## VueUse: tayyor composables

**Nima bu.** VueUse — 200 dan ortiq tayyor composable: brauzer xotirasi, taymer, sahifa o‘lchami, nusxalash va boshqalar. O‘zingiz yozmoqchi bo‘lgan kichik funksiya ko‘pincha shu yerda bor. Ular taymer va tinglovchilarini o‘zi o‘chiradi va SSR’da ham ishlaydi. Nuxt’da `@vueuse/nuxt` moduli qo‘shilsa, `import` yozish shart emas.

::: api useStorage(kalit, default) · useLocalStorage · useSessionStorage
Brauzer xotirasiga ulangan `ref`. Unga yangi qiymat bersangiz, o‘zi saqlanadi va sahifa yangilangandan keyin ham joyida bo‘ladi. Boshqa tabda o‘zgartirilsa, bu yerda ham yangilanadi. `useSessionStorage` — tab yopilguncha saqlaydi.

```ts
const columns = useStorage('board:columns', { todo: 280, in_progress: 280, done: 280 })
columns.value.todo = 320                     // avtomatik saqlanadi
const theme = useLocalStorage<'light' | 'dark'>('theme', 'light')
const draft = useSessionStorage('task:draft', { title: '', description: '' })   // tab yopilguncha
```

**Qachon:** ko‘rinish sozlamalari, yozib tugatilmagan matn.

**Tipik xato:** token yoki shaxsiy ma’lumotni saqlash: `localStorage` ni sahifadagi istalgan skript o‘qiy oladi. SSR’da yana bir muammo: serverda bu xotira yo‘q, u standart qiymatni chizadi, brauzer esa saqlanganini — ikkisi farq qilib, ogohlantirish chiqadi. Bunday bo‘lakni `<ClientOnly>` ichiga oling.
:::

::: api refDebounced(ref, ms) · watchDebounced(src, cb, { debounce }) · useDebounceFn(fn, ms)
**Debounce** — foydalanuvchi yozishdan to‘xtaguncha kutish: oxirgi o‘zgarishdan `ms` o‘tgach bir marta ishlaydi. Uch ko‘rinishi bor: kechikadigan qiymat, kechikadigan `watch`, kechikadigan funksiya. `useThrottleFn` — boshqacha: to‘xtashni kutmaydi, lekin belgilangan vaqtda bir martadan ko‘p ishlamaydi.

```ts
const q = ref('')
const debouncedQ = refDebounced(q, 300)           // useQuery kalitida ishlatish uchun qulay

watchDebounced(q, value => {
  router.replace({ query: { ...route.query, q: value || undefined } })
}, { debounce: 300, maxWait: 1000 })              // maxWait: uzluksiz yozilsa ham 1 s da bir marta

const autosave = useDebounceFn(() => saveDraft(form), 800)
const onScroll = useThrottleFn(() => updateShadow(), 100)
```

**Qachon:** debounce — qidiruv va avtomatik saqlash, har harfda so‘rov yubormaslik uchun. Throttle — aylantirish, o‘lcham o‘zgartirish, sudrash.
:::

::: api useEventListener(target, hodisa, handler, opsiyalar)
Hodisani tinglaydi va komponent olib tashlanganda tinglashni **o‘zi to‘xtatadi**. `onMounted` da qo‘shib, `onUnmounted` da olib tashlash haqida o‘ylamaysiz.

```ts
useEventListener(window, 'keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); openSearch() }
})
useEventListener(document, 'visibilitychange', () => { if (!document.hidden) refresh() })
useEventListener(window, 'beforeunload', e => { if (form.dirty) e.preventDefault() })
```

**Qachon:** `window` va `document` dagi hodisalar: klaviatura tugmalari, tabning yashirilishi, sahifani yopish.
:::

::: api onClickOutside(elRef, handler, { ignore })
Element **tashqarisiga** bosilganda funksiyangizni chaqiradi. Ochilgan menyuni yopish uchun.

```ts
const menu = useTemplateRef<HTMLElement>('menu')
const trigger = useTemplateRef<HTMLElement>('trigger')
onClickOutside(menu, () => { open.value = false }, { ignore: [trigger] })   // ochish tugmasini e’tiborsiz qoldirish
```

**Qachon:** ochiladigan menyu, kichik oyna. Esc tugmasi bilan yopishni ham qo‘shing: hamma ham sichqoncha ishlatmaydi.
:::

::: api useIntersectionObserver(el, ([entry]) => …, opsiyalar) · useElementVisibility(el)
Element ekranda **ko‘ringan paytni** bildiradi. Ro‘yxat oxiriga yetganda keyingi qismini yuklash uchun qulay. `useElementVisibility` — soddaroq turi: ko‘rinyaptimi, `true` yoki `false`.

```ts
const sentinel = useTemplateRef<HTMLElement>('sentinel')
useIntersectionObserver(sentinel, ([entry]) => {
  if (entry?.isIntersecting && hasMore.value && !loading.value) loadMore()
}, { rootMargin: '200px' })

const chartEl = useTemplateRef<HTMLElement>('chart')
const chartVisible = useElementVisibility(chartEl)     // ko‘ringanda grafikni yaratish
```

**Qachon:** pastga tushgan sari yuklanadigan ro‘yxat, og‘ir grafikni ko‘ringandagina chizish.
:::

::: api useBreakpoints(breakpointsTailwind) · useMediaQuery('(…)')
Ekran kengligini **kodda** bilish: telefonmi yoki kompyutermi. Faqat ko‘rinish o‘zgarsa, bu kerak emas, CSS media query yetadi.

```ts
import { breakpointsTailwind, useBreakpoints, useMediaQuery } from '@vueuse/core'
const bp = useBreakpoints(breakpointsTailwind)
const isMobile = bp.smaller('md')                     // < 768px
const prefersDark = useMediaQuery('(prefers-color-scheme: dark)')
const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
```

**Qachon:** telefonda butunlay boshqa komponent ko‘rsatish, sudrab ko‘chirishni telefonda o‘chirib qo‘yish.

**Tipik xato:** SSR’da ishlatish. Server ekran o‘lchamini bilmaydi, shuning uchun u yuborgan sahifa brauzerdagidan farq qiladi.
:::

::: api useClipboard({ copiedDuring }) · useIntervalFn(fn, ms) · useTimeAgo(sana)
Uchta kichik funksiya. `useClipboard` — matnni nusxalaydi va `copied` bilan “Nusxalandi” deb ko‘rsatishga yordam beradi. `useIntervalFn` — to‘xtatib, davom ettirsa bo‘ladigan takroriy ish. `useTimeAgo` — “5 daqiqa oldin” kabi o‘zi yangilanadigan matn.

```ts
const { copy, copied } = useClipboard({ copiedDuring: 1500 })
await copy(`${location.origin}/tasks/${task.id}`)     // copied 1,5 s davomida true

const { pause, resume, isActive } = useIntervalFn(refreshNotifications, 30_000)
const visibility = useDocumentVisibility()
watch(visibility, v => (v === 'visible' ? resume() : pause()))   // fon tabida polling to‘xtaydi

const ago = useTimeAgo(() => comment.createdAt)        // UI tili uchun messages opsiyasi bilan moslanadi
```
:::

| Yana foydalilari | Nima qiladi |
|---|---|
| `useElementSize` / `useResizeObserver` | Elementning o‘lchamini kuzatadi, masalan, grafik uchun |
| `useDark` / `useColorMode` | Qorong‘i rejimni yoqadi va eslab qoladi (Nuxt’da `@nuxtjs/color-mode`) |
| `useVirtualList` | Minglab qatordan faqat ko‘ringanlarini chizadi |
| `useOnline` / `useDocumentVisibility` | Internet bormi, tab ochiqmi |
| `whenever` / `until` | Shart bajarilganda ishlaydi / shart bajarilishini kutadi |
| `useFocusTrap` (`@vueuse/integrations`) | Tab tugmasi ochiq oynadan tashqariga chiqib ketmasin |

::: rare
VueUse’ning sensor, animatsiya, Firebase, RxJS va elektron integratsiyalari, `createGlobalState`, `createSharedComposable` (umumiy holat uchun Pinia aniqroq). [VueUse functions](https://vueuse.org/functions.html)
:::

## Formalar va validatsiya

**Validatsiya** — kiritilgan ma’lumot to‘g‘riligini tekshirish. Forma saytdagi eng ko‘p xato chiqadigan joy, chunki unda ko‘p ish bor: tez tekshirib xatoni maydon yonida ko‘rsatish, yuborilayotganini bildirish, server xatosini chiqarish, saqlanmagan matn haqida ogohlantirish. Buning uch yo‘li bor.

### 1. O‘z composable’ingiz + Zod

Forma kam va oddiy bo‘lsa, kutubxona shart emas. **Zod** — ma’lumot qanday bo‘lishi kerakligini yozib qo‘yadigan kutubxona (3-bob):

```ts [composables/useTaskForm.ts]
import { CreateTaskSchema } from '#shared/schemas/task'
import { z } from 'zod'

type Input = z.input<typeof CreateTaskSchema>

export function useTaskForm(initial: Input, submit: (data: z.output<typeof CreateTaskSchema>) => Promise<void>) {
  const values = reactive<Input>(structuredClone(initial))
  const errors = ref<Partial<Record<keyof Input, string>>>({})
  const saving = ref(false)
  const dirty = computed(() => JSON.stringify(values) !== JSON.stringify(initial))

  async function onSubmit() {
    const parsed = CreateTaskSchema.safeParse(values)
    if (!parsed.success) {
      errors.value = Object.fromEntries(parsed.error.issues.map(i => [i.path[0], i.message]))
      return
    }
    errors.value = {}
    saving.value = true
    try { await submit(parsed.data) }
    catch (e: any) {
      if (e?.statusCode === 422 && e.data?.errors) errors.value = e.data.errors   // server xatolari maydonlarga
      else throw e
    } finally { saving.value = false }
  }
  return { values, errors, saving, dirty, onSubmit }
}
```

::: izoh Bu composable nima qiladi
Formaning qiymatlari, xatolari va yuborilishini boshqaradi.
`const values = reactive<Input>(structuredClone(initial))` :: Boshlang‘ich qiymatlarning nusxasi. Foydalanuvchi shu nusxani o‘zgartiradi, asli buzilmaydi.
`const dirty = computed(…` :: Biror narsa o‘zgartirilganmi. “Saqlanmagan o‘zgarishlar” ogohlantirishi uchun.
`CreateTaskSchema.safeParse(values)` :: Qiymatlarni sxema bilan tekshiradi. Xato bo‘lsa, dastur to‘xtamaydi, natijada qaytadi.
`i => [i.path[0], i.message]` :: Har xatoni o‘z maydoniga bog‘laydi: `{ title: 'Kamida 3 belgi' }`.
`if (e?.statusCode === 422 && e.data?.errors)` :: Server “ma’lumot noto‘g‘ri” deb javob bersa, uning xatolari ham maydonlar yonida chiqadi. Boshqa xato yuqoriga uzatiladi.
`finally { saving.value = false }` :: Muvaffaqiyat bo‘lsin, xato bo‘lsin, tugma yana ishlaydigan bo‘ladi.
:::

### 2. Nuxt UI `<UForm>`

::: api <UForm :schema :state @submit> · <UFormField name label> ¦ Nuxt UI 4
Tayyor forma komponenti. Unga Zod (yoki Valibot) sxemasini berasiz: u maydonlarni tekshiradi, xatoni kerakli maydon tagida ko‘rsatadi va faqat hammasi to‘g‘ri bo‘lsa `@submit` ni chaqiradi.

```vue
<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui'
import type { z } from 'zod'
import { CreateTaskSchema } from '#shared/schemas/task'
type Schema = z.output<typeof CreateTaskSchema>

const state = reactive({ title: '', description: '', priority: 2 as 1 | 2 | 3, dueDate: null as string | null })

async function onSubmit(event: FormSubmitEvent<Schema>) {
  await $fetch('/api/tasks', { method: 'POST', body: event.data })   // event.data — tekshirilgan
}
</script>

<template>
  <UForm :schema="CreateTaskSchema" :state="state" class="space-y-4" @submit="onSubmit">
    <UFormField label="Sarlavha" name="title" required>
      <UInput v-model="state.title" />
    </UFormField>
    <UFormField label="Muhimlik" name="priority">
      <USelect v-model="state.priority" :items="[{ label: 'Yuqori', value: 1 }, { label: 'O‘rta', value: 2 }, { label: 'Past', value: 3 }]" />
    </UFormField>
    <UButton type="submit" loading-auto>Saqlash</UButton>
  </UForm>
</template>
```

**Qachon:** loyihada Nuxt UI bor bo‘lsa. Eng kam kod bilan to‘liq forma chiqadi.

**Tipik xato:** `UFormField` ga `name` bermaslik: xato qaysi maydonniki ekani noma’lum bo‘lib, ko‘rinmaydi. Server qaytargan xatolarni formadagi `setErrors([...])` bilan ko‘rsatasiz.
:::

### 3. VeeValidate

::: api useForm({ validationSchema, initialValues }) · defineField(nom) · handleSubmit(fn) ¦ VeeValidate 4.15
Katta formalar uchun kutubxona. Har maydonga tegilganini (`touched`) va o‘zgarganini (`dirty`) kuzatadi, qo‘shib-o‘chiriladigan maydonlar ro‘yxati va ko‘p bosqichli formalarni boshqaradi.

```ts
import { useForm } from 'vee-validate'

const { defineField, handleSubmit, errors, isSubmitting, meta, setErrors, resetForm } = useForm({
  validationSchema: taskFormSchema,          // pastdagi eslatmaga qarang
  initialValues: { title: '', priority: 2 },
})
const [title, titleAttrs] = defineField('title')         // v-model + blur/change hodisalari
const [priority] = defineField('priority')

const onSubmit = handleSubmit(async values => {          // faqat validatsiyadan o‘tsa chaqiriladi
  try { await api.createTask(values); resetForm() }
  catch (e: any) { if (e?.statusCode === 422) setErrors(e.data.errors) else throw e }
})
```

```vue
<form @submit="onSubmit">
  <input v-model="title" v-bind="titleAttrs">
  <p v-if="errors.title" class="err">{{ errors.title }}</p>
  <button :disabled="isSubmitting || !meta.dirty">Saqlash</button>
</form>
```

**Zod versiyasi haqida:** VeeValidate 4.15.1 dagi rasmiy ulagich (`@vee-validate/zod`, `toTypedSchema`) faqat Zod 3 bilan ishlaydi (`^3.24`). Zod 4 ni to‘g‘ridan-to‘g‘ri qabul qiladigan VeeValidate 5 2026-yil dekabrda hali beta. Loyihangizda Zod 4 bo‘lsa, hozircha o‘z composable’ingizni, `<UForm>` ni yoki tekshiruvni oddiy funksiya qilib yozishni tanlang.

**Qachon:** ko‘p bosqichli forma, foydalanuvchi maydon qo‘shib-o‘chiradigan ro‘yxat (`useFieldArray`).
:::

| Kutubxona | Qanday ishlaydi | Qachon tanlanadi |
|---|---|---|
| O‘z composable + Zod | Hammasi o‘zingizda, kod qisqa | 3–10 maydonli bir nechta forma |
| **Nuxt UI `<UForm>`** | Tayyor maydonlar va xato ko‘rsatish | Nuxt UI ishlatayotgan loyiha |
| **VeeValidate** | Composable’lar: `useForm`, `defineField` | Formalar ko‘p va murakkab |
| **FormKit** | Formani ro‘yxat ko‘rinishidagi tavsifdan yasaydi | Admin panel, bir xil formalar ko‘p |
| **TanStack Form** | Vue’ga ham, React’ga ham yaraydi | Turli freymvorkda ishlaydigan jamoa |

::: rule Qoida
Brauzerdagi tekshiruv — **qulaylik**: foydalanuvchi xatosini darhol ko‘radi. Serverdagi tekshiruv — **himoya**: brauzerdagisini chetlab o‘tsa bo‘ladi. Bitta Zod sxemasini `shared/` papkasiga qo‘yib, ikkala joyda ishlating — qoidalar hech qachon farq qilmaydi.
:::

## UI kutubxonalari va i18n

**UI kutubxona** — tayyor tugma, oyna, jadval va maydonlar to‘plami. **i18n** — saytni bir necha tilda chiqarish (internationalization so‘zining qisqartmasi).

| Kutubxona | Nima bu | Yaxshi tomoni | E’tibor bering |
|---|---|---|---|
| **Nuxt UI** (v4) | Tailwind v4 va Reka UI asosidagi to‘plam, Nuxt va Vue uchun | Bepul va to‘liq: formalar, jadval, qorong‘i rejim | Tailwind kerak |
| **PrimeVue** | Katta to‘plam, tayyor mavzular | Murakkab jadvallar | Hajmi katta, dizaynni moslash vaqt oladi |
| **Vuetify** | Google’ning Material Design uslubi | Hammasi bir xil ko‘rinishda tayyor | Boshqa uslubga o‘tkazish qiyin |
| **Element Plus / Naive UI** | Admin panellar uchun | Ichki tizimni tez qurish | O‘z brendingizga moslash qiyinroq |
| **shadcn-vue** | Komponent kodi loyihangizga nusxalanadi | Xohlagancha o‘zgartirasiz | Yangilanishlarni o‘zingiz kuzatasiz |
| **Reka UI** | Uslubi yo‘q komponentlar: faqat xatti-harakati | Klaviatura va ekran o‘qigich bilan ishlashi tayyor | Hamma uslubni o‘zingiz yozasiz |

::: api const { t, locale } = useI18n() · t(kalit, parametrlar, son) ¦ vue-i18n / @nuxtjs/i18n
Saytni bir necha tilda chiqaradi. Kodda matn o‘rniga **kalit** yoziladi (`tasks.title`), matnning o‘zi har til uchun alohida faylda turadi. `t` — kalit bo‘yicha matnni oladi. `locale` — hozirgi til, uni o‘zgartirsangiz, hamma matn almashadi.

```json [i18n/locales/uz.json]
{
  "tasks": {
    "title": "Vazifalar",
    "count": "Vazifa yo‘q | {n} ta vazifa | {n} ta vazifa",
    "assigned": "{name} ga biriktirildi"
  }
}
```

```ts
const { t, locale } = useI18n()
t('tasks.title')                                   // 'Vazifalar'
t('tasks.count', tasks.value.length)               // ko‘plik shakli: son bo‘yicha tanlanadi
t('tasks.assigned', { name: user.name })           // parametr
locale.value = 'ru'
```

**Qachon:** O‘zbekistondagi ko‘p loyihalarda: o‘zbek, rus, ingliz tillari kerak bo‘ladi. Boshidan kalitlar bilan yozing: keyin yuzlab matnni koddan ajratib olish ancha qimmat. Sana va sonlar uchun `Intl` (2-bob) yoki `$d`, `$n`.

**Tipik xato:** tarjima matniga HTML qo‘shib, `v-html` bilan chiqarish — begona kod ishlab ketishiga yo‘l ochiladi. Ichida havola kerak bo‘lsa, `<i18n-t>` komponentidan foydalaning.
:::

## Tipik xatolar

| Kodda nima bor | Nima bo‘ladi | Qanday yozish kerak |
|---|---|---|
| `const { user } = useAuthStore()` | Qiymat yangilanmaydi | `storeToRefs` |
| Hamma ma’lumot Pinia’da | Eskirgan ro‘yxat, ortiqcha kod | Serverdan kelgani uchun `useFetch` yoki Pinia Colada |
| Filtr faqat `ref` da | Sahifa yangilansa yo‘qoladi, havola bilan ulashib bo‘lmaydi | `route.query` |
| `const id = route.params.id` | Boshqa vazifaga o‘tilganda eski `id` qoladi | `computed` yoki `watch(() => route.params.id)` |
| `router.push` dan keyin darhol `route` o‘qilgan | Eski qiymat | `await router.push(...)` |
| Guard har doim `login` ga yuboradi | Cheksiz aylanish, oq sahifa | `to.name !== 'login'` shartini qo‘shish |
| Token `localStorage` da | Begona skript o‘g‘irlaydi | `HttpOnly` cookie |
| Forma faqat brauzerda tekshirilgan | Serverga noto‘g‘ri ma’lumot tushadi | O‘sha sxema serverda ham |

## Yangi relizlar

::: new Pinia 4 — 2026-yil iyul
Paket endi faqat ESM ko‘rinishida; `@vue/devtools-api` ni alohida o‘rnatish kerak; xato va ogohlantirish matnlari aniqroq. Store yozish usuli deyarli o‘zgarmagan.
:::

| Paket | Hozirgi versiya | Asosiy yangilik |
|---|---|---|
| Vue Router | 5.6 | Sahifalarni fayllardan yaratish va route tiplari ichida (5.0 — 2026-yil yanvar) |
| Pinia | 4.1 | Faqat ESM, aniqroq xatolar |
| Pinia Colada | 2.0 | Serverdan kelgan ma’lumot uchun Pinia ustiga qurilgan qatlam |
| VueUse | 15.1 | 15.0 — 2026-yil sentyabr |
| Nuxt UI | 4.13 | Tailwind v4 va Reka UI asosida |
| VeeValidate | 4.15 (5.0 — beta) | 5-versiya Zod 4 sxemasini to‘g‘ridan-to‘g‘ri qabul qiladi |

## Mashqlar

:::: ex oson | Guard yozing
`requiresAuth` meta bilan belgilangan sahifalarga kirmagan foydalanuvchi kirsa, `/login?next=<asl yo‘l>` ga yo‘naltiring. Kirgan foydalanuvchi `/login` ga kirsa — bosh sahifaga.
::: ans
```ts
router.beforeEach(to => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.user) return { name: 'login', query: { next: to.fullPath } }
  if (to.name === 'login' && auth.user) return { path: '/' }
})
```
:::
::::

:::: ex o‘rta | Ochiq yo‘naltirishni yoping
Login’dan keyin `router.push(route.query.next as string)` qilinmoqda. Hujumchi qanday havola yuboradi va qanday tuzatasiz?
::: ans
`/login?next=https://evil.uz` yoki `?next=//evil.uz` — login’dan keyin foydalanuvchi soxta saytga o‘tadi (fishing). Tuzatish:
```ts
const next = typeof route.query.next === 'string' && route.query.next.startsWith('/') && !route.query.next.startsWith('//')
  ? route.query.next : '/'
await router.push(next)
```
:::
::::

:::: ex oson | `storeToRefs`
Nega quyidagi kodda `pending` hech qachon yangilanmaydi? Tuzating.
```ts
const { pending, load } = useBoardStore()
```
::: ans
Store — `reactive` obyekt; undan destructure qilingan `pending` oddiy boolean nusxa. Tuzatish: `const board = useBoardStore(); const { pending } = storeToRefs(board); const { load } = board`.
:::
::::

:::: ex o‘rta | Holat joyini tanlang
Har biri qayerda saqlanishi kerak:

- **a)** joriy foydalanuvchi profili
- **b)** vazifalar ro‘yxati
- **c)** “faqat menga biriktirilganlar” filtri
- **d)** yon panel yig‘ilganmi
- **e)** yangi vazifa formasining qoralamasi
- **f)** dropdown ochiqmi
::: ans
(a) Pinia (global mijoz holati, serverdan bir marta olinadi). (b) server holati — `useFetch` / Pinia Colada. (c) `route.query` — ulashsa bo‘ladi. (d) Pinia + `useStorage` (foydalanuvchi sozlamasi). (e) forma composable’i (kerak bo‘lsa `sessionStorage` qoralamasi). (f) komponent ichidagi `ref`.
:::
::::

:::: ex qiyin | Optimistic update
Kanban’da kartani ustunga ko‘chirish darhol ko‘rinishi kerak, lekin server rad etsa (409 — versiya eskirgan) karta joyiga qaytishi va foydalanuvchiga xabar chiqishi kerak. Store action’ini yozing.
::: ans
Bobdagi `move` action’i asos. Qo‘shimcha: `catch (e)` ichida `if (e?.statusCode === 409) { toast('Vazifa boshqa foydalanuvchi tomonidan o‘zgartirilgan. Yangilandi.'); await load(projectId) }` — eski holatga qaytish bilan birga eng so‘nggi ma’lumotni yuklash. Muhim: yangi massiv yaratish (`with`) — reaktivlik va DevTools tarixi uchun.
:::
::::

:::: ex o‘rta | URL bilan sinxron filtr
`status` va `q` filtrlari URL bilan sinxron bo‘lsin: URL’dan o‘qilsin, o‘zgarganda URL yangilansin (tarixga yozuv qo‘shmasdan), bo‘sh qiymatlar URL’da ko‘rinmasin.
::: ans
```ts
const route = useRoute(), router = useRouter()
const status = computed({
  get: () => (route.query.status as TaskStatus | undefined) ?? 'all',
  set: v => router.replace({ query: { ...route.query, status: v === 'all' ? undefined : v } }),
})
const q = ref((route.query.q as string) ?? '')
watchDebounced(q, v => router.replace({ query: { ...route.query, q: v || undefined } }), { debounce: 300 })
```
Kiruvchi query’ni Zod bilan tekshirish (3-bob) qo‘shimcha himoya beradi.
:::
::::

:::: ex oson | VueUse’dan toping
Qaysi VueUse funksiyasi mos:

- **a)** foydalanuvchi boshqa tabga o‘tsa, polling to‘xtasin
- **b)** “Nusxalandi!” belgisi
- **c)** modal tashqarisiga bosilganda yopilish
- **d)** izoh vaqti “3 daqiqa oldin”
- **e)** 10 000 qatorli log
::: ans
(a) `useDocumentVisibility` (+ `useIntervalFn` ning `pause/resume`). (b) `useClipboard` (`copied`). (c) `onClickOutside`. (d) `useTimeAgo`. (e) `useVirtualList`.
:::
::::

:::: ex o‘rta | Setup store’da `$reset`
Logout’dan keyin barcha store’lar tozalanishi kerak. Setup store’da `$reset()` chaqirilsa xato chiqyapti. Sababi va yechimi?
::: ans
Avtomatik `$reset` faqat option store’larda bor, chunki ular boshlang‘ich `state()` funksiyasini biladi. Setup store’da `$reset` ni o‘zingiz yozib qaytarasiz (bobdagi misol). Hamma store’lar uchun: Pinia plagini orqali har store’ning boshlang‘ich holatini `structuredClone` bilan saqlab, `$reset` qo‘shish; yoki logout’da sahifani to‘liq yangilash (eng ishonchli).
:::
::::

:::: ex qiyin | Server xatolarini formaga ulang
API validatsiya xatosida `422` va `{ errors: { title: 'Bu nom band', dueDate: 'O‘tgan sana' } }` qaytaradi. Yuqoridagi `useTaskForm` bilan bu xatolar tegishli maydonlar ostida chiqishini va boshqa xatolar umumiy xabar bo‘lishini ta’minlang. Template qismini yozing.
::: ans
Composable 422 ni `errors` ga yozadi; qolganini `throw` qiladi. Template:
```vue
<form @submit.prevent="onSubmit().catch(() => (formError = 'Saqlab bo‘lmadi, qayta urinib ko‘ring'))">
  <input v-model="values.title" :aria-invalid="!!errors.title">
  <p v-if="errors.title" class="err">{{ errors.title }}</p>
  <input v-model="values.dueDate" type="date">
  <p v-if="errors.dueDate" class="err">{{ errors.dueDate }}</p>
  <p v-if="formError" role="alert">{{ formError }}</p>
  <button :disabled="saving">Saqlash</button>
</form>
```
:::
::::

:::: ex o‘rta | Kutubxona tanlash
Ichki admin panel: 40 ta CRUD sahifa, murakkab jadvallar (filtr, eksport), dizayner yo‘q, muddat qisqa. Mijozlar uchun ochiq sayt: kuchli brend dizayni, SEO. Har biriga UI yondashuvini tanlang.
::: ans
Admin panel: tayyor to‘liq to‘plam — PrimeVue yoki Nuxt UI (jadval, forma, dialoglar tayyor), formalar uchun FormKit/VeeValidate. Ochiq sayt: Tailwind + headless (Reka UI) yoki shadcn-vue — dizayn to‘liq nazoratda, bundle kichik. Ikkala holatda ham tanlovni ADR’da yozing.
:::
::::

:::: ex o‘rta | Kesh kalitini tuzating
Pinia Colada bilan yozilgan kodda filtr o‘zgartirilganda ro‘yxat yangilanmayapti. Sababi va tuzatilgan kodni yozing.
```ts
const { data } = useQuery({
  key: ['tasks'],
  query: () => api.listTasks(projectId.value, { status: filters.status, q: filters.q }),
})
```
::: ans
Kalit statik (`['tasks']`) — loyiha yoki filtr o‘zgarsa ham kalit bir xil, shuning uchun kesh “yangi” hisoblanadi va qayta so‘ralmaydi; turli loyihalar ma’lumoti ham aralashadi. So‘rovga ta’sir qiladigan har bir parametr kalitda bo‘lishi kerak va kalit reaktiv bo‘lishi uchun funksiya:
```ts
const q = refDebounced(toRef(filters, 'q'), 300)
const { data } = useQuery({
  key: () => ['tasks', projectId.value, { status: filters.status, q: q.value }],
  query: () => api.listTasks(projectId.value, { status: filters.status, q: q.value }),
})
```
`refDebounced` — har harfda yangi so‘rov ketmasligi uchun.
:::
::::

:::: ex oson | `useEventListener` ga o‘tkazing
Quyidagi kodni VueUse bilan qisqartiring va qaysi xato xavfi yo‘qolishini ayting.
```ts
onMounted(() => window.addEventListener('resize', onResize))
onUnmounted(() => window.removeEventListener('resize', onResize))
```
::: ans
`useEventListener(window, 'resize', onResize, { passive: true })` — listener komponent yo‘q qilinganda o‘zi olib tashlanadi. Yo‘qolgan xavf: `removeEventListener` ni unutish yoki unga boshqa funksiya havolasini berish (masalan, inline arrow) — natijada listener’lar ko‘payib ketishi. O‘lcham kerak bo‘lsa, yanada qisqasi: `const { width } = useWindowSize()`.
:::
::::

::: q
1. `route.params` va `route.query` qanday farq qiladi; nega ularni `computed` yoki getter orqali o‘qish kerak?
   = `params` — yo‘lning bir qismi (`/projects/:id`): odatda majburiy va resursni aniqlaydi. `query` — `?status=done&page=2`: ixtiyoriy, filtr va ko‘rinish uchun. Ikkalasi ham satr. `/projects/1` dan `/projects/2` ga o‘tilganda Vue komponentni qayta ishlatadi va `setup` qaytadan ishlamaydi; qiymatni bir marta o‘zgaruvchiga olsangiz, eski `id` qolib ketadi. Shuning uchun `computed(() => Number(route.params.id))`.
2. `router.push` va `router.replace` qachon ishlatiladi?
   = `push` tarixga yangi yozuv qo‘shadi — “orqaga” tugmasi ishlaydi; oddiy o‘tishlar uchun. `replace` joriy yozuvni almashtiradi: login’dan keyin qaytarish, noto‘g‘ri URL’ni to‘g‘rilash, har harfda o‘zgaradigan qidiruv filtri. Aks holda “orqaga” foydalanuvchini o‘sha oraliq holatlarga qaytarib tashlayveradi.
3. Route guard nima uchun xavfsizlik vositasi emas?
   = Guard foydalanuvchining brauzerida ishlaydi: uni DevTools’da chetlab o‘tish yoki API’ga to‘g‘ridan-to‘g‘ri `curl` bilan murojaat qilish mumkin. U faqat qulaylik — huquqi yo‘q odamga bo‘sh sahifani ko‘rsatmaslik. Ma’lumotni har so‘rovda server o‘zi himoya qiladi.
4. Setup store’da state, getter va action qanday yoziladi? Nega `storeToRefs` kerak?
   = `ref()` — state, `computed()` — getter, oddiy funksiya — action; hammasini `return` qilasiz. Store — reaktiv obyekt, shuning uchun `const { tasks } = store` qiymatni uzib oladi va UI yangilanmaydi. `storeToRefs(store)` state va getter’larni ref qilib beradi; action’larni esa oddiy destructure qilish mumkin.
5. Server holati va mijoz holati nima uchun alohida boshqariladi? Kesh kalitiga nima kiradi?
   = Server holati — boshqa joydagi ma’lumotning **nusxasi**: eskiradi, uni yangilash, takroriy so‘rovlarni birlashtirish, xato va kesh kerak. Mijoz holati faqat shu ilovaga tegishli: ochiq panel, tanlangan qator. Birinchisini Pinia Colada, TanStack Query yoki `useFetch`, ikkinchisini `ref` yoki Pinia boshqaradi. Kesh kalitiga natijaga ta’sir qiladigan **hamma** narsa kiradi: `['tasks', projectId, status, page]`. Bittasi tushib qolsa, boshqa filtrning natijasi ko‘rinadi.
6. Qaysi holatlarni URL’da saqlash kerak?
   = Havola ulashilganda, sahifa yangilanganda yoki “orqaga” bosilganda saqlanishi kerak bo‘lganlarini: tanlangan resurs, filtr, qidiruv, saralash, sahifa raqami, ochiq tab. URL’ga qo‘yilmaydi: token va shaxsiy ma’lumot, yozilayotgan forma matni, bir lahzalik UI holati.
7. VueUse’ning qaysi composable’lari tozalashni o‘zi qiladi va bu nega muhim?
   = `useEventListener`, `useIntervalFn`, `useTimeoutFn`, `useIntersectionObserver`, `useResizeObserver`, `useWebSocket` — deyarli hammasi: komponent yo‘q qilinganda listener, taymer va kuzatuvchini o‘zi o‘chiradi. Qo‘lda `addEventListener` yozib, olib tashlashni unutsangiz, sahifalar orasida yurgan sari listener’lar ko‘payadi: xotira sizadi va o‘chgan komponent kodi ishlayveradi.
8. Nega mijoz validatsiyasi yetarli emas?
   = U faqat qulaylik: xatoni darhol ko‘rsatadi va keraksiz so‘rovni kamaytiradi. So‘rovni brauzersiz ham yuborish mumkin (`curl`, DevTools), shuning uchun haqiqiy tekshiruv — serverda. Eng qulayi — bitta Zod sxemasini ikkala tomonda ishlatish.
:::

::: src
- [Vue Router documentation](https://router.vuejs.org/)
- [Vue Router: Migrating from v4 to v5](https://router.vuejs.org/guide/migration/v4-to-v5)
- [Pinia documentation](https://pinia.vuejs.org/)
- [Pinia Colada](https://pinia-colada.esm.dev/)
- [VueUse functions](https://vueuse.org/functions.html)
- [VeeValidate](https://vee-validate.logaretm.com/v4/)
- [Nuxt UI](https://ui.nuxt.com/)
- [Vue I18n](https://vue-i18n.intlify.dev/)
:::
