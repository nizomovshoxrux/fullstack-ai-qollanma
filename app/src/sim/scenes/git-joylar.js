// Git: to‘rt joy va ular orasidagi buyruqlar
const nodes = {
  w: { label: 'Ish papkasi', sub: 'fayllar', icon: 'folder', x: 8, y: 50, mx: 20, my: 10, c: 'amber' },
  i: { label: 'Index', sub: 'keyingi commit', icon: 'box', x: 36, y: 50, mx: 76, my: 34, c: 'teal' },
  r: { label: 'Mahalliy repo', sub: '.git', icon: 'database', x: 64, y: 50, mx: 24, my: 62, c: 'blue' },
  g: { label: 'GitHub', sub: 'jamoa nusxasi', icon: 'cloud', x: 92, y: 50, mx: 76, my: 90, c: 'violet' },
}
export default {
  title: 'Git’ning to‘rt joyi', intro: 'Git buyruqlarining deyarli hammasi o‘zgarishni bitta joydan ikkinchisiga ko‘chiradi. Qaysi buyruq qaysi yo‘ldan yurishini kuzating.', nodes,
  watch: ['`add` va `commit` nega ikkita alohida buyruq?', '`fetch` ish papkasiga tegadimi?'],
  kinds: { go: ['Oldinga', 'green'], back: ['Orqaga', 'coral'], net: ['Tarmoq orqali', 'violet'] },
  variants: [
    { id: 'go', label: 'Oldinga', steps: [
      { t: 'Tahrir', d: 'Fayl o‘zgardi. Git buni ko‘radi (`git status`), lekin hech qayerga yozmagan.', set: { w: { 'app.js': 'o‘zgardi' } }, m: [] },
      { t: 'git add', d: 'O‘zgarish **index**ga ko‘chirildi: keyingi commit’ga aynan nima kirishini siz tanlaysiz. Yarim faylni ham qo‘shsa bo‘ladi: `git add -p`.', m: [{ f: 'w', t: 'i', k: 'go', l: 'git add app.js', set: { i: { 'app.js': 'tayyor' } } }] },
      { t: 'git commit', d: 'Index’dagi holat bazaga suratga olindi. Endi uni yo‘qotish qiyin: hatto “o‘chirilgan” commit ham `reflog` da bir necha hafta turadi.', m: [{ f: 'i', t: 'r', k: 'go', l: 'git commit', set: { r: { HEAD: '9b21ca3' }, i: { 'app.js': null }, w: { 'app.js': null } } }] },
      { t: 'git push', d: 'Shu paytgacha hammasi sizning kompyuteringizda edi. Jamoa faqat `push` dan keyin ko‘radi.', m: [{ f: 'r', t: 'g', k: 'net', l: 'git push', set: { g: { main: '9b21ca3' } } }] },
    ], end: { t: 'Uch qadam, uch qaror', d: '`add` — nimani, `commit` — qanday izoh bilan, `push` — qachon ko‘rsatamiz.' } },
    { id: 'back', label: 'Orqaga', steps: [
      { t: 'fetch: faqat xabar olish', d: 'GitHub’dagi yangi commit’lar mahalliy repo’ga keldi. **Fayllaringizga tegmadi** — `origin/main` yangilandi, xolos.', m: [{ f: 'g', t: 'r', k: 'net', l: 'git fetch', set: { r: { 'origin/main': 'yangi' } } }] },
      { t: 'pull = fetch + merge', d: 'Endi ish papkasi ham o‘zgaradi. Konflikt aynan shu bosqichda chiqadi, tarmoqda emas.', m: [{ f: 'g', t: 'r', k: 'net', l: 'fetch' }, { f: 'r', t: 'w', k: 'back', l: 'merge' }] },
      { t: 'Index’dan olish', d: 'Ortiqcha fayl qo‘shib yubordingiz: `git restore --staged app.js`. Fayldagi o‘zgarish joyida qoladi.', m: [{ f: 'i', t: 'w', k: 'back', l: 'restore --staged' }] },
      { t: 'Faylni asliga qaytarish', d: '`git restore app.js` — commit qilinmagan o‘zgarish **butunlay** yo‘qoladi. Buni qaytarib bo‘lmaydi.', mark: { w: 'bad' }, m: [{ f: 'r', t: 'w', k: 'back', l: 'git restore' }], ask: { q: 'Qaysi buyruq commit qilinmagan ishingizni yo‘q qilishi mumkin?', o: ['`git fetch`', '`git restore app.js`', '`git restore --staged app.js`'], a: 1, w: 'U faylni commit’dagi holatga qaytaradi. `--staged` faqat index’ga, `fetch` esa umuman fayllarga tegmaydi.' } },
    ], end: { t: 'Bitta savol', d: 'Chalkashsangiz: o‘zgarishim **hozir qaysi joyda** va uni **qayerga** o‘tkazmoqchiman?' } },
  ],
}
