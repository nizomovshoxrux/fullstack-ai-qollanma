// Modulli monolit: modullar orasidagi ruxsat etilgan yo‘llar
const nodes = {
  i: { label: 'identity', sub: 'users, auth', icon: 'key', x: 10, y: 18, mx: 22, my: 9, c: 'violet' },
  o: { label: 'organizations', sub: 'a’zolar, rollar', icon: 'user', x: 10, y: 86, mx: 76, my: 24, c: 'blue' },
  w: { label: 'work', sub: 'projects, tasks', icon: 'list', x: 46, y: 50, mx: 26, my: 46, c: 'teal' },
  b: { label: 'Hodisalar', sub: 'outbox', icon: 'queue', x: 74, y: 16, mx: 76, my: 62, c: 'amber' },
  n: { label: 'notifications', sub: 'e-pochta, Telegram', icon: 'mail', x: 92, y: 66, mx: 28, my: 84, c: 'green' },
  d: { label: 'Baza', sub: 'bitta, sxemalar alohida', icon: 'database', x: 52, y: 95, mx: 74, my: 94, c: 'gray' },
}
const kinds = { a: ['Public API', 'blue'], e: ['Hodisa', 'amber'], q: ['O‘z jadvali', 'gray'], no: ['Taqiqlangan', 'coral'] }
export default {
  title: 'Modulli monolit: bitta deploy, aniq chegaralar', nodes, kinds, intro: 'Hammasi bitta jarayonda ishlaydi, lekin modullar bir-birining **ichiga** qaramaydi. Ikki yo‘l bor: ommaviy funksiya va hodisa.', watch: ['`work` moduli `users` jadvalini o‘qiyaptimi?', 'Xabarnoma yiqilsa, vazifa ham yiqiladimi?'],
  variants: [
    { id: 'ok', label: 'Vazifa biriktirildi', steps: [
      { t: 'Public API orqali so‘rash', d: '`organizations.isMember(orgId, userId)` — modul eksport qilgan funksiya. Ichida jadval qanday — `work` bilmaydi.', m: [{ f: 'w', t: 'o', k: 'a', l: 'isMember()' }, { f: 'o', t: 'w', k: 'a', l: 'true' }] },
      { t: 'Faqat o‘z jadvali', d: '`tasks` ga yozdi. Shu tranzaksiyada hodisa ham outbox’ga tushdi.', m: [{ f: 'w', t: 'd', k: 'q', l: 'UPDATE tasks' }, { f: 'w', t: 'b', k: 'e', l: 'task.assigned' }] },
      { t: 'Qiziqqan modul o‘zi oladi', d: '`work` xabarnomalar borligini **bilmaydi**. Ertaga analitika ham shu hodisani tinglashi mumkin — `work` ga tegmasdan.', m: [{ f: 'b', t: 'n', k: 'e', l: 'task.assigned' }, { f: 'n', t: 'n', k: 'e', l: 'Telegram' }], ask: { q: 'Qachon to‘g‘ridan-to‘g‘ri chaqiruv, qachon hodisa?', o: ['Doim hodisa', 'Javob **hozir** kerak bo‘lsa — chaqiruv, “xabar bo‘lsin” desa — hodisa', 'Doim chaqiruv'], a: 1, w: 'A’zolikni tekshirmasdan davom etib bo‘lmaydi — chaqiruv. Xat ketishini kutish shart emas — hodisa.' } },
    ], end: { t: 'Ertaga ajratish oson', d: 'Chegaralar toza bo‘lsa, `notifications` ni alohida servisga chiqarish — bir haftalik ish. Aralashib ketgan bo‘lsa — bir yillik.' } },
    { id: 'no', label: 'Chegara buzildi', bad: true, steps: [
      { t: '“Bitta JOIN, tez-ku”', d: '`work` moduli `users` jadvaliga SQL yozdi. Ishladi, tez.', mark: { i: 'bad' }, m: [{ f: 'w', t: 'd', k: 'no', l: 'JOIN users' }] },
      { t: 'Olti oydan keyin', d: '`identity` jamoasi `users.name` ni ikkiga bo‘ldi: ism va familiya. O‘z testlari yashil. `work` esa production’da yiqildi.', mark: { w: 'bad' }, m: [{ f: 'i', t: 'd', k: 'q', l: 'ALTER TABLE users' }, { f: 'd', t: 'w', k: 'no', l: 'column "name" yo‘q' }] },
      { t: 'Qoidani mashina qo‘riqlasin', d: '`eslint-plugin-boundaries` yoki `dependency-cruiser`: boshqa modulning ichidan import — CI’da xato. Bazada esa har modulga alohida **sxema**.', mark: { i: 'ok', w: 'ok' }, m: [{ f: 'w', t: 'i', k: 'a', l: 'getDisplayName()' }] },
    ], end: { t: 'Kelishuv yetmaydi', d: 'Shoshilinch kunda hamma qoidani chetlab o‘tadi. CI esa shoshilmaydi.' } },
  ],
}
