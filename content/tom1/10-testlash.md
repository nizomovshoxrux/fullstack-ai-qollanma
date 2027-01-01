---
num: 10
title: Testlash: Vitest, Vue Test Utils, Playwright
short: Testlash
en: Testing the frontend
zone: navy
zonename: Muhandislik
roadmap: 3- va 31-haftalar · capstone
time: 10–12 soat
versions: Vitest 5.1 · @vue/test-utils 2.6 · @nuxt/test-utils 4.5 · MSW 3.0 · Playwright 1.66
lead: Test — kodingizni tekshiradigan kod. Uni bir marta yozasiz, keyin har o‘zgarishdan so‘ng bir buyruq bilan hammasi joyida ekanini bilasiz. Bobda Vitest, Vue Test Utils, MSW va Playwright funksiyalari alohida kartada tushuntiriladi, keyin nimani qaysi test bilan tekshirish kerakligi ko‘riladi.
---

::: oddiy laptop / Kod / o‘zgardi | konveyer / Testlar / tekshiradi | qulf / Reliz / ishonchli
Zavoddan chiqqan har lampa bir marta yoqib ko‘riladi. Mingtasini qo‘lda yoqib bo‘lmaydi, shuning uchun uni moslama qiladi. Test — kodingiz uchun shunday moslama: bir marta yozasiz, keyin har o‘zgarishdan so‘ng bir daqiqada hammasi joyida ekanini aytadi.
- Funksiya va komponentga test yozasiz
- Brauzerni o‘zi bosib yuradigan test ishlatasiz
- Nimani test qilish, nimani qilmaslikni bilasiz
:::

## Test turlari va ularning narxi

**Nega kerak.** Bitta joyni tuzatib, boshqa joyni bilmasdan buzib qo‘yish oson. Test buni foydalanuvchidan oldin aytadi. Testlar qanchalik katta qismni tekshirishiga qarab bo‘linadi:

| Tur | Nimani tekshiradi | Asbob | Tezligi | Misol |
|---|---|---|---|---|
| **Statik** | Kodni ishga tushirmasdan o‘qiydi | TypeScript, ESLint | Soniyalar | Nomda xato, noto‘g‘ri tip |
| **Unit** | Bitta funksiya | Vitest | Millisekund | Muddat o‘tganini to‘g‘ri hisoblaydimi |
| **Komponent** | Bitta komponent: nima chiqadi, bosilsa nima bo‘ladi | Vitest va Vue Test Utils | Tez | Ro‘yxat bo‘sh bo‘lsa, “Vazifa yo‘q” chiqadimi |
| **Integratsion** | Bir necha qism birga, soxta server bilan | Vitest va MSW | O‘rtacha | Sahifa ma’lumotni yuklab, ko‘rsatadimi |
| **E2E** | Butun sayt haqiqiy brauzerda | Playwright | Sekin | Kirish, vazifa yaratish, to‘lov |

::: rule Qancha test kerak
Maqsad — foiz emas, xotirjamlik. Tez testlar ko‘p bo‘lsin (unit va komponent), sekinlari kam: brauzerda faqat eng muhim 5–15 ta yo‘l. Kodning 100 foizini test bilan qoplashga urinish ko‘pincha foydasiz testlarga olib keladi.
:::

::: sim test-toplam | Sakkizta xato, uch tur test, ikki daqiqa vaqt. Muvozanatni topa olasizmi?
:::

## Vitest: asoslar

**Nima bu.** Vitest — testlarni ishga tushiradigan dastur. Loyihangizdagi Vite sozlamalarini o‘zi oladi, TypeScript’ni tushunadi. Test fayllari `*.test.ts` yoki `*.spec.ts` deb nomlanadi. Buyrug‘lari Jest bilan deyarli bir xil.

::: api describe(nom, fn) · it(nom, fn) / test(…) · expect(qiymat).matcher()
Testning uch qismi. `describe` — bir mavzudagi testlarni birga yig‘adi. `it` — bitta tekshiruv. `expect` — “natija shunday bo‘lishi kerak”. Test nomiga nima bo‘lishi kerakligini yozing: “muddati o‘tgan vazifa — overdue”.

```ts [app/utils/task-utils.test.ts]
import { describe, it, expect } from 'vitest'
import { isOverdue } from './task-utils'

describe('isOverdue', () => {
  const today = '2026-12-01'

  it('muddati o‘tgan va tugallanmagan vazifa — overdue', () => {
    expect(isOverdue({ dueDate: '2026-11-30', status: 'todo' }, today)).toBe(true)   // Arrange-Act-Assert
  })

  it('tugallangan vazifa — overdue emas', () => {
    expect(isOverdue({ dueDate: '2026-11-30', status: 'done' }, today)).toBe(false)
  })

  it.skip('hali yozilmagan holat', () => {})        // vaqtincha o‘tkazib yuborish
  it.todo('vaqt zonasi bilan')                      // reja
})
```

```bash
pnpm vitest              # watch rejim — fayl saqlanganda qayta ishlaydi
pnpm vitest run          # bir marta (CI)
pnpm vitest run task-utils   # nomi bo‘yicha filtrlash
pnpm vitest run --coverage
```

::: izoh
`const today = '2026-12-01'` :: Bugungi sana qo‘lda berilgan. Aks holda test ertaga boshqacha natija berardi.
`expect(isOverdue({ dueDate: '2026-11-30'…` :: Muddati kecha tugagan, bajarilmagan vazifa — funksiya `true` qaytarishi kerak. Boshqa narsa qaytsa, test yiqiladi.
`it.skip(` :: Bu testni vaqtincha o‘tkazib yuboradi.
`it.todo(` :: Hali yozilmagan test uchun eslatma.
`pnpm vitest run` :: Hamma testni bir marta ishlatadi (serverda). `run` siz — faylni saqlaganingizda qayta ishlaydi.
:::

**Tipik xato:** bitta `it` ichida ko‘p narsani tekshirish: birinchisi yiqilsa, qolgani tekshirilmaydi. Yana biri — `it.only` ni qoldirib ketish: serverda faqat shu bitta test ishlaydi.
:::

::: api it.each(jadval)('nom $maydon', (qator) => …)
Bitta testni turli qiymatlar bilan takrorlaydi. Har qator hisobotda alohida test bo‘lib ko‘rinadi.

```ts
it.each([
  { dueDate: '2026-11-30', status: 'done', expected: false },   // tugallangan
  { dueDate: null, status: 'todo', expected: false },            // muddat yo‘q
  { dueDate: '2026-12-01', status: 'todo', expected: false },    // bugun — hali emas
  { dueDate: '2026-11-30', status: 'todo', expected: true },
] as const)('$status, $dueDate → $expected', ({ expected, ...task }) => {
  expect(isOverdue(task, '2026-12-01')).toBe(expected)
})
```

**Qachon:** bir funksiyaning ko‘p holatlari: bo‘sh qiymat, chegara, noto‘g‘ri kirish.
:::

::: api toBe · toEqual · toMatchObject · toContain · toThrow · resolves / rejects
Natijani solishtirish usullari (ular **matcher** deyiladi).

| Matcher | Nimani tekshiradi |
|---|---|
| `toBe(x)` | Oddiy qiymat aynan tengmi: son, matn, `true` |
| `toEqual(obj)` / `toStrictEqual` | Obyekt yoki massivning ichi bir xilmi (`Strict` — `undefined` maydonlarni ham hisobga oladi) |
| `toMatchObject({ … })` | Obyektda shu maydonlar bormi, qolgani ahamiyatsiz |
| `toContain(x)`, `toHaveLength(n)` | Ichida bormi, uzunligi nechta |
| `toBeNull()`, `toBeUndefined()`, `toBeTruthy()` | Bo‘shmi |
| `toThrow(/xabar/)` | Xato tashlaydimi. Funksiyani o‘rab yozing: `expect(() => f()).toThrow()` |
| `await expect(p).resolves.toEqual(…)` / `.rejects.toThrow()` | Promise nima bilan tugaydi — **`await` shart** |
| `toHaveBeenCalledWith(…)`, `toHaveBeenCalledTimes(n)` | Soxta funksiya nima bilan va necha marta chaqirildi |
| `expect.any(String)`, `expect.objectContaining({…})` | “Istalgan matn”, “shu maydonlari bor obyekt” |
| `.not.` | Teskarisi: `expect(x).not.toBe(y)` |

```ts
expect(createTask('Dizayn')).toMatchObject({ title: 'Dizayn', status: 'todo', id: expect.any(String) })
expect(() => parsePriority('x')).toThrow(/noto‘g‘ri/)
await expect(api.update('t1', { version: 0 })).rejects.toMatchObject({ statusCode: 409 })
```

**Tipik xato:** obyektlarni `toBe` bilan solishtirish: ichi bir xil bo‘lsa ham ular ikki alohida obyekt, test yiqiladi. `toEqual` yozing.
:::

::: api vi.fn() · vi.spyOn(obj, 'metod') · mockReturnValue · mockResolvedValue
**Mock** — haqiqiy funksiya o‘rniga qo‘yiladigan soxtasi. U necha marta va nima bilan chaqirilganini yozib boradi va siz aytgan natijani qaytaradi. `spyOn` — mavjud funksiyani kuzatadi.

```ts
import { vi } from 'vitest'

const onSave = vi.fn()                                       // bo‘sh mock
onSave('t1')
expect(onSave).toHaveBeenCalledWith('t1')

const load = vi.fn().mockResolvedValue({ data: [], meta: { nextCursor: null } })   // async javob
const fail = vi.fn().mockRejectedValue(new Error('500'))
const id = vi.fn().mockReturnValueOnce('a').mockReturnValueOnce('b')

const spy = vi.spyOn(console, 'error').mockImplementation(() => {})   // log’larni jim qilish
expect(spy).toHaveBeenCalledTimes(1)
spy.mockRestore()
```

::: izoh
`const onSave = vi.fn()` :: Bo‘sh soxta funksiya. Hech narsa qilmaydi, faqat chaqirilganini eslab qoladi.
`mockResolvedValue({ data: []…` :: Chaqirilsa, shu natijani qaytaradi — server javob bergandek.
`mockRejectedValue(new Error('500'))` :: Chaqirilsa, xato beradi: xato holatini tekshirish uchun.
`spy.mockRestore()` :: Asl funksiyani joyiga qaytaradi.
:::

**Qachon:** tugma bosilganda kerakli funksiya chaqirilganini tekshirish; internet yoki vaqtga bog‘liq narsani almashtirish.

**Tipik xato:** oldingi testdagi chaqiruvlar soniga suyanish. Vitest 5 har testdan oldin ularni o‘zi tozalaydi (`clearMocks`).
:::

::: api vi.mock('modul', () => ({ … })) · vi.mocked(fn)
Butun bir faylni soxtasi bilan almashtiradi: tekshirilayotgan kod uni `import` qilsa, soxtasini oladi. Faqat test faylining eng tepasida yoziladi.

```ts
import { vi, it, expect } from 'vitest'
import { createTaskApi } from '~/features/tasks/api'
import { useProjectTasks } from './useProjectTasks'

vi.mock('~/features/tasks/api', () => ({
  createTaskApi: vi.fn(() => ({ list: vi.fn().mockResolvedValue({ data: [], meta: { nextCursor: null } }) })),
}))

it('bo‘sh ro‘yxat', async () => {
  vi.mocked(createTaskApi).mockReturnValueOnce({ list: vi.fn().mockResolvedValue({ data: [{ id: 't1' }], meta: { nextCursor: null } }) } as any)
  // …
})
```

**Qachon:** tashqi kutubxona (to‘lov, statistika). Server so‘rovlari uchun MSW yaxshiroq (pastda): kod haqiqiy `fetch` bilan ishlayveradi.

**Tipik xato:** o‘zingizning fayllaringizni ko‘p almashtirish. Test unda haqiqiy kodni emas, soxtasini tekshiradi.
:::

::: api vi.useFakeTimers() · vi.advanceTimersByTime(ms) · vi.setSystemTime(sana) · vi.useRealTimers()
Vaqtni qo‘lda boshqarish: 300 millisekundni kutmasdan, “300 ms o‘tdi” deysiz. `setTimeout`, `setInterval` va `Date.now()` shunga bo‘ysunadi.

```ts
import { beforeEach, afterEach, it, expect, vi } from 'vitest'

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date('2026-12-01T09:00:00Z')) })
afterEach(() => { vi.useRealTimers() })

it('debounce 300 ms dan keyin qidiradi', () => {
  const search = vi.fn()
  const debounced = debounce(search, 300)
  debounced('dizayn')
  vi.advanceTimersByTime(299); expect(search).not.toHaveBeenCalled()
  vi.advanceTimersByTime(1);   expect(search).toHaveBeenCalledWith('dizayn')
})
```

**Qachon:** kechiktirilgan qidiruv, takroriy so‘rov, muddat hisobi, “3 daqiqa oldin” degan yozuv.

**Tipik xato:** `useRealTimers` bilan vaqtni joyiga qaytarmaslik: keyingi testlar hech qachon tugamay qoladi.
:::

::: api beforeEach(fn) · afterEach(fn) · beforeAll(fn) · afterAll(fn)
Testlar atrofida ishlaydigan tayyorgarlik. `beforeEach` va `afterEach` — har testdan oldin va keyin. `beforeAll` va `afterAll` — fayldagi hamma test uchun bir marta.

```ts
beforeAll(() => server.listen())                 // bir marta: MSW server
beforeEach(() => setActivePinia(createPinia()))  // har test — toza store
afterEach(() => server.resetHandlers())          // test ichidagi o‘zgarishlarni bekor qilish
afterAll(() => server.close())
```

**Qachon:** har test toza holatdan boshlansin, oldingisidan qolgan narsa ta’sir qilmasin.
:::

::: warn Vitest 5 ga o‘tganda eski testlar yiqilishi mumkin
- Har testdan oldin soxta funksiyalarning chaqiruvlari o‘zi tozalanadi (`clearMocks`).
- `resolves` va `rejects` oldida `await` unutilsa, test **yiqiladi** (ilgari faqat ogohlantirardi).
- `vi.mock` faqat fayl tepasida yoziladi; `expect.poll` vaqtida javob bo‘lmasa, xato beradi.
- Kerak: Node 22.12 va Vite 6.4 dan yangisi.
:::

## Composable va store’ni testlash

Composable — oddiy funksiya, uni ekransiz tekshirsa bo‘ladi. Ichida `onMounted` yoki `inject` bo‘lsa, uni kichik vaqtinchalik komponent ichida chaqirish kerak.

```ts [app/composables/useTaskFilters.test.ts]
import { describe, it, expect } from 'vitest'
import { nextTick } from 'vue'
import { useTaskFilters } from './useTaskFilters'

const tasks = [
  { id: '1', title: 'Dizayn', status: 'todo', priority: 1 },
  { id: '2', title: 'API', status: 'done', priority: 2 },
] as Task[]

it('status bo‘yicha filtrlaydi va filtr o‘zgarsa qayta hisoblaydi', async () => {
  const { status, filtered } = useTaskFilters(() => tasks)
  expect(filtered.value).toHaveLength(2)
  status.value = 'done'
  await nextTick()
  expect(filtered.value.map(t => t.id)).toEqual(['2'])
})
```

::: api setActivePinia(createPinia()) · createTestingPinia({ initialState, stubActions })
Pinia store’ni tekshirish. `setActivePinia(createPinia())` — har testga yangi, bo‘sh Pinia. `createTestingPinia` — komponent testi uchun: boshlang‘ich ma’lumotni o‘zingiz berasiz, funksiyalari esa soxta bo‘ladi va haqiqiy so‘rov ketmaydi.

```ts [app/stores/auth.test.ts]
import { setActivePinia, createPinia } from 'pinia'
import { beforeEach, it, expect } from 'vitest'
import { useAuthStore } from './auth'

beforeEach(() => setActivePinia(createPinia()))        // har test — toza store

it('logout foydalanuvchini tozalaydi', () => {
  const auth = useAuthStore()
  auth.user = { id: 'u1', name: 'Ali', role: 'member' }
  auth.logout()
  expect(auth.user).toBeNull()
  expect(auth.isLoggedIn).toBe(false)
})
```

```ts
import { createTestingPinia } from '@pinia/testing'
const wrapper = mount(TaskBoard, {
  global: { plugins: [createTestingPinia({ initialState: { board: { tasks: [task] } }, createSpy: vi.fn })] },
})
const board = useBoardStore()
await wrapper.get('[data-testid="move"]').trigger('click')
expect(board.move).toHaveBeenCalledWith('t1', 'done')          // action — mock
```
:::

## Komponent testlari

**Asosiy qoida:** komponentni foydalanuvchi ko‘rgandek tekshiring — matn, tugma nomi, maydon yozuvi orqali. Ichki o‘zgaruvchi nomlariga tayanmang: ular o‘zgarsa, sayt ishlayotgan bo‘lsa ham test yiqiladi.

::: api mount(Komponent, { props, slots, global }) ¦ @vue/test-utils 2.6
Komponentni test ichida “sahifaga qo‘yadi” (haqiqiy brauzer emas, uning yengil nusxasi). Natijasi — `wrapper`: undan elementni topasiz, bosasiz, matnini o‘qiysiz.

| Sozlama | Nima beradi |
|---|---|
| `props` | Komponentga tashqaridan beriladigan qiymatlar |
| `slots: { default: 'Matn', footer: '<b>…</b>' }` | Ichiga qo‘yiladigan mazmun |
| `global.plugins` | Pinia, router, tarjima |
| `global.stubs` | Og‘ir ichki komponent o‘rniga bo‘sh joy: `{ HeavyChart: true }` |
| `global.provide` | `inject` qilinadigan qiymatlar |
| `attachTo: document.body` | Fokusni tekshirish uchun haqiqiy sahifaga qo‘yish |

```ts [app/components/TaskCard.test.ts]
import { mount } from '@vue/test-utils'
import { it, expect } from 'vitest'
import TaskCard from './TaskCard.vue'

const task: Task = { id: 't1', projectId: 'p1', title: 'Login sahifasi', description: null,
  status: 'todo', priority: 1, assigneeId: null, dueDate: '2026-11-30', createdAt: '', version: 1 }

it('sarlavha va muddati o‘tgan belgisini ko‘rsatadi', () => {
  const wrapper = mount(TaskCard, { props: { task, today: '2026-12-01' } })
  expect(wrapper.text()).toContain('Login sahifasi')
  expect(wrapper.find('[data-testid="overdue"]').exists()).toBe(true)
})
```

**Tipik xato:** doim `shallowMount` ishlatish: ichki komponentlar chizilmaydi va ular orasidagi xato ko‘rinmaydi.
:::

::: api wrapper.get(sel) · find(sel) · findAll(sel) · text() · html() · attributes()
Komponent ichidan element topish. `get` — topilmasa test darhol yiqiladi. `find` — bor-yo‘qligini tekshirish uchun: `exists()`.

```ts
wrapper.get('button[aria-label="Bajarildi deb belgilash"]')   // bo‘lishi shart
wrapper.find('[data-testid="overdue"]').exists()              // bormi?
wrapper.findAll('li').length                                   // nechta
wrapper.get('a').attributes('href')                            // atribut
wrapper.findComponent(UiBadge).props('variant')                // bola komponent props’i
```

**Tipik xato:** `.btn-primary` kabi CSS klassi bilan qidirish: dizayn o‘zgarsa, test yiqiladi. Tugma nomi, `aria-label` yoki `data-testid` bo‘yicha qidiring.
:::

::: api await el.trigger('click') · await el.setValue(qiymat) · wrapper.emitted('hodisa') · await wrapper.setProps({…})
Foydalanuvchi harakatini takrorlash: bosish, yozish. Vue ekranni darhol emas, birozdan keyin yangilaydi, shuning uchun `await` kerak. `emitted` — komponent qanday xabar yuborganini ko‘rsatadi.

```ts
it('“Bajarildi” bosilganda status-change hodisasini chiqaradi', async () => {
  const wrapper = mount(TaskCard, { props: { task } })
  await wrapper.get('button[aria-label="Bajarildi deb belgilash"]').trigger('click')
  expect(wrapper.emitted('status-change')?.[0]).toEqual(['t1', 'done'])
})

it('sarlavha kiritilib Enter bosilsa submit', async () => {
  const wrapper = mount(TaskTitleInput, { props: { modelValue: '' } })
  await wrapper.get('input').setValue('Yangi')
  await wrapper.get('input').trigger('keydown', { key: 'Enter' })
  expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['Yangi'])
  expect(wrapper.emitted('submit')).toHaveLength(1)
})

it('XSS: sarlavhadagi HTML bajarilmaydi', () => {
  const evil = { ...task, title: '<img src=x onerror="alert(1)">' }
  const wrapper = mount(TaskCard, { props: { task: evil } })
  expect(wrapper.find('img').exists()).toBe(false)          // matn sifatida chiqadi
  expect(wrapper.text()).toContain('<img src=x')
})
```

**Tipik xato:** `await` siz `trigger`: keyingi `expect` hali yangilanmagan ekranni ko‘radi. Ma’lumot yuklanishini kutish uchun — `await flushPromises()`.
:::

::: api render(C, opts) · screen.getByRole(rol, { name }) · getByLabelText · userEvent ¦ @testing-library/vue
Elementni odam qanday topsa, shunday topadigan kutubxona: “Saqlash” degan tugma, “Sarlavha” degan maydon. Qo‘shimcha foydasi bor: yozuvi yo‘q maydonni topa olmaydi, ya’ni ekran o‘qigich ham topolmaydigan joyni ko‘rsatadi.

```ts
import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'

it('forma bo‘sh sarlavhada xato ko‘rsatadi', async () => {
  render(TaskForm)
  await userEvent.click(screen.getByRole('button', { name: 'Saqlash' }))
  expect(screen.getByText('Sarlavha majburiy')).toBeTruthy()
  await userEvent.type(screen.getByLabelText('Sarlavha'), 'Dizayn')
  expect(screen.queryByText('Sarlavha majburiy')).toBeNull()   // query* — yo‘q bo‘lishi mumkin
})
```

| Qidiruv | Nima uchun |
|---|---|
| `getByRole('button', { name })` | Birinchi tanlov: tugma, havola, sarlavha, katak |
| `getByLabelText('Sarlavha')` | Forma maydoni |
| `getByText('…')` | Oddiy matn |
| `queryBy…` | Element **yo‘qligini** tekshirish |
| `findBy…` | Birozdan keyin paydo bo‘ladigan element (kutadi) |
:::

## Nuxt loyihasida testlash

Oddiy testda `useFetch`, `useRoute` kabi Nuxt funksiyalari yo‘q. `@nuxt/test-utils` testni haqiqiy Nuxt ichida ishlatadi. Sekinroq bo‘lgani uchun testlar guruhlarga (**project**) ajratiladi: Nuxt kerak bo‘lmaganlari tez guruhda.

```ts [vitest.config.ts]
import { defineConfig } from 'vitest/config'
import { defineVitestProject } from '@nuxt/test-utils/config'

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'unit', include: ['test/unit/**/*.test.ts'], environment: 'node' } },
      await defineVitestProject({
        test: { name: 'nuxt', include: ['test/nuxt/**/*.test.ts'], environment: 'nuxt' },
      }),
      { test: { name: 'e2e', include: ['test/e2e/**/*.test.ts'], environment: 'node' } },
    ],
  },
})
```

::: api await mountSuspended(Komponent, { props, route }) ¦ @nuxt/test-utils 4
Komponentni Nuxt ichida ochadi va ma’lumoti yuklanguncha kutadi. `route` — sahifa qaysi manzilda ochilgandek bo‘lishi.

```ts [test/nuxt/project-page.test.ts]
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { it, expect } from 'vitest'
import ProjectPage from '~/pages/projects/[projectId]/index.vue'

it('loyiha vazifalarini ko‘rsatadi', async () => {
  const page = await mountSuspended(ProjectPage, { route: '/projects/p_1' })
  expect(page.text()).toContain('Dizayn')
})
```

**Qachon:** `useFetch`, `useRoute`, `useState` ishlatadigan sahifa va komponentlar.

**Tipik xato:** ularni oddiy `mount` bilan ochish: `useFetch is not defined` xatosi chiqadi.
:::

::: api registerEndpoint(url, handler | { method, handler })
Test uchun **soxta API manzili** yaratadi: `$fetch` va `useFetch` haqiqiy server o‘rniga shundan javob oladi.

```ts
import { registerEndpoint } from '@nuxt/test-utils/runtime'

registerEndpoint('/api/tasks', () => ([{ id: 't1', title: 'Dizayn', status: 'todo' }]))
registerEndpoint('/api/tasks', {
  method: 'POST',
  handler: async event => ({ id: 't2', ...(await readBody(event)) }),
})
```

**Qachon:** sahifani serversiz tekshirish.
:::

::: api mockNuxtImport('nom', () => soxtaFn) · mockComponent('Nom', () => …)
Nuxt o‘zi ulaydigan funksiya yoki komponentni soxtasi bilan almashtiradi. Fayl tepasida yoziladi.

```ts
import { mockNuxtImport, mockComponent } from '@nuxt/test-utils/runtime'

mockNuxtImport('useUserSession', () => () => ({
  loggedIn: ref(true),
  user: ref({ id: 'u1', role: 'member' }),
}))
mockComponent('BurndownChart', async () => {
  const { h } = await import('vue')
  return { setup: () => () => h('div', { 'data-testid': 'chart-stub' }) }
})
```

**Qachon:** kim kirgani, vaqt, og‘ir grafik — tekshirilayotgan narsaga aloqasi yo‘q qismlarni almashtirish.

**Tipik xato:** har testga boshqa qiymat kerak bo‘lganda uni almashtirolmaslik. Soxta funksiyani `vi.hoisted` bilan tashqariga chiqaring va testda `mockReturnValue` bering.
:::

| `@nuxt/test-utils/e2e` | Nima qiladi |
|---|---|
| `await setup({ rootDir, browser })` | Saytni yig‘ib, haqiqiy server ishga tushiradi |
| `await $fetch('/')` | Server tayyorlagan sahifa yoki API javobi |
| `await createPage('/projects')` | Sahifani Playwright brauzerida ochadi |

## API’ni mock qilish: MSW

**Nima bu.** MSW so‘rovni yo‘lda ushlab, haqiqiy server o‘rniga soxta javob beradi. Kodingiz o‘zgarmaydi: `fetch` odatdagidek chaqiriladi. Shu javoblarni testda ham, server tayyor bo‘lmagan paytda brauzerda ham ishlatsa bo‘ladi.

::: api http.get(url, resolver) · http.post · http.patch · HttpResponse.json(data, { status }) ¦ MSW 3
Qaysi so‘rovga qanday javob berilishini yozasiz. Bunday yozuv **handler** deyiladi. Funksiya so‘rov ma’lumotini oladi va `HttpResponse` qaytaradi.

```ts [test/mocks/handlers.ts]
import { http, HttpResponse, delay } from 'msw'

export const handlers = [
  http.get('/api/projects/:id/tasks', ({ params }) =>
    HttpResponse.json({ data: [{ id: 't1', projectId: params.id, title: 'Dizayn', status: 'todo' }], meta: { nextCursor: null } })),

  http.patch('/api/tasks/:id', async ({ request }) => {
    const body = await request.json() as { version: number }
    if (body.version !== 1) return HttpResponse.json({ message: 'Conflict' }, { status: 409 })
    await delay(50)
    return HttpResponse.json({ id: 't1', status: 'done', version: 2 })
  }),

  http.get('/api/me', () => new HttpResponse(null, { status: 401 })),
]
```

::: izoh
`http.get('/api/projects/:id/tasks', ({ params }) =>` :: Shu manzilga so‘rov ketsa, bitta vazifali ro‘yxat qaytadi. `:id` — manzildagi qiymat.
`if (body.version !== 1) return…` :: Eski versiya yuborilsa — 409. Ziddiyat holatini shunday tekshirasiz.
`await delay(50)` :: Javobni 50 ms kechiktiradi: “yuklanmoqda” holati ko‘rinsin.
`new HttpResponse(null, { status: 401 })` :: Kirmagan foydalanuvchi javobi.
:::

**Qachon:** haqiqiy serverda chaqirish qiyin bo‘lgan holatlar: 401, 409, 500, sekin internet.
:::

::: api setupServer(...handlers) · server.listen() · server.use(…) · server.resetHandlers()
Yozilgan javoblarni testlarda yoqadi. `server.use` — faqat **bitta test** uchun boshqa javob (masalan, xato). `resetHandlers` — uni bekor qiladi.

```ts [test/setup.ts]
import { setupServer } from 'msw/node'
import { beforeAll, afterEach, afterAll } from 'vitest'
import { handlers } from './mocks/handlers'

export const server = setupServer(...handlers)
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))   // MSW 3: oldingi onUnhandledRequest
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
```

```ts
it('server 500 qaytarsa xato holati ko‘rsatiladi', async () => {
  server.use(http.get('/api/projects/:id/tasks', () => HttpResponse.json({ message: 'boom' }, { status: 500 })))
  const page = await mountSuspended(ProjectPage, { route: '/projects/p_1' })
  expect(page.text()).toContain('Xatolik yuz berdi')
})
```

**Tipik xato:** soxta javobi yozilmagan so‘rovni e’tiborsiz qoldirish: test internetga chiqib ketadi. `onUnhandledFrame: 'error'` bunday so‘rovda testni yiqitadi.
:::

::: new MSW 3.0 — 2026-yil 28-sentyabr
Node 22 va TypeScript 5.9 dan yangisi kerak, faqat ESM. Sozlama nomi o‘zgargan: `onUnhandledRequest` → `onUnhandledFrame`; WebSocket hodisasi: `connection` → `websocket:connection`. Yangi: sahifa o‘tishi va forma yuborilishini ham ushlaydi, Vite plagini.
:::

## E2E: Playwright

**Nima bu.** Playwright haqiqiy brauzerni ochib, saytni odam kabi ishlatadi: bosadi, yozadi, natijani tekshiradi. Chromium, Firefox va Safari yadrosida (WebKit) ishlaydi. Element tayyor bo‘lishini o‘zi kutadi, “2 soniya kut” deb yozish kerak emas. Bunday tekshiruv **E2E** (end-to-end) deyiladi — boshidan oxirigacha.

::: api test('nom', async ({ page }) => …) · page.goto(url) · test.describe · test.beforeEach
Test yozish. Har test **yangi, toza brauzerda** boshlanadi: oldingi testning cookie’si qolmaydi. `page` — ochilgan sahifa.

```ts [test/e2e/tasks.spec.ts]
import { test, expect } from '@playwright/test'

test.describe('Vazifalar', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/projects/p_1') })

  test('foydalanuvchi vazifa yaratadi va bajarildi deb belgilaydi', async ({ page }) => {
    await page.getByRole('button', { name: 'Yangi vazifa' }).click()
    await page.getByLabel('Sarlavha').fill('Hisobotni tayyorlash')
    await page.getByRole('button', { name: 'Saqlash' }).click()

    const card = page.getByRole('article').filter({ hasText: 'Hisobotni tayyorlash' })
    await expect(card).toBeVisible()
    await card.getByRole('button', { name: 'Bajarildi deb belgilash' }).click()
    await expect(card.getByText('Bajarildi')).toBeVisible()
  })
})
```

```bash
pnpm exec playwright test                 # hammasi
pnpm exec playwright test --ui            # interaktiv rejim
pnpm exec playwright test tasks --debug   # qadam-baqadam
pnpm exec playwright codegen localhost:3000   # harakatlarni yozib kod generatsiya
```
:::

::: api page.getByRole · getByLabel · getByText · getByTestId · locator.filter({ hasText })
**Locator** — elementni topish qoidasi. U darhol emas, ishlatilgan paytda qidiradi va kerak bo‘lsa kutadi.

| Locator | Qachon |
|---|---|
| `getByRole('button', { name: 'Saqlash' })` | Birinchi tanlov |
| `getByLabel('Email')` | Forma maydoni |
| `getByText('Vazifa yaratildi')` | Matn |
| `getByTestId('kanban-column-todo')` | Boshqa yo‘li bo‘lmasa (`data-testid` atributi) |
| `.filter({ hasText: '…' })`, `.nth(0)`, `.first()` | Bir nechtasidan keraklisini tanlash |
| `locator.getByRole(…)` | Topilgan elementning ichidan qidirish |

```ts
await page.getByLabel('Email').fill('ali@app.uz')
await page.getByRole('combobox', { name: 'Holat' }).selectOption('done')
await page.getByRole('checkbox', { name: 'Faqat menga' }).check()
await page.getByRole('row').filter({ hasText: 'Dizayn' }).getByRole('button', { name: 'O‘chirish' }).click()
```

**Tipik xato:** `div > ul li:nth-child(3) .btn` kabi uzun yo‘l: sahifaga bitta element qo‘shilsa, test yiqiladi.
:::

::: api await expect(locator).toBeVisible() · toHaveText · toHaveURL · toHaveCount · toHaveScreenshot
Shart bajarilguncha **kutib turadigan** tekshiruv (odatda 5 soniyagacha). Shuning uchun `waitForTimeout` yozish shart emas.

```ts
await expect(page).toHaveURL(/\/projects\/p_1/)
await expect(page.getByRole('status')).toHaveText('Saqlandi')
await expect(page.getByRole('article')).toHaveCount(3)
await expect(page.getByRole('button', { name: 'Saqlash' })).toBeDisabled()
await expect(page).toHaveScreenshot('board.png')            // vizual regressiya
```

**Tipik xato:** `expect(await locator.textContent()).toBe(...)`: matnni bir marta o‘qiydi va kutmaydi. Goh o‘tib, goh yiqiladigan testlarning eng ko‘p sababi shu.
:::

::: api defineConfig({ use: { baseURL, trace, storageState }, projects, webServer })
Playwright sozlamalari: qaysi brauzer va qurilmalarda tekshirish, saytni testdan oldin qanday ishga tushirish.

```ts [playwright.config.ts]
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'test/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  use: { baseURL: 'http://localhost:3000', trace: 'on-first-retry' },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    { name: 'chromium', use: { ...devices['Desktop Chrome'], storageState: 'test/.auth/user.json' }, dependencies: ['setup'] },
    { name: 'mobile', use: { ...devices['Pixel 7'], storageState: 'test/.auth/user.json' }, dependencies: ['setup'] },
  ],
  webServer: { command: 'pnpm build && pnpm preview', url: 'http://localhost:3000', reuseExistingServer: !process.env.CI },
})
```

| Sozlama | Nima qiladi |
|---|---|
| `storageState` + `setup` | Bir marta kiradi, cookie’ni faylga saqlaydi, qolgan testlar uni ishlatadi |
| `trace: 'on-first-retry'` | Yiqilgan testni qayta ishlatganda har qadamni yozib oladi |
| `webServer` | Testdan oldin saytni o‘zi ishga tushiradi |
| `projects` | Har brauzer va qurilmada alohida ishlatadi |
:::

::: api page.route('**/api/**', route => route.fulfill(…) | route.abort())
Brauzerdan ketayotgan so‘rovni ushlaydi: boshqa javob berish, xato yoki sekin internetni ko‘rsatish.

```ts
test('server ishlamasa xato xabari', async ({ page }) => {
  await page.route('**/api/projects/*/tasks', route => route.fulfill({ status: 500, json: { message: 'boom' } }))
  await page.goto('/projects/p_1')
  await expect(page.getByText('Xatolik yuz berdi')).toBeVisible()
})
```

**Qachon:** xato holatining ekranini tekshirish; to‘lov, xarita kabi begona xizmatlarni o‘chirib qo‘yish.
:::

::: sec Testlardagi maxfiy ma’lumotlar
`test/.auth/user.json` faylida haqiqiy sessiya turadi, uni `.gitignore` ga qo‘shing. Test foydalanuvchisining paroli kodda emas, CI’ning maxfiy qiymatlarida bo‘lsin. Haqiqiy foydalanuvchilar bazasida test o‘tkazmang. Yozib olingan trace va videolarda ham token bo‘lishi mumkin, ularni ochiq joyga qo‘ymang.
:::

```ts
test('security headerlar o‘rnatilgan', async ({ request }) => {
  const res = await request.get('/')
  expect(res.headers()['content-security-policy']).toContain("object-src 'none'")
  expect(res.headers()['x-content-type-options']).toBe('nosniff')
})
```

::: rare
Vitest: snapshot testlar (`toMatchSnapshot`, `toMatchInlineSnapshot` — faqat kichik barqaror chiqishlar uchun), browser mode, benchmark (`bench`), type testlar (`expectTypeOf`). Playwright: komponent testlari, API testlari (`request` fixture’dan tashqari), Playwright Agents, sharding. [Vitest](https://vitest.dev/guide/) · [Playwright](https://playwright.dev/docs/intro)
:::

## CI’da testlar

**CI** — kod GitHub’ga yuborilganda serverda o‘zi ishlaydigan tekshiruv. Test yiqilsa, kod asosiy branch’ga qo‘shilmaydi.

::: sim test-quvur | Hammasi joyida, tipda xato bor va goh o‘tib, goh yiqiladigan test.
:::

```yaml [.github/workflows/ci.yml]
jobs:
  check:
    runs-on: ubuntu-latest
    permissions: { contents: read }              # minimal ruxsat (9-bob)
    steps:                                       # production’da action’larni commit SHA bilan pin qiling
      - uses: actions/checkout@v5
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v5
        with: { node-version: 26, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint && pnpm typecheck
      - run: pnpm vitest run --coverage
      - run: pnpm exec playwright install --with-deps chromium
      - run: pnpm exec playwright test --project=chromium
      - uses: actions/upload-artifact@v4
        if: failure()
        with: { name: playwright-report, path: playwright-report/ }
```

::: izoh
`permissions: { contents: read }` :: Bu ish faqat kodni o‘qiy oladi, hech narsani o‘zgartira olmaydi.
`pnpm install --frozen-lockfile` :: Paketlarni lock fayldagi versiyalarda o‘rnatadi.
`pnpm lint && pnpm typecheck` :: Avval eng tez tekshiruvlar. `&&` — birinchisi o‘tsa, ikkinchisi ishlaydi.
`playwright install --with-deps chromium` :: Test uchun brauzerni yuklab oladi.
`if: failure()` :: Faqat test yiqilganda: hisobotni saqlab qo‘yadi, siz uni yuklab ko‘rasiz.
:::

## Nimani testlash kerak

Hamma narsaga test yozish shart emas: har test ham vaqt va parvarish talab qiladi. Savol oddiy — “bu buzilsa, kimdir zarar ko‘radimi?”. Ha bo‘lsa, test yozing.

| Tekshiring | Tekshirmang |
|---|---|
| Qoidalar: muddati o‘tganmi, ruxsati bormi, narx to‘g‘rimi | Vue’ning o‘zini: `v-if` ishlashini |
| Foydalanuvchi ko‘radigan natija | Ichki o‘zgaruvchi nomlari |
| Noqulay holatlar: bo‘sh ro‘yxat, xato, 409, juda uzun matn | Har bir CSS klassi |
| Xavfsizlik: zararli matn oddiy matn bo‘lib chiqishi, 401 va 403 | Begona kutubxonaning ichki ishi |
| Topilgan har xato uchun bitta test: qaytib kelmasin | Hech kim o‘qimaydigan katta nusxalar (snapshot) |

## Tipik xatolar

| Xato | Nima bo‘ladi | Qanday qilish kerak |
|---|---|---|
| Ichki holatni tekshirish (`wrapper.vm.internalState`) | Kodni qayta yozsangiz, test yiqiladi | Ekranda ko‘ringan natijani tekshirish |
| `await` unutilgan | Test doim o‘tadi yoki tasodifan yiqiladi | Har async amalda `await`; Vitest 5 buni ushlaydi |
| `waitForTimeout` bilan kutish | Sekin va ishonchsiz | Soxta vaqt; Playwright’ning o‘zi kutadigan tekshiruvlari |
| Testlar umumiy ma’lumot ishlatadi | Tartib o‘zgarsa, yiqiladi | `beforeEach` da yangi Pinia, `resetHandlers` |
| Hamma narsa soxta | Test haqiqiy kodni tekshirmaydi | Faqat server javobini almashtirish (MSW) |
| E2E’da CSS selektorlar | Dizayn o‘zgarsa, yiqiladi | `getByRole`, `getByLabel` |

## Yangiliklar

| Asbob | Holati (2026-yil dekabr) | Nima yangi |
|---|---|---|
| Vitest 5 | 5.1 (5.0 — 3-sentyabr) | 53% gacha tezroq, `vi.when`, `vitest doctor` |
| MSW 3 | 28-sentyabrda chiqdi | Sahifa o‘tishi va formalarni ushlash |
| @nuxt/test-utils 4 | 4.5 | Testlarni guruhlarga ajratish (`defineVitestProject`) |
| Playwright | 1.66 | 1.56 dan beri testni rejalashtiradigan, yozadigan va tuzatadigan AI agentlar |

## Mashqlar

:::: ex oson | Test turini tanlang
Qaysi test turi eng mos:

1. `formatDueDate()` funksiyasi
2. `TaskForm` bo‘sh sarlavhada xato ko‘rsatadi
3. login → loyiha → vazifa yaratish oqimi
4. `useProjectTasks` 409 javobda o‘zgarishni orqaga qaytaradi
::: ans
1) Unit (Vitest, node). 2) Komponent (VTU yoki Testing Library). 3) E2E (Playwright). 4) Integratsion: composable + MSW (yoki `registerEndpoint`) bilan 409 javob.
:::
::::

:::: ex oson | it.each
`priorityLabel(p: 1 | 2 | 3)` funksiyasi `'Yuqori' | 'O‘rta' | 'Past'` qaytaradi. `it.each` bilan test yozing.
::: ans
```ts
it.each([[1, 'Yuqori'], [2, 'O‘rta'], [3, 'Past']] as const)('%i → %s', (p, label) => {
  expect(priorityLabel(p)).toBe(label)
})
```
:::
::::

:::: ex o‘rta | Fake timers
`useAutosave(fn, 2000)` — oxirgi o‘zgarishdan 2 soniya keyin `fn` ni chaqiradi. Uni fake timer’lar bilan testlang: ketma-ket 3 o‘zgarishda `fn` faqat bir marta chaqirilishi kerak.
::: ans
```ts
vi.useFakeTimers()
const fn = vi.fn()
const { touch } = useAutosave(fn, 2000)
touch(); vi.advanceTimersByTime(1000)
touch(); vi.advanceTimersByTime(1000)
touch(); vi.advanceTimersByTime(1999)
expect(fn).not.toHaveBeenCalled()
vi.advanceTimersByTime(1)
expect(fn).toHaveBeenCalledTimes(1)
vi.useRealTimers()
```
:::
::::

:::: ex o‘rta | Emit testi
`TaskStatusSelect` komponenti `v-model` (`modelValue`) bilan ishlaydi. Foydalanuvchi “Bajarildi” variantini tanlaganda `update:modelValue` hodisasi `'done'` bilan chiqishini testlang.
::: ans
```ts
const wrapper = mount(TaskStatusSelect, { props: { modelValue: 'todo' } })
await wrapper.get('select').setValue('done')
expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['done'])
```
:::
::::

:::: ex o‘rta | MSW bilan xato holati
`useProjectTasks` server 500 qaytarganda `error` ni to‘ldirishini va `tasks` bo‘sh massiv bo‘lishini testlang (MSW `server.use` bilan).
::: ans
```ts
server.use(http.get('/api/projects/:id/tasks', () => HttpResponse.json({ message: 'boom' }, { status: 500 })))
const page = await mountSuspended(ProjectPage, { route: '/projects/p_1' })
expect(page.text()).toContain('Xatolik yuz berdi')     // UiErrorState
```
Yoki composable’ni bevosita: `const { error, tasks } = useProjectTasks('p_1'); await flushPromises(); expect(error.value).toBeTruthy(); expect(tasks.value).toEqual([])`.
:::
::::

:::: ex qiyin | Optimistic update testi
`moveTask` optimistic update qiladi va 409 bo‘lsa orqaga qaytaradi. Ikkala holat uchun integratsion test stsenariysini yozing.
::: ans
1) Muvaffaqiyat: MSW `PATCH` → 200; `moveTask('t1','done')` chaqirilgach status darhol `'done'` (await’dan oldin), so‘rovdan keyin ham `'done'`. 2) Konflikt: `server.use(http.patch(..., () => HttpResponse.json({}, { status: 409 })))`; `await expect(moveTask('t1','done')).rejects.toMatchObject({ statusCode: 409 })`; status yana `'todo'`. Har ikkalasida `await` — Vitest 5 await’siz `rejects` ni yiqitadi.
:::
::::

:::: ex o‘rta | Flaky E2E
E2E test ba’zan yiqiladi: `await page.click('.save'); await page.waitForTimeout(1000); expect(await page.textContent('.toast')).toBe('Saqlandi')`. Sabablari va tuzatilgan versiyasi?
::: ans
Qat’iy kutish — server sekin bo‘lsa yetmaydi, tez bo‘lsa vaqt bekorga ketadi; CSS selektorlar mo‘rt; `textContent` qayta urinmaydi. Tuzatilgan: `await page.getByRole('button', { name: 'Saqlash' }).click(); await expect(page.getByRole('status')).toHaveText('Saqlandi')` — auto-retry bilan.
:::
::::

:::: ex o‘rta | Auth setup
Playwright’da har test login sahifasidan o‘tmasligi uchun setup project yozing.
::: ans
```ts
// test/e2e/auth.setup.ts
import { test as setup, expect } from '@playwright/test'
setup('login', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Email').fill(process.env.E2E_EMAIL!)
  await page.getByLabel('Parol').fill(process.env.E2E_PASSWORD!)
  await page.getByRole('button', { name: 'Kirish' }).click()
  await expect(page).toHaveURL(/\/app/)
  await page.context().storageState({ path: 'test/.auth/user.json' })
})
```
Konfiguratsiyada `dependencies: ['setup']` va `storageState`; `test/.auth/` — `.gitignore` da; parol — CI secret.
:::
::::

:::: ex qiyin | Xavfsizlik regressiyasi
Izohlar `renderMarkdown` + `v-html` bilan ko‘rsatiladi. XSS himoyasini tekshiradigan kamida 4 ta test holatini yozing.
::: ans
Har biri uchun `const html = renderMarkdown(input)` va DOM’ga qo‘yib tekshirish: 1) `<img src=x onerror=alert(1)>` → `onerror` atributi yo‘q. 2) `[link](javascript:alert(1))` → `href` da `javascript:` yo‘q. 3) `<script>alert(1)</script>` → `<script>` yo‘q. 4) `<svg><animate onbegin=alert(1)>` → SVG olib tashlangan. 5) `<a href="https://x.uz" target="_blank">` → `rel` da `noopener`. 6) Oddiy Markdown (`**qalin**`) → `<strong>` saqlanadi (sanitizatsiya ortiqcha kesmasligi).
:::
::::

:::: ex oson | Nima testlanmaydi
Jamoadoshingiz `expect(wrapper.vm.isOpen).toBe(true)` va 400 qatorli snapshot testlar yozgan. Nima muammo va qanday yozish kerak?
::: ans
`vm.isOpen` — ichki holat: nom o‘zgarsa test sinadi, lekin foydalanuvchi uchun hech narsa o‘zgarmagan. Katta snapshot’ni hech kim o‘qimaydi, har o‘zgarishda “update” qilinadi. To‘g‘risi: `expect(wrapper.find('[role="dialog"]').exists()).toBe(true)` yoki Testing Library’da `getByRole('dialog')`; snapshot — faqat kichik, barqaror chiqishlar uchun (`toMatchInlineSnapshot`).
:::
::::

::: q
1. Unit, komponent, integratsion va E2E testlar nimasi bilan farq qiladi? Har biriga loyihangizdan misol keltiring.
   = - **Unit** — bitta sof funksiya: `canMove(task, 'done')`.
   - **Komponent** — bitta komponent, foydalanuvchi ko‘zi bilan: `TaskForm` bo‘sh nomda xato ko‘rsatadi.
   - **Integratsion** — bir nechta qism birga: sahifa + composable + soxtalashtirilgan API, ro‘yxat yuklanib filtrlanadi.
   - **E2E** — haqiqiy brauzer va server: kirish → vazifa yaratish → ro‘yxatda ko‘rish.

   Pastdagilari tez va aniq, yuqoridagilari sekin, lekin ishonchi katta. Shuning uchun unit va komponent ko‘p, E2E — faqat 5–15 ta eng muhim oqim.
2. `toBe` va `toEqual` farqi nima? `resolves`/`rejects` bilan nega `await` shart?
   = `toBe` aynan bir xil qiymat yoki **havola**ni tekshiradi (`Object.is`), `toEqual` esa tuzilmani ichigacha solishtiradi: `expect({a: 1}).toBe({a: 1})` yiqiladi, `toEqual` o‘tadi. `resolves` va `rejects` Promise qaytaradi: `await` bo‘lmasa, test tekshiruv tugamasdan yakunlanadi. Vitest 5 buni endi xato deb hisoblaydi.
3. `vi.fn`, `vi.spyOn` va `vi.mock` qachon ishlatiladi? Nega tarmoq uchun MSW afzal?
   = `vi.fn()` — noldan yasalgan kuzatiladigan funksiya (callback uchun). `vi.spyOn(obj, 'metod')` — mavjud metodni kuzatish yoki vaqtincha almashtirish. `vi.mock('./modul')` — butun modulni almashtirish. Tarmoq uchun MSW afzal: u `fetch` ning o‘zini emas, **so‘rovni** ushlaydi — kodingiz qaysi HTTP kutubxonasini ishlatishidan qat’i nazar o‘sha test ishlaydi va URL, header, status ham tekshiriladi.
4. Nega komponentni ichki holat orqali emas, foydalanuvchi ko‘radigan natija orqali testlash kerak?
   = Ichki `ref` nomi yoki metod — amalga oshirish tafsiloti: refaktoring qilsangiz xatti-harakat o‘zgarmasa ham test sinadi. Matn, rol va label orqali yozilgan test esa foydalanuvchi uchun muhim narsani tekshiradi: “Saqlash” bosildi — ro‘yxatda yangi vazifa chiqdi. Shunda test faqat haqiqiy xatoda yiqiladi.
5. `mountSuspended` oddiy `mount` dan nimasi bilan farq qiladi?
   = `mountSuspended` komponentni **Nuxt kontekstida** o‘rnatadi: `useFetch`, `useRoute`, plaginlar va auto-import ishlaydi, `await` li `setup` tugaguncha kutadi, `route` bilan sahifa URL’i beriladi. Oddiy `mount` da bular yo‘q — odatda `useFetch is not defined` yoki kontekst xatosi chiqadi.
6. Playwright’dagi web-first assertions flaky testlarni qanday kamaytiradi?
   = `await expect(locator).toBeVisible()` shart bajarilguncha o‘zi qayta-qayta tekshiradi (standart 5 soniya). Shuning uchun `waitForTimeout(1000)` kabi taxminiy kutish kerak emas: sahifa tez bo‘lsa test darhol davom etadi, sekin bo‘lsa — kutadi. Flaky testlarning ko‘pi aynan shu taxminiy pauzalardan paydo bo‘ladi.
7. Vitest 5 ga o‘tishda qaysi o‘zgarishlar eski testlarni sindirishi mumkin?
   = - `clearMocks` endi standart yoqilgan: har testdan oldin mock chaqiruvlari tozalanadi — oldingi testdagi chaqiruvga suyangan test yiqiladi.
   - `await` qilinmagan `resolves` / `rejects` ogohlantirish emas, **xato**.
   - `vi.mock` faqat faylning yuqori darajasida; fake timer’lar Temporal API’ni ham soxtalashtiradi.
   - Talab: Node 22.12+ va Vite 6.4+.
:::

::: src
- [Vitest documentation](https://vitest.dev/guide/)
- [Vitest 5 announcement (2026-09)](https://v5.cn.vitest.dev/blog/vitest-5)
- [Vue Test Utils](https://test-utils.vuejs.org/)
- [Testing Library: Vue](https://testing-library.com/docs/vue-testing-library/intro/)
- [Nuxt: Testing](https://nuxt.com/docs/getting-started/testing)
- [MSW documentation](https://mswjs.io/docs/)
- [MSW v3.0.0 release notes](https://newreleases.io/project/github/mswjs/msw/release/v3.0.0)
- [Playwright: Writing tests](https://playwright.dev/docs/writing-tests)
- [Playwright: Test agents](https://playwright.dev/docs/test-agents)
- [Pinia: Testing stores](https://pinia.vuejs.org/cookbook/testing.html)
:::
