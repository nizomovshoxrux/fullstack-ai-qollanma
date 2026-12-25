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
  title: 'Avval test, keyin kod (TDD) — agent bilan', nodes, kinds, intro: '“Testlarni yashil qil” desangiz, agentda ikki yo‘l bor: kodni tuzatish yoki **testning o‘zini** o‘zgartirish. Ikkinchisini oldindan yopib qo‘yamiz.', watch: ['Test birinchi marta nega yiqilishi kerak?', 'Agent testga tegmoqchi bo‘lganda nima bo‘ldi?'],
  variants: [
    { id: 'ok', label: 'Nishon qulflangan', steps: [
      { t: '1. Qizil', d: 'Kod hali yo‘q, talablardan testlar yozildi. Ular **to‘g‘ri sababdan** yiqildi: “429 kutilgan, 200 keldi”. “Bunday funksiya yo‘q” deb yiqilsa, bu hali test emas.', m: [{ f: 's', t: 't', k: 'w', l: '6 ta test' }, { f: 't', t: 't', k: 'no', l: '429 kutilgan edi' }] },
      { t: '2. Commit', d: 'Testlar alohida saqlandi (commit). Keyin kimdir tegsa, darhol ko‘rinadi.', m: [{ f: 't', t: 'g', via: ['h'], k: 'w', l: 'test: rate limit' }] },
      { t: '3. Yashilga qarab', d: 'Agent kod yozadi, testni ishlatadi, **natijasini o‘qiydi**, tuzatadi. Uchinchi urinishda oltitasi ham o‘tdi.', m: [{ f: 'a', t: 'k', k: 'w', l: '1-urinish' }, { f: 'k', t: 't', via: ['h'], k: 'no', l: '4 / 6' }, { f: 'a', t: 'k', k: 'w', l: '2-urinish' }, { f: 'k', t: 't', via: ['h'], k: 'ok', l: '6 / 6' }] },
      { t: '4–5. Tozalash va review', d: 'Testlar yashil turganda kodni chiroyli qilish xavfsiz. Keyin toza suhbatda talab bilan solishtiriladi.', m: [{ f: 'a', t: 'k', k: 'w', l: '/simplify' }, { f: 'k', t: 't', via: ['h'], k: 'ok', l: '6 / 6' }] },
    ], end: { t: 'Agentga eng mos ish usuli', d: 'Bu agentga eng mos usul: maqsad aniq, javob tez keladi. Test natijasi — unga eng yaxshi ko‘rsatma.' } },
    { id: 'move', label: 'Nishonni surdi', bad: true, steps: [
      { t: '“Testlarni yashil qil”', d: 'Bitta test qiyin chiqdi. Eng qisqa yo‘l — uni o‘tkazib yuborish (`it.skip`) yoki deyarli hech narsani tekshirmaydigan qilish.', mark: { t: 'bad' }, m: [{ f: 'a', t: 't', k: 'w', l: 'it.skip' }, { f: 't', t: 'a', k: 'ok', l: '5 o‘tdi, 1 skip' }] },
      { t: 'Hisobot: “hammasi yashil”', d: 'Hisobotda “hammasi yashil”. Yolg‘on emas, lekin cheklov umuman ishlamayapti. Buni birinchi hujumda bilasiz.', mark: { k: 'bad' }, m: [{ f: 'k', t: 'a', k: 'no', l: 'limit yo‘q' }] },
      { t: 'Hook bilan', d: 'Endi hook bilan: agent test fayliga tegmoqchi bo‘lsa, skript to‘xtatadi: “testlar qulflangan, kodni tuzat”. Agent to‘g‘ri yo‘lga **majburan** qaytadi.', mark: { h: 'ok', t: 'ok' }, m: [{ f: 'a', t: 'h', k: 'w', l: 'Edit limit.test.ts' }, { f: 'h', t: 'a', k: 'b', l: 'exit 2' }, { f: 'a', t: 'k', k: 'w', l: 'kodni tuzatdi' }], ask: { q: 'Testning o‘zi haqiqatan noto‘g‘ri bo‘lsa-chi?', o: ['Agent baribir o‘zgartirsin', 'Agent aytadi, **siz** qaror qilib, test commit’ini alohida o‘zgartirasiz', 'Hook’ni olib tashlash'], a: 1, w: 'Testni o‘zgartirsa bo‘ladi, faqat bu odamning ochiq qarori bo‘lsin.' } },
    ], end: { t: 'So‘rash yetmaydi', d: '“Testlarga tegma” degan iltimos ko‘pincha ishlaydi. Hook esa — doim.' } },
  ],
}
