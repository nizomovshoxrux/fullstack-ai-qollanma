// Token quvuri: Figma → tokens.json → build → veb, mobil, hujjat; nom almashtirishning ikki yo‘li
export default {
  title: 'Token qanday yo‘l bosadi', intro: 'Bitta fayl — `tokens.json` — veb, mobil va hujjatni ta’minlaydi. Ranglar o‘zgarishi oson, **nomlar** o‘zgarishi esa xavfli.',
  watch: ['Xato qaysi bekatda ushlandi?', 'Eski nomni hali kim ishlatyapti?'],
  nodes: {
    f: { label: 'Figma', sub: 'o‘zgaruvchilar', icon: 'swatch', x: 12, y: 50, mx: 50, my: 8, c: 'cyan' }, j: { label: 'tokens.json', sub: 'repo, DTCG', icon: 'braces', x: 37, y: 50, mx: 50, my: 32, c: 'amber' }, b: { label: 'CI build', sub: 'tekshiruv', icon: 'cog', x: 62, y: 50, mx: 50, my: 56, c: 'violet' },
    w: { label: 'Veb', sub: 'CSS o‘zgaruvchi', icon: 'browser', x: 88, y: 18, mx: 18, my: 84, c: 'blue' }, m: { label: 'Mobil', sub: 'Swift, Kotlin', icon: 'phone', x: 88, y: 50, mx: 50, my: 88, c: 'green' }, d: { label: 'Hujjat', sub: 'Storybook', icon: 'book', x: 88, y: 82, mx: 82, my: 84, c: 'amber' },
  },
  kinds: { t: ['token', 'amber'], ok: ['tayyor', 'green'], x: ['xato', 'coral'], w: ['ogohlantirish', 'amber'] },
  variants: [
    { id: 'ok', label: 'Rang o‘zgardi', steps: [
      { t: 'Dizayner Figma’da o‘zgartirdi', d: 'O‘zgaruvchilar JSON bo‘lib eksport qilinadi va repo’ga **PR** bo‘lib tushadi. To‘g‘ridan-to‘g‘ri `main` ga yozish yo‘q.', m: [{ f: 'f', t: 'j', k: 't', l: 'brand.600' }] },
      { t: 'CI tokenlarni tekshiradi', d: 'Havolalar bormi, aylanib qolmaganmi, turi to‘g‘rimi, matn juftliklari kontrastdan o‘tadimi — kod yozilmasdan oldin.', m: [{ f: 'j', t: 'b', k: 't', l: 'tokens.json' }], mark: { b: 'ok' } },
      { t: 'Bitta manba, uch xil chiqish', d: 'Vebga `--action-bg: #2261dd`, iOS’ga `Color.actionBg`, Android’ga `ActionBg`. Qiymat hamma joyda bir xil.', m: [{ f: 'b', t: 'w', k: 'ok', l: 'tokens.css' }, { f: 'b', t: 'm', k: 'ok', l: 'Tokens.swift' }, { f: 'b', t: 'd', k: 'ok', l: 'rang jadvali' }] },
      { t: 'Hujjat eskirmaydi', d: 'Storybook’dagi rang jadvali ham shu fayldan chiziladi. Qo‘lda yozilgan jadval esa bir oyda yolg‘onga aylanadi.', mark: { d: 'ok', w: 'ok', m: 'ok' }, ask: { q: 'Figma va repo’da qiymat farq qilsa, qaysi biri to‘g‘ri?', o: ['Har doim Figma', 'Oldindan kelishilgan bittasi, odatda repo', 'Keyinroq o‘zgargani'], a: 1, w: 'Ikki tomonlama “sinxron”da kim yutishi tasodifga qoladi. Bitta manba va bir yo‘nalish — ishonchli.' } },
    ], end: { t: 'Qiymat o‘zgarishi xavfsiz', d: 'Nom o‘sha-o‘sha, shuning uchun hech kim kodini o‘zgartirmaydi. Bu — patch yoki minor versiya.' } },
    { id: 'nom', label: 'Nom almashtirildi', bad: true, steps: [
      { t: '`primary` → `action.bg`', d: 'Yangi nom yaxshiroq, lekin eskisi shu zahoti o‘chirildi.', m: [{ f: 'f', t: 'j', k: 't', l: 'action.bg' }] },
      { t: 'Build yashil', d: 'Token faylining o‘zida xato yo‘q: hamma havola joyida. Kim ishlatayotganini esa build bilmaydi.', m: [{ f: 'j', t: 'b', k: 't', l: 'tokens.json' }, { f: 'b', t: 'w', k: 'ok', l: 'tokens.css' }] },
      { t: 'CSS jim yiqiladi', d: '`background: var(--primary)` — bunday o‘zgaruvchi endi yo‘q. CSS xato **bermaydi**: qiymat shunchaki yaroqsiz, tugma shaffof bo‘lib qoldi.', m: [{ f: 'w', t: 'w', k: 'x', l: 'shaffof tugma' }], mark: { w: 'bad' } },
      { t: 'Mobil yig‘ilmadi', d: 'Swift’da nom yo‘qolsa, kompilyator to‘xtatadi. Vebda bunday himoya yo‘q — uni o‘zingiz qo‘yasiz: linter va `var(--x, zaxira)`.', m: [{ f: 'b', t: 'm', k: 'x', l: 'compile error' }], mark: { m: 'bad' } },
    ], end: { t: 'Nom — bu API', d: 'Token nomini o‘chirish funksiyani o‘chirish bilan bir xil: **buzuvchi** o‘zgarish, major versiya.' } },
    { id: 'asta', label: 'Bosqichma-bosqich', steps: [
      { t: 'Yangi nom qo‘shildi, eskisi qoldi', d: '`primary` endi `action.bg` ga havola va `$deprecated` belgisi bor. Hech narsa buzilmadi — minor versiya.', m: [{ f: 'j', t: 'b', k: 't', l: '+ action.bg' }, { f: 'b', t: 'w', k: 'ok', l: 'ikkala nom' }] },
      { t: 'Linter ogohlantiradi', d: 'Eski nom ishlatilgan har joy PR’da sariq chiziladi, yonida yangi nom taklif qilinadi.', m: [{ f: 'w', t: 'b', k: 'w', l: '--primary eskirgan' }], mark: { w: 'ok' } },
      { t: 'Codemod almashtiradi', d: 'Skript 46 ta joyni o‘zi almashtirdi, qolgan uchtasini odam ko‘rdi.', m: [{ f: 'b', t: 'w', k: 'ok', l: '46 + 3 joy' }] },
      { t: 'Uch oydan keyin o‘chirildi', d: 'Eski nom hech qayerda ishlatilmayotgani tekshirildi, keyin major versiyada olib tashlandi.', m: [{ f: 'j', t: 'b', k: 't', l: '− primary' }, { f: 'b', t: 'w', k: 'ok', l: 'ui@5.0.0' }], ask: { q: 'Bu naqsh yana qayerda uchraydi?', o: ['Baza ustuni nomini almashtirishda', 'Faqat dizaynda', 'Git rebase’da'], a: 0, w: 'Expand/contract: avval qo‘shamiz, hamma ko‘chadi, keyin eskisini olamiz. Bazada ham, API’da ham, tokenda ham bir xil.' } },
    ], end: { t: 'Hech kim uyg‘onmadi', d: 'Uch bosqich: qo‘shish, ko‘chirish, olib tashlash. Sekinroq, lekin production bir soniya ham buzilmadi.' } },
  ],
}
