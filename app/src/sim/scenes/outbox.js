// Navbat, dual write va outbox, retry va DLQ
export default {
  title: 'Navbat va outbox: buyurtma saqlandi, email-chi?',
  intro: 'Buyurtma keldi: uni bazaga yozish **va** “tasdiq xatini yubor” degan ishni navbatga qo‘yish kerak. Bular ikki alohida tizim. Biri bajarilib, ikkinchisi bajarilmay qolsa-chi? **Outbox** usuli ikkalasini bitta tranzaksiyaga joylaydi.',
  facts: [['Navbat', 'BullMQ + Redis'], ['Yetkazish', '“kamida bir marta” — takror bo‘lishi mumkin'], ['Relay', 'outbox’ni navbatga ko‘chiradigan jarayon']],
  watch: ['Baza va navbatga bitta tranzaksiyada yozib bo‘ladimi?', 'Xabarni ko‘chiruvchi jarayon o‘chib qolsa, xabar yo‘qoladimi?', 'Ishchi bitta xabarni ikki marta olsa, nima qilishi kerak?'],
  nodes: {
    api: { label: 'API', sub: 'POST /orders', icon: 'server', x: 11, y: 44, mx: 16, my: 20, c: 'teal' },
    db: { label: 'PostgreSQL', sub: 'orders + outbox', icon: 'database', x: 40, y: 44, mx: 48, my: 42, c: 'amber', cp: 'b' },
    rel: { label: 'Relay', sub: 'outbox → navbat', icon: 'cog', x: 58, y: 80, mx: 28, my: 80, c: 'violet' },
    q: { label: 'Navbat', sub: 'Redis', icon: 'queue', x: 70, y: 24, mx: 82, my: 18, c: 'coral' },
    w: { label: 'Worker', sub: 'email', icon: 'mail', x: 92, y: 56, mx: 82, my: 70, c: 'blue' },
  },
  kinds: { db: ['Tranzaksiya', 'amber'], q: ['Navbat', 'coral'], job: ['Ish', 'blue'], ok: ['Natija', 'green'], err: ['Xato', 'coral'] },
  variants: [
    {
      id: 'dual', label: 'Ikki alohida yozuv', bad: true,
      steps: [
        { t: 'Buyurtma saqlandi', d: 'Server buyurtmani bazaga yozdi. Hammasi joyida.', m: [{ f: 'api', t: 'db', k: 'db', l: 'INSERT order', set: { db: { orders: '#501 ✓' } } }] },
        { t: 'Server yiqildi', d: 'Endi navbatga qo‘yishi kerak edi, lekin aynan shu paytda server qayta ishga tushdi. Buyurtma bor, xat esa **hech qachon** ketmaydi. Hech qayerda xato ham yozilmadi.', mark: { api: 'bad' }, m: [{ f: 'api', t: 'q', k: 'err', l: '✗ yuborilmadi' }], ask: { q: 'Avval navbatga, keyin bazaga yozsak muammo hal bo‘ladimi?', o: ['Ha', 'Yo‘q — endi mavjud bo‘lmagan buyurtma uchun email ketadi'], a: 1, w: 'Tartibni almashtirsangiz, muammo teskari tomonda chiqadi. Ikki tizimga “birga” yozib bo‘lmaydi.' } },
      ],
      end: { t: 'Dual write', d: 'Ikki joyga ketma-ket yozganda orada doim bo‘shliq bor. Kam bo‘ladi, lekin yiliga yuzlab xat yo‘qoladi.' },
    },
    {
      id: 'outbox', label: 'Outbox',
      steps: [
        { t: 'Bitta tranzaksiya', d: 'Buyurtma **va** “xat yuborish kerak” degan yozuv bitta tranzaksiyada bazaga tushdi. Yo ikkalasi bor, yo hech biri.', m: [{ f: 'api', t: 'db', k: 'db', l: 'INSERT order + outbox', i: 'BEGIN; INSERT orders; INSERT outbox; COMMIT', p: [['BEGIN;', ''], ['INSERT INTO orders …;', ''], ["INSERT INTO outbox (id, type, payload) VALUES ('evt_9', 'order.created', …);", 'Hodisa ham jadvalga — xuddi boshqa qator kabi'], ['COMMIT;', 'Yoki ikkalasi, yoki hech biri']], set: { db: { orders: '#501 ✓', outbox: 'evt_9 kutmoqda' } } }] },
        { t: 'Relay navbatga ko‘chiradi', d: 'Alohida jarayon (**relay**) har soniyada yuborilmagan yozuvlarni olib, navbatga qo‘yadi va belgilaydi. U o‘chib qolsa ham yozuvlar joyida turadi, keyin davom etadi.', m: [{ f: 'db', t: 'rel', k: 'db', l: 'evt_9' }, { f: 'rel', t: 'q', k: 'q', l: 'job evt_9', set: { q: { kutmoqda: '1' } } }, { f: 'rel', t: 'db', k: 'db', l: 'yuborildi', set: { db: { outbox: 'evt_9 ✓' } } }] },
        { t: 'Worker bajaradi', d: 'Ishchi navbatdan olib, xatni yubordi. Ba’zan bitta yozuv **ikki marta** kelishi mumkin, shuning uchun ishchi raqamiga qarab takrorini tashlab yuboradi.', m: [{ f: 'q', t: 'w', k: 'job', l: 'evt_9', set: { q: { kutmoqda: null } } }, { f: 'w', t: 'w', k: 'ok', l: 'email ✓', set: { w: { yuborildi: 'evt_9' } } }] },
      ],
      end: { t: 'Hodisa yo‘qolmaydi', d: 'Xabar yo‘qolmaydi. Eng yomoni — takrorlanadi, bunga ishchi tayyor.' },
    },
    {
      id: 'dlq', label: 'Retry va DLQ', bad: true,
      steps: [
        { t: 'Email provayder ishlamayapti', d: 'Pochta xizmati javob bermadi (`503`). Ish yo‘qolmaydi: biroz **kutib**, qayta uriniladi.', set: { q: { kutmoqda: '1' } }, m: [{ f: 'q', t: 'w', k: 'job', l: 'evt_9' }, { f: 'w', t: 'q', k: 'err', l: '1-urinish ✗ → 5 s', set: { q: { kechiktirilgan: '5 s' } } }] },
        { t: 'Exponential backoff', d: 'Har safar uzoqroq kutiladi: 5, 10, 20, 40 soniya, ustiga ozgina tasodifiy vaqt. Pochta xizmati tiklanishga ulguradi.', m: [{ f: 'q', t: 'w', k: 'job', l: '2-urinish' }, { f: 'w', t: 'q', k: 'err', l: '✗ → 10 s', set: { q: { kechiktirilgan: '10 s' } } }, { f: 'q', t: 'w', k: 'job', l: '5-urinish' }, { f: 'w', t: 'q', k: 'err', l: '✗', mark: { q: 'bad' }, set: { q: { kechiktirilgan: null, 'DLQ (failed)': '1' } } }] },
        { t: 'DLQ: odam aralashadi', d: '5 urinishdan keyin ish alohida ro‘yxatga (**DLQ**, “o‘lik xatlar”) tushadi va sizga xabar keladi. Sababini tuzatib, qayta ishga tushirasiz. Navbat esa to‘xtamaydi.', mark: { q: null }, m: [{ f: 'q', t: 'w', k: 'job', l: 'qo‘lda qayta', set: { q: { 'DLQ (failed)': null } } }, { f: 'w', t: 'w', k: 'ok', l: 'email ✓' }] },
      ],
      end: { t: 'Qayta urinish — cheksiz emas', d: 'Vaqtinchalik xato (tarmoq, 503) — qayta uriniladi. Doimiy xato (manzil noto‘g‘ri) — darhol DLQ’ga. Uni kimdir kuzatib tursin.' },
    },
  ],
}
