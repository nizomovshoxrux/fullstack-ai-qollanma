// CSRF: begona sahifa foydalanuvchi nomidan so‘rov yuboradi
export default {
  title: 'CSRF: begona sayt sizning cookie’ngiz bilan pul o‘tkazadi',
  intro: '**CSRF** — begona sahifa sizning nomingizdan so‘rov yuborishi.\nSiz `app.uz` ga kirgansiz, brauzerda sessiya cookie’si bor. Boshqa oynada begona sahifani ochdingiz, u yashirin forma yubordi. Brauzer cookie’ni so‘rov **qayerga ketayotganiga** qarab qo‘shadi, kim so‘raganiga qaramaydi. Server uchun bu so‘rov xuddi siznikidek.',
  watch: ['Hujumchi server javobini o‘qiy oladimi?', '`SameSite=Lax` oddiy havola va forma uchun bir xil ishlaydimi?', 'Server so‘rov qaysi saytdan kelganini qanday biladi?'],
  nodes: {
    evil: { label: 'evil.example', sub: 'begona sahifa', icon: 'bug', x: 13, y: 24, mx: 20, my: 15, c: 'coral' },
    b: { label: 'Sizning brauzer', sub: 'app.uz ga kirgan', icon: 'browser', x: 42, y: 64, mx: 34, my: 64, c: 'blue' },
    api: { label: 'app.uz API', sub: 'pul o‘tkazish', icon: 'server', x: 86, y: 38, mx: 82, my: 30, c: 'teal' },
  },
  kinds: { page: ['Sahifa', 'gray'], req: ['So‘rov', 'amber'], ok: ['Qabul / rad', 'green'], bad: ['Zarar', 'coral'] },
  variants: [
    {
      id: 'none', label: 'SameSite=None', bad: true,
      steps: [
        { t: 'Begona sahifa', d: '`evil.example` ochildi. Unda ko‘rinmas forma bor, u sahifa ochilishi bilan o‘zi yuboriladi. Siz hech narsa bosmaysiz.', set: { b: { cookie: 'session (SameSite=None)' } }, m: [{ f: 'evil', t: 'b', k: 'page', l: 'yashirin forma', p: [['<form action="https://app.uz/transfer" method="post">', 'Nishon — sizning bankingiz'], ['  <input name="to" value="hujumchi">', ''], ['  <input name="amount" value="5000000">', ''], ['</form><script>document.forms[0].submit()</script>', 'Sahifa ochilishi bilan yuboriladi']] }] },
        { t: 'Brauzer cookie’ni qo‘shadi', d: 'So‘rov `app.uz` ga ketayotgani uchun brauzer `app.uz` cookie’sini qo‘shdi. `SameSite=None` — “boshqa saytdan kelgan so‘rovga ham qo‘shaver” degani.', m: [{ f: 'b', t: 'api', k: 'req', l: 'POST /transfer', i: 'Cookie: session=… · Origin: https://evil.example', p: [['POST /transfer', ''], ['Origin: https://evil.example', 'Belgi bor — lekin server tekshirmayapti'], ['Cookie: session=…', '**Sizning** sessiyangiz']] }] },
        { t: 'Pul ketdi', d: 'Server sessiyani tekshirdi: siz. Pul o‘tkazildi. CORS yordam bermaydi: u faqat javobni **o‘qishni** taqiqlaydi, hujumchiga esa javob kerak emas.', mark: { api: 'bad' }, m: [{ f: 'api', t: 'b', k: 'bad', l: 'o‘tkazildi', set: { api: { balans: '−5 000 000' } } }] },
      ],
      end: { t: 'Server “kim” ni bildi, lekin “qaysi sahifadan” ni emas', d: 'Server **kim** so‘raganini bildi, **qaysi sahifadan** so‘raganini esa tekshirmadi. Himoya: `SameSite` cookie va `Origin` ni tekshirish, birga ishlatilsa yaxshi.' },
    },
    {
      id: 'lax', label: 'SameSite=Lax',
      steps: [
        { t: 'O‘sha forma', d: 'Endi sessiya cookie’si `SameSite=Lax` bilan qo‘yilgan. Chrome’da hech narsa yozmasangiz ham shunday ishlaydi.', set: { b: { cookie: 'session (SameSite=Lax)' } }, m: [{ f: 'evil', t: 'b', k: 'page', l: 'yashirin forma' }] },
        { t: 'Cookie qo‘shilmadi', d: 'Brauzer boshqa saytdan kelgan formaga (`POST`) bu cookie’ni **qo‘shmadi**. Server uchun so‘rovni kirmagan odam yuborgan.', mark: { api: 'ok' }, m: [{ f: 'b', t: 'api', k: 'req', l: 'POST, cookiesiz', i: 'Cookie yo‘q' }, { f: 'api', t: 'b', k: 'ok', l: '401', i: 'Autentifikatsiya kerak' }] },
        { t: 'Lekin GET bilan ehtiyot bo‘ling', d: 'Lekin siz boshqa saytdagi **havolani bossangiz** (`GET`), cookie qo‘shiladi — aks holda har safar qayta kirishingiz kerak bo‘lardi. Shuning uchun `GET` hech narsani o‘zgartirmasin: `GET /delete?id=1` degan manzil bo‘lsa, u baribir ishlab ketadi.', hl: ['b', 'api'] },
      ],
      end: { t: 'Lax — yaxshi standart', d: '`Lax` ko‘p hujumni to‘xtatadi. Pul va parol kabi amallarga `Strict` va serverdagi tekshiruv ham qo‘shiladi.' },
    },
    {
      id: 'origin', label: 'Origin tekshiruvi',
      steps: [
        { t: 'Cookie bor, lekin…', d: 'Ba’zan `SameSite=None` ga majbur bo‘linadi: masalan, sizning vidjetingiz boshqa saytda `iframe` ichida ishlaydi. Unda serverning o‘zi tekshiradi.', set: { b: { cookie: 'session (None)' } }, m: [{ f: 'evil', t: 'b', k: 'page', l: 'yashirin forma' }, { f: 'b', t: 'api', k: 'req', l: 'POST + cookie', i: 'Origin: https://evil.example, Sec-Fetch-Site: cross-site' }] },
        { t: 'Server manbani tekshiradi', d: 'Brauzer har so‘rovga qaysi saytdan ketganini yozadi: `Origin` va `Sec-Fetch-Site`. Sahifa ularni o‘zgartira olmaydi. Server ro‘yxatida bu sayt yo‘q — **403**.', mark: { api: 'ok' }, m: [{ f: 'api', t: 'b', k: 'ok', l: '403', i: 'Origin ruxsat etilmagan' }] },
      ],
      end: { t: 'Qoida bitta', d: 'Ma’lumotni o‘zgartiradigan har so‘rovda uch narsa bo‘lsin: `Origin` yoki `Sec-Fetch-Site` tekshirilsin, cookie `SameSite=Lax` yoki `Strict`, API faqat `application/json` qabul qilsin — oddiy forma uni yubora olmaydi.' },
    },
  ],
}
