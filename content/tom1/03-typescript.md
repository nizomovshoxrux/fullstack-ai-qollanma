---
num: 3
title: TypeScript: tiplar bilan xavfsiz kod
short: TypeScript
en: Types that catch bugs before users do
zone: blue
zonename: Poydevor
roadmap: 1-hafta
time: 10–12 soat
versions: TypeScript 7.1 (6.0 — Vue tooling uchun) · Zod 4.6
lead: TypeScript — JavaScript’ga qo‘shilgan tekshiruv. Har qiymat qanday bo‘lishini yozib qo‘yasiz (bu matn, bu son, bunda shu maydonlar bor), u esa xatoni siz kod yozayotgan paytda ko‘rsatadi. Bobda tiplarni yozishni, noma’lum qiymatni aniqlashtirishni va tashqaridan kelgan ma’lumotni Zod bilan tekshirishni o‘rganasiz.
---

::: oddiy laptop / Kod / yozasiz | darvoza / TypeScript / tekshiradi | server / Sayt / xatosiz ishlaydi
Aeroportda parvozdan oldin pasport tekshiriladi: xato bo‘lsa, samolyotda emas, eshikda bilinadi. TypeScript — kodning shunday eshigi. “Bu yerda son bo‘lishi kerak, siz matn beryapsiz” deb yozayotgan paytingizda aytadi, foydalanuvchi oldida emas.
- Har qiymat nima ekanini yozib qo‘yasiz
- Tashqaridan kelgan ma’lumotni tekshirasiz
- Xato matnini o‘qib, sababini topasiz
:::

## TypeScript nima qiladi va nima qilmaydi

**Nima bu.** JavaScript’da `task.titel` deb harf xatosi qilsangiz, dastur ishga tushadi va faqat foydalanuvchi oldida buziladi. TypeScript’da esa `task` qanday maydonlardan iboratligi yozilgan bo‘ladi, shuning uchun xato muharrirning o‘zida qizil chiziq bilan ko‘rinadi. Shu yozuv — **tip**.

**Qanday ishlaydi.** Maxsus dastur (`tsc`, Vue uchun `vue-tsc`) kodni tekshiradi, keyin tiplarni **o‘chirib**, oddiy JavaScript chiqaradi. Brauzerda tiplar yo‘q. Bundan muhim xulosa chiqadi: serverdan kelgan ma’lumotni TypeScript tekshira olmaydi.

::: sim ts-ochirish | `as Task` va Zod: bir xil buzilgan javob, ikki xil oqibat.
:::

| TypeScript nima qiladi | TypeScript nima qilmaydi |
|---|---|
| Yo‘q maydonni, noto‘g‘ri argumentni, “qiymat bo‘lmasligi mumkin” degan joyni ko‘rsatadi | Serverdan kelgan JSON siz yozgan shaklda ekanini tekshirmaydi |
| Nom o‘zgartirilganda hamma ishlatilgan joyni topadi | `as Task` noto‘g‘ri bo‘lsa, dastur ishlayotganda xato bermaydi |
| Yozayotganda maydon nomlarini taklif qiladi | Dasturni tezlashtirmaydi |

::: rule Qoida
Dastur **ichidagi** kod uchun TypeScript tiplari yetarli. **Tashqaridan** kiradigan ma’lumot (server javobi, forma, manzildagi parametr, `localStorage`) esa kirish joyida haqiqiy tekshiruvdan o‘tishi kerak. Buning uchun bob oxirida Zod o‘rganiladi.
:::

## Tiplarni yozish va inference

::: api let x: Tip = qiymat · function f(a: A): R
O‘zgaruvchi, parametr yoki funksiya natijasining tipini yozish: nomdan keyin ikki nuqta va tip. Ko‘p joyda yozish shart emas: TypeScript tipni qiymatning o‘zidan aniqlaydi, bu **inference** deyiladi.

```ts
let count = 0                     // inference: number — yozish shart emas
let title: string = 'Dizayn'      // ortiqcha, lekin xato emas
const status = 'todo'             // literal tip: 'todo' (const o‘zgarmaydi)

function formatTask(task: Task, compact = false): string {   // parametrlar — har doim annotatsiya
  return compact ? task.title : `${task.title} (${task.status})`
}
const items = [] as Task[]        // bo‘sh massiv — tipni ko‘rsatish kerak
const ids: string[] = []          // yoki shunday
```

**Qachon yozish kerak:** funksiya parametrlarida (TypeScript ularni o‘zi bila olmaydi), boshqa fayllar ishlatadigan funksiyaning natijasida, bo‘sh massivda va boshida `null` bo‘ladigan o‘zgaruvchida: `ref<Task | null>(null)`.

**Qachon shart emas:** tip qiymatdan ko‘rinib turgan bo‘lsa: `let count = 0`.

**Tipik xato:** bo‘sh massivni tipsiz ochish: `let x = []`. TypeScript ichida nima bo‘lishini bilmaydi va noto‘g‘ri narsa qo‘shilsa ham indamaydi. Yozib qo‘ying: `let x: Task[] = []`.
:::

**Asosiy tiplar:**

| Tip | Yozilishi | Izoh |
|---|---|---|
| Oddiy qiymatlar | `string`, `number`, `boolean`, `bigint`, `symbol` | Kichik harf bilan: `String` emas |
| Yo‘q qiymat | `string \| null` | “Matn yoki `null`” deb alohida yoziladi |
| Massiv | `Task[]` yoki `Array<Task>` | Vazifalar ro‘yxati |
| Tuple | `[number, number]` | Uzunligi va tartibi aniq massiv: masalan, koordinata |
| `void` | `(): void` | Funksiya hech narsa qaytarmaydi |

::: api { id: string; title?: string; readonly createdAt: string }
**Obyekt tipi** — obyektda qanday maydonlar bo‘lishini yozish. `?` — maydon bo‘lmasligi ham mumkin. `readonly` — faqat o‘qish mumkin, o‘zgartirib bo‘lmaydi.

```ts
interface Task {
  readonly id: string
  title: string
  description: string | null       // maydon bor, lekin qiymati null bo‘lishi mumkin
  dueDate?: string                 // maydonning o‘zi bo‘lmasligi mumkin
  labels: string[]
}

const t: Task = { id: 't1', title: 'Dizayn', description: null, labels: [] }   // dueDate yo‘q — ✓
t.id = 'x'                         // ✗ readonly
t.status = 'done'                  // ✗ Task’da status yo‘q — xato yozuvni ushlaydi
```

**Ikki xil “yo‘q”.** `description: string | null` — maydon doim bor, faqat bo‘sh bo‘lishi mumkin. `dueDate?: string` — maydonning o‘zi bo‘lmasligi mumkin. Server aslida qanday yuborishiga qarab tanlang.

**Tipik xato:** har ehtimolga qarshi hamma maydonga `?` qo‘yish. Unda har safar “bormi?” deb tekshirishga to‘g‘ri keladi va tip hech narsani kafolatlamaydi.
:::

::: api type Nom = … · interface Nom { … } · interface B extends A
Tipga nom berishning ikki usuli. `interface` — faqat obyekt shaklini yozadi, `extends` bilan boshqasini kengaytiradi. `type` — istalgan tipga nom beradi: obyektga ham, “uch qiymatdan biri” degan tipga ham.

```ts
type TaskStatus = 'todo' | 'in_progress' | 'done'      // faqat type bilan
type Point = [x: number, y: number]                     // faqat type bilan

interface Entity { id: string; createdAt: string }
interface Project extends Entity { name: string }        // meros
type Task2 = Entity & { title: string }                  // type’da: intersection (&)

declare global {                                          // faqat interface: kutubxona tipini kengaytirish
  interface Window { __APP_VERSION__: string }
}
```

| | `interface` | `type` |
|---|---|---|
| Obyekt shakli | ha | ha |
| “Shulardan biri”, tuple, oddiy tipga nom | yo‘q | ha |
| Boshqa tipni kengaytirish | `extends` | `&` |
| Bir nomni ikki marta yozib, maydon qo‘shish | ha | yo‘q |
| Boshqa tipdan hisoblab chiqarish | yo‘q | ha |

**Amaliy tanlov:** obyektlar uchun `interface`, qolgan hammasi uchun `type`. Muhimi — jamoada bir xil bo‘lsin. Vue’da `defineProps<Props>()` ikkalasini ham qabul qiladi.
:::

::: api A | B · 'todo' | 'done'
**Union** (`A | B`) — qiymat shu tiplardan biri. **Literal tip** — aniq bitta qiymat: `'todo'`. Ikkalasi birga cheklangan ro‘yxat beradi: `'todo' | 'done'` — faqat shu ikki matndan biri, boshqasini yozsangiz, xato chiqadi.

```ts
type TaskStatus = 'todo' | 'in_progress' | 'done'
type Priority = 1 | 2 | 3
type Id = string | number

let s: TaskStatus = 'todo'
s = 'archived'                      // ✗ — imlo xatosini ham ushlaydi

function setPriority(p: Priority) { … }
setPriority(4)                      // ✗

function show(id: Id) {
  id.toUpperCase()                  // ✗ — number’da yo‘q; avval toraytirish kerak (narrowing)
}
```

**Qachon:** holat, rol, tugma turi — qiymatlari sanoqli narsalar. Union’dagi qiymat bilan ishlashdan oldin qaysi biri ekanini tekshirish kerak (keyingi bo‘lim).
:::

::: api unknown · any · never
Oddiy tiplarga o‘xshamaydigan uchta maxsus tip bor.

| Tip | Ma’nosi | Qachon |
|---|---|---|
| `unknown` | “Nimaligi noma’lum”. Ishlatishdan oldin tekshirish **majburiy** | Tashqi ma’lumot: `JSON.parse`, `catch (e)`, server javobi |
| `any` | “Hech narsani tekshirma”. TypeScript bu qiymat uchun o‘chiriladi | Deyarli hech qachon. Faqat eski JavaScript kodini asta-sekin o‘tkazayotganda |
| `never` | “Bunday qiymat bo‘lishi mumkin emas” | Hamma holat ko‘rib chiqilganini tekshirishda; doim xato beradigan funksiyada |

```ts
function parseLimit(raw: unknown): number {
  if (typeof raw === 'string' && /^\d+$/.test(raw)) return Number(raw)
  if (typeof raw === 'number' && Number.isInteger(raw)) return raw
  return 20
}

const x: any = 'matn'
x.foo.bar()                        // kompilyatsiyadan o‘tadi, runtime’da yiqiladi
const y: unknown = 'matn'
y.toUpperCase()                    // ✗ — avval: if (typeof y === 'string')

function fail(msg: string): never { throw new Error(msg) }
```

**Tipik xato:** qizil chiziqni yo‘qotish uchun `any` yozish. Xato yo‘qolmaydi, faqat endi uni foydalanuvchi ko‘radi.
:::

::: api (a: A, b?: B) => R · function f(...args: T[]): R
Funksiyaning tipi: qanday parametrlar oladi va nima qaytaradi. Boshqa funksiyaga beriladigan yoki `props` orqali keladigan funksiyalar uchun kerak.

```ts
type OnSelect = (id: string) => void
type Comparator<T> = (a: T, b: T) => number

function sortTasks(tasks: Task[], cmp: Comparator<Task>): Task[] {
  return tasks.toSorted(cmp)
}

function log(message: string, level?: 'info' | 'warn') { … }     // ixtiyoriy parametr
function sum(...nums: number[]): number { return nums.reduce((s, n) => s + n, 0) }

const fetchTask = async (id: string): Promise<Task> => { … }     // async → Promise<T>
```

**Tipik xato:** `Function` deb yozish. U istalgan funksiyani qabul qiladi va argumentlarini tekshirmaydi. Nima olib, nima qaytarishini aniq yozing: `(id: string) => void`. `void` — “natijasi kerak emas” degani, undan qiymat kutmang.
:::

## Narrowing: tipni toraytirish

**Nima bu.** Qiymat `string | Date | null` bo‘lsa, uning ustida `toUpperCase()` chaqirib bo‘lmaydi: u sana bo‘lib chiqishi mumkin. Avval tekshirasiz: `if (typeof due === 'string')`. Shundan keyin TypeScript shu blok ichida `due` aniq matn ekanini biladi. Tipning shu tarzda aniqlashishi **narrowing** (toraytirish) deyiladi.

::: sim ts-torayish | Har qatorda kompilyator nimani biladi va brauzerda aslida nima bor? `as` va `0` tuzoqlarini ham ko‘ring.
:::

::: api typeof · instanceof · in · === · truthiness
Tipni aniqlashtiradigan oddiy JavaScript tekshiruvlari. `typeof` — oddiy qiymatlar uchun, `instanceof` — klasslar uchun, `in` — obyektda shunday maydon bormi, `===` — aniq qiymat bilan solishtirish.

```ts
function label(due: string | Date | null): string {
  if (due === null) return 'Muddat yo‘q'           // equality → due: string | Date
  if (typeof due === 'string') return due          // typeof → string
  return due.toLocaleDateString('uz-UZ')           // qolgani: Date
}

function message(e: unknown): string {
  if (e instanceof ApiError) return `${e.status}: ${e.message}`   // instanceof
  if (e instanceof Error) return e.message
  return 'Noma’lum xato'
}

type Card = { kind: 'task'; title: string } | { kind: 'note'; body: string }
function text(c: Card) {
  if ('title' in c) return c.title                 // in → { kind: 'task' }
  return c.body
}

function upper(s?: string) {
  if (!s) return ''                                // truthiness → s: string
  return s.toUpperCase()
}
```

**Tipik xato:** sonni `if (!count)` bilan tekshirish: nol ham “yo‘q” bo‘lib qoladi. “Berilmagan” ni so‘ramoqchi bo‘lsangiz: `count == null`.
:::

::: api type U = { kind: 'a'; … } | { kind: 'b'; … } · switch (u.kind)
**Discriminated union** — bir nechta obyekt shaklidan biri, har birida ajratib turadigan bitta umumiy maydon bor (bu yerda `state`). Shu maydonni `switch` bilan tekshirsangiz, TypeScript qaysi shakl ekanini va unda qanday maydonlar borligini biladi.

**Nima uchun kerak.** Yuklash holatini `loading`, `error`, `data` degan uchta alohida maydon bilan yozsangiz, “ham yuklanyapti, ham xato” degan bema’ni holat paydo bo‘lishi mumkin. Bu usulda bunday holatni yozib ham bo‘lmaydi.

```ts
type RemoteData<T> =
  | { state: 'idle' }
  | { state: 'loading' }
  | { state: 'error'; error: string }
  | { state: 'success'; data: T }

function render(r: RemoteData<Task[]>) {
  switch (r.state) {
    case 'idle':    return 'Boshlanmagan'
    case 'loading': return 'Yuklanmoqda…'
    case 'error':   return r.error           // bu yerda faqat error bor
    case 'success': return `${r.data.length} ta vazifa`
    default: {
      const _exhaustive: never = r           // yangi holat qo‘shilsa — kompilyatsiya xatosi
      return _exhaustive
    }
  }
}
```

**Qachon:** bir nechta aniq holati bor narsalar: yuklash, to‘lov, fayl yuklash. Har xil turdagi elementlar ro‘yxati: bildirishnomalar, faollik lentasi.

**Tipik xato:** `default` da `never` tekshiruvini qo‘ymaslik. Keyin yangi holat qo‘shilsa, uni yozish esdan chiqadi va hech kim ogohlantirmaydi. Tekshiruv bo‘lsa, TypeScript unutilgan joyni o‘zi ko‘rsatadi.
:::

::: api function isX(v: unknown): v is X · function assertX(v): asserts v is X
Tekshiruvni alohida funksiyaga chiqarish. **Type guard** (`v is X`) — `true` qaytarsa, TypeScript qiymatni `X` deb hisoblaydi. **Assertion funksiya** (`asserts v is X`) — shart bajarilmasa xato beradi, bajarilsa, undan keyingi hamma qatorda tip aniq.

```ts
function isTask(x: unknown): x is Task {
  return typeof x === 'object' && x !== null && 'id' in x && 'title' in x
}
const items: unknown[] = await loadMixed()
const tasks = items.filter(isTask)              // Task[] — filter ham tushunadi

function assertDefined<T>(v: T, msg = 'Qiymat yo‘q'): asserts v is NonNullable<T> {
  if (v == null) throw new Error(msg)
}
const el = document.querySelector('#app')
assertDefined(el)                               // keyin: Element (null emas)
```

**Qachon:** bir xil tekshiruv ko‘p joyda kerak bo‘lsa; `filter` natijasini toraytirish.

**Tipik xato:** funksiya ichidagi tekshiruvning o‘zi noto‘g‘ri bo‘lishi. TypeScript siz yozgan guard to‘g‘riligini tekshirmaydi, shunchaki ishonadi. Maydonlari ko‘p obyektlar uchun Zod sxemasi ishonchliroq.
:::

::: api qiymat as Tip · qiymat! ¦ ehtiyot bo‘ling
TypeScript’ga “men yaxshiroq bilaman” deyish. `as Tip` — “bu qiymat shu tipda”. `!` — “bu `null` yoki `undefined` emas”. Ikkalasi ham **hech narsani tekshirmaydi**: adashsangiz, xato dastur ishlayotganda chiqadi.

```ts
const input = document.querySelector('#title') as HTMLInputElement   // DOM tipini aniqlashtirish
input.value

const id = route.params.id as string             // Vue Router’da params: string | string[]
const task = tasks.find(t => t.id === id)!       // ⚠ topilmasa — runtime’da undefined bilan davom etadi

const data = (await res.json()) as Task[]        // ✗ yolg‘on bo‘lishi mumkin — Zod ishlating
```

**Qachon:** TypeScript bilmaydigan, lekin siz aniq biladigan holat (DOM elementining aniq turi). Iloji bo‘lsa — tekshiruv bilan almashtiring.

**Tipik xato:** server javobi va `JSON.parse` natijasiga `as` qo‘yish. Boshqa narsa kelsa, bilmay qolasiz. `!` ni har joyda yozish ham shunday.
:::

## Generics

**Nima bu.** Generic — tipni parametr qilib oladigan funksiya yoki tip. Masalan, “massivning birinchi elementini ber” degan funksiya matnlar uchun ham, vazifalar uchun ham bir xil. Uni har tip uchun qaytadan yozmaymiz: `T` degan o‘rinbosar qo‘yamiz. `Task[]` berilsa, natija ham `Task` bo‘ladi, `string[]` berilsa — `string`.

::: api function f<T>(x: T): T · <T extends Cheklov> · interface Box<T = Default>
`<T>` — tip parametri, uning o‘rniga chaqirilganda haqiqiy tip qo‘yiladi. Odatda TypeScript uni argumentdan o‘zi aniqlaydi. `T extends { id: string }` — “`T` da `id` bo‘lishi shart”, `T = Default` — ko‘rsatilmasa, shu tip.

```ts
function first<T>(items: readonly T[]): T | undefined {
  return items[0]
}
first(tasks)                    // T = Task → natija: Task | undefined
first(['a', 'b'])               // T = string

function byId<T extends { id: string }>(items: T[]): Map<string, T> {   // T’da id bo‘lishi shart
  return new Map(items.map(i => [i.id, i]))
}
byId(tasks)                     // ✓ Map<string, Task>
byId([1, 2])                    // ✗ number’da id yo‘q

interface Paginated<T> { data: T[]; meta: { nextCursor: string | null } }
type TaskPage = Paginated<Task>

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json() as Promise<T>          // ⚠ T — va’da, kafolat emas (Zod bo‘limiga qarang)
}
const page = await getJson<TaskPage>('/api/tasks')   // T qo‘lda berilgan
```

**Qachon:** qayta ishlatiladigan yordamchi funksiyalar (`groupBy`, `byId`), API klient, composables (`useAsyncState<T>`), generic komponentlar (4-bob: `<script setup generic="T">`).

**Tipik xato:** `T` faqat bitta joyda ishlatilgan: `function log<T>(x: T): void`. Bunda u hech narsani bog‘lamaydi, `unknown` yozish yetadi. Yana biri: `getJson<Task[]>(…)` ma’lumotni tekshiradi deb o‘ylash — u faqat tipni e’lon qiladi.
:::

## Utility tiplar

**Nima bu.** Bor tipdan yangisini yasab beradigan tayyor vositalar. “Vazifa, lekin hamma maydoni ixtiyoriy” yoki “vazifaning faqat nomi va holati” degan tipni qo‘lda qaytadan yozmaysiz, `Task` dan hosil qilasiz. `Task` ga yangi maydon qo‘shilsa, qolganlari o‘zi yangilanadi. Misollar shu tip ustida:

```ts
interface Task {
  id: string; projectId: string; title: string; description: string | null
  status: 'todo' | 'in_progress' | 'done'; priority: 1 | 2 | 3
  assigneeId: string | null; dueDate: string | null; createdAt: string; version: number
}
```

::: api Partial<T> · Required<T> · Readonly<T>
`Partial` — hamma maydon ixtiyoriy bo‘ladi (`?`). `Required` — hammasi majburiy. `Readonly` — hech birini o‘zgartirib bo‘lmaydi. Uchalasi ham faqat birinchi qavatga ta’sir qiladi, ichidagi obyektlarga emas.

```ts
type TaskPatch = Partial<Task>
const patch: TaskPatch = { status: 'done' }        // ✓ boshqa maydonlar shart emas

interface Options { pageSize?: number; sort?: string }
const DEFAULTS: Required<Options> = { pageSize: 20, sort: 'createdAt' }   // hammasi to‘ldirilishi shart

function show(task: Readonly<Task>) {
  task.title = 'x'                                 // ✗ props kabi o‘zgartirib bo‘lmaydi
}
```

**Qachon:** `Partial` — PATCH so‘rovi, forma qoralamasi, `Object.groupBy` natijasi. `Required` — default sozlamalar. `Readonly` — funksiya argumentni o‘zgartirmasligini kafolatlash.

**Tipik xato:** serverga yuboriladigan narsaga `Partial<Task>` yozish. U `id` va `version` kabi tegib bo‘lmaydigan maydonlarni ham o‘zgartirishga ruxsat beradi. Faqat keraklisini sanang: `Partial<Pick<Task, 'title' | 'status'>>`.
:::

::: api Pick<T, 'a' | 'b'> · Omit<T, 'a' | 'b'>
`Pick` — faqat sanab o‘tilgan maydonlarni oladi. `Omit` — sanab o‘tilganlardan **boshqa** hammasini oladi.

```ts
type TaskPreview = Pick<Task, 'id' | 'title' | 'status'>        // ro‘yxat uchun qisqa shakl
type CreateTaskInput = Omit<Task, 'id' | 'createdAt' | 'version'>   // server o‘zi beradigan maydonlarsiz

type UpdateTaskInput =
  Partial<Pick<Task, 'title' | 'description' | 'status' | 'priority' | 'dueDate'>>
  & Pick<Task, 'version'>                                        // version majburiy, qolgani ixtiyoriy
```

**Qachon:** serverga yuboriladigan ma’lumotning shakli (yaratishda `id` yo‘q, uni server beradi), komponentga kerakli maydonlar.

**Tipik xato:** `Omit` da maydon nomini xato yozish: `Omit<Task, 'idd'>` indamay o‘tib ketadi va `id` qolib ketadi. `Pick` esa noto‘g‘ri nomga darrov xato beradi, shuning uchun imkon bo‘lsa shuni oling.
:::

::: api Record<K, V>
Kalitlari va qiymatlari ma’lum tipda bo‘lgan obyekt. `Record<Task['status'], string>` — “har bir holat uchun bitta matn bo‘lsin”. Birortasi unutilsa, xato chiqadi.

```ts
type Board = Record<Task['status'], Task[]>
const board: Board = { todo: [], in_progress: [], done: [] }   // uchala kalit shart

const STATUS_LABEL: Record<Task['status'], string> = {
  todo: 'Bajarilishi kerak',
  in_progress: 'Jarayonda',
  done: 'Bajarildi',
}                                                // yangi status qo‘shilsa — shu yerda xato chiqadi

const cache: Record<string, Task> = {}           // istalgan satr kalit
```

**Qachon:** har holatga yorliq, rang yoki belgi biriktirish. Yangi holat qo‘shilganda unutilgan joyni TypeScript o‘zi ko‘rsatadi.

**Tipik xato:** o‘qilgan qiymat har doim bor deb hisoblash. `cache['yo‘q']` TypeScript uchun `Task`, aslida esa `undefined`. `noUncheckedIndexedAccess` sozlamasini yoqing (pastda) yoki `Map` ishlating: u “bo‘lmasligi mumkin” deb eslatadi.
:::

::: api Exclude<U, X> · Extract<U, X> · NonNullable<T>
“Shulardan biri” degan tip (union) bilan ishlaydi. `Exclude` — ba’zi variantlarni olib tashlaydi. `Extract` — faqat ko‘rsatilganlarini qoldiradi. `NonNullable` — `null` va `undefined` ni olib tashlaydi.

```ts
type Status = Task['status']                       // 'todo' | 'in_progress' | 'done'
type OpenStatus = Exclude<Status, 'done'>          // 'todo' | 'in_progress'
type Final = Extract<Status, 'done' | 'archived'>  // 'done'
type AssigneeId = NonNullable<Task['assigneeId']>  // string
```

**Qachon:** union’ning qismi bilan ishlaydigan funksiyalar (`moveToOpen(s: OpenStatus)`), tekshiruvdan keyingi tip.
:::

::: api ReturnType<F> · Parameters<F> · Awaited<T>
Tayyor funksiyadan tip olish. `ReturnType` — nima qaytaradi, `Parameters` — qanday argumentlar oladi, `Awaited` — Promise ichida nima bor. `typeof` kerak, chunki funksiyaning o‘zi emas, tipi so‘raladi.

```ts
function useTasks() { const tasks = ref<Task[]>([]); async function load() { … ; return tasks.value }; return { tasks, load } }

type UseTasks = ReturnType<typeof useTasks>         // { tasks: Ref<Task[]>; load: () => Promise<Task[]> }
type LoadResult = Awaited<ReturnType<UseTasks['load']>>   // Task[]
type FetchArgs = Parameters<typeof fetch>           // [input: RequestInfo | URL, init?: RequestInit]
```

**Qachon:** kutubxona tipni eksport qilmagan bo‘lsa, composable natijasini boshqa joyda tiplash, wrapper funksiyalar (`(...args: Parameters<typeof f>)`).
:::

### `keyof`, `typeof` va indexed access

::: api keyof T · typeof qiymat · T['maydon'] · T[number]
`keyof Task` — `Task` ning hamma maydon nomlari: `'id' | 'title' | …`. `typeof qiymat` — tayyor qiymatdan uning tipini olish. `Task['id']` — bitta maydonning tipi. `T[number]` — massiv elementining tipi.

```ts
type TaskKey = keyof Task                          // 'id' | 'projectId' | 'title' | …
type TaskId = Task['id']                           // string
type StatusOrNull = Task['status' | 'assigneeId']  // union

const STATUS_LABEL = { todo: 'Bajarilishi kerak', in_progress: 'Jarayonda', done: 'Bajarildi' } as const
type StatusKey = keyof typeof STATUS_LABEL         // 'todo' | 'in_progress' | 'done'
type Label = (typeof STATUS_LABEL)[StatusKey]      // qiymatlar union’i

const PRIORITIES = [1, 2, 3] as const
type Priority = (typeof PRIORITIES)[number]        // 1 | 2 | 3

function getField<T, K extends keyof T>(obj: T, key: K): T[K] { return obj[key] }
getField(task, 'title')                            // string
getField(task, 'titel')                            // ✗ — xato kalit
```

**Qachon:** konstanta obyekt yoki massivdan tip chiqarish (bitta manba), maydon nomini parametr qilib oladigan funksiyalar (saralash ustuni, forma maydoni).
:::

::: api { [K in keyof T]: … } · T extends U ? X : Y
**Mapped type** — boshqa tipning har maydoni uchun yangi maydon yasaydi: “har maydonga xato matni”. **Conditional type** — shartga qarab tip tanlaydi: “massiv bo‘lsa, elementining tipi”. Yuqoridagi `Partial`, `Pick` va boshqalar aynan shular bilan yozilgan.

```ts
type FormErrors<T> = { [K in keyof T]?: string }
const errors: FormErrors<CreateTaskInput> = { title: 'Sarlavha majburiy' }

type Nullable<T> = { [K in keyof T]: T[K] | null }

type ElementOf<T> = T extends readonly (infer U)[] ? U : never
type T1 = ElementOf<Task[]>                       // Task
```

**Qachon:** forma xatolari, “har maydon uchun” tiplar. Murakkab conditional tiplar ko‘proq kutubxona yozuvchilari uchun — ilova kodida kamdan-kam kerak.
:::

## `as const`, `satisfies` va `import type`

::: api qiymat as const ¦ TS 3.4
Qiymatni “hech qachon o‘zgarmaydi” deb belgilaydi va tipini eng aniq holatda saqlaydi: `['todo', 'done']` oddiy holda “matnlar ro‘yxati”, `as const` bilan esa “aynan `todo` va `done`”.

```ts
const statuses = ['todo', 'in_progress', 'done']            // string[]
const STATUSES = ['todo', 'in_progress', 'done'] as const   // readonly ['todo', 'in_progress', 'done']
type Status = (typeof STATUSES)[number]                     // 'todo' | 'in_progress' | 'done'

const ROUTES = { tasks: '/tasks', settings: '/settings' } as const
ROUTES.tasks                                                // tip: '/tasks' (string emas)
```

**Qachon:** konstantalar ro‘yxati, `enum` o‘rniga — runtime’dagi massiv va tip bitta manbadan.

**Tipik xato:** `as const` bilan yozilgan ro‘yxatga qo‘shimcha qilmoqchi bo‘lish. U faqat o‘qish uchun, `push` xato beradi.
:::

::: api qiymat satisfies Tip ¦ TS 4.9
Qiymat tipga **mosligini tekshiradi**, lekin aniq tipini yo‘qotmaydi. Oddiy `: Tip` yozuvidan farqi: u qiymatni o‘sha umumiy tipga kengaytirib yuboradi va siz bilgan tafsilot yo‘qoladi.

```ts
type RouteMap = Record<string, string | ((id: string) => string)>

const routes = {
  tasks: '/tasks',
  task: (id: string) => `/tasks/${id}`,
} satisfies RouteMap

routes.task('t1')               // ✓ tip saqlangan — funksiya ekanini biladi
routes.tasks.toUpperCase()      // ✓ satr ekanini biladi

const routes2: RouteMap = { tasks: '/tasks', task: (id: string) => `/tasks/${id}` }
routes2.task('t1')              // ✗ string | (id) => string — avval tekshirish kerak
```

**Qachon:** konfiguratsiya obyektlari, mapping’lar — shakli tekshirilsin, lekin aniq tip yo‘qolmasin. `as const satisfies T` — ikkalasi birga.
:::

::: api import type { T } from '…' · import { type T, f } from '…'
Boshqa fayldan faqat tipni olish. Loyiha yig‘ilganda bu qator butunlay o‘chiriladi, faylning o‘zi yuklanmaydi.

```ts
import type { Task } from '#shared/types/task'
import { type Task, TaskSchema } from '#shared/schemas/task'   // aralash
```

**Qachon:** har doim, faqat tip kerak bo‘lsa. `verbatimModuleSyntax: true` buni majburiy qiladi va bundler bilan muammolarni oldini oladi.
:::

**`enum` yoki “shulardan biri”?** Boshqa tillarda sanoqli qiymatlar uchun `enum` ishlatiladi. TypeScript’da ham bor, lekin yangi kodda kerak emas:

| | `enum Status { Todo = 'todo' }` | `type Status = 'todo' \| 'done'` va `as const` obyekt |
|---|---|---|
| Brauzerga kod qo‘shadimi | ha | yo‘q, faqat tip |
| Node.js’da TypeScript’ni to‘g‘ridan-to‘g‘ri ishga tushirsa | ishlamaydi | ishlaydi |
| JSON’dan kelgan qiymat | o‘girish kerak | shunday ishlayveradi |
| Tavsiya | yangi kodda yozmang | shuni ishlating |

::: rare
`enum`, `namespace`, function overload’lar, abstract klasslar, dekoratorlar (NestJS’da kerak — 2-tom), template literal tiplar (`` `${Entity}:created` ``), `declare module` (kutubxona tiplarini kengaytirishda), `unique symbol`, variance annotatsiyalari (`in`/`out`). [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
:::

## Runtime chegarasi: Zod

**Nima bu.** Zod — ma’lumot kutilgan shaklda ekanini **dastur ishlayotgan paytda** tekshiradigan kutubxona. Shaklni bir marta yozasiz (bu **sxema** deyiladi): “`title` — matn, kamida 1 belgi”. Undan ham tekshiruv, ham TypeScript tipi chiqadi.

**Qayerda kerak.** Ma’lumot tashqaridan kelgan joyda: server javobi, forma, manzildagi parametrlar, `localStorage`.

::: api z.string() · z.number() · z.boolean() · z.object({…}) · z.array(s) ¦ Zod 4
Sxema shu bo‘laklardan yig‘iladi. Har birining ketidan qo‘shimcha talab yoziladi: `z.string().min(1).max(200)` — 1 dan 200 belgigacha matn.

| Bo‘lak | Ko‘p ishlatiladigan talablar |
|---|---|
| `z.string()` — matn | `.min(1)`, `.max(200)`, `.trim()` (chetdagi bo‘sh joyni olib tashlaydi), `.toLowerCase()`, `.regex(re)` |
| `z.email()`, `z.url()`, `z.uuid()` | Matnning tayyor ko‘rinishlari |
| `z.iso.date()`, `z.iso.datetime()` | `"2026-12-15"` ko‘rinishidagi sana va vaqt |
| `z.number()` — son | `.int()` (butun), `.min(0)`, `.max(100)`, `.positive()` |
| `z.boolean()`, `z.date()` | |
| `z.array(S)` — ro‘yxat | `.min(1)`, `.max(10)`, `.nonempty()` |
| `z.object({...})` — obyekt | `.strict()` — ortiqcha maydon bo‘lsa, xato |

```ts [shared/schemas/task.ts]
import { z } from 'zod'

export const TaskSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  title: z.string().min(1).max(200),
  description: z.string().nullable(),
  status: z.enum(['todo', 'in_progress', 'done']),
  priority: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  assigneeId: z.string().nullable(),
  dueDate: z.iso.date().nullable(),
  createdAt: z.iso.datetime(),
  version: z.number().int(),
  labels: z.array(z.string().max(30)).max(10).default([]),
})
```

**Tipik xato:** `z.object` ro‘yxatda yo‘q maydonlarni xato bermasdan **olib tashlaydi**. Ortiqcha maydon ham xato bo‘lishi kerak bo‘lsa, `.strict()` qo‘shing.
:::

::: api z.enum([…]) · z.literal(v) · z.union([…]) · z.discriminatedUnion(key, […])
Sanoqli qiymatlar va variantlar. `z.enum` — shu matnlardan biri. `z.literal` — aynan shu qiymat. `z.union` — bir nechta sxemadan biri. `z.discriminatedUnion` — bitta umumiy maydonga qarab tanlaydi, xato xabari ham aniqroq chiqadi.

```ts
const TaskStatus = z.enum(['todo', 'in_progress', 'done'])
TaskStatus.options                       // ['todo', 'in_progress', 'done'] — select uchun
type TaskStatus = z.infer<typeof TaskStatus>

const Notification = z.discriminatedUnion('type', [
  z.object({ type: z.literal('assigned'), taskId: z.string() }),
  z.object({ type: z.literal('comment'), taskId: z.string(), text: z.string() }),
])
```
:::

::: api .optional() · .nullable() · .nullish() · .default(v)
“Qiymat bo‘lmasligi mumkin” degan belgilar. `optional` — maydonning o‘zi bo‘lmasligi mumkin. `nullable` — `null` bo‘lishi mumkin. `nullish` — ikkalasi ham. `default` — kelmasa, shu qiymat qo‘yiladi.

```ts
z.object({
  description: z.string().nullable(),       // string | null — maydon bo‘lishi shart
  dueDate: z.iso.date().optional(),         // string | undefined
  page: z.number().default(1),              // kelmasa → 1
})
```

**Tipik xato:** `null` bilan “yo‘q” ni adashtirish. Server `"dueDate": null` yuborsa va siz `.optional()` yozgan bo‘lsangiz, tekshiruv yiqiladi. Qoida: qiymat `null` bo‘lishi mumkin — `.nullable()`, maydonning o‘zi bo‘lmasligi mumkin — `.optional()`.
:::

::: api schema.parse(x) · schema.safeParse(x) · z.infer<typeof S>
`parse` — ma’lumotni tekshiradi: mos bo‘lsa qaytaradi, mos bo‘lmasa xato beradi. `safeParse` — xato bermaydi, natijani obyekt qilib qaytaradi: `success: true` va `data` yoki `success: false` va `error`. `z.infer` — sxemadan TypeScript tipini oladi.

```ts
export type Task = z.infer<typeof TaskSchema>      // tip sxemadan — qo‘lda takrorlanmaydi

const ListSchema = z.object({ data: z.array(TaskSchema), meta: z.object({ nextCursor: z.string().nullable() }) })

export async function listTasks(projectId: string) {
  const json: unknown = await $fetch(`/api/projects/${projectId}/tasks`)
  const parsed = ListSchema.safeParse(json)
  if (!parsed.success) {
    console.error(z.prettifyError(parsed.error))   // qaysi maydon nima uchun — o‘qiladigan matn
    throw new Error('Server javobi kutilgan formatda emas')
  }
  return parsed.data                               // to‘liq tiplangan va tekshirilgan
}

const r = CreateTaskSchema.safeParse(formValues)
if (!r.success) errors.value = z.flattenError(r.error).fieldErrors   // { title: ['Sarlavha majburiy'] }
```

**Qachon:** `parse` — noto‘g‘ri ma’lumot kelishi dasturdagi nosozlik bo‘lgan joyda (server javobi, sozlama fayli). `safeParse` — foydalanuvchi yozgan ma’lumotda: xatoni unga ko‘rsatish kerak.

**Tipik xato:** tekshirib, keyin baribir eskisini ishlatish. Bo‘sh joylarni kesish (`trim`), standart qiymat (`default`) va aylantirish faqat `parse` **qaytargan** qiymatda bo‘ladi: `const data = Schema.parse(body)` va keyin `data` ni ishlating.
:::

::: api .pick({…}) · .omit({…}) · .extend({…}) · .partial()
Bitta asosiy sxemadan boshqalarini hosil qilish: faqat kerakli maydonlar, ba’zilarisiz, qo‘shimchasi bilan yoki hammasi ixtiyoriy.

```ts
export const CreateTaskSchema = TaskSchema
  .pick({ title: true, description: true, priority: true, dueDate: true })
  .extend({ title: z.string().trim().min(1, 'Sarlavha majburiy') })   // maydonni qayta aniqlash

export const UpdateTaskSchema = CreateTaskSchema.partial()            // hammasi ixtiyoriy
  .extend({ version: z.number().int() })

const PublicUser = UserSchema.omit({ passwordHash: true, email: true })   // javobdan maxfiy maydonlarni chiqarish
```

**Qachon:** yaratish/yangilash sxemalari bitta asosiy sxemadan — maydon qoidalari bir joyda o‘zgaradi.
:::

::: api z.coerce.number() · .transform(fn) · .refine(fn, xabar)
`coerce` — avval kerakli turga o‘giradi, keyin tekshiradi: manzildagi `'2'` matni 2 soniga aylanadi. `transform` — tekshiruvdan keyin qiymatni o‘zgartiradi. `refine` — o‘zingizning qoidangiz: “ikki parol bir xil bo‘lsin”.

```ts
const FilterSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),       // URL’dan '2' → 2
  q: z.string().trim().max(100).optional(),
  tags: z.string().optional().transform(s => s?.split(',').filter(Boolean) ?? []),
})

const PasswordForm = z.object({ password: z.string().min(8), confirm: z.string() })
  .refine(v => v.password === v.confirm, { message: 'Parollar mos emas', path: ['confirm'] })

const DateRange = z.object({ from: z.iso.date(), to: z.iso.date() })
  .refine(r => r.from <= r.to, { message: '“Gacha” sanasi “dan” dan oldin bo‘lmasin', path: ['to'] })
```

**Tipik xatolar:**

- `z.coerce.number()` bo‘sh maydonni ham qabul qiladi, chunki bo‘sh matn `0` ga aylanadi. To‘ldirish shart bo‘lsa, avval `z.string().min(1)` bilan tekshiring.
- `refine` da `path` yozmaslik: xato qaysi maydonniki ekani noma’lum bo‘lib qoladi va formada ko‘rinmaydi.
:::

::: note Standard Schema
Zod’dan boshqa shunga o‘xshash kutubxonalar ham bor: Valibot, ArkType. Ularning hammasi **Standard Schema** degan umumiy ko‘rinishni qo‘llaydi, shuning uchun forma kutubxonalari va Nuxt istalganini qabul qiladi.
:::

::: rare
`z.compile(schema)` (4.5 dan — juda ko‘p marta parse qilinadigan sxemalarni tezlashtirish), `z.deepPartial`, `.brand()` (nominal tiplar), `z.lazy` (rekursiv sxemalar), `.superRefine`, `.pipe`, `zod/mini`, JSON Schema’ga eksport (`z.toJSONSchema`). [Zod documentation](https://zod.dev/)
:::

## Xatolarni tiplash: `Result` patterni

**Muammo nimada.** Funksiya `throw` bilan xato bersa, bu uning tipida ko‘rinmaydi va chaqirgan odam `catch` yozishni unutadi. Kutiladigan xatolar uchun boshqa yo‘l bor: funksiya xato tashlamaydi, “o‘tdi yoki o‘tmadi” degan natija qaytaradi.

```ts
type Result<T, E = string> = { ok: true; value: T } | { ok: false; error: E }

async function safeCall<T>(fn: () => Promise<T>): Promise<Result<T>> {
  try { return { ok: true, value: await fn() } }
  catch (e) { return { ok: false, error: e instanceof Error ? e.message : 'Noma’lum xato' } }
}

const r = await safeCall(() => listTasks('p_1'))
if (!r.ok) showToast(r.error)
else tasks.value = r.value.data
```

::: izoh
`type Result<T, E = string>` :: Ikki holatdan biri: `ok: true` va qiymat yoki `ok: false` va xato matni.
`async function safeCall<T>` :: Berilgan funksiyani ishga tushiradi. Xato chiqsa, uni ushlab, oddiy natijaga aylantiradi.
`if (!r.ok) showToast(r.error)` :: TypeScript avval `ok` ni tekshirishni talab qiladi, aks holda `r.value` ga murojaat qilib bo‘lmaydi. Xatoni unutib bo‘lmaydi.
:::

## `tsconfig`: eng muhim sozlamalar

**Nima bu.** `tsconfig.json` — TypeScript qanchalik qattiq tekshirishini belgilaydigan sozlama fayli.

| Sozlama | Tavsiya | Nima beradi |
|---|---|---|
| `strict` | `true` (6-versiyadan standart) | `null` bo‘lishi mumkin bo‘lgan joylarni va tipi yozilmagan parametrlarni ko‘rsatadi |
| `noUncheckedIndexedAccess` | `true` | `arr[0]` topilmasligi mumkinligini hisobga oladi: tipiga `undefined` qo‘shiladi |
| `exactOptionalPropertyTypes` | xohishga ko‘ra | “Maydon yo‘q” va “maydon `undefined`” ni ajratadi |
| `verbatimModuleSyntax` | `true` | Tipni `import type` bilan olishni majburiy qiladi |
| `moduleResolution` | `bundler` | Vite va Nuxt loyihalari uchun |
| `isolatedModules` | `true` | Har fayl alohida o‘giriladi, Vite shunday ishlaydi |
| `skipLibCheck` | `true` | Kutubxonalar ichini qayta tekshirmaydi, tezroq ishlaydi |
| `paths` | Nuxt o‘zi yozadi | `~/` va `@/` kabi qisqa yo‘llar |

::: tip Nuxt loyihasida
Nuxt `.nuxt/tsconfig.*.json` fayllarini o‘zi yaratadi; root `tsconfig.json` ularga havola qiladi. Aliaslar va auto-import tiplari shu yerdan keladi — ularni qo‘lda takrorlamang. Tip tekshiruvi: `npx nuxt typecheck` (ichida `vue-tsc`).
:::

## TypeScript va Vue

Komponentga `lang="ts"` qo‘shilsa, TypeScript unga kiradigan va undan chiqadigan ma’lumotni ham tekshiradi. Nomi xato yoki turi boshqa qiymat bersangiz, buni brauzerda emas, yozayotgan paytingizda ko‘rasiz. Quyida komponentning tip yoziladigan hamma joyi bor.

```vue [components/TaskCard.vue]
<script setup lang="ts">
import type { Task } from '~/shared/types/task'

const props = withDefaults(defineProps<{ task: Task; compact?: boolean }>(), { compact: false })
const emit = defineEmits<{
  select: [id: string]
  statusChange: [id: string, status: Task['status']]
}>()
</script>
```

::: izoh
`lang="ts"` :: Shu komponentda TypeScript ishlatiladi.
`defineProps<{ task: Task; compact?: boolean }>()` :: Komponent ota komponentdan nima oladi: majburiy `task` va ixtiyoriy `compact`.
`withDefaults(…` :: `compact` berilmasa, `false` bo‘ladi.
`defineEmits<{` :: Komponent yuqoriga qanday xabarlar yuboradi: `select` bilan `id`, `statusChange` bilan `id` va yangi holat.
:::

Batafsil — 4-bobda: typed `defineModel`, `InjectionKey`, generic komponentlar (`<script setup lang="ts" generic="T">`).

::: warn TypeScript 7 va Vue loyihalari
TypeScript 7 boshqa tilda (Go) qaytadan yozilgan va 8–12 baravar tez. Lekin Vue’ning tekshiruvchisi (`vue-tsc`) va muharrir plagini eski versiyaning ichki imkoniyatlariga tayanadi, ular 7 da yo‘q. Shuning uchun Vue loyihasi hozircha **6.0 da qoladi**.

7.1 da (2026-yil dekabr) boshqa yo‘l ochildi — **content mapper**: `.vue` faylini TypeScript tushunadigan ko‘rinishga aylantirib beradigan qo‘shimcha. Vue uchun `@vue/content-mapper` bor, lekin hozircha sinov holatida (**alpha**). Alohida branch’da sinab ko‘rish mumkin:

```sh
npm i -D typescript @vue/content-mapper@alpha
npx tsc --runExternalCode --noEmit     # .vue fayllarning template’i ham tekshiriladi
```

```json [tsconfig.json]
{ "contentMappers": [{ "package": "@vue/content-mapper" }] }
```

`--runExternalCode` bu qo‘shimchaga ruxsat beradi: u kompyuteringizda ishlaydigan begona kod, TypeScript uni ruxsatsiz ishga tushirmaydi.
:::

## Tipik xatolar

| Kodda nima bor | Muammo | Qanday yozish kerak |
|---|---|---|
| Xatoni `any` bilan yo‘qotish | Xato yashirinadi va foydalanuvchida chiqadi | `unknown` va tekshiruv |
| Server javobida `as Task` | Hech narsa tekshirilmaydi | Zod: `parse` yoki `safeParse` |
| Hamma joyda `!` | Qiymat yo‘q bo‘lsa, dastur yiqiladi | Aniq tekshiruv yoki `assertDefined` |
| Bir tip ikki joyda qo‘lda yozilgan | Biri o‘zgaradi, ikkinchisi unutiladi | `z.infer` yoki `Pick`, `Omit` |
| `// @ts-ignore` | Keyingi qatordagi hamma xatoni yashiradi | Sababini tuzatish; ilojsiz bo‘lsa `// @ts-expect-error` va izoh |
| Holat bir nechta `boolean` bilan | Bema’ni holatlar paydo bo‘ladi | Discriminated union |
| `enum` | Ortiqcha kod | `'a' \| 'b'` va `as const` |
| `Function`, `object`, `{}` tiplari | Deyarli hech narsani tekshirmaydi | Aniq yozuv: `(id: string) => void` |

## Xavfsizlik: tiplar himoya emas

::: sec “Tiplangan” degani “tekshirilgan” degani emas
- **Tashqi ma’lumotni TypeScript ko‘rmaydi.** Server javobi, manzildagi parametr, `localStorage` — istalgan narsa bo‘lib chiqishi mumkin, hujumchi ham yuborishi mumkin. Kirish joyida Zod bilan tekshiring.
- **`as` va `any` xavfli joyni yashiradi.** `JSON.parse(x) as Settings` dan keyin `settings.redirectUrl` ga o‘tkazsangiz, foydalanuvchi soxta saytga tushib qolishi mumkin.
- **Ruxsat tip bilan berilmaydi.** Frontenddagi `user.role === 'admin'` faqat tugmani yashirish uchun. Haqiqiy tekshiruv serverda.
- **`@types/…` ham begona paket.** Ularni ham boshqa kutubxonalar kabi yangilab va tekshirib boring (7- va 9-boblar).
:::

## Yangi: TypeScript 6 va 7

::: new TypeScript 7.0 — 2026-yil 8-iyul
Tekshiruvchi dastur Go tilida qaytadan yozildi: 8–12 baravar tez, xotirani 6–26 % kam oladi. `npm i -D typescript` endi 7-versiyani o‘rnatadi, buyruq nomi o‘sha — `tsc`. 6.0 dagi yangi standart sozlamalar saqlangan (`strict: true`, `module: esnext`, `types: []`), eskirganlari (`target: es5`, `moduleResolution: node`, `baseUrl`) endi xato beradi. Boshqa dasturlar ishlatadigan ichki imkoniyatlar bu versiyada yo‘q edi, ular 7.1 da keldi.
:::

::: new TypeScript 7.1 — 2026-yil 17-dekabr
- **Yangi dasturiy API**: `typescript/sync` va `typescript/async`. Boshqa dasturlar tekshiruvchidan shu orqali foydalanadi, eski usulda yozilganlari ishlamaydi.
- **Content mapper’lar**: `.vue`, `.svelte`, `.astro` fayllarni `tsc` ning o‘zi tekshira oladi (yuqoridagi izohga qarang).
- **`target: es2026`** — yangi JavaScript imkoniyatlari: `Math.sumPrecise`, `Iterator.concat`, `Array.fromAsync`.
- `declare module '*.css' with { type: 'css' }` — import qilinadigan fayl turiga qarab tip berish.
- 7.0 ga nisbatan tekshiruv 1,2–2,2 baravar tez, xotira 27–49 % kam.
:::

| Versiya | Sana | Asosiy o‘zgarish | Vue dasturchisi uchun xulosa |
|---|---|---|---|
| 5.8–5.9 | 2025 | `erasableSyntaxOnly`, tezroq tekshiruv | Node’ning type stripping’i bilan mos kod |
| 6.0 | 2026 | Standart qiymatlar zamonaviylashdi, eskirganlar deprecated — 7.0 ga ko‘prik | Vue loyihalari hozircha shu versiyada |
| 7.0 | 2026-07 | Go’dagi native kompilyator | CLI tekshiruvlar uchun tez; Vue tooling’ni kuting |
| 7.1 | 2026-12 | Dasturiy API, content mapper’lar, `es2026` | `.vue` ni `tsc` o‘zi tekshira oladi, lekin Vue mapper’i hali alpha |

## Mashqlar

:::: ex oson | `any` va `unknown`
Quyidagi ikki funksiyaning farqi nimada? Qaysi biri kompilyatsiya xatosi beradi?
```ts
function a(x: any) { return x.title.toUpperCase() }
function b(x: unknown) { return x.title.toUpperCase() }
```
::: ans
`b` xato beradi: `unknown` qiymatdan foydalanishdan oldin uni toraytirish shart. `a` kompilyatsiyadan o‘tadi, lekin `x` da `title` bo‘lmasa runtime’da yiqiladi — `any` tekshiruvni o‘chirib qo‘yadi. To‘g‘ri: `if (isTask(x)) return x.title.toUpperCase()`.
:::
::::

:::: ex oson | Utility tiplar
`Task` tipidan quyidagilarni utility tiplar bilan yasang:

1. yaratish uchun kirish (`id`, `createdAt`, `version` siz)
2. faqat `status` va `version` dan iborat yangilash
3. status bo‘yicha guruhlangan doska
::: ans
```ts
type CreateTask = Omit<Task, 'id' | 'createdAt' | 'version'>
type ChangeStatus = Pick<Task, 'status' | 'version'>
type Board = Record<Task['status'], Task[]>
```
:::
::::

:::: ex o‘rta | Discriminated union yozing
Fayl yuklash komponenti holatlari: kutilmoqda, yuklanmoqda (foiz bilan), muvaffaqiyatli (fayl URL’i bilan), xato (xabar bilan). Tipni yozing va har holat uchun matn qaytaradigan, yangi holat qo‘shilsa kompilyatsiya xatosi beradigan funksiya yozing.
::: ans
```ts
type Upload =
  | { kind: 'idle' }
  | { kind: 'uploading'; percent: number }
  | { kind: 'done'; url: string }
  | { kind: 'failed'; message: string }

function text(u: Upload): string {
  switch (u.kind) {
    case 'idle': return 'Fayl tanlang'
    case 'uploading': return `${u.percent}%`
    case 'done': return 'Yuklandi'
    case 'failed': return u.message
    default: { const n: never = u; return n }
  }
}
```
:::
::::

:::: ex o‘rta | Generic funksiya
`groupBy` funksiyasini tiplang: massiv va kalit funksiyasini qabul qiladi, `Record<K, T[]>` qaytaradi, `K` — `string` ning qism-tipi bo‘lsin. `groupBy(tasks, t => t.status)` natijasi `Record<TaskStatus, Task[]>` (yoki `Partial`) bo‘lishi kerak.
::: ans
```ts
function groupBy<T, K extends string>(items: readonly T[], key: (item: T) => K): Partial<Record<K, T[]>> {
  const out: Partial<Record<K, T[]>> = {}
  for (const item of items) (out[key(item)] ??= []).push(item)
  return out
}
const board = groupBy(tasks, t => t.status)   // Partial<Record<TaskStatus, Task[]>>
```
`Partial` — chunki ba’zi status’larda vazifa bo‘lmasligi mumkin; bu haqiqatni tip ham aks ettiradi.
:::
::::

:::: ex o‘rta | `satisfies` va `as const`
Quyidagi kodda `config.retries` ning tipi qanday? `satisfies` o‘rniga `: Config` yozilsa nima o‘zgaradi?
```ts
type Config = { baseURL: string; retries: number | 'off' }
const config = { baseURL: '/api', retries: 3 } as const satisfies Config
```
::: ans
`config.retries` — literal `3` (`as const` tufayli), `baseURL` — `'/api'`. `satisfies` shaklni tekshiradi, lekin aniq tipni saqlaydi. `const config: Config = …` yozilsa tip kengayadi: `retries: number | 'off'` — ya’ni `'off'` holatini ham hisobga olib tekshirish kerak bo‘ladi.
:::
::::

:::: ex oson | Narrowing xatosi
Nega quyidagi kod xato beradi va qanday tuzatiladi?
```ts
function due(task: Task) {
  return task.dueDate.slice(0, 10)
}
```
::: ans
`dueDate` tipi `string | null` — `null` da `.slice` yo‘q. Tuzatish: `return task.dueDate?.slice(0, 10) ?? '—'` yoki `if (!task.dueDate) return '—'`.
:::
::::

:::: ex o‘rta | Zod sxemadan tip
URL query’dan filtr parametrlarini o‘qing: `status` (ixtiyoriy, uchta qiymatdan biri), `page` (string keladi, son bo‘lishi kerak, standart 1, minimal 1), `q` (ixtiyoriy, bo‘sh joylar olib tashlangan, ko‘pi bilan 100 belgi). Sxema va tipni yozing.
::: ans
```ts
const FilterSchema = z.object({
  status: z.enum(['todo', 'in_progress', 'done']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  q: z.string().trim().max(100).optional(),
})
type Filters = z.infer<typeof FilterSchema>
const filters = FilterSchema.parse(route.query)   // noto‘g‘ri bo‘lsa — xato; UI uchun safeParse
```
:::
::::

:::: ex qiyin | Mapped type
`FormState<T>` tipini yozing: `T` ning har maydoni uchun `{ value: T[K]; touched: boolean; error?: string }` bo‘lsin. `FormState<CreateTask>['title']['value']` — `string` bo‘lishi kerak.
::: ans
```ts
type FormState<T> = {
  [K in keyof T]: { value: T[K]; touched: boolean; error?: string }
}
type S = FormState<CreateTask>['title']['value']   // string
```
:::
::::

:::: ex o‘rta | `as` qayerda yolg‘on gapiradi
Quyidagi kodda qanday runtime xavfi bor? TypeScript buni nega ushlamaydi?
```ts
const saved = JSON.parse(localStorage.getItem('filters') ?? '{}') as Filters
router.push({ query: { ...saved } })
```
::: ans
`localStorage` ni foydalanuvchi, brauzer kengaytmasi yoki eski versiyadagi kod o‘zgartirgan bo‘lishi mumkin — shakl `Filters` ga mos bo‘lmasligi mumkin. `as` kompilyatorga “menga ishon” deydi va hech qanday tekshiruv qilinmaydi. Tuzatish: `FilterSchema.safeParse(JSON.parse(...))`, muvaffaqiyatsiz bo‘lsa standart qiymat.
:::
::::

:::: ex oson | `type` yoki `interface`
Qaysilarini faqat `type` bilan yozish mumkin?

- **a)** `Task` obyekt shakli
- **b)** `'todo' | 'done'`
- **c)** `[number, number]`
- **d)** kutubxonaning global `Window` tipiga maydon qo‘shish
::: ans
(b) va (c) — faqat `type`. (a) — ikkalasi ham. (d) — faqat `interface` (declaration merging): `declare global { interface Window { __APP_VERSION__: string } }`.
:::
::::

:::: ex qiyin | `infer` bilan tip chiqarish
`useTasks()` composable `Promise` qaytaradigan `load` funksiyasini o‘z ichiga oladi. `load` tugaganda beradigan qiymat tipini `typeof useTasks` dan chiqaring. Keyin xuddi shuni istalgan composable uchun qiladigan `LoadOf<F>` tipini `infer` bilan yozing.
::: ans
```ts
type LoadResult = Awaited<ReturnType<ReturnType<typeof useTasks>['load']>>

type LoadOf<F> = F extends (...args: any[]) => { load: (...args: any[]) => Promise<infer R> } ? R : never
```
Birinchisi ichkaridan tashqariga o‘qiladi: `useTasks` qaytaradigan obyekt → uning `load` maydoni → `load` qaytaradigan Promise → `Awaited` bilan ichidagi tip.

Ikkinchisi — naqsh: “`F` shunday funksiya bo‘lsaki, natijasida Promise qaytaradigan `load` bo‘lsa, Promise ichidagi tipni `R` deb ol”. Mos kelmasa — `never`.
:::
::::

:::: ex o‘rta | TS 7 ga o‘tish qarori
Jamoa rahbari: “TypeScript 7 chiqdi, 10 baravar tez — Nuxt loyihamizni bugun o‘tkazamiz” dedi. Qanday javob berasiz va qanday xavfsiz yo‘l taklif qilasiz?
::: ans
`vue-tsc`/Volar (Vue SFC tip tekshiruvi va editor) eski kompilyator API’siga tayanadi, u TS 7 da yo‘q — “bugun” o‘tsak, `nuxt typecheck` yiqiladi. Xavfsiz yo‘l: loyiha va editor 6.0 da qoladi; faqat `.ts` fayllar uchun tezlik kerak bo‘lsa, 7.1 CI’da alohida qadamda ishlaydi. Parallel ravishda alohida branch’da `tsc` + `@vue/content-mapper` sinaladi: u hozircha alpha, shuning uchun natijasi `vue-tsc` niki bilan solishtiriladi. Mapper barqaror chiqqach, butun loyiha o‘tkaziladi. Qaror ADR’da yoziladi.
:::
::::

:::: ex o‘rta | Forma xatolarini ko‘rsatish
`CreateTaskSchema` bilan forma qiymatlarini tekshiring va har maydon uchun birinchi xato xabarini `errors` obyektiga yozing (`{ title?: string; dueDate?: string }`). Xato bo‘lmasa, tekshirilgan qiymatni API’ga yuboring.
::: ans
```ts
const errors = ref<Partial<Record<keyof CreateTaskInput, string>>>({})

async function submit() {
  const r = CreateTaskSchema.safeParse(form.value)
  if (!r.success) {
    const fe = z.flattenError(r.error).fieldErrors
    errors.value = Object.fromEntries(Object.entries(fe).map(([k, v]) => [k, v?.[0]]))
    return
  }
  errors.value = {}
  await $fetch('/api/tasks', { method: 'POST', body: r.data })   // r.data — trim qilingan, tekshirilgan
}
```
`r.data` yuboriladi, `form.value` emas: `trim()` va `default` faqat natijada qo‘llangan.
:::
::::

:::: ex o‘rta | `keyof` bilan saralash
`sortBy(items, key, dir)` funksiyasini tiplang: `key` faqat `T` ning `string` yoki `number` qiymatli maydonlari bo‘lishi mumkin. `sortBy(tasks, 'priority', 'asc')` ishlasin, `sortBy(tasks, 'labels', 'asc')` xato bersin.
::: ans
```ts
type SortableKey<T> = { [K in keyof T]: T[K] extends string | number ? K : never }[keyof T]

function sortBy<T>(items: readonly T[], key: SortableKey<T>, dir: 'asc' | 'desc' = 'asc'): T[] {
  const m = dir === 'asc' ? 1 : -1
  return items.toSorted((a, b) => {
    const x = a[key] as string | number, y = b[key] as string | number
    return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'uz')) * m
  })
}
```
Mapped type har maydonni o‘zi (agar qiymati satr yoki son bo‘lsa) yoki `never` ga aylantiradi; `[keyof T]` ularning union’ini oladi — `never` lar tushib qoladi. `dueDate: string | null` kabi nullable maydonlar ham chiqib ketadi — kerak bo‘lsa shartni kengaytiring.
:::
::::

::: q
1. TypeScript runtime’da nimani kafolatlaydi va nimani kafolatlamaydi?
   = Runtime’da — hech narsani: tiplar kompilyatsiyada o‘chib ketadi. U faqat yozish va build paytida kodning o‘zaro mosligini tekshiradi. API boshqa shakldagi ma’lumot qaytarsa, `as Task` yozilgani uchun TypeScript jim turadi. Shu sababli chegaralarda — API javobi, forma, `localStorage` — runtime tekshiruvi (Zod) kerak.
2. Qachon tip annotatsiyasi yozish shart, qachon inference yetarli?
   = Yozish shart: funksiya parametrlari, eksport qilinadigan funksiyalarning qaytish tipi, bo‘sh boshlang‘ich qiymatlar (`ref<Task[]>([])`, `let user: User | null = null`) va tashqi ma’lumot. Inference yetarli: lokal o‘zgaruvchilar, callback parametrlari, oddiy ifodalar — `const n = items.length` ga `: number` qo‘shish faqat shovqin.
3. `description: string | null` va `dueDate?: string` qanday farq qiladi?
   = `string | null` — maydon **doim bor**, lekin qiymati bo‘lmasligi mumkin. `dueDate?` — maydonning **o‘zi** bo‘lmasligi mumkin. PATCH so‘rovida farq muhim: `{ description: null }` — “tozala”, maydon yo‘q — “tegma”. JSON’ga ham faqat `null` tushadi, `undefined` umuman yozilmaydi.
4. Discriminated union qanday “imkonsiz holatlar”ning oldini oladi?
   = Har variant umumiy teg bilan belgilanadi va faqat o‘ziga tegishli maydonlarni oladi:

   ```ts
   type State =
     | { status: 'loading' }
     | { status: 'success'; data: Task[] }
     | { status: 'error'; message: string }
   ```

   Endi “ham yuklanmoqda, ham xato” yoki “success, lekin `data` yo‘q” holatini yozib bo‘lmaydi. `switch (state.status)` ichida TypeScript qaysi maydonlar borligini o‘zi biladi, yangi variant qo‘shilsa — ko‘rilmagan joyni ko‘rsatadi.
5. `unknown` va `any` farqi nima; qaysi biri qachon?
   = `any` tekshiruvni o‘chiradi: istalgan amal o‘tadi, xato runtime’ga qoladi va `any` boshqa joylarga yuqadi. `unknown` ham istalgan qiymatni qabul qiladi, lekin ishlatishdan oldin toraytirishni talab qiladi (`typeof`, `instanceof`, Zod). Tashqi ma’lumot va `catch (e)` uchun — `unknown`; `any` — faqat eski kodni ko‘chirayotganda vaqtincha.
6. `Pick`, `Omit`, `Partial`, `Record` — har biriga loyihangizdan misol keltiring.
   = - `Pick<Task, 'id' | 'title'>` — ro‘yxat kartasi uchun qisqa ko‘rinish.
   - `Omit<Task, 'id' | 'createdAt'>` — yaratish formasi: server to‘ldiradigan maydonlarsiz.
   - `Partial<TaskInput>` — PATCH tanasi: istalgan maydon bo‘lmasligi mumkin.
   - `Record<TaskStatus, string>` — har holat uchun yorliq; yangi holat qo‘shilsa, kompilyator yorliqni ham talab qiladi.
7. Nega API javobini `as` bilan emas, Zod bilan tekshirish kerak? `parse` va `safeParse` farqi?
   = `as Task` — va’da, tekshiruv emas: server maydon nomini o‘zgartirsa, xato butunlay boshqa joyda `undefined` bo‘lib chiqadi. Zod haqiqiy qiymatni tekshiradi va xatoni chegaraning o‘zida, aynan qaysi maydon noto‘g‘riligi bilan ko‘rsatadi; tipni ham sxemadan olasiz (`z.infer`). `parse` mos kelmasa **otadi**, `safeParse` esa `{ success, data }` yoki `{ success, error }` qaytaradi: formada `safeParse`, API qatlamida ko‘pincha `parse`.
8. `satisfies` qanday muammoni hal qiladi?
   = Qiymatning tipga mosligini tekshiradi, lekin uning aniq tipini saqlab qoladi. `const routes: Record<string, string> = {…}` yozsangiz, kalitlar oddiy `string` bo‘lib qoladi va `routes.hmoe` xatosi topilmaydi. `const routes = {…} satisfies Record<string, string>` da shakl ham tekshiriladi, kalitlar ham aniq qoladi.
:::

::: src
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [TypeScript: Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
- [TypeScript: Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- [Announcing TypeScript 7.0 (2026-07-08)](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/)
- [Announcing TypeScript 7.1 (2026-12-17)](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/)
- [@vue/content-mapper](https://www.npmjs.com/package/@vue/content-mapper)
- [Zod 4 documentation](https://zod.dev/)
- [Zod 4.5: schema compilation (2026-08)](https://zod.dev/blog/zod-4-5)
- [Vue.js: TypeScript with Composition API](https://vuejs.org/guide/typescript/composition-api.html)
- [Nuxt: TypeScript](https://nuxt.com/docs/guide/concepts/typescript)
:::
