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
  kind: 'trace', title: 'Rekursiya: funksiya o‘zini chaqiradi', file: 'hajm.js',
  intro: 'Har chaqiruv **stek**ka o‘z o‘zgaruvchilari bilan yangi varaq qo‘yadi. Pastdagi varaqlar kutib turadi. Eng oddiy holatga (baza) yetganda varaqlar birma-bir yechiladi.',
  watch: ['Bir vaqtda nechta `jami` mavjud?', 'Qaysi varaq birinchi yakunlanadi?', 'Baza bo‘lmasa nima bo‘ladi?'],
  code: code1,
  panels: [{ id: 'stek', label: 'Chaqiruvlar steki', type: 'stack', c: 'blue', hint: 'yuqoridagisi — hozir ishlayotgani' }, { id: 'natija', label: 'Qaytgan qiymatlar', c: 'green' }],
  console: true,
  variants: [
    { id: 'papka', label: 'Papka hajmi', code: code1, steps: [
      { line: 17, t: 'Birinchi chaqiruv', d: '`hajm(src)` stekka birinchi varaqni qo‘yadi: `jami = 0`.', ops: [['push', 'stek', 's1', 'hajm(src) · jami = 0']] },
      { line: 5, t: 'Fayl — oddiy holat', d: '`app.js` papka emas: hajmi qo‘shiladi. `jami = 4`.', ops: [['set', 's1', 'hajm(src) · jami = 4']] },
      { line: 4, t: 'Papka — o‘zimizni chaqiramiz', d: '`ui` ichida ham `ichi` bor. `hajm(src)` **to‘xtab kutadi**, stekda yangi varaq ochiladi. Uning `jami` si — alohida o‘zgaruvchi.', ops: [['push', 'stek', 's2', 'hajm(ui) · jami = 0']] },
      { line: 5, t: 'ui ichidagi fayl', d: '`btn.vue` — 2 KB.', ops: [['set', 's2', 'hajm(ui) · jami = 2']] },
      { line: 4, t: 'Yana chuqurroq', d: '`img` ham papka. Stekda endi uchta varaq: ikkitasi kutmoqda.', ops: [['push', 'stek', 's3', 'hajm(img) · jami = 0']], ask: { q: 'Hozir xotirada nechta `jami` bor?', o: ['1', '2', '3'], a: 2, w: 'Har chaqiruvning o‘z `jami` si bor: src uchun 4, ui uchun 2, img uchun 0. Shuning uchun ular bir-biriga xalaqit bermaydi.' } },
      { line: 5, t: 'Eng chuqur nuqta', d: '`logo.svg` — 7 KB. Bu papkada boshqa papka yo‘q — pastga tushish tugadi.', ops: [['set', 's3', 'hajm(img) · jami = 7']] },
      { line: 7, t: 'Birinchi qaytish', d: '`hajm(img)` 7 qaytaradi, varag‘i yechiladi. `ui` kutib turgan joyidan davom etadi: 2 + 7.', ops: [['pop', 'stek'], ['push', 'natija', 'r4', 'img → 7'], ['set', 's2', 'hajm(ui) · jami = 9']] },
      { line: 7, t: 'Ikkinchi qaytish', d: '`ui` 9 qaytaradi. `src`: 4 + 9 = 13.', ops: [['pop', 'stek'], ['push', 'natija', 'r5', 'ui → 9'], ['set', 's1', 'hajm(src) · jami = 13']] },
      { line: 17, t: 'Tamom', d: 'Stek bo‘shadi. Papkalar necha qavat bo‘lsa ham, kod o‘zgarmaydi.', ops: [['pop', 'stek'], ['push', 'natija', 'r6', 'src → 13'], ['log', '13']] },
    ], end: { t: 'Ikki savol — bitta funksiya', d: 'Rekursiya yozayotganda ikki narsani aniqlang: **baza** (qachon to‘xtaydi) va **kichrayish** (har chaqiruv bazaga yaqinlashadi). Daraxt, menyu, izohlar, JSON — hammasi shu qolipda.' } },
    { id: 'baza', label: 'Baza unutildi', bad: true, code: code2, steps: [
      { line: 5, t: 'fakt(3)', d: 'Hisoblash uchun `fakt(2)` kerak.', ops: [['push', 'stek', 'a', 'fakt(3) kutmoqda']] },
      { line: 2, t: 'fakt(2), fakt(1), fakt(0)…', d: 'Har biri keyingisini kutadi. `n === 0` da to‘xtash kerak edi, lekin shart yozilmagan.', ops: [['push', 'stek', 'b', 'fakt(2) kutmoqda'], ['push', 'stek', 'c', 'fakt(1) kutmoqda'], ['push', 'stek', 'd', 'fakt(0) kutmoqda']] },
      { line: 2, t: 'Minusga o‘tib ketdi', d: '`fakt(-1)`, `fakt(-2)`… Hech kim qaytmaydi, varaqlar to‘planaveradi.', ops: [['push', 'stek', 'e', 'fakt(-1) kutmoqda'], ['push', 'stek', 'f', '… yana ~10 000 ta']] },
      { line: 2, t: 'Stek to‘ldi', d: 'Stek uchun ajratilgan xotira (Node.js’da ~1 MB) tugadi va dastur yiqildi.', ops: [['log', 'RangeError: Maximum call stack size exceeded', 'err']] },
    ], end: { t: 'Tuzatish — bitta qator', d: '`if (n <= 1) return 1`. Juda chuqur (10 000 dan ortiq) rekursiyani esa siklga va o‘z stekingizga (massiv) o‘tkazing.' } },
    { id: 'memo', label: 'Memo: qayta hisoblamaslik', code: code3, panels: [{ id: 'stek', label: 'Chaqiruvlar steki', type: 'stack', c: 'blue' }, { id: 'memo', label: 'memo', c: 'amber' }], steps: [
      { line: 9, t: 'fib(5)', d: 'Oddiy `fib(n)` da `fib(3)` bir necha marta qaytadan hisoblanadi: fib(5) uchun 15 ta, fib(40) uchun **331 million** chaqiruv. Natijalarni saqlab qo‘yamiz.', ops: [['push', 'stek', 'x5', 'fib(5)']] },
      { line: 5, t: 'Pastga tushish', d: 'Avval chap shox: fib(4) → fib(3) → fib(2) → fib(1).', ops: [['push', 'stek', 'x4', 'fib(4)'], ['push', 'stek', 'x3', 'fib(3)'], ['push', 'stek', 'x2', 'fib(2)']] },
      { line: 6, t: 'fib(2) = 1 yozildi', d: 'fib(1) + fib(0) = 1 + 0. Natija `memo` ga tushdi.', ops: [['pop', 'stek'], ['push', 'memo', 'r17', '2 → 1']] },
      { line: 6, t: 'fib(3) = 2', d: 'fib(2) + fib(1) = 1 + 1.', ops: [['pop', 'stek'], ['push', 'memo', 'r18', '3 → 2']] },
      { line: 4, t: 'Bu yerda tejaymiz', d: 'fib(4) uchun yana `fib(2)` kerak — hisoblanmaydi, `memo` dan **darhol** olinadi: 2 + 1 = 3.', ops: [['pop', 'stek'], ['push', 'memo', 'r19', '4 → 3']], ask: { q: 'Endi `fib(5)` uchun `fib(3)` kerak. Nechta yangi chaqiruv bo‘ladi?', o: ['4 ta', '1 ta — memo javob beradi', '0 ta'], a: 1, w: '`fib(3)` bir marta chaqiriladi, birinchi qatordayoq `memo` dan 2 ni qaytaradi va pastga tushmaydi.' } },
      { line: 7, t: 'fib(5) = 5', d: '3 + 2 = 5. Jami 9 ta chaqiruv; n uchun ~2n, 2ⁿ emas.', ops: [['pop', 'stek'], ['push', 'memo', 'r20', '5 → 5'], ['log', '5']] },
    ], end: { t: 'Dinamik dasturlashning yarmi — shu', d: '“Bir xil kichik masala qayta-qayta chiqyaptimi?” Ha bo‘lsa — natijasini saqlang. Vue’dagi `computed`, HTTP kesh, Redis ham shu g‘oya.' } },
  ],
}
