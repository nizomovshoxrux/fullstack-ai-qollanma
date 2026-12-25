// Flexbox o‘qlari: yo‘nalish almashsa, justify va align ham o‘rin almashadi
const J = ['flex-start', 'center', 'space-between'], A = ['flex-start', 'center', 'flex-end']
export default {
  kind: 'blocks', title: 'Flexbox: qaysi xossa qaysi yo‘nalishda ishlaydi', cam: { h: 420, az: -.28, el: .82, floor: false, pad: { x: 30, t: 24, b: 24 } },
  intro: 'Flexbox elementlarni bitta yo‘nalishda teradi. Shu yo‘nalish **asosiy o‘q** deyiladi, uni `flex-direction` belgilaydi: `row` — chapdan o‘ngga, `column` — tepadan pastga.\n**`justify-content`:** elementlarni asosiy o‘q bo‘ylab joylaydi.\n**`align-items`:** unga ko‘ndalang yo‘nalishda tekislaydi.',
  variants: [
    { id: 'row', label: 'row', steps: [
      { t: 'Asosiy o‘q — gorizontal', d: '`flex-direction: row` — hech narsa yozilmasa ham shunday bo‘ladi. Elementlar chapdan o‘ngga teriladi. Ko‘k strelka — asosiy o‘q.' },
      { t: 'justify-content: center', d: '`justify-content: center` elementlarni asosiy o‘q bo‘ylab, ya’ni chapdan o‘ngga qaraganda o‘rtaga keltirdi. Bo‘sh joy ikki chetga teng bo‘lindi.' },
      { t: 'justify-content: space-between', d: '`space-between` bo‘sh joyni elementlar **orasiga** qo‘ydi, birinchisi va oxirgisi chetlarga surildi.\n**Qayerda kerak:** sahifa tepasida — logo chapda, tugma o‘ngda.' },
      { t: 'align-items: center', d: '`align-items: center` ko‘ndalang yo‘nalishda ishlaydi: elementlar balandlik bo‘yicha o‘rtaga keldi.\n**Qayerda kerak:** belgi va matnni bitta chiziqda tekislash.' },
      { t: 'align-items: flex-end', d: '`flex-end` — ko‘ndalang yo‘nalishning oxiri. `row` da bu pastki chet.' },
    ], end: { t: 'Ikki savol bering', d: 'Elementlar qaysi tomonga teriladi? Shu yo‘nalishni `justify-content` boshqaradi. Unga ko‘ndalang qanday tekislansin? Buni `align-items` boshqaradi.' } },
    { id: 'column', label: 'column', steps: [
      { t: 'O‘qlar almashdi', d: '`flex-direction: column` — asosiy o‘q endi **tepadan pastga**. Xossalar o‘sha, faqat ular ishlaydigan yo‘nalish almashdi.' },
      { t: 'justify-content: center', d: 'Xuddi shu `justify-content: center` endi **tepadan pastga** markazlaydi.\n**Ishlamasa:** ota elementda bo‘sh balandlik yo‘q. Unga `min-height` bering.' },
      { t: 'justify-content: space-between', d: 'Birinchi element tepada, oxirgisi pastda.\n**Qayerda kerak:** kartochkada sarlavha tepada, tugma doim pastda tursin.' },
      { t: 'align-items: center', d: '`align-items: center` endi chapdan o‘ngga markazlaydi. `row` da esa u balandlik bo‘yicha ishlagan edi.', ask: { q: '`column` da elementlarni o‘ng chetga surish uchun nima yoziladi?', o: ['`justify-content: flex-end`', '`align-items: flex-end`', '`flex-direction: row-reverse`'], a: 1, w: '`column` da chap-o‘ng — ko‘ndalang yo‘nalish, uni `align-items` boshqaradi. `flex-end` — shu yo‘nalishning oxiri, ya’ni o‘ng chet.' } },
      { t: 'align-items: flex-end', d: 'Hammasi o‘ng chetda, tepadan pastga tartibi saqlangan.' },
    ], end: { t: 'Nega “chap” va “o‘ng” deyilmaydi', d: 'Qiymatlar `start` va `end` deb nomlangan, chunki ular yo‘nalishga bog‘liq. Arab va ibroniy matnida “bosh” tomon — o‘ngda.' } },
  ],
  draw(i, v) {
    const col = v === 'column', j = i <= 0 ? 0 : i === 1 ? 1 : 2, a = i < 3 ? 0 : i === 3 ? 1 : 2, W = 8.4, D = 5, S = [[1.5, 1.0], [1.1, 1.5], [1.8, .8]], m = col ? 1 : 0, L = col ? D : W, C = col ? W : D, sum = S.reduce((s, q) => s + q[m], 0), free = L - sum - .5, gap = j === 2 ? free / 2 : .18, st = j === 0 ? -L / 2 + .25 : j === 1 ? -(sum + .36) / 2 : -L / 2 + .25
    let p = st; const o = [{ id: 'box', p: [0, 0, 0], z: [W, .16, D], c: 'body2' }]
    S.forEach((q, k) => { const main = p + q[m] / 2; p += q[m] + gap; const c = C / 2 - q[1 - m] / 2 - .25, cross = a === 0 ? -c : a === 1 ? 0 : c; o.push({ id: 'i' + k, p: col ? [cross, .18, main] : [main, .18, cross], z: [q[0], .5, q[1]], c: ['blue', 'teal', 'violet'][k], l: k + 1, la: 1, lc: 'inv', k: 2.4 }) })
    const hot = i >= 1 && i <= 2, hot2 = i >= 3, ax = (id, on, h, c, l) => o.push({ id, s: 'link', p: h ? [-W / 2, .3, D / 2 + .75] : [W / 2 + .75, .3, -D / 2], b: h ? [W / 2 - .3, .3, D / 2 + .75] : [W / 2 + .75, .3, D / 2 - .3], z: on ? .1 : .055, c, g: on ? .4 : .1, sh: false, ...(h && { l, lc: on ? 'on' : 'sm' }) }, ...(h ? [] : [{ id: id + 'l', s: 'ball', p: [W / 2 + .4, .3, -D / 2 - .35], z: .01, o: .001, sh: false, l, lc: on ? 'on' : 'sm' }]), { id: id + 'h', s: 'cone', p: h ? [W / 2 - .1, .18, D / 2 + .75] : [W / 2 + .75, .18, D / 2 - .1], z: [.42, .55, .42], r: h ? [0, 0, -Math.PI / 2] : [Math.PI / 2, 0, 0], c, g: on ? .3 : 0 })
    ax('m', hot || i === 0, !col, 'blue', 'asosiy o‘q · justify-content'); ax('c', hot2, col, 'coral', 'ko‘ndalang · align-items'); return o
  },
}
