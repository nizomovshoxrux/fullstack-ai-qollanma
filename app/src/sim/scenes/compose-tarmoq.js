// Docker Compose: servislar, tarmoqlar va ishga tushish tartibi
const nodes = {
  b: { label: 'Brauzer', sub: '127.0.0.1:8080', icon: 'browser', x: 4, y: 50, mx: 22, my: 7, c: 'blue' },
  w: { label: 'web', sub: 'nginx :80', icon: 'shield', x: 25, y: 50, mx: 76, my: 20, c: 'green' },
  a: { label: 'api', sub: 'NestJS :3000', icon: 'server', x: 49, y: 22, mx: 24, my: 38, c: 'teal' },
  k: { label: 'worker', sub: 'BullMQ', icon: 'cog', x: 49, y: 84, mx: 78, my: 46, c: 'violet' },
  m: { label: 'migrate', sub: 'bir martalik', icon: 'steps', x: 74, y: 52, mx: 26, my: 66, c: 'gray' },
  d: { label: 'db', sub: 'postgres:18', icon: 'database', x: 95, y: 24, mx: 28, my: 92, c: 'amber' },
  r: { label: 'redis', sub: 'redis:8', icon: 'zap', x: 95, y: 86, mx: 78, my: 86, c: 'coral' },
}
const kinds = { h: ['healthy', 'green'], s: ['Ishga tushdi', 'blue'], q: ['So‘rov', 'teal'], no: ['Xavf', 'coral'] }
export default {
  title: 'Bitta buyruq bilan olti dasturni ishga tushirish', nodes, kinds, intro: 'Sayt, API, ishchi, baza, Redis — har biri alohida **konteyner**. `docker compose up -d` ularning hammasini bitta fayldagi tavsif bo‘yicha ishga tushiradi: qaysi biri birinchi, kim kimni ko‘radi va tashqaridan nima ochiq.', watch: ['API baza ochilishini kutadimi yoki **tayyor** bo‘lishinimi?', 'Brauzer bazaga to‘g‘ridan-to‘g‘ri yeta oladimi?'],
  variants: [
    { id: 'up', label: 'Ishga tushish', steps: [
      { t: 'Baza va Redis', d: 'Baza va Redis ochildi. Ochilgani hali **tayyor** degani emas: PostgreSQL birinchi marta 5–10 soniya tayyorlanadi. `healthcheck` undan “tayyormisan?” deb so‘rab turadi.', m: [{ f: 'd', t: 'd', k: 'h', l: 'pg_isready ✓', set: { d: { holat: 'healthy' } } }, { f: 'r', t: 'r', k: 'h', l: 'PING ✓', set: { r: { holat: 'healthy' } } }] },
      { t: 'migrate: bir marta ishlaydi', d: '`migrate` bazaning tayyor bo‘lishini kutdi, jadvallarni yangiladi va **chiqib ketdi**. U bir martalik, shunday bo‘lishi kerak.', m: [{ f: 'm', t: 'd', k: 's', l: 'prisma migrate deploy' }, { f: 'm', t: 'm', k: 'h', l: 'exit 0', set: { m: { holat: 'completed' } } }] },
      { t: 'api va worker', d: 'API va ishchi jadvallar **muvaffaqiyatli** yangilangandan keyin boshlanadi. Yangilash bo‘lmasa, ular umuman ishga tushmaydi.', m: [{ f: 'a', t: 'd', via: ['m'], k: 's', l: 'ulandi' }, { f: 'k', t: 'r', k: 's', l: 'navbatni tinglaydi' }, { f: 'a', t: 'a', k: 'h', l: '/healthz ✓', set: { a: { holat: 'healthy' } } }] },
      { t: 'Oxirida web', d: 'Eng oxirida sayt: u API tayyor bo‘lishini kutdi, shuning uchun odam xato sahifasini ko‘rmaydi.', m: [{ f: 'w', t: 'a', k: 's', l: 'proxy tayyor' }] },
    ], end: { t: 'depends_on yolg‘iz yetmaydi', d: '`depends_on` ning o‘zi faqat **ochilishini** kutadi. Tayyor bo‘lishini kutish uchun `condition` ham yozing.' } },
    { id: 'req', label: 'So‘rov yo‘li', steps: [
      { t: 'Bitta eshik', d: 'Tashqaridan faqat `web` ga kirsa bo‘ladi. Oddiy sahifalarni o‘zi beradi, `/api` ni ichkariga uzatadi.', m: [{ f: 'b', t: 'w', k: 'q', l: 'GET /api/tasks' }, { f: 'w', t: 'a', k: 'q', l: 'http://api:3000' }] },
      { t: 'Nomlar bilan', d: 'Konteynerlar bir-birini **nomi** bilan topadi: `db:5432`, `redis:6379`. Bu nomlarni Compose o‘zi tanitadi.', m: [{ f: 'a', t: 'd', via: ['m'], k: 'q', l: 'db:5432' }, { f: 'a', t: 'r', via: ['m'], k: 'q', l: 'redis:6379' }] },
    ], end: { t: 'Ikki tarmoq', d: 'Tarmoq ikkita: birida sayt va API, ikkinchisida API, ishchi va baza. Sayt konteyneri buzilsa ham, undan bazaga yo‘l yo‘q.' } },
    { id: 'bad', label: 'Baza ochiq qoldi', bad: true, steps: [
      { t: '“O‘zimga qulay bo‘lsin”', d: '“Bazani dasturda ko‘rish qulay bo‘lsin” deb `5432:5432` portini ochdingiz. Shu fayl serverga ham ketdi.', mark: { d: 'bad' }, m: [{ f: 'b', t: 'd', via: ['w', 'm'], k: 'no', l: ':5432 ochiq' }] },
      { t: 'Bir necha soat yetadi', d: 'Botlar butun internetni tinimsiz tekshiradi va ochiq bazani bir necha soatda topadi. Docker serverning himoya devorini (`ufw`) **chetlab o‘tadi**, unga ishonmang.', m: [{ f: 'b', t: 'd', via: ['w', 'm'], k: 'no', l: 'parol tanlash' }], ask: { q: 'O‘z kompyuteringizda baza portini qanday ochgan ma’qul?', o: ['`5432:5432`', '`127.0.0.1:5432:5432`', '`0.0.0.0:5432`'], a: 1, w: '`127.0.0.1` yozilsa, port faqat shu kompyuterning o‘zidan ko‘rinadi. Serverda esa umuman ochmang.' } },
    ], end: { t: 'Tashqariga — faqat proxy', d: '`docker compose ps` ni ko‘ring: `0.0.0.0:` bilan faqat 80 va 443 tursin.' } },
  ],
}
