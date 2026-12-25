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
  title: 'Vite: yozgan kodingiz brauzerga qanday yetadi',
  intro: 'Brauzer `.vue` faylni ham, TypeScript’ni ham tushunmaydi. **Vite** ularni brauzer tushunadigan JavaScript’ga aylantiradi. U ikki xil ishlaydi:\n**Ishlab chiqishda (dev):** faqat so‘ralgan faylni o‘giradi — tez.\n**Saytga qo‘yishda (build):** hamma faylni yig‘ib, ortiqchasini tashlaydi — yengil.',
  facts: [['Dev', 'modul so‘ralganda o‘giriladi'], ['HMR', 'faqat o‘zgargan modul almashadi'], ['Build', 'Rolldown: tree-shaking, chunk, hash']],
  watch: ['Server ishga tushganda nechta faylingiz o‘giriladi?', 'Kod o‘zgarganda formaga yozilgan matn saqlanadimi?', 'Fayl nomidagi tushunarsiz harflar nima uchun kerak?'],
  nodes: N, seq: ['ed', 's', 'pl', 'dep', 'b', 'rd', 'cdn'],
  kinds: { req: ['So‘rov', 'amber'], js: ['JS / CSS', 'blue'], ws: ['WebSocket', 'violet'], out: ['Natija', 'green'], err: ['Xato', 'coral'] },
  variants: [
    {
      id: 'dev', label: 'Dev: birinchi ochilish',
      steps: [
        { t: 'npm run dev', d: '`npm run dev` yozdingiz, server bir soniyada tayyor. 600 ta faylingizdan **birortasi ham** hali o‘qilmadi. Faqat tayyor paketlar (vue, pinia) bir marta yig‘ib qo‘yildi.', m: [{ f: 's', t: 'dep', k: 'js', l: 'vue, pinia → 1 fayl', set: { dep: { fayl: 'vue.js, pinia.js' }, s: { 'o‘girilgan': 0 } } }], ask: { q: 'Nega paketlar oldindan yig‘iladi?', o: ['Litsenziya talab qilgani uchun', 'Ba’zi paket yuzlab mayda fayldan iborat — brauzer har biriga alohida so‘rov yuborardi'], a: 1, w: 'Masalan, `lodash-es` da 600 dan ortiq mayda fayl bor. Bittaga yig‘ilmasa, brauzer 600 ta so‘rov yuborardi.' } },
        { t: 'Brauzer sahifani ochdi', d: 'Brauzer `index.html` ni oldi. Unda bitta qator bor: `<script type="module" src="/src/main.ts">`. Qolgan fayllarni brauzer `import` larga qarab o‘zi so‘raydi.', m: [{ f: 'b', t: 's', k: 'req', l: 'GET /src/main.ts' }] },
        { t: 'So‘ralgan modul o‘giriladi', d: 'Brauzer `App.vue` ni so‘radi. Vite uni **shu paytda** JavaScript’ga aylantirib berdi: shablon — funksiyaga, TypeScript — oddiy JavaScript’ga.', m: [{ f: 's', t: 'pl', k: 'js', l: 'App.vue', p: [['<template>', '→ render funksiyasi'], ['<script setup lang="ts">', '→ tiplarsiz JS'], ['<style>', '→ alohida CSS modul']] }, { f: 'pl', t: 's', k: 'js', l: 'JS', set: { s: { 'o‘girilgan': 24 } } }, { f: 's', t: 'b', k: 'js', l: '24 ta modul' }] },
        { t: 'Ochilmagan sahifa o‘girilmaydi', d: '`Settings.vue` sahifasini hech kim ochmadi, shuning uchun Vite unga tegmadi. Loyiha 10 baravar kattalashsa ham ishga tushish tez qoladi.', m: [{ f: 'b', t: 's', k: 'req', l: 'faqat /board uchun' }] },
      ],
      end: { t: 'Ish — so‘rov bo‘yicha', d: 'Eski asboblar avval **hammasini** yig‘ib, keyin ko‘rsatardi. Vite avval ko‘rsatadi, kerakli faylni so‘ralganda o‘giradi.' },
    },
    {
      id: 'hmr', label: 'HMR: fayl o‘zgardi',
      steps: [
        { t: 'Rang almashtirildi', d: '`TaskCard.vue` da rangni o‘zgartirib saqladingiz. Brauzerda esa forma yarmigacha to‘ldirilgan.', set: { b: { forma: '“Hisobot…”' } }, m: [{ f: 'ed', t: 's', k: 'req', l: 'TaskCard.vue saqlandi' }] },
        { t: 'Kimga ta’sir qiladi?', d: 'Vite qaysi fayl qaysi biriga ulanganini biladi. `.vue` fayl o‘z o‘rnini **o‘zi almashtira oladi**, boshqa fayllarga tegish shart emas.', m: [{ f: 's', t: 'pl', k: 'js', l: 'faqat 1 fayl' }, { f: 'pl', t: 's', k: 'js', l: 'yangi JS' }] },
        { t: 'WebSocket orqali xabar', d: 'Brauzerga “faqat shu faylni almashtir” degan xabar bordi. Butun sahifa yangilanmaydi. Bu **HMR** (Hot Module Replacement) deyiladi.', m: [{ f: 's', t: 'b', k: 'ws', l: '{ type: "update" }', p: [['type', '"update"'], ['path', '/src/components/TaskCard.vue'], ['timestamp', '1766570000']] }, { f: 'b', t: 's', k: 'req', l: 'TaskCard.vue?t=1766…' }, { f: 's', t: 'b', k: 'js', l: '3 KB' }], ask: { q: 'Formadagi yarim yozilgan matn nima bo‘ladi?', o: ['O‘chib ketadi', 'Joyida qoladi'], a: 1, w: 'Sahifa yangilanmadi, faqat `TaskCard` qayta chizildi. Boshqa komponentlardagi yozuvlar joyida.' } },
        { t: 'main.ts o‘zgarsa-chi?', d: '`main.ts` ni esa almashtirib bo‘lmaydi: u butun dasturni ishga tushiradi. Bunday fayl o‘zgarsa, Vite sahifani to‘liq yangilaydi.', m: [{ f: 'ed', t: 's', k: 'req', l: 'main.ts saqlandi' }, { f: 's', t: 'b', k: 'ws', l: '{ type: "full-reload" }', set: { b: { forma: 'bo‘sh' } } }] },
      ],
      end: { t: '50 ms ichida ko‘rasiz', d: 'O‘zgarish shuncha tez ko‘rinishining sababi — bitta fayl almashadi. Har safar butun sahifa yangilanayotgan bo‘lsa, demak faylingizni almashtirib bo‘lmaydigan fayl ishlatyapti.' },
    },
    {
      id: 'build', label: 'Production build',
      steps: [
        { t: 'npm run build', d: '`npm run build`. Endi tezlik emas, **foydalanuvchi yuklaydigan hajm** muhim. Vite birinchi fayldan boshlab hamma `import` larni aylanib chiqadi.', m: [{ f: 's', t: 'rd', k: 'js', l: '612 modul', set: { rd: { kirdi: '612 modul · 3,1 MB' } } }] },
        { t: 'Tree-shaking', d: 'Hech kim chaqirmagan funksiyalar tashlab yuboriladi, bu **tree-shaking** deyiladi. `import { debounce } from \'lodash-es\'` yozilsa, 600 ta funksiyadan bittasi qoladi.', m: [{ f: 'rd', t: 'rd', k: 'js', l: 'ishlatilmagani tashlandi', set: { rd: { qoldi: '410 KB' } } }] },
        { t: 'Bo‘laklarga ajratish', d: 'Kod bo‘laklarga (**chunk**) ajratiladi: har `import()` — alohida fayl. Doskani ochgan odam sozlamalar sahifasining kodini yuklamaydi.', m: [{ f: 'rd', t: 'cdn', k: 'out', l: 'index, Settings, vendor', p: [['index-9f2c.js', '96 KB — hamma yuklaydi'], ['Settings-a1f3.js', '14 KB — faqat o‘sha sahifada'], ['index-77be.css', 'faqat ishlatilgan klasslar']] }] },
        { t: 'Nomdagi hash', d: 'Fayl nomidagi `9f2c` — uning mazmunidan hisoblangan belgi (**hash**). Mazmun o‘zgarsa, nom ham o‘zgaradi. Shuning uchun brauzerga “bu faylni bir yil saqla” deyish xavfsiz.', m: [{ f: 'b', t: 'cdn', k: 'req', l: 'index-9f2c.js' }, { f: 'cdn', t: 'b', k: 'out', l: 'immutable, 1 yil' }] },
        { t: 'Deploy’dan keyingi tuzoq', d: 'Foydalanuvchi saytni ertalab ochgan, siz tushda yangi versiyani qo‘ydingiz. U sozlamalarga o‘tmoqchi va brauzer **eski nomli** faylni so‘raydi — u endi yo‘q, 404.', mark: { cdn: 'bad' }, m: [{ f: 'b', t: 'cdn', k: 'req', l: 'Settings-a1f3.js' }, { f: 'cdn', t: 'b', k: 'err', l: '404' }], ask: { q: 'Eng oson himoya?', o: ['Hash’ni o‘chirib qo‘yish', 'Eski fayllarni bir necha kun saqlash va `vite:preloadError` da sahifani yangilash'], a: 1, w: 'Hash’siz nom bundan ham yomon: foydalanuvchi eski va yangi kod aralashmasini olib qoladi.' } },
      ],
      end: { t: 'Dev va build — ikki xil yo‘l', d: 'Ishlab chiqish va tayyor sayt ikki xil yig‘iladi. Shuning uchun serverga qo‘yishdan oldin `npm run preview` bilan aynan tayyor natijani ochib ko‘ring.' },
    },
  ],
}
