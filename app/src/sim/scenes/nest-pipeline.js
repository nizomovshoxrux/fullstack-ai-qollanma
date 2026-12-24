// NestJS so‘rov hayot sikli
const N = {
  c: { label: 'Klient', sub: 'HTTP', icon: 'browser', x: 6, y: 36, mx: 12, my: 14, c: 'blue' },
  mw: { label: 'Middleware', sub: 'helmet, log', icon: 'layersS', x: 22, y: 36, mx: 44, my: 14 },
  g: { label: 'Guard', sub: 'kim? mumkinmi?', icon: 'shield', x: 38, y: 36, mx: 80, my: 14, c: 'coral' },
  i: { label: 'Interceptor', sub: 'oldin va keyin', icon: 'clock', x: 54, y: 36, mx: 84, my: 48, c: 'violet' },
  p: { label: 'Pipe', sub: 'validatsiya', icon: 'check', x: 70, y: 36, mx: 50, my: 48, c: 'cyan' },
  h: { label: 'Controller', sub: '+ service', icon: 'code', x: 88, y: 36, mx: 16, my: 48, c: 'teal' },
  f: { label: 'Exception filter', sub: 'xato → javob', icon: 'bug', x: 47, y: 84, mx: 50, my: 86, c: 'amber' },
}
export default {
  title: 'NestJS: so‘rov qaysi bosqichlardan o‘tadi',
  intro: '`PATCH /tasks/t_1` so‘rovi controller’ga yetguncha to‘rt “bekat”dan o‘tadi. Har birining bitta vazifasi bor. Tartib **qat’iy** — guard validatsiyadan oldin, interceptor esa controller’ni ikki tomondan o‘rab oladi.',
  facts: [['Tartib', 'middleware → guard → interceptor → pipe → controller'], ['Xato', 'istalgan joydan → exception filter']],
  watch: ['Guard rad etsa pipe ishlaydimi?', 'Interceptor necha marta ishlaydi?', 'Qaysi xato qayerda ushlanadi?'],
  nodes: N,
  seq: ['c', 'mw', 'g', 'i', 'p', 'h', 'f'],
  kinds: { req: ['So‘rov', 'amber'], res: ['Javob', 'green'], err: ['Xato', 'coral'] },
  variants: [
    {
      id: 'ok', label: 'Muvaffaqiyat',
      steps: [
        { t: 'Middleware', d: 'Express darajasidagi umumiy ishlar: xavfsizlik headerlari (`helmet`), so‘rov ID’si, log. Bu yerda hali **qaysi controller** ishlashi noma’lum.', m: [{ f: 'c', t: 'mw', k: 'req', l: 'PATCH /tasks/t_1', p: [['PATCH /tasks/t_1', ''], ['Authorization: Bearer eyJ…', 'Guard shuni tekshiradi'], ['{"status":"done"}', 'Pipe shuni tekshiradi']] }] },
        { t: 'Guard: kimsiz va mumkinmi?', d: 'JWT tekshiriladi, foydalanuvchi so‘rovga qo‘shiladi, `@Roles(\'member\')` tekshiriladi. `true` — davom, `false` — `403`.', m: [{ f: 'mw', t: 'g', k: 'req', l: 'token', set: { g: { user: 'u_7 · member' } } }] },
        { t: 'Interceptor — oldin', d: 'Interceptor controller’ni **o‘rab** oladi: shu yerda vaqt o‘lchash boshlanadi. Keyingi bosqichlar uning “ichida” bajariladi.', m: [{ f: 'g', t: 'i', k: 'req', l: '⏱ start', set: { i: { vaqt: 'boshlandi' } } }] },
        { t: 'Pipe: ma’lumot to‘g‘rimi?', d: '`ValidationPipe` tanani DTO sxemasi bilan tekshiradi: `status` faqat ruxsat etilgan qiymatlardan. Yo‘q maydonlar olib tashlanadi (`whitelist`).', m: [{ f: 'i', t: 'p', k: 'req', l: 'DTO', set: { p: { status: '"done" ✓' } } }] },
        { t: 'Controller va service', d: 'Faqat shu yerda biznes mantiq: vazifani topish, egasini tekshirish, bazada yangilash.', m: [{ f: 'p', t: 'h', k: 'req', l: 'update(t_1)', set: { h: { baza: 'UPDATE' } } }] },
        { t: 'Interceptor — keyin', d: 'Natija orqaga qaytadi. Interceptor vaqtni yozadi va javobni o‘zgartirishi mumkin (masalan, `{ data: … }` ga o‘rash).', m: [{ f: 'h', t: 'i', k: 'res', l: 'natija', set: { i: { vaqt: '18 ms' } } }, { f: 'i', t: 'c', k: 'res', l: '200 OK', i: '{"data":{"id":"t_1","status":"done"}}' }] },
      ],
      end: { t: 'Har bekatning bitta vazifasi', d: 'Kim (guard) → to‘g‘rimi (pipe) → nima qilish (service). Validatsiyani controller’ga, ruxsatni service’ga aralashtirsangiz, bir joyda unutish oson bo‘ladi.' },
    },
    {
      id: '401', label: 'Token yo‘q', bad: true,
      steps: [
        { t: 'Middleware', d: 'So‘rov tokensiz keldi.', m: [{ f: 'c', t: 'mw', k: 'req', l: 'PATCH (tokensiz)' }] },
        { t: 'Guard rad etdi', d: '`JwtAuthGuard` token topmadi va `UnauthorizedException` tashladi. Keyingi bekatlar **umuman ishlamadi** — pipe ham, baza ham.', mark: { g: 'bad' }, m: [{ f: 'mw', t: 'g', k: 'req', l: 'token yo‘q' }, { f: 'g', t: 'f', k: 'err', l: 'Unauthorized' }], ask: { q: 'Nega guard pipe’dan oldin?', o: ['Tezroq bo‘lgani uchun', 'Kirmagan odamning ma’lumotini tahlil qilish ham xavf va behuda ish'], a: 1, w: 'Avval **kim** so‘rayotganini bilamiz. Aks holda anonim odam sizning validatsiyangizni “zondlashi” mumkin.' } },
        { t: 'Filter javob yasadi', d: 'Exception filter xatoni HTTP javobga aylantirdi — RFC 9457 formatida, server ichki ma’lumotisiz.', m: [{ f: 'f', t: 'c', k: 'res', l: '401', i: 'application/problem+json', p: [['HTTP/1.1 401 Unauthorized', ''], ['WWW-Authenticate: Bearer', 'Qanday kirish kerakligi'], ['{"title":"Unauthorized","status":401}', 'Stack trace **yo‘q** — faqat logda']] }] },
      ],
      end: { t: 'Xato ham bitta yo‘ldan', d: 'Istalgan bekatda tashlangan xato exception filter’ga boradi. Shuning uchun har joyda `try/catch` yozish shart emas.' },
    },
    {
      id: '400', label: 'Yomon ma’lumot', bad: true,
      steps: [
        { t: 'Middleware va guard', d: 'Token to‘g‘ri — o‘tdi.', m: [{ f: 'c', t: 'mw', k: 'req', l: 'PATCH {"status":"DONE!!"}' }, { f: 'mw', t: 'g', k: 'req', l: 'token ✓' }, { f: 'g', t: 'i', k: 'req', l: '⏱' }] },
        { t: 'Pipe to‘xtatdi', d: '`"DONE!!"` — bunday status yo‘q. Pipe `BadRequestException` tashladi; service chaqirilmadi, baza bilmaydi.', mark: { p: 'bad' }, m: [{ f: 'i', t: 'p', k: 'req', l: '"DONE!!"' }, { f: 'p', t: 'f', k: 'err', l: 'BadRequest' }] },
        { t: 'Qaysi maydon xato', d: 'Foydalanuvchiga aniq maydon va sabab qaytadi — frontend formani belgilay oladi.', m: [{ f: 'f', t: 'c', k: 'res', l: '400', i: 'errors: [{ field: "status", … }]', p: [['HTTP/1.1 400 Bad Request', ''], ['{"errors":[{"field":"status","message":"todo, doing yoki done"}]}', 'Mashina o‘qiy oladigan xato']] }] },
      ],
      end: { t: 'Service faqat to‘g‘ri ma’lumot ko‘radi', d: 'Pipe’dan keyin tip va qiymat kafolatlangan — service ichida yana tekshirish shart emas.' },
    },
    {
      id: '404', label: 'Vazifa topilmadi', bad: true,
      steps: [
        { t: 'Hamma tekshiruvlar o‘tdi', d: 'Foydalanuvchi, ruxsat va ma’lumot to‘g‘ri.', m: [{ f: 'c', t: 'mw', k: 'req', l: 'PATCH /tasks/t_99' }, { f: 'mw', t: 'g', k: 'req', l: '✓' }, { f: 'g', t: 'i', k: 'req', l: '⏱' }, { f: 'i', t: 'p', k: 'req', l: '✓' }, { f: 'p', t: 'h', k: 'req', l: 't_99' }] },
        { t: 'Service: bunday vazifa yo‘q', d: 'Bazada yo‘q **yoki** boshqa tashkilotniki. Ikkala holatda ham `NotFoundException` — begona vazifa mavjudligini oshkor qilmaymiz.', mark: { h: 'bad' }, m: [{ f: 'h', t: 'f', k: 'err', l: 'NotFound' }, { f: 'f', t: 'c', k: 'res', l: '404' }] },
      ],
      end: { t: 'Service HTTP’ni bilmaydi', d: 'Service domen xatosini tashlaydi, filter uni HTTP’ga tarjima qiladi. Shunda service’ni navbat worker’ida ham ishlatsa bo‘ladi.' },
    },
  ],
}
