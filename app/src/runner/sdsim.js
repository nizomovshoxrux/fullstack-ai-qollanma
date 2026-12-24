/* Arxitektura simulyatori (6-tom). Dizayn → yuklama → kechikish, xato, narx.
   Deterministik suyuqlik (fluid) modeli: har qadam — 1 soniya, tasodif yo‘q, natija doim bir xil.
   Klassik skript: laboratoriya vidjeti ham, mashq sandbox’i ham shu faylni ishlatadi → globalThis.__sd */
(function (G) {
  'use strict'
  var CPU = { xs: 0.5, s: 1, m: 2, l: 4, xl: 8, xxl: 16 }
  var MONTH = 2592000 // 30 kun, soniya
  // tur → standart qiymatlar. ms — bitta so‘rov band qiladigan protsessor vaqti, net — tarmoq kechikishi
  var TYPES = {
    client: { t: 'Mijoz', net: 0 },
    cdn: { t: 'CDN', net: 15, hit: 0.6, price: 25, ha: true },
    lb: { t: 'Load balancer', net: 1, cap: 50000, price: 20 },
    service: { t: 'Servis', net: 1, ms: 8, size: 's', cost: { xs: 8, s: 15, m: 30, l: 60, xl: 120, xxl: 240 }, inflight: 400, pool: 10 },
    cache: { t: 'Kesh (Redis)', net: 1, ms: 0.02, size: 's', hit: 0.8, cost: { xs: 10, s: 15, m: 45, l: 120, xl: 250 } },
    db: { t: 'Baza (PostgreSQL)', net: 1, ms: 2, wms: 5, size: 'm', cost: { xs: 15, s: 30, m: 75, l: 180, xl: 420, xxl: 900 }, conn: { xs: 50, s: 100, m: 200, l: 400, xl: 800, xxl: 1500 } },
    queue: { t: 'Navbat', net: 2, price: 15, ha: true },
    worker: { t: 'Worker', net: 1, ms: 100, size: 's', pool: 2, cost: { xs: 8, s: 15, m: 30, l: 60, xl: 120, xxl: 240 } },
    external: { t: 'Tashqi xizmat', net: 20, latency: 200, ha: false },
    storage: { t: 'Obyekt ombori', net: 40, price: 10, ha: true },
  }
  var KEYS = ['type', 'replicas', 'size', 'ms', 'wms', 'hit', 'cap', 'zones', 'standby', 'pooler', 'pool', 'inflight', 'autoscale', 'latency', 'timeout', 'breaker', 'fallback', 'limit', 'availability', 'price', 'managed', 'label', 'shards', 'hot']
  function err(m) { var e = new Error(m); e.name = 'DizaynXatosi'; return e }
  var num = function (v, d) { return typeof v === 'number' && isFinite(v) ? v : d }

  /* ---------- dizaynni tekshirish va to‘ldirish ---------- */
  function normalize(d) {
    if (!d || typeof d !== 'object') throw err('Dizayn bo‘sh: components va routes kerak')
    if (!d.components || typeof d.components !== 'object') throw err('components yo‘q')
    if (!d.routes || typeof d.routes !== 'object') throw err('routes yo‘q: so‘rov qaysi komponentlardan o‘tadi?')
    var C = {}, names = Object.keys(d.components)
    names.forEach(function (n) {
      var c = d.components[n]
      if (typeof c === 'string') c = { type: c }
      if (!c || !c.type) throw err(n + ': type yozilmagan')
      var T = TYPES[c.type]
      if (!T) throw err(n + ': “' + c.type + '” turi yo‘q. Bor turlar: ' + Object.keys(TYPES).filter(function (x) { return x !== 'client' }).join(', '))
      Object.keys(c).forEach(function (k) { if (KEYS.indexOf(k) < 0) throw err(n + ': noma’lum maydon “' + k + '”') })
      var size = c.size || T.size
      if (size && T.cost && !(size in T.cost)) throw err(n + ': size “' + size + '” yo‘q (' + Object.keys(T.cost).join(', ') + ')')
      var reps = c.replicas === undefined ? (c.type === 'db' ? 0 : 1) : c.replicas
      if (typeof reps !== 'number' || reps < 0 || reps % 1) throw err(n + ': replicas butun son bo‘lsin')
      if (c.type !== 'db' && reps < 1) throw err(n + ': replicas kamida 1')
      if (c.hit !== undefined && !(c.hit >= 0 && c.hit <= 1)) throw err(n + ': hit 0 va 1 orasida (masalan 0.85)')
      var a = c.autoscale
      if (a) { a = { min: num(a.min, reps), max: num(a.max, reps * 4), target: num(a.target, 0.6), delay: num(a.delay, 60) }; if (a.max < a.min) throw err(n + ': autoscale.max < min'); reps = Math.max(a.min, Math.min(a.max, reps)) }
      C[n] = {
        name: n, type: c.type, label: c.label || T.t, size: size, cpu: size ? CPU[size] : 1, replicas: reps, ms: num(c.ms, T.ms || 0), wms: num(c.wms, c.ms !== undefined && c.type === 'db' ? c.ms * 2 : T.wms || 0), net: T.net,
        hit: num(c.hit, T.hit), cap: num(c.cap, T.cap), zones: num(c.zones, 1), standby: !!c.standby, pooler: !!c.pooler, pool: num(c.pool, T.pool), inflight: num(c.inflight, T.inflight), auto: a || null,
        latency: num(c.latency, T.latency), timeout: num(c.timeout, 0), breaker: !!c.breaker, fallback: !!c.fallback, limit: num(c.limit, 0), avail: num(c.availability, 1), shards: Math.max(1, num(c.shards, 1)), hot: num(c.hot, 0), price: num(c.price, T.price || 0), managed: c.managed === undefined ? !!T.ha : !!c.managed,
        maxConn: T.conn ? T.conn[size] : 0,
      }
    })
    var R = [], share = 0
    Object.keys(d.routes).forEach(function (n) {
      var r = d.routes[n]
      if (Array.isArray(r)) r = { path: r }
      if (!r || !Array.isArray(r.path) || !r.path.length) throw err('routes.' + n + ': path — komponentlar ro‘yxati')
      r.path.forEach(function (x) { if (!C[x]) throw err('routes.' + n + ': “' + x + '” components ichida yo‘q') })
      var s = num(r.share, NaN); if (isFinite(s)) share += s
      var ms = r.ms || {}
      Object.keys(ms).forEach(function (x) { if (!C[x]) throw err('routes.' + n + '.ms: “' + x + '” components ichida yo‘q') })
      R.push({ name: n, path: r.path.slice(), share: s, write: r.write === undefined ? /write|yoz|create|order|buyurt|checkout|tolov|pay/i.test(n) : !!r.write, ms: ms, static: !!r.static, noCache: !!r.noCache, optional: r.optional || [] })
    })
    var free = R.filter(function (r) { return !isFinite(r.share) })
    free.forEach(function (r) { r.share = Math.max(0, 1 - share) / free.length })
    var tot = R.reduce(function (a, r) { return a + r.share }, 0)
    if (Math.abs(tot - 1) > 0.02) throw err('routes: share yig‘indisi 1 bo‘lsin, hozir ' + Math.round(tot * 100) / 100)
    // tartib: bog‘lanishlar bo‘yicha topologik; aylana bo‘lsa — birinchi uchragan tartibda
    var seen = [], edges = {}, deg = {}
    R.forEach(function (r) { r.path.forEach(function (x) { if (seen.indexOf(x) < 0) { seen.push(x); deg[x] = 0; edges[x] = [] } }) })
    R.forEach(function (r) { for (var i = 1; i < r.path.length; i++) if (edges[r.path[i - 1]].indexOf(r.path[i]) < 0) { edges[r.path[i - 1]].push(r.path[i]); deg[r.path[i]]++ } })
    var q = seen.filter(function (x) { return !deg[x] }), ord = []
    while (q.length) { var x = q.shift(); ord.push(x); edges[x].forEach(function (y) { if (!--deg[y]) q.push(y) }) }
    if (ord.length < seen.length) throw err('routes ichida aylana bor')
    var HUB = { cdn: 1, lb: 1, service: 1, queue: 1, worker: 1 }, links = {}
    R.forEach(function (r) { var h = 'client'; r.hub = {}; r.path.forEach(function (x) { r.hub[x] = h + '>' + x; links[h + '>' + x] = [h, x]; if (HUB[C[x].type]) h = x }) })
    return { C: C, R: R, links: links, order: ord, edges: edges, unused: names.filter(function (n) { return seen.indexOf(n) < 0 }), load: d.load || {} }
  }

  /* ---------- narx ---------- */
  function costOf(D, rps) {
    var by = {}, sum = 0
    Object.keys(D.C).forEach(function (n) {
      var c = D.C[n], T = TYPES[c.type], v = 0
      if (T.cost) v = T.cost[c.size] * (c.type === 'db' ? (1 + c.replicas + (c.standby ? 1 : 0)) * c.shards : c.replicas) + (c.pooler ? 10 : 0)
      else if (c.type === 'external') { var f = 0; D.R.forEach(function (r) { if (r.path.indexOf(n) >= 0) f += r.share }); v = c.price * f * (rps || 0) / 3 * MONTH } // o‘rtacha yuklama ≈ cho‘qqining uchdan biri
      else v = (T.price || 0) * (c.type === 'lb' && !c.managed ? c.replicas : 1)
      by[n] = Math.round(v); sum += v
    })
    return { total: Math.round(sum), by: by }
  }
  // bitta nusxasi yo‘qolsa, butun yo‘l to‘xtaydigan komponentlar
  function spofs(D) {
    var out = []
    D.R.forEach(function (r) {
      var async = false
      r.path.forEach(function (n) {
        var c = D.C[n]
        if (async || out.indexOf(n) >= 0) { if (c.type === 'queue') async = true; return }
        var bad = c.type === 'db' ? !c.standby : c.type === 'cache' || c.type === 'cdn' || c.type === 'storage' || c.type === 'queue' ? false : c.type === 'external' ? !c.fallback : !c.managed && c.replicas < 2
        if (bad) out.push(n)
        if (c.type === 'queue') async = true
      })
    })
    return out
  }

  /* ---------- kutish: M/M/c (Sakasegava yaqinlashuvi) ---------- */
  function wait(S, c, rho) { if (rho <= 0 || S <= 0) return 0; rho = Math.min(rho, 0.995); return S * Math.pow(rho, Math.sqrt(2 * (c + 1)) - 1) / (c * (1 - rho)) }
  // tarmoqlar aralashmasidan persentil: P(T > t) = Σ p·e^{-(t-b)/w}
  function pct(br, q) {
    var tot = br.reduce(function (a, b) { return a + b.r }, 0); if (tot <= 1e-9) return 0
    var lo = 0, hi = 1; var tail = function (t) { return br.reduce(function (a, b) { return a + b.r * (t < b.b ? 1 : Math.exp(-(t - b.b) / Math.max(b.w, 0.01))) }, 0) / tot }
    while (tail(hi) > 1 - q && hi < 1e7) hi *= 2
    for (var i = 0; i < 40; i++) { var m = (lo + hi) / 2; if (tail(m) > 1 - q) lo = m; else hi = m } return hi
  }

  /* ---------- jonli model ---------- */
  function Sim(design, opt) {
    opt = opt || {}
    var D = this.D = normalize(design), self = this
    this.t = 0; this.rps = num(opt.rps, num(D.load.rps, 100)); this.spike = 1; this.spikeEnd = 0; this.S = {}; this.log = []; this.jobs = { in: 0, done: 0 }
    Object.keys(D.C).forEach(function (n) { var c = D.C[n]; self.S[n] = { alive: c.type === 'db' ? 1 : c.replicas, reps: c.type === 'db' ? c.replicas : 0, want: c.replicas, pend: [], back: 0, warm: 1, util: 0, rej: 0, inrej: 0, down: false, slow: 1, brk: 0, ft: 0, wait: 0, flow: 0, conn: 0 } })
  }
  Sim.prototype.event = function (e) {
    var s, c, self = this
    if (e.spike) { this.spike = e.spike; this.spikeEnd = e.for ? this.t + e.for : Infinity; this.log.push([this.t, 'Yuklama ×' + e.spike]) }
    if (e.rps) this.rps = e.rps
    if (e.kill) { s = this.S[e.kill]; c = this.D.C[e.kill]; if (!s) throw err('“' + e.kill + '” yo‘q'); if (c.type === 'db') { s.down = true; s.ft = c.standby ? 25 : 0 } else if (c.type === 'external' || c.managed) s.down = true; else { s.alive = Math.max(0, s.alive - (e.n || 1)); if (c.type === 'cache' && !s.alive) s.warm = 0 } this.log.push([this.t, e.kill + ': ' + (c.type === 'db' ? 'baza yiqildi' : c.type === 'external' ? 'xizmat ishlamayapti' : (e.n || 1) + ' nusxa yiqildi')]) }
    if (e.restore) { s = this.S[e.restore]; c = this.D.C[e.restore]; s.down = false; s.slow = 1; s.alive = c.type === 'db' ? 1 : Math.max(s.want, c.replicas); if (c.type === 'cache') s.warm = 0; this.log.push([this.t, e.restore + ' tiklandi']) }
    if (e.slow) { s = this.S[e.slow]; s.slow = e.x || 10; this.log.push([this.t, e.slow + ' ' + s.slow + '× sekinlashdi']) }
    if (e.flush) { this.S[e.flush].warm = 0; this.log.push([this.t, e.flush + ' tozalandi']) }
    if (e.zone) Object.keys(this.D.C).forEach(function (n) { var k = self.D.C[n], z = self.S[n]; if (k.managed || k.type === 'external') return; if (k.type === 'db') { z.down = true; z.ft = k.standby ? 25 : 0; z.reps = Math.floor(z.reps / 2) } else z.alive = Math.max(0, z.alive - Math.ceil(z.alive / Math.max(1, k.zones))); if (!z.alive && k.type === 'cache') z.warm = 0 })
    if (e.zone) this.log.push([this.t, 'Data-markaz zonasi o‘chdi'])
  }
  Sim.prototype.tick = function () {
    var D = this.D, S = this.S, self = this
    this.t++
    if (this.t > this.spikeEnd) { this.spike = 1; this.spikeEnd = Infinity }
    var rps = this.rps * this.spike, st = D.R.map(function (r) { return { r: r, flow: rps * r.share, b: 0, w: 0, async: false, out: [], err: 0, deg: 0, mean: 0, at: {}, done: false } })
    var why = {}, link = {}, flowOf = {}
    var miss = function (x, n, k, v) { if (v <= 1e-9) return; if (!x.async) { x.err += v; var id = n + ':' + k; why[id] = (why[id] || 0) + v } }
    var add = function (x, b, w) { x.b += b; x.w += w }
    var fin = function (x, rate, b, w) { if (rate > 1e-9 && !x.async) x.out.push({ r: rate, b: x.b + (b || 0), w: x.w + (w || 0) }) }
    D.order.forEach(function (n) {
      var c = D.C[n], s = S[n], here = st.filter(function (x) { return x.flow > 1e-9 && !x.done && x.r.path.indexOf(n) >= 0 })
      var lam = here.reduce(function (a, x) { return a + x.flow }, 0); s.flow = lam; flowOf[n] = lam
      here.forEach(function (x) { x.at[n] = x.b; var e = x.r.hub[n]; link[e] = (link[e] || 0) + x.flow })
      if (c.type === 'cdn') { s.util = 0; here.forEach(function (x) { var h = s.down || x.r.write || x.r.noCache ? 0 : x.r.static ? 0.97 : c.hit; fin(x, x.flow * h, c.net, 4); x.flow *= 1 - h; add(x, c.net * 0.6, 2) }); return }
      if (c.type === 'storage') { s.util = 0; here.forEach(function (x) { if (s.down) { miss(x, n, 'down', x.flow); x.flow = 0 } else add(x, c.net, 15) }); return }
      if (c.type === 'lb') { s.util = lam / (c.cap * Math.max(1, s.alive)); here.forEach(function (x) { if (s.down || !s.alive) { miss(x, n, 'down', x.flow); x.flow = 0 } else add(x, c.net, 0.3) }); return }
      if (c.type === 'queue') { s.util = 0; here.forEach(function (x) { if (s.down) { miss(x, n, 'down', x.flow); x.flow = 0; return } add(x, c.net, 1); fin(x, x.flow); x.async = true }); return }
      if (c.type === 'external') {
        var over = c.limit && lam > c.limit ? 1 - c.limit / lam : 0
        if (s.down) s.brk++; else s.brk = 0
        var L = c.latency * s.slow, open = c.breaker && (s.brk * 1000 > (c.timeout || 30000) + 1000 || (c.timeout && L > c.timeout * 1.5 && s.slow > 1))
        here.forEach(function (x) {
          var bad = s.down ? 1 : 1 - (1 - over) * c.avail, lat = L, wt = L * 0.35
          if (s.down) { lat = c.timeout || 30000; wt = 1 } else if (c.timeout && L > c.timeout) { bad = Math.max(bad, 0.95); lat = c.timeout; wt = 1 } else if (c.timeout) { var late = Math.exp(-(c.timeout - L) / Math.max(1, L * 0.35)); bad = 1 - (1 - bad) * (1 - late); wt = Math.min(wt, (c.timeout - L) / 3 + 1) }
          if (open) { bad = 1; lat = 1; wt = 0.5 }
          if (x.async) { x.flow *= 1 - bad; return } // fon ishi: qayta uriniladi, foydalanuvchi kutmaydi
          add(x, c.net + lat, wt)
          if (c.fallback || x.r.optional.indexOf(n) >= 0) x.deg += x.flow * bad; else { miss(x, n, s.down ? 'down' : over ? 'limit' : 'external', x.flow * bad); x.flow *= 1 - bad }
        })
        s.util = c.limit ? Math.min(1, lam / c.limit) : 0; s.rej = over; return
      }
      if (c.type === 'cache') {
        var up = s.alive > 0 && !s.down, k = Math.max(1, s.alive), cr = lam * c.ms / 1000 / (c.cpu * k); s.util = up ? Math.min(1.2, cr) : 0; s.wait = up ? wait(c.ms, 1, cr) : 0
        here.forEach(function (x) { if (!up) { add(x, 3, 1); return } if (x.r.write || x.r.noCache) { add(x, c.net, 0.2); return } var h = c.hit * s.warm; fin(x, x.flow * h, c.net + s.wait, 0.4); x.flow *= 1 - h; add(x, c.net + s.wait, 0.4) })
        if (up && s.warm < 1) s.warm = Math.min(1, s.warm + (1 - s.warm) * Math.min(0.12, lam / 4000 + 0.03) + 0.002)
        return
      }
      // servis, worker va baza: protsessor + navbat
      if (c.type === 'db') {
        if (s.down) { if (s.ft > 0) { if (!--s.ft) { s.down = false; self.log.push([self.t, n + ': zaxira nusxa ishga tushdi']) } } if (s.down) { here.forEach(function (x) { var rd = !x.r.write && s.reps > 0; if (rd) return; miss(x, n, 'down', x.flow); x.flow = 0 }) } }
        var conns = 0; Object.keys(D.C).forEach(function (m) { var y = D.C[m]; if ((y.type === 'service' || y.type === 'worker') && D.edges[m] && reach(D, m, n)) conns += S[m].alive * num(y.pool, 10) }); s.conn = conns
        var cr2 = c.pooler || conns <= c.maxConn ? 0 : 1 - c.maxConn / conns, wr = 0, rd = 0
        here.forEach(function (x) { if (cr2) { miss(x, n, 'conn', x.flow * cr2); x.flow *= 1 - cr2 } if (x.r.write) wr += x.flow * num(x.r.ms[n], c.wms); else rd += x.flow * num(x.r.ms[n], c.ms) })
        var nr = s.reps, pw = s.down ? 0 : wr + (nr ? 0 : rd), rw = nr ? rd / nr + wr * 0.35 : 0, cap = c.cpu * 1000 / Math.max(1 / c.shards, c.shards > 1 ? c.hot : 0)
        var u1 = pw / cap, u2 = rw / cap; s.util = Math.max(u1, u2); s.offer = s.util; s.u1 = u1; s.u2 = u2
        var step1 = queue(s, 'back', u1, c.cpu, avg(here, function (x) { return x.r.write || !nr ? num(x.r.ms[n], x.r.write ? c.wms : c.ms) : 0 })), step2 = nr ? queue(s, 'back2', u2, c.cpu, avg(here, function (x) { return x.r.write ? 0 : num(x.r.ms[n], c.ms) })) : null
        s.wait = step1.w; s.rej = Math.max(cr2, step1.rej)
        here.forEach(function (x) { var q = !x.r.write && nr ? step2 : step1, m = num(x.r.ms[n], x.r.write ? c.wms : c.ms); if (q.rej) { miss(x, n, 'cpu', x.flow * q.rej); x.flow *= 1 - q.rej } add(x, c.net + m + q.fix, q.w + m * 0.3) })
        return
      }
      var alive = s.down ? 0 : s.alive
      s.offer = alive ? here.reduce(function (a, x) { return a + x.flow * num(x.r.ms[n], c.ms) }, 0) / (alive * c.cpu * 1000) : 0
      if (c.type === 'service' && s.inrej) { here.forEach(function (x) { miss(x, n, 'inflight', x.flow * s.inrej); x.flow *= 1 - s.inrej }) }
      var work = here.reduce(function (a, x) { return a + x.flow * num(x.r.ms[n], c.ms) }, 0), capA = alive * c.cpu * 1000, u = capA ? work / capA : (work ? 9 : 0); s.util = u
      if (!alive) { here.forEach(function (x) { miss(x, n, 'down', x.flow); x.flow = 0 }); if (c.type === 'worker') s.back += lam; s.rej = 1; s.wait = 0; return }
      if (c.type === 'worker') { // fon ishi: rad etilmaydi, navbatda yig‘iladi
        var m1 = work / Math.max(lam, 1e-9) || c.ms, can = capA / m1; self.jobs.in += lam; s.back = Math.max(0, s.back + lam - can); s.lag = s.back / can; self.jobs.done += Math.min(lam + s.back, can)
        here.forEach(function (x) { if (lam > can) x.flow *= can / lam }); return
      }
      var Sm = work / Math.max(here.reduce(function (a, x) { return a + x.flow }, 0), 1e-9) || c.ms, qs = queue(s, 'back', u, alive * Math.max(1, c.cpu), c.cpu < 1 ? Sm / c.cpu : Sm); s.wait = qs.w; s.rej = Math.max(qs.rej, s.inrej)
      here.forEach(function (x) { var m = num(x.r.ms[n], c.ms) / Math.min(1, c.cpu); if (qs.rej) { miss(x, n, 'cpu', x.flow * qs.rej); x.flow *= 1 - qs.rej } add(x, c.net + m + qs.fix, qs.w + m * 0.3) })
    })
    // yakun: qolgan oqim — muvaffaqiyatli javob
    var all = [], errs = 0, deg = 0
    st.forEach(function (x) { fin(x, x.flow); all = all.concat(x.out); errs += x.err; deg += x.deg; x.p95 = pct(x.out, 0.95); var tr = x.out.reduce(function (a, o) { return a + o.r }, 0); x.mean = tr ? x.out.reduce(function (a, o) { return a + o.r * (o.b + o.w) }, 0) / tr : 0; if (!x.async) x.lat = x.b + x.w })
    // bir vaqtda ushlab turilgan so‘rovlar (Little qonuni): sekin tashqi xizmat butun servisni band qiladi
    Object.keys(D.C).forEach(function (n) { var c = D.C[n], s = S[n]; if (c.type !== 'service') return; var inf = 0; s.infR = s.infR || {}; st.forEach(function (x) { if (x.at[n] === undefined) return; var lr = rps * x.r.share, tg = lr * Math.max(0, (x.async ? x.mean : Math.max(x.mean, x.lat || 0)) - x.at[n]) / 1000, was = s.infR[x.r.name] || 0; s.infR[x.r.name] = Math.min(tg, was + Math.max(lr, 1)); inf += s.infR[x.r.name] }); s.inf = inf; var lim = Math.max(1, c.inflight * s.alive); s.inrej = inf > lim ? Math.min(0.98, 1 - lim / inf) : 0 })
    // avtomasshtab
    Object.keys(D.C).forEach(function (n) { var c = D.C[n], s = S[n]; if (!c.auto) return; s.pend = s.pend.filter(function (p) { if (p <= self.t) { s.alive++; return false } return true }); var tot = s.alive + s.pend.length, want = Math.max(c.auto.min, Math.min(c.auto.max, Math.ceil(Math.max(1, s.alive) * Math.min(s.util, 4) / c.auto.target))); s.want = want; if (want > tot && self.t % 5 === 0) for (var i = tot; i < want; i++) s.pend.push(self.t + c.auto.delay); else if (want < s.alive && s.util < c.auto.target * 0.6 && self.t % 30 === 0) s.alive-- })
    var total = rps, r = { t: this.t, rps: rps, ok: Math.max(0, total - errs), errors: total ? Math.min(1, errs / total) : 0, degraded: total ? deg / total : 0, p50: pct(all, 0.5), p95: pct(all, 0.95), p99: pct(all, 0.99), util: {}, backlog: {}, alive: {}, routes: {}, conn: {}, inflight: {}, warm: {}, offer: {}, why: why, link: link, flow: flowOf, pend: {} }
    if (r.errors > 0.995) r.p50 = r.p95 = r.p99 = null
    Object.keys(D.C).forEach(function (n) { var s = S[n]; r.util[n] = s.util; var y = D.C[n]; if (s.offer !== undefined) r.offer[n] = s.offer; r.alive[n] = s.down ? 0 : s.alive; if (y.auto) r.pend[n] = s.pend.length; if (y.type === 'worker') r.backlog[n] = s.back; if (y.type === 'db') r.conn[n] = s.conn; if (y.type === 'service') r.inflight[n] = s.inf || 0; if (y.type === 'cache') r.warm[n] = s.alive ? s.warm : 0 })
    st.forEach(function (x) { r.routes[x.r.name] = { p95: x.p95, errors: rps * x.r.share ? Math.min(1, x.err / (rps * x.r.share)) : 0 } })
    this.last = r; return r
  }
  function avg(l, f) { var a = 0, b = 0; l.forEach(function (x) { var m = f(x); if (m) { a += m * x.flow; b += x.flow } }); return b ? a / b : 1 }
  // ortiqcha ish navbatda yig‘iladi (ko‘pi bilan 5 soniyalik), sig‘magani rad etiladi
  function queue(s, k, u, c, Sm) {
    var b = s[k] || 0, max = 5, rej = 0
    b = Math.max(0, b + u - 1); if (b > max) { rej = Math.min(1, (b - max) / Math.max(u, 0.01)); b = max } s[k] = b
    return { w: wait(Sm, c, Math.min(u, 0.99)), fix: b * 1000, rej: rej }
  }
  function reach(D, a, b) { var q = [a], seen = {}; while (q.length) { var x = q.pop(); if (seen[x]) continue; seen[x] = 1; var es = D.edges[x] || []; for (var i = 0; i < es.length; i++) { if (es[i] === b) return true; if (D.C[es[i]].type === 'cache' || D.C[es[i]].type === 'external' || D.C[es[i]].type === 'storage') q.push(es[i]) } } return false }

  /* ---------- ssenariy: hodisalar bilan N soniya ---------- */
  function run(design, sc) {
    sc = sc || {}
    var sim = new Sim(design, { rps: sc.rps }), ev = (sc.events || []).slice().sort(function (a, b) { return a.at - b.at }), T = sc.seconds || 120, from = sc.from || 10, series = [], i = 0
    for (var t = 0; t < T; t++) { while (i < ev.length && ev[i].at <= t) sim.event(ev[i++]); series.push(sim.tick()) }
    var W = series.slice(from), sum = function (f) { return W.reduce(function (a, r) { return a + f(r) }, 0) }, tot = sum(function (r) { return r.rps }), util = {}, D = sim.D
    Object.keys(D.C).forEach(function (n) { util[n] = Math.max.apply(null, W.map(function (r) { return r.util[n] })) })
    var ok = W.filter(function (r) { return r.p95 !== null }), sorted = function (k) { return ok.map(function (r) { return r[k] }).sort(function (a, b) { return a - b }) }, q = function (k, p) { var l = sorted(k); return l.length ? l[Math.min(l.length - 1, Math.floor(l.length * p))] : null }
    var cost = costOf(D, sim.rps), hot = Object.keys(util).sort(function (a, b) { return util[b] - util[a] })[0], bad = W.filter(function (r) { return r.errors > 0.05 }).length
    return { p50: q('p50', 0.5), p95: q('p95', 0.95), p99: q('p99', 0.95), errors: sum(function (r) { return r.errors * r.rps }) / tot, degraded: sum(function (r) { return r.degraded * r.rps }) / tot, util: util, bottleneck: hot, cost: cost.total, costBy: cost.by, spof: spofs(D), downSeconds: bad, why: (function () { var o = {}; W.forEach(function (w) { Object.keys(w.why).forEach(function (k) { o[k] = (o[k] || 0) + w.why[k] / tot }) }); return Object.keys(o).sort(function (a, b) { return o[b] - o[a] }).map(function (k) { var i = k.lastIndexOf(':'); return { node: k.slice(0, i), kind: k.slice(i + 1), share: o[k] } }) })(), backlog: Object.keys(D.C).filter(function (n) { return D.C[n].type === 'worker' }).reduce(function (o, n) { o[n] = Math.round(sim.S[n].back); return o }, {}), lag: Object.keys(D.C).filter(function (n) { return D.C[n].type === 'worker' }).reduce(function (o, n) { o[n] = sim.S[n].lag || 0; return o }, {}), routes: (function () { var o = {}; D.R.forEach(function (r) { var l = W.map(function (w) { return w.routes[r.name] }); o[r.name] = { p95: Math.max.apply(null, l.map(function (x) { return x.p95 || 0 })), errors: l.reduce(function (a, x) { return a + x.errors }, 0) / l.length } }); return o })(), series: series, log: sim.log, unused: D.unused }
  }
  // eng katta yuklama: p95 va xato chegarasida
  function maxRps(design, lim) { lim = lim || {}; var lo = 0, hi = 50, ok = function (r) { var x = run(design, { rps: r, seconds: 40, from: 20 }); return x.errors <= num(lim.errors, 0.01) && x.p95 !== null && x.p95 <= num(lim.p95, 500) }; if (!ok(1)) return 0; while (ok(hi) && hi < 2e6) { lo = hi; hi *= 2 } for (var i = 0; i < 14; i++) { var m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m } return Math.round(lo) }
  G.__sd = { TYPES: TYPES, CPU: CPU, normalize: normalize, Sim: Sim, run: run, cost: costOf, spof: spofs, maxRps: maxRps }
})(typeof globalThis !== 'undefined' ? globalThis : window)
