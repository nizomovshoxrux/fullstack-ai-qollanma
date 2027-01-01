// O‘rtada turgan fishing (AitM): kod bilan himoyalangan hisobni ham olib ketadi
const nodes = {
  j: { label: 'Siz', sub: 'brauzer', icon: 'browser', x: 7, y: 40, mx: 24, my: 9, c: 'blue' },
  f: { label: 'Soxta sayt', sub: 'app-uz.com', icon: 'hood', x: 46, y: 40, mx: 74, my: 32, c: 'coral' },
  s: { label: 'Haqiqiy sayt', sub: 'app.uz', icon: 'server', x: 92, y: 40, mx: 26, my: 58, c: 'teal' },
  t: { label: 'Telefoningiz', sub: 'kod yoki passkey', icon: 'phone', x: 24, y: 94, mx: 74, my: 86, c: 'green' },
}
const kinds = { q: ['Siz yozgan narsa', 'blue'], x: ['O‘g‘irlandi', 'coral'], ok: ['Himoya', 'green'], r: ['Uzatildi', 'amber'] }
export default {
  title: 'O‘rtada turgan soxta sayt: kod ham yordam bermadi', nodes, kinds,
  intro: 'Ko‘pchilik “SMS-kod bor, demak xavfsiz” deb o‘ylaydi. Soxta sayt esa siz bilan haqiqiy sayt **orasida** turib, hamma narsani uzatib beradi: parolni ham, kodni ham. Oxirida sizning **kirilgan holatingiz** uning qo‘lida qoladi. Bu usul **AitM** (adversary in the middle) deyiladi.',
  watch: ['Kod to‘g‘ri edi. Nega baribir yordam bermadi?', 'Passkey nimani tekshiradi, odam nimani tekshirmaydi?'],
  variants: [
    { id: 'no', label: 'Parol + SMS-kod', bad: true, steps: [
      { t: 'O‘xshash manzil', d: 'Havola `app-uz.com` ga olib keldi. Sahifa haqiqiysi bilan **bir xil**: u haqiqiy saytni o‘zidan o‘tkazib ko‘rsatyapti.', m: [{ f: 'j', t: 'f', k: 'q', l: 'app-uz.com', i: 'bitta chiziqcha farq' }, { f: 'f', t: 's', k: 'r', l: 'Kirish sahifasini ber' }] },
      { t: 'Parol uzatildi', d: 'Siz parolni yozdingiz. Soxta sayt uni darhol haqiqiysiga yubordi. Parol to‘g‘ri, sayt keyingi qadamni so‘radi: SMS-kod.', m: [{ f: 'j', t: 'f', k: 'q', l: 'Login va parol' }, { f: 'f', t: 's', k: 'x', l: 'Login va parol' }, { f: 's', t: 't', k: 'r', l: 'Kod: 482 913' }] },
      { t: 'Kod ham uzatildi', d: 'Kod **haqiqatan** sizning telefoningizga keldi va siz uni o‘sha sahifaga yozdingiz. 30 soniya ichida u ham haqiqiy saytga yetib bordi.', m: [{ f: 't', t: 'j', k: 'q', l: '482 913' }, { f: 'j', t: 'f', k: 'q', l: '482 913' }, { f: 'f', t: 's', k: 'x', l: '482 913' }] },
      { t: 'Cookie hujumchida', d: 'Sayt “kirdi” deb **sessiya cookie** berdi. U soxta saytda qoldi. Endi hujumchiga parol ham, kod ham kerak emas: u sizning o‘rningizda kirib turibdi.', mark: { s: 'bad', j: 'bad' }, m: [{ f: 's', t: 'f', k: 'x', l: 'Sessiya cookie', i: 'kirilgan holat' }] },
    ], end: { t: 'Kod odamni himoya qiladi, aldovni emas', d: 'SMS va ilovadagi 6 xonali kod parol terishdan saqlaydi. Lekin odam uni soxta saytga o‘zi yozib bersa, himoya tugaydi.' } },
    { id: 'ok', label: 'Passkey', steps: [
      { t: 'O‘sha soxta havola', d: 'Siz yana aldandingiz va `app-uz.com` ni ochdingiz. Bu safar hisobingizda passkey bor.', m: [{ f: 'j', t: 'f', k: 'q', l: 'app-uz.com' }, { f: 'f', t: 's', k: 'r', l: 'Kirish sahifasini ber' }] },
      { t: 'Telefon rad etdi', d: 'Kalit `app.uz` **uchun yaratilgan**. Brauzer manzil boshqa ekanini ko‘radi va kalitni umuman taklif qilmaydi. Siz xato qildingiz, qurilma esa yo‘q.', mark: { t: 'ok' }, m: [{ f: 'j', t: 't', k: 'q', l: 'app-uz.com uchun imzo', x: 'Bunday sayt yo‘q' }] },
      { t: 'Haqiqiy saytda', d: 'Haqiqiy manzilda esa barmoq bosasiz va bo‘ldi. Kod yozish yo‘q, eslab qolish yo‘q.', mark: { s: 'ok' }, m: [{ f: 'j', t: 't', k: 'ok', l: 'app.uz uchun imzo' }, { f: 't', t: 's', via: ['j'], k: 'ok', l: 'Imzo', i: 'faqat app.uz ga mos' }], ask: { q: 'Nega passkey’ni soxta saytga “yozib yuborish” mumkin emas?', o: ['U juda uzun', 'Uni odam ko‘rmaydi ham, yozmaydi ham: brauzer manzilni o‘zi solishtiradi', 'Sayt uni yashiradi'], a: 1, w: 'Himoya odamning diqqatiga bog‘liq emas. Shuning uchun passkey **fishingga chidamli** deyiladi.' } },
    ], end: { t: 'Fishingga chidamli kirish', d: 'FBI va CISA 2026-yildagi tavsiyalarida birinchi o‘rinda aynan shu turadi: **fishingga chidamli** ikkinchi qadam, ya’ni passkey yoki kalit-qurilma.' } },
  ],
}
