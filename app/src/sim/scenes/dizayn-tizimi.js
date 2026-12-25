// Dizayn tizimi qavatlari va bitta rang o‘zgarishi
const layers = [
  { id: 'e', l: 'Ekranlar', s: '64 ta sahifa', c: 'blue', m: 'browser', d: '' },
  { id: 'n', l: 'Naqshlar', s: 'forma, bo‘sh holat', c: 'cyan', m: 'tiles', d: '' },
  { id: 'k', l: 'Komponentlar', s: 'tugma, maydon, oyna', c: 'violet', m: 'puzzle', d: '' },
  { id: 'h', l: 'Uslubsiz asos', s: 'fokus, klaviatura, ARIA', c: 'green', m: 'toggle', d: '' },
  { id: 't', l: 'Tokenlar', s: 'rang, shrift, oraliq', c: 'amber', m: 'swatch', d: '' },
  { id: 'q', l: 'Qoidalar', s: 'tamoyil, hujjat, kelishuv', c: 'gray', m: 'book', d: '' },
]
export default {
  kind: 'stack', title: 'Brend rangi o‘zgardi: bir kunmi yoki uch haftami?', layers,
  intro: 'Dizayn tizimi — tugmalar to‘plami emas, **qavatlar**: pastdagi qaror yuqoriga o‘zi yetib boradi.',
  watch: ['O‘zgarish nechta joyda qo‘lda qilindi?', 'Kim nimani tekshirdi?'],
  variants: [
    { id: 'bor', label: 'Tizim bilan', steps: [
      { t: 'Kelishuv', on: 'q', d: 'Dizayner yangi brend rangini taklif qiladi. Qoidada yozilgan: matn bilan kontrasti kamida 4,5 : 1. Yangi rang o‘tdi — 5,5 : 1.', x: { q: 'ok' }, s2: { q: '5,5 : 1' } },
      { t: 'Bitta qator', on: 't', d: '`brand.600` qiymati almashdi. Boshqa hech narsa: semantik tokenlar unga **havola** qiladi.', go: [['q', 't', 'amber', 'brand.600']], s2: { t: '1 qator' } },
      { t: 'Komponentlar o‘zi yangilandi', on: ['k'], d: 'Tugma `--action-bg` ni so‘raydi, u esa brendga ulangan. Uslubsiz asosga umuman ta’sir yo‘q: fokus va klaviatura rangga qaramaydi.', go: [['t', 'k', 'amber', '--action-bg']], s2: { k: '0 qator kod' } },
      { t: 'Vizual test ko‘rsatadi', on: ['k', 'n'], d: '212 ta suratning 90 tasi o‘zgardi — aynan kutilganlari. Dizayner ko‘rib chiqdi va tasdiqladi.', go: [['k', 'n', 'violet', '90 ta farq']], x: { n: 'ok' } },
      { t: 'Ekranlar yangi versiyani oladi', on: 'e', d: 'Paketning yangi versiyasi chiqdi, mahsulot jamoalari odatdagi yangilash PR’ini birlashtirdi.', go: [['n', 'e', 'cyan', 'ui@4.3.0']], x: { e: 'ok' }, ask: { q: 'Nega bitta token o‘zgarishi uslubsiz asosga tegmadi?', o: ['U eskirgan versiyada qolgan', 'U ko‘rinish haqida hech narsa bilmaydi', 'Uni alohida yangilash kerak'], a: 1, w: 'Xulq (fokus, klaviatura, ARIA) va ko‘rinish ajratilgan. Shuning uchun birini o‘zgartirish ikkinchisini buzmaydi.' } },
    ], end: { t: 'Bir kun', d: 'Bitta qator o‘zgardi, tekshirish esa avtomatik bo‘ldi. Tizimning foydasi aynan **o‘zgarish** paytida ko‘rinadi.', kv: [['Qo‘lda o‘zgargan joy', '1'], ['Ko‘rib chiqilgan surat', '90']] } },
    { id: 'yoq', label: 'Tizimsiz', bad: true, steps: [
      { t: 'Qidiruv: #1d4ed8', on: 'e', d: 'Kodda 340 ta natija. Yonida `#1e4fd9`, `#1d4fd8`, `rgb(29 78 216)` va Tailwind’ning `blue-700` i ham bor: hammasi “o‘sha ko‘k”.', s2: { e: '11 xil ko‘k' }, x: { t: 'off', k: 'off', q: 'off', h: 'off', n: 'off' } },
      { t: 'Har sahifa alohida', on: 'e', d: 'Uch dasturchi sahifama-sahifa almashtiradi. Qaysi ko‘k brend, qaysi biri havola rangi ekanini hech kim aniq bilmaydi.', x: { e: 'bad' }, s2: { e: '64 sahifa' } },
      { t: 'Qolib ketganlar', on: 'e', d: 'Email shabloni, 404 sahifasi va PDF chek eski rangda qoldi. Buni ikki hafta keyin mijoz topdi.', s2: { e: 'mijoz topdi' } },
      { t: 'Yana bir marta', on: 'e', d: 'Yarim yildan keyin qorong‘i mavzu so‘raladi — va hamma ish boshidan boshlanadi.', ask: { q: 'Bu jamoa birinchi bo‘lib nimani qilishi kerak?', o: ['Ellikta komponentli kutubxona yozish', 'Ranglarni tokenlarga yig‘ish', 'Figma’ni almashtirish'], a: 1, w: 'Eng arzon va eng ko‘p foyda beradigan qadam — tokenlar. Komponentlar keyin, bittadan keladi.' } },
    ], end: { t: 'Uch hafta va baribir to‘liq emas', d: 'Muammo rangda emas, **qaror bitta joyda yozilmaganida**.', kv: [['Qo‘lda o‘zgargan joy', '340+'], ['Keyin topilgan', '3 joy']] } },
  ],
}
