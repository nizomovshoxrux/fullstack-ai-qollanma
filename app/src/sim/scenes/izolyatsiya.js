// Bir vaqtdagi tranzaksiyalar: yo‘qolgan yangilanish, FOR UPDATE, SERIALIZABLE, deadlock
const nodes = {
  A: { label: 'Tranzaksiya A', sub: '−30 so‘m', icon: 'user', x: 14, y: 22, mx: 20, my: 16, c: 'blue', cp: 'r' },
  B: { label: 'Tranzaksiya B', sub: '−50 so‘m', icon: 'user', x: 14, y: 74, mx: 20, my: 76, c: 'violet', cp: 'r' },
  db: { label: 'PostgreSQL', sub: 'accounts', icon: 'database', x: 78, y: 46, mx: 78, my: 46, c: 'amber' },
}
const kinds = { sql: ['SQL', 'amber'], res: ['Natija', 'green'], wait: ['Kutish', 'gray'], err: ['Xato', 'coral'] }
export default {
  title: 'Bitta hisobdan ikki kishi bir vaqtda pul yechsa',
  intro: 'Hisobda 100 so‘m bor. A 30, B esa 50 yechmoqchi, **ikkalasi bir vaqtda**. Oxirida 20 qolishi kerak. Har biri “o‘qi → hisobla → yoz” qilsa, birining ishi **yo‘qolib ketishi** mumkin.',
  facts: [['Standart daraja', 'READ COMMITTED'], ['To‘g‘ri natija', '100 − 30 − 50 = **20**']],
  watch: ['B hisobda qancha pul bor deb o‘yladi?', 'Qulf qo‘yilganda kim kutadi?', 'Baza xato qaytarsa, dastur nima qilishi kerak?'],
  nodes, kinds, seq: ['A', 'B', 'db'],
  variants: [
    {
      id: 'lost', label: 'Yo‘qolgan yangilanish', bad: true,
      steps: [
        { t: 'Ikkalasi ham 100 ni o‘qidi', d: 'Ikkalasi hisobni o‘qidi. Hali hech kim yozmagan, shuning uchun ikkalasi ham 100 ni ko‘rdi.', set: { db: { balans: '100' } }, m: [{ f: 'A', t: 'db', k: 'sql', l: 'SELECT', i: 'SELECT balans → 100' }, { f: 'db', t: 'A', k: 'res', l: '100', set: { A: { 'o‘qidi': '100' } } }, { f: 'B', t: 'db', k: 'sql', l: 'SELECT', i: 'SELECT balans → 100' }, { f: 'db', t: 'B', k: 'res', l: '100', set: { B: { 'o‘qidi': '100' } } }] },
        { t: 'A yozdi', d: 'A hisobladi: 100 − 30 = 70. Yozdi va saqladi.', m: [{ f: 'A', t: 'db', k: 'sql', l: 'UPDATE = 70', i: 'UPDATE … SET balans = 70; COMMIT', set: { db: { balans: '70' } } }] },
        { t: 'B ham yozdi', d: 'B esa oldin o‘qiganidan hisoblaydi: 100 − 50 = **50**. A ning ishi ustidan yozib yubordi, 30 so‘m go‘yo yechilmagandek.', mark: { db: 'bad' }, m: [{ f: 'B', t: 'db', k: 'sql', l: 'UPDATE = 50', i: 'UPDATE … SET balans = 50; COMMIT', set: { db: { balans: '50 ✗' } } }], ask: { q: 'Eng oddiy tuzatish qaysi?', o: ['`SET balans = balans − 50` — bitta so‘rovda', 'Sekinroq ishlash', 'Kattaroq server'], a: 0, w: 'Bitta `UPDATE` da hisobni bazaning o‘zi qiladi va doim oxirgi qiymatni oladi. Murakkabroq hisobda keyingi ikki yo‘l kerak.' } },
      ],
      end: { t: 'Balans 50 bo‘lib qoldi (20 bo‘lishi kerak edi)', d: 'Hisobda 20 emas, 50 qoldi. Bu xato sinovda chiqmaydi, faqat ikki so‘rov bir paytga to‘g‘ri kelganda. Shuning uchun uni topish qiyin.' },
    },
    {
      id: 'lock', label: 'SELECT … FOR UPDATE',
      steps: [
        { t: 'A qatorni qulflaydi', d: 'A o‘qiyotganda `FOR UPDATE` qo‘shdi: “bu qatorni o‘zgartiraman, kutib turinglar”. Bu — **qulf**.', set: { db: { balans: '100' } }, m: [{ f: 'A', t: 'db', k: 'sql', l: 'SELECT FOR UPDATE', i: 'BEGIN; SELECT … FOR UPDATE', set: { db: { qulf: 'A' } } }, { f: 'db', t: 'A', k: 'res', l: '100' }] },
        { t: 'B kutmoqda', d: 'B ham shu qatorni so‘radi, baza uni **kuttirib qo‘ydi**. Xato yo‘q, shunchaki navbat.', mark: { B: 'off' }, m: [{ f: 'B', t: 'db', k: 'wait', l: 'SELECT FOR UPDATE …', i: 'kutilmoqda: A qulfi', set: { B: { holat: 'kutyapti ⏳' } } }] },
        { t: 'A tugatdi', d: 'A saqladi, qulf ochildi. B davom etdi va endi **yangi** qiymatni — 70 ni ko‘rdi.', mark: { B: null }, m: [{ f: 'A', t: 'db', k: 'sql', l: '= 70; COMMIT', set: { db: { balans: '70', qulf: 'B' } } }, { f: 'db', t: 'B', k: 'res', l: '70', set: { B: { holat: 'davom etdi', 'o‘qidi': '70' } } }, { f: 'B', t: 'db', k: 'sql', l: '= 20; COMMIT', mark: { db: 'ok' }, set: { db: { balans: '20 ✓', qulf: null } } }] },
      ],
      end: { t: 'To‘g‘ri natija — kutish hisobiga', d: 'Natija to‘g‘ri, lekin B kutdi. Qulfni uzoq ushlamang: tranzaksiya ichida boshqa saytga so‘rov yubormang.' },
    },
    {
      id: 'ser', label: 'SERIALIZABLE',
      steps: [
        { t: 'Ikkalasi SERIALIZABLE', d: '`SERIALIZABLE` rejimida baza va’da beradi: natija ular **birma-bir** ishlagandagidek bo‘ladi. Qulf qo‘yish shart emas.', set: { db: { balans: '100' } }, m: [{ f: 'A', t: 'db', k: 'sql', l: 'SELECT', set: { A: { 'o‘qidi': '100' } } }, { f: 'B', t: 'db', k: 'sql', l: 'SELECT', set: { B: { 'o‘qidi': '100' } } }, { f: 'A', t: 'db', k: 'sql', l: '= 70; COMMIT', set: { db: { balans: '70' } } }] },
        { t: 'B rad etildi', d: 'Baza B o‘qigan qiymat eskirganini payqadi va xato qaytardi: `40001`. Hech narsa yozilmadi.', mark: { B: 'bad' }, m: [{ f: 'B', t: 'db', k: 'sql', l: 'UPDATE = 50' }, { f: 'db', t: 'B', k: 'err', l: '40001', set: { B: { xato: '40001' } } }] },
        { t: 'Qayta urinish', d: 'Dastur **hammasini boshidan** takrorladi: endi 70 ni o‘qidi va 20 yozdi. Bu qayta urinish kodini siz yozasiz, usiz foydalanuvchi xato ko‘radi.', mark: { B: null }, m: [{ f: 'B', t: 'db', k: 'sql', l: 'SELECT (qayta)', set: { B: { 'o‘qidi': '70', xato: null } } }, { f: 'B', t: 'db', k: 'sql', l: '= 20; COMMIT', mark: { db: 'ok' }, set: { db: { balans: '20 ✓' } } }] },
      ],
      end: { t: 'Qulfsiz, lekin retry bilan', d: 'To‘qnashuv kam bo‘ladigan joyda qulay. Ko‘p bo‘lsa, qayta urinishlar ham ko‘payadi.' },
    },
    {
      id: 'dead', label: 'Deadlock', bad: true,
      steps: [
        { t: 'Ikki hisob, ikki tartib', d: 'A 1-hisobdan 2-hisobga, B 2-hisobdan 1-hisobga pul o‘tkazmoqda. Ikkalasi o‘zining birinchi hisobini qulfladi.', set: { db: { '1-hisob': '🔒 A', '2-hisob': '🔒 B' } }, m: [{ f: 'A', t: 'db', k: 'sql', l: 'UPDATE id=1' }, { f: 'B', t: 'db', k: 'sql', l: 'UPDATE id=2' }] },
        { t: 'Ikkalasi bir-birini kutyapti', d: 'Endi A ga 2-hisob kerak, u B da. B ga 1-hisob kerak, u A da. Ikkalasi bir-birini kutadi, hech kim davom eta olmaydi — bu **deadlock**.', mark: { A: 'off', B: 'off' }, m: [{ f: 'A', t: 'db', k: 'wait', l: 'UPDATE id=2 …' }, { f: 'B', t: 'db', k: 'wait', l: 'UPDATE id=1 …' }] },
        { t: 'PostgreSQL yechadi', d: 'Baza 1 soniyada buni payqaydi va bittasini to‘xtatadi (`40P01` xatosi). Ikkinchisi davom etadi, to‘xtatilgani qayta urinishi kerak.', mark: { A: null, B: 'bad' }, m: [{ f: 'db', t: 'B', k: 'err', l: '40P01 deadlock', set: { db: { '2-hisob': '🔒 A' } } }, { f: 'A', t: 'db', k: 'sql', l: 'COMMIT', set: { db: { '1-hisob': null, '2-hisob': null } } }], ask: { q: 'Deadlock’ni qanday oldini olamiz?', o: ['Qatorlarni doim bir xil tartibda qulflash (id bo‘yicha)', 'Timeout’ni katta qilish', 'Ko‘proq xotira'], a: 0, w: 'Hamma avval kichik raqamli hisobni qulflasa, bunday aylana hosil bo‘lmaydi: `ORDER BY id FOR UPDATE`.' } },
      ],
      end: { t: 'Tartib + qisqa tranzaksiya + retry', d: 'Vazifangiz: qatorlarni doim bir xil tartibda qulflash va `40001` yoki `40P01` kelsa, qayta urinish.' },
    },
  ],
}
