// Navbat, dual write va outbox, retry va DLQ
export default {
  title: 'Navbat va outbox: buyurtma saqlandi, email-chi?',
  intro: 'Buyurtma bazaga yoziladi va “tasdiq emaili” navbatga qo‘yiladi. Ikki tizim — ikki yozuv. Ulardan **biri** muvaffaqiyatsiz bo‘lsa-chi? Outbox: ikkala yozuvni ham **bitta baza tranzaksiyasiga** joylash.',
  facts: [['Navbat', 'BullMQ + Redis'], ['Yetkazish', '“kamida bir marta” — takror bo‘lishi mumkin'], ['Relay', 'outbox’ni navbatga ko‘chiradigan jarayon']],
  watch: ['Baza va navbat bitta tranzaksiyada bo‘la oladimi?', 'Relay yiqilsa hodisa yo‘qoladimi?', 'Worker nega idempotent bo‘lishi kerak?'],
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
        { t: 'Buyurtma saqlandi', d: 'API avval bazaga yozadi. COMMIT — hammasi joyida.', m: [{ f: 'api', t: 'db', k: 'db', l: 'INSERT order', set: { db: { orders: '#501 ✓' } } }] },
        { t: 'Server yiqildi', d: 'Endi navbatga qo‘shish kerak edi. Lekin aynan shu payt deploy konteynerni to‘xtatdi. Buyurtma bor, email — **hech qachon** ketmaydi. Logda ham hech narsa yo‘q.', mark: { api: 'bad' }, m: [{ f: 'api', t: 'q', k: 'err', l: '✗ yuborilmadi' }], ask: { q: 'Avval navbatga, keyin bazaga yozsak muammo hal bo‘ladimi?', o: ['Ha', 'Yo‘q — endi mavjud bo‘lmagan buyurtma uchun email ketadi'], a: 1, w: 'Tartibni almashtirish muammoni boshqa tomonga ko‘chiradi, xolos. Ikki tizimga “birgalikda” yozib bo‘lmaydi.' } },
      ],
      end: { t: 'Dual write', d: 'Ikki tizimga ketma-ket yozish — orada har doim teshik bor. Kichik ehtimol, lekin yiliga yuzlab yo‘qolgan email, chek yoki to‘lov xabari.' },
    },
    {
      id: 'outbox', label: 'Outbox',
      steps: [
        { t: 'Bitta tranzaksiya', d: 'Buyurtma **va** “email yuborish” hodisasi bitta tranzaksiyada yoziladi. Ikkalasi bor yoki ikkalasi yo‘q — o‘rtasi yo‘q.', m: [{ f: 'api', t: 'db', k: 'db', l: 'INSERT order + outbox', i: 'BEGIN; INSERT orders; INSERT outbox; COMMIT', p: [['BEGIN;', ''], ['INSERT INTO orders …;', ''], ["INSERT INTO outbox (id, type, payload) VALUES ('evt_9', 'order.created', …);", 'Hodisa ham jadvalga — xuddi boshqa qator kabi'], ['COMMIT;', 'Yoki ikkalasi, yoki hech biri']], set: { db: { orders: '#501 ✓', outbox: 'evt_9 kutmoqda' } } }] },
        { t: 'Relay navbatga ko‘chiradi', d: 'Alohida jarayon har soniyada yuborilmaganlarni oladi (`FOR UPDATE SKIP LOCKED`), navbatga qo‘shadi va belgilaydi. Relay yiqilsa — qatorlar joyida, keyin qayta oladi.', m: [{ f: 'db', t: 'rel', k: 'db', l: 'evt_9' }, { f: 'rel', t: 'q', k: 'q', l: 'job evt_9', set: { q: { kutmoqda: '1' } } }, { f: 'rel', t: 'db', k: 'db', l: 'yuborildi', set: { db: { outbox: 'evt_9 ✓' } } }] },
        { t: 'Worker bajaradi', d: 'Navbatdan oladi, emailni yuboradi. Agar relay belgilashdan oldin yiqilgan bo‘lsa, `evt_9` **ikki marta** kelishi mumkin — worker ID bo‘yicha tekshiradi.', m: [{ f: 'q', t: 'w', k: 'job', l: 'evt_9', set: { q: { kutmoqda: null } } }, { f: 'w', t: 'w', k: 'ok', l: 'email ✓', set: { w: { yuborildi: 'evt_9' } } }] },
      ],
      end: { t: 'Hodisa yo‘qolmaydi', d: 'Eng yomoni — takrorlanadi, bunga idempotent worker chidaydi. Shu sxema Kafka, RabbitMQ, SQS bilan ham bir xil.' },
    },
    {
      id: 'dlq', label: 'Retry va DLQ', bad: true,
      steps: [
        { t: 'Email provayder ishlamayapti', d: 'Worker yubordi — `503`. Ish “muvaffaqiyatsiz”, lekin yo‘qolmaydi: navbatga **kechikish bilan** qaytariladi.', set: { q: { kutmoqda: '1' } }, m: [{ f: 'q', t: 'w', k: 'job', l: 'evt_9' }, { f: 'w', t: 'q', k: 'err', l: '1-urinish ✗ → 5 s', set: { q: { kechiktirilgan: '5 s' } } }] },
        { t: 'Exponential backoff', d: '5 s, 10 s, 20 s, 40 s — har safar uzoqroq, plus tasodifiy (jitter). Provayderga nafas olishga vaqt beramiz.', m: [{ f: 'q', t: 'w', k: 'job', l: '2-urinish' }, { f: 'w', t: 'q', k: 'err', l: '✗ → 10 s', set: { q: { kechiktirilgan: '10 s' } } }, { f: 'q', t: 'w', k: 'job', l: '5-urinish' }, { f: 'w', t: 'q', k: 'err', l: '✗', mark: { q: 'bad' }, set: { q: { kechiktirilgan: null, 'DLQ (failed)': '1' } } }] },
        { t: 'DLQ: odam aralashadi', d: '5 urinishdan keyin ish **dead-letter** ga tushadi va alert keladi. Sabab tuzatilgach (masalan, noto‘g‘ri email formati) uni qayta ishga tushirasiz. Navbat esa bloklanmay davom etadi.', mark: { q: null }, m: [{ f: 'q', t: 'w', k: 'job', l: 'qo‘lda qayta', set: { q: { 'DLQ (failed)': null } } }, { f: 'w', t: 'w', k: 'ok', l: 'email ✓' }] },
      ],
      end: { t: 'Qayta urinish — cheksiz emas', d: 'Vaqtinchalik xato (tarmoq, 503) — qayta uriniladi. Doimiy xato (noto‘g‘ri ma’lumot) — darhol DLQ. DLQ’ni hech kim ko‘rmasa — xatolar jimgina yig‘iladi: alert majburiy.' },
    },
  ],
}
