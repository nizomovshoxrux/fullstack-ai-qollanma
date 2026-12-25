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
  title: 'Bitta POST so‘rovining yo‘li', nodes, kinds, intro: 'Express ham, NestJS ham oxirida shu yo‘ldan yuradi. Har bekat so‘rovni to‘xtata oladi — va qaysi bekat to‘xtatganini **status kodi** aytadi.', watch: ['Ulanish ochish qancha vaqt oldi?', '400, 401 va 502 qayerda tug‘iladi?'],
  variants: [
    { id: 'ok', label: '201 Created', steps: [
      { t: 'Ulanish', d: 'TCP qo‘l berishi va TLS 1.3: ma’lumotdan oldin ikki borib-kelish. Keyingi so‘rovlar shu **ochiq** ulanishdan foydalanadi (keep-alive).', m: [{ f: 'c', t: 'p', k: 't', l: 'TCP + TLS', at: '0 ms' }] },
      { t: 'Proxy → ilova', d: 'Nginx TLS’ni ochadi, juda ko‘p so‘rovni to‘xtatadi va ichkariga oddiy HTTP yuboradi.', m: [{ f: 'c', t: 'p', k: 'q', l: 'POST /api/tasks', at: '60 ms', p: [['POST /api/tasks', 'HTTP/2'], ['content-type', '`application/json`'], ['', ''], ['', '`{"title":"Login"}`']] }, { f: 'p', t: 'r', k: 'q', l: 'POST /api/tasks', at: '62 ms' }] },
      { t: 'Middleware va handler', d: 'Tana bo‘laklab o‘qiladi va JSON’ga aylanadi, foydalanuvchi aniqlanadi. Handler tekshiradi va servisni chaqiradi.', m: [{ f: 'r', t: 'm', k: 'q', l: 'mos yo‘l topildi', at: '63 ms' }, { f: 'm', t: 'h', k: 'q', l: 'req.user, req.body', at: '65 ms' }, { f: 'h', t: 'd', k: 'q', l: 'INSERT', at: '66 ms' }] },
      { t: 'Javob', d: '`201 Created` va `Location` — yangi vazifaning manzili. Status yetarli: mijoz tanani o‘qimasdan ham nima bo‘lganini biladi.', m: [{ f: 'd', t: 'h', k: 'ok', l: 't_42', at: '70 ms' }, { f: 'h', t: 'c', via: ['r', 'p'], k: 'ok', l: '201 Created', at: '100 ms', p: [['HTTP/2 201', ''], ['location', '`/api/tasks/t_42`']] }] },
    ], end: { t: '100 ms dan 8 ms i sizniki', d: 'Qolgani — masofa va ulanish. Shuning uchun avval ulanishni qayta ishlatish va CDN, keyin kod.' } },
    { id: '4xx', label: '400 va 401', bad: true, steps: [
      { t: '401: kimligingiz noma’lum', d: 'Token yo‘q yoki muddati o‘tgan — middleware shu yerda qaytardi. Handler **ishlamadi**.', mark: { m: 'bad' }, m: [{ f: 'c', t: 'm', via: ['p', 'r'], k: 'q', l: 'tokensiz' }, { f: 'm', t: 'c', via: ['r', 'p'], k: 'no', l: '401' }] },
      { t: '400: ma’lumot noto‘g‘ri', d: '`title` yo‘q. Validatsiya handler boshida: baza so‘ralmadi. Javobda **qaysi maydon** xato ekani bo‘lsin.', mark: { m: 'ok', h: 'bad' }, m: [{ f: 'c', t: 'h', via: ['p', 'r', 'm'], k: 'q', l: '{ }' }, { f: 'h', t: 'c', via: ['m', 'r', 'p'], k: 'no', l: '400 · title: Required' }] },
    ], end: { t: '4xx — mijoz tuzatadi', d: 'Xuddi shu so‘rovni qayta yuborish yordam bermaydi. Log’da ham bu “error” emas.' } },
    { id: '5xx', label: '500, 502, 504', bad: true, steps: [
      { t: '500: kutilmagan xato', d: 'Handler’da `undefined.id`. Mijozga umumiy matn, tafsilot faqat log’da: stack trace’da yo‘llar va versiyalar bor.', mark: { h: 'bad' }, m: [{ f: 'c', t: 'h', via: ['p', 'r', 'm'], k: 'q', l: 'POST' }, { f: 'h', t: 'c', via: ['r', 'p'], k: 'no', l: '500' }] },
      { t: '502: ilova yo‘q', d: 'Jarayon yiqilgan yoki hali ishga tushmagan. Buni **proxy** aytadi — ilova log’ida bu so‘rov umuman ko‘rinmaydi.', mark: { r: 'off', m: 'off', h: 'off' }, m: [{ f: 'c', t: 'p', k: 'q', l: 'POST' }, { f: 'p', t: 'c', k: 'no', l: '502 Bad Gateway' }], ask: { q: 'Foydalanuvchi 504 oldi, ilova log’ida esa 65-soniyada “201” yozilgan. Nima bo‘lgan?', o: ['Log noto‘g‘ri', 'Proxy 60 soniyada kutishdan voz kechdi, ilova esa ishini tugatdi', 'Baza yiqilgan'], a: 1, w: 'Vazifa **yaratilgan**! Foydalanuvchi qayta bossa — ikkinchisi paydo bo‘ladi. Shuning uchun `Idempotency-Key`.' } },
    ], end: { t: 'Qayerga qarash kerak', d: '500 — ilova log’i. 502 — jarayon tirikmi. 504 — nima sekin. Uchalasida ham birinchi savol: javobni **kim** berdi?' } },
  ],
}
