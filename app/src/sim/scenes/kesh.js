// Cache-aside, invalidatsiya va stampede
export default {
  title: 'Kesh: tez javob va eskirgan ma’lumot orasida',
  intro: 'Loyihalar ro‘yxati har soniyada yuzlab marta so‘raladi, lekin kuniga bir necha marta o‘zgaradi. **Cache-aside**: avval Redis’ga qara, yo‘q bo‘lsa bazadan ol va Redis’ga qo‘y. Qiyin qismi — o‘zgarganda uni **o‘chirishni unutmaslik**.',
  facts: [['Redis', '≈ 0.5 ms'], ['PostgreSQL so‘rovi', '≈ 40 ms'], ['TTL', '60 s + tasodifiy']],
  watch: ['Ikkinchi so‘rov necha ms?', 'Nega `SET` emas, `DEL`?', 'Kesh tugagan soniyada nima bo‘ladi?'],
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
        { t: 'Birinchi so‘rov: miss', d: 'Kalit Redis’da yo‘q. Bazaga boramiz (40 ms), natijani Redis’ga **TTL bilan** yozamiz va qaytaramiz.', m: [{ f: 'u', t: 'api', k: 'req', l: 'GET /projects', at: '0 ms' }, { f: 'api', t: 'r', k: 'c', l: 'GET projects:7', at: '1 ms' }, { f: 'r', t: 'api', k: 'c', l: '(nil)', at: '1.5 ms' }, { f: 'api', t: 'db', k: 'db', l: 'SELECT', at: '2 ms' }, { f: 'db', t: 'api', k: 'db', l: '18 qator', at: '42 ms' }, { f: 'api', t: 'r', k: 'c', l: 'SET … EX 63', at: '42 ms', set: { r: { 'projects:7': '18 loyiha · 63 s' } } }, { f: 'api', t: 'u', k: 'res', l: '200', at: '43 ms' }] },
        { t: 'Keyingi so‘rovlar: hit', d: 'Endi hammasi Redis’dan — 1 ms. Baza umuman tegmaydi. 1000 so‘rovda 999 tasi shunday bo‘ladi.', m: [{ f: 'u', t: 'api', k: 'req', l: 'GET /projects', at: '0 ms' }, { f: 'api', t: 'r', k: 'c', l: 'GET', at: '0.4 ms' }, { f: 'r', t: 'api', k: 'c', l: '18 loyiha', at: '0.8 ms' }, { f: 'api', t: 'u', k: 'res', l: '200', at: '1 ms' }], kv: [['Baza so‘rovi', 'har so‘rovda emas — daqiqada ~1 marta'], ['Javob', '43 ms → 1 ms']] },
      ],
      end: { t: 'Cache-aside: 6 qatorlik kod, 40 baravar tezlik', d: 'TTL — sug‘urta: xatolik bo‘lsa ham eski ma’lumot uzoq yashamaydi. Kalitga tenant (`org:7`) qo‘shing — begona tashkilot ma’lumoti chiqib ketmasin.' },
    },
    {
      id: 'inv', label: 'O‘zgarish',
      steps: [
        { t: 'Loyiha nomi o‘zgardi', d: 'Avval **baza**, keyin keshni o‘chirish. Aksincha qilsangiz, orada kimdir eski qiymatni qayta keshlab qo‘yishi mumkin.', set: { r: { 'projects:7': '18 loyiha (eski)' } }, m: [{ f: 'u', t: 'api', k: 'req', l: 'PATCH /projects/3' }, { f: 'api', t: 'db', k: 'db', l: 'UPDATE; COMMIT' }] },
        { t: 'Kesh o‘chiriladi', d: '`DEL`, `SET` emas: yangi qiymatni keyingi o‘quvchi o‘zi yozadi. Ikki parallel yangilanishda `SET` lar tartibi buzilib, eski qiymat yutib chiqishi mumkin.', m: [{ f: 'api', t: 'r', k: 'c', l: 'DEL projects:7', set: { r: { 'projects:7': null } } }, { f: 'api', t: 'u', k: 'res', l: '200' }] },
        { t: 'Baribir kichik oyna bor', d: 'Baza va Redis orasida bitta tranzaksiya yo‘q. `UPDATE` bilan `DEL` orasida so‘rov kelsa, u eski qiymatni oladi — bir necha ms. Shuning uchun **TTL majburiy**: eng yomon holatda ham 60 s.', hl: ['api', 'r', 'db'] },
      ],
      end: { t: 'Keshda ikki savol', d: '“Qancha eskirgan ma’lumotga chidaymiz?” (TTL) va “Kim o‘chiradi?” (invalidatsiya). Pul balansi va ruxsatlar — odatda keshlanmaydi yoki juda qisqa TTL.' },
    },
    {
      id: 'stampede', label: 'Stampede', bad: true,
      steps: [
        { t: 'Kalit eskirdi', d: 'Juda mashhur kalit (`trending`) soniyada 500 marta so‘raladi. TTL tugadi — shu lahzada keshda hech narsa yo‘q.', set: { r: { trending: 'eskirdi ✗' } }, hl: ['r'] },
        { t: '500 so‘rov bazaga', d: 'Hammasi “miss” oldi va hammasi bir xil og‘ir so‘rovni bazaga yubordi. Baza ulanishlari tugadi, boshqa sahifalar ham yiqildi.', mark: { db: 'bad' }, m: [{ f: 'u', t: 'api', k: 'req', l: '×500 GET' }, { f: 'api', t: 'r', k: 'c', l: '×500 miss' }, { f: 'api', t: 'db', k: 'bad', l: '×500 SELECT', set: { db: { ulanish: '100/100 to‘ldi' } } }, { f: 'db', t: 'api', k: 'bad', l: 'timeout' }, { f: 'api', t: 'u', k: 'bad', l: '503' }] },
        { t: 'Yechim: bittasi hisoblaydi', d: '**Singleflight** (qulf): birinchi so‘rov hisoblaydi, qolganlari kutadi yoki eski qiymatni oladi. Va TTL’ga **tasodifiy qo‘shimcha** (jitter) — kalitlar bir vaqtda eskirmasin.', mark: { db: null }, set: { db: { ulanish: null } }, m: [{ f: 'api', t: 'r', k: 'c', l: 'SET lock NX' }, { f: 'api', t: 'db', k: 'db', l: '1× SELECT' }, { f: 'api', t: 'r', k: 'c', l: 'SET … EX 60+rand', set: { r: { trending: 'yangi · 67 s' } } }, { f: 'api', t: 'u', k: 'res', l: '×500 200' }] },
      ],
      end: { t: 'Kesh qulaganda baza ham qulaydi', d: 'Kesh yukni **yashirib** turadi. Stampede himoyasi: singleflight, jitter, eskirganini berib fonda yangilash (stale-while-revalidate). 7-bobda kod bilan.' },
    },
  ],
}
