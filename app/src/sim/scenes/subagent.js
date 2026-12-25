// Subagentlar: kontekstni tejash va parallel ish
export default {
  title: 'Yordamchi agentlar: ko‘p o‘qiydi, qisqa aytadi',
  intro: 'Savol: “Saytga kirish kodi qayerda ishlatiladi?” Javob uchun 60 ta faylni o‘qish kerak. Hammasini asosiy agent o‘qisa, uning xotirasi to‘ladi. **Yordamchi agent** (subagent) alohida suhbatda ishlab, faqat **qisqa xulosa** qaytaradi.',
  facts: [['Asosiy agent konteksti', 'cheklangan — modelga qarab 200k–1M token'], ['Subagent', 'o‘z konteksti, o‘z asboblari, boshqa model bo‘lishi mumkin']],
  watch: ['Asosiy suhbat qancha uzaydi?', 'Yordamchilar bir-birini ko‘radimi?', 'Kodni tekshiruvchi nega uni yozgan agent emas?'],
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
        { t: 'Vazifani bo‘lish', d: 'Asosiy agent ishni ikkiga bo‘ldi, ular bir-biriga **bog‘liq emas**. Har biriga aniq savol va javob ko‘rinishi berildi: “fayl:qator ro‘yxati, 200 so‘zdan kam”.', set: { m: { kontekst: '18k' } }, m: [{ f: 'm', t: 'a', k: 'task', l: 'backend auth’ni top' }, { f: 'm', t: 'b', k: 'task', l: 'frontend auth’ni top' }] },
        { t: 'Subagentlar fayllarni o‘qiydi', d: 'Har yordamchi 30 tadan fayl o‘qidi. Bu matnlar **ularning** suhbatida qoladi, asosiy agent ko‘rmaydi.', m: [{ f: 'a', t: 'f', k: 'read', l: '31 fayl', set: { a: { kontekst: '74k' } } }, { f: 'b', t: 'f', k: 'read', l: '28 fayl', set: { b: { kontekst: '61k' } } }] },
        { t: 'Faqat xulosa qaytadi', d: 'Jami 135 ming token o‘qildi, asosiy suhbatga esa ~1,5 mingtasi qo‘shildi. Shuning uchun uzoq suhbatda ham agent boshidagi gapni unutmaydi.', m: [{ f: 'a', t: 'm', k: 'sum', l: '6 fayl, 180 so‘z' }, { f: 'b', t: 'm', k: 'sum', l: '4 fayl, 150 so‘z', set: { m: { kontekst: '19.5k' } } }], ask: { q: 'Birinchi yordamchi ikkinchisi topganini biladimi?', o: ['Ha, umumiy xotira', 'Yo‘q — har biri alohida'], a: 1, w: 'Ular bir-birini ko‘rmaydi. Natijalarni asosiy agent birlashtiradi. Biri ikkinchisiga kerak bo‘lsa, ketma-ket ishlatiladi.' } },
      ],
      end: { t: 'Kontekst — byudjet', d: 'Ko‘p o‘qish, qidirish va uzun jurnallar — yordamchiga. Qaror va yakuniy kod — asosiy agentda.' },
    },
    {
      id: 'review', label: 'Mustaqil reviewer',
      steps: [
        { t: 'Kod yozildi', d: 'Asosiy agent kodni yozdi va o‘zi “yaxshi” deb o‘ylaydi. O‘z ishini baholash qiyin.', m: [{ f: 'm', t: 'f', k: 'read', l: 'diff: 120 qator' }] },
        { t: 'Yangi ko‘z', d: 'Tekshiruvchi oldingi suhbatni **ko‘rmaydi**, faqat vazifa va o‘zgarishlarni. “Men buni ataylab qildim” degan gaplar unga ta’sir qilmaydi.', m: [{ f: 'm', t: 'c', k: 'task', l: 'diff + mezonlar' }, { f: 'c', t: 'f', k: 'read', l: 'o‘qiydi' }, { f: 'c', t: 'm', k: 'sum', l: '2 ta haqiqiy xato' }] },
      ],
      end: { t: 'Yozgan va tekshirgan — ikki xil', d: 'Odamlardagi qoida bu yerda ham ishlaydi: yozgan va tekshirgan — ikki xil. Unga **nimaga qarashini** aniq ayting, aks holda “hammasi zo‘r” deydi.' },
    },
  ],
}
