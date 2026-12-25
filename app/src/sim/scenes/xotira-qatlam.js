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
  kind: 'stack', title: 'CLAUDE.md fayllari: bir nechta bo‘lsa-chi?', layers, intro: '`CLAUDE.md` — agent har suhbat boshida o‘qiydigan qoidalar fayli. U bir nechta joyda bo‘lishi mumkin. Fayllar bir-birining o‘rnini **olmaydi**, hammasi qo‘shiladi: umumiysidan aniqrog‘iga qarab, birin-ketin.',
  watch: ['Ikki qoida zid kelsa, qaysi biri kuchliroq?', 'Ichki papkadagi fayl qachon o‘qiladi?'],
  variants: [
    { id: 'start', label: 'Ishga tushganda', steps: [
      { t: 'Umumiydan boshlab', on: ['o', 'u'], d: 'Avval tashkilot qoidalari, keyin sizning shaxsiy odatlaringiz: “javobni o‘zbekcha yoz”. Ular hamma loyihada bir xil.', go: [['top', 'o', 'gray', 'xavfsizlik'], ['o', 'k', 'gray', 'xavfsizlik']] },
      { t: 'Loyiha fayli', on: 'p', d: 'Keyin loyiha fayli, uni butun jamoa ishlatadi: testni qanday ishlatish, papkalar, “`any` yozma”. Kod kabi **ko‘rib chiqiladi**.', go: [['p', 'k', 'blue', 'buyruqlar, uslub']] },
      { t: 'Lokal', on: 'l', d: '`CLAUDE.local.md` faqat siz uchun: masalan, sinov serveringiz manzili. Git’ga qo‘shmang.', go: [['l', 'k', 'cyan', 'mening muhitim']] },
      { t: 'Ichki papka — keyinroq', on: 'i', d: '`src/api/` ichidagisi agent shu papkadagi faylni **o‘qigandagina** yuklanadi. Boshqa ishda joy egallamaydi.', go: [['i', 'k', 'teal', 'API qoidalari']], s2: { k: '4 ta fayl, 180 qator' } },
    ], end: { t: 'Tekshirish', d: '`/context all` nimalar yuklangani va qancha joy olganini ko‘rsatadi. 200 qatordan oshsa, bir qismini skill’ga yoki ichki papkaga ko‘chiring.' } },
    { id: 'zid', label: 'Ziddiyat', steps: [
      { t: 'Ikki xil buyruq', on: ['u', 'p'], d: 'Shaxsiy faylda “tab ishlat”, loyihada “ikki bo‘sh joy”. Agent **ikkalasini ham** ko‘ryapti.', go: [['u', 'k', 'violet', 'tab'], ['p', 'k', 'blue', '2 bo‘sh joy']] },
      { t: 'Yaqinrog‘i keyin keladi', on: 'k', d: 'Loyihaniki keyinroq o‘qiladi va odatda shu g‘olib. Lekin bunga **kafolat yo‘q**.', x: { k: 'bad' }, ask: { q: '“`.env` ni hech qachon o‘qima” degan qoidani qayerga yozasiz?', o: ['`CLAUDE.md` ga katta harflar bilan', '`permissions.deny` ga', 'Ikkala joyga katta harflar bilan'], a: 1, w: '`CLAUDE.md` — iltimos, agent uni unutishi mumkin. `deny` esa dasturning o‘zi qo‘yadigan taqiq.' } },
    ], end: { t: 'Ziddiyatni yo‘qoting', d: '“Agent meni eshitmayapti” deganda ko‘pincha sabab shu — bir-biriga zid qoidalar. Ortiqchasini o‘chiring.' } },
    { id: 'comp', label: 'Ixchamlash', steps: [
      { t: 'Suhbat uzaydi', on: 'k', d: 'Suhbat uzayib ketsa, eski qismi **qisqa xulosaga** aylantiriladi (`/compact`).', go: [['top', 'k', 'amber', '/compact']] },
      { t: 'Diskdagisi qaytdi', on: ['o', 'u', 'p', 'l'], d: '`CLAUDE.md` esa diskdan **qaytadan o‘qiladi**, unga hech narsa bo‘lmaydi.', go: [['p', 'k', 'green', 'qayta yuklandi']], x: { p: 'ok', u: 'ok' } },
      { t: 'Og‘zaki aytilgani-chi?', on: 'k', d: '“Bugundan `date-fns` ishlat” degan gapingiz faqat suhbatda edi. Xulosaga tushmagan bo‘lsa, **yo‘qoldi**.', x: { k: 'bad' } },
    ], end: { t: 'Ikki marta aytdingizmi — yozib qo‘ying', d: 'Bir gapni ikkinchi marta aytyapsizmi — “buni CLAUDE.md ga qo‘sh” deng. Keyingi suhbatda ham, hamkasbingizda ham ishlaydi.' } },
  ],
}
