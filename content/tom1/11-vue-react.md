---
num: 11
title: Vue va React, Nuxt va Next: farqlar va qachon qaysi biri
short: Vue va React
en: Vue vs React, Nuxt vs Next
zone: blue
zonename: Ma’lumotnoma
roadmap: istalgan vaqtda · ish bozori uchun
time: 3–4 soat
versions: Vue 3.5 · React 19.3 · Nuxt 4.7 · Next.js 16.5
lead: React — Vue kabi sayt ekranini yozadigan kutubxona, dunyoda eng ko‘p ishlatiladigani. Vue’ni bilsangiz, React’dagi ko‘p narsa tanish: nomi boshqa, vazifasi bir xil. Bobda qaysi narsa nimaga to‘g‘ri kelishi, yonma-yon kod, Vue’dan o‘tganda ko‘p qilinadigan xatolar va Nuxt bilan Next.js farqi ko‘rsatiladi.
---

::: oddiy laptop / Vue / o‘zi kuzatadi | laptop:code / React / qayta chizadi | odam / Siz / tanlaysiz
Avtomat va mexanik uzatmali mashina: ikkalasi ham olib boradi, oyoq harakati boshqacha. Vue o‘zgarganini o‘zi sezadi, React esa qismni qaytadan chizib, farqini topadi. Birini bilgan odam ikkinchisini bir haftada o‘rganadi, faqat eski odat xalaqit beradi.
- React kodini o‘qiysiz va yozasiz
- Ikkalasining farqini misolda aytasiz
- Ish uchun qaysi biri mosligini asoslaysiz
:::

## Asosiy farq: o‘zgarish qanday tarqaladi

Ikkalasi ham bir xil ish qiladi: ma’lumot o‘zgarsa, ekranni yangilaydi. Farq — **buni qanday bilishida**. Vue har qiymatni kim o‘qiganini kuzatadi va faqat o‘shani yangilaydi. React kuzatmaydi: ma’lumot egasi bo‘lgan komponentni va uning ichidagilarni qaytadan ishlatib, natijani solishtiradi.

| | Vue 3 | React 19 |
|---|---|---|
| O‘zgarishni qanday biladi | Qiymatni kim o‘qiganini yozib boradi | `setState` chaqirilganda komponent funksiyasini qaytadan ishlatadi |
| Qiymatni o‘zgartirish | To‘g‘ridan-to‘g‘ri: `task.status = 'done'` | Yangi nusxa berish kerak: `setTasks(prev => prev.map(…))` |
| Ko‘rinish qayerda yoziladi | HTML’ga o‘xshash `<template>` | **JSX** — JavaScript ichidagi teglar |
| Komponent kodi necha marta ishlaydi | **Bir marta** (`setup`) | **Har yangilanishda** |
| Ortiqcha hisobni kamaytirish | O‘zi: `computed` natijani saqlaydi | React Compiler o‘zi qiladi; busiz `useMemo`, `useCallback` |
| Sahifalar va umumiy ma’lumot | Router va Pinia — Vue jamoasiniki | Boshqa jamoalar kutubxonalari: React Router, Zustand |
| Ustiga qurilgan freymvork | Nuxt | Next.js, React Router v7, TanStack Start |

::: sim rerender | Bitta o‘zgarishdan keyin nechta komponent qaytadan ishlaydi? React Compiler’ni yoqib ham solishtiring.
:::

## Tushunchalar xaritasi

Vue’dagi narsaning React’dagi nomi. Chapdagini bilsangiz, o‘ngdagisi nima qilishini ham bilasiz:

| Vue | React | Farqi |
|---|---|---|
| `ref(0)`, `reactive({})` | `useState(0)`, `useReducer` | React’da qiymat faqat maxsus funksiya (`setX`) bilan o‘zgaradi |
| `computed(() => …)` | Oddiy ifoda yoki `useMemo` | Komponent har safar qayta ishlagani uchun oddiy ifoda yetadi |
| `watch` / `watchEffect` | `useEffect(cb, [deps])` | Nimani kuzatishni React’da **o‘zingiz** yozasiz |
| `onMounted` / `onUnmounted` | `useEffect(() => { …; return cleanup }, [])` | Bitta funksiya ikkalasini qiladi: `return` — tozalash |
| `defineProps` / `defineEmits` | Props va funksiya-prop (`onChange`) | Xabar yuborish o‘rniga ota bergan funksiya chaqiriladi |
| `v-model` | `value` + `onChange` | Ikkisini alohida yozasiz |
| Slot | `children` yoki oddiy prop | Nomli slot — `header={<X/>}` |
| `provide` / `inject` | `createContext` + `useContext` yoki `use` | |
| Composable (`useX`) | Custom hook (`useX`) | `if` ichida chaqirib bo‘lmaydi |
| `v-if` / `v-for` | `cond && <X/>`, `items.map(i => <X key={i.id}/>)` | Oddiy JavaScript bilan yoziladi |
| `<Teleport>` | `createPortal` | |
| `<KeepAlive>` | `<Activity mode="hidden">` (React 19.2) | |
| `<Suspense>` | `<Suspense>` | React’da ma’lumot yuklashda ko‘p ishlatiladi |
| `defineExpose` + template ref | `ref` — oddiy prop, `useImperativeHandle` | |
| Pinia | Zustand, Redux Toolkit, Jotai | |
| Pinia Colada / `useFetch` | TanStack Query, SWR | |
| VueUse | usehooks-ts, react-use | |
| `<style scoped>` | CSS Modules, Tailwind | |

## Yonma-yon: bitta komponent ikki usulda

Vazifalar ro‘yxati va holat bo‘yicha filtr. Ikkala kod ham bir xil ekran beradi. `Filter` — `TaskStatus | 'all'`, `save()` — qiymatni `localStorage` ga yozadigan kichik funksiya.

:::: cols
::: col Vue
```vue
<script setup lang="ts">
const props = defineProps<{ tasks: Task[] }>()
const emit = defineEmits<{ toggle: [string] }>()
const filter = ref<Filter>('all')

const visible = computed(() =>
  filter.value === 'all'
    ? props.tasks
    : props.tasks.filter(
        t => t.status === filter.value))

watch(filter, f => save('filter', f))
</script>

<template>
  <select v-model="filter">
    <option value="all">Hammasi</option>
    <option value="todo">Qilinadi</option>
  </select>
  <p v-if="!visible.length">Vazifa yo‘q</p>
  <ul v-else>
    <li v-for="t in visible" :key="t.id"
      @click="emit('toggle', t.id)">
      {{ t.title }}
    </li>
  </ul>
</template>
```
:::
::: col React
```tsx
type Props = {
  tasks: Task[]
  onToggle: (id: string) => void
}

export function TaskList(
  { tasks, onToggle }: Props) {
  const [filter, setFilter] =
    useState<Filter>('all')

  const visible = filter === 'all'
    ? tasks
    : tasks.filter(
        t => t.status === filter)

  useEffect(() => {
    save('filter', filter)
  }, [filter])

  return (<>
    <select value={filter} onChange={e =>
      setFilter(e.target.value as Filter)}>
      <option value="all">Hammasi</option>
      <option value="todo">Qilinadi</option>
    </select>
    {visible.length === 0
      ? <p>Vazifa yo‘q</p>
      : <ul>{visible.map(t =>
          <li key={t.id}
            onClick={() => onToggle(t.id)}>
            {t.title}
          </li>)}
        </ul>}
  </>)
}
```
:::
::::

**Farqni kodda toping:**

- **Filtr.** Vue: `ref` va `v-model` — bitta bog‘lash. React: `useState`, `value` va `onChange` — uchtasi alohida.
- **Ko‘rinadigan ro‘yxat.** Vue: `computed`. React: oddiy `const visible = …`, chunki funksiya har safar qaytadan ishlaydi.
- **Saqlash.** Vue: `watch(filter, …)`. React: `useEffect(…, [filter])` — kvadrat qavsda nima o‘zgarganda ishlashi yoziladi.
- **Bosilganini aytish.** Vue: `emit('toggle', t.id)`. React: ota bergan `onToggle(t.id)` funksiyasini chaqirish.

### Holatni yangilash: mutable va immutable

Vue’da massivga element qo‘shsangiz, u buni sezadi. React sezmaydi: unga **yangi massiv** berish kerak, eskisini o‘zgartirsangiz, ekran yangilanmaydi.

```ts
// Vue — reaktiv proxy o‘zgarishni o‘zi sezadi
tasks.value.push(newTask)
tasks.value.find(t => t.id === id)!.status = 'done'

// React — yangi massiv/obyekt yaratish shart, aks holda render bo‘lmaydi
setTasks(prev => [...prev, newTask])
setTasks(prev => prev.map(t => (t.id === id ? { ...t, status: 'done' } : t)))
```

## React’ga o‘tayotgan Vue dasturchisi uchun tuzoqlar

Vue’da to‘g‘ri bo‘lgan odat React’da jim xato beradi: kod ishlaydi, lekin ekran yangilanmaydi yoki keragidan ko‘p chiziladi. Eng ko‘p uchraydiganlari shular.

| Nima yoziladi | Nima bo‘ladi | Qanday yozish kerak |
|---|---|---|
| `tasks.push(x); setTasks(tasks)` | Massiv o‘sha-o‘sha, React o‘zgarishni ko‘rmaydi | Yangi massiv: `[...tasks, x]` |
| `setCount(count + 1)` ikki marta | +2 emas, +1: ikkalasi ham eski `count` ni o‘qidi | `setCount(c => c + 1)` |
| `useEffect` ro‘yxatida qiymat unutilgan | Ichida eski qiymat qolib ketadi; ortiqchasi bo‘lsa, to‘xtovsiz aylanadi | ESLint `react-hooks` qoidalari yordam beradi |
| `if (x) useState()` | React hook’larni tartibi bilan taniydi, tartib buziladi | Hook’lar doim funksiya boshida |
| `useEffect(() => setVisible(filter(tasks)), [tasks])` | Ekran ikki marta chiziladi | Oddiy `const visible = …` |
| `key` ga tartib raqami | Yozilgan matn boshqa qatorga o‘tib qoladi | `id` (Vue’da ham shunday) |
| Ishlab chiqishda effekt ikki marta ishlaydi | Xato emas: React tozalash to‘g‘ri yozilganini tekshiryapti | `return` da tozalash funksiyasini yozish |

::: tip React’da nima osonlashdi
**React Compiler** ortiqcha hisobni o‘zi kamaytiradi, `useMemo` va `useCallback` kam kerak bo‘ladi. **`use()`** Promise va Context qiymatini o‘qiydi. **Actions** (`useActionState`, `useOptimistic`, `<form action={fn}>`) — forma yuborish va natijani oldindan ko‘rsatish uchun tayyor. **`ref`** endi oddiy prop, `forwardRef` kerak emas.
:::

## Nuxt va Next.js

Nuxt — Vue uchun, Next.js — React uchun. Ikkalasi ham sahifani serverda tayyorlaydi, papkalardan manzil yasaydi va o‘z serveri bor.

| Mavzu | Nuxt 4.7 | Next.js 16.5 (App Router) |
|---|---|---|
| Asosi | Vue, Vite 8, Nitro server | React, Turbopack |
| Manzillar | `app/pages/` dagi fayllar | `app/` dagi papkalar: `page.tsx`, `layout.tsx` |
| Ma’lumot yuklash | `useFetch`, `useAsyncData` | Komponentning o‘zi serverda `await fetch()` qiladi (**Server Components**) |
| Ma’lumotni o‘zgartirish | `server/api` manziliga `$fetch` | Formadan to‘g‘ridan-to‘g‘ri server funksiyasi (**Server Actions**, `'use server'`) |
| Sahifani saqlab qo‘yish | `routeRules`: `prerender`, `swr`, `isr` | `'use cache'`, `cacheLife` |
| Server | `server/api`, `server/middleware` | `route.ts`, `proxy.ts` (ilgari `middleware.ts`) |
| Umumiy ma’lumot | `useState`, Pinia | Context, Zustand |
| Qayerda ishlaydi | Node, Docker, Vercel, Netlify, Cloudflare, oddiy fayllar | Vercel’da eng to‘liq; Node va Docker’da ham |
| Qo‘shimchalar | Bitta qator bilan ulanadigan modullar | npm paketlar, ko‘proq qo‘lda sozlanadi |
| O‘rganish | Tez boshlanadi | Qaysi kod serverda, qaysi brauzerda ekanini doim o‘ylash kerak |
| Ish | Vakansiya kamroq, raqobat ham kam | Eng ko‘p vakansiya |

::: why Server Components — eng katta farq
Next.js’da komponent odatda **faqat serverda** ishlaydi, brauzerga tayyor natijasi boradi, kodi bormaydi. Tugmasi bor komponentga `'use client'` yoziladi. Nuxt’da esa har komponent avval serverda chiziladi, keyin brauzerda jonlanadi. Next.js’da brauzerga kamroq kod ketishi mumkin, lekin chegarani doim kuzatish kerak. Bu usulning o‘z xavflari ham bor (9-bob, React2Shell).
:::

## Qachon qaysi birini tanlash

Ikkalasi bilan ham istalgan saytni qursa bo‘ladi. Tanlov texnikadan ko‘ra vaziyatga bog‘liq: jamoa nimani biladi, kim xizmat ko‘rsatadi va qaysi tayyor kutubxona kerak.

| Vaziyat | Tavsiya | Nega |
|---|---|---|
| Jamoa Vue biladi, kirib ishlatiladigan xizmat | **Nuxt** | Tez boshlanadi, hammasi bir joyda |
| Matnli sayt va biroz tugma | Ikkalasi ham | Jamoa nimani bilsa, shu |
| Katta kompaniya, ko‘p odam yollanadi | Next.js | React dasturchi topish oson |
| Mobil dastur ham kerak (React Native) | React va Next.js | Bitta bilim ikkalasiga yetadi |
| Vercel’da ishlaydi | Next.js | Yangiliklar avval unga chiqadi |
| O‘z serveringiz, Docker | Nuxt | Bitta platformaga bog‘lanmagan |
| Yangi o‘rganayotganlar ko‘p | Vue/Nuxt | Chalkashtiradigan joyi kamroq |

::: rule Xulosa
Tanlov jamoa, ish bozori va bor kodga bog‘liq, “qaysi biri tezroq”ga emas. Ikkalasi ham jiddiy loyihaga tayyor. Bu qo‘llanma Vue va Nuxt’ga qurilgan, lekin React kodini o‘qiy olish va oddiy komponent yozish ish topishda yordam beradi.
:::

## Xavfsizlik bo‘yicha solishtirish

| Mavzu | Vue / Nuxt | React / Next.js |
|---|---|---|
| Matnni xavfsiz chiqarish | `{{ }}` — o‘zi | `{value}` — o‘zi |
| HTML qo‘yish (xavfli) | `v-html` | `dangerouslySetInnerHTML={{ __html }}` |
| `javascript:` bilan boshlangan havola | To‘xtatmaydi, o‘zingiz tekshirasiz (`safeUrl`, 4-bob) | React 19 `href` va `src` da to‘xtatadi |
| Trusted Types | Sinab ko‘rish kerak | React 19.3 dan ishlaydi |
| Serverdagi xavflar | Server funksiyalari, sahifadagi ma’lumot, islands | Server Components, Server Actions |
| Ruxsatni tekshirish | Har `server/api` faylida | Har Server Action’da: uni **istalgan odam chaqira oladi** |
| Sozlamalar | `runtimeConfig` — server, `public` — hammaga | `process.env` — server, `NEXT_PUBLIC_*` — hammaga |

## Yangiliklar

::: new React 19.3 (2026-yil 9-sentyabr) va Next.js 16.3–16.5
**React 19.3:** sahifa o‘tishini silliq ko‘rsatadigan `<ViewTransition>` barqaror, Trusted Types bilan ishlaydi. **Next.js 16** (2025-yil oktyabr): Turbopack odatiy, `'use cache'`, `proxy.ts`. **16.3** (2026-yil avgust): sahifalar orasida darhol o‘tish, TypeScript 7 bilan tekshirish. **16.4** — 2026-yil 6-oktyabr. **16.5** (2026-yil 2-dekabr): birinchi yig‘ish taxminan 4 baravar tez, `'use cache: remote'` keshi yangi versiya chiqqanda ham saqlanadi.
:::

::: sec Next.js 16.5.2 — xavfsizlik relizi (2026-yil 15-dekabr)
Sakkizta zaiflik yopildi, beshtasi jiddiy: Server Action orqali kalit chiqib ketishi, HEAD so‘rovi va rasm xizmati orqali serverni to‘xtatib qo‘yish. Versiyangiz `16.5.2` yoki `15.5.31` dan past bo‘lsa, yangilang.

Jamoa yana bir muhim narsani aytdi: `proxy.ts` (middleware) ni chetlab o‘tish endi zaiflik **hisoblanmaydi**, chunki u ruxsat tekshiradigan joy emas. Ruxsatni ma’lumot beriladigan joyda tekshiring. Nuxt’da ham qoida shu.
:::

| Hozirgi versiya (2026-yil dekabr) | Vue tomonda | React tomonda |
|---|---|---|
| Kutubxona | Vue 3.5.x (3.6 — sinovda) | React 19.3.x |
| Freymvork | Nuxt 4.7 | Next.js 16.5 |
| Tezlashtirish yo‘li | Vapor Mode: sahifa tavsifisiz ishlash | React Compiler: ortiqcha hisobni o‘zi olib tashlaydi |
| Router | Vue Router 5 | React Router 7, TanStack Router |

## Mashqlar

:::: ex oson | Tushunchani tarjima qiling
Vue’dagi quyidagilarning React ekvivalentini yozing: `computed`, `watch`, `onUnmounted`, `v-model`, `provide/inject`, `<Teleport>`.
::: ans
Renderda hisoblash yoki `useMemo`; `useEffect(cb, [dep])`; `useEffect` qaytargan cleanup funksiyasi; `value` + `onChange`; `createContext` + `use(Ctx)`/`useContext`; `createPortal`.
:::
::::

:::: ex oson | Nega render bo‘lmadi
```tsx
const [tasks, setTasks] = useState<Task[]>([])
function add(t: Task) { tasks.push(t); setTasks(tasks) }
```
Yangi vazifa ekranda ko‘rinmayapti. Nega va qanday tuzatiladi?
::: ans
React holat o‘zgarganini havola (`Object.is`) bo‘yicha aniqlaydi; `push` o‘sha massivni o‘zgartiradi, havola bir xil — render o‘tkazib yuboriladi. Tuzatish: `setTasks(prev => [...prev, t])`. Vue’da esa `tasks.value.push(t)` ishlaydi, chunki Proxy mutatsiyani kuzatadi.
:::
::::

:::: ex o‘rta | Stale closure
```tsx
function Timer() {
  const [s, setS] = useState(0)
  useEffect(() => { const id = setInterval(() => setS(s + 1), 1000); return () => clearInterval(id) }, [])
  return <p>{s}</p>
}
```
Hisoblagich 1 da to‘xtab qoladi. Sababi va ikki xil tuzatish?
::: ans
Effekt bir marta ishlaydi va `s` ning boshlang‘ich qiymatini (0) “ushlab qoladi” — har safar `0 + 1`. Tuzatish: 1) `setS(prev => prev + 1)` — eng yaxshisi; 2) `[s]` bog‘liqlik qo‘shish — har soniyada interval qayta yaratiladi. Vue’da bu muammo yo‘q: `setup` bir marta ishlaydi va `s.value` har doim joriy qiymatni o‘qiydi.
:::
::::

:::: ex o‘rta | Komponentni ko‘chiring
4-bobdagi `TaskCard` (props: `task`; emit: `status-change`; slot: `actions`) ni React’ga ko‘chiring.
::: ans
```tsx
type Props = { task: Task; onStatusChange: (id: string, s: TaskStatus) => void; actions?: React.ReactNode }
export function TaskCard({ task, onStatusChange, actions }: Props) {
  return (
    <article>
      <h3>{task.title}</h3>
      <button aria-label="Bajarildi deb belgilash" onClick={() => onStatusChange(task.id, 'done')}>✓</button>
      {actions}
    </article>
  )
}
```
Emit → callback prop, nomli slot → `ReactNode` prop.
:::
::::

:::: ex o‘rta | Composable → hook
`useDebouncedRef(value, 300)` composable’ining React hook ekvivalentini (`useDebouncedValue`) yozing.
::: ans
```ts
export function useDebouncedValue<T>(value: T, ms = 300) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), ms)
    return () => clearTimeout(id)
  }, [value, ms])
  return debounced
}
```
:::
::::

:::: ex o‘rta | Nuxt → Next.js
Nuxt’dagi `pages/projects/[id].vue` sahifasi `useFetch('/api/projects/' + id)` bilan ma’lumot yuklaydi. Next.js App Router’dagi ekvivalentini tavsiflang (fayl yo‘li va ma’lumot yuklash usuli).
::: ans
`app/projects/[id]/page.tsx` — async Server Component: `export default async function Page({ params }) { const { id } = await params; const project = await getProject(id); return <ProjectView project={project} /> }`. Ma’lumot serverda yuklanadi, `getProject` ichida ruxsat tekshiriladi; interaktiv qismlar `'use client'` komponentlarda. Yuklanish holati — `loading.tsx`, xato — `error.tsx`.
:::
::::

:::: ex oson | Xavfsiz HTML
Vue’dagi `<div v-html="sanitized" />` ning React ekvivalentini yozing. Nega React’da prop nomi shunchalik uzun?
::: ans
`<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }} />`. Nom ataylab “xavfli” deb qo‘yilgan — code review’da ko‘zga tashlanishi va dasturchi ikki marta o‘ylashi uchun. Sanitizatsiya ikkala framework’da ham dasturchining vazifasi.
:::
::::

:::: ex qiyin | Server Action xavfsizligi
```ts
'use server'
export async function deleteTask(id: string) { await db.task.delete({ where: { id } }) }
```
Bu Server Action’da qanday xavfsizlik muammolari bor va qanday tuzatiladi?
::: ans
Server Action — ommaviy POST endpoint: istalgan kishi istalgan `id` bilan chaqira oladi. Muammolar: autentifikatsiya yo‘q, ruxsat (vazifa foydalanuvchi tashkilotiga tegishlimi) yo‘q, `id` validatsiyasi yo‘q. Tuzatish: `const session = await auth(); if (!session) throw …; const { id: taskId } = z.object({ id: z.string().uuid() }).parse({ id }); const task = await db.task.findFirst({ where: { id: taskId, project: { orgId: session.orgId } } }); if (!task) throw new Error('Topilmadi'); await db.task.delete({ where: { id: task.id } })`. Nuxt’dagi `server/api` handler uchun ham xuddi shu qoidalar.
:::
::::

:::: ex o‘rta | Tanlovni asoslang
Kompaniya: 5 kishilik jamoa, 3 nafari Vue biladi, mahsulot — B2B CRM (login ortida), hosting — o‘z serverlari (Docker). Nuxt yoki Next.js? 4 ta argument bilan asoslang.
::: ans
Nuxt: 1) jamoaning ko‘pchiligi Vue biladi — o‘rganish vaqti tejaladi; 2) login ortidagi ilova — SEO ustunligi muhim emas, `routeRules` bilan `/app/**` uchun SSR yoki CSR; 3) o‘z serverlari — Nitro Node preset’i Docker’da sodda, platformaga bog‘lanish yo‘q; 4) rasmiy ekotizim (Nuxt UI, Auth Utils, Security) tez ishga tushiradi. Xavf: kelajakda yollash — React dasturchilari ko‘proq; buni ADR’da qayd etish.
:::
::::

:::: ex oson | Effekt kerakmi
React kodida: `const [full, setFull] = useState(''); useEffect(() => setFull(first + ' ' + last), [first, last])`. Bu yaxshi yechimmi?
::: ans
Yo‘q: ortiqcha holat va qo‘shimcha render, bir lahza eski qiymat ko‘rinadi. To‘g‘risi — renderda hisoblash: `const full = first + ' ' + last`. Vue’da bu `computed`. Qoida: boshqa holatdan hisoblanadigan qiymat — holat emas.
:::
::::

::: q
1. Vue va React o‘zgarishni qanday tarqatadi? “`setup` bir marta” va “render har safar” nimani anglatadi?
   = Vue’da `setup` komponent yaratilganda **bir marta** ishlaydi, keyin o‘zgargan `ref` o‘zini o‘qigan joylarni o‘zi yangilaydi. React’da holat o‘zgarganda komponent funksiyasi **boshidan oxirigacha qayta** ishlaydi va natija oldingisi bilan solishtiriladi. Shuning uchun React’da funksiya ichidagi har o‘zgaruvchi har render’da yangidan yaratiladi, hook tartibi va `useMemo` muhim; Vue’da esa `.value` va reaktivlikni uzib qo‘ymaslik.
2. React’da nega holatni immutable yangilash kerak?
   = React o‘zgarishni **havola** bo‘yicha aniqlaydi: `items.push(x); setItems(items)` da massiv o‘sha-o‘sha, demak render bo‘lmaydi. `setItems([...items, x])` yangi havola beradi. Immutable yangilash eski holatni ham buzmaydi — “ortga qaytarish” va memoizatsiya ishonchli ishlaydi.
3. Vue’dagi slot va emit React’da qanday ifodalanadi?
   = Slot — `children` yoki JSX qaytaradigan prop: `<Card footer={<Actions />}>…</Card>`; scoped slot — funksiya prop: `renderItem={task => <Row task={task} />}`. Emit — funksiya prop: `onSelect={id => …}`. React’da alohida mexanizm yo‘q: hammasi prop.
4. Server Components Nuxt’dagi SSR + hydration’dan nimasi bilan farq qiladi?
   = Nuxt’da komponent serverda chiziladi, keyin brauzerda **hydration** qilinadi — uning kodi baribir yuklanadi. Server Component faqat serverda ishlaydi: brauzerga kodi emas, natijasi boradi, interaktiv qism `'use client'` bilan alohida belgilanadi. JS kamroq bo‘lishi mumkin, lekin server va mijoz chegarasini doim o‘ylab yozasiz. Nuxt’dagi yaqin o‘xshashi — server islands.
5. Nuxt `routeRules` va Next.js Cache Components qaysi muammoni hal qiladi?
   = Har sahifa yoki uning qismi uchun **qayerda va qachon** render qilish hamda qancha keshlashni alohida belgilash. Nuxt’da buni route darajasida `routeRules` qiladi (`prerender`, `swr`, `isr`, `ssr: false`), Next.js’da esa `'use cache'` va `cacheLife` bilan funksiya yoki komponent darajasida. Shunda bitta ilovada landing statik, kabinet esa dinamik bo‘ladi.
6. Server Action nega ommaviy endpoint sifatida himoyalanishi kerak?
   = `'use server'` funksiyasi build’da oddiy HTTP endpoint’ga aylanadi: uni formasiz ham, istalgan argument bilan chaqirish mumkin. Shuning uchun har Server Action ichida API’dagidek uch narsa shart: kim ekanini aniqlash, argumentlarni sxema bilan tekshirish, aynan shu resursga ruxsatni tekshirish.
:::

::: src
- [React documentation](https://react.dev/learn)
- [React: You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [React Compiler](https://react.dev/learn/react-compiler)
- [Next.js 16 (2025-10-21)](https://nextjs.org/blog/next-16)
- [Next.js 16.5 (2026-12-02)](https://nextjs.org/blog/next-16-5)
- [Next.js: December 2026 Security Release](https://nextjs.org/blog/december-2026-security-release)
- [Next.js: Upgrading to version 16](https://nextjs.org/docs/app/guides/upgrading/version-16)
- [Vue.js: Reactivity in Depth](https://vuejs.org/guide/extras/reactivity-in-depth.html)
- [Nuxt documentation](https://nuxt.com/docs)
- [React: Critical Security Vulnerability in RSC (2025-12-03)](https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components)
:::
