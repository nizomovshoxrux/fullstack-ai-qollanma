// BullMQ vazifasining hayoti
const nodes = {
  p: { label: 'API', sub: 'queue.add()', icon: 'server', x: 5, y: 50, mx: 22, my: 8, c: 'blue' },
  w: { label: 'waiting', sub: 'navbatda', icon: 'queue', x: 30, y: 50, mx: 76, my: 24, c: 'amber' },
  a: { label: 'active', sub: 'worker’da', icon: 'cog', x: 58, y: 50, mx: 26, my: 44, c: 'teal' },
  d: { label: 'delayed', sub: 'vaqtini kutadi', icon: 'clock', x: 44, y: 92, mx: 76, my: 62, c: 'violet' },
  c: { label: 'completed', sub: 'tayyor', icon: 'check', x: 92, y: 20, mx: 26, my: 86, c: 'green' },
  f: { label: 'failed', sub: 'DLQ', icon: 'bug', x: 92, y: 84, mx: 76, my: 88, c: 'coral' },
}
const kinds = { q: ['O‘tish', 'blue'], ok: ['Bajarildi', 'green'], r: ['Qayta', 'violet'], no: ['Xato', 'coral'] }
export default {
  title: 'Vazifaning hayoti: navbatdan natijagacha', nodes, kinds, intro: 'Xat yuborish, hisobot, AI chaqiruvi — foydalanuvchi buni kutib o‘tirmaydi. Vazifa navbatga tushadi va holatdan holatga o‘tadi.', watch: ['Xato bo‘lsa vazifa yo‘qoladimi?', 'Bitta vazifa ikki marta bajarilishi mumkinmi?'],
  variants: [
    { id: 'ok', label: 'Muvaffaqiyat', steps: [
      { t: 'Qo‘shildi', d: '`queue.add(\'send-email\', { taskId })`. API 3 ms da javob qaytardi. Ichiga butun obyekt emas, **ID** yoziladi: bajarilgunicha ma’lumot o‘zgarishi mumkin.', m: [{ f: 'p', t: 'w', k: 'q', l: 'send-email t_9' }] },
      { t: 'Bo‘sh worker oldi', d: 'Vazifa **qulflandi**: 30 soniya ichida shu worker’niki. Worker qulfni vaqti-vaqti bilan yangilab turadi.', m: [{ f: 'w', t: 'a', k: 'q', l: 'olindi', set: { a: { lock: '30 s' } } }] },
      { t: 'Tayyor', d: '`return` qilingan qiymat saqlanadi. `removeOnComplete` qo‘ymasangiz, Redis asta to‘lib ketadi.', m: [{ f: 'a', t: 'c', k: 'ok', l: 'returnvalue' }] },
    ], end: { t: 'Uch tomon', d: 'Producer qo‘shadi, Redis (yoki PostgreSQL) saqlaydi, worker bajaradi. Worker’ni ko‘paytirsangiz — navbat tezroq bo‘shaydi.' } },
    { id: 'retry', label: 'Xato va qayta urinish', steps: [
      { t: 'Pochta serveri javob bermadi', d: 'Xato tashlandi. `attempts: 5` — yana to‘rtta urinish bor.', mark: { a: 'bad' }, m: [{ f: 'w', t: 'a', k: 'q', l: '1-urinish' }, { f: 'a', t: 'd', k: 'r', l: '2 s kutish' }] },
      { t: 'Tobora uzoqroq kutish', d: 'Eksponensial backoff: 2, 4, 8, 16 soniya. Jitter qo‘shilsa, ming vazifa bir vaqtda qaytib kelmaydi.', m: [{ f: 'd', t: 'w', k: 'r', l: 'vaqti keldi' }, { f: 'w', t: 'a', k: 'q', l: '2-urinish' }, { f: 'a', t: 'd', k: 'r', l: '4 s kutish' }] },
      { t: 'Urinishlar tugadi', d: 'Vazifa **yo‘qolmadi**: `failed` da turibdi, sababi bilan. Bu ro‘yxatni kimdir ko‘rishi va ogohlantirish kelishi kerak.', mark: { f: 'bad' }, m: [{ f: 'a', t: 'f', k: 'no', l: 'ETIMEDOUT' }], ask: { q: 'Manzil noto‘g‘ri yozilgan: `ali@@uz`. Besh marta urinish kerakmi?', o: ['Ha, balki ishlar', 'Yo‘q: `UnrecoverableError` — darhol `failed` ga', 'O‘n marta kerak'], a: 1, w: 'Qayta urinish faqat **vaqtinchalik** xatoda foydali. Doimiy xato har safar bir xil chiqadi.' } },
    ], end: { t: 'Xatoni ikkiga ajrating', d: 'Vaqtinchalik (tarmoq, 429, 503) — qayta. Doimiy (400, noto‘g‘ri ma’lumot) — darhol to‘xtat.' } },
    { id: 'stall', label: 'Worker yiqildi', bad: true, steps: [
      { t: 'Xat ketdi, keyin jarayon o‘ldi', d: 'Xat **yuborildi**, lekin “tayyor” deb yozishga ulgurmadi: deploy yoki xotira yetmadi.', mark: { a: 'bad' }, m: [{ f: 'w', t: 'a', k: 'q', l: 'olindi' }, { f: 'a', t: 'a', k: 'no', l: 'jarayon o‘ldi' }] },
      { t: 'Qulf muddati tugadi', d: '30 soniyadan keyin tizim: “bu vazifa egasiz qoldi” (stalled) — navbatga **qaytaradi**.', m: [{ f: 'a', t: 'w', k: 'r', l: 'stalled' }] },
      { t: 'Ikkinchi xat', d: 'Boshqa worker oldi va foydalanuvchi ikkita bir xil xat oldi. Navbat “**kamida** bir marta” va’da qiladi, “aynan bir marta” emas.', m: [{ f: 'w', t: 'a', k: 'q', l: 'yana olindi' }, { f: 'a', t: 'c', k: 'ok', l: '2-xat ketdi' }] },
    ], end: { t: 'Vazifa takrorga chidasin', d: 'Boshida tekshiruv: “bu xat yuborilganmi?” — `sent_emails` jadvalida noyob kalit. Yoki pochta xizmatiga `Idempotency-Key`.' } },
  ],
}
