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
  title: 'Node bu faylni qaysi tizimda ochadi', nodes, kinds, intro: 'Fayl ichidagi `import` yoki `require` ga qarab emas: Node avval **kengaytmaga**, keyin eng yaqin `package.json` ga qaraydi.', watch: ['`.js` kengaytmasi nimani anglatadi?', 'Ikki tizim bir-birini chaqira oladimi?'],
  variants: [
    { id: 'esm', label: '"type": "module"', steps: [
      { t: 'Kengaytma', d: '`.mjs` — doim ESM, `.cjs` — doim CommonJS. `.js` esa hech narsa demaydi — keyingi savol.', m: [{ f: 'f', t: 'n', k: 'q', l: 'app.js' }] },
      { t: 'Eng yaqin package.json', d: 'Papkadan yuqoriga qarab birinchi topilgani. `"type": "module"` — demak shu papkadagi hamma `.js` — ESM.', m: [{ f: 'n', t: 'p', k: 'q', l: 'type?' }, { f: 'p', t: 'n', k: 'd', l: '"module"' }] },
      { t: 'ESM sifatida', d: '`import`, `export`, top-level `await`, `import.meta.dirname`. Nisbiy yo‘lda kengaytma **majburiy**: `./db.js`.', m: [{ f: 'n', t: 'e', k: 'ok', l: 'import' }] },
    ], end: { t: 'Yangi loyiha uchun — ESM', d: 'NestJS 12, Vite, Vitest — hammasi ESM. `package.json` ga bitta qator yozing va unuting.' } },
    { id: 'miss', label: 'type unutilgan', bad: true, steps: [
      { t: '.js + type yo‘q', d: 'Standart — CommonJS. Ichida esa `import` yozilgan.', m: [{ f: 'f', t: 'n', k: 'q', l: 'app.js' }, { f: 'n', t: 'p', k: 'q', l: 'type?' }, { f: 'p', t: 'n', k: 'd', l: 'yozilmagan' }] },
      { t: 'Eski xato', d: '`Cannot use import statement outside a module` — yillar davomida eng ko‘p qidirilgan xatolardan biri.', mark: { c: 'bad' }, m: [{ f: 'n', t: 'c', k: 'no', l: 'SyntaxError' }] },
      { t: 'Yangi Node o‘zi taxmin qiladi', d: 'Node 22.7+ `import` ni ko‘rsa, faylni ESM sifatida **qayta** ochadi. Ishlaydi, lekin ishga tushish sekinroq va boshqa asboblar buni bilmaydi.', mark: { e: 'ok' }, m: [{ f: 'n', t: 'e', k: 'ok', l: 'qayta urinish' }] },
    ], end: { t: 'Taxminga tayanmang', d: '`"type"` ni aniq yozing — TypeScript, Vitest va boshqalar ham aynan shunga qaraydi.' } },
    { id: 'mix', label: 'Ikkalasi birga', steps: [
      { t: 'ESM ichidan CommonJS', d: '`import pkg from \'eski-paket\'` — doim ishlagan. Nomli importlar ba’zan topilmaydi: `const { x } = pkg`.', m: [{ f: 'e', t: 'c', k: 'ok', l: 'import' }] },
      { t: 'CommonJS ichidan ESM', d: '`require(esm)` — Node 22.12+ dan bayroqsiz. Kutubxonalar endi faqat ESM chiqarishi mumkin.', m: [{ f: 'c', t: 'e', k: 'ok', l: 'require()' }] },
      { t: 'Bitta istisno', d: 'ESM faylda top-level `await` bo‘lsa, `require` uni kuta olmaydi: `ERR_REQUIRE_ASYNC_MODULE`. Bunda `await import()`.', mark: { e: 'bad' }, m: [{ f: 'c', t: 'e', k: 'no', l: 'ERR_REQUIRE_ASYNC' }], ask: { q: 'Kutubxona yozyapsiz. Ikkala formatda chiqarish kerakmi?', o: ['Ha, doim', 'Ko‘pincha yo‘q: ESM yetadi, faqat top-level `await` ishlatmang', 'Faqat CommonJS'], a: 1, w: 'Ikki format — ikki nusxa: `instanceof` va umumiy holat buzilishi mumkin (“dual package hazard”).' } },
    ], end: { t: 'Urush deyarli tugadi', d: 'Node 20.19+ va 22.12+ da ikkala yo‘nalish ham ochiq.' } },
  ],
}
