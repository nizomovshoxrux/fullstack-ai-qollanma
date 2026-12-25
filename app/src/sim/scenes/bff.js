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
  title: 'BFF: token brauzerga chiqmaydi', nodes, kinds, intro: 'BFF (Backend for Frontend) — faqat shu frontend uchun yupqa server qatlami. Brauzer **bitta** manzil bilan gaplashadi, tokenlar esa serverda qoladi.', watch: ['Token qaysi joylarda turibdi?', 'Skript o‘g‘irlasa, nimani oladi?'],
  variants: [
    { id: 'bff', label: 'BFF orqali', steps: [
      { t: 'Brauzer cookie bilan so‘raydi', d: '`__Host-session` cookie’si `HttpOnly`: JavaScript uni **o‘qiy olmaydi**, brauzer esa o‘zi qo‘shib yuboradi.', m: [{ f: 'b', t: 'n', k: 'c', l: 'GET /api/tasks', p: [['GET /api/tasks', ''], ['Cookie', '`__Host-session=Fe26…`']] }] },
      { t: 'Nuxt sessiyani ochadi', d: 'Shifrlangan cookie ichidan API tokenini oladi va so‘rovni davom ettiradi. Shu joyda rate limit va Zod ham bor.', m: [{ f: 'n', t: 'a', k: 't', l: 'Bearer eyJ…', p: [['GET /tasks', ''], ['Authorization', '`Bearer eyJ…`']] }, { f: 'a', t: 'd', k: 't', l: 'SELECT …' }] },
      { t: 'Javob qisqartiriladi', d: 'API 40 ta maydon qaytardi, ekranga 6 tasi kerak. BFF keraksizini olib tashlaydi — trafik ham, sizib chiqish xavfi ham kamayadi.', m: [{ f: 'a', t: 'n', k: 'ok', l: '40 maydon' }, { f: 'n', t: 'b', k: 'ok', l: '6 maydon' }] },
    ], end: { t: 'Yana ikki foyda', d: 'Bitta origin — CORS umuman kerak emas. SSR paytida ham sessiya bor: sahifa darhol shaxsiy ma’lumot bilan keladi.' } },
    { id: 'ls', label: 'Token localStorage’da', bad: true, steps: [
      { t: 'To‘g‘ridan-to‘g‘ri API’ga', d: 'Token `localStorage` da, brauzer uni o‘zi qo‘shadi. Oddiy va ishlaydi.', m: [{ f: 'b', t: 'a', via: ['n'], k: 't', l: 'Bearer eyJ…', set: { b: { localStorage: 'eyJ…' } } }] },
      { t: 'Bitta begona skript yetadi', d: 'Zararlangan paket yoki XSS: `localStorage.getItem(\'token\')`. Token hujumchining serverida — endi u **o‘z kompyuteridan** ishlaydi.', mark: { b: 'bad' }, m: [{ f: 'x', t: 'b', k: 'no', l: 'getItem(token)' }, { f: 'b', t: 'x', k: 'no', l: 'eyJ…' }, { f: 'x', t: 'a', k: 'no', l: 'Bearer eyJ…' }], ask: { q: '`HttpOnly` cookie bo‘lsa, XSS butunlay zararsizmi?', o: ['Ha', 'Yo‘q: skript sahifa ichidan so‘rov yubora oladi, lekin tokenni olib keta olmaydi', 'Cookie ham o‘qiladi'], a: 1, w: 'Zarar sahifa ochiq turgan vaqt bilan cheklanadi. XSS’ning o‘zini esa escape va CSP to‘xtatadi.' } },
    ], end: { t: 'Farq — o‘g‘irlab ketish mumkinligida', d: 'Token brauzerda bo‘lsa, uni olib ketib, muddati tugaguncha istalgan joyda ishlatishadi.' } },
  ],
}
