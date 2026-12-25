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
  title: 'Hujum qayerdan keladi', nodes, kinds, intro: 'Xavfsizlik — bitta sozlama emas. To‘rt joyning har birida o‘z hujumi va o‘z himoyasi bor. Avval hujumni, keyin himoyani ko‘ring.', watch: ['Himoya hujumning qaysi qadamini uzadi?', 'Qaysi joyda sizning kodingiz emas, begonaning kodi ishlaydi?'],
  variants: [
    { id: 'b', label: 'Brauzer', steps: [
      { t: 'XSS', d: 'Izohga `<img onerror=…>` yozildi. `v-html` bilan chizilsa — begona kod sizning sahifangizda, foydalanuvchi nomidan ishlaydi.', mark: { b: 'bad' }, m: [{ f: 'h', t: 'b', k: 'x', l: '<img onerror=…>' }] },
      { t: 'CSRF va clickjacking', d: 'Begona sahifa yashirin forma yoki shaffof `iframe` bilan foydalanuvchining sessiyasidan foydalanadi.', m: [{ f: 'h', t: 'b', k: 'x', l: 'yashirin POST' }] },
      { t: 'Himoya qatlamlari', d: '`{{ }}` o‘zi escape qiladi; CSP begona skriptni to‘xtatadi; `SameSite` cookie’ni begona saytga bermaydi; `frame-ancestors` — ramkaga olishni.', mark: { b: 'ok' }, m: [{ f: 's', t: 'b', k: 'd', l: 'CSP · SameSite · HttpOnly' }] },
    ], end: { t: 'Brauzer — foydalanuvchiniki', d: 'U yerdagi tekshiruv qulaylik uchun. Ruxsatni faqat server hal qiladi.' } },
    { id: 'n', label: 'Tarmoq', steps: [
      { t: 'O‘rtadagi odam', d: 'Ochiq Wi-Fi’da HTTP so‘rov — ochiq matn: cookie ham, parol ham o‘qiladi.', mark: { n: 'bad' }, m: [{ f: 'h', t: 'n', k: 'x', l: 'tinglash' }, { f: 'n', t: 'h', k: 'l', l: 'session=…' }] },
      { t: 'HTTPS va HSTS', d: 'Shifrlangan. HSTS esa brauzerga “bu saytga **hech qachon** HTTP bilan borma” deydi — birinchi so‘rovni ham himoya qiladi.', mark: { n: 'ok' }, m: [{ f: 's', t: 'n', k: 'd', l: 'HSTS · Secure cookie' }] },
    ], end: { t: 'Bugun bu qism deyarli tayyor', d: 'Sertifikat bepul va avtomatik. Qolgani — `Secure` cookie va HSTS’ni unutmaslik.' } },
    { id: 's', label: 'Server', steps: [
      { t: 'IDOR: begona ID', d: '`/api/tasks/t_8` — ID’ni almashtirib ko‘rish kifoya. Server “bu sizniki emas” demasa, begona vazifa ochiladi. Eng ko‘p uchraydigan teshik.', mark: { s: 'bad' }, m: [{ f: 'h', t: 's', k: 'x', l: 'GET /tasks/t_8' }, { f: 's', t: 'h', k: 'l', l: 'begona vazifa' }] },
      { t: 'Parol tanlash va SSRF', d: 'Kirish sahifasiga minglab urinish; “URL’dan rasm yukla” maydoniga ichki manzil.', m: [{ f: 'h', t: 's', k: 'x', l: '1000 urinish' }, { f: 'h', t: 's', k: 'x', l: 'http://169.254…' }] },
      { t: 'Har handler’da tekshiruv', d: 'Ruxsat **har** endpoint’da, kirish Zod’dan o‘tadi, rate limit bor, framework yangilanib turadi.', mark: { s: 'ok' }, m: [{ f: 's', t: 'h', k: 'd', l: '403 · 429' }] },
    ], end: { t: 'Middleware yetmaydi', d: 'U sahifani yashiradi, endpoint’ni emas. Tekshiruv ma’lumot olinadigan joyda bo‘lsin.' } },
    { id: 'd', label: 'Paketlar', steps: [
      { t: 'Zararlangan paket', d: 'Mashhur paketning yangi versiyasida `preinstall` skripti bor. `npm install` — va u **sizning huquqlaringiz bilan** ishladi.', mark: { d: 'bad' }, m: [{ f: 'h', t: 'd', k: 'x', l: 'zararli versiya' }, { f: 'd', t: 'h', k: 'l', l: 'npm va bulut token’lari' }] },
      { t: 'Kechiktirish va o‘chirish', d: '`minimumReleaseAge` — yangi versiya 1–3 kun kutadi; install skriptlari o‘chiq; lockfile bilan aniq versiya.', mark: { d: 'ok' }, m: [{ f: 'd', t: 'd', k: 'd', l: '3 kun kutish' }], ask: { q: 'Bu hujum ilovangizning qaysi qismini zararlaydi?', o: ['Faqat brauzer qismini', 'Dasturchi kompyuteri, CI, server va brauzer — hammasini', 'Hech qaysisini, sandbox bor'], a: 1, w: 'Paket kodi hamma joyda ishlaydi. Shuning uchun bu to‘rtinchi joy qolgan uchtasidan xavfliroq.' } },
    ], end: { t: 'Eng qimmatli nishon — siz', d: 'Kompyuteringizdagi token’lar, SSH kalitlari va AI agent sozlamalari. Ularni qisqa muddatli va kam huquqli qiling.' } },
  ],
}
