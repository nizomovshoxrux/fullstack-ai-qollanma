// CORS: brauzer qoidasi — server emas. To‘rt ssenariy.
const org = 'https://app.uz'
export default {
  title: 'CORS: kim va qachon bloklaydi',
  intro: '`https://app.uz` sahifasidagi JavaScript `https://api.uz` ga so‘rov yubormoqda — bu **boshqa origin**. Brauzer sahifani himoya qiladi: begona sayt sizning API’ingiz javobini **o‘qiy olmasligi** kerak, agar API ruxsat bermasa. Muhimi: tekshiruvni **brauzer** qiladi.',
  facts: [['Sahifa', '`https://app.uz`'], ['API', '`https://api.uz`'], ['Kim tekshiradi', 'Brauzer (Postman va server-server — tekshirmaydi)']],
  watch: ['Xatoda ham server so‘rovni oladimi?', 'Preflight qachon ketadi?', '`*` cookie bilan nega ishlamaydi?'],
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
        { t: 'JS so‘rov beradi', d: 'Kod oddiy `fetch` chaqiradi. `GET` va oddiy headerlar — brauzer buni “oddiy so‘rov” deb hisoblaydi, oldindan ruxsat so‘ramaydi.', m: [{ f: 'js', t: 'br', k: 'js', l: 'fetch(GET)', at: '0 ms', i: "fetch('https://api.uz/tasks')", p: [["fetch('https://api.uz/tasks')", 'Metod `GET`, maxsus header yo‘q → **oddiy so‘rov** (simple request)'], ['', 'Oddiy: GET/HEAD/POST + Content-Type faqat `text/plain`, `multipart/form-data` yoki `application/x-www-form-urlencoded`']] }] },
        { t: 'Brauzer `Origin` qo‘shadi', d: 'So‘rov API’ga ketadi. Brauzer unga `Origin: https://app.uz` ni **o‘zi** qo‘shadi — JS buni o‘zgartira olmaydi.', m: [{ f: 'br', t: 'api', k: 'req', l: 'GET /tasks', at: '1 ms', sz: '420 B', i: 'Origin: https://app.uz', p: [['GET /tasks HTTP/1.1', ''], ['Host: api.uz', ''], ['Origin: https://app.uz', 'Qaysi sayt so‘rayapti. Brauzer qo‘yadi, soxtalashtirib bo‘lmaydi (brauzer ichidan)']] }] },
        { t: 'Server ruxsat beradi', d: 'Server javobiga `Access-Control-Allow-Origin` qo‘shadi — shu bitta header hammasini hal qiladi.', m: [{ f: 'api', t: 'br', k: 'res', l: '200 + ruxsat', at: '48 ms', sz: '2.1 KB', i: 'Access-Control-Allow-Origin: https://app.uz', p: [['HTTP/1.1 200 OK', ''], ['Access-Control-Allow-Origin: https://app.uz', '“Bu saytga javobni o‘qishga ruxsat beraman”'], ['Vary: Origin', 'Kesh har bir origin uchun alohida saqlashi kerak'], ['', ''], ['[{"id":"t_1","title":"…"}]', '']] }] },
        { t: 'JS javobni oladi', d: 'Brauzer header’ni tekshirdi: origin mos → javob JS’ga beriladi.', m: [{ f: 'br', t: 'js', k: 'js', l: 'Response ✓', at: '49 ms', i: 'await res.json() ishlaydi', set: { js: { data: '12 ta vazifa' } } }], mark: { br: 'ok' } },
      ],
      end: { t: 'CORS — brauzerning “ruxsatnomasi”', d: 'Server faqat **ruxsat header’ini** qo‘shadi, qarorni brauzer qabul qiladi. Postman yoki `curl` da CORS xatosi hech qachon chiqmaydi — chunki u yerda brauzer yo‘q.' },
    },
    {
      id: 'deny', label: 'Ruxsat yo‘q', bad: true,
      steps: [
        { t: 'JS so‘rov beradi', d: 'Xuddi o‘sha kod, lekin API’da CORS sozlanmagan.', m: [{ f: 'js', t: 'br', k: 'js', l: 'fetch(GET)', at: '0 ms', i: "fetch('https://api.uz/tasks')" }] },
        { t: 'So‘rov baribir ketadi', d: 'Oddiy so‘rov uchun brauzer oldindan so‘ramaydi — darhol yuboradi.', m: [{ f: 'br', t: 'api', k: 'req', l: 'GET /tasks', at: '1 ms', sz: '420 B', i: 'Origin: https://app.uz' }], set: { api: { bajarildi: 'ha' } } },
        { t: 'Javob header’siz keladi', d: 'Server ishladi, bazaga bordi, 200 qaytardi — lekin `Access-Control-Allow-Origin` yo‘q.', m: [{ f: 'api', t: 'br', k: 'res', l: '200, ruxsatsiz', at: '48 ms', sz: '2.1 KB', i: '200 OK (ACAO yo‘q)', p: [['HTTP/1.1 200 OK', 'Status 200!'], ['Content-Type: application/json', ''], ['', '`Access-Control-Allow-Origin` yo‘q → brauzer javobni JS’dan yashiradi.']] }],
          ask: { q: 'Server so‘rovni oldimi va bajardimi?', o: ['Yo‘q, brauzer umuman yubormadi', 'Ha, lekin JS javobni ko‘rmaydi'], a: 1, w: 'Shuning uchun CORS **CSRF’dan himoya qilmaydi**: `POST` bilan yozuv yaratib yuborilishi mumkin, faqat javobni o‘qib bo‘lmaydi.' } },
        { t: 'Brauzer bloklaydi', d: 'Brauzer ruxsat header’ini topmadi: javob tashlab yuboriladi, JS `TypeError` oladi. Konsolda taniqli xato chiqadi.', mark: { br: 'bad' }, m: [{ f: 'br', t: 'js', k: 'err', l: 'TypeError', at: '49 ms', i: 'Failed to fetch', p: [['Access to fetch at \'https://api.uz/tasks\' from origin', 'Konsoldagi xabar'], ['\'https://app.uz\' has been blocked by CORS policy:', ''], ['No \'Access-Control-Allow-Origin\' header is present', 'Yechim — **serverda** header qo‘shish. Frontendda “tuzatib” bo‘lmaydi.']] }] },
      ],
      end: { t: 'Xato brauzerda, yechim serverda', d: '`mode: \'no-cors\'` yordam bermaydi — u javobni “ko‘rinmas” qiladi. To‘g‘ri yo‘l: serverda aniq originlar ro‘yxati yoki bitta domendan proksi (masalan, nginx `/api`) — unda CORS umuman kerak emas.' },
    },
    {
      id: 'pre', label: 'PATCH + preflight',
      steps: [
        { t: '“Oddiy bo‘lmagan” so‘rov', d: '`PATCH`, `Authorization` va `application/json` — bularning har biri so‘rovni “oddiy bo‘lmagan” qiladi. Brauzer avval **ruxsat so‘raydi**.', m: [{ f: 'js', t: 'br', k: 'js', l: 'fetch(PATCH)', at: '0 ms', i: 'PATCH + Authorization + JSON', p: [["fetch('https://api.uz/tasks/t_1', {", ''], ["  method: 'PATCH',", 'GET/HEAD/POST emas → preflight'], ["  headers: { Authorization: 'Bearer …', 'Content-Type': 'application/json' },", 'Bu ikkala header ham preflight talab qiladi'], ["  body: '{\"status\":\"done\"}' })", '']] }] },
        { t: 'Preflight: OPTIONS', d: 'Haqiqiy so‘rovdan oldin brauzer “shu metod va headerlarga ruxsatmi?” deb so‘raydi. Tana yo‘q, server hech narsa o‘zgartirmaydi.', m: [{ f: 'br', t: 'api', k: 'pre', l: 'OPTIONS: mumkinmi?', at: '1 ms', sz: '480 B', i: 'Access-Control-Request-Method: PATCH', p: [['OPTIONS /tasks/t_1 HTTP/1.1', ''], ['Origin: https://app.uz', ''], ['Access-Control-Request-Method: PATCH', '“Keyin PATCH yubormoqchiman”'], ['Access-Control-Request-Headers: authorization, content-type', '“Va shu headerlar bilan”']] }] },
        { t: 'Server ruxsat beradi', d: 'Server faqat headerlar bilan javob beradi. `Access-Control-Max-Age` — brauzer bu ruxsatni 10 daqiqa eslab qoladi, har safar so‘ramaydi.', m: [{ f: 'api', t: 'br', k: 'pre', l: '204 · mumkin', at: '42 ms', sz: '310 B', i: '204, Allow-Methods: GET, PATCH, …', p: [['HTTP/1.1 204 No Content', ''], ['Access-Control-Allow-Origin: https://app.uz', ''], ['Access-Control-Allow-Methods: GET, POST, PATCH, DELETE', ''], ['Access-Control-Allow-Headers: Authorization, Content-Type', ''], ['Access-Control-Max-Age: 600', '10 daqiqa davomida qayta so‘ralmaydi']] }] },
        { t: 'Haqiqiy so‘rov', d: 'Endi `PATCH` yuboriladi. Unda ham javobda `Access-Control-Allow-Origin` bo‘lishi shart.', m: [{ f: 'br', t: 'api', k: 'req', l: 'PATCH /tasks/t_1', at: '43 ms', sz: '610 B', i: '{"status":"done"}' }, { f: 'api', t: 'br', k: 'res', l: '200 + ruxsat', at: '85 ms', i: 'ACAO: https://app.uz' }, { f: 'br', t: 'js', k: 'js', l: 'Response ✓', at: '86 ms', i: 'status: done', set: { js: { t_1: 'done' } } }] },
      ],
      end: { t: 'Bitta PATCH — ikki borib-kelish', d: 'Preflight 40 ms qo‘shdi. Kamaytirish: `Max-Age` ni oshiring yoki API’ni bitta domenga proksi qiling. **Autentifikatsiya middleware’i preflight’ni bloklamasin** — `OPTIONS` tokensiz keladi.' },
    },
    {
      id: 'cred', label: 'Cookie bilan', bad: true,
      steps: [
        { t: 'Cookie yuborish', d: 'Cookie boshqa origin’ga o‘z-o‘zidan ketmaydi. `credentials: \'include\'` deb so‘raymiz.', m: [{ f: 'js', t: 'br', k: 'js', l: "credentials: 'include'", at: '0 ms', i: "fetch(url, { credentials: 'include' })" }] },
        { t: 'So‘rov cookie bilan ketadi', d: 'Brauzer `api.uz` cookie’sini qo‘shadi (agar `SameSite` ruxsat bersa — `None; Secure` kerak).', m: [{ f: 'br', t: 'api', k: 'req', l: 'GET + Cookie', at: '1 ms', i: 'Cookie: sid=…' }] },
        { t: 'Server `*` qaytaradi', d: 'Dasturchi “hammaga ruxsat” deb `*` yozgan. Cookie bilan bu **taqiqlangan**: aks holda har qanday sayt foydalanuvchi nomidan ma’lumotini o‘qiy olardi.', m: [{ f: 'api', t: 'br', k: 'res', l: '200 · ACAO: *', at: '45 ms', i: 'Access-Control-Allow-Origin: *', p: [['Access-Control-Allow-Origin: *', 'Credentials bilan **yaroqsiz** — aniq origin kerak'], ['', '`Access-Control-Allow-Credentials: true` ham yo‘q']] }], mark: { br: 'bad' } },
        { t: 'Brauzer bloklaydi', d: 'JS xato oladi. Tuzatamiz: serverga aniq origin va `Allow-Credentials: true`.', m: [{ f: 'br', t: 'js', k: 'err', l: 'TypeError', at: '46 ms', i: 'The value must not be the wildcard *' }] },
        { t: 'Tuzatilgan javob', d: 'Origin so‘rovdagi bilan aynan mos, credentials ruxsat etilgan — ishladi. Origin’ni so‘rovdan ko‘r-ko‘rona qaytarmang: **ro‘yxatdan tekshiring**.', mark: { br: 'ok' }, m: [{ f: 'api', t: 'br', k: 'res', l: '200 ✓', at: '90 ms', i: 'ACAO: https://app.uz, ACAC: true', p: [['Access-Control-Allow-Origin: https://app.uz', 'Ro‘yxatdan o‘tgan aniq origin'], ['Access-Control-Allow-Credentials: true', 'Cookie bilan javobni o‘qishga ruxsat'], ['Vary: Origin', '']] }, { f: 'br', t: 'js', k: 'js', l: 'Response ✓', at: '91 ms', i: 'JS javobni o‘qidi' }] },
      ],
      end: { t: 'Cookie + CORS = uch shart', d: '1) `credentials: \'include\'`, 2) aniq `Access-Control-Allow-Origin` (`*` emas), 3) `Access-Control-Allow-Credentials: true`. Eng sodda yechim — API bitta domenda bo‘lsin.' },
    },
  ],
}
