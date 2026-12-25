// Masshtablash yo‘li: bitta serverdan shardinggacha — tizim ko‘z oldida o‘sadi
const m = (id, md, x, z, c, l, e = {}) => ({ id, s: 'model', m: md, p: [x, 0, z], z: .92, c, l, lc: 'sm', la: 0, from: 2.4, k: 2.2, ...e }), w = (a, b, c = 'gray') => ({ id: a.id + '~' + b.id, s: 'link', p: [a.p[0], .5, a.p[2]], b: [b.p[0], .5, b.p[2]], z: .035, c, sh: false })
export default {
  kind: 'blocks', title: 'Masshtablash yo‘li: har qadam bitta muammo uchun', start: 5, cam: { h: 460, az: -.3, el: .66, floor: .8, pad: { x: 24, t: 24, b: 24 } },
  intro: '**Masshtablash** — ko‘proq odamga xizmat qila olish uchun tizimni kengaytirish. Hammasi birdan qurilmaydi: nimadir yetmay qolganda bitta qism qo‘shiladi. Har qo‘shilgan qism yangi muammo ham olib keladi.',
  watch: ['Har qadamda aynan nima yetmay qoldi?', 'Qaysi qadamdan keyin orqaga qaytish qiyin?'],
  steps: [
    { t: '≤ 50 so‘rov/s: bitta server', s: 'og‘riq: yo‘q', d: 'Dastur va baza bitta serverda. Arzon va oddiy. Ko‘p loyihalar umr bo‘yi shu yerda qoladi.' },
    { t: '~100: baza alohida', s: 'og‘riq: CPU va xotira talashishi', d: 'Baza alohida serverga ko‘chdi: og‘ir hisobot dasturni sekinlashtirmaydi. Evaziga har so‘rov tarmoqdan o‘tadi: +0,5 ms.' },
    { t: '~1 000: nusxalar va load balancer', s: 'og‘riq: deploy paytida uzilish', d: 'Dasturning bir nechta nusxasi va oldida **load balancer** — so‘rovlarni ular orasida taqsimlaydigan server. Bittasi o‘chsa yoki yangilansa, qolgani ishlayveradi.' },
    { t: '~5 000: kesh va CDN', s: 'og‘riq: baza bir xil savolga javob beraveradi', d: '**Kesh** — tayyor javoblarni eslab qoladigan tez ombor, **CDN** — rasm va fayllarni yaqin shahardan beradigan tarmoq. 10 ta so‘rovdan 8 tasi bazaga bormaydi. Yangi muammo: eslab qolingan javob eskirishi mumkin.' },
    { t: '~20 000: replika va navbat', s: 'og‘riq: og‘ir o‘qish va sekin ishlar', d: '**Replika** — bazaning faqat o‘qish uchun nusxasi, og‘ir hisobotlar shundan olinadi. Email va AI ishlari **navbatga** qo‘yilib, fonda bajariladi. Yangi muammo: nusxa biroz kechikadi, “hozir yozdim, ko‘rinmayapti”.' },
    { t: '100 000+: bo‘lish', s: 'og‘riq: yozuvlar bitta serverga sig‘maydi', d: '**Sharding** — ma’lumotni bir nechta bazaga bo‘lish. Endi hamma ma’lumot bitta joyda emas: jadvallarni birlashtirish qiyin, orqaga qaytish undan ham qiyin. Faqat boshqa iloj qolmaganda.', ask: { q: 'Sizda soniyasiga 40 ta so‘rov, sahifa esa 3 soniyada ochilyapti. Nima qilasiz?', o: ['Ikkinchi server qo‘shish', 'Hech qaysisi: sekin so‘rovni topish (indeks, N+1)', 'Redis'], a: 1, w: '40 ta so‘rov bitta serverga hech narsa emas. Muammo hajmda emas, kodda: masalan, indeks yo‘q yoki baza sikl ichida so‘ralyapti.' } },
  ],
  end: { t: 'Qadamni sakramang', d: 'Qadamni sakramang. Ortiqcha qurilgan tizim vaqtingizni oladi, foyda bermaydi. Eng arzon birinchi qadam — kuchliroq server olish: besh daqiqalik ish.' },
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
