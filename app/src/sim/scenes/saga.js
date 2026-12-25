// Saga: ko‘p qadamli amal, bitta tranzaksiya yo‘q — xato bo‘lsa, kompensatsiya
const nodes = {
  o: { label: 'Orkestrator', sub: 'buyurtma saga’si', icon: 'cog', x: 16, y: 50, mx: 50, my: 12, c: 'blue' },
  st: { label: 'Ombor', sub: 'o‘z bazasi', icon: 'box', x: 58, y: 16, mx: 18, my: 48, c: 'teal' },
  pay: { label: 'To‘lov', sub: 'tashqi provayder', icon: 'key', x: 84, y: 50, mx: 50, my: 80, c: 'coral' },
  del: { label: 'Yetkazish', sub: 'o‘z bazasi', icon: 'folder', x: 58, y: 84, mx: 82, my: 48, c: 'amber' },
}
const kinds = { cmd: ['Buyruq', 'blue'], ok: ['Bajarildi', 'green'], no: ['Rad etildi', 'coral'], undo: ['Kompensatsiya', 'amber'], log: ['Holat yozildi', 'violet'] }
export default {
  title: 'Uch xizmat, bitta buyurtma: yarmida xato bo‘lsa?',
  intro: 'Buyurtma uch joyga tegadi: ombor, to‘lov, yetkazish. Har birining o‘z bazasi bor, shuning uchun “hammasi yoki hech biri” deb bo‘lmaydi. **Saga** — qadamlarni bittalab bajarish va xato bo‘lsa, oldingi qadamlarni **teskari amal bilan qaytarish**. Buni bitta boshqaruvchi dastur (orkestrator) olib boradi.',
  watch: ['Har qadamdan oldin nima yozib qo‘yiladi?', 'Qaytarish — o‘chirishmi yoki yangi amalmi?', 'Boshqaruvchining o‘zi o‘chib qolsa-chi?'],
  nodes, kinds,
  variants: [
    {
      id: 'ok', label: 'Hammasi joyida',
      steps: [
        { t: 'Holatni yozib boshlaydi', d: 'Boshqaruvchi har qadamni bazaga yozib boradi: “ombor so‘raldi”. O‘chib qolsa ham, qayerda to‘xtaganini biladi. Tovar band qilindi.', set: { o: { holat: 'boshlandi' } }, m: [{ f: 'o', t: 'st', k: 'cmd', l: '2 dona band qil', at: '1' }, { f: 'st', t: 'o', k: 'ok', l: 'band qilindi', at: '2', set: { st: { band: '2 dona' }, o: { holat: 'ombor ✓' } } }] },
        { t: 'To‘lov', d: 'To‘lov so‘raldi. So‘rovga takrorlanmas kalit qo‘shiladi: so‘rov ikki marta ketsa ham, pul bir marta yechiladi.', m: [{ f: 'o', t: 'pay', k: 'cmd', l: '120 000 so‘m', at: '3', p: [['Idempotency-Key: order-77-pay', 'Kalit buyurtmadan yasalgan: qayta urinishda bir xil chiqadi']] }, { f: 'pay', t: 'o', k: 'ok', l: 'yechildi', at: '4', set: { pay: { yechildi: '120 000' }, o: { holat: 'to‘lov ✓' } } }] },
        { t: 'Yetkazish', d: 'Yetkazish qabul qildi. Buyurtma tasdiqlandi.', m: [{ f: 'o', t: 'del', k: 'cmd', l: 'kuryer tayinla', at: '5' }, { f: 'del', t: 'o', k: 'ok', l: 'ertaga 14:00', at: '6', set: { del: { reys: '№ 12' }, o: { holat: 'tugadi ✓' } } }] },
      ],
      end: { t: 'Uchta alohida tranzaksiya', d: 'Oraliqda tovar band, pul esa hali yechilmagan bo‘ladi. Buni foydalanuvchiga ham ko‘rsating: “to‘lov kutilmoqda”.' },
    },
    {
      id: 'undo', label: 'To‘lovdan keyin xato', bad: true,
      steps: [
        { t: 'Ikki qadam o‘tdi', d: 'Tovar band, pul yechildi.', m: [{ f: 'o', t: 'st', k: 'cmd', l: 'band qil', at: '1' }, { f: 'st', t: 'o', k: 'ok', l: '✓', at: '2', set: { st: { band: '2 dona' } } }, { f: 'o', t: 'pay', k: 'cmd', l: '120 000', at: '3' }, { f: 'pay', t: 'o', k: 'ok', l: '✓', at: '4', set: { pay: { yechildi: '120 000' } } }] },
        { t: 'Yetkazish rad etdi', d: 'Yetkazish rad etdi: “bu manzilga bormaymiz”. Oldingi ikki xizmat esa o‘z ishini allaqachon saqlab bo‘lgan.', mark: { del: 'bad' }, m: [{ f: 'o', t: 'del', k: 'cmd', l: 'kuryer tayinla', at: '5' }, { f: 'del', t: 'o', k: 'no', l: 'hudud yo‘q', at: '6', set: { o: { holat: 'qaytarilmoqda' } } }], ask: { q: 'Endi nima qilish kerak?', o: ['To‘lov yozuvini o‘chirish (DELETE)', 'Pulni qaytarish va bandni yechish — teskari tartibda', 'Hech narsa, mijoz o‘zi qo‘ng‘iroq qiladi'], a: 1, w: 'Yechilgan pulni “o‘chirib” bo‘lmaydi, faqat **qaytarish** mumkin. Tarixda ikkala yozuv ham qoladi.' } },
        { t: 'Kompensatsiya — teskari tartibda', d: 'Teskari tartibda qaytariladi: avval pul, keyin tovar. Bu **kompensatsiya** deyiladi. Har biri takrorlansa ham zararsiz.', mark: { del: null }, m: [{ f: 'o', t: 'pay', k: 'undo', l: 'refund 120 000', at: '7', set: { pay: { yechildi: '120 000', qaytdi: '120 000' } } }, { f: 'pay', t: 'o', k: 'ok', l: '✓', at: '8' }, { f: 'o', t: 'st', k: 'undo', l: 'bandni yech', at: '9', set: { st: { band: '0' } } }, { f: 'st', t: 'o', k: 'ok', l: '✓', at: '10', set: { o: { holat: 'bekor qilindi' } } }] },
      ],
      end: { t: 'Natija to‘g‘ri, lekin iz qoldi', d: 'Qaytarib bo‘lmaydigan ish (yuborilgan xat, jo‘natilgan tovar) bo‘lsa, uni **eng oxiriga** qo‘ying.' },
    },
    {
      id: 'crash', label: 'Orkestrator yiqildi',
      steps: [
        { t: 'Pul so‘raldi va… jimlik', d: 'Boshqaruvchi “pulni yech” dedi va shu zahoti o‘chib qoldi. Pul yechildimi — noma’lum.', mark: { o: 'bad' }, m: [{ f: 'o', t: 'st', k: 'cmd', l: 'band qil', at: '1' }, { f: 'st', t: 'o', k: 'ok', l: '✓', at: '2', set: { st: { band: '2 dona' }, o: { holat: 'to‘lov so‘raldi' } } }, { f: 'o', t: 'pay', k: 'cmd', l: '120 000', at: '3', set: { pay: { yechildi: '120 000' } } }] },
        { t: 'Qayta ishga tushdi', d: 'Qayta yonib, bazadan o‘qidi: “to‘lov so‘ralgan, javob yo‘q”. O‘sha kalit bilan qayta so‘raydi: yechilgan bo‘lsa, ikkinchi marta yechilmaydi.', mark: { o: null }, m: [{ f: 'o', t: 'pay', k: 'cmd', l: 'o‘sha kalit bilan qayta', at: '40 s', p: [['Idempotency-Key: order-77-pay', 'Provayder takrorni taniydi: pul yana yechilmaydi, avvalgi javob qaytadi']] }, { f: 'pay', t: 'o', k: 'ok', l: 'yechilgan ✓', at: '40 s', set: { o: { holat: 'to‘lov ✓' } } }] },
        { t: 'Davom etadi', d: 'Ish qolgan joyidan davom etdi.', m: [{ f: 'o', t: 'del', k: 'cmd', l: 'kuryer tayinla', at: '41 s' }, { f: 'del', t: 'o', k: 'ok', l: '✓', at: '41 s', set: { o: { holat: 'tugadi ✓' } } }] },
      ],
      end: { t: 'Uch qoida', d: 'Uch qoida: **avval yozib qo‘y, keyin bajar; har buyruq takrorlansa zararsiz bo‘lsin; tugamay qolganlarini vaqti-vaqti bilan qidir.** Tayyor vositalar ham bor: Temporal, Inngest.' },
    },
  ],
}
