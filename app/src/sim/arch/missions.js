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
  if (g.p95) o.push({ t: `javob vaqti (p95) ${g.p95} ms dan kam`, v: r.p95 === null ? '—' : Math.round(r.p95) + ' ms', ok: r.p95 !== null && r.p95 < g.p95 })
  if (g.errors !== undefined) o.push({ t: `xato ${String(g.errors * 100).replace('.', ',')} % dan kam`, v: (r.errors * 100).toFixed(r.errors < 0.1 ? 2 : 0).replace('.', ',') + ' %', ok: r.errors < g.errors })
  if (g.route) for (const [n, x] of Object.entries(g.route)) o.push({ t: x.t, v: (r.routes[n].errors * 100).toFixed(1).replace('.', ',') + ' %', ok: r.routes[n].errors < x.errors })
  if (g.tail) { const T = r.series.slice(-20).map(x => x.routes[g.tail.route].p95), v = Math.max(...T); o.push({ t: g.tail.t, v: (v / 1000).toFixed(1).replace('.', ',') + ' s', ok: v < g.tail.p95 }) }
  if (g.lag !== undefined) o.push({ t: 'navbat yig‘ilib qolmasin', v: Math.round(Math.max(0, ...Object.values(r.lag))) + ' s', ok: Math.max(0, ...Object.values(r.lag)) <= g.lag })
  if (g.cost) o.push({ t: `oyiga $${g.cost} gacha`, v: '$' + r.cost, ok: r.cost <= g.cost })
  if (g.spof) o.push({ t: 'o‘chsa hammasi to‘xtaydigan qism (SPOF) yo‘q', v: r.spof.length ? r.spof.join(', ') : 'yo‘q', ok: !r.spof.length })
  return o
}

const rw = (w = 0.1, path = ['lb', 'api', 'db']) => ({ read: { path, share: 1 - w }, write: { path: path.filter(p => p !== 'cdn'), share: w } })
export const MISSIONS = [
  {
    id: 'osish', best: 110, t: 'Bitta server yetmay qoldi',
    d: 'Saytingizga odam ko‘paydi: eng band paytda soniyasiga **400** so‘rov. Hozir bitta kichik server bor va ulgurmayapti. Javob 0,2 soniyadan oshmasin, pul — oyiga **$180** gacha.',
    design: { components: { lb, api: api(1), db: db('m') }, routes: rw() },
    ctl: [['api', 'replicas', N(1, 10)], ['api', 'size', S], ['db', 'size', S]],
    sc: { rps: 400, seconds: 60 }, goals: { p95: 200, errors: 0.01, cost: 180 }, sol: { 'api.replicas': 5 },
    hint: 'To‘lib qolgani — API serveri: bitta kichik (`s`) server soniyasiga ~125 so‘rovga ulguradi. 400 so‘rovga nechta kerak? Biroz zaxira ham qoldiring.',
    done: 'Bir nechta bir xil server va oldida so‘rovlarni taqsimlovchi (load balancer). Shart: server o‘zida hech narsa **saqlamasin** — kim kirgani va fayllar umumiy joyda tursin. Bitta katta server ham ulgurardi, lekin u o‘chsa, hammasi to‘xtaydi. Keyingi topshiriq shu haqda.',
  },
  {
    id: 'yiqilish', best: 110, t: 'Bitta server o‘chdi',
    d: 'Uchta server 78 % band, go‘yo hammasi joyida. 20-soniyada bittasi o‘chib qoladi. Foydalanuvchi buni sezmasin.',
    design: { components: { lb, api: api(3), db: db('s') }, routes: rw() },
    ctl: [['api', 'replicas', N(1, 8)], ['api', 'size', S]],
    sc: { rps: 290, seconds: 80, events: [{ at: 20, kill: 'api' }] }, goals: { p95: 250, errors: 0.01, cost: 150 }, sol: { 'api.replicas': 5 },
    hint: 'Bittasi o‘chsa, qolgan ikkitasiga 145 tadan so‘rov tushadi, ular esa 125 tasiga ulguradi. Bittasi **yo‘q** deb hisoblang.',
    done: '**N + 1 qoidasi**: kerakligidan bitta ko‘p qo‘ying, bittasi o‘chsa ham qolgani ulgursin. Uchta katta serverdan beshta kichigi yaxshi: bittasi o‘chsa, kuchning 33 % emas, 20 % i yo‘qoladi.',
  },
  {
    id: 'baza', best: 275, t: 'Endi baza ulgurmayapti',
    d: 'Serverlar ko‘paydi, soniyasiga **1 500** so‘rov keladi va endi baza ulgurmayapti. So‘rovlarning 95 % i — o‘qish. Uch yo‘l bor: kattaroq baza, o‘qish uchun nusxa yoki kesh (tayyor javoblar ombori). Pul — **$320** gacha.',
    design: { components: { lb, api: api(5, 'm'), cache: { type: 'cache', label: 'Redis', hit: 0.85, size: 's', replicas: 1 }, db: db('s') }, routes: rw(0.05, ['lb', 'api', 'cache', 'db']) }, on: { cache: false },
    ctl: [['cache', 'on'], ['db', 'size', ['s', 'm', 'l', 'xl']], ['db', 'replicas', N(0, 4)], ['api', 'replicas', N(3, 10)]],
    sc: { rps: 1500, seconds: 60 }, goals: { p95: 200, errors: 0.01, cost: 320 }, sol: { 'cache.on': true, 'api.replicas': 8 },
    hint: 'Rasmda ikkalasi ham qizil. API uchun server qo‘shing, baza uchun keshni yoqing: o‘qishlarning 85 % i bazagacha bormaydi.',
    done: 'Kesh bazani kattalashtirishdan 5 barobar arzon chiqdi, chunki hamma asosan bir xil narsani o‘qiydi. Yozish ko‘p bo‘lsa yoki har kim faqat o‘zinikini o‘qisa, kesh yordam bermaydi: unda nusxa yoki kattaroq baza kerak.',
  },
  {
    id: 'kesh', best: 260, t: 'Kesh o‘chib qoldi',
    d: 'Kesh qo‘shilgach, bazani kichraytirdingiz. 25-soniyada kesh (Redis) o‘chadi va **hamma** so‘rov birdan bazaga tushadi. Sayt to‘xtab qolmasin. Pul — **$330** gacha.',
    design: { components: { lb, api: api(6, 'm'), cache: { type: 'cache', label: 'Redis', hit: 0.9, size: 's', replicas: 1 }, db: db('s') }, routes: rw(0.05, ['lb', 'api', 'cache', 'db']) },
    ctl: [['cache', 'replicas', N(1, 3)], ['db', 'size', ['s', 'm', 'l', 'xl']], ['db', 'replicas', N(0, 4)]],
    sc: { rps: 1100, seconds: 90, events: [{ at: 25, kill: 'cache' }] }, goals: { p95: 300, errors: 0.01, cost: 330 }, sol: { 'cache.replicas': 2 },
    hint: 'Ikki yo‘l bor: keshning ikkinchi nusxasini qo‘yish yoki bazani keshsiz ham ulguradigan qilish. Narxini solishtiring.',
    done: 'Kesh avval faqat tezlashtirish uchun qo‘shiladi, keyin esa usiz ishlab bo‘lmay qoladi. Shuning uchun yo uning ikkinchi nusxasini qo‘ying, yo bazani kuchliroq oling, yo kesh o‘chganda so‘rovlarni cheklang. Haqiqiy hayotda ikkinchi nusxa bir necha soniyada o‘zi ishga tushadi.',
  },
  {
    id: 'reklama', best: 165, t: 'Televizorda reklama chiqdi',
    d: 'Odatda soniyasiga 150 so‘rov. 30-soniyada reklama chiqadi va odam bir zumda **6 barobar** ko‘payadi. Serverlar o‘zi ko‘payadi, lekin yangisi **40 soniyada** tayyor bo‘ladi. Xato 2 % dan oshmasin, pul — **$200** gacha.',
    design: { components: { cdn: { type: 'cdn', label: 'CDN', hit: 0.7 }, lb, api: api(2, 's', { autoscale: { max: 12, target: 0.6, delay: 40 } }), db: db('m') }, routes: rw(0.05, ['cdn', 'lb', 'api', 'db']) }, on: { cdn: false },
    ctl: [['cdn', 'on'], ['api', 'replicas', N(2, 12)]],
    sc: { rps: 150, seconds: 120, events: [{ at: 30, spike: 6, for: 80 }] }, goals: { p95: 1500, errors: 0.02, cost: 200 }, sol: { 'cdn.on': true, 'api.replicas': 4 },
    hint: 'Yangi server 40 soniya kechikadi, shu orada xatolar yig‘iladi. Sahifalarning ko‘pi hammaga bir xil: ularni CDN bersin, serverga umuman bormasin.',
    done: 'Serverlarning o‘zi ko‘payishi **sekin** o‘sishga yordam beradi, birdan kelgan to‘lqinga emas. To‘lqinga qarshi: CDN, oldindan yoqib qo‘yilgan serverlar, navbat. Reklama vaqti ma’lum bo‘lsa, bir soat oldin qo‘lda ko‘paytirish eng arzoni.',
  },
  {
    id: 'hisobot', best: 155, t: 'Bitta og‘ir ish hammani sekinlashtirdi',
    d: 'So‘rovlarning 6 % i — PDF hisobot, har biri serverni **yarim soniya** band qiladi. Shu sababli oddiy sahifalar ham qotyapti. Oddiy sahifalar tez ochilsin, hisobotlar ham yig‘ilib qolmasin. Pul — **$220** gacha.',
    design: {
      components: { lb, api: api(3), queue: { type: 'queue', label: 'Navbat' }, worker: { type: 'worker', label: 'Worker', replicas: 1, size: 's', ms: 500 }, db: db('s') },
      routes: { read: { path: ['lb', 'api', 'db'], share: 0.94 }, report: { path: ['lb', 'api', 'db'], share: 0.06, write: true, ms: { api: 500, db: 10 }, when: { queue: { path: ['lb', 'api', 'queue', 'worker', 'db'], ms: { api: 4, worker: 500, db: 10 } } } } },
    }, on: { queue: false, worker: true },
    ctl: [['queue', 'on'], ['worker', 'replicas', N(1, 8)], ['api', 'replicas', N(1, 10)]],
    sc: { rps: 120, seconds: 90 }, goals: { p95: 200, errors: 0.01, lag: 5, cost: 220 }, sol: { 'queue.on': true, 'worker.replicas': 5 },
    hint: 'Soniyasiga 7 ta hisobot, har biriga yarim soniya: kamida 4 ta alohida fon dasturi kerak. Navbatni yoqing va ularni API’dan ajrating.',
    done: 'Server “qabul qildim” deb darhol javob beradi, hisobot esa fonda tayyorlanadi. Endi oddiy sahifalar hisobotga bog‘liq emas, fon dasturlarini alohida ko‘paytirsa bo‘ladi.',
  },
  {
    id: 'yozuv', best: 155, t: 'Datchiklar: hammasi yozadi',
    d: 'Datchiklardan soniyasiga **1 000** ta o‘lchov keladi, deyarli hammasi bazaga yozish. Baza ulgurmayapti. O‘qish uchun nusxa qo‘shib ko‘ring, bazani kattalashtirib ko‘ring, keyin **$240** ga sig‘adigan yo‘lni toping.',
    design: {
      components: { lb, api: api(5), queue: { type: 'queue', label: 'Navbat' }, worker: { type: 'worker', label: 'Worker (to‘plam)', replicas: 2, size: 's', ms: 1 }, db: db('m') },
      routes: { read: { path: ['lb', 'api', 'db'], share: 0.05 }, ingest: { path: ['lb', 'api', 'db'], share: 0.95, write: true, ms: { api: 3, db: 5 }, when: { queue: { path: ['lb', 'api', 'queue', 'worker', 'db'], ms: { api: 3, worker: 1, db: 0.6 } } } } },
    }, on: { queue: false },
    ctl: [['queue', 'on'], ['db', 'size', ['s', 'm', 'l', 'xl']], ['db', 'replicas', N(0, 3)], ['worker', 'replicas', N(1, 4)]],
    sc: { rps: 1000, seconds: 60 }, goals: { p95: 200, errors: 0.01, lag: 5, cost: 240 }, sol: { 'queue.on': true },
    hint: 'O‘qish uchun nusxa yozishda yordam bermaydi: har yozuv unga **ham** yoziladi. Har o‘lchovni alohida yozish o‘rniga yuzlabini birdan yozsa-chi? Navbatni yoqing.',
    done: 'O‘lchovlar navbatda yig‘iladi, fon dasturi esa 500 tasini bitta buyruq bilan yozadi: bittasiga 5 ms emas, 0,6 ms ketadi. Yozish ko‘p bo‘lsa, shu tartibda sinang: to‘plab yozish → kattaroq baza → jadvalni bo‘laklash → eng oxirida bir nechta serverga bo‘lish (sharding).',
  },
  {
    id: 'ulanish', best: 545, t: 'Baza bo‘sh, lekin “too many connections”',
    d: 'Bayramga tayyorgarlik: serverlar **30** taga ko‘paytirildi. Hech biri to‘lmagan, lekin xatolar boshlandi. Sababi: har server bazaga 10 tadan ulanadi, PostgreSQL esa ko‘pi bilan 200 ta ulanishni qabul qiladi. Pul — **$580** gacha.',
    design: { components: { lb, api: api(30), db: db('m', { pooler: false }) }, routes: rw() },
    ctl: [['db', 'pooler'], ['api', 'pool', [2, 5, 10, 20]], ['db', 'size', ['s', 'm', 'l', 'xl']]],
    sc: { rps: 500, seconds: 50 }, goals: { p95: 200, errors: 0.005, cost: 580 }, sol: { 'db.pooler': true },
    hint: '30 × 10 = 300 ta ulanish, chegara esa 200. Yo har serverning ulanishlarini kamaytiring, yo o‘rtaga PgBouncer qo‘ying.',
    done: 'Har ulanish PostgreSQL’dan ~10 MB xotira oladi. **PgBouncer** o‘rtada turib, yuzlab ulanishni o‘ntalab haqiqiysiga sig‘diradi. Serverlar o‘zi ko‘payadigan bo‘lsa, bu muammo aynan eng band paytda chiqadi: server ko‘payadi → ulanish ko‘payadi → baza rad etadi.',
  },
  {
    id: 'ai', best: 95, t: 'AI xizmati javob bermayapti',
    d: 'So‘rovlarning 8 % i AI javobini kutadi. 20-soniyada AI xizmati **jim qoladi**: javob ham, xato ham yo‘q. Kutayotgan so‘rovlar yig‘iladi va AI’ga aloqasi yo‘q sahifalar ham ishlamay qoladi. Shunday qilingki, faqat AI qismi zarar ko‘rsin.',
    design: { components: { lb, api: api(4, 's', { inflight: 100 }), db: db('s'), llm: { type: 'external', label: 'AI provayder', latency: 2200 } }, routes: { read: { path: ['lb', 'api', 'db'], share: 0.92 }, ask: { path: ['lb', 'api', 'db', 'llm'], share: 0.08 } } },
    ctl: [['llm', 'timeout', [0, 60000, 10000, 5000]], ['llm', 'breaker'], ['llm', 'fallback'], ['api', 'replicas', N(2, 8)]],
    sc: { rps: 350, seconds: 90, events: [{ at: 20, kill: 'llm' }] }, goals: { errors: 0.01, route: { read: { t: 'oddiy sahifalarda xato 1 % dan kam', errors: 0.01 } }, tail: { route: 'ask', p95: 2500, t: 'oxirida AI sahifasi ham 2,5 s dan tez' }, cost: 160 }, sol: { 'llm.timeout': 10000, 'llm.breaker': true, 'llm.fallback': true },
    hint: 'Soniyasiga 28 ta so‘rov, har biri 30 soniya kutadi: 840 ta yig‘iladi, joy esa 400 taga. Kutishni qisqartiring (timeout), o‘chgan xizmatga so‘rov yubormang (breaker), o‘rniga boshqa narsa ko‘rsating (fallback).',
    done: 'Uch himoya: **timeout** — ko‘pi bilan shuncha kutamiz, **circuit breaker** — o‘chgan xizmatga umuman murojaat qilmaymiz, **fallback** — o‘rniga “Hozir xulosa yo‘q, matnni o‘qing” deymiz. Foydalanuvchi AI’siz ham ishini qiladi.',
  },
  {
    id: 'zona', best: 185, t: 'Butun data-markaz o‘chdi',
    d: '25-soniyada bitta data-markazda (**zonada**) chiroq o‘chadi: undagi hamma server va baza ishlamaydi. Tizim o‘zi tiklansin: xato 12 % dan kam bo‘lsin (zaxira bazaga o‘tish ~25 soniya oladi) va o‘chsa hammasini to‘xtatadigan bitta ham qism qolmasin. Pul — **$240** gacha.',
    design: { components: { lb, api: api(4, 's', { zones: 1 }), cache: { type: 'cache', label: 'Redis', hit: 0.8, size: 's', replicas: 1, zones: 1 }, db: db('s') }, routes: rw(0.08, ['lb', 'api', 'cache', 'db']) },
    ctl: [['api', 'zones', [1, 2, 3]], ['api', 'replicas', N(2, 9)], ['cache', 'replicas', N(1, 3)], ['cache', 'zones', [1, 2]], ['db', 'standby']],
    sc: { rps: 260, seconds: 120, events: [{ at: 25, zone: 'a' }] }, goals: { p95: 300, errors: 0.12, spof: true, cost: 240 }, sol: { 'api.zones': 3, 'api.replicas': 6, 'cache.replicas': 2, 'cache.zones': 2, 'db.standby': true },
    hint: 'Ko‘p server yetmaydi, ular **turli data-markazlarda** tursin. Uchtasiga taqsimlansa, bittasi o‘chganda uchdan biri yo‘qoladi. Baza va keshga ham zaxira kerak.',
    done: 'Zaxira faqat boshqa joyda tursa foydali: bitta binodagi hamma server chiroq bilan birga o‘chadi. Bazaning zaxira nusxasi (standby) ham boshqa data-markazda turadi.',
  },
]
export const FREE = {
  id: 'erkin', t: 'Erkin sinov',
  d: 'Hamma sozlama ochiq. So‘rovlarni ko‘paytiring, qismlarni bosib o‘chiring, data-markazni uzing va qaysi qism birinchi bo‘lib to‘lib qolishini toping.',
  design: {
    components: { cdn: { type: 'cdn', label: 'CDN', hit: 0.6 }, lb, api: api(3, 's', { zones: 2, inflight: 300 }), cache: { type: 'cache', label: 'Redis', hit: 0.85, size: 's', replicas: 1 }, db: db('m'), queue: { type: 'queue', label: 'Navbat' }, worker: { type: 'worker', label: 'Worker', replicas: 4, ms: 300 }, llm: { type: 'external', label: 'AI provayder', latency: 1800 } },
    routes: { read: { path: ['cdn', 'lb', 'api', 'cache', 'db'], share: 0.84 }, write: { path: ['lb', 'api', 'cache', 'db'], share: 0.1 }, report: { path: ['lb', 'api', 'db'], share: 0.03, write: true, ms: { api: 300 }, when: { queue: { path: ['lb', 'api', 'queue', 'worker', 'db'], ms: { api: 4, worker: 300 } } } }, ask: { path: ['lb', 'api', 'db', 'llm'], share: 0.03 } },
  }, on: { cdn: false, cache: true, queue: true },
  ctl: [['cdn', 'on'], ['cache', 'on'], ['queue', 'on'], ['api', 'replicas', N(1, 16)], ['api', 'size', S], ['api', 'zones', [1, 2, 3]], ['cache', 'replicas', N(1, 3)], ['db', 'size', ['s', 'm', 'l', 'xl', 'xxl']], ['db', 'replicas', N(0, 5)], ['db', 'standby'], ['worker', 'replicas', N(1, 12)], ['llm', 'timeout', [0, 30000, 10000, 5000]], ['llm', 'breaker'], ['llm', 'fallback']],
  sc: { rps: 300, seconds: 100000 }, goals: {},
}
