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
  title: 'Modulli monolit: bitta deploy, aniq chegaralar', nodes, kinds, intro: '**Modulli monolit** — bitta dastur, lekin ichida bo‘limlar (modullar) bor: vazifalar, tashkilotlar, xabarlar. Qoida: modul boshqasining **ichiga** (jadvallariga) qaramaydi. Gaplashishning ikki yo‘li bor: ochiq funksiyani chaqirish yoki “shunday bo‘ldi” degan xabar (**hodisa**) chiqarish.', watch: ['`work` moduli `users` jadvalini o‘zi o‘qiyaptimi?', 'Xabar yuborish ishlamay qolsa, vazifa ham saqlanmaydimi?'],
  variants: [
    { id: 'ok', label: 'Vazifa biriktirildi', steps: [
      { t: 'Public API orqali so‘rash', d: '`work` moduli `organizations` dan so‘radi: “bu odam a’zomi?” U tashqariga ochiq funksiya. A’zolar qanday saqlanishini `work` bilmaydi.', m: [{ f: 'w', t: 'o', k: 'a', l: 'isMember()' }, { f: 'o', t: 'w', k: 'a', l: 'true' }] },
      { t: 'Faqat o‘z jadvali', d: 'Vazifa o‘zining jadvaliga yozildi. Shu bilan birga “vazifa biriktirildi” degan hodisa ham yozib qo‘yildi.', m: [{ f: 'w', t: 'd', k: 'q', l: 'UPDATE tasks' }, { f: 'w', t: 'b', k: 'e', l: 'task.assigned' }] },
      { t: 'Qiziqqan modul o‘zi oladi', d: 'Xabarlar moduli hodisani ko‘rib, email yubordi. `work` bunday modul borligini **bilmaydi ham**. Ertaga statistika moduli qo‘shilsa, `work` o‘zgarmaydi.', m: [{ f: 'b', t: 'n', k: 'e', l: 'task.assigned' }, { f: 'n', t: 'n', k: 'e', l: 'Telegram' }], ask: { q: 'Qachon to‘g‘ridan-to‘g‘ri chaqiruv, qachon hodisa?', o: ['Doim hodisa', 'Javob **hozir** kerak bo‘lsa — chaqiruv, “xabar bo‘lsin” desa — hodisa', 'Doim chaqiruv'], a: 1, w: 'A’zolikni bilmasdan davom etib bo‘lmaydi — chaqiruv. Xat qachon ketishini kutish shart emas — hodisa.' } },
    ], end: { t: 'Ertaga ajratish oson', d: 'Bo‘limlar toza bo‘lsa, `notifications` ni alohida serverga chiqarish oson. Aralashib ketgan bo‘lsa, juda qiyin.' } },
    { id: 'no', label: 'Chegara buzildi', bad: true, steps: [
      { t: '“Bitta JOIN, tez-ku”', d: 'Shoshgan dasturchi `work` ichidan `users` jadvaliga to‘g‘ridan-to‘g‘ri so‘rov yozdi. Ishladi va tez.', mark: { i: 'bad' }, m: [{ f: 'w', t: 'd', k: 'no', l: 'JOIN users' }] },
      { t: 'Olti oydan keyin', d: 'Olti oydan keyin boshqa jamoa `users.name` ni ism va familiyaga bo‘ldi. Ularning testlari o‘tdi, `work` esa haqiqiy serverda yiqildi.', mark: { w: 'bad' }, m: [{ f: 'i', t: 'd', k: 'q', l: 'ALTER TABLE users' }, { f: 'd', t: 'w', k: 'no', l: 'column "name" yo‘q' }] },
      { t: 'Qoidani mashina qo‘riqlasin', d: 'Qoidani odam emas, dastur qo‘riqlasin: `dependency-cruiser` boshqa modulning ichidan import qilinsa, tekshiruvda xato beradi.', mark: { i: 'ok', w: 'ok' }, m: [{ f: 'w', t: 'i', k: 'a', l: 'getDisplayName()' }] },
    ], end: { t: 'Kelishuv yetmaydi', d: '“Kelishib oldik” yetmaydi: shoshilgan kuni hamma qoidani chetlab o‘tadi. Tekshiruv esa shoshilmaydi.' } },
  ],
}
