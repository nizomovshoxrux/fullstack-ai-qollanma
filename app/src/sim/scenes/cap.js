// CAP: tarmoq uzilganda tanlov
const nodes = {
  m: { label: '1-mijoz', sub: 'Toshkent', icon: 'user', x: 6, y: 16, mx: 20, my: 9, c: 'blue' },
  a: { label: 'A nusxa', sub: 'Toshkent', icon: 'database', x: 32, y: 50, mx: 24, my: 44, c: 'teal' },
  b: { label: 'B nusxa', sub: 'Frankfurt', icon: 'database', x: 68, y: 50, mx: 76, my: 44, c: 'violet' },
  n: { label: '2-mijoz', sub: 'Frankfurt', icon: 'user', x: 94, y: 16, mx: 80, my: 9, c: 'amber' },
  o: { label: 'Bitta chipta', sub: 'oxirgisi', icon: 'seats', x: 50, y: 94, mx: 50, my: 84, c: 'coral' },
}
const kinds = { q: ['Sotib olish', 'blue'], s: ['Sinxronlash', 'teal'], ok: ['Sotildi', 'green'], no: ['Uzildi / rad', 'coral'] }
export default {
  title: 'CAP: tarmoq uzildi, chipta bitta', nodes, kinds, intro: 'Ikki shahar, ikki nusxa, oxirgi chipta. Oddiy kunda hammasi joyida. Savol faqat **uzilish paytida** paydo bo‘ladi: rad etamizmi yoki javob beramizmi?', watch: ['Uzilish paytida kim xizmat ola oldi?', 'Aloqa tiklangach, nima tuzatiladi?'],
  variants: [
    { id: 'norm', label: 'Oddiy kun', steps: [
      { t: 'Ikki nusxa gaplashadi', d: 'A sotishdan oldin B bilan kelishdi. 85 ms qo‘shimcha — lekin ikkalasi ham bir xil biladi.', set: { a: { qoldiq: 1 }, b: { qoldiq: 1 } }, m: [{ f: 'm', t: 'a', k: 'q', l: 'sotib olaman' }, { f: 'a', t: 'b', k: 's', l: 'sotyapman' }, { f: 'b', t: 'a', k: 's', l: 'kelishildi', set: { a: { qoldiq: 0 }, b: { qoldiq: 0 } } }, { f: 'a', t: 'm', k: 'ok', l: 'chipta sizniki' }] },
      { t: 'Kechikkan mijoz', d: 'B ham biladi: qolmagan.', m: [{ f: 'n', t: 'b', k: 'q', l: 'sotib olaman' }, { f: 'b', t: 'n', k: 'no', l: 'sotilgan' }] },
    ], end: { t: 'Uzilish yo‘q — tanlov ham yo‘q', d: 'Shuning uchun “uchtadan ikkitasini tanla” degan ta’rif chalg‘itadi: tarmoq uzilishi (**P**) sizdan so‘ramaydi.' } },
    { id: 'cp', label: 'CP: rad etish', steps: [
      { t: 'Kabel uzildi', d: 'A va B bir-birini ko‘rmayapti.', set: { a: { qoldiq: 1 }, b: { qoldiq: 1 } }, mark: { b: 'off' }, m: [{ f: 'a', t: 'b', k: 'no', l: 'javob yo‘q' }] },
      { t: 'B sotishdan bosh tortdi', d: 'Kelisha olmasa — sotmaydi: “Hozir bajarib bo‘lmaydi, birozdan keyin urinib ko‘ring”. Frankfurt mijozlari **xizmatsiz** qoldi.', m: [{ f: 'n', t: 'b', k: 'q', l: 'sotib olaman' }, { f: 'b', t: 'n', k: 'no', l: 'hozir emas' }] },
      { t: 'Aloqa tiklandi', d: 'Hech qanday tuzatish kerak emas: xato qaror qabul qilinmagan.', mark: { b: 'ok' }, m: [{ f: 'a', t: 'b', k: 's', l: 'qoldiq: 1' }] },
    ], end: { t: 'To‘lov, bron, qulf', d: 'Xato javob rad javobdan yomon bo‘lsa. etcd, sinxron replikali PostgreSQL.' } },
    { id: 'ap', label: 'AP: javob berish', bad: true, steps: [
      { t: 'Kabel uzildi, savdo davom', d: 'Ikkala nusxa ham “menda 1 ta bor” deb biladi.', set: { a: { qoldiq: 1 }, b: { qoldiq: 1 } }, m: [{ f: 'a', t: 'b', k: 'no', l: 'javob yo‘q' }] },
      { t: 'Bitta chipta ikki kishiga', d: 'Ikkalasi ham “tabriklaymiz” oldi. Hech kim kutmadi, hech kim rad etilmadi.', mark: { o: 'bad' }, m: [{ f: 'm', t: 'a', k: 'q', l: 'sotib olaman' }, { f: 'a', t: 'm', k: 'ok', l: 'sizniki', set: { a: { qoldiq: 0 } } }, { f: 'n', t: 'b', k: 'q', l: 'sotib olaman' }, { f: 'b', t: 'n', k: 'ok', l: 'sizniki', set: { b: { qoldiq: 0 } } }] },
      { t: 'Kelishtirish — sizning ishingiz', d: 'Aloqa tiklangach ziddiyat topildi. Bittasiga uzr va pul qaytarish — bu **biznes** qoidasi, baza buni bilmaydi.', m: [{ f: 'a', t: 'b', k: 's', l: 'ziddiyat!' }, { f: 'b', t: 'n', k: 'no', l: 'uzr, pul qaytarildi' }], ask: { q: 'Do‘kon savati uchun qaysi biri?', o: ['CP: savat ham aniq bo‘lsin', 'AP: savat doim ishlasin, ikki nusxani **birlashtiramiz**', 'Farqi yo‘q'], a: 1, w: 'Savatda ortiqcha narsa — kichik noqulaylik. Ochilmagan savat — yo‘qolgan savdo. To‘lov tugmasi esa CP.' } },
    ], end: { t: 'Savat, lenta, hisoblagich', d: 'Javob bermaslik noto‘g‘ri javobdan yomon bo‘lsa. Cassandra, DynamoDB (standart), DNS.' } },
  ],
}
