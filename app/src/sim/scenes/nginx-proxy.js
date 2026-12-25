// Reverse proxy: TLS, statik fayllar, load balancing, trust proxy
export default {
  title: 'Nginx: bitta eshik, ichkarida ko‘p xona',
  intro: 'Brauzer faqat **nginx** bilan gaplashadi. U so‘rovga qarab hal qiladi: rasm va skript kerak bo‘lsa, o‘zi beradi; `/api` bo‘lsa, ichkaridagi API’lardan biriga uzatadi. Shunday vositachi **reverse proxy** deyiladi. API internetga umuman ochilmagan.',
  facts: [['Tashqi port', '443 (HTTPS), 80 → 443'], ['Ichki tarmoq', 'Docker: `api:3000`'], ['API nusxalari', '2 ta (load balancing)']],
  watch: ['Shifrlash qayerda tugaydi?', 'API so‘rov kimdan kelganini qanday biladi?', 'API’lardan biri o‘chib qolsa, nima bo‘ladi?'],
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
        { t: 'HTTPS nginx’da tugaydi', d: '`https` shifrini nginx ochadi, sertifikat faqat unda. Ichkarida oddiy HTTP: API sertifikat haqida o‘ylamaydi.', m: [{ f: 'b', t: 'n', k: 'https', l: 'GET /', at: '0 ms' }, { f: 'n', t: 's', k: 'http', l: 'index.html' }, { f: 'n', t: 'b', k: 'res', l: 'HTML', at: '3 ms', i: 'Cache-Control: no-cache' }] },
        { t: 'Statik fayllar', d: 'Tayyor fayllarni (JS, CSS, rasm) nginx diskdan o‘zi beradi, Node.js umuman ishlamaydi. Bu juda tez.', m: [{ f: 'b', t: 'n', k: 'https', l: 'app.B7x2k.js' }, { f: 'n', t: 'b', k: 'res', l: 'immutable', i: 'Cache-Control: public, max-age=31536000, immutable' }] },
        { t: '/api — proksi', d: '`/api` so‘rovi ichkariga uzatildi. Nginx **kim so‘raganini** headerlarga yozib qo‘ydi. API’lar navbat bilan tanlanadi.', m: [{ f: 'b', t: 'n', k: 'https', l: 'GET /api/tasks' }, { f: 'n', t: 'a1', k: 'http', l: '+ X-Forwarded-For', p: [['GET /api/tasks HTTP/1.1', ''], ['Host: app.uz', 'Aks holda API `Host: api` ni ko‘radi'], ['X-Forwarded-For: 91.196.x.x', 'Haqiqiy foydalanuvchi IP’si'], ['X-Forwarded-Proto: https', 'Foydalanuvchi HTTPS’da — `Secure` cookie berish mumkin'], ['X-Request-Id: 7f3c…', 'Loglarni bog‘lash uchun']] }, { f: 'a1', t: 'n', k: 'res', l: '200' }, { f: 'n', t: 'b', k: 'res', l: '200' }] },
        { t: 'Keyingi so‘rov — ikkinchi nusxa', d: 'Keyingi so‘rov ikkinchi API’ga ketdi. Shuning uchun API o‘zida hech narsa saqlamasin: sessiya va fayllar bazada yoki Redis’da tursin, aks holda ikkinchisi ularni topolmaydi.', m: [{ f: 'b', t: 'n', k: 'https', l: 'GET /api/me' }, { f: 'n', t: 'a2', k: 'http', l: 'GET' }, { f: 'a2', t: 'b', via: ['n'], k: 'res', l: '200' }] },
      ],
      end: { t: 'Nginx — tashqi dunyo va ilova orasidagi devor', d: 'Shifrlash, fayllar, cheklovlar va taqsimlash bitta joyda. API esa faqat o‘z ishi bilan band.' },
    },
    {
      id: 'fail', label: 'Bir nusxa o‘ldi', bad: true,
      steps: [
        { t: 'API №1 yiqildi', d: 'Birinchi API yiqildi yoki yangilanyapti, javob bermayapti.', mark: { a1: 'bad' }, m: [{ f: 'b', t: 'n', k: 'https', l: 'GET /api/tasks' }, { f: 'n', t: 'a1', k: 'err', l: '✗ connection refused' }] },
        { t: 'Nginx ikkinchisiga o‘tadi', d: 'Nginx so‘rovni ikkinchisiga yubordi, odam sezmadi. Lekin yuborib bo‘lingan `POST` ni **qaytarmaydi**: buyurtma ikki marta yaralib qolishi mumkin.', m: [{ f: 'n', t: 'a2', k: 'http', l: 'GET (qayta)' }, { f: 'a2', t: 'b', via: ['n'], k: 'res', l: '200' }], ask: { q: 'Nega nginx yuborib bo‘lingan POST’ni takrorlamaydi?', o: ['POST sekinroq', 'POST idempotent emas — ikki marta bajarilishi mumkin'], a: 1, w: 'Birinchi API so‘rovni **bajarib**, faqat javob berishga ulgurmagan bo‘lishi mumkin.' } },
      ],
      end: { t: 'Healthcheck + ikki nusxa = uzilishsiz deploy', d: 'Yangi versiyani bittadan chiqaring: yangisi tayyor bo‘lgach, eskisini o‘chirasiz. Sayt to‘xtamaydi.' },
    },
    {
      id: 'trust', label: 'trust proxy yo‘q', bad: true,
      steps: [
        { t: 'API kimni ko‘radi?', d: 'API’da `trust proxy` sozlanmagan. Unga hamma so‘rov **nginx’dan** kelgandek ko‘rinadi, chunki aslida shunday.', m: [{ f: 'b', t: 'n', k: 'https', l: 'login' }, { f: 'n', t: 'a1', k: 'http', l: 'POST login', set: { a1: { 'req.ip': '172.18.0.5' } } }] },
        { t: 'Rate limit hammani blokladi', d: 'Bitta hujumchi parolni 10 marta xato terdi. API “shu manzil”ni blokladi, bu esa nginx’ning manzili. Natijada **hamma** kira olmay qoldi.', mark: { a1: 'bad' }, m: [{ f: 'a1', t: 'n', k: 'err', l: '429 hammaga' }, { f: 'n', t: 'b', k: 'err', l: '429' }] },
        { t: 'Tuzatish', d: '`trust proxy` ga nginx’ni ko‘rsating, shunda API haqiqiy manzilni headerdan o‘qiydi. Lekin `true` deb yozmang: hujumchi headerni o‘zi yozib, aldab o‘tadi.', mark: { a1: 'ok' }, m: [{ f: 'n', t: 'a1', k: 'http', l: 'XFF: 91.196.x.x', set: { a1: { 'req.ip': '91.196.x.x ✓' } } }] },
      ],
      end: { t: 'Kimga ishonish — aniq yozilsin', d: 'Nginx’da manzilni o‘zi yozib bersin (`$remote_addr`), API esa faqat o‘z nginx’iga ishonsin.' },
    },
  ],
}
