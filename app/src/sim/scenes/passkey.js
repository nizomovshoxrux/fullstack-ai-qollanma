// Passkey (WebAuthn): ro‘yxatdan o‘tish, kirish va fishing
export default {
  title: 'Passkey: parolsiz kirish va nega fishing ishlamaydi',
  intro: 'Passkey — telefon yoki noutbukda saqlanadigan **kalit juftligi**. Maxfiy kalit qurilmadan **hech qachon chiqmaydi**; saytda faqat ochiq kalit. Kirish — server bergan tasodifiy songa (challenge) imzo qo‘yish, qurilma esa Face ID yoki barmoq izi bilan ochiladi.',
  watch: ['Serverga nima yuboriladi — parolmi, barmoq izimi?', 'Soxta saytda nega ishlamaydi?', 'Server bazasi o‘g‘irlansa nima bo‘ladi?'],
  nodes: {
    dev: { label: 'Telefon', sub: 'Face ID, kalitlar', icon: 'phone', x: 14, y: 74, mx: 22, my: 78, c: 'violet' },
    b: { label: 'Brauzer', sub: 'WebAuthn API', icon: 'browser', x: 38, y: 34, mx: 40, my: 28, c: 'blue' },
    s: { label: 'app.uz', sub: 'server', icon: 'server', x: 84, y: 34, mx: 82, my: 34, c: 'teal' },
    evil: { label: 'app-uz.com', sub: 'soxta sayt', icon: 'bug', x: 84, y: 82, mx: 76, my: 84, c: 'coral' },
  },
  kinds: { opt: ['So‘rov / challenge', 'amber'], bio: ['Qurilma', 'violet'], pub: ['Imzo / ochiq kalit', 'green'], bad: ['Rad', 'coral'] },
  variants: [
    {
      id: 'reg', label: 'Ro‘yxatdan o‘tish',
      steps: [
        { t: 'Server challenge beradi', d: 'Server tasodifiy son (challenge) va sayt nomini (`rp.id = app.uz`) yuboradi. Challenge bir marta ishlatiladi.', m: [{ f: 's', t: 'b', k: 'opt', l: 'challenge', p: [['challenge: "kX9f…"', '32 bayt tasodifiy — eski javobni qayta yuborib bo‘lmasin'], ['rp: { id: "app.uz" }', 'Kalit **shu domenga** bog‘lanadi'], ['user: { id, name: "ali@…" }', '']] }] },
        { t: 'Kalit juftligi yaratiladi', d: 'Brauzer qurilmadan so‘raydi. Siz Face ID bilan tasdiqlaysiz, qurilma yangi **maxfiy + ochiq** kalit yasaydi. Yuz tasviri hech qayerga ketmaydi.', m: [{ f: 'b', t: 'dev', k: 'bio', l: 'yarat (app.uz)', set: { dev: { 'app.uz': '🔑 maxfiy kalit' } } }] },
        { t: 'Faqat ochiq kalit yuboriladi', d: 'Server ochiq kalitni saqlaydi. Baza o‘g‘irlansa ham — u bilan kirib bo‘lmaydi, chunki imzo uchun maxfiy kalit kerak.', m: [{ f: 'dev', t: 'b', k: 'bio', l: 'ochiq kalit' }, { f: 'b', t: 's', k: 'pub', l: 'ochiq kalit', set: { s: { ali: 'ochiq kalit ✓' } } }] },
      ],
      end: { t: 'Serverda sir yo‘q', d: 'Parol xeshlari o‘g‘irlansa, ularni sinab ko‘rish mumkin. Ochiq kalit o‘g‘irlansa — foydasi yo‘q.' },
    },
    {
      id: 'login', label: 'Kirish',
      steps: [
        { t: 'Yangi challenge', d: 'Server yana tasodifiy son beradi.', set: { dev: { 'app.uz': '🔑' }, s: { ali: 'ochiq kalit' } }, m: [{ f: 's', t: 'b', k: 'opt', l: 'challenge 42…' }] },
        { t: 'Imzo', d: 'Qurilma yuzingizni tekshiradi va challenge’ga maxfiy kalit bilan **imzo** qo‘yadi. Imzo ichida sayt nomi (`origin`) ham bor.', m: [{ f: 'b', t: 'dev', k: 'bio', l: 'imzola' }, { f: 'dev', t: 'b', k: 'bio', l: 'imzo', p: [['clientDataJSON: { challenge, origin: "https://app.uz" }', 'Brauzer qo‘yadi, sayt o‘zgartira olmaydi'], ['authenticatorData: rpIdHash, UP=1, UV=1, signCount', 'UV=1 — foydalanuvchi biometriya bilan tasdiqladi'], ['signature: 3045…', 'Maxfiy kalit bilan yasalgan']] }] },
        { t: 'Server tekshiradi', d: 'Ochiq kalit bilan imzo, challenge va `origin` tekshiriladi. Hammasi mos — kirdingiz. Parol kiritilmadi, uni o‘g‘irlab ham bo‘lmaydi.', mark: { s: 'ok' }, m: [{ f: 'b', t: 's', k: 'pub', l: 'imzo + origin' }, { f: 's', t: 'b', k: 'pub', l: 'sessiya', set: { b: { holat: 'kirildi ✓' } } }] },
      ],
      end: { t: 'Imzo ≠ parol', d: 'Tarmoqda sir uchmaydi: har safar yangi challenge’ga yangi imzo. Uni ushlab olib qayta ishlatib bo‘lmaydi.' },
    },
    {
      id: 'phish', label: 'Soxta sayt', bad: true,
      steps: [
        { t: 'Aldov xati', d: 'Sizga “app-uz.com” havolasi keldi — dizayni bir xil. Parol bo‘lganda uni yozib berardingiz.', set: { dev: { 'app.uz': '🔑 faqat app.uz uchun' } }, m: [{ f: 'evil', t: 'b', k: 'opt', l: 'challenge (rp: app.uz?)', p: [['rp: { id: "app.uz" }', 'Soxta sayt app.uz kalitini so‘rayapti…'], ['sahifa origin: https://app-uz.com', '…lekin brauzer sahifa qayerdan ekanini biladi']] }] },
        { t: 'Brauzer rad etadi', d: 'Kalit `app.uz` uchun yaratilgan, sahifa esa `app-uz.com`. Brauzer qurilmaga so‘rovni **umuman yubormaydi** — foydalanuvchi xohlagan taqdirda ham.', mark: { evil: 'bad' }, m: [{ f: 'b', t: 'evil', k: 'bad', l: 'SecurityError' }], ask: { q: 'Foydalanuvchi aldangan bo‘lsa ham, passkey’ni soxta saytga bera oladimi?', o: ['Ha, u tasdiqlasa', 'Yo‘q, brauzer imkon bermaydi'], a: 1, w: 'Domen tekshiruvini **odam emas, brauzer** qiladi. SMS kod va parolda esa hamma narsa odamning ziyrakligiga bog‘liq.' } },
      ],
      end: { t: 'Fishing’ga chidamli', d: 'Passkey’ning eng katta foydasi — tezlik emas, balki soxta saytlar oldida himoya. Shuning uchun Google, GitHub, bank ilovalari unga o‘tmoqda.' },
    },
  ],
}
