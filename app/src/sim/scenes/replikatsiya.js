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
  intro: 'O‘qishni tezlashtirish uchun baza nusxasi (replika) qo‘shildi. Yozuvlar unga **WAL oqimi** orqali yetib boradi — odatda millisoniyalarda, yuklama ostida — soniyalarda. Shu oraliqda nima bo‘ladi?',
  watch: ['Yozuv replikaga qachon yetdi?', 'O‘qish qaysi nusxadan bo‘ldi?', 'Asosiy yiqilsa, nima yo‘qoladi?'],
  nodes, kinds,
  variants: [
    {
      id: 'lag', label: 'Kechikish', bad: true,
      steps: [
        { t: 'Izoh yozildi', d: 'Aziz izoh qoldirdi. API asosiy bazaga yozdi va `201` qaytardi.', m: [{ f: 'u', t: 'api', k: 'req', l: 'POST /comments', at: '0 ms' }, { f: 'api', t: 'p', k: 'w', l: 'INSERT', at: '3 ms', set: { p: { izoh: '15 ta' } } }, { f: 'api', t: 'u', k: 'res', l: '201', at: '10 ms' }] },
        { t: 'Sahifa yangilandi', d: 'Ro‘yxat **replikadan** o‘qiladi. WAL esa hali yo‘lda.', m: [{ f: 'u', t: 'api', k: 'req', l: 'GET /comments', at: '40 ms' }, { f: 'api', t: 'r', k: 'rd', l: 'SELECT', at: '42 ms', set: { r: { izoh: '14 ta' } }, mark: { r: 'bad' } }, { f: 'api', t: 'u', k: 'bad', l: '14 ta izoh', at: '50 ms', set: { u: { 'ko‘rdi': '14 ta ✗' } } }] },
        { t: '“Izohim qayerda?”', d: 'Aziz tugmani yana bosadi. 300 ms dan keyin WAL yetib keldi — endi ikkita bir xil izoh.', m: [{ f: 'p', t: 'r', k: 'wal', l: 'WAL', at: '300 ms', set: { r: { izoh: '15 ta' } }, mark: { r: 'ok' } }, { f: 'u', t: 'api', k: 'req', l: 'POST (yana!)', at: '2 s' }], ask: { q: 'Qaysi yechim eng to‘g‘ri?', o: ['Hamma o‘qishni asosiy bazaga qaytarish', 'Yozgan odam qisqa vaqt asosiy bazadan o‘qisin', 'Sahifani 1 soniya kechiktirish'], a: 1, w: 'Muammo faqat **o‘zi yozgan** odamda seziladi. Boshqalar 300 ms eski ro‘yxatni ko‘rsa — bilmaydi ham.' } },
      ],
      end: { t: 'Bu — eventual consistency', d: 'Ma’lumot yo‘qolmadi, faqat kechikdi. Replika qo‘shgan kuningiz savol tug‘iladi: qaysi o‘qishlar eskirgan bo‘lishi mumkin?' },
    },
    {
      id: 'ryw', label: 'O‘z yozuvini o‘qish',
      steps: [
        { t: 'Yozdik va belgini qoldirdik', d: 'Javob bilan cookie yoki token: “shu odam oxirgi marta falon LSN’gacha yozdi”. Oddiyroq varianti — “5 soniya asosiydan o‘qisin”.', m: [{ f: 'u', t: 'api', k: 'req', l: 'POST /comments', at: '0 ms' }, { f: 'api', t: 'p', k: 'w', l: 'INSERT', at: '3 ms', set: { p: { izoh: '15 ta', lsn: '0/3A' } } }, { f: 'api', t: 'u', k: 'res', l: '201 + lsn=0/3A', at: '10 ms', set: { u: { lsn: '0/3A' } } }] },
        { t: 'Azizning o‘qishi — asosiydan', d: 'API belgini ko‘radi: replika `0/3A` ga yetmagan. So‘rov asosiyga boradi — izoh joyida.', m: [{ f: 'u', t: 'api', k: 'req', l: 'GET, lsn=0/3A', at: '40 ms' }, { f: 'api', t: 'p', k: 'rd', l: 'SELECT', at: '42 ms' }, { f: 'api', t: 'u', k: 'res', l: '15 ta izoh', at: '50 ms', set: { u: { 'ko‘rdi': '15 ta ✓' } } }] },
        { t: 'Qolganlar — replikadan', d: 'Yuzlab o‘quvchi replikadan o‘qiydi. Replika yetib olgach, Aziz ham o‘sha yerga qaytadi.', m: [{ f: 'p', t: 'r', k: 'wal', l: 'WAL', at: '300 ms', set: { r: { izoh: '15 ta' } } }, { f: 'api', t: 'r', k: 'rd', l: 'boshqalar: SELECT', at: '400 ms' }] },
      ],
      end: { t: 'Read-your-writes kafolati', d: 'Ko‘p ilovaga shu yetadi. Pul qoldig‘i, ombor qoldig‘i kabi **qaror qabul qilinadigan** o‘qishlar esa har doim asosiydan bo‘lsin.' },
    },
    {
      id: 'async', label: 'Asosiy yiqildi', bad: true,
      steps: [
        { t: 'Asinxron replikatsiya', d: 'API “saqlandi” dedi. Yozuv asosiyning diskida bor, WAL esa hali **ketmagan**.', m: [{ f: 'u', t: 'api', k: 'req', l: 'POST /payments', at: '0 ms' }, { f: 'api', t: 'p', k: 'w', l: 'INSERT', at: '3 ms', set: { p: { 'to‘lov': '№ 501' } } }, { f: 'api', t: 'u', k: 'res', l: '201 saqlandi', at: '9 ms' }] },
        { t: 'Asosiy server yondi', d: 'WAL’ning oxirgi bo‘lagi u bilan birga ketdi.', mark: { p: 'bad' }, m: [{ f: 'p', t: 'r', k: 'lost', l: 'WAL № 501', at: '12 ms', set: { p: { holat: 'yo‘q' } } }] },
        { t: 'Replika asosiyga aylandi', d: 'Failover 20–30 soniya. Tizim yana ishlayapti, lekin 501-to‘lov **hech qayerda yo‘q** — mijozga esa “saqlandi” deyilgan.', set: { r: { rol: 'asosiy', 'to‘lov': '№ 500' } }, m: [{ f: 'api', t: 'r', k: 'rd', l: 'oxirgi to‘lov?', at: '30 s' }, { f: 'api', t: 'u', k: 'bad', l: '№ 500', at: '30 s' }] },
      ],
      end: { t: 'RPO noldan katta', d: 'Asinxron replikatsiyada yo‘qotish — kechikish qancha bo‘lsa, shuncha. Izoh uchun chidasa bo‘ladi, to‘lov uchun — yo‘q.' },
    },
    {
      id: 'sync', label: 'Sinxron replika',
      steps: [
        { t: 'Ikkala diskka yozilmaguncha — “tayyor” yo‘q', d: '`synchronous_standby_names` sozlangan: COMMIT zaxira nusxaning tasdig‘ini kutadi.', m: [{ f: 'u', t: 'api', k: 'req', l: 'POST /payments', at: '0 ms' }, { f: 'api', t: 'p', k: 'w', l: 'COMMIT…', at: '3 ms' }, { f: 'p', t: 'r', k: 'wal', l: 'WAL № 501', at: '4 ms', set: { r: { 'to‘lov': '№ 501' } } }, { f: 'r', t: 'p', k: 'res', l: 'yozdim', at: '6 ms' }, { f: 'api', t: 'u', k: 'res', l: '201 saqlandi', at: '11 ms' }] },
        { t: 'Endi yiqilsa ham…', d: 'Zaxirada hammasi bor. Failover’dan keyin 501-to‘lov joyida.', mark: { p: 'bad', r: 'ok' }, set: { r: { rol: 'asosiy' } }, m: [{ f: 'api', t: 'r', k: 'rd', l: 'oxirgi to‘lov?', at: '30 s' }, { f: 'api', t: 'u', k: 'res', l: '№ 501 ✓', at: '30 s' }] },
        { t: 'Narxi', d: 'Har COMMIT 1–3 ms sekinroq (nusxalar bir hududda bo‘lsa). Zaxira nusxa **yiqilsa, yozish to‘xtaydi** — shuning uchun odatda ikkita zaxiradan **bittasi** tasdiqlasa yetadi.', m: [], set: { p: { kutish: '+2 ms' } } },
      ],
      end: { t: 'RPO = 0', d: 'Bulutdagi “Multi-AZ” va boshqariladigan PostgreSQL’ning zaxira nusxasi aynan shu. O‘qish replikalari esa odatda asinxron qoladi.' },
    },
  ],
}
