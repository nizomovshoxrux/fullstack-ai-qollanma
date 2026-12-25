// Kesh qatlamlari: brauzerdan bazagacha
const layers = [
  { id: 'b', l: 'Brauzer', s: '0 ms', c: 'blue', m: 'browser', d: '' },
  { id: 'c', l: 'CDN', s: '~15 ms', c: 'violet', m: 'cloud', d: '' },
  { id: 'm', l: 'Servis xotirasi', s: '~0,01 ms, har nusxada alohida', c: 'teal', m: 'server', d: '' },
  { id: 'r', l: 'Redis', s: '~1 ms, hamma nusxaga umumiy', c: 'coral', m: 'zap', d: '' },
  { id: 'd', l: 'Baza buferi', s: '~0,1 ms + so‘rov', c: 'amber', m: 'database', d: '' },
]
export default {
  kind: 'stack', title: 'Kesh qatlamlari: qancha erta topilsa, shuncha arzon', layers, intro: '**Kesh** — tayyor javobni eslab qolish, keyingi safar qayta hisoblamaslik uchun. So‘rov yuqoridan pastga tushadi va **birinchi topilgan joyda** to‘xtaydi. Yuqoridagi tezroq, lekin eskirib qolsa, uni tozalash qiyinroq.',
  watch: ['Qaysi joy hamma foydalanuvchi uchun umumiy?', 'Qaysi nusxani umuman qaytarib olib bo‘lmaydi?'],
  variants: [
    { id: 'find', label: 'Qayerda topildi', steps: [
      { t: 'Logo — brauzerda', on: 'b', d: 'Logo brauzerning o‘zida turibdi, bir yilga saqlangan. So‘rov kompyuterdan **chiqmadi ham**.', go: [['top', 'b', 'blue', 'logo.3f9a.svg']], x: { b: 'ok' } },
      { t: 'Blog sahifasi — CDN’da', on: 'c', d: 'Maqola sahifasi **CDN’da** — yaqin shahardagi serverda. Hammaga bir xil bo‘lgani uchun bitta nusxa yetadi. Sizning serveringiz bu so‘rovni ko‘rmaydi.', go: [['top', 'b', 'blue', 'GET /blog/kesh'], ['b', 'c', 'violet', 'GET /blog/kesh']], x: { c: 'ok' } },
      { t: 'Ruxsatlar — servis xotirasida', on: 'm', d: 'Foydalanuvchi huquqlari serverning xotirasida, 30 soniyaga. Har so‘rovda kerak, lekin kam o‘zgaradi.', go: [['b', 'm', 'teal', 'rol: member?']] },
      { t: 'Doska — Redis’da', on: 'r', d: 'Doska ma’lumoti **Redis’da**. Bu har tashkilotda boshqa, shuning uchun kalitda tashkilot raqami bor: `board:o_7:p_1`. Unutilsa, bittasi boshqasining doskasini ko‘radi.', go: [['b', 'm', 'blue', 'GET /board'], ['m', 'r', 'coral', 'board:o_7:p_1']] },
      { t: 'Yangi hisobot — bazada', on: 'd', d: 'Yangi hisobot hech qayerda yo‘q edi, bazadan o‘qildi. Baza ham ko‘p so‘raladigan ma’lumotni xotirasida ushlab turadi.', go: [['r', 'd', 'amber', 'SELECT …']] },
    ], end: { t: 'Uch savol', d: 'Keshlashdan oldin uch savol: javob hammaga bir xilmi? Qancha eskirsa bo‘ladi? O‘qilishi o‘zgarishidan ancha ko‘pmi? Oxirgisiga “yo‘q” bo‘lsa, kesh kerak emas.' } },
    { id: 'inv', label: 'Tozalash', bad: true, steps: [
      { t: 'Vazifa nomi o‘zgardi', on: 'd', d: 'Vazifa nomi o‘zgardi. Bazada yangisi bor, yuqoridagi nusxalarda esa hali eskisi.', go: [['top', 'd', 'green', 'UPDATE']], x: { d: 'ok' } },
      { t: 'Redis — bir buyruq', on: 'r', d: 'Redis’dan bitta buyruq bilan o‘chiriladi: `DEL board:o_7:p_1`. Oson.', go: [['d', 'r', 'green', 'DEL']], x: { r: 'ok' } },
      { t: 'Servis xotirasi — har nusxada', on: 'm', d: 'Server xotirasi qiyinroq: uchta server bo‘lsa, uchta nusxa bor. Hammasiga xabar berish yoki 30 soniya kutish kerak.', go: [['r', 'm', 'amber', 'xabar']], x: { m: 'off' } },
      { t: 'CDN — so‘rov bilan', on: 'c', d: 'CDN’ga “tozala” degan so‘rov yuboriladi, bir necha soniyada butun dunyoda tozalanadi.', go: [['m', 'c', 'amber', 'purge']], x: { c: 'off' } },
      { t: 'Brauzer — hech qanday', on: 'b', d: 'Brauzerdagi nusxaga esa qo‘lingiz **yetmaydi**: u odamning kompyuterida. Muddati tugaguncha eskisi ko‘rinadi.', x: { b: 'bad' }, ask: { q: 'Bosh sahifaga “bir kun sakla” deb yozib yubordingiz va u xato chiqdi. Nima bo‘ladi?', o: ['CDN’ni tozalayman — hammasi tuzaladi', 'Yangi kelganlar tuzatilganini ko‘radi, eskilar esa bir kun kutadi yoki o‘zi yangilaydi', 'Brauzerlarga buyruq yuboraman'], a: 1, w: 'Shuning uchun HTML sahifa uzoq saqlanmaydi (`no-cache`). Uzoq muddat — faqat nomi har safar o‘zgaradigan fayllarga.' } },
    ], end: { t: 'Yuqoriga — faqat o‘zgarmas narsa', d: 'Qoida: umuman o‘zgarmaydiganini yuqoriga (brauzerga), o‘zgaradiganini pastroqqa — tozalash oson joyga qo‘ying.' } },
  ],
}
