// Arxitektura laboratoriyasi: topshiriqlar. sim-check har birini tekshiradi: boshlang‘ich dizayn o‘tmaydi, yechim o‘tadi
// ctl: [komponent, maydon, qiymatlar | min, max]; 'on' — komponentni yoqish/o‘chirish
const S = ['s', 'm', 'l', 'xl']
const N = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
const lb = { type: 'lb', managed: true, label: 'Load balancer' }
const api = (replicas, size = 's', x) => ({ type: 'service', label: 'API', replicas, size, ...x })
const db = (size, x) => ({ type: 'db', label: 'PostgreSQL', size, replicas: 0, ...x })

// yoqilgan komponentlar bilan haqiqiy dizayn
export function effective(d, on) {
  const off = new Set(Object.keys(d.components).filter(n => on && on[n] === false)), routes = {}
  for (const [n, r] of Object.entries(d.routes)) {
    let v = r
    if (r.when) for (const [k, alt] of Object.entries(r.when)) if (!off.has(k)) v = { ...r, ...alt }
    const { when, ...x } = v
    void when
    routes[n] = { ...x, path: x.path.filter(p => !off.has(p)) }
  }
  const used = new Set(Object.values(routes).flatMap(r => r.path))
  return { components: Object.fromEntries(Object.entries(d.components).filter(([n]) => used.has(n))), routes }
}
export function patched(d, set) {
  const c = JSON.parse(JSON.stringify(d))
  for (const [k, v] of Object.entries(set || {})) { const [n, f] = k.split('.'); if (f !== 'on') c.components[n][f] = v }
  return c
}
export const startOf = m => Object.fromEntries(m.ctl.map(([n, f]) => [n + '.' + f, f === 'on' ? (m.on || {})[n] !== false : m.design.components[n][f] ?? ({ replicas: 1, zones: 1, timeout: 0, pool: 10 }[f] ?? false)]))
export const designOf = (m, st) => effective(patched(m.design, st), { ...(m.on || {}), ...Object.fromEntries(Object.entries(st).filter(([k]) => k.endsWith('.on')).map(([k, v]) => [k.slice(0, -3), v])) })
export function check(m, r) {
  const g = m.goals, o = []
  if (g.p95) o.push({ t: `p95 ${g.p95} ms dan kam`, v: r.p95 === null ? '—' : Math.round(r.p95) + ' ms', ok: r.p95 !== null && r.p95 < g.p95 })
  if (g.errors !== undefined) o.push({ t: `xato ${String(g.errors * 100).replace('.', ',')} % dan kam`, v: (r.errors * 100).toFixed(r.errors < 0.1 ? 2 : 0).replace('.', ',') + ' %', ok: r.errors < g.errors })
  if (g.route) for (const [n, x] of Object.entries(g.route)) o.push({ t: x.t, v: (r.routes[n].errors * 100).toFixed(1).replace('.', ',') + ' %', ok: r.routes[n].errors < x.errors })
  if (g.tail) { const T = r.series.slice(-20).map(x => x.routes[g.tail.route].p95), v = Math.max(...T); o.push({ t: g.tail.t, v: (v / 1000).toFixed(1).replace('.', ',') + ' s', ok: v < g.tail.p95 }) }
  if (g.lag !== undefined) o.push({ t: 'navbat o‘smasin', v: Math.round(Math.max(0, ...Object.values(r.lag))) + ' s', ok: Math.max(0, ...Object.values(r.lag)) <= g.lag })
  if (g.cost) o.push({ t: `oyiga $${g.cost} gacha`, v: '$' + r.cost, ok: r.cost <= g.cost })
  if (g.spof) o.push({ t: 'yagona nuqta (SPOF) yo‘q', v: r.spof.length ? r.spof.join(', ') : 'yo‘q', ok: !r.spof.length })
  return o
}

const rw = (w = 0.1, path = ['lb', 'api', 'db']) => ({ read: { path, share: 1 - w }, write: { path: path.filter(p => p !== 'cdn'), share: w } })
export const MISSIONS = [
  {
    id: 'osish', best: 110, t: 'Bitta server yetmay qoldi',
    d: 'Ilova mashhur bo‘ldi: cho‘qqida soniyasiga **400** so‘rov. Hozir bitta kichik API bor. Kechikish 200 ms dan oshmasin, byudjet — oyiga **$180**.',
    design: { components: { lb, api: api(1), db: db('m') }, routes: rw() },
    ctl: [['api', 'replicas', N(1, 10)], ['api', 'size', S], ['db', 'size', S]],
    sc: { rps: 400, seconds: 60 }, goals: { p95: 200, errors: 0.01, cost: 180 }, sol: { 'api.replicas': 5 },
    hint: 'API — tor joy: bitta `s` nusxa ~125 so‘rovga yetadi. 400 so‘rovga yuklama 70 % atrofida bo‘ladigan nusxa soni kerak.',
    done: 'Gorizontal masshtablash: bir xil nusxalar, oldida load balancer. Shart bitta — API **holatsiz** bo‘lsin: sessiya va fayllar uning diskida turmasin. Bitta `l` server ham shu yukni ko‘tarardi, narxi ham deyarli bir xil — lekin u yiqilsa, hammasi to‘xtaydi. Keyingi topshiriq aynan shu haqda.',
  },
  {
    id: 'yiqilish', best: 110, t: 'Bitta nusxa yiqildi',
    d: 'Uchta API nusxasi 78 % yuklangan — “hammasi joyida”. 20-soniyada bittasi yiqiladi. Foydalanuvchi sezmasin.',
    design: { components: { lb, api: api(3), db: db('s') }, routes: rw() },
    ctl: [['api', 'replicas', N(1, 8)], ['api', 'size', S]],
    sc: { rps: 290, seconds: 80, events: [{ at: 20, kill: 'api' }] }, goals: { p95: 250, errors: 0.01, cost: 150 }, sol: { 'api.replicas': 5 },
    hint: '3 tadan 1 tasi ketsa, qolgan ikkitasiga 145 tadan so‘rov tushadi — 125 lik chegaradan yuqori. Bitta nusxa **yo‘q** deb hisoblang.',
    done: 'N + 1 qoidasi: bitta nusxasiz ham yuklama 80 % dan oshmasin. Uchta katta serverdan ko‘ra beshta kichigi yaxshi: bittasi ketsa 33 % emas, 20 % quvvat yo‘qoladi.',
  },
  {
    id: 'baza', best: 275, t: 'Tor joy bazaga ko‘chdi',
    d: 'API ko‘paydi, endi **1 500** so‘rov/s da baza to‘yindi. So‘rovlarning 95 % i o‘qish. Uch yo‘ldan birini tanlang: kattaroq baza, o‘qish replikasi yoki kesh. Byudjet — **$320**.',
    design: { components: { lb, api: api(5, 'm'), cache: { type: 'cache', label: 'Redis', hit: 0.85, size: 's', replicas: 1 }, db: db('s') }, routes: rw(0.05, ['lb', 'api', 'cache', 'db']) }, on: { cache: false },
    ctl: [['cache', 'on'], ['db', 'size', ['s', 'm', 'l', 'xl']], ['db', 'replicas', N(0, 4)], ['api', 'replicas', N(3, 10)]],
    sc: { rps: 1500, seconds: 60 }, goals: { p95: 200, errors: 0.01, cost: 320 }, sol: { 'cache.on': true, 'api.replicas': 8 },
    hint: 'Avval kim qizil ekanini ko‘ring: ikkalasi ham. API uchun nusxa, baza uchun — kesh: 85 % o‘qish bazagacha bormaydi.',
    done: 'Kesh bazadan 5 baravar arzon chiqdi, chunki yuklama asosan bir xil narsani o‘qiydi. Yozish ko‘p yoki har kim o‘z ma’lumotini o‘qisa, kesh yordam bermaydi — u yerda replika yoki kattaroq baza.',
  },
  {
    id: 'kesh', best: 260, t: 'Kesh o‘chib qoldi',
    d: 'Kesh qo‘shilgach bazani kichraytirdingiz. 25-soniyada Redis yiqiladi va **hamma** so‘rov bazaga bostirib keladi. Tizim yiqilmasin. Byudjet — **$330**.',
    design: { components: { lb, api: api(6, 'm'), cache: { type: 'cache', label: 'Redis', hit: 0.9, size: 's', replicas: 1 }, db: db('s') }, routes: rw(0.05, ['lb', 'api', 'cache', 'db']) },
    ctl: [['cache', 'replicas', N(1, 3)], ['db', 'size', ['s', 'm', 'l', 'xl']], ['db', 'replicas', N(0, 4)]],
    sc: { rps: 1100, seconds: 90, events: [{ at: 25, kill: 'cache' }] }, goals: { p95: 300, errors: 0.01, cost: 330 }, sol: { 'cache.replicas': 2 },
    hint: 'Ikki yo‘l bor: kesh yiqilmasin (ikkinchi nusxa) yoki baza keshsiz ham ko‘tarsin. Narxini solishtiring.',
    done: 'Kesh “tezlashtirgich” bo‘lib qo‘shiladi va jimgina **majburiy** qismga aylanadi. Buni oldindan biling: yo keshni takrorlang, yo bazani zaxira bilan ushlang, yo kesh yo‘qligida so‘rovlarni cheklang. Haqiqatda ikkinchi nusxa ishni bir necha soniyada oladi — Sentinel yoki boshqariladigan xizmat buni o‘zi bajaradi.',
  },
  {
    id: 'reklama', best: 165, t: 'Televizordagi reklama: ×6',
    d: 'Odatda 150 so‘rov/s. 30-soniyada reklama chiqadi — bir zumda **6 baravar**. Avtomasshtab yoqilgan, lekin yangi nusxa **40 soniyada** tayyor bo‘ladi. Xato 2 % dan oshmasin, byudjet — **$200**.',
    design: { components: { cdn: { type: 'cdn', label: 'CDN', hit: 0.7 }, lb, api: api(2, 's', { autoscale: { max: 12, target: 0.6, delay: 40 } }), db: db('m') }, routes: rw(0.05, ['cdn', 'lb', 'api', 'db']) }, on: { cdn: false },
    ctl: [['cdn', 'on'], ['api', 'replicas', N(2, 12)]],
    sc: { rps: 150, seconds: 120, events: [{ at: 30, spike: 6, for: 80 }] }, goals: { p95: 1500, errors: 0.02, cost: 200 }, sol: { 'cdn.on': true, 'api.replicas': 4 },
    hint: 'Avtomasshtab 40 soniya kechikadi — bu vaqtda xatolar yig‘iladi. Sahifalarning ko‘pi hamma uchun bir xil: ularni serverga umuman yetkazmang.',
    done: 'Avtomasshtab **sekin** o‘sishga javob beradi, zarbaga emas. Zarbaga qarshi: CDN, oldindan isitilgan nusxalar, navbat. Reklama vaqti ma’lum bo‘lsa — bir soat oldin qo‘lda ko‘paytirib qo‘yish eng arzon yechim.',
  },
  {
    id: 'hisobot', best: 155, t: 'Og‘ir hisobot hammani to‘xtatdi',
    d: 'So‘rovlarning 6 % i — PDF hisobot, har biri **500 ms** protsessor vaqti oladi. Shu tufayli oddiy sahifalar ham qotyapti. Oddiy so‘rovlar tez bo‘lsin, hisobotlar navbati esa o‘sib ketmasin. Byudjet — **$220**.',
    design: {
      components: { lb, api: api(3), queue: { type: 'queue', label: 'Navbat' }, worker: { type: 'worker', label: 'Worker', replicas: 1, size: 's', ms: 500 }, db: db('s') },
      routes: { read: { path: ['lb', 'api', 'db'], share: 0.94 }, report: { path: ['lb', 'api', 'db'], share: 0.06, write: true, ms: { api: 500, db: 10 }, when: { queue: { path: ['lb', 'api', 'queue', 'worker', 'db'], ms: { api: 4, worker: 500, db: 10 } } } } },
    }, on: { queue: false, worker: true },
    ctl: [['queue', 'on'], ['worker', 'replicas', N(1, 8)], ['api', 'replicas', N(1, 10)]],
    sc: { rps: 120, seconds: 90 }, goals: { p95: 200, errors: 0.01, lag: 5, cost: 220 }, sol: { 'queue.on': true, 'worker.replicas': 5 },
    hint: '120 × 6 % = 7,2 hisobot/s, har biri 0,5 s: kamida 3,6 ta to‘liq yadro kerak. Ularni API’dan ajrating.',
    done: 'API “qabul qildim” deb darhol javob berdi, ish esa fonda. Endi oddiy sahifalar hisobotga bog‘liq emas, worker’larni alohida ko‘paytirasiz.',
  },
  {
    id: 'yozuv', best: 155, t: 'Datchiklar: hamma yozadi',
    d: 'Soniyasiga **1 000** ta o‘lchov keladi, 95 % i — yozish. Baza to‘ygan. Replika qo‘shib ko‘ring, kattalashtirib ko‘ring — byudjet **$240** ga sig‘adigan yo‘lni toping.',
    design: {
      components: { lb, api: api(5), queue: { type: 'queue', label: 'Navbat' }, worker: { type: 'worker', label: 'Worker (to‘plam)', replicas: 2, size: 's', ms: 1 }, db: db('m') },
      routes: { read: { path: ['lb', 'api', 'db'], share: 0.05 }, ingest: { path: ['lb', 'api', 'db'], share: 0.95, write: true, ms: { api: 3, db: 5 }, when: { queue: { path: ['lb', 'api', 'queue', 'worker', 'db'], ms: { api: 3, worker: 1, db: 0.6 } } } } },
    }, on: { queue: false },
    ctl: [['queue', 'on'], ['db', 'size', ['s', 'm', 'l', 'xl']], ['db', 'replicas', N(0, 3)], ['worker', 'replicas', N(1, 4)]],
    sc: { rps: 1000, seconds: 60 }, goals: { p95: 200, errors: 0.01, lag: 5, cost: 240 }, sol: { 'queue.on': true },
    hint: 'O‘qish replikasi yozishni **takrorlaydi**, bo‘lishmaydi. Har o‘lchovni alohida `INSERT` qilish o‘rniga yuzlabini bittada yozsa-chi?',
    done: 'Navbat zarbani yutadi, worker esa 500 ta qatorni bitta `INSERT` bilan yozadi: qator boshiga 5 ms emas, 0,6 ms. Yozish ko‘p bo‘lsa, tartib shunday: to‘plab yozish → kattaroq baza → bo‘limlash (partition) → faqat keyin sharding.',
  },
  {
    id: 'ulanish', best: 545, t: 'Baza bo‘sh, lekin “too many connections”',
    d: 'Bayramga tayyorgarlik: API **30** nusxaga ko‘paytirildi. Hech qaysi protsessor to‘lmagan, xatolar esa boshlandi: har nusxa bazaga 10 tadan ulanish ochadi, PostgreSQL esa 200 ta ushlay oladi. Byudjet — **$580**.',
    design: { components: { lb, api: api(30), db: db('m', { pooler: false }) }, routes: rw() },
    ctl: [['db', 'pooler'], ['api', 'pool', [2, 5, 10, 20]], ['db', 'size', ['s', 'm', 'l', 'xl']]],
    sc: { rps: 500, seconds: 50 }, goals: { p95: 200, errors: 0.005, cost: 580 }, sol: { 'db.pooler': true },
    hint: '30 × 10 = 300 ulanish. Yo har nusxadagi havzani (pool) kichraytiring, yo o‘rtaga PgBouncer qo‘ying.',
    done: 'Har ulanish — PostgreSQL’da alohida jarayon va ~10 MB xotira. **PgBouncer** yuzlab ulanishni o‘ntalab haqiqiysiga jamlaydi. Avtomasshtab yoqilgan bo‘lsa, bu tuzoq aynan cho‘qqida chiqadi: nusxa ko‘payadi → ulanish ko‘payadi → baza rad etadi.',
  },
  {
    id: 'ai', best: 95, t: 'AI xizmati javob bermayapti',
    d: 'So‘rovlarning 8 % i AI javobini kutadi. 20-soniyada AI provayder **jim qoladi**: xato ham, javob ham yo‘q. Ochiq so‘rovlar yig‘iladi va AI’ga aloqasi yo‘q sahifalar ham yiqila boshlaydi. Faqat AI qismi zarar ko‘rsin.',
    design: { components: { lb, api: api(4, 's', { inflight: 100 }), db: db('s'), llm: { type: 'external', label: 'AI provayder', latency: 2200 } }, routes: { read: { path: ['lb', 'api', 'db'], share: 0.92 }, ask: { path: ['lb', 'api', 'db', 'llm'], share: 0.08 } } },
    ctl: [['llm', 'timeout', [0, 60000, 10000, 5000]], ['llm', 'breaker'], ['llm', 'fallback'], ['api', 'replicas', N(2, 8)]],
    sc: { rps: 350, seconds: 90, events: [{ at: 20, kill: 'llm' }] }, goals: { errors: 0.01, route: { read: { t: 'oddiy sahifalarda xato 1 % dan kam', errors: 0.01 } }, tail: { route: 'ask', p95: 2500, t: 'oxirida AI sahifasi ham 2,5 s dan tez' }, cost: 160 }, sol: { 'llm.timeout': 10000, 'llm.breaker': true, 'llm.fallback': true },
    hint: '28 ta so‘rov/s × 30 s kutish = 840 ta ochiq so‘rov, to‘rt nusxaning sig‘imi esa 400. Kutishni qisqartiring (timeout), keraksiz urinishni to‘xtating (breaker), o‘rniga biror narsa qaytaring (fallback).',
    done: 'Uch qatlam: **timeout** — kutish chegarasi, **circuit breaker** — ishlamayotgan xizmatga umuman bormaslik, **fallback** — “Hozir xulosa yo‘q, matnni ko‘ring”. Foydalanuvchi AI’siz ham ishini qiladi.',
  },
  {
    id: 'zona', best: 185, t: 'Data-markaz zonasi o‘chdi',
    d: '25-soniyada butun bir zona elektrsiz qoladi: undagi hamma nusxa va baza yo‘qoladi. Tizim o‘zi tiklansin: xato 12 % dan kam (bazaning almashishi ~25 s oladi), yagona nuqta qolmasin. Byudjet — **$240**.',
    design: { components: { lb, api: api(4, 's', { zones: 1 }), cache: { type: 'cache', label: 'Redis', hit: 0.8, size: 's', replicas: 1, zones: 1 }, db: db('s') }, routes: rw(0.08, ['lb', 'api', 'cache', 'db']) },
    ctl: [['api', 'zones', [1, 2, 3]], ['api', 'replicas', N(2, 9)], ['cache', 'replicas', N(1, 3)], ['cache', 'zones', [1, 2]], ['db', 'standby']],
    sc: { rps: 260, seconds: 120, events: [{ at: 25, zone: 'a' }] }, goals: { p95: 300, errors: 0.12, spof: true, cost: 240 }, sol: { 'api.zones': 3, 'api.replicas': 6, 'cache.replicas': 2, 'cache.zones': 2, 'db.standby': true },
    hint: 'Nusxalar soni yetarli emas — ular **turli zonalarda** bo‘lsin. Uch zonaga taqsimlansa, bittasi ketganda 1/3 yo‘qoladi.',
    done: 'Takrorlash faqat turli “taqdirli” joylarda foydali: bitta zona, bitta rack, bitta deploy — bitta taqdir. Baza uchun sinxron zaxira nusxa (standby) boshqa zonada turadi.',
  },
]
export const FREE = {
  id: 'erkin', t: 'Erkin sinov',
  d: 'Hamma sozlama ochiq. Yuklamani oshiring, komponentlarni bosib o‘chiring, zonani uzing — qaysi qism birinchi taslim bo‘lishini toping.',
  design: {
    components: { cdn: { type: 'cdn', label: 'CDN', hit: 0.6 }, lb, api: api(3, 's', { zones: 2, inflight: 300 }), cache: { type: 'cache', label: 'Redis', hit: 0.85, size: 's', replicas: 1 }, db: db('m'), queue: { type: 'queue', label: 'Navbat' }, worker: { type: 'worker', label: 'Worker', replicas: 4, ms: 300 }, llm: { type: 'external', label: 'AI provayder', latency: 1800 } },
    routes: { read: { path: ['cdn', 'lb', 'api', 'cache', 'db'], share: 0.84 }, write: { path: ['lb', 'api', 'cache', 'db'], share: 0.1 }, report: { path: ['lb', 'api', 'db'], share: 0.03, write: true, ms: { api: 300 }, when: { queue: { path: ['lb', 'api', 'queue', 'worker', 'db'], ms: { api: 4, worker: 300 } } } }, ask: { path: ['lb', 'api', 'db', 'llm'], share: 0.03 } },
  }, on: { cdn: false, cache: true, queue: true },
  ctl: [['cdn', 'on'], ['cache', 'on'], ['queue', 'on'], ['api', 'replicas', N(1, 16)], ['api', 'size', S], ['api', 'zones', [1, 2, 3]], ['cache', 'replicas', N(1, 3)], ['db', 'size', ['s', 'm', 'l', 'xl', 'xxl']], ['db', 'replicas', N(0, 5)], ['db', 'standby'], ['worker', 'replicas', N(1, 12)], ['llm', 'timeout', [0, 30000, 10000, 5000]], ['llm', 'breaker'], ['llm', 'fallback']],
  sc: { rps: 300, seconds: 100000 }, goals: {},
}
