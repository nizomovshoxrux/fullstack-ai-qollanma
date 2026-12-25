// CLAUDE.md qatlamlari
const layers = [
  { id: 'o', l: 'Tashkilot', s: '/etc/claude-code/CLAUDE.md', c: 'gray', m: 'shield', d: '' },
  { id: 'u', l: 'Foydalanuvchi', s: '~/.claude/CLAUDE.md', c: 'violet', m: 'user', d: '' },
  { id: 'p', l: 'Loyiha', s: './CLAUDE.md — git’da', c: 'blue', m: 'branch', d: '' },
  { id: 'l', l: 'Lokal', s: './CLAUDE.local.md', c: 'cyan', m: 'lock', d: '' },
  { id: 'i', l: 'Ichki papka', s: 'src/api/CLAUDE.md', c: 'teal', m: 'folder', d: '' },
  { id: 'k', l: 'Kontekst', s: 'model ko‘radigan matn', c: 'amber', m: 'bot', d: '' },
]
export default {
  kind: 'stack', title: 'CLAUDE.md qatlamlari', layers, intro: 'Fayllar bir-birini **almashtirmaydi** — qo‘shiladi. Umumiydan aniqqa qarab, birin-ketin kontekstga tushadi va har so‘rovda o‘sha yerda turadi.',
  watch: ['Ziddiyat bo‘lsa, qaysi biri kuchliroq?', 'Ichki papkaniki qachon yuklanadi?'],
  variants: [
    { id: 'start', label: 'Ishga tushganda', steps: [
      { t: 'Umumiydan boshlab', on: ['o', 'u'], d: 'Tashkilot qoidalari, keyin shaxsiy odatlaringiz: “javobni o‘zbekcha yoz”. Hamma loyihada bir xil.', go: [['top', 'o', 'gray', 'xavfsizlik'], ['o', 'k', 'gray', 'xavfsizlik']] },
      { t: 'Loyiha fayli', on: 'p', d: 'Jamoa bilan umumiy: `pnpm test`, papkalar, “`any` ishlatma”. Kod kabi **review** qilinadi.', go: [['p', 'k', 'blue', 'buyruqlar, uslub']] },
      { t: 'Lokal', on: 'l', d: 'Faqat siz uchun: sinov serverining manzili. `.gitignore` ga qo‘shing.', go: [['l', 'k', 'cyan', 'mening muhitim']] },
      { t: 'Ichki papka — keyinroq', on: 'i', d: 'Agent `src/api/` dagi faylni **o‘qiganda** yuklanadi. Frontend ustida ishlayotganda joy egallamaydi.', go: [['i', 'k', 'teal', 'API qoidalari']], s2: { k: '4 ta fayl, 180 qator' } },
    ], end: { t: 'Tekshirish', d: '`/context all` nimalar yuklanganini va qancha joy olganini ko‘rsatadi. 200 qatordan oshsa — skill’ga yoki ichki papkaga ko‘chiring.' } },
    { id: 'zid', label: 'Ziddiyat', steps: [
      { t: 'Ikki xil buyruq', on: ['u', 'p'], d: 'Sizda “tab ishlat”, loyihada “ikki bo‘sh joy”. **Ikkalasi ham** kontekstda.', go: [['u', 'k', 'violet', 'tab'], ['p', 'k', 'blue', '2 bo‘sh joy']] },
      { t: 'Yaqinrog‘i keyin keladi', on: 'k', d: 'Loyihaniki kontekstda keyinroq turadi va odatda u g‘olib. Lekin bu **kafolat emas** — model ikkalasini ham ko‘ryapti.', x: { k: 'bad' }, ask: { q: '“`.env` ni hech qachon o‘qima” degan qoidani qayerga yozasiz?', o: ['`CLAUDE.md` ga katta harflar bilan', '`permissions.deny` ga', 'Ikkala joyga katta harflar bilan'], a: 1, w: 'CLAUDE.md — iltimos, model uni unutishi mumkin. `deny` — dastur darajasidagi taqiq.' } },
    ], end: { t: 'Ziddiyatni yo‘qoting', d: 'Bir-biriga zid qoida — eng ko‘p uchraydigan “u meni eshitmayapti” sababi. Ortiqchasini o‘chiring.' } },
    { id: 'comp', label: 'Ixchamlash', steps: [
      { t: 'Suhbat uzaydi', on: 'k', d: 'Kontekst to‘lganda eski qismi **xulosaga** aylanadi.', go: [['top', 'k', 'amber', '/compact']] },
      { t: 'Diskdagisi qaytdi', on: ['o', 'u', 'p', 'l'], d: 'Ildizdagi `CLAUDE.md` fayllari diskdan **qayta o‘qiladi**.', go: [['p', 'k', 'green', 'qayta yuklandi']], x: { p: 'ok', u: 'ok' } },
      { t: 'Og‘zaki aytilgani-chi?', on: 'k', d: '“Bugundan `date-fns` ishlat” degan gapingiz faqat suhbatda edi — xulosaga tushmasa, **yo‘qoldi**.', x: { k: 'bad' } },
    ], end: { t: 'Ikki marta aytdingizmi — yozib qo‘ying', d: '“Buni CLAUDE.md ga qo‘sh” — bitta gap. Keyingi sessiyada ham, hamkasbingizda ham ishlaydi.' } },
  ],
}
