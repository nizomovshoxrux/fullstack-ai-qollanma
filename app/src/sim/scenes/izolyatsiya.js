// Bir vaqtdagi tranzaksiyalar: yo‘qolgan yangilanish, FOR UPDATE, SERIALIZABLE, deadlock
const nodes = {
  A: { label: 'Tranzaksiya A', sub: '−30 so‘m', icon: 'user', x: 14, y: 22, mx: 20, my: 16, c: 'blue', cp: 'r' },
  B: { label: 'Tranzaksiya B', sub: '−50 so‘m', icon: 'user', x: 14, y: 74, mx: 20, my: 76, c: 'violet', cp: 'r' },
  db: { label: 'PostgreSQL', sub: 'accounts', icon: 'database', x: 78, y: 46, mx: 78, my: 46, c: 'amber' },
}
const kinds = { sql: ['SQL', 'amber'], res: ['Natija', 'green'], wait: ['Kutish', 'gray'], err: ['Xato', 'coral'] }
export default {
  title: 'Parallel tranzaksiyalar: 100 − 30 − 50 = 50?',
  intro: 'Hisobda 100 bor. Ikki tranzaksiya **bir vaqtda** pul yechadi: A — 30, B — 50. To‘g‘ri natija 20. Har biri “o‘qi → hisobla → yoz” qilsa, birining ishi **yo‘qolib ketishi** mumkin.',
  facts: [['Standart daraja', 'READ COMMITTED'], ['To‘g‘ri natija', '100 − 30 − 50 = **20**']],
  watch: ['Ikkinchi `SELECT` qaysi qiymatni ko‘rdi?', 'Qulf qo‘yilganda kim kutadi?', 'Xato chiqqan tranzaksiyani nima qilish kerak?'],
  nodes, kinds, seq: ['A', 'B', 'db'],
  variants: [
    {
      id: 'lost', label: 'Yo‘qolgan yangilanish', bad: true,
      steps: [
        { t: 'Ikkalasi ham 100 ni o‘qidi', d: 'READ COMMITTED’da har `SELECT` tasdiqlangan qiymatni ko‘radi. Hali hech kim yozmadi — ikkalasi 100 ni ko‘rdi.', set: { db: { balans: '100' } }, m: [{ f: 'A', t: 'db', k: 'sql', l: 'SELECT', i: 'SELECT balans → 100' }, { f: 'db', t: 'A', k: 'res', l: '100', set: { A: { 'o‘qidi': '100' } } }, { f: 'B', t: 'db', k: 'sql', l: 'SELECT', i: 'SELECT balans → 100' }, { f: 'db', t: 'B', k: 'res', l: '100', set: { B: { 'o‘qidi': '100' } } }] },
        { t: 'A yozdi', d: 'Ilovada: 100 − 30 = 70. Yozdi va COMMIT qildi.', m: [{ f: 'A', t: 'db', k: 'sql', l: 'UPDATE = 70', i: 'UPDATE … SET balans = 70; COMMIT', set: { db: { balans: '70' } } }] },
        { t: 'B ham yozdi', d: 'B eski o‘qiganidan hisoblaydi: 100 − 50 = **50**. A ning 30 so‘mi yo‘qoldi — bank zarar ko‘rdi.', mark: { db: 'bad' }, m: [{ f: 'B', t: 'db', k: 'sql', l: 'UPDATE = 50', i: 'UPDATE … SET balans = 50; COMMIT', set: { db: { balans: '50 ✗' } } }], ask: { q: 'Eng oddiy tuzatish qaysi?', o: ['`SET balans = balans − 50` — bitta so‘rovda', 'Sekinroq ishlash', 'Kattaroq server'], a: 0, w: 'Bitta `UPDATE` atomar: baza o‘zi oxirgi qiymatni oladi. Murakkabroq mantiqda esa — qulf yoki SERIALIZABLE.' } },
      ],
      end: { t: 'Balans 50 bo‘lib qoldi (20 bo‘lishi kerak edi)', d: 'Bu xato testda chiqmaydi — faqat ikki so‘rov bir vaqtga to‘g‘ri kelganda. Shuning uchun u eng qimmat xatolardan.' },
    },
    {
      id: 'lock', label: 'SELECT … FOR UPDATE',
      steps: [
        { t: 'A qatorni qulflaydi', d: '`FOR UPDATE` — “bu qatorni o‘zgartirmoqchiman, kutinglar”. Boshqa yozuvchilar kutadi (oddiy `SELECT` kutmaydi).', set: { db: { balans: '100' } }, m: [{ f: 'A', t: 'db', k: 'sql', l: 'SELECT FOR UPDATE', i: 'BEGIN; SELECT … FOR UPDATE', set: { db: { qulf: 'A' } } }, { f: 'db', t: 'A', k: 'res', l: '100' }] },
        { t: 'B kutmoqda', d: 'B ham shu qatorni so‘radi — baza uni **to‘xtatib qo‘ydi**. Hech qanday xato yo‘q, shunchaki kutish.', mark: { B: 'off' }, m: [{ f: 'B', t: 'db', k: 'wait', l: 'SELECT FOR UPDATE …', i: 'kutilmoqda: A qulfi', set: { B: { holat: 'kutyapti ⏳' } } }] },
        { t: 'A tugatdi', d: 'COMMIT qulfni ochadi. B shu zahoti davom etadi va **yangi** qiymatni — 70 ni ko‘radi.', mark: { B: null }, m: [{ f: 'A', t: 'db', k: 'sql', l: '= 70; COMMIT', set: { db: { balans: '70', qulf: 'B' } } }, { f: 'db', t: 'B', k: 'res', l: '70', set: { B: { holat: 'davom etdi', 'o‘qidi': '70' } } }, { f: 'B', t: 'db', k: 'sql', l: '= 20; COMMIT', mark: { db: 'ok' }, set: { db: { balans: '20 ✓', qulf: null } } }] },
      ],
      end: { t: 'To‘g‘ri natija — kutish hisobiga', d: 'Qulflar natijani to‘g‘rilaydi, lekin kutishni ko‘paytiradi. Qoida: qulfni qisqa ushlang — tranzaksiya ichida HTTP so‘rov yubormang.' },
    },
    {
      id: 'ser', label: 'SERIALIZABLE',
      steps: [
        { t: 'Ikkalasi SERIALIZABLE', d: 'Bu darajada baza “go‘yo tranzaksiyalar **birma-bir** ishlagan” natijani kafolatlaydi. Qulf qo‘yish shart emas.', set: { db: { balans: '100' } }, m: [{ f: 'A', t: 'db', k: 'sql', l: 'SELECT', set: { A: { 'o‘qidi': '100' } } }, { f: 'B', t: 'db', k: 'sql', l: 'SELECT', set: { B: { 'o‘qidi': '100' } } }, { f: 'A', t: 'db', k: 'sql', l: '= 70; COMMIT', set: { db: { balans: '70' } } }] },
        { t: 'B rad etildi', d: 'Baza B ning o‘qigan qiymati eskirganini biladi va xato qaytaradi: `40001 could not serialize access`. Hech narsa yozilmadi.', mark: { B: 'bad' }, m: [{ f: 'B', t: 'db', k: 'sql', l: 'UPDATE = 50' }, { f: 'db', t: 'B', k: 'err', l: '40001', set: { B: { xato: '40001' } } }] },
        { t: 'Qayta urinish', d: 'Ilova **butun tranzaksiyani boshidan** takrorlaydi: endi 70 ni o‘qiydi va 20 yozadi. Bu kod — `withRetry(tx)` — SERIALIZABLE ishlatilgan har joyda bo‘lishi shart.', mark: { B: null }, m: [{ f: 'B', t: 'db', k: 'sql', l: 'SELECT (qayta)', set: { B: { 'o‘qidi': '70', xato: null } } }, { f: 'B', t: 'db', k: 'sql', l: '= 20; COMMIT', mark: { db: 'ok' }, set: { db: { balans: '20 ✓' } } }] },
      ],
      end: { t: 'Qulfsiz, lekin retry bilan', d: 'To‘qnashuv kam bo‘lsa — SERIALIZABLE qulay: kod oddiy, natija to‘g‘ri. Ko‘p to‘qnashuvda esa retry’lar ko‘payadi.' },
    },
    {
      id: 'dead', label: 'Deadlock', bad: true,
      steps: [
        { t: 'Ikki hisob, ikki tartib', d: 'A: 1-hisobdan 2-hisobga o‘tkazadi. B: 2-hisobdan 1-hisobga. Ikkalasi birinchi qatorini qulfladi.', set: { db: { '1-hisob': '🔒 A', '2-hisob': '🔒 B' } }, m: [{ f: 'A', t: 'db', k: 'sql', l: 'UPDATE id=1' }, { f: 'B', t: 'db', k: 'sql', l: 'UPDATE id=2' }] },
        { t: 'Ikkalasi bir-birini kutyapti', d: 'A endi 2-qatorni so‘raydi (B da), B esa 1-qatorni (A da). Hech kim davom eta olmaydi — **deadlock**.', mark: { A: 'off', B: 'off' }, m: [{ f: 'A', t: 'db', k: 'wait', l: 'UPDATE id=2 …' }, { f: 'B', t: 'db', k: 'wait', l: 'UPDATE id=1 …' }] },
        { t: 'PostgreSQL yechadi', d: '1 soniyadan keyin (`deadlock_timeout`) baza doirani topadi va bittasini **qurbon** qiladi: `40P01`. Ikkinchisi davom etadi, qurbon esa qayta urinishi kerak.', mark: { A: null, B: 'bad' }, m: [{ f: 'db', t: 'B', k: 'err', l: '40P01 deadlock', set: { db: { '2-hisob': '🔒 A' } } }, { f: 'A', t: 'db', k: 'sql', l: 'COMMIT', set: { db: { '1-hisob': null, '2-hisob': null } } }], ask: { q: 'Deadlock’ni qanday oldini olamiz?', o: ['Qatorlarni doim bir xil tartibda qulflash (id bo‘yicha)', 'Timeout’ni katta qilish', 'Ko‘proq xotira'], a: 0, w: 'Hamma avval kichik id ni qulflasa, doira hosil bo‘lmaydi: `ORDER BY id FOR UPDATE`.' } },
      ],
      end: { t: 'Tartib + qisqa tranzaksiya + retry', d: 'Deadlock normal holat — baza uni o‘zi topadi. Sizning vazifangiz: bir xil tartibda qulflash va `40001`/`40P01` xatosida qayta urinish.' },
    },
  ],
}
