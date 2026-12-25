// Bitta so‘rovning kontekst oynasi: nimalar joy egallaydi va suhbat uzaysa nima bo‘ladi
const P = { tools: ['asboblar', 'violet', .45], sys: ['system', 'blue', .4], docs: ['hujjatlar (RAG)', 'teal', 1.0], q: ['savol', 'amber', .28], th: ['o‘ylash', 'gray', .45], ans: ['javob', 'green', .5] }
export default {
  kind: 'blocks', title: 'Kontekst oynasi nima bilan to‘ladi', start: 3, cam: { h: 460, az: -.42, el: .3, floor: .8, pad: { x: 40, t: 20, b: 14 } },
  intro: 'Idish — bitta so‘rovda model ko‘ra oladigan joy (1M token). Muhimi: API **holatsiz**. Model oldingi xabarni eslamaydi — siz uni har safar **qaytadan yuborasiz**.',
  watch: ['Ikkinchi so‘rovda nima takror ketdi?', 'O‘ylash ham joy egallaydimi?'],
  steps: [
    { t: 'O‘zgarmas qism', d: 'Asboblar ta’rifi va `system` — har so‘rovda bir xil. Ular **ostida** turadi: shunda prompt kesh ishlaydi va qayta o‘qish o‘n barobar arzon.' },
    { t: 'Hujjatlar va savol', d: 'Uzun hujjatlar oldinroq, savol eng oxirida. Shu tartibda javob sifati sezilarli yaxshi.' },
    { t: 'Model ham joy egallaydi', d: '“O‘ylash” (thinking) va javob — chiqish tokenlari. `max_tokens` ikkalasini **birga** cheklaydi: kichik qo‘ysangiz, javob yarmida uziladi.' },
    { t: 'Ikkinchi savol', d: 'Birinchi savol va javob **tarix**ga aylandi va qaytadan yuborildi. 20-xabarda 19 tasi ham birga ketadi — va har safar to‘lanadi.', ask: { q: 'Suhbat 10 dan 20 xabargacha uzaydi. Jami to‘lov qanday o‘sadi (keshsiz)?', o: ['Ikki barobar', 'Taxminan to‘rt barobar', 'O‘zgarmaydi'], a: 1, w: 'Har so‘rov uzunroq **va** so‘rovlar ko‘proq: yig‘indi kvadrat bo‘yicha o‘sadi.' } },
    { t: 'Oyna to‘ldi', d: 'Xato chiqmaydi: javob yarmida to‘xtaydi, `stop_reason: "model_context_window_exceeded"`. Kod buni tekshirmasa, foydalanuvchi uzilgan gapni ko‘radi.' },
    { t: 'Xulosa bilan almashtirish', d: 'Eski xabarlar o‘rniga qisqa xulosa (compaction). Joy bo‘shadi, asosiy qarorlar saqlandi — lekin mayda tafsilotlar yo‘qoldi.' },
  ],
  end: { t: 'Joy bor degani — to‘ldirish kerak degani emas', d: 'Keraksiz matn modelni chalg‘itadi va pul turadi. 500 ta bo‘lak o‘rniga to‘g‘ri 5 tasini topib berish — odatda yaxshiroq javob.' },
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
