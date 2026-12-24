// Subagentlar: kontekstni tejash va parallel ish
export default {
  title: 'Subagentlar: katta qidiruv, kichik kontekst',
  intro: 'Savol: “Auth qayerda ishlatiladi va qanday o‘zgartiramiz?” Javob uchun 60 ta fayl o‘qish kerak. Asosiy agent hammasini o‘zi o‘qisa, konteksti to‘lib ketadi. **Subagent** — alohida kontekstda ishlab, faqat **xulosa** qaytaradigan yordamchi.',
  facts: [['Asosiy agent konteksti', 'cheklangan — modelga qarab 200k–1M token'], ['Subagent', 'o‘z konteksti, o‘z asboblari, boshqa model bo‘lishi mumkin']],
  watch: ['Asosiy kontekst qancha o‘sdi?', 'Subagentlar bir-birini ko‘radimi?', 'Reviewer nega kodni yozgan agent emas?'],
  nodes: {
    m: { label: 'Asosiy agent', sub: 'suhbat', icon: 'bot', x: 13, y: 48, mx: 18, my: 44, c: 'violet' },
    a: { label: 'Explore №1', sub: 'api/', icon: 'search', x: 56, y: 14, mx: 72, my: 12, c: 'cyan' },
    b: { label: 'Explore №2', sub: 'app/', icon: 'search', x: 56, y: 48, mx: 82, my: 44, c: 'cyan' },
    c: { label: 'Reviewer', sub: 'yangi ko‘z', icon: 'eye', x: 56, y: 84, mx: 72, my: 80, c: 'coral' },
    f: { label: 'Kod bazasi', sub: '', icon: 'file', x: 90, y: 34, mx: 50, my: 80, c: 'gray' },
  },
  kinds: { task: ['Vazifa', 'violet'], read: ['O‘qish', 'gray'], sum: ['Xulosa', 'green'] },
  variants: [
    {
      id: 'explore', label: 'Parallel qidiruv',
      steps: [
        { t: 'Vazifani bo‘lish', d: 'Asosiy agent ikki **mustaqil** qidiruvni parallel beradi. Har biriga aniq savol va qaytish formati: “fayl:qator ro‘yxati, 200 so‘zdan kam”.', set: { m: { kontekst: '18k' } }, m: [{ f: 'm', t: 'a', k: 'task', l: 'backend auth’ni top' }, { f: 'm', t: 'b', k: 'task', l: 'frontend auth’ni top' }] },
        { t: 'Subagentlar fayllarni o‘qiydi', d: 'Har biri 30 ta faylni o‘qidi. Bu matnlar **ularning** kontekstida qoladi — asosiy agent ko‘rmaydi.', m: [{ f: 'a', t: 'f', k: 'read', l: '31 fayl', set: { a: { kontekst: '74k' } } }, { f: 'b', t: 'f', k: 'read', l: '28 fayl', set: { b: { kontekst: '61k' } } }] },
        { t: 'Faqat xulosa qaytadi', d: '135k token o‘qildi, asosiy kontekstga esa ~1.5k qo‘shildi. Shuning uchun uzoq suhbat ham “esdan chiqarmaydi”.', m: [{ f: 'a', t: 'm', k: 'sum', l: '6 fayl, 180 so‘z' }, { f: 'b', t: 'm', k: 'sum', l: '4 fayl, 150 so‘z', set: { m: { kontekst: '19.5k' } } }], ask: { q: 'Subagent №1 №2 ning topganini biladimi?', o: ['Ha, umumiy xotira', 'Yo‘q — har biri alohida'], a: 1, w: 'Ular bir-birini ko‘rmaydi. Bog‘liqlik bo‘lsa, natijani asosiy agent birlashtiradi yoki ketma-ket ishga tushiradi.' } },
      ],
      end: { t: 'Kontekst — byudjet', d: 'Katta o‘qish, qidiruv va loglar — subagentga. Qaror va yakuniy kod — asosiy agentda.' },
    },
    {
      id: 'review', label: 'Mustaqil reviewer',
      steps: [
        { t: 'Kod yozildi', d: 'Asosiy agent funksiyani yozdi va o‘zi “yaxshi” deb hisoblaydi — o‘z ishini baholash qiyin.', m: [{ f: 'm', t: 'f', k: 'read', l: 'diff: 120 qator' }] },
        { t: 'Yangi ko‘z', d: 'Reviewer suhbat tarixini **ko‘rmaydi** — faqat vazifa va diff’ni. Yozgan agentning “men buni ataylab qildim” degan izohlari unga ta’sir qilmaydi.', m: [{ f: 'm', t: 'c', k: 'task', l: 'diff + mezonlar' }, { f: 'c', t: 'f', k: 'read', l: 'o‘qiydi' }, { f: 'c', t: 'm', k: 'sum', l: '2 ta haqiqiy xato' }] },
      ],
      end: { t: 'Yozgan va tekshirgan — ikki xil', d: 'Odamlardagi code review qoidasi bu yerda ham ishlaydi. Reviewer’ga **aniq mezonlar** bering, aks holda u ham “hammasi zo‘r” deydi.' },
    },
  ],
}
