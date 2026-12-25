// URL qisqartirgich
const nodes = {
  b: { label: 'Brauzer', sub: 'qsq.uz/k7Fq2', icon: 'browser', x: 6, y: 40, mx: 22, my: 9, c: 'blue' },
  a: { label: 'Redirect API', sub: 'holatsiz', icon: 'server', x: 36, y: 40, mx: 72, my: 30, c: 'teal' },
  r: { label: 'Redis', sub: 'issiq 20 %', icon: 'zap', x: 66, y: 12, mx: 24, my: 50, c: 'coral' },
  d: { label: 'PostgreSQL', sub: 'kod → URL', icon: 'database', x: 94, y: 36, mx: 76, my: 60, c: 'amber' },
  q: { label: 'Navbat', sub: 'bosishlar', icon: 'queue', x: 52, y: 88, mx: 24, my: 78, c: 'violet' },
  w: { label: 'Hisoblagich', sub: '5 s da bir', icon: 'cog', x: 84, y: 88, mx: 72, my: 92, c: 'green' },
}
const kinds = { q: ['O‘tish', 'blue'], ok: ['302', 'green'], m: ['Topilmadi', 'coral'], e: ['Bosish hodisasi', 'violet'], w: ['Yozish', 'amber'] }
export default {
  title: 'Havola qisqartirgich: 12 000 o‘tish/s', nodes, kinds, intro: 'Kuniga 500 mln o‘tish, 1 mln yangi havola: o‘qish yozishdan **500 baravar** ko‘p. Butun dizayn shu bitta raqamdan chiqadi.', watch: ['Bazaga nechta so‘rov yetib bordi?', 'Bosishni sanash javobni sekinlashtirdimi?'],
  variants: [
    { id: 'hit', label: 'Issiq havola', steps: [
      { t: '85–90 % shu yerda tugaydi', d: 'Havolalarning 20 % i o‘tishlarning ko‘pini beradi. Redis’dan 1 ms.', m: [{ f: 'b', t: 'a', k: 'q', l: 'GET /k7Fq2', at: '0 ms' }, { f: 'a', t: 'r', k: 'q', l: 'GET k7Fq2', at: '1 ms' }, { f: 'r', t: 'a', k: 'ok', l: 'https://…', at: '2 ms' }, { f: 'a', t: 'b', k: 'ok', l: '302', at: '3 ms' }] },
      { t: 'Sanash — javobdan keyin', d: 'Bosish navbatga tashlandi, foydalanuvchi esa **ketib bo‘ldi**. Worker 5 soniyada bir yig‘ib yozadi: minglab `UPDATE` o‘rniga bitta.', m: [{ f: 'a', t: 'q', k: 'e', l: 'bosildi' }, { f: 'q', t: 'w', k: 'e', l: '4 812 ta' }, { f: 'w', t: 'd', k: 'w', l: 'clicks += 4812' }], ask: { q: '302 o‘rniga 301 ishlatsak-chi?', o: ['Farqi yo‘q', 'Brauzer abadiy eslab qoladi: serverga yuk yo‘q, lekin sanab ham, manzilni o‘zgartirib ham bo‘lmaydi', 'Sekinlashadi'], a: 1, w: 'Statistika kerak — 302. Kerak bo‘lmasa, 301 eng arzon.' } },
    ], end: { t: 'Bazaga so‘rov yetmadi', d: '12 000/s dan bazaga ~1 500/s tushadi — bitta server uchun bemalol.' } },
    { id: 'miss', label: 'Sovuq havola', steps: [
      { t: 'Redis’da yo‘q', d: 'Olti oy oldin yaratilgan havola. Bazadan olinadi va keshga qo‘yiladi.', m: [{ f: 'b', t: 'a', k: 'q', l: 'GET /p2Lx9' }, { f: 'a', t: 'r', k: 'q', l: 'GET p2Lx9' }, { f: 'r', t: 'a', k: 'm', l: 'yo‘q' }, { f: 'a', t: 'd', k: 'q', l: 'SELECT url' }, { f: 'd', t: 'a', k: 'ok', l: 'https://…' }, { f: 'a', t: 'r', k: 'w', l: 'SET, 24 soat' }, { f: 'a', t: 'b', k: 'ok', l: '302' }] },
      { t: 'Umuman yo‘q kod', d: 'Bot tasodifiy kodlarni sinayapti: har biri bazagacha boradi. Yechim: “yo‘q” degan javobni ham **1 daqiqa** keshlash.', m: [{ f: 'b', t: 'a', k: 'q', l: 'GET /aaaaa' }, { f: 'a', t: 'd', via: ['r'], k: 'q', l: 'SELECT url' }, { f: 'd', t: 'a', via: ['r'], k: 'm', l: '0 qator' }, { f: 'a', t: 'r', k: 'w', l: 'yo‘q, 60 s' }, { f: 'a', t: 'b', k: 'm', l: '404' }] },
    ], end: { t: 'Yo‘qni ham eslab qoling', d: 'Buni “negative caching” deyiladi. Kichik muddat bilan: ertaga shu kod yaratilishi mumkin.' } },
    { id: 'new', label: 'Kod yasash', steps: [
      { t: 'Hisoblagich', d: 'Ketma-ket raqam: 125 → `cb`. To‘qnashuv yo‘q, lekin `cb` dan keyin `cc` — boshqalarning havolasini **taxmin** qilsa bo‘ladi.', m: [{ f: 'b', t: 'a', k: 'q', l: 'POST uzun URL' }, { f: 'a', t: 'd', k: 'w', l: 'id = 125' }] },
      { t: 'Aralashtirib, base62', d: 'Raqam qaytariladigan formula bilan aralashtiriladi, keyin 62 ta belgiga o‘giriladi. 7 belgi — 3,5 trillion variant, takrorsiz va taxmin qilib bo‘lmaydi.', m: [{ f: 'd', t: 'a', k: 'ok', l: '125 → 2 891 377 041' }, { f: 'a', t: 'b', k: 'ok', l: 'qsq.uz/k7Fq2' }] },
    ], end: { t: 'Tasodifiy satr-chi?', d: 'Bo‘ladi, lekin har safar “band emasmi?” deb tekshirish kerak va to‘lgan sari to‘qnashuv ko‘payadi.' } },
  ],
}
