// Access + refresh token, rotatsiya va o‘g‘irlangan tokenni aniqlash
export default {
  title: 'JWT va refresh token: 15 daqiqa va 30 kun',
  intro: '**Access token** (JWT) — qisqa umrli “propusk”: API uni bazaga bormasdan tekshiradi. **Refresh token** — uzoq umrli, faqat bitta joyda ishlaydi: yangi propusk olishda. Refresh har safar **almashtiriladi** (rotatsiya) — shu tufayli o‘g‘irlik aniqlanadi.',
  facts: [['Access', 'JWT, 15 daqiqa, xotirada (JS o‘zgaruvchisi)'], ['Refresh', 'tasodifiy satr, 30 kun, `HttpOnly` cookie'], ['Bazada', 'refresh’ning **xeshi** va oilasi (family)']],
  watch: ['API har so‘rovda bazaga boradimi?', 'Refresh token nega bir martalik?', 'O‘g‘ri tokenni ishlatganda kim zarar ko‘radi?'],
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
        { t: 'Kirish', d: 'Parol Argon2id bilan tekshiriladi. Ikki token beriladi: access — JSON’da, refresh — `HttpOnly` cookie’da (JavaScript uni ko‘rmaydi).', m: [{ f: 'b', t: 'api', k: 'auth', l: 'login', at: '09:00' }, { f: 'api', t: 'db', k: 'db', l: 'R1 xeshi', at: '09:00', set: { db: { R1: 'yangi (oila F)' } } }, { f: 'api', t: 'b', k: 'ok', l: 'A1 + R1', at: '09:00', p: [['{"accessToken":"eyJhbGciOiJIUzI1NiJ9…"}', 'JWT: `{sub: "u_7", exp: 09:15}` + imzo'], ['Set-Cookie: rt=R1; HttpOnly; Secure; SameSite=Strict; Path=/auth/refresh', 'Faqat shu yo‘lga yuboriladi, JS o‘qiy olmaydi']], set: { b: { access: 'A1 · 15 daq', cookie: 'R1' } } }] },
        { t: 'API so‘rovlari', d: 'API imzoni o‘z kaliti bilan tekshiradi — bazaga **bormaydi**. Tez, lekin bir kamchiligi bor: berilgan JWT’ni muddatidan oldin “o‘chirib” bo‘lmaydi.', m: [{ f: 'b', t: 'api', k: 'req', l: 'Bearer A1', at: '09:05' }, { f: 'api', t: 'b', k: 'ok', l: '200', at: '09:05' }] },
        { t: 'Muddati tugadi', d: '15 daqiqadan keyin access eskirdi. API `401` qaytaradi — bu xato emas, kutilgan holat.', m: [{ f: 'b', t: 'api', k: 'req', l: 'Bearer A1', at: '09:16' }, { f: 'api', t: 'b', k: 'bad', l: '401 expired', at: '09:16' }] },
        { t: 'Rotatsiya', d: 'SPA fonda `/auth/refresh` ni chaqiradi. R1 **bir martalik**: ishlatilgan deb belgilanadi va R2 beriladi. So‘ng asl so‘rov qaytariladi — foydalanuvchi hech narsa sezmaydi.', m: [{ f: 'b', t: 'api', k: 'auth', l: 'refresh R1', at: '09:16' }, { f: 'api', t: 'db', k: 'db', l: 'R1 → R2', at: '09:16', set: { db: { R1: 'ishlatilgan', R2: 'yangi (oila F)' } } }, { f: 'api', t: 'b', k: 'ok', l: 'A2 + R2', at: '09:16', set: { b: { access: 'A2 · 15 daq', cookie: 'R2' } } }], ask: { q: 'Bir vaqtda uchta so‘rov 401 olsa, SPA nima qilishi kerak?', o: ['Har biri o‘zi refresh qilsin', 'Bitta refresh, qolganlari kutsin'], a: 1, w: 'Uchtasi R1 ni ishlatsa, ikkinchi va uchinchisi “qayta ishlatish” deb hisoblanadi va sessiya yopiladi! Bitta umumiy promise kerak.' } },
      ],
      end: { t: 'Tezlik + boshqaruv', d: 'So‘rovlarda baza yo‘q (tez), sessiyani esa refresh orqali istalgan vaqtda yopish mumkin: “hamma qurilmalardan chiqish” = barcha oilalarni bekor qilish.' },
    },
    {
      id: 'stolen', label: 'O‘g‘irlangan refresh', bad: true,
      steps: [
        { t: 'Token o‘g‘irlandi', d: 'O‘g‘ri zararli dastur bilan cookie faylidan R2 ni ko‘chirib oldi. Endi ikkalasida bir xil token.', set: { b: { cookie: 'R2' }, thief: { cookie: 'R2' }, db: { R2: 'yangi' } }, hl: ['b', 'thief'] },
        { t: 'O‘g‘ri birinchi ishlatdi', d: 'Server uchun hammasi to‘g‘ri: R2 yaroqli → R3 beriladi. O‘g‘ri hozircha tizimda.', m: [{ f: 'thief', t: 'api', k: 'auth', l: 'refresh R2' }, { f: 'api', t: 'db', k: 'db', l: 'R2 → R3', set: { db: { R2: 'ishlatilgan', R3: 'yangi' } } }, { f: 'api', t: 'thief', k: 'ok', l: 'A3 + R3', set: { thief: { cookie: 'R3', access: 'A3 · 15 daq' } } }] },
        { t: 'Siz eski R2 ni yubordingiz', d: 'Sizning brauzer R2 ni ishlatadi — lekin u **allaqachon ishlatilgan**. Bu faqat bitta holatda bo‘ladi: tokenni ikki kishi ishlatyapti.', m: [{ f: 'b', t: 'api', k: 'auth', l: 'refresh R2 (yana!)' }], ask: { q: 'Server nima qiladi?', o: ['Yangi token beradi', 'Butun oilani bekor qiladi — hamma chiqariladi'], a: 1, w: 'Qaysi biri haqiqiy egasi ekanini bilib bo‘lmaydi. Eng xavfsizi — ikkalasini ham chiqarish.' } },
        { t: 'Oila yopildi', d: 'R1, R2, R3 — hammasi bekor. O‘g‘rining R3 ham o‘lik. Siz qayta parol kiritasiz, o‘g‘ri esa **parolni bilmaydi**.', mark: { thief: 'bad' }, m: [{ f: 'api', t: 'db', k: 'db', l: 'F oilasi bekor', set: { db: { R2: 'bekor', R3: 'bekor' } } }, { f: 'api', t: 'b', k: 'bad', l: '401 · qayta kiring', set: { b: { cookie: null, access: null } } }, { f: 'thief', t: 'api', k: 'bad', l: 'refresh R3', set: { thief: { cookie: null } } }, { f: 'api', t: 'thief', k: 'bad', l: '401' }], n: 'E’tibor bering: o‘g‘rining A3 tokeni 15 daqiqagacha ishlaydi. Shuning uchun access umri qisqa.' },
      ],
      end: { t: 'Rotatsiya o‘g‘irlikni “fosh qiladi”', d: 'Refresh almashtirilmasa, o‘g‘ri 30 kun davomida bilinmasdan kiraverardi. Rotatsiya bilan — keyingi yangilashda aniqlanadi. Logda bunday hodisa **ogohlantirish** bo‘lishi kerak.' },
    },
  ],
}
