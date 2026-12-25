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
  title: 'O‘qiganimda nimani ko‘raman?', nodes, kinds, intro: 'Ma’lumot uch joyda. Nusxalar bir zumda tenglashmaydi. To‘rt daraja — foydalanuvchiga to‘rt xil **va’da**; har biri oldingisidan qimmatroq.', watch: ['Izohlar soni orqaga ketdimi?', 'Qaysi daraja uchun asosiy bazaga borish shart?'],
  variants: [
    { id: 'ev', label: 'Eventual', steps: [
      { t: '15-izoh yozildi', d: 'Asosiy bazada 15 ta. Replikalarga nusxa yo‘lda.', set: { a: { izoh: 15 }, r: { izoh: 14 }, s: { izoh: 13 } }, m: [{ f: 'y', t: 'a', k: 'w', l: 'izoh' }] },
      { t: 'O‘quvchi 13 ta ko‘rdi', d: 'Istalgan nusxadan o‘qiydi. Eskirgan, lekin **tez** va replika uzilsa ham ishlaydi. Va’da bitta: yozuvlar to‘xtasa, hammasi oxir-oqibat tenglashadi.', m: [{ f: 'o', t: 's', k: 'q', l: 'nechta?' }, { f: 's', t: 'o', k: 'no', l: '13' }, { f: 'a', t: 's', k: 's', l: 'nusxa', set: { s: { izoh: 15 }, r: { izoh: 15 } } }] },
    ], end: { t: 'Layk, ko‘rishlar, lenta', d: 'Bir necha soniya eski son — hech kim sezmaydi. Eng arzon va eng chidamli daraja.' } },
    { id: 'mono', label: 'Monotonic', steps: [
      { t: 'Vaqt orqaga ketdi', d: 'Bir yangilashda 15 ta, keyingisida 13 ta. Foydalanuvchi: “izohimni o‘chirib tashlashibdi”.', set: { a: { izoh: 15 }, r: { izoh: 15 }, s: { izoh: 13 } }, mark: { s: 'bad' }, m: [{ f: 'o', t: 'r', k: 'q', l: '1-o‘qish' }, { f: 'r', t: 'o', k: 'ok', l: '15' }, { f: 'o', t: 's', k: 'q', l: '2-o‘qish' }, { f: 's', t: 'o', k: 'no', l: '13' }] },
      { t: 'Bitta nusxaga bog‘lash', d: 'Shu odam doim **o‘sha** replikadan o‘qiydi (masalan, `user_id` xeshi bo‘yicha). Eskirgan bo‘lishi mumkin, lekin hech qachon orqaga qaytmaydi.', mark: { r: 'ok' }, m: [{ f: 'o', t: 'r', k: 'q', l: 'doim 1-replika' }, { f: 'r', t: 'o', k: 'ok', l: '15' }] },
    ], end: { t: 'Arzon va juda foydali', d: 'Deyarli tekin: faqat so‘rovni yo‘naltirish qoidasi.' } },
    { id: 'ryw', label: 'O‘z yozuvim', steps: [
      { t: '“Saqlanmadi-ku!”', d: 'Malika izoh yozdi, sahifa yangilandi — izohi yo‘q. Replikaga hali yetmagan. U **yana** bosadi: ikkita izoh.', set: { a: { izoh: 15 }, r: { izoh: 14 } }, m: [{ f: 'y', t: 'a', k: 'w', l: 'izoh' }, { f: 'y', t: 'r', via: ['a'], k: 'q', l: 'ro‘yxat' }, { f: 'r', t: 'y', via: ['a'], k: 'no', l: '14 — meniki yo‘q' }] },
      { t: 'Yozgandan keyin — asosiydan', d: 'Yozgan odam keyingi 5 soniya asosiy bazadan o‘qiydi. Qolganlar — replikadan. Yoki `WAIT FOR LSN`: replika yetib olishini kutish (PostgreSQL 19).', mark: { a: 'ok' }, m: [{ f: 'y', t: 'a', k: 'q', l: 'ro‘yxat' }, { f: 'a', t: 'y', k: 'ok', l: '15 — meniki bor' }], ask: { q: 'Izohini **boshqa** odam 3 soniya ko‘rmay tursa, bu xatomi?', o: ['Ha, albatta', 'Yo‘q: bu darajada va’da faqat yozganning o‘ziga berilgan', 'Bazani almashtirish kerak'], a: 1, w: 'U izoh borligini hali bilmaydi ham. Kimga nima va’da qilinganini ajratish — eng ko‘p pul tejaydigan qaror.' } },
    ], end: { t: 'Profil, izoh, sozlama', d: 'Foydalanuvchi o‘zgartirgan har narsada kamida shu daraja bo‘lsin.' } },
    { id: 'st', label: 'Strong', steps: [
      { t: 'Pul: eskisi mumkin emas', d: 'Qoldiq 100 000. Ikki qurilmadan bir vaqtda 80 000 so‘m yechilyapti.', set: { a: { qoldiq: '100 000' } }, m: [{ f: 'y', t: 'a', k: 'w', l: '−80 000' }, { f: 'o', t: 'a', k: 'w', l: '−80 000' }] },
      { t: 'Bittasi kutdi va rad etildi', d: 'Hamma o‘qish va yozish asosiy bazada, qulf bilan. Ikkinchisi yangilangan qoldiqni ko‘rdi: 20 000 — yetmaydi.', mark: { a: 'ok', r: 'off', s: 'off' }, m: [{ f: 'a', t: 'y', k: 'ok', l: 'yechildi', set: { a: { qoldiq: '20 000' } } }, { f: 'a', t: 'o', k: 'no', l: 'mablag‘ yetarli emas' }] },
    ], end: { t: 'Eng qimmat daraja', d: 'Kutish bor, asosiy baza uzilsa — xizmat ham to‘xtaydi. Faqat pul, ombor qoldig‘i, o‘rin va qulf uchun.' } },
  ],
}
