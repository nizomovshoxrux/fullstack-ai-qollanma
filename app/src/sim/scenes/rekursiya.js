// Rekursiya: papka hajmi, bazasiz chaqiruv va memo
const code1 = `function hajm(papka) {
  let jami = 0
  for (const x of papka.ichi) {
    if (x.ichi) jami += hajm(x)
    else jami += x.kb
  }
  return jami
}

const src = { nom: 'src', ichi: [
  { nom: 'app.js', kb: 4 },
  { nom: 'ui', ichi: [
    { nom: 'btn.vue', kb: 2 },
    { nom: 'img', ichi: [{ nom: 'logo.svg', kb: 7 }] },
  ] },
] }
console.log(hajm(src))`
const code2 = `function fakt(n) {
  return n * fakt(n - 1)
}

console.log(fakt(3))`
const code3 = `const memo = new Map()
function fib(n) {
  if (n < 2) return n
  if (memo.has(n)) return memo.get(n)
  const v = fib(n - 1) + fib(n - 2)
  memo.set(n, v)
  return v
}
console.log(fib(5))`
export default {
  kind: 'trace', title: 'Rekursiya: funksiya o‘zini o‘zi chaqiradi', file: 'hajm.js',
  intro: '**Rekursiya** — funksiya ishini bajarish uchun o‘zini o‘zi chaqirishi. Papka ichida papka, uning ichida yana papka bo‘lsa, shu usul qulay: har papka uchun bir xil ish takrorlanadi.\n**Stek nima:** tugallanmagan chaqiruvlar turadigan joy. Har chaqiruv ustiga yangi varaq bo‘lib qo‘yiladi, pastdagilar uning tugashini kutadi. Eng tepadagisi tugasa, varag‘i olib tashlanadi.',
  watch: ['Bir vaqtda nechta `jami` o‘zgaruvchisi bor?', 'Qaysi varaq birinchi tugaydi?', 'To‘xtash sharti bo‘lmasa, nima bo‘ladi?'],
  code: code1,
  panels: [{ id: 'stek', label: 'Chaqiruvlar steki', type: 'stack', c: 'blue', hint: 'yuqoridagisi — hozir ishlayotgani' }, { id: 'natija', label: 'Qaytgan qiymatlar', c: 'green' }],
  console: true,
  variants: [
    { id: 'papka', label: 'Papka hajmi', code: code1, steps: [
      { line: 17, t: 'Birinchi chaqiruv', d: '`hajm(src)` chaqirildi: “`src` papkasining hajmini hisobla”. Stekka birinchi varaq qo‘yildi, unda `jami = 0`.', ops: [['push', 'stek', 's1', 'hajm(src) · jami = 0']] },
      { line: 5, t: 'Fayl — oddiy holat', d: '`app.js` — papka emas, oddiy fayl. Hajmi to‘g‘ridan-to‘g‘ri qo‘shiladi: `jami = 4`.', ops: [['set', 's1', 'hajm(src) · jami = 4']] },
      { line: 4, t: 'Papka — o‘zimizni chaqiramiz', d: '`ui` esa papka, uning hajmini ham hisoblash kerak. Funksiya **o‘zini chaqiradi**. `hajm(src)` to‘xtab kutadi, ustiga yangi varaq qo‘yiladi. Unda alohida, o‘zining `jami` si bor.', ops: [['push', 'stek', 's2', 'hajm(ui) · jami = 0']] },
      { line: 5, t: 'ui ichidagi fayl', d: '`ui` ichidagi `btn.vue` fayli — 2 KB, `ui` ning `jami` siga qo‘shiladi.', ops: [['set', 's2', 'hajm(ui) · jami = 2']] },
      { line: 4, t: 'Yana chuqurroq', d: '`img` ham papka, yana chaqiruv. Stekda uchta varaq: ikkitasi kutyapti, eng tepadagisi ishlayapti.', ops: [['push', 'stek', 's3', 'hajm(img) · jami = 0']], ask: { q: 'Hozir xotirada nechta `jami` o‘zgaruvchisi bor?', o: ['1', '2', '3'], a: 2, w: 'Har chaqiruvning o‘z `jami` si bor: `src` niki 4, `ui` niki 2, `img` niki 0. Shuning uchun ular bir-birining hisobini buzmaydi.' } },
      { line: 5, t: 'Eng chuqur nuqta', d: '`logo.svg` — 7 KB. `img` ichida boshqa papka yo‘q, chuqurroq tushish tugadi.', ops: [['set', 's3', 'hajm(img) · jami = 7']] },
      { line: 7, t: 'Birinchi qaytish', d: '`hajm(img)` ishini tugatdi va 7 ni qaytardi. Uning varag‘i olib tashlandi. `ui` kutib turgan joyidan davom etadi: 2 + 7 = 9.', ops: [['pop', 'stek'], ['push', 'natija', 'r4', 'img → 7'], ['set', 's2', 'hajm(ui) · jami = 9']] },
      { line: 7, t: 'Ikkinchi qaytish', d: '`ui` 9 ni qaytardi va tugadi. Endi `src` davom etadi: 4 + 9 = 13.', ops: [['pop', 'stek'], ['push', 'natija', 'r5', 'ui → 9'], ['set', 's1', 'hajm(src) · jami = 13']] },
      { line: 17, t: 'Tamom', d: 'Stek bo‘shadi, javob 13 KB. Papkalar yuz qavat bo‘lsa ham kod o‘zgarmaydi.', ops: [['pop', 'stek'], ['push', 'natija', 'r6', 'src → 13'], ['log', '13']] },
    ], end: { t: 'Rekursiya yozayotganda ikki savol', d: '**Qachon to‘xtaydi?** O‘zini chaqirmaydigan holat bo‘lishi shart (bu yerda — oddiy fayl). **Har chaqiruv shu holatga yaqinlashadimi?** Izohlar daraxti, menyu va JSON ham shu usulda aylaniladi.' } },
    { id: 'baza', label: 'Baza unutildi', bad: true, code: code2, steps: [
      { line: 5, t: 'fakt(3)', d: '`fakt(3)` ni hisoblash uchun `fakt(2)` kerak, funksiya o‘zini chaqiradi.', ops: [['push', 'stek', 'a', 'fakt(3) kutmoqda']] },
      { line: 2, t: 'fakt(2), fakt(1), fakt(0)…', d: 'Har biri keyingisini kutadi. `n` nolga yetganda to‘xtashi kerak edi, lekin bunday shart yozilmagan.', ops: [['push', 'stek', 'b', 'fakt(2) kutmoqda'], ['push', 'stek', 'c', 'fakt(1) kutmoqda'], ['push', 'stek', 'd', 'fakt(0) kutmoqda']] },
      { line: 2, t: 'Minusga o‘tib ketdi', d: 'Son manfiyga o‘tib ketdi: `fakt(-1)`, `fakt(-2)`… Hech qaysi chaqiruv tugamaydi, varaqlar to‘planaveradi.', ops: [['push', 'stek', 'e', 'fakt(-1) kutmoqda'], ['push', 'stek', 'f', '… yana ~10 000 ta']] },
      { line: 2, t: 'Stek to‘ldi', d: 'Stek uchun ajratilgan xotira (Node.js’da taxminan 1 MB) tugadi. Dastur `Maximum call stack size exceeded` xatosi bilan to‘xtadi.', ops: [['log', 'RangeError: Maximum call stack size exceeded', 'err']] },
    ], end: { t: 'Bitta qator tuzatadi', d: '`if (n <= 1) return 1` — to‘xtash sharti. Rekursiya 10 000 chaqiruvdan chuqur ketadigan bo‘lsa, uni oddiy siklga almashtiring.' } },
    { id: 'memo', label: 'Memo: qayta hisoblamaslik', code: code3, panels: [{ id: 'stek', label: 'Chaqiruvlar steki', type: 'stack', c: 'blue' }, { id: 'memo', label: 'memo', c: 'amber' }], steps: [
      { line: 9, t: 'fib(5)', d: '`fib(5)` ni topish uchun `fib(4)` va `fib(3)` kerak, `fib(4)` uchun esa yana `fib(3)`. Bitta narsa qayta-qayta hisoblanadi: `fib(40)` uchun **331 million** chaqiruv ketadi.\n**Yechim — memo:** hisoblangan natijani saqlab qo‘yish.', ops: [['push', 'stek', 'x5', 'fib(5)']] },
      { line: 5, t: 'Pastga tushish', d: 'Hisob eng kichigigacha tushadi: `fib(4)` → `fib(3)` → `fib(2)` → `fib(1)`.', ops: [['push', 'stek', 'x4', 'fib(4)'], ['push', 'stek', 'x3', 'fib(3)'], ['push', 'stek', 'x2', 'fib(2)']] },
      { line: 6, t: 'fib(2) = 1 yozildi', d: '`fib(2)` = 1 + 0 = 1. Natija `memo` ga yozib qo‘yildi.', ops: [['pop', 'stek'], ['push', 'memo', 'r17', '2 → 1']] },
      { line: 6, t: 'fib(3) = 2', d: '`fib(3)` = 1 + 1 = 2. Bu ham yozildi.', ops: [['pop', 'stek'], ['push', 'memo', 'r18', '3 → 2']] },
      { line: 4, t: 'Bu yerda tejaymiz', d: '`fib(4)` ga yana `fib(2)` kerak. U qaytadan hisoblanmaydi, `memo` dan **tayyor** olinadi: 2 + 1 = 3.', ops: [['pop', 'stek'], ['push', 'memo', 'r19', '4 → 3']], ask: { q: 'Endi `fib(5)` uchun `fib(3)` kerak. Nechta yangi chaqiruv bo‘ladi?', o: ['4 ta', '1 ta — memo javob beradi', '0 ta'], a: 1, w: '`fib(3)` chaqiriladi, birinchi qatordayoq `memo` dan 2 ni qaytaradi va chuqurroq tushmaydi. Shuning uchun bitta chaqiruv.' } },
      { line: 7, t: 'fib(5) = 5', d: '`fib(5)` = 3 + 2 = 5. Hammasi bo‘lib 9 ta chaqiruv ketdi.', ops: [['pop', 'stek'], ['push', 'memo', 'r20', '5 → 5'], ['log', '5']] },
    ], end: { t: 'Natijani saqlab qo‘yish — ko‘p joyda bir xil g‘oya', d: 'Bitta kichik masala qayta-qayta chiqsa, natijasini saqlang. Vue’dagi `computed`, brauzer keshi va Redis ham shunday ishlaydi. Algoritmlarda bu usul **dinamik dasturlash** deyiladi.' } },
  ],
}
