// NestJS so‘rov hayot sikli
const N = {
  c: { label: 'Klient', sub: 'HTTP', icon: 'browser', x: 6, y: 36, mx: 9, my: 14, c: 'blue' },
  mw: { label: 'Middleware', sub: 'helmet, log', icon: 'layersS', x: 22, y: 36, mx: 42, my: 14 },
  g: { label: 'Guard', sub: 'kim? mumkinmi?', icon: 'shield', x: 38, y: 36, mx: 86, my: 18, c: 'coral' },
  i: { label: 'Interceptor', sub: 'oldin va keyin', icon: 'clock', x: 54, y: 36, mx: 84, my: 48, c: 'violet' },
  p: { label: 'Pipe', sub: 'validatsiya', icon: 'check', x: 70, y: 36, mx: 50, my: 48, c: 'cyan' },
  h: { label: 'Controller', sub: '+ service', icon: 'code', x: 88, y: 36, mx: 16, my: 48, c: 'teal' },
  f: { label: 'Exception filter', sub: 'xato → javob', icon: 'bug', x: 47, y: 84, mx: 50, my: 86, c: 'amber' },
}
export default {
  title: 'NestJS’da so‘rov qaysi bosqichlardan o‘tadi',
  intro: 'So‘rov sizning kodingizga yetguncha bir necha bosqichdan o‘tadi. Har biri bitta savolga javob beradi:\n**Middleware:** umumiy ishlar — jurnal, himoya headerlari.\n**Guard:** kim so‘rayapti va mumkinmi?\n**Interceptor:** ishdan oldin va keyin nima qilish kerak?\n**Pipe:** kelgan ma’lumot to‘g‘rimi?\n**Filter:** xato bo‘lsa, qanday javob qaytadi?',
  facts: [['Tartib', 'middleware → guard → interceptor → pipe → controller'], ['Xato', 'istalgan joydan → exception filter']],
  watch: ['Guard o‘tkazmasa, pipe ishlaydimi?', 'Interceptor necha marta ishlaydi?', 'Qaysi xato qaysi bosqichda to‘xtadi?'],
  nodes: N,
  seq: ['c', 'mw', 'g', 'i', 'p', 'h', 'f'],
  kinds: { req: ['So‘rov', 'amber'], res: ['Javob', 'green'], err: ['Xato', 'coral'] },
  variants: [
    {
      id: 'ok', label: 'Muvaffaqiyat',
      steps: [
        { t: 'Middleware', d: 'Umumiy ishlar bajarildi: himoya headerlari qo‘shildi, so‘rovga raqam berildi, jurnalga yozildi. Bu yerda hali **qaysi metod** ishlashi noma’lum.', m: [{ f: 'c', t: 'mw', k: 'req', l: 'PATCH /tasks/t_1', p: [['PATCH /tasks/t_1', ''], ['Authorization: Bearer eyJ…', 'Guard shuni tekshiradi'], ['{"status":"done"}', 'Pipe shuni tekshiradi']] }] },
        { t: 'Guard: kimsiz va mumkinmi?', d: 'Guard tokenni tekshirdi, kim ekanini aniqladi va roli yetarli ekanini ko‘rdi. O‘tkazdi. O‘tkazmasa, `403` qaytardi.', m: [{ f: 'mw', t: 'g', k: 'req', l: 'token', set: { g: { user: 'u_7 · member' } } }] },
        { t: 'Interceptor — oldin', d: 'Interceptor vaqtni belgilab qo‘ydi. U ishni **o‘rab** oladi: hozir “oldin” qismi, javob qaytayotganda “keyin” qismi ishlaydi.', m: [{ f: 'g', t: 'i', k: 'req', l: '⏱ start', set: { i: { vaqt: 'boshlandi' } } }] },
        { t: 'Pipe: ma’lumot to‘g‘rimi?', d: 'Pipe yuborilgan ma’lumotni tekshirdi: `status` faqat ruxsat berilgan qiymatlardan biri. Ortiqcha maydonlar olib tashlandi.', m: [{ f: 'i', t: 'p', k: 'req', l: 'DTO', set: { p: { status: '"done" ✓' } } }] },
        { t: 'Controller va service', d: 'Endigina sizning kodingiz ishladi: vazifani topdi, o‘zgartirdi, bazaga yozdi.', m: [{ f: 'p', t: 'h', k: 'req', l: 'update(t_1)', set: { h: { baza: 'UPDATE' } } }] },
        { t: 'Interceptor — keyin', d: 'Javob orqaga qaytdi. Interceptor ketgan vaqtni jurnalga yozdi. Javobni o‘zgartirishi ham mumkin edi.', m: [{ f: 'h', t: 'i', k: 'res', l: 'natija', set: { i: { vaqt: '18 ms' } } }, { f: 'i', t: 'c', k: 'res', l: '200 OK', i: '{"data":{"id":"t_1","status":"done"}}' }] },
      ],
      end: { t: 'Har bosqichning bitta vazifasi', d: 'Kim → to‘g‘rimi → nima qilish. Har bosqich faqat o‘z ishini qilsa, biror tekshiruv unutilib qolmaydi.' },
    },
    {
      id: '401', label: 'Token yo‘q', bad: true,
      steps: [
        { t: 'Middleware', d: 'So‘rov tokensiz keldi.', m: [{ f: 'c', t: 'mw', k: 'req', l: 'PATCH (tokensiz)' }] },
        { t: 'Guard rad etdi', d: 'Guard token topmadi va “kirilmagan” degan xato tashladi. Keyingi bosqichlar **umuman ishlamadi**: na tekshiruv, na baza.', mark: { g: 'bad' }, m: [{ f: 'mw', t: 'g', k: 'req', l: 'token yo‘q' }, { f: 'g', t: 'f', k: 'err', l: 'Unauthorized' }], ask: { q: 'Nega guard pipe’dan oldin?', o: ['Tezroq bo‘lgani uchun', 'Kirmagan odamning ma’lumotini tahlil qilish ham xavf va behuda ish'], a: 1, w: 'Avval **kim** so‘rayotganini bilamiz. Aks holda notanish odam turli ma’lumot yuborib, API’ngiz qanday tuzilganini o‘rganib oladi.' } },
        { t: 'Filter javob yasadi', d: 'Xato exception filter’ga bordi va u tushunarli javobga aylantirdi: 401. Ichki tafsilotlar unga qo‘shilmaydi.', m: [{ f: 'f', t: 'c', k: 'res', l: '401', i: 'application/problem+json', p: [['HTTP/1.1 401 Unauthorized', ''], ['WWW-Authenticate: Bearer', 'Qanday kirish kerakligi'], ['{"title":"Unauthorized","status":401}', 'Stack trace **yo‘q** — faqat logda']] }] },
      ],
      end: { t: 'Xato ham bitta yo‘ldan', d: 'Qaysi bosqichda xato bo‘lsa ham, u filter’ga boradi. Shuning uchun har joyda `try/catch` yozish shart emas.' },
    },
    {
      id: '400', label: 'Yomon ma’lumot', bad: true,
      steps: [
        { t: 'Middleware va guard', d: 'Token to‘g‘ri, guard o‘tkazdi.', m: [{ f: 'c', t: 'mw', k: 'req', l: 'PATCH {"status":"DONE!!"}' }, { f: 'mw', t: 'g', k: 'req', l: 'token ✓' }, { f: 'g', t: 'i', k: 'req', l: '⏱' }] },
        { t: 'Pipe to‘xtatdi', d: '`"DONE!!"` — bunday holat yo‘q. Pipe xato tashladi: kodingiz ishlamadi, bazaga so‘rov ketmadi.', mark: { p: 'bad' }, m: [{ f: 'i', t: 'p', k: 'req', l: '"DONE!!"' }, { f: 'p', t: 'f', k: 'err', l: 'BadRequest' }] },
        { t: 'Qaysi maydon xato', d: 'Javobda qaysi maydon va nega xato ekani yozilgan. Sayt o‘sha maydonni qizil qilib ko‘rsatadi.', m: [{ f: 'f', t: 'c', k: 'res', l: '400', i: 'errors: [{ field: "status", … }]', p: [['HTTP/1.1 400 Bad Request', ''], ['{"errors":[{"field":"status","message":"todo, doing yoki done"}]}', 'Mashina o‘qiy oladigan xato']] }] },
      ],
      end: { t: 'Service faqat to‘g‘ri ma’lumot ko‘radi', d: 'Pipe’dan o‘tgan ma’lumot to‘g‘ri ekani aniq. Kodingizda uni yana tekshirmaysiz.' },
    },
    {
      id: '404', label: 'Vazifa topilmadi', bad: true,
      steps: [
        { t: 'Hamma tekshiruvlar o‘tdi', d: 'Foydalanuvchi, ruxsat va ma’lumot — hammasi to‘g‘ri.', m: [{ f: 'c', t: 'mw', k: 'req', l: 'PATCH /tasks/t_99' }, { f: 'mw', t: 'g', k: 'req', l: '✓' }, { f: 'g', t: 'i', k: 'req', l: '⏱' }, { f: 'i', t: 'p', k: 'req', l: '✓' }, { f: 'p', t: 'h', k: 'req', l: 't_99' }] },
        { t: 'Service: bunday vazifa yo‘q', d: 'Bunday vazifa bazada yo‘q **yoki** boshqa tashkilotniki. Ikkalasida ham “topilmadi” deymiz: birovniki borligini aytib qo‘ymaymiz.', mark: { h: 'bad' }, m: [{ f: 'h', t: 'f', k: 'err', l: 'NotFound' }, { f: 'f', t: 'c', k: 'res', l: '404' }] },
      ],
      end: { t: 'Service HTTP’ni bilmaydi', d: 'Servis shunchaki “topilmadi” degan xato tashlaydi, uni 404 ga filter aylantiradi. Shuning uchun servisni saytsiz, orqa fondagi ishda ham ishlatsa bo‘ladi.' },
    },
  ],
}
