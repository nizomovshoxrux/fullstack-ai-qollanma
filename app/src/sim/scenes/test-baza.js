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
  intro: 'Testlar tez tugashi uchun **bir vaqtda** ishlaydi. Hammasi bitta jadvalga yozsa, bir testning ma’lumoti ikkinchisiga ko‘rinib qoladi. Kod to‘g‘ri, test esa goh o‘tadi, goh yiqiladi. Bunday test **flaky** (beqaror) deyiladi.',
  facts: [['Flaky test', 'kod o‘zgarmasdan goh o‘tadi, goh yiqiladi'], ['Sabab', 'umumiy holat + parallel ishga tushish']],
  watch: ['Ikkinchi test nega 0 o‘rniga boshqa son ko‘rdi?', '`ROLLBACK` nimani tozalaydi?', 'Qaysi usul haqiqiy saqlashni (`COMMIT`) ham tekshira oladi?'],
  nodes: N, seq: ['v', 'a', 'b', 'd', 'e'],
  kinds: { run: ['Ishga tushirish', 'violet'], sql: ['SQL', 'blue'], ok: ['O‘tdi', 'green'], bad: ['Yiqildi', 'coral'] },
  variants: [
    {
      id: 'shared', label: 'Umumiy jadval', bad: true,
      steps: [
        { t: 'Ikki fayl bir vaqtda', d: 'Vitest har faylni alohida ishchiga berdi. Ikkalasi ham bitta bazaga ulangan.', m: [{ f: 'v', t: 'a', k: 'run', l: 'tasks.test' }, { f: 'v', t: 'b', k: 'run', l: 'reports.test' }], set: { d: { tasks: '0 qator' } } },
        { t: 'Birinchisi yozdi', d: 'Birinchi test uchta vazifa yaratdi va ularni tekshiryapti.', m: [{ f: 'a', t: 'd', k: 'sql', l: 'INSERT × 3', set: { d: { tasks: '3 qator' } } }] },
        { t: 'Ikkinchisi begona qatorni ko‘rdi', d: 'Ikkinchi test “bo‘sh loyihada hisobot 0 bo‘lsin” deydi. Aynan shu paytda sanadi va begona uchta qatorni ko‘rdi.', mark: { b: 'bad' }, m: [{ f: 'b', t: 'd', k: 'sql', l: 'SELECT count(*)' }, { f: 'd', t: 'b', k: 'bad', l: '3 ≠ 0' }], ask: { q: 'Testni qayta ishga tushirsangiz?', o: ['Yana aniq shu joyda yiqiladi', 'Balki o‘tib ketadi — kim birinchi ulgurganiga bog‘liq'], a: 1, w: 'Shuning uchun bunday testni “qayta ishga tushir” deb o‘tkazib yubormang: bir kuni haqiqiy xato ham shu bahona bilan o‘tib ketadi.' } },
        { t: 'Oson, lekin sekin yechim', d: 'Oson yechim: fayllarni navbat bilan ishlatish (`fileParallelism: false`). Ishlaydi, lekin testlar bir necha baravar uzoq ketadi.', m: [{ f: 'v', t: 'a', k: 'run', l: 'navbat bilan' }] },
      ],
      end: { t: 'Aybdor — umumiy holat', d: 'Aybdor — umumiy ma’lumot. Testlar bir-biridan mustaqil bo‘lsin: tartibi natijaga ta’sir qilmasin.' },
    },
    {
      id: 'tx', label: 'Tranzaksiya + ROLLBACK',
      steps: [
        { t: 'Har test — o‘z tranzaksiyasida', d: 'Har testdan oldin `BEGIN`, keyin `ROLLBACK`. Ya’ni test yozganlari “qoralama” bo‘lib turadi va oxirida bekor qilinadi.', m: [{ f: 'a', t: 'd', k: 'sql', l: 'BEGIN' }, { f: 'b', t: 'd', k: 'sql', l: 'BEGIN' }] },
        { t: 'Bir-birini ko‘rmaydi', d: 'Birinchi test uchta qator yozdi. Ikkinchisi sanadi va 0 ko‘rdi: tugallanmagan yozuv boshqalarga **ko‘rinmaydi**.', m: [{ f: 'a', t: 'd', k: 'sql', l: 'INSERT × 3' }, { f: 'b', t: 'd', k: 'sql', l: 'SELECT count(*)' }, { f: 'd', t: 'b', k: 'ok', l: '0 ✓' }] },
        { t: 'Tozalash — bir zumda', d: 'Hech narsani o‘chirish shart emas. `ROLLBACK` hammasini bir zumda bekor qiladi.', m: [{ f: 'a', t: 'd', k: 'sql', l: 'ROLLBACK' }, { f: 'b', t: 'd', k: 'sql', l: 'ROLLBACK' }], ask: { q: 'Bu usul nimani sinay **olmaydi**?', o: ['`UNIQUE` cheklovini', 'Kod o‘zi `COMMIT` qiladigan va commit’dan keyin ishlaydigan qismlarni'], a: 1, w: 'Masalan, navbatga xabar faqat haqiqiy saqlashdan keyin ketadi, bu yerda esa saqlash bo‘lmaydi. `UNIQUE` kabi cheklovlar esa ishlayveradi.' } },
      ],
      end: { t: 'Ko‘p testlar uchun eng tez usul', d: 'Ko‘p test uchun eng tez usul. Sharti: test va kod bazaga **bitta ulanish** orqali murojaat qilsin.' },
    },
    {
      id: 'schema', label: 'Har ishchiga alohida',
      steps: [
        { t: 'Bitta marta tayyorlanadi', d: 'Jadvallar faqat bir marta — **namuna** bazada yaratiladi. Bu 8 soniya oladi.', m: [{ f: 'v', t: 'd', k: 'sql', l: 'migrate → app_template', set: { d: { namuna: 'tayyor' } } }] },
        { t: 'Nusxa ko‘chirish', d: 'Keyin undan har ishchiga nusxa olinadi, har biri 0,1 soniyada tayyor.', m: [{ f: 'd', t: 'e', k: 'sql', l: 'test_1 … test_4', set: { e: { bazalar: 4 } }, p: [['CREATE DATABASE test_1 TEMPLATE app_template', '~0,1 s'], ['CREATE DATABASE test_2 TEMPLATE app_template', '~0,1 s']] }] },
        { t: 'Parallel va mustaqil', d: 'Har ishchi faqat o‘z bazasini ko‘radi. Saqlash ham, bazadagi qoidalar ham haqiqiydek ishlaydi.', m: [{ f: 'a', t: 'e', k: 'sql', l: 'INSERT, COMMIT' }, { f: 'b', t: 'e', k: 'sql', l: 'SELECT count(*)' }, { f: 'e', t: 'b', k: 'ok', l: '0 ✓' }] },
        { t: 'Testlar orasida', d: 'Bitta ishchi ichida testlar navbat bilan boradi, shuning uchun har testdan oldin jadvallarni tozalash (`TRUNCATE`) yetadi.', m: [{ f: 'a', t: 'e', k: 'sql', l: 'TRUNCATE' }] },
      ],
      end: { t: 'Biroz ko‘proq sozlash, to‘liq erkinlik', d: 'Odatda ikkalasi birga: bazaga so‘rovlar testi — `ROLLBACK` bilan, butun dasturni tekshiradiganlari — alohida bazada.' },
    },
  ],
}
