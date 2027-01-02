/* Sahna dvigateli: kamera, kabellar, xabar harakati, yorug‘lik izlari.
   Panellar — oddiy HTML (matn har doim tiniq), kabel va yorug‘lik — canvas; ikkalasini bitta kamera boshqaradi. */
export const TINT = { blue: '#6ea6ff', teal: '#37dcc2', amber: '#ffc05c', coral: '#ff7059', violet: '#ab90ff', green: '#57df8e', cyan: '#54ceff', gray: '#a9b9d1' }
export const U = 1.25 // panel DOM’da 1.25 barobar katta chiziladi va kichraytiriladi — yaqinlashganda ham xira bo‘lmaydi
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t
/** Tabiiy qo‘l harakati: silliq boshlanadi va silliq to‘xtaydi (minimum-jerk). */
export const mj = t => { t = clamp(t, 0, 1); return t * t * t * (10 + t * (6 * t - 15)) }
export const out3 = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3)
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(',')
export const bez = (p, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * p[0] + b * p[2] + c * p[4] + d * p[6], a * p[1] + b * p[3] + c * p[5] + d * p[7]] }
const SPR = new Map() // yorug‘lik dog‘i: bir marta chiziladi, keyin faqat ko‘chiriladi
function glow(hex) { let c = SPR.get(hex); if (c) return c; c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32), k = rgb(hex); g.addColorStop(0, `rgba(${k},1)`); g.addColorStop(.25, `rgba(${k},.55)`); g.addColorStop(1, `rgba(${k},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); SPR.set(hex, c); return c }

export class World {
  constructor(host, back, front, o = {}) {
    Object.assign(this, { host, back, front, o, N: new Map(), lanes: new Map(), flows: [], dots: [], rings: [], anims: [], on: false, t: 0, W: 0, H: 0, idle: true, focusIds: null })
    this.cam = { x: 500, y: 280, z: .6, vx: 0, vy: 0, vz: 0, tx: 500, ty: 280, tz: .6, w: 3 }; this.par = { x: 0, y: 0, tx: 0, ty: 0 }; this.user = { x: 0, y: 0, z: 1 }
    this.init()
  }
  init() { this.g = this.back.getContext('2d'); this.f = this.front.getContext('2d') }
  /** Sahnadagi nuqtaning ekrandagi joyi va masshtabi; up — yerdan balandligi. */
  at(x, y, up = 0, d = 0) { return { x: this.sx(x, d), y: this.sy(y, d) - up, s: this.cz } }
  crown(n) { return { x: this.sx(n.x, n.d), y: this.sy(n.y - n.h / 2, n.d) } }
  /* ---------- joylashuv ---------- */
  setNodes(list, pairs, narrow) {
    this.narrow = narrow; const pw = narrow ? 228 : 240, W0 = narrow ? 560 : 1000, H0 = narrow ? 900 : 560, gx = narrow ? 36 : 104, gy = narrow ? 78 : 52
    const L = list.map((n, i) => ({ id: n.id, x: ((narrow && n.mx != null ? n.mx : n.x) / 100) * W0, y: ((narrow && n.my != null ? n.my : n.y) / 100) * H0, w: pw, h: 132 + Math.min(9, n.rows || 0) * 20, d: ((i * 37) % 5 - 2) * 26 }))
    let k = .5; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], r = Math.max(Math.abs(a.x - b.x) / (pw + gx), Math.abs(a.y - b.y) / ((a.h + b.h) / 2 + gy)); if (r > .02) k = Math.max(k, 1 / r) }
    k = Math.min(k, 2.6)
    for (const n of L) { const e = this.N.get(n.id) || {}; this.N.set(n.id, { ...e, ...n, x: n.x * k, y: n.y * k }) }
    for (const id of [...this.N.keys()]) if (!L.some(n => n.id === id)) this.N.delete(id)
    this.route(pairs)
  }
  el(id, el) { const n = this.N.get(id); if (n) n.el = el }
  port(n, side, o) { return side === 'r' ? [n.x + n.w / 2, n.y + o, 1, 0] : side === 'l' ? [n.x - n.w / 2, n.y + o, -1, 0] : side === 'b' ? [n.x + o, n.y + n.h / 2, 0, 1] : [n.x + o, n.y - n.h / 2, 0, -1] }
  curve(a, b, sa, sb, bend, o) {
    const p = this.port(a, sa, o), q = this.port(b, sb, o), dist = Math.hypot(q[0] - p[0], q[1] - p[1]), d = sa === sb ? Math.min(74, 30 + dist * .2) : Math.max(34, dist * .42), nx = -(q[1] - p[1]) / (dist || 1), ny = (q[0] - p[0]) / (dist || 1)
    return [p[0], p[1], p[0] + p[2] * d + nx * bend, p[1] + p[3] * d + ny * bend, q[0] + q[2] * d + nx * bend, q[1] + q[3] * d + ny * bend, q[0], q[1]]
  }
  sides(H, V, gapX, gapY) { return [[H[0], H[1], gapX > 30 ? 0 : 900], [V[0], V[1], gapY > 26 ? (gapX > 60 ? 60 : 0) : 900], [H[0], V[1], 70], [V[0], H[1], 70]] }
  /** Kabel yo‘li: boshqa panellar ustidan o‘tmaydigan, eng qisqa va tekis egri chiziq. */
  route(pairs) {
    this.lanes.clear(); const und = new Map()
    for (const [a, b] of pairs) { if (a === b || !this.N.has(a) || !this.N.has(b)) continue; const k = a < b ? a + '|' + b : b + '|' + a; if (!und.has(k)) und.set(k, new Set()); und.get(k).add(a + '>' + b) }
    for (const [k, dirs] of und) {
      const [ia, ib] = k.split('|'), a = this.N.get(ia), b = this.N.get(ib), dx = b.x - a.x, dy = b.y - a.y, H = [dx > 0 ? 'r' : 'l', dx > 0 ? 'l' : 'r'], V = [dy > 0 ? 'b' : 't', dy > 0 ? 't' : 'b']
      const gapX = Math.abs(dx) - (a.w + b.w) / 2, gapY = Math.abs(dy) - (a.h + b.h) / 2; let best = null, cost = 1e9
      for (const [sa, sb, pen] of this.sides(H, V, gapX, gapY)) for (const bend of [0, 70, -70, 150, -150, 240, -240]) {
        const c = this.curve(a, b, sa, sb, bend, 0); let hit = 0, len = 0, px = c[0], py = c[1]
        for (let i = 1; i <= 24; i++) { const [x, y] = bez(c, i / 24); len += Math.hypot(x - px, y - py); px = x; py = y; for (const n of this.N.values()) { const own = n === a || n === b, m = own ? -6 : 14; if (x > n.x - n.w / 2 - m && x < n.x + n.w / 2 + m && y > n.y - n.h / 2 - m && y < n.y + n.h / 2 + m) hit++ } }
        const s = hit * 260 + len + Math.abs(bend) * .9 + pen; if (s < cost) { cost = s; best = [sa, sb, bend, len] }
      }
      const two = dirs.size > 1, mk = (o, rev) => { const c = this.curve(a, b, best[0], best[1], best[2], o); return rev ? [c[6], c[7], c[4], c[5], c[2], c[3], c[0], c[1]] : c }
      for (const d of dirs) { const rev = d !== ia + '>' + ib; this.lanes.set(d, { id: d, c: mk(two ? (rev ? 8 : -8) : 0, rev), len: best[3], a: rev ? b : a, b: rev ? a : b, ph: (d.length * 37 + d.charCodeAt(0) * 13) % 100 / 100 }) }
    }
  }
  /* ---------- kamera ---------- */
  bounds(ids) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const id of ids) { const n = this.N.get(id); if (!n) continue; x0 = Math.min(x0, n.x - n.w / 2); x1 = Math.max(x1, n.x + n.w / 2); y0 = Math.min(y0, n.y - n.h / 2); y1 = Math.max(y1, n.y + n.h / 2) } return { x0, y0, x1, y1, x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 } }
  zoomFor(b, max = 1.12) { const px = this.narrow ? 14 : 34; return clamp(Math.min((this.W - px * 2) / b.w, (this.H - (this.o.head || 14) - (this.o.foot || 26)) / b.h), .16, max) }
  aim(x, y, z, w = 3) { const c = this.cam; c.tx = x; c.ty = y + ((this.o.foot || 26) - (this.o.head || 14)) / 2 / z; c.tz = z; c.w = w }
  frame(ids, w = 2.6) { const list = ids && ids.length ? ids.filter(i => this.N.has(i)) : [...this.N.keys()]; this.focusIds = ids && ids.length ? list : null; if (!list.length) return; const b = this.bounds(list), z = this.zoomFor(b, ids && ids.length ? 1.08 : .98); this.aim(b.x, b.y, z, w); this.home() }
  /** Tor ekranda uzoqdagi ikki panel birga sig‘masa — kamera xabar ortidan yuradi. */
  follow(a, b) { const bb = this.bounds([a.id, b.id]), z = this.zoomFor(bb); return z < (this.narrow ? .78 : .66) ? { z: this.narrow ? Math.min(1, (this.W - 20) / (a.w + 34)) : .86 } : null }
  snap() { const c = this.cam; c.x = c.tx; c.y = c.ty; c.z = c.tz; c.vx = c.vy = c.vz = 0 }
  home() { this.user.tx = 0; this.user.ty = 0; this.user.tz = 1; this.o.moved && this.o.moved(false) }
  pan(dx, dy) { const u = this.user; u.x = u.tx = (u.tx || 0) - dx / this.cam.z; u.y = u.ty = (u.ty || 0) - dy / this.cam.z; this.o.moved && this.o.moved(true) }
  zoom(k) { const u = this.user; u.tz = clamp((u.tz || 1) * k, .5, 2.2); this.o.moved && this.o.moved(true) }
  zm() { return this.user.tz || 1 }
  turn(dx, dy) { this.pan(dx, dy) }
  sx(x, d = 0) { const p = 1 + d * .00045; return this.W / 2 + (x - this.cx) * this.cz * p + this.par.x * d * .32 }
  sy(y, d = 0) { const p = 1 + d * .00045; return this.H / 2 + (y - this.cy) * this.cz * p + this.par.y * d * .32 }
  /* ---------- xabar ---------- */
  /** a → b: xabar paneldan chiqadi, kabel bo‘ylab boradi va ichkariga kiradi. stop — himoyaga urilib qaytadi. */
  fly(a, b, { c = TINT.blue, stop, enc, first = true, last = true }, ctx, pk, wall) {
    const L = this.lanes.get(a + '>' + b); if (!L || !this.on) return null
    const fo = this.follow(L.a, L.b), S = this, D = clamp(L.len * 2.7 + 560, 980, fo ? 2600 : 2000), cut = stop ? .66 : 1, fl = { L, c, enc, t: 0, a: 1 }
    if (fo) this.aim(L.a.x, L.a.y, fo.z, 3.4); else { this.frame([a, b], 3); }
    const P0 = first ? 330 : 90, P2 = last ? 300 : 60; let t = -(fo ? 420 : 200), hitAt = 0, em = 0
    return new Promise(res => this.anims.push({
      res, step(dt) {
        if (!ctx.alive()) { pk.style.opacity = 0; if (wall) wall.classList.remove('on'); fl.dead = 1; res(false); return true }
        const ms = dt * 1000 * ctx.speed.value; t += ms; if (t < 0) return false
        if (!fl.in) { fl.in = 1; S.flows.push(fl); S.act(a, .55) }
        let u, k = 1, op = 1, rot = 0
        if (t < P0) { const q = out3(t / P0); u = -(1 - q) * .0001; k = first ? lerp(.55, 1, q) : 1; op = first ? q : 1; fl.in0 = (1 - q) }
        else if (t < P0 + D * (stop ? .8 : 1)) { u = mj((t - P0) / D) ; if (stop) u = mj((t - P0) / (D * .8)) * cut; fl.in0 = 0 }
        else if (stop) {
          if (!hitAt) { hitAt = t; const [x, y] = bez(L.c, cut); S.burst(x, y, TINT.coral, 30, 1.5, L, cut); wall && wall.classList.add('hit') }
          const q = (t - hitAt) / 900; u = cut - .11 * out3(q); op = 1 - mj((q - .35) / .65); rot = -9 * out3(q); k = 1 - .25 * out3(q)
        } else { const q = mj((t - P0 - D) / P2); u = 1; fl.out = q; k = last ? 1 - .5 * q : 1; op = last ? 1 - q : 1 }
        const [x, y] = bez(L.c, clamp(u, 0, 1)), [x2, y2] = bez(L.c, clamp(u + .02, 0, 1)), A = L.a, B = L.b
        let X = x, Y = y; if (fl.in0) { X = lerp(x, A.x, fl.in0 * .22); Y = lerp(y, A.y, fl.in0 * .22) } if (fl.out) { X = lerp(x, B.x, fl.out * .3); Y = lerp(y, B.y, fl.out * .3) }
        fl.t = clamp(u, 0, 1); fl.x = X; fl.y = Y; fl.op = op; fl.k = k; fl.hit = hitAt ? (t - hitAt) / 900 : 0
        if (fo) { const q = mj((t - P0) / D) * (stop ? .8 : 1); S.aim(lerp(A.x, B.x, q), lerp(A.y, B.y, q), fo.z, 5) }
        const lift = Math.sin(Math.PI * clamp(u / cut, 0, 1)), cs = Math.max(S.narrow ? .86 : .8, Math.min(1.06, S.cz)) / U * k * (1 + lift * .06)
        if (!rot) rot = clamp(Math.atan2(y2 - y, Math.abs(x2 - x) + 1) * 57 * .08 * Math.sign(x2 - x || 1), -4, 4) * lift
        const w = pk.offsetWidth * cs / 2 + 6, sp = S.at(X, Y, lift * 5 + (S.pkUp || 0), 0, clamp(u, 0, 1), L), px = clamp(sp.x, w, S.W - w), py = sp.y
        pk.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) translate(-50%,-50%) rotate(${rot.toFixed(2)}deg) scale(${cs.toFixed(3)})`; pk.style.opacity = op.toFixed(2)
        if (wall && stop) { const [wx, wy] = bez(L.c, cut + .07), [vx, vy] = bez(L.c, cut + .1), wp = S.at(wx, wy, S.wallUp || 0); fl.wall = [wx, wy, vx - wx, vy - wy, clamp((t - P0 * .4) / 420, 0, 1)]; wall.classList.toggle('on', t > P0 * .4); wall.style.transform = `translate3d(${wp.x.toFixed(1)}px,${wp.y.toFixed(1)}px,0) translate(-50%,-50%) rotate(${(Math.atan2(vy - wy, vx - wx) * 57.3).toFixed(1)}deg)`; wall.style.setProperty('--r', -(Math.atan2(vy - wy, vx - wx) * 57.3).toFixed(1) + 'deg') }
        em += ms; while (em > 16 && u > 0 && u < 1 && !hitAt) { em -= 16; const s = Math.random(); S.dots.push({ x: X + (Math.random() - .5) * 9, y: Y + (Math.random() - .5) * 9, vx: (Math.random() - .5) * 16 - (x2 - x) * 2.2, vy: (Math.random() - .5) * 16 - (y2 - y) * 2.2, r: .8 + s * 1.9, l: .35 + s * .55, m: .9, c, b: 1 }) }
        const fin = stop ? hitAt && t > hitAt + 900 : t >= P0 + D + P2
        if (!fin) return false
        if (!stop) { if (last) S.burst(x, y, c, 16, 1, L, 1); S.act(b, 1.25) } else if (wall) setTimeout(() => wall.classList.remove('on', 'hit'), 500)
        if (last || stop) pk.style.opacity = 0; fl.dead = 1; res(true); return true
      },
    }))
  }
  /** Panelning o‘z ichidagi ish: yorliq panel ustida ko‘tariladi, kamera yaqinlashadi. */
  work(a, { c = TINT.blue, ms = 1500 }, ctx, pk) {
    const n = this.N.get(a), S = this; if (!n || !this.on) return null
    const z = Math.min(1.1, this.zoomFor({ w: n.w * 1.9, h: n.h * 1.45 }, 1.1)); this.aim(n.x, n.y - 12, z, 3); this.home(); this.focusIds = [a]; let t = -260, on = 0
    return new Promise(res => this.anims.push({ res, step(dt) {
      if (!ctx.alive()) { pk.style.opacity = 0; res(false); return true }
      t += dt * 1000 * ctx.speed.value; if (t < 0) return false; if (!on) { on = 1; S.act(a, 1.4) }
      const cr = S.crown(n), q = out3(t / 420), e = mj((t - ms + 360) / 360), cs = Math.max(.86, Math.min(1.06, S.cz)) / U * lerp(.7, 1, q), w = pk.offsetWidth * cs / 2 + 6
      pk.style.transform = `translate3d(${clamp(cr.x, w, S.W - w).toFixed(1)}px,${Math.max(20, cr.y - 4 - 14 * q - 16 * e).toFixed(1)}px,0) translate(-50%,-50%) scale(${cs.toFixed(3)})`; pk.style.opacity = (q * (1 - e)).toFixed(2)
      if (t < ms) return false; pk.style.opacity = 0; res(true); return true
    } }))
  }
  /** Yozuvsiz uchqun: kabel bo‘ylab yorug‘lik o‘tadi (xarita va fon uchun). */
  comet(a, b, c) { const L = this.lanes.get(a + '>' + b) || this.lanes.get(b + '>' + a); if (!L || !this.on) return; const S = this, D = clamp(L.len * 3.4, 800, 1900), fl = { L, c, t: 0, a: 1 }, rev = !this.lanes.has(a + '>' + b); let t = 0; if (rev) fl.L = { ...L, c: [L.c[6], L.c[7], L.c[4], L.c[5], L.c[2], L.c[3], L.c[0], L.c[1]], id: '~' + L.id }; this.flows.push(fl); this.anims.push({ res() {}, step(dt) { t += dt * 1000; fl.t = mj(t / D); const [x, y] = bez(fl.L.c, fl.t); fl.x = x; fl.y = y; fl.op = .8; if (t < D) return false; S.burst(x, y, c, 8, .7); fl.dead = 1; return true } }) }
  info() {}
  act() {}
  dispose() { this.stop() }
  burst(x, y, c, n = 16, p = 1) { this.rings.push({ x, y, c, t: 0, p }); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (40 + Math.random() * 130) * p; this.dots.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1 + Math.random() * 2, l: .4 + Math.random() * .6, m: .93, c }) } }
  /* ---------- kadr ---------- */
  resize() { const w = this.host.clientWidth, h = this.host.clientHeight, r = Math.min(2, devicePixelRatio || 1); if (!w || !h) return false; if (w === this.W && h === this.H && r === this.R) return true; this.W = w; this.H = h; this.R = r; for (const c of [this.back, this.front]) { c.width = Math.round(w * r); c.height = Math.round(h * r) } return true }
  start() { if (this.on || !this.resize()) return; this.on = true; let last = performance.now(); const f = now => { if (!this.on) return; const dt = Math.min(.05, (now - last) / 1000); last = now; this.tick(dt); this.raf = requestAnimationFrame(f) }; this.raf = requestAnimationFrame(f) }
  stop() { this.on = false; cancelAnimationFrame(this.raf); for (const a of this.anims.splice(0)) a.res(false) }
  still() { if (this.resize()) { this.snap(); this.tick(0) } }
  tick(dt) {
    this.t += dt; const c = this.cam, u = this.user
    for (let i = this.anims.length - 1; i >= 0; i--) if (this.anims[i].step(dt)) this.anims.splice(i, 1)
    for (let s = dt, h; s > 0; s -= h) { h = Math.min(s, .016); for (const [p, v, q] of [['x', 'vx', 'tx'], ['y', 'vy', 'ty'], ['z', 'vz', 'tz']]) { const w = c.w; c[v] += (w * w * (c[q] - c[p]) - 2 * w * c[v]) * h; c[p] += c[v] * h } }
    const e = 1 - Math.exp(-dt * 5); for (const k of ['x', 'y', 'z']) u[k] += ((u['t' + k] ?? (k === 'z' ? 1 : 0)) - u[k]) * (dt ? e : 1); this.par.x += (this.par.tx - this.par.x) * e; this.par.y += (this.par.ty - this.par.y) * e
    const br = this.idle && dt ? 1 : 0; this.cx = c.x + u.x + Math.sin(this.t * .31) * 7 * br; this.cy = c.y + u.y + Math.cos(this.t * .37) * 4 * br; this.cz = c.z * u.z
    const far = this.cz < (this.farAt || .6); if (far !== this.far) { this.far = far; this.host.classList.toggle('far', far) } const iz = clamp(.84 / this.cz, 1, 2.3); if (Math.abs(iz - (this.iz || 0)) > .02) { this.iz = iz; this.host.style.setProperty('--iz', iz.toFixed(2)) }
    this.pose(far)
    this.draw(dt)
  }
  pose(far) {
    for (const n of this.N.values()) { if (!n.el) continue; const s = this.cz * (1 + n.d * .00045) / U, rx = clamp((n.x - this.cx) * this.cz / this.W, -.6, .6), ry = clamp((n.y - this.cy) * this.cz / this.H, -.6, .6), a = far ? 15 : 7
      n.el.style.transform = `translate3d(${this.sx(n.x, n.d).toFixed(2)}px,${this.sy(n.y, n.d).toFixed(2)}px,0) translate(-50%,-50%) perspective(1100px) rotateY(${(-rx * a + this.par.x * 1.6).toFixed(2)}deg) rotateX(${(ry * a * .7 - this.par.y * 1.3).toFixed(2)}deg) scale(${s.toFixed(4)})` }
  }
  path(x, c, t0 = 0, t1 = 1) { const n = Math.max(2, Math.ceil(34 * (t1 - t0))); x.beginPath(); for (let i = 0; i <= n; i++) { const [a, b] = bez(c, lerp(t0, t1, i / n)); i ? x.lineTo(this.sx(a), this.sy(b)) : x.moveTo(this.sx(a), this.sy(b)) } }
  draw(dt) {
    const { g, f, W, H, R } = this, z = this.cz; g.setTransform(R, 0, 0, R, 0, 0); g.clearRect(0, 0, W, H); f.setTransform(R, 0, 0, R, 0, 0); f.clearRect(0, 0, W, H)
    // pol: uzoqda turgan nuqtali tekislik, kameradan sekinroq siljiydi (chuqurlik hissi)
    const gs = 44, q = .62 * z, ox = ((W / 2 - this.cx * q) % (gs * q) + gs * q) % (gs * q), oy = ((H / 2 - this.cy * q) % (gs * q) + gs * q) % (gs * q), st = gs * q; if (st > 7) { g.fillStyle = 'rgba(160,190,245,.2)'; for (let x = ox; x < W; x += st) for (let y = oy; y < H; y += st) g.fillRect(x, y, 1.2, 1.2) }
    g.lineJoin = 'round'; const live = new Map(this.flows.map(x => [x.L.id, x])), foc = this.focusIds
    for (const l of this.lanes.values()) { g.lineCap = 'round'
      const near = !foc || (foc.includes(l.a.id) && foc.includes(l.b.id)), a = near ? 1 : .3
      this.path(g, l.c); g.strokeStyle = `rgba(10,11,13,${.75 * a})`; g.lineWidth = 7 * Math.max(.5, z); g.stroke(); g.strokeStyle = `rgba(128,160,215,${.34 * a})`; g.lineWidth = Math.max(1, 1.7 * z); g.stroke()
      const e = l.c, [hx, hy] = [this.sx(e[6]), this.sy(e[7])], an = Math.atan2(e[7] - e[5], e[6] - e[4]), h = 6.5 * Math.max(.62, z); g.fillStyle = `rgba(150,182,236,${.75 * a})`; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx - h * 1.5 * Math.cos(an - .42), hy - h * 1.5 * Math.sin(an - .42)); g.lineTo(hx - h * 1.5 * Math.cos(an + .42), hy - h * 1.5 * Math.sin(an + .42)); g.fill()
      if ((this.idle || near) && !live.has(l.id)) { const t = (this.t * .16 + l.ph) % 1, [x, y] = bez(l.c, t), s = (this.idle ? 13 : 9) * Math.max(.6, z), al = Math.sin(Math.PI * t) * (this.idle ? .9 : .4); g.globalAlpha = al; g.drawImage(glow('#8fb8ff'), this.sx(x) - s, this.sy(y) - s, s * 2, s * 2); g.globalAlpha = 1 } // kabelda sokin trafik
    }
    // faol kabel: yorug‘lik xabar bilan birga yuradi va keyin so‘nadi
    for (let i = this.flows.length - 1; i >= 0; i--) { const fl = this.flows[i]; if (fl.dead) { fl.a -= dt * 1.5; if (fl.a <= 0) { this.flows.splice(i, 1); continue } }
      const k = rgb(fl.c), T = fl.t, n = 14; g.globalCompositeOperation = 'lighter'; g.lineCap = 'butt'
      for (let j = 0; j < n; j++) { const t0 = T * j / n, t1 = T * (j + 1) / n; this.path(g, fl.L.c, t0, t1); const al = fl.a * (.12 + .88 * Math.pow((j + 1) / n, 2.2)); g.strokeStyle = `rgba(${k},${(al * .28).toFixed(3)})`; g.lineWidth = 11 * Math.max(.6, z); g.stroke(); g.strokeStyle = `rgba(${k},${al.toFixed(3)})`; g.lineWidth = 2.6 * Math.max(.6, z); g.stroke() }
      if (!fl.dead && fl.x != null) { const s = 92 * Math.max(.7, z); g.globalAlpha = .3 * (fl.op ?? 1); g.drawImage(glow(fl.c), this.sx(fl.x) - s, this.sy(fl.y) - s, s * 2, s * 2); g.globalAlpha = 1 } g.globalCompositeOperation = 'source-over' }
    f.globalCompositeOperation = g.globalCompositeOperation = 'lighter'
    for (let i = this.rings.length - 1; i >= 0; i--) { const r = this.rings[i]; r.t += dt * 1.5; if (r.t >= 1) { this.rings.splice(i, 1); continue } const q = out3(r.t); f.strokeStyle = `rgba(${rgb(r.c)},${(.75 * (1 - r.t)).toFixed(3)})`; f.lineWidth = 2.4 * (1 - r.t) + .4; f.beginPath(); f.arc(this.sx(r.x), this.sy(r.y), (6 + 58 * q) * r.p * Math.max(.6, z), 0, 6.283); f.stroke() }
    for (let i = this.dots.length - 1; i >= 0; i--) { const d = this.dots[i]; d.l -= dt * 1.25; if (d.l <= 0) { this.dots.splice(i, 1); continue } const m = Math.pow(d.m, dt * 60); d.vx *= m; d.vy *= m; d.x += d.vx * dt; d.y += d.vy * dt; const s = d.r * 3.4 * Math.max(.7, z), q = d.b ? g : f; q.globalAlpha = Math.min(1, d.l * 1.7); q.drawImage(glow(d.c), this.sx(d.x) - s, this.sy(d.y) - s, s * 2, s * 2) }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; f.globalAlpha = 1; f.globalCompositeOperation = 'source-over'
  }
}
