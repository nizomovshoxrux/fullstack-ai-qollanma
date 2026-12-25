// Partitioning va sharding
export default {
  kind: 'blocks', title: 'Partitioning va sharding: ikkisi bir narsa emas', cam: { h: 430, az: -.32, el: .56, floor: .8, pad: { x: 26, t: 26, b: 16 } },
  intro: 'Jadval juda kattalashdi. Uni bo‘laklarga bo‘lish mumkin. Savol bitta: bo‘laklar **bitta serverda** qoladimi (partitioning) yoki **turli serverlarga** tarqaladimi (sharding)? Nomi o‘xshash, oqibati butunlay boshqa.',
  watch: ['Nechta server ishlayapti?', 'Jadvallarni birlashtirib so‘rash hali ham mumkinmi?'],
  variants: [
    { id: 'p', label: 'Partitioning', steps: [
      { t: 'Bitta katta jadval', d: 'Loglar jadvali: 400 million qator. Qidirish sekinlashdi, eski yilni o‘chirish esa soatlab davom etadi.' },
      { t: 'Oylarga bo‘lindi', d: '**Partitioning** — jadval ichkarida oylarga bo‘lindi. Dastur uchun hech narsa o‘zgarmadi: nomi ham, so‘rovlar ham o‘sha.' },
      { t: 'Faqat bitta bo‘lak o‘qiladi', d: 'So‘rovda sana aytilsa, baza faqat o‘sha oyni o‘qiydi, qolganiga qaramaydi. Sana aytilmasa, hammasini o‘qiydi.' },
      { t: 'Eskisini tashlash — bir zumda', d: 'Eski oyni o‘chirish — bir zumda: butun bo‘lak tashlanadi, qatorma-qator o‘chirilmaydi.' },
    ], end: { t: 'Server baribir bitta', d: 'Jadval juda katta bo‘lsa, shu yordam beradi. Lekin server baribir bitta: yozuvlar juda ko‘p yoki disk to‘lgan bo‘lsa, hal qilmaydi.' } },
    { id: 's', label: 'Sharding', steps: [
      { t: 'Bitta server yetmay qoldi', d: 'Soniyasiga 60 000 ta yozuv. Eng kuchli server ham ulgurmaydi.' },
      { t: 'Uch server, har birida bir qismi', d: '**Sharding** — ma’lumot uch serverga bo‘lindi. Har tashkilotning ma’lumoti bitta serverda. Endi har so‘rovda qaysi serverga borishni aniqlash kerak, ya’ni **kod o‘zgaradi**.' },
      { t: 'Bitta tashkilot — bitta shard', d: 'Bitta tashkilotning so‘rovi faqat o‘z serveriga boradi — tez va oddiy.' },
      { t: 'Hamma bo‘yicha hisobot', d: '“Hammasi bo‘lib nechta vazifa bor?” Buning uchun uchala serverdan so‘rab, qo‘shish kerak. Turli serverdagi jadvallarni birlashtirib **bo‘lmaydi**.', ask: { q: 'Bitta tashkilot qolganlaridan 50 barobar katta. Nima bo‘ladi?', o: ['Sharding o‘zi tenglaydi', 'Uning serveri to‘lib-toshadi, qolganlari bo‘sh turadi', 'Hech narsa'], a: 1, w: 'Bu “issiq shard” deyiladi. Katta mijozni alohida serverga chiqarish kerak bo‘ladi.' } },
    ], end: { t: 'Eng oxirgi chora', d: 'Eng oxirgi chora, chunki qaytish juda qiyin. Avval qolganini sinang: indeks, kesh, nusxa (replika), partitioning, kuchliroq server.' } },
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
