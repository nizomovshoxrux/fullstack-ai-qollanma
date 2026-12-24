import { push, pop, set, log, del } from '../trace.js'
export default {
  kind: 'trace', title: 'Closure: funksiya o‘z muhitini eslab qoladi',
  panels: [
    { id: 'stack', label: 'Call stack', type: 'stack', c: 'blue' },
    { id: 'env', label: 'Xotira: o‘zgaruvchilar muhiti', hint: 'heap', c: 'violet' },
    { id: 'glob', label: 'Global o‘zgaruvchilar', c: 'teal' },
  ],
  variants: [
    {
      id: 'counter', label: 'Hisoblagich', file: 'counter.js',
      intro: '`createCounter()` tugadi, uning ichidagi `count` o‘chib ketishi kerakdek. Lekin u **yashab qolgan**: qaytarilgan funksiya unga havola saqlaydi. Vue composable’lari (`useCounter`) aynan shunga tayanadi.',
      code: `function createCounter(step) {
  let count = 0
  return () => {
    count += step
    return count
  }
}

const byOne = createCounter(1)
const byTen = createCounter(10)

console.log(byOne(), byOne())
console.log(byTen())`,
      steps: [
        { line: 9, t: 'createCounter(1)', d: 'Yangi chaqiruv — xotirada yangi **muhit** (environment): `step = 1`, `count = 0`.', ops: [push('stack', 'cc', 'createCounter(1)'), push('env', 'e1', 'muhit №1: step=1, count=0')] },
        { line: 3, t: 'Funksiya qaytarildi', d: 'Ichki funksiya yaratildi va u **muhit №1 ga havola** oladi. Tashqi funksiya stack’dan chiqdi, lekin muhit o‘chmaydi — unga hali havola bor.', ops: [pop('stack'), push('glob', 'g1', 'byOne → funksiya (muhit №1)')] },
        { line: 10, t: 'createCounter(10)', d: 'Ikkinchi chaqiruv — **mustaqil** muhit №2. Ikkita hisoblagich bir-birini ko‘rmaydi.', ops: [push('stack', 'cc2', 'createCounter(10)'), push('env', 'e2', 'muhit №2: step=10, count=0', 'amber'), pop('stack'), push('glob', 'g2', 'byTen → funksiya (muhit №2)', 'amber')] },
        { line: 12, t: 'byOne() ikki marta', d: 'Har chaqiruv o‘sha **bitta** muhitdagi `count` ni o‘zgartiradi.', ops: [push('stack', 'b1', 'byOne()'), set('e1', 'muhit №1: step=1, count=1'), pop('stack'), push('stack', 'b2', 'byOne()'), set('e1', 'muhit №1: step=1, count=2'), pop('stack'), log('1 2')] },
        { line: 13, t: 'byTen()', d: 'Boshqa muhit — boshqa `count`.', ops: [push('stack', 'b3', 'byTen()'), set('e2', 'muhit №2: step=10, count=10', 'amber'), pop('stack'), log('10')] },
      ],
      end: { t: 'Closure = funksiya + uning muhiti', d: 'Muhit unga havola qilgan funksiya yashaguncha yashaydi. Foydasi: yashirin holat (modul, composable). Xavfi: katta obyektni “ushlab turadigan” closure xotirani oqizadi.' },
    },
    {
      id: 'var', label: 'var tuzog‘i', bad: true, file: 'loop-var.js',
      intro: 'Taniqli intervyu savoli: uchta taymer nima chiqaradi? `var` butun funksiya uchun **bitta** o‘zgaruvchi yaratadi — hamma callback bitta `i` ga qaraydi.',
      code: `for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0)
}`,
      steps: [
        { line: 1, t: 'Bitta i', d: '`var` blokka emas, funksiyaga tegishli: butun tsikl uchun **bitta** `i`.', ops: [push('env', 'ei', 'i = 0')] },
        { line: 2, t: 'Uchta callback', d: 'Har aylanishda yangi funksiya yaratiladi, lekin hammasi **o‘sha** `i` ga havola qiladi.', ops: [push('glob', 'c1', 'callback 1 → i'), set('ei', 'i = 1'), push('glob', 'c2', 'callback 2 → i'), set('ei', 'i = 2'), push('glob', 'c3', 'callback 3 → i')] },
        { line: 1, t: 'Tsikl tugadi', d: '`i` 3 bo‘lganda shart yolg‘on bo‘ldi. Taymerlar hali ishlamadi — ular navbatda.', ops: [set('ei', 'i = 3')], ask: { q: 'Endi taymerlar ishlaydi. Nima chiqadi?', o: ['0 1 2', '3 3 3', '2 2 2'], a: 1, w: 'Callback qiymatni emas, **o‘zgaruvchini** eslab qoladi. Hammasi bitta `i` ga qaraydi, u esa hozir 3.' } },
        { line: 2, t: 'Taymerlar ishladi', d: 'Uchala callback hozirgi `i` ni o‘qidi.', ops: [log('3', 'err'), log('3', 'err'), log('3', 'err')] },
      ],
      end: { t: '`let` ishlating', d: '`let` har aylanish uchun **yangi** `i` yaratadi — shuning uchun “let” variantida 0, 1, 2 chiqadi. Eski kodda bu IIFE bilan hal qilinardi.' },
    },
    {
      id: 'let', label: 'let yechimi', file: 'loop-let.js',
      code: `for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0)
}`,
      intro: 'Xuddi o‘sha kod, faqat `var` o‘rniga `let`.',
      steps: [
        { line: 1, t: 'Har aylanish — yangi i', d: '`let` tsiklda har aylanish uchun alohida o‘zgaruvchi (alohida muhit) yaratadi.', ops: [push('env', 'l0', 'aylanish 1: i = 0'), push('glob', 'k0', 'callback 1 → i₀')] },
        { line: 2, t: 'Ikkinchi va uchinchi', d: 'Callback’lar har biri o‘z `i` sini eslab qoladi.', ops: [push('env', 'l1', 'aylanish 2: i = 1'), push('glob', 'k1', 'callback 2 → i₁'), push('env', 'l2', 'aylanish 3: i = 2'), push('glob', 'k2', 'callback 3 → i₂')] },
        { line: 2, t: 'Taymerlar', d: 'Har biri o‘z muhitidan o‘qiydi.', ops: [log('0', 'ok'), log('1', 'ok'), log('2', 'ok'), del('l0'), del('l1'), del('l2')] },
      ],
      end: { t: '0, 1, 2', d: 'Callback bajarilgach muhitlar ham tozalanadi — hech kim ularga havola qilmaydi (garbage collection).' },
    },
  ],
}
