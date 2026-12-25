// 127.0.0.1 va 0.0.0.0: konteyner ichidagi server nega ko‘rinmaydi
const nodes = {
  u: { label: 'Brauzer', sub: 'localhost:3000', icon: 'browser', x: 8, y: 50, mx: 20, my: 9, c: 'blue' },
  d: { label: 'Docker', sub: '-p 3000:3000', icon: 'box', x: 38, y: 50, mx: 74, my: 28, c: 'cyan' },
  e: { label: 'eth0', sub: '172.17.0.2', icon: 'router', x: 66, y: 20, mx: 24, my: 54, c: 'violet' },
  l: { label: 'lo', sub: '127.0.0.1', icon: 'loop', x: 66, y: 84, mx: 78, my: 62, c: 'gray' },
  s: { label: 'Server', sub: ':3000', icon: 'server', x: 93, y: 50, mx: 46, my: 92, c: 'teal' },
}
const kinds = { req: ['So‘rov', 'blue'], ok: ['Javob', 'green'], no: ['Rad', 'coral'] }
export default {
  title: '127.0.0.1 va 0.0.0.0', intro: 'Konteynerda ikkita “eshik” bor: `lo` — faqat o‘zi uchun, `eth0` — tashqariga. Server qaysi eshikda tinglayotganini o‘zi tanlaydi.', nodes, kinds,
  watch: ['`-p 3000:3000` so‘rovni qaysi eshikka olib boradi?', 'Server o‘sha eshikda kutyaptimi?'],
  variants: [
    { id: 'lo', label: "listen('127.0.0.1')", bad: true, steps: [
      { t: 'Server faqat lo’da', d: 'Ko‘p dev-serverlarning standart holati: tashqaridan hech kim kirolmasin. Noutbukda bu — to‘g‘ri tanlov.', set: { s: { tinglayapti: '127.0.0.1' } }, mark: { l: 'ok' }, m: [] },
      { t: 'So‘rov eth0’ga keldi', d: 'Docker port’ni konteynerning **tashqi** eshigiga ulaydi. U yerda hech kim kutmayapti.', m: [{ f: 'u', t: 'd', k: 'req', l: 'GET /' }, { f: 'd', t: 'e', k: 'req', l: '172.17.0.2:3000', mark: { e: 'bad' } }] },
      { t: 'ERR_CONNECTION_RESET', d: 'Log’da xato yo‘q, `docker ps` port’ni ko‘rsatadi, konteyner ichida `curl localhost:3000` ham ishlaydi. Shuning uchun bu xato ko‘p vaqt oladi.', m: [{ f: 'e', t: 'u', via: ['d'], k: 'no', l: 'reset' }] },
    ], end: { t: 'Hamma narsa “ishlayapti”, faqat ko‘rinmaydi', d: 'Alomati: ichkaridan ochiladi, tashqaridan yo‘q. Birinchi tekshiradigan narsa — `listen` dagi manzil.' } },
    { id: 'all', label: "listen('0.0.0.0')", steps: [
      { t: 'Hamma eshikda tinglash', d: '`0.0.0.0` — manzil emas, buyruq: “qaysi interfeysdan kelsa ham qabul qil”.', set: { s: { tinglayapti: '0.0.0.0' } }, mark: { l: 'ok', e: 'ok' }, m: [] },
      { t: 'So‘rov yetib bordi', d: 'Vite’da `--host`, Nest’da `app.listen(3000, \'0.0.0.0\')`, Nuxt’da `HOST=0.0.0.0`.', m: [{ f: 'u', t: 'd', k: 'req', l: 'GET /' }, { f: 'd', t: 'e', k: 'req', l: ':3000' }, { f: 'e', t: 's', k: 'req', l: 'GET /' }, { f: 's', t: 'u', via: ['e', 'd'], k: 'ok', l: '200' }], ask: { q: 'Compose’da API bazaga qanday manzil bilan ulanadi?', o: ['`localhost:5432`', '`db:5432`', '`0.0.0.0:5432`'], a: 1, w: 'Konteyner ichidagi `localhost` — konteynerning o‘zi. Boshqa xizmatga uning **nomi** bilan boriladi.' } },
    ], end: { t: 'Konteynerda 0.0.0.0, noutbukda 127.0.0.1', d: 'Konteyner o‘zi chegara: undan tashqariga faqat `-p` bilan ochganingiz chiqadi.' } },
  ],
}
