// Agent sikli va to‘xtash shartlari
export default {
  title: 'Agent qanday ishlaydi va qachon to‘xtaydi',
  intro: 'Oldingi bobda model bitta savolga bir-ikki funksiya chaqirardi. **Agent** esa boshqacha: unga **maqsad** beriladi va keyingi qadamni o‘zi tanlaydi — o‘qiydi, o‘zgartiradi, tekshiradi, xatoni ko‘rib, yana tuzatadi. Har qadamda suhbat uzayadi, shuning uchun qachon to‘xtashi **oldindan** belgilanadi.',
  facts: [['Chegara', 'ko‘pi bilan 20 qadam, 200 ming token'], ['Kontekst', 'har qadamda butun tarix qayta yuboriladi']],
  watch: ['Har qadamda suhbat qancha uzayadi?', 'Agent xatosini o‘zi ko‘radimi?', 'To‘xtash sharti bo‘lmasa-chi?'],
  nodes: {
    u: { label: 'Siz', sub: 'maqsad', icon: 'user', x: 10, y: 48, mx: 15, my: 46, c: 'blue' },
    ag: { label: 'Agent', sub: 'sikl', icon: 'bot', x: 42, y: 48, mx: 48, my: 46, c: 'teal', cp: 'b' },
    ai: { label: 'Claude', sub: '', icon: 'sparkle', x: 82, y: 18, mx: 82, my: 16, c: 'violet' },
    t: { label: 'Asboblar', sub: 'fayl, terminal', icon: 'terminal', x: 84, y: 78, mx: 82, my: 78, c: 'amber' },
  },
  kinds: { goal: ['Maqsad', 'blue'], ask: ['So‘rov', 'gray'], use: ['Tool', 'violet'], res: ['Natija', 'amber'], ok: ['Tayyor', 'green'], bad: ['To‘xtash', 'coral'] },
  variants: [
    {
      id: 'ok', label: 'Test tuzatildi',
      steps: [
        { t: 'Maqsad', d: '“`tasks.service.spec.ts` testi yiqilgan, tuzat.” Agentga natijani **qanday tekshirish** ham aytilgan: testni ishga tushiradigan buyruq.', m: [{ f: 'u', t: 'ag', k: 'goal', l: 'testni tuzat' }, { f: 'ag', t: 'ai', k: 'ask', l: '4k token', set: { ag: { qadam: '1', kontekst: '4k' } } }] },
        { t: '1-qadam: o‘qish', d: 'Avval test va unga tegishli faylni o‘qiydi. O‘qigani suhbatga qo‘shiladi.', m: [{ f: 'ai', t: 'ag', k: 'use', l: 'read × 2' }, { f: 'ag', t: 't', k: 'use', l: 'fayllar' }, { f: 't', t: 'ag', k: 'res', l: '320 qator' }, { f: 'ag', t: 'ai', k: 'ask', l: '9k token', set: { ag: { qadam: '2', kontekst: '9k' } } }] },
        { t: '2-qadam: tuzatish', d: 'Sababini topdi: so‘rovda tashkilot sharti (`orgId`) yo‘q. Faylni tuzatdi.', m: [{ f: 'ai', t: 'ag', k: 'use', l: 'edit' }, { f: 'ag', t: 't', k: 'use', l: '+ orgId' }, { f: 't', t: 'ag', k: 'res', l: 'ok' }] },
        { t: '3-qadam: tekshirish', d: 'Testni o‘zi ishga tushirdi va **yana bitta xatoni ko‘rdi**: test ma’lumotida ham `orgId` yo‘q ekan. Uni ham tuzatadi.', m: [{ f: 'ag', t: 'ai', k: 'ask', l: '11k', set: { ag: { qadam: '3', kontekst: '11k' } } }, { f: 'ai', t: 'ag', k: 'use', l: 'vitest' }, { f: 'ag', t: 't', k: 'use', l: 'pnpm test' }, { f: 't', t: 'ag', k: 'res', l: '✗ 1 failed' }, { f: 'ag', t: 'ai', k: 'ask', l: '14k', set: { ag: { qadam: '5', kontekst: '14k' } } }, { f: 'ai', t: 'ag', k: 'use', l: 'edit + test' }, { f: 'ag', t: 't', k: 'use', l: 'pnpm test' }, { f: 't', t: 'ag', k: 'ok', l: '✓ 412 passed' }] },
        { t: 'Tayyor', d: 'Test o‘tdi. Agent to‘xtadi va qisqa hisobot berdi. Endi siz o‘zgargan qatorlarni ko‘rib chiqasiz.', m: [{ f: 'ag', t: 'u', k: 'ok', l: 'diff + 412 ✓' }] },
      ],
      end: { t: 'Tekshiruv — agentning ko‘zi', d: 'Test — agentning ko‘zi. Usiz “tuzatdim” deb adashishi mumkin. Yaxshi topshiriq = natija + **uni tekshiradigan buyruq**.' },
    },
    {
      id: 'loop', label: 'Cheksiz urinish', bad: true,
      steps: [
        { t: 'Imkonsiz vazifa', d: 'Endi bajarib bo‘lmaydigan holat: baza o‘chiq. Agent har safar kodni “tuzatadi”, test esa baribir yiqiladi.', m: [{ f: 'u', t: 'ag', k: 'goal', l: 'testni tuzat' }, { f: 'ag', t: 't', k: 'use', l: 'test' }, { f: 't', t: 'ag', k: 'res', l: '✗ ECONNREFUSED', set: { ag: { qadam: '4', kontekst: '30k' } } }] },
        { t: 'Kontekst o‘sadi', d: 'Har urinishda butun suhbat qayta yuboriladi: 30 ming → 80 ming → 160 ming token. Narxi ham shunday o‘sadi.', m: [{ f: 'ag', t: 'ai', k: 'ask', l: '80k token', set: { ag: { qadam: '11', kontekst: '80k' } } }, { f: 'ag', t: 't', k: 'use', l: 'test' }, { f: 't', t: 'ag', k: 'res', l: '✗ yana o‘sha', set: { ag: { qadam: '16', kontekst: '160k' } } }] },
        { t: 'Chegara ishladi', d: '“Bir xil xato 3 marta” degan chegara ishladi. Agent to‘xtadi va **rostini** aytdi: “baza javob bermayapti, tekshirib ko‘ring”.', mark: { ag: 'bad' }, m: [{ f: 'ag', t: 'u', k: 'bad', l: 'to‘xtadim: baza yo‘q' }], ask: { q: 'Qaysi chegara eng muhim?', o: ['Faqat vaqt', 'Qadamlar, tokenlar va takroriy xatolar — birga'], a: 1, w: 'Vaqt chegarasining o‘zi kam: tez model bir daqiqada ham ko‘p pul sarflashi mumkin. Pulni to‘g‘ridan-to‘g‘ri token soni cheklaydi.' } },
      ],
      end: { t: 'Agent — ishonchli xodim emas, tez xodim', d: 'Agent tez ishlaydi, lekin adashadi. Unga to‘rt narsa bering: maqsad, tekshirish usuli, chegara va qachon to‘xtab so‘rashi kerakligi.' },
    },
  ],
}
