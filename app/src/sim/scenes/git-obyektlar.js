// Commit → tree → blob: xesh bilan bog‘langan obyektlar
import { isNarrow } from '../player.js'
const ln = (id, a, b, c = 'gray', g = 0) => ({ id, s: 'link', p: a, b, z: g ? .06 : .035, c, g, sh: false })
export default {
  kind: 'blocks', title: 'Commit ichida nima bor', cam: { h: 440, az: -.26, el: .82, pad: { x: 30, t: 24, b: 14 }, tor: { el: 1.12, az: -.14, h: 460, pad: { x: 26, t: 26, b: 26 } } },
  intro: 'Commit — o‘zgarishlar ro‘yxati emas, loyihaning **to‘liq surati**. U fayllarni o‘zida saqlamaydi: xesh orqali boshqa obyektlarga ishora qiladi.',
  watch: ['O‘zgarmagan fayl ikkinchi marta saqlanadimi?', 'Commit xeshi nimadan hisoblanadi?'],
  steps: [
    { t: 'Branch — oddiy yozuv', d: '`main` — ichida bitta xesh yozilgan 41 baytlik fayl. Branch ochish shuning uchun bir zumda: hech narsa nusxalanmaydi.' },
    { t: 'Commit nimalarni biladi', d: 'Muallif, vaqt, izoh, **ota commit** va loyiha ildizining xeshi — `tree`. Shularning birortasi o‘zgarsa, commit xeshi ham boshqa.' },
    { t: 'Tree — papka, blob — fayl', d: '`tree` nomlarni va ularning xeshlarini saqlaydi. Fayl **nomi** blob’da yo‘q: bir xil mazmunli ikki fayl — bitta blob.' },
    { t: 'app.js o‘zgardi, yangi commit', d: 'Yangi mazmun → yangi blob → yangi `src/` tree → yangi ildiz tree → yangi commit. Xesh o‘zgarishi zanjir bo‘ylab yuqoriga chiqdi.' },
    { t: 'README.md qayta ishlatildi', d: 'U o‘zgarmagan, xeshi ham o‘sha: yangi tree **eski blob**’ga ishora qiladi. 1000 ta commit loyihani 1000 marta saqlamaydi.', ask: { q: 'Eski commit’dagi izohni `--amend` bilan o‘zgartirdingiz. Nima bo‘ladi?', o: ['O‘sha commit joyida yangilanadi', 'Yangi xeshli yangi commit paydo bo‘ladi', 'Faqat izoh yangilanadi, xesh o‘zgarmaydi'], a: 1, w: 'Xesh mazmundan hisoblanadi. Shuning uchun tarixni o‘zgartirish = yangi commit’lar yaratish, va `push --force` so‘raladi.' } },
  ],
  end: { t: 'Mazmun = manzil', d: 'Obyektning nomi — uning mazmunidan olingan xesh. Shundan uch xossa chiqadi: takror saqlanmaydi, buzilsa darhol bilinadi, tarixni jimgina o‘zgartirib bo‘lmaydi.' },
  draw(i) {
    const n = i >= 3, o = [], on = k => i === k, X = { c1: -4.4, t1: -1.3, r: 1.9, s1: 1.9, b: 5.0 }
    const box = (id, x, z, c, l, ls, a) => o.push({ id, p: [x, 0, z], z: [2.15, a ? .75 : .5, 1.15], c, g: a ? .28 : 0, l, ls: isNarrow() && !a ? null : ls, lc: a ? 'on' : 'sm', from: 1.6, la: .5 })
    o.push({ id: 'main', s: 'model', m: 'flag', p: [X.c1 - .1, 0, n ? 3.1 : -3.2], z: .8, c: 'coral', l: 'main', lc: on(0) ? 'on' : 'sm', la: 1.05 })
    box('c1', X.c1, -1.2, 'blue', 'commit 74d37ae', 'Login formasi', on(1))
    if (i >= 1) { box('t1', X.t1, -1.2, 'teal', 'tree 5a1c', 'ildiz', on(2)); o.push(ln('e1', [X.c1 + 1.1, .3, -1.2], [X.t1 - 1.1, .3, -1.2], 'teal', on(1))) }
    if (i >= 2) { box('b1', X.b, -3.1, 'amber', 'blob 8f3a', 'README.md', on(2) || on(4)); box('s1', X.s1, -.6, 'teal', 'tree 02ee', 'src/', on(2)); box('b2', X.b, -.6, 'amber', 'blob c41d', 'app.js', on(2)); o.push(ln('e2', [X.t1 + 1.1, .3, -1.2], [X.b - 1.1, .3, -3.1]), ln('e3', [X.t1 + 1.1, .3, -1.2], [X.s1 - 1.1, .3, -.6]), ln('e4', [X.s1 + 1.1, .3, -.6], [X.b - 1.1, .3, -.6])) }
    if (n) { box('c2', X.c1, 1.7, 'violet', 'commit 9b21ca3', 'Parol tekshiruvi', on(3)); box('t2', X.t1, 1.7, 'green', 'tree d07b', 'yangi ildiz', on(3)); box('s2', X.s1, 2.4, 'green', 'tree 6c19', 'src/', on(3)); box('b3', X.b, 2.4, 'coral', 'blob e6f0', 'app.js (yangi)', on(3)); o.push(ln('e5', [X.c1 + 1.1, .3, 1.7], [X.t1 - 1.1, .3, 1.7], 'green', on(3)), ln('e6', [X.t1 + 1.1, .3, 1.7], [X.s1 - 1.1, .3, 2.4], 'green', on(3)), ln('e7', [X.s1 + 1.1, .3, 2.4], [X.b - 1.1, .3, 2.4], 'green', on(3)), ln('par', [X.c1, .3, 1.1], [X.c1, .3, -.6], 'violet', on(3))) }
    if (i >= 4) o.push(ln('e8', [X.t1 + 1.1, .35, 1.7], [X.b - 1.1, .35, -3.0], 'amber', 1))
    return o
  },
}
