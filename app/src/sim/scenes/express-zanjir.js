// Express 5: middleware zanjiri va xato yo‘li
const N = {
  c: { label: 'Klient', sub: 'brauzer', icon: 'browser', x: 6, y: 30, mx: 16, my: 8, c: 'blue' },
  id: { label: 'requestId', sub: 'log, helmet', icon: 'file', x: 23, y: 30, mx: 72, my: 8 },
  js: { label: 'express.json()', sub: 'tana → req.body', icon: 'braces', x: 41, y: 30, mx: 72, my: 34, c: 'cyan' },
  au: { label: 'requireAuth', sub: 'req.user', icon: 'shield', x: 59, y: 30, mx: 24, my: 34, c: 'coral' },
  rt: { label: 'Route', sub: 'async handler', icon: 'code', x: 77, y: 30, mx: 24, my: 62, c: 'teal' },
  db: { label: 'Baza', sub: 'PostgreSQL', icon: 'database', x: 94, y: 30, mx: 72, my: 62 },
  er: { label: 'errorHandler', sub: '(err, req, res, next)', icon: 'bug', x: 50, y: 82, mx: 48, my: 88, c: 'amber' },
}
export default {
  title: 'Express: so‘rov middleware’lar zanjiridan o‘tadi',
  intro: 'Express ilovasi — funksiyalar ro‘yxati. Har biri ikki ishdan birini qiladi: javob beradi yoki `next()` bilan navbatni keyingisiga uzatadi. Uchinchi yo‘l yo‘q.',
  facts: [['Tartib', '`app.use` yozilgan tartibda'], ['next()', 'keyingisi'], ['next(err)', 'to‘g‘ri xato middleware’iga']],
  watch: ['`next()` chaqirilmasa nima bo‘ladi?', 'Xato qaysi funksiyaga tushadi?', 'Auth route’dan keyin ulansa-chi?'],
  nodes: N, seq: ['c', 'id', 'js', 'au', 'rt', 'db', 'er'],
  kinds: { req: ['so‘rov / next()', 'amber'], res: ['Javob', 'green'], err: ['Xato', 'coral'], sql: ['SQL', 'violet'] },
  variants: [
    {
      id: 'ok', label: 'Hammasi joyida',
      steps: [
        { t: 'Birinchi halqa', d: 'So‘rovga raqam beriladi — keyin logda butun yo‘lini shu raqam bo‘yicha topasiz. So‘ng `next()`.', m: [{ f: 'c', t: 'id', k: 'req', l: 'POST /api/tasks', p: [['POST /api/tasks', ''], ['Authorization: Bearer eyJ…', 'requireAuth o‘qiydi'], ['{"title":"Hisobot"}', 'express.json() o‘qiydi']], set: { id: { 'req.id': 'r-81' } } }] },
        { t: 'Tana o‘qildi', d: 'Tana tarmoqdan bo‘lak-bo‘lak keladi. `express.json()` uni yig‘ib, obyektga aylantiradi. Busiz `req.body` — `undefined`.', m: [{ f: 'id', t: 'js', k: 'req', l: 'next()', set: { js: { 'req.body': '{ title }' } } }] },
        { t: 'Kim so‘rayapti?', d: 'Token to‘g‘ri: `req.user` to‘ldirildi. Middleware’lar bir-biriga ma’lumotni aynan `req` obyekti orqali uzatadi.', m: [{ f: 'js', t: 'au', k: 'req', l: 'next()', set: { au: { 'req.user': 'u_7' } } }] },
        { t: 'Route va baza', d: 'Handler’da tayyor `req.body` va `req.user` bor — u faqat o‘z ishini qiladi.', m: [{ f: 'au', t: 'rt', k: 'req', l: 'next()' }, { f: 'rt', t: 'db', k: 'sql', l: 'INSERT' }, { f: 'db', t: 'rt', k: 'sql', l: 't_42' }] },
        { t: 'Javob to‘g‘ri klientga', d: '`res.status(201).json(task)` — zanjir shu yerda tugaydi. Javob middleware’lardan **orqaga qaytib o‘tmaydi** (Nest interceptor’dan farqi shu).', m: [{ f: 'rt', t: 'c', k: 'res', l: '201 Created' }] },
      ],
      end: { t: 'Zanjirning har halqasi — bitta ish', d: 'Yangi umumiy vazifa (limit, til, tenant) — yangi middleware. Handler’larga tegilmaydi.' },
    },
    {
      id: 'hang', label: 'next() unutildi', bad: true,
      steps: [
        { t: 'Yangi middleware', d: 'Kimdir til aniqlaydigan middleware yozdi: `(req, res, next) => { req.lang = \'uz\' }`. Bitta narsa yetishmaydi.', m: [{ f: 'c', t: 'id', k: 'req', l: 'GET /api/tasks', set: { id: { 'req.lang': 'uz' } } }] },
        { t: 'Sukunat', d: 'Xato yo‘q, log yo‘q, javob ham yo‘q. Funksiya tugadi, lekin navbat hech kimga uzatilmadi.', mark: { id: 'bad' }, hl: ['id'], m: [], ask: { q: 'Klient nimani ko‘radi?', o: ['500 Internal Server Error', '404 Not Found', 'Sahifa aylanaveradi, oxiri timeout'], a: 2, w: 'Express bu yerda xato borligini bilmaydi: balki siz hozir javob yubormoqchisiz. Ulanish esa ochiq turaveradi.' } },
        { t: 'Ulanishlar yig‘iladi', d: 'Har so‘rov xotira va soket band qiladi. Oldindagi nginx 60 soniyadan keyin `504` qaytaradi.', mark: { id: 'bad' }, m: [{ f: 'id', t: 'c', k: 'err', l: '504 (nginx)' }] },
      ],
      end: { t: 'Javob yoki next() — har yo‘lda', d: '`if` ning ikkala tomonini va `catch` ni ham tekshiring. Test: har middleware uchun “next chaqirildimi yoki javob ketdimi”.' },
    },
    {
      id: '401', label: 'Token yo‘q', bad: true,
      steps: [
        { t: 'Tokensiz so‘rov', d: 'Raqam berildi, tana o‘qildi.', m: [{ f: 'c', t: 'id', k: 'req', l: 'POST (tokensiz)' }, { f: 'id', t: 'js', k: 'req', l: 'next()' }, { f: 'js', t: 'au', k: 'req', l: 'next()' }] },
        { t: 'Zanjir uzildi', d: '`requireAuth` javobni **o‘zi** yubordi va `next()` ni chaqirmadi. Route ham, baza ham ishlamadi.', mark: { au: 'bad' }, m: [{ f: 'au', t: 'c', k: 'res', l: '401', p: [['HTTP/1.1 401 Unauthorized', ''], ['WWW-Authenticate: Bearer', 'nima kerakligi'], ['{"title":"Login kerak","status":401}', '']] }], ask: { q: 'Kodda `res.status(401).json(…)` dan keyin `return` unutilsa?', o: ['Hech narsa bo‘lmaydi', '`next()` ham ishlaydi: route bajariladi va ikkinchi javob xato beradi'], a: 1, w: '“Cannot set headers after they are sent” — shu xatoning eng ko‘p uchraydigan sababi. Eng yomoni: ish **ruxsatsiz bajarilib bo‘lgan** bo‘ladi.' } },
      ],
      end: { t: 'Erta qaytish — himoya', d: 'Tekshiruv qancha oldin tursa, shuncha kam ish behuda ketadi.' },
    },
    {
      id: 'err', label: 'Handler’da xato', bad: true,
      steps: [
        { t: 'Baza uzildi', d: 'So‘rov route’gacha yetib keldi, lekin baza javob bermadi: `await repo.insert()` xato tashladi.', mark: { db: 'bad' }, m: [{ f: 'c', t: 'id', k: 'req', l: 'POST' }, { f: 'id', t: 'js', k: 'req', l: 'next()' }, { f: 'js', t: 'au', k: 'req', l: 'next()' }, { f: 'au', t: 'rt', k: 'req', l: 'next()' }, { f: 'rt', t: 'db', k: 'sql', l: 'INSERT' }, { f: 'db', t: 'rt', k: 'err', l: 'ECONNREFUSED' }] },
        { t: 'Express 5 o‘zi ushladi', d: '`async` handler rad etilgan Promise qaytardi. Express 5 uni avtomatik `next(err)` ga aylantiradi. Express 4 da shu so‘rov **osilib qolardi**.', m: [{ f: 'rt', t: 'er', k: 'err', l: 'next(err)' }] },
        { t: 'Bitta joyda javob', d: 'Klientga umumiy xabar, logga — to‘liq tafsilot. Raqam ikkalasini bog‘laydi: foydalanuvchi `r-81` ni aytsa, siz logdan topasiz.', m: [{ f: 'er', t: 'c', k: 'res', l: '500', p: [['{"title":"Ichki xato","status":500,"requestId":"r-81"}', 'stack trace yo‘q']] }], ask: { q: 'Xato middleware’ini 3 ta parametr bilan yozsangiz: `(err, req, res) => …`?', o: ['Ishlayveradi', 'Express uni oddiy middleware deb hisoblaydi va xatoda chaqirmaydi'], a: 1, w: 'Express farqni **parametrlar soni**dan biladi. Linter “ishlatilmagan next” desa ham, to‘rttasini qoldiring.' } },
      ],
      end: { t: 'Xato — alohida yo‘l', d: '`next(err)` oddiy halqalarni o‘tkazib yuboradi va to‘rt parametrlisiga tushadi. Shuning uchun u ro‘yxatning **oxirida** turadi.' },
    },
    {
      id: 'order', label: 'Noto‘g‘ri tartib', bad: true,
      steps: [
        { t: 'Ikki qator almashib qoldi', d: '`app.use(\'/api\', router)` auth’dan **oldin** yozilgan. Kod “toza” ko‘rinadi, testlar ham o‘tadi — chunki hamma test token bilan yozilgan.', m: [{ f: 'c', t: 'id', k: 'req', l: 'GET /api/tasks (tokensiz)' }, { f: 'id', t: 'js', k: 'req', l: 'next()' }] },
        { t: 'Auth chetlab o‘tildi', d: 'So‘rov router’ga birinchi keldi va u javob berdi. `requireAuth` navbati kelmadi ham.', mark: { au: 'bad' }, m: [{ f: 'js', t: 'rt', k: 'req', l: 'next()' }, { f: 'rt', t: 'db', k: 'sql', l: 'SELECT *' }, { f: 'db', t: 'rt', k: 'sql', l: 'hamma vazifalar' }, { f: 'rt', t: 'c', k: 'err', l: '200 — ochiq!' }] },
      ],
      end: { t: 'Tartib = xavfsizlik', d: 'Himoyalangan har yo‘l uchun bitta test yozing: **tokensiz** so‘rov 401 qaytarsin. Shu test bunday xatoni birinchi daqiqada ushlaydi.' },
    },
  ],
}
