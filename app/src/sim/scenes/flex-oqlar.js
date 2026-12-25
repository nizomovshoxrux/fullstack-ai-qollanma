// Flexbox o‘qlari: yo‘nalish almashsa, justify va align ham o‘rin almashadi
const J = ['flex-start', 'center', 'space-between'], A = ['flex-start', 'center', 'flex-end']
export default {
  kind: 'blocks', title: 'Flexbox o‘qlari', cam: { h: 420, az: -.28, el: .82, floor: false, pad: { x: 30, t: 24, b: 24 } },
  intro: '`justify-content` — **asosiy** o‘q bo‘ylab, `align-items` — unga **ko‘ndalang**. Qaysi biri gorizontal ekanini `flex-direction` hal qiladi.',
  variants: [
    { id: 'row', label: 'row', steps: [
      { t: 'Asosiy o‘q — gorizontal', d: '`flex-direction: row` (standart). Elementlar chapdan o‘ngga teriladi, ko‘k strelka — asosiy o‘q.' },
      { t: 'justify-content: center', d: 'Elementlar **asosiy** o‘q bo‘ylab markazga keldi. Bo‘sh joy ikki chetga teng bo‘lindi.' },
      { t: 'justify-content: space-between', d: 'Bo‘sh joy elementlar **orasiga** ketdi. Menyu: logo chapda, tugma o‘ngda.' },
      { t: 'align-items: center', d: 'Endi ko‘ndalang o‘q: hammasi balandlik bo‘yicha o‘rtada. Ikonka va matnni tekislashning eng ko‘p uchraydigan yo‘li.' },
      { t: 'align-items: flex-end', d: 'Ko‘ndalang o‘qning oxiri — pastki chet.' },
    ], end: { t: 'Ikki savol', d: 'Qaysi tomonga teriladi? — asosiy o‘q. Unga ko‘ndalang qanday tekislanadi? — ikkinchi o‘q.' } },
    { id: 'column', label: 'column', steps: [
      { t: 'O‘qlar almashdi', d: '`flex-direction: column`: asosiy o‘q endi **tepadan pastga**. Xossalar o‘zgarmadi, yo‘nalish o‘zgardi.' },
      { t: 'justify-content: center', d: 'Endi u **vertikal** markazlaydi. Ishlashi uchun konteynerda bo‘sh balandlik bo‘lishi kerak (`min-height`).' },
      { t: 'justify-content: space-between', d: 'Karta: sarlavha tepada, tugma doim pastda. `margin-top: auto` ham shuni qiladi.' },
      { t: 'align-items: center', d: 'Gorizontal markaz — `row` dagining teskarisi.', ask: { q: '`column` da elementlarni o‘ng chetga surish uchun?', o: ['`justify-content: flex-end`', '`align-items: flex-end`', '`flex-direction: row-reverse`'], a: 1, w: '`column` da gorizontal yo‘nalish — ko‘ndalang o‘q, uni `align-items` boshqaradi.' } },
      { t: 'align-items: flex-end', d: 'Hammasi o‘ng chetda, tartib esa tepadan pastga saqlangan.' },
    ], end: { t: 'Nomlar yo‘nalishga bog‘lanmagan', d: '`left/right` emas, `start/end` deyilishi ham shundan: arab va ibroniy matnda bosh tomon — o‘ngda.' } },
  ],
  draw(i, v) {
    const col = v === 'column', j = i <= 0 ? 0 : i === 1 ? 1 : 2, a = i < 3 ? 0 : i === 3 ? 1 : 2, W = 8.4, D = 5, S = [[1.5, 1.0], [1.1, 1.5], [1.8, .8]], m = col ? 1 : 0, L = col ? D : W, C = col ? W : D, sum = S.reduce((s, q) => s + q[m], 0), free = L - sum - .5, gap = j === 2 ? free / 2 : .18, st = j === 0 ? -L / 2 + .25 : j === 1 ? -(sum + .36) / 2 : -L / 2 + .25
    let p = st; const o = [{ id: 'box', p: [0, 0, 0], z: [W, .16, D], c: 'body2' }]
    S.forEach((q, k) => { const main = p + q[m] / 2; p += q[m] + gap; const c = C / 2 - q[1 - m] / 2 - .25, cross = a === 0 ? -c : a === 1 ? 0 : c; o.push({ id: 'i' + k, p: col ? [cross, .18, main] : [main, .18, cross], z: [q[0], .5, q[1]], c: ['blue', 'teal', 'violet'][k], l: k + 1, la: 1, lc: 'inv', k: 2.4 }) })
    const hot = i >= 1 && i <= 2, hot2 = i >= 3, ax = (id, on, h, c, l) => o.push({ id, s: 'link', p: h ? [-W / 2, .3, D / 2 + .75] : [W / 2 + .75, .3, -D / 2], b: h ? [W / 2 - .3, .3, D / 2 + .75] : [W / 2 + .75, .3, D / 2 - .3], z: on ? .1 : .055, c, g: on ? .4 : .1, sh: false, ...(h && { l, lc: on ? 'on' : 'sm' }) }, ...(h ? [] : [{ id: id + 'l', s: 'ball', p: [W / 2 + .4, .3, -D / 2 - .35], z: .01, o: .001, sh: false, l, lc: on ? 'on' : 'sm' }]), { id: id + 'h', s: 'cone', p: h ? [W / 2 - .1, .18, D / 2 + .75] : [W / 2 + .75, .18, D / 2 - .1], z: [.42, .55, .42], r: h ? [0, 0, -Math.PI / 2] : [Math.PI / 2, 0, 0], c, g: on ? .3 : 0 })
    ax('m', hot || i === 0, !col, 'blue', 'asosiy o‘q · justify-content'); ax('c', hot2, col, 'coral', 'ko‘ndalang · align-items'); return o
  },
}
