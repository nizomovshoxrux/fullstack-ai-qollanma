// TypeScript: tiplar build’da o‘chadi, chegarada Zod kerak
const nodes = {
  t: { label: 'task.ts', sub: 'tiplar bilan', icon: 'type', x: 6, y: 18, mx: 20, my: 8, c: 'blue' },
  c: { label: 'tsc', sub: 'tekshiradi', icon: 'cog', x: 33, y: 18, mx: 76, my: 24, c: 'violet' },
  j: { label: 'task.js', sub: 'tiplar yo‘q', icon: 'code', x: 61, y: 18, mx: 24, my: 42, c: 'amber' },
  b: { label: 'Brauzer', sub: 'ishlayotgan kod', icon: 'browser', x: 92, y: 50, mx: 76, my: 58, c: 'teal' },
  a: { label: 'API', sub: 'tashqi dunyo', icon: 'server', x: 6, y: 86, mx: 22, my: 92, c: 'coral' },
  z: { label: 'Zod', sub: 'runtime tekshiruv', icon: 'shield', x: 48, y: 86, mx: 74, my: 86, c: 'green' },
}
export default {
  title: 'TypeScript qachon tekshiradi, qachon tekshirmaydi', intro: '**TypeScript** — JavaScript’ga qo‘shilgan tekshiruv: har qiymatning qanday bo‘lishini yozasiz, u esa kodni **yozayotgan paytingizda** xatosini ko‘rsatadi.\n**Muhim cheklovi:** kod tayyorlanganda tiplar o‘chirib tashlanadi, brauzerda ular yo‘q. Unda serverdan kelgan ma’lumotni kim tekshiradi?', nodes,
  watch: ['`as Task` yozuvi nimani tekshiradi?', 'Xato qayerda chiqdi va aslida qayerda boshlangan edi?'],
  kinds: { ts: ['Tipli kod', 'blue'], js: ['JavaScript', 'amber'], d: ['Ma’lumot', 'cyan'], ok: ['Tekshirildi', 'green'], no: ['Xato', 'coral'] },
  variants: [
    { id: 'build', label: 'Build', steps: [
      { t: 'Kompilyator tekshiradi', d: 'Kodda `task.titel` deb yozilgan, bunday maydon esa yo‘q. TypeScript buni darhol ko‘rsatadi. Xatoni foydalanuvchi emas, **siz** ko‘rdingiz.', m: [{ f: 't', t: 'c', k: 'ts', l: 'const t: Task', p: [['ts', '`const t: Task = await getTask(id)`'], ['', '`t.title.toUpperCase()`']] }] },
      { t: 'Tiplar o‘chirildi', d: 'Tekshiruvdan keyin tiplar o‘chirildi: `const t: Task` dan `const t` qoldi. Brauzerga oddiy JavaScript ketadi.\n**Vite haqida:** u tiplarni tekshirmaydi, faqat o‘chiradi. Tekshirish uchun `vue-tsc` alohida ishga tushiriladi.', m: [{ f: 'c', t: 'j', k: 'js', l: 'const t', p: [['js', '`const t = await getTask(id)`'], ['', '`t.title.toUpperCase()`']] }, { f: 'j', t: 'b', k: 'js', l: 'task.js' }] },
    ], end: { t: 'Kod ichida ishonchli, tashqarida emas', d: 'O‘zingiz yozgan kodni TypeScript boshidan oxirigacha ko‘radi. Serverdan nima kelishini esa bila olmaydi.' } },
    { id: 'as', label: 'as Task', bad: true, steps: [
      { t: 'Kompilyatorni jim qildik', d: '`(await res.json()) as Task` — “bu Task, menga ishon” degani. TypeScript hech narsani tekshirmadi, shunchaki ishondi.', m: [{ f: 't', t: 'b', via: ['c', 'j'], k: 'js', l: 'as Task' }] },
      { t: 'API bir maydonni o‘zgartirdi', d: 'Backend `title` maydonini `name` deb o‘zgartirdi. Kodingizda esa hali ham `title: string` yozilgan.', mark: { a: 'bad' }, m: [{ f: 'a', t: 'b', k: 'd', l: '{ "name": "Login" }' }] },
      { t: 'Yiqildi — boshqa joyda', d: 'Dastur yiqildi: `Cannot read properties of undefined (reading \'toUpperCase\')`. Xato kartochkada chiqdi, sababi esa ma’lumot kelgan joyda edi — shuning uchun topish qiyin.', mark: { b: 'bad' }, m: [{ f: 'b', t: 'b', k: 'no', l: 'TypeError' }], ask: { q: '`res.json()` ning natijasi TypeScript uchun qaysi tipda?', o: ['`Task`', '`any` (yoki `unknown`)', '`string`'], a: 1, w: 'TypeScript tarmoqdan nima kelishini bilmaydi, shuning uchun `any` deydi: “istalgan narsa bo‘lishi mumkin”. To‘g‘risi — uni `unknown` deb olib, tekshirish.' } },
    ], end: { t: '`as` hech narsani tekshirmaydi', d: 'U faqat TypeScript’ning ogohlantirishini o‘chiradi. Dastur ishlayotganda undan iz ham qolmaydi.' } },
    { id: 'zod', label: 'Zod chegarada', steps: [
      { t: 'Kirishda tekshiruv', d: '`TaskSchema.parse(await res.json())` — bu **haqiqiy kod**, u brauzerda ishlaydi va kelgan ma’lumotning har maydonini ko‘rib chiqadi. **Zod** shunday tekshiruv yozish uchun kutubxona.', m: [{ f: 'a', t: 'z', k: 'd', l: '{ "name": "Login" }' }] },
      { t: 'Xato manbasida ushlandi', d: '`title` yo‘qligi darhol, ma’lumot kelgan joyning o‘zida aniqlandi. Xabarda qaysi maydon ekani yozilgan, qidirish shart emas.', mark: { z: 'bad' }, m: [{ f: 'z', t: 'b', k: 'no', l: 'title: Required' }] },
      { t: 'To‘g‘ri ma’lumot', d: 'Tekshiruvdan o‘tgan ma’lumotni dastur ichida qayta tekshirish shart emas. Tipni ham sxemadan olasiz: `type Task = z.infer<typeof TaskSchema>` — ikki marta yozilmaydi.', mark: { z: 'ok' }, m: [{ f: 'a', t: 'z', k: 'd', l: '{ "title": "Login" }' }, { f: 'z', t: 'b', k: 'ok', l: 'Task' }] },
    ], end: { t: 'Kirishda tekshiring, ichkarida ishoning', d: 'Ma’lumot tashqaridan to‘rt joydan kiradi: server javobi, forma, manzildagi parametrlar, `localStorage`. Shu to‘rttasida Zod, qolgan joyda TypeScript yetadi.' } },
  ],
}
