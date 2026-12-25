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
  title: 'Komponentning hayoti', nodes, kinds, intro: 'Komponent yaratiladi, sahifaga qo‘yiladi, ko‘p marta yangilanadi va olib tashlanadi. Har bosqichda nima mumkin va nima mumkin emasligi boshqacha.', watch: ['Serverda qaysi bosqichlar umuman yo‘q?', 'Komponent ketgandan keyin nima qoladi?'],
  variants: [
    { id: 'ssr', label: 'SSR bilan', steps: [
      { t: 'Serverda setup()', d: 'Nuxt sahifani serverda chizadi: `setup()` ishladi, HTML tayyor. Bu yerda `window` ham, `document` ham **yo‘q**.', m: [{ f: 'sv', t: 's', k: 'l', l: 'setup()' }, { f: 's', t: 'sv', k: 'h', l: '<li>Login…</li>' }] },
      { t: 'Brauzerda yana setup()', d: 'Hydration: xuddi shu kod brauzerda **ikkinchi marta** ishlaydi va tayyor HTML’ga ulanadi. Shuning uchun `setup()` ichida `Math.random()` — nomuvofiqlik.', mark: { sv: 'off' }, m: [{ f: 's', t: 'm', k: 'l', l: 'hydrate' }] },
      { t: 'onMounted — faqat brauzerda', d: 'DOM bor: fokus, o‘lchash, grafik, `localStorage`, `window` tinglovchisi — hammasi shu yerda.', mark: { m: 'ok' }, m: [{ f: 'm', t: 'w', k: 'on', l: 'addEventListener', set: { w: { keydown: '1 ta' } } }] },
      { t: 'Yangilanishlar', d: 'Holat har o‘zgarganda. `onUpdated` ichida holatni o‘zgartirmang — cheksiz aylanish.', m: [{ f: 'm', t: 'u', k: 'up', l: 'holat o‘zgardi' }, { f: 'u', t: 'm', k: 'up', l: 'DOM yangi' }] },
      { t: 'Olib tashlandi va tozalandi', d: 'Foydalanuvchi boshqa sahifaga o‘tdi. Nima ulagan bo‘lsangiz, shu yerda uzasiz.', m: [{ f: 'm', t: 'e', k: 'l', l: 'unmount' }, { f: 'e', t: 'w', k: 'off', l: 'removeEventListener', set: { w: { keydown: null } } }] },
    ], end: { t: 'Juftlik qoidasi', d: '`onMounted` da ulagan har narsaning `onUnmounted` da uzilishi bo‘lsin. VueUse buni o‘zi qiladi: `useEventListener`, `useIntervalFn`.' } },
    { id: 'leak', label: 'Tozalash unutilgan', bad: true, steps: [
      { t: 'Birinchi ochilish', d: '`setInterval` har 5 soniyada ro‘yxatni yangilaydi. Hammasi joyida.', m: [{ f: 's', t: 'm', k: 'l', l: 'mount' }, { f: 'm', t: 'w', k: 'on', l: 'setInterval', set: { w: { taymer: '1 ta' } } }] },
      { t: 'Boshqa sahifa, keyin yana shu', d: 'Komponent ketdi, taymer esa **qoldi**. Qaytib kirilganda ikkinchisi qo‘shildi.', m: [{ f: 'm', t: 'e', k: 'l', l: 'unmount' }, { f: 'm', t: 'w', k: 'no', l: 'yana setInterval', set: { w: { taymer: '2 ta' } } }] },
      { t: 'O‘ninchi marta', d: 'Endi har 5 soniyada **o‘nta** so‘rov ketyapti. Xotira o‘sadi, telefon qiziydi, API esa sizni cheklay boshlaydi.', mark: { w: 'bad' }, m: [{ f: 'w', t: 's', k: 'no', l: '10 ta so‘rov', set: { w: { taymer: '10 ta' } } }], ask: { q: '`onMounted` da yuklangan ma’lumot SSR’da nega muammo?', o: ['Ikki marta yuklanadi', 'Serverda umuman chaqirilmaydi: HTML bo‘sh ketadi', 'Muammo yo‘q'], a: 1, w: 'SSR foydasi yo‘qoladi. Nuxt’da ma’lumot — `useFetch` yoki `useAsyncData` bilan, `setup()` darajasida.' } },
    ], end: { t: 'Tekshirish usuli', d: 'Sahifaga besh marta kirib-chiqing va Network’ga qarang: so‘rovlar soni o‘sib boryaptimi?' } },
  ],
}
