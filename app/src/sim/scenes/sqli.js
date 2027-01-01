// SQL injeksiya: matn buyruqqa aylanadi
const nodes = {
  h: { label: 'Qidiruv maydoni', sub: 'foydalanuvchi yozadi', icon: 'browser', x: 7, y: 48, mx: 24, my: 9, c: 'blue' },
  s: { label: 'API', sub: 'so‘rovni tuzadi', icon: 'server', x: 36, y: 48, mx: 74, my: 30, c: 'teal' },
  q: { label: 'SQL matni', sub: 'bazaga ketadigan gap', icon: 'file', x: 64, y: 14, mx: 26, my: 54, c: 'violet' },
  d: { label: 'Baza', sub: 'tasks jadvali', icon: 'database', x: 92, y: 52, mx: 74, my: 84, c: 'amber' },
}
const kinds = { q: ['So‘rov', 'blue'], x: ['Hujum', 'coral'], ok: ['To‘g‘ri', 'green'], a: ['Natija', 'amber'] }
export default {
  title: 'SQL injeksiya: matn buyruqqa aylandi', nodes, kinds,
  intro: 'Baza bilan SQL tilida gaplashiladi. Dastur foydalanuvchi yozgan matnni shu gapning **ichiga** qo‘shib yuborsa, baza qaysi joyi sizniki, qaysi joyi begonaniki ekanini ajrata olmaydi. Xuddi sizning xatingizga birov o‘z gapini qo‘shib yozgandek.',
  watch: ['Bitta qo‘shtirnoq nimani o‘zgartirdi?', 'Parametrda o‘sha matn nega zararsiz?'],
  variants: [
    { id: 'no', label: 'Matnni qo‘shib yozish', bad: true, steps: [
      { t: 'Oddiy qidiruv', d: 'Foydalanuvchi `hisobot` deb yozdi. Dastur tayyor gapning o‘rtasiga shu so‘zni qo‘ydi. Hammasi joyida.', m: [{ f: 'h', t: 's', k: 'q', l: 'hisobot' }, { f: 's', t: 'q', k: 'q', l: 'title = \'hisobot\'' }, { f: 'q', t: 'd', k: 'q', l: 'SELECT … title = \'hisobot\'' }, { f: 'd', t: 'h', via: ['s'], k: 'a', l: '2 ta vazifa' }] },
      { t: 'Bitta qo‘shtirnoq', d: 'Endi matn ichida **qo‘shtirnoq** bor. U dasturchi ochgan qo‘shtirnoqni yopib qo‘ydi. Qolgani esa qidiruv so‘zi emas, **buyruqning davomi** bo‘lib qoldi.', m: [{ f: 'h', t: 's', k: 'x', l: 'x\' OR 1=1 --' }, { f: 's', t: 'q', k: 'x', l: 'title = \'x\' OR 1=1 --\'' }] },
      { t: 'Shart doim to‘g‘ri', d: '`1=1` har doim to‘g‘ri, demak baza **hamma qatorni** qaytaradi: boshqa tashkilotlarnikini ham. Xuddi shu usulda jadvalni o‘qish, o‘zgartirish va o‘chirish mumkin.', mark: { d: 'bad', h: 'bad' }, m: [{ f: 'q', t: 'd', k: 'x', l: '… OR 1=1' }, { f: 'd', t: 'h', via: ['s'], k: 'x', l: '12 480 ta vazifa', i: 'hammaniki' }] },
    ], end: { t: 'Aybdor — qo‘shib yozish', d: 'Muammo foydalanuvchi “yomon belgi” yozganida emas. Muammo dastur uning matnini **buyruqning bir qismi** qilib yuborganida.' } },
    { id: 'ok', label: 'Parametr bilan', steps: [
      { t: 'Gap alohida, qiymat alohida', d: 'Bazaga avval gapning o‘zi ketadi: `title = $1`. “`$1` o‘rnida bir qiymat bo‘ladi” degani. Gap shu zahoti **o‘qib bo‘lindi**, endi uni o‘zgartirib bo‘lmaydi.', mark: { q: 'ok' }, m: [{ f: 's', t: 'q', k: 'ok', l: 'title = $1' }, { f: 'q', t: 'd', k: 'ok', l: 'Gap tayyor, qiymat kutyapti' }] },
      { t: 'O‘sha hujum', d: 'Hujumchi o‘sha matnni yozdi. Baza uni **shunchaki matn** deb oldi: nomi aynan shunday bo‘lgan vazifa qidirdi.', m: [{ f: 'h', t: 's', k: 'x', l: 'x\' OR 1=1 --' }, { f: 's', t: 'd', k: 'ok', l: '$1 = “x\' OR 1=1 --”', i: 'faqat qiymat' }, { f: 'd', t: 'h', via: ['s'], k: 'ok', l: '0 ta vazifa' }], ask: { q: 'Qo‘shtirnoqlarni o‘zimiz o‘chirib tashlasak-chi?', o: ['Yetarli, shunday qilish kerak', 'Yetmaydi: boshqa yozilish usullari bor, `O\'Brien` degan ism ham buziladi', 'Parametr bilan bir xil'], a: 1, w: 'Yomon belgilarni ro‘yxatlab bo‘lmaydi. Parametr esa belgilarni umuman ahamiyatsiz qilib qo‘yadi.' } },
      { t: 'Zarar ham cheklangan', d: 'Qo‘shimcha to‘siq: dastur bazaga kam ruxsatli hisob bilan ulanadi. U `DROP TABLE` qila olmaydi, faqat o‘ziga kerakli jadvallarni o‘qiydi.', mark: { d: 'ok' } },
    ], end: { t: 'Bir qoida: ma’lumot va buyruq aralashmaydi', d: 'SQL’da — parametr, terminalda — argumentlar ro‘yxati, HTML’da — matn sifatida chiqarish. Hamma injeksiyaning davosi bitta.' } },
  ],
}
