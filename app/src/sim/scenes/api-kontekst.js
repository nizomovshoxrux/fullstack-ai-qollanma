// Bitta so‘rovning kontekst oynasi: nimalar joy egallaydi va suhbat uzaysa nima bo‘ladi
const P = { tools: ['asboblar', 'violet', .45], sys: ['system', 'blue', .4], docs: ['hujjatlar (RAG)', 'teal', 1.0], q: ['savol', 'amber', .28], th: ['o‘ylash', 'gray', .45], ans: ['javob', 'green', .5] }
export default {
  kind: 'blocks', title: 'Model bir vaqtda qancha matnni ko‘ra oladi', start: 3, cam: { h: 460, az: -.42, el: .3, floor: .8, pad: { x: 40, t: 20, b: 14 } },
  intro: 'Idish — modelga bitta so‘rovda ko‘rinadigan joy, **kontekst oynasi** (1 million token). Muhimi: model oldingi gaplarni **eslamaydi**. Suhbat davom etsa, siz uning hammasini har safar **qaytadan yuborasiz**.',
  watch: ['Ikkinchi savolda nima yana bir marta ketdi?', 'Modelning o‘ylashi ham joy egallaydimi?'],
  steps: [
    { t: 'O‘zgarmas qism', d: 'Eng pastda o‘zgarmaydigan qism: modelga umumiy ko‘rsatma (`system`) va u ishlata oladigan funksiyalar ro‘yxati. Har so‘rovda bir xil bo‘lgani uchun qayta o‘qilishi o‘n barobar arzonga tushirilishi mumkin (prompt kesh).' },
    { t: 'Hujjatlar va savol', d: 'Ustiga hujjatlar, eng oxiriga savol. Shu tartibda javob sezilarli yaxshi chiqadi.' },
    { t: 'Model ham joy egallaydi', d: 'Model avval o‘ylaydi, keyin yozadi — ikkalasi ham joy oladi va pullik. `max_tokens` ularni **birga** cheklaydi: kichik qo‘ysangiz, javob yarmida uziladi.' },
    { t: 'Ikkinchi savol', d: 'Ikkinchi savolda birinchi savol va javob ham **qaytadan** yuborildi. 20-xabarda oldingi 19 tasi ham birga ketadi va har safar pul to‘lanadi.', ask: { q: 'Suhbat 10 xabardan 20 taga yetdi. Jami to‘lov qanchaga oshadi (keshsiz)?', o: ['Ikki barobar', 'Taxminan to‘rt barobar', 'O‘zgarmaydi'], a: 1, w: 'So‘rovlar ham ko‘paydi, har biri ham uzunroq bo‘ldi. Ikki barobar × ikki barobar = to‘rt barobar.' } },
    { t: 'Oyna to‘ldi', d: 'Joy tugadi. Xato chiqmaydi, javob shunchaki yarmida to‘xtaydi va sababi yoziladi: `stop_reason: "model_context_window_exceeded"`. Kodingiz buni tekshirmasa, odam uzilgan gapni ko‘radi.' },
    { t: 'Xulosa bilan almashtirish', d: 'Eski xabarlar o‘rniga qisqa xulosa qo‘yildi (**compaction**). Joy bo‘shadi, asosiy qarorlar qoldi, mayda tafsilotlar yo‘qoldi.' },
  ],
  end: { t: 'Joy bor degani — to‘ldirish kerak degani emas', d: 'Joy ko‘p degani, hammasini to‘ldirish kerak degani emas. Keraksiz matn modelni chalg‘itadi va pul turadi: 500 ta parcha o‘rniga kerakli 5 tasini bersangiz, javob odatda yaxshiroq.' },
  draw(i) {
    const o = [], H = 5.6; let y = .12; const put = (id, key, h, l, c, e = {}) => { const [n, col, hh] = P[key]; const q = h ?? hh; o.push({ id, p: [0, y, 0], z: [2.5, q - .05, 2.5], c: c || col, l: l || n, lc: 'inv', la: .5, lz: 1.3, k: 2.4, from: 2.2, ...e }); y += q }
    put('tools', 'tools'); put('sys', 'sys')
    if (i >= 1) put('docs', 'docs')
    if (i === 1 || i === 2) { put('q1', 'q'); if (i === 2) { put('th', 'th'); put('a1', 'ans') } }
    if (i === 3) { put('q1', 'q', .28, 'tarix: 1-savol', 'cyan'); put('a1', 'ans', .5, 'tarix: 1-javob', 'cyan'); put('q2', 'q', .28, '2-savol'); put('th2', 'th'); put('a2', 'ans', .5, '2-javob') }
    if (i === 4) { put('q1', 'q', .28, null, 'cyan', { l: null }); put('a1', 'ans', .5, null, 'cyan', { l: null }); put('hist', 'ans', 1.75, 'tarix: 18 ta xabar', 'cyan'); put('q2', 'q', .28, 'yangi savol'); put('a2', 'ans', H - y + .3, 'javob uzildi', 'coral', { g: .35, lc: 'bad' }) }
    if (i >= 5) { put('sum', 'ans', .4, 'xulosa', 'cyan', { g: .3, lc: 'on' }); put('q2', 'q', .28, 'yangi savol'); put('th2', 'th'); put('a2', 'ans', .5, 'to‘liq javob') }
    ;[[-1.4, 0, .08, 2.9], [1.4, 0, .08, 2.9], [0, -1.4, 2.9, .08]].forEach(([x, z, w, d], k) => o.push({ id: 'g' + k, p: [x, 0, z], z: [w, H, d], c: i === 4 ? 'coral' : 'cyan', o: .16, sh: false }))
    o.push({ id: 'lim', s: 'link', p: [-1.45, H, 1.45], b: [1.45, H, 1.45], z: .05, c: i === 4 ? 'coral' : 'blue', g: .4, l: '1M token', lc: i === 4 ? 'bad' : 'on', sh: false }); return o
  },
}
