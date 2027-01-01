// Deepfake qo‘ng‘iroq: direktor ovozi bilan pul so‘rash
const nodes = {
  h: { label: 'Firibgar', sub: 'AI ovoz va yuz', icon: 'hood', x: 7, y: 20, mx: 24, my: 9, c: 'coral' },
  b: { label: 'Buxgalter', sub: 'Malika', icon: 'user', x: 42, y: 50, mx: 74, my: 28, c: 'blue' },
  d: { label: 'Haqiqiy direktor', sub: 'yig‘ilishda', icon: 'phone', x: 8, y: 90, mx: 26, my: 52, c: 'green' },
  i: { label: 'Ikkinchi xodim', sub: 'tasdiqlaydi', icon: 'user', x: 74, y: 92, mx: 74, my: 74, c: 'teal' },
  p: { label: 'Bank', sub: 'pul o‘tkazmasi', icon: 'database', x: 93, y: 30, mx: 26, my: 91, c: 'amber' },
}
const kinds = { x: ['Aldov', 'coral'], q: ['So‘rov', 'blue'], ok: ['Tekshiruv', 'green'], p: ['Pul', 'amber'] }
export default {
  title: 'Direktor ovozi bilan qo‘ng‘iroq: bu kim?', nodes, kinds,
  intro: 'Bugun bir necha soniyalik ovoz yozuvidan odamning ovozini, bir nechta rasmdan esa jonli videosini yasash mumkin. “O‘zi gapirdi, o‘zim ko‘rdim” endi **isbot emas**. Himoya ovozni tekshirishda emas, **tartibda**.',
  watch: ['Firibgar qaysi uch narsaga bosim qildi?', 'Himoya texnologiyami yoki odatmi?'],
  variants: [
    { id: 'no', label: 'Ishondi', bad: true, steps: [
      { t: 'Ovoz namunasi', d: 'Direktorning intervyusi YouTube’da bor. Bir daqiqalik ovozdan dastur uning ovozida **istalgan gapni** ayta oladi.', hl: ['h'] },
      { t: 'Shoshilinch qo‘ng‘iroq', d: '“Malika, men yig‘ilishdaman, gaplasha olmayman. Bitta shartnoma kuyib ketyapti, hozir 480 million o‘tkazing. **Hech kimga aytmang**.” Ovoz — aynan direktorniki.', m: [{ f: 'h', t: 'b', k: 'x', l: 'Hozir, tez, hech kimga aytmang' }] },
      { t: 'Pul ketdi', d: 'Malika bir o‘zi o‘tkaza oladi va o‘tkazdi. 20 daqiqadan keyin direktor chiqdi: “Qanaqa pul?”', mark: { b: 'bad', p: 'bad' }, m: [{ f: 'b', t: 'p', k: 'p', l: '480 000 000' }, { f: 'p', t: 'h', via: ['b'], k: 'x', l: 'Yechib olindi' }] },
    ], end: { t: 'Uchta belgi', d: '**Shoshilinch**, **sir tut**, **odatdagi tartibni chetla**. Shu uchalasi birga kelsa, ovoz kimniki ekani muhim emas.' } },
    { id: 'ok', label: 'Tartib bilan', steps: [
      { t: 'O‘sha qo‘ng‘iroq', d: 'Ovoz yana direktorniki, yana shoshilinch. Malika tortishmadi: “Xo‘p, hozir” dedi va go‘shakni qo‘ydi.', m: [{ f: 'h', t: 'b', k: 'x', l: 'Hozir, tez, hech kimga aytmang' }] },
      { t: 'Qaytib qo‘ng‘iroq qildi', d: '**1-qoida: qaytib qo‘ng‘iroq.** U kelgan raqamga emas, **o‘zidagi** raqamga terdi. Ovozni yasash mumkin, telefon raqamingizdagi yozuvni esa yo‘q.', mark: { d: 'ok' }, m: [{ f: 'b', t: 'd', k: 'ok', l: 'Siz pul so‘radingizmi?' }, { f: 'd', t: 'b', k: 'ok', l: 'Yo‘q, men emas' }] },
      { t: 'Bir kishi yetmaydi', d: '**2-qoida: ikki kishi.** 50 milliondan katta o‘tkazmani bank faqat ikki xodim tasdiqlasa qabul qiladi. Malika aldangan taqdirda ham pul ketmas edi.', mark: { i: 'ok', p: 'ok' }, m: [{ f: 'b', t: 'p', k: 'p', l: '480 000 000', x: '2-tasdiq yo‘q' }, { f: 'i', t: 'p', k: 'ok', l: 'Tasdiqlamayman' }], ask: { q: 'Videoqo‘ng‘iroqda yuzini ham ko‘rsangiz-chi?', o: ['Demak haqiqiy', 'Bari bir qaytib qo‘ng‘iroq qilinadi: video ham yasaladi', 'Videoni yozib olish yetadi'], a: 1, w: '2024-yilda Gonkongda xodim hamkasblari **hammasi soxta** bo‘lgan videoyig‘ilishdan keyin 25 million dollar o‘tkazgan.' } },
    ], end: { t: 'Tartib ovozdan kuchli', d: 'Kichik jamoa uchun ham: pul, parol va kirish huquqi — **doim** ikkinchi kanal orqali tasdiqlanadi. Direktorning o‘zi shunday talab qilsin: “men so‘rasam ham tekshiring”.' } },
  ],
}
