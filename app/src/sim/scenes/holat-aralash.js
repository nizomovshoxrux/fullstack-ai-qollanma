// Cross-request state pollution
const nodes = {
  a: { label: 'Ali', sub: 'brauzer', icon: 'user', x: 6, y: 16, mx: 20, my: 9, c: 'blue' },
  v: { label: 'Vali', sub: 'brauzer', icon: 'user', x: 6, y: 88, mx: 80, my: 9, c: 'violet' },
  n: { label: 'Node jarayoni', sub: 'bitta, hamma uchun', icon: 'server', x: 44, y: 50, mx: 50, my: 38, c: 'teal' },
  g: { label: 'const user = ref()', sub: 'modul darajasi', icon: 'box', x: 88, y: 16, mx: 24, my: 76, c: 'coral' },
  s: { label: 'useState(user)', sub: 'har so‘rovga alohida', icon: 'tiles', x: 88, y: 88, mx: 76, my: 88, c: 'green' },
}
const kinds = { q: ['So‘rov', 'blue'], w: ['Yozish', 'amber'], ok: ['O‘ziniki', 'green'], no: ['Begonaniki', 'coral'] }
export default {
  title: 'Nega Ali Valining sahifasini ko‘rdi', nodes, kinds, intro: 'Brauzerda har odamning o‘z sahifasi va o‘z o‘zgaruvchilari bor. Serverda esa **bitta dastur** hammaga xizmat qiladi. Shuning uchun fayl boshida yozilgan o‘zgaruvchi hamma foydalanuvchi uchun **bitta** bo‘ladi.', watch: ['O‘zgaruvchi nechta nusxada turibdi?', 'Ali javob kutayotganda kim kirib keldi?'],
  variants: [
    { id: 'bad', label: 'Modul darajasida', bad: true, steps: [
      { t: 'Ali kirdi', d: '`useCurrentUser.ts` faylining eng tepasida `const user = ref(null)` yozilgan. Fayl server ishga tushganda **bir marta** o‘qiladi va bu o‘zgaruvchi server o‘chguncha yashaydi.', m: [{ f: 'a', t: 'n', k: 'q', l: 'GET /profile', at: '0 ms' }, { f: 'n', t: 'g', k: 'w', l: 'user = Ali', at: '5 ms', set: { g: { user: 'Ali' } } }] },
      { t: 'Ali bazani kutyapti, Vali kirib keldi', d: 'Ali ma’lumoti bazadan kelguncha server boshqa so‘rovni oldi: Vali kirdi. O‘sha **bitta** o‘zgaruvchiga Valining ismi yozildi.', mark: { g: 'bad' }, m: [{ f: 'v', t: 'n', k: 'q', l: 'GET /profile', at: '20 ms' }, { f: 'n', t: 'g', k: 'w', l: 'user = Vali', at: '25 ms', set: { g: { user: 'Vali' } } }] },
      { t: 'Ali Valining sahifasini oldi', d: 'Alining sahifasi tayyorlanganda o‘zgaruvchida Vali turgan edi. Ism, email, balki token ham begonaga ketdi. O‘zingiz yolg‘iz sinaganingizda bu xato **hech qachon** chiqmaydi.', m: [{ f: 'g', t: 'n', k: 'no', l: 'user = Vali', at: '60 ms' }, { f: 'n', t: 'a', k: 'no', l: '“Salom, Vali”', at: '62 ms' }] },
    ], end: { t: 'Maxfiylik buzilishi', d: 'Bu shunchaki xato emas, shaxsiy ma’lumot sizib chiqishi. Tekshirish uchun ikki foydalanuvchi nomidan **bir vaqtda** so‘rov yuboring.' } },
    { id: 'ok', label: 'useState', steps: [
      { t: 'Ali uchun alohida', d: '`useState(\'user\', () => null)` qiymatni umumiy joyda emas, **shu so‘rovning o‘zida** saqlaydi.', m: [{ f: 'a', t: 'n', k: 'q', l: 'GET /profile', at: '0 ms' }, { f: 'n', t: 's', k: 'w', l: '#1 user = Ali', at: '5 ms', set: { s: { '#1': 'Ali' } } }] },
      { t: 'Vali uchun boshqasi', d: 'Vali kirganda uning uchun alohida joy ochildi. Bir vaqtda bo‘lsa ham aralashmaydi.', m: [{ f: 'v', t: 'n', k: 'q', l: 'GET /profile', at: '20 ms' }, { f: 'n', t: 's', k: 'w', l: '#2 user = Vali', at: '25 ms', set: { s: { '#2': 'Vali' } } }] },
      { t: 'Har kim o‘zinikini oldi', d: 'Har kim o‘z ma’lumotini oldi. Qiymat sahifa bilan brauzerga ham boradi, u yerda qayta so‘ralmaydi.', m: [{ f: 's', t: 'n', k: 'ok', l: '#1' }, { f: 'n', t: 'a', k: 'ok', l: '“Salom, Ali”' }, { f: 's', t: 'n', k: 'ok', l: '#2' }, { f: 'n', t: 'v', k: 'ok', l: '“Salom, Vali”' }], ask: { q: 'Pinia store ham xavfsizmi?', o: ['Yo‘q, u global', 'Ha, `@pinia/nuxt` har so‘rovga yangi nusxa yaratadi', 'Faqat brauzerda'], a: 1, w: 'Lekin store faylida `defineStore` dan **tashqarida** yozilgan `ref` baribir hammaga umumiy bo‘ladi.' } },
    ], end: { t: 'Qoida', d: 'Fayl boshida faqat o‘zgarmaydigan narsa tursin: sozlama, sxema, funksiya. O‘zgaradigan qiymat uchun — `useState` yoki store.' } },
  ],
}
