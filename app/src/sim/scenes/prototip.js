// Prototip zanjiri: xususiyat qayerdan topiladi
const layers = [
  { id: 'e', l: 'err', s: '{ status: 401, code: "AUTH" }', c: 'blue', m: 'braces', d: 'Obyektning **o‘z** maydonlari. Qidiruv doim shu yerdan boshlanadi.' },
  { id: 'a', l: 'ApiError.prototype', s: 'get isAuth()', c: 'teal', m: 'box', d: 'Klass ichida yozilgan metodlar shu yerda turadi: har obyektda emas, hammasi uchun bitta joyda.' },
  { id: 'b', l: 'Error.prototype', s: 'message, name, toString()', c: 'violet', m: 'book', d: '`ApiError` klassi `extends Error` deb yozilgan, shuning uchun keyingi bo‘g‘in — `Error` ning metodlari.' },
  { id: 'o', l: 'Object.prototype', s: 'hasOwnProperty()', c: 'amber', m: 'globe', d: 'Deyarli hamma obyektlar uchun oxirgi bo‘g‘in. Undan keyin hech narsa yo‘q (`null`).' },
]
export default {
  kind: 'stack', title: 'Prototip: metod obyektda bo‘lmasa, qayerdan topiladi', layers, intro: '`err` obyektida `status` va `code` bor, xolos. Lekin `err.isAuth` va `err.toString()` ham ishlaydi. Qayerdan?\n**Prototip nima:** har obyektning “otasi” — boshqa obyektga havolasi. Maydon obyektning o‘zida topilmasa, JavaScript otasidan, keyin uning otasidan qidiradi.\n**Rasmda** shar — shu qidiruv.',
  watch: ['Metod har bir obyektga nusxalanadimi?', 'Hech qayerda topilmasa, xato chiqadimi?'],
  variants: [
    { id: 'm', label: 'err.isAuth', steps: [
      { t: 'O‘zidan qidiradi', on: 'e', d: '`err` ning o‘zida `status` va `code` bor, `isAuth` yo‘q. Qidiruv keyingi bo‘g‘inga — prototipiga o‘tadi.', go: [['top', 'e', 'blue', 'isAuth?']] },
      { t: 'Topildi', on: 'a', d: 'Topildi: `isAuth` klass ichida yozilgan. U ishlaganda `this` baribir **err** bo‘ladi, ya’ni `err.status === 401` ni tekshiradi.', go: [['e', 'a', 'green', 'topildi']], x: { a: 'ok' } },
    ], end: { t: 'Metod bitta, obyekt ko‘p', d: '10 000 ta `ApiError` yaratilsa ham `isAuth` xotirada bitta. Strelkali funksiya qilib yozilgan maydon esa har obyektda alohida nusxa bo‘ladi.' } },
    { id: 's', label: 'err.toString()', steps: [
      { t: 'Ikki bo‘g‘inda yo‘q', on: ['e', 'a'], d: '`toString` `err` ning o‘zida ham, `ApiError` klassida ham yozilmagan. Qidiruv yuqoriga davom etadi.', go: [['top', 'e', 'blue', 'toString?'], ['e', 'a', 'blue', 'toString?']] },
      { t: 'Error.prototype’da bor', on: 'b', d: '`Error` da topildi va `"ApiError: Sessiya tugadi"` degan matn qaytdi. Undan yuqoridagi `Object` da ham `toString` bor, lekin birinchi topilgani olinadi.', go: [['a', 'b', 'green', 'topildi']], x: { b: 'ok' }, ask: { q: '`ApiError` ichida o‘zingizning `toString()` metodingizni yozsangiz, nima bo‘ladi?', o: ['Xato: nom band', 'Sizniki ishlaydi, chunki oldinroq topiladi', 'Ikkalasi ham ishlaydi'], a: 1, w: 'Qidiruv avval `ApiError` ga boradi, shuning uchun sizniki topiladi va ishlaydi. Bu **override** (ustidan yozish) deyiladi. Otasinikini ham chaqirish kerak bo‘lsa — `super.toString()`.' } },
    ], end: { t: 'Eng yaqindagisi ishlaydi', d: 'Klassdan meros olganda metodlar nusxalanmaydi, faqat **qidirish yo‘li** belgilanadi.' } },
    { id: 'u', label: 'err.foo', bad: true, steps: [
      { t: 'Zanjir oxirigacha', on: ['e', 'a', 'b', 'o'], d: '`foo` degan maydon to‘rtala bo‘g‘inda ham yo‘q.', go: [['top', 'e', 'blue', 'foo?'], ['e', 'a', 'blue', 'foo?'], ['a', 'b', 'blue', 'foo?'], ['b', 'o', 'blue', 'foo?']] },
      { t: 'null → undefined', d: 'Xato chiqmaydi, `undefined` qaytadi. Xato keyingi qadamda bo‘ladi: `err.foo.bar` deb yozilsa, “Cannot read properties of undefined” chiqadi.', go: [['o', 'wire', 'coral', 'undefined']] },
    ], end: { t: 'Harf xatosi ham shunday yashirinadi', d: '`err.staus` (bitta harf tushib qolgan) ham `undefined` beradi, xato bermaydi. TypeScript bunday xatoni yozayotgan paytingizda ko‘rsatadi. Maydon obyektning o‘zida bor-yo‘qligini `Object.hasOwn(err, \'status\')` tekshiradi.' } },
  ],
}
