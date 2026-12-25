import { push, pop, move, log } from '../trace.js'
export default {
  kind: 'trace', title: 'Event loop: kod qaysi tartibda bajariladi', file: 'loop.js',
  intro: 'JavaScript bir vaqtda bitta ish qiladi. “Keyinroq” bajariladigan ishlar ikkita navbatga tushadi: **microtask** (`Promise`, `await`) va **task** (`setTimeout`).\n**Qoida:** avval yozilgan kod oxirigacha bajariladi, keyin **hamma microtask’lar**, keyin **bitta task**.\nBoshlashdan oldin qaysi raqam qaysidan keyin chiqishini taxmin qilib ko‘ring.',
  watch: ['`setTimeout(…, 0)` nega eng oxirida chiqadi?', '`await` dan keyingi kod qaysi navbatga tushadi?', 'Microtask ichida yangi microtask paydo bo‘lsa, u qachon ishlaydi?'],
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
    { line: 1, t: 'Skript boshlandi', d: 'Fayl yuqoridan pastga bajarila boshladi. `console.log` oddiy chaqiruv, natijasi darhol chiqadi.', ops: [push('stack', 'main', 'skript (main)'), log('1 start')] },
    { line: 3, t: 'setTimeout', d: '`setTimeout` ichidagi funksiya hozir bajarilmaydi, brauzerning taymeriga topshiriladi. 0 ms yozilgan bo‘lsa ham u avval **task navbatiga** tushadi.', ops: [push('web', 't1', '⏱ timeout 0 ms → cb2')] },
    { line: [5, 6], t: 'Promise.then', d: 'Promise allaqachon tayyor, shuning uchun birinchi `.then` darhol **microtask navbatiga** qo‘yildi. Ikkinchi `.then` birinchisining tugashini kutadi, u hali navbatda yo‘q.', ops: [push('micro', 'm1', 'then A')] },
    { line: 9, t: 'queueMicrotask', d: '`queueMicrotask` ham funksiyani o‘sha navbatning oxiriga qo‘yadi.', ops: [push('micro', 'm2', 'microtask 5')] },
    { line: [11, 15], t: 'load() chaqirildi', d: '`load()` chaqirildi. `async` funksiya ham **oddiy funksiya kabi** boshlanadi: birinchi `await` gacha bo‘lgan qismi darhol bajariladi.', ops: [push('stack', 'load', 'load()'), log('6 load start')] },
    { line: 13, t: 'await', d: '`await` da funksiya to‘xtaydi. Qolgan qismi microtask navbatiga qo‘yiladi, dastur esa `load()` dan keyingi qatorga o‘tadi.', ops: [push('micro', 'm3', 'load davomi'), pop('stack')], ask: { q: 'Hozir navbatda uchta microtask bor. Keyingi chiqadigan qator qaysi?', o: ['3 then A', '8 end', '2 timeout'], a: 1, w: 'Fayl hali tugamadi: `8 end` qatori qoldi. Navbatlar faqat yozilgan kod oxirigacha bajarilgandan **keyin** ochiladi.' } },
    { line: 18, t: 'Skript oxiri', d: 'Faylning oxirgi qatori bajarildi. Endi stack bo‘shadi.', ops: [log('8 end'), pop('stack')] },
    { t: 'Stack bo‘sh → microtask’lar', d: 'Navbat microtask’larga keldi. Ular **birma-bir, hammasi** bajariladi. `setTimeout` funksiyasi tayyor bo‘lsa ham kutib turibdi.', ops: [move('t1', 'task'), move('m1', 'stack'), log('3 then A'), pop('stack')] },
    { line: 7, t: 'Yangi microtask qo‘shildi', d: 'Birinchi `.then` tugadi, endi ikkinchisi navbat **oxiriga** qo‘shildi. Yo‘lda qo‘shilgan microtask’lar ham shu safar bajariladi.', ops: [push('micro', 'm4', 'then B'), move('m2', 'stack'), log('5 microtask'), pop('stack')] },
    { line: 14, t: 'await dan keyingi qism', d: '`load` funksiyasi `await` da to‘xtagan joyidan davom etdi.', ops: [move('m3', 'stack'), log('7 load end'), pop('stack')] },
    { line: 7, t: 'Oxirgi microtask', d: 'Oxirgi microtask bajarildi, navbat bo‘shadi. Faqat endi event loop bitta task oladi.', ops: [move('m4', 'stack'), log('4 then B'), pop('stack')] },
    { line: 3, t: 'Endi task', d: '`setTimeout` ichidagi funksiya eng oxirida ishladi. Brauzer kerak bo‘lsa shu orada ekranni ham yangilaydi.', ops: [move('t1', 'stack'), log('2 timeout'), pop('stack')] },
  ],
  end: { t: 'Avval oddiy kod, keyin microtask’lar, keyin bitta task', d: 'Chiqqan tartib: `1, 6, 8, 3, 5, 7, 4, 2`. Vue’dagi `nextTick` ham microtask: u hamma o‘zgarishlardan keyin, lekin `setTimeout` dan oldin ishlaydi.' },
}
