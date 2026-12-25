// DOM hodisasi: capturing, target, bubbling, delegation
const layers = [
  { id: 'd', l: 'document', s: '', c: 'gray', m: 'globe', d: '' },
  { id: 'u', l: 'ul#tasks', s: '', c: 'violet', m: 'list', d: '' },
  { id: 'i', l: 'li[data-task-id=t_7]', s: '', c: 'teal', m: 'file', d: '' },
  { id: 'b', l: 'button — bosildi', s: '', c: 'blue', m: 'toggle', d: '' },
]
export default {
  kind: 'stack', title: 'Tugma bosilganda hodisa qayerlardan o‘tadi', layers, intro: '**Hodisa** (event) — sahifada bo‘lgan voqea: bosish, yozish, aylantirish. `addEventListener` bilan unga funksiya bog‘lanadi.\n**Muhimi:** tugma bosilganda hodisa faqat tugmada bo‘lmaydi. U sahifa tepasidan tugmagacha **tushadi**, keyin orqaga **ko‘tariladi** va yo‘ldagi har elementdan o‘tadi.',
  watch: ['`target` va `currentTarget` nega farq qiladi?', 'Keyin qo‘shilgan qatorlarda ham bosish ishlaydimi?'],
  variants: [
    { id: 'n', label: 'Odatdagi yo‘l', steps: [
      { t: 'Capturing: pastga', d: 'Hodisa sahifa tepasidan bosilgan tugma tomon tushadi. Bu bosqich **capturing** deyiladi. Odatda funksiyalaringiz bu paytda ishlamaydi, faqat `{ capture: true }` bilan qo‘shilganlari ishlaydi.', go: [['top', 'd', 'blue', 'click'], ['d', 'u', 'blue', 'click'], ['u', 'i', 'blue', 'click']] },
      { t: 'Target', on: 'b', d: 'Hodisa bosilgan elementga yetdi. `e.target` — aynan shu element. Tugma ichida belgi yoki `<span>` bo‘lsa, `target` tugma emas, **o‘sha belgi** bo‘ladi.', go: [['i', 'b', 'amber', 'target']] },
      { t: 'Bubbling: yuqoriga', d: 'Endi hodisa orqaga ko‘tariladi va yo‘ldagi har elementning funksiyasi navbat bilan ishlaydi. Bu **bubbling** deyiladi.', go: [['b', 'i', 'green', 'click'], ['i', 'u', 'green', 'click'], ['u', 'd', 'green', 'click']] },
    ], end: { t: 'Tushish, yetib borish, ko‘tarilish', d: 'Ba’zi hodisalar ko‘tarilmaydi: `focus`, `blur`, `scroll`. Fokus uchun ko‘tariladigan turi bor: `focusin` va `focusout`.' } },
    { id: 'del', label: 'Delegation', steps: [
      { t: 'Bitta tinglovchi', on: 'u', d: 'Ro‘yxatda 500 ta qator bor. Har biriga alohida `addEventListener` yozish shart emas: bittasini ota element — `ul` ga qo‘yamiz. Bu usul **delegation** deyiladi.', s2: { u: 'addEventListener' } },
      { t: 'Hodisa o‘zi keladi', on: ['b', 'i', 'u'], d: 'Qaysi tugma bosilsa ham, hodisa ko‘tarilib `ul` ga yetadi. Keyin qo‘shilgan yangi qatorlar ham o‘zi ishlaydi, chunki tinglovchi ularda emas, otasida.', go: [['top', 'b', 'amber', 'click'], ['b', 'i', 'green', 'click'], ['i', 'u', 'green', 'click']] },
      { t: 'Qaysi qator?', on: 'i', d: 'Qaysi qator bosilganini `e.target.closest(\'[data-task-id]\')` topadi: bosilgan joydan yuqoriga qarab, shu atributi bor birinchi elementni qidiradi. Uning `dataset.taskId` qiymati — `t_7`.', x: { i: 'ok' }, ask: { q: 'Nega `e.target.dataset.taskId` yetmaydi?', o: ['`dataset` sekin', 'Target tugma yoki ikonka bo‘ladi, atribut esa `li` da', '`target` doim `ul`'], a: 1, w: 'Odam tugmaning o‘zini yoki ichidagi belgini bosadi, `target` o‘sha bo‘ladi. `data-task-id` esa `li` da yozilgan. `closest()` yuqoriga qarab uni topadi.' } },
    ], end: { t: 'Freymvorklar ham shundan foydalanadi', d: 'React hamma hodisani sahifa ildizida bitta joyda tinglaydi. Vue har elementga alohida qo‘yadi, lekin ro‘yxat juda uzun bo‘lsa, `@click` ni ota elementga yozish foydali.' } },
    { id: 'stop', label: 'stopPropagation', bad: true, steps: [
      { t: 'Tugma hodisani to‘xtatdi', on: 'b', d: 'Kartochka ichida “O‘chirish” tugmasi bor. Tugma bosilganda kartochka ham ochilib ketmasin deb, `e.stopPropagation()` yozildi: hodisa yuqoriga ko‘tarilmaydi. Kartochka uchun ishladi.', go: [['top', 'b', 'amber', 'click']] },
      { t: 'Yuqoridagilar bilmay qoldi', on: ['u', 'd'], d: 'Lekin yuqorida “tashqariga bosilsa, menyuni yop” degan funksiya va analitika ham bor edi. Ularga bosish **yetib bormadi**, menyu ochiq qolib ketdi.', x: { u: 'off', d: 'bad' }, go: [['b', 'i', 'coral', 'to‘xtadi']] },
    ], end: { t: 'To‘xtatish o‘rniga tekshiring', d: 'Kartochka funksiyasining boshiga yozing: `if (e.target.closest(\'button\')) return` — “tugma bosilgan bo‘lsa, men aralashmayman”. Hodisa esa yo‘lida davom etadi. `preventDefault()` boshqa narsa: u brauzerning odatiy ishini bekor qiladi, masalan havolaga o‘tishni.' } },
  ],
}
