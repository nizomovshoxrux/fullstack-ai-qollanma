// Access + refresh token, rotatsiya va o‘g‘irlangan tokenni aniqlash
export default {
  title: 'JWT va refresh token: 15 daqiqa va 30 kun',
  intro: 'Kirgandan keyin har so‘rovda parol yuborib bo‘lmaydi. Server o‘rniga ikki token beradi:\n**Access token** — 15 daqiqalik ruxsatnoma, har so‘rovga qo‘shiladi.\n**Refresh token** — 30 kunlik, faqat yangi ruxsatnoma olish uchun. U **bir martalik**: ishlatilgach, yangisiga almashadi.\nShu almashish tufayli o‘g‘irlangan token bilinib qoladi.',
  facts: [['Access', 'JWT, 15 daqiqa, xotirada (JS o‘zgaruvchisi)'], ['Refresh', 'tasodifiy satr, 30 kun, `HttpOnly` cookie'], ['Bazada', 'refresh’ning **xeshi** va oilasi (family)']],
  watch: ['Server har so‘rovda bazaga murojaat qiladimi?', 'Refresh token nega bir martalik?', 'O‘g‘irlangan token ishlatilsa, server buni qanday biladi?'],
  nodes: {
    b: { label: 'Sizning brauzer', sub: 'SPA', icon: 'browser', x: 12, y: 30, mx: 18, my: 20, c: 'blue' },
    api: { label: 'API', sub: 'JWT tekshiradi', icon: 'server', x: 52, y: 40, mx: 58, my: 38, c: 'teal' },
    db: { label: 'Baza', sub: 'refresh xeshlari', icon: 'database', x: 88, y: 40, mx: 84, my: 66, c: 'amber' },
    thief: { label: 'O‘g‘ri', sub: 'cookie’ni ko‘chirgan', icon: 'bug', x: 20, y: 82, mx: 24, my: 86, c: 'coral' },
  },
  kinds: { auth: ['Kirish / yangilash', 'violet'], req: ['API so‘rovi', 'amber'], ok: ['Javob', 'green'], db: ['Baza', 'cyan'], bad: ['Rad / hujum', 'coral'] },
  variants: [
    {
      id: 'ok', label: 'Odatdagi kun',
      steps: [
        { t: 'Kirish', d: 'Parol to‘g‘ri. Ikki token berildi: access — javobning o‘zida, refresh — `HttpOnly` cookie’da, uni sahifadagi JavaScript o‘qiy olmaydi.', m: [{ f: 'b', t: 'api', k: 'auth', l: 'login', at: '09:00' }, { f: 'api', t: 'db', k: 'db', l: 'R1 xeshi', at: '09:00', set: { db: { R1: 'yangi (oila F)' } } }, { f: 'api', t: 'b', k: 'ok', l: 'A1 + R1', at: '09:00', p: [['{"accessToken":"eyJhbGciOiJIUzI1NiJ9…"}', 'JWT: `{sub: "u_7", exp: 09:15}` + imzo'], ['Set-Cookie: rt=R1; HttpOnly; Secure; SameSite=Strict; Path=/auth/refresh', 'Faqat shu yo‘lga yuboriladi, JS o‘qiy olmaydi']], set: { b: { access: 'A1 · 15 daq', cookie: 'R1' } } }] },
        { t: 'API so‘rovlari', d: 'So‘rovga access token qo‘shildi. Server undagi imzoni o‘zi tekshiradi, bazaga **bormaydi** — tez. Kamchiligi: berilgan tokenni muddatidan oldin bekor qilib bo‘lmaydi.', m: [{ f: 'b', t: 'api', k: 'req', l: 'Bearer A1', at: '09:05' }, { f: 'api', t: 'b', k: 'ok', l: '200', at: '09:05' }] },
        { t: 'Muddati tugadi', d: '15 daqiqa o‘tdi, token eskirdi. Server `401` qaytardi. Bu xato emas, shunday bo‘lishi kerak.', m: [{ f: 'b', t: 'api', k: 'req', l: 'Bearer A1', at: '09:16' }, { f: 'api', t: 'b', k: 'bad', l: '401 expired', at: '09:16' }] },
        { t: 'Rotatsiya', d: 'Sayt orqa fonda yangi token so‘radi va R1 ni yubordi. Server R1 ni “ishlatilgan” deb belgilab, R2 ni berdi. Foydalanuvchi hech narsa sezmadi.', m: [{ f: 'b', t: 'api', k: 'auth', l: 'refresh R1', at: '09:16' }, { f: 'api', t: 'db', k: 'db', l: 'R1 → R2', at: '09:16', set: { db: { R1: 'ishlatilgan', R2: 'yangi (oila F)' } } }, { f: 'api', t: 'b', k: 'ok', l: 'A2 + R2', at: '09:16', set: { b: { access: 'A2 · 15 daq', cookie: 'R2' } } }], ask: { q: 'Bir vaqtda uchta so‘rov 401 olsa, SPA nima qilishi kerak?', o: ['Har biri o‘zi refresh qilsin', 'Bitta refresh, qolganlari kutsin'], a: 1, w: 'Uchalasi ham R1 ni yuborsa, server ikkinchisini “ishlatilgan token yana keldi” deb tushunadi va hammani chiqarib yuboradi.' } },
      ],
      end: { t: 'Tezlik + boshqaruv', d: 'So‘rovlar tez (bazasiz), kirishni esa istalgan paytda bekor qilsa bo‘ladi: “hamma qurilmadan chiqish” — hamma refresh tokenni bekor qilish.' },
    },
    {
      id: 'stolen', label: 'O‘g‘irlangan refresh', bad: true,
      steps: [
        { t: 'Token o‘g‘irlandi', d: 'Zararli dastur cookie faylidan R2 ni ko‘chirib oldi. Endi u ikki kishida: sizda va o‘g‘rida.', set: { b: { cookie: 'R2' }, thief: { cookie: 'R2' }, db: { R2: 'yangi' } }, hl: ['b', 'thief'] },
        { t: 'O‘g‘ri birinchi ishlatdi', d: 'O‘g‘ri R2 ni birinchi ishlatdi. Server uchun hammasi to‘g‘ri, unga R3 berildi.', m: [{ f: 'thief', t: 'api', k: 'auth', l: 'refresh R2' }, { f: 'api', t: 'db', k: 'db', l: 'R2 → R3', set: { db: { R2: 'ishlatilgan', R3: 'yangi' } } }, { f: 'api', t: 'thief', k: 'ok', l: 'A3 + R3', set: { thief: { cookie: 'R3', access: 'A3 · 15 daq' } } }] },
        { t: 'Siz eski R2 ni yubordingiz', d: 'Keyin sizning brauzeringiz ham R2 ni yubordi. Lekin u **ishlatilgan**. Demak, bitta token ikki kishida bor.', m: [{ f: 'b', t: 'api', k: 'auth', l: 'refresh R2 (yana!)' }], ask: { q: 'Server nima qiladi?', o: ['Yangi token beradi', 'Butun oilani bekor qiladi — hamma chiqariladi'], a: 1, w: 'Qaysi biri haqiqiy egasi ekanini bilib bo‘lmaydi, shuning uchun ikkalasi ham chiqariladi.' } },
        { t: 'Oila yopildi', d: 'R1, R2, R3 — hammasi bekor qilindi, o‘g‘rida qolgani ham ishlamaydi. Siz parolni qayta kiritasiz, o‘g‘ri esa **parolni bilmaydi**.', mark: { thief: 'bad' }, m: [{ f: 'api', t: 'db', k: 'db', l: 'F oilasi bekor', set: { db: { R2: 'bekor', R3: 'bekor' } } }, { f: 'api', t: 'b', k: 'bad', l: '401 · qayta kiring', set: { b: { cookie: null, access: null } } }, { f: 'thief', t: 'api', k: 'bad', l: 'refresh R3', set: { thief: { cookie: null } } }, { f: 'api', t: 'thief', k: 'bad', l: '401' }], n: 'E’tibor bering: o‘g‘rining A3 tokeni 15 daqiqagacha ishlaydi. Shuning uchun access umri qisqa.' },
      ],
      end: { t: 'Rotatsiya o‘g‘irlikni “fosh qiladi”', d: 'Token almashtirilmaganda, o‘g‘ri 30 kun bilinmasdan kirib yurardi. Bunday voqea jurnalga ogohlantirish bo‘lib yozilsin.' },
    },
  ],
}
