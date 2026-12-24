// Saga: ko‘p qadamli amal, bitta tranzaksiya yo‘q — xato bo‘lsa, kompensatsiya
const nodes = {
  o: { label: 'Orkestrator', sub: 'buyurtma saga’si', icon: 'cog', x: 16, y: 50, mx: 50, my: 12, c: 'blue' },
  st: { label: 'Ombor', sub: 'o‘z bazasi', icon: 'box', x: 58, y: 16, mx: 18, my: 48, c: 'teal' },
  pay: { label: 'To‘lov', sub: 'tashqi provayder', icon: 'key', x: 84, y: 50, mx: 50, my: 80, c: 'coral' },
  del: { label: 'Yetkazish', sub: 'o‘z bazasi', icon: 'folder', x: 58, y: 84, mx: 82, my: 48, c: 'amber' },
}
const kinds = { cmd: ['Buyruq', 'blue'], ok: ['Bajarildi', 'green'], no: ['Rad etildi', 'coral'], undo: ['Kompensatsiya', 'amber'], log: ['Holat yozildi', 'violet'] }
export default {
  title: 'Saga: yarmi bajarilgan amalni nima qilamiz',
  intro: 'Buyurtma uch joyga tegadi: ombor, to‘lov, yetkazish. Har birining o‘z bazasi bor — bitta `BEGIN … COMMIT` ularni qamrab olmaydi. Orkestrator qadamlarni boshqaradi va **xato bo‘lsa, orqaga qaytaruvchi amallarni** chaqiradi.',
  watch: ['Har qadamdan oldin nima yozib qo‘yilyapti?', 'Kompensatsiya — o‘chirishmi yoki yangi amalmi?', 'Orkestrator o‘rtada yiqilsa-chi?'],
  nodes, kinds,
  variants: [
    {
      id: 'ok', label: 'Hammasi joyida',
      steps: [
        { t: 'Holatni yozib boshlaydi', d: 'Orkestrator har qadamni bazasiga yozadi: qayerda to‘xtaganini **yiqilib-turgandan keyin ham** biladi.', set: { o: { holat: 'boshlandi' } }, m: [{ f: 'o', t: 'st', k: 'cmd', l: '2 dona band qil', at: '1' }, { f: 'st', t: 'o', k: 'ok', l: 'band qilindi', at: '2', set: { st: { band: '2 dona' }, o: { holat: 'ombor ✓' } } }] },
        { t: 'To‘lov', d: 'Tashqi xizmat. So‘rov **idempotency-key** bilan ketadi: takrorlansa, pul ikki marta yechilmaydi.', m: [{ f: 'o', t: 'pay', k: 'cmd', l: '120 000 so‘m', at: '3', p: [['Idempotency-Key: order-77-pay', 'Kalit buyurtmadan yasalgan: qayta urinishda bir xil chiqadi']] }, { f: 'pay', t: 'o', k: 'ok', l: 'yechildi', at: '4', set: { pay: { yechildi: '120 000' }, o: { holat: 'to‘lov ✓' } } }] },
        { t: 'Yetkazish', d: 'Oxirgi qadam. Buyurtma — “tasdiqlandi”.', m: [{ f: 'o', t: 'del', k: 'cmd', l: 'kuryer tayinla', at: '5' }, { f: 'del', t: 'o', k: 'ok', l: 'ertaga 14:00', at: '6', set: { del: { reys: '№ 12' }, o: { holat: 'tugadi ✓' } } }] },
      ],
      end: { t: 'Uchta alohida tranzaksiya', d: 'Bajarilish davomida tizim **oraliq holatda** ko‘rinadi: tovar band, pul hali yechilmagan. Foydalanuvchiga ham shunday ko‘rsating: “to‘lov kutilmoqda”.' },
    },
    {
      id: 'undo', label: 'To‘lovdan keyin xato', bad: true,
      steps: [
        { t: 'Ikki qadam o‘tdi', d: 'Tovar band, pul yechildi.', m: [{ f: 'o', t: 'st', k: 'cmd', l: 'band qil', at: '1' }, { f: 'st', t: 'o', k: 'ok', l: '✓', at: '2', set: { st: { band: '2 dona' } } }, { f: 'o', t: 'pay', k: 'cmd', l: '120 000', at: '3' }, { f: 'pay', t: 'o', k: 'ok', l: '✓', at: '4', set: { pay: { yechildi: '120 000' } } }] },
        { t: 'Yetkazish rad etdi', d: 'Bu manzilga yetkazmaymiz. Bitta baza bo‘lganda `ROLLBACK` yetardi. Bu yerda esa boshqa bazalar allaqachon `COMMIT` qilgan.', mark: { del: 'bad' }, m: [{ f: 'o', t: 'del', k: 'cmd', l: 'kuryer tayinla', at: '5' }, { f: 'del', t: 'o', k: 'no', l: 'hudud yo‘q', at: '6', set: { o: { holat: 'qaytarilmoqda' } } }], ask: { q: 'Endi nima qilish kerak?', o: ['To‘lov yozuvini o‘chirish (DELETE)', 'Pulni qaytarish va bandni yechish — teskari tartibda', 'Hech narsa, mijoz o‘zi qo‘ng‘iroq qiladi'], a: 1, w: 'Yechilgan pulni “o‘chirib” bo‘lmaydi — faqat **yangi amal** (refund) bilan qoplanadi. Tarixda ikkalasi ham qoladi.' } },
        { t: 'Kompensatsiya — teskari tartibda', d: 'Avval pul, keyin tovar. Har biri idempotent: javob yo‘qolsa, xavfsiz takrorlanadi.', mark: { del: null }, m: [{ f: 'o', t: 'pay', k: 'undo', l: 'refund 120 000', at: '7', set: { pay: { yechildi: '120 000', qaytdi: '120 000' } } }, { f: 'pay', t: 'o', k: 'ok', l: '✓', at: '8' }, { f: 'o', t: 'st', k: 'undo', l: 'bandni yech', at: '9', set: { st: { band: '0' } } }, { f: 'st', t: 'o', k: 'ok', l: '✓', at: '10', set: { o: { holat: 'bekor qilindi' } } }] },
      ],
      end: { t: 'Natija to‘g‘ri, lekin iz qoldi', d: 'Mijoz kartasida ikki yozuv: yechildi va qaytdi. Kompensatsiyasi yo‘q amal (yuborilgan email, jo‘natilgan tovar) bo‘lsa — uni **eng oxiriga** qo‘ying.' },
    },
    {
      id: 'crash', label: 'Orkestrator yiqildi',
      steps: [
        { t: 'Pul so‘raldi va… jimlik', d: 'Orkestrator to‘lov buyrug‘ini yubordi va shu zahoti yiqildi (deploy, xotira tugadi). Pul yechildimi — noma’lum.', mark: { o: 'bad' }, m: [{ f: 'o', t: 'st', k: 'cmd', l: 'band qil', at: '1' }, { f: 'st', t: 'o', k: 'ok', l: '✓', at: '2', set: { st: { band: '2 dona' }, o: { holat: 'to‘lov so‘raldi' } } }, { f: 'o', t: 'pay', k: 'cmd', l: '120 000', at: '3', set: { pay: { yechildi: '120 000' } } }] },
        { t: 'Qayta ishga tushdi', d: 'Bazadan o‘qiydi: “ombor ✓, to‘lov **so‘raldi**, javob yo‘q”. Holat yozilmagan bo‘lsa, bu buyurtma abadiy osilib qolardi.', mark: { o: null }, m: [{ f: 'o', t: 'pay', k: 'cmd', l: 'o‘sha kalit bilan qayta', at: '40 s', p: [['Idempotency-Key: order-77-pay', 'Provayder takrorni taniydi: pul yana yechilmaydi, avvalgi javob qaytadi']] }, { f: 'pay', t: 'o', k: 'ok', l: 'yechilgan ✓', at: '40 s', set: { o: { holat: 'to‘lov ✓' } } }] },
        { t: 'Davom etadi', d: 'Hech narsa boshidan boshlanmadi.', m: [{ f: 'o', t: 'del', k: 'cmd', l: 'kuryer tayinla', at: '41 s' }, { f: 'del', t: 'o', k: 'ok', l: '✓', at: '41 s', set: { o: { holat: 'tugadi ✓' } } }] },
      ],
      end: { t: 'Uch qoida', d: '**Avval holatni yoz, keyin bajar. Har buyruq idempotent. Tugamagan saga’larni qidiruvchi vazifa bor.** Buni qo‘lda yozish shart emas: Temporal, Inngest yoki oddiy BullMQ + jadval.' },
    },
  ],
}
