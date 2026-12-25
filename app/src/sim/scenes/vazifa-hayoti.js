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
  title: 'Vazifaning hayoti: navbatdan natijagacha', nodes, kinds, intro: 'Xat yuborish, hisobot tayyorlash — odam bularni kutib o‘tirmasin. Server ishni **navbatga** qo‘yib, darhol javob beradi, uni alohida dastur — **ishchi** (worker) bajaradi. Vazifa qanday holatlardan o‘tishini ko‘ramiz.', watch: ['Xato bo‘lsa, vazifa yo‘qoladimi?', 'Bitta vazifa ikki marta bajarilishi mumkinmi?'],
  variants: [
    { id: 'ok', label: 'Muvaffaqiyat', steps: [
      { t: 'Qo‘shildi', d: 'Server vazifani navbatga qo‘ydi va 3 millisekundda javob berdi. Ichiga butun ma’lumot emas, faqat **raqami** yoziladi: bajarilgunicha o‘zgarishi mumkin.', m: [{ f: 'p', t: 'w', k: 'q', l: 'send-email t_9' }] },
      { t: 'Bo‘sh worker oldi', d: 'Bo‘sh turgan ishchi uni oldi. Vazifa **qulflandi**: 30 soniya davomida faqat shu ishchiniki, boshqasi ololmaydi.', m: [{ f: 'w', t: 'a', k: 'q', l: 'olindi', set: { a: { lock: '30 s' } } }] },
      { t: 'Tayyor', d: 'Bajarildi, natijasi saqlandi. Tugaganlarini o‘chirib turishni sozlang (`removeOnComplete`), aks holda xotira to‘ladi.', m: [{ f: 'a', t: 'c', k: 'ok', l: 'returnvalue' }] },
    ], end: { t: 'Uch tomon', d: 'Uch tomon: server qo‘shadi, Redis saqlaydi, ishchi bajaradi. Ishchilarni ko‘paytirsangiz, navbat tezroq bo‘shaydi.' } },
    { id: 'retry', label: 'Xato va qayta urinish', steps: [
      { t: 'Pochta serveri javob bermadi', d: 'Pochta serveri javob bermadi, ishchi xato oldi. `attempts: 5` — yana to‘rt marta urinib ko‘radi.', mark: { a: 'bad' }, m: [{ f: 'w', t: 'a', k: 'q', l: '1-urinish' }, { f: 'a', t: 'd', k: 'r', l: '2 s kutish' }] },
      { t: 'Tobora uzoqroq kutish', d: 'Har safar uzoqroq kutadi: 2, 4, 8, 16 soniya. Ishlamayotgan xizmatga ketma-ket urilishdan foyda yo‘q.', m: [{ f: 'd', t: 'w', k: 'r', l: 'vaqti keldi' }, { f: 'w', t: 'a', k: 'q', l: '2-urinish' }, { f: 'a', t: 'd', k: 'r', l: '4 s kutish' }] },
      { t: 'Urinishlar tugadi', d: 'Urinishlar tugadi. Vazifa **yo‘qolmadi**, sababi bilan `failed` ro‘yxatida turibdi. Bu haqda sizga ogohlantirish kelsin.', mark: { f: 'bad' }, m: [{ f: 'a', t: 'f', k: 'no', l: 'ETIMEDOUT' }], ask: { q: 'Manzil noto‘g‘ri yozilgan: `ali@@uz`. Besh marta urinish kerakmi?', o: ['Ha, balki ishlar', 'Yo‘q: `UnrecoverableError` — darhol `failed` ga', 'O‘n marta kerak'], a: 1, w: 'Qayta urinish faqat **vaqtinchalik** xatoda foydali. Noto‘g‘ri manzil har safar bir xil xato beradi.' } },
    ], end: { t: 'Xatoni ikkiga ajrating', d: 'Xatoni ikkiga ajrating: vaqtinchalik (tarmoq, 503) — qayta uring, doimiy (noto‘g‘ri ma’lumot) — darhol to‘xtating.' } },
    { id: 'stall', label: 'Worker yiqildi', bad: true, steps: [
      { t: 'Xat ketdi, keyin jarayon o‘ldi', d: 'Xat **yuborildi**, lekin ishchi “bajardim” deb yozishga ulgurmay o‘chib qoldi.', mark: { a: 'bad' }, m: [{ f: 'w', t: 'a', k: 'q', l: 'olindi' }, { f: 'a', t: 'a', k: 'no', l: 'jarayon o‘ldi' }] },
      { t: 'Qulf muddati tugadi', d: '30 soniya o‘tdi, qulf yangilanmadi. Tizim “vazifa egasiz qoldi” deb, uni navbatga **qaytardi**.', m: [{ f: 'a', t: 'w', k: 'r', l: 'stalled' }] },
      { t: 'Ikkinchi xat', d: 'Boshqa ishchi oldi va odam ikkinchi marta o‘sha xatni oldi. Navbat “**kamida** bir marta” deb va’da beradi, “aynan bir marta” deb emas.', m: [{ f: 'w', t: 'a', k: 'q', l: 'yana olindi' }, { f: 'a', t: 'c', k: 'ok', l: '2-xat ketdi' }] },
    ], end: { t: 'Vazifa takrorga chidasin', d: 'Yechim: ishchi avval tekshirsin — “bu xat yuborilganmi?”. Buning uchun yuborilganlar jadvali yoki pochta xizmatining `Idempotency-Key` i bor.' } },
  ],
}
