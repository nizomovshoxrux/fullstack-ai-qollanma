// Frontend hujum yuzasi: to‘rt joy, to‘rt xil hujum
const nodes = {
  h: { label: 'Hujumchi', sub: '', icon: 'bug', x: 50, y: 12, mx: 50, my: 8, c: 'coral' },
  b: { label: 'Brauzer', sub: 'ishonchsiz muhit', icon: 'browser', x: 8, y: 54, mx: 20, my: 38, c: 'blue' },
  n: { label: 'Tarmoq', sub: 'Wi-Fi, provayder', icon: 'globe', x: 38, y: 62, mx: 78, my: 38, c: 'cyan' },
  s: { label: 'Server / BFF', sub: 'SSR, API', icon: 'server', x: 68, y: 62, mx: 22, my: 72, c: 'teal' },
  d: { label: 'Paketlar va CI', sub: 'supply chain', icon: 'box', x: 94, y: 40, mx: 78, my: 74, c: 'amber' },
}
const kinds = { x: ['Hujum', 'coral'], d: ['Himoya', 'green'], l: ['O‘g‘irlangan', 'violet'] }
export default {
  title: 'Saytga hujum qaysi to‘rt joydan keladi', nodes, kinds, intro: 'Saytni bitta sozlama bilan himoyalab bo‘lmaydi. Hujum to‘rt joydan keladi va har birining o‘z himoyasi bor: foydalanuvchi **brauzeri**, oradagi **tarmoq**, sizning **serveringiz** va o‘rnatgan **paketlaringiz**.', watch: ['Himoya hujumning qaysi qadamini to‘xtatadi?', 'Qayerda sizniki emas, begona odamning kodi ishlaydi?'],
  variants: [
    { id: 'b', label: 'Brauzer', steps: [
      { t: 'XSS', d: 'Izohga `<img onerror=…>` yozildi. Sahifa uni `v-html` bilan chizsa, begona kod foydalanuvchi nomidan ishlaydi. Bu **XSS**.', mark: { b: 'bad' }, m: [{ f: 'h', t: 'b', k: 'x', l: '<img onerror=…>' }] },
      { t: 'CSRF va clickjacking', d: 'Begona sahifa yashirin forma yuboradi (**CSRF**) yoki saytingizni ko‘rinmas ramkada ochib, odamni bilmasdan tugma bosishga undaydi (**clickjacking**).', m: [{ f: 'h', t: 'b', k: 'x', l: 'yashirin POST' }] },
      { t: 'Himoya qatlamlari', d: '`{{ }}` matnni kodga aylantirmaydi. CSP begona skriptni to‘xtatadi. `SameSite` cookie’ni begona saytga bermaydi. `frame-ancestors` saytni ramkada ochishni taqiqlaydi.', mark: { b: 'ok' }, m: [{ f: 's', t: 'b', k: 'd', l: 'CSP · SameSite · HttpOnly' }] },
    ], end: { t: 'Brauzer — foydalanuvchiniki', d: 'Brauzer foydalanuvchining qo‘lida: u yerdagi har tekshiruvni chetlab o‘tsa bo‘ladi. Ruxsatni faqat server hal qiladi.' } },
    { id: 'n', label: 'Tarmoq', steps: [
      { t: 'O‘rtadagi odam', d: 'Kafedagi ochiq Wi-Fi’da `http://` bilan ketgan so‘rovni yonidagi odam o‘qiy oladi: cookie ham, parol ham ochiq matn.', mark: { n: 'bad' }, m: [{ f: 'h', t: 'n', k: 'x', l: 'tinglash' }, { f: 'n', t: 'h', k: 'l', l: 'session=…' }] },
      { t: 'HTTPS va HSTS', d: '`https://` so‘rovni shifrlaydi. **HSTS** headeri esa brauzerga “bu saytga hech qachon `http` bilan borma” deydi.', mark: { n: 'ok' }, m: [{ f: 's', t: 'n', k: 'd', l: 'HSTS · Secure cookie' }] },
    ], end: { t: 'Bugun bu qism deyarli tayyor', d: 'Sertifikat bepul va o‘zi yangilanadi. Sizdan ikki narsa: cookie’da `Secure` belgisi va HSTS headeri.' } },
    { id: 's', label: 'Server', steps: [
      { t: 'IDOR: begona ID', d: '`/api/tasks/t_7` sizniki. Hujumchi `t_8` deb yozib ko‘radi. Server “bu sizniki emas” demasa, begona vazifa ochiladi. Bu **IDOR**, eng ko‘p uchraydigan teshik.', mark: { s: 'bad' }, m: [{ f: 'h', t: 's', k: 'x', l: 'GET /tasks/t_8' }, { f: 's', t: 'h', k: 'l', l: 'begona vazifa' }] },
      { t: 'Parol tanlash va SSRF', d: 'Parolni topish uchun minglab urinish. Yoki “manzildan rasm yukla” maydoniga ichki server manzilini yozish: serveringiz unga o‘zi so‘rov yuboradi (**SSRF**).', m: [{ f: 'h', t: 's', k: 'x', l: '1000 urinish' }, { f: 'h', t: 's', k: 'x', l: 'http://169.254…' }] },
      { t: 'Har handler’da tekshiruv', d: 'Har API manzilida ruxsat tekshiriladi, kelgan ma’lumot Zod’dan o‘tadi, urinishlar soni cheklanadi, freymvork yangilanib turadi.', mark: { s: 'ok' }, m: [{ f: 's', t: 'h', k: 'd', l: '403 · 429' }] },
    ], end: { t: 'Middleware yetmaydi', d: 'Middleware faqat sahifani yopadi, API’ni emas. Ruxsatni ma’lumot beriladigan joyda tekshiring.' } },
    { id: 'd', label: 'Paketlar', steps: [
      { t: 'Zararlangan paket', d: 'Mashhur paketning yangi versiyasiga yomon skript qo‘shilgan. `npm install` yozdingiz — u **sizning kompyuteringizda, sizning huquqingiz bilan** ishladi.', mark: { d: 'bad' }, m: [{ f: 'h', t: 'd', k: 'x', l: 'zararli versiya' }, { f: 'd', t: 'h', k: 'l', l: 'npm va bulut token’lari' }] },
      { t: 'Kechiktirish va o‘chirish', d: 'Uch himoya: yangi versiyani 1–3 kun kutib olish (`minimumReleaseAge`), o‘rnatish skriptlarini o‘chirish, lock fayl bilan aniq versiya.', mark: { d: 'ok' }, m: [{ f: 'd', t: 'd', k: 'd', l: '3 kun kutish' }], ask: { q: 'Bu hujum ilovangizning qaysi qismini zararlaydi?', o: ['Faqat brauzer qismini', 'Dasturchi kompyuteri, CI, server va brauzer — hammasini', 'Hech qaysisini, sandbox bor'], a: 1, w: 'Paket kodi hamma joyda ishlaydi, shuning uchun bu to‘rtinchi yo‘l qolgan uchtasidan ham xavfliroq.' } },
    ], end: { t: 'Eng qimmatli nishon — siz', d: 'Kompyuteringizdagi tokenlar, SSH kalitlari va AI vositalari sozlamalari — hujumchi uchun eng qimmat narsa. Tokenlar muddati qisqa, huquqi kam bo‘lsin.' } },
  ],
}
