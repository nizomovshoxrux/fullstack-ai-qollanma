// CQRS: yozish va o‘qish modellari
const nodes = {
  u: { label: 'Foydalanuvchi', sub: 'doska', icon: 'browser', x: 6, y: 50, mx: 22, my: 9, c: 'blue' },
  c: { label: 'Yozish modeli', sub: 'qoidalar', icon: 'shield', x: 36, y: 14, mx: 76, my: 26, c: 'teal' },
  w: { label: 'Yozish bazasi', sub: 'normallashgan', icon: 'database', x: 72, y: 14, mx: 76, my: 52, c: 'teal' },
  p: { label: 'Proyeksiya', sub: 'hodisani tinglaydi', icon: 'loop', x: 94, y: 52, mx: 50, my: 74, c: 'amber' },
  r: { label: 'O‘qish jadvali', sub: 'tayyor ko‘rinish', icon: 'table', x: 60, y: 88, mx: 24, my: 90, c: 'violet' },
  q: { label: 'O‘qish modeli', sub: 'qoidasiz', icon: 'eye', x: 28, y: 88, mx: 24, my: 58, c: 'violet' },
}
const kinds = { w: ['Buyruq', 'teal'], e: ['Hodisa', 'amber'], q: ['So‘rov', 'violet'], ok: ['Javob', 'green'], no: ['Eskirgan', 'coral'] }
export default {
  title: 'CQRS: yozish yo‘li va o‘qish yo‘li', nodes, kinds, intro: 'Yozishda qoidalar muhim: ruxsat bormi, holat to‘g‘rimi? O‘qishda esa tezlik muhim: ekranga hammasi tayyor holda kerak. **CQRS** — shu ikki ishni alohida qilish. O‘qish uchun oldindan tayyorlangan alohida jadval tutiladi.', watch: ['Doskani ko‘rsatish uchun nechta jadval o‘qildi?', 'Yozgan zahoti o‘qisak, nimani ko‘ramiz?'],
  variants: [
    { id: 'ok', label: 'Ikki yo‘l', steps: [
      { t: 'Buyruq: qoidalar bilan', d: '“Vazifani yop” buyrug‘i keldi. Ruxsat va qoidalar tekshirildi, keyin asosiy jadvallarga yozildi.', m: [{ f: 'u', t: 'c', k: 'w', l: 'vazifani yop' }, { f: 'c', t: 'w', k: 'w', l: 'UPDATE tasks' }] },
      { t: 'Proyeksiya yangilaydi', d: '“Vazifa yopildi” degan voqea chiqdi. Alohida dastur (**proyeksiya**) uni eshitib, doska uchun tayyor jadvalni yangiladi: nomlar, sonlar, rasmlar — hammasi bitta qatorda.', m: [{ f: 'w', t: 'p', k: 'e', l: 'TaskCompleted' }, { f: 'p', t: 'r', k: 'e', l: 'board_view' }] },
      { t: 'So‘rov: bitta qator', d: 'Doska ochildi: bitta tayyor qator o‘qildi, hech narsa hisoblanmadi. 100 odam ochsa ham arzon.', m: [{ f: 'u', t: 'q', k: 'q', l: 'doskani ko‘rsat' }, { f: 'q', t: 'r', k: 'q', l: 'SELECT 1 qator' }, { f: 'r', t: 'u', via: ['q'], k: 'ok', l: 'tayyor doska' }] },
    ], end: { t: 'Uch daraja bor', d: 'Uch daraja bor: kodda alohida funksiyalar (**tekin**, deyarli doim foydali); shu bazada tayyor jadval; alohida baza — faqat o‘qish yozishdan yuz barobar ko‘p bo‘lsa.' } },
    { id: 'lag', label: 'Kechikish', bad: true, steps: [
      { t: 'Yopdim — hali ochiq', d: 'Vazifa yopildi, lekin tayyor jadval 0,4 soniya kechikib yangilanadi. Doska hali eskisini ko‘rsatdi.', mark: { r: 'bad' }, m: [{ f: 'u', t: 'c', k: 'w', l: 'vazifani yop' }, { f: 'c', t: 'w', k: 'w', l: 'UPDATE' }, { f: 'u', t: 'q', k: 'q', l: 'doska' }, { f: 'q', t: 'u', k: 'no', l: 'hali ochiq' }] },
      { t: 'Yechim: ekranda darhol', d: 'Yechim: ekran natijani **o‘zi darhol** ko‘rsatadi, jadval orqadan yetib oladi.', m: [{ f: 'c', t: 'u', k: 'ok', l: 'status: done' }, { f: 'w', t: 'p', k: 'e', l: 'TaskCompleted' }, { f: 'p', t: 'r', k: 'e', l: 'yangilandi' }], ask: { q: 'Tayyor jadvalni quradigan kodda xato topildi: sonlar noto‘g‘ri. Endi nima?', o: ['Ma’lumot yo‘qoldi', 'Kodni tuzatib, tayyor jadvalni **boshidan** quramiz', 'Qo‘lda tuzatamiz'], a: 1, w: 'Haqiqiy ma’lumot — asosiy jadvallarda. Tayyor jadval — nusxa, uni istalgan payt o‘chirib, qayta qursa bo‘ladi.' } },
    ], end: { t: 'Narxi — ikki sxema va kechikish', d: 'Narxi: ikki xil jadval va kechikish. Oddiy ilovaga birinchi darajasi yetadi.' } },
  ],
}
