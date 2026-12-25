// CommonJS va ES modullar: Node faylni qanday ochadi
const nodes = {
  f: { label: 'app.js', sub: 'fayl', icon: 'file', x: 6, y: 50, mx: 20, my: 9, c: 'blue' },
  p: { label: 'package.json', sub: 'eng yaqini', icon: 'braces', x: 34, y: 16, mx: 76, my: 24, c: 'amber' },
  n: { label: 'Node yuklovchi', sub: 'qaror qiladi', icon: 'cog', x: 44, y: 66, mx: 26, my: 46, c: 'gray' },
  e: { label: 'ES modul', sub: 'import, await', icon: 'puzzle', x: 82, y: 18, mx: 76, my: 68, c: 'green' },
  c: { label: 'CommonJS', sub: 'require', icon: 'box', x: 88, y: 86, mx: 30, my: 92, c: 'coral' },
}
const kinds = { q: ['O‘qish', 'blue'], d: ['Qaror', 'amber'], ok: ['Yuklandi', 'green'], no: ['Xato', 'coral'] }
export default {
  title: 'Node.js fayldagi importni qanday tushunadi', nodes, kinds, intro: 'Kodni fayllarga bo‘lib, bir-biriga ulashning ikki usuli bor: yangi — **ES modullar** (`import`), eski — **CommonJS** (`require`).\nNode.js qaysi birini ishlatishni fayl ichidagi kodga emas, avval **fayl kengaytmasiga**, keyin eng yaqin `package.json` ga qarab hal qiladi.', watch: ['`.js` kengaytmasidan qaysi usul ekani bilinadimi?', 'Ikki usul bir-birining faylini ishlata oladimi?'],
  variants: [
    { id: 'esm', label: '"type": "module"', steps: [
      { t: 'Kengaytma', d: '`.mjs` — doim yangi usul, `.cjs` — doim eski. `.js` esa hech narsa bildirmaydi, shuning uchun Node keyingi joyga qaraydi.', m: [{ f: 'f', t: 'n', k: 'q', l: 'app.js' }] },
      { t: 'Eng yaqin package.json', d: 'Papkadan yuqoriga chiqib, birinchi uchragan `package.json` ni o‘qidi. Unda `"type": "module"` yozilgan: demak, hamma `.js` fayl yangi usulda.', m: [{ f: 'n', t: 'p', k: 'q', l: 'type?' }, { f: 'p', t: 'n', k: 'd', l: '"module"' }] },
      { t: 'ESM sifatida', d: 'Fayl ES modul sifatida ochildi: `import`, `export` ishlaydi, `await` ni funksiyasiz ham yozsa bo‘ladi. Faylni ulashda kengaytmasi **shart**: `./db.js`.', m: [{ f: 'n', t: 'e', k: 'ok', l: 'import' }] },
    ], end: { t: 'Yangi loyiha uchun — ESM', d: 'Yangi loyihada `package.json` ga shu bitta qatorni yozing. NestJS 12, Vite va Vitest ham shu usulda.' } },
    { id: 'miss', label: 'type unutilgan', bad: true, steps: [
      { t: '.js + type yo‘q', d: '`package.json` da `type` yozilmagan. Unda `.js` eski usul deb hisoblanadi, ichida esa `import` yozilgan.', m: [{ f: 'f', t: 'n', k: 'q', l: 'app.js' }, { f: 'n', t: 'p', k: 'q', l: 'type?' }, { f: 'p', t: 'n', k: 'd', l: 'yozilmagan' }] },
      { t: 'Eski xato', d: 'Eski Node xato berardi: `Cannot use import statement outside a module`. Yillar davomida eng ko‘p qidirilgan xatolardan biri.', mark: { c: 'bad' }, m: [{ f: 'n', t: 'c', k: 'no', l: 'SyntaxError' }] },
      { t: 'Yangi Node o‘zi taxmin qiladi', d: 'Node 22.7 dan boshlab o‘zi taxmin qiladi: `import` ni ko‘rsa, faylni **qayta**, yangi usulda ochadi. Ishlaydi, lekin sekinroq boshlanadi va boshqa asboblar buni bilmaydi.', mark: { e: 'ok' }, m: [{ f: 'n', t: 'e', k: 'ok', l: 'qayta urinish' }] },
    ], end: { t: 'Taxminga tayanmang', d: 'Taxminga suyanmang, `"type"` ni aniq yozing: TypeScript va Vitest ham shunga qaraydi.' } },
    { id: 'mix', label: 'Ikkalasi birga', steps: [
      { t: 'ESM ichidan CommonJS', d: 'Yangi usuldagi fayldan eski paketni ishlatish: `import pkg from \'eski-paket\'` — bu doim ishlagan. Ba’zan qismini alohida olish kerak bo‘ladi: `const { x } = pkg`.', m: [{ f: 'e', t: 'c', k: 'ok', l: 'import' }] },
      { t: 'CommonJS ichidan ESM', d: 'Eski usuldagi fayldan yangi paketni `require` qilish Node 22.12 dan beri ishlaydi. Shuning uchun ko‘p kutubxonalar endi faqat yangi usulda chiqyapti.', m: [{ f: 'c', t: 'e', k: 'ok', l: 'require()' }] },
      { t: 'Bitta istisno', d: 'Bitta istisno: yangi fayl boshida `await` bo‘lsa, `require` uni kuta olmaydi va `ERR_REQUIRE_ASYNC_MODULE` xatosi chiqadi. Unda `await import()` yozing.', mark: { e: 'bad' }, m: [{ f: 'c', t: 'e', k: 'no', l: 'ERR_REQUIRE_ASYNC' }], ask: { q: 'Kutubxona yozyapsiz. Ikkala formatda chiqarish kerakmi?', o: ['Ha, doim', 'Ko‘pincha yo‘q: ESM yetadi, faqat top-level `await` ishlatmang', 'Faqat CommonJS'], a: 1, w: 'Ikkala ko‘rinishda chiqarilsa, dasturda paketning ikki nusxasi paydo bo‘lishi va ular bir-birini tanimasligi mumkin.' } },
    ], end: { t: 'Urush deyarli tugadi', d: 'Node 20.19 va 22.12 dan yangi versiyalarda ikki usul bir-birini ishlata oladi.' } },
  ],
}
