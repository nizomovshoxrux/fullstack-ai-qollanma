// Vue komponent hayot sikli: server, brauzer va tozalash
const nodes = {
  sv: { label: 'Server', sub: 'SSR', icon: 'server', x: 6, y: 16, mx: 20, my: 8, c: 'violet' },
  s: { label: 'setup()', sub: 'holat, computed', icon: 'cog', x: 32, y: 50, mx: 74, my: 24, c: 'blue' },
  m: { label: 'onMounted', sub: 'DOM tayyor', icon: 'check', x: 56, y: 16, mx: 22, my: 44, c: 'green' },
  u: { label: 'onUpdated', sub: 'har o‘zgarishda', icon: 'loop', x: 91, y: 50, mx: 78, my: 62, c: 'amber' },
  e: { label: 'onUnmounted', sub: 'tozalash', icon: 'cog', x: 56, y: 88, mx: 24, my: 90, c: 'coral' },
  w: { label: 'window', sub: 'tinglovchi, taymer', icon: 'globe', x: 6, y: 88, mx: 80, my: 92, c: 'cyan' },
}
const kinds = { l: ['Hayot sikli', 'blue'], h: ['HTML', 'violet'], up: ['Yangilanish', 'amber'], on: ['Ulash', 'cyan'], off: ['Tozalash', 'green'], no: ['Sizib qoldi', 'coral'] }
export default {
  title: 'Komponentning hayoti: yaratilishdan o‘chirilishgacha', nodes, kinds, intro: '**Komponent** — sahifaning mustaqil bo‘lagi: kartochka, forma, menyu. U yaratiladi, sahifaga qo‘yiladi, ma’lumot o‘zgarganda yangilanadi va oxirida olib tashlanadi. Har bosqichda bajariladigan kodni Vue’ga berib qo‘yish mumkin, bunday funksiyalar **lifecycle hook** deyiladi: `onMounted`, `onUnmounted`.', watch: ['Serverda qaysi bosqichlar umuman bo‘lmaydi?', 'Komponent olib tashlangandan keyin nima ishlab qolishi mumkin?'],
  variants: [
    { id: 'ssr', label: 'SSR bilan', steps: [
      { t: 'Serverda setup()', d: 'Nuxt sahifani avval serverda tayyorlaydi. `setup()` — komponentning asosiy kodi — serverda ishladi va HTML tayyor bo‘ldi. Serverda brauzer yo‘q: `window` va `document` dan foydalanib bo‘lmaydi.', m: [{ f: 'sv', t: 's', k: 'l', l: 'setup()' }, { f: 's', t: 'sv', k: 'h', l: '<li>Login…</li>' }] },
      { t: 'Brauzerda yana setup()', d: 'HTML brauzerga keldi, endi unga tugmalar ishlashi uchun JavaScript ulanadi. Buning uchun `setup()` brauzerda **ikkinchi marta** ishlaydi. Bu **hydration** deyiladi. Ichida `Math.random()` bo‘lsa, ikki natija har xil chiqadi va xato beradi.', mark: { sv: 'off' }, m: [{ f: 's', t: 'm', k: 'l', l: 'hydrate' }] },
      { t: 'onMounted — faqat brauzerda', d: 'Elementlar sahifada paydo bo‘ldi. `onMounted` faqat brauzerda ishlaydi: maydonga fokus berish, grafik chizish, `localStorage` va `window` bilan ishlash shu yerda.', mark: { m: 'ok' }, m: [{ f: 'm', t: 'w', k: 'on', l: 'addEventListener', set: { w: { keydown: '1 ta' } } }] },
      { t: 'Yangilanishlar', d: 'Ma’lumot har o‘zgarganda komponent qayta chiziladi va `onUpdated` ishlaydi. Uning ichida ma’lumotni o‘zgartirmang: u yana yangilanishga sabab bo‘ladi va to‘xtovsiz aylanadi.', m: [{ f: 'm', t: 'u', k: 'up', l: 'holat o‘zgardi' }, { f: 'u', t: 'm', k: 'up', l: 'DOM yangi' }] },
      { t: 'Olib tashlandi va tozalandi', d: 'Foydalanuvchi boshqa sahifaga o‘tdi, komponent olib tashlandi. O‘zingiz ishga tushirgan taymer va tinglovchilarni `onUnmounted` da to‘xtatasiz.', m: [{ f: 'm', t: 'e', k: 'l', l: 'unmount' }, { f: 'e', t: 'w', k: 'off', l: 'removeEventListener', set: { w: { keydown: null } } }] },
    ], end: { t: 'Nimani yoqsangiz, o‘shani o‘chiring', d: '`onMounted` da boshlangan har narsaning `onUnmounted` da to‘xtatilishi bo‘lsin. VueUse kutubxonasi buni o‘zi bajaradi: `useEventListener`, `useIntervalFn`.' } },
    { id: 'leak', label: 'Tozalash unutilgan', bad: true, steps: [
      { t: 'Birinchi ochilish', d: '`setInterval` har 5 soniyada ro‘yxatni yangilab turadi. Hozircha hammasi joyida.', m: [{ f: 's', t: 'm', k: 'l', l: 'mount' }, { f: 'm', t: 'w', k: 'on', l: 'setInterval', set: { w: { taymer: '1 ta' } } }] },
      { t: 'Boshqa sahifa, keyin yana shu', d: 'Foydalanuvchi sahifadan chiqdi, komponent yo‘q. Taymer esa **ishlab qoldi**, uni hech kim to‘xtatmadi. Qaytib kirilganda yana bitta taymer qo‘shildi.', m: [{ f: 'm', t: 'e', k: 'l', l: 'unmount' }, { f: 'm', t: 'w', k: 'no', l: 'yana setInterval', set: { w: { taymer: '2 ta' } } }] },
      { t: 'O‘ninchi marta', d: 'O‘ninchi kirishdan keyin har 5 soniyada **o‘nta** so‘rov ketyapti. Xotira to‘lyapti, telefon qiziyapti, server esa “juda ko‘p so‘rov” deb cheklay boshlaydi.', mark: { w: 'bad' }, m: [{ f: 'w', t: 's', k: 'no', l: '10 ta so‘rov', set: { w: { taymer: '10 ta' } } }], ask: { q: 'Ma’lumotni `onMounted` ichida yuklash serverda tayyorlanadigan sahifa (SSR) uchun nega yomon?', o: ['Ikki marta yuklanadi', 'Serverda umuman chaqirilmaydi: HTML bo‘sh ketadi', 'Muammo yo‘q'], a: 1, w: '`onMounted` serverda ishlamaydi, shuning uchun foydalanuvchiga ma’lumotsiz sahifa boradi. Nuxt’da ma’lumotni `useFetch` yoki `useAsyncData` bilan oling.' } },
    ], end: { t: 'O‘zingiz tekshirib ko‘ring', d: 'Sahifaga besh marta kirib-chiqing va DevTools → Network’ga qarang. So‘rovlar soni oshib borayotgan bo‘lsa, taymer to‘xtatilmagan.' } },
  ],
}
