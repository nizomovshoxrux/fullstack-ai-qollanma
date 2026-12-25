// Katta vazifa: o‘rganish → reja → kod → tekshiruv → PR
const nodes = {
  y: { label: 'Siz', sub: 'maqsad va qaror', icon: 'user', x: 6, y: 50, mx: 22, my: 8, c: 'blue' },
  o: { label: 'O‘rganish', sub: 'plan rejimi', icon: 'search', x: 27, y: 14, mx: 76, my: 22, c: 'cyan' },
  r: { label: 'Reja', sub: 'siz tahrirlaysiz', icon: 'list', x: 50, y: 32, mx: 26, my: 42, c: 'violet' },
  k: { label: 'Kod', sub: 'rejaga qarab', icon: 'code', x: 72, y: 14, mx: 76, my: 56, c: 'teal' },
  t: { label: 'Tekshiruv', sub: 'test, /verify, review', icon: 'check', x: 92, y: 52, mx: 28, my: 76, c: 'amber' },
  p: { label: 'Pull request', sub: 'odam tasdiqlaydi', icon: 'branch', x: 50, y: 90, mx: 74, my: 92, c: 'green' },
}
const kinds = { g: ['Oldinga', 'blue'], u: ['Siz qaror qildingiz', 'violet'], b: ['Orqaga', 'coral'], ok: ['Dalil bilan', 'green'] }
export default {
  title: 'Katta vazifaning yo‘li', nodes, kinds, intro: '“Vazifalarni arxivlashni `archivedAt` maydoniga o‘tkaz” — besh faylga tegadigan ish. Xatoni **qaysi bosqichda** topish qancha turishini solishtiring.', watch: ['Eng arzon tuzatish qayerda?', 'Agent “tayyor” deganda dalil bormi?'],
  variants: [
    { id: 'full', label: 'To‘liq yo‘l', steps: [
      { t: 'O‘rganish: tahrirsiz', d: '“Arxivlash hozir qanday ishlaydi? `status` ga kim tayanadi?” Agent o‘qiydi va **sizga** aytib beradi. Noto‘g‘ri tushungan bo‘lsa — hozir bilinadi.', m: [{ f: 'y', t: 'o', k: 'g', l: 'savol' }, { f: 'o', t: 'r', k: 'g', l: '6 ta joy topildi' }] },
      { t: 'Reja: eng arzon joy', d: 'Rejada “eski ustunni darhol o‘chirish” bor ekan. `Ctrl+G` bilan ochib, bitta qatorni tuzatdingiz — 30 soniya.', m: [{ f: 'r', t: 'y', k: 'g', l: 'reja' }, { f: 'y', t: 'r', k: 'u', l: '1 qator tuzatildi' }] },
      { t: 'Kod: kichik qadamlar', d: 'Migratsiya → servis → API → UI. Har qadamdan keyin test.', m: [{ f: 'r', t: 'k', k: 'g', l: 'tasdiqlangan reja' }, { f: 'k', t: 't', k: 'g', l: '4 commit' }] },
      { t: 'Tekshiruv: dalil', d: 'Bitta test yiqildi — agent qaytib tuzatdi. Oxirida “ishlaydi” degan gap emas, **buyruq va uning chiqishi**.', m: [{ f: 't', t: 'k', k: 'b', l: '1 test yiqildi' }, { f: 'k', t: 't', k: 'g', l: 'tuzatildi' }, { f: 't', t: 'p', k: 'ok', l: '212 test o‘tdi' }] },
      { t: 'PR va odam', d: 'Diff’ni o‘qiysiz. Tushunmagan qatoringiz bo‘lsa — so‘raysiz, merge qilmaysiz.', m: [{ f: 'p', t: 'y', k: 'g', l: 'ko‘rib chiqish' }, { f: 'y', t: 'p', k: 'u', l: 'merge' }] },
    ], end: { t: 'Tuzatish narxi', d: 'Rejada — bir qator. Kodda — bir fayl. PR’da — bir kun. Production’da — bir hafta.' } },
    { id: 'jump', label: 'Darhol kodga', bad: true, steps: [
      { t: '“Shuni qilib ber”', d: 'Reja yo‘q. Agent `status` maydoniga tayanadigan **ikkita** joyni topmadi — va buni aytmadi ham.', mark: { o: 'off', r: 'off' }, m: [{ f: 'y', t: 'k', via: ['r'], k: 'g', l: 'archivedAt ga o‘tkaz' }] },
      { t: '40 daqiqadan keyin', d: '14 fayl o‘zgargan. Hisobot sahifasi arxivlangan vazifalarni ham sanayapti — noto‘g‘ri taxmin boshidan beri ketgan.', mark: { k: 'bad' }, m: [{ f: 'k', t: 't', k: 'g', l: '14 fayl' }, { f: 't', t: 'y', via: ['p'], k: 'b', l: 'hisobot noto‘g‘ri' }] },
      { t: 'Qaytadan', d: '14 faylni birma-bir tuzatish — yoki hammasini tashlab, rejadan boshlash. Ikkinchisi odatda **tezroq**.', m: [{ f: 'y', t: 'o', k: 'u', l: 'git restore, reja' }], ask: { q: 'Qachon rejani o‘tkazib yuborish to‘g‘ri?', o: ['Hech qachon', 'O‘zgarishni **bir gap** bilan ayta olsangiz: “tugma matnini almashtir”', 'Doim, vaqt tejaladi'], a: 1, w: 'Kichik tuzatishda reja faqat sekinlashtiradi.' } },
    ], end: { t: 'Tezlik emas, yo‘nalish', d: 'Agent sizdan o‘n barobar tez yozadi — noto‘g‘ri tomonga ham.' } },
  ],
}
