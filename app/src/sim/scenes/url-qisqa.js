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
  title: 'Havola qisqartirgich: 12 000 o‘tish/s', nodes, kinds, intro: 'Sayt uzun havolani qisqa qilib beradi, bosgan odamni asl manzilga yuboradi. Kuniga 500 million marta bosiladi, 1 million yangi havola yaratiladi: o‘qish yozishdan **500 barobar** ko‘p. Shuning uchun hamma e’tibor o‘qish tezligida.', watch: ['Bazagacha nechta so‘rov yetdi?', 'Bosishlarni sanash javobni sekinlashtirdimi?'],
  variants: [
    { id: 'hit', label: 'Issiq havola', steps: [
      { t: '85–90 % shu yerda tugaydi', d: 'Havolalarning kichik qismi eng ko‘p bosiladi. Ular Redis’da tayyor turadi: javob 1 millisekundda. So‘rovlarning 85–90 foizi shu yerda tugaydi.', m: [{ f: 'b', t: 'a', k: 'q', l: 'GET /k7Fq2', at: '0 ms' }, { f: 'a', t: 'r', k: 'q', l: 'GET k7Fq2', at: '1 ms' }, { f: 'r', t: 'a', k: 'ok', l: 'https://…', at: '2 ms' }, { f: 'a', t: 'b', k: 'ok', l: '302', at: '3 ms' }] },
      { t: 'Sanash — javobdan keyin', d: 'Odam darhol yuborildi, bosish esa **keyin** sanaladi: navbatga tashlanadi va 5 soniyada bir marta yig‘ib yoziladi.', m: [{ f: 'a', t: 'q', k: 'e', l: 'bosildi' }, { f: 'q', t: 'w', k: 'e', l: '4 812 ta' }, { f: 'w', t: 'd', k: 'w', l: 'clicks += 4812' }], ask: { q: 'Vaqtinchalik (302) o‘rniga doimiy (301) yo‘naltirish ishlatsak-chi?', o: ['Farqi yo‘q', 'Brauzer manzilni eslab qoladi: serverga yuk tushmaydi, lekin sanab ham, o‘zgartirib ham bo‘lmaydi', 'Sekinlashadi'], a: 1, w: 'Bosishlar soni kerak bo‘lsa — 302. Kerak bo‘lmasa, 301 arzonroq.' } },
    ], end: { t: 'Bazaga so‘rov yetmadi', d: 'Soniyasiga 12 000 so‘rovdan bazaga faqat ~1 500 tasi tushadi. Bitta server bemalol ulguradi.' } },
    { id: 'miss', label: 'Sovuq havola', steps: [
      { t: 'Redis’da yo‘q', d: 'Eski, kam bosiladigan havola Redis’da yo‘q. Bazadan olinadi va Redis’ga qo‘yiladi: keyingisi tez bo‘ladi.', m: [{ f: 'b', t: 'a', k: 'q', l: 'GET /p2Lx9' }, { f: 'a', t: 'r', k: 'q', l: 'GET p2Lx9' }, { f: 'r', t: 'a', k: 'm', l: 'yo‘q' }, { f: 'a', t: 'd', k: 'q', l: 'SELECT url' }, { f: 'd', t: 'a', k: 'ok', l: 'https://…' }, { f: 'a', t: 'r', k: 'w', l: 'SET, 24 soat' }, { f: 'a', t: 'b', k: 'ok', l: '302' }] },
      { t: 'Umuman yo‘q kod', d: 'Bot tasodifiy kodlarni sinayapti, ular umuman yo‘q. Har biri bazagacha borib, uni band qiladi. Yechim: “bunday havola yo‘q” degan javobni ham **1 daqiqaga** eslab qolish.', m: [{ f: 'b', t: 'a', k: 'q', l: 'GET /aaaaa' }, { f: 'a', t: 'd', via: ['r'], k: 'q', l: 'SELECT url' }, { f: 'd', t: 'a', via: ['r'], k: 'm', l: '0 qator' }, { f: 'a', t: 'r', k: 'w', l: 'yo‘q, 60 s' }, { f: 'a', t: 'b', k: 'm', l: '404' }] },
    ], end: { t: 'Yo‘qni ham eslab qoling', d: 'Bu **negative caching** deyiladi. Muddat qisqa bo‘lsin: shu kod keyinroq yaratilishi mumkin.' } },
    { id: 'new', label: 'Kod yasash', steps: [
      { t: 'Hisoblagich', d: 'Qisqa kod qayerdan chiqadi? Eng oddiyi — tartib raqami: 125 → `cb`. Takrorlanmaydi, lekin keyingisi `cc` ekanini hamma **topib oladi** va begona havolalarni ochadi.', m: [{ f: 'b', t: 'a', k: 'q', l: 'POST uzun URL' }, { f: 'a', t: 'd', k: 'w', l: 'id = 125' }] },
      { t: 'Aralashtirib, base62', d: 'Shuning uchun raqam avval aralashtiriladi, keyin harf va sonlarga o‘giriladi (base62). 7 belgi — 3,5 trillion xil kod, takrorlanmaydi, topib ham bo‘lmaydi.', m: [{ f: 'd', t: 'a', k: 'ok', l: '125 → 2 891 377 041' }, { f: 'a', t: 'b', k: 'ok', l: 'qsq.uz/k7Fq2' }] },
    ], end: { t: 'Tasodifiy satr-chi?', d: 'Tasodifiy harflar olsa ham bo‘ladi, lekin har safar “band emasmi?” deb tekshirish kerak.' } },
  ],
}
