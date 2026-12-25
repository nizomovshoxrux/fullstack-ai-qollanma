import { push, pop, set, log, del } from '../trace.js'
export default {
  kind: 'trace', title: 'Closure: funksiya o‘zgaruvchini eslab qoladi',
  panels: [
    { id: 'stack', label: 'Call stack', type: 'stack', c: 'blue' },
    { id: 'env', label: 'Xotira: o‘zgaruvchilar muhiti', hint: 'heap', c: 'violet' },
    { id: 'glob', label: 'Global o‘zgaruvchilar', c: 'teal' },
  ],
  variants: [
    {
      id: 'counter', label: 'Hisoblagich', file: 'counter.js',
      intro: 'Odatda funksiya tugagach, uning ichidagi o‘zgaruvchilar o‘chib ketadi. Lekin funksiya ichida boshqa funksiya yaratib qaytarsak, u tashqaridagi `count` ni **eslab qoladi** va undan foydalanaveradi. Bu — **closure**.\n**Misolda:** `createCounter` hisoblagich yasab beradi. Vue’dagi `useCounter()` kabi funksiyalar ham shunday ishlaydi.',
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
        { line: 9, t: 'createCounter(1)', d: '`createCounter(1)` chaqirildi. Xotirada shu chaqiruv uchun alohida joy (**muhit**) ochildi: `step = 1`, `count = 0`.', ops: [push('stack', 'cc', 'createCounter(1)'), push('env', 'e1', 'muhit №1: step=1, count=0')] },
        { line: 3, t: 'Funksiya qaytarildi', d: 'Funksiya ichki funksiyani qaytardi va tugadi. Lekin `count` o‘chmadi: qaytarilgan funksiya undan foydalanadi, unga **havola** bor.', ops: [pop('stack'), push('glob', 'g1', 'byOne → funksiya (muhit №1)')] },
        { line: 10, t: 'createCounter(10)', d: '`createCounter(10)` ikkinchi marta chaqirildi va o‘zi uchun **alohida** muhit ochdi. Ikki hisoblagich bir-birining `count` ini ko‘rmaydi.', ops: [push('stack', 'cc2', 'createCounter(10)'), push('env', 'e2', 'muhit №2: step=10, count=0', 'amber'), pop('stack'), push('glob', 'g2', 'byTen → funksiya (muhit №2)', 'amber')] },
        { line: 12, t: 'byOne() ikki marta', d: '`byOne()` ikki marta chaqirildi. Har safar o‘sha **bitta** `count` oshdi: 1, keyin 2.', ops: [push('stack', 'b1', 'byOne()'), set('e1', 'muhit №1: step=1, count=1'), pop('stack'), push('stack', 'b2', 'byOne()'), set('e1', 'muhit №1: step=1, count=2'), pop('stack'), log('1 2')] },
        { line: 13, t: 'byTen()', d: '`byTen()` o‘zining `count` ini oshirdi: 10. Birinchisiga ta’sir qilmadi.', ops: [push('stack', 'b3', 'byTen()'), set('e2', 'muhit №2: step=10, count=10', 'amber'), pop('stack'), log('10')] },
      ],
      end: { t: 'Closure — funksiya va u eslab qolgan o‘zgaruvchilar', d: '**Foydasi:** `count` tashqaridan ko‘rinmaydi, uni faqat shu funksiya o‘zgartira oladi. **Ehtiyot bo‘ling:** funksiya katta ma’lumotni eslab qolsa, o‘sha ma’lumot xotirada turaveradi.' },
    },
    {
      id: 'var', label: 'var tuzog‘i', bad: true, file: 'loop-var.js',
      intro: 'Uchta taymer nima chiqaradi? Ko‘pchilik 0, 1, 2 deb o‘ylaydi. Lekin `var` butun sikl uchun **bitta** `i` yaratadi va uchala funksiya o‘sha bittasiga qaraydi.',
      code: `for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0)
}`,
      steps: [
        { line: 1, t: 'Bitta i', d: '`var` jingalak qavsga emas, butun funksiyaga tegishli. Shuning uchun sikl necha marta aylansa ham `i` bitta.', ops: [push('env', 'ei', 'i = 0')] },
        { line: 2, t: 'Uchta callback', d: 'Har aylanishda yangi funksiya yaratildi, lekin uchalasi ham **o‘sha** `i` ni eslab qoldi.', ops: [push('glob', 'c1', 'callback 1 → i'), set('ei', 'i = 1'), push('glob', 'c2', 'callback 2 → i'), set('ei', 'i = 2'), push('glob', 'c3', 'callback 3 → i')] },
        { line: 1, t: 'Tsikl tugadi', d: 'Sikl tugadi, chunki `i` 3 ga yetdi. Taymerlar esa hali ishlagani yo‘q, ular navbatda kutyapti.', ops: [set('ei', 'i = 3')], ask: { q: 'Endi taymerlar ishlaydi. Nima chiqadi?', o: ['0 1 2', '3 3 3', '2 2 2'], a: 1, w: 'Funksiya qiymatni emas, **o‘zgaruvchining o‘zini** eslab qoladi. Uchalasi bitta `i` ga qaraydi, unda esa hozir 3 turibdi.' } },
        { line: 2, t: 'Taymerlar ishladi', d: 'Taymerlar ishladi, har biri hozirgi `i` ni o‘qidi: 3, 3, 3.', ops: [log('3', 'err'), log('3', 'err'), log('3', 'err')] },
      ],
      end: { t: '`let` ishlating', d: '`let` har aylanish uchun **yangi** `i` yaratadi. Keyingi ssenariyda ko‘ring.' },
    },
    {
      id: 'let', label: 'let yechimi', file: 'loop-let.js',
      code: `for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0)
}`,
      intro: 'O‘sha kod, faqat `var` o‘rniga `let` yozildi.',
      steps: [
        { line: 1, t: 'Har aylanish — yangi i', d: '`let` siklning har aylanishi uchun alohida `i` yaratadi. Birinchi funksiya o‘zining `i = 0` ini eslab qoldi.', ops: [push('env', 'l0', 'aylanish 1: i = 0'), push('glob', 'k0', 'callback 1 → i₀')] },
        { line: 2, t: 'Ikkinchi va uchinchi', d: 'Ikkinchi va uchinchi funksiya ham o‘z `i` siga ega: 1 va 2.', ops: [push('env', 'l1', 'aylanish 2: i = 1'), push('glob', 'k1', 'callback 2 → i₁'), push('env', 'l2', 'aylanish 3: i = 2'), push('glob', 'k2', 'callback 3 → i₂')] },
        { line: 2, t: 'Taymerlar', d: 'Taymerlar ishladi, har biri o‘zinikini o‘qidi: 0, 1, 2.', ops: [log('0', 'ok'), log('1', 'ok'), log('2', 'ok'), del('l0'), del('l1'), del('l2')] },
      ],
      end: { t: '0, 1, 2', d: 'Funksiyalar bajarilib bo‘lgach, `i` lar kerak bo‘lmay qoladi va xotiradan o‘chiriladi. Buni JavaScript o‘zi qiladi (garbage collection).' },
    },
  ],
}
