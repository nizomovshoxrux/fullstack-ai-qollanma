// TLS 1.3: kalit almashinuvi, sertifikat tekshiruvi, o‘rtadagi odam
export default {
  title: 'TLS 1.3: HTTPS’dagi “S” qanday ishlaydi',
  intro: 'Wi-Fi egasi, provayder, router — yo‘ldagi hamma sizning paketlaringizni ko‘radi. TLS uch narsani beradi: **maxfiylik** (o‘qib bo‘lmaydi), **butunlik** (o‘zgartirib bo‘lmaydi) va **haqiqiylik** (server — rostdan ham o‘sha server).',
  facts: [['Narxi', 'TLS 1.3 da 1 RTT, qayta kirishda 0–1'], ['Sertifikat muddati', '2026-yildan ko‘pi bilan 200 kun'], ['Kim beradi', 'CA: Let’s Encrypt, Google Trust, …']],
  watch: ['Umumiy kalit tarmoqdan o‘tadimi?', 'Brauzer sertifikatga nega ishonadi?', 'O‘rtadagi odam nimani uddalay olmaydi?'],
  nodes: {
    c: { label: 'Brauzer', sub: 'ishonchli CA ro‘yxati bor', icon: 'browser', x: 13, y: 34, mx: 17, my: 12, c: 'blue' },
    m: { label: 'Yo‘ldagi kuzatuvchi', sub: 'Wi-Fi, provayder', icon: 'eye', x: 50, y: 74, mx: 50, my: 47, c: 'gray' },
    s: { label: 'app.uz', sub: 'maxfiy kalit + sertifikat', icon: 'server', x: 87, y: 34, mx: 83, my: 84, c: 'teal' },
  },
  kinds: { open: ['Ochiq matn', 'amber'], enc: ['Shifrlangan', 'green'], bad: ['Soxta yoki rad etilgan', 'coral'], peek: ['Kuzatuvchi ko‘radi', 'gray'] },
  variants: [
    {
      id: 'ok', label: 'To‘g‘ri ulanish',
      steps: [
        { t: 'ClientHello: kalitning yarmi', d: 'Brauzer qaysi shifrlarni bilishini va o‘zining **ochiq** kalit ulushini yuboradi. Maxfiy ulushi `a` hech qayerga ketmaydi.', set: { c: { maxfiy: 'a (chiqmaydi)' } }, m: [{ f: 'c', t: 's', k: 'open', l: 'ClientHello', at: '0 ms', p: [['server_name: app.uz (SNI)', 'Bitta IP’da ko‘p sayt bo‘ladi — server qaysi sertifikatni berishni shundan biladi'], ['key_share: X25519MLKEM768', 'Ochiq ulush. Kvant kompyuterga chidamli aralash usul'], ['cipher_suites: AES_128_GCM, …', 'Men biladigan shifrlar'], ['alpn: h2, http/1.1', 'Qaysi HTTP versiyasida gaplashamiz']], set: { m: { 'ko‘radi': 'domen nomi' } } }] },
        { t: 'ServerHello: ikkinchi yarmi', d: 'Server o‘z ulushini qaytaradi. Endi **har tomon mustaqil hisoblab** bir xil sirni oladi. Kuzatuvchida ikkala ochiq ulush bor, lekin sirni ulardan tiklash amalda imkonsiz.', m: [{ f: 's', t: 'c', k: 'open', l: 'ServerHello', at: '40 ms', i: 'key_share (server ulushi), shifr: TLS_AES_128_GCM_SHA256', set: { s: { maxfiy: 'b (chiqmaydi)', kalit: 'K' }, c: { kalit: 'K' }, m: { 'ko‘radi': 'ochiq ulushlar' } } }],
          ask: { q: 'Umumiy kalit `K` tarmoqdan qaysi xabarda o‘tdi?', o: ['ClientHello’da', 'ServerHello’da', 'Hech qaysisida'], a: 2, w: 'Bu Diffie–Hellman g‘oyasi: tomonlar faqat ochiq ulushlarni almashadi, `K` ni esa har biri o‘zida hisoblaydi. Shuning uchun trafikni bugun yozib olib, ertaga server kalitini o‘g‘irlash ham yordam bermaydi (forward secrecy).' } },
        { t: 'Sertifikat: “Men rostdan app.uz”', d: 'Shu yerdan boshlab hammasi shifrlangan. Server sertifikat va butun suhbat ustidan **imzo** yuboradi: imzo faqat maxfiy kaliti bor serverdan chiqadi.', m: [{ f: 's', t: 'c', k: 'enc', l: 'Certificate + imzo', at: '40 ms', p: [['Subject: app.uz', 'Kimga berilgan'], ['Issuer: Let’s Encrypt', 'Kim tasdiqlagan'], ['Not After: 2027-03-10', 'Muddati'], ['CertificateVerify: imzo', 'Suhbat xeshi maxfiy kalit bilan imzolangan — sertifikatni nusxalab olgan odam buni qila olmaydi']] }, { f: 's', t: 'm', k: 'peek', l: 'a8 f3 1c 9e…', i: 'Kuzatuvchi uchun — tasodifiy baytlar', set: { m: { 'ko‘radi': 'shovqin' } } }] },
        { t: 'Brauzer to‘rt narsani tekshiradi', d: 'Bittasi ham o‘tmasa — sahifa ochilmaydi.', hl: ['c'], set: { c: { 'nom mos': '✓', 'muddat': '✓', 'zanjir → CA': '✓', imzo: '✓' } }, mark: { c: 'ok' } },
        { t: 'Birinchi so‘rov', d: '“Finished” bilan birga HTTP so‘rovi ham ketadi: TLS 1.3 ning narxi — bitta RTT (1.2 da ikkita edi).', m: [{ f: 'c', t: 's', k: 'enc', l: 'Finished + GET /', at: '41 ms' }, { f: 's', t: 'c', k: 'enc', l: '200 OK', at: '81 ms', i: 'Sarlavhalar, cookie, tana — hammasi shifrlangan' }] },
      ],
      end: { t: 'Kuzatuvchi nimani biladi', d: 'Domen nomini (SNI), IP manzilni, hajm va vaqtni ko‘radi. Yo‘l (`/tasks/42`), parol, cookie va javobni ko‘rmaydi. Domen nomini ham yashiradigan ECH kengaytmasi asta tarqalmoqda.', kv: [['TCP + TLS 1.3', '2 RTT'], ['QUIC (HTTP/3)', '1 RTT']] },
    },
    {
      id: 'cert', label: 'Sertifikat xatosi', bad: true,
      steps: [
        { t: 'Muddat o‘tgan', d: 'Server ishlayapti, lekin sertifikat kecha tugagan: avtomatik yangilash jim yiqilgan.', set: { s: { 'Not After': 'kecha' } }, m: [{ f: 'c', t: 's', k: 'open', l: 'ClientHello', at: '0 ms' }, { f: 's', t: 'c', k: 'bad', l: 'Certificate (eskirgan)', at: '40 ms', set: { c: { muddat: '✗ o‘tgan' } }, mark: { c: 'bad' } }] },
        { t: 'Brauzer to‘xtaydi', d: 'Hech qanday HTTP so‘rovi yuborilmaydi: cookie va parol himoyada. Foydalanuvchi `NET::ERR_CERT_DATE_INVALID` ogohlantirishini ko‘radi.', m: [{ f: 'c', t: 's', k: 'bad', l: 'alert: certificate_expired', at: '41 ms', i: 'Ulanish yopildi' }],
          ask: { q: 'Node.js servisingiz ham shu API’ga ulanyapti va yiqildi. Kimdir `NODE_TLS_REJECT_UNAUTHORIZED=0` qo‘yishni taklif qildi. Nima bo‘ladi?', o: ['Muammo to‘g‘ri hal bo‘ladi', 'Shifrlash qoladi, lekin kim bilan gaplashayotganingiz tekshirilmaydi', 'Faqat shu ulanishga ta’sir qiladi'], a: 1, w: 'Bu butun jarayonda haqiqiylik tekshiruvini o‘chiradi: o‘rtadagi istalgan odam o‘z sertifikatini berib, hamma trafikni o‘qiydi. To‘g‘ri yechim — sertifikatni yangilash va muddatini monitoring qilish.' } },
      ],
      end: { t: 'Muddatni avtomatlashtiring', d: 'Muddatlar qisqarib boryapti: 2026-yil martidan 200 kun, 2027-yil martidan 100 kun, 2029-yil martidan 47 kun. Qo‘lda yangilash endi ishlamaydi: ACME (certbot, Caddy) + 14 kun qolganda ogohlantirish.' },
    },
    {
      id: 'mitm', label: 'O‘rtadagi odam', bad: true,
      steps: [
        { t: 'Soxta Wi-Fi', d: 'Kafedagi tarmoqni hujumchi boshqaradi. U `app.uz` so‘rovini o‘ziga burdi va o‘zini server qilib ko‘rsatmoqchi.', set: { m: { rol: 'hujumchi' } }, mark: { m: 'bad' }, m: [{ f: 'c', t: 'm', k: 'open', l: 'ClientHello → app.uz', at: '0 ms' }] },
        { t: 'Qanday sertifikat berish kerak?', d: 'Hujumchi haqiqiy sertifikatni nusxalab yuborishi mumkin (u ochiq ma’lumot), lekin **imzo qo‘ya olmaydi**: maxfiy kalit unda yo‘q. O‘zi yasagan sertifikatni esa hech bir ishonchli CA tasdiqlamagan.', m: [{ f: 'm', t: 'c', k: 'bad', l: 'Certificate: app.uz (o‘zi yasagan)', at: '12 ms', i: 'Issuer: hujumchining o‘zi', set: { c: { 'zanjir → CA': '✗ noma’lum' } }, mark: { c: 'bad' } }] },
        { t: 'Ulanish uzildi', d: 'Brauzer `NET::ERR_CERT_AUTHORITY_INVALID` ko‘rsatadi. HSTS yoqilgan saytda “baribir davom etish” tugmasi ham yo‘q.', m: [{ f: 'c', t: 'm', k: 'bad', l: 'alert: unknown_ca', at: '13 ms' }],
          ask: { q: 'Foydalanuvchi birinchi marta `http://app.uz` deb yozsa-chi?', o: ['TLS baribir himoya qiladi', 'Birinchi so‘rov ochiq ketadi — uni burish mumkin', 'Brauzer ochmaydi'], a: 1, w: 'Birinchi so‘rov HTTP bo‘lsa, hujumchi HTTPS’ga yo‘naltirishni “yutib yuboradi”. Himoya: HSTS (`Strict-Transport-Security`) va preload ro‘yxati — brauzer domenga doim HTTPS bilan boradi.' } },
      ],
      end: { t: 'Ishonch zanjiri', d: 'Brauzer sizga emas, CA’ga ishonadi; CA esa domen haqiqatan sizniki ekanini tekshirib imzolaydi. Shuning uchun “sertifikat xatosini o‘tkazib yuborish” maslahatiga hech qachon amal qilmang.' },
    },
  ],
}
