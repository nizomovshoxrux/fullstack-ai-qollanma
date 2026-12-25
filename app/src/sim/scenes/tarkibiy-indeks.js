// Tarkibiy indeks (project_id, status, due_date): qaysi so‘rov uzluksiz bo‘lak oladi
const ROW = [[3, 'done', '11-02'], [3, 'todo', '11-20'], [3, 'todo', '12-01'], [7, 'done', '11-05'], [7, 'done', '11-28'], [7, 'todo', '12-03'], [7, 'todo', '12-09'], [7, 'todo', '12-15'], [9, 'done', '11-11'], [9, 'todo', '12-04']]
const HIT = [() => false, r => r[0] === 7, r => r[0] === 7 && r[1] === 'todo', r => r[1] === 'todo', r => r[2] > '12-01']
export default {
  kind: 'blocks', start: 0, title: 'Bir nechta ustunli indeks: tartib nega muhim', cam: { h: 440, az: -.14, el: .8, floor: .7, pad: { x: 22, t: 28, b: 24 }, tor: { h: 380, az: -.05, el: .92, pad: { x: 16, t: 28, b: 24 } } },
  intro: 'Indeks bir nechta ustundan bo‘lishi mumkin, telefon kitobidagi “familiya, keyin ism” kabi. Bu yerda tartib shunday: avval loyiha, uning ichida holat, uning ichida sana. Kerakli qatorlar **yonma-yon** tursa — tez, sochilib ketgan bo‘lsa — sekin.',
  watch: ['Kerakli (yashil) qatorlar yonma-yonmi?', 'Natijani yana saralash kerakmi?'],
  steps: [
    { t: 'Indeks — tartiblangan ro‘yxat', d: 'Rang — loyiha, balandlik — holat (past — bajarilgan, baland — boshlanmagan). Ro‘yxat chapdan o‘ngga tartiblangan.' },
    { t: 'WHERE project_id = 7', d: '**7-loyiha vazifalari.** Hammasi bir joyda, ketma-ket. Baza boshini topadi va oxirigacha o‘qiydi, boshqa loyihalarga tegmaydi.' },
    { t: '… AND status = todo ORDER BY due_date', d: '**7-loyihaning boshlanmaganlari, muddat bo‘yicha.** Bo‘lak yana kichraydi, ichida sanalar tartibi tayyor. Saralash kerak emas: 20 tasi so‘ralsa, 20 tasini olib to‘xtaydi.' },
    { t: 'WHERE status = todo', d: '**Hamma boshlanmaganlar.** Loyiha aytilmagan, shuning uchun kerakli qatorlar har joyda sochilgan. Familiyasini bilmasdan, ismi bo‘yicha qidirishdek.', ask: { q: 'Bu so‘rov ko‘p ishlatilsa, nima qilasiz?', o: ['`(status)` ni shu indeks oxiriga qo‘shasiz', '`(status, due_date)` indeksini alohida yaratasiz', 'Hech narsa'], a: 1, w: 'Indeks tartibi **so‘rovga** qarab tanlanadi. Lekin indekslar ko‘paysa, yozish sekinlashadi.' } },
    { t: 'WHERE due_date > 12-01', d: '**Faqat sana bo‘yicha.** Eng yomoni: uchinchi ustun, deyarli har joyda bittadan. Baza ko‘pincha butun jadvalni o‘qishni tanlaydi.' },
  ],
  end: { t: 'Tartib qoidasi', d: 'Qoida: avval aniq qiymat bilan qidiriladigan ustunlar (`=`), keyin oraliq yoki saralash ustuni. `(a, b)` indeksi bo‘lsa, alohida `(a)` kerak emas.' },
  draw(i) {
    const q = Math.max(0, i), o = [], C = { 3: 'blue', 7: 'teal', 9: 'violet' }, hit = ROW.map(HIT[q]), good = q === 1 || q === 2
    ROW.forEach((r, k) => { const h = hit[k], x = (k - 4.5) * 1.1; o.push({ id: 'r' + k, p: [x, 0, q && h ? .9 : 0], z: [.92, r[1] === 'todo' ? 1.0 : .5, 1.25], c: q === 0 ? C[r[0]] : h ? (good ? 'green' : 'coral') : 'body2', g: q && h ? .22 : 0, l: r[2], lc: q && h ? (good ? 'ok' : 'bad') : 'sm', la: k % 2 ? 0 : 1, k: 2.6, stay: true }) })
    ;[[3, 0, 2], [7, 3, 7], [9, 8, 9]].forEach(([p, a, b]) => o.push({ id: 'p' + p, p: [((a + b) / 2 - 4.5) * 1.1, 0, -2.7], z: [(b - a + 1) * 1.1 - .14, .16, .55], c: C[p], l: 'project_id = ' + p, lc: 'sm mono', la: 1 }))
    if (q) { const a = hit.indexOf(true), b = hit.lastIndexOf(true); if (good) o.push({ id: 'br', p: [((a + b) / 2 - 4.5) * 1.1, 0, 3], z: [(b - a + 1) * 1.1 - .14, .12, .3], c: 'green', g: .4, l: 'bitta bo‘lak', lc: 'ok', la: 0 }); else { let n = 0; hit.forEach((h, k) => { if (h && !hit[k - 1]) { let e = k; while (hit[e + 1]) e++; n++; o.push({ id: 'bs' + n, p: [((k + e) / 2 - 4.5) * 1.1, 0, 3], z: [(e - k + 1) * 1.1 - .14, .12, .3], c: 'coral', g: .4, l: n + '-bo‘lak', lc: 'bad', la: 0 }) } }) } }
    return o
  },
}
