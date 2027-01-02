/* Simulyatsiyaning 3D sahnasi: studiya polida haqiqiy qurilmalar, orasida kabellar. Xabar — karta: qurilmadan chiqadi, kabel bo‘ylab yuguradi, narigi qurilmaga kiradi.
   Bitta kanvas va bitta videokarta konteksti hamma simulyatsiyalarga xizmat qiladi: ekrandagi sahna uni oladi, qolganlarida oxirgi kadr suratday turadi. */
import { Quaternion, Matrix4, RepeatWrapping, Vector3 } from 'three'
import { World, bez, clamp, lerp, mj, out3, TINT } from '../kino/world.js'
import { AWAY, B34, RIGHT, Stage, hash, loadTex, spring, ss } from '../film/sahna.js'
import { Cable, Pools } from '../film/kabel.js'
import { Badge, Slab, paint } from '../film/karta.js'
import { Jihoz, ISSIQ, QIZIL, rgb } from './jihozlar.js'
import { Ombor } from './ombor.js'
import { cut, ft, ikon, rr } from './yuzlar.js'
import { POL, RZ, devor, ichida, razyom, sigim } from './ulanish.js'
const PX = 5.2, SE = B34, DEV = 166, V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), _q = new Quaternion(), _m = new Matrix4(), _a = V(), _b = V(), _c = V()
const over = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]))
const SETS = [[{ pw: 212, gx: 88, gy: 22, k: .8 }, { pw: 212, gx: 54, gy: 14, k: .6 }, { pw: 200, gx: 40, gy: 10, k: .5 }, { pw: 185, gx: 34, gy: 4, k: .35 }, { pw: 172, gx: 30, gy: -4, k: .4 }, { pw: 200, gx: 50, gy: 8, k: .5, H0: 460 }, { pw: 190, gx: 36, gy: 8, k: .5, W0: 860, H0: 600 }, { pw: 180, gx: 40, gy: 16, k: .3, W0: 800, H0: 420 }],
  [{ pw: 205, gx: 16, gy: 18, k: .8 }, { pw: 190, gx: 6, gy: 6, k: .8 }, { pw: 170, gx: 6, gy: 6, k: .6 }, { pw: 165, gx: 0, gy: 0, k: .4 }, { pw: 150, gx: 8, gy: 0, k: .5 }, { pw: 160, gx: 10, gy: 10, k: .4, H0: 760 }, { pw: 190, gx: 12, gy: 26, k: .7, W0: 480, H0: 1050 }, { pw: 175, gx: 4, gy: 34, k: .7, W0: 440, H0: 1150 }, { pw: 165, gx: 22, gy: 20, k: .6, W0: 520, H0: 980 }]]
const back = t => { const c = 1.45; t = clamp(t, 0, 1) - 1; return 1 + t * t * ((c + 1) * t + c) }
let one = null
function studiya() {
  if (one) return one; const cv = document.createElement('canvas'), h = document.createElement('div'); cv.className = 'kn-c kn-gl'; h.style.cssText = 'position:fixed;left:-4000px;top:0;width:640px;height:420px'; document.body.append(h); h.append(cv)
  const S = new Stage(cv, h); S.backdrop(); S.bu.dk.value = .70; new Pools(S, 46); S.lim = { z: [.45, 5], yaw: [-1e9, 1e9], pitch: [-25, 48] }; one = { S, h, ombor: new Ombor(S), owner: null, wait: new Set(), all: new Set() }; S.idle = true; S.fns = [dt => one && one.owner && one.owner.tick(dt)]; S.start()
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); const o = one; one = null; for (const w of [...o.all]) { w.gone = true; w.o.lost && w.o.lost() } cancelAnimationFrame(S.raf) }); return one
}
const enc = s => { const A = '01#%&$@/\\{}<>*+=x9f'; let o = ''; for (let i = 0; i < s.length; i++) o += s[i] === ' ' ? ' ' : A[(hash(i * 7.3 + s.length) * A.length) | 0]; return o }
/** xabar kartasining yuzi: belgi, nomi, mazmuni */
function xabar(m, hex, o = {}) {
  const x0 = (xabar.c = xabar.c || document.createElement('canvas')).getContext('2d'), L = String(m.l || ''), I = o.i != null ? o.i : m.i && m.i !== m.l ? String(m.i) : ''; x0.font = ft(700, 17); const a = x0.measureText(L).width; x0.font = ft(500, 13.5, 1); const b = I ? x0.measureText(I).width : 0, w = clamp(Math.max(a, b) + 72, 122, 292), h = 54
  return { w, h, t: paint(w, h, 2.6, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, o.bad ? '#fff3f1' : '#ffffff'); g.addColorStop(1, o.bad ? '#ffd9d3' : '#e9edf3'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.textBaseline = 'middle'; rr(x, 9, 9, 36, 36, 10, o.bad ? '#e0392b' : hex); ikon(x, o.bad ? 'x' : o.lock ? 'lock' : m.icon || (m.enc ? 'lock' : 'mailS'), 17, 17, 20, '#14100c', 2.3); x.fillStyle = '#10141b'; x.font = ft(700, 17); x.fillText(cut(x, L, W - 62), 54, I ? 19.5 : 28); if (I) { x.fillStyle = o.bad ? '#a8261a' : '#4d5868'; x.font = ft(o.bad ? 600 : 500, 13.5, !o.bad); x.fillText(cut(x, I, W - 62), 54, 38.5) } }, { aniso: 8 }) }
}
export class Dunyo extends World {
  init() {
    const st = (this.st = studiya()); this.S = st.S; this.ombor = st.ombor; st.all.add(this); this.D = new Map(); this.K = new Map(); this.P = []; this.rip = []; this.hand = { z: 1, yaw: 0, pitch: 0, x: 0, y: 0 }; this.want = { ...this.hand }; this.pitch0 = 0; this.cards = new Set(); this.g2 = this.back.getContext('2d'); this.back.style.visibility = 'hidden'; if (import.meta.env.DEV) window.__dn = this
  }
  tint(c) { return TINT[c] || (c && c[0] === '#' ? c : TINT.blue) }
  yer() { const st = this.st; if (!st.yt) { st.yt = this.S.bu.ref.value || null; loadTex('./qurilma/yer.webp', { data: true, mip: false }).then(t => { t.wrapS = RepeatWrapping; st.ytx = t; for (const w of st.all) for (const d of w.D.values()) if (d.kind === 'globus' && d.m) d.m.g.traverse(o => o.material && o.material.uniforms && o.material.uniforms.map && o.material.uniforms.ax && (o.material.uniforms.map.value = t)) }) } return st.ytx || null }
  /** pol koordinatasi: x — o‘ngga, y — uzoqqa (birlik) */
  floor(x, y, o = V()) { return o.copy(RIGHT).multiplyScalar(x).addScaledVector(AWAY, y) }
  to2(dx, dy) { return [dx * RIGHT.x + dy * RIGHT.y, dx * AWAY.x + dy * AWAY.y] }
  Y(y) { return -y / PX / SE }
  /* ---------- joylashuv ---------- */
  setNodes(list, pairs, narrow) {
    const nw = this.narrow !== narrow; this.narrow = narrow; this.pairs = pairs; this.list = list; this.sn = true; this.lk = 0; this.tuned = ''; this.layout(nw || !this.P0 ? SETS[+!!narrow][0] : this.P0); this.sync(); this.link(); if (this.full && this.st.owner === this) this.tune()
  }
  /** P: pw — ustun eni, gx/gy — oraliq, k — yoyish, W0/H0 — maydon nisbati */
  layout(P) {
    if (this.o.exact) { this.P0 = P; for (const n of this.list) { const e = this.N.get(n.id) || {}, h = DEV + 44; this.N.set(n.id, { ...e, id: n.id, icon: n.icon, c: n.c, src: n, d: 0, w: 300, card: 44, h, x: n.x, y: n.y - DEV * .70 + h / 2, gy: n.y }) } for (const id of [...this.N.keys()]) if (!this.list.some(n => n.id === id)) this.N.delete(id); return }
    const { list, narrow } = this, { pw, gx, gy, k: KR, W0 = narrow ? 560 : 1000, H0 = narrow ? 900 : 560 } = P; let z = .8; this.P0 = P
    for (let pass = 0; pass < 2; pass++) {
      const L = list.map(n => { const rows = Math.min(6, n.rows || 0), card = (n.sub ? 42 : 25) / z + (rows ? (rows * 21 + 7) / z : 0); return { id: n.id, icon: n.icon, c: n.c, src: n, d: 0, x: ((narrow && n.mx != null ? n.mx : n.x) / 100) * W0, y: ((narrow && n.my != null ? n.my : n.y) / 100) * H0, w: 212, card, h: DEV + card } })
      let k = .4; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], r = Math.max(Math.abs(a.x - b.x) / (pw + gx), Math.abs(a.y - b.y) / ((a.h + b.h) / 2 + gy)); if (r > .02) k = Math.max(k, KR / r) } k = Math.min(k, 2.4); for (const n of L) { n.x *= k; n.y *= k }
      for (let q = 0; q < 50; q++) { let hit = false; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], dx = b.x - a.x, dy = b.y - a.y, px = pw + gx - Math.abs(dx), py = (a.h + b.h) / 2 + gy - Math.abs(dy); if (px <= .5 || py <= .5) continue; hit = true; if (px / (pw + gx) <= py / (a.h + gy)) { const s = (dx < 0 ? -1 : 1) * px / 2; a.x -= s; b.x += s } else { const s = (dy < 0 ? -1 : 1) * py / 2; a.y -= s; b.y += s } } if (!hit) break }
      for (const n of L) { const e = this.N.get(n.id) || {}; this.N.set(n.id, { ...e, ...n, gy: n.y - n.h / 2 + DEV * .70 }) } for (const id of [...this.N.keys()]) if (!L.some(n => n.id === id)) this.N.delete(id)
      if (this.W) z = clamp(this.zoomFor(this.bounds([...this.N.keys()]), 1.2), .4, 1.2)
    }
  }
  /** bir necha joylashuv sinab ko‘riladi: qurilmalar iloji boricha katta, yozuvlar esa hech narsaning ustiga tushmasin */
  tune() {
    if (this.o.exact) { if (this.W && this.st.owner === this) { this.frame(this.focusIds); this.lk = 0 } return }
    if (!this.full || !this.W || this.st.owner !== this) return; const sg = [Math.round(this.W / 40), Math.round(this.H / 40), [...this.N.keys()].join()].join('|'); if (sg === this.tuned) return; this.tuned = sg; const F = document.fonts; if (F && F.status !== 'loaded' && !this.ft) { this.ft = true; F.ready.then(() => { if (this.gone || this.dead || this.anims.length) return; this.tuned = ''; this.tune() }) }
    const ids = this.focusIds, cam = { ...this.cam }, hand = { ...this.S.hand }, yw = this.yw, ya = this.yaw; Object.assign(this.S.hand, { z: 1, yaw: 0, pitch: 0, x: 0, y: 0 }); this.yaw = this.yw = 0; let best = null, bs = -1e9; this.fit = null; this.calm = true; for (const d of this.D.values()) d.dz = 0; const put = P => { this.layout(P); for (const n of this.N.values()) { n.dev = this.D.get(n.id); n.dev && n.dev.put(n.x / PX, this.Y(n.gy)) } this.frame(null); this.snap() }
    for (const P of SETS[+!!this.narrow]) { put(P); this.squeeze(2); this.lk = 0; this.pose(); const s = this.cz * 1000 - this.clash() * 1.25 - this.tartib() * 90; if (s > bs) { bs = s; best = P } }
    put(best); this.link(); this.squeeze(); this.calm = false; Object.assign(this.S.hand, hand); this.lk = 0; this.sn = true; this.pose(); if (ids) { Object.assign(this.cam, cam); this.yaw = ya; this.yw = yw; this.frame(ids) }
  }
  /** umumiy ko‘rinish: qurilmalar ham, yozuvlar ham sahnaga to‘liq sig‘sin va o‘rtada tursin */
  squeeze(N = 4) {
    const f = this.fit = { s: 1, x: 0, y: 0 }, W = this.W, y0 = this.o.head || 14, y1 = this.H - Math.max(9, (this.o.foot || 26) - 13)
    for (let i = 0; i <= N; i++) {
      this.frame(null); this.snap(); if (i === N) break; this.sn = true; this.lk = 0; this.pose(); let a = 1e9, b = 1e9, c = -1e9, d = -1e9
      for (const n of this.N.values()) { if (!n.el || !n.bx) continue; const q = n.bx, x = n.px + (n.tx || 0), y = n.py + (n.ty || 0), w = (n.lw || 0) / 2, i = (q[2] - q[0]) * .02; a = Math.min(a, q[0] + i, x - w); c = Math.max(c, q[2] - i, x + w); b = Math.min(b, q[1] + (q[3] - q[1]) * .03, y); d = Math.max(d, q[3], y + (n.lh || 0)) }
      if (c < a) return; const k = Math.min((W - 18) / (c - a), (y1 - y0) / (d - b)), z = this.cam.tz; f.x += ((a + c) / 2 - W / 2) / z; f.y += ((b + d) / 2 - (y0 + y1) / 2) / z; if (k < .995 || (k > 1.03 && z < 1.15)) f.s = clamp(f.s * (k < 1 ? k : 1 + (k - 1) * .8), .6, 1.5); else if (i) break
    }
  }
  /** muallif qo‘ygan tartib buzilgan joylar soni: chapdagi o‘ngga o‘tib qolgan yoki bir qatordagilar tarqab ketgan */
  tartib() { const L = [...this.N.values()], X = n => (this.narrow && n.src.mx != null ? n.src.mx : n.src.x), Y = n => (this.narrow && n.src.my != null ? n.src.my : n.src.y); let o = 0; L.forEach((a, i) => { for (let j = i + 1; j < L.length; j++) { const b = L[j], ox = X(b) - X(a), oy = Y(b) - Y(a), dx = b.x - a.x, dy = b.gy - a.gy; if (Math.abs(ox) >= 5 && ox * dx < 0 && Math.abs(dx) > 20) o++; if (Math.abs(oy) >= 8 && oy * dy < 0 && Math.abs(dy) > 20) o++; if (Math.abs(oy) < 4 && Math.abs(dy) > 60) o += .5 } }); return o }
  /** yozuvlarning boshqa narsalar bilan ustma-ust tushgan yuzasi (piksel²) */
  clash() { const L = [...this.N.values()].filter(n => n.el && n.bx && n.lw); let o = 0; const lab = n => { const x = n.px + (n.tx || 0), y = n.py + (n.ty || 0); return [x - n.lw / 2, y, x + n.lw / 2, y + n.lh] }; L.forEach((a, i) => { const l = lab(a); L.forEach((b, j) => { if (i === j) return; if (i < j) o += over(l, lab(b)) * 1.4 + over(a.sb, b.sb) * 1.1; o += over(l, b.sb) }); o += a.lw * a.lh - over(l, [2, this.o.head || 14, this.W - 2, this.H - 4]) }); return o }
  sync() {
    for (const [id, d] of this.D) if (!this.N.has(id)) { d.dispose(); this.D.delete(id) } let i = 0
    for (const n of this.N.values()) { let d = this.D.get(n.id); if (d && d.key !== n.icon + n.c) { d.dispose(); this.D.delete(n.id); d = null } if (!d) { d = new Jihoz(this, n.src); d.ord = i++; this.D.set(n.id, d); if (this.inf && this.inf[n.id]) d.set(this.inf[n.id]) } d.put(n.x / PX, this.Y(n.gy)); n.dev = d }
  }
  /** qurilma yuklandi: kabellar uning haqiqiy o‘lchamiga ulanadi */
  loaded(d) { if (this.st.owner !== this) this.out1(d); clearTimeout(this.lt); this.lt = setTimeout(() => { if (this.gone || this.dead) return; this.link(); if (this.full && this.st.owner === this) this.tune(); if (!this.on && this.W) this.still() }, 30); const A = [...this.D.values()], n = A.filter(x => x.ready || x.fail).length; this.o.load && this.o.load(n, A.length); if (n === A.length && !this.full) { this.full = true; this.o.ready && this.o.ready() } }
  /** devordagi ulanish joyi; l — razyom uchining joylashuv tekisligidagi o‘rni, d — simning chiqish yo‘nalishi */
  wall(n, side, off = 0) { const d = n.dev, w = devor(d.F, d.s, side, off), [r, a] = this.to2(w.x + w.nx * RZ, w.y + w.ny * RZ), [u, v] = this.to2(w.nx, w.ny); w.l = [n.x + r * PX, n.gy - a * PX * SE]; w.d = [u, -v * SE]; return w }
  path(A, B, bend) { const p = A.l, q = B.l, D = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, d = clamp(D * .42, 26, 250), nx = -(q[1] - p[1]) / D * bend, ny = (q[0] - p[0]) / D * bend; return [p[0], p[1], p[0] + A.d[0] * d + nx, p[1] + A.d[1] * d + ny, q[0] + B.d[0] * d + nx, q[1] + B.d[1] * d + ny, q[0], q[1]] }
  /** kabel yo‘li: har bir sim qurilmaning eng qulay devoridan chiqadi, boshqa qurilma va yozuvlar ustidan o‘tmaydi, iloji bo‘lsa boshqa simni kesmaydi */
  route(pairs) {
    this.lanes.clear(); const N = [...this.N.values()].filter(n => n.dev), seen = new Set(), E = [], W = new Map(), M = 26, SD = ['r', 'l', 'f', 'b'], inn = (r, x, y) => x > r[0] && x < r[2] && y > r[1] && y < r[3]
    const R = new Map(N.map(n => { const d = n.dev, b = d.hi ? d.box2 || (d.box2 = d.sides()) : { x: 15, y: 11, cx: 0, cy: 0 }, x = n.x + b.cx * PX, y = n.gy - b.cy * PX * SE, hx = b.x * PX + 9, hy = b.y * PX * SE + 8, tp = d.hi ? d.top * .83 * PX : 90, l = this.narrow ? 76 : 86; return [n, { up: [x - hx * .8, y - tp, x + hx * .8, y - hy], lab: [n.x - l, y + hy + 4, n.x + l, n.y + n.h / 2] }] }))
    for (const [p, q] of pairs) { if (p === q) continue; const a = this.N.get(p), b = this.N.get(q); if (!a || !b || !a.dev || !b.dev) continue; const k = p < q ? p + '|' + q : q + '|' + p; if (seen.has(k)) continue; seen.add(k); E.push(p < q ? { k, a, b } : { k, a: b, b: a }) }
    E.sort((x, y) => Math.hypot(x.b.x - x.a.x, x.b.gy - x.a.gy) - Math.hypot(y.b.x - y.a.x, y.b.gy - y.a.gy))
    const use = (n, s) => { const k = n.id + s; if (!W.has(k)) W.set(k, []); return W.get(k) }, line = c => { const L = []; for (let i = 0; i <= 12; i++) L.push(bez(c, i / 12)); return L }, side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    const cross = (A, B) => { let n = 0; for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) if (side(A[i], A[i + 1], B[j]) * side(A[i], A[i + 1], B[j + 1]) < 0 && side(B[j], B[j + 1], A[i]) * side(B[j], B[j + 1], A[i + 1]) < 0) n++; return n }
    const rate = (e, A, B, bend, top) => {
      const c = this.path(A, B, bend); let h = Math.abs(bend) * .6, len = 0, px = c[0], py = c[1]
      for (let i = 1; i < M; i++) { const t = i / M, [x, y] = bez(c, t); len += Math.hypot(x - px, (y - py) * 1.25); px = x; py = y; for (const n of N) { const r = R.get(n), own = n === e.a || n === e.b, wx = (x - n.x) / PX, wy = -(y - n.gy) / PX / SE; if (ichida(n.dev.F, n.dev.s, wx * RIGHT.x + wy * AWAY.x, wx * RIGHT.y + wy * AWAY.y, own ? .6 : 2.2)) h += 210; else if (inn(r.lab, x, y)) h += own ? 46 : 64; else if (!own && inn(r.up, x, y)) h += 24 } if (h + len > top) return [1e9, c] }
      const L = line(c); for (const q of E) if (q !== e && q.L) h += cross(L, q.L) * 150; return [h + len, c, L]
    }
    const pick = (e, sa, sb) => { let best = null, cost = 1e9; for (const u of sa) for (const v of sb) { const oa = e.oa || 0, ob = e.ob || 0, A = this.wall(e.a, u, oa), B = this.wall(e.b, v, ob), pen = (e.a.dev.F.p[u] || 0) + (e.b.dev.F.p[v] || 0) + (sa.length > 1 ? use(e.a, u).length * 46 : 0) + (sb.length > 1 ? use(e.b, v).length * 46 : 0); for (const bend of [0, 30, -30, 70, -70, 130, -130]) { const [h, c, L] = rate(e, A, B, bend, cost - pen); if (h + pen < cost) { cost = h + pen; best = { u, v, A, B, c, L } } } } return best }
    for (const e of E) { const b = pick(e, SD, SD); if (!b) continue; Object.assign(e, b); use(e.a, e.u).push([e, 'oa']); use(e.b, e.v).push([e, 'ob']) }
    /* bitta devorga bir nechta sim kirsa: yonma-yon, narigi uchining joyiga qarab tartiblanadi */
    for (const [, L] of W) { if (L.length < 2) continue; const [e0, k0] = L[0], n = k0 === 'oa' ? e0.a : e0.b, s = k0 === 'oa' ? e0.u : e0.v, w0 = this.wall(n, s, -1).l, w1 = this.wall(n, s, 1).l, ux = w1[0] - w0[0], uy = w1[1] - w0[1], at = ([e, k]) => { const c = e.c, p = k === 'oa' ? bez(c, .45) : bez(c, .55); return p[0] * ux + p[1] * uy }; L.sort((a, b) => at(a) - at(b)); const st = Math.min(5.4, sigim(n.dev.F, n.dev.s, s) / (L.length - 1 || 1)); L.forEach(([e, k], i) => { e[k] = (i - (L.length - 1) / 2) * st }) }
    for (const e of E) if (e.c && (e.oa || e.ob)) Object.assign(e, pick(e, [e.u], [e.v]) || {})
    for (const e of E) if (e.c) this.lanes.set(e.k, e)
  }
  link() {
    this.route(this.pairs || []); const keep = new Set()
    for (const e of this.lanes.values()) {
      const { k, a, b, A, B, c } = e, sig = [...c, A.z, B.z, e.oa || 0, e.ob || 0].map(v => v.toFixed(1)).join(); keep.add(k); let q = this.K.get(k); if (q && q.sig === sig) continue; const g = q ? q.g : 0; if (q) this.cut(q)
      const O = [[this.floor(a.x / PX, this.Y(a.gy)), A], [this.floor(b.x / PX, this.Y(b.gy)), B]], R = [], put = (i, t) => { const [o, w] = O[i]; R.push(V(o.x + w.x + w.nx * t, o.y + w.y + w.ny * t, w.z)) }; for (let i = 0; i <= 5; i++) put(0, lerp(-.5, RZ, i / 5)); const m0 = R.length; for (let i = 1; i < 96; i++) { const [x, y] = bez(c, i / 96); R.push(this.floor(x / PX, this.Y(y)).setZ(POL)) } const m1 = R.length; for (let i = 0; i <= 5; i++) put(1, lerp(RZ, -.5, i / 5))
      const S = [0]; for (let i = 1; i < R.length; i++) S.push(S[i - 1] + Math.hypot(R[i].x - R[i - 1].x, R[i].y - R[i - 1].y)); const s0 = S[m0 - 1], s1 = S[m1], h = (s1 - s0) * .5, da = Math.min(h, clamp(A.z * 2.4, 3, 15)), db = Math.min(h, clamp(B.z * 2.4, 3, 15)); for (let i = m0; i < m1; i++) R[i].z = POL + (A.z - POL) * (1 - ss(0, da, S[i] - s0)) + (B.z - POL) * (1 - ss(0, db, s1 - S[i]))
      let len = 0; S.length = 1; for (let i = 1; i < R.length; i++) { len += R[i].distanceTo(R[i - 1]); S.push(len) } const P = [], K = 170; let j = 0; for (let i = 0; i <= K; i++) { const s = len * i / K; while (j < R.length - 2 && S[j + 1] < s) j++; P.push(R[j].clone().lerp(R[j + 1], (s - S[j]) / Math.max(1e-6, S[j + 1] - S[j]))) }
      const pl = [0, 1].map(i => { const [o, w] = O[i]; return razyom(this.S, { ...w, x: o.x + w.x, y: o.y + w.y }) }); q = { k, sig, g, pl, c: new Cable(this.S, null, POL, P, len), ids: [a.id, b.id], ph: hash(k.length * 3.1 + k.charCodeAt(0)) }; q.parts = [q.c.sh, q.c.mesh, ...pl]; q.nx = q.c.mesh.geometry.index.count; this.K.set(k, q); if (this.st.owner === this) this.S.scene.add(...pl); else this.off1(q)
    }
    for (const [k, q] of this.K) if (!keep.has(k)) { this.cut(q); this.K.delete(k) }
  }
  on1(q) { this.S.scene.add(...q.parts) }
  off1(q) { for (const m of q.parts) m.removeFromParent() }
  cut(q) { this.off1(q); for (const m of q.parts) { if (!q.pl.includes(m)) m.geometry.dispose(); m.material.dispose() } }
  cab(a, b) { const k = a < b ? a + '|' + b : b + '|' + a, q = this.K.get(k); return q ? { q, c: q.c, rev: q.ids[0] !== a } : null }
  /* ---------- kanvasni olish va qaytarish ---------- */
  in1(d) { if (d.m) { this.S.scene.add(d.m.g); if (!this.S.models.includes(d.m)) this.S.models.push(d.m) } }
  out1(d) { if (d.m) { d.m.g.removeFromParent(); const i = this.S.models.indexOf(d.m); if (i >= 0) this.S.models.splice(i, 1) } }
  take() {
    const st = this.st, S = this.S; if (st.owner === this) { S.attach(this.host); S.idle = false; return } const p = st.owner; if (p) p.freeze(); st.owner = this; S.attach(this.host); S.hand = this.hand; S.want = this.want; S.pad = 0; S.models.length = 0
    for (const d of this.D.values()) this.in1(d); for (const q of this.K.values()) this.on1(q); this.back.style.visibility = 'hidden'; S.idle = false; this.tune()
  }
  /** oxirgi kadr suratga olinadi va kanvas bo‘shatiladi */
  freeze() {
    const st = this.st, S = this.S; if (st.owner !== this) return; this.shot(); this.on = false; for (const a of this.anims.splice(0)) a.res(false); this.wipe(); st.owner = null; S.idle = true; for (const d of this.D.values()) this.out1(d); for (const q of this.K.values()) this.off1(q)
  }
  shot() { const c = this.S.r.domElement, B = this.back; if (!this.W) return; try { this.S.frame(0); B.width = c.width; B.height = c.height; this.g2.drawImage(c, 0, 0); B.style.visibility = 'visible' } catch { /* kanvas bo‘sh */ } }
  start(force) { const st = this.st; if (this.gone || this.dead) return; this.resize(); if (!this.W) return; if (st.owner && st.owner !== this && !force && st.owner.on) { st.wait.add(this); return this.still() } st.wait.delete(this); this.take(); this.on = true }
  stop() { const st = this.st; st.wait.delete(this); if (st.owner === this) { this.freeze(); const n = [...st.wait].pop(); if (n) { st.wait.delete(n); setTimeout(() => !st.owner && !n.dead && n.start(), 0) } } this.on = false }
  /** navbatda turgan sahna uchun bitta kadr */
  still() { const st = this.st, S = this.S, p = st.owner; if (this.dead || this.gone || !this.resize() || p === this) return; const on = p && p.on; if (p) { const h = p.host; p.shot(); st.owner = null; for (const d of p.D.values()) p.out1(d); for (const q of p.K.values()) p.off1(q); void h } this.take(); this.snap(); for (const d of this.D.values()) { d.born = 0 } for (const q of this.K.values()) q.g = 1; this.tick(.016); this.shot(); this.freeze(); if (p && !p.dead) { p.take(); p.on = on } }
  resize() { const w = this.host.clientWidth, h = this.host.clientHeight; if (!w || !h) return false; this.W = w; this.H = h; return true }
  /* ---------- kamera ---------- */
  snap() { super.snap(); const c = this.cam; this.cx = c.x; this.cy = c.y; this.cz = c.z }
  bounds(ids) { const b = super.bounds(ids); b.y0 += 14; b.h -= 14; b.y += 7; return b }
  zoomFor(b, max = 1.5) { const px = this.narrow ? 12 : 34; return clamp(Math.min((this.W - px * 2) / b.w, (this.H - (this.o.head || 14) - (this.o.foot || 26) - (this.up || 0)) / b.h), .16, max) }
  aim(x, y, z, w = 3) { const c = this.cam; c.tx = x; c.ty = y + ((this.o.foot || 26) - (this.o.head || 14) - (this.up || 0)) / 2 / z; c.tz = z; c.w = w }
  frame(ids, w = 2.4) { const list = ids && ids.length ? ids.filter(i => this.N.has(i)) : [...this.N.keys()]; this.focusIds = ids && ids.length ? list : null; for (const [id, d] of this.D) d.dimT = this.focusIds && !list.includes(id) ? .34 : 1; if (!list.length) return; if (this.o.exact && !this.focusIds) { const [a, b] = this.o.exact, c = this.cam; c.tx = a / 2; c.ty = b / 2; c.tz = Math.min(this.W / a, this.H / b); c.w = w; this.up = 0; this.yw = 0; return } this.up = this.focusIds ? 40 : 0; const b = this.bounds(list), F = this.focusIds ? null : this.fit, z = F ? Math.min(1.25, this.zoomFor(b, 1.25) * F.s) : this.zoomFor(b, this.focusIds ? 1.4 : 1.25) * (this.focusIds ? .87 : 1); this.aim(b.x + (F ? F.x : 0) - (this.focusIds && !this.narrow ? (this.o.shift || 0) * this.W / z : 0), b.y + (F ? F.y : 0), z, w); this.yw = this.focusIds ? (hash(list.join('').length * 3.7) - .5) * 15 : 0; if (this.focusIds) this.topil(list) }
  follow(a, b) { const z = this.zoomFor(this.bounds([a, b])); return z < (this.narrow ? .66 : .62) ? { z: this.narrow ? .86 : .95 } : null }
  home() { this.S.hand === this.hand ? this.S.home() : Object.assign(this.want, { z: 1, yaw: 0, pitch: 0, x: 0, y: 0 }); this.mvd = false; this.o.moved && this.o.moved(false) }
  turn(dx, dy) { if (this.st.owner !== this) return; this.S.turn(dx * -.34, dy * .24); this.mv() }
  pan(dx, dy) { if (this.st.owner === this) { this.S.pan(dx, dy); this.mv() } }
  zoom(k, nx, ny) { if (this.st.owner === this) { this.S.zoom(k, nx, ny); this.mv() } }
  zm() { return this.want.z }
  /** foydalanuvchi boshqa joyga yaqinlashtirib qo‘ygan bo‘lsa ham, yangi qadam ko‘rinmay qolmaydi: voqea kadrdan tashqarida bo‘lsa, kamera unga qaytadi va qurilmalar to‘liq sig‘adigan darajagacha uzoqlashadi (burilish saqlanadi) */
  topil(ids) {
    const W = this.want, S = this.S; if (this.o.exact || this.st.owner !== this || (Math.abs(W.z - 1) < .02 && Math.hypot(W.x, W.y) < .5)) return
    const c = this.cam, T = this.floor(c.tx / PX, this.Y(c.ty)), vh = this.H / (c.tz * PX), [sa, ca, sb] = S.axes()
    const yoq = (z, x, y) => ids.some(i => { const n = this.N.get(i), d = this.floor(n.x / PX, this.Y(n.gy), _b), X = d.x - T.x - x, Y = d.y - T.y - y; return Math.abs(X * ca + Y * sa) > vh / z * this.W / this.H * .44 || Math.abs((Y * ca - X * sa) * sb) > vh / z * .42 })
    if (!yoq(W.z, W.x, W.y)) return; S.sekin = S.t + 1.2; W.x = W.y = 0; W.z = Math.min(W.z, Math.max(1, this.zoomFor(this.bounds(ids), 9) / c.tz)); this.mv()
  }
  mv() { const m = this.S.moved; if (m !== this.mvd) { this.mvd = m; this.o.moved && this.o.moved(m) } }
  /* ---------- xabar ---------- */
  card(m, hex, o) { const f = xabar(m, hex), b = m.enc ? xabar({ ...m, l: 'Shifrlangan' }, hex, { i: enc(String(m.i || m.l)).slice(0, 26), lock: true }) : m.x ? xabar(m, hex, { bad: true, i: typeof m.x === 'string' ? m.x : 'Rad etildi' }) : null, w = b ? Math.max(f.w, b.w) : f.w; const A = b && b.w !== f.w ? [f, b].map(() => null) : null; let t1 = f.t, t2 = b && b.t; if (A) { const pad = (s, src) => paint(w, 54, 2.6, x => { x.fillStyle = '#f2f4f8'; x.fillRect(0, 0, w, 54); x.drawImage(src.t.image, 0, 0, src.w, 54) }, { aniso: 8 }); t1 = pad(0, f); t2 = pad(1, b) } const U = 9, s = new Slab(this.S, w / U, 54 / U, t1, t1, { r: 1.15, th: .55 }); if (t2) for (const q of [s.front, s.back]) q.material.uniforms.map2.value = t2; s.U = U; s.tx = [t1, t2, f.t, b && b.t].filter(Boolean); this.cards.add(s); void o; return s }
  kill(s) { if (!s || !this.cards.delete(s)) return; s.g.removeFromParent(); s.g.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose() }); for (const t of s.tx) t.dispose() }
  wipe() { for (const s of [...this.cards]) this.kill(s); this.P.length = 0; this.flows.length = 0; this.dots.length = 0 }
  /** karta kameraga qaragan holda; yw, pt — qo‘shimcha burilish */
  pose1(s, p, k, al, yw = 0, pt = 0, rl = 0, c, gl = 1) { const v = this.S.view, f = this.S.far(p), z = s.U / 9 * (this.big || 1) * 9 * this.S.vh / this.S.h * f * k; _m.makeBasis(v.right, v.up, v.dir); _q.setFromRotationMatrix(_m); _q.multiply(_rot(yw, pt, rl)); s.set(p, z, _q, al, gl, c) }
  /** karta qurilma ustida, ekranda uning tepa chetidan balandroqda turadi */
  hov(d, out, o = V()) {
    if (d.f && d.f.inside) return d.mouth(out, o); const S = this.S, v = S.view, k = S.vh / S.h, g = this.big || 1, T = d.m.T, [cx, cy] = S.px(T), r = d.scr || [cx - 60, cy - 60, cx + 60, cy + 30], x = clamp((r[0] + r[2]) / 2, 110 * g, S.w - 110 * g), y = Math.max((this.o.head || 14) + 34 * g, r[1] - 27 * g); return o.copy(T).addScaledVector(v.right, (x - cx) * k).addScaledVector(v.up, (cy - y) * k)
  }
  fly(a, b, { c = TINT.blue, stop, first = true, last = true, msg = {} }, ctx) {
    const L = this.cab(a, b), A = this.D.get(a), B = this.D.get(b); if (!L || !this.on || !A || !B || !A.ready || !B.ready) return null
    const W = this, S = this.S, C = rgb(c), na = this.N.get(a), nb = this.N.get(b), fo = this.follow(a, b), len = L.c.L, D = clamp(len * 15 + 620, 1050, 2500), txt = String(msg.i || '').length + String(msg.l || '').length, T = [first ? 560 : 0, first ? 620 + Math.min(700, txt * 16) : 0, D, last || stop ? 420 : 60, stop ? 1350 : last ? 560 : 0, stop ? 700 : last ? 430 : 0], E = T.reduce((r, v) => (r.push(r[r.length - 1] + v), r), [0]), s = first ? this.card({ ...msg, x: stop ? msg.x || true : 0 }, c) : (this.carry || this.card({ ...msg, x: stop ? msg.x || true : 0 }, c)); this.carry = null; let t = -(fo ? 420 : 260), st = 0, bad = null, em = 0
    if (fo) { this.aim(na.x, na.y, fo.z, 3.2); this.topil([a]) } else this.frame([a, b], 2.8); for (const [id, d] of this.D) d.dimT = id === a || id === b ? 1 : .34
    const at = u => L.c.at(L.rev ? 1 - u : u, V()), dir = L.rev ? -1 : 1, P0 = V(), P1 = V(), run = p => p.addScaledVector(S.view.up, 27 * S.vh / S.h * (this.big || 1))
    return new Promise(res => this.anims.push({ res, step(dt) {
      if (!ctx.alive()) { W.kill(s); W.carry = null; res(false); return true } t += dt * 1000 * ctx.speed.value; if (t < 0) return false
      if (!st) { st = 1; if (first) A.act(.8, 'out', msg) } const out = true
      if (t < E[1]) { const q = t / T[0], e = back(q); A.mouth(out, P0); W.hov(A, out, P1); P0.lerp(P1, out3(q)); W.pose1(s, P0, lerp(.16, 1, e), Math.min(1, q * 2.4), (1 - out3(q)) * -1.15, (1 - q) * .5, 0, C, 1.3 - .3 * q) }
      else if (t < E[2]) { W.hov(A, out, P1); const q = t - E[1]; P1.addScaledVector(S.view.up, Math.sin(q * .0035) * .35); W.pose1(s, P1, 1, 1, Math.sin(q * .0021) * .10, Math.sin(q * .0016) * .06, 0, C, .9) }
      else if (t < E[3]) {
        if (st < 2) { st = 2 } const r = (t - E[2]) / D, u = mj(r), p = at(u), q = at(Math.min(1, u + .02)), k = ss(0, .16, r) * (1 - (last || stop ? 0 : 0)); L.c.hit = [L.rev ? 1 - u : u, dir, C, Math.min(1, r * 7) * Math.min(1, (1 - r) * 9 + .15)]; W.hov(A, out, P1); P0.copy(p); run(P0); const e = first ? ss(0, .20, r) : 1; P1.lerp(P0, e); const sx = clamp(q.clone().sub(p).dot(S.view.right) * 2.6, -1, 1); W.pose1(s, P1, lerp(1, .74, k), 1, sx * .34 * Math.sin(Math.PI * clamp(r, 0, 1)), 0, -sx * .05, C, 1); if (s.front.material.uniforms.mx && msg.enc) s.front.material.uniforms.mx.value = s.back.material.uniforms.mx.value = ss(.02, .16, r) * (1 - ss(.9, 1, r) * (last ? 1 : 0))
        if (fo && ctx.speed.value) { const z = mj(r); W.aim(lerp(na.x, nb.x, z), lerp(na.y, nb.y, z), fo.z, 5) } em += dt * 60 * ctx.speed.value; while (em > 1) { em -= 1; W.P.push({ p: V(p.x + (Math.random() - .5), p.y + (Math.random() - .5), p.z + .4), v: V((Math.random() - .5) * 5, (Math.random() - .5) * 5, 2 + Math.random() * 6), l: .5 + Math.random() * .5, c: C, s: .8 + Math.random() }) }
      } else if (t < E[4]) { const q = (t - E[3]) / T[3]; if (last || stop) { W.hov(B, false, P1); P0.copy(at(1)); run(P0); P0.lerp(P1, out3(q)); W.pose1(s, P0, lerp(.74, 1, back(q)), 1, (1 - q) * .35, 0, 0, C, 1.2); L.c.hit = [L.rev ? 1 - 1 : 1, dir, C, 1 - q] } }
      else if (t < E[5]) {
        W.hov(B, false, P1); const q = t - E[4], r = q / T[4]; if (stop) { if (st < 3) { st = 3; B.act(1.1, 'in', { ...msg, stop: true }); W.boom(P1, QIZIL, 26, 1); bad = W.badge(s) } const sh = Math.exp(-q * .004) * Math.sin(q * .05) * .9; P1.addScaledVector(S.view.right, sh); for (const f of [s.front, s.back]) f.material.uniforms.mx.value = ss(0, .22, r); W.pose1(s, P1, 1 + .06 * Math.exp(-q * .006), 1, sh * .1, 0, 0, QIZIL, 1.6); S.light(P1.x, P1.y, P1.z + 2, 13, QIZIL, 1.1 * (1 - r * .5)) } else { P1.addScaledVector(S.view.up, Math.sin(q * .004) * .3); W.pose1(s, P1, 1, 1, Math.sin(q * .003) * .08, 0, 0, C, 1) } void bad
      } else if (t < E[6]) {
        const q = (t - E[5]) / T[5]; if (stop) { if (st < 4) { st = 4; W.hov(B, false, P1); W.boom(P1, QIZIL, 46, 1.7) } W.hov(B, false, P1); P1.addScaledVector(S.view.up, -q * q * 5); W.pose1(s, P1, 1 - .25 * q, 1 - ss(.1, .9, q), q * .6, q * .9, q * .16, QIZIL, 1 - q) }
        else { W.hov(B, false, P1); B.mouth(false, P0); P1.lerp(P0, mj(q)); W.pose1(s, P1, lerp(1, .12, mj(q)), 1 - ss(.72, 1, q), q * .7, q * .3, 0, C, 1 + q) }
      } else {
        if (!stop) { if (last) { B.mouth(false, P0); W.boom(P0, C, 20, 1); B.act(1.25, 'in', msg) } else { B.act(.7, 'in', msg); W.carry = s } } if (last || stop) W.kill(s); L.c.hit = null; res(true); return true
      } return false
    } }))
  }
  badge(s) { if (!this.bd) this.bd = new Badge(this.S, 'r', 'yoq', 3.1); this.bd.t0 = this.S.t; this.bd.sl = s; return this.bd }
  /** qurilmaning o‘z ichidagi ishi: karta uning ustida turadi, qurilma esa ishlaydi */
  work(a, { c = TINT.blue, ms = 1700, msg = {} }, ctx) {
    const A = this.D.get(a), W = this, S = this.S; if (!A || !A.ready || !this.on) return null; const C = rgb(c), s = this.card(msg, c), n = this.N.get(a); ms = Math.max(ms, 1500 + String(msg.i || '').length * 18); this.frame([a], 2.6); void n; let t = -260, st = 0; const P0 = V(), P1 = V()
    return new Promise(res => this.anims.push({ res, step(dt) { if (!ctx.alive()) { W.kill(s); res(false); return true } t += dt * 1000 * ctx.speed.value; if (t < 0) return false; if (!st) { st = 1; A.act(1.5, 'self', msg) } if (t < ms - 300) A.a = Math.max(A.a, .9); W.hov(A, true, P1)
      if (t < 520) { const q = t / 520; A.mouth(true, P0); P0.lerp(P1, out3(q)); W.pose1(s, P0, lerp(.16, 1, back(q)), Math.min(1, q * 2.4), (1 - q) * -1.1, 0, 0, C, 1.2) } else if (t < ms) { const q = t - 520, r = q / (ms - 520); P1.addScaledVector(S.view.up, Math.sin(q * .004) * .35); W.pose1(s, P1, 1, 1, Math.sin(q * .0026) * .12, 0, 0, C, 1 + .3 * Math.sin(q * .012)); for (const k of [s.front, s.back]) k.material.uniforms.wipe.value = 0; for (let i = 0; i < 14; i++) { const u = i / 14; if (u > r) break; const g = u * 6.283 - 1.57, v = S.view, k = S.vh / S.h * (W.big || 1) * 5.5; _a.copy(P1).addScaledVector(v.up, -34 * S.vh / S.h * (W.big || 1)); S.glow.add(_a.x + v.right.x * Math.cos(g) * 0, _a.y, _a.z, .01, C, 0); void k } }
      else if (t < ms + 420) { const q = (t - ms) / 420; A.mouth(false, P0); P1.lerp(P0, mj(q)); W.pose1(s, P1, lerp(1, .12, mj(q)), 1 - ss(.7, 1, q), q * .6, 0, 0, C, 1) } else { W.kill(s); res(true); return true } return false } }))
  }
  comet(a, b, c, ms) { const L = this.cab(a, b); if (!L || !this.on) return; const D = ms || clamp(L.c.L * 20, 900, 2200), C = rgb(c), B = this.D.get(b), A = this.D.get(a); let t = 0; A && A.act(.4, 'out'); this.anims.push({ res() {}, step: dt => { t += dt * 1000; const u = mj(t / D); L.c.hit = [L.rev ? 1 - u : u, L.rev ? -1 : 1, C, Math.min(1, t / 160) * (1 - ss(.93, 1, t / D))]; if (t < D) return false; L.c.hit = null; B && B.act(.9, 'in'); return true } }) }
  /** tugagan qadamning xabarlari kabelda takrorlanib turadi: kimdan kimga, qaysi rangda */
  setEcho(l) { if (!l || !l.length) { this.echo = null; return } const E = (this.echo = new Map()); for (const m of l) for (const [a, b] of m.h) E.set(a < b ? a + '|' + b : b + '|' + a, { a, c: rgb(m.c) }) }
  boom(p, c, n = 16, k = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, e = Math.random() * 1.5 - .3, v = (7 + Math.random() * 20) * k; this.P.push({ p: p.clone(), v: V(Math.cos(a) * Math.cos(e) * v, Math.sin(a) * Math.cos(e) * v, Math.sin(e) * v + 5), l: .35 + Math.random() * .7, c, s: .8 + Math.random() * 1.7 }) } this.rip.push({ p: p.clone(), c, t: 0, k }) }
  burst() {}
  /* ---------- qurilma holati ---------- */
  info(id, o) { (this.inf = this.inf || {})[id] = o; const d = this.D.get(id); if (d) d.set(o); if (!this.on && !this.dead) { clearTimeout(this.lz); this.lz = setTimeout(() => !this.on && this.W && this.full && this.o.vis && this.o.vis() && this.still(), 120) } }
  act(id, k = 1) { const d = this.D.get(id); d && d.act(k) }
  /** bosilgan joydagi qurilma */
  hit(x, y) { let best = null, z = 1e9; for (const [id, d] of this.D) { if (!d.ready || !d.scr) continue; const [x0, y0, x1, y1] = d.scr, m = 6; if (x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m) { const f = this.S.far(d.m.T); if (f < z) { z = f; best = id } } } return best }
  /* ---------- kadr ---------- */
  pose() {
    const S = this.S, h = this.H / (this.cz * PX), yw = (this.yaw = (this.yaw || 0) + ((this.yw || 0) - (this.yaw || 0)) * (1 - Math.exp(-(S.dt || .016) * 1.6))); this.big = clamp(this.H / 470, 1, 1.45); this.floor(this.cx / PX, this.Y(this.cy), _a); S.look(_a, 0, h, yw, this.narrow ? 3 : 0, this.calm ? 0 : this.idle ? 1.6 : 1); S.U.expo.value = 1
    const z = this.cz * S.hand.z; for (const [id, d] of this.D) {
      const n = this.N.get(id), e = n && n.el; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; if (d.ready) { for (const p of d.P) { const [x, y] = S.px(d.m.at(p.x, p.y, p.z, _b)); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } d.scr = [x0, y0, x1, y1]; d.m.aim(S.U.eye.value, S.dt || .016); d.m.g.visible = d.m.seen = x1 > -60 && x0 < S.w + 60 && y1 > -60 && y0 < S.h + 60 }
      this.floor(d.x, d.y, _b); const [cx, cy] = S.px(_b); if (!e) continue; const y = (d.ready ? Math.min(y1, cy + (y1 - cy) * .93) : cy + 40 * z) + 5, w = Math.max(this.narrow ? 112 : 122, Math.min(226, n.w * z * 1.02)); n.px = cx; n.py = y; n.bx = d.ready ? d.scr : [cx - 40 * z, cy - 60 * z, cx + 40 * z, y]
      if (Math.abs((n.mw || 0) - w) > 2) { n.mw = w; e.style.maxWidth = w.toFixed(0) + 'px'; this.lk = 0 }
    }
    if ((this.lk = (this.lk || 0) - 1) < 0) { this.lk = 9; this.sides() }
    const f = 1 - Math.exp(-(S.dt || .016) * 7), q = this.sn ? 1 : f; this.sn = false; for (const n of this.N.values()) { const e = n.el; if (!e || n.px == null) continue; n.ox = lerp(n.ox || 0, n.tx || 0, q); n.oy = lerp(n.oy || 0, n.ty || 0, q); const y = n.py + n.oy; e.style.transform = `translate3d(${(n.px + n.ox).toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,0)`; e.style.zIndex = 20 + Math.round(clamp(y / 12, 0, 60)) }
  }
  /** yozuvlar joyi: odatda qurilma tagida; u yerda boshqa qurilma yoki yozuv bo‘lsa — yon tomonda */
  sides() {
    const L = [...this.N.values()].filter(n => n.el && n.bx), W = this.W, H = this.H - (this.o.foot || 26) + 20, top = this.o.head || 14, put = [[W - (this.narrow ? 130 : 214), 0, W, 50]]; for (const n of L) { n.lw = n.el.offsetWidth; n.lh = n.el.offsetHeight; const [x0, y0, x1, y1] = n.bx, k = (x1 - x0) * .10, m = (y1 - y0) * .12; n.sb = [x0 + k, y0 + m, x1 - k, y1 - m] }
    for (const n of L.sort((a, b) => a.py - b.py)) {
      const [x0, y0, x1, y1] = n.bx, w = n.lw / 2, h = n.lh, my = (y0 + y1) / 2 - h / 2, dim = this.focusIds && !this.focusIds.includes(n.id), C = [[n.px, n.py, 0], [x1 + 5 + w, my + h * .3, 900], [x0 - 5 - w, my + h * .3, 940], [n.px + n.lw * .30, n.py, 260], [n.px - n.lw * .30, n.py, 260], [n.px, n.py + h * .5, 520]]; let best = 0, c0 = 1e12
      C.forEach(([x, y, pen], i) => { const r = [x - w, y, x + w, y + h]; let c = pen - (n.side === i ? 420 : 0); for (const q of L) if (q !== n) c += over(r, q.sb) * (dim ? .5 : 1); for (const q of put) c += over(r, q) * 1.6; if (!dim) c += (n.lw * h - over(r, [4, top, W - 4, H])) * (i ? 1.2 : .25); if (c < c0) { c0 = c; best = i } }); n.side = best; const [x, y] = C[best]; n.tx = x - n.px; n.ty = y - n.py; put.push([x - w, y, x + w, y + h])
    }
  }
  draw(dt) {
    const S = this.S, t = S.t, v = S.view, foc = this.focusIds; S.pools.reset(); for (const d of this.D.values()) d.tick(dt, t)
    for (const q of this.K.values()) { const c = q.c; if (q.g < 1 || q.g0 !== q.g) { const a = this.D.get(q.ids[0]), b = this.D.get(q.ids[1]); if (a && b && (a.fail || a.ready && t - a.born > .30) && (b.fail || b.ready && t - b.born > .30)) q.g = Math.min(1, q.g + dt / .95); q.g0 = q.g; const e = mj(q.g), rs = c.mesh.geometry.parameters.radialSegments * 6, ss0 = c.sh.geometry.index.count; c.mesh.geometry.setDrawRange(0, q.g >= 1 ? q.nx : Math.floor(e * q.nx / rs) * rs); c.sh.geometry.setDrawRange(0, q.g >= 1 ? ss0 : Math.floor(e * ss0 / 6) * 6); q.pl[0].scale.setScalar(Math.max(.001, ss(0, .16, e))); q.pl[1].scale.setScalar(Math.max(.001, ss(.86, 1, e))) }
      c.begin(); const near = !foc || q.ids.every(i => foc.includes(i)); if (c.hit) { const [u, dir, C, a] = c.hit; c.pulse(u, dir, C, a, 15, 1.25) } else if (this.echo && this.echo.has(q.k)) { const E = this.echo.get(q.k); for (let i = 0; i < 2; i++) { const u = (t * clamp(11 / c.L, .16, .55) + i * .62) % 1.24; if (u < 1.04) c.pulse(E.a === q.ids[0] ? u : 1 - u, E.a === q.ids[0] ? 1 : -1, E.c, .74 * Math.sin(Math.PI * clamp(u, .04, .96)), 9, .8) } } else if (near && !this.echo) { const u = (t * (this.idle ? .17 : .12) + q.ph * 1.7) % 1.7; if (u < 1.05) c.pulse(u, 1, ISSIQ, (this.idle ? .55 : .26) * Math.sin(Math.PI * clamp(u, 0, 1)), 7, .62) } c.end(); q.pl.forEach((m, i) => { const h = m.material.uniforms.hot.value, H = c.hit, to = H ? H[3] * Math.exp(-Math.abs((i ? 1 - H[0] : H[0]) * c.L) / 5) : 0; if (H && to > h[3]) { h[0] = H[2][0]; h[1] = H[2][1]; h[2] = H[2][2] } h[3] = Math.max(to, h[3] * Math.exp(-dt * 3.4)) }) }
    const k = S.vh / S.h; for (let i = this.P.length - 1; i >= 0; i--) { const p = this.P[i]; p.l -= dt * 1.15; if (p.l <= 0) { this.P.splice(i, 1); continue } p.v.multiplyScalar(Math.pow(.93, dt * 60)); p.v.z -= dt * 13; p.p.addScaledVector(p.v, dt); if (p.p.z < .2) { p.p.z = .2; p.v.z *= -.35 } S.glow.add(p.p.x, p.p.y, p.p.z, p.s * 2.6 * k * 2.2, p.c, Math.min(1, p.l * 1.8) * .9, 0, 3) }
    for (let i = this.rip.length - 1; i >= 0; i--) { const r = this.rip[i]; r.t += dt * 1.7; if (r.t >= 1) { this.rip.splice(i, 1); continue } const e = out3(r.t); S.glow.add(r.p.x, r.p.y, r.p.z, (3 + 15 * e) * r.k, r.c, .6 * (1 - r.t), 2, 6); S.glow.add(r.p.x, r.p.y, r.p.z, 15 * r.k, r.c, .55 * (1 - r.t) * (1 - r.t), 0, 6) }
    const b = this.bd; if (b) { const s = b.sl; if (s && this.cards.has(s)) b.on(s, s.w / 2 - .6, s.h / 2 - .4, spring(S.t - b.t0, 7, 15)); else b.m.visible = false } void v; S.pools.flush()
  }
  tick(dt) { if (dt > 0 && this.st.owner === this) S_resize(this); super.tick(dt) }
  dispose() { this.stop(); this.dead = true; clearTimeout(this.lz); clearTimeout(this.lt); this.wipe(); const st = this.st; st.all.delete(this); st.wait.delete(this); for (const d of this.D.values()) d.dispose(); for (const q of this.K.values()) this.cut(q); this.D.clear(); this.K.clear(); if (this.bd) this.bd.m.removeFromParent(); if (one === st && !st.owner && this.S.host === this.host) this.S.attach(st.h) }
}
const _r1 = new Quaternion(), _r2 = new Quaternion(), _r3 = new Quaternion(), X1 = V(1), Y1 = V(0, 1), Z1 = V(0, 0, 1)
const _rot = (y, p, r) => _r1.setFromAxisAngle(Y1, y).multiply(_r2.setFromAxisAngle(X1, p)).multiply(_r3.setFromAxisAngle(Z1, r))
const S_resize = w => { if (w.host.clientWidth !== w.W || w.host.clientHeight !== w.H) { w.resize(); w.tune() } }
