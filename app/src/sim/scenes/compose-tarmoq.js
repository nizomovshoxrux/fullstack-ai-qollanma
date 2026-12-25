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
  title: 'Bitta buyruq — olti konteyner', nodes, kinds, intro: '`docker compose up -d`. Kim kimdan keyin ko‘tariladi, kim kimni ko‘radi va tashqaridan nima ochiq — hammasi bitta faylda yozilgan.', watch: ['API bazani kutadimi yoki baza **tayyor** bo‘lishini?', 'Brauzer bazaga yeta oladimi?'],
  variants: [
    { id: 'up', label: 'Ishga tushish', steps: [
      { t: 'Baza va Redis', d: 'Konteyner ochildi — hali **tayyor** degani emas. PostgreSQL birinchi marta 5–10 soniya papkasini tayyorlaydi. `healthcheck` uni so‘rab turadi.', m: [{ f: 'd', t: 'd', k: 'h', l: 'pg_isready ✓', set: { d: { holat: 'healthy' } } }, { f: 'r', t: 'r', k: 'h', l: 'PING ✓', set: { r: { holat: 'healthy' } } }] },
      { t: 'migrate: bir marta ishlaydi', d: '`service_healthy` ni kutdi, jadvallarni yangiladi va **chiqib ketdi**. Bu — uning normal holati.', m: [{ f: 'm', t: 'd', k: 's', l: 'prisma migrate deploy' }, { f: 'm', t: 'm', k: 'h', l: 'exit 0', set: { m: { holat: 'completed' } } }] },
      { t: 'api va worker', d: '`service_completed_successfully`: migratsiya **muvaffaqiyatli** tugasagina. Yiqilsa — API umuman ko‘tarilmaydi, buzuq baza bilan ishlamaydi.', m: [{ f: 'a', t: 'd', via: ['m'], k: 's', l: 'ulandi' }, { f: 'k', t: 'r', k: 's', l: 'navbatni tinglaydi' }, { f: 'a', t: 'a', k: 'h', l: '/healthz ✓', set: { a: { holat: 'healthy' } } }] },
      { t: 'Oxirida web', d: 'Nginx API sog‘lom bo‘lgandan keyin. Foydalanuvchi 502 ni ko‘rmaydi.', m: [{ f: 'w', t: 'a', k: 's', l: 'proxy tayyor' }] },
    ], end: { t: 'depends_on yolg‘iz yetmaydi', d: 'Shartsiz `depends_on` faqat **konteyner ochilishini** kutadi. `condition` yozing.' } },
    { id: 'req', label: 'So‘rov yo‘li', steps: [
      { t: 'Bitta eshik', d: 'Tashqariga faqat `web` ochiq. `/` — statik fayllar, `/api` — ichkariga.', m: [{ f: 'b', t: 'w', k: 'q', l: 'GET /api/tasks' }, { f: 'w', t: 'a', k: 'q', l: 'http://api:3000' }] },
      { t: 'Nomlar bilan', d: 'Konteynerlar bir-birini **xizmat nomi** bilan topadi: `db:5432`, `redis:6379`. Compose ichki DNS yaratadi.', m: [{ f: 'a', t: 'd', via: ['m'], k: 'q', l: 'db:5432' }, { f: 'a', t: 'r', via: ['m'], k: 'q', l: 'redis:6379' }] },
    ], end: { t: 'Ikki tarmoq', d: '`frontend` — web va api, `backend` (`internal: true`) — api, worker, baza. Web konteyneri buzilsa ham bazaga to‘g‘ridan-to‘g‘ri yo‘l yo‘q.' } },
    { id: 'bad', label: 'Baza ochiq qoldi', bad: true, steps: [
      { t: '“O‘zimga qulay bo‘lsin”', d: '`ports: ["5432:5432"]` — bazani dasturdan ko‘rish uchun. Serverga ham shu fayl ketdi.', mark: { d: 'bad' }, m: [{ f: 'b', t: 'd', via: ['w', 'm'], k: 'no', l: ':5432 ochiq' }] },
      { t: 'Bir necha soat yetadi', d: 'Botlar butun internetni tinimsiz tekshiradi. Docker `ufw` qoidalarini **chetlab o‘tadi** — “firewall bor-ku” yordam bermaydi.', m: [{ f: 'b', t: 'd', via: ['w', 'm'], k: 'no', l: 'parol tanlash' }], ask: { q: 'O‘z kompyuteringizda baza portini qanday ochgan ma’qul?', o: ['`5432:5432`', '`127.0.0.1:5432:5432`', '`0.0.0.0:5432`'], a: 1, w: 'Faqat shu kompyuterning o‘zidan ko‘rinadi. Serverda esa umuman ochmang: SSH tunnel.' } },
    ], end: { t: 'Tashqariga — faqat proxy', d: '`docker compose ps` ning PORTS ustuniga qarang: `0.0.0.0:` bilan faqat 80 va 443 tursin.' } },
  ],
}
