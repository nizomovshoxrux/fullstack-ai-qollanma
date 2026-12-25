// Eval sikli: o‘zgarish → o‘lchash → qaror
const nodes = {
  s: { label: 'Eval to‘plami', sub: '300 ta misol', icon: 'list', x: 6, y: 50, mx: 22, my: 9, c: 'blue' },
  t: { label: 'Tizim', sub: 'prompt + model', icon: 'bot', x: 32, y: 18, mx: 76, my: 26, c: 'violet' },
  b: { label: 'Baholovchilar', sub: 'kod, hakam, odam', icon: 'scales', x: 62, y: 18, mx: 24, my: 46, c: 'teal' },
  g: { label: 'CI darvozasi', sub: 'chegara: −2 punkt', icon: 'shield', x: 90, y: 50, mx: 76, my: 62, c: 'amber' },
  p: { label: 'Production', sub: 'haqiqiy odamlar', icon: 'globe', x: 48, y: 92, mx: 28, my: 88, c: 'green' },
}
const kinds = { q: ['Misollar', 'blue'], a: ['Javoblar', 'violet'], m: ['Raqam', 'teal'], ok: ['O‘tdi', 'green'], no: ['To‘xtadi', 'coral'] }
export default {
  title: '“Yaxshilandimi?” degan savolga raqam bilan javob', nodes, kinds, intro: 'Modelga beriladigan ko‘rsatmada bitta gap o‘zgardi. Yaxshilandimi? Uchta javobni o‘qib “ha” deyish — taxmin. Bir xil 300 ta misolda sinab, nechtasi to‘g‘ri chiqqanini sanash — aniq javob. Shunday sinov **eval** deyiladi.', watch: ['Misollar o‘zgardimi yoki faqat ko‘rsatmami?', 'Yangi misollar qayerdan keladi?'],
  variants: [
    { id: 'ok', label: 'Yaxshilandi', steps: [
      { t: 'Bir xil misollar', d: 'Misollar **o‘sha-o‘sha**. Faqat bitta narsa o‘zgardi: ko‘rsatmaning 3-versiyasidan 4-siga o‘tildi. Shunda farq nimadan ekani aniq bo‘ladi.', set: { t: { prompt: 'v4' } }, m: [{ f: 's', t: 't', k: 'q', l: '300 murojaat' }] },
      { t: 'Javoblar va baho', d: 'Aniq javobi borini kod tekshiradi, matn sifatini boshqa model, bir qismini esa odam. Har javobning **narxi va vaqti** ham yoziladi.', m: [{ f: 't', t: 'b', k: 'a', l: '300 javob' }] },
      { t: 'Bazaviy natija bilan solishtirish', d: '91 foiz edi, 93 bo‘ldi. Shoshilinch xatlarni topish 99 foizda qoldi, demak, eng muhim qismi yomonlashmagan.', m: [{ f: 'b', t: 'g', k: 'm', l: '93 % (±3)' }] },
      { t: 'Merge', d: 'Yangi versiya qabul qilindi. Lekin 2 foiz farq kichik, tasodif ham bo‘lishi mumkin: saytda ham kuzatib boriladi.', mark: { g: 'ok' }, m: [{ f: 'g', t: 'p', k: 'ok', l: 'deploy' }] },
    ], end: { t: 'Avval mezon, keyin prompt', d: '“Yaxshi” nima ekanini oldindan yozib qo‘ying. Aks holda har o‘zgarish yaxshidek ko‘rinadi.' } },
    { id: 'no', label: 'Yomonlashdi', bad: true, steps: [
      { t: '“Qisqaroq yoz” qo‘shildi', d: 'Bitta odam “qisqaroq yozsin” dedi. Ko‘rsatmaga qo‘shildi, uchta misolda chiroyli chiqdi.', set: { t: { prompt: 'v5' } }, m: [{ f: 's', t: 't', k: 'q', l: '300 murojaat' }, { f: 't', t: 'b', k: 'a', l: '300 javob' }] },
      { t: 'Darvoza to‘xtatdi', d: '300 tasida esa 93 foizdan 88 ga tushdi. Model qisqartirish uchun **manbalarni** tashlab yuborgan ekan. Uchta misolda bu ko‘rinmagan edi.', mark: { g: 'bad' }, m: [{ f: 'b', t: 'g', k: 'm', l: '88 %' }, { f: 'g', t: 't', via: ['b'], k: 'no', l: 'merge yo‘q' }] },
    ], end: { t: 'Regressiya jim keladi', d: 'Kodda xato yo‘q, oddiy testlar yashil, faqat javoblar yomonlashgan. Buni faqat shunday sinov ko‘rsatadi.' } },
    { id: 'new', label: 'Yangi xato holati', steps: [
      { t: 'Foydalanuvchi 👎 bosdi', d: 'Odam 👎 bosdi: kirillcha yozilgan xat noto‘g‘ri saralangan. Misollar ichida bunaqasi **yo‘q** edi.', mark: { p: 'bad' }, m: [{ f: 'p', t: 's', k: 'q', l: '👎 + matn' }] },
      { t: 'To‘plam o‘sdi', d: 'Odam to‘g‘ri javobni belgiladi va 8 ta shunga o‘xshash misol qo‘shildi. Endi bu xato **qaytsa**, sinov ushlaydi.', set: { s: { versiya: 'v8 · 308' } }, m: [{ f: 's', t: 't', k: 'q', l: '308 murojaat' }, { f: 't', t: 'b', k: 'a', l: 'javoblar' }, { f: 'b', t: 'g', k: 'm', l: '92 %' }], ask: { q: 'Shu misollarni ko‘rsatmaga ham namuna qilib qo‘shsak-chi?', o: ['Zo‘r, natija oshadi', 'Yo‘q: model javobni ko‘rib qo‘yadi, raqam yolg‘on bo‘ladi', 'Farqi yo‘q'], a: 1, w: 'Imtihon savollarini oldindan tarqatishdek. Ko‘rsatmadagi namunalar bilan sinov misollari alohida bo‘lsin.' } },
    ], end: { t: 'To‘plam — eng qimmat boylik', d: 'Ko‘rsatma ham, model ham almashadi, misollar to‘plami esa yillar davomida o‘sadi. Uni git’da, versiyasi bilan saqlang.' } },
  ],
}
