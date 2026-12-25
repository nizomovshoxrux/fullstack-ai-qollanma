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
  title: 'SSR’da holat aralashib ketishi', nodes, kinds, intro: 'Brauzerda modul darajasidagi `ref` xavfsiz: bitta odam — bitta sahifa. Serverda esa bitta jarayon **hammaga** xizmat qiladi.', watch: ['O‘zgaruvchi nechta nusxada?', 'Javob tayyor bo‘lguncha kim kirib keldi?'],
  variants: [
    { id: 'bad', label: 'Modul darajasida', bad: true, steps: [
      { t: 'Ali kirdi', d: '`composables/useCurrentUser.ts` ning eng tepasida `const user = ref(null)`. Modul **bir marta** yuklanadi va jarayon tugaguncha yashaydi.', m: [{ f: 'a', t: 'n', k: 'q', l: 'GET /profile', at: '0 ms' }, { f: 'n', t: 'g', k: 'w', l: 'user = Ali', at: '5 ms', set: { g: { user: 'Ali' } } }] },
      { t: 'Ali bazani kutyapti, Vali kirib keldi', d: 'Node `await` paytida boshqa so‘rovni oladi. O‘sha **bitta** o‘zgaruvchi ustidan yozildi.', mark: { g: 'bad' }, m: [{ f: 'v', t: 'n', k: 'q', l: 'GET /profile', at: '20 ms' }, { f: 'n', t: 'g', k: 'w', l: 'user = Vali', at: '25 ms', set: { g: { user: 'Vali' } } }] },
      { t: 'Ali Valining sahifasini oldi', d: 'Ism, email, balki token ham. Sizda (bitta foydalanuvchi) bu xato **hech qachon** ko‘rinmaydi — faqat yuklama ostida.', m: [{ f: 'g', t: 'n', k: 'no', l: 'user = Vali', at: '60 ms' }, { f: 'n', t: 'a', k: 'no', l: '“Salom, Vali”', at: '62 ms' }] },
    ], end: { t: 'Maxfiylik buzilishi', d: 'Bu oddiy xato emas, ma’lumot sizishi. Testda topish uchun ikki so‘rovni **bir vaqtda** yuboring.' } },
    { id: 'ok', label: 'useState', steps: [
      { t: 'Ali uchun alohida', d: '`useState(\'user\', () => null)` holatni shu so‘rovning `nuxtApp` obyektida saqlaydi.', m: [{ f: 'a', t: 'n', k: 'q', l: 'GET /profile', at: '0 ms' }, { f: 'n', t: 's', k: 'w', l: '#1 user = Ali', at: '5 ms', set: { s: { '#1': 'Ali' } } }] },
      { t: 'Vali uchun boshqasi', d: 'Bir vaqtda bo‘lsa ham joylari alohida.', m: [{ f: 'v', t: 'n', k: 'q', l: 'GET /profile', at: '20 ms' }, { f: 'n', t: 's', k: 'w', l: '#2 user = Vali', at: '25 ms', set: { s: { '#2': 'Vali' } } }] },
      { t: 'Har kim o‘zinikini oldi', d: 'Holat payload bilan brauzerga ham boradi, u yerda qayta so‘ralmaydi.', m: [{ f: 's', t: 'n', k: 'ok', l: '#1' }, { f: 'n', t: 'a', k: 'ok', l: '“Salom, Ali”' }, { f: 's', t: 'n', k: 'ok', l: '#2' }, { f: 'n', t: 'v', k: 'ok', l: '“Salom, Vali”' }], ask: { q: 'Pinia store ham xavfsizmi?', o: ['Yo‘q, u global', 'Ha, `@pinia/nuxt` har so‘rovga yangi nusxa yaratadi', 'Faqat brauzerda'], a: 1, w: 'Lekin store fayli **ichida**, `defineStore` dan tashqarida yozilgan `ref` baribir umumiy bo‘ladi.' } },
    ], end: { t: 'Qoida', d: 'Modul darajasida faqat o‘zgarmas narsa: sozlama, sxema, funksiya. O‘zgaradigani — `useState` yoki store.' } },
  ],
}
