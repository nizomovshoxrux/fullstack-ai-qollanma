// DOM hodisasi: capturing, target, bubbling, delegation
const layers = [
  { id: 'd', l: 'document', s: '', c: 'gray', m: 'globe', d: '' },
  { id: 'u', l: 'ul#tasks', s: '', c: 'violet', m: 'list', d: '' },
  { id: 'i', l: 'li[data-task-id=t_7]', s: '', c: 'teal', m: 'file', d: '' },
  { id: 'b', l: 'button — bosildi', s: '', c: 'blue', m: 'toggle', d: '' },
]
export default {
  kind: 'stack', title: 'Bosish hodisasi qayerlardan o‘tadi', layers, intro: 'Tugma bosilganda hodisa faqat tugmada bo‘lmaydi: u `document` dan tugmagacha **tushadi** va orqaga **ko‘tariladi**.',
  watch: ['`target` va `currentTarget` nega farq qiladi?', 'Yangi qo‘shilgan qatorlar ham ishlaydimi?'],
  variants: [
    { id: 'n', label: 'Odatdagi yo‘l', steps: [
      { t: 'Capturing: pastga', d: 'Hodisa tepadan tushadi. Tinglovchilar bu bosqichni odatda ko‘rmaydi — faqat `{ capture: true }` bilan.', go: [['top', 'd', 'blue', 'click'], ['d', 'u', 'blue', 'click'], ['u', 'i', 'blue', 'click']] },
      { t: 'Target', on: 'b', d: '`e.target` — aynan bosilgan element. Ichida `<span>` yoki ikonka bo‘lsa, target **o‘sha** bo‘ladi — ko‘p xatolar shundan.', go: [['i', 'b', 'amber', 'target']] },
      { t: 'Bubbling: yuqoriga', d: 'Endi orqaga ko‘tariladi va yo‘ldagi har elementning tinglovchisi navbat bilan ishlaydi.', go: [['b', 'i', 'green', 'click'], ['i', 'u', 'green', 'click'], ['u', 'd', 'green', 'click']] },
    ], end: { t: 'Uch faza', d: '`focus`, `blur`, `scroll` ko‘tarilmaydi. Fokus uchun ko‘tariladigan juftlik bor: `focusin` va `focusout`.' } },
    { id: 'del', label: 'Delegation', steps: [
      { t: 'Bitta tinglovchi', on: 'u', d: '500 ta qator — 500 ta `addEventListener` emas. Bittasi `ul` da turibdi.', s2: { u: 'addEventListener' } },
      { t: 'Hodisa o‘zi keladi', on: ['b', 'i', 'u'], d: 'Qaysi tugma bosilsa ham, hodisa ko‘tarilib `ul` ga yetadi. Keyin qo‘shilgan qatorlar ham **o‘zidan-o‘zi** ishlaydi.', go: [['top', 'b', 'amber', 'click'], ['b', 'i', 'green', 'click'], ['i', 'u', 'green', 'click']] },
      { t: 'Qaysi qator?', on: 'i', d: '`e.target.closest(\'[data-task-id]\')` — bosilgan joydan yuqoriga qarab eng yaqin qatorni topadi. `dataset.taskId` — `t_7`.', x: { i: 'ok' }, ask: { q: 'Nega `e.target.dataset.taskId` yetmaydi?', o: ['`dataset` sekin', 'Target tugma yoki ikonka bo‘ladi, atribut esa `li` da', '`target` doim `ul`'], a: 1, w: '`target` — eng ichki element. `closest()` esa kerakli otasini topadi.' } },
    ], end: { t: 'Vue va React ham shunday', d: 'React hodisalarni ildizda bitta joyda tinglaydi. Vue esa har elementga alohida qo‘yadi, lekin ro‘yxat juda uzun bo‘lsa, `@click` ni ota elementga yozish — shu naqsh.' } },
    { id: 'stop', label: 'stopPropagation', bad: true, steps: [
      { t: 'Tugma hodisani to‘xtatdi', on: 'b', d: '“Karta ochilib ketmasin” deb `e.stopPropagation()` yozildi. Karta uchun ishladi.', go: [['top', 'b', 'amber', 'click']] },
      { t: 'Yuqoridagilar bilmay qoldi', on: ['u', 'd'], d: '`document` dagi “tashqariga bosilsa menyuni yop” va analitika bu bosishni **ko‘rmadi**. Menyu ochiq qoldi.', x: { u: 'off', d: 'bad' }, go: [['b', 'i', 'coral', 'to‘xtadi']] },
    ], end: { t: 'To‘xtatish o‘rniga tekshirish', d: 'Kartaning tinglovchisida: `if (e.target.closest(\'button\')) return`. Hodisa esa yo‘lida davom etadi. `preventDefault()` — boshqa narsa: u brauzerning **odatiy** harakatini bekor qiladi.' } },
  ],
}
