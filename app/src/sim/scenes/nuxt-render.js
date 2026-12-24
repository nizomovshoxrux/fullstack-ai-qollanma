// CSR / SSR / ISR / hydration mismatch
export default {
  title: 'Nuxt rendering: foydalanuvchi qachon ko‘radi va qachon bosa oladi',
  intro: 'Bitta sahifa — uch xil yo‘l. **CSR**: brauzer bo‘sh HTML oladi va hammasini o‘zi quradi. **SSR**: server tayyor HTML beradi, brauzer uni “jonlantiradi” (hydration). **ISR**: tayyor sahifa CDN’da turadi. E’tibor bering: *ko‘rinish* va *ishlash* — ikki xil vaqt.',
  facts: [['RTT serverga', '40 ms'], ['RTT CDN’ga', '8 ms'], ['API so‘rovi', '60 ms'], ['JS yuklash va bajarish', '≈ 150 ms']],
  watch: ['Kontent qachon ko‘rindi (ekran)?', 'Tugma qachon ishlaydi (interaktiv)?', 'API necha marta chaqirildi?'],
  nodes: {
    b: { label: 'Brauzer', sub: 'foydalanuvchi', icon: 'browser', x: 13, y: 45, mx: 18, my: 42, c: 'blue' },
    cdn: { label: 'CDN', sub: 'chekka kesh', icon: 'cloud', x: 48, y: 16, mx: 60, my: 13, c: 'cyan' },
    n: { label: 'Nuxt server', sub: 'Nitro', icon: 'server', x: 55, y: 62, mx: 62, my: 60, c: 'teal' },
    api: { label: 'API + baza', sub: 'NestJS', icon: 'database', x: 89, y: 45, mx: 84, my: 34, c: 'amber' },
  },
  kinds: { req: ['So‘rov', 'amber'], html: ['HTML', 'green'], js: ['JS', 'violet'], data: ['Ma’lumot', 'cyan'], bg: ['Fonda', 'gray'], ui: ['Ekran', 'blue'] },
  variants: [
    {
      id: 'ssr', label: 'SSR',
      steps: [
        { t: 'So‘rov', d: 'Brauzer sahifani so‘raydi. Nuxt server komponentni **serverda** ishga tushiradi.', m: [{ f: 'b', t: 'n', k: 'req', l: 'GET /tasks', at: '0 ms' }] },
        { t: 'Ma’lumot serverda olinadi', d: '`useFetch` serverda bajariladi: server va API bir-biriga yaqin, tez.', m: [{ f: 'n', t: 'api', k: 'data', l: 'GET /api/tasks', at: '22 ms' }, { f: 'api', t: 'n', k: 'data', l: '12 vazifa', at: '45 ms', set: { api: { chaqiruv: '1×' } } }] },
        { t: 'Tayyor HTML', d: 'HTML ichida vazifalar **allaqachon bor**. Bunga qo‘shib `useFetch` natijasi `payload` sifatida yuboriladi. Foydalanuvchi mazmunni ko‘radi — lekin tugmalar hali ishlamaydi.', m: [{ f: 'n', t: 'b', k: 'html', l: 'HTML + ma’lumot', at: '90 ms', i: '200, HTML 14 KB + payload', p: [['<ul><li>Login sahifasi</li>…</ul>', 'Mazmun HTML’da: qidiruv robotlari ham ko‘radi'], ['<script type="application/json" id="__NUXT_DATA__">…', 'Payload: `useFetch` natijasi — brauzer qayta so‘ramasligi uchun'], ['<script type="module" src="/_nuxt/entry.js">', 'Hydration uchun JS']], set: { b: { ekran: 'ro‘yxat ✓', tugmalar: 'yo‘q' } } }] },
        { t: 'Hydration', d: 'JS yuklanadi va Vue mavjud HTML’ga **ulanadi**: DOM qayta yaratilmaydi, faqat hodisalar biriktiriladi. `useFetch` payload’dan o‘qiydi — API qayta chaqirilmaydi.', m: [{ f: 'n', t: 'b', k: 'js', l: 'entry.js', at: '130 ms', sz: '85 KB' }, { f: 'b', t: 'b', k: 'ui', l: 'hydration', at: '240 ms', set: { b: { ekran: 'ro‘yxat ✓', tugmalar: 'ishlaydi ✓' } } }] },
      ],
      end: { t: 'Ko‘rinish 90 ms, ishlash 240 ms', d: 'Orada foydalanuvchi tugmani bossa — hech narsa bo‘lmaydi. Shu oraliqni qisqartirish uchun kam JS, lazy komponentlar va `<ClientOnly>` ishlatiladi. API faqat **1 marta** chaqirildi.', kv: [['Kontent', '90 ms'], ['Interaktiv', '240 ms'], ['API', '1×']] },
    },
    {
      id: 'csr', label: 'CSR (SPA)',
      steps: [
        { t: 'Bo‘sh HTML', d: '`ssr: false`. HTML faqat `<div id="__nuxt">` — server hech narsa hisoblamaydi, tez keladi, lekin **ekran bo‘sh**.', m: [{ f: 'b', t: 'n', k: 'req', l: 'GET /tasks', at: '0 ms' }, { f: 'n', t: 'b', k: 'html', l: 'bo‘sh HTML', at: '42 ms', sz: '1 KB', set: { b: { ekran: 'bo‘sh' } } }] },
        { t: 'JS yuklanadi', d: 'Butun ilova JS’da: yuklash, parse, bajarish. Hali ham mazmun yo‘q — skeleton ko‘rsatiladi.', m: [{ f: 'n', t: 'b', k: 'js', l: 'entry.js', at: '85 ms', sz: '210 KB' }], set: { b: { ekran: 'skeleton' } } },
        { t: 'Endi ma’lumot so‘raladi', d: 'Faqat JS ishlagach brauzer API’ni chaqiradi — **sharshara** (waterfall): HTML → JS → API ketma-ket.', m: [{ f: 'b', t: 'api', k: 'data', l: 'GET /api/tasks', at: '260 ms' }, { f: 'api', t: 'b', k: 'data', l: '12 vazifa', at: '320 ms', set: { b: { ekran: 'ro‘yxat ✓', tugmalar: 'ishlaydi ✓' }, api: { chaqiruv: '1×' } } }] },
      ],
      end: { t: 'Kontent 320 ms, lekin server yengil', d: 'Kontent kech keladi, lekin ko‘ringanda darhol ishlaydi. Login ortidagi admin panellar uchun yaxshi, ochiq sahifalar (SEO) uchun yomon.', kv: [['Kontent', '320 ms'], ['Interaktiv', '320 ms'], ['Server yuki', 'deyarli yo‘q']] },
    },
    {
      id: 'isr', label: 'ISR (kesh)',
      steps: [
        { t: 'CDN’dan darhol', d: '`routeRules: { \'/blog/**\': { isr: 600 } }`. Sahifa oldin bir marta render qilingan va CDN’da turibdi. Nuxt server **umuman ishlamaydi**.', set: { cdn: { kesh: '/blog/x · 11 daq' } }, m: [{ f: 'b', t: 'cdn', k: 'req', l: 'GET /blog/x', at: '0 ms' }, { f: 'cdn', t: 'b', k: 'html', l: 'tayyor HTML', at: '9 ms', set: { b: { ekran: 'maqola ✓', tugmalar: 'yo‘q' } } }] },
        { t: 'Fonda yangilash', d: '600 soniya (10 daqiqa) o‘tgan edi: foydalanuvchi eskiroq nusxani oldi, server esa orqada yangisini yasaydi. Keyingi foydalanuvchi yangisini ko‘radi.', m: [{ f: 'cdn', t: 'n', k: 'bg', l: 'yangila', at: '10 ms' }, { f: 'n', t: 'api', k: 'data', l: 'GET', at: '20 ms' }, { f: 'api', t: 'n', k: 'data', l: 'maqola', at: '40 ms' }, { f: 'n', t: 'cdn', k: 'bg', l: 'yangi HTML', at: '90 ms', set: { cdn: { kesh: '/blog/x · yangi' } } }] },
        { t: 'Hydration', d: 'SSR’dagi kabi JS yuklanadi va sahifa jonlanadi.', m: [{ f: 'b', t: 'b', k: 'ui', l: 'hydration', at: '160 ms', set: { b: { ekran: 'maqola ✓', tugmalar: 'ishlaydi ✓' } } }] },
      ],
      end: { t: 'Kontent 9 ms', d: 'Ommaviy, tez-tez o‘zgarmaydigan sahifalar uchun ideal. **Shaxsiy sahifaga ISR qo‘ymang** — birinchi foydalanuvchining ma’lumoti hammaga ko‘rinadi.', kv: [['Kontent', '9 ms'], ['Server yuki', '10 daqiqada 1 render']] },
    },
    {
      id: 'mismatch', label: 'Hydration xatosi', bad: true,
      steps: [
        { t: 'Server render qildi', d: 'Komponentda `{{ new Date().toLocaleTimeString() }}`. Server 10:00:01 ni yozdi.', m: [{ f: 'n', t: 'b', k: 'html', l: '10:00:01', at: '90 ms', set: { b: { HTML: '10:00:01' } } }] },
        { t: 'Brauzer boshqa narsa hisobladi', d: 'Hydration paytida Vue xuddi shu komponentni ishga tushirdi: endi 10:00:02. HTML bilan mos emas!', mark: { b: 'bad' }, m: [{ f: 'b', t: 'b', k: 'ui', l: 'hydration', at: '240 ms', i: 'Hydration text content mismatch', set: { b: { HTML: '10:00:01', Vue: '10:00:02 ✗' } } }], ask: { q: 'Bunday holatda Vue nima qiladi?', o: ['Xato tashlaydi, sahifa ishlamaydi', 'Ogohlantiradi va shu qismni qayta chizadi', 'Hech narsa sezmaydi'], a: 1, w: 'Dev rejimida konsolda ogohlantirish chiqadi, mos kelmagan qismni Vue brauzerdagi natija bilan almashtiradi — ish ko‘payadi va mazmun “miltillaydi”.' } },
      ],
      end: { t: 'Server va brauzer bir xil natija berishi kerak', d: 'Vaqt, tasodifiy son, `window`, til sozlamasi — server va brauzerda farq qiladi. Yechim: qiymatni `useState`/`useFetch` bilan serverdan uzatish yoki `<ClientOnly>` bilan faqat brauzerda chizish.' },
    },
  ],
}
