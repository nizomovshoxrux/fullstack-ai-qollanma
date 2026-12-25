// Sahifa tuzilishi: landmark teglar 3D maketda
const Z = [
  { id: 'header', l: '<header>', x: 0, z: -3.3, w: 9, d: 1.15, c: 'blue' }, { id: 'nav', l: '<nav>', x: 1.6, z: -3.3, w: 4.6, d: .7, c: 'cyan', up: 1 },
  { id: 'main', l: '<main>', x: -1.35, z: .05, w: 6.3, d: 5.1, c: 'teal' }, { id: 'article', l: '<article>', x: -1.35, z: -.95, w: 5.6, d: 2.3, c: 'green', up: 1 }, { id: 'section', l: '<section>', x: -1.35, z: 1.6, w: 5.6, d: 1.5, c: 'violet', up: 1 }, { id: 'h1', l: '<h1>', x: -2.2, z: -1.65, w: 3.4, d: .5, c: 'amber', up: 2 },
  { id: 'aside', l: '<aside>', x: 3.25, z: .05, w: 2.5, d: 5.1, c: 'amber' }, { id: 'footer', l: '<footer>', x: 0, z: 3.35, w: 9, d: 1.0, c: 'gray' },
]
export default {
  kind: 'blocks', title: 'Sahifa tuzilishi va qaysi teg qachon', cam: { h: 440, az: -.42, el: .74, floor: .7, pad: { x: 20, t: 26, b: 12 } },
  intro: 'Ekran o‘quvchi sahifani **ro‘yxat** qilib ko‘rsatadi: “sarlavha, navigatsiya, asosiy qism…”. Shu ro‘yxatni teglar tuzadi, `<div>` lar esa unda ko‘rinmaydi.',
  steps: [
    { t: '<header>', on: ['header'], d: 'Sahifaning tepasi: logo, qidiruv, kirish. `<article>` ichida ham bo‘lishi mumkin — o‘sha maqolaning boshi.' },
    { t: '<nav>', on: ['nav'], d: 'Asosiy havolalar guruhi. Har qanday havolalar to‘plami emas: sahifada bir nechta bo‘lsa, `aria-label` bilan farqlang.' },
    { t: '<main>', on: ['main'], d: 'Shu sahifaning **o‘ziga xos** qismi. Bitta bo‘ladi. “Asosiy qismga o‘tish” havolasi aynan shunga olib boradi.' },
    { t: '<h1> va tartib', on: ['h1'], d: 'Bitta asosiy sarlavha, keyin `h2`, `h3` — pog‘ona tashlamasdan. O‘lchami uchun emas, **tuzilish** uchun tanlanadi.' },
    { t: '<article>', on: ['article'], d: 'Alohida olib chiqsa ham ma’nosi qoladigan bo‘lak: post, izoh, vazifa kartasi.' },
    { t: '<section>', on: ['section'], d: 'Mavzuli bo‘lim — odatda o‘z sarlavhasi bilan. Sarlavhasi yo‘q bo‘lsa, ehtimol oddiy `<div>` yetadi.' },
    { t: '<aside> va <footer>', on: ['aside', 'footer'], d: '`aside` — olib tashlasa ham asosiy mazmun buzilmaydigan yon qism. `footer` — muallif, aloqa, huquqlar.', ask: { q: 'Kanban doskasidagi bitta vazifa kartasi uchun eng mosi?', o: ['`<section>`', '`<article>`', '`<main>`'], a: 1, w: 'Karta o‘zicha tugal: uni boshqa ro‘yxatga ko‘chirsangiz ham ma’nosi saqlanadi.' } },
  ],
  end: { t: 'Bepul imkoniyat', d: 'To‘g‘ri teglar uchun CSS ham, JavaScript ham yozilmaydi: klaviatura, ekran o‘quvchi, qidiruv va brauzerning “o‘qish rejimi” o‘zi ishlaydi.' },
  draw: i => Z.map(q => { const on = i >= 0 && ([['header'], ['nav'], ['main'], ['h1'], ['article'], ['section'], ['aside', 'footer']][i] || []).includes(q.id), y = (q.up || 0) * .34; return { id: q.id, p: [q.x, y + (on ? .75 : 0), q.z], z: [q.w, .26, q.d], c: q.c, o: 1, g: on ? .25 : 0, pick: true, l: q.l, lc: on ? 'on mono' : 'mono sm', la: 1, lx: -q.w / 2 + .75, lz: q.d / 2 - .3 } }),
}
