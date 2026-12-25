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
  title: 'CAP: tarmoq uzildi, chipta bitta', nodes, kinds, intro: 'Ikki shaharda ikki server, oxirgi bitta chipta. Oddiy kunda ular kelishib ishlaydi. Orasidagi **aloqa uzilsa** esa tanlash kerak: sotishdan bosh tortasizmi yoki xato qilish xavfi bilan sotaverasizmi? Bu tanlov **CAP teoremasi** deyiladi.', watch: ['Aloqa yo‘q paytda kim xizmat oldi?', 'Aloqa tiklangach, nimani tuzatish kerak bo‘ldi?'],
  variants: [
    { id: 'norm', label: 'Oddiy kun', steps: [
      { t: 'Ikki nusxa gaplashadi', d: 'Oddiy kun. Toshkentdagi server sotishdan oldin Frankfurtdagisi bilan kelishdi. 85 ms ketdi, lekin ikkalasi ham bir xil narsani biladi.', set: { a: { qoldiq: 1 }, b: { qoldiq: 1 } }, m: [{ f: 'm', t: 'a', k: 'q', l: 'sotib olaman' }, { f: 'a', t: 'b', k: 's', l: 'sotyapman' }, { f: 'b', t: 'a', k: 's', l: 'kelishildi', set: { a: { qoldiq: 0 }, b: { qoldiq: 0 } } }, { f: 'a', t: 'm', k: 'ok', l: 'chipta sizniki' }] },
      { t: 'Kechikkan mijoz', d: 'Ikkinchi mijoz kech qoldi: Frankfurt ham chipta tugaganini biladi.', m: [{ f: 'n', t: 'b', k: 'q', l: 'sotib olaman' }, { f: 'b', t: 'n', k: 'no', l: 'sotilgan' }] },
    ], end: { t: 'Uzilish yo‘q — tanlov ham yo‘q', d: 'Aloqa bor ekan, tanlash kerak emas. Savol faqat uzilish paytida chiqadi, uzilish esa sizdan so‘ramaydi.' } },
    { id: 'cp', label: 'CP: rad etish', steps: [
      { t: 'Kabel uzildi', d: 'Kabel uzildi. Serverlar bir-birini ko‘rmayapti.', set: { a: { qoldiq: 1 }, b: { qoldiq: 1 } }, mark: { b: 'off' }, m: [{ f: 'a', t: 'b', k: 'no', l: 'javob yo‘q' }] },
      { t: 'B sotishdan bosh tortdi', d: 'Frankfurt kelisha olmagani uchun sotmaydi: “Hozir bajarib bo‘lmaydi, birozdan keyin urinib ko‘ring”. Bu **CP**: aniqlik muhimroq, lekin bir qism odam xizmatsiz qoldi.', m: [{ f: 'n', t: 'b', k: 'q', l: 'sotib olaman' }, { f: 'b', t: 'n', k: 'no', l: 'hozir emas' }] },
      { t: 'Aloqa tiklandi', d: 'Aloqa tiklandi. Tuzatadigan narsa yo‘q: xato qilinmagan.', mark: { b: 'ok' }, m: [{ f: 'a', t: 'b', k: 's', l: 'qoldiq: 1' }] },
    ], end: { t: 'To‘lov, bron, qulf', d: 'Xato javob rad javobidan yomonroq joyda: to‘lov, bron.' } },
    { id: 'ap', label: 'AP: javob berish', bad: true, steps: [
      { t: 'Kabel uzildi, savdo davom', d: 'Kabel uzildi, lekin ikkala server ham “menda bitta bor” deb savdoni davom ettirdi. Bu **AP**: xizmat to‘xtamasligi muhimroq.', set: { a: { qoldiq: 1 }, b: { qoldiq: 1 } }, m: [{ f: 'a', t: 'b', k: 'no', l: 'javob yo‘q' }] },
      { t: 'Bitta chipta ikki kishiga', d: 'Bitta chipta ikki kishiga sotildi. Hech kim rad javobi olmadi.', mark: { o: 'bad' }, m: [{ f: 'm', t: 'a', k: 'q', l: 'sotib olaman' }, { f: 'a', t: 'm', k: 'ok', l: 'sizniki', set: { a: { qoldiq: 0 } } }, { f: 'n', t: 'b', k: 'q', l: 'sotib olaman' }, { f: 'b', t: 'n', k: 'ok', l: 'sizniki', set: { b: { qoldiq: 0 } } }] },
      { t: 'Kelishtirish — sizning ishingiz', d: 'Aloqa tiklangach, xato bilindi. Bittasidan uzr so‘rab, pulini qaytarish kerak. Buni baza emas, **sizning qoidangiz** hal qiladi.', m: [{ f: 'a', t: 'b', k: 's', l: 'ziddiyat!' }, { f: 'b', t: 'n', k: 'no', l: 'uzr, pul qaytarildi' }], ask: { q: 'Do‘kon savati uchun qaysi biri to‘g‘ri?', o: ['CP: savat ham aniq bo‘lsin', 'AP: savat doim ishlasin, ikki nusxani **birlashtiramiz**', 'Farqi yo‘q'], a: 1, w: 'Savatda bitta ortiqcha narsa — kichik noqulaylik, ochilmagan savat — yo‘qolgan savdo. To‘lov tugmasi esa aniq bo‘lishi kerak.' } },
    ], end: { t: 'Savat, lenta, hisoblagich', d: 'Javob bermaslik xato javobdan yomonroq joyda: savat, yangiliklar, hisoblagich.' } },
  ],
}
