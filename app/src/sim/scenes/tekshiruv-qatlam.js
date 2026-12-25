// AI yozgan kodni tekshirish qatlamlari
const layers = [
  { id: 'a', l: 'Agentning o‘zi', s: 'test, tsc, lint, /verify', c: 'violet', m: 'bot', d: '' },
  { id: 'r', l: 'Mustaqil review', s: '/code-review — toza kontekst', c: 'cyan', m: 'eye', d: '' },
  { id: 's', l: 'Xavfsizlik', s: 'SAST, sirlar, bog‘liqliklar', c: 'coral', m: 'shield', d: '' },
  { id: 'c', l: 'CI', s: 'majburiy testlar', c: 'amber', m: 'cog', d: '' },
  { id: 'h', l: 'Odam', s: 'diff’ni tushunish, merge', c: 'green', m: 'user', d: '' },
]
export default {
  kind: 'stack', title: 'Besh elak: xato qaysi birida qoladi', layers, intro: 'Yuqorida — arzon va har o‘zgarishda, pastda — qimmat va har PR’da. Har elak **boshqa turdagi** xatoni ushlaydi.',
  watch: ['Agent o‘z xatosini nega ko‘rmadi?', 'Hamma elakdan o‘tgan kod xatosiz degani-mi?'],
  variants: [
    { id: 'obv', label: 'Oddiy xato', steps: [
      { t: 'Birinchi elakda', on: 'a', d: 'Tip mos emas, test yiqildi. Agent 20 soniyada o‘zi ko‘rib, o‘zi tuzatdi. Siz bilmaysiz ham.', go: [['top', 'a', 'coral', 'TS2345']], x: { a: 'ok' } },
    ], end: { t: 'Eng ko‘p xato shu yerda qoladi', d: 'Shart — tekshiruv buyrug‘i **bor** va agent uni biladi. `Stop` hook “test o‘tmaguncha tugatma” deb turadi.' } },
    { id: 'log', label: 'Mantiqiy xato', steps: [
      { t: 'Testlar yashil', on: 'a', d: 'Agent testni ham **o‘zi** yozgan: ikkalasida ham bir xil noto‘g‘ri tushuncha. Yashil — lekin noto‘g‘ri.', go: [['top', 'a', 'coral', 'chegirma 2 marta'], ['a', 'r', 'coral', 'chegirma 2 marta']], x: { a: 'bad' } },
      { t: 'Toza ko‘z', on: 'r', d: 'Reviewer suhbatni ko‘rmagan, faqat spec va diff. “Spec’da chegirma bir marta, bu yerda ikki marta” — topdi.', x: { r: 'ok' } },
    ], end: { t: 'Nega aynan yangi kontekst', d: 'Yozgan agent o‘z mantig‘iga ishonadi — odam ham shunday. Reviewer’ga “nima uchun shunday qildim”ni aytmang.' } },
    { id: 'sec', label: 'Yashirin xavf', bad: true, steps: [
      { t: 'Ikki elakdan o‘tdi', on: ['a', 'r'], d: 'Yangi paket: `expres-rate-limit`. Kod ishlaydi, test yashil, review “yaxshi” dedi. Nomida bitta harf yetishmaydi.', go: [['top', 'a', 'coral', 'expres-rate-limit'], ['a', 'r', 'coral', 'expres-rate-limit'], ['r', 's', 'coral', 'expres-rate-limit']], x: { a: 'bad', r: 'bad' } },
      { t: 'Bog‘liqlik skaneri', on: 's', d: 'Paket 2 kun oldin chiqqan, 40 marta yuklangan. Model o‘ylab topgan nomni kimdir **oldindan** egallab qo‘ygan (slopsquatting).', x: { s: 'ok' } },
      { t: 'Oxirgi savol — odamniki', on: 'h', d: '“Bu paket nega kerak? Bizda bor-ku”. Buni hech qaysi asbob so‘ramaydi.', x: { h: 'ok' }, ask: { q: 'Hamma elak yashil, lekin diff’ning bir qismini tushunmadingiz. Merge qilasizmi?', o: ['Ha, testlar o‘tdi', 'Yo‘q: tushuntirib bering deyman. Kecha tunda uni **men** tuzataman', 'Ha, agent yozgan-ku'], a: 1, w: '“Agent yozdi” — sabab emas. Kod sizniki bo‘ladi.' } },
    ], end: { t: 'Topilmadi ≠ yo‘q', d: 'Reviewer har doim nimadir topadi — to‘g‘rilik va xavfsizlikni tuzating, uslubni linter’ga qoldiring.' } },
  ],
}
