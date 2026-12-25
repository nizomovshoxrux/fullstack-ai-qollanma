// Replikatsiya: kechikish, o‘z yozuvini o‘qish, failover
const nodes = {
  u: { label: 'Aziz', sub: 'brauzer', icon: 'browser', x: 10, y: 50, mx: 50, my: 10, c: 'blue' },
  api: { label: 'API', sub: '', icon: 'server', x: 40, y: 50, mx: 50, my: 36, c: 'teal' },
  p: { label: 'Asosiy', sub: 'yozish', icon: 'database', x: 74, y: 22, mx: 22, my: 68, c: 'amber' },
  r: { label: 'Replika', sub: 'o‘qish', icon: 'database', x: 74, y: 80, mx: 78, my: 68, c: 'violet' },
}
const kinds = { req: ['So‘rov', 'blue'], w: ['Yozish', 'amber'], rd: ['O‘qish', 'violet'], wal: ['WAL oqimi', 'cyan'], res: ['Javob', 'green'], bad: ['Eskirgan', 'coral'], lost: ['Yetib bormadi', 'gray'] }
export default {
  title: 'Replikatsiya: yozdim, lekin ko‘rinmayapti',
  intro: 'O‘qishni tezlashtirish uchun bazaning nusxasi qo‘shildi — **replika**. Yozish faqat asosiy bazaga, o‘qish esa nusxadan. Yangi yozuv nusxaga biroz kechikib boradi: odatda millisekundlar, yuk ko‘payganda soniyalar. Shu oraliqda nima bo‘ladi?',
  watch: ['Yozuv nusxaga qachon yetdi?', 'O‘qish qaysi bazadan bo‘ldi?', 'Asosiy baza yonib ketsa, nima yo‘qoladi?'],
  nodes, kinds,
  variants: [
    {
      id: 'lag', label: 'Kechikish', bad: true,
      steps: [
        { t: 'Izoh yozildi', d: 'Aziz izoh yozdi. U asosiy bazaga saqlandi, “saqlandi” javobi keldi.', m: [{ f: 'u', t: 'api', k: 'req', l: 'POST /comments', at: '0 ms' }, { f: 'api', t: 'p', k: 'w', l: 'INSERT', at: '3 ms', set: { p: { izoh: '15 ta' } } }, { f: 'api', t: 'u', k: 'res', l: '201', at: '10 ms' }] },
        { t: 'Sahifa yangilandi', d: 'Sahifa yangilandi. Ro‘yxat **nusxadan** o‘qildi, izoh esa u yerga hali yetib bormagan.', m: [{ f: 'u', t: 'api', k: 'req', l: 'GET /comments', at: '40 ms' }, { f: 'api', t: 'r', k: 'rd', l: 'SELECT', at: '42 ms', set: { r: { izoh: '14 ta' } }, mark: { r: 'bad' } }, { f: 'api', t: 'u', k: 'bad', l: '14 ta izoh', at: '50 ms', set: { u: { 'ko‘rdi': '14 ta ✗' } } }] },
        { t: '“Izohim qayerda?”', d: '“Izohim qayerda?” Aziz yana yubordi. Nusxa yetib olgach, ikkita bir xil izoh ko‘rindi.', m: [{ f: 'p', t: 'r', k: 'wal', l: 'WAL', at: '300 ms', set: { r: { izoh: '15 ta' } }, mark: { r: 'ok' } }, { f: 'u', t: 'api', k: 'req', l: 'POST (yana!)', at: '2 s' }], ask: { q: 'Qaysi yechim eng to‘g‘ri?', o: ['Hamma o‘qishni asosiy bazaga qaytarish', 'Yozgan odam qisqa vaqt asosiy bazadan o‘qisin', 'Sahifani 1 soniya kechiktirish'], a: 1, w: 'Muammoni faqat **o‘zi yozgan** odam sezadi. Boshqalar izoh borligini bilmaydi ham.' } },
      ],
      end: { t: 'Bu — eventual consistency', d: 'Ma’lumot yo‘qolmadi, faqat kechikdi. Bu holat **eventual consistency** deyiladi: nusxalar oxir-oqibat bir xil bo‘ladi, lekin darhol emas.' },
    },
    {
      id: 'ryw', label: 'O‘z yozuvini o‘qish',
      steps: [
        { t: 'Yozdik va belgini qoldirdik', d: 'Yechim: Aziz yozganda server “shu odam hozir yozdi” degan belgi qo‘yadi. Oddiyi: keyingi 5 soniya uni asosiy bazadan o‘qitish.', m: [{ f: 'u', t: 'api', k: 'req', l: 'POST /comments', at: '0 ms' }, { f: 'api', t: 'p', k: 'w', l: 'INSERT', at: '3 ms', set: { p: { izoh: '15 ta', lsn: '0/3A' } } }, { f: 'api', t: 'u', k: 'res', l: '201 + lsn=0/3A', at: '10 ms', set: { u: { lsn: '0/3A' } } }] },
        { t: 'Azizning o‘qishi — asosiydan', d: 'Azizning so‘rovi asosiy bazaga bordi — izoh joyida.', m: [{ f: 'u', t: 'api', k: 'req', l: 'GET, lsn=0/3A', at: '40 ms' }, { f: 'api', t: 'p', k: 'rd', l: 'SELECT', at: '42 ms' }, { f: 'api', t: 'u', k: 'res', l: '15 ta izoh', at: '50 ms', set: { u: { 'ko‘rdi': '15 ta ✓' } } }] },
        { t: 'Qolganlar — replikadan', d: 'Qolgan hamma nusxadan o‘qiyveradi. Nusxa yetib olgach, Aziz ham o‘sha yerga qaytadi.', m: [{ f: 'p', t: 'r', k: 'wal', l: 'WAL', at: '300 ms', set: { r: { izoh: '15 ta' } } }, { f: 'api', t: 'r', k: 'rd', l: 'boshqalar: SELECT', at: '400 ms' }] },
      ],
      end: { t: 'Read-your-writes kafolati', d: 'Bu va’da **read-your-writes** deyiladi: “o‘zing yozganingni albatta ko‘rasan”. Pul qoldig‘i kabi **qaror qabul qilinadigan** ma’lumotni esa doim asosiydan o‘qing.' },
    },
    {
      id: 'async', label: 'Asosiy yiqildi', bad: true,
      steps: [
        { t: 'Asinxron replikatsiya', d: 'To‘lov asosiy bazaga yozildi, mijozga “saqlandi” deyildi. Nusxaga hali bormagan.', m: [{ f: 'u', t: 'api', k: 'req', l: 'POST /payments', at: '0 ms' }, { f: 'api', t: 'p', k: 'w', l: 'INSERT', at: '3 ms', set: { p: { 'to‘lov': '№ 501' } } }, { f: 'api', t: 'u', k: 'res', l: '201 saqlandi', at: '9 ms' }] },
        { t: 'Asosiy server yondi', d: 'Shu payt asosiy server yonib ketdi. Bormagan yozuv u bilan birga ketdi.', mark: { p: 'bad' }, m: [{ f: 'p', t: 'r', k: 'lost', l: 'WAL № 501', at: '12 ms', set: { p: { holat: 'yo‘q' } } }] },
        { t: 'Replika asosiyga aylandi', d: 'Nusxa 20–30 soniyada asosiy bo‘lib ishlay boshladi. Lekin oxirgi to‘lov **hech qayerda yo‘q**.', set: { r: { rol: 'asosiy', 'to‘lov': '№ 500' } }, m: [{ f: 'api', t: 'r', k: 'rd', l: 'oxirgi to‘lov?', at: '30 s' }, { f: 'api', t: 'u', k: 'bad', l: '№ 500', at: '30 s' }] },
      ],
      end: { t: 'RPO noldan katta', d: 'Nusxa kutilmasdan yoziladigan bo‘lsa, oxirgi soniyalardagi yozuvlar yo‘qolishi mumkin. Izoh uchun chidasa bo‘ladi, to‘lov uchun — yo‘q.' },
    },
    {
      id: 'sync', label: 'Sinxron replika',
      steps: [
        { t: 'Ikkala diskka yozilmaguncha — “tayyor” yo‘q', d: 'Boshqa sozlama: “saqlandi” degan javob faqat **ikkala** bazaga yozilgandan keyin beriladi.', m: [{ f: 'u', t: 'api', k: 'req', l: 'POST /payments', at: '0 ms' }, { f: 'api', t: 'p', k: 'w', l: 'COMMIT…', at: '3 ms' }, { f: 'p', t: 'r', k: 'wal', l: 'WAL № 501', at: '4 ms', set: { r: { 'to‘lov': '№ 501' } } }, { f: 'r', t: 'p', k: 'res', l: 'yozdim', at: '6 ms' }, { f: 'api', t: 'u', k: 'res', l: '201 saqlandi', at: '11 ms' }] },
        { t: 'Endi yiqilsa ham…', d: 'Endi asosiy yonib ketsa ham, to‘lov nusxada turibdi.', mark: { p: 'bad', r: 'ok' }, set: { r: { rol: 'asosiy' } }, m: [{ f: 'api', t: 'r', k: 'rd', l: 'oxirgi to‘lov?', at: '30 s' }, { f: 'api', t: 'u', k: 'res', l: '№ 501 ✓', at: '30 s' }] },
        { t: 'Narxi', d: 'Narxi: har yozish 1–3 ms sekinroq. Nusxa **o‘chib qolsa, yozish ham to‘xtaydi**, shuning uchun ikkita zaxira qo‘yiladi, bittasining tasdig‘i yetadi.', m: [], set: { p: { kutish: '+2 ms' } } },
      ],
      end: { t: 'RPO = 0', d: 'Bulutdagi bazalarning “Multi-AZ” zaxirasi shunday ishlaydi. O‘qish uchun nusxalar esa odatda kutilmaydi.' },
    },
  ],
}
