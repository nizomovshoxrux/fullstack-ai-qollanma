// Token quvuri: Figma → tokens.json → build → veb, mobil, hujjat; nom almashtirishning ikki yo‘li
export default {
  title: 'Rang Figma’dan saytgacha qanday yetadi', intro: 'Dizayner rangni Figma’da tanlaydi, u saytga, iOS va Android dasturga yetib borishi kerak. Hammasi bitta fayldan oladi: `tokens.json`.\nRang **qiymatini** o‘zgartirish xavfsiz, **nomini** o‘zgartirish esa xavfli. Nega ekanini ko‘ring.',
  watch: ['Xato qaysi bosqichda bilindi?', 'Eski nomni hali kim ishlatyapti?'],
  nodes: {
    f: { label: 'Figma', sub: 'o‘zgaruvchilar', icon: 'swatch', x: 12, y: 50, mx: 50, my: 8, c: 'cyan' }, j: { label: 'tokens.json', sub: 'repo, DTCG', icon: 'braces', x: 37, y: 50, mx: 50, my: 32, c: 'amber' }, b: { label: 'CI build', sub: 'tekshiruv', icon: 'cog', x: 62, y: 50, mx: 50, my: 56, c: 'violet' },
    w: { label: 'Veb', sub: 'CSS o‘zgaruvchi', icon: 'browser', x: 88, y: 18, mx: 18, my: 84, c: 'blue' }, m: { label: 'Mobil', sub: 'Swift, Kotlin', icon: 'phone', x: 88, y: 50, mx: 50, my: 88, c: 'green' }, d: { label: 'Hujjat', sub: 'Storybook', icon: 'book', x: 88, y: 82, mx: 82, my: 84, c: 'amber' },
  },
  kinds: { t: ['token', 'amber'], ok: ['tayyor', 'green'], x: ['xato', 'coral'], w: ['ogohlantirish', 'amber'] },
  variants: [
    { id: 'ok', label: 'Rang o‘zgardi', steps: [
      { t: 'Dizayner Figma’da o‘zgartirdi', d: 'Dizayner Figma’da rangni o‘zgartirdi. O‘zgarish repo’ga **pull request** bo‘lib tushadi: kimdir ko‘rib, keyin qo‘shadi.', m: [{ f: 'f', t: 'j', k: 't', l: 'brand.600' }] },
      { t: 'CI tokenlarni tekshiradi', d: 'Server faylni tekshiradi: hamma nom mavjudmi, turi to‘g‘rimi, matn fonda o‘qiladimi. Kod hali yozilmagan, xato esa topildi.', m: [{ f: 'j', t: 'b', k: 't', l: 'tokens.json' }], mark: { b: 'ok' } },
      { t: 'Bitta manba, uch xil chiqish', d: 'Bitta fayldan uch xil natija yasaldi: saytga `--action-bg: #2261dd`, iOS’ga `Color.actionBg`, Android’ga `ActionBg`. Rang hamma joyda bir xil.', m: [{ f: 'b', t: 'w', k: 'ok', l: 'tokens.css' }, { f: 'b', t: 'm', k: 'ok', l: 'Tokens.swift' }, { f: 'b', t: 'd', k: 'ok', l: 'rang jadvali' }] },
      { t: 'Hujjat eskirmaydi', d: 'Hujjatdagi ranglar jadvali ham shu fayldan chiziladi. Qo‘lda yozilgan jadval esa bir oyda eskiradi.', mark: { d: 'ok', w: 'ok', m: 'ok' }, ask: { q: 'Figma va repo’da qiymat farq qilsa, qaysi biri to‘g‘ri?', o: ['Har doim Figma', 'Oldindan kelishilgan bittasi, odatda repo', 'Keyinroq o‘zgargani'], a: 1, w: 'Ikkalasini ham erkin o‘zgartirish mumkin bo‘lsa, qaysi biri to‘g‘ri ekanini hech kim bilmaydi. Bittasi asosiy bo‘lsin va o‘zgarish faqat undan tarqalsin.' } },
    ], end: { t: 'Qiymat o‘zgarishi xavfsiz', d: 'Nom o‘zgarmagani uchun hech kim kodiga tegmaydi. Bu — kichik yangilanish.' } },
    { id: 'nom', label: 'Nom almashtirildi', bad: true, steps: [
      { t: '`primary` → `action.bg`', d: '`primary` nomi `action.bg` ga almashtirildi. Yangi nom yaxshiroq, lekin eskisi shu zahoti o‘chirildi.', m: [{ f: 'f', t: 'j', k: 't', l: 'action.bg' }] },
      { t: 'Build yashil', d: 'Tekshiruv yashil: faylning o‘zida xato yo‘q. Lekin eski nomni kim ishlatayotganini u bilmaydi.', m: [{ f: 'j', t: 'b', k: 't', l: 'tokens.json' }, { f: 'b', t: 'w', k: 'ok', l: 'tokens.css' }] },
      { t: 'CSS jim yiqiladi', d: 'Saytda hali `background: var(--primary)` yozilgan, bunday nom esa yo‘q. CSS **xato bermaydi**: tugmaning foni shunchaki yo‘qoldi.', m: [{ f: 'w', t: 'w', k: 'x', l: 'shaffof tugma' }], mark: { w: 'bad' } },
      { t: 'Mobil yig‘ilmadi', d: 'iOS’da nom yo‘qolsa, dastur yig‘ilmaydi va xato darhol bilinadi. Saytda bunday himoya yo‘q, uni o‘zingiz qo‘yasiz: linter va zaxira qiymat `var(--x, zaxira)`.', m: [{ f: 'b', t: 'm', k: 'x', l: 'compile error' }], mark: { m: 'bad' } },
    ], end: { t: 'Nom — bu API', d: 'Token nomini o‘chirish — funksiyani o‘chirish bilan bir xil. Uni ishlatganlar buziladi, demak bu katta versiya (major).' } },
    { id: 'asta', label: 'Bosqichma-bosqich', steps: [
      { t: 'Yangi nom qo‘shildi, eskisi qoldi', d: 'Endi boshqacha: yangi `action.bg` qo‘shildi, eski `primary` ham qoldi va unga ulandi. Yoniga “eskirgan” (`$deprecated`) belgisi qo‘yildi. Hech narsa buzilmadi.', m: [{ f: 'j', t: 'b', k: 't', l: '+ action.bg' }, { f: 'b', t: 'w', k: 'ok', l: 'ikkala nom' }] },
      { t: 'Linter ogohlantiradi', d: 'Kimdir eski nomni ishlatsa, linter sariq chiziq bilan ogohlantiradi va yangi nomni aytadi.', m: [{ f: 'w', t: 'b', k: 'w', l: '--primary eskirgan' }], mark: { w: 'ok' } },
      { t: 'Codemod almashtiradi', d: 'Maxsus skript (**codemod**) 46 ta joyni o‘zi almashtirdi, qolgan uchtasini odam ko‘rib chiqdi.', m: [{ f: 'b', t: 'w', k: 'ok', l: '46 + 3 joy' }] },
      { t: 'Uch oydan keyin o‘chirildi', d: 'Uch oydan keyin eski nom hech qayerda ishlatilmayotgani tekshirildi va o‘chirildi.', m: [{ f: 'j', t: 'b', k: 't', l: '− primary' }, { f: 'b', t: 'w', k: 'ok', l: 'ui@5.0.0' }], ask: { q: 'Bu naqsh yana qayerda uchraydi?', o: ['Baza ustuni nomini almashtirishda', 'Faqat dizaynda', 'Git rebase’da'], a: 0, w: 'Bu usul **expand/contract** deyiladi: avval qo‘shasiz, hamma o‘tadi, keyin eskisini olib tashlaysiz. Bazada ham, API’da ham shunday qilinadi.' } },
    ], end: { t: 'Hech kim uyg‘onmadi', d: 'Uch qadam: qo‘shish, ko‘chirish, olib tashlash. Sekinroq, lekin sayt bir soniya ham buzilmaydi.' } },
  ],
}
