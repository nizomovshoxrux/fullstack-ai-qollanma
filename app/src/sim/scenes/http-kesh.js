// HTTP kesh: max-age, immutable, ETag va 304
const nodes = {
  b: { label: 'Sahifa', sub: 'brauzer', icon: 'browser', x: 6, y: 50, mx: 22, my: 9, c: 'blue' },
  k: { label: 'Brauzer keshi', sub: 'disk', icon: 'zap', x: 35, y: 50, mx: 74, my: 30, c: 'amber' },
  c: { label: 'CDN', sub: 'eng yaqin shahar', icon: 'cloud', x: 64, y: 50, mx: 26, my: 58, c: 'violet' },
  s: { label: 'Server', sub: 'app.uz', icon: 'server', x: 93, y: 50, mx: 74, my: 88, c: 'teal' },
}
const kinds = { q: ['So‘rov', 'blue'], ok: ['Javob', 'green'], n: ['304', 'cyan'], no: ['Eski nusxa', 'coral'] }
export default {
  title: 'HTTP kesh: qaysi so‘rov umuman ketmaydi', nodes, kinds, intro: 'Kesh ikki savolga javob beradi: nusxa **hali yaroqlimi** (`max-age`) va yaroqsiz bo‘lsa, **o‘zgarganmi** (`ETag`).', watch: ['Ikkinchi so‘rov qayerdan qaytdi?', '304 javobida fayl bormi?'],
  variants: [
    { id: 'hash', label: 'Hash’li fayl', steps: [
      { t: 'Birinchi kirish', d: '`app.3f9a.js` nomida mazmunining xeshi bor. Javobda: “bir yil saqla, umuman so‘rama”.', m: [{ f: 'b', t: 'c', via: ['k'], k: 'q', l: 'GET app.3f9a.js', at: '0 ms' }, { f: 'c', t: 's', k: 'q', l: 'keshda yo‘q', at: '20 ms' }, { f: 's', t: 'b', via: ['c', 'k'], k: 'ok', l: '200 · 180 KB', at: '140 ms', sz: '180 KB', p: [['HTTP/1.1 200 OK', ''], ['Cache-Control', '`max-age=31536000, immutable`'], ['ETag', '"3f9a"']], set: { k: { 'app.3f9a': '1 yil' }, c: { 'app.3f9a': '1 yil' } } }] },
      { t: 'Ikkinchi kirish: tarmoq yo‘q', d: 'Muddat o‘tmagan — brauzer so‘rovni **yubormadi ham**. DevTools’da “(disk cache)”, 0–5 ms.', mark: { k: 'ok' }, m: [{ f: 'b', t: 'k', k: 'q', l: 'GET app.3f9a.js', at: '0 ms' }, { f: 'k', t: 'b', k: 'ok', l: 'diskdan', at: '3 ms', sz: '0 KB' }] },
      { t: 'Yangi versiya chiqdi', d: 'Kod o‘zgardi → nomi ham o‘zgardi: `app.b71c.js`. Bu brauzer uchun butunlay **boshqa fayl**, eskisi xalaqit bermaydi.', m: [{ f: 'b', t: 's', via: ['k', 'c'], k: 'q', l: 'GET app.b71c.js', at: '0 ms' }, { f: 's', t: 'b', via: ['c', 'k'], k: 'ok', l: '200 · 182 KB', at: '130 ms', sz: '182 KB', set: { k: { 'app.b71c': '1 yil' } } }] },
    ], end: { t: 'Nomi o‘zgaradigan fayl — abadiy kesh', d: 'Vite build shunday nomlar beradi. Shuning uchun `/assets/*` ga `immutable` qo‘yish xavfsiz.' } },
    { id: 'html', label: 'HTML: ETag va 304', steps: [
      { t: 'HTML nomi o‘zgarmaydi', d: '`/tasks` manzili doim bir xil. Unga bir yillik kesh qo‘yib bo‘lmaydi — `no-cache`: “saqla, lekin **har safar so‘ra**”.', m: [{ f: 'b', t: 's', via: ['k', 'c'], k: 'q', l: 'GET /tasks', at: '0 ms' }, { f: 's', t: 'b', via: ['c', 'k'], k: 'ok', l: '200 · 24 KB', at: '120 ms', sz: '24 KB', p: [['Cache-Control', '`no-cache`'], ['ETag', '"a1"']], set: { k: { '/tasks': 'ETag a1' } } }] },
      { t: 'O‘zgarmagan: 304', d: 'Brauzer “menda **a1** bor” deydi. Server “o‘sha” deb javob beradi — tanasiz, atigi bir necha yuz bayt.', mark: { k: 'ok' }, m: [{ f: 'b', t: 's', via: ['k', 'c'], k: 'q', l: 'If-None-Match: "a1"', at: '0 ms' }, { f: 's', t: 'b', via: ['c', 'k'], k: 'n', l: '304 Not Modified', at: '60 ms', sz: '0.2 KB' }], ask: { q: '`no-cache` va `no-store` farqi nima?', o: ['Farqi yo‘q', '`no-cache` saqlaydi, lekin tekshiradi; `no-store` umuman saqlamaydi', '`no-store` faqat CDN uchun'], a: 1, w: 'Shaxsiy va maxfiy javoblar uchun — `no-store`. Oddiy HTML uchun `no-cache` yetadi va 304 tufayli tejaydi.' } },
      { t: 'O‘zgardi: 200', d: 'ETag boshqa — to‘liq yangi HTML keldi, ichida yangi `app.b71c.js` havolasi bor.', m: [{ f: 'b', t: 's', via: ['k', 'c'], k: 'q', l: 'If-None-Match: "a1"', at: '0 ms' }, { f: 's', t: 'b', via: ['c', 'k'], k: 'ok', l: '200 · ETag "b7"', at: '120 ms', sz: '24 KB', set: { k: { '/tasks': 'ETag b7' } } }] },
    ], end: { t: 'Kichik HTML so‘raydi, katta fayllar turadi', d: 'Har kirishda bitta yengil tekshiruv, qolgan hammasi diskdan. Yangi versiya esa darhol ko‘rinadi.' } },
    { id: 'bad', label: 'HTML’ga 1 kun', bad: true, steps: [
      { t: 'Kimdir “tezroq bo‘lsin” dedi', d: 'HTML’ga `max-age=86400` qo‘yildi. Bugun hamma narsa tez.', m: [{ f: 's', t: 'b', via: ['c', 'k'], k: 'ok', l: '200 · max-age=86400', at: '120 ms', set: { k: { '/tasks': '1 kun' } } }] },
      { t: 'Deploy: eski HTML, yo‘q fayl', d: 'Eski HTML hali **diskda** va eski `app.3f9a.js` ni so‘rayapti. Serverda esa u o‘chirilgan — oq ekran.', mark: { k: 'bad' }, m: [{ f: 'b', t: 'k', k: 'q', l: 'GET /tasks' }, { f: 'k', t: 'b', k: 'no', l: 'kechagi HTML' }, { f: 'b', t: 's', via: ['k', 'c'], k: 'q', l: 'GET app.3f9a.js' }, { f: 's', t: 'b', via: ['c', 'k'], k: 'no', l: '404' }] },
    ], end: { t: 'Foydalanuvchi keshini tozalab bo‘lmaydi', d: 'CDN’ni siz tozalaysiz, brauzer diskini esa yo‘q. Shuning uchun HTML — `no-cache`, eski fayllar esa deploy’dan keyin bir necha kun saqlansin.' } },
  ],
}
