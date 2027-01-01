// Poyga holati: bitta kupon ikki marta ishlatildi
const nodes = {
  a: { label: '1-so‘rov', sub: 'telefondan', icon: 'phone', x: 7, y: 16, mx: 22, my: 10, c: 'blue' },
  b: { label: '2-so‘rov', sub: 'noutbukdan, o‘sha soniya', icon: 'browser', x: 7, y: 86, mx: 76, my: 12, c: 'violet' },
  s: { label: 'API', sub: 'POST /coupon', icon: 'server', x: 46, y: 50, mx: 48, my: 46, c: 'teal' },
  d: { label: 'Baza', sub: 'kupon: 1 marta', icon: 'database', x: 90, y: 50, mx: 48, my: 84, c: 'amber' },
}
const kinds = { a: ['1-so‘rov', 'blue'], b: ['2-so‘rov', 'violet'], x: ['Xato', 'coral'], ok: ['To‘g‘ri', 'green'] }
export default {
  title: 'Poyga: bitta kupon ikki marta ishlatildi', nodes, kinds,
  intro: 'Kinoteatrda bitta bo‘sh joy qoldi. Ikki kassir bir vaqtda “bo‘shmi?” deb qaradi, ikkalasi ham “ha” ko‘rdi va ikkalasi sotdi. Dasturda ham shunday: **tekshirish** va **yozish** orasida kichik tirqish bor. Hujumchi ataylab ikkita so‘rovni shu tirqishga tushiradi.',
  watch: ['Ikkala so‘rov ham “ishlatilmagan” degan javobni qachon oldi?', 'Bitta SQL gap nega poygani yo‘q qiladi?'],
  variants: [
    { id: 'no', label: 'Avval tekshir, keyin yoz', bad: true, steps: [
      { t: 'Bir vaqtda ikki so‘rov', d: 'Kupon 100 000 so‘mlik va **bir martalik**. Hujumchi ikki qurilmadan “qo‘llash” tugmasini bir vaqtda bosdi.', set: { d: { ishlatilgan: 'yo‘q' } }, m: [{ f: 'a', t: 's', k: 'a', l: 'SALE100' }, { f: 'b', t: 's', k: 'b', l: 'SALE100' }] },
      { t: 'Ikkalasi tekshirdi', d: 'Birinchisi so‘radi: “ishlatilganmi?” — yo‘q. U hali yozib ulgurmasdan **ikkinchisi** ham so‘radi: yo‘q.', m: [{ f: 's', t: 'd', k: 'a', l: 'Ishlatilganmi?' }, { f: 's', t: 'd', k: 'b', l: 'Ishlatilganmi?' }, { f: 'd', t: 's', k: 'x', l: 'Yo‘q. Yo‘q.' }] },
      { t: 'Ikkalasi yozdi', d: 'Har biri “demak mumkin” deb chegirma berdi. 200 000 so‘m chiqib ketdi. Kodda xato yo‘qdek: har so‘rov alohida olganda to‘g‘ri ishladi.', mark: { d: 'bad', s: 'bad' }, m: [{ f: 's', t: 'd', k: 'a', l: '−100 000', set: { d: { ishlatilgan: '2 marta' } } }, { f: 's', t: 'd', k: 'b', l: '−100 000' }] },
    ], end: { t: 'Tekshirgan payt ≠ ishlatgan payt', d: 'Bu xatoning nomi — **TOCTOU** (time of check, time of use). Kupon, bonus ball, hisobdagi pul, oxirgi chipta — hammasida uchraydi.' } },
    { id: 'ok', label: 'Bitta bo‘linmas amal', steps: [
      { t: 'Tekshiruv va yozish birga', d: 'Endi bazaga bitta gap ketadi: “**agar** ishlatilmagan bo‘lsa, ishlatilgan deb belgila”. Baza bir qatorni bir vaqtda faqat bitta so‘rovga beradi.', set: { d: { ishlatilgan: 'yo‘q' } }, m: [{ f: 'a', t: 's', k: 'a', l: 'SALE100' }, { f: 'b', t: 's', k: 'b', l: 'SALE100' }] },
      { t: 'Birinchisi oldi', d: 'Birinchi so‘rov qatorni band qildi va o‘zgartirdi. “1 ta qator o‘zgardi” — demak kupon **unga** tegdi.', mark: { d: 'ok' }, m: [{ f: 's', t: 'd', k: 'ok', l: 'Bo‘sh bo‘lsa, ol', i: 'UPDATE … WHERE used = false', set: { d: { ishlatilgan: 'ha' } } }, { f: 'd', t: 'a', via: ['s'], k: 'ok', l: 'Chegirma berildi' }] },
      { t: 'Ikkinchisi kechikdi', d: 'Ikkinchisi navbat kutdi, keyin xuddi shu gapni bajardi: shart endi to‘g‘ri kelmadi, **0 ta qator** o‘zgardi.', m: [{ f: 's', t: 'd', k: 'b', l: 'Bo‘sh bo‘lsa, ol', x: '0 qator: kech qoldi' }, { f: 's', t: 'b', k: 'ok', l: 'Kupon ishlatilgan' }], ask: { q: 'Dasturga `if (!used)` tekshiruvini ikki marta qo‘ysak-chi?', o: ['Yordam beradi', 'Yordam bermaydi: tirqish kichrayadi, lekin yo‘qolmaydi', 'Bazani sekinlashtiradi'], a: 1, w: 'Ikki server, ikki oqim — tekshiruv baribir yozishdan oldin qoladi. Faqat baza (yoki qulf) ikkalasini bitta amal qila oladi.' } },
    ], end: { t: 'Tekshiruvni yozishning ichiga soling', d: '`UPDATE … WHERE used = false`, unikal indeks yoki qator qulfi. Buni yozib bo‘lgach, testda **20 ta so‘rovni birdan** yuboring.' } },
  ],
}
