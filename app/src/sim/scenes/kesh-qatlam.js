// Kesh qatlamlari: brauzerdan bazagacha
const layers = [
  { id: 'b', l: 'Brauzer', s: '0 ms', c: 'blue', m: 'browser', d: '' },
  { id: 'c', l: 'CDN', s: '~15 ms', c: 'violet', m: 'cloud', d: '' },
  { id: 'm', l: 'Servis xotirasi', s: '~0,01 ms, har nusxada alohida', c: 'teal', m: 'server', d: '' },
  { id: 'r', l: 'Redis', s: '~1 ms, hamma nusxaga umumiy', c: 'coral', m: 'zap', d: '' },
  { id: 'd', l: 'Baza buferi', s: '~0,1 ms + so‘rov', c: 'amber', m: 'database', d: '' },
]
export default {
  kind: 'stack', title: 'Kesh qatlamlari: qancha erta topilsa, shuncha arzon', layers, intro: 'So‘rov yuqoridan pastga tushadi va **birinchi topilgan joyda** to‘xtaydi. Lekin tozalash teskari: qancha yuqorida bo‘lsa, shuncha qiyin.',
  watch: ['Qaysi qatlam hammaga umumiy?', 'Qaysi nusxani umuman qaytarib olib bo‘lmaydi?'],
  variants: [
    { id: 'find', label: 'Qayerda topildi', steps: [
      { t: 'Logo — brauzerda', on: 'b', d: 'Nomida hash bor, bir yilga saqlangan. So‘rov kompyuterdan **chiqmadi ham**.', go: [['top', 'b', 'blue', 'logo.3f9a.svg']], x: { b: 'ok' } },
      { t: 'Blog sahifasi — CDN’da', on: 'c', d: 'Hammaga bir xil javob. Eng yaqin shahardan, sizning serveringiz bilmaydi.', go: [['top', 'b', 'blue', 'GET /blog/kesh'], ['b', 'c', 'violet', 'GET /blog/kesh']], x: { c: 'ok' } },
      { t: 'Ruxsatlar — servis xotirasida', on: 'm', d: 'Har so‘rovda kerak, kam o‘zgaradi. 30 soniyalik qisqa muddat: ko‘p nusxada bir-biridan biroz farq qilishi mumkin.', go: [['b', 'm', 'teal', 'rol: member?']] },
      { t: 'Doska — Redis’da', on: 'r', d: 'Tashkilotga xos javob. Kalitda **tenant** bor: `board:o_7:p_1`. Hamma nusxa bitta joydan o‘qiydi.', go: [['b', 'm', 'blue', 'GET /board'], ['m', 'r', 'coral', 'board:o_7:p_1']] },
      { t: 'Yangi hisobot — bazada', on: 'd', d: 'Hech qayerda yo‘q edi. Baza issiq sahifalarni o‘z RAM’ida ushlaydi — diskka ham bormasligi mumkin.', go: [['r', 'd', 'amber', 'SELECT …']] },
    ], end: { t: 'Uch savol', d: 'Javob hammaga bir xilmi? Qancha eskirsa bo‘ladi? Necha marta o‘qiladi, necha marta o‘zgaradi? Uchinchisining javobi “teng” bo‘lsa — kesh kerak emas.' } },
    { id: 'inv', label: 'Tozalash', bad: true, steps: [
      { t: 'Vazifa nomi o‘zgardi', on: 'd', d: 'Bazada yangi. Endi yuqoridagi nusxalarni kim biladi?', go: [['top', 'd', 'green', 'UPDATE']], x: { d: 'ok' } },
      { t: 'Redis — bir buyruq', on: 'r', d: '`DEL board:o_7:p_1`. Bitta joy, darhol.', go: [['d', 'r', 'green', 'DEL']], x: { r: 'ok' } },
      { t: 'Servis xotirasi — har nusxada', on: 'm', d: 'Uchta nusxa — uchta alohida kesh. Pub/sub bilan xabar berish yoki 30 soniya kutish.', go: [['r', 'm', 'amber', 'xabar']], x: { m: 'off' } },
      { t: 'CDN — so‘rov bilan', on: 'c', d: 'Purge API: bir necha soniya, dunyo bo‘ylab.', go: [['m', 'c', 'amber', 'purge']], x: { c: 'off' } },
      { t: 'Brauzer — hech qanday', on: 'b', d: 'Foydalanuvchining diskiga qo‘lingiz yetmaydi. Muddat tugaguncha **eskisi**.', x: { b: 'bad' }, ask: { q: '`index.html` ga `max-age=86400` qo‘yib yubordingiz va deploy buzildi. Nima qilasiz?', o: ['CDN’ni tozalayman — hammasi tuzaladi', 'Yangi kelganlarga — tuzatilgan; keshlaganlar esa bir kun kutadi yoki o‘zi yangilaydi', 'Brauzerlarga buyruq yuboraman'], a: 1, w: 'Shuning uchun HTML — `no-cache`, uzoq kesh faqat hash’li fayllarga.' } },
    ], end: { t: 'Yuqoriga — faqat o‘zgarmas narsa', d: 'Hash’li fayllar — brauzerda bir yil. O‘zgaradigani — pastroqda, tozalash oson joyda.' } },
  ],
}
