// Lenta: push, pull, gibrid
const nodes = {
  o: { label: 'Oddiy muallif', sub: '200 obunachi', icon: 'user', x: 6, y: 16, mx: 20, my: 8, c: 'blue' },
  y: { label: 'Yulduz', sub: '5 mln obunachi', icon: 'sparkle', x: 6, y: 86, mx: 80, my: 8, c: 'amber' },
  p: { label: 'Postlar', sub: 'baza', icon: 'database', x: 36, y: 50, mx: 50, my: 30, c: 'teal' },
  w: { label: 'Tarqatuvchi', sub: 'worker’lar', icon: 'cog', x: 60, y: 14, mx: 24, my: 54, c: 'violet' },
  l: { label: 'Tayyor lentalar', sub: 'Redis ZSET', icon: 'list', x: 90, y: 24, mx: 76, my: 62, c: 'coral' },
  z: { label: 'O‘quvchi', sub: 'lentani ochdi', icon: 'phone', x: 80, y: 90, mx: 50, my: 90, c: 'green' },
}
const kinds = { w: ['Yozish', 'blue'], f: ['Tarqatish', 'violet'], q: ['O‘qish', 'teal'], ok: ['Tayyor lenta', 'green'], no: ['Juda qimmat', 'coral'] }
export default {
  title: 'Lenta: oldindan tarqatish yoki keyin yig‘ish', nodes, kinds, intro: 'Do‘stlaringiz postlari yangisidan. Ishni **yozish** paytida qilamizmi (har obunachining lentasiga qo‘yib chiqish) yoki **o‘qish** paytida (hammasidan yig‘ish)?', watch: ['Bitta post nechta yozuvga aylandi?', 'Lenta ochilganda nechta joydan o‘qildi?'],
  variants: [
    { id: 'push', label: 'Push', steps: [
      { t: 'Oddiy muallif: 200 ta yozuv', d: 'Post bazaga, keyin fonda 200 obunachining lentasiga — faqat postning **ID** si.', m: [{ f: 'o', t: 'p', k: 'w', l: 'post' }, { f: 'p', t: 'w', k: 'f', l: 'tarqat' }, { f: 'w', t: 'l', k: 'f', l: '200 ta ID' }] },
      { t: 'O‘qish — bir zumda', d: 'Lenta allaqachon tayyor: bitta Redis so‘rovi.', m: [{ f: 'z', t: 'l', k: 'q', l: 'lentam' }, { f: 'l', t: 'z', k: 'ok', l: '20 ta post' }] },
      { t: 'Yulduz post yozdi', d: '**5 million** yozuv. Navbat to‘lib qoldi, oddiy odamlarning postlari ham 10 daqiqa kutyapti.', mark: { w: 'bad' }, m: [{ f: 'y', t: 'p', k: 'w', l: 'post' }, { f: 'p', t: 'w', k: 'f', l: 'tarqat' }, { f: 'w', t: 'l', k: 'no', l: '5 000 000 ta ID' }] },
    ], end: { t: 'O‘qish arzon, yozish qimmat', d: 'Ko‘p o‘qiladigan, obunachisi kam tizim uchun ideal.' } },
    { id: 'pull', label: 'Pull', steps: [
      { t: 'Yozish — bitta qator', d: 'Yulduz ham, oddiy muallif ham — faqat o‘z ro‘yxatiga. Tarqatish yo‘q.', mark: { w: 'off', l: 'off' }, m: [{ f: 'y', t: 'p', k: 'w', l: 'post' }] },
      { t: 'O‘qish: 500 ta joydan', d: '500 kishiga obuna bo‘lgan odam lentani ochdi: 500 ta muallifning oxirgi postlari o‘qiladi va saralanadi. **Har safar**.', mark: { p: 'bad' }, m: [{ f: 'z', t: 'p', k: 'q', l: '500 muallif' }, { f: 'p', t: 'z', k: 'no', l: '900 ms' }] },
    ], end: { t: 'Yozish arzon, o‘qish qimmat', d: 'Lenta esa post yozishdan ming marta ko‘proq ochiladi — noto‘g‘ri tomonni tejadik.' } },
    { id: 'hyb', label: 'Gibrid', steps: [
      { t: 'Oddiylar — push', d: '10 000 gacha obunachisi borlarning postlari oldindan tarqatiladi.', m: [{ f: 'o', t: 'p', k: 'w', l: 'post' }, { f: 'p', t: 'w', k: 'f', l: 'tarqat' }, { f: 'w', t: 'l', k: 'f', l: '200 ta ID' }] },
      { t: 'Yulduzlar — pull', d: 'Ularning posti **tarqatilmaydi**, joyida qoladi.', m: [{ f: 'y', t: 'p', k: 'w', l: 'post' }] },
      { t: 'Ochilganda qo‘shiladi', d: 'Tayyor lenta + 3–5 ta yulduzning oxirgi postlari. Kichik birlashtirish, 40 ms.', mark: { l: 'ok' }, m: [{ f: 'z', t: 'l', k: 'q', l: 'lentam' }, { f: 'z', t: 'p', k: 'q', l: '3 ta yulduz' }, { f: 'l', t: 'z', k: 'ok', l: 'birlashtirildi' }], ask: { q: 'Lentada nega postning matni emas, faqat ID si saqlanadi?', o: ['Joy tejash uchun, xolos', 'Post tahrirlansa yoki o‘chirilsa — bitta joyda o‘zgaradi, 5 million nusxada emas', 'Redis matnni saqlay olmaydi'], a: 1, w: 'Joy ham tejaladi, lekin asosiysi — izchillik.' } },
    ], end: { t: 'Haqiqiy tizimlar shunday', d: '30 kundan beri kirmagan odamga push ham qilinmaydi: qaytsa, lentasi qayta quriladi.' } },
  ],
}
