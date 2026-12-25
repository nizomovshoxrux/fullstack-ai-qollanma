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
  title: 'Eval sikli: sezgi emas, raqam', nodes, kinds, intro: 'Prompt’da bitta so‘z o‘zgardi. Yaxshilandimi? Uchta javobni o‘qib ko‘rish — sezgi. Bir xil 300 ta misolda o‘lchash — javob.', watch: ['To‘plam o‘zgardimi yoki faqat tizimmi?', 'Yangi misollar qayerdan keladi?'],
  variants: [
    { id: 'ok', label: 'Yaxshilandi', steps: [
      { t: 'Bir xil misollar', d: 'To‘plam **mahkamlangan** (v7). Faqat bitta narsa o‘zgardi: prompt v3 → v4.', set: { t: { prompt: 'v4' } }, m: [{ f: 's', t: 't', k: 'q', l: '300 murojaat' }] },
      { t: 'Javoblar va baho', d: 'Aniq javobi borini kod tekshiradi, matn sifatini hakam-model, namunani odam. Har javobning **narxi va vaqti** ham yoziladi.', m: [{ f: 't', t: 'b', k: 'a', l: '300 javob' }] },
      { t: 'Bazaviy natija bilan solishtirish', d: '91 % edi, 93 % bo‘ldi. Shoshilinchlarni topish (recall) 99 % da qoldi — muhim qism yomonlashmagan.', m: [{ f: 'b', t: 'g', k: 'm', l: '93 % (±3)' }] },
      { t: 'Merge', d: 'Chegaradan o‘tdi. Lekin ±3 bilan 2 punkt — hali ishonchli g‘alaba emas: production’da ham kuzatamiz.', mark: { g: 'ok' }, m: [{ f: 'g', t: 'p', k: 'ok', l: 'deploy' }] },
    ], end: { t: 'Avval mezon, keyin prompt', d: '“Yaxshi” nimaligini oldindan yozib qo‘ying. Aks holda har o‘zgarish yaxshidek ko‘rinadi.' } },
    { id: 'no', label: 'Yomonlashdi', bad: true, steps: [
      { t: '“Qisqaroq yoz” qo‘shildi', d: 'Bitta foydalanuvchi iltimos qildi. Uchta misolda chiroyli chiqdi.', set: { t: { prompt: 'v5' } }, m: [{ f: 's', t: 't', k: 'q', l: '300 murojaat' }, { f: 't', t: 'b', k: 'a', l: '300 javob' }] },
      { t: 'Darvoza to‘xtatdi', d: '93 → 88 %. Model qisqartirish uchun **manbalarni** tashlab yuborgan ekan. Uchta misolda bu ko‘rinmagan edi.', mark: { g: 'bad' }, m: [{ f: 'b', t: 'g', k: 'm', l: '88 %' }, { f: 'g', t: 't', via: ['b'], k: 'no', l: 'merge yo‘q' }] },
    ], end: { t: 'Regressiya jim keladi', d: 'Kodda xato yo‘q, testlar yashil, faqat javoblar yomonroq. Buni faqat eval ko‘radi.' } },
    { id: 'new', label: 'Yangi xato holati', steps: [
      { t: 'Foydalanuvchi 👎 bosdi', d: 'Kirill alifbosidagi murojaat noto‘g‘ri tasniflandi. To‘plamda bunday misol **yo‘q** edi.', mark: { p: 'bad' }, m: [{ f: 'p', t: 's', k: 'q', l: '👎 + matn' }] },
      { t: 'To‘plam o‘sdi', d: 'Odam to‘g‘ri javobni belgiladi, 8 ta o‘xshash misol qo‘shildi: v7 → v8. Endi bu xato **qaytib kelsa**, darvoza ushlaydi.', set: { s: { versiya: 'v8 · 308' } }, m: [{ f: 's', t: 't', k: 'q', l: '308 murojaat' }, { f: 't', t: 'b', k: 'a', l: 'javoblar' }, { f: 'b', t: 'g', k: 'm', l: '92 %' }], ask: { q: 'Shu misollarni promptga ham namuna qilib qo‘shsak-chi?', o: ['Zo‘r, natija oshadi', 'Yo‘q: model javobni ko‘rib qo‘yadi, raqam yolg‘on bo‘ladi', 'Farqi yo‘q'], a: 1, w: 'Imtihon savollarini oldindan tarqatishdek. Namunalar va eval to‘plami kesishmasin.' } },
    ], end: { t: 'To‘plam — eng qimmat boylik', d: 'Prompt va model almashadi, to‘plam esa yillar davomida o‘sadi. Uni git’da, versiyasi bilan saqlang.' } },
  ],
}
