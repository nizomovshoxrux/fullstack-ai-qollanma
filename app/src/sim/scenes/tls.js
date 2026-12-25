// TLS 1.3: kalit almashinuvi, sertifikat tekshiruvi, o‘rtadagi odam
export default {
  title: 'TLS 1.3: HTTPS’dagi “S” qanday ishlaydi',
  intro: 'Siz yuborgan ma’lumot Wi-Fi egasi, provayder va ko‘plab routerlardan o‘tadi — ular paketlarni ko‘ra oladi.\n**TLS nima:** ulanishni shifrlaydigan qoidalar to‘plami, `https://` dagi “s” aynan shu. U uch narsani ta’minlaydi: yo‘ldagi odam o‘qiy olmaydi, o‘zgartira olmaydi va boshqa kompyuter o‘zini `app.uz` qilib ko‘rsata olmaydi.',
  facts: [['Narxi', 'TLS 1.3 da 1 RTT, qayta kirishda 0–1'], ['Sertifikat muddati', '2026-yildan ko‘pi bilan 200 kun'], ['Kim beradi', 'CA: Let’s Encrypt, Google Trust, …']],
  watch: ['Shifrlash kaliti tarmoqdan o‘tadimi?', 'Brauzer bu haqiqiy `app.uz` ekaniga nega ishonadi?', 'Yo‘ldagi hujumchi nimani qila olmaydi?'],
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
        { t: 'ClientHello: kalitning yarmi', d: 'Brauzer salomlashadi (**ClientHello**): qaysi shifrlash usullarini bilishini aytadi va kalitning **ochiq** bo‘lagini yuboradi. Kalitning maxfiy bo‘lagi `a` brauzerda qoladi, uni hech kimga yubormaydi.', set: { c: { maxfiy: 'a (chiqmaydi)' } }, m: [{ f: 'c', t: 's', k: 'open', l: 'ClientHello', at: '0 ms', p: [['server_name: app.uz (SNI)', 'Bitta IP’da ko‘p sayt bo‘ladi — server qaysi sertifikatni berishni shundan biladi'], ['key_share: X25519MLKEM768', 'Ochiq ulush. Kvant kompyuterga chidamli aralash usul'], ['cipher_suites: AES_128_GCM, …', 'Men biladigan shifrlar'], ['alpn: h2, http/1.1', 'Qaysi HTTP versiyasida gaplashamiz']], set: { m: { 'ko‘radi': 'domen nomi' } } }] },
        { t: 'ServerHello: ikkinchi yarmi', d: 'Server ham o‘zining ochiq bo‘lagini qaytaradi. Endi har tomon o‘zining maxfiy bo‘lagini boshqaning ochiq bo‘lagi bilan qo‘shib hisoblaydi va **bir xil kalit** chiqadi.\n**Kuzatuvchi** ikkala ochiq bo‘lakni ko‘rgan bo‘lsa ham, ulardan kalitni hisoblab topa olmaydi.', m: [{ f: 's', t: 'c', k: 'open', l: 'ServerHello', at: '40 ms', i: 'key_share (server ulushi), shifr: TLS_AES_128_GCM_SHA256', set: { s: { maxfiy: 'b (chiqmaydi)', kalit: 'K' }, c: { kalit: 'K' }, m: { 'ko‘radi': 'ochiq ulushlar' } } }],
          ask: { q: 'Umumiy kalit `K` tarmoqdan qaysi xabarda o‘tdi?', o: ['ClientHello’da', 'ServerHello’da', 'Hech qaysisida'], a: 2, w: 'Kalitning o‘zi hech qachon yuborilmaydi, uni har tomon o‘zida hisoblaydi. Bu usul Diffie–Hellman deyiladi. Yana bir foydasi: kimdir trafikni bugun yozib olib, ertaga server kalitini o‘g‘irlasa ham, eski suhbatni ocholmaydi (forward secrecy).' } },
        { t: 'Sertifikat: “Men rostdan app.uz”', d: 'Shu yerdan boshlab hamma narsa shifrlangan. Server **sertifikat** yuboradi — “bu kalit rostdan ham `app.uz` niki” deb ishonchli tashkilot bergan hujjat.\n**Imzo:** server suhbatni o‘zining maxfiy kaliti bilan imzolaydi. Sertifikatni nusxalab olgan odam bunday imzo qo‘ya olmaydi, chunki kalit unda yo‘q.', m: [{ f: 's', t: 'c', k: 'enc', l: 'Certificate + imzo', at: '40 ms', p: [['Subject: app.uz', 'Kimga berilgan'], ['Issuer: Let’s Encrypt', 'Kim tasdiqlagan'], ['Not After: 2027-03-10', 'Muddati'], ['CertificateVerify: imzo', 'Suhbat xeshi maxfiy kalit bilan imzolangan — sertifikatni nusxalab olgan odam buni qila olmaydi']] }, { f: 's', t: 'm', k: 'peek', l: 'a8 f3 1c 9e…', i: 'Kuzatuvchi uchun — tasodifiy baytlar', set: { m: { 'ko‘radi': 'shovqin' } } }] },
        { t: 'Brauzer to‘rt narsani tekshiradi', d: 'Brauzer to‘rt narsani tekshiradi: domen nomi mosmi, muddati o‘tmaganmi, ishonchli tashkilot berganmi, imzo to‘g‘rimi. Bittasi ham o‘tmasa, sahifa ochilmaydi.', hl: ['c'], set: { c: { 'nom mos': '✓', 'muddat': '✓', 'zanjir → CA': '✓', imzo: '✓' } }, mark: { c: 'ok' } },
        { t: 'Birinchi so‘rov', d: 'Tekshiruv tugadi. Brauzer “tayyorman” degan xabar bilan birga birinchi so‘rovni ham yuboradi. TLS 1.3 da bu tayyorgarlik bitta borib-kelish vaqtini oladi, eski 1.2 da ikkita edi.', m: [{ f: 'c', t: 's', k: 'enc', l: 'Finished + GET /', at: '41 ms' }, { f: 's', t: 'c', k: 'enc', l: '200 OK', at: '81 ms', i: 'Sarlavhalar, cookie, tana — hammasi shifrlangan' }] },
      ],
      end: { t: 'Yo‘ldagi odam nimani ko‘radi, nimani ko‘rmaydi', d: 'Ko‘radi: qaysi saytga kirganingizni (`app.uz`), qachon va qancha ma’lumot ketganini. Ko‘rmaydi: qaysi sahifani ochganingizni (`/tasks/42`), parolni, cookie’ni va javobni.', kv: [['TCP + TLS 1.3', '2 RTT'], ['QUIC (HTTP/3)', '1 RTT']] },
    },
    {
      id: 'cert', label: 'Sertifikat xatosi', bad: true,
      steps: [
        { t: 'Muddat o‘tgan', d: 'Server ishlab turibdi, lekin sertifikatining muddati kecha tugagan: uni avtomatik yangilaydigan dastur xato bergan, buni hech kim sezmagan.', set: { s: { 'Not After': 'kecha' } }, m: [{ f: 'c', t: 's', k: 'open', l: 'ClientHello', at: '0 ms' }, { f: 's', t: 'c', k: 'bad', l: 'Certificate (eskirgan)', at: '40 ms', set: { c: { muddat: '✗ o‘tgan' } }, mark: { c: 'bad' } }] },
        { t: 'Brauzer to‘xtaydi', d: 'Brauzer to‘xtaydi va `NET::ERR_CERT_DATE_INVALID` ogohlantirishini ko‘rsatadi. Serverga hech qanday so‘rov ketmaydi, shuning uchun parol va cookie xavfsiz qoladi.', m: [{ f: 'c', t: 's', k: 'bad', l: 'alert: certificate_expired', at: '41 ms', i: 'Ulanish yopildi' }],
          ask: { q: 'Node.js dasturingiz ham shu serverga ulanyapti va xato berdi. Kimdir `NODE_TLS_REJECT_UNAUTHORIZED=0` qo‘yishni maslahat berdi. Nima bo‘ladi?', o: ['Muammo to‘g‘ri hal bo‘ladi', 'Shifrlash qoladi, lekin kim bilan gaplashayotganingiz tekshirilmaydi', 'Faqat shu ulanishga ta’sir qiladi'], a: 1, w: 'Bu sozlama dasturdagi hamma ulanishda sertifikat tekshiruvini o‘chiradi. Shifrlash bo‘ladi, lekin kim bilan gaplashayotganingiz noma’lum: o‘rtadagi odam o‘zini server qilib, hammasini o‘qiydi. To‘g‘ri yechim — sertifikatni yangilash.' } },
      ],
      end: { t: 'Sertifikat o‘zi yangilansin', d: 'Sertifikat muddati qisqarib boryapti: 2026-yil martidan 200 kun, 2027-yil martidan 100 kun, 2029-yil martidan 47 kun. Uni qo‘lda yangilab bo‘lmaydi: certbot yoki Caddy kabi dastur o‘zi yangilasin, 14 kun qolganda esa ogohlantirish kelsin.' },
    },
    {
      id: 'mitm', label: 'O‘rtadagi odam', bad: true,
      steps: [
        { t: 'Soxta Wi-Fi', d: 'Kafedagi Wi-Fi’ni hujumchi boshqaradi. Siz `app.uz` ni ochdingiz, u so‘rovni o‘z kompyuteriga burdi va o‘zini shu sayt qilib ko‘rsatmoqchi.', set: { m: { rol: 'hujumchi' } }, mark: { m: 'bad' }, m: [{ f: 'c', t: 'm', k: 'open', l: 'ClientHello → app.uz', at: '0 ms' }] },
        { t: 'Qanday sertifikat berish kerak?', d: 'Unga sertifikat kerak. Haqiqiy sertifikatni nusxalab olishi mumkin, u sir emas. Lekin **imzo qo‘ya olmaydi**: buning uchun haqiqiy serverning maxfiy kaliti kerak.\n**O‘zi yasasa-chi:** bunday sertifikatni ishonchli tashkilot tasdiqlamagan, brauzer uni tanimaydi.', m: [{ f: 'm', t: 'c', k: 'bad', l: 'Certificate: app.uz (o‘zi yasagan)', at: '12 ms', i: 'Issuer: hujumchining o‘zi', set: { c: { 'zanjir → CA': '✗ noma’lum' } }, mark: { c: 'bad' } }] },
        { t: 'Ulanish uzildi', d: 'Brauzer `NET::ERR_CERT_AUTHORITY_INVALID` xatosini ko‘rsatadi va ulanishni uzadi.\n**HSTS** yoqilgan saytda “baribir davom etish” tugmasi ham chiqmaydi. HSTS — sayt brauzerga “menga faqat HTTPS bilan kir” deb aytgan sozlama.', m: [{ f: 'c', t: 'm', k: 'bad', l: 'alert: unknown_ca', at: '13 ms' }],
          ask: { q: 'Foydalanuvchi birinchi marta `http://app.uz` (s harfisiz) deb yozsa-chi?', o: ['TLS baribir himoya qiladi', 'Birinchi so‘rov ochiq ketadi — uni burish mumkin', 'Brauzer ochmaydi'], a: 1, w: 'Birinchi so‘rov shifrlanmagan bo‘ladi va hujumchi uni ushlab, HTTPS’ga o‘tishga yo‘l qo‘ymasligi mumkin. Himoya — HSTS va preload ro‘yxati: brauzer bu domenga boshidanoq faqat HTTPS bilan boradi.' } },
      ],
      end: { t: 'Ishonch qayerdan keladi', d: 'Brauzerda ishonchli tashkilotlar (**CA**) ro‘yxati bor. CA domen haqiqatan sizniki ekanini tekshirib, sertifikat beradi. Shuning uchun sertifikat xatosini “o‘tkazib yuborish” maslahatiga amal qilmang.' },
    },
  ],
}
