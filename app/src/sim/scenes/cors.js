// CORS: brauzer qoidasi — server emas. To‘rt ssenariy.
const org = 'https://app.uz'
export default {
  title: 'CORS: brauzer nega so‘rovni bloklaydi',
  intro: '`https://app.uz` sahifasidagi JavaScript `https://api.uz` dan ma’lumot so‘rayapti. Bu ikki xil manzil, ya’ni **boshqa origin**.\n**Nega tekshiruv kerak:** aks holda siz ochgan istalgan begona sayt pochtangiz yoki bankingizdan ma’lumotni o‘qib olardi.\n**CORS nima:** server “shu saytga javobimni o‘qishga ruxsat beraman” deb aytadigan sarlavhalar. Ularni **brauzer** tekshiradi.',
  facts: [['Sahifa', '`https://app.uz`'], ['API', '`https://api.uz`'], ['Kim tekshiradi', 'Brauzer (Postman va server-server — tekshirmaydi)']],
  watch: ['Xato chiqqanda ham so‘rov serverga yetib boradimi?', 'Qachon brauzer avval ruxsat so‘raydi?', 'Cookie yuborilganda nega `*` ishlamaydi?'],
  nodes: {
    js: { label: 'Sahifadagi JS', sub: 'app.uz', icon: 'code', x: 12, y: 36, mx: 16, my: 22, c: 'blue' },
    br: { label: 'Brauzer', sub: 'CORS tekshiruvi', icon: 'shield', x: 42, y: 62, mx: 40, my: 66, c: 'coral' },
    api: { label: 'API server', sub: 'api.uz', icon: 'server', x: 88, y: 36, mx: 84, my: 26, c: 'teal' },
  },
  kinds: { js: ['fetch() / natija', 'blue'], pre: ['Preflight', 'violet'], req: ['So‘rov', 'amber'], res: ['Javob', 'green'], err: ['Xato', 'coral'] },
  variants: [
    {
      id: 'ok', label: 'Oddiy GET',
      steps: [
        { t: 'JS so‘rov beradi', d: 'Sahifadagi kod oddiy `fetch` chaqirdi: metodi `GET`, qo‘shimcha sarlavhasi yo‘q. Brauzer buni “oddiy so‘rov” deb hisoblaydi va oldindan ruxsat so‘ramaydi.', m: [{ f: 'js', t: 'br', k: 'js', l: 'fetch(GET)', at: '0 ms', i: "fetch('https://api.uz/tasks')", p: [["fetch('https://api.uz/tasks')", 'Metod `GET`, maxsus header yo‘q → **oddiy so‘rov** (simple request)'], ['', 'Oddiy: GET/HEAD/POST + Content-Type faqat `text/plain`, `multipart/form-data` yoki `application/x-www-form-urlencoded`']] }] },
        { t: 'Brauzer `Origin` qo‘shadi', d: 'So‘rov API’ga ketdi. Brauzer unga `Origin: https://app.uz` sarlavhasini o‘zi qo‘shdi — “bu so‘rov qaysi saytdan kelyapti”. JavaScript uni o‘zgartira olmaydi.', m: [{ f: 'br', t: 'api', k: 'req', l: 'GET /tasks', at: '1 ms', sz: '420 B', i: 'Origin: https://app.uz', p: [['GET /tasks HTTP/1.1', ''], ['Host: api.uz', ''], ['Origin: https://app.uz', 'Qaysi sayt so‘rayapti. Brauzer qo‘yadi, soxtalashtirib bo‘lmaydi (brauzer ichidan)']] }] },
        { t: 'Server ruxsat beradi', d: 'Server javob bilan birga `Access-Control-Allow-Origin: https://app.uz` sarlavhasini yubordi: “bu saytga javobimni o‘qish mumkin”.', m: [{ f: 'api', t: 'br', k: 'res', l: '200 + ruxsat', at: '48 ms', sz: '2.1 KB', i: 'Access-Control-Allow-Origin: https://app.uz', p: [['HTTP/1.1 200 OK', ''], ['Access-Control-Allow-Origin: https://app.uz', '“Bu saytga javobni o‘qishga ruxsat beraman”'], ['Vary: Origin', 'Kesh har bir origin uchun alohida saqlashi kerak'], ['', ''], ['[{"id":"t_1","title":"…"}]', '']] }] },
        { t: 'JS javobni oladi', d: 'Brauzer sarlavhadagi manzilni so‘rov yuborgan sayt bilan solishtirdi. Mos keldi, shuning uchun javobni JavaScript’ga berdi.', m: [{ f: 'br', t: 'js', k: 'js', l: 'Response ✓', at: '49 ms', i: 'await res.json() ishlaydi', set: { js: { data: '12 ta vazifa' } } }], mark: { br: 'ok' } },
      ],
      end: { t: 'Ruxsatni server beradi, tekshiruvni brauzer qiladi', d: 'Postman yoki `curl` da CORS xatosi hech qachon chiqmaydi, chunki u yerda brauzer yo‘q va hech kim tekshirmaydi.' },
    },
    {
      id: 'deny', label: 'Ruxsat yo‘q', bad: true,
      steps: [
        { t: 'JS so‘rov beradi', d: 'Xuddi o‘sha kod, lekin bu safar serverda CORS sozlanmagan.', m: [{ f: 'js', t: 'br', k: 'js', l: 'fetch(GET)', at: '0 ms', i: "fetch('https://api.uz/tasks')" }] },
        { t: 'So‘rov baribir ketadi', d: 'Oddiy so‘rov uchun brauzer oldindan so‘ramaydi, uni darhol yuboradi.', m: [{ f: 'br', t: 'api', k: 'req', l: 'GET /tasks', at: '1 ms', sz: '420 B', i: 'Origin: https://app.uz' }], set: { api: { bajarildi: 'ha' } } },
        { t: 'Javob header’siz keladi', d: 'Server so‘rovni bajardi va 200 qaytardi, lekin ruxsat sarlavhasini qo‘shmadi.', m: [{ f: 'api', t: 'br', k: 'res', l: '200, ruxsatsiz', at: '48 ms', sz: '2.1 KB', i: '200 OK (ACAO yo‘q)', p: [['HTTP/1.1 200 OK', 'Status 200!'], ['Content-Type: application/json', ''], ['', '`Access-Control-Allow-Origin` yo‘q → brauzer javobni JS’dan yashiradi.']] }],
          ask: { q: 'Server so‘rovni oldimi va bajardimi?', o: ['Yo‘q, brauzer umuman yubormadi', 'Ha, lekin JS javobni ko‘rmaydi'], a: 1, w: 'Ha, bajardi — faqat javobi sahifaga berilmaydi. Demak, CORS begona saytning so‘rov **yuborishini** to‘xtatmaydi, faqat javobni **o‘qishini** taqiqlaydi. Yuborishdan himoya (CSRF) alohida qilinadi.' } },
        { t: 'Brauzer bloklaydi', d: 'Brauzer ruxsatni topmadi: javobni tashlab yubordi va JavaScript’ga xato berdi. Konsolda “blocked by CORS policy” degan yozuv chiqadi.', mark: { br: 'bad' }, m: [{ f: 'br', t: 'js', k: 'err', l: 'TypeError', at: '49 ms', i: 'Failed to fetch', p: [['Access to fetch at \'https://api.uz/tasks\' from origin', 'Konsoldagi xabar'], ['\'https://app.uz\' has been blocked by CORS policy:', ''], ['No \'Access-Control-Allow-Origin\' header is present', 'Yechim — **serverda** header qo‘shish. Frontendda “tuzatib” bo‘lmaydi.']] }] },
      ],
      end: { t: 'Xato brauzerda ko‘rinadi, yechimi serverda', d: '`mode: \'no-cors\'` yordam bermaydi: xato yo‘qoladi, lekin javobni baribir o‘qib bo‘lmaydi. To‘g‘ri yo‘l — serverda ruxsat berilgan saytlar ro‘yxati yoki API’ni o‘sha domenning o‘zida (`app.uz/api`) ochish. Ikkinchisida CORS umuman kerak bo‘lmaydi.' },
    },
    {
      id: 'pre', label: 'PATCH + preflight',
      steps: [
        { t: '“Oddiy bo‘lmagan” so‘rov', d: 'Endi vazifani o‘zgartiramiz: metodi `PATCH`, ustiga token va JSON bor. Bunday so‘rovni brauzer “oddiy” deb hisoblamaydi va avval **ruxsat so‘raydi**.', m: [{ f: 'js', t: 'br', k: 'js', l: 'fetch(PATCH)', at: '0 ms', i: 'PATCH + Authorization + JSON', p: [["fetch('https://api.uz/tasks/t_1', {", ''], ["  method: 'PATCH',", 'GET/HEAD/POST emas → preflight'], ["  headers: { Authorization: 'Bearer …', 'Content-Type': 'application/json' },", 'Bu ikkala header ham preflight talab qiladi'], ["  body: '{\"status\":\"done\"}' })", '']] }] },
        { t: 'Preflight: OPTIONS', d: 'Brauzer asosiy so‘rovdan oldin `OPTIONS` so‘rovini yubordi: “PATCH va mana bu sarlavhalarni yuborsam bo‘ladimi?”. Bu **preflight** (oldindan tekshirish) deyiladi. Undan server hech narsani o‘zgartirmaydi.', m: [{ f: 'br', t: 'api', k: 'pre', l: 'OPTIONS: mumkinmi?', at: '1 ms', sz: '480 B', i: 'Access-Control-Request-Method: PATCH', p: [['OPTIONS /tasks/t_1 HTTP/1.1', ''], ['Origin: https://app.uz', ''], ['Access-Control-Request-Method: PATCH', '“Keyin PATCH yubormoqchiman”'], ['Access-Control-Request-Headers: authorization, content-type', '“Va shu headerlar bilan”']] }] },
        { t: 'Server ruxsat beradi', d: 'Server ruxsat berdi: qaysi sayt, qaysi metodlar va qaysi sarlavhalar mumkinligini aytdi. `Access-Control-Max-Age: 600` — brauzer bu javobni 10 daqiqa eslab turadi va har safar so‘ramaydi.', m: [{ f: 'api', t: 'br', k: 'pre', l: '204 · mumkin', at: '42 ms', sz: '310 B', i: '204, Allow-Methods: GET, PATCH, …', p: [['HTTP/1.1 204 No Content', ''], ['Access-Control-Allow-Origin: https://app.uz', ''], ['Access-Control-Allow-Methods: GET, POST, PATCH, DELETE', ''], ['Access-Control-Allow-Headers: Authorization, Content-Type', ''], ['Access-Control-Max-Age: 600', '10 daqiqa davomida qayta so‘ralmaydi']] }] },
        { t: 'Haqiqiy so‘rov', d: 'Endi haqiqiy `PATCH` so‘rovi ketdi. Uning javobida ham `Access-Control-Allow-Origin` bo‘lishi shart.', m: [{ f: 'br', t: 'api', k: 'req', l: 'PATCH /tasks/t_1', at: '43 ms', sz: '610 B', i: '{"status":"done"}' }, { f: 'api', t: 'br', k: 'res', l: '200 + ruxsat', at: '85 ms', i: 'ACAO: https://app.uz' }, { f: 'br', t: 'js', k: 'js', l: 'Response ✓', at: '86 ms', i: 'status: done', set: { js: { t_1: 'done' } } }] },
      ],
      end: { t: 'Bitta o‘zgarish uchun ikkita so‘rov', d: 'Preflight 40 ms qo‘shdi. Uni kamaytirish uchun `Max-Age` ni oshiring. **Ko‘p uchraydigan xato:** server `OPTIONS` so‘rovidan ham token talab qiladi. Bu so‘rov doim tokensiz keladi, uni tekshiruvsiz o‘tkazing.' },
    },
    {
      id: 'cred', label: 'Cookie bilan', bad: true,
      steps: [
        { t: 'Cookie yuborish', d: 'Cookie — sayt brauzerda saqlab qo‘yadigan kichik ma’lumot, masalan “bu foydalanuvchi kirgan”. Boshqa originga u o‘zi ketmaydi, `credentials: \'include\'` deb so‘rash kerak.', m: [{ f: 'js', t: 'br', k: 'js', l: "credentials: 'include'", at: '0 ms', i: "fetch(url, { credentials: 'include' })" }] },
        { t: 'So‘rov cookie bilan ketadi', d: 'So‘rov `api.uz` cookie’si bilan ketdi. Buning uchun cookie `SameSite=None; Secure` sozlamasi bilan yaratilgan bo‘lishi kerak.', m: [{ f: 'br', t: 'api', k: 'req', l: 'GET + Cookie', at: '1 ms', i: 'Cookie: sid=…' }] },
        { t: 'Server `*` qaytaradi', d: 'Dasturchi serverda “hammaga ruxsat” deb `*` yozgan. Cookie bilan bu **taqiqlangan**: aks holda istalgan sayt foydalanuvchi nomidan uning ma’lumotini o‘qiy olardi.', m: [{ f: 'api', t: 'br', k: 'res', l: '200 · ACAO: *', at: '45 ms', i: 'Access-Control-Allow-Origin: *', p: [['Access-Control-Allow-Origin: *', 'Credentials bilan **yaroqsiz** — aniq origin kerak'], ['', '`Access-Control-Allow-Credentials: true` ham yo‘q']] }], mark: { br: 'bad' } },
        { t: 'Brauzer bloklaydi', d: 'Brauzer javobni blokladi. Tuzatamiz: serverda `*` o‘rniga aniq sayt manzilini va `Access-Control-Allow-Credentials: true` ni yozamiz.', m: [{ f: 'br', t: 'js', k: 'err', l: 'TypeError', at: '46 ms', i: 'The value must not be the wildcard *' }] },
        { t: 'Tuzatilgan javob', d: 'Endi hammasi mos keldi va javob sahifaga berildi.\n**Ehtiyot bo‘ling:** so‘rovdagi `Origin` ni tekshirmasdan qaytarib yubormang. Avval u **ruxsat berilgan saytlar ro‘yxatida** borligini tekshiring.', mark: { br: 'ok' }, m: [{ f: 'api', t: 'br', k: 'res', l: '200 ✓', at: '90 ms', i: 'ACAO: https://app.uz, ACAC: true', p: [['Access-Control-Allow-Origin: https://app.uz', 'Ro‘yxatdan o‘tgan aniq origin'], ['Access-Control-Allow-Credentials: true', 'Cookie bilan javobni o‘qishga ruxsat'], ['Vary: Origin', '']] }, { f: 'br', t: 'js', k: 'js', l: 'Response ✓', at: '91 ms', i: 'JS javobni o‘qidi' }] },
      ],
      end: { t: 'Cookie bilan ishlash uchun uch shart', d: 'Kodda `credentials: \'include\'`, serverda aniq `Access-Control-Allow-Origin` (`*` emas) va `Access-Control-Allow-Credentials: true`. Eng oson yo‘l — API bitta domenda bo‘lsin.' },
    },
  ],
}
