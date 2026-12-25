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
  intro: 'Express dasturi — navbat bilan turgan funksiyalar. Har biri **middleware** deyiladi va bitta ish qiladi: biri ma’lumotni o‘qiydi, biri kim yuborganini tekshiradi.\nHar funksiya ikki ishdan birini qilishi shart: javob qaytarish yoki `next()` chaqirib, navbatni keyingisiga berish.',
  facts: [['Tartib', '`app.use` yozilgan tartibda'], ['next()', 'keyingisi'], ['next(err)', 'to‘g‘ri xato middleware’iga']],
  watch: ['`next()` chaqirilmasa nima bo‘ladi?', 'Xato bo‘lsa, u qaysi funksiyaga boradi?', 'Kirishni tekshiradigan funksiya oxirida tursa-chi?'],
  nodes: N, seq: ['c', 'id', 'js', 'au', 'rt', 'db', 'er'],
  kinds: { req: ['so‘rov / next()', 'amber'], res: ['Javob', 'green'], err: ['Xato', 'coral'], sql: ['SQL', 'violet'] },
  variants: [
    {
      id: 'ok', label: 'Hammasi joyida',
      steps: [
        { t: 'Birinchi halqa', d: 'Birinchi funksiya so‘rovga raqam berdi. Keyin jurnaldan shu so‘rovni raqami bo‘yicha topasiz. So‘ng `next()` — navbat keyingisiga.', m: [{ f: 'c', t: 'id', k: 'req', l: 'POST /api/tasks', p: [['POST /api/tasks', ''], ['Authorization: Bearer eyJ…', 'requireAuth o‘qiydi'], ['{"title":"Hisobot"}', 'express.json() o‘qiydi']], set: { id: { 'req.id': 'r-81' } } }] },
        { t: 'Tana o‘qildi', d: '`express.json()` kelgan ma’lumotni o‘qib, obyektga aylantirdi va `req.body` ga qo‘ydi. Bu funksiya bo‘lmasa, `req.body` — `undefined`.', m: [{ f: 'id', t: 'js', k: 'req', l: 'next()', set: { js: { 'req.body': '{ title }' } } }] },
        { t: 'Kim so‘rayapti?', d: '`requireAuth` tokenni tekshirdi va kim ekanini `req.user` ga yozdi. Funksiyalar bir-biriga ma’lumotni shu `req` orqali beradi.', m: [{ f: 'js', t: 'au', k: 'req', l: 'next()', set: { au: { 'req.user': 'u_7' } } }] },
        { t: 'Route va baza', d: 'Navbat sizning funksiyangizga (**handler**) keldi. Unda ma’lumot ham, foydalanuvchi ham tayyor, faqat bazaga yozish qoldi.', m: [{ f: 'au', t: 'rt', k: 'req', l: 'next()' }, { f: 'rt', t: 'db', k: 'sql', l: 'INSERT' }, { f: 'db', t: 'rt', k: 'sql', l: 't_42' }] },
        { t: 'Javob to‘g‘ri klientga', d: '`res.status(201).json(task)` — javob to‘g‘ridan-to‘g‘ri foydalanuvchiga ketdi, oldingi funksiyalarga qaytmaydi.', m: [{ f: 'rt', t: 'c', k: 'res', l: '201 Created' }] },
      ],
      end: { t: 'Zanjirning har halqasi — bitta ish', d: 'Hamma manzilga kerak yangi ish paydo bo‘lsa (masalan, til), yangi middleware qo‘shasiz. Tayyor funksiyalaringizga tegmaysiz.' },
    },
    {
      id: 'hang', label: 'next() unutildi', bad: true,
      steps: [
        { t: 'Yangi middleware', d: 'Kimdir tilni aniqlaydigan middleware yozdi: `(req, res, next) => { req.lang = \'uz\' }`. Unda `next()` yo‘q.', m: [{ f: 'c', t: 'id', k: 'req', l: 'GET /api/tasks', set: { id: { 'req.lang': 'uz' } } }] },
        { t: 'Sukunat', d: 'Xato ham, javob ham yo‘q. Funksiya tugadi, lekin navbat hech kimga o‘tmadi.', mark: { id: 'bad' }, hl: ['id'], m: [], ask: { q: 'Klient nimani ko‘radi?', o: ['500 Internal Server Error', '404 Not Found', 'Sahifa aylanaveradi, oxiri timeout'], a: 2, w: 'Express buni xato deb bilmaydi: balki siz birozdan keyin javob berarsiz. Ulanish ochiq turaveradi.' } },
        { t: 'Ulanishlar yig‘iladi', d: 'Har osilib qolgan so‘rov xotirani band qiladi. Oldindagi proxy 60 soniya kutib, foydalanuvchiga `504` qaytaradi.', mark: { id: 'bad' }, m: [{ f: 'id', t: 'c', k: 'err', l: '504 (nginx)' }] },
      ],
      end: { t: 'Javob yoki next() — har yo‘lda', d: 'Funksiyaning **har yo‘lida** — `if` ning ikkala tomonida, `catch` da ham — yo javob, yo `next()` bo‘lsin.' },
    },
    {
      id: '401', label: 'Token yo‘q', bad: true,
      steps: [
        { t: 'Tokensiz so‘rov', d: 'Token yuborilmagan so‘rov keldi. Raqam berildi, ma’lumot o‘qildi.', m: [{ f: 'c', t: 'id', k: 'req', l: 'POST (tokensiz)' }, { f: 'id', t: 'js', k: 'req', l: 'next()' }, { f: 'js', t: 'au', k: 'req', l: 'next()' }] },
        { t: 'Zanjir uzildi', d: '`requireAuth` 401 javobini **o‘zi** yubordi va `next()` ni chaqirmadi. Keyingi funksiyalar umuman ishlamadi.', mark: { au: 'bad' }, m: [{ f: 'au', t: 'c', k: 'res', l: '401', p: [['HTTP/1.1 401 Unauthorized', ''], ['WWW-Authenticate: Bearer', 'nima kerakligi'], ['{"title":"Login kerak","status":401}', '']] }], ask: { q: 'Kodda `res.status(401).json(…)` dan keyin `return` unutilsa?', o: ['Hech narsa bo‘lmaydi', '`next()` ham ishlaydi: route bajariladi va ikkinchi javob xato beradi'], a: 1, w: '“Cannot set headers after they are sent” xatosining eng ko‘p sababi shu. Eng yomoni — ish **ruxsatsiz bajarilib bo‘lgan**.' } },
      ],
      end: { t: 'Erta qaytish — himoya', d: 'Tekshiruv qancha oldin tursa, bekorga qilinadigan ish shuncha kam.' },
    },
    {
      id: 'err', label: 'Handler’da xato', bad: true,
      steps: [
        { t: 'Baza uzildi', d: 'So‘rov funksiyangizgacha yetdi, lekin baza javob bermadi va `await repo.insert()` xato tashladi.', mark: { db: 'bad' }, m: [{ f: 'c', t: 'id', k: 'req', l: 'POST' }, { f: 'id', t: 'js', k: 'req', l: 'next()' }, { f: 'js', t: 'au', k: 'req', l: 'next()' }, { f: 'au', t: 'rt', k: 'req', l: 'next()' }, { f: 'rt', t: 'db', k: 'sql', l: 'INSERT' }, { f: 'db', t: 'rt', k: 'err', l: 'ECONNREFUSED' }] },
        { t: 'Express 5 o‘zi ushladi', d: 'Express 5 bu xatoni o‘zi ushladi va xatolar uchun yozilgan maxsus funksiyaga berdi. Eski Express 4 da esa so‘rov **osilib qolardi**.', m: [{ f: 'rt', t: 'er', k: 'err', l: 'next(err)' }] },
        { t: 'Bitta joyda javob', d: 'Foydalanuvchiga umumiy gap ketdi, jurnalga — to‘liq tafsilot. Ikkalasida bir xil raqam bor: foydalanuvchi “r-81” desa, jurnaldan topasiz.', m: [{ f: 'er', t: 'c', k: 'res', l: '500', p: [['{"title":"Ichki xato","status":500,"requestId":"r-81"}', 'stack trace yo‘q']] }], ask: { q: 'Xato middleware’ini 3 ta parametr bilan yozsangiz: `(err, req, res) => …`?', o: ['Ishlayveradi', 'Express uni oddiy middleware deb hisoblaydi va xatoda chaqirmaydi'], a: 1, w: 'Express xato funksiyasini **parametrlar sonidan** taniydi. Muharrir “`next` ishlatilmagan” desa ham, to‘rttasini qoldiring.' } },
      ],
      end: { t: 'Xato — alohida yo‘l', d: 'Xato bo‘lsa, oddiy funksiyalar o‘tkazib yuboriladi va to‘rt parametrli funksiyaga boriladi. U ro‘yxatning **oxirida** turadi.' },
    },
    {
      id: 'order', label: 'Noto‘g‘ri tartib', bad: true,
      steps: [
        { t: 'Ikki qator almashib qoldi', d: '`app.use(\'/api\', router)` tekshiruvdan **oldin** yozib qo‘yilgan. Kod toza ko‘rinadi, testlar ham o‘tadi: ularning hammasi token bilan yozilgan.', m: [{ f: 'c', t: 'id', k: 'req', l: 'GET /api/tasks (tokensiz)' }, { f: 'id', t: 'js', k: 'req', l: 'next()' }] },
        { t: 'Auth chetlab o‘tildi', d: 'So‘rov birinchi bo‘lib manzillarga yetdi va javob oldi. Tekshiruvga navbat kelmadi — himoyalangan ma’lumot hammaga ochiq.', mark: { au: 'bad' }, m: [{ f: 'js', t: 'rt', k: 'req', l: 'next()' }, { f: 'rt', t: 'db', k: 'sql', l: 'SELECT *' }, { f: 'db', t: 'rt', k: 'sql', l: 'hamma vazifalar' }, { f: 'rt', t: 'c', k: 'err', l: '200 — ochiq!' }] },
      ],
      end: { t: 'Tartib = xavfsizlik', d: 'Har himoyalangan manzil uchun bitta test yozing: **tokensiz** so‘rov 401 qaytarsin.' },
    },
  ],
}
