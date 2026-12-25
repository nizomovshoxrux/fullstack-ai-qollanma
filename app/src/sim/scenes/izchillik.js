// Izchillik darajalari: o‘qiganda nimani ko‘raman
const nodes = {
  y: { label: 'Malika', sub: 'yozadi', icon: 'user', x: 6, y: 18, mx: 20, my: 8, c: 'blue' },
  a: { label: 'Asosiy', sub: 'yozuvlar shu yerda', icon: 'database', x: 42, y: 18, mx: 50, my: 30, c: 'teal' },
  r: { label: '1-replika', sub: 'biroz ortda', icon: 'database', x: 88, y: 14, mx: 22, my: 56, c: 'gray' },
  s: { label: '2-replika', sub: 'ko‘proq ortda', icon: 'database', x: 88, y: 84, mx: 78, my: 56, c: 'gray' },
  o: { label: 'O‘quvchi', sub: 'sahifani yangilaydi', icon: 'eye', x: 34, y: 88, mx: 50, my: 88, c: 'violet' },
}
const kinds = { w: ['Yozuv', 'blue'], s: ['Nusxalash', 'amber'], q: ['O‘qish', 'violet'], ok: ['Yangi', 'green'], no: ['Eskirgan', 'coral'] }
export default {
  title: 'O‘qiganimda eskisini ko‘ramanmi?', nodes, kinds, intro: 'Ma’lumot uch joyda: asosiy baza va ikki nusxa. Yangi yozuv nusxalarga bir zumda bormaydi. Foydalanuvchiga nima **va’da** qilasiz? To‘rt daraja bor, har keyingisi qimmatroq. Bu **izchillik** (consistency) deyiladi.', watch: ['Izohlar soni kamayib ketdimi?', 'Qaysi holatda asosiy bazadan o‘qish shart?'],
  variants: [
    { id: 'ev', label: 'Eventual', steps: [
      { t: '15-izoh yozildi', d: '15-izoh yozildi. Asosiy bazada 15 ta, nusxalarda hali eskisi.', set: { a: { izoh: 15 }, r: { izoh: 14 }, s: { izoh: 13 } }, m: [{ f: 'y', t: 'a', k: 'w', l: 'izoh' }] },
      { t: 'O‘quvchi 13 ta ko‘rdi', d: 'O‘quvchi nusxadan o‘qidi va 13 tani ko‘rdi. Eskirgan, lekin **tez** va asosiy baza band bo‘lmadi. Va’da bitta: ertami-kechmi hamma joyda bir xil bo‘ladi.', m: [{ f: 'o', t: 's', k: 'q', l: 'nechta?' }, { f: 's', t: 'o', k: 'no', l: '13' }, { f: 'a', t: 's', k: 's', l: 'nusxa', set: { s: { izoh: 15 }, r: { izoh: 15 } } }] },
    ], end: { t: 'Layk, ko‘rishlar, lenta', d: '**Eventual** — “ertami-kechmi”. Layk, ko‘rishlar soni, yangiliklar uchun yetadi: bir necha soniya eski sonni hech kim sezmaydi.' } },
    { id: 'mono', label: 'Monotonic', steps: [
      { t: 'Vaqt orqaga ketdi', d: 'Sahifa birinchi safar 15 ta, yangilaganda 13 ta ko‘rsatdi, chunki ikki xil nusxadan o‘qildi. Odam o‘ylaydi: “izohimni o‘chirib tashlashibdi”.', set: { a: { izoh: 15 }, r: { izoh: 15 }, s: { izoh: 13 } }, mark: { s: 'bad' }, m: [{ f: 'o', t: 'r', k: 'q', l: '1-o‘qish' }, { f: 'r', t: 'o', k: 'ok', l: '15' }, { f: 'o', t: 's', k: 'q', l: '2-o‘qish' }, { f: 's', t: 'o', k: 'no', l: '13' }] },
      { t: 'Bitta nusxaga bog‘lash', d: 'Yechim: bitta odam doim **bitta nusxadan** o‘qiydi. Eski bo‘lishi mumkin, lekin orqaga ketmaydi.', mark: { r: 'ok' }, m: [{ f: 'o', t: 'r', k: 'q', l: 'doim 1-replika' }, { f: 'r', t: 'o', k: 'ok', l: '15' }] },
    ], end: { t: 'Arzon va juda foydali', d: '**Monotonic** — “ko‘rganing orqaga qaytmaydi”. Deyarli tekin: faqat odamni doim bitta nusxaga yo‘naltirish kerak.' } },
    { id: 'ryw', label: 'O‘z yozuvim', steps: [
      { t: '“Saqlanmadi-ku!”', d: 'Malika izoh yozdi, sahifa yangilandi, izohi yo‘q: nusxaga hali yetmagan. U **yana** yozadi va izoh ikkita bo‘ladi.', set: { a: { izoh: 15 }, r: { izoh: 14 } }, m: [{ f: 'y', t: 'a', k: 'w', l: 'izoh' }, { f: 'y', t: 'r', via: ['a'], k: 'q', l: 'ro‘yxat' }, { f: 'r', t: 'y', via: ['a'], k: 'no', l: '14 — meniki yo‘q' }] },
      { t: 'Yozgandan keyin — asosiydan', d: 'Yechim: yozgan odam keyingi 5 soniya asosiy bazadan o‘qiydi, qolganlar nusxadan.', mark: { a: 'ok' }, m: [{ f: 'y', t: 'a', k: 'q', l: 'ro‘yxat' }, { f: 'a', t: 'y', k: 'ok', l: '15 — meniki bor' }], ask: { q: 'Uning izohini **boshqa** odam 3 soniya ko‘rmay tursa, bu xatomi?', o: ['Ha, albatta', 'Yo‘q: va’da faqat yozgan odamning o‘ziga berilgan', 'Bazani almashtirish kerak'], a: 1, w: 'U izoh borligini bilmaydi ham. Kimga nima va’da qilinganini ajratsangiz, ko‘p pul tejaysiz.' } },
    ], end: { t: 'Profil, izoh, sozlama', d: '**Read-your-writes** — “o‘z yozganingni ko‘rasan”. Profil, izoh, sozlama — foydalanuvchi o‘zi o‘zgartirgan hamma narsada shu bo‘lsin.' } },
    { id: 'st', label: 'Strong', steps: [
      { t: 'Pul: eskisi mumkin emas', d: 'Hisobda 100 000 so‘m. Ikki telefondan bir vaqtda 80 000 dan yechilmoqchi.', set: { a: { qoldiq: '100 000' } }, m: [{ f: 'y', t: 'a', k: 'w', l: '−80 000' }, { f: 'o', t: 'a', k: 'w', l: '−80 000' }] },
      { t: 'Bittasi kutdi va rad etildi', d: 'Hammasi asosiy bazada va navbat bilan. Ikkinchisi birinchisi tugashini kutdi, 20 000 qolganini ko‘rdi va rad etildi.', mark: { a: 'ok', r: 'off', s: 'off' }, m: [{ f: 'a', t: 'y', k: 'ok', l: 'yechildi', set: { a: { qoldiq: '20 000' } } }, { f: 'a', t: 'o', k: 'no', l: 'mablag‘ yetarli emas' }] },
    ], end: { t: 'Eng qimmat daraja', d: '**Strong** — “har doim eng yangisi”. Kutish bor va asosiy baza o‘chsa, xizmat to‘xtaydi. Faqat pul, ombordagi qoldiq, o‘rindiq uchun.' } },
  ],
}
