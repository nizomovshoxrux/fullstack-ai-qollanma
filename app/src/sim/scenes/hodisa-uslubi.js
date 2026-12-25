// Orkestratsiya va xoreografiya
const nodes = {
  b: { label: 'Buyurtma', sub: 'orkestrator bo‘lishi mumkin', icon: 'bucket', x: 8, y: 50, mx: 24, my: 9, c: 'blue' },
  o: { label: 'Ombor', sub: 'band qiladi', icon: 'box', x: 86, y: 12, mx: 78, my: 28, c: 'teal' },
  t: { label: 'To‘lov', sub: 'pul yechadi', icon: 'key', x: 94, y: 50, mx: 78, my: 54, c: 'violet' },
  y: { label: 'Yetkazish', sub: 'kuryer', icon: 'road', x: 86, y: 90, mx: 76, my: 82, c: 'green' },
  j: { label: 'Hodisalar jurnali', sub: 'Kafka, Redis Streams', icon: 'queue', x: 46, y: 50, mx: 26, my: 54, c: 'amber' },
}
const kinds = { c: ['Buyruq', 'blue'], r: ['Javob', 'green'], e: ['Hodisa', 'amber'], no: ['Xato', 'coral'] }
export default {
  title: 'Dirijyor yoki improvizatsiya', nodes, kinds, intro: 'Buyurtma to‘rt xizmatdan o‘tadi. Kim kimga “endi sening navbating” deydi? Bitta **dirijyor** aytadimi yoki har kim **eshitib**, o‘zi biladimi?', watch: ['Oqimni bitta joyda o‘qib bo‘ladimi?', 'Yangi xizmat qo‘shish uchun kim o‘zgaradi?'],
  variants: [
    { id: 'ork', label: 'Orkestratsiya', steps: [
      { t: 'Dirijyor buyuradi', d: 'Buyurtma xizmati qadamlarni biladi: avval band qil, keyin to‘lat, keyin yubor.', mark: { j: 'off' }, m: [{ f: 'b', t: 'o', k: 'c', l: 'band qil' }, { f: 'o', t: 'b', k: 'r', l: 'band' }, { f: 'b', t: 't', k: 'c', l: 'pul yech' }, { f: 't', t: 'b', k: 'r', l: 'yechildi' }, { f: 'b', t: 'y', k: 'c', l: 'jo‘nat' }] },
      { t: 'Xato bo‘lsa — u qaytaradi', d: 'Karta rad etildi. Dirijyor omborga “bandni yech” deydi. Qaysi qadamda to‘xtaganini bilish uchun **bitta jadvalga** qarash yetadi.', mark: { t: 'bad' }, m: [{ f: 'b', t: 't', k: 'c', l: 'pul yech' }, { f: 't', t: 'b', k: 'no', l: 'rad etildi' }, { f: 'b', t: 'o', k: 'c', l: 'bandni yech' }] },
    ], end: { t: 'Murakkab oqim uchun', d: 'Shart, kutish, qaytarish ko‘p bo‘lsa. Narxi: dirijyor hammani biladi — yangi qadam uchun **u** o‘zgaradi.' } },
    { id: 'xor', label: 'Xoreografiya', steps: [
      { t: '“Buyurtma yaratildi”', d: 'Buyruq emas — **xabar**. Buyurtma xizmati kim eshitishini bilmaydi.', m: [{ f: 'b', t: 'j', k: 'e', l: 'Yaratildi' }, { f: 'j', t: 'o', k: 'e', l: 'Yaratildi' }, { f: 'o', t: 'j', k: 'e', l: 'Band qilindi' }] },
      { t: 'Har biri o‘z hodisasini eshitadi', d: 'To‘lov “Band qilindi” ni, yetkazish “To‘landi” ni kutib turibdi.', m: [{ f: 'j', t: 't', k: 'e', l: 'Band qilindi' }, { f: 't', t: 'j', k: 'e', l: 'To‘landi' }, { f: 'j', t: 'y', k: 'e', l: 'To‘landi' }] },
      { t: '“Nega to‘xtab qoldi?”', d: 'Buyurtma ikki soatdan beri qimirlamayapti. Javob **hech qaysi** bitta joyda yo‘q: to‘rt xizmatning log’ini yig‘ish kerak.', mark: { j: 'bad' }, m: [{ f: 'j', t: 't', k: 'no', l: 'kim javob bermadi?' }], ask: { q: 'Yangi talab: har buyurtmadan keyin bonus ball. Qaysi usulda osonroq?', o: ['Orkestratsiya', 'Xoreografiya: ball xizmati hodisani tinglaydi, **hech kim o‘zgarmaydi**', 'Bir xil'], a: 1, w: 'Asosiy oqimga ta’sir qilmaydigan qo‘shimchalar — hodisaning eng kuchli joyi.' } },
    ], end: { t: 'Ikkalasini aralashtiring', d: 'Pul va tovar yo‘li — orkestrator. Atrofidagi qo‘shimchalar (xat, ball, statistika) — hodisalar.' } },
  ],
}
