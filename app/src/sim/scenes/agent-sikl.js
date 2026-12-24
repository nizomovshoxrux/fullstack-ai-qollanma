// Agent sikli va to‘xtash shartlari
export default {
  title: 'Agent sikli: model o‘zi qadam tanlaydi',
  intro: 'Tool calling’da bitta savolga bir-ikki tool. Agentda esa **maqsad** beriladi va model o‘zi qadamlarni tanlaydi: o‘qi → o‘zgartir → testni ishga tushir → xatoni ko‘r → tuzat. Har qadamda kontekst o‘sadi, shuning uchun to‘xtash shartlari **oldindan** qo‘yiladi.',
  facts: [['Chegara', 'ko‘pi bilan 20 qadam, 200 ming token'], ['Kontekst', 'har qadamda butun tarix qayta yuboriladi']],
  watch: ['Kontekst har qadamda qancha o‘sadi?', 'Agent xatoni o‘zi ko‘radimi?', 'To‘xtash sharti bo‘lmasa nima bo‘ladi?'],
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
        { t: 'Maqsad', d: '“`tasks.service.spec.ts` yiqilgan, tuzat.” Agentga **qanday tekshirish** aytilgan: test buyrug‘i.', m: [{ f: 'u', t: 'ag', k: 'goal', l: 'testni tuzat' }, { f: 'ag', t: 'ai', k: 'ask', l: '4k token', set: { ag: { qadam: '1', kontekst: '4k' } } }] },
        { t: '1-qadam: o‘qish', d: 'Model avval test va service faylini o‘qiydi. Natija kontekstga qo‘shiladi.', m: [{ f: 'ai', t: 'ag', k: 'use', l: 'read × 2' }, { f: 'ag', t: 't', k: 'use', l: 'fayllar' }, { f: 't', t: 'ag', k: 'res', l: '320 qator' }, { f: 'ag', t: 'ai', k: 'ask', l: '9k token', set: { ag: { qadam: '2', kontekst: '9k' } } }] },
        { t: '2-qadam: tuzatish', d: 'Sabab topildi: `where` da `orgId` yo‘q. Fayl o‘zgartirildi.', m: [{ f: 'ai', t: 'ag', k: 'use', l: 'edit' }, { f: 'ag', t: 't', k: 'use', l: '+ orgId' }, { f: 't', t: 'ag', k: 'res', l: 'ok' }] },
        { t: '3-qadam: tekshirish', d: 'Agent testni ishga tushirdi va **xatoni o‘zi ko‘rdi**: mock’da `orgId` yo‘q. Tuzatib yana ishga tushiradi.', m: [{ f: 'ag', t: 'ai', k: 'ask', l: '11k', set: { ag: { qadam: '3', kontekst: '11k' } } }, { f: 'ai', t: 'ag', k: 'use', l: 'vitest' }, { f: 'ag', t: 't', k: 'use', l: 'pnpm test' }, { f: 't', t: 'ag', k: 'res', l: '✗ 1 failed' }, { f: 'ag', t: 'ai', k: 'ask', l: '14k', set: { ag: { qadam: '5', kontekst: '14k' } } }, { f: 'ai', t: 'ag', k: 'use', l: 'edit + test' }, { f: 'ag', t: 't', k: 'use', l: 'pnpm test' }, { f: 't', t: 'ag', k: 'ok', l: '✓ 412 passed' }] },
        { t: 'Tayyor', d: 'Test o‘tdi — agent to‘xtadi va qisqa hisobot berdi. Sizning ishingiz — diff’ni ko‘rib chiqish.', m: [{ f: 'ag', t: 'u', k: 'ok', l: 'diff + 412 ✓' }] },
      ],
      end: { t: 'Tekshiruv — agentning ko‘zi', d: 'Test bo‘lmasa, agent “tuzatdim” deb adashishi mumkin. Yaxshi maqsad = natija + **uni tekshiradigan buyruq**.' },
    },
    {
      id: 'loop', label: 'Cheksiz urinish', bad: true,
      steps: [
        { t: 'Imkonsiz vazifa', d: 'Test muhitida baza o‘chiq. Agent har safar kodni “tuzatadi”, test esa baribir yiqiladi.', m: [{ f: 'u', t: 'ag', k: 'goal', l: 'testni tuzat' }, { f: 'ag', t: 't', k: 'use', l: 'test' }, { f: 't', t: 'ag', k: 'res', l: '✗ ECONNREFUSED', set: { ag: { qadam: '4', kontekst: '30k' } } }] },
        { t: 'Kontekst o‘sadi', d: 'Har urinish butun tarixni qayta yuboradi: 30k → 80k → 160k token. Narx ham shuncha — bitta savol uchun.', m: [{ f: 'ag', t: 'ai', k: 'ask', l: '80k token', set: { ag: { qadam: '11', kontekst: '80k' } } }, { f: 'ag', t: 't', k: 'use', l: 'test' }, { f: 't', t: 'ag', k: 'res', l: '✗ yana o‘sha', set: { ag: { qadam: '16', kontekst: '160k' } } }] },
        { t: 'Chegara ishladi', d: '“Bir xil xato 3 marta” yoki “20 qadam” — agent to‘xtadi va **halol** hisobot berdi: “baza javob bermayapti, muhitni tekshiring”.', mark: { ag: 'bad' }, m: [{ f: 'ag', t: 'u', k: 'bad', l: 'to‘xtadim: baza yo‘q' }], ask: { q: 'Qaysi chegara eng muhim?', o: ['Faqat vaqt', 'Qadamlar, tokenlar va takroriy xatolar — birga'], a: 1, w: 'Vaqt chegarasi arzon modelda ham katta hisob chiqarishi mumkin. Token byudjeti — haqiqiy pul chegarasi.' } },
      ],
      end: { t: 'Agent — ishonchli xodim emas, tez xodim', d: 'Unga maqsad, tekshirish usuli, chegara va “qachon to‘xtab so‘rash” ni bering. TaskFlow agentidagi `runAgent` aynan shu chegaralar bilan yozilgan.' },
    },
  ],
}
