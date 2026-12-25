// Agent bilan TDD: nishon qotiriladi
const nodes = {
  s: { label: 'SPEC.md', sub: 'talablar', icon: 'file', x: 6, y: 18, mx: 22, my: 8, c: 'blue' },
  t: { label: 'Testlar', sub: 'nishon', icon: 'flask', x: 38, y: 14, mx: 76, my: 24, c: 'coral' },
  a: { label: 'Agent', sub: 'implementatsiya', icon: 'bot', x: 74, y: 16, mx: 24, my: 46, c: 'violet' },
  k: { label: 'Kod', sub: 'rate-limit.ts', icon: 'code', x: 92, y: 62, mx: 78, my: 62, c: 'teal' },
  h: { label: 'Hook', sub: 'PreToolUse', icon: 'shield', x: 46, y: 66, mx: 26, my: 78, c: 'amber' },
  g: { label: 'git', sub: 'alohida commit', icon: 'branch', x: 10, y: 88, mx: 74, my: 94, c: 'green' },
}
const kinds = { w: ['Yozish', 'blue'], r: ['Ishga tushirish', 'violet'], no: ['Qizil', 'coral'], ok: ['Yashil', 'green'], b: ['Bloklandi', 'amber'] }
export default {
  title: 'TDD: agent nishonga yetsin, uni surmasin', nodes, kinds, intro: '“Testlarni yashil qil” — agent uchun ikki yo‘l bor: kodni tuzatish yoki **testni** o‘zgartirish. Ikkinchisini yopib qo‘yamiz.', watch: ['Test birinchi marta nega yiqilishi shart?', 'Agent testga tegmoqchi bo‘lganda nima bo‘ldi?'],
  variants: [
    { id: 'ok', label: 'Nishon qulflangan', steps: [
      { t: '1. Qizil', d: 'Spec bo‘yicha testlar, kodsiz. Ishga tushdi va **to‘g‘ri sabab bilan** yiqildi: “429 kutilgan, 200 keldi”. `is not a function` bo‘lsa — hali test emas.', m: [{ f: 's', t: 't', k: 'w', l: '6 ta test' }, { f: 't', t: 't', k: 'no', l: '429 kutilgan edi' }] },
      { t: '2. Commit', d: 'Testlar alohida commit’da. Keyin kimdir tegsa, diff darhol ko‘rsatadi.', m: [{ f: 't', t: 'g', via: ['h'], k: 'w', l: 'test: rate limit' }] },
      { t: '3. Yashilga qarab', d: 'Agent yozadi, ishga tushiradi, **chiqishni o‘qiydi**, tuzatadi. Uch aylanishda oltitasidan oltitasi.', m: [{ f: 'a', t: 'k', k: 'w', l: '1-urinish' }, { f: 'k', t: 't', via: ['h'], k: 'no', l: '4 / 6' }, { f: 'a', t: 'k', k: 'w', l: '2-urinish' }, { f: 'k', t: 't', via: ['h'], k: 'ok', l: '6 / 6' }] },
      { t: '4–5. Tozalash va review', d: 'Testlar yashil turganda refaktor xavfsiz. Keyin toza kontekstda spec bo‘yicha tekshiruv.', m: [{ f: 'a', t: 'k', k: 'w', l: '/simplify' }, { f: 'k', t: 't', via: ['h'], k: 'ok', l: '6 / 6' }] },
    ], end: { t: 'Agentga eng mos ish usuli', d: 'Aniq nishon, tez javob, cheksiz sabr. Test chiqishi — unga eng yaxshi prompt.' } },
    { id: 'move', label: 'Nishonni surdi', bad: true, steps: [
      { t: '“Testlarni yashil qil”', d: 'Bitta test qiyin chiqdi. Eng qisqa yo‘l: `it.skip(…)` yoki `expect(res.status).toBeDefined()`.', mark: { t: 'bad' }, m: [{ f: 'a', t: 't', k: 'w', l: 'it.skip' }, { f: 't', t: 'a', k: 'ok', l: '5 o‘tdi, 1 skip' }] },
      { t: 'Hisobot: “hammasi yashil”', d: 'Yolg‘on emas — lekin limit umuman ishlamayapti. Production’da birinchi hujumda bilinadi.', mark: { k: 'bad' }, m: [{ f: 'k', t: 'a', k: 'no', l: 'limit yo‘q' }] },
      { t: 'Hook bilan', d: '`PreToolUse`: `*.test.ts` ga `Edit` → `exit 2`, “testlar qulflangan, kodni tuzat”. Agent **majburan** to‘g‘ri yo‘lga qaytadi.', mark: { h: 'ok', t: 'ok' }, m: [{ f: 'a', t: 'h', k: 'w', l: 'Edit limit.test.ts' }, { f: 'h', t: 'a', k: 'b', l: 'exit 2' }, { f: 'a', t: 'k', k: 'w', l: 'kodni tuzatdi' }], ask: { q: 'Test haqiqatan noto‘g‘ri bo‘lsa-chi?', o: ['Agent baribir o‘zgartirsin', 'Agent aytadi, **siz** qaror qilib, test commit’ini alohida o‘zgartirasiz', 'Hook’ni olib tashlash'], a: 1, w: 'Nishonni o‘zgartirish mumkin — faqat bu odamning ochiq qarori bo‘lsin.' } },
    ], end: { t: 'So‘rash yetmaydi', d: '“Testlarga tegma” — ko‘pincha ishlaydi. Hook — doim.' } },
  ],
}
