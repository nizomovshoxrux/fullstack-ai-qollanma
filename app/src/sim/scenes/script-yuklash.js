// script, async, defer, module: parse, yuklash va bajarish vaqt o‘qida
const K = { p: 'body2', d: 'blue', x: 'coral' }, L = { p: 'parse', d: 'yuklash', x: 'bajarish' }
// har qator: [bo‘lak turi, boshlanishi, davomiyligi, yo‘lak]
const R = [
  ['<script>', [['p', 0, 2, 0], ['d', 2, 2.6, 1], ['x', 4.6, 1.2, 0], ['p', 5.8, 3, 0]], 'DOM 8.8'],
  ['<script async>', [['p', 0, 4.6, 0], ['d', 2, 2.6, 1], ['x', 4.6, 1.2, 0], ['p', 5.8, .4, 0]], 'DOM 6.2'],
  ['<script defer>', [['p', 0, 5, 0], ['d', 2, 2.6, 1], ['x', 5, 1.2, 0]], 'DOM 6.2'],
  ['type="module"', [['p', 0, 5, 0], ['d', 2, 2.6, 1], ['d', 4.6, .9, 1], ['x', 5.6, 1.2, 0]], 'DOM 6.8'],
]
export default {
  kind: 'blocks', title: 'Skript qachon yuklanadi va qachon bajariladi', cam: { h: 420, az: -.22, el: .7, floor: .7, pad: { x: 26, t: 26, b: 12 } },
  intro: 'To‘rt qator — bir xil sahifa va bir xil skript. Farqi faqat atributda. **Qizil** — bajarish: shu paytda sahifa qotib turadi.',
  watch: ['Qaysi qatorda parse to‘xtab qoldi?', 'Qaysi birida skript DOM’ni to‘liq ko‘radi?'],
  steps: [
    { t: 'Atributsiz', d: 'Parser `<script>` ga yetdi va **to‘xtadi**: avval yuklab oladi, keyin bajaradi, shundan keyingina davom etadi. `<head>` da bo‘lsa — foydalanuvchi oq ekranga qaraydi.' },
    { t: 'async', d: 'Yuklash parse bilan **parallel**. Lekin kelgan zahoti bajariladi — parse o‘rtasida ham. Tartib kafolatlanmagan: kim oldin kelsa. Analitika uchun.' },
    { t: 'defer', d: 'Parallel yuklanadi, bajarilishi esa parse **tugagandan keyin**, hujjatdagi tartibda. DOM tayyor, `querySelector` hammasini topadi.' },
    { t: 'type="module"', d: 'Standart holatda `defer` kabi. Farqi: `import` qilingan fayllar ham yuklanadi (ikkinchi ko‘k bo‘lak). Vite chiqargan kod shunday; `modulepreload` bu zinapoyani yo‘qotadi.', ask: { q: 'Ikki skript bor: `vendor.js` va unga tayanadigan `app.js`. Ikkalasiga `async` qo‘yildi. Nima bo‘ladi?', o: ['Doim to‘g‘ri ishlaydi', 'Ba’zan `app.js` oldin keladi va yiqiladi', '`async` tartibni saqlaydi'], a: 1, w: 'Bu eng yomon turdagi xato: sizda ishlaydi, sekin internetda yo‘q. Bir-biriga bog‘liq skriptlar — `defer`.' } },
  ],
  end: { t: 'Tanlash oson', d: 'Ilova kodi — `defer` yoki `type="module"`. Mustaqil begona skript — `async`. Atributsiz `<script>` — deyarli hech qachon.' },
  draw(i) {
    const o = [], S = 1.02, x0 = -4.4
    R.forEach((r, q) => { const on = i === q, seen = q <= i, z = (q - 1.5) * 1.75
      o.push({ id: 'n' + q, p: [x0 - 1.7, 0, z], z: [2.5, .16, .9], c: on ? 'blue' : 'body', l: r[0], lc: on ? 'on mono' : 'mono sm', la: 1, lx: .1 })
      if (seen) r[1].forEach((b, k) => o.push({ id: `b${q}-${k}`, p: [x0 + (b[1] + b[2] / 2) * S, .02, z + (b[3] ? .42 : -.2)], z: [b[2] * S - .06, b[0] === 'x' ? .8 : b[0] === 'd' ? .3 : .42, b[3] ? .42 : .62], c: K[b[0]], g: on && b[0] !== 'p' ? .22 : 0, o: 1, l: on && b[2] > .8 ? L[b[0]] : null, lc: b[0] === 'x' ? 'bad' : 'sm', la: 1, from: .8, k: 3 }))
      if (seen) { const e = Math.max(...r[1].map(b => b[1] + b[2])); o.push({ id: 'e' + q, s: 'model', m: 'flag', p: [x0 + e * S + .35, 0, z - .1], z: .5, c: q ? 'green' : 'coral', l: on ? 'tayyor' : null, lc: q ? 'ok' : 'bad', la: 1.1 }) } })
    return o
  },
}
