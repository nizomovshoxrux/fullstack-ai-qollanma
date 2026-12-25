// Tarkibiy indeks (project_id, status, due_date): qaysi so‘rov uzluksiz bo‘lak oladi
const ROW = [[3, 'done', '11-02'], [3, 'todo', '11-20'], [3, 'todo', '12-01'], [7, 'done', '11-05'], [7, 'done', '11-28'], [7, 'todo', '12-03'], [7, 'todo', '12-09'], [7, 'todo', '12-15'], [9, 'done', '11-11'], [9, 'todo', '12-04']]
const HIT = [() => false, r => r[0] === 7, r => r[0] === 7 && r[1] === 'todo', r => r[1] === 'todo', r => r[2] > '12-01']
export default {
  kind: 'blocks', start: 0, title: 'Uch ustunli indeks telefon kitobidek', cam: { h: 440, az: -.14, el: .8, floor: .7, pad: { x: 22, t: 28, b: 24 }, tor: { h: 380, az: -.05, el: .92, pad: { x: 16, t: 28, b: 24 } } },
  intro: '`(project_id, status, due_date)` — avval loyiha, ichida status, uning ichida sana bo‘yicha tartiblangan. Savol: kerakli qatorlar **yonma-yon** turibdimi?',
  watch: ['Yashil bo‘lak uzluksizmi?', 'Tartiblash (Sort) kerak bo‘ladimi?'],
  steps: [
    { t: 'Indeks — tartiblangan ro‘yxat', d: 'Rang — loyiha, balandlik — status (past: done, baland: todo). Chapdan o‘ngga o‘qiladi.' },
    { t: 'WHERE project_id = 7', d: 'Bitta **uzluksiz** bo‘lak. Baza boshini topadi va oxirigacha o‘qiydi — boshqa loyihalarga tegmaydi.' },
    { t: '… AND status = todo ORDER BY due_date', d: 'Bo‘lak yana toraydi va ichida sana **allaqachon** tartiblangan. `Sort` yo‘q; `LIMIT 20` bo‘lsa, 20 tasini olib to‘xtaydi.' },
    { t: 'WHERE status = todo', d: 'Kerakli qatorlar **sochilgan**: birinchi ustun aytilmagan. Familiyasini bilmay, ismi bo‘yicha qidirishdek. PostgreSQL 18+ loyihalar soni kam bo‘lsa, sakrab o‘qiy oladi (skip scan).', ask: { q: 'Bu so‘rov ko‘p ishlatilsa, nima qilasiz?', o: ['`(status)` ni shu indeks oxiriga qo‘shasiz', '`(status, due_date)` indeksini alohida yaratasiz', 'Hech narsa'], a: 1, w: 'Indeks tartibi **so‘rovga** qarab tanlanadi. Lekin har yangi indeks yozishni sekinlashtiradi.' } },
    { t: 'WHERE due_date > 12-01', d: 'Eng yomoni: uchinchi ustun yolg‘iz. Deyarli hamma joyda bittadan. Baza ko‘pincha butun jadvalni o‘qishni tanlaydi.' },
  ],
  end: { t: 'Tartib qoidasi', d: 'Avval **tenglik** ustunlari (`=`), keyin oraliq yoki saralash ustuni. `(a, b)` indeksi bor joyda alohida `(a)` ortiqcha.' },
  draw(i) {
    const q = Math.max(0, i), o = [], C = { 3: 'blue', 7: 'teal', 9: 'violet' }, hit = ROW.map(HIT[q]), good = q === 1 || q === 2
    ROW.forEach((r, k) => { const h = hit[k], x = (k - 4.5) * 1.1; o.push({ id: 'r' + k, p: [x, 0, q && h ? .9 : 0], z: [.92, r[1] === 'todo' ? 1.0 : .5, 1.25], c: q === 0 ? C[r[0]] : h ? (good ? 'green' : 'coral') : 'body2', g: q && h ? .22 : 0, l: r[2], lc: q && h ? (good ? 'ok' : 'bad') : 'sm', la: k % 2 ? 0 : 1, k: 2.6, stay: true }) })
    ;[[3, 0, 2], [7, 3, 7], [9, 8, 9]].forEach(([p, a, b]) => o.push({ id: 'p' + p, p: [((a + b) / 2 - 4.5) * 1.1, 0, -2.7], z: [(b - a + 1) * 1.1 - .14, .16, .55], c: C[p], l: 'project_id = ' + p, lc: 'sm mono', la: 1 }))
    if (q) { const a = hit.indexOf(true), b = hit.lastIndexOf(true); if (good) o.push({ id: 'br', p: [((a + b) / 2 - 4.5) * 1.1, 0, 3], z: [(b - a + 1) * 1.1 - .14, .12, .3], c: 'green', g: .4, l: 'bitta bo‘lak', lc: 'ok', la: 0 }); else { let n = 0; hit.forEach((h, k) => { if (h && !hit[k - 1]) { let e = k; while (hit[e + 1]) e++; n++; o.push({ id: 'bs' + n, p: [((k + e) / 2 - 4.5) * 1.1, 0, 3], z: [(e - k + 1) * 1.1 - .14, .12, .3], c: 'coral', g: .4, l: n + '-bo‘lak', lc: 'bad', la: 0 }) } }) } }
    return o
  },
}
