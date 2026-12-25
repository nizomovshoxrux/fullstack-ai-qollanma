// CSR / SSR / ISR / hydration mismatch
export default {
  title: 'Nuxt rendering: foydalanuvchi qachon ko‘radi va qachon bosa oladi',
  intro: 'Sahifani kim tayyorlashi uch xil bo‘ladi.\n**SSR:** server har so‘rovda tayyor HTML beradi.\n**CSR:** server bo‘sh HTML beradi, sahifani brauzerning o‘zi quradi.\n**ISR:** tayyor sahifa saqlab qo‘yiladi va hammaga o‘sha beriladi.\n**Hydration** — tayyor HTML’ga JavaScript ulanib, tugmalar ishlay boshlashi. Shuning uchun *ko‘rinish* va *ishlash* — ikki xil vaqt.',
  facts: [['RTT serverga', '40 ms'], ['RTT CDN’ga', '8 ms'], ['API so‘rovi', '60 ms'], ['JS yuklash va bajarish', '≈ 150 ms']],
  watch: ['Matn ekranda qachon ko‘rindi?', 'Tugma qachondan ishlay boshlaydi?', 'API necha marta chaqirildi?'],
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
        { t: 'So‘rov', d: 'Brauzer sahifani so‘radi. Nuxt server Vue komponentini **o‘zida** ishga tushirib, HTML tayyorlay boshladi.', m: [{ f: 'b', t: 'n', k: 'req', l: 'GET /tasks', at: '0 ms' }] },
        { t: 'Ma’lumot serverda olinadi', d: 'Sahifaga vazifalar ro‘yxati kerak. `useFetch` uni serverning o‘zida oladi: server bilan API yaqin turgani uchun tez.', m: [{ f: 'n', t: 'api', k: 'data', l: 'GET /api/tasks', at: '22 ms' }, { f: 'api', t: 'n', k: 'data', l: '12 vazifa', at: '45 ms', set: { api: { chaqiruv: '1×' } } }] },
        { t: 'Tayyor HTML', d: 'Brauzerga kelgan HTML ichida vazifalar **allaqachon bor**, foydalanuvchi ularni o‘qiy boshlaydi. Birga ma’lumotning o‘zi ham keldi (**payload**), brauzer uni qayta so‘ramasligi uchun. Tugmalar hali ishlamaydi.', m: [{ f: 'n', t: 'b', k: 'html', l: 'HTML + ma’lumot', at: '90 ms', i: '200, HTML 14 KB + payload', p: [['<ul><li>Login sahifasi</li>…</ul>', 'Mazmun HTML’da: qidiruv robotlari ham ko‘radi'], ['<script type="application/json" id="__NUXT_DATA__">…', 'Payload: `useFetch` natijasi — brauzer qayta so‘ramasligi uchun'], ['<script type="module" src="/_nuxt/entry.js">', 'Hydration uchun JS']], set: { b: { ekran: 'ro‘yxat ✓', tugmalar: 'yo‘q' } } }] },
        { t: 'Hydration', d: 'JavaScript yuklandi va Vue tayyor HTML’ga **ulandi** (hydration). Elementlar qaytadan yaratilmaydi, faqat bosishga javob beradigan bo‘ladi. Ma’lumot payload’dan olindi, API qayta chaqirilmadi.', m: [{ f: 'n', t: 'b', k: 'js', l: 'entry.js', at: '130 ms', sz: '85 KB' }, { f: 'b', t: 'b', k: 'ui', l: 'hydration', at: '240 ms', set: { b: { ekran: 'ro‘yxat ✓', tugmalar: 'ishlaydi ✓' } } }] },
      ],
      end: { t: 'Ko‘rinish 90 ms, ishlash 240 ms', d: 'Shu oraliqda bosilgan tugma javob bermaydi. Oraliqni qisqartirish uchun JavaScript kamroq bo‘lsin: og‘ir komponentlarni keyinroq yuklang.', kv: [['Kontent', '90 ms'], ['Interaktiv', '240 ms'], ['API', '1×']] },
    },
    {
      id: 'csr', label: 'CSR (SPA)',
      steps: [
        { t: 'Bo‘sh HTML', d: '`ssr: false`. Server hech narsa tayyorlamaydi, faqat bo‘sh `<div id="__nuxt">` yuboradi. Tez keladi, lekin **ekran bo‘sh**.', m: [{ f: 'b', t: 'n', k: 'req', l: 'GET /tasks', at: '0 ms' }, { f: 'n', t: 'b', k: 'html', l: 'bo‘sh HTML', at: '42 ms', sz: '1 KB', set: { b: { ekran: 'bo‘sh' } } }] },
        { t: 'JS yuklanadi', d: 'Butun dastur JavaScript’da: u yuklanishi va ishga tushishi kerak. Foydalanuvchi hozircha kulrang o‘rinbosarni (skeleton) ko‘radi.', m: [{ f: 'n', t: 'b', k: 'js', l: 'entry.js', at: '85 ms', sz: '210 KB' }], set: { b: { ekran: 'skeleton' } } },
        { t: 'Endi ma’lumot so‘raladi', d: 'Ma’lumot faqat endi so‘raladi. HTML → JavaScript → API birin-ketin kutiladi, bu **sharshara** (waterfall) deyiladi.', m: [{ f: 'b', t: 'api', k: 'data', l: 'GET /api/tasks', at: '260 ms' }, { f: 'api', t: 'b', k: 'data', l: '12 vazifa', at: '320 ms', set: { b: { ekran: 'ro‘yxat ✓', tugmalar: 'ishlaydi ✓' }, api: { chaqiruv: '1×' } } }] },
      ],
      end: { t: 'Kontent 320 ms, lekin server yengil', d: 'Matn kech chiqadi, lekin chiqqan zahoti hammasi ishlaydi. Faqat kirgan odamlar ko‘radigan admin panelga yaraydi. Google’da topilishi kerak bo‘lgan sahifaga yaramaydi.', kv: [['Kontent', '320 ms'], ['Interaktiv', '320 ms'], ['Server yuki', 'deyarli yo‘q']] },
    },
    {
      id: 'isr', label: 'ISR (kesh)',
      steps: [
        { t: 'CDN’dan darhol', d: '`isr: 600` qoidasi: sahifa bir marta tayyorlanib, foydalanuvchiga yaqin serverda (**CDN**) saqlanadi. Keyingi so‘rovlarda Nuxt server **umuman ishlamaydi**.', set: { cdn: { kesh: '/blog/x · 11 daq' } }, m: [{ f: 'b', t: 'cdn', k: 'req', l: 'GET /blog/x', at: '0 ms' }, { f: 'cdn', t: 'b', k: 'html', l: 'tayyor HTML', at: '9 ms', set: { b: { ekran: 'maqola ✓', tugmalar: 'yo‘q' } } }] },
        { t: 'Fonda yangilash', d: '10 daqiqa o‘tgan edi. Foydalanuvchi eskiroq nusxani darhol oldi, server esa orqa fonda yangisini tayyorladi. Keyingi odam yangisini ko‘radi.', m: [{ f: 'cdn', t: 'n', k: 'bg', l: 'yangila', at: '10 ms' }, { f: 'n', t: 'api', k: 'data', l: 'GET', at: '20 ms' }, { f: 'api', t: 'n', k: 'data', l: 'maqola', at: '40 ms' }, { f: 'n', t: 'cdn', k: 'bg', l: 'yangi HTML', at: '90 ms', set: { cdn: { kesh: '/blog/x · yangi' } } }] },
        { t: 'Hydration', d: 'Bu yerda ham JavaScript yuklanib, sahifaga ulanadi.', m: [{ f: 'b', t: 'b', k: 'ui', l: 'hydration', at: '160 ms', set: { b: { ekran: 'maqola ✓', tugmalar: 'ishlaydi ✓' } } }] },
      ],
      end: { t: 'Kontent 9 ms', d: 'Hammaga bir xil va kam o‘zgaradigan sahifalar uchun: yangiliklar, mahsulot. **Shaxsiy sahifaga qo‘ymang**: birinchi odamning ma’lumoti hammaga ko‘rinadi.', kv: [['Kontent', '9 ms'], ['Server yuki', '10 daqiqada 1 render']] },
    },
    {
      id: 'mismatch', label: 'Hydration xatosi', bad: true,
      steps: [
        { t: 'Server render qildi', d: 'Sahifada hozirgi vaqt chiqariladi: `{{ new Date().toLocaleTimeString() }}`. Server uni 10:00:01 da tayyorladi.', m: [{ f: 'n', t: 'b', k: 'html', l: '10:00:01', at: '90 ms', set: { b: { HTML: '10:00:01' } } }] },
        { t: 'Brauzer boshqa narsa hisobladi', d: 'Brauzer o‘sha komponentni ishga tushirganda vaqt 10:00:02 bo‘lgan. Natija kelgan HTML bilan mos emas. Bu **hydration xatosi** deyiladi.', mark: { b: 'bad' }, m: [{ f: 'b', t: 'b', k: 'ui', l: 'hydration', at: '240 ms', i: 'Hydration text content mismatch', set: { b: { HTML: '10:00:01', Vue: '10:00:02 ✗' } } }], ask: { q: 'Bunday holatda Vue nima qiladi?', o: ['Xato tashlaydi, sahifa ishlamaydi', 'Ogohlantiradi va shu qismni qayta chizadi', 'Hech narsa sezmaydi'], a: 1, w: 'Ishlab chiqishda konsolda ogohlantirish chiqadi. Vue mos kelmagan qismni qayta chizadi, foydalanuvchi matn “miltillaganini” ko‘radi.' } },
      ],
      end: { t: 'Server va brauzer bir xil natija berishi kerak', d: 'Vaqt, tasodifiy son va `window` ikki joyda har xil chiqadi. Yechim: qiymatni serverda bir marta olib, `useState` bilan uzatish yoki shu bo‘lakni `<ClientOnly>` bilan faqat brauzerda chizish.' },
    },
  ],
}
