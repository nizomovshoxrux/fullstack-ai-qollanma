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
  title: 'Vue sahifani qanday chizadi va yangilaydi', intro: '`<template>` ichida yozganingiz HTML’ga o‘xshaydi, lekin u HTML emas. Loyiha yig‘ilganda u **funksiyaga** aylanadi. Funksiya ma’lumotni o‘qiydi va “sahifa mana bunday ko‘rinsin” degan tavsif beradi. Vue shu tavsifga qarab haqiqiy sahifani o‘zgartiradi.\n**DOM** — sahifaning brauzer xotirasidagi ko‘rinishi. **VNode** — shu tavsif, oddiy obyekt.', nodes,
  watch: ['Shablon qayerda funksiyaga aylanadi — brauzerdami yoki oldinroqmi?', 'Ma’lumot o‘zgarganda sahifaning qancha qismi yangilanadi?'],
  kinds: { b: ['Build', 'violet'], r: ['O‘qish (track)', 'amber'], v: ['VNode', 'blue'], p: ['Patch', 'green'], w: ['O‘zgarish (trigger)', 'coral'] },
  variants: [
    { id: 'first', label: 'Birinchi chizish', steps: [
      { t: 'Build: shablon → funksiya', d: 'Loyiha yig‘ilayotganda Vite shablonni JavaScript funksiyasiga aylantiradi. Brauzerga tayyor funksiya boradi. Hech qachon o‘zgarmaydigan qismlar **statik** deb belgilanadi.', m: [{ f: 't', t: 'k', k: 'b', l: '<li>{{ title }}</li>' }, { f: 'k', t: 'r', k: 'b', l: 'render()', p: [['js', "`h('li', title.value)`"]] }] },
      { t: 'render() holatni o‘qidi', d: 'Funksiya ishladi va `title` ni o‘qidi. Vue buni **yozib qo‘ydi**: “bu komponent `title` ga bog‘liq”. O‘qilmagan ma’lumot yozilmaydi.', m: [{ f: 's', t: 'r', k: 'r', l: 'title', set: { s: { title: 'kuzatuvchi: 1' } } }] },
      { t: 'VNode → DOM', d: 'Funksiya sahifa tavsifini (VNode) qaytardi: qaysi teg, qanday atributlar, ichida nima. Vue unga qarab haqiqiy elementlarni yaratdi va ekranga chiqardi.', m: [{ f: 'r', t: 'v', k: 'v', l: "{ type: 'li' }" }, { f: 'v', t: 'd', k: 'p', l: 'createElement' }] },
    ], end: { t: 'Siz natijani yozasiz, qadamlarni Vue bajaradi', d: '“Element yarat, matnini qo‘y, ro‘yxatga qo‘sh” degan buyruqlarni o‘zingiz yozmaysiz. Vue ularni sizning o‘rningizga bajaradi.' } },
    { id: 'upd', label: 'Holat o‘zgardi', steps: [
      { t: 'title.value = …', d: '`title` o‘zgardi. Vue uni qaysi komponent o‘qiganini biladi va faqat **o‘shani** qayta chizish navbatiga qo‘yadi.', m: [{ f: 's', t: 'r', k: 'w', l: 'trigger', set: { s: { title: '“Yangi nom”' } } }] },
      { t: 'Yangi VNode, eskisi bilan solishtirish', d: 'Funksiya qayta ishladi va yangi tavsif berdi. Vue uni eskisi bilan solishtiradi. “Statik” deb belgilangan qismlar umuman tekshirilmaydi.', m: [{ f: 'r', t: 'v', k: 'v', l: 'yangi daraxt' }] },
      { t: 'Faqat farqi yoziladi', d: 'Sahifada faqat bitta matn almashtirildi. Yozib turgan maydoningiz, tanlangan joy va aylantirish o‘rni o‘zgarmadi, chunki elementlar qaytadan yaratilmadi.', m: [{ f: 'v', t: 'd', k: 'p', l: 'textContent' }], ask: { q: 'Bitta funksiya ichida `title` ni uch marta o‘zgartirdingiz. Sahifa necha marta qayta chiziladi?', o: ['Uchta', 'Bitta: yangilash microtask’da yig‘iladi', 'Birorta ham'], a: 1, w: 'Vue o‘zgarishlarni yig‘adi va kod tugagach, bir marta chizadi. Yangilangan sahifani darhol o‘qish kerak bo‘lsa, `await nextTick()` yozing.' } },
    ], end: { t: 'Yangi usul: Vapor Mode', d: 'Vue 3.6 da ixtiyoriy rejim: tavsif (VNode) tuzilmaydi, sahifa to‘g‘ridan-to‘g‘ri o‘zgartiriladi va tezroq ishlaydi. 2026-yil dekabrda hali sinov holatida.' } },
    { id: 'key', label: ':key yo‘q', bad: true, steps: [
      { t: 'Ro‘yxat boshiga element qo‘shildi', d: 'Ro‘yxat boshiga yangi vazifa qo‘shildi, lekin `v-for` da `:key` yozilmagan. Vue qatorlarni **tartib raqami** bo‘yicha solishtiradi: birinchisini birinchisi bilan.', m: [{ f: 's', t: 'r', k: 'w', l: 'unshift(yangi)' }, { f: 'r', t: 'v', k: 'v', l: '[yangi, A, B]' }] },
      { t: 'Hammasi “o‘zgargan”', d: 'Hamma qatorlar surilgani uchun Vue har birining matnini almashtirdi. Siz yozib turgan `<input>` esa joyida qoldi — endi u **boshqa** vazifaning yonida.', mark: { d: 'bad' }, m: [{ f: 'v', t: 'd', k: 'w', l: '2 patch + 1 insert' }] },
      { t: ':key="task.id"', d: '`:key="task.id"` yozilsa, Vue har qatorni **taniydi**: eskilarini surdi, bitta yangisini qo‘shdi. Yozilgan matn o‘z vazifasi bilan qoldi.', mark: { d: 'ok' }, m: [{ f: 'r', t: 'v', k: 'v', l: '[N, A, B] · key' }, { f: 'v', t: 'd', k: 'p', l: '1 ta insert' }] },
    ], end: { t: '`:key` — elementning ismi', d: 'Bazadagi `id` ni bering. Tartib raqami yaramaydi: ro‘yxat surilsa, raqam ham o‘zgaradi va Vue yana adashadi.' } },
  ],
}
