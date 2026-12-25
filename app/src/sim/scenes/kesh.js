// Cache-aside, invalidatsiya va stampede
export default {
  title: 'Kesh: tez javob va eskirgan ma’lumot orasida',
  intro: 'Loyihalar ro‘yxati soniyada yuzlab marta so‘raladi, lekin kuniga bir necha marta o‘zgaradi. Har safar bazaga borish shart emas: natijani **Redis**ga — juda tez xotiraga — yozib qo‘yamiz va keyingi safar shundan olamiz. Bu nusxa **kesh** deyiladi. Qiyin joyi bitta: ma’lumot o‘zgarsa, eski nusxani o‘chirishni unutmaslik.',
  facts: [['Redis', '≈ 0.5 ms'], ['PostgreSQL so‘rovi', '≈ 40 ms'], ['TTL', '60 s + tasodifiy']],
  watch: ['Ikkinchi so‘rov necha millisekund ketdi?', 'Ma’lumot o‘zgarganda kesh nega yangilanmaydi, balki o‘chiriladi?', 'Kesh muddati tugagan soniyada nima bo‘ladi?'],
  nodes: {
    u: { label: 'Foydalanuvchilar', sub: 'brauzerlar', icon: 'user', x: 12, y: 44, mx: 17, my: 42, c: 'blue' },
    api: { label: 'API', sub: 'NestJS', icon: 'server', x: 45, y: 44, mx: 52, my: 42, c: 'teal' },
    r: { label: 'Redis', sub: 'kesh', icon: 'zap', x: 82, y: 18, mx: 82, my: 16, c: 'coral' },
    db: { label: 'PostgreSQL', sub: 'asl ma’lumot', icon: 'database', x: 84, y: 74, mx: 82, my: 76, c: 'amber' },
  },
  kinds: { req: ['So‘rov', 'amber'], res: ['Javob', 'green'], c: ['Kesh', 'coral'], db: ['Baza', 'violet'], bad: ['Muammo', 'coral'] },
  variants: [
    {
      id: 'hit', label: 'Miss → hit',
      steps: [
        { t: 'Birinchi so‘rov: miss', d: 'Keshda hali yo‘q (**miss**). Bazaga boramiz, 40 ms. Natijani 60 soniyaga Redis’ga yozib qo‘yamiz va qaytaramiz.', m: [{ f: 'u', t: 'api', k: 'req', l: 'GET /projects', at: '0 ms' }, { f: 'api', t: 'r', k: 'c', l: 'GET projects:7', at: '1 ms' }, { f: 'r', t: 'api', k: 'c', l: '(nil)', at: '1.5 ms' }, { f: 'api', t: 'db', k: 'db', l: 'SELECT', at: '2 ms' }, { f: 'db', t: 'api', k: 'db', l: '18 qator', at: '42 ms' }, { f: 'api', t: 'r', k: 'c', l: 'SET … EX 63', at: '42 ms', set: { r: { 'projects:7': '18 loyiha · 63 s' } } }, { f: 'api', t: 'u', k: 'res', l: '200', at: '43 ms' }] },
        { t: 'Keyingi so‘rovlar: hit', d: 'Endi keshda bor (**hit**): javob 1 ms da, baza umuman bezovta bo‘lmaydi. 1000 ta so‘rovdan 999 tasi shunday o‘tadi.', m: [{ f: 'u', t: 'api', k: 'req', l: 'GET /projects', at: '0 ms' }, { f: 'api', t: 'r', k: 'c', l: 'GET', at: '0.4 ms' }, { f: 'r', t: 'api', k: 'c', l: '18 loyiha', at: '0.8 ms' }, { f: 'api', t: 'u', k: 'res', l: '200', at: '1 ms' }], kv: [['Baza so‘rovi', 'Bazaga borish = daqiqada bir marta'], ['Javob', 'Javob = 43 ms → 1 ms']] },
      ],
      end: { t: 'Cache-aside: 6 qatorlik kod, 40 baravar tezlik', d: 'Muddat (**TTL**) — ehtiyot chorasi: biror xato bo‘lsa ham eski nusxa uzoq turmaydi. Kalitga tashkilot raqamini (`org:7`) qo‘shing, aks holda birining ma’lumoti boshqasiga chiqib ketadi.' },
    },
    {
      id: 'inv', label: 'O‘zgarish',
      steps: [
        { t: 'Loyiha nomi o‘zgardi', d: 'Loyiha nomi o‘zgardi. Avval **bazaga** yozamiz, keyin keshni o‘chiramiz. Teskari qilsangiz, orada kimdir eskisini qayta keshlab qo‘yadi.', set: { r: { 'projects:7': '18 loyiha (eski)' } }, m: [{ f: 'u', t: 'api', k: 'req', l: 'PATCH /projects/3' }, { f: 'api', t: 'db', k: 'db', l: 'UPDATE; COMMIT' }] },
        { t: 'Kesh o‘chiriladi', d: 'Keshga yangisini yozmaymiz, shunchaki **o‘chiramiz**: keyingi so‘rov o‘zi bazadan olib, yozib qo‘yadi. Ikki o‘zgarish bir vaqtda bo‘lsa ham, eskisi qolib ketmaydi.', m: [{ f: 'api', t: 'r', k: 'c', l: 'DEL projects:7', set: { r: { 'projects:7': null } } }, { f: 'api', t: 'u', k: 'res', l: '200' }] },
        { t: 'Baribir kichik oyna bor', d: 'Bazaga yozish va keshni o‘chirish orasida bir necha millisekund bor. Shu paytda kelgan so‘rov eskisini oladi. Shuning uchun **muddat ham shart**: eng yomon holatda 60 soniyadan keyin yangilanadi.', hl: ['api', 'r', 'db'] },
      ],
      end: { t: 'Keshda ikki savol', d: 'O‘zingizga ikki savol bering: ma’lumot qancha eskirsa ham bo‘ladi? uni kim o‘chiradi? Pul qoldig‘i va ruxsatlar odatda keshlanmaydi.' },
    },
    {
      id: 'stampede', label: 'Stampede', bad: true,
      steps: [
        { t: 'Kalit eskirdi', d: 'Juda mashhur sahifa soniyada 500 marta so‘raladi. Aynan hozir keshning muddati tugadi.', set: { r: { trending: 'eskirdi ✗' } }, hl: ['r'] },
        { t: '500 so‘rov bazaga', d: '500 ta so‘rovning hammasi keshda topmadi va bir vaqtda bazaga bordi. Baza uddalay olmadi, boshqa sahifalar ham to‘xtadi. Bu **stampede** deyiladi.', mark: { db: 'bad' }, m: [{ f: 'u', t: 'api', k: 'req', l: '×500 GET' }, { f: 'api', t: 'r', k: 'c', l: '×500 miss' }, { f: 'api', t: 'db', k: 'bad', l: '×500 SELECT', set: { db: { ulanish: '100/100 to‘ldi' } } }, { f: 'db', t: 'api', k: 'bad', l: 'timeout' }, { f: 'api', t: 'u', k: 'bad', l: '503' }] },
        { t: 'Yechim: bittasi hisoblaydi', d: 'Yechim: birinchi so‘rov hisoblaydi, qolganlari uni **kutadi** yoki eskisini oladi. Muddatga biroz tasodifiy vaqt qo‘shing, hamma kalit birdan tugab qolmasin.', mark: { db: null }, set: { db: { ulanish: null } }, m: [{ f: 'api', t: 'r', k: 'c', l: 'SET lock NX' }, { f: 'api', t: 'db', k: 'db', l: '1× SELECT' }, { f: 'api', t: 'r', k: 'c', l: 'SET … EX 60+rand', set: { r: { trending: 'yangi · 67 s' } } }, { f: 'api', t: 'u', k: 'res', l: '×500 200' }] },
      ],
      end: { t: 'Kesh qulaganda baza ham qulaydi', d: 'Kesh bazaga tushadigan yukni yashirib turadi. U birdan yo‘qolsa, hammasi bazaga tushadi — shunga tayyor bo‘ling. Kodi 7-bobda.' },
    },
  ],
}
