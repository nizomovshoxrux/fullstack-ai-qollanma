// Hujum zanjiri: kichik kompaniya qadam-baqadam qanday buziladi va zanjir qayerda uziladi
const nodes = {
  h: { label: 'Hujumchi', sub: 'uzoqdan ishlaydi', icon: 'hood', x: 5, y: 50, mx: 22, my: 8, c: 'coral' },
  x: { label: 'Xodim', sub: 'buxgalter', icon: 'user', x: 27, y: 18, mx: 76, my: 22, c: 'blue' },
  k: { label: 'Kirish sahifasi', sub: 'pochta, VPN', icon: 'shield', x: 46, y: 54, mx: 26, my: 40, c: 'teal' },
  s: { label: 'Ish serveri', sub: 'fayllar, dasturlar', icon: 'server', x: 68, y: 22, mx: 76, my: 54, c: 'violet' },
  d: { label: 'Mijozlar bazasi', sub: '40 000 yozuv', icon: 'database', x: 94, y: 48, mx: 24, my: 72, c: 'amber' },
  z: { label: 'Kuzatuv', sub: 'jurnal va ogohlantirish', icon: 'gauge', x: 70, y: 90, mx: 76, my: 90, c: 'green' },
}
const kinds = { x: ['Hujum', 'coral'], q: ['Oddiy ish', 'blue'], no: ['To‘xtatildi', 'amber'], ok: ['Himoya', 'green'] }
export default {
  title: 'Hujum zanjiri: kompaniya qadam-baqadam qanday buziladi', nodes, kinds,
  intro: 'Kinolarda buzish bir daqiqalik ish. Aslida bu **zanjir**: topish, kirish, ichkarida yurish, olib chiqish. Har halqa oldingisiga bog‘liq. Himoyachi uchun yaxshi xabar: **bitta halqani uzsangiz, hujum to‘xtaydi**.',
  watch: ['Hujumchi biror joyda “sehr” ishlatdimi yoki oddiy eshikdan kirdimi?', 'Qaysi halqani uzish eng oson?'],
  variants: [
    { id: 'no', label: 'Himoyasiz', bad: true, steps: [
      { t: 'O‘rganish', d: 'Hujumchi hech narsani buzmaydi, faqat qaraydi: saytda xodimlar ismi, LinkedIn’da buxgalter, pochta manzili `ism@firma.uz` ko‘rinishida. Bularning hammasi **ochiq** ma’lumot.', m: [{ f: 'h', t: 'x', k: 'x', l: 'Kim bu yerda ishlaydi?', i: 'ochiq ma’lumot' }] },
      { t: 'Soxta xat', d: '“Hisob-faktura muddati o‘tdi” degan xat keldi. Havola haqiqiyiga o‘xshagan kirish sahifasini ochdi, buxgalter parolini yozdi. Parol hujumchiga ketdi.', mark: { x: 'bad' }, m: [{ f: 'h', t: 'x', k: 'x', l: 'Hisob-faktura muddati o‘tdi', i: 'soxta havola' }, { f: 'x', t: 'h', k: 'x', l: 'Parol', i: 'soxta sahifaga yozildi' }] },
      { t: 'Oddiy kirish', d: 'Hujumchi pochtaga **haqiqiy parol** bilan kirdi. Tizim uchun bu buxgalterning o‘zi. Hech qanday ogohlantirish yo‘q: faqat parol so‘ralgan edi.', mark: { k: 'bad' }, m: [{ f: 'h', t: 'k', k: 'x', l: 'Login va parol', i: 'to‘g‘ri' }, { f: 'k', t: 's', k: 'q', l: 'Xush kelibsiz' }] },
      { t: 'Ichkarida yurish', d: 'Umumiy papkada `parollar.xlsx` yotgan ekan. Unda baza administratorining paroli ham bor. Bu qadam **yon tomonga harakat** deyiladi: kichik hisobdan kattasiga o‘tish.', mark: { s: 'bad' }, m: [{ f: 's', t: 's', k: 'x', l: 'parollar.xlsx', i: 'umumiy papkada' }] },
      { t: 'Olib chiqish', d: 'Mijozlar ro‘yxati nusxalandi va tashqariga ketdi. Kechasi 03:10 da 2 GB chiqdi, lekin buni hech kim ko‘rmadi: kuzatuv yo‘q.', mark: { d: 'bad', z: 'off' }, m: [{ f: 's', t: 'd', k: 'x', l: 'Hammasini ber', i: 'admin paroli bilan' }, { f: 'd', t: 'h', via: ['s'], k: 'x', l: '40 000 mijoz', i: '2 GB, soat 03:10' }], ask: { q: 'Bu hujumda qaysi “xakerlik dasturi” hal qiluvchi bo‘ldi?', o: ['Maxfiy virus', 'Hech qaysisi: soxta xat, qayta ishlatilgan parol va ochiq papka', 'Juda kuchli kompyuter'], a: 1, w: 'Ko‘p hujumlar shunaqa: yangi texnologiya emas, eski xatolar. Shuning uchun oddiy himoyalar juda ko‘p hujumni to‘xtatadi.' } },
    ], end: { t: 'Besh halqa, hammasi oddiy', d: 'O‘rganish → aldash → kirish → ichkarida yurish → olib chiqish. Birortasi ham “sehr” emas. Endi xuddi shu hujumni himoya bilan ko‘ring.' } },
    { id: 'ok', label: 'Beshta oddiy himoya bilan', steps: [
      { t: 'Xat keldi', d: 'Hujumchi o‘sha soxta xatni yubordi va buxgalter yana parolini yozib qo‘ydi. **Odam xato qiladi** — himoya shuni hisobga olib quriladi.', m: [{ f: 'h', t: 'x', k: 'x', l: 'Hisob-faktura muddati o‘tdi' }, { f: 'x', t: 'h', k: 'x', l: 'Parol' }] },
      { t: 'Parol yetmadi', d: '**1-himoya: passkey.** Kirish uchun paroldan tashqari telefon yoki noutbukning o‘zi kerak. Soxta saytda u ishlamaydi, hujumchining qo‘lida esa yo‘q.', mark: { k: 'ok' }, m: [{ f: 'h', t: 'k', k: 'x', l: 'Login va parol', x: 'Passkey yo‘q' }] },
      { t: 'Kuzatuv sezdi', d: '**2-himoya: kuzatuv.** “Boshqa davlatdan to‘g‘ri parol, lekin ikkinchi qadam yo‘q” — bu parol o‘g‘irlanganining aniq belgisi. Tizim parolni darhol bekor qildi va navbatchiga yozdi.', m: [{ f: 'k', t: 'z', k: 'ok', l: 'Shubhali kirish' }, { f: 'z', t: 'k', k: 'ok', l: 'Parol bekor qilindi' }] },
      { t: 'Ichkariga kirsa ham', d: '**3-himoya: kam ruxsat.** Aytaylik, hujumchi boshqa yo‘l bilan kirdi. Buxgalter hisobi faqat buxgalteriya papkasini ochadi, parollar esa papkada emas, **parol menejerida**.', mark: { s: 'ok' }, m: [{ f: 'k', t: 's', k: 'x', l: 'Hamma papkani och', x: 'Ruxsat yo‘q' }] },
      { t: 'Bazaga yo‘l yopiq', d: '**4-himoya: bo‘lingan tarmoq.** Bazaga faqat dastur serveri ulana oladi. **5-himoya: chegara** — bir so‘rovda 40 000 yozuv so‘ralsa, baza rad etadi va ogohlantiradi.', mark: { d: 'ok' }, m: [{ f: 's', t: 'd', k: 'x', l: 'Hammasini ber', x: 'Bu yo‘l yopiq' }, { f: 'd', t: 'z', k: 'ok', l: 'G‘ayrioddiy so‘rov' }] },
    ], end: { t: 'Bitta emas, qatlam-qatlam himoya', d: 'Xodim baribir aldandi, lekin hujum birinchi eshikdayoq to‘xtadi. U o‘tib ketgan taqdirda ham orqada yana to‘rtta to‘siq turibdi. Bu usul **chuqurlashtirilgan himoya** (defence in depth) deyiladi.' } },
  ],
}
