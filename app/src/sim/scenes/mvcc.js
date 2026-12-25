// MVCC: bitta qatorning versiyalari va snapshot’lar
import { isNarrow } from '../player.js'
export default {
  kind: 'blocks', start: 3, title: 'MVCC: UPDATE eskisini o‘chirmaydi', cam: { h: 440, az: -.34, el: .52, floor: .7, pad: { x: 26, t: 30, b: 12 }, tor: { h: 460, az: -.16, el: .9, pad: { x: 20, t: 40, b: 26 } } },
  intro: '`UPDATE` qatorni joyida o‘zgartirmaydi: **yangi versiya** yozadi, eskisini esa “falon tranzaksiyadan keyin yo‘q” deb belgilaydi. Har o‘quvchi o‘ziga tegishli versiyani ko‘radi.',
  watch: ['O‘quvchi yozuvchini kutdimi?', 'Eski versiyani kim va qachon o‘chiradi?'],
  steps: [
    { t: '100-tranzaksiya yozdi', d: 'v1 paydo bo‘ldi: `xmin = 100`. `xmax` bo‘sh — hali hech kim o‘chirmagan.' },
    { t: '150 o‘qishni boshladi', d: 'Uzun hisobot. U o‘z **suratini** (snapshot) oldi: “150 dan oldin tugagan hamma narsa”. Hozircha v1 ni ko‘radi.' },
    { t: '205 yangiladi', d: '`UPDATE title`. v2 yozildi, v1 ga `xmax = 205` qo‘yildi. 150 esa **kutmadi** va hali ham v1 ni ko‘ryapti — uning uchun 205 bo‘lmagan.', ask: { q: 'Ayni paytda uchinchi tranzaksiya ham shu qatorni **yangilamoqchi**. Nima bo‘ladi?', o: ['U ham kutmaydi', '205 tugaguncha kutadi: ikki yozuvchi bir-birini to‘sadi', 'Xato oladi'], a: 1, w: 'O‘qish yozishni, yozish o‘qishni to‘smaydi. Yozish esa yozishni — to‘sadi.' } },
    { t: '310 yana yangiladi', d: 'v3. Yangi so‘rovlar v3 ni ko‘radi. v1 va v2 — **o‘lik** versiyalar, lekin joyida turibdi.' },
    { t: 'VACUUM tozalay olmayapti', d: '150 hali ochiq (kimdir terminalni yopmay ketgan). U v1 ni ko‘rishi **mumkin**, demak v1 ham, undan keyingisi ham o‘chmaydi. Jadval shishib boryapti.' },
    { t: '150 tugadi', d: 'Endi eski versiyalarni hech kim ko‘ra olmaydi. Autovacuum joyni bo‘shatdi — yangi qatorlar shu joyga yoziladi.' },
  ],
  end: { t: 'Eng xavflisi — unutilgan tranzaksiya', d: '`idle in transaction` holatidagi bitta ulanish butun bazaning tozalanishini to‘xtatadi. `idle_in_transaction_session_timeout` ni qo‘ying.' },
  draw(i) {
    i = i < 0 ? 3 : i; const o = [], V = [['v1', 'Login', 100, 205, 0], ['v2', 'Login ekrani', 205, 310, 2], ['v3', 'Login va ro‘yxat', 310, null, 3]], tor = isNarrow(), X = tor ? [-2, 0, 2] : [-3.3, 0, 3.3], Q = tor ? [-3.4, 0, 3.4] : [0, 0, 0] // telefonda versiyalar pog‘ona bo‘lib turadi
    V.forEach(([id, t, a, b, from], k) => { if (i < from || (i === 5 && k < 2)) return; const dead = k < 2 && i > V[k + 1][4] - 1; o.push({ id, p: [X[k], 0, Q[k]], z: [2.7, dead ? .5 : .95, 1.7], c: dead ? (i === 4 ? 'coral' : 'gray') : 'teal', g: !dead ? .1 : 0, o: 1, l: t, ls: `xmin ${a} · xmax ${dead ? b : '—'}`, lc: dead ? (i === 4 ? 'bad' : 'sm') : 'on', la: 1, from: 1.8 }) })
    if (i === 5) [0, 1].forEach(k => o.push({ id: 'e' + k, p: [X[k], 0, Q[k]], z: [2.7, .06, 1.7], c: 'green', o: .5, l: 'bo‘sh joy', lc: 'ok', la: 1 }))
    const eye = (id, k, l, c, lc = 'sm') => { const x = X[k], z = Q[k], s = k ? 1 : -1; o.push(tor ? { id, s: 'model', m: 'user', p: [x + s * 2.6, 0, z + .5], z: .72, c, l, lc, la: 0 } : { id, s: 'model', m: 'user', p: [x + (k ? .3 : 0), 0, 2.9], z: .72, c, l, lc, la: 0 }, tor ? { id: id + 'l', s: 'link', p: [x + s * 2.2, .8, z + .4], b: [x + s * 1.35, .6, z + .1], z: .05, c, g: .3, sh: false } : { id: id + 'l', s: 'link', p: [x + (k ? .3 : 0), 1.0, 2.6], b: [x + (k ? .3 : 0), .75, .95], z: .05, c, g: .3, sh: false }) }
    if (i >= 1 && i < 5) eye('r150', 0, '150: hisobot', i === 4 ? 'coral' : 'blue', i === 4 ? 'bad' : 'sm')
    if (i >= 2) eye('w', i >= 3 ? 2 : 1, 'yangi so‘rovlar', 'green', 'ok')
    if (i >= 4) o.push({ id: 'vac', s: 'model', m: 'cog', p: tor ? (i === 4 ? [2.6, 0, -3.2] : [X[0] + 2.4, 0, -3.2]) : [i === 4 ? -5.4 : X[0] + 1.6, 0, i === 4 ? 1.6 : 1.7], z: .8, c: i === 4 ? 'gray' : 'green', l: i === 4 ? 'VACUUM kutyapti' : 'VACUUM', lc: i === 4 ? 'bad' : 'ok', la: 1, k: 1.6 })
    return o
  },
}
