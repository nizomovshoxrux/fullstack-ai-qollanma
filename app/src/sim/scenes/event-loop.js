import { push, pop, move, log } from '../trace.js'
export default {
  kind: 'trace', title: 'Event loop: nima qachon bajariladi', file: 'loop.js',
  intro: 'JavaScript bir vaqtda bitta ish qiladi. `setTimeout`, `Promise` va `await` “keyinroq” ishlarni **navbatlarga** qo‘yadi. Qoida bitta: stack bo‘shagach avval **hamma microtask’lar**, keyin **bitta task**. Boshlashdan oldin chiqish tartibini taxmin qilib ko‘ring.',
  watch: ['`setTimeout(…, 0)` nega oxirida chiqadi?', '`await` dan keyingi kod qaysi navbatga tushadi?', 'Microtask ichida yangi microtask yaratilsa nima bo‘ladi?'],
  code: `console.log('1 start')

setTimeout(() => console.log('2 timeout'), 0)

Promise.resolve()
  .then(() => console.log('3 then A'))
  .then(() => console.log('4 then B'))

queueMicrotask(() => console.log('5 microtask'))

async function load() {
  console.log('6 load start')
  await null
  console.log('7 load end')
}
load()

console.log('8 end')`,
  panels: [
    { id: 'stack', label: 'Call stack', hint: 'hozir ishlayotgan', type: 'stack', c: 'blue' },
    { id: 'web', label: 'Taymerlar', hint: 'brauzer / Node', c: 'amber' },
    { id: 'micro', label: 'Microtask navbati', hint: 'birinchi, hammasi', c: 'violet' },
    { id: 'task', label: 'Task navbati', hint: 'keyin, bittadan', c: 'cyan' },
  ],
  steps: [
    { line: 1, t: 'Skript boshlandi', d: 'Butun fayl — birinchi task. U stack’ga tushadi va yuqoridan pastga bajariladi. `console.log` darhol ishlaydi.', ops: [push('stack', 'main', 'skript (main)'), log('1 start')] },
    { line: 3, t: 'setTimeout', d: 'Callback bajarilmaydi — taymerga topshiriladi. `0` ms ham “darhol” degani emas: vaqt tugagach u **task navbatiga** tushadi.', ops: [push('web', 't1', '⏱ timeout 0 ms → cb2')] },
    { line: [5, 6], t: 'Promise.then', d: 'Promise allaqachon bajarilgan, shuning uchun birinchi `.then` darhol **microtask navbatiga** qo‘yiladi. Ikkinchi `.then` esa birinchisi tugashini kutadi — hali navbatda yo‘q.', ops: [push('micro', 'm1', 'then A')] },
    { line: 9, t: 'queueMicrotask', d: 'Yana bitta microtask, navbat oxiriga.', ops: [push('micro', 'm2', 'microtask 5')] },
    { line: [11, 15], t: 'load() chaqirildi', d: '`async` funksiya ham **oddiy funksiya kabi** boshlanadi: birinchi `await` gacha bo‘lgan qism darhol, sinxron bajariladi.', ops: [push('stack', 'load', 'load()'), log('6 load start')] },
    { line: 13, t: 'await', d: '`await null` — funksiya shu yerda to‘xtaydi. Davomi (`console.log(\'7…\')`) microtask sifatida navbatga qo‘yiladi, `load()` esa stack’dan chiqadi.', ops: [push('micro', 'm3', 'load davomi'), pop('stack')], ask: { q: 'Hozir navbatda uchta microtask bor. Keyingi chiqadigan qator qaysi?', o: ['3 then A', '8 end', '2 timeout'], a: 1, w: 'Skript hali tugamadi — stack bo‘sh emas. Navbatlar faqat stack **bo‘shagach** ishlaydi.' } },
    { line: 18, t: 'Skript oxiri', d: 'Oxirgi sinxron qator. Keyin stack bo‘shaydi.', ops: [log('8 end'), pop('stack')] },
    { t: 'Stack bo‘sh → microtask’lar', d: 'Endi navbat microtask’larda. Ular **birma-bir, oxirigacha** bajariladi — task navbatiga hali tegilmaydi. Taymer ham tugadi va uning callback’i task navbatida kutmoqda.', ops: [move('t1', 'task'), move('m1', 'stack'), log('3 then A'), pop('stack')] },
    { line: 7, t: 'Yangi microtask qo‘shildi', d: '`then A` tugagach ikkinchi `.then` navbat **oxiriga** qo‘shiladi. Microtask’lar orasida yangisi qo‘shilsa, u ham shu aylanishda bajariladi.', ops: [push('micro', 'm4', 'then B'), move('m2', 'stack'), log('5 microtask'), pop('stack')] },
    { line: 14, t: 'await dan keyingi qism', d: '`load` funksiyasi to‘xtagan joyidan davom etdi.', ops: [move('m3', 'stack'), log('7 load end'), pop('stack')] },
    { line: 7, t: 'Oxirgi microtask', d: 'Navbat bo‘shadi. Faqat shundan keyin event loop **bitta** task oladi.', ops: [move('m4', 'stack'), log('4 then B'), pop('stack')] },
    { line: 3, t: 'Endi task', d: '`setTimeout` callback’i — eng oxirida. Undan keyin yana microtask’lar tekshiriladi, brauzerda esa kerak bo‘lsa sahifa chiziladi (rendering).', ops: [move('t1', 'stack'), log('2 timeout'), pop('stack')] },
  ],
  end: { t: 'Sinxron → microtask’lar → bitta task', d: 'Chiqish: `1, 6, 8, 3, 5, 7, 4, 2`. Vue’da `nextTick` ham microtask’da ishlaydi: DOM yangilanishi hamma sinxron o‘zgarishlardan **keyin**, lekin `setTimeout` dan **oldin** bo‘ladi.' },
}
