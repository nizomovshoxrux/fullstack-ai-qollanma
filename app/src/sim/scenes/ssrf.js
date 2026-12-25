// SSRF: server foydalanuvchi bergan URL’ga so‘rov yuboradi
const nodes = {
  h: { label: 'Hujumchi', sub: 'webhook URL beradi', icon: 'bug', x: 6, y: 50, mx: 20, my: 9, c: 'coral' },
  s: { label: 'TaskFlow API', sub: 'fetch(url)', icon: 'server', x: 36, y: 50, mx: 74, my: 28, c: 'teal' },
  g: { label: 'Tekshiruv', sub: 'safeFetch()', icon: 'shield', x: 60, y: 14, mx: 24, my: 48, c: 'green' },
  n: { label: 'DNS', sub: 'nom → IP', icon: 'search', x: 92, y: 14, mx: 78, my: 58, c: 'violet' },
  m: { label: 'Bulut metadata', sub: '169.254.169.254', icon: 'key', x: 78, y: 88, mx: 26, my: 88, c: 'amber' },
  w: { label: 'Haqiqiy webhook', sub: 'hooks.uz', icon: 'globe', x: 96, y: 58, mx: 76, my: 90, c: 'blue' },
}
const kinds = { q: ['So‘rov', 'blue'], x: ['Hujum', 'coral'], c: ['Tekshiruv', 'violet'], ok: ['Ruxsat', 'green'], no: ['To‘xtatildi', 'amber'] }
export default {
  title: 'SSRF: server o‘z ichki tarmog‘iga hujum qiladi', nodes, kinds, intro: 'Hujumchi ichki tarmoqqa **o‘zi** kira olmaydi. Server esa ichkarida turibdi. Demak, serverdan so‘rab yuborishini iltimos qiladi — “webhook manzili” deb.', watch: ['So‘rovni kim yubordi?', 'Nom tekshirilgandan keyin o‘zgarishi mumkinmi?'],
  variants: [
    { id: 'no', label: 'Himoyasiz', bad: true, steps: [
      { t: 'Oddiy funksiya', d: '“Webhook’ni sinab ko‘rish” tugmasi: kiritilgan manzilga `fetch` qiladi va javobini ko‘rsatadi.', m: [{ f: 'h', t: 's', k: 'x', l: 'http://169.254.169.254/…' }] },
      { t: 'Server ichkariga so‘rov yubordi', d: 'Bu manzil faqat **serverning o‘zidan** ochiladi: bulut unga vaqtinchalik kalitlarni beradi.', mark: { m: 'bad' }, m: [{ f: 's', t: 'm', k: 'x', l: 'GET /latest/meta-data' }, { f: 'm', t: 's', k: 'x', l: 'AccessKey, Secret' }] },
      { t: 'Kalitlar hujumchida', d: 'Javob “sinov natijasi” bo‘lib qaytdi. Endi u bulutdagi fayllar omborini o‘z kompyuteridan o‘qiydi. 2019-yildagi Capital One sizishi shunday boshlangan.', mark: { s: 'bad' }, m: [{ f: 's', t: 'h', k: 'x', l: 'AccessKey, Secret' }] },
    ], end: { t: 'Foydalanuvchi bergan URL — kiritma', d: 'Webhook, “rasmni havoladan yukla”, havola ko‘rinishi, PDF generator — hammasi shu xavfga ega.' } },
    { id: 'ok', label: 'Himoya bilan', steps: [
      { t: 'URL’ning o‘zi', d: 'Faqat `https:`, port 443, login-parolsiz. `file://` va `http://localhost` shu yerdayoq tushib qoldi.', m: [{ f: 'h', t: 's', k: 'q', l: 'https://hooks.uz/a' }, { f: 's', t: 'g', k: 'c', l: 'parse' }] },
      { t: 'Nom qayerga ko‘rsatyapti', d: 'DNS’dan **hamma** IP olinadi. Birortasi `10/8`, `127/8`, `169.254/16` kabi ichki diapazonda bo‘lsa — rad.', m: [{ f: 'g', t: 'n', k: 'c', l: 'hooks.uz?' }, { f: 'n', t: 'g', k: 'c', l: '198.51.100.20' }] },
      { t: 'Aynan shu IP’ga ulanish', d: 'Qayta DNS so‘ramasdan. Redirect o‘chirilgan, timeout 5 s, hajm 5 MB.', mark: { g: 'ok' }, m: [{ f: 'g', t: 'w', k: 'ok', l: 'POST → 198.51.100.20' }] },
      { t: 'Ichki manzil bo‘lsa', d: 'Tekshiruv to‘xtatdi. Foydalanuvchiga umumiy xabar: “manzilga yetib bo‘lmadi” — sababini aytmang.', m: [{ f: 'h', t: 's', k: 'x', l: 'https://ichki.evil.uz' }, { f: 's', t: 'g', k: 'c', l: 'parse' }, { f: 'g', t: 'n', k: 'c', l: 'ichki.evil.uz?' }, { f: 'n', t: 'g', k: 'c', l: '10.0.0.5' }, { f: 'g', t: 's', k: 'no', l: 'ichki IP' }] },
    ], end: { t: 'Eng ishonchlisi — tarmoq', d: 'Chiquvchi so‘rovlarni alohida egress proxy orqali o‘tkazing: kodda xato bo‘lsa ham ichkariga yo‘l yo‘q.' } },
    { id: 'reb', label: 'DNS rebinding', bad: true, steps: [
      { t: 'Birinchi so‘rovda — toza', d: 'Tekshiruv nomni so‘radi: `198.51.100.20`, tashqi manzil. O‘tdi.', m: [{ f: 's', t: 'n', via: ['g'], k: 'c', l: 'evil.uz?' }, { f: 'n', t: 's', via: ['g'], k: 'ok', l: '198.51.100.20' }] },
      { t: 'Ikkinchisida — boshqa', d: 'Hujumchining DNS serveri TTL 0 beradi. `fetch` nomni **qayta** so‘radi va endi `169.254.169.254` oldi.', mark: { n: 'bad' }, m: [{ f: 's', t: 'n', k: 'q', l: 'evil.uz?' }, { f: 'n', t: 's', k: 'x', l: '169.254.169.254' }, { f: 's', t: 'm', k: 'x', l: 'GET /latest' }], ask: { q: 'Buni nima to‘xtatadi?', o: ['Nomni ikki marta tekshirish', 'Tekshirilgan IP’ning **o‘ziga** ulanish', 'HTTPS'], a: 1, w: 'Tekshirish va ishlatish orasida bo‘shliq qolmasin. Bu xato turi nomi — TOCTOU.' } },
    ], end: { t: 'Tekshirgan narsangizni ishlating', d: '`undici` da `lookup` funksiyasini o‘zingiz bering: u tekshirilgan IP’ni qaytaradi.' } },
  ],
}
