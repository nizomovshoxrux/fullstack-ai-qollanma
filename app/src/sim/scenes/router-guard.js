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
  title: 'Vue Router: sahifaga kirishdan oldingi tekshiruvlar',
  intro: 'Vue Router — manzilga qarab kerakli sahifani ko‘rsatadigan kutubxona. Havola bosilganda sahifa darhol almashmaydi: avval **guard** deb ataladigan tekshiruvchi funksiyalar ishlaydi.\nHar guard uch javobdan birini beradi: “o‘tsin”, “o‘tmasin” (`false`) yoki “boshqa sahifaga bor”.',
  facts: [['Tartib', 'leave → beforeEach → beforeEnter → kod yuklash → beforeResolve → afterEach'], ['Guard javobi', 'hech narsa — davom, `false` — to‘xta, manzil — yo‘naltir']],
  watch: ['Manzil qatori aynan qaysi qadamda o‘zgaradi?', 'Sahifa kodi tekshiruvdan oldin yuklanadimi, keyinmi?', 'Ruxsat berilmasa, foydalanuvchi nima ko‘radi?'],
  nodes: N, seq: ['u', 'r', 'old', 'g', 'be', 'lz', 'v', 'a'],
  kinds: { ask: ['Savol', 'blue'], yes: ['Ruxsat', 'green'], no: ['To‘xtatish', 'coral'], load: ['Yuklash', 'violet'] },
  variants: [
    {
      id: 'ok', label: 'Kirgan foydalanuvchi',
      steps: [
        { t: 'Havola bosildi', d: '`<RouterLink to="/settings">` bosildi. Router shu manzilga qaysi sahifa to‘g‘ri kelishini ro‘yxatdan topdi. Manzil qatori **hali o‘zgarmadi**, bu hozircha faqat so‘rov.', m: [{ f: 'u', t: 'r', k: 'ask', l: '/settings', set: { r: { to: '/settings', meta: 'requiresAuth' } } }] },
        { t: 'Eski sahifadan ruxsat', d: 'Avval **ketilayotgan** sahifadan so‘raladi: saqlanmagan narsa bormi? Yo‘q ekan, funksiya hech narsa qaytarmadi — bu “o‘tsin” degani.', m: [{ f: 'r', t: 'old', k: 'ask', l: 'ketsam maylimi?' }, { f: 'old', t: 'r', k: 'yes', l: 'undefined' }] },
        { t: 'Global guard', d: '`beforeEach` — har o‘tishda ishlaydigan umumiy tekshiruv. Sahifa kirgan foydalanuvchini talab qiladi (`requiresAuth`), foydalanuvchi bor, roli ham mos. O‘tkazildi.', m: [{ f: 'r', t: 'g', k: 'ask', l: 'to.meta', p: [['to.meta.requiresAuth', 'true'], ['auth.user', '{ name: "Aziz", role: "admin" }'], ['return', 'undefined → davom']] }, { f: 'g', t: 'r', k: 'yes', l: 'davom' }] },
        { t: 'Route’ning o‘z guard’i', d: '`beforeEnter` — faqat shu sahifaning o‘z tekshiruvi. Ko‘p sahifalarda u yozilmaydi.', m: [{ f: 'r', t: 'be', k: 'ask', l: 'shu sahifa?' }, { f: 'be', t: 'r', k: 'yes', l: 'davom' }] },
        { t: 'Kod endi yuklanadi', d: 'Sahifa `() => import(\'./Settings.vue\')` deb ulangan, ya’ni kodi oldindan yuklanmagan. Brauzer uning faylini **endi** oladi.', m: [{ f: 'r', t: 'lz', k: 'load', l: 'Settings-a1f3.js' }, { f: 'lz', t: 'r', k: 'load', l: '14 KB' }], ask: { q: 'Nega kod tekshiruvdan keyin yuklanadi?', o: ['Tarmoq sekin bo‘lgani uchun', 'Ruxsat berilmasa, kodni yuklash behuda'], a: 1, w: 'Ruxsat berilmasa, fayl umuman so‘ralmaydi. Lekin bu **himoya emas**: faylni manzilini yozib to‘g‘ridan-to‘g‘ri ochish mumkin.' } },
        { t: 'Tasdiqlandi: URL va DOM', d: 'Hamma tekshiruv o‘tdi. Endi manzil qatori o‘zgaradi va `<RouterView>` turgan joyda yangi sahifa chiziladi.', m: [{ f: 'r', t: 'v', k: 'yes', l: 'URL + render', set: { r: { url: '/settings' }, v: { komponent: 'Settings' } } }] },
        { t: 'afterEach', d: '`afterEach` o‘tish tugagach ishlaydi, u hech narsani to‘xtata olmaydi. Bu yerda brauzer tabidagi sarlavha almashtiriladi va tashrif hisobga olinadi.', m: [{ f: 'r', t: 'a', k: 'yes', l: 'title, fokus' }] },
      ],
      end: { t: 'Avval ruxsat, keyin kod, oxirida URL', d: '“Tekshiruvim nega ishlamadi” yoki “sarlavha nega eski” degan savolga javob shu tartibda.' },
    },
    {
      id: 'login', label: 'Kirmagan', bad: true,
      steps: [
        { t: 'Xuddi shu havola', d: 'Foydalanuvchi tizimga kirmagan, lekin `/settings` ni ochmoqchi.', m: [{ f: 'u', t: 'r', k: 'ask', l: '/settings' }, { f: 'r', t: 'old', k: 'ask', l: 'ketsam?' }, { f: 'old', t: 'r', k: 'yes', l: 'davom' }] },
        { t: 'Guard boshqa manzil qaytardi', d: 'Guard `false` emas, **boshqa manzil** qaytardi: “kirish sahifasiga bor”. Router hozirgi o‘tishni bekor qilib, yangisini boshlaydi.', mark: { g: 'bad' }, m: [{ f: 'r', t: 'g', k: 'ask', l: 'user?' }, { f: 'g', t: 'r', k: 'no', l: '{ name: "login" }', p: [['name', '"login"'], ['query.next', '"/settings" — kirgach qaytish uchun']] }] },
        { t: 'Hammasi boshidan: /login', d: 'Yangi o‘tish ham `beforeEach` dan o‘tadi. `/login` hech qanday ruxsat talab qilmaydi, shuning uchun o‘tkazildi.', m: [{ f: 'r', t: 'g', k: 'ask', l: '/login' }, { f: 'g', t: 'r', k: 'yes', l: 'davom' }, { f: 'r', t: 'v', k: 'yes', l: 'Login sahifasi', set: { r: { url: '/login?next=/settings' }, v: { komponent: 'Login' } } }] },
        { t: 'Kirgandan keyin', d: 'Foydalanuvchi kirdi. Manzildagi `next` da u avval qayerga bormoqchi bo‘lgani yozilgan, o‘sha sahifaga qaytariladi.', m: [{ f: 'u', t: 'r', k: 'ask', l: 'next → /settings' }], ask: { q: 'Havolada `?next=https://yomon.uz` yozilgan bo‘lsa-chi?', o: ['Router baribir faqat ichki sahifaga o‘tadi', 'Tekshirmasangiz, foydalanuvchini begona saytga yuborib qo‘yasiz'], a: 1, w: 'Bu hujum **ochiq yo‘naltirish** deyiladi. `next` faqat `/` bilan boshlansin va `//` bilan boshlanmasin — shuni tekshiring.' } },
      ],
      end: { t: 'Guard — qulaylik, himoya emas', d: 'Brauzerdagi tekshiruvni foydalanuvchi chetlab o‘tishi mumkin. Ma’lumotni faqat **serverdagi** ruxsat tekshiruvi himoya qiladi. Guard esa odamga bo‘sh sahifa ko‘rsatmaslik uchun.' },
    },
    {
      id: 'dirty', label: 'Saqlanmagan forma', bad: true,
      steps: [
        { t: 'Formani to‘ldirib, chiqib ketmoqchi', d: 'Aziz vazifa matnini yozdi, lekin saqlamasdan boshqa havolani bosdi.', set: { old: { forma: 'dirty' } }, m: [{ f: 'u', t: 'r', k: 'ask', l: '/board' }] },
        { t: 'Eski sahifa to‘xtatdi', d: '`onBeforeRouteLeave` “Chiqasizmi?” deb so‘radi. Aziz “Yo‘q” dedi va funksiya `false` qaytardi. Qolgan tekshiruvlar **ishlamadi**.', mark: { old: 'bad' }, m: [{ f: 'r', t: 'old', k: 'ask', l: 'ketsam?' }, { f: 'old', t: 'r', k: 'no', l: 'false' }, { f: 'r', t: 'u', k: 'no', l: 'joyingizda qoldingiz' }], ask: { q: 'Aziz brauzer oynasini yopsa, bu guard ishlaydimi?', o: ['Ha', 'Yo‘q — u faqat router ichidagi o‘tishlar uchun'], a: 1, w: 'Guard faqat sayt ichidagi o‘tishlarni ko‘radi. Oynani yopish va sahifani yangilash uchun brauzerning `beforeunload` hodisasi kerak.' } },
      ],
      end: { t: 'URL ham o‘zgarmadi', d: 'O‘tish bekor qilindi: manzil ham, sahifa ham eski holatida, yozilgan matn joyida.' },
    },
    {
      id: 'loop', label: 'Cheksiz aylanish', bad: true,
      steps: [
        { t: 'Bitta unutilgan shart', d: 'Guard: “foydalanuvchi kirmagan bo‘lsa, kirish sahifasiga yubor”. Lekin kirish sahifasining **o‘ziga** ham “faqat kirganlar uchun” belgisi qo‘yib yuborilgan.', m: [{ f: 'u', t: 'r', k: 'ask', l: '/settings' }, { f: 'r', t: 'g', k: 'ask', l: '/settings' }, { f: 'g', t: 'r', k: 'no', l: '→ /login' }] },
        { t: 'Login ham rad etildi', d: 'Router `/login` ga o‘tmoqchi. Guard yana “kirmagan” deydi va yana `/login` ga yuboradi. Shunday aylanaveradi.', mark: { g: 'bad' }, m: [{ f: 'r', t: 'g', k: 'ask', l: '/login' }, { f: 'g', t: 'r', k: 'no', l: '→ /login' }, { f: 'r', t: 'g', k: 'ask', l: '/login' }, { f: 'g', t: 'r', k: 'no', l: '→ /login' }] },
        { t: 'Router to‘xtatdi', d: 'Router bir joyda aylanayotganini sezadi, konsolga ogohlantirish yozadi va to‘xtaydi. Foydalanuvchi esa bo‘sh oq sahifani ko‘radi.', mark: { v: 'bad' }, m: [{ f: 'r', t: 'v', k: 'no', l: 'infinite redirect' }] },
      ],
      end: { t: 'Maqsad sahifani tekshiring', d: '`/login` dan `requiresAuth` ni oling yoki guard’ga `to.name !== \'login\'` shartini qo‘shing.' },
    },
  ],
}
