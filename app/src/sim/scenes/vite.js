// Vite: dev server, HMR va production build
const N = {
  ed: { label: 'Muharrir', sub: 'TaskCard.vue', icon: 'pencil', x: 8, y: 18, mx: 18, my: 8 },
  s: { label: 'Vite server', sub: 'localhost:5173', icon: 'zap', x: 38, y: 18, mx: 72, my: 8, c: 'violet' },
  pl: { label: 'Plaginlar', sub: 'Vue, Tailwind, TS', icon: 'tool', x: 68, y: 18, mx: 72, my: 34, c: 'amber' },
  dep: { label: 'Tayyor paketlar', sub: 'node_modules/.vite', icon: 'layers', x: 92, y: 44, mx: 24, my: 34 },
  b: { label: 'Brauzer', sub: 'native ES modullar', icon: 'browser', x: 38, y: 80, mx: 24, my: 62, c: 'blue' },
  rd: { label: 'Rolldown', sub: 'vite build', icon: 'cog', x: 66, y: 80, mx: 72, my: 62, c: 'coral' },
  cdn: { label: 'dist/ → CDN', sub: 'hash’li fayllar', icon: 'globe', x: 92, y: 80, mx: 48, my: 88, c: 'teal' },
}
export default {
  title: 'Vite: dev’da nega tez, build’da nima qiladi',
  intro: 'Bitta asbob, ikki xil ish. Dev’da Vite loyihani **yig‘maydi** — brauzer so‘ragan faylni o‘girib beradi. Build’da esa hammasini yig‘ib, keraksizini tashlaydi.',
  facts: [['Dev', 'modul so‘ralganda o‘giriladi'], ['HMR', 'faqat o‘zgargan modul almashadi'], ['Build', 'Rolldown: tree-shaking, chunk, hash']],
  watch: ['Server ishga tushganda nechta fayl o‘giriladi?', 'HMR’da formadagi matn saqlanadimi?', 'Fayl nomidagi hash nimaga kerak?'],
  nodes: N, seq: ['ed', 's', 'pl', 'dep', 'b', 'rd', 'cdn'],
  kinds: { req: ['So‘rov', 'amber'], js: ['JS / CSS', 'blue'], ws: ['WebSocket', 'violet'], out: ['Natija', 'green'], err: ['Xato', 'coral'] },
  variants: [
    {
      id: 'dev', label: 'Dev: birinchi ochilish',
      steps: [
        { t: 'npm run dev', d: 'Server bir soniyaga yetmasdan tayyor. Sizning 600 ta faylingizdan **birortasi ham** hali o‘qilmadi. Faqat paketlar (vue, pinia) bir marta oldindan yig‘ib qo‘yildi.', m: [{ f: 's', t: 'dep', k: 'js', l: 'vue, pinia → 1 fayl', set: { dep: { fayl: 'vue.js, pinia.js' }, s: { 'o‘girilgan': 0 } } }], ask: { q: 'Nega paketlar oldindan yig‘iladi?', o: ['Litsenziya talab qilgani uchun', 'Ba’zi paket yuzlab mayda fayldan iborat — brauzer har biriga alohida so‘rov yuborardi'], a: 1, w: 'Masalan, `lodash-es` da 600 dan ortiq fayl bor. Bitta faylga yig‘ilsa — bitta so‘rov.' } },
        { t: 'Brauzer sahifani ochdi', d: '`index.html` ichida bitta `<script type="module" src="/src/main.ts">`. Qolganini brauzerning o‘zi `import` lar bo‘yicha so‘raydi.', m: [{ f: 'b', t: 's', k: 'req', l: 'GET /src/main.ts' }] },
        { t: 'So‘ralgan modul o‘giriladi', d: 'Brauzer TypeScript va `.vue` ni tushunmaydi. Plaginlar faylni **shu so‘rov uchun** JS’ga o‘giradi.', m: [{ f: 's', t: 'pl', k: 'js', l: 'App.vue', p: [['<template>', '→ render funksiyasi'], ['<script setup lang="ts">', '→ tiplarsiz JS'], ['<style>', '→ alohida CSS modul']] }, { f: 'pl', t: 's', k: 'js', l: 'JS', set: { s: { 'o‘girilgan': 24 } } }, { f: 's', t: 'b', k: 'js', l: '24 ta modul' }] },
        { t: 'Ochilmagan sahifa o‘girilmaydi', d: '`Settings.vue` lazy route — uni hech kim ochmadi, demak Vite unga tegmadi. Loyiha 10 baravar o‘ssa ham ishga tushish deyarli shu tezlikda qoladi.', m: [{ f: 'b', t: 's', k: 'req', l: 'faqat /board uchun' }] },
      ],
      end: { t: 'Ish — so‘rov bo‘yicha', d: 'Eski bundler’lar avval **hammasini** yig‘ib, keyin ko‘rsatardi. Vite buni teskari qildi: avval ko‘rsatadi, keragini yo‘l-yo‘lakay o‘giradi.' },
    },
    {
      id: 'hmr', label: 'HMR: fayl o‘zgardi',
      steps: [
        { t: 'Rang almashtirildi', d: 'Siz `TaskCard.vue` ni saqladingiz. Brauzerda esa forma yarmigacha to‘ldirilgan.', set: { b: { forma: '“Hisobot…”' } }, m: [{ f: 'ed', t: 's', k: 'req', l: 'TaskCard.vue saqlandi' }] },
        { t: 'Kimga ta’sir qiladi?', d: 'Vite modullar grafidan shu faylni kim import qilganini biladi. `.vue` fayl yangilanishni **o‘zi qabul qiladi** — yuqoriga chiqish shart emas.', m: [{ f: 's', t: 'pl', k: 'js', l: 'faqat 1 fayl' }, { f: 'pl', t: 's', k: 'js', l: 'yangi JS' }] },
        { t: 'WebSocket orqali xabar', d: 'Brauzer butun sahifani emas, bitta modulni qaytadan import qiladi.', m: [{ f: 's', t: 'b', k: 'ws', l: '{ type: "update" }', p: [['type', '"update"'], ['path', '/src/components/TaskCard.vue'], ['timestamp', '1766570000']] }, { f: 'b', t: 's', k: 'req', l: 'TaskCard.vue?t=1766…' }, { f: 's', t: 'b', k: 'js', l: '3 KB' }], ask: { q: 'Formadagi yarim yozilgan matn nima bo‘ladi?', o: ['O‘chib ketadi', 'Joyida qoladi'], a: 1, w: 'Sahifa yangilanmadi, boshqa komponentlar holati tegilmadi. Faqat `TaskCard` qayta chizildi.' } },
        { t: 'main.ts o‘zgarsa-chi?', d: '`main.ts` ni hech kim “qabul qilmaydi”: u ilovani ishga tushiradi. Zanjir ildizgacha yetdi — Vite butun sahifani yangilaydi.', m: [{ f: 'ed', t: 's', k: 'req', l: 'main.ts saqlandi' }, { f: 's', t: 'b', k: 'ws', l: '{ type: "full-reload" }', set: { b: { forma: 'bo‘sh' } } }] },
      ],
      end: { t: '50 ms ichida ko‘rasiz', d: 'HMR tezligi loyiha hajmiga emas, o‘zgargan modulga bog‘liq. HMR to‘satdan butun sahifani yangilay boshlasa — modulni kimdir “qabul qilmaydigan” fayldan import qilgansiz.' },
    },
    {
      id: 'build', label: 'Production build',
      steps: [
        { t: 'npm run build', d: 'Endi tezlik emas, **foydalanuvchi yuklaydigan hajm** muhim. Vite kirish nuqtasidan boshlab butun import grafini aylanib chiqadi.', m: [{ f: 's', t: 'rd', k: 'js', l: '612 modul', set: { rd: { kirdi: '612 modul · 3,1 MB' } } }] },
        { t: 'Tree-shaking', d: 'Hech kim chaqirmagan funksiya tashlab yuboriladi. `import { debounce } from \'lodash-es\'` — 600 tadan bittasi qoladi.', m: [{ f: 'rd', t: 'rd', k: 'js', l: 'ishlatilmagani tashlandi', set: { rd: { qoldi: '410 KB' } } }] },
        { t: 'Bo‘laklarga ajratish', d: 'Har `import()` — alohida fayl (chunk). `/board` ni ochgan odam `Settings` kodini yuklamaydi.', m: [{ f: 'rd', t: 'cdn', k: 'out', l: 'index, Settings, vendor', p: [['index-9f2c.js', '96 KB — hamma yuklaydi'], ['Settings-a1f3.js', '14 KB — faqat o‘sha sahifada'], ['index-77be.css', 'faqat ishlatilgan klasslar']] }] },
        { t: 'Nomdagi hash', d: 'Fayl mazmuni o‘zgarsa, nomi ham o‘zgaradi. Shuning uchun CDN’ga “bir yil saqla” deyish xavfsiz, `index.html` ga esa — “har safar tekshir”.', m: [{ f: 'b', t: 'cdn', k: 'req', l: 'index-9f2c.js' }, { f: 'cdn', t: 'b', k: 'out', l: 'immutable, 1 yil' }] },
        { t: 'Deploy’dan keyingi tuzoq', d: 'Kimdir sahifani ertalab ochgan, siz tushda deploy qildingiz. U `Settings` ga o‘tadi va **eski nomli** faylni so‘raydi.', mark: { cdn: 'bad' }, m: [{ f: 'b', t: 'cdn', k: 'req', l: 'Settings-a1f3.js' }, { f: 'cdn', t: 'b', k: 'err', l: '404' }], ask: { q: 'Eng oson himoya?', o: ['Hash’ni o‘chirib qo‘yish', 'Eski fayllarni bir necha kun saqlash va `vite:preloadError` da sahifani yangilash'], a: 1, w: 'Hash’siz nomda foydalanuvchi keshdagi eski va yangi kod aralashmasini oladi — bu yomonroq.' } },
      ],
      end: { t: 'Dev va build — ikki xil yo‘l', d: 'Shuning uchun deploy’dan oldin `npm run preview` bilan aynan `dist/` ni sinang: ba’zi xatolar faqat yig‘ilgan kodda chiqadi.' },
    },
  ],
}
