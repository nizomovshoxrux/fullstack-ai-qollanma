// HTTP so‘rov: ulanishdan javobgacha
const nodes = {
  c: { label: 'Mijoz', sub: 'brauzer', icon: 'browser', x: 5, y: 50, mx: 22, my: 8, c: 'blue' },
  p: { label: 'Reverse proxy', sub: 'TLS, limit', icon: 'shield', x: 27, y: 50, mx: 76, my: 24, c: 'green' },
  r: { label: 'Router', sub: 'metod + yo‘l', icon: 'router', x: 48, y: 22, mx: 24, my: 42, c: 'violet' },
  m: { label: 'Middleware', sub: 'auth, JSON, log', icon: 'pipe', x: 60, y: 78, mx: 78, my: 56, c: 'amber' },
  h: { label: 'Handler', sub: 'validatsiya, servis', icon: 'cog', x: 78, y: 26, mx: 24, my: 74, c: 'teal' },
  d: { label: 'Baza', sub: 'PostgreSQL', icon: 'database', x: 95, y: 74, mx: 74, my: 92, c: 'cyan' },
}
const kinds = { t: ['Ulanish', 'gray'], q: ['So‘rov', 'blue'], ok: ['Javob', 'green'], no: ['Xato', 'coral'] }
export default {
  title: 'Bitta so‘rov serverda qayerlardan o‘tadi', nodes, kinds, intro: 'So‘rov kodingizga yetguncha bir necha bosqichdan o‘tadi. Har biri uni to‘xtatib, xato qaytarishi mumkin. Qaysi biri to‘xtatganini **javob kodi** aytadi.\n**Reverse proxy** — kodingiz oldida turadigan dastur (masalan, Nginx): shifrni ochadi va ortiqcha so‘rovni to‘xtatadi.\n**Middleware** — har so‘rovda sizning funksiyangizdan oldin ishlaydigan kod.', watch: ['Ulanish ochishga qancha vaqt ketdi?', '400, 401 va 502 qaysi bosqichda paydo bo‘ladi?'],
  variants: [
    { id: 'ok', label: '201 Created', steps: [
      { t: 'Ulanish', d: 'Avval ulanish ochiladi va shifrlash kelishiladi. Buning uchun server bilan ikki marta gaplashiladi. Keyingi so‘rovlar shu **ochiq** ulanishdan ketadi, vaqt tejaladi.', m: [{ f: 'c', t: 'p', k: 't', l: 'TCP + TLS', at: '0 ms' }] },
      { t: 'Proxy → ilova', d: 'Proxy shifrni ochdi, so‘rovlar ko‘payib ketmaganini tekshirdi va kodingizga uzatdi.', m: [{ f: 'c', t: 'p', k: 'q', l: 'POST /api/tasks', at: '60 ms', p: [['POST /api/tasks', 'HTTP/2'], ['content-type', '`application/json`'], ['', ''], ['', '`{"title":"Login"}`']] }, { f: 'p', t: 'r', k: 'q', l: 'POST /api/tasks', at: '62 ms' }] },
      { t: 'Middleware va handler', d: 'Kelgan ma’lumot JSON’dan obyektga aylantirildi, foydalanuvchi aniqlandi. Keyin sizning funksiyangiz (**handler**) ma’lumotni tekshirib, bazaga yozdi.', m: [{ f: 'r', t: 'm', k: 'q', l: 'mos yo‘l topildi', at: '63 ms' }, { f: 'm', t: 'h', k: 'q', l: 'req.user, req.body', at: '65 ms' }, { f: 'h', t: 'd', k: 'q', l: 'INSERT', at: '66 ms' }] },
      { t: 'Javob', d: '`201 Created` — “yaratildi”. `Location` headerida yangi vazifaning manzili. Kodning o‘zidan hammasi yaxshi ekani bilinadi.', m: [{ f: 'd', t: 'h', k: 'ok', l: 't_42', at: '70 ms' }, { f: 'h', t: 'c', via: ['r', 'p'], k: 'ok', l: '201 Created', at: '100 ms', p: [['HTTP/2 201', ''], ['location', '`/api/tasks/t_42`']] }] },
    ], end: { t: '100 ms dan 8 ms i sizniki', d: 'Yuz millisekunddan atigi 8 tasi sizning kodingiz, qolgani masofa va ulanish. Shuning uchun tezlashtirishni ulanishdan boshlang.' } },
    { id: '4xx', label: '400 va 401', bad: true, steps: [
      { t: '401: kimligingiz noma’lum', d: '**401** — kimligingiz noma’lum: token yo‘q yoki muddati o‘tgan. Middleware shu yerda qaytardi, funksiyangiz **ishlamadi**.', mark: { m: 'bad' }, m: [{ f: 'c', t: 'm', via: ['p', 'r'], k: 'q', l: 'tokensiz' }, { f: 'm', t: 'c', via: ['r', 'p'], k: 'no', l: '401' }] },
      { t: '400: ma’lumot noto‘g‘ri', d: '**400** — ma’lumot noto‘g‘ri: `title` yo‘q. Tekshiruv funksiya boshida turgani uchun bazaga so‘rov ketmadi. Javobda **qaysi maydon** xato ekani yozilsin.', mark: { m: 'ok', h: 'bad' }, m: [{ f: 'c', t: 'h', via: ['p', 'r', 'm'], k: 'q', l: '{ }' }, { f: 'h', t: 'c', via: ['m', 'r', 'p'], k: 'no', l: '400 · title: Required' }] },
    ], end: { t: '4xx — mijoz tuzatadi', d: '4 bilan boshlanadigan kodlar — so‘rov yuborganning xatosi. O‘sha so‘rovni qayta yuborish yordam bermaydi.' } },
    { id: '5xx', label: '500, 502, 504', bad: true, steps: [
      { t: '500: kutilmagan xato', d: '**500** — kodingizda kutilmagan xato, masalan `undefined.id`. Foydalanuvchiga umumiy gap yoziladi, tafsiloti faqat serverdagi jurnalga: unda ichki ma’lumot bor.', mark: { h: 'bad' }, m: [{ f: 'c', t: 'h', via: ['p', 'r', 'm'], k: 'q', l: 'POST' }, { f: 'h', t: 'c', via: ['r', 'p'], k: 'no', l: '500' }] },
      { t: '502: ilova yo‘q', d: '**502** — dasturingiz o‘chib qolgan yoki hali ishga tushmagan. Buni **proxy** aytadi, sizning jurnalingizda bu so‘rov umuman ko‘rinmaydi.', mark: { r: 'off', m: 'off', h: 'off' }, m: [{ f: 'c', t: 'p', k: 'q', l: 'POST' }, { f: 'p', t: 'c', k: 'no', l: '502 Bad Gateway' }], ask: { q: 'Foydalanuvchi 504 oldi, ilova log’ida esa 65-soniyada “201” yozilgan. Nima bo‘lgan?', o: ['Log noto‘g‘ri', 'Proxy 60 soniyada kutishdan voz kechdi, ilova esa ishini tugatdi', 'Baza yiqilgan'], a: 1, w: 'Vazifa **yaratilgan**, lekin foydalanuvchi buni bilmaydi va qayta bosadi — ikkinchisi paydo bo‘ladi. Shuning uchun `Idempotency-Key` ishlatiladi (3-bob).' } },
    ], end: { t: 'Qayerga qarash kerak', d: '500 — jurnalni o‘qing. 502 — dastur ishlayaptimi, tekshiring. 504 — nimadir juda sekin. Birinchi savol doim bir xil: bu javobni **kim** qaytardi?' } },
  ],
}
