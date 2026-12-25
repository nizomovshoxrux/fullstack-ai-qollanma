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
  title: 'Komponentlar bir-biriga ma’lumotni qanday beradi', nodes, kinds, intro: 'Sahifa ichma-ich komponentlardan yig‘iladi: tashqaridagisi **ota**, ichidagisi **bola**. Asosiy qoida oddiy:\n**Ma’lumot pastga** — otadan bolaga, `props` orqali.\n**Xabar yuqoriga** — boladan otaga, `emit` orqali.\nQolgan uchta usul shu ikkisi noqulay bo‘lgan holatlar uchun.', watch: ['Ma’lumotni kim o‘zgartiradi va kim faqat xabar beradi?', 'Ma’lumot nechta komponentdan o‘tib boradi?'],
  variants: [
    { id: 'props', label: 'props va emit', steps: [
      { t: 'props: pastga', d: 'Ota bolaga vazifani berdi: `<TaskCard :task="task" />`. Bola uni o‘qiydi va ko‘rsatadi, lekin **o‘zgartirmaydi**.', m: [{ f: 'p', t: 'a', k: 'd', l: ':task', set: { a: { task: 't_7' } } }] },
      { t: 'emit: yuqoriga', d: 'Foydalanuvchi “Bajarildi” ni bosdi. Bola o‘zi hech narsani o‘zgartirmaydi, otaga xabar beradi: `emit(\'done\', task.id)`. Nima qilishni ota hal qiladi.', m: [{ f: 'a', t: 'p', k: 'u', l: '@done="t_7"' }] },
      { t: 'Yangi holat yana pastga', d: 'Ota ro‘yxatni yangiladi va yangi ma’lumot bolaga o‘zi yetib bordi. Ma’lumot faqat bitta joyda — otada turibdi.', m: [{ f: 'p', t: 'a', k: 'd', l: 'status: done', set: { a: { status: 'done' } } }], ask: { q: 'Bola `props.task.done = true` deb yozsa, nima bo‘ladi?', o: ['Xato chiqadi, hech narsa o‘zgarmaydi', 'Obyekt otaniki bilan bitta, shuning uchun otada ham o‘zgaradi, lekin kim o‘zgartirgani ko‘rinmaydi', 'Faqat bolada o‘zgaradi'], a: 1, w: 'Ekranda ishlayotgandek ko‘rinadi, shuning uchun xavfli: ma’lumot qayerda o‘zgarganini keyin topib bo‘lmaydi. `emit` bilan xabar bering.' } },
    ], end: { t: 'Bitta yo‘nalish — tushunarli kod', d: 'Ma’lumot noto‘g‘ri chiqsa, qayerni qidirishni bilasiz: uni faqat egasi o‘zgartiradi.' } },
    { id: 'model', label: 'v-model', steps: [
      { t: 'props + emit, qisqa yozuvda', d: '`v-model="status"` — props va emit’ning qisqa yozuvi: qiymatni pastga beradi va o‘zgarganda otada yangilaydi. Bola ichida bitta qator yetadi: `const status = defineModel()`.', m: [{ f: 'p', t: 'f', k: 'b', l: 'modelValue: todo' }, { f: 'f', t: 'p', k: 'b', l: 'update: done' }] },
    ], end: { t: 'Qiymat kiritiladigan komponentlar uchun', d: 'Matn maydoni, yoqib-o‘chirish tugmasi, filtr. Bittadan ko‘p bo‘lsa, nom bering: `v-model:sort="sort"`.' } },
    { id: 'drill', label: 'Chuqur daraxt', steps: [
      { t: 'Props zanjiri', d: 'Eng ichkaridagi `CardMenu` ga ruxsatlar kerak. `TaskCard` ularni ishlatmaydi, faqat uzatib beradi. Oraliqda yana ikki komponent bo‘lsa, hammasi keraksiz ma’lumotni tashib yuradi.', mark: { a: 'bad' }, m: [{ f: 'p', t: 'a', k: 'd', l: ':perms' }, { f: 'a', t: 'm', k: 'd', l: ':perms' }] },
      { t: 'provide / inject', d: 'Yechim: ota ma’lumotni `provide` bilan e’lon qiladi, kerakli komponent esa qayerda bo‘lsa ham `inject` bilan oladi. O‘rtadagilar aralashmaydi.', mark: { a: 'ok' }, m: [{ f: 'p', t: 'm', k: 'i', l: 'inject(perms)' }] },
    ], end: { t: 'Bitta bo‘lak ichidagi umumiy narsa uchun', d: 'Forma va uning maydonlari, doska va kartochkalar. Kalitga `InjectionKey<T>` tipini bering, aks holda TypeScript nima olinayotganini bilmaydi.' } },
    { id: 'store', label: 'Pinia', steps: [
      { t: 'Qarindosh bo‘lmaganlar', d: 'Filtr va kartochkalar sahifaning turli joylarida, umumiy otasi uzoqda. Ma’lumot alohida umumiy joyga — **Pinia store** ga qo‘yiladi, ikkalasi ham undan oladi.', m: [{ f: 'f', t: 's', k: 'g', l: 'setFilter(done)', set: { s: { filter: 'done' } } }, { f: 's', t: 'a', k: 'g', l: 'tasks' }] },
      { t: 'Sahifa almashsa ham turadi', d: 'Sahifa almashganda komponentlar yo‘qoladi, store esa qoladi. Shuning uchun unga butun dasturga kerakli narsa qo‘yiladi: kirgan foydalanuvchi, tashkilot, mavzu.', m: [{ f: 's', t: 'p', k: 'g', l: 'o‘sha holat' }] },
    ], end: { t: 'Hamma narsani store’ga qo‘ymang', d: 'Oyna ochiqmi — oddiy `ref`. Filtr — sahifa manzilida. Serverdan kelgan ro‘yxat — `useFetch`. Qolgan umumiy narsalar — store.' } },
  ],
}
