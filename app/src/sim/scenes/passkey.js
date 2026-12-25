// Passkey (WebAuthn): ro‘yxatdan o‘tish, kirish va fishing
export default {
  title: 'Passkey: parolsiz kirish va nega fishing ishlamaydi',
  intro: '**Passkey** — parol o‘rniga telefon yoki noutbukda saqlanadigan ikki kalit. **Maxfiy** kalit qurilmadan hech qachon chiqmaydi, **ochiq** kalit saytda turadi.\nKirishda sayt tasodifiy son beradi, qurilma unga maxfiy kalit bilan imzo qo‘yadi. Barmoq izi yoki Face ID faqat shu kalitni ochish uchun kerak.',
  watch: ['Serverga nima yuboriladi: parolmi, barmoq izimi?', 'Soxta saytda nega ishlamaydi?', 'Saytning bazasi o‘g‘irlansa nima bo‘ladi?'],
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
        { t: 'Server challenge beradi', d: 'Server tasodifiy son (**challenge**) va o‘z nomini (`app.uz`) yubordi. Son bir marta ishlatiladi.', m: [{ f: 's', t: 'b', k: 'opt', l: 'challenge', p: [['challenge: "kX9f…"', '32 bayt tasodifiy — eski javobni qayta yuborib bo‘lmasin'], ['rp: { id: "app.uz" }', 'Kalit **shu domenga** bog‘lanadi'], ['user: { id, name: "ali@…" }', '']] }] },
        { t: 'Kalit juftligi yaratiladi', d: 'Siz Face ID bilan tasdiqladingiz, qurilma ikki kalit yasadi. Yuzingizning tasviri hech qayerga yuborilmaydi.', m: [{ f: 'b', t: 'dev', k: 'bio', l: 'yarat (app.uz)', set: { dev: { 'app.uz': '🔑 maxfiy kalit' } } }] },
        { t: 'Faqat ochiq kalit yuboriladi', d: 'Serverga faqat ochiq kalit bordi. Uni o‘g‘irlasa ham kirib bo‘lmaydi: imzo qo‘yish uchun maxfiysi kerak.', m: [{ f: 'dev', t: 'b', k: 'bio', l: 'ochiq kalit' }, { f: 'b', t: 's', k: 'pub', l: 'ochiq kalit', set: { s: { ali: 'ochiq kalit ✓' } } }] },
      ],
      end: { t: 'Serverda sir yo‘q', d: 'Parollar bazasi o‘g‘irlansa, ularni sinab topish mumkin. Ochiq kalitlar o‘g‘irlansa, hech narsa qilib bo‘lmaydi.' },
    },
    {
      id: 'login', label: 'Kirish',
      steps: [
        { t: 'Yangi challenge', d: 'Kirmoqchisiz. Server yana yangi tasodifiy son berdi.', set: { dev: { 'app.uz': '🔑' }, s: { ali: 'ochiq kalit' } }, m: [{ f: 's', t: 'b', k: 'opt', l: 'challenge 42…' }] },
        { t: 'Imzo', d: 'Qurilma yuzingizni tekshirdi va songa maxfiy kalit bilan **imzo** qo‘ydi. Imzo ichida qaysi saytda turganingiz ham yozilgan.', m: [{ f: 'b', t: 'dev', k: 'bio', l: 'imzola' }, { f: 'dev', t: 'b', k: 'bio', l: 'imzo', p: [['clientDataJSON: { challenge, origin: "https://app.uz" }', 'Brauzer qo‘yadi, sayt o‘zgartira olmaydi'], ['authenticatorData: rpIdHash, UP=1, UV=1, signCount', 'UV=1 — foydalanuvchi biometriya bilan tasdiqladi'], ['signature: 3045…', 'Maxfiy kalit bilan yasalgan']] }] },
        { t: 'Server tekshiradi', d: 'Server imzoni ochiq kalit bilan tekshirdi: son ham, sayt nomi ham mos. Kirdingiz. Parol yozilmadi, demak o‘g‘irlaydigan narsa ham yo‘q.', mark: { s: 'ok' }, m: [{ f: 'b', t: 's', k: 'pub', l: 'imzo + origin' }, { f: 's', t: 'b', k: 'pub', l: 'sessiya', set: { b: { holat: 'kirildi ✓' } } }] },
      ],
      end: { t: 'Imzo ≠ parol', d: 'Imzo har safar yangi son uchun yangi bo‘ladi. Uni yo‘lda ushlab olib, qayta ishlatib bo‘lmaydi.' },
    },
    {
      id: 'phish', label: 'Soxta sayt', bad: true,
      steps: [
        { t: 'Aldov xati', d: 'Sizga `app-uz.com` havolasi keldi, sayt aynan o‘xshash. Parol bo‘lganda uni yozib yuborardingiz.', set: { dev: { 'app.uz': '🔑 faqat app.uz uchun' } }, m: [{ f: 'evil', t: 'b', k: 'opt', l: 'challenge (rp: app.uz?)', p: [['rp: { id: "app.uz" }', 'Soxta sayt app.uz kalitini so‘rayapti…'], ['sahifa origin: https://app-uz.com', '…lekin brauzer sahifa qayerdan ekanini biladi']] }] },
        { t: 'Brauzer rad etadi', d: 'Kalit `app.uz` uchun yaratilgan, siz esa `app-uz.com` dasiz. Brauzer qurilmaga so‘rovni **umuman yubormaydi**.', mark: { evil: 'bad' }, m: [{ f: 'b', t: 'evil', k: 'bad', l: 'SecurityError' }], ask: { q: 'Foydalanuvchi aldangan bo‘lsa ham, passkey’ni soxta saytga bera oladimi?', o: ['Ha, u tasdiqlasa', 'Yo‘q, brauzer imkon bermaydi'], a: 1, w: 'Sayt nomini **odam emas, brauzer** tekshiradi. Parol va SMS kodda esa hammasi odamning e’tiboriga bog‘liq.' } },
      ],
      end: { t: 'Fishing’ga chidamli', d: 'Passkey’ning asosiy foydasi shu: soxta sayt sizni alday olmaydi.' },
    },
  ],
}
