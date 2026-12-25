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
  title: 'SSRF: server o‘zining ichki tarmog‘ini ochib berdi', nodes, kinds, intro: 'Tashkilotning ichki tarmog‘iga tashqaridan kirib bo‘lmaydi. Lekin serveringiz **ichkarida** turibdi. Agar u foydalanuvchi yozgan havolani ochsa, hujumchi ichki manzilni yozadi va server javobini unga olib keladi. Bu xato **SSRF** deyiladi.', watch: ['Ichki manzilga so‘rovni kim yubordi?', 'Tekshirilgan nom keyin boshqa joyni ko‘rsatishi mumkinmi?'],
  variants: [
    { id: 'no', label: 'Himoyasiz', bad: true, steps: [
      { t: 'Oddiy funksiya', d: '“Webhook’ni sinash” tugmasi bor: server yozilgan manzilni ochadi va javobini ko‘rsatadi.', m: [{ f: 'h', t: 's', k: 'x', l: 'http://169.254.169.254/…' }] },
      { t: 'Server ichkariga so‘rov yubordi', d: 'Hujumchi `169.254.169.254` deb yozdi. Bu manzil faqat **serverning o‘zidan** ochiladi: bulut unga vaqtinchalik kalitlarni beradi.', mark: { m: 'bad' }, m: [{ f: 's', t: 'm', k: 'x', l: 'GET /latest/meta-data' }, { f: 'm', t: 's', k: 'x', l: 'AccessKey, Secret' }] },
      { t: 'Kalitlar hujumchida', d: 'Javob “sinov natijasi” bo‘lib hujumchiga ko‘rindi. Endi u bulutdagi fayllarni o‘z kompyuteridan o‘qiydi. 2019-yilda Capital One banki shunday buzilgan.', mark: { s: 'bad' }, m: [{ f: 's', t: 'h', k: 'x', l: 'AccessKey, Secret' }] },
    ], end: { t: 'Foydalanuvchi bergan URL — kiritma', d: 'Webhook, “rasmni havoladan yuklash”, havola ko‘rinishi, PDF yasash — hammasida shu xavf bor.' } },
    { id: 'ok', label: 'Himoya bilan', steps: [
      { t: 'URL’ning o‘zi', d: 'Avval manzilning o‘zi tekshiriladi: faqat `https`. `file://` va `http://localhost` shu yerda to‘xtaydi.', m: [{ f: 'h', t: 's', k: 'q', l: 'https://hooks.uz/a' }, { f: 's', t: 'g', k: 'c', l: 'parse' }] },
      { t: 'Nom qayerga ko‘rsatyapti', d: 'Keyin nom qaysi IP’ga olib borishi tekshiriladi. Ichki manzil (`10.…`, `127.…`, `169.254.…`) bo‘lsa — rad.', m: [{ f: 'g', t: 'n', k: 'c', l: 'hooks.uz?' }, { f: 'n', t: 'g', k: 'c', l: '198.51.100.20' }] },
      { t: 'Aynan shu IP’ga ulanish', d: 'So‘rov **aynan tekshirilgan IP’ga** ketadi, nom qayta so‘ralmaydi. Boshqa manzilga yo‘naltirish o‘chirilgan, vaqt va hajm cheklangan.', mark: { g: 'ok' }, m: [{ f: 'g', t: 'w', k: 'ok', l: 'POST → 198.51.100.20' }] },
      { t: 'Ichki manzil bo‘lsa', d: 'Ichki manzil topildi va to‘xtatildi. Foydalanuvchiga faqat “manzilga yetib bo‘lmadi” deng, sababini aytmang.', m: [{ f: 'h', t: 's', k: 'x', l: 'https://ichki.evil.uz' }, { f: 's', t: 'g', k: 'c', l: 'parse' }, { f: 'g', t: 'n', k: 'c', l: 'ichki.evil.uz?' }, { f: 'n', t: 'g', k: 'c', l: '10.0.0.5' }, { f: 'g', t: 's', k: 'no', l: 'ichki IP' }] },
    ], end: { t: 'Eng ishonchlisi — tarmoq', d: 'Eng ishonchlisi: serverning tashqariga so‘rovlari alohida proksi orqali o‘tsin. Shunda kodda xato bo‘lsa ham ichkariga yo‘l yo‘q.' } },
    { id: 'reb', label: 'DNS rebinding', bad: true, steps: [
      { t: 'Birinchi so‘rovda — toza', d: 'Tekshiruv nomning IP’sini so‘radi — oddiy tashqi manzil. O‘tdi.', m: [{ f: 's', t: 'n', via: ['g'], k: 'c', l: 'evil.uz?' }, { f: 'n', t: 's', via: ['g'], k: 'ok', l: '198.51.100.20' }] },
      { t: 'Ikkinchisida — boshqa', d: 'Bir soniyadan keyin `fetch` nomni **yana** so‘radi. Hujumchi bu safar ichki manzilni berdi.', mark: { n: 'bad' }, m: [{ f: 's', t: 'n', k: 'q', l: 'evil.uz?' }, { f: 'n', t: 's', k: 'x', l: '169.254.169.254' }, { f: 's', t: 'm', k: 'x', l: 'GET /latest' }], ask: { q: 'Buni nima to‘xtatadi?', o: ['Nomni ikki marta tekshirish', 'Tekshirilgan IP’ning **o‘ziga** ulanish', 'HTTPS'], a: 1, w: 'Tekshirish va ishlatish orasida bo‘shliq qoldi. Bunday xato TOCTOU deyiladi: “tekshirgan payt” va “ishlatgan payt” har xil.' } },
    ], end: { t: 'Tekshirgan narsangizni ishlating', d: 'Nimani tekshirgan bo‘lsangiz, aynan shuni ishlating: `undici` ga tekshirilgan IP’ni qaytaradigan `lookup` funksiyasini bering.' } },
  ],
}
