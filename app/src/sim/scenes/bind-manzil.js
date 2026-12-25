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
  title: 'Server ishlayapti, lekin ochilmaydi: 127.0.0.1 va 0.0.0.0', intro: '**Konteyner** — dastur alohida ajratilgan muhitda ishlaydigan “quti”. Uning ikki tarmoq eshigi bor: `lo` — faqat o‘zining ichidagi dasturlar uchun, `eth0` — tashqaridan keladiganlar uchun.\n**Server ishga tushganda** qaysi eshikda so‘rov kutishini tanlaydi: `listen` ga beriladigan manzil aynan shu.', nodes, kinds,
  watch: ['`-p 3000:3000` tashqaridan kelgan so‘rovni qaysi eshikka olib boradi?', 'Server aynan o‘sha eshikda kutyaptimi?'],
  variants: [
    { id: 'lo', label: "listen('127.0.0.1')", bad: true, steps: [
      { t: 'Server faqat lo’da', d: 'Server `127.0.0.1` da kutyapti, ya’ni faqat `lo` eshigida. Uni faqat konteynerning o‘zi ichidan ochish mumkin.\n**Nega shunday sozlanadi:** noutbukda bu xavfsiz tanlov — tarmoqdagi boshqa odam sizning sinov saytingizga kira olmaydi.', set: { s: { tinglayapti: '127.0.0.1' } }, mark: { l: 'ok' }, m: [] },
      { t: 'So‘rov eth0’ga keldi', d: 'Brauzerdan so‘rov keldi. Docker uni konteynerning **tashqi** eshigi — `eth0` ga olib keldi. U yerda server yo‘q.', m: [{ f: 'u', t: 'd', k: 'req', l: 'GET /' }, { f: 'd', t: 'e', k: 'req', l: '172.17.0.2:3000', mark: { e: 'bad' } }] },
      { t: 'ERR_CONNECTION_RESET', d: 'Brauzerda `ERR_CONNECTION_RESET` xatosi. Logda xato yo‘q, `docker ps` portni ochiq deb ko‘rsatadi, konteyner ichida `curl localhost:3000` ham ishlaydi. Shuning uchun sababini topish ko‘p vaqt oladi.', m: [{ f: 'e', t: 'u', via: ['d'], k: 'no', l: 'reset' }] },
    ], end: { t: 'Belgisi: ichkaridan ochiladi, tashqaridan yo‘q', d: 'Shu holatni ko‘rsangiz, birinchi navbatda server qaysi manzilda kutayotganini tekshiring: `listen` ga berilgan qiymat yoki `ss -tlnp`.' } },
    { id: 'all', label: "listen('0.0.0.0')", steps: [
      { t: 'Hamma eshikda tinglash', d: '`0.0.0.0` haqiqiy manzil emas. U “qaysi eshikdan kelsa ham qabul qil” degan ko‘rsatma.', set: { s: { tinglayapti: '0.0.0.0' } }, mark: { l: 'ok', e: 'ok' }, m: [] },
      { t: 'So‘rov yetib bordi', d: 'Endi `eth0` dan kelgan so‘rov serverga yetib bordi.\n**Qanday yoziladi:** Vite’da `--host`, Nest’da `app.listen(3000, \'0.0.0.0\')`, Nuxt’da `HOST=0.0.0.0`.', m: [{ f: 'u', t: 'd', k: 'req', l: 'GET /' }, { f: 'd', t: 'e', k: 'req', l: ':3000' }, { f: 'e', t: 's', k: 'req', l: 'GET /' }, { f: 's', t: 'u', via: ['e', 'd'], k: 'ok', l: '200' }], ask: { q: 'Compose’da API konteyneri baza konteyneriga qaysi manzil bilan ulanadi?', o: ['`localhost:5432`', '`db:5432`', '`0.0.0.0:5432`'], a: 1, w: 'Konteyner ichida `localhost` — o‘sha konteynerning o‘zi, u yerda baza yo‘q. Boshqa konteynerga uning **nomi** bilan murojaat qilinadi: `db`.' } },
    ], end: { t: 'Konteynerda 0.0.0.0, noutbukda 127.0.0.1', d: 'Konteynerda `0.0.0.0` xavfsiz: tashqariga faqat siz `-p` bilan ochgan portlar chiqadi. Noutbukda esa `127.0.0.1` ni qoldiring.' } },
  ],
}
