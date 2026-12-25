// AI yozgan kodni tekshirish qatlamlari
const layers = [
  { id: 'a', l: 'Agentning o‘zi', s: 'test, tsc, lint, /verify', c: 'violet', m: 'bot', d: '' },
  { id: 'r', l: 'Mustaqil review', s: '/code-review — toza kontekst', c: 'cyan', m: 'eye', d: '' },
  { id: 's', l: 'Xavfsizlik', s: 'SAST, sirlar, bog‘liqliklar', c: 'coral', m: 'shield', d: '' },
  { id: 'c', l: 'CI', s: 'majburiy testlar', c: 'amber', m: 'cog', d: '' },
  { id: 'h', l: 'Odam', s: 'diff’ni tushunish, merge', c: 'green', m: 'user', d: '' },
]
export default {
  kind: 'stack', title: 'Besh elak: xato qaysi birida qoladi', layers, intro: 'AI yozgan kod besh tekshiruvdan o‘tadi. Yuqoridagilari tez va arzon, pastdagilari sekin va qimmat. Har biri **boshqa turdagi** xatoni ushlaydi.',
  watch: ['Agent o‘z xatosini nega ko‘rmadi?', 'Hamma elakdan o‘tgan kod xatosiz degani-mi?'],
  variants: [
    { id: 'obv', label: 'Oddiy xato', steps: [
      { t: 'Birinchi elakda', on: 'a', d: 'Turi mos emas, test yiqildi. Agent 20 soniyada o‘zi ko‘rib, o‘zi tuzatdi. Siz bilmaysiz ham.', go: [['top', 'a', 'coral', 'TS2345']], x: { a: 'ok' } },
    ], end: { t: 'Eng ko‘p xato shu yerda qoladi', d: 'Eng ko‘p xato shu yerda qoladi. Sharti: tekshirish buyrug‘i **bor** va agent uni biladi.' } },
    { id: 'log', label: 'Mantiqiy xato', steps: [
      { t: 'Testlar yashil', on: 'a', d: 'Chegirma ikki marta ayrilyapti. Testni ham agentning **o‘zi** yozgan, shuning uchun testda ham o‘sha xato tushuncha: yashil, lekin noto‘g‘ri.', go: [['top', 'a', 'coral', 'chegirma 2 marta'], ['a', 'r', 'coral', 'chegirma 2 marta']], x: { a: 'bad' } },
      { t: 'Toza ko‘z', on: 'r', d: 'Ikkinchi agent oldingi suhbatni ko‘rmagan, faqat talab va kodni ko‘radi. “Talabda chegirma bir marta, bu yerda ikki marta” — topdi.', x: { r: 'ok' } },
    ], end: { t: 'Nega aynan yangi kontekst', d: 'Yozgan agent o‘z fikriga ishonadi, odam ham shunday. Tekshiruvchiga “nega shunday qildim” deb tushuntirmang.' } },
    { id: 'sec', label: 'Yashirin xavf', bad: true, steps: [
      { t: 'Ikki elakdan o‘tdi', on: ['a', 'r'], d: 'Yangi paket qo‘shilgan: `expres-rate-limit`. Kod ishlaydi, test yashil, tekshiruvchi ham “yaxshi” dedi. Lekin nomida bitta harf yetishmaydi.', go: [['top', 'a', 'coral', 'expres-rate-limit'], ['a', 'r', 'coral', 'expres-rate-limit'], ['r', 's', 'coral', 'expres-rate-limit']], x: { a: 'bad', r: 'bad' } },
      { t: 'Bog‘liqlik skaneri', on: 's', d: 'Paketlarni tekshiruvchi dastur ushladi: u 2 kun oldin chiqqan, 40 marta yuklangan. Model ba’zan yo‘q nomni to‘qiydi, hujumchi esa uni **oldindan** egallab qo‘yadi (slopsquatting).', x: { s: 'ok' } },
      { t: 'Oxirgi savol — odamniki', on: 'h', d: 'Oxirgi savol odamniki: “Bu paket nega kerak? Bizda bor-ku”. Buni hech qaysi dastur so‘ramaydi.', x: { h: 'ok' }, ask: { q: 'Hamma tekshiruv yashil, lekin kodning bir qismini tushunmadingiz. Qabul qilasizmi?', o: ['Ha, testlar o‘tdi', 'Yo‘q: tushuntirib bering deyman. Kecha tunda uni **men** tuzataman', 'Ha, agent yozgan-ku'], a: 1, w: '“Agent yozgan” — bahona emas. Qabul qilsangiz, kod sizniki bo‘ladi.' } },
    ], end: { t: 'Topilmadi ≠ yo‘q', d: 'Xato topilmadi — yo‘q degani emas. To‘g‘rilik va xavfsizlikni tuzating, uslubni linter’ga qoldiring.' } },
  ],
}
