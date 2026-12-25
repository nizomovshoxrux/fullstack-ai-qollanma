// Git: to‘rt joy va ular orasidagi buyruqlar
const nodes = {
  w: { label: 'Ish papkasi', sub: 'fayllar', icon: 'folder', x: 8, y: 50, mx: 20, my: 10, c: 'amber' },
  i: { label: 'Index', sub: 'keyingi commit', icon: 'box', x: 36, y: 50, mx: 76, my: 34, c: 'teal' },
  r: { label: 'Mahalliy repo', sub: '.git', icon: 'database', x: 64, y: 50, mx: 24, my: 62, c: 'blue' },
  g: { label: 'GitHub', sub: 'jamoa nusxasi', icon: 'cloud', x: 92, y: 50, mx: 76, my: 90, c: 'violet' },
}
export default {
  title: 'Git’da fayl turadigan to‘rt joy', intro: 'Git’da o‘zgarish to‘rt joydan birida bo‘ladi:\n**Ish papkasi:** siz tahrir qilayotgan fayllar.\n**Index:** keyingi commit’ga tanlab qo‘yilganlar.\n**Mahalliy repo:** saqlangan commit’lar, kompyuteringizdagi `.git` papkasida.\n**GitHub:** jamoa ko‘radigan nusxa.\nGit buyruqlarining ko‘pi o‘zgarishni shu joylarning biridan ikkinchisiga o‘tkazadi.', nodes,
  watch: ['Nega `add` va `commit` ikkita alohida buyruq?', '`fetch` siz tahrir qilayotgan fayllarni o‘zgartiradimi?'],
  kinds: { go: ['Oldinga', 'green'], back: ['Orqaga', 'coral'], net: ['Tarmoq orqali', 'violet'] },
  variants: [
    { id: 'go', label: 'Oldinga', steps: [
      { t: 'Tahrir', d: 'Siz faylni tahrirlab, saqladingiz. O‘zgarish hozircha faqat ish papkasida.\n**Git nima biladi:** `git status` faylni “o‘zgargan” deb ko‘rsatadi, lekin tarixga hali hech narsa yozilmagan. Fayl buzilsa, eski holatini shu o‘zgarish bilan birga qaytarib bo‘lmaydi.', set: { w: { 'app.js': 'o‘zgardi' } }, m: [] },
      { t: 'git add', d: '`git add app.js` o‘zgarishni **index**ga qo‘yadi. Index — “keyingi commit’ga shular kiradi” degan ro‘yxat.\n**Nega alohida qadam:** beshta faylni o‘zgartirib, faqat ikkitasini saqlamoqchi bo‘lishingiz mumkin. `git add -p` bilan bitta faylning bir qismini ham tanlasa bo‘ladi.', m: [{ f: 'w', t: 'i', k: 'go', l: 'git add app.js', set: { i: { 'app.js': 'tayyor' } } }] },
      { t: 'git commit', d: '`git commit` index’dagi holatni tarixga yozadi va unga izoh qo‘shadi. Endi bu holatga istalgan payt qaytish mumkin.\n**Yo‘qolmaydi:** hatto o‘chirib yuborilgan commit ham bir necha hafta saqlanadi, uni `git reflog` bilan topasiz.', m: [{ f: 'i', t: 'r', k: 'go', l: 'git commit', set: { r: { HEAD: '9b21ca3' }, i: { 'app.js': null }, w: { 'app.js': null } } }] },
      { t: 'git push', d: '`git push` commit’larni GitHub’ga yuboradi. Shu paytgacha hammasi faqat sizning kompyuteringizda edi — hamkasblar endi ko‘radi.', m: [{ f: 'r', t: 'g', k: 'net', l: 'git push', set: { g: { main: '9b21ca3' } } }] },
    ], end: { t: 'Uch buyruq, uch vazifa', d: '`git add` — nimani saqlashni tanlaydi. `git commit` — tanlanganini tarixga yozadi. `git push` — tarixni GitHub’ga yuboradi.' } },
    { id: 'back', label: 'Orqaga', steps: [
      { t: 'fetch: faqat xabar olish', d: '`git fetch` GitHub’dagi yangi commit’larni mahalliy tarixga yuklab oladi.\n**Fayllaringiz o‘zgarmaydi:** u faqat “GitHub’da nima bor” degan ma’lumotni yangilaydi. Buni `origin/main` nomi ostida ko‘rasiz.', m: [{ f: 'g', t: 'r', k: 'net', l: 'git fetch', set: { r: { 'origin/main': 'yangi' } } }] },
      { t: 'pull = fetch + merge', d: '`git pull` ikki ishni birga bajaradi: `fetch` qiladi va kelgan o‘zgarishlarni fayllaringizga qo‘shadi.\n**Konflikt shu yerda chiqadi:** hamkasbingiz ham, siz ham bitta qatorni o‘zgartirgan bo‘lsangiz, Git qaysi birini qoldirishni sizdan so‘raydi.', m: [{ f: 'g', t: 'r', k: 'net', l: 'fetch' }, { f: 'r', t: 'w', k: 'back', l: 'merge' }] },
      { t: 'Index’dan olish', d: 'Index’ga ortiqcha fayl tushib qolsa: `git restore --staged app.js`. U faylni ro‘yxatdan chiqaradi.\n**Xavfsiz:** fayl ichidagi o‘zgarishingiz joyida qoladi.', m: [{ f: 'i', t: 'w', k: 'back', l: 'restore --staged' }] },
      { t: 'Faylni asliga qaytarish', d: '`git restore app.js` faylni oxirgi commit’dagi holatiga qaytaradi.\n**Xavfli:** commit qilinmagan o‘zgarish butunlay yo‘qoladi. Git uni hech qayerga yozmagan, shuning uchun qaytarib bo‘lmaydi.', mark: { w: 'bad' }, m: [{ f: 'r', t: 'w', k: 'back', l: 'git restore' }], ask: { q: 'Qaysi buyruq commit qilinmagan ishingizni yo‘q qilishi mumkin?', o: ['`git fetch`', '`git restore app.js`', '`git restore --staged app.js`'], a: 1, w: 'U faylni oxirgi commit’dagi holatga qaytaradi va yozganingizni o‘chirib yuboradi. `--staged` faqat ro‘yxatdan chiqaradi, `fetch` esa fayllarga umuman tegmaydi.' } },
    ], end: { t: 'Chalkashganda o‘zingizga savol bering', d: 'O‘zgarishim **hozir to‘rt joydan qaysi birida** va uni **qayerga** o‘tkazmoqchiman? Javob qaysi buyruq kerakligini ko‘rsatadi.' } },
  ],
}
