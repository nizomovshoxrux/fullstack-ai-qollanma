// Prototip zanjiri: xususiyat qayerdan topiladi
const layers = [
  { id: 'e', l: 'err', s: '{ status: 401, code: "AUTH" }', c: 'blue', m: 'braces', d: 'Obyektning **o‘z** xususiyatlari. Qidiruv doim shu yerdan boshlanadi.' },
  { id: 'a', l: 'ApiError.prototype', s: 'get isAuth()', c: 'teal', m: 'box', d: 'Klass ichida yozgan metodlaringiz shu yerda — har obyektda emas, bitta joyda.' },
  { id: 'b', l: 'Error.prototype', s: 'message, name, toString()', c: 'violet', m: 'book', d: '`extends Error` shu havolani o‘rnatdi.' },
  { id: 'o', l: 'Object.prototype', s: 'hasOwnProperty()', c: 'amber', m: 'globe', d: 'Deyarli hamma obyektlarning oxirgi bekati. Undan keyin — `null`.' },
]
export default {
  kind: 'stack', title: 'Prototip zanjiri', layers, intro: 'Obyektda xususiyat topilmasa, JavaScript uni **prototipidan** qidiradi, u yerda ham bo‘lmasa — undan yuqorisidan. Shar — qidiruv.',
  watch: ['Metod har obyektda nusxalanadimi?', 'Topilmasa xato chiqadimi?'],
  variants: [
    { id: 'm', label: 'err.isAuth', steps: [
      { t: 'O‘zidan qidiradi', on: 'e', d: '`status` va `code` bor, `isAuth` yo‘q. Keyingi bekat — prototip.', go: [['top', 'e', 'blue', 'isAuth?']] },
      { t: 'Topildi', on: 'a', d: 'Klassda yozilgan getter. `this` esa baribir **err**: u `this.status === 401` ni tekshiradi.', go: [['e', 'a', 'green', 'topildi']], x: { a: 'ok' } },
    ], end: { t: 'Metod bitta, obyekt ko‘p', d: '10 000 ta `ApiError` bo‘lsa ham `isAuth` xotirada bir marta turadi. Strelka funksiya bilan yozilgan maydon esa har obyektda nusxalanadi.' } },
    { id: 's', label: 'err.toString()', steps: [
      { t: 'Ikki bekatda yo‘q', on: ['e', 'a'], d: 'O‘zida ham, `ApiError.prototype` da ham yozmagansiz.', go: [['top', 'e', 'blue', 'toString?'], ['e', 'a', 'blue', 'toString?']] },
      { t: 'Error.prototype’da bor', on: 'b', d: '`"ApiError: Sessiya tugadi"` — `Error` versiyasi. `Object.prototype` dagisiga (`[object Object]`) navbat yetmadi: birinchi topilgani olinadi.', go: [['a', 'b', 'green', 'topildi']], x: { b: 'ok' }, ask: { q: '`ApiError` ichida o‘z `toString()` ingizni yozsangiz-chi?', o: ['Xato: nom band', 'Sizniki ishlaydi, chunki oldinroq topiladi', 'Ikkalasi ham ishlaydi'], a: 1, w: 'Bu “override”. Ota klassnikini ham chaqirish uchun — `super.toString()`.' } },
    ], end: { t: 'Eng yaqini yutadi', d: 'Meros olish — nusxalash emas, **qidirish yo‘li**. Shuning uchun prototipga keyin qo‘shilgan metod ham eski obyektlarda paydo bo‘ladi.' } },
    { id: 'u', label: 'err.foo', bad: true, steps: [
      { t: 'Zanjir oxirigacha', on: ['e', 'a', 'b', 'o'], d: 'To‘rttasida ham yo‘q.', go: [['top', 'e', 'blue', 'foo?'], ['e', 'a', 'blue', 'foo?'], ['a', 'b', 'blue', 'foo?'], ['b', 'o', 'blue', 'foo?']] },
      { t: 'null → undefined', d: 'Xato chiqmaydi, jimgina `undefined`. Xato keyingi qadamda: `err.foo.bar` — “Cannot read properties of undefined”.', go: [['o', 'wire', 'coral', 'undefined']] },
    ], end: { t: 'Nomidagi harf xatosi ham shunday', d: '`err.staus` — `undefined`. TypeScript aynan shuni yozayotgan paytingizda ushlaydi. O‘zidamikan? — `Object.hasOwn(err, \'status\')`.' } },
  ],
}
