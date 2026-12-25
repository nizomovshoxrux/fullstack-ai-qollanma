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
  title: 'Katta vazifa: reja bilan va rejasiz', nodes, kinds, intro: '“Vazifalarni arxivlashni yangi maydonga o‘tkaz” — besh faylga tegadigan ish. Xato **qaysi bosqichda** topilsa, qancha vaqt ketishini solishtiring.', watch: ['Qayerda tuzatish eng arzon?', 'Agent “tayyor” deganda dalili bormi?'],
  variants: [
    { id: 'full', label: 'To‘liq yo‘l', steps: [
      { t: 'O‘rganish: tahrirsiz', d: 'Avval faqat o‘rganish: “Arxivlash hozir qanday ishlaydi?” Agent o‘qib, **sizga** aytib beradi. Noto‘g‘ri tushungan bo‘lsa, hoziroq bilinadi.', m: [{ f: 'y', t: 'o', k: 'g', l: 'savol' }, { f: 'o', t: 'r', k: 'g', l: '6 ta joy topildi' }] },
      { t: 'Reja: eng arzon joy', d: 'Keyin reja. Unda “eski ustunni darhol o‘chirish” yozilgan ekan. `Ctrl+G` bilan ochib, bitta qatorni tuzatdingiz — 30 soniya.', m: [{ f: 'r', t: 'y', k: 'g', l: 'reja' }, { f: 'y', t: 'r', k: 'u', l: '1 qator tuzatildi' }] },
      { t: 'Kod: kichik qadamlar', d: 'Endi kod, kichik qadamlar bilan: baza → servis → API → sahifa. Har qadamdan keyin test.', m: [{ f: 'r', t: 'k', k: 'g', l: 'tasdiqlangan reja' }, { f: 'k', t: 't', k: 'g', l: '4 commit' }] },
      { t: 'Tekshiruv: dalil', d: 'Bitta test yiqildi, agent qaytib tuzatdi. Oxirida “ishlaydi” degan gap emas, **buyruq va uning natijasi** ko‘rsatildi.', m: [{ f: 't', t: 'k', k: 'b', l: '1 test yiqildi' }, { f: 'k', t: 't', k: 'g', l: 'tuzatildi' }, { f: 't', t: 'p', k: 'ok', l: '212 test o‘tdi' }] },
      { t: 'PR va odam', d: 'O‘zgarishlarni o‘qiysiz. Tushunmagan qatoringiz bo‘lsa, so‘raysiz, qabul qilmaysiz.', m: [{ f: 'p', t: 'y', k: 'g', l: 'ko‘rib chiqish' }, { f: 'y', t: 'p', k: 'u', l: 'merge' }] },
    ], end: { t: 'Tuzatish narxi', d: 'Xato rejada topilsa — bitta qator. Kodda — bitta fayl. Ko‘rib chiqishda — bir kun. Saytda — bir hafta.' } },
    { id: 'jump', label: 'Darhol kodga', bad: true, steps: [
      { t: '“Shuni qilib ber”', d: 'Reja yo‘q. Agent eski maydonga tayanadigan **ikkita** joyni topmadi va buni aytmadi ham.', mark: { o: 'off', r: 'off' }, m: [{ f: 'y', t: 'k', via: ['r'], k: 'g', l: 'archivedAt ga o‘tkaz' }] },
      { t: '40 daqiqadan keyin', d: '40 daqiqada 14 ta fayl o‘zgardi. Hisobot sahifasi esa arxivlangan vazifalarni ham sanayapti: noto‘g‘ri taxmin boshidan beri ketgan.', mark: { k: 'bad' }, m: [{ f: 'k', t: 't', k: 'g', l: '14 fayl' }, { f: 't', t: 'y', via: ['p'], k: 'b', l: 'hisobot noto‘g‘ri' }] },
      { t: 'Qaytadan', d: 'Endi 14 faylni birma-bir tuzatish yoki hammasini bekor qilib, rejadan boshlash kerak. Ikkinchisi odatda **tezroq**.', m: [{ f: 'y', t: 'o', k: 'u', l: 'git restore, reja' }], ask: { q: 'Qachon rejasiz boshlasa bo‘ladi?', o: ['Hech qachon', 'O‘zgarishni **bir gap** bilan ayta olsangiz: “tugma matnini almashtir”', 'Doim, vaqt tejaladi'], a: 1, w: 'Kichik tuzatishda reja faqat sekinlashtiradi.' } },
    ], end: { t: 'Tezlik emas, yo‘nalish', d: 'Agent sizdan o‘n barobar tez yozadi — noto‘g‘ri tomonga ham. Shuning uchun avval yo‘nalish.' } },
  ],
}
