// Tarmoqni bo‘lish: bitta buzilgan kompyuter hammasini olib ketmasligi uchun
const nodes = {
  p: { label: 'Xodim kompyuteri', sub: 'virus tushgan', icon: 'browser', x: 7, y: 50, mx: 24, my: 9, c: 'coral' },
  r: { label: 'Ichki darvoza', sub: 'bo‘limlar orasida', icon: 'router', x: 34, y: 50, mx: 74, my: 26, c: 'green' },
  a: { label: 'Dastur serveri', sub: 'app zonasi', icon: 'server', x: 62, y: 14, mx: 26, my: 46, c: 'teal' },
  d: { label: 'Baza', sub: 'ma’lumot zonasi', icon: 'database', x: 93, y: 24, mx: 74, my: 62, c: 'amber' },
  k: { label: 'Kamera va printer', sub: 'qurilmalar zonasi', icon: 'box', x: 62, y: 90, mx: 26, my: 78, c: 'violet' },
  b: { label: 'Zaxira nusxa', sub: 'alohida hisob', icon: 'backup', x: 93, y: 82, mx: 74, my: 92, c: 'blue' },
}
const kinds = { x: ['Yurish', 'coral'], ok: ['Ruxsat bor', 'green'] }
export default {
  title: 'Kema bo‘linmalari: bitta teshik butun kemani cho‘ktirmasin', nodes, kinds,
  intro: 'Kemaning ichi devorlar bilan bo‘lingan: bitta bo‘linma suvga to‘lsa, qolgani suzaveradi. Tarmoq ham shunday bo‘linadi. Bo‘linmagan tarmoqda bitta kompyuterga kirgan hujumchi **hamma joyga** yetib boradi. Bo‘lish **segmentatsiya** deyiladi.',
  watch: ['Kamerada bazaga yo‘l bormi? Kerakmi?', 'Hujumchi nechta eshikda to‘xtadi?'],
  variants: [
    { id: 'no', label: 'Bitta katta tarmoq', bad: true, steps: [
      { t: 'Bitta kompyuter', d: 'Xodim zararli fayl ochdi. Hujumchi hozir **faqat** shu kompyuterda. Hali fojia emas.', mark: { p: 'bad' } },
      { t: 'Atrofga qaradi', d: 'Tarmoqda hamma hammani ko‘radi: server, baza, kamera, hatto zaxira nusxa. Hech qanday eshik yo‘q.', m: [{ f: 'p', t: 'a', via: ['r'], k: 'x', l: 'Kim bor?' }, { f: 'p', t: 'd', via: ['r', 'a'], k: 'x', l: '5432 ochiqmi?' }, { f: 'p', t: 'k', via: ['r'], k: 'x', l: 'Kamera' }] },
      { t: 'Ikki soatda hammasi', d: 'Bitta umumiy administrator paroli topildi va u **hamma joyda** bir xil edi. Baza nusxalandi, zaxira o‘chirildi.', mark: { a: 'bad', d: 'bad', b: 'bad', k: 'bad' }, m: [{ f: 'p', t: 'd', via: ['r', 'a'], k: 'x', l: 'admin' }, { f: 'p', t: 'b', via: ['r', 'k'], k: 'x', l: 'Zaxirani o‘chir' }] },
    ], end: { t: 'Muammo birinchi kompyuterda emas', d: 'Bitta kompyuter ertami-kechmi buziladi. Savol — undan keyin **qancha joyga** yetib borish mumkin?' } },
    { id: 'ok', label: 'Bo‘lingan', steps: [
      { t: 'O‘sha kompyuter', d: 'Xodimlar zonasidan faqat saytga (443) va pochtaga yo‘l bor. Bazaga, kameraga, zaxiraga — **yo‘q**.', mark: { p: 'bad', r: 'ok' }, m: [{ f: 'p', t: 'r', k: 'x', l: 'Baza: 5432', x: 'Yo‘l yo‘q' }, { f: 'p', t: 'r', k: 'x', l: 'Zaxira', x: 'Yo‘l yo‘q' }] },
      { t: 'Kim kim bilan gaplashadi', d: 'Bazaga faqat **dastur serveri** ulanadi. Kamera internetga ham, serverga ham chiqmaydi: faqat yozuv qurilmasiga. Ro‘yxat qisqa, qolgani yopiq.', mark: { d: 'ok' }, m: [{ f: 'a', t: 'd', k: 'ok', l: '5432', i: 'faqat shu yo‘l' }] },
      { t: 'G‘alati yurish — signal', d: 'Buxgalteriya kompyuteri birdan bazani qidiryapti. U buni hech qachon qilmagan. Ichki darvoza **rad etibgina qolmay**, xabar ham berdi.', m: [{ f: 'p', t: 'r', k: 'x', l: '40 ta manzil', x: 'Signal ketdi' }] },
      { t: 'Zaxira begona hisobda', d: 'Zaxira nusxa boshqa bulut hisobida va 30 kun davomida uni **hech kim** o‘chira olmaydi: siz ham, administrator ham.', mark: { b: 'ok' } },
    ], end: { t: 'Uch zona ham katta farq', d: 'Kichik kompaniyaga murakkab tarmoq kerak emas. Xodimlar, serverlar va qurilmalar — uch zona va “kim kimga boradi” degan qisqa ro‘yxat. Bulutda bu bir necha qator sozlama.' } },
  ],
}
