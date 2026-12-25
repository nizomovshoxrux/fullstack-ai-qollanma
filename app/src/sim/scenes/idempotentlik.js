// Idempotentlik: javob yo‘qolganda qayta urinish
export default {
  title: 'Idempotentlik: javob yo‘qoldi, pul ikki marta yechildi',
  intro: 'Siz to‘lovni yubordingiz, server uni bajardi, lekin **javob yo‘lda yo‘qoldi** (internet uzildi). Telefon nima bo‘lganini bilmaydi va qayta yuboradi.\n**Idempotent** — bir necha marta takrorlansa ham natijasi bir martalikdek bo‘ladigan amal. “Yangi to‘lov yarat” degan `POST` unday emas: ikkinchi so‘rov ikkinchi to‘lovni yaratadi.',
  watch: ['Server birinchi so‘rovni bajardimi?', 'Kalitni kim yaratadi va u qachon o‘zgaradi?', 'Ikkala so‘rov bir vaqtda kelsa-chi?'],
  nodes: {
    app: { label: 'Mobil ilova', sub: 'beqaror tarmoq', icon: 'phone', x: 11, y: 46, mx: 17, my: 46, c: 'blue' },
    api: { label: 'To‘lov API', sub: 'POST /payments', icon: 'server', x: 50, y: 46, mx: 55, my: 46, c: 'teal' },
    db: { label: 'Baza', sub: 'to‘lovlar', icon: 'database', x: 88, y: 22, mx: 84, my: 18, c: 'amber', cp: 'b' },
    bank: { label: 'Bank', sub: 'haqiqiy pul', icon: 'key', x: 88, y: 74, mx: 82, my: 78, c: 'coral' },
  },
  kinds: { req: ['So‘rov', 'amber'], res: ['Javob', 'green'], db: ['Baza', 'violet'], pay: ['Pul yechish', 'coral'], lost: ['Yo‘qoldi', 'gray'] },
  variants: [
    {
      id: 'none', label: 'Kalitsiz', bad: true,
      steps: [
        { t: 'To‘lov yuborildi', d: '50 000 so‘m. Server so‘rovni qabul qildi va bankka yubordi.', m: [{ f: 'app', t: 'api', k: 'req', l: 'POST 50 000', at: '0 s' }, { f: 'api', t: 'bank', k: 'pay', l: '−50 000', at: '0.3 s', set: { bank: { yechildi: '50 000' } } }, { f: 'api', t: 'db', k: 'db', l: 'INSERT', at: '0.6 s', set: { db: { 'to‘lovlar': '1 ta' } } }] },
        { t: 'Javob yo‘qoldi', d: 'Server “bajarildi” (`201`) deb javob berdi, lekin telefon tunnelga kirdi va javob yetib kelmadi. Ilova uchun natija noma’lum.', mark: { app: 'bad' }, m: [{ f: 'api', t: 'app', k: 'lost', l: '201 ✗ yo‘qoldi', at: '0.7 s', i: 'Tarmoq uzildi', set: { app: { holat: 'timeout?' } } }] },
        { t: 'Qayta urinish', d: 'Ilova so‘rovni qayta yubordi. Server uchun bu — butunlay **yangi to‘lov**, u ham bajarildi.', mark: { app: null }, m: [{ f: 'app', t: 'api', k: 'req', l: 'POST 50 000', at: '10 s' }, { f: 'api', t: 'bank', k: 'pay', l: '−50 000', at: '10.3 s', set: { bank: { yechildi: '100 000 ✗' } }, mark: { bank: 'bad' } }, { f: 'api', t: 'db', k: 'db', l: 'INSERT', set: { db: { 'to‘lovlar': '2 ta' } } }, { f: 'api', t: 'app', k: 'res', l: '201', at: '10.7 s' }] },
      ],
      end: { t: 'Foydalanuvchi ikki marta to‘ladi', d: 'Xato hech qayerda ko‘rinmaydi: ikkala so‘rov ham to‘g‘ri ishladi. Muammo — server ikkinchisi **takror** ekanini bilmaydi.' },
    },
    {
      id: 'key', label: 'Idempotency-Key',
      steps: [
        { t: 'Kalit klientda yaratiladi', d: 'Endi ilova to‘lov boshida takrorlanmas belgi (UUID) yaratadi va qayta yuborganda ham **o‘shani** yozadi. Yangi to‘lov — yangi belgi.', m: [{ f: 'app', t: 'api', k: 'req', l: 'POST + kalit', at: '0 s', p: [['POST /payments', ''], ['Idempotency-Key: 7c9e6679-7425-40de-944b-…', 'Shu to‘lovning “pasporti”: qayta urinishda ham **o‘zgarmaydi**'], ['', ''], ['{"amount": 50000, "to": "…"}', '']], set: { app: { kalit: '7c9e…' } } }] },
        { t: 'Server kalitni band qiladi', d: 'Server avval shu belgini bazaga yozib ko‘radi. Yozildi — demak, bunday so‘rov birinchi marta kelyapti, bajarsa bo‘ladi.', m: [{ f: 'api', t: 'db', k: 'db', l: 'INSERT kalit', at: '0.1 s', set: { db: { '7c9e': 'bajarilmoqda' } } }, { f: 'api', t: 'bank', k: 'pay', l: '−50 000', at: '0.4 s', set: { bank: { yechildi: '50 000' } } }, { f: 'api', t: 'db', k: 'db', l: 'natijani saqlash', at: '0.7 s', set: { db: { '7c9e': '201 + tana ✓' } } }] },
        { t: 'Javob yo‘qoldi', d: 'Javob yana yo‘qoldi. Lekin natija endi belgi bilan birga saqlab qo‘yilgan.', mark: { app: 'bad' }, m: [{ f: 'api', t: 'app', k: 'lost', l: '201 ✗ yo‘qoldi', at: '0.8 s' }] },
        { t: 'O‘sha kalit bilan qayta', d: 'Qayta yuborilgan so‘rovda server o‘sha belgini topdi: “bu bajarilgan”. Bankka **bormaydi**, saqlangan javobni qaytaradi.', mark: { app: null }, m: [{ f: 'app', t: 'api', k: 'req', l: 'POST + o‘sha kalit', at: '10 s' }, { f: 'api', t: 'db', k: 'db', l: 'kalit bor!', at: '10.1 s' }, { f: 'api', t: 'app', k: 'res', l: '201 (saqlangan)', at: '10.2 s', set: { app: { holat: 'to‘landi ✓', kalit: null } } }], ask: { q: 'Birinchi so‘rov hali bajarilayotganda ikkinchisi kelsa?', o: ['Ikkalasini ham bajarish', '409 — “hali bajarilmoqda, keyinroq so‘rang”'], a: 1, w: 'Belgi bor, natija hali yo‘q — demak, ish davom etyapti. Uni ikkinchi marta boshlash xavfli, shuning uchun `409` qaytadi.' } },
      ],
      end: { t: '“Kamida bir marta” + kalit = “aynan bir marta” effekt', d: 'Tarmoqda xabar aynan bir marta yetib borishini kafolatlab bo‘lmaydi. Lekin server takrorni tanisa, natija bir marta bo‘ladi. Belgini 24 soat saqlash yetadi.' },
    },
  ],
}
