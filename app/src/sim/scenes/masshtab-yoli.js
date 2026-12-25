// Masshtablash yo‘li: bitta serverdan shardinggacha — tizim ko‘z oldida o‘sadi
const m = (id, md, x, z, c, l, e = {}) => ({ id, s: 'model', m: md, p: [x, 0, z], z: .92, c, l, lc: 'sm', la: 0, from: 2.4, k: 2.2, ...e }), w = (a, b, c = 'gray') => ({ id: a.id + '~' + b.id, s: 'link', p: [a.p[0], .5, a.p[2]], b: [b.p[0], .5, b.p[2]], z: .035, c, sh: false })
export default {
  kind: 'blocks', title: 'Masshtablash yo‘li: har qadam bitta muammo uchun', start: 5, cam: { h: 460, az: -.3, el: .66, floor: .8, pad: { x: 24, t: 24, b: 24 } },
  intro: 'Tizim birdaniga “katta” qurilmaydi — **og‘riq** paydo bo‘lgan joydan o‘sadi. Har qadamda bitta narsa qo‘shiladi va bitta yangi muammo keladi.',
  watch: ['Har qadamda qaysi qism birinchi to‘lib qoldi?', 'Qaysi qadamdan keyin orqaga qaytish qiyin?'],
  steps: [
    { t: '≤ 50 so‘rov/s: bitta server', s: 'og‘riq: yo‘q', d: 'Ilova va baza bitta mashinada. Arzon, sodda, deploy — bitta buyruq. Ko‘p mahsulotlar umr bo‘yi shu yerda yashaydi.' },
    { t: '~100: baza alohida', s: 'og‘riq: CPU va xotira talashishi', d: 'Og‘ir hisobot ilovani sekinlashtirmasin. Yangi narsa: tarmoq — har so‘rovga ~0,5 ms.' },
    { t: '~1 000: nusxalar va load balancer', s: 'og‘riq: deploy paytida uzilish', d: 'API holatsiz bo‘lishi shart. Aslida bu qadam ko‘pincha yuklama uchun emas, **ishonchlilik** uchun qilinadi.' },
    { t: '~5 000: kesh va CDN', s: 'og‘riq: baza bir xil savolga javob beraveradi', d: '10 ta o‘qishdan 8 tasi bazaga bormaydi. Yangi muammo: eskirgan ma’lumot — kim va qachon tozalaydi?' },
    { t: '~20 000: replika va navbat', s: 'og‘riq: og‘ir o‘qish va sekin ishlar', d: 'Hisobotlar replikadan, xat va AI — fonda. Yangi muammo: “hozir yozdim, ko‘rinmayapti” (replikatsiya kechikishi).' },
    { t: '100 000+: bo‘lish', s: 'og‘riq: yozuvlar bitta serverga sig‘maydi', d: 'Sharding. JOIN va tranzaksiya shardlar orasida **yo‘q** yoki qimmat, qaytish juda qiyin. Boshqa hamma yo‘l tugagandagina.', ask: { q: 'Sizda 40 so‘rov/s, sahifa esa 3 soniya ochilyapti. Qaysi qadam?', o: ['Ikkinchi server qo‘shish', 'Hech qaysisi: sekin so‘rovni topish (indeks, N+1)', 'Redis'], a: 1, w: '40 so‘rov/s — bitta server uchun hech narsa. Muammo hajmda emas, kodda.' } },
  ],
  end: { t: 'Qadamni sakramang', d: '50 so‘rov/s da sharding qilgan jamoa mahsulot o‘rniga infratuzilma yozadi. Vertikal kattalashtirish (kuchliroq server) — 5 daqiqalik, eng arzon qadam.' },
  draw(i) {
    i = Math.max(0, i); const o = [], u = m('u', 'user', -5.4, 0, 'blue', 'foydalanuvchilar', { from: 0 }); o.push(u)
    if (i === 0) { const s = m('s1', 'server', -.4, 0, 'teal', 'ilova + baza', { z: 1.2 }); return [...o, s, w(u, s)] }
    const db = m('db', 'database', i >= 2 ? 3.9 : 2.2, i >= 5 ? -2.0 : 0, 'amber', i >= 5 ? 'shard 1' : i >= 4 ? 'asosiy baza' : 'baza'); o.push(db)
    if (i === 1) { const s = m('s1', 'server', -1.4, 0, 'teal', 'ilova'); return [...o, s, w(u, s), w(s, db)] }
    const lb = m('lb', 'scales', -2.9, 0, 'violet', 'load balancer'), A = [m('s1', 'server', -.2, -1.6, 'teal', 'API'), m('s2', 'server', -.2, .0, 'teal', null), m('s3', 'server', -.2, 1.6, 'teal', null)]; o.push(lb, ...A, w(u, lb), ...A.map(a => w(lb, a)), ...A.map(a => w(a, db)))
    if (i >= 3) { const c = m('cdn', 'cloud', -4.2, -2.8, 'cyan', 'CDN'), r = m('rd', 'zap', 1.8, -2.9, 'coral', 'Redis'); o.push(c, r, w(u, c, 'cyan'), w(A[0], r, 'coral')) }
    if (i >= 4) { const q = m('q', 'queue', .9, 3.2, 'violet', 'navbat'), wk = m('wk', 'cog', 3.2, 3.2, 'violet', 'worker'); o.push(q, wk, w(A[2], q, 'violet'), w(q, wk, 'violet')); if (i === 4) { const rp = m('rp', 'database', 5.6, 1.7, 'gray', 'replika'); o.push(rp, w(db, rp)) } }
    if (i >= 5) { const s2 = m('db2', 'database', 5.0, 0, 'amber', 'shard 2'), s3 = m('db3', 'database', 5.6, 2.0, 'amber', 'shard 3'); o.push(s2, s3, w(A[1], s2), w(A[2], s3)) }
    return o
  },
}
