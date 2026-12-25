// Fast-forward, merge commit, rebase, squash: commit’lar 3D’da ko‘chadi
const X = n => -3.6 + n * 1.5
export default {
  kind: 'blocks', title: 'Branch’ni birlashtirishning to‘rt yo‘li', cam: { h: 400, az: -.24, el: .62, floor: .7, pad: { x: 26, t: 26, b: 12 } },
  intro: 'Bir xil ikki commit — **D** va **E** — `main` ga to‘rt xil yo‘l bilan tushishi mumkin. Tarix qanday ko‘rinishda qolishini kuzating.',
  watch: ['Commit’lar joyida qoladimi yoki qaytadan yaratiladimi?', '`main` ko‘rsatkichi qayerga suriladi?'],
  variants: [
    { id: 'ff', label: 'Fast-forward', steps: [
      { t: 'main joyida turibdi', d: 'Siz branch ochgandan beri `main` da yangi commit bo‘lmadi. **D** va **E** to‘g‘ri uning davomida.' },
      { t: 'Ko‘rsatkich surildi', d: '`git merge feature` — Git yangi commit yaratmadi, `main` yozuvi **E** ga ko‘chdi, xolos. Konflikt bo‘lishi ham mumkin emas.' },
    ], end: { t: 'Eng oddiy holat', d: 'Buni majburlash uchun: `git merge --ff-only`. `main` oldinga ketib qolgan bo‘lsa, buyruq xato beradi — tarix tasodifan chigallashmaydi.' } },
    { id: 'merge', label: 'Merge commit', steps: [
      { t: 'Ikkala tomonda ish bor', d: 'Siz **D**, **E** ni yozguncha hamkasb `main` ga **C** ni qo‘shdi. Endi yo‘llar ayrilgan.' },
      { t: 'Ikki otali commit', d: '`git merge` **M** commit’ini yaratdi: uning ikkita otasi bor — **C** va **E**. Tarix aynan qanday bo‘lgan bo‘lsa, shunday saqlandi.' },
    ], end: { t: 'Haqqoniy, lekin tarmoqli', d: 'Uzoq yashagan umumiy branch uchun to‘g‘ri tanlov. Kichik PR’lar ko‘p bo‘lsa, tarix “metro xaritasi”ga aylanadi.' } },
    { id: 'rebase', label: 'Rebase', steps: [
      { t: 'O‘sha boshlanish', d: '`main` da **C** bor, sizda **D** va **E**.' },
      { t: 'Commit’lar qayta yozildi', d: '`git rebase main`: Git o‘zgarishlaringizni **C** ustiga birma-bir qo‘yib chiqdi. **D′** va **E′** — yangi xeshli **yangi** commit’lar, eskilari tashlandi.', ask: { q: 'Bu branch’da hamkasbingiz ham ishlayotgan bo‘lsa, nima bo‘ladi?', o: ['Hech narsa, Git o‘zi moslaydi', 'Unda eski D, E qoladi va tarix ikkilanadi', 'Uning commit’lari o‘chadi'], a: 1, w: 'Uning kompyuterida eski xeshlar bor. Shuning uchun qoida: faqat **o‘z** branch’ingizni rebase qiling.' } },
      { t: 'Endi fast-forward mumkin', d: 'Tarix to‘g‘ri chiziq bo‘ldi: `main` ko‘rsatkichi oddiygina oldinga suriladi. Avval push qilgan bo‘lsangiz — `--force-with-lease`.' },
    ], end: { t: 'To‘g‘ri chiziq narxi — yangi xeshlar', d: 'Konflikt bo‘lsa, har commit uchun **alohida** yechiladi. O‘z branch’ingizni yangilab turish uchun qulay.' } },
    { id: 'squash', label: 'Squash merge', steps: [
      { t: 'Branch’da mayda commit’lar', d: '“wip”, “tuzatdim”, “yana tuzatdim” — review paytida normal, tarixda esa shovqin.' },
      { t: 'Hammasi bittaga siqildi', d: 'GitHub’dagi “Squash and merge”: **S** — ikkalasining yig‘indisi, bitta aniq izoh bilan. Branch’dagi commit’lar `main` ga tushmaydi.' },
      { t: 'Branch’ni o‘chiramiz', d: 'Git uni “birlashtirilmagan” deb hisoblaydi (`-d` rad etishi mumkin), chunki **S** — boshqa commit. `git branch -D feature` va masofaviysini ham o‘chirish.' },
    ], end: { t: 'Ko‘p jamoalar standarti', d: '`main` da bitta PR = bitta commit. Xato chiqsa, bitta `git revert` butun PR’ni qaytaradi.' } },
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
