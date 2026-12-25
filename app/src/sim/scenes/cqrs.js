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
  title: 'CQRS: yozish yo‘li va o‘qish yo‘li', nodes, kinds, intro: 'Yozish — qoidalar haqida, o‘qish — ekran haqida. Bitta model ikkalasiga ham “o‘rtacha” mos keladi. CQRS ularni **ajratadi**.', watch: ['Doskani ko‘rsatish uchun nechta JOIN kerak bo‘ldi?', 'Yozgandan keyin o‘qisak, nima ko‘ramiz?'],
  variants: [
    { id: 'ok', label: 'Ikki yo‘l', steps: [
      { t: 'Buyruq: qoidalar bilan', d: '`CompleteTask`: ruxsat bormi, bog‘liq vazifalar yopiqmi, holat mumkinmi? Keyin normallashgan jadvallarga yozadi.', m: [{ f: 'u', t: 'c', k: 'w', l: 'vazifani yop' }, { f: 'c', t: 'w', k: 'w', l: 'UPDATE tasks' }] },
      { t: 'Proyeksiya yangilaydi', d: '“Vazifa yopildi” hodisasi. Proyeksiya doska ko‘rinishini tayyorlab qo‘yadi: nomlar, sanoqlar, avatar — hammasi bitta qatorda.', m: [{ f: 'w', t: 'p', k: 'e', l: 'TaskCompleted' }, { f: 'p', t: 'r', k: 'e', l: 'board_view' }] },
      { t: 'So‘rov: bitta qator', d: 'Doska ochildi — JOIN yo‘q, hisob yo‘q: tayyor JSON. 100 ta odam ochsa ham bir xil arzon.', m: [{ f: 'u', t: 'q', k: 'q', l: 'doskani ko‘rsat' }, { f: 'q', t: 'r', k: 'q', l: 'SELECT 1 qator' }, { f: 'r', t: 'u', via: ['q'], k: 'ok', l: 'tayyor doska' }] },
    ], end: { t: 'Uch daraja bor', d: '1) kodda alohida funksiyalar — **bepul**, deyarli doim foydali. 2) shu bazada materialized view. 3) alohida ombor — faqat o‘qish va yozish yuklamasi 100 barobar farq qilsa.' } },
    { id: 'lag', label: 'Kechikish', bad: true, steps: [
      { t: 'Yopdim — hali ochiq', d: 'Buyruq bajarildi, lekin proyeksiya 400 ms ortda. Doska eski holatni ko‘rsatdi.', mark: { r: 'bad' }, m: [{ f: 'u', t: 'c', k: 'w', l: 'vazifani yop' }, { f: 'c', t: 'w', k: 'w', l: 'UPDATE' }, { f: 'u', t: 'q', k: 'q', l: 'doska' }, { f: 'q', t: 'u', k: 'no', l: 'hali ochiq' }] },
      { t: 'Yechim: ekranda darhol', d: 'Buyruq javobida yangi holat qaytadi va UI uni **o‘zi** qo‘yadi (optimistic). Proyeksiya orqadan yetib oladi.', m: [{ f: 'c', t: 'u', k: 'ok', l: 'status: done' }, { f: 'w', t: 'p', k: 'e', l: 'TaskCompleted' }, { f: 'p', t: 'r', k: 'e', l: 'yangilandi' }], ask: { q: 'Proyeksiya kodida xato topildi: sanoqlar noto‘g‘ri. Endi nima?', o: ['Ma’lumot yo‘qoldi', 'Kodni tuzatib, ko‘rinishni **boshidan** qayta quramiz', 'Qo‘lda tuzatamiz'], a: 1, w: 'Haqiqat manbai — yozish bazasi. O‘qish jadvali — istalgan payt o‘chirib, qayta qurish mumkin bo‘lgan nusxa.' } },
    ], end: { t: 'Narxi — ikki sxema va kechikish', d: 'Doskasi oddiy ilovada CQRS’ning uchinchi darajasi — faqat qo‘shimcha ish.' } },
  ],
}
