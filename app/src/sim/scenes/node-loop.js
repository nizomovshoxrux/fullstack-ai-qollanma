import { push, pop, move, log, set } from '../trace.js'
const panels = [
  { id: 'stack', label: 'Call stack', hint: 'bitta oqim', type: 'stack', c: 'blue' },
  { id: 'pool', label: 'Thread pool / OS', hint: 'libuv, 4 oqim', c: 'amber' },
  { id: 'tick', label: 'nextTick navbati', c: 'coral' },
  { id: 'micro', label: 'Promise navbati', c: 'violet' },
  { id: 'poll', label: 'poll: I/O callback', c: 'teal' },
  { id: 'later', label: 'check va timers', hint: 'setImmediate, setTimeout', c: 'cyan' },
]
export default {
  kind: 'trace', title: 'Node.js ishlarni qanday navbat bilan bajaradi',
  variants: [
    {
      id: 'order', label: 'Tartib', file: 'tartib.mjs', panels,
      intro: 'Node.js bir vaqtda bitta ish bajaradi, qolganlari navbatda turadi. Navbatlarni aylanib, tayyorini bajaradigan mexanizm — **event loop**.\nNavbat bir nechta: `nextTick`, Promise, taymerlar, fayl va tarmoq, `setImmediate`. Bu misolda ularning qaysi biri birinchi ishlashini ko‘ramiz.',
      code: `import { readFile } from 'node:fs'

readFile('./tasks.json', () => {
  console.log('fayl o‘qildi')
  setTimeout(() => console.log('fs → timeout'), 0)
  setImmediate(() => console.log('fs → immediate'))
  process.nextTick(() => console.log('fs → nextTick'))
})

process.nextTick(() => console.log('nextTick'))
Promise.resolve().then(() => console.log('promise'))
console.log('sinxron')`,
      steps: [
        { line: 3, t: 'Fayl o‘qish — boshqa oqimda', d: '`readFile` faylni o‘zi o‘qimaydi, ishni **thread pool** ga — orqa fondagi 4 ta ishchidan biriga beradi. Kodingiz kutmasdan keyingi qatorga o‘tadi.', ops: [push('stack', 'main', 'modul (main)'), push('pool', 'f', 'fayl o‘qish')] },
        { line: 10, t: 'nextTick navbatga', d: '`process.nextTick` funksiyani eng birinchi navbatga qo‘ydi: hozirgi ish tugashi bilan bajariladi.', ops: [push('tick', 'n1', 'nextTick')] },
        { line: 11, t: 'Promise navbatga', d: '`Promise.then` ham o‘z navbatiga qo‘yildi.', ops: [push('micro', 'p1', 'promise')] },
        { line: 12, t: 'Sinxron qism tugadi', d: 'Fayldagi kod tugadi, endi navbatlar bajariladi. Bu fayl `import` ishlatadi (ESM), shuning uchun Promise navbati birinchi ishladi. `require` ishlatadigan faylda birinchi bo‘lib `nextTick` chiqardi.', ops: [log('sinxron'), pop('stack'), move('p1', 'stack'), log('promise'), pop('stack'), move('n1', 'stack'), log('nextTick'), pop('stack')], ask: { q: 'Fayl hali o‘qilmadi. Endi event loop nima qiladi?', o: ['Dastur tugaydi', 'poll fazasida I/O ni kutadi', 'Sinxron kodni qaytadan boshlaydi'], a: 1, w: 'Kutilayotgan ish bor ekan, dastur tugamaydi. Lekin protsessorni band qilmaydi: xabar kelguncha “uxlaydi”.' } },
        { line: 4, t: 'poll: fayl keldi', d: 'Fayl o‘qib bo‘lindi va funksiyangiz (callback) ishga tushdi.', ops: [move('f', 'poll'), move('f', 'stack'), log('fayl o‘qildi')] },
        { line: [5, 7], t: 'Callback ichida uchta “keyinroq”', d: 'Uning ichida uchta ish keyinga qoldirildi: `setTimeout` — taymerlar navbatiga, `setImmediate` — alohida navbatga, `nextTick` — eng birinchi navbatga.', ops: [push('later', 't2', 'timer: timeout'), push('later', 'i2', 'check: immediate'), push('tick', 'n2', 'fs → nextTick')] },
        { line: 7, t: 'Avval nextTick', d: 'Callback tugadi va darhol `nextTick` bajarildi.', ops: [pop('stack'), move('n2', 'stack'), log('fs → nextTick'), pop('stack')] },
        { line: 6, t: 'Check fazasi', d: 'Fayl va tarmoq navbatidan keyin `setImmediate` navbati turadi. Shuning uchun bunday joyda u doim `setTimeout(…, 0)` dan oldin ishlaydi.', ops: [move('i2', 'stack'), log('fs → immediate'), pop('stack')] },
        { line: 5, t: 'Yangi aylanish: timers', d: 'Taymerlar keyingi aylanishning boshida bajariladi.', ops: [move('t2', 'stack'), log('fs → timeout'), pop('stack')] },
      ],
      end: { t: 'Joriy ish → nextTick/promise → timers → poll → check', d: 'Kodingizni shu tartibga suyanib yozmang. Muhimi boshqa narsa: fayl va tarmoqni kutish serverni to‘xtatmaydi.' },
    },
    {
      id: 'sync', label: 'Bloklash', bad: true, file: 'server.mjs',
      panels: [
        { id: 'stack', label: 'JS oqimi', hint: 'bitta!', type: 'stack', c: 'blue' },
        { id: 'pool', label: 'Thread pool', hint: '4 oqim', c: 'amber' },
        { id: 'wait', label: 'Kutayotgan so‘rovlar', c: 'coral' },
      ],
      intro: 'Serverda ikkita manzil bor. `/report` og‘ir hisob qiladi (800 ms). `/health` esa faqat “ok” deydi: uni **load balancer** — so‘rovlarni serverlarga taqsimlaydigan dastur — server tirikligini bilish uchun chaqirib turadi. Ikkalasi bir vaqtda keldi.',
      code: `app.get('/report', (req, res) => {
  const key = pbkdf2Sync(pass, salt, 2_000_000, 64, 'sha512')
  res.send(key.toString('hex'))
})

app.get('/health', (req, res) => res.send('ok'))`,
      steps: [
        { line: 1, t: '/report keldi', d: '`/report` funksiyasi ishga tushdi.', ops: [push('stack', 'r', 'GET /report')] },
        { line: 2, t: '800 ms sinxron ish', d: 'Nomi `Sync` bilan tugaydigan funksiya **asosiy oqimning o‘zida** ishlaydi. 800 ms davomida server boshqa hech narsa qila olmaydi.', ops: [set('r', 'GET /report ▓▓▓ 800 ms')] },
        { line: 6, t: '/health kutmoqda', d: '`/health` atigi bitta “ok” qaytarishi kerak, lekin u ham navbatda. Load balancer 500 ms ichida javob olmasa, serverni o‘lik deb hisoblaydi.', ops: [push('wait', 'h', 'GET /health  ⏱ 100 ms'), push('wait', 'u', 'GET /tasks  ⏱ 300 ms')], ask: { q: 'Load balancer nima qiladi?', o: ['Kutadi', 'Serverni trafikdan chiqaradi yoki qayta ishga tushiradi'], a: 1, w: 'Bitta og‘ir so‘rov tufayli butun server “yo‘qoladi”. Xato esa `/health` da emas, `/report` da.' } },
        { line: 3, t: 'Nihoyat', d: 'Hisob tugadi, qolganlar ham javob oldi, lekin 800 ms kechikib.', ops: [pop('stack'), log('/report 800 ms'), move('h', 'stack'), pop('stack'), log('/health 710 ms  ← juda sekin', 'err'), move('u', 'stack'), pop('stack'), log('/tasks 520 ms', 'err')] },
      ],
      end: { t: 'JS oqimini bloklamang', d: '`…Sync` bilan tugaydigan funksiyalarni server ichida ishlatmang. Ularning oddiy (asinxron) turi bor. O‘zingizning og‘ir hisobingiz uchun — **Worker Threads** yoki navbat.' },
    },
    {
      id: 'pool', label: 'Asinxron yechim', file: 'server.mjs',
      panels: [
        { id: 'stack', label: 'JS oqimi', hint: 'bo‘sh qoladi', type: 'stack', c: 'blue' },
        { id: 'pool', label: 'Thread pool', hint: '4 oqim', c: 'amber' },
        { id: 'wait', label: 'Kutayotgan so‘rovlar', c: 'coral' },
      ],
      intro: 'O‘sha hisob, lekin `pbkdf2Sync` o‘rniga `pbkdf2`. Bu tur ishni orqa fondagi ishchiga beradi.',
      code: `app.get('/report', (req, res, next) => {
  pbkdf2(pass, salt, 2_000_000, 64, 'sha512', (err, key) => {
    if (err) return next(err)
    res.send(key.toString('hex'))
  })
})

app.get('/health', (req, res) => res.send('ok'))`,
      steps: [
        { line: 2, t: 'Ish boshqa oqimga berildi', d: 'Asosiy oqim 1 ms dan ham kam band bo‘ldi: ishni topshirdi va bo‘shadi.', ops: [push('stack', 'r', 'GET /report'), push('pool', 'k', 'pbkdf2: 800 ms'), pop('stack')] },
        { line: 8, t: '/health darhol javob beradi', d: '`/health` darhol javob oldi. Qolgan so‘rovlar ham odatdagidek tez.', ops: [push('stack', 'h', 'GET /health'), log('/health 1 ms', 'ok'), pop('stack'), push('stack', 'u', 'GET /tasks'), log('/tasks 12 ms', 'ok'), pop('stack')] },
        { line: 3, t: 'Hisob tugadi', d: 'Hisob tugagach, funksiyangiz natija bilan chaqirildi va javob ketdi. Shu foydalanuvchi baribir 800 ms kutdi, lekin **qolganlarga zarar yetmadi**.', ops: [move('k', 'stack'), log('/report 802 ms'), pop('stack')] },
      ],
      end: { t: 'Thread pool ham cheksiz emas', d: 'Ishchilar odatda 4 ta: bir vaqtda 5 ta shunday hisob kelsa, beshinchisi kutadi. Fayl o‘qish va DNS ham shu ishchilardan foydalanadi. Sonini `UV_THREADPOOL_SIZE` bilan oshirsa bo‘ladi, protsessor yadrolaridan ko‘pi esa foyda bermaydi.' },
    },
  ],
}
