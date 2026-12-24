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
  kind: 'trace', title: 'Node.js event loop: fazalar va thread pool',
  variants: [
    {
      id: 'order', label: 'Tartib', file: 'tartib.mjs', panels,
      intro: 'Node’da navbatlar ko‘proq: har callback’dan keyin avval `nextTick`, keyin `Promise` navbati bo‘shatiladi. Keyin libuv **fazalari** aylanadi: timers → poll (I/O) → check (`setImmediate`). Fayl callback’i ichida `setTimeout` va `setImmediate` — qaysi biri birinchi?',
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
        { line: 3, t: 'Fayl o‘qish — boshqa oqimda', d: '`readFile` ishni **thread pool** ga beradi (libuv, standart 4 oqim). JS oqimi kutmaydi, keyingi qatorga o‘tadi.', ops: [push('stack', 'main', 'modul (main)'), push('pool', 'f', 'fayl o‘qish')] },
        { line: 10, t: 'nextTick navbatga', d: '`process.nextTick` — joriy ish tugashi bilan, promise’lardan ham oldin.', ops: [push('tick', 'n1', 'nextTick')] },
        { line: 11, t: 'Promise navbatga', d: 'Promise callback’i.', ops: [push('micro', 'p1', 'promise')] },
        { line: 12, t: 'Sinxron qism tugadi', d: 'Endi navbatlar bo‘shatiladi. Bu fayl **ESM** — modulning o‘zi promise ichida bajariladi, shuning uchun promise navbati oldinroq bo‘shaydi. CommonJS (`require`) da esa birinchi `nextTick` chiqadi.', ops: [log('sinxron'), pop('stack'), move('p1', 'stack'), log('promise'), pop('stack'), move('n1', 'stack'), log('nextTick'), pop('stack')], ask: { q: 'Fayl hali o‘qilmadi. Endi event loop nima qiladi?', o: ['Dastur tugaydi', 'poll fazasida I/O ni kutadi', 'Sinxron kodni qaytadan boshlaydi'], a: 1, w: 'Kutilayotgan I/O bor ekan, Node tugamaydi: poll fazasida “uxlab” turadi, protsessor band emas.' } },
        { line: 4, t: 'poll: fayl keldi', d: 'Thread pool ishni tugatdi, callback poll fazasida bajariladi.', ops: [move('f', 'poll'), move('f', 'stack'), log('fayl o‘qildi')] },
        { line: [5, 7], t: 'Callback ichida uchta “keyinroq”', d: '`setTimeout` — timers fazasiga, `setImmediate` — check fazasiga, `nextTick` — darhol keyin.', ops: [push('later', 't2', 'timer: timeout'), push('later', 'i2', 'check: immediate'), push('tick', 'n2', 'fs → nextTick')] },
        { line: 7, t: 'Avval nextTick', d: 'Callback tugadi → darhol `nextTick` navbati.', ops: [pop('stack'), move('n2', 'stack'), log('fs → nextTick'), pop('stack')] },
        { line: 6, t: 'Check fazasi', d: 'poll’dan keyin **check** keladi: `setImmediate`. Shuning uchun I/O ichida `setImmediate` har doim `setTimeout(…, 0)` dan oldin.', ops: [move('i2', 'stack'), log('fs → immediate'), pop('stack')] },
        { line: 5, t: 'Yangi aylanish: timers', d: 'Taymerlar keyingi aylanishning boshida.', ops: [move('t2', 'stack'), log('fs → timeout'), pop('stack')] },
      ],
      end: { t: 'Joriy ish → nextTick/promise → timers → poll → check', d: 'Tartibga suyanib kod yozmang — lekin I/O nega JS’ni bloklamasligini va qaysi callback qachon ishlashini bilish xatolarni topishda juda foydali.' },
    },
    {
      id: 'sync', label: 'Bloklash', bad: true, file: 'server.mjs',
      panels: [
        { id: 'stack', label: 'JS oqimi', hint: 'bitta!', type: 'stack', c: 'blue' },
        { id: 'pool', label: 'Thread pool', hint: '4 oqim', c: 'amber' },
        { id: 'wait', label: 'Kutayotgan so‘rovlar', c: 'coral' },
      ],
      intro: 'Express server. `/report` og‘ir hisob-kitob qiladi (`pbkdf2Sync`, 800 ms). O‘sha payt `/health` ham keldi — load balancer “server tirikmi?” deb tekshiryapti.',
      code: `app.get('/report', (req, res) => {
  const key = pbkdf2Sync(pass, salt, 2_000_000, 64, 'sha512')
  res.send(key.toString('hex'))
})

app.get('/health', (req, res) => res.send('ok'))`,
      steps: [
        { line: 1, t: '/report keldi', d: 'Callback JS oqimida ishga tushdi.', ops: [push('stack', 'r', 'GET /report')] },
        { line: 2, t: '800 ms sinxron ish', d: '`…Sync` funksiya **JS oqimining o‘zida** ishlaydi. Shu vaqt ichida server boshqa hech narsa qila olmaydi.', ops: [set('r', 'GET /report ▓▓▓ 800 ms')] },
        { line: 6, t: '/health kutmoqda', d: 'Oddiy `res.send(\'ok\')` ham navbatda turibdi. Load balancer 500 ms ichida javob olmasa, serverni “o‘lik” deb hisoblaydi.', ops: [push('wait', 'h', 'GET /health  ⏱ 100 ms'), push('wait', 'u', 'GET /tasks  ⏱ 300 ms')], ask: { q: 'Load balancer nima qiladi?', o: ['Kutadi', 'Serverni trafikdan chiqaradi yoki qayta ishga tushiradi'], a: 1, w: 'Bitta og‘ir so‘rov — butun server “yo‘qoladi”. Aybdor kod `/health` da emas!' } },
        { line: 3, t: 'Nihoyat', d: 'Hisob tugadi, qolganlar ham birin-ketin javob oldi — lekin 800 ms kechikib.', ops: [pop('stack'), log('/report 800 ms'), move('h', 'stack'), pop('stack'), log('/health 710 ms  ← juda sekin', 'err'), move('u', 'stack'), pop('stack'), log('/tasks 520 ms', 'err')] },
      ],
      end: { t: 'JS oqimini bloklamang', d: 'CPU ishi: `…Sync` o‘rniga asinxron variant (thread pool), og‘ir hisob uchun — **Worker Threads** yoki navbatdagi worker.' },
    },
    {
      id: 'pool', label: 'Asinxron yechim', file: 'server.mjs',
      panels: [
        { id: 'stack', label: 'JS oqimi', hint: 'bo‘sh qoladi', type: 'stack', c: 'blue' },
        { id: 'pool', label: 'Thread pool', hint: '4 oqim', c: 'amber' },
        { id: 'wait', label: 'Kutayotgan so‘rovlar', c: 'coral' },
      ],
      intro: 'Xuddi o‘sha hisob, lekin asinxron `pbkdf2` — ish libuv thread pool’ida bajariladi.',
      code: `app.get('/report', (req, res, next) => {
  pbkdf2(pass, salt, 2_000_000, 64, 'sha512', (err, key) => {
    if (err) return next(err)
    res.send(key.toString('hex'))
  })
})

app.get('/health', (req, res) => res.send('ok'))`,
      steps: [
        { line: 2, t: 'Ish boshqa oqimga berildi', d: 'JS oqimi 1 ms dan kam band bo‘ldi — hisob thread pool’da.', ops: [push('stack', 'r', 'GET /report'), push('pool', 'k', 'pbkdf2: 800 ms'), pop('stack')] },
        { line: 8, t: '/health darhol javob beradi', d: 'JS oqimi bo‘sh — hamma so‘rovlar odatdagidek tez.', ops: [push('stack', 'h', 'GET /health'), log('/health 1 ms', 'ok'), pop('stack'), push('stack', 'u', 'GET /tasks'), log('/tasks 12 ms', 'ok'), pop('stack')] },
        { line: 3, t: 'Hisob tugadi', d: 'Callback JS oqimiga qaytdi va javob yuborildi. Foydalanuvchi baribir 800 ms kutdi, lekin **qolganlarga zarar yetmadi**.', ops: [move('k', 'stack'), log('/report 802 ms'), pop('stack')] },
      ],
      end: { t: 'Thread pool ham cheksiz emas', d: 'Standart 4 oqim: 5 ta bir vaqtdagi `pbkdf2` — beshinchisi kutadi (`UV_THREADPOOL_SIZE` bilan oshirsa bo‘ladi, lekin protsessor yadrolaridan ortiq — foyda yo‘q). Fayl o‘qish va DNS ham shu 4 oqimni ishlatadi!' },
    },
  ],
}
