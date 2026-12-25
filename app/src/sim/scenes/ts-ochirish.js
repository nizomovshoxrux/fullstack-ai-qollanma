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
  title: 'Tiplar qayerda tugaydi', intro: 'TypeScript kodni **yozilayotgan paytda** tekshiradi, keyin tiplarni o‘chiradi. Brauzerda ular yo‘q. Tashqaridan kelgan ma’lumotni kim tekshiradi?', nodes,
  watch: ['`as Task` nimani tekshiradi?', 'Xato qayerda chiqdi va qayerda boshlangan edi?'],
  kinds: { ts: ['Tipli kod', 'blue'], js: ['JavaScript', 'amber'], d: ['Ma’lumot', 'cyan'], ok: ['Tekshirildi', 'green'], no: ['Xato', 'coral'] },
  variants: [
    { id: 'build', label: 'Build', steps: [
      { t: 'Kompilyator tekshiradi', d: '`task.titel` — bunday maydon yo‘q. Xato **sizda**, foydalanuvchida emas.', m: [{ f: 't', t: 'c', k: 'ts', l: 'const t: Task', p: [['ts', '`const t: Task = await getTask(id)`'], ['', '`t.title.toUpperCase()`']] }] },
      { t: 'Tiplar o‘chirildi', d: '`const t: Task` → `const t`. Interfeys, generic, `as` — hech qaysisidan iz qolmaydi. Vite esa tekshirmasdan o‘chiradi — `vue-tsc` alohida kerak.', m: [{ f: 'c', t: 'j', k: 'js', l: 'const t', p: [['js', '`const t = await getTask(id)`'], ['', '`t.title.toUpperCase()`']] }, { f: 'j', t: 'b', k: 'js', l: 'task.js' }] },
    ], end: { t: 'Tip — va’da, tekshiruv emas', d: 'Kod ichida va’da ishonchli: kompilyator har joyni ko‘radi. Tashqi dunyo esa va’da bermagan.' } },
    { id: 'as', label: 'as Task', bad: true, steps: [
      { t: 'Kompilyatorni jim qildik', d: '`(await res.json()) as Task` — “ishon, bu Task”. Kompilyator ishondi.', m: [{ f: 't', t: 'b', via: ['c', 'j'], k: 'js', l: 'as Task' }] },
      { t: 'API bir maydonni o‘zgartirdi', d: 'Backend `title` ni `name` qilib yubordi. Tip hali ham “title: string” deb turibdi.', mark: { a: 'bad' }, m: [{ f: 'a', t: 'b', k: 'd', l: '{ "name": "Login" }' }] },
      { t: 'Yiqildi — boshqa joyda', d: '`Cannot read properties of undefined (reading \'toUpperCase\')`. Xato kartochkada chiqdi, sababi esa API chegarasida.', mark: { b: 'bad' }, m: [{ f: 'b', t: 'b', k: 'no', l: 'TypeError' }], ask: { q: '`res.json()` qaysi tipni qaytaradi?', o: ['`Task`', '`any` (yoki `unknown`)', '`string`'], a: 1, w: 'Kompilyator tarmoqdan nima kelishini bila olmaydi. `unknown` deb qabul qilib, tekshirish — to‘g‘ri yo‘l.' } },
    ], end: { t: '`as` — tekshiruv emas, buyruq', d: 'U hech qanday kod yaratmaydi. Runtime’da `if` ham, xato ham yo‘q.' } },
    { id: 'zod', label: 'Zod chegarada', steps: [
      { t: 'Kirishda tekshiruv', d: '`TaskSchema.parse(await res.json())` — bu endi **haqiqiy kod**: har maydonni ko‘radi.', m: [{ f: 'a', t: 'z', k: 'd', l: '{ "name": "Login" }' }] },
      { t: 'Xato manbasida ushlandi', d: '`title: Required` — aniq maydon, aniq joy. Foydalanuvchiga “ma’lumot formati o‘zgargan”, log’ga to‘liq xabar.', mark: { z: 'bad' }, m: [{ f: 'z', t: 'b', k: 'no', l: 'title: Required' }] },
      { t: 'To‘g‘ri ma’lumot', d: 'Tekshiruvdan o‘tgani ichkarida qayta tekshirilmaydi. Tip ham sxemadan olinadi: `type Task = z.infer<typeof TaskSchema>`.', mark: { z: 'ok' }, m: [{ f: 'a', t: 'z', k: 'd', l: '{ "title": "Login" }' }, { f: 'z', t: 'b', k: 'ok', l: 'Task' }] },
    ], end: { t: 'Chegarada tekshir, ichkarida ishon', d: 'Chegaralar to‘rtta: API javobi, forma, URL query, `localStorage`. Shu to‘rttasida Zod, qolgan joyda TypeScript yetadi.' } },
  ],
}
