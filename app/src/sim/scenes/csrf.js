// CSRF: begona sahifa foydalanuvchi nomidan so‘rov yuboradi
export default {
  title: 'CSRF: begona sayt sizning cookie’ngiz bilan pul o‘tkazadi',
  intro: 'Siz `app.uz` ga kirgansiz. Boshqa oynada `evil.example` sahifasini ochdingiz — u ko‘rinmas forma yubordi. Brauzer cookie’ni **domenga qarab** qo‘shadi, kim so‘raganiga qarab emas. Shuning uchun so‘rov siznikidek ko‘rinadi.',
  watch: ['Javobni hujumchi o‘qiy oladimi?', '`SameSite=Lax` GET va POST’ga bir xil ta’sir qiladimi?', 'Server so‘rovni kimdan kelganini qanday biladi?'],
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
        { t: 'Begona sahifa', d: '`evil.example` ochildi. Unda ko‘rinmas forma bor va u o‘zi yuboriladi — siz hech narsa bosmaysiz.', set: { b: { cookie: 'session (SameSite=None)' } }, m: [{ f: 'evil', t: 'b', k: 'page', l: 'yashirin forma', p: [['<form action="https://app.uz/transfer" method="post">', 'Nishon — sizning bankingiz'], ['  <input name="to" value="hujumchi">', ''], ['  <input name="amount" value="5000000">', ''], ['</form><script>document.forms[0].submit()</script>', 'Sahifa ochilishi bilan yuboriladi']] }] },
        { t: 'Brauzer cookie’ni qo‘shadi', d: 'So‘rov `app.uz` ga ketmoqda → `app.uz` cookie’si qo‘shiladi. Brauzer “bu sahifa boshqa sayt-ku” demaydi, chunki `SameSite=None`.', m: [{ f: 'b', t: 'api', k: 'req', l: 'POST /transfer', i: 'Cookie: session=… · Origin: https://evil.example', p: [['POST /transfer', ''], ['Origin: https://evil.example', 'Belgi bor — lekin server tekshirmayapti'], ['Cookie: session=…', '**Sizning** sessiyangiz']] }] },
        { t: 'Pul ketdi', d: 'Server sessiyani tekshirdi — to‘g‘ri, siz. Pul o‘tkazildi. CORS bu yerda **yordam bermadi**: hujumchi javobni o‘qiy olmaydi, lekin unga javob kerak ham emas.', mark: { api: 'bad' }, m: [{ f: 'api', t: 'b', k: 'bad', l: 'o‘tkazildi', set: { api: { balans: '−5 000 000' } } }] },
      ],
      end: { t: 'Server “kim” ni bildi, lekin “qaysi sahifadan” ni emas', d: 'Himoya: `SameSite` cookie, `Origin`/`Sec-Fetch-Site` tekshiruvi yoki CSRF token. Eng yaxshisi — bir nechtasi birga.' },
    },
    {
      id: 'lax', label: 'SameSite=Lax',
      steps: [
        { t: 'O‘sha forma', d: 'Endi sessiya cookie’si `SameSite=Lax` bilan berilgan (Chrome’da buni ko‘rsatmasangiz ham standart shu).', set: { b: { cookie: 'session (SameSite=Lax)' } }, m: [{ f: 'evil', t: 'b', k: 'page', l: 'yashirin forma' }] },
        { t: 'Cookie qo‘shilmadi', d: 'Brauzer boshqa saytdan kelgan `POST` ga `Lax` cookie’ni **qo‘shmaydi**. Server uchun bu — kirmagan odam.', mark: { api: 'ok' }, m: [{ f: 'b', t: 'api', k: 'req', l: 'POST, cookiesiz', i: 'Cookie yo‘q' }, { f: 'api', t: 'b', k: 'ok', l: '401', i: 'Autentifikatsiya kerak' }] },
        { t: 'Lekin GET bilan ehtiyot bo‘ling', d: '`Lax` foydalanuvchi **havolani bosganda** (yuqori darajadagi GET) cookie’ni yuboradi — aks holda boshqa saytdan kelganda har safar qayta kirish kerak bo‘lardi. Demak **GET hech qachon holatni o‘zgartirmasin**: `GET /logout` yoki `GET /delete?id=1` — teshik.', hl: ['b', 'api'] },
      ],
      end: { t: 'Lax — yaxshi standart', d: 'Ko‘p CSRF hujumlarni to‘xtatadi. Pul, parol kabi muhim amallar uchun `Strict` va server tekshiruvi ham qo‘shiladi.' },
    },
    {
      id: 'origin', label: 'Origin tekshiruvi',
      steps: [
        { t: 'Cookie bor, lekin…', d: '`None` cookie kerak bo‘lgan holat: masalan, boshqa domendagi iframe’da ishlaydigan vidjet. Endi server o‘zi tekshiradi.', set: { b: { cookie: 'session (None)' } }, m: [{ f: 'evil', t: 'b', k: 'page', l: 'yashirin forma' }, { f: 'b', t: 'api', k: 'req', l: 'POST + cookie', i: 'Origin: https://evil.example, Sec-Fetch-Site: cross-site' }] },
        { t: 'Server manbani tekshiradi', d: '`Sec-Fetch-Site: cross-site` va `Origin` ro‘yxatda yo‘q → **403**. Bu headerlarni brauzer qo‘yadi, sahifa ularni o‘zgartira olmaydi.', mark: { api: 'ok' }, m: [{ f: 'api', t: 'b', k: 'ok', l: '403', i: 'Origin ruxsat etilmagan' }] },
      ],
      end: { t: 'Qoida bitta', d: 'Holatni o‘zgartiradigan har so‘rovda: `Origin` yoki `Sec-Fetch-Site` ni tekshiring, cookie `SameSite=Lax/Strict` bo‘lsin, API `Content-Type: application/json` ni talab qilsin (forma uni yubora olmaydi).' },
    },
  ],
}
