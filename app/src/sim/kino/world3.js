/* Kino sahnasi: World’ning o‘sha mantiqi (kamera, yo‘l, xabar), lekin hammasi studiyada — haqiqiy 3D qurilmalar,
   optik tolali kabellar, ichida yorug‘lik olib yuradigan kapsulalar va fokus chuqurligi bilan. */
import { AdditiveBlending, BufferAttribute, BufferGeometry, CatmullRomCurve3, CircleGeometry, Color, DoubleSide, Group, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh, PointLight, Points, Quaternion, ShaderMaterial, TubeGeometry, Vector3, Euler } from 'three'
import { World, bez, clamp } from './world.js'
import { Studio, damp, lerp } from '../studio/core.js'
import { device, halo, kindOf3 } from '../studio/devices.js'
import { acrylic, cyl, glowMat, mats, mesh, pill, setGlow, torus } from '../studio/mats.js'
const EL = .56, SE = Math.sin(EL), CE = Math.cos(EL), PX = 100, DEV = 158, V = (x, y, z) => new Vector3(x, y, z)
const ss = (a, b, t) => { t = clamp((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const YAW = { server: .34, db: 0, web: .2, code: .2, phone: .26, term: .3, evil: .3, user: .3, ai: 0, queue: .2, cache: 0, gate: .34, net: 0, cloud: 0, router: .3, work: .3, doc: .36, vault: .42, chip: .3, split: .22 }
/** Kabel ichidagi tola: uv.x — uzunligi bo‘ylab joy, head — xabar yetgan nuqta. */
const fiber = c => new ShaderMaterial({ uniforms: { c: { value: new Color(c) }, head: { value: -1 }, a: { value: 0 }, t: { value: 0 }, ph: { value: 0 }, id: { value: .5 }, dim: { value: 1 } }, vertexShader: 'varying float u; void main(){ u = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float u; uniform vec3 c; uniform float head, a, t, ph, id, dim; void main(){ float q = fract(u - t * .22 - ph); float p = exp(-pow((q - .5) * 16., 2.)) * id; float h = head - u; float w = h > 0. ? (.10 + 1.5 * exp(-h * 7.)) * a : 0.; vec3 k = mix(vec3(.30, .52, 1.), c, clamp(a * 2., 0., 1.)); gl_FragColor = vec4(k * (.10 + p * 1.5 + w * 3.4) * dim, 1.); }', toneMapped: false })
const SPARK = 'attribute vec3 col; attribute vec2 k; uniform float H, focus; varying vec3 vC; varying float vA; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.); float d = -m.z, u = H / d, s0 = k.x * u, cc = abs(d - focus) * u * .010; float s = max(1.4, s0 + cc); vA = k.y * (s0 * s0 + .6) / (s * s); vC = col; gl_PointSize = min(s, 160.); gl_Position = projectionMatrix * m; }'
const sparkMat = () => new ShaderMaterial({ uniforms: { H: { value: 900 }, focus: { value: 14 } }, vertexShader: SPARK, fragmentShader: 'varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard; float a = mix(exp(-d * d * 5.), smoothstep(1., .75, d), .35); gl_FragColor = vec4(vC * vA * a, 1.); }', transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false })
class Sparks {
  constructor(n) { this.n = n; this.p = new Float32Array(n * 3); this.c = new Float32Array(n * 3); this.k = new Float32Array(n * 2); this.v = new Float32Array(n * 3); this.l = new Float32Array(n); this.i = 0; const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(this.p, 3)); g.setAttribute('col', new BufferAttribute(this.c, 3)); g.setAttribute('k', new BufferAttribute(this.k, 2)); this.m = sparkMat(); this.o = new Points(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = 8; this.g = g }
  add(x, y, z, vx, vy, vz, c, size, life, drag = .92) { const i = this.i = (this.i + 1) % this.n; this.p.set([x, y, z], i * 3); this.v.set([vx, vy, vz], i * 3); this.c.set([c.r, c.g, c.b], i * 3); this.k[i * 2] = size; this.l[i] = life; this.drag = drag }
  tick(dt) { let on = false; for (let i = 0; i < this.n; i++) { if (this.l[i] <= 0) { this.k[i * 2 + 1] = 0; continue } on = true; this.l[i] -= dt; const j = i * 3, q = Math.pow(.94, dt * 60); for (let a = 0; a < 3; a++) { this.v[j + a] *= q; this.p[j + a] += this.v[j + a] * dt } this.v[j + 1] -= dt * .9; if (this.p[j + 1] < .02) { this.p[j + 1] = .02; this.v[j + 1] *= -.4 } this.k[i * 2 + 1] = Math.min(1, this.l[i] * 2.4) } this.o.visible = on; if (on) for (const k in this.g.attributes) this.g.attributes[k].needsUpdate = true }
}
const SHIELD = { uniforms: { c: { value: new Color('#4dffa0') }, a: { value: 0 }, h: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 q; uniform vec3 c; uniform float a, h, t; float hx(vec2 p){ p *= 7.; vec2 r = vec2(1., 1.732), k = r * .5; vec2 A = mod(p, r) - k, B = mod(p - k, r) - k; vec2 g = dot(A, A) < dot(B, B) ? A : B; g = abs(g); return .5 - max(g.x, dot(g, normalize(vec2(1., 1.732)))); }
void main(){ float r = length(q) / .78; float e = smoothstep(.05, .0, hx(q)); float w = h > 0. ? exp(-pow((r - h * 1.3) * 7., 2.)) * (1. - h) : 0.; float rim = smoothstep(.72, .98, r); float scan = .5 + .5 * sin(q.y * 9. - t * 3.); vec3 k = mix(c, vec3(1., .28, .16), clamp(h > 0. ? (1. - h) * 1.2 : 0., 0., 1.)); gl_FragColor = vec4(k * (e * (.35 + .3 * scan) + .05 + rim * 1.3 + w * 3.2) * a * 1.5, 1.); }` }

export class World3 extends World {
  init() {
    this.pkUp = 0; this.farAt = .76; this.st = new Studio(this.back, this.host, { fov: 15, span: 9, floor: { reflect: .5, blur: 2.2, color: '#181c1f' }, bg: '#121417', bloom: .08, vig: .75, exposure: 1.28, lift: '#0a0c0e', blurPx: 10, low: innerWidth < 620 || (navigator.hardwareConcurrency || 8) < 4 }); const s = this.st
    this.D = new Map(); this.T = new Map(); this.root = new Group(); s.scene.add(this.root); s.upd.push(dt => World.prototype.tick.call(this, dt)); s.cam.near = 1; s.cam.far = 200; for (const k of ['near', 'far']) s.m.coc.uniforms[k].value = s.cam[k]
    this.sp = new Sparks(420); this.sp.o.frustumCulled = false; s.scene.add(this.sp.o); this.dust = this.haze(); s.scene.add(this.dust.o)
    // kapsula: oddiy xabar — shisha, shifrlangani — po‘lat qobiqda
    const P = (this.pk3 = new Group()), core = (this.core = glowMat('#6ea6ff', 4)), body = new Group(); body.add(mesh(pill(.105, .2), acrylic({ a: .06, f: .9, p: 1.7 }), 0, 0, 0, 0, 0, Math.PI / 2), mesh(pill(.05, .17), core, 0, 0, 0, 0, 0, Math.PI / 2), mesh(torus(.108, .012, 40), 'copper', -.1, 0, 0, 0, Math.PI / 2), mesh(torus(.108, .012, 40), 'copper', .1, 0, 0, 0, Math.PI / 2))
    const arm = new Group(); arm.add(mesh(pill(.115, .2), 'steel', 0, 0, 0, 0, 0, Math.PI / 2), mesh(cyl(.119, .035, 40), core, -.06, 0, 0, 0, 0, Math.PI / 2), mesh(cyl(.119, .035, 40), core, .06, 0, 0, 0, 0, Math.PI / 2), mesh(cyl(.122, .03, 6), 'dark', 0, 0, 0, 0, 0, Math.PI / 2)); this.open3 = body; this.arm = arm; this.hl = halo('#6ea6ff', 1, .9); this.pl = new PointLight('#6ea6ff', 0, 5, 1.7); P.add(body, arm, this.hl, this.pl); P.visible = false; s.scene.add(P)
    const sh = (this.sh = new Mesh(new CircleGeometry(.78, 48), new ShaderMaterial({ ...SHIELD, uniforms: Object.fromEntries(Object.entries(SHIELD.uniforms).map(([k, v]) => [k, { value: v.value.clone ? v.value.clone() : v.value }])), transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, toneMapped: false }))); sh.visible = false; sh.renderOrder = 7; s.scene.add(sh)
    this.shn = 34; this.shards = new InstancedMesh(new IcosahedronGeometry(.055, 0), acrylic({ a: .25, f: .9, p: 1.4, edge: '#ffb3a4' }), this.shn); this.shards.visible = false; this.shards.frustumCulled = false; s.scene.add(this.shards); this.sv = []
  }
  haze() { const n = 150, s = new Sparks(n), W = new Color('#ff9a55'), C = new Color('#4f8dff'); s.base = []; for (let i = 0; i < n; i++) { const far = i < 46, c = (Math.random() < .42 ? W : C).clone().multiplyScalar(far ? .55 : .34), x = (Math.random() - .5) * (far ? 46 : 26), y = far ? Math.random() * 5 : .2 + Math.random() * 3.4, z = far ? -9 - Math.random() * 22 : (Math.random() - .5) * 16; s.p.set([x, y, z], i * 3); s.c.set([c.r, c.g, c.b], i * 3); s.k.set([far ? .05 + Math.random() * .05 : .011 + Math.random() * .014, far ? 1.5 : .9], i * 2); s.base.push([x, y, z, Math.random() * 6.28, far]) } s.o.visible = true; s.o.renderOrder = 3; return s }
  /* ---------- joylashuv: qurilma ustida, kartochka ostida (telefonda — yonida) ---------- */
  setNodes(list, pairs, narrow) {
    this.narrow = narrow; const pw = narrow ? 322 : 240, W0 = narrow ? 560 : 1000, H0 = narrow ? 900 : 560, gx = narrow ? 30 : 92, gy = narrow ? 34 : 34
    const L = list.map(n => { const rows = Math.min(6, n.rows || 0), card = 52 + 40 + rows * 21; return { id: n.id, icon: n.icon, c: n.c, d: 0, x: ((narrow && n.mx != null ? n.mx : n.x) / 100) * W0, y: ((narrow && n.my != null ? n.my : n.y) / 100) * H0, w: pw, h: narrow ? Math.max(DEV + 26, card + 20) : DEV + 30 + card, card } })
    let k = .4; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], r = Math.max(Math.abs(a.x - b.x) / (pw + gx), Math.abs(a.y - b.y) / ((a.h + b.h) / 2 + gy)); if (r > .02) k = Math.max(k, 1 / r) } k = Math.min(k, 3)
    for (const n of L) { const e = this.N.get(n.id) || {}, y = n.y * k; this.N.set(n.id, { ...e, ...n, x: n.x * k, y, dx: narrow ? -84 : 0, gy: narrow ? y + DEV * .36 : y - n.h / 2 + DEV }) }
    for (const id of [...this.N.keys()]) if (!L.some(n => n.id === id)) this.N.delete(id)
    this.sync(); this.route(pairs); this.cables(); this.dustAt()
  }
  bounds(ids) { const b = super.bounds(ids), S = new Set(ids); for (const L of this.lanes.values()) if (S.has(L.a.id) && S.has(L.b.id)) for (let t = .1; t < 1; t += .1) { const [x, y] = bez(L.c, t); b.x0 = Math.min(b.x0, x - 12); b.x1 = Math.max(b.x1, x + 12); b.y0 = Math.min(b.y0, y - 20); b.y1 = Math.max(b.y1, y + 12) } return { ...b, x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, w: b.x1 - b.x0, h: b.y1 - b.y0 } }
  Z(y) { return y / PX / SE }
  sync() {
    for (const [id, d] of this.D) if (!this.N.has(id)) { this.drop(d); this.D.delete(id) }
    for (const n of this.N.values()) { const kind = kindOf3(n.icon), key = kind + n.c; let d = this.D.get(n.id); if (d && d.key !== key) { this.drop(d); d = null } if (!d) { d = device(kind, this.tint(n.c)); d.key = key; d.yaw = YAW[kind] || 0; d.g.rotation.y = d.yaw; d.g.traverse(o => { o.userData.id = n.id }); this.root.add(d.g); this.D.set(n.id, d) } d.g.position.set((n.x + n.dx) / PX, 0, this.Z(n.gy)); n.dev = d }
    const b = this.bounds([...this.N.keys()]); if (isFinite(b.x)) { const k = this.st.key, x = b.x / PX, z = this.Z(b.y); k.position.set(x - 7, 15, z + 8); k.target.position.set(x, 0, z); this.st.shadowBox(Math.max(4, b.w / PX / 2 + 2, b.h / PX / SE / 2 + 2)) }
  }
  tint(c) { return this.o.tint ? this.o.tint(c) : '#6ea6ff' }
  drop(d) { this.root.remove(d.g); d.sc && d.sc.dispose(); d.g.traverse(o => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); const m = o.material; if (m && !m.userData.shared) m.dispose() }) }
  port(n, side, o) { const d = n.dev, hw = d.hw * PX, c = Math.cos(d.yaw), s = Math.sin(d.yaw) * SE, x = n.x + n.dx, q = Math.min(44, hw * .55); return side === 'r' ? [x + hw * c, n.gy - hw * s + o, 1, -s * .4] : side === 'l' ? [x - hw * c, n.gy + hw * s + o, -1, s * .4] : side === 'b' ? [x + o + hw * .3, n.gy + q, 0, 1] : [x + o + hw * .3, n.gy - q, 0, -1] }
  sides(H, V, gapX, gapY) { const n = this.narrow; return [[H[0], H[1], gapX > 10 ? 0 : 900], [V[0], V[1], n ? 0 : 220], [H[0], V[1], n ? 60 : 150], [V[0], H[1], n ? 60 : 150], ['l', 'l', gapX > 0 ? 400 : 40], ...(n ? [] : [['r', 'r', gapX > 0 ? 400 : 40]])] }
  /** Kabelning 3D yo‘li: portdan pasayadi, pol ustida yotadi va narigi portga ko‘tariladi. */
  lift(L, t) { return t < .5 ? lerp(L.ya, .075, ss(0, .3, t)) : lerp(.075, L.yb, ss(.7, 1, t)) }
  p3(L, t, out = V(0, 0, 0)) { const [x, y] = bez(L.c, t); return out.set(x / PX, this.lift(L, t), this.Z(y)) }
  cables() {
    for (const q of this.T.values()) { this.root.remove(q.g); q.a.geometry.dispose(); q.b.geometry.dispose(); q.m.dispose() } this.T.clear(); const sl = this.sl || (this.sl = acrylic({ a: .05, f: .7, p: 1.6, edge: '#7fa6e8', env: .9 }))
    for (const L of this.lanes.values()) { const e = s => L.c[s ? 6 : 0], A = L.a.dev, B = L.b.dev; L.ya = A.py; L.yb = B.py; void e; const pts = []; for (let i = 0; i <= 44; i++) pts.push(this.p3(L, i / 44)); const cv = new CatmullRomCurve3(pts), m = fiber('#6ea6ff'), a = new Mesh(new TubeGeometry(cv, 90, .05, 10), sl), b = new Mesh(new TubeGeometry(cv, 90, .017, 7), m), g = new Group(); a.renderOrder = 5; a.castShadow = true; m.uniforms.ph.value = L.ph; g.add(b, a); this.root.add(g); this.T.set(L.id, { g, a, b, m, L }) }
  }
  dustAt() { const b = this.bounds([...this.N.keys()]); this.dust.o.position.set(b.x / PX || 0, 0, this.Z(b.y) || 0) }
  /* ---------- kamera ---------- */
  aimCam() {
    const s = this.st, z = this.cz, x = this.cx / PX, k = this.Z(this.cy), D = this.H / (2 * Math.tan(s.cam.fov * Math.PI / 360) * PX * z), az = this.par.x * -.05, el = EL + this.par.y * .03
    s.cam.position.set(x + Math.sin(az) * Math.cos(el) * D, Math.sin(el) * D, k + Math.cos(az) * Math.cos(el) * D); s.cam.lookAt(x, 0, k); s.cam.updateMatrixWorld(); const ids = this.focusIds, B = ids && ids.length ? this.bounds(ids) : this.bounds([...this.N.keys()]); const r = B.h / PX / SE * CE * .5 + (ids ? 1.5 : 6) + 1.2 / z; s.focus = damp(s.focus, D, 9, .016); s.range = damp(s.range, r, 3, .016); if (!this.fogOn) { this.fogOn = 1 } s.scene.fog.near = D + 9; s.scene.fog.far = D + 46
  }
  at(x, y, up = 0, d = 0, t, L) { const o = this.st.project(V(x / PX, L ? this.lift(L, t) + .16 : .1, this.Z(y)), {}); return { x: o.x, y: o.y - up - (L ? 25 : 0), s: o.s / PX } }
  crown(n) { const d = n.dev, o = this.st.project(V((n.x + n.dx) / PX, d.h, this.Z(n.gy)), {}); return { x: o.x, y: o.y } }
  pose(far) {
    this.aimCam(); const o = {}
    for (const n of this.N.values()) {
      if (!n.el || !n.dev) continue; if (this.narrow) this.st.project(V((n.x + n.dx + 74) / PX, .62, this.Z(n.gy)), o); else this.st.project(V(n.x / PX, 0, this.Z(n.gy) + (n.dev.kind === 'server' || n.dev.kind === 'term' ? .8 : .72)), o)
      const s = Math.max(o.s / PX, far ? 0 : .5), a = this.narrow ? '-0%,-50%' : '-50%,0'; n.el.style.transform = `translate3d(${o.x.toFixed(2)}px,${(o.y + (this.narrow ? 0 : 7 * s)).toFixed(2)}px,0) translate(${a}) scale(${(s / 1.25).toFixed(4)})`; n.el.style.zIndex = 3 + Math.round(clamp(n.gy / 40 + 20, 0, 60))
    }
  }
  /* ---------- qurilma holati ---------- */
  info(id, o) { const d = this.D.get(id); if (!d) return; d.set(o); if (this.st && !this.st.live) this.lazy() }
  act(id, k = 1) { const d = this.D.get(id); d && d.act(k) }
  lazy() { clearTimeout(this.lz); this.lz = setTimeout(() => { if (!this.on && this.W) this.still() }, 60) }
  burst(x, y, c, n = 16, p = 1, L, t = 1) {
    const q = L ? this.p3(L, clamp(t, 0, 1)) : V(x / PX, .3, this.Z(y)), C = new Color(c).multiplyScalar(2.6); for (let i = 0; i < n * 1.6; i++) { const a = Math.random() * 6.283, e = Math.random() * 1.5 - .2, v = (.5 + Math.random() * 2.1) * p; this.sp.add(q.x, q.y, q.z, Math.cos(a) * Math.cos(e) * v, Math.sin(e) * v + .6, Math.sin(a) * Math.cos(e) * v, C, .012 + Math.random() * .02, .35 + Math.random() * .7) }
    if (p > 1.2) { this.shards.visible = true; this.sv = Array.from({ length: this.shn }, () => { const a = Math.random() * 6.28, e = Math.random() * 1.3; return { p: q.clone(), v: V(Math.cos(a) * Math.cos(e), Math.sin(e) * 1.2 + .4, Math.sin(a) * Math.cos(e)).multiplyScalar(.8 + Math.random() * 2), r: [Math.random() * 6, Math.random() * 6], w: [(Math.random() - .5) * 14, (Math.random() - .5) * 14], s: .35 + Math.random() * .95, l: 1.5 + Math.random() * .6 } }) }
  }
  /* ---------- kadr ---------- */
  resize() { const s = this.st; if (!s) return false; const ok = s.resize(); this.W = s.W; this.H = s.H; return ok }
  start() { if (this.on || !this.resize()) return; this.on = true; this.st.start() }
  stop() { this.on = false; this.st.stop(); for (const a of this.anims.splice(0)) a.res(false) }
  still() { if (this.resize()) { this.snap(); World.prototype.tick.call(this, 0); for (const d of this.D.values()) d.tick(.016, 1); this.st.render(0); this.st.render(0) } }
  draw(dt) {
    const s = this.st, t = this.t, foc = this.focusIds; for (const [id, d] of this.D) { d.tick(dt, t); void id }
    for (const q of this.T.values()) { const u = q.m.uniforms, near = !foc || (foc.includes(q.L.a.id) && foc.includes(q.L.b.id)); u.t.value = t; u.id.value = damp(u.id.value, this.idle ? .85 : near ? .3 : .06, 3, dt); u.dim.value = damp(u.dim.value, near ? 1 : .35, 4, dt); u.a.value = 0 }
    let fl = null; for (let i = this.flows.length - 1; i >= 0; i--) { const f = this.flows[i], q = this.T.get(String(f.L.id).replace('~', '')); if (f.dead) { f.a -= dt * 1.3; if (f.a <= 0) { this.flows.splice(i, 1); continue } } if (q) { const u = q.m.uniforms, rev = String(f.L.id)[0] === '~'; u.c.value.set(f.c); u.a.value = f.a; u.head.value = rev ? 1 - f.t : f.t } if (!f.dead && !fl) fl = f }
    const P = this.pk3, lit = fl && fl.L.ya != null && (fl.op ?? 1) > .03; P.visible = !!lit && !(fl.hit > 0)
    if (lit) {
      const a = this.p3(fl.L, clamp(fl.t, 0, 1)), b = this.p3(fl.L, clamp(fl.t + .015, 0, 1)), c = this.p3(fl.L, clamp(fl.t - .015, 0, 1)); P.position.copy(a); if (b.distanceToSquared(c) > 1e-7) { P.quaternion.setFromUnitVectors(V(1, 0, 0), b.sub(c).normalize()) } P.rotateX(t * 3.1); const k = Math.max(.001, (fl.k ?? 1) * (fl.op ?? 1)); P.scale.setScalar(k); this.open3.visible = !fl.enc; this.arm.visible = !!fl.enc; setGlow(this.core, fl.enc ? 3 : 5, fl.c); this.hl.material.color.set(fl.c); this.hl.scale.setScalar(fl.enc ? .7 : 1.15); this.hl.material.opacity = (fl.enc ? .3 : .55) * k; this.pl.color.set(fl.c); this.pl.intensity = 7 * k * (fl.enc ? .5 : 1); this.pl.position.set(0, .3, 0)
      if (fl.hit > 0) { this.pl.intensity = 0 } else if (dt) { const C = new Color(fl.c).multiplyScalar(1.5); for (let i = 0; i < 2; i++) this.sp.add(a.x + (Math.random() - .5) * .07, a.y + (Math.random() - .5) * .07, a.z + (Math.random() - .5) * .07, (Math.random() - .5) * .25, Math.random() * .4, (Math.random() - .5) * .25, C, .006 + Math.random() * .012, .3 + Math.random() * .6) }
    } else this.pl.intensity = 0
    const w = fl && fl.wall, sh = this.sh; if (w) { const [x, y, dx, dy, k] = w; sh.visible = true; sh.position.set(x / PX, .62, this.Z(y)); sh.rotation.set(0, Math.atan2(dx, dy / SE) , 0); sh.scale.setScalar(.6 + .4 * ss(0, 1, k)); this.shA = k; sh.material.uniforms.h.value = clamp(fl.hit, 0, 1) } else if (sh.visible) { this.shA -= dt * 2; if (this.shA <= 0) sh.visible = false } sh.material.uniforms.a.value = clamp(this.shA || 0, 0, 1); sh.material.uniforms.t.value = t
    if (this.shards.visible) { const m = new Matrix4(), q = new Quaternion(), e = new Euler(); let on = false; this.sv.forEach((r, i) => { r.l -= dt; r.v.y -= dt * 4.2; r.p.addScaledVector(r.v, dt); if (r.p.y < .03) { r.p.y = .03; r.v.y *= -.32; r.v.x *= .7; r.v.z *= .7 } r.r[0] += r.w[0] * dt; r.r[1] += r.w[1] * dt; const k = clamp(r.l * 2, 0, 1) * r.s; if (k > 0) on = true; m.compose(r.p, q.setFromEuler(e.set(r.r[0], r.r[1], 0)), V(k, k * 1.5, k * .5)); this.shards.setMatrixAt(i, m) }); this.shards.instanceMatrix.needsUpdate = true; if (!on) this.shards.visible = false }
    this.sp.tick(dt); const h = s.rt ? s.rt.height : 900, H = h / (2 * Math.tan(s.cam.fov * Math.PI / 360)); for (const q of [this.sp.m, this.dust.m]) { q.uniforms.H.value = H; q.uniforms.focus.value = s.focus } const D = this.dust; if (dt) { D.base.forEach((b, i) => { if (b[4]) return; D.p[i * 3] = b[0] + Math.sin(t * .11 + b[3]) * .8; D.p[i * 3 + 1] = b[1] + Math.sin(t * .17 + b[3] * 2) * .35; D.k[i * 2 + 1] = .5 + .5 * Math.sin(t * .6 + b[3] * 3) }); D.g.attributes.position.needsUpdate = D.g.attributes.k.needsUpdate = true }
  }
  tick() {}
  pick3(x, y) { void x; void y; return null }
  dispose() { this.stop(); clearTimeout(this.lz); for (const d of this.D.values()) d.sc && d.sc.dispose(); this.st.dispose() }
}
void mats
