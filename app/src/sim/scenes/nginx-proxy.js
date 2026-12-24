// Reverse proxy: TLS, statik fayllar, load balancing, trust proxy
export default {
  title: 'Nginx: bitta eshik, ichkarida ko‘p xona',
  intro: 'Brauzer faqat **nginx** bilan gaplashadi: 443-port, HTTPS. Nginx esa so‘rovga qarab hal qiladi: statik faylni o‘zi beradi, `/api` ni esa ichki tarmoqdagi API nusxalaridan biriga uzatadi. API internetga umuman ochilmagan.',
  facts: [['Tashqi port', '443 (HTTPS), 80 → 443'], ['Ichki tarmoq', 'Docker: `api:3000`'], ['API nusxalari', '2 ta (load balancing)']],
  watch: ['TLS qayerda tugaydi?', 'API foydalanuvchi IP’sini qanday biladi?', 'Bitta API nusxasi o‘lsa nima bo‘ladi?'],
  nodes: {
    b: { label: 'Brauzer', sub: '91.196.x.x', icon: 'browser', x: 10, y: 46, mx: 16, my: 42, c: 'blue' },
    n: { label: 'Nginx', sub: ':443', icon: 'shield', x: 44, y: 46, mx: 52, my: 42, c: 'teal' },
    s: { label: 'Statik fayllar', sub: 'dist/', icon: 'file', x: 44, y: 86, mx: 28, my: 82, c: 'gray' },
    a1: { label: 'API №1', sub: 'api:3000', icon: 'server', x: 86, y: 22, mx: 84, my: 16, c: 'amber' },
    a2: { label: 'API №2', sub: 'api:3000', icon: 'server', x: 86, y: 72, mx: 82, my: 70, c: 'amber' },
  },
  kinds: { https: ['HTTPS', 'violet'], http: ['Ichki HTTP', 'amber'], res: ['Javob', 'green'], err: ['Muammo', 'coral'] },
  variants: [
    {
      id: 'ok', label: 'Odatdagi',
      steps: [
        { t: 'HTTPS nginx’da tugaydi', d: 'Sertifikat faqat nginx’da. Ichki tarmoqda oddiy HTTP — API sertifikat haqida bilmaydi. Yangilash (Let’s Encrypt) bitta joyda.', m: [{ f: 'b', t: 'n', k: 'https', l: 'GET /', at: '0 ms' }, { f: 'n', t: 's', k: 'http', l: 'index.html' }, { f: 'n', t: 'b', k: 'res', l: 'HTML', at: '3 ms', i: 'Cache-Control: no-cache' }] },
        { t: 'Statik fayllar', d: 'JS va CSS diskdan — Node umuman ishlamaydi. Nginx soniyada o‘n minglab faylni bera oladi.', m: [{ f: 'b', t: 'n', k: 'https', l: 'app.B7x2k.js' }, { f: 'n', t: 'b', k: 'res', l: 'immutable', i: 'Cache-Control: public, max-age=31536000, immutable' }] },
        { t: '/api — proksi', d: 'Nginx so‘rovni API’ga uzatadi va **kim so‘raganini** headerlarga yozadi. Nusxalar navbat bilan tanlanadi (round robin).', m: [{ f: 'b', t: 'n', k: 'https', l: 'GET /api/tasks' }, { f: 'n', t: 'a1', k: 'http', l: '+ X-Forwarded-For', p: [['GET /api/tasks HTTP/1.1', ''], ['Host: app.uz', 'Aks holda API `Host: api` ni ko‘radi'], ['X-Forwarded-For: 91.196.x.x', 'Haqiqiy foydalanuvchi IP’si'], ['X-Forwarded-Proto: https', 'Foydalanuvchi HTTPS’da — `Secure` cookie berish mumkin'], ['X-Request-Id: 7f3c…', 'Loglarni bog‘lash uchun']] }, { f: 'a1', t: 'n', k: 'res', l: '200' }, { f: 'n', t: 'b', k: 'res', l: '200' }] },
        { t: 'Keyingi so‘rov — ikkinchi nusxa', d: 'Yuklama taqsimlanadi. Shuning uchun API **holatsiz** bo‘lishi kerak: sessiya, fayl, kesh — nusxada emas, bazada/Redis’da.', m: [{ f: 'b', t: 'n', k: 'https', l: 'GET /api/me' }, { f: 'n', t: 'a2', k: 'http', l: 'GET' }, { f: 'a2', t: 'b', via: ['n'], k: 'res', l: '200' }] },
      ],
      end: { t: 'Nginx — tashqi dunyo va ilova orasidagi devor', d: 'TLS, siqish, statik fayllar, limitlar va marshrutlash bitta joyda. API esa faqat biznes mantiq bilan shug‘ullanadi.' },
    },
    {
      id: 'fail', label: 'Bir nusxa o‘ldi', bad: true,
      steps: [
        { t: 'API №1 yiqildi', d: 'Deploy yoki xato — konteyner javob bermayapti.', mark: { a1: 'bad' }, m: [{ f: 'b', t: 'n', k: 'https', l: 'GET /api/tasks' }, { f: 'n', t: 'a1', k: 'err', l: '✗ connection refused' }] },
        { t: 'Nginx ikkinchisiga o‘tadi', d: '`proxy_next_upstream`: xato bo‘lsa boshqa nusxaga. Foydalanuvchi sezmadi, faqat biroz kechikdi. Lekin yuborib bo‘lingan `POST` **qayta yuborilmaydi** — aks holda buyurtma ikki marta yaralishi mumkin.', m: [{ f: 'n', t: 'a2', k: 'http', l: 'GET (qayta)' }, { f: 'a2', t: 'b', via: ['n'], k: 'res', l: '200' }], ask: { q: 'Nega nginx yuborib bo‘lingan POST’ni takrorlamaydi?', o: ['POST sekinroq', 'POST idempotent emas — ikki marta bajarilishi mumkin'], a: 1, w: '№1 so‘rovni **bajarib**, javob berishga ulgurmagan bo‘lishi mumkin. Idempotentlik simulyatsiyasini eslang.' } },
      ],
      end: { t: 'Healthcheck + ikki nusxa = uzilishsiz deploy', d: 'Bittadan yangilang: yangisi sog‘lom bo‘lgach eskisini o‘chiring. Nginx o‘lik nusxani vaqtincha chetlab turadi.' },
    },
    {
      id: 'trust', label: 'trust proxy yo‘q', bad: true,
      steps: [
        { t: 'API kimni ko‘radi?', d: 'Express’da `app.set(\'trust proxy\', …)` qo‘yilmagan. API uchun hamma so‘rovlar **nginx IP’sidan** keladi.', m: [{ f: 'b', t: 'n', k: 'https', l: 'login' }, { f: 'n', t: 'a1', k: 'http', l: 'POST login', set: { a1: { 'req.ip': '172.18.0.5' } } }] },
        { t: 'Rate limit hammani blokladi', d: 'Bitta hujumchi login’ni 10 marta xato terdi. Rate limit `req.ip` bo‘yicha — natijada **hamma foydalanuvchilar** 429 oldi.', mark: { a1: 'bad' }, m: [{ f: 'a1', t: 'n', k: 'err', l: '429 hammaga' }, { f: 'n', t: 'b', k: 'err', l: '429' }] },
        { t: 'Tuzatish', d: '`trust proxy` ga nginx tarmog‘ini ko‘rsating (`loopback`, `uniquelocal`). Endi `req.ip` — haqiqiy IP. Lekin `true` qo‘ymang: unda hujumchi `X-Forwarded-For` ni soxtalashtirib, limitni aylanib o‘tadi.', mark: { a1: 'ok' }, m: [{ f: 'n', t: 'a1', k: 'http', l: 'XFF: 91.196.x.x', set: { a1: { 'req.ip': '91.196.x.x ✓' } } }] },
      ],
      end: { t: 'Kimga ishonish — aniq yozilsin', d: 'Nginx’da `X-Forwarded-For $remote_addr` bilan **almashtiring** (qo‘shmang), API’da esa faqat o‘z proksingizga ishoning.' },
    },
  ],
}
