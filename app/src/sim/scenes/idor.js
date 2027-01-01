// IDOR / BOLA: manzildagi raqamni almashtirish
const nodes = {
  a: { label: 'Ali', sub: 'tizimga kirgan', icon: 'user', x: 7, y: 50, mx: 24, my: 9, c: 'blue' },
  s: { label: 'API', sub: 'GET /invoices/:id', icon: 'server', x: 37, y: 50, mx: 74, my: 30, c: 'teal' },
  r: { label: 'Egalik tekshiruvi', sub: 'bu sizniki-mi?', icon: 'shield', x: 64, y: 14, mx: 26, my: 54, c: 'green' },
  d: { label: 'Hisob-fakturalar', sub: 'hamma mijozniki', icon: 'database', x: 92, y: 56, mx: 74, my: 84, c: 'amber' },
}
const kinds = { q: ['So‘rov', 'blue'], x: ['Begona raqam', 'coral'], ok: ['Tekshiruv', 'green'], a: ['Javob', 'amber'] }
export default {
  title: 'Raqamni o‘zgartirdi — begona hisob-faktura ochildi', nodes, kinds,
  intro: 'Mehmonxonada kalitingiz bor, demak binoga kirasiz. Lekin u **boshqa xonani** ham ochsa-chi? Ko‘p API’larda xuddi shunday: “tizimga kirganmi?” tekshiriladi, “bu narsa unikimi?” esa yo‘q. Bu xato **IDOR** yoki **BOLA** deyiladi va API’larda eng ko‘p uchraydi.',
  watch: ['Ali tizimga qonuniy kirganmi?', '403 va 404 dan qaysi biri kamroq gapiradi?'],
  variants: [
    { id: 'no', label: 'Tekshiruvsiz', bad: true, steps: [
      { t: 'O‘zining fakturasi', d: 'Ali 1041-raqamli fakturasini ochdi. Server “Ali kirganmi?” deb tekshirdi: ha.', m: [{ f: 'a', t: 's', k: 'q', l: 'GET /invoices/1041' }, { f: 's', t: 'd', k: 'q', l: 'id = 1041' }, { f: 'd', t: 'a', via: ['s'], k: 'a', l: 'Ali, 240 000 so‘m' }] },
      { t: 'Bitta raqam', d: 'U manzildagi 1041 ni **1042** ga almashtirdi. Server yana “kirganmi?” deb so‘radi: ha. Faktura kimniki ekanini esa so‘ramadi.', mark: { d: 'bad' }, m: [{ f: 'a', t: 's', k: 'x', l: 'GET /invoices/1042' }, { f: 's', t: 'd', k: 'x', l: 'id = 1042' }, { f: 'd', t: 'a', via: ['s'], k: 'x', l: 'Bekzod, telefoni, manzili' }] },
      { t: 'Qolgani — bitta sikl', d: 'Endi oddiy dastur 1 dan 50 000 gacha hammasini yuklab oladi. Hech qanday “buzish” yo‘q: har so‘rov tashqaridan butunlay to‘g‘ri ko‘rinadi.', mark: { s: 'bad' }, m: [{ f: 'a', t: 's', k: 'x', l: '1043, 1044, 1045 …', i: 'sekundiga 50 ta' }] },
    ], end: { t: 'Kirgan bo‘lish — ega bo‘lish emas', d: 'Autentifikatsiya “kim?” degan savolga javob beradi. “Shu narsa unikimi?” — alohida savol va har so‘rovda beriladi.' } },
    { id: 'ok', label: 'Egalik tekshiriladi', steps: [
      { t: 'Savol so‘rovning ichida', d: 'Baza so‘rovining o‘ziga shart qo‘shiladi: `id = 1042 AND owner = Ali`. Alohida `if` yozib, keyin unutib qo‘yish xavfi yo‘q.', mark: { r: 'ok' }, m: [{ f: 'a', t: 's', k: 'x', l: 'GET /invoices/1042' }, { f: 's', t: 'r', k: 'ok', l: 'id = 1042 va egasi Ali' }, { f: 'r', t: 'd', k: 'ok', l: 'bormi?' }] },
      { t: 'Yo‘q — 404', d: 'Bunday qator topilmadi, javob `404`. `403` desangiz, “bunday faktura **bor**, lekin sizniki emas” degan bo‘lasiz — bu ham ma’lumot.', m: [{ f: 'd', t: 'a', via: ['s'], k: 'ok', l: '404: topilmadi' }] },
      { t: 'Ketma-ketlik ham sezildi', d: 'Bir foydalanuvchi bir daqiqada 50 ta **begona** raqamni so‘radi. Haqiqiy odam bunday qilmaydi: sessiya to‘xtatildi, jurnalga yozildi.', mark: { s: 'ok' }, m: [{ f: 'a', t: 's', k: 'x', l: '1043, 1044, 1045 …', x: 'Ko‘p 404: to‘xtatildi' }], ask: { q: 'Raqam o‘rniga taxmin qilib bo‘lmaydigan UUID qo‘ysak, tekshiruv kerakmi?', o: ['Kerak emas, uni topib bo‘lmaydi', 'Kerak: havola xatda, jurnalda yoki ekran rasmida sizib chiqishi mumkin', 'UUID sekin ishlaydi'], a: 1, w: 'UUID terib chiqishni qiyinlashtiradi, lekin ruxsat o‘rnini bosmaydi.' } },
    ], end: { t: 'Har obyekt uchun: bu unikimi?', d: 'Har endpoint uchun bitta test yozing: “boshqa foydalanuvchi so‘rasa — 404”. Shu test IDOR’ni ishga tushirishdan oldin ushlaydi.' } },
  ],
}
