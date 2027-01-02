/* Deklarativ 3D sahna: ro‘yxat berasiz, sahna har o‘zgarishni o‘zi silliq animatsiya qiladi.
   Element: { id, s: shakl, p: [x, y, z] — ASOSI (pastki markazi), z: [eni, bo‘yi, chuqurligi] | radius, c: rang, … }
   Shakllar: box, cyl, ball, ring, cone, link (a → b; fl: { n, s, c } — ustida yuguradigan nuqtalar), model (m: 'server'). Qo‘shilgani o‘sib chiqadi, olingani kichrayib yo‘qoladi. */
import { Color, Group, Mesh, MeshStandardMaterial, PerspectiveCamera, Raycaster, Scene, Vector2, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { Kit, cssColor, palette } from './kit.js'
import { model, tint } from './models.js'
import { simJoyi } from '../dunyo/turlar.js'
import { environment, finish, Floor, lights, renderer } from './stage.js'

const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), mix = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), far = (a, b) => Math.abs(a - b) > .0025
const _a = V(), _b = V(), _u = V(), Y1 = V(0, 1)
// burchaklari cho‘zilmaydigan yumaloq quti: o‘lcham o‘zgarsa, faqat yassi qismi cho‘ziladi
let base = null
function rbox() { if (!base) { const g = new RoundedBoxGeometry(1, 1, 1, 2, .25), p = g.attributes.position.array, n = g.attributes.normal.array, s = new Int8Array(p.length); for (let i = 0; i < p.length; i++) s[i] = Math.sign(p[i] - n[i] * .25); base = { g, n, s } } const g = base.g.clone(); g.attributes.position = g.attributes.position.clone(); return g }
function size(g, w, h, d, r) { const p = g.attributes.position.array, { n, s } = base, H = [w / 2, h / 2, d / 2]; r = Math.min(r, H[0], H[1], H[2]); for (let i = 0; i < p.length; i++) p[i] = s[i] * (H[i % 3] - r) + n[i] * r; g.attributes.position.needsUpdate = true; g.boundingSphere = null; g.boundingBox = null }

export class Blocks {
  constructor(canvas, host, o) { this.canvas = canvas; this.host = host; this.o = o; this.map = new Map(); this.t = 0; this.raf = 0; this.az = this.azT = o.az ?? -.45; this.el = this.elT = o.el ?? .62; this.look = V(); this.lookT = V(); this.dist = this.distT = 14; this.flat = !!o.flat; this.fov = this.fovT = o.flat ? 3.2 : o.fov || 28; this.zm = 1; this.of = V(); this.fast = 0; this.first = true; this.ray = new Raycaster(); this.tick = this.tick.bind(this); this.k = o.k || 3.4; this.calm = calm(); this.boot() }
  boot() {
    this.P = palette(this.host); this.kit = new Kit(this.P); this.scene = new Scene(); this.cam = new PerspectiveCamera(this.fov, 1, .1, 420)
    if (!this.r) this.r = renderer(this.canvas, this.P); 
    this.env = environment(this.r, this.scene, this.P); this.root = new Group(); this.scene.add(this.root); lights(this.root, this.P, this.o.span || 9); this.fl3 = new Floor(this.r, this.scene, this.root); this.fl3.set(this.o.floor !== false); this.resize()
  }
  color(c) { return c == null ? this.P.body : c.isColor ? c : this.P[c] || (this.P[c] = c.startsWith('var(') ? cssColor(this.host, c) : new Color(c)) }
  retheme() { const it = this.items; this.clear(); this.boot(); this.first = true; this.set(it) }
  /** Yangi holat. Bir xil `id` — o‘sha buyum, yangi joyiga silliq boradi. */
  set(items) {
    this.items = items; this.gen = (this.gen || 0) + 1; const keep = new Set()
    for (const it of items) { keep.add(it.id); const e = this.map.get(it.id); if (e && e.s === (it.s || 'box') + (it.m || '')) this.patch(e, it); else { e && this.kill(e); this.map.set(it.id, this.make(it)) } }
    for (const [id, e] of this.map) if (!keep.has(id)) { e.gone = true; e.T.k = 0 }
    const B = this.box(), key = Object.values(B).map(v => v.toFixed(2)).join(); if (key !== this.bk || this.first) { this.bk = key; this.aim() } this.wake(1.2)
  }
  make(it) {
    const s = it.s || 'box', e = { id: it.id, s: s + (it.m || ''), it, T: {}, C: { k: this.first || it.snap ? 1 : .001 }, g: new Group() }, K = this.kit, own = finish
    if (s === 'model') { e.K = K.fork(); e.m = model(e.K, it.m, this.color(it.c || tint(it.m)), () => this.wake(.5)); e.face = e.m.userData.face; e.g.add(e.m); e.tk = e.m.userData.tick; e.m.traverse(x => { x.userData.id = it.id }) } else {
      const g = s === 'ball' ? K.g('B1', () => K.ball(1, '#fff').geometry.clone()) : s === 'cyl' ? K.g('C1', () => K.cyl(1, 1, '#fff').geometry.clone()) : s === 'cone' ? K.g('K1', () => K.cone(1, 1, '#fff').geometry.clone()) : s === 'ring' ? K.ring(1, it.w || .08, '#fff', { arc: it.arc || Math.PI * 2 }).geometry : s === 'link' ? K.g('L1', () => { const q = K.cyl(1, 1, '#fff').geometry.clone(); return q }) : rbox()
      e.m = new Mesh(g, own({ transparent: !!((it.o ?? 1) < 1 || it.fade) })); if (s === 'link') { e.m.renderOrder = 2; e.m.material.depthWrite = false } e.m.castShadow = it.sh !== false && (it.o ?? 1) > .6; e.m.receiveShadow = it.sh !== false; e.m.userData.id = it.id; e.box = s === 'box'; e.g.add(e.m)
    }
    this.root.add(e.g); this.patch(e, it); Object.assign(e.C, { x: e.T.x, y: e.T.y + (it.from ?? 0), z: e.T.z, w: e.T.w, h: e.T.h, d: e.T.d, rx: e.T.rx, ry: e.T.ry, rz: e.T.rz, o: e.T.o, gl: e.T.gl, bx: e.T.bx, by: e.T.by, bz: e.T.bz }); if (e.T.c) e.C.c = e.T.c.clone(); e.dirty = true
    return e
  }
  /** Sim uchi eng yaqin buyumning ichiga kiradi: orada bo‘shliq qolmaydi. Ataylab ochiq qoldirilgan chiziqda `fix: true`. */
  ends(it) {
    const P = [V(...it.p), V(...it.b)], u = P[1].clone().sub(P[0]), L = u.length(); P.tie = [null, null]; if (it.fix || L < .05) return P; u.divideScalar(L)
    for (const i of [0, 1]) {
      const E = P[i], d = i ? u : u.clone().negate(), R = Math.min(1.5, Math.max(.5, L * .6)); let best = 1e9, to = null, who = null
      for (const o of this.items) {
        if (o.s === 'link' || o.s === 'ring' || o.out || (o.o ?? 1) < .08) continue; const z = o.z ?? 1, M = o.s === 'model', [w, h, q] = M ? [1.3 * (Array.isArray(z) ? z[0] : z), 1.3 * (Array.isArray(z) ? z[0] : z), 1.1 * (Array.isArray(z) ? z[0] : z)] : o.s === 'ball' ? [z * 2, z * 2, z * 2] : Array.isArray(z) ? z : [z, z, z]; if (Math.max(w, q) < .2) continue
        const [cx, cy, cz] = o.p || [0, 0, 0]; if (M) { const x = cx - E.x, y = cz - E.z, r = Math.hypot(x, y), c = Math.max(0, r - .65 * (w / 1.3)); if (Math.abs(cy - E.y) < .9 && c < R * .7 && c < best && x * d.x + y * d.z > -.8 * w) { best = c; to = V(cx, cy, cz); who = o.id } continue } let a = -1e9, b = 1e9; for (const [e, n, lo, hi] of [[E.x, d.x, cx - w / 2, cx + w / 2], [E.z, d.z, cz - q / 2, cz + q / 2], [E.y, d.y, cy - .4, cy + h + .4]]) { if (Math.abs(n) < 1e-4) { if (e < lo || e > hi) a = 1e9; continue } const s = (lo - e) / n, t = (hi - e) / n; a = Math.max(a, Math.min(s, t)); b = Math.min(b, Math.max(s, t)) }
        if (a >= b || b < -.02 || a > R || a >= best) continue; best = a; who = null; to = E.clone().addScaledVector(d, Math.max(0, a + Math.min(.24, (b - a) * .45))); to.y = Math.max(cy + Math.min(.05, h * .4), Math.min(cy + h * .8, to.y))
      }
      if (to) { P[i] = to; P.tie[i] = who }
    }
    return P
  }
  patch(e, it) {
    if (it.b) { const P = this.ends(it); e.tie = P.tie[0] != null || P.tie[1] != null ? P.tie : null; it = { ...it, p: P[0].toArray(), b: P[1].toArray() } }
    const z = it.z ?? 1, [w, h, d] = Array.isArray(z) ? z : [z, z, z], [x, y, q] = it.p || [0, 0, 0], [rx = 0, ry = 0, rz = 0] = it.r || [], T = e.T, sg = [x, y, q, w, h, d, (it.o ?? 1) > .4, (it.g ?? 0) > 0, it.c, it.lc].join(); e.it = it; e.gone = false; if (sg !== e.sg) { e.sg = sg; e.ch = this.gen }
    Object.assign(T, { x, y, z: q, w, h, d, rx, ry, rz, o: it.o ?? 1, gl: it.g ?? 0, k: 1, c: this.color(it.c || (it.m ? tint(it.m) : null)) }); if (it.b) { [T.bx, T.by, T.bz] = it.b; if (it.fl || e.dt) this.dots(e, it.fl) } e.dirty = true
    if (it.snap && e.C.x != null) Object.assign(e.C, { x, y, z: q })
    if (e.m.isMesh && T.o < 1 && !e.m.material.transparent) { e.m.material.transparent = true; e.m.material.needsUpdate = true }
  }
  /** Bog‘lanish ustidagi oqim: teng oraliqda yuguradigan nuqtalar. */
  dots(e, f) {
    const key = f && !calm() ? f.n + '|' + (f.c || '') : ''; e.fl = f; if (key === (e.dk || '')) return; e.dk = key
    if (e.dt) { for (const d of e.dt) e.g.remove(d); e.dm.dispose(); e.dt = null } if (!key) return
    const c = this.color(f.c || 'cyan'); e.dm = new MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .75, roughness: .4 }); e.dt = Array.from({ length: f.n }, () => { const m = new Mesh(this.kit.g('B1', () => this.kit.ball(1, '#fff').geometry.clone()), e.dm); m.scale.setScalar(.001); e.g.add(m); return m })
  }
  kill(e) { this.root.remove(e.g); if (e.dm) e.dm.dispose(); if (e.K) e.K.dropMats(); else { e.m.material.dispose(); e.box && e.m.geometry.dispose() } this.map.delete(e.id) }
  /** Kadr: pol (aksi bilan) va buyumlar. */
  paint() { this.fl3.paint(this.cam, this.sw, this.sh, this.dpr) }
  box() { let x0 = 9e9, x1 = -9e9, y1 = -9e9, y0 = 0, z0 = 9e9, z1 = -9e9; for (const it of this.items || []) { if (it.out) continue; const z = it.z ?? 1, [w, h, d] = it.s === 'model' ? [2 * (Array.isArray(z) ? z[0] : z), 1.5 * (Array.isArray(z) ? z[0] : z), 1.6 * (Array.isArray(z) ? z[0] : z)] : it.s === 'ball' ? [z * 2, z * 2, z * 2] : Array.isArray(z) ? z : [z, z, z], put = ([x, y, q], W = w, H = h, D = d) => { x0 = Math.min(x0, x - W / 2); x1 = Math.max(x1, x + W / 2); y1 = Math.max(y1, y + H); y0 = Math.min(y0, y); z0 = Math.min(z0, q - D / 2); z1 = Math.max(z1, q + D / 2) }; if (it.s === 'link') { put(it.p, .1, .1, .1); put(it.b, .1, .1, .1) } else if (it.s === 'ring') put(it.p, w * 2, .1, w * 2); else put(it.p || [0, 0, 0]) } return x0 > x1 ? { x0: -2, x1: 2, y0: 0, y1: 1, z0: -2, z1: 2 } : { x0, x1, y0, y1, z0, z1 } }
  dir(a = this.az, e = this.el) { return V(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)) }
  /** Kamerani hisoblaydi: hamma element (chetidagi joy bilan) ekranga sig‘sin. wide — faqat eniga qarab. */
  solve(wide) {
    const F = this.o.focus && this.o.focus(), B = F || this.box(), m = this.o.floor ? (this.o.floor === true ? 1 : this.o.floor) : 0, pts = []
    for (const x of [B.x0 - (F ? 0 : m), B.x1 + (F ? 0 : m)]) for (const z of [B.z0 - (F ? 0 : m), B.z1 + (F ? 0 : m)]) pts.push(V(x, m && !F ? 0 : B.y0, z)); for (const x of [B.x0, B.x1]) for (const z of [B.z0, B.z1]) pts.push(V(x, B.y1, z))
    const c = this.fc || (this.fc = this.cam.clone()), W = this.sw, H = this.sh, d = this.dir(this.azT, this.elT), L = V((B.x0 + B.x1) / 2, (B.y0 + B.y1) / 2, (B.z0 + B.z1) / 2), P = { x: 14, t: 14, b: 14, ...(this.o.pad || {}) }, q = V(), rt = V(), up = V(), f = V(); P.t = Math.max(P.t, this.tp || 0); let D = 16 * Math.tan(.2443) / Math.tan(this.fovT * Math.PI / 360), h = H; c.fov = this.fovT; c.aspect = W / H; c.updateProjectionMatrix()
    for (let i = 0; i < 12; i++) { c.position.copy(L).addScaledVector(d, D); c.lookAt(L); c.updateMatrixWorld(); c.matrixWorld.extractBasis(rt, up, f); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of pts) { q.copy(p).project(c); x0 = Math.min(x0, (q.x + 1) / 2 - P.x / W); x1 = Math.max(x1, (q.x + 1) / 2 + P.x / W); y0 = Math.min(y0, (1 - q.y) / 2 - P.t / H); y1 = Math.max(y1, (1 - q.y) / 2 + P.b / H) } const s = 2 * D * Math.tan(c.fov * Math.PI / 360), k = wide ? x1 - x0 : Math.max(x1 - x0, y1 - y0); L.addScaledVector(rt, ((x0 + x1) / 2 - .5) * s * c.aspect).addScaledVector(up, -((y0 + y1) / 2 - .5) * s); D *= 1 + (k - 1) * .85; h = (y1 - y0) * H }
    return { L, D, h }
  }
  /** o‘ng tepadagi tugmalar ostida buyum yoki uning yozuvi qolsa — tepadan ajratiladigan joy, aks holda 0 */
  tosiq(L, D) {
    if (!this.o.tool || this.tp) return 0; const [w, h] = this.o.tool(), c = this.fc; c.position.copy(L).addScaledVector(this.dir(this.azT, this.elT), D); c.lookAt(L); c.updateMatrixWorld(); let P = 0
    for (const it of this.items) { if (it.out || it.s === 'link' || it.s === 'ring' || !it.p) continue; const z = it.z ?? 1, t = it.s === 'model' ? 1.2 * (Array.isArray(z) ? z[0] : z) : it.s === 'ball' ? z * 2 : Array.isArray(z) ? z[1] : z, e = it.l == null && it.ls == null ? 0 : (it.la ?? 1) < .8 ? 0 : 26 + (it.l != null && it.ls != null ? 20 : 0); for (const [x, y, k] of [[0, 0, 0], [0, t, 0], [it.lx || 0, t * (it.la ?? 1) + (it.ly || 0), e]]) { const q = V(it.p[0] + x, it.p[1] + y, it.p[2]).project(c); if ((q.x + 1) / 2 * this.sw > this.sw - w && (1 - q.y) / 2 * this.sh - k < h) P = Math.max(P, h + 8 + k) } }
    return P
  }
  aim() {
    if (!this.sw || !this.items) return; if (this.flat) this.face2(); let { L, D } = this.solve(); if (this.zm === 1) { const t = this.tosiq(L, D); if (t) { this.tp = t; ({ L, D } = this.solve()) } } const z = D * Math.tan(this.fovT * Math.PI / 360)
    this.lookT.copy(L).add(this.of); this.zB = z
    this.szT = z / this.zm; if (this.first) { this.look.copy(this.lookT); this.sz = this.szT; this.first = false; if (this.flat) { this.az = this.azT; this.el = this.elT } }
    if (this.o.onFit) this.o.onFit(this.solve(true).h)
  }
  /** O‘lcham almashganda brauzer kanvasni tozalaydi — shu zahoti qayta chizamiz, aks holda sahna bir lahza yo‘qolib ko‘rinadi. */
  resize() { const W = this.host.clientWidth, H = this.host.clientHeight, q = Math.min(this.maxDpr || 2, devicePixelRatio || 1); if (!W || !H) return; if (W !== this.sw || H !== this.sh || q !== this.dpr) { if (W !== this.sw) this.tp = 0; this.sw = W; this.sh = H; this.dpr = q; this.r.setPixelRatio(q); this.r.setSize(W, H, false) } this.cam.aspect = W / H; this.aim(); this.near(); if (this.live) this.paint(); this.wake(1) }
  /** 2D: parallel nur. Bitta qatordagi ustunlar — ro‘paradan, yassi taxtalar — tepadan, qolgani — to‘g‘ri burchakdan. */
  face2() {
    const M = (this.items || []).filter(i => !i.out && i.s !== 'link'), bx = M.filter(i => !i.s || i.s === 'box' || i.s === 'cyl'), hs = bx.map(i => (Array.isArray(i.z) ? i.z[1] : i.z ?? 1)), top = Math.max(0, ...hs), B = this.box(), D = B.z1 - B.z0, H = B.y1 - B.y0
    this.azT = 0; this.elT = this.o.el2 ?? (top < .62 && H < Math.max(1.9, D * .5) ? 1.5 : D < 1.9 || D < H * .9 ? .05 : .9)
  }
  /** uzoqdan qaraganda chuqurlik aniqligi yo‘qolmasin */
  near() { const d = this.nd = (this.sz || 4) / Math.tan(this.fov * Math.PI / 360); this.cam.near = Math.max(.1, d - 45); this.cam.far = d + 190; this.cam.updateProjectionMatrix() }
  /* Siljish (of) dunyo koordinatasida: 3D’da pol ustida, 2D’da ekran tekisligida. Keyin aylantirilsa, sahna surilgan joy atrofida aylanadi. */
  axes() { const a = this.azT, e = this.elT; return { r: V(Math.cos(a), 0, -Math.sin(a)), u: V(-Math.sin(a) * Math.sin(e), Math.cos(e), -Math.cos(a) * Math.sin(e)), g: V(-Math.sin(a), 0, -Math.cos(a)), se: Math.sin(e) } }
  /** f marta yaqinlashtirish; nx, ny — kursor joyi (−1…1, y tepaga): kursor ostidagi narsa joyida qoladi. Joy berilmasa — ekran o‘rtasiga */
  zoom(f, nx, ny) {
    const z0 = this.zm, z1 = this.zm = Math.max(.6, Math.min(6, z0 * f)), m = this.zB / z0 - this.zB / z1, { r, u } = this.axes()
    if (nx != null) { const R = nx * this.sw / this.sh; this.of.addScaledVector(r, R * m).addScaledVector(u, ny * m); if (!this.flat) { const T = Math.tan(this.fovT * Math.PI / 360), q = this.dir(this.azT, this.elT).negate().addScaledVector(r, R * T).addScaledVector(u, ny * T); this.of.addScaledVector(q, -this.of.y / Math.min(-.06, q.y)) } }
    this.hold()
  }
  pan(dx, dy) { const k = 2 * this.zB / this.zm / this.sh, { r, u, g, se } = this.axes(); this.of.addScaledVector(r, -dx * k).addScaledVector(this.flat ? u : g, dy * k / (this.flat ? 1 : Math.max(.34, se))); this.hold() }
  hold() { const R = this.zB * Math.max(1.7, this.sw / this.sh) * 1.15, l = this.of.length(); if (l > R) this.of.multiplyScalar(R / l); this.fast = this.t + .7; this.aim(); this.wake(1.4) }
  view(flat) { this.zm = 1; this.of.set(0, 0, 0); if (flat !== this.flat) this.tp = 0; this.flat = flat; this.fovT = flat ? 3.2 : this.o.fov || 28; if (!flat) { this.azT = this.o.az ?? -.45; this.elT = this.o.el ?? .62 } this.aim(); this.wake(4) }
  orbit(dx, dy) { if (this.flat) return; this.azT = Math.max(-1.4, Math.min(1.4, this.azT - dx * .006)); this.elT = Math.max(.08, Math.min(1.4, this.elT + dy * .005)); this.aim(); this.wake(2) }
  home() { this.view(this.flat) }
  /** Sahna surilgan yoki yaqinlashtirilgan bo‘lsa ham, yangi qadam ko‘rinmay qolmaydi: o‘zgargan buyum kadrdan tashqarida bo‘lsa, umumiy ko‘rinish qaytadi (burilish saqlanadi). */
  topil() {
    if (!this.fc || (Math.abs(this.zm - 1) < .02 && this.of.length() < this.zB * .02)) return false; const H = [...this.map.values()].filter(e => e.ch === this.gen && !e.gone && e.it.s !== 'link' && e.T.o > .4); if (!H.length) return false
    const c = this.fc; c.fov = this.fovT; c.aspect = this.sw / this.sh; c.updateProjectionMatrix(); c.position.copy(this.lookT).addScaledVector(this.dir(this.azT, this.elT), this.szT / Math.tan(this.fovT * Math.PI / 360)); c.lookAt(this.lookT); c.updateMatrixWorld()
    if (!H.some(e => { const q = V(e.T.x, e.T.y + (e.it.s === 'model' ? .7 * e.T.w : e.T.h / 2), e.T.z).project(c); return Math.abs(q.x) > .88 || q.y > .7 || q.y < -.9 })) return false
    this.zm = 1; this.of.set(0, 0, 0); this.aim(); this.wake(4); return true
  }
  wake(s = 1) { this.until = Math.max(this.until || 0, this.t + s); if (!this.raf && this.live) { this.last = performance.now(); this.raf = requestAnimationFrame(this.tick) } }
  start() { this.live = true; this.wake(3) }
  stop() { this.live = false; cancelAnimationFrame(this.raf); this.raf = 0 }
  hit(x, y) { this.ray.setFromCamera(new Vector2(x / this.sw * 2 - 1, 1 - y / this.sh * 2), this.cam); for (const h of this.ray.intersectObjects([...this.map.values()].map(e => e.g), true)) { const e = this.map.get(h.object.userData.id); if (e && e.it.pick) return e.id } return null }
  /** Bosilgan joyning taxtadagi koordinatasi (y = 0). */
  ground(x, y) { this.ray.setFromCamera(new Vector2(x / this.sw * 2 - 1, 1 - y / this.sh * 2), this.cam); const { origin: o, direction: d } = this.ray.ray, k = -o.y / d.y; return k > 0 ? { x: o.x + d.x * k, z: o.z + d.z * k } : null }
  tick(now) {
    const ms = now - this.last, dt = Math.max(0, Math.min(.05, ms / 1000)); this.last = now; this.t += dt; let busy = this.t < this.until || this.o.live
    if (ms < 250) { this.fa = (this.fa ?? 16) * .95 + ms * .05; if ((this.fn = (this.fn || 0) + 1) > 60 && this.fa > 32 && (this.maxDpr || 2) > 1) { this.maxDpr = 1; this.resize() } } // 250 ms dan uzun kadr — fondagi oyna, sekin qurilma emas
    const q3 = this.calm ? 90 : 3, q2 = this.calm ? 90 : this.t < this.fast ? 9 : 2.2; this.az = mix(this.az, this.azT, q3, dt); this.el = mix(this.el, this.elT, q3, dt); for (const a of ['x', 'y', 'z']) this.look[a] = mix(this.look[a], this.lookT[a], q2, dt); this.sz = mix(this.sz ?? this.szT, this.szT, q2, dt); if (far(this.fov, this.fovT)) { this.fov = mix(this.fov, this.fovT, this.calm ? 90 : 3.4, dt); this.cam.fov = this.fov; busy = true } this.dist = this.sz / Math.tan(this.fov * Math.PI / 360); if (this.nd == null || Math.abs(this.dist - this.nd) > this.dist * .01) this.near(); if (far(this.sz, this.szT) || far(this.az, this.azT) || far(this.el, this.elT) || far(this.look.x, this.lookT.x) || far(this.look.y, this.lookT.y)) busy = true
    this.cam.position.copy(this.look).addScaledVector(this.dir(), this.dist); this.cam.lookAt(this.look); this.cam.updateMatrixWorld()
    for (const e of [...this.map.values()]) if (e.dirty || e.tk || e.hv !== e.ho) { if (this.step(e, dt)) busy = true }
    for (const e of this.map.values()) if (e.dt) { const L = e.L || 0, n = e.dt.length, q = e.fl.r || .085; e.dt.forEach((d, i) => { const k = (this.t * (e.fl.s || .4) + i / n) % 1; d.position.y = (k - .5) * L; d.scale.setScalar(q * Math.max(.01, Math.min(1, 7 * k, 7 * (1 - k)))) }); busy = true }
    this.top = this.flat || this.fov < 27 ? Math.max(0, Math.min(1, (this.el - 1.1) * 3.4)) : 0; for (const e of this.map.values()) if (e.face) e.face(this.cam, this.top); else if (e.tie) this.tie(e)
    this.paint(); this.o.onPlace && this.o.onPlace(this)
    this.raf = (busy || this.t < this.until) && this.live ? requestAnimationFrame(this.tick) : 0
  }
  /** Simni ikki uchi orasiga yotqizadi. Uchi qurilmaga ulangan bo‘lsa, u suratning korpusi ortida tugaydi: surat simni yopadi va sim devorga kirib ketgandek ko‘rinadi. Qurilma ham, kamera ham qimirlashi mumkin, shuning uchun har kadrda. */
  tie(e) {
    const C = e.C, s = Math.max(.001, C.k), a = _a.set(C.x, C.y, C.z), b = _b.set(C.bx, C.by, C.bz); if (e.tie) { _u.setFromMatrixColumn(this.cam.matrixWorld, 1); e.tie.forEach((id, i) => { const M = id != null && this.map.get(id); if (!M || M.gone || !M.it.m) return; const [r, v] = simJoyi(M.it.m), c = M.C; (i ? b : a).set(c.x, c.y, c.z).addScaledVector(_u, (.95 - v) * 2.05 * r * c.w * c.k * (1 - (this.top || 0))) }) }
    const L = a.distanceTo(b) || .001; e.L = L; e.g.position.copy(a).lerp(b, .5); e.g.quaternion.setFromUnitVectors(Y1, b.sub(a).normalize()); e.m.scale.set(C.w * s, L * s, C.w * s)
  }
  step(e, dt) {
    const { C, T, it } = e, k = this.calm ? 90 : it.k || this.k; let m = false
    for (const a of ['x', 'y', 'z', 'w', 'h', 'd', 'rx', 'ry', 'rz', 'o', 'gl', 'k', 'bx', 'by', 'bz']) if (T[a] != null) { if (C[a] == null) C[a] = T[a]; else if (Math.abs(C[a] - T[a]) > .0006) { C[a] = mix(C[a], T[a], a === 'k' && !this.calm ? 4.6 : k, dt); if (far(C[a], T[a])) m = true; else C[a] = T[a] } }
    e.ho = mix(e.ho || 0, e.hv || 0, 9, dt); if (Math.abs(e.ho - (e.hv || 0)) < .01) e.ho = e.hv || 0; else m = true
    if (e.gone && C.k < .02) { this.kill(e); return true }
    const g = e.g, s = Math.max(.001, C.k), sh = it.s || 'box'
    if (sh === 'link') this.tie(e); else {
      const hh = sh === 'box' || sh === 'cyl' || sh === 'cone' ? C.h : sh === 'ball' ? C.w * 2 : 0
      g.position.set(C.x, C.y + hh / 2 * (sh === 'model' ? 0 : 1) + e.ho * .06, C.z); g.rotation.set(C.rx, C.ry, C.rz)
      if (e.box) { if (e.w !== C.w || e.h !== C.h || e.d !== C.d) { size(e.m.geometry, Math.max(.002, C.w), Math.max(.002, C.h), Math.max(.002, C.d), it.rd ?? Math.min(.09, C.w * .22, C.h * .3, C.d * .22)); e.w = C.w; e.h = C.h; e.d = C.d; if (e.m.material.hh) e.m.material.hh.value = C.h > .16 && C.w > .3 ? C.h / 2 : 0 } g.scale.setScalar(s) } else if (sh === 'model') g.scale.setScalar(C.w * s); else if (sh === 'ball' || sh === 'ring') g.scale.setScalar(C.w * s); else { e.m.scale.set(C.w / 2, C.h, C.d / 2); g.scale.setScalar(s) }
    }
    if (e.m.isMesh) { const M = e.m.material; if (C.c && T.c && !C.c.equals(T.c)) { C.c.lerp(T.c, 1 - Math.exp(-(it.k || this.k) * dt)); if (Math.abs(C.c.r - T.c.r) + Math.abs(C.c.g - T.c.g) + Math.abs(C.c.b - T.c.b) < .004) C.c.copy(T.c); else m = true } M.color.copy(C.c); M.opacity = C.o; M.emissive.copy(C.c); M.emissiveIntensity = C.gl + e.ho * .22 } else if (e.K) { if (!C.c.equals(T.c)) { C.c.lerp(T.c, 1 - Math.exp(-3 * dt)); if (Math.abs(C.c.r - T.c.r) + Math.abs(C.c.g - T.c.g) + Math.abs(C.c.b - T.c.b) < .004) C.c.copy(T.c); else m = true } const fog = 1 - Math.min(1, C.o); for (const q of e.K.mats) { const u = q.userData; if (!u.base) continue; q.color.copy(u.role === 'accent' ? C.c : u.base).lerp(this.P.fog, fog * .85); if (q.emissive) { q.emissive.copy(q.color); q.emissiveIntensity = u.glow * (1 - fog) + C.gl + e.ho * .18 } } }
    if (e.tk && (this.o.live || it.live)) { e.tk(this.t); m = true }
    e.dirty = m; return m
  }
  place(p, o = {}) { const q = (this.pv || (this.pv = V())).copy(p).project(this.cam); o.x = (q.x + 1) / 2 * this.sw; o.y = (1 - q.y) / 2 * this.sh; return o }
  clear() { for (const e of [...this.map.values()]) this.kill(e); this.fl3.dispose(); this.env.dispose(); this.kit.dispose() }
  dispose() { this.stop(); this.clear(); this.r.dispose(); this.r.forceContextLoss() }
}
