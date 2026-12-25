// Komponentlar bir-biri bilan qanday gaplashadi
const nodes = {
  p: { label: 'TaskBoard', sub: 'ota', icon: 'nested', x: 50, y: 12, mx: 50, my: 8, c: 'blue' },
  a: { label: 'TaskCard', sub: 'bola', icon: 'box', x: 16, y: 50, mx: 20, my: 36, c: 'teal' },
  f: { label: 'TaskFilters', sub: 'bola', icon: 'sliders', x: 84, y: 50, mx: 80, my: 36, c: 'violet' },
  m: { label: 'CardMenu', sub: 'nevara', icon: 'list', x: 16, y: 92, mx: 22, my: 66, c: 'amber' },
  s: { label: 'Pinia store', sub: 'useTaskStore()', icon: 'database', x: 58, y: 88, mx: 72, my: 88, c: 'green' },
}
const kinds = { d: ['Pastga (props)', 'blue'], u: ['Yuqoriga (emit)', 'coral'], b: ['Ikki tomonlama', 'violet'], i: ['provide / inject', 'amber'], g: ['Store', 'green'] }
export default {
  title: 'Komponentlar qanday gaplashadi', nodes, kinds, intro: 'Asosiy qoida: ma’lumot **pastga** (props), xabar **yuqoriga** (emit). Qolgan usullar shu qoida noqulay bo‘lgan joylar uchun.', watch: ['Kim o‘zgartiradi va kim faqat so‘raydi?', 'Yo‘l nechta komponentdan o‘tadi?'],
  variants: [
    { id: 'props', label: 'props va emit', steps: [
      { t: 'props: pastga', d: '`<TaskCard :task="task" />`. Bola uni o‘qiydi, lekin **o‘zgartirmaydi** — Vue ogohlantiradi.', m: [{ f: 'p', t: 'a', k: 'd', l: ':task', set: { a: { task: 't_7' } } }] },
      { t: 'emit: yuqoriga', d: 'Bola “nima bo‘lganini” aytadi: `emit(\'done\', task.id)`. Nima qilishni ota hal qiladi.', m: [{ f: 'a', t: 'p', k: 'u', l: '@done="t_7"' }] },
      { t: 'Yangi holat yana pastga', d: 'Ota ro‘yxatni yangiladi, yangi props o‘zi tushdi. Aylana yopildi — holat bitta joyda.', m: [{ f: 'p', t: 'a', k: 'd', l: 'status: done', set: { a: { status: 'done' } } }], ask: { q: 'Bola `props.task.done = true` deb yozsa nima bo‘ladi?', o: ['Xato chiqadi, hech narsa o‘zgarmaydi', 'Obyekt havola bo‘lgani uchun otada ham o‘zgaradi — kim o‘zgartirgani esa ko‘rinmaydi', 'Faqat bolada o‘zgaradi'], a: 1, w: 'Ishlaydi, shuning uchun xavfli: holat qayerda o‘zgarganini topib bo‘lmaydi. `emit` yozing.' } },
    ], end: { t: 'Bir yo‘nalish — tushunarli kod', d: 'Xato chiqsa, holat qayerda o‘zgarishini bilasiz: faqat egasida.' } },
    { id: 'model', label: 'v-model', steps: [
      { t: 'props + emit, qisqa yozuvda', d: '`<TaskFilters v-model="status" />` = `:modelValue` + `@update:modelValue`. Bolada: `const status = defineModel()`.', m: [{ f: 'p', t: 'f', k: 'b', l: 'modelValue: todo' }, { f: 'f', t: 'p', k: 'b', l: 'update: done' }] },
    ], end: { t: 'Qiymat kiritadigan komponentlar uchun', d: 'Maydon, toggle, filtr. Bir nechta bo‘lsa, nom bering: `v-model:sort="sort"`.' } },
    { id: 'drill', label: 'Chuqur daraxt', steps: [
      { t: 'Props zanjiri', d: '`CardMenu` ga ruxsatlar kerak. `TaskCard` ularni **ishlatmaydi**, faqat uzatadi. Yana ikki qavat bo‘lsa — hammasi pochtachi.', mark: { a: 'bad' }, m: [{ f: 'p', t: 'a', k: 'd', l: ':perms' }, { f: 'a', t: 'm', k: 'd', l: ':perms' }] },
      { t: 'provide / inject', d: 'Ota “shu daraxt uchun” deb e’lon qiladi, kerakli nevara o‘zi oladi. O‘rtadagilar bilmaydi.', mark: { a: 'ok' }, m: [{ f: 'p', t: 'm', k: 'i', l: 'inject(perms)' }] },
    ], end: { t: 'Kontekst uchun', d: 'Forma, tab, doska — bitta daraxt ichidagi umumiy narsa. Kalitga `InjectionKey<T>` bering, aks holda tip yo‘qoladi.' } },
    { id: 'store', label: 'Pinia', steps: [
      { t: 'Qarindosh bo‘lmaganlar', d: 'Filtr va kartalar turli shoxlarda. Holatni umumiy otaga ko‘tarish o‘rniga — store.', m: [{ f: 'f', t: 's', k: 'g', l: 'setFilter(done)', set: { s: { filter: 'done' } } }, { f: 's', t: 'a', k: 'g', l: 'tasks' }] },
      { t: 'Sahifa almashsa ham turadi', d: 'Komponentlar ketdi, store qoldi. Shuning uchun u **ilova** holati uchun: joriy foydalanuvchi, tashkilot, mavzu.', m: [{ f: 's', t: 'p', k: 'g', l: 'o‘sha holat' }] },
    ], end: { t: 'Hamma narsani store’ga tashlamang', d: 'Modal ochiqmi — `ref`. Filtr — URL. Serverdan kelgan ro‘yxat — `useFetch` keshi. Store — qolgani uchun.' } },
  ],
}
