// Vue render mexanizmi: shablon → render funksiyasi → VNode → DOM
const nodes = {
  t: { label: 'TaskItem.vue', sub: '<template>', icon: 'file', x: 6, y: 18, mx: 20, my: 8, c: 'green' },
  k: { label: 'Kompilyator', sub: 'Vite plagini', icon: 'cog', x: 34, y: 18, mx: 78, my: 22, c: 'violet' },
  s: { label: 'Holat', sub: 'ref, props', icon: 'sliders', x: 6, y: 86, mx: 20, my: 88, c: 'amber' },
  r: { label: 'render()', sub: 'effekt', icon: 'loop', x: 38, y: 68, mx: 48, my: 50, c: 'teal' },
  v: { label: 'VNode', sub: 'yengil daraxt', icon: 'tree', x: 66, y: 68, mx: 80, my: 72, c: 'blue' },
  d: { label: 'DOM', sub: 'ekran', icon: 'browser', x: 93, y: 34, mx: 50, my: 94, c: 'green' },
}
export default {
  title: 'Vue komponentni qanday chizadi', intro: 'Shablon — HTML emas. U build paytida **funksiyaga** aylanadi, funksiya esa holatni o‘qib, sahifa tavsifini qaytaradi.', nodes,
  watch: ['Kompilyator brauzerda ishlaydimi?', 'Holat o‘zgarganda DOM’ning qancha qismi yangilanadi?'],
  kinds: { b: ['Build', 'violet'], r: ['O‘qish (track)', 'amber'], v: ['VNode', 'blue'], p: ['Patch', 'green'], w: ['O‘zgarish (trigger)', 'coral'] },
  variants: [
    { id: 'first', label: 'Birinchi chizish', steps: [
      { t: 'Build: shablon → funksiya', d: 'Vite plaginida bo‘ladi, brauzerga tayyor funksiya boradi. O‘zgarmaydigan qismlar **statik** deb belgilanadi.', m: [{ f: 't', t: 'k', k: 'b', l: '<li>{{ title }}</li>' }, { f: 'k', t: 'r', k: 'b', l: 'render()', p: [['js', "`h('li', title.value)`"]] }] },
      { t: 'render() holatni o‘qidi', d: 'O‘qilgan har qiymat **yozib olinadi**: “bu komponent `title` ga bog‘liq”. O‘qilmagani — yozilmaydi.', m: [{ f: 's', t: 'r', k: 'r', l: 'title', set: { s: { title: 'kuzatuvchi: 1' } } }] },
      { t: 'VNode → DOM', d: 'VNode — oddiy obyekt: teg, atributlar, bolalar. Birinchi marta undan haqiqiy DOM yaratiladi (`mount`).', m: [{ f: 'r', t: 'v', k: 'v', l: "{ type: 'li' }" }, { f: 'v', t: 'd', k: 'p', l: 'createElement' }] },
    ], end: { t: 'Siz holatni yozasiz, Vue — qadamlarni', d: '`document.createElement` qatorlari yo‘q. Lekin ular bor: Vue yozadi.' } },
    { id: 'upd', label: 'Holat o‘zgardi', steps: [
      { t: 'title.value = …', d: '`title` ni kim o‘qiganini Vue biladi. Faqat **o‘sha** komponentlar yangilash navbatiga qo‘yiladi.', m: [{ f: 's', t: 'r', k: 'w', l: 'trigger', set: { s: { title: '“Yangi nom”' } } }] },
      { t: 'Yangi VNode, eskisi bilan solishtirish', d: 'Render qayta ishladi. Kompilyator belgisi tufayli statik qismlar **umuman solishtirilmaydi**.', m: [{ f: 'r', t: 'v', k: 'v', l: 'yangi daraxt' }] },
      { t: 'Faqat farqi yoziladi', d: 'DOM’da bitta matn o‘zgardi. Fokus, scroll, kiritilgan matn joyida qoldi — element qayta yaratilmadi.', m: [{ f: 'v', t: 'd', k: 'p', l: 'textContent' }], ask: { q: 'Bitta funksiyada `title` ni uch marta o‘zgartirdingiz. Nechta render bo‘ladi?', o: ['Uchta', 'Bitta: yangilash microtask’da yig‘iladi', 'Birorta ham'], a: 1, w: 'Shuning uchun yangilangan DOM’ni darhol o‘qimoqchi bo‘lsangiz — `await nextTick()`.' } },
    ], end: { t: 'Vapor Mode bu yo‘lni qisqartiradi', d: 'Vue 3.6’da ixtiyoriy: VNode bosqichi yo‘q, kompilyator to‘g‘ridan-to‘g‘ri DOM buyruqlarini yozadi. 2026-yil dekabrda hali RC.' } },
    { id: 'key', label: ':key yo‘q', bad: true, steps: [
      { t: 'Ro‘yxat boshiga element qo‘shildi', d: '`v-for` da `:key` indeks yoki umuman yo‘q. Vue qatorlarni **o‘rni** bo‘yicha solishtiradi: 1-chi bilan 1-chi.', m: [{ f: 's', t: 'r', k: 'w', l: 'unshift(yangi)' }, { f: 'r', t: 'v', k: 'v', l: '[yangi, A, B]' }] },
      { t: 'Hammasi “o‘zgargan”', d: 'Har qatorning matni almashtirildi. Yozib turgan `<input>` esa joyida qoldi — endi u **boshqa** vazifaga tegishli.', mark: { d: 'bad' }, m: [{ f: 'v', t: 'd', k: 'w', l: '2 patch + 1 insert' }] },
      { t: ':key="task.id"', d: 'Endi Vue A va B ni **tanidi**: ularni surdi, bitta yangi element qo‘shdi. Fokus va matn egasi bilan qoldi.', mark: { d: 'ok' }, m: [{ f: 'r', t: 'v', k: 'v', l: '[N, A, B] · key' }, { f: 'v', t: 'd', k: 'p', l: '1 ta insert' }] },
    ], end: { t: 'Kalit — elementning ismi', d: 'Bazadagi `id` ni bering. Indeks — kalit emas: ro‘yxat surilsa, u ham suriladi.' } },
  ],
}
