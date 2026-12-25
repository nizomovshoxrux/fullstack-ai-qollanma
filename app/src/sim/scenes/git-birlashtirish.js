// Fast-forward, merge commit, rebase, squash: commit’lar 3D’da ko‘chadi
const X = n => -3.6 + n * 1.5
export default {
  kind: 'blocks', title: 'Branch’ni birlashtirishning to‘rt yo‘li', cam: { h: 400, az: -.24, el: .62, floor: .7, pad: { x: 26, t: 26, b: 12 } },
  intro: 'Siz alohida branch’da ikki commit yozdingiz: **D** va **E**. Endi ularni `main` ga qo‘shish kerak. Buning to‘rt usuli bor, kod bir xil chiqadi, tarixning ko‘rinishi esa har xil.',
  watch: ['Commit’lar o‘zi qoladimi yoki qaytadan yaratiladimi?', '`main` qaysi commit’ga ko‘chadi?'],
  variants: [
    { id: 'ff', label: 'Fast-forward', steps: [
      { t: 'main joyida turibdi', d: 'Siz branch ochganingizdan beri `main` ga hech kim commit qo‘shmagan. **D** va **E** to‘g‘ridan-to‘g‘ri uning davomi.' },
      { t: 'Ko‘rsatkich surildi', d: '`git merge feature` yozilsa, Git `main` ni **E** ga ko‘chiradi, xolos. Yangi commit yaratilmaydi. Buni **fast-forward** deyishadi (oldinga surish).\n**Konflikt bo‘lmaydi:** `main` da solishtiradigan boshqa o‘zgarish yo‘q.' },
    ], end: { t: 'Eng oddiy holat', d: '`git merge --ff-only` faqat shu usulga ruxsat beradi. `main` da boshqa commit paydo bo‘lgan bo‘lsa, buyruq xato beradi va tarix siz bilmagan holda chigallashmaydi.' } },
    { id: 'merge', label: 'Merge commit', steps: [
      { t: 'Ikkala tomonda ish bor', d: 'Siz **D** va **E** ni yozguncha, hamkasbingiz `main` ga **C** ni qo‘shdi. Endi ikki yo‘nalish bor: `main` da **C**, sizda **D**, **E**.' },
      { t: 'Ikki otali commit', d: '`git merge` ikkala yo‘nalishni birlashtiradigan yangi commit — **M** ni yaratdi. Oddiy commit’ning bitta otasi bo‘ladi, **M** niki ikkita: **C** va **E**.\n**Foydasi:** tarix aynan qanday bo‘lgan bo‘lsa, shunday qoladi.' },
    ], end: { t: 'Tarix aniq, lekin tarmoqlangan', d: 'Uzoq davom etgan, bir necha odam ishlagan branch uchun mos. Kichik branch’lar ko‘p bo‘lsa, tarix chalkash chiziqlarga aylanadi va o‘qish qiyinlashadi.' } },
    { id: 'rebase', label: 'Rebase', steps: [
      { t: 'O‘sha boshlanish', d: 'Xuddi shu holat: `main` da **C** bor, sizda **D** va **E**.' },
      { t: 'Commit’lar qayta yozildi', d: '`git rebase main` o‘zgarishlaringizni **C** ning ustiga birma-bir qaytadan yozib chiqadi. Natijada **D′** va **E′** — mazmuni o‘sha, lekin xeshi boshqa **yangi** commit’lar. Eskilari tashlanadi.', ask: { q: 'Shu branch’da hamkasbingiz ham ishlayotgan bo‘lsa, nima bo‘ladi?', o: ['Hech narsa, Git o‘zi moslaydi', 'Unda eski D, E qoladi va tarix ikkilanadi', 'Uning commit’lari o‘chadi'], a: 1, w: 'Hamkasbingizning kompyuterida eski **D** va **E** turibdi, sizda esa yangilari. Bitta ish tarixda ikki marta ko‘rinadi. Shuning uchun faqat **o‘zingiz** ishlayotgan branch’ni rebase qiling.' } },
      { t: 'Endi fast-forward mumkin', d: 'Endi commit’lar bitta to‘g‘ri chiziqda va `main` oddiygina oldinga suriladi.\n**Branch oldin yuborilgan bo‘lsa:** GitHub’da eski commit’lar turibdi, oddiy push rad etiladi. `git push --force-with-lease` yozing.' },
    ], end: { t: 'Tekis tarix, lekin commit’lar yangi', d: 'O‘z branch’ingizni yangi `main` ga moslab turish uchun qulay. Konflikt chiqsa, har commit uchun alohida yechiladi.' } },
    { id: 'squash', label: 'Squash merge', steps: [
      { t: 'Branch’da mayda commit’lar', d: 'Branch’da “wip”, “tuzatdim”, “yana tuzatdim” kabi mayda commit’lar yig‘ilgan. Ish paytida bu normal, lekin asosiy tarixda ularning foydasi yo‘q.' },
      { t: 'Hammasi bittaga siqildi', d: 'GitHub’dagi “Squash and merge” tugmasi hamma commit’ni bittaga birlashtiradi: **S** ichida **D** va **E** ning o‘zgarishi, bitta aniq izoh bilan. Mayda commit’lar `main` ga tushmaydi.' },
      { t: 'Branch’ni o‘chiramiz', d: 'Ish tugadi, branch kerak emas. `git branch -d feature` uni “hali birlashtirilmagan” deb rad etishi mumkin, chunki **S** — Git uchun boshqa commit. `git branch -D feature` majburan o‘chiradi.' },
    ], end: { t: 'Ko‘p jamoalar shuni tanlaydi', d: '`main` da bitta pull request — bitta commit bo‘lib turadi. Xato chiqsa, bitta `git revert` butun ishni qaytaradi.' } },
  ],
  draw(i, v) {
    i = Math.max(0, i); const o = [], P = {}
    const c = (id, n, z, col, l, x = {}) => { P[id] = [X(n), z]; o.push({ id, s: 'ball', p: [X(n), 0, z], z: .46, c: col, l: l || id, la: .5, lc: 'inv', k: 2, ...x }) }
    const e = (a, b, col = 'gray') => o.push({ id: a + '-' + b, s: 'link', p: [P[a][0], .46, P[a][1]], b: [P[b][0], .46, P[b][1]], z: .06, c: col, sh: false, k: 2 })
    const flag = (id, n, z, col) => o.push({ id, s: 'model', m: 'flag', p: [X(n) - .1, 0, z], z: .62, c: col, l: id, lc: id === 'main' ? 'on mono' : 'mono sm', la: id === 'main' ? 1.1 : 0, k: 2 })
    c('A', 0, 0, 'blue'); c('B', 1, 0, 'blue'); e('A', 'B', 'blue')
    if (v === 'ff') { c('D', 2, i ? 0 : 1.7, 'teal'); c('E', 3, i ? 0 : 1.7, 'teal'); e('B', 'D', i ? 'blue' : 'teal'); e('D', 'E', i ? 'blue' : 'teal'); flag('main', i ? 3 : 1, -1.35, 'coral'); flag('feature', 3, 1.7 + (i ? -.2 : 1.35), 'teal'); return o }
    c('C', 2, 0, 'amber'); e('B', 'C', 'blue')
    if (v === 'merge') { c('D', 2, 1.7, 'teal'); c('E', 3, 1.7, 'teal'); e('B', 'D', 'teal'); e('D', 'E', 'teal'); if (i) { c('M', 4, 0, 'violet', 'M', { g: .3 }); e('C', 'M', 'violet'); e('E', 'M', 'violet') } flag('main', i ? 4 : 2, -1.35, 'coral'); flag('feature', 3, 3.05, 'teal') }
    if (v === 'rebase') { const r = i > 0; if (r) { c('D', 2, 1.9, 'gray', 'D', { o: .25, sh: false }); c('E', 3, 1.9, 'gray', 'E', { o: .25, sh: false }); c('D1', 3, 0, 'teal', 'D′', { g: i === 1 ? .3 : 0, from: 1.6 }); c('E1', 4, 0, 'teal', 'E′', { g: i === 1 ? .3 : 0, from: 2.2 }); e('C', 'D1', 'teal'); e('D1', 'E1', 'teal') } else { c('D', 2, 1.7, 'teal'); c('E', 3, 1.7, 'teal'); e('B', 'D', 'teal'); e('D', 'E', 'teal') } flag('main', i === 2 ? 4 : 2, -1.35, 'coral'); flag('feature', r ? 4 : 3, r ? 1.35 : 3.05, 'teal') }
    if (v === 'squash') { if (i < 2) { c('D', 2, 1.7, i ? 'gray' : 'teal', 'D', i ? { o: .4 } : {}); c('E', 3, 1.7, i ? 'gray' : 'teal', 'E', i ? { o: .4 } : {}); e('B', 'D', i ? 'gray' : 'teal'); e('D', 'E', i ? 'gray' : 'teal'); flag('feature', 3, 3.05, 'teal') } if (i) { c('S', 3, 0, 'green', 'S', { g: .3, from: 1.6 }); e('C', 'S', 'blue') } flag('main', i ? 3 : 2, -1.35, 'coral') }
    return o
  },
}
