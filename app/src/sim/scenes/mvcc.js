// MVCC: bitta qatorning versiyalari va snapshot’lar
import { isNarrow } from '../ekran.js'
export default {
  kind: 'blocks', start: 3, title: 'MVCC: UPDATE eskisini o‘chirmaydi', cam: { h: 440, az: -.34, el: .52, floor: .7, pad: { x: 26, t: 30, b: 12 }, tor: { h: 460, az: -.16, el: .9, pad: { x: 20, t: 40, b: 26 } } },
  intro: 'PostgreSQL qatorni o‘zgartirganda eskisining ustidan yozmaydi: **yangi nusxa** qo‘shadi, eskisini “endi kerak emas” deb belgilaydi. Shuning uchun birov o‘qib turganda boshqasi bemalol o‘zgartira oladi. Bu usul **MVCC** deyiladi.',
  watch: ['O‘qiyotgan odam o‘zgartirayotganni kutdimi?', 'Eski nusxalarni kim va qachon o‘chiradi?'],
  steps: [
    { t: '100-tranzaksiya yozdi', d: '100-tranzaksiya qatorni yozdi, birinchi nusxa (v1) paydo bo‘ldi. `xmin` — uni kim yaratgani.' },
    { t: '150 o‘qishni boshladi', d: 'Uzoq davom etadigan hisobot (150) o‘qishni boshladi. U o‘sha paytdagi holatni **suratga oldi** va oxirigacha shuni ko‘radi.' },
    { t: '205 yangiladi', d: '205-tranzaksiya sarlavhani o‘zgartirdi: v2 yozildi, v1 “eskirgan” deb belgilandi. Hisobot **kutmadi** va hali ham v1 ni ko‘ryapti.', ask: { q: 'Ayni paytda uchinchi tranzaksiya ham shu qatorni **yangilamoqchi**. Nima bo‘ladi?', o: ['U ham kutmaydi', '205 tugaguncha kutadi: ikki yozuvchi bir-birini to‘sadi', 'Xato oladi'], a: 1, w: 'O‘qish yozishga, yozish o‘qishga xalaqit bermaydi. Lekin ikki kishi bitta qatorni yozmoqchi bo‘lsa, biri kutadi.' } },
    { t: '310 yana yangiladi', d: 'Yana o‘zgardi: v3. Yangi so‘rovlar shuni ko‘radi. v1 va v2 endi hech kimga kerak emas, lekin joyni egallab turibdi.' },
    { t: 'VACUUM tozalay olmayapti', d: 'Tozalovchi (**VACUUM**) ularni o‘chira olmayapti: 150 hali ochiq, unga v1 kerak bo‘lishi mumkin. Kimdir terminalni yopmasdan ketgan. Jadval esa kattalashyapti.' },
    { t: '150 tugadi', d: '150 tugadi. Eski nusxalar hech kimga kerak emas, tozalovchi joyni bo‘shatdi, yangi qatorlar shu yerga yoziladi.' },
  ],
  end: { t: 'Eng xavflisi — unutilgan tranzaksiya', d: 'Yopilmagan bitta tranzaksiya butun bazaning tozalanishini to‘xtatadi. `idle_in_transaction_session_timeout` ni qo‘ying: unutilganini baza o‘zi yopadi.' },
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
