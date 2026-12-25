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
  title: 'Kim keyingi ishni boshlaydi?', nodes, kinds, intro: 'Buyurtma to‘rt xizmatdan o‘tadi. Ikki yo‘l bor: bitta **boshqaruvchi** har biriga navbati bilan buyuradi (orkestratsiya) yoki har xizmat **voqeani eshitib**, o‘z ishini o‘zi boshlaydi (xoreografiya).', watch: ['Butun jarayonni bitta joyda ko‘rsa bo‘ladimi?', 'Yangi xizmat qo‘shilsa, kimning kodi o‘zgaradi?'],
  variants: [
    { id: 'ork', label: 'Orkestratsiya', steps: [
      { t: 'Dirijyor buyuradi', d: '**Orkestratsiya**: buyurtma xizmati hamma qadamni biladi va buyuradi: avval band qil, keyin pulni yech, keyin yubor.', mark: { j: 'off' }, m: [{ f: 'b', t: 'o', k: 'c', l: 'band qil' }, { f: 'o', t: 'b', k: 'r', l: 'band' }, { f: 'b', t: 't', k: 'c', l: 'pul yech' }, { f: 't', t: 'b', k: 'r', l: 'yechildi' }, { f: 'b', t: 'y', k: 'c', l: 'jo‘nat' }] },
      { t: 'Xato bo‘lsa — u qaytaradi', d: 'Karta rad etildi. Boshqaruvchi omborga “bandni bekor qil” deydi. Qayerda to‘xtaganini bilish uchun **bitta jadvalga** qarash yetadi.', mark: { t: 'bad' }, m: [{ f: 'b', t: 't', k: 'c', l: 'pul yech' }, { f: 't', t: 'b', k: 'no', l: 'rad etildi' }, { f: 'b', t: 'o', k: 'c', l: 'bandni yech' }] },
    ], end: { t: 'Murakkab oqim uchun', d: 'Shartlar va qaytarishlar ko‘p bo‘lsa, shu qulay. Kamchiligi: yangi qadam qo‘shilsa, boshqaruvchi o‘zgaradi.' } },
    { id: 'xor', label: 'Xoreografiya', steps: [
      { t: '“Buyurtma yaratildi”', d: '**Xoreografiya**: buyurtma xizmati faqat e’lon qiladi: “buyurtma yaratildi”. Kim eshitishini bilmaydi.', m: [{ f: 'b', t: 'j', k: 'e', l: 'Yaratildi' }, { f: 'j', t: 'o', k: 'e', l: 'Yaratildi' }, { f: 'o', t: 'j', k: 'e', l: 'Band qilindi' }] },
      { t: 'Har biri o‘z hodisasini eshitadi', d: 'Ombor buni eshitib, tovarni band qiladi va “band qilindi” deydi. To‘lov shuni eshitadi va hokazo.', m: [{ f: 'j', t: 't', k: 'e', l: 'Band qilindi' }, { f: 't', t: 'j', k: 'e', l: 'To‘landi' }, { f: 'j', t: 'y', k: 'e', l: 'To‘landi' }] },
      { t: '“Nega to‘xtab qoldi?”', d: 'Buyurtma ikki soatdan beri qimirlamayapti. Nega? Javob **bitta joyda yo‘q**: to‘rt xizmat yozuvlarini yig‘ib chiqish kerak.', mark: { j: 'bad' }, m: [{ f: 'j', t: 't', k: 'no', l: 'kim javob bermadi?' }], ask: { q: 'Yangi talab: har buyurtmadan keyin bonus ball. Qaysi usulda osonroq?', o: ['Orkestratsiya', 'Xoreografiya: ball xizmati voqeani eshitadi, **hech kim o‘zgarmaydi**', 'Bir xil'], a: 1, w: 'Asosiy ishga ta’sir qilmaydigan qo‘shimchalar uchun voqealar eng qulay.' } },
    ], end: { t: 'Ikkalasini aralashtiring', d: 'Ikkalasini birga ishlating: pul va tovar yo‘li — boshqaruvchi bilan, qo‘shimchalar (xat, ball, statistika) — voqealar bilan.' } },
  ],
}
