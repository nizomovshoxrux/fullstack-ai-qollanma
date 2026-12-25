// BFF: token brauzerga chiqmaydi
const nodes = {
  b: { label: 'Brauzer', sub: 'Vue ilova', icon: 'browser', x: 6, y: 50, mx: 22, my: 9, c: 'blue' },
  n: { label: 'Nuxt server', sub: 'BFF', icon: 'shield', x: 38, y: 50, mx: 74, my: 32, c: 'green' },
  a: { label: 'NestJS API', sub: 'biznes qoidalar', icon: 'server', x: 68, y: 50, mx: 26, my: 58, c: 'teal' },
  d: { label: 'PostgreSQL', sub: 'faqat API orqali', icon: 'database', x: 94, y: 50, mx: 72, my: 88, c: 'violet' },
  x: { label: 'Begona skript', sub: 'XSS yoki paket', icon: 'bug', x: 22, y: 94, mx: 24, my: 92, c: 'coral' },
}
const kinds = { c: ['Cookie bilan', 'blue'], t: ['Token bilan', 'amber'], ok: ['Javob', 'green'], no: ['Hujum', 'coral'] }
export default {
  title: 'Maxfiy token nega brauzerga berilmaydi', nodes, kinds, intro: '**Token** — “bu men” degan raqamli guvohnoma: u kimda bo‘lsa, server o‘shani siz deb biladi.\n**BFF** (Backend for Frontend) — brauzer bilan asosiy API orasida turgan kichik server. Brauzer faqat u bilan gaplashadi, token esa serverda qoladi.', watch: ['Token qayerda turibdi?', 'Sahifaga begona skript tushsa, u nimani olib keta oladi?'],
  variants: [
    { id: 'bff', label: 'BFF orqali', steps: [
      { t: 'Brauzer cookie bilan so‘raydi', d: 'Brauzer so‘rovga sessiya cookie’sini o‘zi qo‘shadi. Cookie `HttpOnly` belgisi bilan: sahifadagi JavaScript uni **o‘qiy olmaydi**.', m: [{ f: 'b', t: 'n', k: 'c', l: 'GET /api/tasks', p: [['GET /api/tasks', ''], ['Cookie', '`__Host-session=Fe26…`']] }] },
      { t: 'Nuxt sessiyani ochadi', d: 'Nuxt server shifrlangan cookie’ni ochib, ichidan API tokenini oldi va so‘rovni API’ga o‘tkazdi. So‘rovlar sonini cheklash va ma’lumotni tekshirish ham shu yerda.', m: [{ f: 'n', t: 'a', k: 't', l: 'Bearer eyJ…', p: [['GET /tasks', ''], ['Authorization', '`Bearer eyJ…`']] }, { f: 'a', t: 'd', k: 't', l: 'SELECT …' }] },
      { t: 'Javob qisqartiriladi', d: 'API 40 ta maydon qaytardi, ekranga esa 6 tasi kerak. BFF ortiqchasini olib tashlaydi: kamroq trafik, kamroq oshkor bo‘ladigan ma’lumot.', m: [{ f: 'a', t: 'n', k: 'ok', l: '40 maydon' }, { f: 'n', t: 'b', k: 'ok', l: '6 maydon' }] },
    ], end: { t: 'Yana ikki foyda', d: 'Brauzer bitta manzil bilan ishlagani uchun CORS sozlash kerak emas. Sahifa serverda tayyorlanganda ham kim kirgani ma’lum.' } },
    { id: 'ls', label: 'Token localStorage’da', bad: true, steps: [
      { t: 'To‘g‘ridan-to‘g‘ri API’ga', d: 'Boshqa usul: token brauzerdagi `localStorage` da, so‘rov to‘g‘ridan-to‘g‘ri API’ga ketadi. Yozish oson va ishlaydi.', m: [{ f: 'b', t: 'a', via: ['n'], k: 't', l: 'Bearer eyJ…', set: { b: { localStorage: 'eyJ…' } } }] },
      { t: 'Bitta begona skript yetadi', d: 'Sahifaga begona skript tushdi (**XSS**). `localStorage.getItem(\'token\')` — bitta qator, va token hujumchida. Endi u sizning nomingizdan **o‘z kompyuteridan** ishlaydi.', mark: { b: 'bad' }, m: [{ f: 'x', t: 'b', k: 'no', l: 'getItem(token)' }, { f: 'b', t: 'x', k: 'no', l: 'eyJ…' }, { f: 'x', t: 'a', k: 'no', l: 'Bearer eyJ…' }], ask: { q: '`HttpOnly` cookie bo‘lsa, XSS butunlay zararsizmi?', o: ['Ha', 'Yo‘q: skript sahifa ichidan so‘rov yubora oladi, lekin tokenni olib keta olmaydi', 'Cookie ham o‘qiladi'], a: 1, w: 'Hujumchi faqat sahifa ochiq turganda zarar yetkaza oladi. Skript tushishining o‘zini esa matnni xavfsiz chiqarish va CSP to‘xtatadi (9-bob).' } },
    ], end: { t: 'Farq — o‘g‘irlab ketish mumkinligida', d: 'Token brauzerda tursa, uni olib ketib, muddati tugaguncha istalgan joydan ishlatish mumkin.' } },
  ],
}
