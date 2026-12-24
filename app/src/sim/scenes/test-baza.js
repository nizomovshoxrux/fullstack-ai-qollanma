// Integratsiya testlari: parallel ishlaydigan testlar bitta bazani bo‘lishsa
const N = {
  v: { label: 'Vitest', sub: '4 ishchi', icon: 'flask', x: 8, y: 50, mx: 50, my: 8, c: 'violet' },
  a: { label: 'Ishchi 1', sub: 'tasks.test.ts', icon: 'code', x: 36, y: 18, mx: 22, my: 34, c: 'blue' },
  b: { label: 'Ishchi 2', sub: 'reports.test.ts', icon: 'code', x: 36, y: 82, mx: 78, my: 34, c: 'teal' },
  d: { label: 'PostgreSQL', sub: 'konteynerda', icon: 'database', x: 68, y: 50, mx: 50, my: 62, c: 'amber' },
  e: { label: 'Alohida nusxa', sub: 'har ishchiga', icon: 'layers', x: 92, y: 50, mx: 50, my: 88 },
}
export default {
  title: 'Testlar bitta bazada: nega goh o‘tadi, goh yiqiladi',
  intro: 'Vitest test fayllarini **parallel** ishlatadi. Hammasi bitta jadvalga yozsa, bir testning ma’lumoti ikkinchisiga ko‘rinadi. Kod to‘g‘ri, test esa “ba’zan” yiqiladi.',
  facts: [['Flaky test', 'kod o‘zgarmasdan goh o‘tadi, goh yiqiladi'], ['Sabab', 'umumiy holat + parallel ishga tushish']],
  watch: ['`count` nega 0 emas?', '`ROLLBACK` nimani tozalaydi?', 'Qaysi usul COMMIT’ni ham sinay oladi?'],
  nodes: N, seq: ['v', 'a', 'b', 'd', 'e'],
  kinds: { run: ['Ishga tushirish', 'violet'], sql: ['SQL', 'blue'], ok: ['O‘tdi', 'green'], bad: ['Yiqildi', 'coral'] },
  variants: [
    {
      id: 'shared', label: 'Umumiy jadval', bad: true,
      steps: [
        { t: 'Ikki fayl bir vaqtda', d: 'Vitest har faylni alohida ishchiga berdi. Ikkalasi ham bitta bazaga ulangan.', m: [{ f: 'v', t: 'a', k: 'run', l: 'tasks.test' }, { f: 'v', t: 'b', k: 'run', l: 'reports.test' }], set: { d: { tasks: '0 qator' } } },
        { t: 'Birinchisi yozdi', d: 'Test uchta vazifa yaratdi va ularni tekshiryapti.', m: [{ f: 'a', t: 'd', k: 'sql', l: 'INSERT × 3', set: { d: { tasks: '3 qator' } } }] },
        { t: 'Ikkinchisi begona qatorni ko‘rdi', d: '“Bo‘sh loyihada hisobot 0 bo‘lsin” degan test aynan shu paytda sanadi.', mark: { b: 'bad' }, m: [{ f: 'b', t: 'd', k: 'sql', l: 'SELECT count(*)' }, { f: 'd', t: 'b', k: 'bad', l: '3 ≠ 0' }], ask: { q: 'Testni qayta ishga tushirsangiz?', o: ['Yana aniq shu joyda yiqiladi', 'Balki o‘tib ketadi — kim birinchi ulgurganiga bog‘liq'], a: 1, w: 'Shuning uchun flaky testni “qayta ishga tushir” deb yopib qo‘yish xavfli: bir kuni u haqiqiy xatoni ham shu bahona bilan o‘tkazib yuboradi.' } },
        { t: 'Oson, lekin sekin yechim', d: '`fileParallelism: false` — fayllar navbat bilan. Ishlaydi, faqat 200 ta fayl endi 4 baravar uzoq ketadi.', m: [{ f: 'v', t: 'a', k: 'run', l: 'navbat bilan' }] },
      ],
      end: { t: 'Aybdor — umumiy holat', d: 'Testlar bir-biridan mustaqil bo‘lsin: tartibi va parallelligi natijani o‘zgartirmasin.' },
    },
    {
      id: 'tx', label: 'Tranzaksiya + ROLLBACK',
      steps: [
        { t: 'Har test — o‘z tranzaksiyasida', d: '`beforeEach` da `BEGIN`, `afterEach` da `ROLLBACK`. Yozilgani bazada hech qachon “rasman” paydo bo‘lmaydi.', m: [{ f: 'a', t: 'd', k: 'sql', l: 'BEGIN' }, { f: 'b', t: 'd', k: 'sql', l: 'BEGIN' }] },
        { t: 'Bir-birini ko‘rmaydi', d: 'Birinchi test uchta qator yozdi. Ikkinchisi sanaydi: tasdiqlanmagan qatorlar boshqa tranzaksiyaga **ko‘rinmaydi**.', m: [{ f: 'a', t: 'd', k: 'sql', l: 'INSERT × 3' }, { f: 'b', t: 'd', k: 'sql', l: 'SELECT count(*)' }, { f: 'd', t: 'b', k: 'ok', l: '0 ✓' }] },
        { t: 'Tozalash — bir zumda', d: 'Hech narsani o‘chirish shart emas: `ROLLBACK` bir necha millisekundda hammasini yo‘q qiladi.', m: [{ f: 'a', t: 'd', k: 'sql', l: 'ROLLBACK' }, { f: 'b', t: 'd', k: 'sql', l: 'ROLLBACK' }], ask: { q: 'Bu usul nimani sinay **olmaydi**?', o: ['`UNIQUE` cheklovini', 'Kod o‘zi `COMMIT` qiladigan va commit’dan keyin ishlaydigan qismlarni'], a: 1, w: 'Masalan, outbox relay yoki `NOTIFY` faqat commit’dan keyin ko‘rinadi. Cheklovlar esa tranzaksiya ichida ham ishlaydi.' } },
      ],
      end: { t: 'Ko‘p testlar uchun eng tez usul', d: 'Shart: test va kod **bitta ulanishdan** foydalansin. Kod o‘zi tranzaksiya ochsa, u ichki `SAVEPOINT` ga aylanadi.' },
    },
    {
      id: 'schema', label: 'Har ishchiga alohida',
      steps: [
        { t: 'Bitta marta tayyorlanadi', d: 'Migratsiyalar faqat bir marta — **namuna** bazada bajariladi. Bu 8 soniya oladi.', m: [{ f: 'v', t: 'd', k: 'sql', l: 'migrate → app_template', set: { d: { namuna: 'tayyor' } } }] },
        { t: 'Nusxa ko‘chirish', d: '`CREATE DATABASE test_1 TEMPLATE app_template` — fayllar darajasida nusxa, migratsiyalarsiz. Ishchi raqami `VITEST_POOL_ID` dan olinadi.', m: [{ f: 'd', t: 'e', k: 'sql', l: 'test_1 … test_4', set: { e: { bazalar: 4 } }, p: [['CREATE DATABASE test_1 TEMPLATE app_template', '~0,1 s'], ['CREATE DATABASE test_2 TEMPLATE app_template', '~0,1 s']] }] },
        { t: 'Parallel va mustaqil', d: 'Har ishchi faqat o‘z bazasini ko‘radi. `COMMIT`, triggerlar, `NOTIFY` — hammasi haqiqiydek ishlaydi.', m: [{ f: 'a', t: 'e', k: 'sql', l: 'INSERT, COMMIT' }, { f: 'b', t: 'e', k: 'sql', l: 'SELECT count(*)' }, { f: 'e', t: 'b', k: 'ok', l: '0 ✓' }] },
        { t: 'Testlar orasida', d: 'Bitta ishchi ichidagi testlar ketma-ket boradi, shuning uchun har testdan oldin `TRUNCATE … RESTART IDENTITY CASCADE` yetadi.', m: [{ f: 'a', t: 'e', k: 'sql', l: 'TRUNCATE' }] },
      ],
      end: { t: 'Biroz ko‘proq sozlash, to‘liq erkinlik', d: 'Odatda ikkalasi birga: repository testlari — tranzaksiyada, butun oqimni sinaydigan e2e — alohida bazada.' },
    },
  ],
}
