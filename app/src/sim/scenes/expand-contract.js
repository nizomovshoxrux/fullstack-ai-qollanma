// Expand-contract: ustun nomini to‘xtovsiz almashtirish
const nodes = {
  o: { label: 'Eski kod', sub: 'estimate', icon: 'code', x: 8, y: 16, mx: 20, my: 9, c: 'gray' },
  n: { label: 'Yangi kod', sub: 'estimate_hours', icon: 'code', x: 8, y: 88, mx: 80, my: 9, c: 'blue' },
  d: { label: 'tasks jadvali', sub: 'PostgreSQL', icon: 'table', x: 56, y: 50, mx: 50, my: 46, c: 'teal' },
  g: { label: 'Trigger', sub: 'ikki ustunni tenglaydi', icon: 'loop', x: 92, y: 18, mx: 78, my: 84, c: 'amber' },
  b: { label: 'Backfill', sub: 'eski qatorlar', icon: 'pipe', x: 92, y: 88, mx: 22, my: 84, c: 'violet' },
}
const kinds = { r: ['O‘qish', 'blue'], w: ['Yozish', 'teal'], s: ['Sinxron', 'amber'], f: ['To‘ldirish', 'violet'], no: ['Xato', 'coral'] }
export default {
  title: 'Ustun nomini to‘xtovsiz almashtirish', nodes, kinds, intro: '`estimate` → `estimate_hours`. Muammo: deploy paytida bir necha daqiqa **eski va yangi kod birga** ishlaydi. Baza ikkalasiga ham mos bo‘lishi kerak.', watch: ['Har qadamdan keyin eski kod ishlaydimi?', 'Orqaga qaytish mumkinmi?'],
  variants: [
    { id: 'bad', label: 'Bitta RENAME', bad: true, steps: [
      { t: 'Eng qisqa yo‘l', d: '`ALTER TABLE tasks RENAME COLUMN …` — bir millisekund. Migratsiya koddan **oldin** ishladi.', set: { d: { estimate: null, estimate_hours: 'bor' } }, m: [{ f: 'n', t: 'd', k: 'w', l: 'RENAME' }] },
      { t: 'Eski kod hali tirik', d: 'Rolling update tugaguncha ikki nusxa eski kodda. Har so‘rovi: `column "estimate" does not exist`.', mark: { o: 'bad' }, m: [{ f: 'o', t: 'd', k: 'r', l: 'SELECT estimate' }, { f: 'd', t: 'o', k: 'no', l: 'ustun yo‘q' }] },
      { t: 'Rollback ham yo‘q', d: 'Yangi versiyada xato topildi, orqaga qaytmoqchisiz — eski kod bu bazada **ishlamaydi**.', mark: { n: 'bad' }, m: [{ f: 'n', t: 'o', k: 'no', l: 'orqaga yo‘l yo‘q' }] },
    ], end: { t: 'Kichik buyruq, katta to‘xtash', d: '“Kechasi qilamiz” ham yechim emas: xato ertalab chiqadi. Buzadigan o‘zgarishni bo‘lib yuboring.' } },
    { id: 'ok', label: 'To‘rt bosqich', steps: [
      { t: '1. Expand: qo‘shish', d: 'Yangi ustun yonida paydo bo‘ladi. Trigger birini o‘zgartirsa ikkinchisini ham yangilaydi. **Eski kod hech narsani sezmaydi**.', set: { d: { estimate: 'bor', estimate_hours: 'NULL' } }, m: [{ f: 'g', t: 'd', k: 's', l: 'trigger ulandi' }, { f: 'o', t: 'd', k: 'w', l: 'estimate = 5' }, { f: 'd', t: 'g', k: 's', l: 'ikkalasi ham 5' }] },
      { t: '2. Backfill: eskilarini to‘ldirish', d: '2 million eski qator **5000 tadan**, har bo‘lak alohida tranzaksiya. Bittada qilsangiz, jadval daqiqalab qulflanadi.', m: [{ f: 'b', t: 'd', k: 'f', l: '5000 qatordan', set: { d: { estimate_hours: 'to‘liq' } } }] },
      { t: '3. Kod almashadi', d: 'Yangi kod yangi ustunni o‘qiydi. Eskisi hali ham ishlayapti: ikkala ustun ham **teng**.', mark: { n: 'ok', o: 'ok' }, m: [{ f: 'n', t: 'd', k: 'r', l: 'estimate_hours' }, { f: 'o', t: 'd', k: 'r', l: 'estimate' }], ask: { q: 'Shu paytda yangi versiyada jiddiy xato topildi. Nima bo‘ladi?', o: ['Baza buzilgan, zaxiradan tiklaymiz', 'Oddiygina eski versiyaga qaytamiz: uning ustuni joyida', 'Trigger to‘xtaydi'], a: 1, w: 'Usulning butun ma’nosi shu: har qadam orqaga qaytariladi.' } },
      { t: '4. Contract: olib tashlash', d: 'Bir necha **kundan** keyin. Eski kod qolmaganiga ishonch hosil qilib, trigger va eski ustun o‘chiriladi.', mark: { o: 'off', g: 'off' }, m: [{ f: 'n', t: 'd', k: 'w', l: 'DROP COLUMN', set: { d: { estimate: null, estimate_hours: 'yagona' } } }] },
    ], end: { t: 'To‘rt deploy, nol to‘xtash', d: 'Tur almashtirish, jadvalni bo‘lish, `NOT NULL` qo‘shish — hammasi shu naqsh bilan: avval qo‘sh, keyin ko‘chir, oxirida olib tashla.' } },
  ],
}
