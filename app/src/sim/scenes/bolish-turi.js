// Partitioning va sharding
export default {
  kind: 'blocks', title: 'Partitioning va sharding: ikkisi bir narsa emas', cam: { h: 430, az: -.32, el: .56, floor: .8, pad: { x: 26, t: 26, b: 16 } },
  intro: 'Ikkalasi ham “jadvalni bo‘lish”. Farqi — bo‘laklar **bitta serverda** qoladimi yoki **turli serverlarga** tarqaladimi. Oqibati esa butunlay boshqa.',
  watch: ['Protsessor va disk nechta bo‘ldi?', 'JOIN ishlayveradimi?'],
  variants: [
    { id: 'p', label: 'Partitioning', steps: [
      { t: 'Bitta katta jadval', d: '`activity_logs` — 400 mln qator. Indeks RAM’ga sig‘maydi, eski yilni `DELETE` qilish soatlab davom etadi.' },
      { t: 'Oylarga bo‘lindi', d: 'Bir xil jadval, ichida oylik bo‘laklar. Ilova **hech narsani sezmaydi**: o‘sha nom, o‘sha SQL, o‘sha JOIN.' },
      { t: 'Faqat bitta bo‘lak o‘qiladi', d: '`WHERE at >= \'2026-12-01\'` — baza qolganlariga qaramaydi (partition pruning). Sana aytilmasa — hammasi o‘qiladi.' },
      { t: 'Eskisini tashlash — bir zumda', d: '`DROP TABLE logs_2026_10` — fayl o‘chadi. `DELETE` dagidek o‘lik qatorlar va VACUUM yo‘q.' },
    ], end: { t: 'Server baribir bitta', d: 'Jadval katta — hal bo‘ldi. Yozuv juda ko‘p, disk yetmayapti — hal **bo‘lmadi**. 50–100 mln qatordan yoki muddatli saqlashda qiling.' } },
    { id: 's', label: 'Sharding', steps: [
      { t: 'Bitta server yetmay qoldi', d: 'Yozuvlar soniyasiga 60 000. Eng katta mashina ham ko‘tarmaydi.' },
      { t: 'Uch server, har birida bir qismi', d: 'Kalit — `tenant_id`. Router har so‘rovda qaysi serverga borishni hisoblaydi. **Kod o‘zgaradi**: kalitsiz so‘rov yo‘q.' },
      { t: 'Bitta tashkilot — bitta shard', d: 'A, D, G tashkilotlari birinchi serverda. Ularning so‘rovi faqat o‘sha yerga boradi — tez va oddiy.' },
      { t: 'Hamma bo‘yicha hisobot', d: '“Jami nechta vazifa?” — uchalasidan so‘rab, yig‘ish kerak. Shardlar orasida tranzaksiya va JOIN **yo‘q**.', ask: { q: 'Bitta tashkilot qolgan hammasidan 50 barobar katta. Nima bo‘ladi?', o: ['Sharding o‘zi tenglaydi', 'Uning sharding’i qizib ketadi, qolganlari bo‘sh turadi', 'Hech narsa'], a: 1, w: '“Issiq shard”. Katta mijozni alohida shard’ga chiqarish yoki kalitni maydaroq tanlash kerak bo‘ladi.' } },
    ], end: { t: 'Eng oxirgi chora', d: 'Qaytish juda qiyin. Avval: indeks, kesh, replika, partitioning, kattaroq server, eski ma’lumotni arxivlash.' } },
  ],
  draw(i, v) {
    i = Math.max(0, i); const o = []
    if (v === 'p') { o.push({ id: 'srv', p: [0, -.01, .2], z: [8.6, .22, 3.8], c: 'night', l: 'bitta server', lc: 'sm', la: 0 }); const M = [['2026-09', 'gray'], ['2026-10', 'gray'], ['2026-11', 'violet'], ['2026-12', 'teal']]; M.forEach(([n, c], k) => { if (i === 3 && k < 2) return; const g = i === 0 ? 1.62 : 2.02, hot = i === 2 && k === 3; o.push({ id: 'm' + k, p: [(k - 1.5) * g, .22 + (hot ? .5 : 0), 0], z: [1.6, 1.5, 2.4], c: i === 0 ? 'amber' : i === 2 && !hot ? 'body2' : c, g: hot ? .28 : 0, l: i ? n : k === 1 ? 'activity_logs — 400 mln' : null, lc: hot ? 'on mono' : i ? 'mono sm' : 'on', la: 1, lx: i ? 0 : .8, k: 2.2 }) }); if (i === 3) o.push({ id: 'dr', p: [-3.0, .22, 0], z: [3.4, .06, 2.4], c: 'green', o: .5, l: 'DROP — 0,01 s', lc: 'ok', la: 1 }); return o }
    const S = [[-3.4, 'A D G', 'teal'], [0, 'B E H', 'violet'], [3.4, 'C F I', 'amber']]
    if (i === 0) { o.push({ id: 's1', p: [0, 0, .4], z: [2.8, .3, 2.6], c: 'night' }, { id: 'm0', s: 'model', m: 'database', p: [0, .3, .4], z: 1.7, c: 'coral', l: '60 000 yozuv/s', lc: 'bad', la: 1 }); return o }
    o.push({ id: 'rt', s: 'model', m: 'router', p: [0, 0, -2.7], z: 1.0, c: 'blue', l: 'router: tenant_id → shard', lc: 'on', la: 1 })
    S.forEach(([x, l, c], k) => { const hot = i === 2 && k === 0, all = i === 3; o.push({ id: 's' + (k + 1), p: [x, 0, .8], z: [2.7, .3, 2.5], c: 'night' }, { id: 'm' + (k ? k : 0), s: 'model', m: 'database', p: [x, .3, .8], z: 1.35, c: i === 2 && k ? 'gray' : c, l: 'shard ' + (k + 1), ls: l, lc: hot ? 'ok' : 'sm', la: 0, lz: 1.75 }, { id: 'l' + k, s: 'link', p: [0, .8, -2.4], b: [x, .9, .3], z: hot || all ? .08 : .035, c: all ? 'coral' : hot ? 'green' : 'gray', g: hot || all ? .5 : 0, sh: false }) }); if (i === 3) o.push({ id: 'sum', s: 'ball', p: [0, 1.7, -2.0], z: .26, c: 'coral', g: .4, l: 'uch javobni yig‘ish', lc: 'bad', la: 1 })
    return o
  },
}
