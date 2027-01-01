---
num: 4
title: Vue 3: reaktivlik, komponentlar va composables
short: Vue 3
en: The reactive UI layer
zone: teal
zonename: Vue
roadmap: 2-hafta
time: 16–18 soat
versions: Vue 3.5 (barqaror) · 3.6 RC
lead: Vue — saytning ko‘rinadigan qismini yozish uchun freymvork. Siz “ma’lumot shunday bo‘lsa, sahifa bunday ko‘rinsin” deb yozasiz, ma’lumot o‘zgarganda ekranni Vue o‘zi yangilaydi. Bobda har direktiva, funksiya va hook alohida kartada: nima qiladi, misoli, qachon kerak va qayerda xato qilinadi.
---

::: oddiy xotira / Ma’lumot / o‘zgardi | protsessor / Vue / farqini topdi | laptop / Ekran / yangilandi
Elektron jadvalda bitta katakni o‘zgartirsangiz, “Jami” o‘zi qayta hisoblanadi: hech kimga aytmaysiz. Vue saytni shunday qiladi. Siz faqat “ma’lumot shunday bo‘lsa, ekran bunday ko‘rinsin” deb yozasiz, qaysi joyni qayta chizishni Vue o‘zi topadi.
- Ma’lumotga bog‘langan ekran yozasiz
- Sahifani kichik bo‘laklarga (komponentlarga) ajratasiz
- Takrorlanadigan ishni bitta joyga chiqarasiz
:::

## Vue qanday ishlaydi

**Nima bu.** Vue’siz sahifani o‘zgartirish uchun “elementni top, matnini almashtir” degan buyruqlarni o‘zingiz yozasiz. Vue’da esa ikki narsa bor:

- **Deklarativ yozuv** — sahifa qanday ko‘rinishi kerakligini yozasiz, qanday o‘zgartirishni emas: `<p>{{ count }}</p>`.
- **Reaktivlik** — `count` o‘zgarsa, sahifadagi son o‘zi yangilanadi.

::: sim vue-render | Birinchi chizish, yangilanish va `:key` unutilgan ro‘yxat.
:::

1. **Kompilyator** — loyiha yig‘ilayotganda `<template>` ni JavaScript funksiyasiga aylantiradi. Hech qachon o‘zgarmaydigan qismlarni belgilab qo‘yadi va keyin ularni tekshirmaydi.
2. **Render funksiyasi** — ma’lumotni o‘qib, sahifa tavsifini (**Virtual DOM**) qaytaradi. Qaysi ma’lumot o‘qilgani eslab qolinadi.
3. **Yangilash** — ma’lumot o‘zgarsa, faqat uni o‘qigan komponent qayta chiziladi. Vue yangi tavsifni eskisi bilan solishtiradi va sahifada faqat farq qilgan joyini almashtiradi (**patch**).

::: new Vapor Mode — Vue 3.6 (release candidate)
Oddiy rejimda Vue avval sahifa tavsifini tuzadi, keyin solishtiradi. Vapor Mode bu bosqichni olib tashlaydi: sahifa to‘g‘ridan-to‘g‘ri o‘zgartiriladi, xotira kamroq ketadi va tezroq ishlaydi. Uni alohida komponentda yoqish mumkin: `<script setup vapor>`. 2026-yil dekabrda Vue 3.6 hali sinov holatida (npm’dagi barqaror versiya — 3.5.x), shuning uchun haqiqiy loyihada odatiy rejimda qoling.
:::

## SFC va `<script setup>`

**Nima bu.** Vue’da har komponent — bitta `.vue` fayl (**SFC**, Single-File Component). Ichida uch qism: `<script setup>` — kod, `<template>` — ko‘rinishi, `<style>` — uslubi. Kodda e’lon qilgan har narsangiz shablonda darhol ishlaydi, alohida ulash shart emas.

```vue [components/TaskItem.vue]
<script setup lang="ts">
import { computed } from 'vue'
import type { Task } from '~/shared/types/task'

const { task, compact = false } = defineProps<{ task: Task; compact?: boolean }>()
const emit = defineEmits<{ toggle: [id: string] }>()

const isOverdue = computed(() => task.dueDate != null && task.dueDate < new Date().toISOString().slice(0, 10))
</script>

<template>
  <li :class="['task', { 'task--done': task.status === 'done', 'task--late': isOverdue }]">
    <input type="checkbox" :checked="task.status === 'done'" @change="emit('toggle', task.id)">
    <span>{{ task.title }}</span>
    <small v-if="!compact && task.dueDate">{{ task.dueDate }}</small>
  </li>
</template>

<style scoped>
.task--late span { color: var(--danger); }
</style>
```

::: izoh
Bitta vazifani ro‘yxatda ko‘rsatadigan komponent: belgilash katagi, nomi va muddati.
`defineProps<{ task: Task; compact?: boolean }>()` :: Komponent tashqaridan nima oladi: `task` — majburiy, `compact` — ixtiyoriy, berilmasa `false`.
`defineEmits<{ toggle: [id: string] }>()` :: Komponent tashqariga qanday xabar yuboradi: `toggle` va vazifaning `id` si.
`const isOverdue = computed(…` :: Muddati o‘tganmi — boshqa ma’lumotdan hisoblanadi. Muddat bor va bugungi sanadan oldin bo‘lsa, `true`.
`:class="['task',…` :: Elementga sinflar beradi: `task` doim, `task--done` faqat bajarilgan bo‘lsa, `task--late` muddati o‘tgan bo‘lsa.
`@change="emit('toggle', task.id)"` :: Katak bosilganda ota komponentga xabar ketadi.
`{{ task.title }}` :: Vazifa nomini matn qilib chiqaradi.
`v-if="!compact && task.dueDate"` :: Sana faqat `compact` bo‘lmaganda va muddat bor bo‘lsa chiqadi.
`<style scoped>` :: Uslub faqat shu komponentga ta’sir qiladi, boshqa joydagi bir xil sinflarga emas.
:::

::: note Makroslar import qilinmaydi
`defineProps`, `defineEmits`, `defineModel` — oddiy funksiya emas, Vue kompilyatoriga ko‘rsatma. Loyiha yig‘ilganda u bularni kerakli kodga aylantiradi. Shuning uchun `import` yozilmaydi va ularni `if` yoki funksiya ichida chaqirib bo‘lmaydi.
:::

## Template sintaksisi

**Nima bu.** Shablon — HTML va ichiga qo‘shilgan Vue belgilari. `v-` bilan boshlanadigan maxsus atributlar **direktiva** deyiladi: `v-if` — shartga qarab ko‘rsat, `v-for` — takrorla. Ko‘p ishlatiladiganlarining qisqa yozuvi bor: `:` va `@`.

::: api {{ ifoda }}
**Interpolatsiya** — qo‘sh jingalak qavs ichidagi ifoda natijasini matn qilib chiqaradi. Natija doim **oddiy matn** bo‘lib chiqadi: ichida HTML teg bo‘lsa ham ishlamaydi, ekranda ko‘rinadi, xolos. Bu xavfsizlik uchun muhim.

```vue
<h2>{{ task.title }}</h2>
<p>{{ tasks.length }} ta vazifa · {{ done ? 'Bajarildi' : 'Ochiq' }}</p>
<span>{{ formatDate(task.dueDate) }}</span>
<p>{{ '<b>qalin</b>' }}</p>          <!-- ekranda: <b>qalin</b> (matn sifatida) -->
```

**Qachon:** har qanday matn chiqarish. Faqat **ifoda** yoziladi (`if`, `for`, `const` — yo‘q).

**Tipik xato:** template’da murakkab hisob yoki filtrlash — har render’da qayta bajariladi va o‘qish qiyin. `computed` ga chiqaring.
:::

::: api :atribut="ifoda" · v-bind="obyekt" · :class · :style
**Atribut bog‘lash** — atribut qiymati matn emas, JavaScript ifodasi bo‘lsin degan belgi. `disabled="false"` — “false” degan matn, `:disabled="false"` — haqiqiy `false`. `:` — `v-bind:` ning qisqa yozuvi.

```vue
<img :src="user.avatarUrl" :alt="user.name">
<button :disabled="saving || !title">Saqlash</button>
<TaskCard :task="task" :compact="true" />        <!-- prop: true (satr 'true' emas) -->
<TaskCard compact />                              <!-- boolean prop qisqa yozuvi: true -->
<input :id="fieldId" v-bind="$attrs">             <!-- obyektdagi hamma atributlar -->

<!-- class: obyekt (shartli), massiv (bir nechta), oddiy class bilan birga -->
<li class="task" :class="{ 'task--done': task.status === 'done', active: isActive }">
<li :class="['task', `task--${task.status}`, { active: isActive }]">

<!-- style: obyekt, camelCase yoki 'kebab-case' -->
<div class="bar" :style="{ width: progress + '%', backgroundColor: color }">
```

**Qachon:** dinamik atributlar, komponentga props uzatish, shartli klasslar.

**Tipik xatolar:**

- Ikki nuqtani unutish: `<TaskCard task="task">` o‘zgaruvchini emas, “task” degan **matnni** beradi. To‘g‘risi: `:task="task"`.
- `disabled="false"` yozish. HTML’da `disabled` so‘zi borligining o‘zi yetarli, qiymatiga qaralmaydi: tugma o‘chib qoladi. To‘g‘risi: `:disabled="false"`.
:::

::: api @hodisa="handler" · @hodisa.modifikator
**Hodisa tinglash** — “shu voqea bo‘lganda mana buni bajar”: bosilganda, yozilganda, yuborilganda. `@` — `v-on:` ning qisqa yozuvi. Qiymatiga funksiya nomi yoki qisqa ifoda yoziladi. `$event` — voqea haqidagi ma’lumot.

```vue
<button @click="save">Saqlash</button>
<button @click="remove(task.id)">O‘chirish</button>
<input @input="q = ($event.target as HTMLInputElement).value">
<TaskCard @toggle="onToggle" @status-change="(id, s) => move(id, s)" />
```
**Modifikator** — hodisa nomidan keyin nuqta bilan qo‘shiladigan qisqa ko‘rsatma:

| Modifikator | Nima qiladi |
|---|---|
| `.prevent` | `event.preventDefault()` — `@submit.prevent` (sahifa qayta yuklanmaydi) |
| `.stop` | `event.stopPropagation()` |
| `.once` | bir marta |
| `.self` | faqat elementning o‘zida bosilganda (ichki elementlarda emas) — modal fon |
| `.enter`, `.esc`, `.tab`, `.space`, `.up`, `.down` | klaviatura tugmasi |
| `.ctrl`, `.meta`, `.shift`, `.alt` | qo‘shimcha tugma: `@keydown.ctrl.enter` |
| `.left`, `.right` | sichqoncha tugmasi |

```vue
<form @submit.prevent="save">
<input @keydown.enter="add" @keydown.esc="cancel">
<div class="overlay" @click.self="close">
```

**Tipik xato:** `@click="save"` va `@click="save(task)"` ni adashtirish. Qavssiz yozilsa, Vue funksiyaga bosish haqidagi ma’lumotni (hodisa obyektini) beradi. Funksiya vazifani kutayotgan bo‘lsa, unga butunlay boshqa narsa keladi.
:::

::: api v-if · v-else-if · v-else · v-show
Shartga qarab ko‘rsatish. `v-if` — shart bajarilmasa, element sahifada **umuman bo‘lmaydi**. `v-show` — element doim bor, faqat ko‘rinmaydi (`display: none`).

```vue
<UiSpinner v-if="pending" />
<UiError v-else-if="error" :error="error" />
<TaskList v-else-if="tasks.length" :tasks="tasks" />
<EmptyState v-else />

<template v-if="isAdmin">                  <!-- bir nechta elementni o‘rab: DOM’da <template> qolmaydi -->
  <button>Tahrirlash</button>
  <button>O‘chirish</button>
</template>

<div v-show="menuOpen" class="menu">…</div>
```

| | `v-if` | `v-show` |
|---|---|---|
| Shart bajarilmaganda | Element sahifada yo‘q | Element bor, lekin yashirilgan |
| Birinchi chizish | Arzon: hech narsa yaratilmaydi | Qimmatroq: baribir yaratiladi |
| Ko‘rsatib-yashirish | Qimmat: har safar yaratiladi va o‘chiriladi | Arzon |
| Ichiga yozilgan matn, holat | Yo‘qoladi | Saqlanadi |
| Qachon | Kam o‘zgaradigan shart: ruxsat, yuklanish holati | Tez-tez ochilib-yopiladigan menyu, tab |

**Tipik xatolar:**

- `v-if` bilan `v-else` orasiga boshqa element qo‘yish: `v-else` ishlamaydi, ular yonma-yon turishi shart.
- `v-show` ni `<template>` ga yozish: u sahifada haqiqiy element emas, yashiradigan narsa yo‘q.
:::

::: api v-for="(el, i) in ro‘yxat" :key="el.id"
Ro‘yxatni chiqarish: har element uchun bitta bo‘lak takrorlanadi. `:key` — elementning takrorlanmas belgisi, odatda `id`. Vue shu belgi bilan qaysi qator qaysi elementga tegishli ekanini biladi va ro‘yxat o‘zgarganda ularni adashtirmaydi.

```vue
<li v-for="task in tasks" :key="task.id">{{ task.title }}</li>
<li v-for="(task, index) in tasks" :key="task.id">{{ index + 1 }}. {{ task.title }}</li>
<li v-for="(count, status) in countsByStatus" :key="status">{{ status }}: {{ count }}</li>   <!-- obyekt -->
<button v-for="page in totalPages" :key="page" @click="go(page)">{{ page }}</button>       <!-- 1..N -->

<template v-for="group in groups" :key="group.id">           <!-- bir nechta element -->
  <h3>{{ group.name }}</h3>
  <TaskCard v-for="t in group.tasks" :key="t.id" :task="t" />
</template>
```

**Qachon:** har qanday ro‘yxat. Filtrlash va saralash — `computed` da, template’da emas.

**Tipik xatolar:**

- **`:key` ga indeksni berish.** Birinchi qator o‘chirilsa, hamma raqam siljiydi va Vue qatorlarni adashtiradi: yozib qo‘yilgan matn boshqa vazifaga o‘tib qoladi. `:key="task.id"` yozing.
- **Bitta elementda `v-if` va `v-for`.** Avval `v-if` ishlaydi, u paytda `task` hali yo‘q. Ro‘yxatni oldindan `computed` bilan saralab oling.
- `v-for="n in 10"` 0 dan emas, 1 dan boshlanadi.
:::

::: api v-model · v-model.trim · .number · .lazy
**Ikki tomonlama bog‘lash** — forma maydonini o‘zgaruvchiga ulaydi. Foydalanuvchi yozsa, o‘zgaruvchi o‘zgaradi; kodda o‘zgaruvchini o‘zgartirsangiz, maydondagi matn yangilanadi.

```vue
<input v-model="title">                                  <!-- satr -->
<input v-model.trim="title">                             <!-- boshi/oxiri bo‘shliqsiz -->
<input v-model.number="estimate" type="number">          <!-- son (bo‘sh bo‘lsa '') -->
<input v-model.lazy="q">                                 <!-- har harf emas, change’da -->
<textarea v-model="description" />
<input type="checkbox" v-model="done">                   <!-- boolean -->
<input type="checkbox" v-model="selectedIds" :value="task.id">   <!-- massiv: belgilanganlar -->
<input type="radio" v-model="priority" :value="1">
<select v-model="status">
  <option disabled value="">Tanlang</option>
  <option v-for="s in statuses" :key="s" :value="s">{{ label[s] }}</option>
</select>
<TaskTitleInput v-model="draft.title" v-model:priority="draft.priority" />   <!-- komponentda -->
```

**Qachon:** formalar. Komponentda `v-model` ishlashi uchun komponent ichida `defineModel` (pastda).

**Tipik xatolar:**

- `v-model` ni ota bergan qiymatga bog‘lash: `v-model="props.value"`. Prop faqat o‘qish uchun, yozib bo‘lmaydi.
- `<option value="1">` yozish: tanlangan qiymat son emas, `'1'` degan matn bo‘ladi. Ikki nuqta qo‘ying: `:value="1"`.
:::

::: api ref="nom" · v-slot / #nom · v-html
Uch maxsus belgi. `ref="nom"` — shu elementga kodda murojaat qilish uchun nom. `#nom` — komponentning ichiga beriladigan qism (slot, pastda). `v-html` — matnni **HTML sifatida** qo‘yish, xavfli.

```vue
<input ref="titleInput">
<DataTable :rows="tasks"><template #empty>Hali vazifa yo‘q</template></DataTable>
<div v-html="sanitizedHtml" />         <!-- ⚠ faqat DOMPurify’dan o‘tgan HTML -->
```

**Tipik xato:** `v-html` ga foydalanuvchi kiritgan matnni berish — XSS (pastdagi xavfsizlik bo‘limi va 9-bob).
:::

::: rare
`v-once` va `v-memo` (katta ro‘yxat optimizatsiyasi — Performance bo‘limida), `v-pre`, `v-cloak`, dinamik argumentlar (`:[attrName]="v"`, `@[event]="h"`), `v-on="{ … }"` obyekt sintaksisi. [Vue: Template Syntax](https://vuejs.org/guide/essentials/template-syntax.html)
:::

## Reaktivlik

**Nima bu.** Reaktivlik — ma’lumot o‘zgarganda unga bog‘liq hamma narsa o‘zi yangilanishi. Elektron jadvalga o‘xshaydi: bitta katakni o‘zgartirsangiz, undan hisoblangan kataklar ham o‘zgaradi.

### Mexanizm: track va trigger

Qiymat **o‘qilganda** Vue uni kim o‘qiganini yozib qo‘yadi (**track**): shablonmi, `computed`mi, `watch`mi. Qiymat **o‘zgarganda** faqat shu ro‘yxatdagilarni qayta ishga tushiradi (**trigger**). Buning uchun qiymat maxsus o‘ramda turishi kerak: `ref` yoki `reactive`.

::: sim vue-reaktivlik | Ikki marta `count++` — nega bitta render?
:::

::: api ref(boshlang‘ich) · r.value
Qiymatni reaktiv qiladi: o‘zgarsa, ekran yangilanadi. Son, matn, obyekt, massiv — hammasi uchun yaraydi. JavaScript kodida qiymatga `.value` orqali murojaat qilinadi, shablonda esa `.value` yozilmaydi.

**Qaytaradi:** `Ref<T>` — ichida `.value` bor obyekt. Obyekt yoki massiv berilsa, uning ichidagi o‘zgarishlar ham kuzatiladi.

```ts
import { ref } from 'vue'

const count = ref(0)
count.value++                          // JS’da .value
const task = ref<Task | null>(null)    // keyinroq to‘ldiriladigan qiymat — tipni ko‘rsating
task.value = await loadTask(id)
const tasks = ref<Task[]>([])
tasks.value.push(newTask)              // ichki o‘zgarish ham kuzatiladi
tasks.value = tasks.value.filter(t => t.id !== id)   // butunlay almashtirish ham
```

```vue
<template>
  <button @click="count++">{{ count }}</button>   <!-- template’da .value yo‘q -->
</template>
```

**Qachon:** standart tanlov — deyarli har qanday mahalliy holat.

**Tipik xato:** skriptda `.value` ni unutish. `if (count > 5)` sonni emas, uni o‘rab turgan qutini solishtiradi va doim `false` chiqadi. To‘g‘risi: `count.value > 5`. TypeScript buni ko‘pincha o‘zi topadi.
:::

::: api reactive(obyekt)
Obyektni reaktiv qiladi. `ref` dan farqi: `.value` yozilmaydi, lekin faqat obyekt va massiv uchun ishlaydi, son yoki matn uchun emas.

```ts
import { reactive } from 'vue'

const filters = reactive({ status: 'all' as TaskStatus | 'all', q: '', page: 1 })
filters.q = 'api'                      // .value yo‘q
filters.page++

Object.assign(filters, { status: 'todo', page: 1 })   // bir nechta maydonni yangilash
```

**Qachon:** bog‘liq maydonlar guruhi (forma, filtrlar), `.value` siz yozish qulay bo‘lgan joy.

**Qachon emas:** butunlay almashtiriladigan qiymat, primitivlar, composable’dan qaytariladigan holat — `ref` ishonchliroq.

**Eng ko‘p uchraydigan xato:** maydonni alohida o‘zgaruvchiga olish yoki obyektni butunlay almashtirish. Ikkalasida ham reaktivlik uziladi:

```ts
const { q } = filters                  // ✗ q — oddiy satr, endi kuzatilmaydi
let state = reactive({ a: 1 })
state = reactive({ a: 2 })             // ✗ template eski obyektga bog‘langan
```
:::

::: api computed(() => qiymat) · computed({ get, set })
Boshqa ma’lumotdan **hisoblab chiqariladigan** qiymat: filtrlangan ro‘yxat, yig‘indi, foiz. Natija saqlab turiladi va faqat asosidagi ma’lumot o‘zgarganda qayta hisoblanadi.

**Qaytaradi:** faqat o‘qiladigan qiymat (JavaScript’da `.value` bilan).

```ts
const visible = computed(() =>
  tasks.value.filter(t => filters.status === 'all' || t.status === filters.status))
const doneCount = computed(() => tasks.value.filter(t => t.status === 'done').length)
const progress = computed(() => tasks.value.length ? Math.round(doneCount.value / tasks.value.length * 100) : 0)

// Yoziladigan computed — v-model’ni boshqa shaklga moslash
const tagsText = computed({
  get: () => draft.value.labels.join(', '),
  set: (v: string) => { draft.value.labels = v.split(',').map(s => s.trim()).filter(Boolean) },
})
```

**Qachon:** filtrlangan/saralangan ro‘yxat, yig‘indilar, shartli klasslar — boshqa holatdan chiqariladigan har narsa.

**Tipik xato:** `computed` ichida so‘rov yuborish yoki boshqa ma’lumotni o‘zgartirish. U faqat hisoblashi kerak, buning uchun `watch` bor. `async` ham yaramaydi: natija o‘rniga Promise chiqadi. Massivni `sort()` bilan emas, `toSorted()` bilan saralang.
:::

::: api watch(manba, (yangi, eski) => …, { immediate, deep, once })
Ko‘rsatilgan qiymat o‘zgarganda **biror ish bajaradi**: so‘rov yuboradi, saqlaydi. Odatda faqat o‘zgarishdan keyin ishlaydi, boshida emas.

**Nimani kuzatish mumkin:** `ref`, `reactive` obyekt yoki qiymat qaytaradigan funksiya: `() => props.id`. Bir nechtasini massiv qilib berish mumkin.

**Qaytaradi:** kuzatuvni to‘xtatadigan funksiya (`stop()`).

```ts
watch(() => route.params.id, id => loadTask(id as string), { immediate: true })   // darhol va har o‘zgarishda

watch(() => filters.q, async (q, oldQ) => {
  const ctrl = new AbortController()
  onWatcherCleanup(() => ctrl.abort())          // 3.5: keyingi ishga tushishdan oldin eskisini bekor qilish
  tasks.value = await searchTasks(q, ctrl.signal)
})

watch([() => filters.status, () => filters.page], ([status, page]) => syncQuery({ status, page }))

watch(draft, value => saveDraft(value), { deep: true })   // ichki o‘zgarishlarni ham
watch(token, t => connect(t), { once: true })              // bir marta
const stop = watch(source, cb); stop()                    // qo‘lda to‘xtatish
```

| Sozlama | Nima qiladi |
|---|---|
| `immediate: true` | Birinchi o‘zgarishni kutmay, darhol ham bir marta ishlaydi |
| `deep: true` / `deep: 2` | Obyekt ichidagi o‘zgarishlarni ham kuzatadi (son — necha qavat) |
| `once: true` | Bir marta ishlab, o‘chadi |
| `flush: 'post'` | Sahifa yangilangandan keyin ishlaydi |

**Tipik xato:** `watch(props.id, …)` deb yozish. Bu kuzatiladigan narsani emas, uning hozirgi **qiymatini** beradi va hech qachon ishlamaydi. Funksiya bering: `watch(() => props.id, …)`. Katta obyektda `deep: true` ham qimmat: har mayda o‘zgarishda hammasi ko‘rib chiqiladi.
:::

::: api watchEffect(() => …)
`watch` ning qisqa turi: nimani kuzatishni ko‘rsatmaysiz. Funksiya darhol bir marta ishlaydi, Vue u **o‘qigan** hamma qiymatni o‘zi kuzatadi va birortasi o‘zgarsa, qayta ishga tushiradi.

```ts
watchEffect(() => {
  document.title = `${visible.value.length} ta vazifa — ${project.value?.name ?? ''}`
})

watchEffect(() => {
  localStorage.setItem('filters', JSON.stringify({ status: filters.status, q: filters.q }))
})
```

| | `computed` | `watch` | `watchEffect` |
|---|---|---|---|
| Nima beradi | Yangi qiymat | Ish bajaradi | Ish bajaradi |
| Nimani kuzatadi | O‘qilgan hamma narsani | Siz ko‘rsatganini | O‘qilgan hamma narsani |
| Birinchi marta qachon | Kimdir o‘qiganda | O‘zgarganda (`immediate` bo‘lsa — darhol) | Darhol |
| Eski qiymatni beradimi | yo‘q | ha | yo‘q |
| `async` mumkinmi | yo‘q | ha | ha, lekin birinchi `await` dan keyin o‘qilgani kuzatilmaydi |

**Qachon:** bir nechta manbaga bog‘liq oddiy yon ta’sir, eski qiymat kerak bo‘lmasa.

**Tipik xato:** `await` dan keyin o‘qilgan qiymatlar kuzatilmaydi. Asinxron ishda `watch` aniqroq.
:::

::: api shallowRef(qiymat) · triggerRef(r)
`ref` ning yengil turi: faqat `.value` **butunlay almashtirilganda** yangilanadi. Ichidagi maydonlar o‘zgarsa, Vue bilmaydi. Katta ro‘yxatda xotira va vaqtni tejaydi.

```ts
const tasks = shallowRef<Task[]>([])
tasks.value = await api.list()                     // ✓ yangilanadi
tasks.value = [...tasks.value, newTask]             // ✓ yangi massiv
tasks.value.push(newTask)                           // ✗ UI yangilanmaydi
tasks.value[0].status = 'done'                      // ✗ kuzatilmaydi
triggerRef(tasks)                                   // qo‘lda yangilashga majburlash (kamdan-kam)
```

**Qachon:** API’dan kelib butunicha almashtiriladigan katta ro‘yxatlar (1000+ element), grafik ma’lumoti, uchinchi tomon obyektlari.

**Tipik xato:** `shallowRef` ichidagi massivga `push` qilib, UI nega yangilanmayotganini qidirish. Immutable yangilashni odat qiling.
:::

::: api toRefs(reactiveObj) · toRef(obj, 'kalit') · toValue(x)
`toRefs` — `reactive` obyektning har maydonini alohida `ref` ga aylantiradi: shunda uni bo‘laklab olsa ham bog‘lanish uzilmaydi. `toRef` — bitta maydon uchun. `toValue` — `ref`, funksiya yoki oddiy qiymat berilsa ham, ichidagi qiymatni oladi.

```ts
const filters = reactive({ status: 'all', q: '' })
const { status, q } = toRefs(filters)     // status.value — filters.status bilan bog‘langan
q.value = 'api'                           // filters.q ham 'api'

const title = toRef(props, 'title')       // prop’ni ref sifatida composable’ga uzatish

function useSearch(query: MaybeRefOrGetter<string>) {
  watch(() => toValue(query), q => run(q))   // ref ham, getter ham, satr ham ishlaydi
}
useSearch(q)
useSearch(() => props.query)
useSearch('statik')
```

**Qachon:** `toRefs` — composable `reactive` holat qaytarsa; `toValue` — moslashuvchan composable kirishlari.
:::

::: api nextTick()
Vue sahifani yangilab bo‘lishini kutadi. Ma’lumot o‘zgargan zahoti sahifa hali eski bo‘ladi: Vue o‘zgarishlarni yig‘ib, birdan qo‘llaydi. Yangi elementga murojaat qilishdan oldin `await nextTick()` yozing.

```ts
items.value.push(newItem)
await nextTick()                          // yangi <li> endi DOM’da bor
listEl.value?.lastElementChild?.scrollIntoView()

editing.value = true
await nextTick()
inputEl.value?.focus()                    // v-if bilan paydo bo‘lgan input’ga fokus
```

**Qachon:** holat o‘zgarishidan keyin DOM bilan ishlash: scroll, fokus, o‘lcham olish.
:::

::: api toRaw(proxy) · markRaw(obj)
`toRaw` — reaktiv o‘ram ichidagi oddiy obyektni oladi. `markRaw` — “bu obyektni hech qachon reaktiv qilma” degan belgi: xarita yoki grafik kabi katta begona obyektlar uchun.

```ts
const draft = structuredClone(toRaw(form))       // Proxy’ni klonlab bo‘lmaydi — avval toRaw
const map = shallowRef(markRaw(new maplibregl.Map({ container: 'map' })))   // uchinchi tomon instansiyasi
```

**Qachon:** `structuredClone`, `postMessage`, IndexedDB’ga yozish; xarita, chart, editor kabi katta tashqi obyektlarni reaktivlikdan chiqarish.
:::

### Qaysi API qachon

| Vazifa | Nima ishlatiladi | Izoh |
|---|---|---|
| Oddiy qiymat | `ref` | Ikkilansangiz, shuni tanlang |
| Bir-biriga bog‘liq maydonlar (forma) | `reactive` yoki `ref({...})` | `reactive` maydonini alohida o‘zgaruvchiga olmang |
| Butunlay almashtiriladigan katta ro‘yxat | `shallowRef` | Serverdan kelgan ro‘yxat, grafik ma’lumoti |
| Boshqa ma’lumotdan hisoblanadigan qiymat | `computed` | Ichida so‘rov ham, o‘zgartirish ham bo‘lmasin |
| O‘zgarganda biror ish bajarish | `watch` | So‘rov yuborish, saqlash |
| Xuddi shu, lekin nimani kuzatishni ko‘rsatmasdan | `watchEffect` | Eski qiymat kerak bo‘lmasa |
| Har xil ko‘rinishdagi kirishni qabul qiladigan funksiya | `MaybeRefOrGetter<T>` va `toValue()` | Composable yozishda |
| Reaktivlikdan chiqarish | `markRaw`, `toRaw` | Xarita, grafik kabi begona obyektlar |

::: warn Ekran yangilanmay qoladigan 4 holat
1. **`reactive` maydonini alohida olish:** `const { status } = filters` — bu oddiy matn nusxasi, endi kuzatilmaydi. Yechim: `toRefs(filters)`.
2. **Prop’ni o‘zgaruvchiga olish:** `const id = props.id` — bir martalik nusxa. Yechim: `computed(() => props.id)`. (3.5 versiyadagi `const { id } = defineProps()` bundan mustasno, u ishlaydi.)
3. **`reactive` ni butunlay almashtirish:** `filters = reactive({...})` — shablon eski obyektga qarab turadi. Yechim: `Object.assign(filters, newValues)` yoki `ref`.
4. **`watchEffect` da `await` dan keyin o‘qish:** Vue faqat birinchi `await` gacha kuzatadi. Yechim: kerakli qiymatlarni oldinroq o‘qib oling.
:::

::: rare
`readonly()`, `shallowReactive`, `customRef` (masalan, debounce’li ref — VueUse’da tayyor `refDebounced`), `effectScope` (kutubxona yozishda), `isRef`/`isReactive`/`unref`, `watchPostEffect`, `onTrack`/`onTrigger` debug hook’lari. [Vue: Reactivity API](https://vuejs.org/api/reactivity-core.html)
:::

## Komponentlar: kontrakt va muloqot

**Nima bu.** Komponent — sahifaning mustaqil bo‘lagi: tugma, kartochka, jadval. U tashqaridan ma’lumot oladi (**props** va **slot**) va tashqariga xabar beradi (**emit**). Shu kirish va chiqishlar uning **kontrakti**. Kontrakt aniq bo‘lsa, komponentni boshqa joyda ham ishlatish va tekshirish oson.

::: api defineProps<T>() · const { a, b = default } = defineProps<T>() ¦ Vue 3.5
Komponent ota komponentdan qanday ma’lumot olishini e’lon qiladi. Bu ma’lumot **props** deyiladi. Bola uni faqat **o‘qiydi**, o‘zgartirmaydi.

```ts
// 3.5 usuli — tavsiya
const { task, editable = false, labels = () => [] } = defineProps<{
  task: Task
  editable?: boolean          // ixtiyoriy → default kerak bo‘lishi mumkin
  labels?: string[]           // obyekt/massiv default — factory funksiya
}>()
watch(() => task.id, id => loadComments(id))   // destructure qilingan prop’ni getter bilan kuzatish

// Eski usul — ko‘p mavjud kodda uchraydi
const props = withDefaults(defineProps<{ task: Task; editable?: boolean }>(), { editable: false })
props.task.title
```

```vue
<TaskCard :task="task" editable />          <!-- ota komponentda -->
```

**Qachon:** komponentga kiruvchi har qanday ma’lumot.

**Tipik xato:** prop’ni o‘zgartirish (`task.title = 'x'`). Ota komponentdagi ma’lumot ham buziladi. O‘zgartirish kerak bo‘lsa, `emit` bilan otaga xabar bering yoki `defineModel` ishlating. O‘zingizga nusxa kerak bo‘lsa — `ref(structuredClone(toRaw(task)))`.
:::

::: api defineEmits<{ nom: [arg: T] }>() · emit('nom', …)
Komponent otaga qanday xabarlar yuborishini e’lon qiladi: nomi va u bilan boradigan qiymatlar. Bola “nimadir bo‘ldi” deydi, nima qilishni ota hal qiladi.

```ts
const emit = defineEmits<{
  toggle: [id: string]
  statusChange: [id: string, status: TaskStatus]
  close: []
}>()

emit('toggle', task.id)
emit('statusChange', task.id, 'done')
```

```vue
<TaskCard :task="t" @toggle="onToggle" @status-change="move" @close="open = false" />
```

**Qachon:** bola komponentdan otaga har qanday signal: tugma bosildi, qiymat tanlandi, yopildi.

**Tipik xato:** hodisani `defineEmits` da e’lon qilmay yuborish. TypeScript xato beradi, brauzerda esa u oddiy HTML hodisasi kabi ildiz elementga yopishib qolishi mumkin. Ota tomonda ikkala yozuv ham ishlaydi: `@status-change` va `@statusChange`.
:::

::: api defineModel<T>(nom?, { required, default }) ¦ Vue 3.4
O‘z komponentingizda `v-model` ishlashini ta’minlaydi. Oddiy `ref` kabi ishlatiladigan qiymat qaytaradi: unga yangi qiymat bersangiz, ota komponentda ham o‘zgaradi.

```vue [components/TaskTitleInput.vue]
<script setup lang="ts">
const title = defineModel<string>({ required: true })                 // v-model="draft.title"
const priority = defineModel<1 | 2 | 3>('priority', { default: 2 })   // v-model:priority="draft.priority"
const emit = defineEmits<{ submit: [] }>()
</script>

<template>
  <input v-model="title" @keydown.enter="emit('submit')">
  <select v-model.number="priority">
    <option :value="1">Yuqori</option><option :value="2">O‘rta</option><option :value="3">Past</option>
  </select>
</template>
```

```vue
<TaskTitleInput v-model="draft.title" v-model:priority="draft.priority" @submit="save" />
```

**Qachon:** forma elementlari va ularning o‘rovchilari (input, select, date picker, toggle), modal ochiq/yopiq holati (`v-model:open`).

**Tipik xato:** obyektning ichini o‘zgartirish: `model.value.title = 'x'`. Otaning ma’lumoti jimgina o‘zgaradi, unga xabar esa bormaydi. Yangi obyekt bering: `model.value = { ...model.value, title: 'x' }`.
:::

::: api <slot /> · <slot name="x" :item="…" /> · <template #x="{ item }">
**Slot** — komponent ichida qoldirilgan bo‘sh joy, uni ota komponent o‘z mazmuni bilan to‘ldiradi. Masalan, “Kartochka” komponenti ramkani chizadi, ichida nima bo‘lishini esa siz yozasiz. Bir nechta joy bo‘lsa, ularga nom beriladi. **Scoped slot** — bola shu joyga ma’lumot ham beradi: jadval har qator uchun `item` ni uzatadi.

```vue [components/DataTable.vue]
<script setup lang="ts" generic="T extends { id: string }">
defineProps<{ rows: T[]; loading?: boolean }>()
</script>

<template>
  <table>
    <thead><slot name="header" /></thead>
    <tbody v-if="rows.length">
      <tr v-for="(item, index) in rows" :key="item.id">
        <slot name="row" :item="item" :index="index" />       <!-- scoped: otaga item beriladi -->
      </tr>
    </tbody>
    <slot v-else name="empty"><p>Ma’lumot yo‘q</p></slot>     <!-- standart kontent -->
  </table>
</template>
```

```vue
<DataTable :rows="tasks">
  <template #header><tr><th>Sarlavha</th><th>Holat</th></tr></template>
  <template #row="{ item }"><td>{{ item.title }}</td><td>{{ item.status }}</td></template>
</DataTable>

<UiCard>Oddiy kontent standart slot’ga</UiCard>
```

```ts
const slots = useSlots()
const hasFooter = computed(() => !!slots.footer)   // slot berilganmi — o‘rovchi markupni ko‘rsatish uchun
```

**Qachon:** kartochka, oyna, jadval kabi umumiy komponentlar. Faqat matn uzatish yetmay, ichiga butun boshli bo‘lak qo‘yish kerak bo‘lganda.

**Tipik xato:** slotdan kelgan ma’lumotni o‘zgartirish: `item.title = …`. U bolaning ma’lumoti, sizga faqat ko‘rsatish uchun berilgan. Tiplar kerak bo‘lsa: `defineSlots<{ row(p: { item: T }): any }>()`.
:::

::: api provide(key, qiymat) · inject(key, default?)
Ota komponent qiymatni `provide` bilan e’lon qiladi, ichidagi istalgan komponent (necha qavat pastda bo‘lsa ham) `inject` bilan oladi. O‘rtadagi komponentlar orqali props uzatib o‘tirish kerak emas.

```ts [features/board/context.ts]
import type { InjectionKey, Ref } from 'vue'
export interface BoardCtx { draggingId: Ref<string | null>; move: (id: string, to: TaskStatus) => Promise<void> }
export const BoardKey: InjectionKey<BoardCtx> = Symbol('board')     // tiplangan kalit
```

```ts
// KanbanBoard.vue
const draggingId = ref<string | null>(null)
provide(BoardKey, { draggingId, move })

// KanbanCard.vue — har qanday chuqurlikda
const board = inject(BoardKey)
if (!board) throw new Error('KanbanCard faqat KanbanBoard ichida ishlaydi')
board.draggingId.value = task.id
```

**Qachon:** bitta kontekstga tegishli chuqur daraxt: forma va uning maydonlari, doska va kartalar, tab’lar, mavzu. Global holat uchun — Pinia (5-bob).

**Tipik xatolar:**

- Qutini emas, ichidagi qiymatni berish: `provide(key, count.value)`. Pastdagilar keyingi o‘zgarishlarni ko‘rmaydi. `count` ning o‘zini bering.
- Kalit o‘rniga oddiy matn yozish: `provide('board', …)`. Tipi yo‘q, nomi boshqasi bilan to‘qnashishi mumkin. `InjectionKey` ishlating.
:::

::: api useTemplateRef<T>('nom') · defineExpose({ … }) ¦ Vue 3.5
`useTemplateRef` — shablondagi elementga (yoki bola komponentga) kodda murojaat qilish: `ref="title"` deb belgilaysiz, `useTemplateRef('title')` bilan olasiz. Element sahifada paydo bo‘lgandan keyin, `onMounted` da ishlaydi. `defineExpose` — bola komponent otaga qaysi funksiyalarini chaqirishga ruxsat berishi.

```vue
<script setup lang="ts">
const input = useTemplateRef<HTMLInputElement>('title')
const dialog = useTemplateRef<{ open: () => void }>('dialog')
onMounted(() => input.value?.focus())
function askDelete() { dialog.value?.open() }
</script>

<template>
  <input ref="title">
  <ConfirmDialog ref="dialog" @confirm="remove" />
</template>
```

```ts
// ConfirmDialog.vue ichida
const isOpen = ref(false)
function open() { isOpen.value = true }
defineExpose({ open })
```

**Qachon:** fokus, scroll, o‘lchash, uchinchi tomon kutubxonasiga DOM elementini berish; kamdan-kam — bola metodini chaqirish (modal ochish).

**Tipik xatolar:**

- Elementni juda erta so‘rash. `setup` paytida u hali sahifada yo‘q va `null` chiqadi. `onMounted` ichida ishlating.
- Hamma narsani `defineExpose` orqali qilish. Ota bolaning funksiyalarini chaqiraversa, kim nimani o‘zgartirgani bilinmay qoladi. Odatda props va emit yetadi.
:::

::: api <Teleport to="body">
Komponent ichida yozilgan bo‘lakni sahifaning boshqa joyiga, masalan `body` oxiriga ko‘chiradi. Kodda u baribir shu komponentga tegishli. Oyna va xabarlar uchun kerak: ota elementning chegarasi ularni kesib qo‘ymaydi.

```vue
<button @click="open = true">Yangi vazifa</button>
<Teleport to="body">
  <div v-if="open" class="modal-overlay" @click.self="open = false">
    <div class="modal" role="dialog" aria-modal="true">…</div>
  </div>
</Teleport>
```

**Qachon:** modal, toast, dropdown, tooltip — ota elementdagi `overflow: hidden` yoki `z-index` kontekstidan qochish uchun.

**Tipik xato:** serverda hali yo‘q joyga ko‘chirish: ogohlantirish chiqadi. Nuxt’da `<Teleport to="body">` ishlaydi. O‘zingizning joyingiz bo‘lsa, `defer` qo‘shing (3.5) yoki `<ClientOnly>` ichiga oling.
:::

::: api <KeepAlive :include="[…]" :max="n">
Komponent almashtirilganda uni **o‘chirmasdan** saqlab turadi. Orqaga qaytilganda yozilgan matn, aylantirish o‘rni va yuklangan ma’lumot joyida bo‘ladi. Saqlanayotgan komponentda `onActivated` va `onDeactivated` ishlaydi.

```vue
<KeepAlive :include="['TaskList', 'ProjectOverview']" :max="5">
  <component :is="currentTab" />
</KeepAlive>
<!-- Vue Router bilan: <RouterView v-slot="{ Component }"><KeepAlive><component :is="Component" /></KeepAlive></RouterView> -->
```

**Qachon:** tab’lar, “ro‘yxat → detal → orqaga” oqimi (ro‘yxat filtrlari va scroll saqlansin).

**Tipik xatolar:**

- `include` ga noto‘g‘ri nom yozish. Nom fayl nomidan olinadi yoki `defineOptions({ name })` bilan beriladi. Mos kelmasa, komponent saqlanmaydi va bu haqda xabar ham chiqmaydi.
- `max` ni yozmaslik: saqlanganlar ko‘payib, xotira to‘laveradi.
:::

::: api <Transition name="x"> · <TransitionGroup tag="ul">
Element paydo bo‘lganda va yo‘qolganda animatsiya qo‘shadi. Vue kerakli paytda elementga maxsus sinflar beradi (`x-enter-from`, `x-leave-to`), siz esa ularga CSS’da uslub yozasiz. `TransitionGroup` — ro‘yxat uchun: qo‘shilish, o‘chish va joy almashish.

```vue
<Transition name="fade"><p v-if="saved" class="toast">Saqlandi</p></Transition>

<TransitionGroup name="list" tag="ul">
  <li v-for="t in tasks" :key="t.id">{{ t.title }}</li>
</TransitionGroup>
```

```css
.fade-enter-active, .fade-leave-active { transition: opacity .2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.list-move { transition: transform .25s; }      /* joy almashganda */
```

**Tipik xatolar:**

- `<Transition>` ichiga bir nechta element yoki `v-if` siz element qo‘yish: animatsiya ishlamaydi, unga paydo bo‘ladigan yoki yo‘qoladigan **bitta** element kerak.
- Harakatni kamaytirishni so‘ragan odamni e’tiborsiz qoldirish. Ba’zi odamlarning boshi aylanadi: `@media (prefers-reduced-motion: reduce)` da animatsiyani o‘chiring.
:::

::: api <component :is="komponent" /> · defineAsyncComponent(() => import(…))
`<component :is>` — qaysi komponent chizilishini dastur ishlayotganda tanlash. `defineAsyncComponent` — komponent kodini faqat kerak bo‘lganda yuklash, shunda sahifa birinchi marta tez ochiladi.

```ts
import { defineAsyncComponent, hydrateOnVisible } from 'vue'

const widgets = { stats: StatsWidget, activity: ActivityWidget } as const   // ruxsat etilgan xarita
const Chart = defineAsyncComponent({
  loader: () => import('./BurndownChart.vue'),
  loadingComponent: ChartSkeleton,
  delay: 200,                         // 200 ms dan tez yuklansa skeleton ko‘rsatilmaydi
  hydrate: hydrateOnVisible(),        // 3.5: SSR’da ko‘ringanda hydrate qilinadi
})
```

```vue
<component :is="widgets[w.type]" v-for="w in dashboard" :key="w.id" :config="w.config" />
<Chart v-if="showStats" :data="burndown" />
```

**Qachon:** `:is` — tab’lar, vidjetlar paneli, CMS bloklari. Async — og‘ir komponentlar (grafik, rich text editor, xarita), kamdan-kam ochiladigan modal’lar.

**Tipik xato:** `:is` ga foydalanuvchi yoki serverdan kelgan satrni to‘g‘ridan-to‘g‘ri berish — faqat oldindan belgilangan xarita orqali.
:::

::: api $attrs · defineOptions({ inheritAttrs: false })
Komponentga berilgan, lekin `props` da e’lon qilinmagan atributlar (`class`, `id`, `placeholder`) uning **eng tashqi elementiga** o‘zi qo‘shiladi. Ularni ichkaridagi boshqa elementga berish kerak bo‘lsa, `inheritAttrs: false` bilan bu odatni o‘chirib, kerakli joyga `v-bind="$attrs"` yozasiz.

```vue [components/UiField.vue]
<script setup lang="ts">
defineOptions({ inheritAttrs: false })
const model = defineModel<string>()
</script>
<template>
  <label class="field">
    <span><slot /></span>
    <input v-model="model" v-bind="$attrs">        <!-- placeholder, type, required → input’ga -->
  </label>
</template>
```

```vue
<UiField v-model="email" type="email" placeholder="ali@app.uz" required>Email</UiField>
```

**Qachon:** UI kit wrapper komponentlari (input, button) — native atributlar to‘g‘ri elementga tushishi uchun. JS’da: `useAttrs()`.
:::

::: rare
`<Suspense>` (hali eksperimental; Nuxt o‘z mexanizmiga ega), `defineSlots` (slot tiplari — kutubxona komponentlarida), render funksiyalar va JSX (`h()`), funksional komponentlar, `defineCustomElement` (Web Components), Options API (`data`, `methods` — eski kodni o‘qish uchun). [Vue: Components In-Depth](https://vuejs.org/guide/components/registration.html)
:::

## Lifecycle

**Nima bu.** Komponent yaratiladi, sahifaga qo‘yiladi, yangilanadi va olib tashlanadi. Har bosqichda o‘z kodingizni ishga tushirish mumkin, buning uchun **hook** degan funksiyalar bor. Eng ko‘p kerak bo‘ladigani ikkita: `onMounted` — sahifada paydo bo‘ldi, `onUnmounted` — olib tashlandi.

::: sim vue-hayot | SSR bilan to‘liq yo‘l, keyin tozalash unutilganda nima bo‘lishi.
:::

::: api onMounted(() => …)
Komponent sahifada paydo bo‘lgandan keyin bir marta ishlaydi. **Faqat brauzerda**: sahifa serverda tayyorlanayotganda chaqirilmaydi.

```ts
const chartEl = useTemplateRef<HTMLDivElement>('chart')
let chart: Chart | undefined

onMounted(() => {
  chart = new Chart(chartEl.value!, { data: burndown.value })   // DOM kerak bo‘lgan kutubxona
  titleInput.value?.focus()
  window.addEventListener('keydown', onKey)
})
```

**Qachon:** DOM elementiga muhtoj ish (fokus, o‘lchash, grafik, xarita), faqat brauzerda ishlaydigan API (`localStorage`, `window`), global listener.

**Tipik xato:** ma’lumotni `onMounted` da yuklash. Brauzerda ishlaydi, lekin sahifa serverda tayyorlanganda (SSR) ma’lumotsiz ketadi. Nuxt’da `useFetch` yoki `useAsyncData` ishlating (6-bob).
:::

::: api onUnmounted(() => …) · onBeforeUnmount(() => …)
Komponent olib tashlanayotganda ishlaydi: `onBeforeUnmount` — element hali sahifada, `onUnmounted` — endi yo‘q. O‘zingiz ishga tushirgan taymer, tinglovchi va ulanishlarni shu yerda to‘xtatasiz.

```ts
const timer = setInterval(refresh, 30_000)
const ws = new WebSocket(url)
onMounted(() => window.addEventListener('keydown', onKey))

onBeforeUnmount(() => chart?.destroy())          // DOM’ga bog‘liq kutubxona
onUnmounted(() => {
  clearInterval(timer)
  ws.close()
  window.removeEventListener('keydown', onKey)
})
```

**Qachon:** har safar komponent `setInterval`, global listener, observer, WebSocket, uchinchi tomon instansiyasi yaratganda.

**Tipik xato:** to‘xtatishni unutish. Sahifalar orasida yurgan sari taymer va tinglovchilar ko‘payadi, bitta ish bir necha marta bajariladi, xotira to‘ladi. VueUse’dagi `useEventListener` va `useIntervalFn` buni o‘zi bajaradi (5-bob).
:::

::: api onErrorCaptured((err, instance, info) => false | void)
Ichidagi komponentlarda chiqqan xatoni ushlaydi. `false` qaytarilsa, xato yuqoriga o‘tmaydi va sahifaning qolgan qismi ishlayveradi.

```ts [components/ErrorBoundary.vue]
const error = ref<Error | null>(null)
onErrorCaptured(err => {
  error.value = err instanceof Error ? err : new Error(String(err))
  report(err)
  return false                                  // ilovaning qolgan qismi ishlayveradi
})
// template: <slot v-if="!error" /><UiError v-else :error="error" @retry="error = null" />
```

**Qachon:** vidjet yoki sahifa qismini izolyatsiya qilish (bitta vidjet xatosi butun dashboard’ni yiqitmasin). Nuxt’da tayyor `<NuxtErrorBoundary>` (6-bob).
:::

| Hook | Qachon | Tipik ishlatilishi | SSR’da |
|---|---|---|---|
| `setup` (skript tanasi) | Komponent yaratilganda | Holat, computed, watch | ✓ |
| `onMounted` | DOM tayyor | Fokus, o‘lchash, kutubxona | ✗ |
| `onUpdated` | Har yangilanishdan keyin | Kamdan-kam; `watch` + `nextTick` yaxshiroq | ✗ |
| `onBeforeUnmount` / `onUnmounted` | Yo‘q qilinishda | Tozalash | ✗ |
| `onActivated` / `onDeactivated` | `KeepAlive` ichida | Ma’lumotni yangilash, pauza | ✗ |
| `onErrorCaptured` | Bolalardagi xato | Xato chegarasi | ✓ |
| `onServerPrefetch` | Faqat serverda | SSR ma’lumot (Nuxt’da `useAsyncData` afzal) | ✓ |

::: rare
`onBeforeMount`, `onBeforeUpdate`, `onRenderTracked`/`onRenderTriggered` (debug), `onServerPrefetch` (Nuxt’siz SSR). [Vue: Lifecycle Hooks](https://vuejs.org/api/composition-api-lifecycle.html)
:::

## Composables: qayta ishlatiladigan holatli logika

**Nima bu.** Composable — nomi `use` bilan boshlanadigan funksiya. Ichida reaktiv ma’lumot va u bilan ishlaydigan kod bo‘ladi, bir necha komponentda ishlatiladi. Masalan, “vazifalarni filtrlash” mantiqini bir marta `useTaskFilters` ga yozasiz va kerakli joyda chaqirasiz. Har chaqiruv o‘zining alohida ma’lumotini yaratadi.

```ts [composables/useTaskFilters.ts]
import { computed, ref, toValue, type MaybeRefOrGetter } from 'vue'

export function useTaskFilters(source: MaybeRefOrGetter<Task[]>) {
  const status = ref<TaskStatus | 'all'>('all')
  const q = ref('')

  const filtered = computed(() => {
    const needle = q.value.trim().toLowerCase()
    return toValue(source).filter(t =>
      (status.value === 'all' || t.status === status.value) &&
      (!needle || t.title.toLowerCase().includes(needle)))
  })

  function reset() { status.value = 'all'; q.value = '' }
  return { status, q, filtered, reset }          // ref’lar obyekti — destructure qilsa ham reaktiv
}
```

```ts
// komponentda
const { status, q, filtered, reset } = useTaskFilters(() => props.tasks)
```

```ts [composables/useAsync.ts]
import { shallowRef, ref, toValue, watch, onWatcherCleanup, type MaybeRefOrGetter } from 'vue'

export function useAsync<T, A>(fn: (arg: A, signal: AbortSignal) => Promise<T>, arg: MaybeRefOrGetter<A>) {
  const data = shallowRef<T | null>(null)
  const error = ref<string | null>(null)
  const pending = ref(false)

  watch(() => toValue(arg), async value => {
    const ctrl = new AbortController()
    onWatcherCleanup(() => ctrl.abort())           // argument o‘zgarsa — eski so‘rov bekor
    pending.value = true; error.value = null
    try { data.value = await fn(value, ctrl.signal) }
    catch (e) { if (!ctrl.signal.aborted) error.value = e instanceof Error ? e.message : String(e) }
    finally { if (!ctrl.signal.aborted) pending.value = false }
  }, { immediate: true })

  return { data, error, pending }
}
```

::: izoh Ikkinchi fayldagi funksiya nima qiladi
Istalgan so‘rovni yuklash, xato va natija holatlari bilan birga boshqaradi: `data`, `error`, `pending`.
`const data = shallowRef<T | null>(null)` :: Natija. Kelguncha `null`.
`watch(() => toValue(arg), async value => {` :: Argument (masalan, vazifa `id` si) o‘zgarsa, so‘rovni qaytadan yuboradi.
`onWatcherCleanup(() => ctrl.abort())` :: Yangi so‘rov ketishidan oldin eskisini bekor qiladi. Aks holda kechikkan eski javob yangisining ustiga yozilib qolishi mumkin.
`pending.value = true; error.value = null` :: “Yuklanyapti” holatini yoqadi, eski xatoni o‘chiradi.
`if (!ctrl.signal.aborted)` :: Bekor qilingan so‘rov holatlarni buzib qo‘ymasin.
`{ immediate: true }` :: Birinchi so‘rov darhol ketsin.
:::

::: api onScopeDispose(() => …)
Composable ichida yoqilgan narsani to‘xtatish uchun. `onUnmounted` ga o‘xshaydi, lekin composable komponentdan tashqarida (masalan, store ichida) chaqirilganda ham ishlaydi.

```ts
export function useWindowSize() {
  const width = ref(window.innerWidth)
  const onResize = () => { width.value = window.innerWidth }
  window.addEventListener('resize', onResize, { passive: true })
  onScopeDispose(() => window.removeEventListener('resize', onResize))
  return { width }
}
```
<!--try
const { width } = useWindowSize()
width.value
window.innerWidth = 480
window.dispatchEvent(new Event('resize'))
width.value   // oyna o‘zgardi, ref ham
-->
:::

**Composable yozish qoidalari:**

| Qoida | Nega |
|---|---|
| Nomi `use` bilan boshlansin | O‘qigan odam va tekshiruvchi dastur darhol tanisin |
| Komponent kodining boshida chaqirilsin, `await` dan keyin yoki `if` ichida emas | Vue uni qaysi komponentga tegishli ekanini shunda biladi |
| `ref` lardan iborat obyekt qaytarsin | Bo‘laklab olinsa ham reaktivlik uzilmaydi |
| Kirishni `MaybeRefOrGetter` tipida qabul qilsin | Oddiy qiymat, `ref` yoki funksiya — hammasi ishlaydi |
| Yoqqan narsasini o‘zi o‘chirsin | `onScopeDispose`, `onWatcherCleanup` |
| Bitta ish qilsin | Katta “hamma narsani qiladigan” funksiyani tekshirish va qayta ishlatish qiyin |

**Qaysi birini yozish kerak:**

| Nima | Qachon |
|---|---|
| **Oddiy funksiya** | Reaktivlik kerak emas: `formatDate`, `slugify` |
| **Composable** | Ma’lumot va u bilan ishlaydigan kodni bir necha komponentda ishlatish |
| **Pinia store** | Butun dastur uchun umumiy va sahifa almashsa ham qoladigan ma’lumot (5-bob) |

## Komponentlar muloqoti xaritasi

Sahifa bir-birining ichida turgan komponentlardan yig‘iladi va ular gaplashib turishi kerak: ota bolaga ma’lumot beradi, bola “tugma bosildi” deb xabar qiladi. Har holat uchun alohida yo‘l bor, chapdan o‘zingizga mosini toping.

::: sim komponent-muloqot | To‘rt usulni almashtiring: ma’lumot qayerdan qayerga yurishini kuzating.
:::

| Holat | Nima ishlatiladi |
|---|---|
| Otadan bolaga ma’lumot berish | props |
| Boladan otaga “nimadir bo‘ldi” deyish | emit |
| Forma maydoni, yoqib-o‘chirgich | `v-model` va `defineModel` |
| Bolaning ichidagi ko‘rinishni ota yozadi | slot |
| Chuqur joylashgan komponentlarga umumiy ma’lumot | provide / inject |
| Bir-biriga aloqasi yo‘q komponentlar, sahifalar orasida | Pinia store |
| Umumiy xabar kanali (`mitt`) | Kamdan-kam: kim kimga xabar berganini kuzatish qiyin |

## Custom directive va plaginlar

::: api const vNom: Directive = { mounted(el, binding) {}, updated() {}, unmounted() {} }
**O‘z direktivangiz** — `v-if` kabi atributni o‘zingiz yaratasiz. U elementning o‘zi bilan ishlaydi: masalan, `v-autofocus` maydonni darhol faol qiladi. Nomi `v` bilan boshlanadigan o‘zgaruvchi yaratsangiz, shablonda ishlatish mumkin. `binding.value` — direktivaga berilgan qiymat.

```ts [directives/autofocus.ts]
import type { Directive } from 'vue'
export const vAutofocus: Directive<HTMLElement, boolean | undefined> = {
  mounted(el, binding) { if (binding.value !== false) el.focus() },
}
```

```vue
<script setup lang="ts">
import { vAutofocus } from '~/directives/autofocus'
</script>
<template><input v-autofocus></template>
```

**Qachon:** faqat **past darajadagi DOM** ishi: fokus, tashqariga bosishni aniqlash, `IntersectionObserver`. Ko‘p holatda VueUse’da tayyor composable bor (`onClickOutside`, `useIntersectionObserver`) — 5-bob.

**Tipik xatolar:**

- Direktiva ichida odam yozgan matnni `innerHTML` bilan qo‘yish. Vue bu joyni himoya qilmaydi, begona kod ishlab ketadi.
- `unmounted` da tinglovchini olib tashlamaslik: element yo‘qolgan bo‘lsa ham, kod ishlayveradi.
:::

::: api createApp(App) · app.use(plugin) · app.config.errorHandler · app.mount('#app')
Vue dasturini ishga tushirish: asosiy komponentni olib, sahifadagi `#app` elementiga joylaydi. Yo‘l-yo‘lakay qo‘shimchalar (**plagin**) ulanadi. Nuxt’da bu ishni Nuxt o‘zi bajaradi.

```ts [main.ts]
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { router } from './router'

const app = createApp(App)
app.use(createPinia()).use(router)                        // plaginlar: global imkoniyatlar
app.config.errorHandler = (err, instance, info) => report(err, { info })   // komponentlardagi ushlanmagan xatolar
app.mount('#app')
```

**Qachon:** SPA (Vite + Vue) kirish nuqtasi; o‘z plaginingiz — `app.provide`, global komponent yoki direktivani ro‘yxatdan o‘tkazish uchun `{ install(app) { … } }` obyekti.
:::

## Performance

**Performance** — sahifaning tezligi. Vue ko‘p hollarda o‘zi yetarlicha tez, shuning uchun avval sekin joyni o‘lchab toping (DevTools → Performance), keyin jadvaldan mos yechimni oling.

| Muammo | Yechim |
|---|---|
| 5000 qatorli ro‘yxat sekin | Faqat ekranda ko‘ringan qatorlarni chizish (`useVirtualList`) yoki sahifalarga bo‘lish |
| Katta obyekt to‘liq kuzatilyapti | `shallowRef` yoki `markRaw` |
| Og‘ir hisob har chizishda takrorlanadi | `computed`: natijasi saqlanadi. Shablonda funksiya chaqirmang |
| O‘zgarmagan qatorlar ham qayta chizilyapti | To‘g‘ri `key`; juda uzun ro‘yxatda `v-memo="[item.id, item.updatedAt]"` |
| Bo‘lak hech qachon o‘zgarmaydi | `v-once` — bir marta chiziladi |
| Bosh sahifa sekin ochiladi | Og‘ir komponentni keyin yuklash: `defineAsyncComponent` |
| Katta obyektda `deep: true` | Kerakli maydonni ko‘rsatish yoki `deep: 1` |
| Komponent juda katta | Bo‘laklarga ajratish: faqat o‘zgargani qayta chiziladi |

## Tipik xatolar

| Kodda nima bor | Nima bo‘ladi | Qanday yozish kerak |
|---|---|---|
| Prop o‘zgartirilyapti | Otadagi ma’lumot buziladi | `emit` yoki `defineModel` |
| `reactive` maydoni alohida olingan | Ekran yangilanmaydi | `toRefs` yoki `ref` |
| `:key` da tartib raqami | Yozilgan matn boshqa qatorga o‘tib qoladi | `:key="item.id"` |
| `computed` ichida so‘rov yoki `async` | Natija o‘rniga Promise, kutilmagan qayta hisob | `watch` |
| `watch(props.id, …)` | Hech qachon ishlamaydi | `watch(() => props.id, …)` |
| Taymer yoki tinglovchi to‘xtatilmagan | Ish bir necha marta takrorlanadi | `onUnmounted` yoki `onScopeDispose` |
| Composable `await` dan keyin yoki `if` ichida chaqirilgan | Komponentga bog‘lanmaydi | Kod boshida chaqirish |
| Shablonda murakkab ifoda | O‘qish qiyin, har safar qayta hisoblanadi | `computed` ga olib chiqish |
| `v-if` va `v-for` bitta elementda | Qaysi biri oldin ishlashi chalkash | `computed` bilan filtrlash |

## Xavfsizlik: Vue’dagi XSS yo‘llari

**XSS nima.** Hujumchi saytingizga o‘z JavaScript kodini kiritib, uni boshqa foydalanuvchilar brauzerida ishga tushirishi. Vue `{{ }}` ichidagi matnni doim oddiy matn qilib chiqaradi, shuning uchun u yerda xavf yo‘q. Xavf Vue himoyasi ishlamaydigan quyidagi joylarda:

::: sec Vue’da XSS’ga olib keladigan joylar
| Xavfli kod | Nega xavfli | Himoya |
| Xavfli kod | Nega xavfli | Himoya |
|---|---|---|
| `v-html="comment.body"` | Matn HTML bo‘lib ishlaydi, ichidagi skript ham | Oddiy matn qilib chiqarish; HTML kerak bo‘lsa, DOMPurify bilan tozalash |
| `:href="user.website"` | Foydalanuvchi `javascript:alert(1)` deb yozsa, bosilganda ishlab ketadi | Faqat `https:` va `mailto:` ga ruxsat, `new URL()` bilan tekshirish |
| `:src`, `:action` foydalanuvchidan | Begona manzilga so‘rov ketadi | Ruxsat berilganlar ro‘yxati |
| `:style="userStyle"` | Uslub orqali sahifani soxta ko‘rsatish | Faqat aniq xossalarga ruxsat |
| `<component :is="userInput">` | Kutilmagan komponent ochiladi | Oldindan tuzilgan ro‘yxatdan tanlash |
| Foydalanuvchi matnini shablon qilib kompilyatsiya qilish | Matn ichidagi kod to‘liq ishlaydi | Hech qachon |
| Direktiva yoki `onMounted` da `innerHTML` | Vue himoyasidan tashqarida | `textContent` |
:::

```ts [utils/safe-url.ts]
export function safeUrl(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined
  try {
    const url = new URL(raw, window.location.origin)
    return ['https:', 'http:', 'mailto:'].includes(url.protocol) ? url.href : undefined
  } catch { return undefined }
}
// <a :href="safeUrl(user.website)" target="_blank" rel="noopener noreferrer">
```

::: izoh
`new URL(raw, window.location.origin)` :: Matnni haqiqiy manzil sifatida o‘qiydi. Noto‘g‘ri bo‘lsa, xato beradi va `catch` ushlaydi.
`['https:', 'http:', 'mailto:'].includes(url.protocol)` :: Faqat shu uch turdagi manzilga ruxsat. `javascript:` bilan boshlangani o‘tmaydi.
= Xavfsiz manzil qaytadi, aks holda `undefined` va havola bosilmaydi.
:::

## Yangi: Vue 3.5 va 3.6

::: new Vue 3.5 — barqaror qator (oxirgi patch 3.5.4x)
Asosiy yangiliklar: props’ni bo‘laklab olish va standart qiymat berish, `useTemplateRef()`, serverda va brauzerda bir xil chiqadigan `useId()`, komponentni ko‘ringanda ishga tushirish (`hydrateOnVisible`), `onWatcherCleanup()`, `watch` ni vaqtincha to‘xtatish. Reaktivlik xotirani ancha kam oladi.
:::

::: new Vue 3.6 — release candidate (dekabr 2026: rc.20)
Asosiy yangilik — **Vapor Mode**: Virtual DOM’siz tezroq ishlaydigan ixtiyoriy rejim. Eski kod o‘zgarishsiz ishlashi rejalashtirilgan. Nuxt 4.6 va undan yangisida sinab ko‘rish mumkin: `vue.vapor: true` yoki `<script setup vapor>`. Haqiqiy loyihada barqaror versiya chiqqandan keyin ishlating.
:::

## Mashqlar

:::: ex oson | `v-if` yoki `v-show`
Qaysi birini tanlaysiz va nega?

- **a)** Admin bo‘lmagan foydalanuvchiga “O‘chirish” tugmasi ko‘rsatilmasin
- **b)** Kanban kartasini sichqoncha ustiga kelganda chiqadigan amallar paneli
- **c)** Og‘ir grafik joylashgan, kamdan-kam ochiladigan “Statistika” bo‘limi
::: ans
(a) `v-if` — ruxsatga bog‘liq, kamdan-kam o‘zgaradi; DOM’da umuman bo‘lmasligi yaxshiroq (lekin haqiqiy himoya serverda!). (b) `v-show` — tez-tez almashadi. (c) `v-if` + `defineAsyncComponent` — ochilmaguncha kod ham yuklanmaydi.
:::
::::

:::: ex o‘rta | Nega yangilanmadi
UI `status` o‘zgarganini ko‘rsatmayapti. Sababini toping va ikki xil tuzating.
```ts
const filters = reactive({ status: 'todo', q: '' })
const { status } = filters
function showDone() { filters.status = 'done' }
// template: {{ status }}
```
::: ans
`const { status } = filters` — oddiy string nusxasi; reaktivlik bilan aloqasi uzilgan. Tuzatish: 1) `const { status } = toRefs(filters)` — endi `status` ref, `filters.status` bilan bog‘langan; 2) template’da to‘g‘ridan-to‘g‘ri `{{ filters.status }}`. Muqobil: boshidan `ref` lardan foydalanish.
:::
::::

:::: ex o‘rta | `computed` mi, `watch` mi
Qaysi biri mos va nega?

- **a)** Tanlangan vazifalar soni
- **b)** Qidiruv so‘zi o‘zgarganda API’ga so‘rov
- **c)** Forma qoralamasini har o‘zgarishda `localStorage` ga yozish
- **d)** Muddati o‘tgan vazifalar ro‘yxati
::: ans
(a) `computed` — sof hosila. (b) `watch` (debounce bilan) — asinxron yon ta’sir. (c) `watch(draft, save, { deep: true })` yoki VueUse `useStorage` — yon ta’sir. (d) `computed`. Qoida: qiymat qaytarsa — `computed`, tashqi dunyoga ta’sir qilsa — `watch`.
:::
::::

:::: ex oson | Props’ni o‘zgartirmaslik
Bola komponentda `props.task.status = 'done'` yozilgan. Nima uchun bu yomon va to‘g‘ri yo‘l qanday?
::: ans
Props — ota komponent ma’lumoti; bola uni o‘zgartirsa, ma’lumot oqimi kuzatib bo‘lmaydigan bo‘ladi (Vue obyekt ichini o‘zgartirishni har doim ham ogohlantirmaydi). To‘g‘ri: `emit('statusChange', task.id, 'done')`, ota o‘zi yangilaydi yoki store action chaqiradi.
:::
::::

:::: ex o‘rta | `defineModel` yozing
`StatusSelect` komponentini yozing: `v-model` orqali `TaskStatus` qabul qiladi va qaytaradi, `disabled` prop’i bor, uchta variantni `<select>` bilan ko‘rsatadi.
::: ans
```vue
<script setup lang="ts">
const model = defineModel<TaskStatus>({ required: true })
const { disabled = false } = defineProps<{ disabled?: boolean }>()
const options: { value: TaskStatus; label: string }[] = [
  { value: 'todo', label: 'Bajarilishi kerak' },
  { value: 'in_progress', label: 'Jarayonda' },
  { value: 'done', label: 'Bajarildi' },
]
</script>
<template>
  <select v-model="model" :disabled="disabled">
    <option v-for="o in options" :key="o.value" :value="o.value">{{ o.label }}</option>
  </select>
</template>
```
:::
::::

:::: ex qiyin | `watch` va poyga holati
Foydalanuvchi tez-tez loyiha almashtirsa, eski loyihaning vazifalari yangisining ustiga yozilib qolmoqda. Kodni tuzating.
```ts
watch(() => route.params.projectId, async id => {
  tasks.value = await fetchTasks(id as string)
})
```
::: ans
Sekin javob tez javobdan keyin kelib, uni bosib ketadi (race condition). Tuzatish — eskisini bekor qilish:
```ts
watch(() => route.params.projectId as string, async id => {
  const ctrl = new AbortController()
  onWatcherCleanup(() => ctrl.abort())
  try { tasks.value = await fetchTasks(id, ctrl.signal) }
  catch (e) { if (!ctrl.signal.aborted) throw e }
}, { immediate: true })
```
Muqobil (bekor qilish imkoni bo‘lmasa): `let latest = 0; const my = ++latest; … if (my === latest) tasks.value = res`.
:::
::::

:::: ex o‘rta | Scoped slot
`TaskList` komponenti ro‘yxatni chiqaradi, lekin har qatorning ko‘rinishini ota hal qilishi kerak. Ota komponentda har qatorda sarlavha va qizil “muddati o‘tgan” belgisini chiqaring. Slot qanday e’lon qilinadi va ishlatiladi?
::: ans
Bola: `<li v-for="t in tasks" :key="t.id"><slot :task="t" :overdue="isOverdue(t)">{{ t.title }}</slot></li>`. Ota:
```vue
<TaskList :tasks="tasks">
  <template #default="{ task, overdue }">
    {{ task.title }} <span v-if="overdue" class="badge-danger">muddati o‘tgan</span>
  </template>
</TaskList>
```
:::
::::

:::: ex o‘rta | Composable yozing
`useDebouncedRef(initial, ms)` composable’ini yozing: ikki ref qaytarsin — `value` (darhol o‘zgaradi, input’ga bog‘lanadi) va `debounced` (oxirgi o‘zgarishdan `ms` o‘tib yangilanadi). Komponent yo‘q qilinganda taymer tozalansin.
::: ans
```ts
export function useDebouncedRef<T>(initial: T, ms = 300) {
  const value = ref(initial) as Ref<T>
  const debounced = ref(initial) as Ref<T>
  let t: ReturnType<typeof setTimeout> | undefined
  watch(value, v => { clearTimeout(t); t = setTimeout(() => { debounced.value = v }, ms) })
  onScopeDispose(() => clearTimeout(t))
  return { value, debounced }
}
```
Amalda VueUse’dagi `refDebounced` yoki `watchDebounced` ishlatiladi; mashq mexanizmni tushunish uchun.
:::
::::

:::: ex oson | Lifecycle
Komponent `window` ga `resize` listener qo‘shadi va har 30 soniyada bildirishnomalarni tekshiradi. Qaysi hook’larda nima qilish kerak? Nuxt SSR’da qaysi hook serverda ishlamaydi?
::: ans
`onMounted` — `addEventListener` va `setInterval` (DOM/`window` faqat brauzerda); `onUnmounted` (yoki `onBeforeUnmount`) — `removeEventListener` va `clearInterval`. SSR’da `onMounted`/`onUnmounted` serverda ishlamaydi — shuning uchun brauzer API’larini ular ichida ishlatish xavfsiz. Qisqaroq: VueUse `useEventListener` va `useIntervalFn` tozalashni o‘zi qiladi.
:::
::::

:::: ex qiyin | XSS’ni toping
Vazifa izohlari komponentida quyidagi kod bor. Qaysi qatorlar xavfli va qanday tuzatiladi?
```vue
<a :href="comment.author.website">{{ comment.author.name }}</a>
<div v-html="marked(comment.body)" />
<p :title="comment.body">{{ comment.body }}</p>
```
::: ans
1-qator: `website` = `javascript:…` bo‘lsa, bosilganda kod bajariladi → `safeUrl()` bilan faqat `http(s):`. 2-qator: Markdown → HTML’ni tozalamasdan `v-html` — XSS → `DOMPurify.sanitize(marked(body))` (yoki xavfsiz Markdown renderer) va CSP. 3-qator xavfsiz — atribut va interpolatsiya avtomatik escape qilinadi.
:::
::::

:::: ex o‘rta | `provide/inject` tiplash
Forma komponenti ichidagi istalgan chuqurlikdagi `FormField` komponentlari forma holatiga (`errors`, `register(name)`) murojaat qilishi kerak. Typed `InjectionKey` bilan yozing va `FormField` forma tashqarisida ishlatilsa aniq xato bersin.
::: ans
```ts
export interface FormCtx { errors: Ref<Record<string, string>>; register: (name: string) => void }
export const FormKey: InjectionKey<FormCtx> = Symbol('form')
// AppForm.vue
provide(FormKey, { errors, register })
// FormField.vue
const form = inject(FormKey)
if (!form) throw new Error('FormField faqat AppForm ichida ishlatiladi')
form.register(props.name)
```
:::
::::

:::: ex qiyin | Katta ro‘yxat performansi
3000 ta vazifali doskada har drag & drop’dan keyin UI 400 ms qotadi. `tasks` — `ref<Task[]>`, har karta `TaskCard` komponenti, saralash template’dagi `sortTasks(tasks)` funksiyasi bilan. Uchta yaxshilashni taklif qiling.
::: ans
1) `shallowRef` + o‘zgarmas yangilash (`tasks.value = tasks.value.map(...)`): chuqur proxy va 3000 obyektni kuzatish yo‘qoladi. 2) Saralashni `computed` ga chiqarish — har render’da emas, faqat ma’lumot o‘zgarganda. 3) Virtual scroll yoki ustun bo‘yicha pagination; kartalarda `v-memo="[t.id, t.version]"`. Har o‘zgarishdan keyin Vue DevTools/Performance paneli bilan o‘lchang.
:::
::::

:::: ex o‘rta | `defineModel` bilan komponent
`UiToggle` komponentini yozing: `v-model` (boolean) bilan ishlasin, `label` prop’i bo‘lsin, `disabled` bo‘lsa bosilmasin, klaviaturadan (Space/Enter) ham ishlasin va accessibility uchun to‘g‘ri rol va holatni bildirsin.
::: ans
```vue
<script setup lang="ts">
const on = defineModel<boolean>({ default: false })
const { label, disabled = false } = defineProps<{ label: string; disabled?: boolean }>()
function toggle() { if (!disabled) on.value = !on.value }
</script>

<template>
  <button type="button" role="switch" :aria-checked="on" :disabled="disabled"
          class="toggle" :class="{ 'toggle--on': on }" @click="toggle">
    {{ label }}
  </button>
</template>
```
`<button>` Space va Enter’ni o‘zi qo‘llab-quvvatlaydi — alohida `@keydown` kerak emas. `role="switch"` + `aria-checked` ekran o‘quvchiga holatni aytadi. Ishlatish: `<UiToggle v-model="settings.notifications" label="Bildirishnomalar" />`.
:::
::::

:::: ex o‘rta | Hosila qiymat `watch` da qolib ketgan
Komponent qidiruv natijasi va bajarilgan ishlar foizini `watch` bilan hisoblaydi. Sahifa ochilganda ro‘yxat bo‘sh, vazifa belgilansa ham foiz o‘zgarmaydi. Sababini toping va tuzating.
::: ans
`watch` boshida ishlamaydi (`immediate` yo‘q), shuning uchun birinchi ko‘rinish bo‘sh. `ref` ichidagi obyekt o‘zgarishini ham `deep: true` siz sezmaydi: foiz shundan qotib qolgan.

`computed` da ikkala muammo ham yo‘q. U birinchi o‘qilganda hisoblanadi va ishlatgan har maydonini o‘zi kuzatadi. `watch` faqat yon ta’sirga qoladi: bu yerda — ro‘yxatni saqlash, `{ deep: true }` bilan.

Qoida: natija qiymat bo‘lsa — `computed`, harakat bo‘lsa — `watch`.
:::
::::

::: q
1. Vue komponent qanday yangilanadi: track, trigger, scheduler va patch’ni tushuntiring.
   = Render funksiyasi reaktiv qiymatni o‘qiganda Vue “kim o‘qidi”ni yozib qo‘yadi — **track**. Qiymat o‘zgarsa, o‘sha kuzatuvchilarga xabar boradi — **trigger**. Komponent darhol chizilmaydi: **scheduler** uni navbatga bir marta qo‘yadi va hammasini bitta microtask’da bajaradi, shuning uchun uchta o‘zgarish ham bitta render beradi. Keyin yangi VNode eskisi bilan solishtirilib, faqat farq DOM’ga yoziladi — **patch**. [Simulyatsiya](#lab-vue-reaktivlik)
2. `v-if` va `v-show` farqi nima; qaysi biri qachon?
   = `v-if` shart bajarilmasa elementni umuman yaratmaydi (komponent yo‘q qilinadi, holati ham yo‘qoladi): boshlang‘ich yuk kam, almashtirish qimmat. `v-show` elementni doim DOM’da saqlab `display: none` qo‘yadi: almashtirish arzon. Tez-tez ochilib-yopiladigan panel — `v-show`; kamdan-kam ko‘rinadigan, og‘ir yoki ruxsatga bog‘liq qism — `v-if`.
3. Nega `v-for` da indeks emas, `id` key bo‘lishi kerak?
   = `key` Vue’ga “bu — o‘sha element” deb aytadi. Indeks esa element emas, joy raqami: ro‘yxat boshiga bitta qator qo‘shilsa hamma indeks siljiydi va Vue eski DOM’ni — input matni, fokus, checkbox, ichki holat bilan birga — noto‘g‘ri qatorga qoldiradi. Barqaror `id` da faqat yangi element qo‘shiladi, qolganlari joyidan ko‘chiriladi.
4. `ref` va `reactive` farqi nima; qachon `shallowRef`?
   = `ref` — istalgan qiymat, `.value` orqali; butunlay almashtirsa ham ishlaydi. `reactive` — faqat obyekt, massiv, `Map`, `Set`; `.value` siz, lekin destructure qilinsa yoki qayta tayinlansa aloqa uziladi. Shuning uchun standart tanlov — `ref`. `shallowRef` faqat `.value` ning almashishini kuzatadi: minglab qatorli ro‘yxat, grafik yoki xarita obyekti kabi ichini kuzatish shart bo‘lmagan narsalar uchun.
5. `computed`, `watch` va `watchEffect` — har biri qachon?
   = - `computed` — boshqa holatdan **qiymat** hisoblash: keshlanadi, yon ta’sirsiz. Filtrlangan ro‘yxat.
   - `watch` — aniq manba o‘zgarganda **amal** bajarish, eski va yangi qiymat bilan. `projectId` o‘zgarsa — so‘rov.
   - `watchEffect` — darhol ishga tushadi va ichida o‘qilgan hamma narsani o‘zi kuzatadi. Sarlavhani yoki `localStorage` ni moslab turish.

   Qiymat kerak bo‘lsa, uni `watch` bilan boshqa ref’ga yig‘mang — bu `computed` ning ishi.
6. Reaktivlik yo‘qoladigan to‘rtta holatni ayting.
   = 1. `reactive` ni destructure qilish: `const { status } = filters` — `toRefs` yoki `ref` kerak.
   2. Props’ni oddiy o‘zgaruvchiga olish: `const id = props.id` — bir martalik nusxa; `computed(() => props.id)` yozing.
   3. `reactive` ni butunlay almashtirish: `filters = reactive({…})` — shablon eskisiga bog‘langan; `Object.assign` yoki `ref`.
   4. `watchEffect` ichida `await` dan keyin o‘qish: undan keyingi o‘qishlar kuzatilmaydi.
7. Props, emit, `defineModel`, slot va provide/inject — har biri qaysi muloqot uchun?
   = - **Props** — ota → bola: ma’lumot.
   - **Emit** — bola → ota: hodisa.
   - **`defineModel`** — ikki tomonlama bog‘lash, ya’ni o‘z komponentingizda `v-model`.
   - **Slot** — ota tayyorlagan **razmetkani** bolaning ichiga qo‘yish.
   - **Provide/inject** — chuqur daraxtga bir narsani (mavzu, forma konteksti) oraliq komponentlarsiz yetkazish.
8. `onMounted` va `onUnmounted` da odatda nima qilinadi va nega `onMounted` da ma’lumot yuklash SSR’da muammo?
   = `onMounted` — DOM kerak bo‘lgan ishlar: fokus, o‘lcham, grafik, `window` listener’lari. `onUnmounted` — ularni tozalash: listener, taymer, ulanish, `AbortController`; aks holda o‘chgan komponent ishlayveradi va xotira sizadi. SSR’da `onMounted` serverda umuman ishlamaydi: HTML ma’lumotsiz ketadi, foydalanuvchi ham, qidiruv tizimi ham bo‘sh sahifani ko‘radi. Nuxt’da buning o‘rniga `useFetch`.
9. Composable, oddiy funksiya va Pinia store o‘rtasida qanday tanlov qilasiz?
   = Reaktiv holat yo‘qmi — **oddiy funksiya** (`formatDate`). Reaktiv mantiq kerak, lekin har komponentga o‘z nusxasimi — **composable** (`useDebounce`, `usePagination`). Holat bir nechta sahifaga **umumiy** bo‘lib, DevTools va SSR qo‘llovi kerakmi — **Pinia store** (kirgan foydalanuvchi, tanlangan loyiha). Serverdan kelgan ro‘yxat esa store’ga emas, server holati qatlamiga (`useFetch`, Pinia Colada) tegishli.
10. Vue qaysi holatlarda XSS’dan himoya qila olmaydi?
   = `{{ }}` va oddiy atributlar avtomatik escape qilinadi; xavf shu himoya chetlab o‘tilgan joylarda: `v-html` ga foydalanuvchi matni, `:href` yoki `:src` ga `javascript:` protokolli URL, foydalanuvchidan kelgan `:style`, shablonni foydalanuvchi matnidan yig‘ish, elementga `innerHTML` yozish. Himoya — DOMPurify, protokol uchun ruxsat ro‘yxati va ustidan CSP. [XSS simulyatsiyasi](#lab-xss)
:::

::: src
- [Vue.js Guide](https://vuejs.org/guide/introduction.html)
- [Vue.js: Reactivity in Depth](https://vuejs.org/guide/extras/reactivity-in-depth.html)
- [Vue.js: Rendering Mechanism](https://vuejs.org/guide/extras/rendering-mechanism.html)
- [Vue.js: Composables](https://vuejs.org/guide/reusability/composables.html)
- [Vue.js: Security](https://vuejs.org/guide/best-practices/security.html)
- [Vue.js: Performance](https://vuejs.org/guide/best-practices/performance.html)
- [Announcing Vue 3.5](https://blog.vuejs.org/posts/vue-3-5)
- [vuejs/core releases (3.6 RC)](https://github.com/vuejs/core/releases)
:::
