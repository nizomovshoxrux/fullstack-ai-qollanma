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
  title: 'Ustun nomini saytni to‘xtatmasdan almashtirish', nodes, kinds, intro: '`estimate` ustunini `estimate_hours` deb o‘zgartirmoqchimiz. Qiyinligi: yangi versiya serverlarga bittalab o‘rnatiladi, ya’ni bir necha daqiqa **eski va yangi kod birga** ishlaydi. Baza shu paytda ikkalasiga ham to‘g‘ri kelishi kerak.', watch: ['Har qadamdan keyin eski kod ishlaydimi?', 'Xato chiqsa, orqaga qaytsa bo‘ladimi?'],
  variants: [
    { id: 'bad', label: 'Bitta RENAME', bad: true, steps: [
      { t: 'Eng qisqa yo‘l', d: 'Eng qisqa yo‘l: nomni bitta buyruq bilan almashtirdik. Bir millisekund ketdi.', set: { d: { estimate: null, estimate_hours: 'bor' } }, m: [{ f: 'n', t: 'd', k: 'w', l: 'RENAME' }] },
      { t: 'Eski kod hali tirik', d: 'Lekin ikki server hali eski kodda. U `estimate` ni so‘raydi, bunday ustun esa endi yo‘q. Har so‘rov xato beradi.', mark: { o: 'bad' }, m: [{ f: 'o', t: 'd', k: 'r', l: 'SELECT estimate' }, { f: 'd', t: 'o', k: 'no', l: 'ustun yo‘q' }] },
      { t: 'Rollback ham yo‘q', d: 'Yangi versiyada ham xato chiqdi, orqaga qaytmoqchisiz. Eski kod bu bazada **ishlamaydi**.', mark: { n: 'bad' }, m: [{ f: 'n', t: 'o', k: 'no', l: 'orqaga yo‘l yo‘q' }] },
    ], end: { t: 'Kichik buyruq, katta to‘xtash', d: '“Kechasi qilamiz” ham yechim emas. Bunday o‘zgarishni bir necha qadamga bo‘ling.' } },
    { id: 'ok', label: 'To‘rt bosqich', steps: [
      { t: '1. Expand: qo‘shish', d: '**Qo‘shish.** Yangi ustun eskisining yonida paydo bo‘ldi. Trigger biri o‘zgarsa, ikkinchisini ham yangilab turadi. Eski kod hech narsani sezmadi.', set: { d: { estimate: 'bor', estimate_hours: 'NULL' } }, m: [{ f: 'g', t: 'd', k: 's', l: 'trigger ulandi' }, { f: 'o', t: 'd', k: 'w', l: 'estimate = 5' }, { f: 'd', t: 'g', k: 's', l: 'ikkalasi ham 5' }] },
      { t: '2. Backfill: eskilarini to‘ldirish', d: '**To‘ldirish.** 2 million eski qator 5000 tadan to‘ldiriladi. Birdan qilsangiz, jadval bir necha daqiqa qulflanadi.', m: [{ f: 'b', t: 'd', k: 'f', l: '5000 qatordan', set: { d: { estimate_hours: 'to‘liq' } } }] },
      { t: '3. Kod almashadi', d: '**Kod almashadi.** Yangi kod yangi ustunni o‘qiydi. Eskisi ham ishlayapti, chunki ikkala ustunda bir xil qiymat.', mark: { n: 'ok', o: 'ok' }, m: [{ f: 'n', t: 'd', k: 'r', l: 'estimate_hours' }, { f: 'o', t: 'd', k: 'r', l: 'estimate' }], ask: { q: 'Shu paytda yangi versiyada jiddiy xato topildi. Nima bo‘ladi?', o: ['Baza buzilgan, zaxiradan tiklaymiz', 'Oddiygina eski versiyaga qaytamiz: uning ustuni joyida', 'Trigger to‘xtaydi'], a: 1, w: 'Usulning foydasi shu: har qadamdan orqaga qaytsa bo‘ladi.' } },
      { t: '4. Contract: olib tashlash', d: '**Olib tashlash.** Bir necha **kundan** keyin, eski kod hech qayerda qolmagach, eski ustun va trigger o‘chiriladi.', mark: { o: 'off', g: 'off' }, m: [{ f: 'n', t: 'd', k: 'w', l: 'DROP COLUMN', set: { d: { estimate: null, estimate_hours: 'yagona' } } }] },
    ], end: { t: 'To‘rt deploy, nol to‘xtash', d: 'To‘rt marta chiqarildi, sayt bir marta ham to‘xtamadi. Ustun turini almashtirishda ham shunday: avval qo‘shing, ko‘chiring, oxirida olib tashlang.' } },
  ],
}
