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
  kind: 'stack', title: 'Brend rangi o‘zgardi: bir kunlik ishmi yoki uch haftalikmi', layers,
  intro: '**Dizayn tizimi** — ranglar, o‘lchamlar, tayyor komponentlar va ularni ishlatish qoidalari bitta joyda yig‘ilgani.\nRasmda u qavatlar bo‘lib turibdi: pastda qoida va ranglar, tepada tayyor sahifalar. Pastdagi o‘zgarish yuqoriga o‘zi yetib boradi.',
  watch: ['Nechta joyni qo‘lda o‘zgartirishga to‘g‘ri keldi?', 'Natijani kim va qanday tekshirdi?'],
  variants: [
    { id: 'bor', label: 'Tizim bilan', steps: [
      { t: 'Kelishuv', on: 'q', d: 'Dizayner yangi brend rangini taklif qildi. Qoidada yozilgan: matn bilan fon farqi (kontrast) kamida 4,5 : 1. Yangi rangda 5,5 : 1 — mumkin.', x: { q: 'ok' }, s2: { q: '5,5 : 1' } },
      { t: 'Bitta qator', on: 't', d: 'Bitta faylda bitta qiymat o‘zgardi: `brand.600`. **Token** — shunday nom qo‘yilgan qiymat. Qolgan ranglar shu nomga ulangan.', go: [['q', 't', 'amber', 'brand.600']], s2: { t: '1 qator' } },
      { t: 'Komponentlar o‘zi yangilandi', on: ['k'], d: 'Tugma o‘z rangini `--action-bg` dan oladi, u esa brend rangiga ulangan. Shuning uchun tugma o‘zi yangilandi. Klaviatura va fokus ishiga esa rang ta’sir qilmaydi.', go: [['t', 'k', 'amber', '--action-bg']], s2: { k: '0 qator kod' } },
      { t: 'Vizual test ko‘rsatadi', on: ['k', 'n'], d: 'Har komponentning surati oldingi surati bilan solishtirildi (**vizual test**). 212 tadan 90 tasi o‘zgargan — aynan kutilganlari. Dizayner ko‘rib, tasdiqladi.', go: [['k', 'n', 'violet', '90 ta farq']], x: { n: 'ok' } },
      { t: 'Ekranlar yangi versiyani oladi', on: 'e', d: 'Komponentlar paketining yangi versiyasi chiqdi. Sayt ustida ishlaydigan jamoalar uni odatdagidek yangiladi.', go: [['n', 'e', 'cyan', 'ui@4.3.0']], x: { e: 'ok' }, ask: { q: 'Nega rang o‘zgarishi “uslubsiz asos” qavatiga tegmadi?', o: ['U eskirgan versiyada qolgan', 'U ko‘rinish haqida hech narsa bilmaydi', 'Uni alohida yangilash kerak'], a: 1, w: 'Bu qavatda faqat xatti-harakat bor: fokus, klaviatura, Esc. Ko‘rinish undan ajratilgani uchun birini o‘zgartirsangiz, ikkinchisi buzilmaydi.' } },
    ], end: { t: 'Bir kun', d: 'Bitta qator o‘zgardi, qolganini avtomatik tekshiruvlar qildi. Dizayn tizimining foydasi aynan **o‘zgarish** kerak bo‘lganda bilinadi.', kv: [['Qo‘lda o‘zgargan joy', '1'], ['Ko‘rib chiqilgan surat', '90']] } },
    { id: 'yoq', label: 'Tizimsiz', bad: true, steps: [
      { t: 'Qidiruv: #1d4ed8', on: 'e', d: 'Tizim yo‘q jamoa koddan eski rangni qidirdi: 340 ta joy. Yonida `#1e4fd9`, `#1d4fd8` va `blue-700` ham bor — hammasi “o‘sha ko‘k”, faqat har xil yozilgan.', s2: { e: '11 xil ko‘k' }, x: { t: 'off', k: 'off', q: 'off', h: 'off', n: 'off' } },
      { t: 'Har sahifa alohida', on: 'e', d: 'Uch dasturchi sahifalarni birma-bir tuzatyapti. Qaysi ko‘k brend rangi, qaysi biri havola rangi ekanini hech kim aniq bilmaydi.', x: { e: 'bad' }, s2: { e: '64 sahifa' } },
      { t: 'Qolib ketganlar', on: 'e', d: 'Email shabloni, 404 sahifasi va PDF chek esdan chiqib, eski rangda qoldi. Buni ikki haftadan keyin mijoz payqadi.', s2: { e: 'mijoz topdi' } },
      { t: 'Yana bir marta', on: 'e', d: 'Yarim yildan keyin qorong‘i mavzu so‘raldi — hamma ish boshidan boshlanadi.', ask: { q: 'Bu jamoa birinchi bo‘lib nimani qilishi kerak?', o: ['Ellikta komponentli kutubxona yozish', 'Ranglarni tokenlarga yig‘ish', 'Figma’ni almashtirish'], a: 1, w: 'Eng arzon va eng ko‘p foyda beradigan qadam — ranglarni bitta joyga yig‘ib, nom qo‘yish. Komponentlar keyin, bittadan qo‘shiladi.' } },
    ], end: { t: 'Uch hafta va baribir to‘liq emas', d: 'Muammo rangda emas, **qaror bitta joyda yozilmaganida**.', kv: [['Qo‘lda o‘zgargan joy', '340+'], ['Keyin topilgan', '3 joy']] } },
  ],
}
