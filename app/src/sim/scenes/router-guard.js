// Vue Router: navigatsiya guard’lari tartibi
const N = {
  u: { label: 'Aziz', sub: 'havolani bosdi', icon: 'user', x: 6, y: 50, mx: 16, my: 8 },
  r: { label: 'Router', sub: 'URL → route', icon: 'router', x: 31, y: 50, mx: 62, my: 8, c: 'blue' },
  old: { label: 'Eski sahifa', sub: 'onBeforeRouteLeave', icon: 'pencil', x: 58, y: 14, mx: 22, my: 36, c: 'amber' },
  g: { label: 'beforeEach', sub: 'global guard', icon: 'shield', x: 87, y: 14, mx: 78, my: 36, c: 'coral' },
  be: { label: 'beforeEnter', sub: 'shu route’niki', icon: 'key', x: 58, y: 50, mx: 22, my: 62, c: 'coral' },
  lz: { label: 'Sahifa kodi', sub: 'import() · chunk', icon: 'box', x: 87, y: 50, mx: 78, my: 62, c: 'violet' },
  v: { label: 'Yangi sahifa', sub: '<RouterView>', icon: 'browser', x: 58, y: 86, mx: 22, my: 88, c: 'teal' },
  a: { label: 'afterEach', sub: 'sarlavha, fokus', icon: 'flag', x: 87, y: 86, mx: 78, my: 88, c: 'teal' },
}
export default {
  title: 'Vue Router: havola bosilgandan sahifa chiqquncha',
  intro: 'Havola bosilganda sahifa darhol almashmaydi. Router avval bir nechta “qorovul”dan ruxsat so‘raydi. Bittasi `false` yoki boshqa manzil qaytarsa — yo‘l o‘sha yerda o‘zgaradi.',
  facts: [['Tartib', 'leave → beforeEach → beforeEnter → kod yuklash → beforeResolve → afterEach'], ['Guard javobi', 'hech narsa — davom, `false` — to‘xta, manzil — yo‘naltir']],
  watch: ['URL qaysi qadamda o‘zgaradi?', 'Sahifa kodi guard’lardan oldinmi, keyinmi yuklanadi?', 'Rad etilsa nima bo‘ladi?'],
  nodes: N, seq: ['u', 'r', 'old', 'g', 'be', 'lz', 'v', 'a'],
  kinds: { ask: ['Savol', 'blue'], yes: ['Ruxsat', 'green'], no: ['To‘xtatish', 'coral'], load: ['Yuklash', 'violet'] },
  variants: [
    {
      id: 'ok', label: 'Kirgan foydalanuvchi',
      steps: [
        { t: 'Havola bosildi', d: '`<RouterLink to="/settings">` bosildi. Router manzilni route’lar ro‘yxatidan topdi. **URL hali o‘zgarmadi** — navigatsiya faqat “so‘ralgan”.', m: [{ f: 'u', t: 'r', k: 'ask', l: '/settings', set: { r: { to: '/settings', meta: 'requiresAuth' } } }] },
        { t: 'Eski sahifadan ruxsat', d: 'Birinchi bo‘lib **ketilayotgan** sahifa so‘raladi: saqlanmagan narsa bormi? Forma toza — hech narsa qaytmadi, ya’ni “davom et”.', m: [{ f: 'r', t: 'old', k: 'ask', l: 'ketsam maylimi?' }, { f: 'old', t: 'r', k: 'yes', l: 'undefined' }] },
        { t: 'Global guard', d: '`beforeEach` har navigatsiyada ishlaydi: route `requiresAuth` talab qiladi, foydalanuvchi bor, roli mos.', m: [{ f: 'r', t: 'g', k: 'ask', l: 'to.meta', p: [['to.meta.requiresAuth', 'true'], ['auth.user', '{ name: "Aziz", role: "admin" }'], ['return', 'undefined → davom']] }, { f: 'g', t: 'r', k: 'yes', l: 'davom' }] },
        { t: 'Route’ning o‘z guard’i', d: '`beforeEnter` — faqat shu sahifaga tegishli tekshiruv. Ko‘p route’larda u umuman yo‘q.', m: [{ f: 'r', t: 'be', k: 'ask', l: 'shu sahifa?' }, { f: 'be', t: 'r', k: 'yes', l: 'davom' }] },
        { t: 'Kod endi yuklanadi', d: 'Sahifa komponenti `() => import(\'./Settings.vue\')` bilan yozilgan — brauzer uning faylini **shu paytda** oladi.', m: [{ f: 'r', t: 'lz', k: 'load', l: 'Settings-a1f3.js' }, { f: 'lz', t: 'r', k: 'load', l: '14 KB' }], ask: { q: 'Nega kod guard’lardan keyin yuklanadi?', o: ['Tarmoq sekin bo‘lgani uchun', 'Ruxsat berilmasa, kodni yuklash behuda'], a: 1, w: 'Ruxsat yo‘q bo‘lsa, fayl umuman so‘ralmaydi. Lekin bu **himoya emas**: faylni to‘g‘ridan-to‘g‘ri manzili bilan ochsa bo‘ladi.' } },
        { t: 'Tasdiqlandi: URL va DOM', d: '`beforeResolve` dan so‘ng navigatsiya **tasdiqlanadi**: manzil qatori o‘zgaradi, `<RouterView>` yangi komponentni chizadi.', m: [{ f: 'r', t: 'v', k: 'yes', l: 'URL + render', set: { r: { url: '/settings' }, v: { komponent: 'Settings' } } }] },
        { t: 'afterEach', d: 'Endi hech narsani to‘xtatib bo‘lmaydi. Shu yerda sahifa sarlavhasi, analitika va fokusni yangi sahifa sarlavhasiga o‘tkazish turadi.', m: [{ f: 'r', t: 'a', k: 'yes', l: 'title, fokus' }] },
      ],
      end: { t: 'Avval ruxsat, keyin kod, oxirida URL', d: 'Shu tartibni bilsangiz “nega guard ishlamayapti” va “nega sarlavha eski” degan savollarga darhol javob topasiz.' },
    },
    {
      id: 'login', label: 'Kirmagan', bad: true,
      steps: [
        { t: 'Xuddi shu havola', d: 'Foydalanuvchi tizimga kirmagan, `/settings` ni ochmoqchi.', m: [{ f: 'u', t: 'r', k: 'ask', l: '/settings' }, { f: 'r', t: 'old', k: 'ask', l: 'ketsam?' }, { f: 'old', t: 'r', k: 'yes', l: 'davom' }] },
        { t: 'Guard boshqa manzil qaytardi', d: 'Guard `false` emas, **manzil** qaytardi. Router joriy navigatsiyani tashlab, yangisini boshlaydi.', mark: { g: 'bad' }, m: [{ f: 'r', t: 'g', k: 'ask', l: 'user?' }, { f: 'g', t: 'r', k: 'no', l: '{ name: "login" }', p: [['name', '"login"'], ['query.next', '"/settings" — kirgach qaytish uchun']] }] },
        { t: 'Hammasi boshidan: /login', d: 'Yangi navigatsiya yana `beforeEach` dan o‘tadi. `/login` himoyalanmagan — o‘tkazdi.', m: [{ f: 'r', t: 'g', k: 'ask', l: '/login' }, { f: 'g', t: 'r', k: 'yes', l: 'davom' }, { f: 'r', t: 'v', k: 'yes', l: 'Login sahifasi', set: { r: { url: '/login?next=/settings' }, v: { komponent: 'Login' } } }] },
        { t: 'Kirgandan keyin', d: 'Parol to‘g‘ri kiritildi — `next` dagi manzilga qaytamiz.', m: [{ f: 'u', t: 'r', k: 'ask', l: 'next → /settings' }], ask: { q: '`?next=https://yomon.uz` bo‘lsa-chi?', o: ['Router baribir faqat ichki sahifaga o‘tadi', 'Tekshirmasangiz, foydalanuvchini begona saytga yuborib qo‘yasiz'], a: 1, w: 'Bu “ochiq yo‘naltirish”. `next` faqat `/` bilan boshlanib, `//` bilan boshlanmasligini tekshiring.' } },
      ],
      end: { t: 'Guard — qulaylik, himoya emas', d: 'Brauzerdagi tekshiruvni chetlab o‘tish mumkin. Ma’lumotni faqat **API’dagi** avtorizatsiya himoya qiladi; guard esa foydalanuvchini bo‘sh sahifadan qutqaradi.' },
    },
    {
      id: 'dirty', label: 'Saqlanmagan forma', bad: true,
      steps: [
        { t: 'Formani to‘ldirib, chiqib ketmoqchi', d: 'Aziz vazifa matnini yozdi-yu, saqlamasdan havolani bosdi.', set: { old: { forma: 'dirty' } }, m: [{ f: 'u', t: 'r', k: 'ask', l: '/board' }] },
        { t: 'Eski sahifa to‘xtatdi', d: '`onBeforeRouteLeave` “Chiqasizmi?” deb so‘radi. Aziz “Yo‘q” dedi — funksiya `false` qaytardi. Qolgan guard’lar **ishlamadi**.', mark: { old: 'bad' }, m: [{ f: 'r', t: 'old', k: 'ask', l: 'ketsam?' }, { f: 'old', t: 'r', k: 'no', l: 'false' }, { f: 'r', t: 'u', k: 'no', l: 'joyingizda qoldingiz' }], ask: { q: 'Aziz brauzer oynasini yopsa, bu guard ishlaydimi?', o: ['Ha', 'Yo‘q — u faqat router ichidagi o‘tishlar uchun'], a: 1, w: 'Oynani yopish va sahifani yangilash uchun alohida `beforeunload` hodisasi kerak.' } },
      ],
      end: { t: 'URL ham o‘zgarmadi', d: 'Navigatsiya bekor bo‘lgani uchun manzil qatori va sahifa eski holatda. Yozilgan matn joyida.' },
    },
    {
      id: 'loop', label: 'Cheksiz aylanish', bad: true,
      steps: [
        { t: 'Bitta unutilgan shart', d: 'Guard: “foydalanuvchi yo‘q bo‘lsa — login’ga”. Lekin login sahifasining **o‘zi** ham `requiresAuth` bilan belgilab qo‘yilgan.', m: [{ f: 'u', t: 'r', k: 'ask', l: '/settings' }, { f: 'r', t: 'g', k: 'ask', l: '/settings' }, { f: 'g', t: 'r', k: 'no', l: '→ /login' }] },
        { t: 'Login ham rad etildi', d: 'Yangi navigatsiya `/login` ga. Guard yana “user yo‘q” deydi va yana `/login` ga yuboradi.', mark: { g: 'bad' }, m: [{ f: 'r', t: 'g', k: 'ask', l: '/login' }, { f: 'g', t: 'r', k: 'no', l: '→ /login' }, { f: 'r', t: 'g', k: 'ask', l: '/login' }, { f: 'g', t: 'r', k: 'no', l: '→ /login' }] },
        { t: 'Router to‘xtatdi', d: 'Dev rejimida router aylanani sezadi va konsolga ogohlantirish yozib, navigatsiyani uzadi. Sahifa esa oq bo‘lib qoladi.', mark: { v: 'bad' }, m: [{ f: 'r', t: 'v', k: 'no', l: 'infinite redirect' }] },
      ],
      end: { t: 'Maqsad sahifani tekshiring', d: '`requiresAuth` ni login’dan oling yoki guard’da `to.name !== \'login\'` shartini qo‘shing.' },
    },
  ],
}
