/* 3D sahna: tugunlar — kichik buyumlar, xabarlar — yoy bo‘ylab uchadigan bo‘laklar, kamera — sekin ergashadi.
   Matnlar HTML’da qoladi: sahna faqat ularning ekrandagi joyini hisoblab beradi (`onPlace`). */
import {
  CanvasTexture, Color, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, NeutralToneMapping, NoToneMapping, PCFShadowMap,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, QuadraticBezierCurve3, RepeatWrapping, RingGeometry, Scene, SRGBColorSpace, TubeGeometry, Vector3, WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { Kit, palette } from './kit.js'
import { model, tint } from './models.js'

export const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const smooth = t => t * t * (3 - 2 * t)
const V = (x, y, z) => new Vector3(x, y, z)
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt))
/** Umumiy yoritish va fon: sahna ham, kichik rasmchalar ham shundan foydalanadi. */
export function lights(scene, P, size = 9) {
  const h = new HemisphereLight(P.dark ? '#8fb0ff' : '#e6efff', P.dark ? '#0a1222' : '#93aad0', P.dark ? 1.45 : 1.8)
  const k = new DirectionalLight('#ffffff', P.dark ? 1.9 : 1.75); k.position.set(-5, 11, 7); k.castShadow = true
  Object.assign(k.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 34 }); k.shadow.mapSize.set(1024, 1024); k.shadow.radius = 5; k.shadow.bias = -.0006; k.shadow.normalBias = .03
  const r = new DirectionalLight(P.dark ? '#6ea2ff' : '#ffe3c4', P.dark ? 1.1 : .55); r.position.set(7, 5, -6)
  scene.add(h, k, r)
}
export function renderer(canvas, P, o = {}) {
  const r = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', ...o })
  r.outputColorSpace = SRGBColorSpace; r.toneMapping = P.dark ? NeutralToneMapping : NoToneMapping
  r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap; r.setClearColor(0, 0)
  return r
}
export function environment(r, scene, P) { const g = new PMREMGenerator(r), e = g.fromScene(new RoomEnvironment(), .04); scene.environment = e.texture; scene.environmentIntensity = P.dark ? .07 : .1; g.dispose(); return e }

export class Stage {
  /** nodes: [{ id, icon, color, x, z }] — x, z “taxta” birliklarida; links: [[a, b], …] */
  constructor(canvas, host, o) {
    this.canvas = canvas; this.host = host; this.o = o; this.t = 0; this.raf = 0; this.jobs = new Set(); this.nodes = new Map(); this.links = new Map()
    this.az = this.azT = o.az ?? -.3; this.el = this.elT = o.el ?? .7; this.sway = 1; this.awake = 0
    this.look = V(0, 0, 0); this.lookT = V(0, 0, 0); this.dist = 20; this.distT = 20; this.focusIds = null; this.first = true
    this.tick = this.tick.bind(this)
    this.boot()
  }
  boot() {
    this.P = palette(this.host); this.kit = new Kit(this.P); this.scene = new Scene(); this.cam = new PerspectiveCamera(27, 1, .1, 120)
    if (!this.r) this.r = renderer(this.canvas, this.P); else this.r.toneMapping = this.P.dark ? NeutralToneMapping : NoToneMapping
    this.env = environment(this.r, this.scene, this.P)
    const N = this.o.nodes, X = N.map(n => n.x), Z = N.map(n => n.z), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Z), d = Math.max(...Z), ox = (a + b) / 2, oz = (c + d) / 2 + .2
    this.w0 = b - a; this.w = Math.max(4.6, b - a + 3.3); this.d = Math.max(4.2, d - c + 3.7); this.off = { x: ox, z: oz }
    lights(this.scene, this.P, Math.max(this.w, this.d) * .62 + 1)
    this.board(); for (const n of this.o.nodes) this.addNode(n); for (const [a, b] of this.o.links || []) this.addLink(a, b)
    this.resize()
  }
  /** Mavzu almashsa — hammasi yangi ranglarda qayta yig‘iladi. */
  retheme() { this.clear(); this.boot(); this.wake(4) }
  board() {
    const { w, d } = this, K = this.kit, P = this.P, g = new Group()
    const b = K.box(w, .34, d, P.board, { y: -.18, r: .16 }); b.castShadow = false
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#' + (P.dark ? P.blue : P.gray).getHexString(); x.globalAlpha = P.dark ? .32 : .5; x.beginPath(); x.arc(32, 32, 3.2, 0, 7); x.fill()
    const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(Math.round((w - .6) * 1.5), Math.round((d - .6) * 1.5)); t.colorSpace = SRGBColorSpace; t.anisotropy = 8
    const m = new Mesh(new PlaneGeometry(w - .6, d - .6), new MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .002; this.dots = m
    g.add(b, m, K.box(w + .05, .05, d + .05, P.blue, { y: -.31, r: .02, glow: P.dark ? .5 : 0, shadow: false })); this.scene.add(g)
  }
  addNode(n) {
    const K = this.kit.fork(), P = this.P, c = P[n.color || tint(n.icon)] || P.blue, g = new Group(), lift = new Group()
    const pad = K.cyl(.98, .13, P.pad, { y: .065, r: 1.03 }), rim = K.ring(1.0, .035, c, { y: .12, rx: Math.PI / 2, role: 'accent', shadow: false })
    const m = model(K, n.icon, c); m.position.y = .13; m.scale.setScalar(n.scale || 1)
    lift.add(m); g.add(pad, rim, lift); g.position.set(n.x - this.off.x, 0, n.z - this.off.z); this.scene.add(g)
    const o = { ...n, K, g, lift, m, rim, pos: g.position, dim: 0, dimT: 0, mark: null, mk: 0, mkT: 0, b: 0, bv: 0, seed: this.nodes.size * 1.37, shake: 0, show: 1, showT: 1 }
    this.nodes.set(n.id, o); return o
  }
  addLink(a, b) {
    const p = this.nodes.get(a), q = this.nodes.get(b), key = a + '>' + b; if (!p || !q || this.links.has(key)) return
    const two = (this.o.links || []).some(([x, y]) => x === b && y === a), [s, e] = this.ends(p.pos, q.pos, two ? .17 : 0, 1.16)
    const len = s.distanceTo(e), c = this.P.dark ? '#3b5178' : '#b9c6d9', m = this.kit.fork(), g = new Group()
    g.add(m.box(.075, .02, Math.max(.1, len - .22), c, { y: .012, z: -.08, r: 0, shadow: false, role: 'link' }))
    const h = m.cone(.12, .26, c, { y: .014, z: len / 2 - .12, rx: Math.PI / 2, shadow: false, role: 'link' }); h.scale.z = .16; g.add(h)
    g.position.copy(s).lerp(e, .5); g.lookAt(e.x, g.position.y, e.z); this.scene.add(g); this.links.set(key, { g, K: m, a, b, s, e, on: 0, onT: 0, c: null })
  }
  ends(p, q, off, r) { const d = V(q.x - p.x, 0, q.z - p.z), l = d.length() || 1; d.divideScalar(l); const n = V(-d.z, 0, d.x).multiplyScalar(off); return [V(p.x, 0, p.z).addScaledVector(d, r).add(n), V(q.x, 0, q.z).addScaledVector(d, -r).add(n)] }

  /* ---- boshqarish ---- */
  focus(ids) { this.focusIds = ids && ids.size ? ids : null; for (const n of this.nodes.values()) n.dimT = this.focusIds && !this.focusIds.has(n.id) ? .72 : 0; this.aim(); this.wake(3) }
  mark(id, k) { const n = this.nodes.get(id); if (!n) return; if (k) { n.mark = this.P[{ bad: 'coral', ok: 'green', off: 'gray', warn: 'amber' }[k] || k] || this.P.blue; n.mkT = 1; if (k === 'bad' && n.mkind !== 'bad') n.shake = 1; n.dimOff = k === 'off' ? .8 : 0 } else { n.mkT = 0; n.dimOff = 0 } n.mkind = k; this.wake(2) }
  show(ids) { for (const n of this.nodes.values()) n.showT = !ids || ids.has(n.id) ? 1 : 0; this.wake(3) }
  wake(s = 2) { this.awake = Math.max(this.awake, this.t + s); if (!this.raf && this.live) { this.last = performance.now(); this.raf = requestAnimationFrame(this.tick) } }
  start() { this.live = true; this.wake(8) }
  stop() { this.live = false; cancelAnimationFrame(this.raf); this.raf = 0 }
  job(f) { this.jobs.add(f); this.wake(1); return () => this.jobs.delete(f) }

  /** Xabar a dan b ga uchadi. ctx.speed — tezlik, ctx.alive() — hali kerakmi. */
  fly(a, b, color, ctx, o = {}) {
    const p = this.nodes.get(a), q = this.nodes.get(b), P = this.P, c = P[color] || P.blue
    if (!p || !q) return Promise.resolve(true)
    const self = a === b, two = this.links.has(b + '>' + a), [s, e] = this.ends(p.pos, q.pos, two ? .17 : 0, .55), D = s.distanceTo(e)
    s.y = .95; e.y = .95
    const mid = s.clone().lerp(e, .5); mid.y = .95 + Math.min(2.6, .75 + D * .2)
    const curve = self ? null : new QuadraticBezierCurve3(s, mid, e)
    const K = this.kit.fork(), pk = new Group(), core = K.box(.46, .34, .38, c, { r: .1, glow: P.dark ? .55 : .28 }), stripe = K.box(.478, .075, .398, P.body, { y: .04, r: .02, shadow: false })
    pk.add(core, stripe); this.scene.add(pk)
    const halo = new Mesh(this.kit.g('halo', () => new PlaneGeometry(1.9, 1.9)), new MeshBasicMaterial({ map: this.glowTex(), color: c, transparent: true, opacity: P.dark ? .75 : .4, depthWrite: false })); this.scene.add(halo)
    let tube = null, tm = null, N = 0
    if (curve) { const g = new TubeGeometry(curve, 56, .032, 6); N = g.index.count; tm = new MeshBasicMaterial({ color: c, transparent: true, opacity: .62, depthWrite: false }); tube = new Mesh(g, tm); g.setDrawRange(0, 0); this.scene.add(tube) }
    const link = this.links.get(a + '>' + b); if (link) { link.onT = 1; link.c = c }
    const dur = (self ? 1.5 : Math.max(1.15, Math.min(2.3, .85 + D * .13))) * (o.slow || 1)
    let u = 0, tmp = V(0, 0, 0), res; const out = new Promise(r => (res = r))
    const end = v => {
      off(); this.scene.remove(pk, halo); halo.material.dispose(); K.dropMats(); this.packet = null; if (link) link.onT = 0
      if (tube) { let f = 1; const x = this.job(dt => { f -= dt * .85; tm.opacity = Math.max(0, .62 * f); if (f <= 0) { x(); this.scene.remove(tube); tube.geometry.dispose(); tm.dispose() } }) }
      res(v)
    }
    const off = this.job(dt => {
      if (!ctx.alive()) return end(false)
      u += dt / dur * ctx.speed.value; const k = ease(Math.min(1, u))
      if (self) { const A = k * Math.PI * 2 - Math.PI / 2; tmp.set(p.pos.x + Math.cos(A) * 1.05, 1.9 + Math.sin(k * Math.PI) * .35, p.pos.z + Math.sin(A) * .7 + .1) } else { curve.getPoint(k, tmp); tube.geometry.setDrawRange(0, Math.floor(N * k / 36) * 36) }
      const grow = Math.min(1, u * 7, (1 - Math.min(1, u)) * 9 + .35)
      pk.position.copy(tmp); pk.scale.setScalar(grow); pk.rotation.y = this.t * 1.1; pk.rotation.x = Math.sin(this.t * 1.7) * .16
      halo.position.copy(tmp); halo.quaternion.copy(this.cam.quaternion); halo.scale.setScalar(grow * (1 + .07 * Math.sin(this.t * 5)))
      this.packet = pk.position
      if (u >= 1) { this.pulse(b, c); end(true) }
    })
    this.wake(dur + 2)
    return out
  }
  glowTex() { if (!this.gt) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.28, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); this.gt = new CanvasTexture(c) } return this.gt }
  /** Xabar yetib keldi: halqa yoyiladi, buyum yumshoq sakraydi. */
  pulse(id, c) {
    const n = this.nodes.get(id); if (!n) return; n.bv += 2.6
    const m = new Mesh(this.kit.g('wave', () => new RingGeometry(.94, 1.04, 56)), new MeshBasicMaterial({ color: c || this.P.blue, transparent: true, opacity: .8, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(n.pos.x, .14, n.pos.z); this.scene.add(m)
    let u = 0; const x = this.job(dt => { u += dt / 1.25; const k = 1 - Math.pow(1 - Math.min(1, u), 3); m.scale.setScalar(1 + k * .85); m.material.opacity = .8 * (1 - k); if (u >= 1) { x(); this.scene.remove(m); m.material.dispose() } })
    this.wake(2.5)
  }

  /* ---- kamera ---- */
  dir(az = this.az, el = this.el) { return V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)) }
  /** Berilgan tugunlar (yorliqlari bilan) ekranga sig‘adigan nuqta va masofa. */
  fit(ids, az, el) {
    const c = this.fc || (this.fc = this.cam.clone()), d = this.dir(az, el), W = this.sw || 700, H = this.sh || 400, pts = []
    c.fov = this.cam.fov; c.aspect = W / H; c.updateProjectionMatrix()
    for (const n of this.nodes.values()) if (!ids || ids.has(n.id)) pts.push([V(n.pos.x - 1, 0, n.pos.z + .9)], [V(n.pos.x + 1, 0, n.pos.z + .9)], [V(n.pos.x, 1.75, n.pos.z)], [V(n.pos.x, 0, n.pos.z + 1.05), 1])
    if (!pts.length) return { look: V(0, 0, 0), dist: 20 }
    if (!ids) for (const x of [-1, 1]) for (const z of [-1, 1]) pts.push([V(x * (this.w / 2 - .06), 0, z * (this.d / 2 - .06))])
    const look = V(0, 0, 0); for (const [p] of pts) look.addScaledVector(p, 1 / pts.length); let dist = 18; const pad = this.o.pad || { x: 46, t: 16, b: 62 }, q = V(0, 0, 0), rt = V(0, 0, 0), up = V(0, 0, 0), f = V(0, 0, 0)
    for (let i = 0; i < 12; i++) {
      c.position.copy(look).addScaledVector(d, dist); c.lookAt(look); c.updateMatrixWorld(); c.matrixWorld.extractBasis(rt, up, f)
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9
      for (const [p, lab] of pts) { q.copy(p).project(c); const sx = (q.x + 1) / 2 * W, sy = (1 - q.y) / 2 * H, ex = lab ? pad.x : 6; x0 = Math.min(x0, (sx - ex) / W); x1 = Math.max(x1, (sx + ex) / W); y0 = Math.min(y0, (sy - pad.t) / H); y1 = Math.max(y1, (sy + (lab ? pad.b : 0)) / H) }
      const s = 2 * dist * Math.tan(c.fov * Math.PI / 360), k = Math.max(x1 - x0, y1 - y0) / .965
      look.addScaledVector(rt, ((x0 + x1) / 2 - .5) * s * c.aspect).addScaledVector(up, -((y0 + y1) / 2 - .5) * s); dist *= 1 + (k - 1) * .85
    }
    return { look, dist }
  }
  /** Faol tugunlarga yaqinlashadi; telefonda ozroq — chetdagi tugunlar yorlig‘i kesilib qolmasin. */
  aim() { const A = this.fit(null, this.azT, this.elT); let L = A.look, D = A.dist; if (this.focusIds) { const F = this.fit(this.focusIds, this.azT, this.elT), tor = this.sw < 520; D = Math.max(F.dist * 1.06, A.dist * (tor ? .95 : .87)); L = A.look.clone().lerp(F.look, Math.min(tor ? .18 : .5, .12 + 3 * (1 - D / A.dist))) } this.lookT.copy(L); this.distT = D; if (this.first) { this.look.copy(L); this.dist = D; this.first = false } }
  /** O‘lcham almashganda brauzer kanvasni tozalaydi — shu zahoti qayta chizamiz, aks holda sahna bir lahza yo‘qolib ko‘rinadi. */
  resize() { const W = this.host.clientWidth, H = this.host.clientHeight, q = Math.min(this.maxDpr || 2, window.devicePixelRatio || 1); if (!W || !H) return; if (W !== this.sw || H !== this.sh || q !== this.dpr) { this.sw = W; this.sh = H; this.dpr = q; this.r.setPixelRatio(q); this.r.setSize(W, H, false) } this.cam.aspect = W / H; this.cam.updateProjectionMatrix(); this.aim(); if (this.live) this.r.render(this.scene, this.cam); this.wake(1.5) }
  orbit(dx, dy) { this.sway = 0; this.azT = Math.max(-1.25, Math.min(1.25, this.azT - dx * .006)); this.elT = Math.max(.22, Math.min(1.35, this.elT + dy * .005)); this.aim(); this.wake(3) }
  home() { this.azT = this.o.az ?? -.3; this.elT = this.o.el ?? .7; this.sway = 1; this.aim(); this.wake(4) }
  place(v, out = {}) { const q = (this.pv || (this.pv = V(0, 0, 0))).copy(v).project(this.cam); out.x = (q.x + 1) / 2 * this.sw; out.y = (1 - q.y) / 2 * this.sh; return out }

  /* ---- kadr ---- */
  tick(now) {
    const ms = now - this.last, dt = Math.max(0, Math.min(.05, ms / 1000)); this.last = now; this.t += dt
    this.meter(ms)
    for (const f of [...this.jobs]) f(dt)
    const busy = this.jobs.size > 0 || this.t < this.awake
    this.az = damp(this.az, this.azT + this.sway * Math.sin(this.t * .22) * .05, 2.6, dt); this.el = damp(this.el, this.elT, 2.6, dt)
    this.look.x = damp(this.look.x, this.lookT.x, 1.7, dt); this.look.y = damp(this.look.y, this.lookT.y, 1.7, dt); this.look.z = damp(this.look.z, this.lookT.z, 1.7, dt); this.dist = damp(this.dist, this.distT, 1.7, dt)
    this.cam.position.copy(this.look).addScaledVector(this.dir(), this.dist); this.cam.lookAt(this.look); this.cam.updateMatrixWorld()
    for (const n of this.nodes.values()) this.stepNode(n, dt)
    for (const l of this.links.values()) { l.on = damp(l.on, l.onT, 5, dt); if (l.on > .004 || l.was) { l.was = l.on > .004; for (const m of l.K.mats) m.color.copy(m.userData.base).lerp(l.c || m.userData.base, l.on) } l.g.visible = this.nodes.get(l.a).show > .5 && this.nodes.get(l.b).show > .5 }
    this.r.render(this.scene, this.cam)
    this.o.onPlace && this.o.onPlace(this)
    this.raf = busy && this.live ? requestAnimationFrame(this.tick) : 0
  }
  stepNode(n, dt) {
    n.bv += (-46 * n.b - 7.5 * n.bv) * dt; n.b += n.bv * dt
    n.show = damp(n.show, n.showT, 3.2, dt); n.g.visible = n.show > .01; n.shake = Math.max(0, n.shake - dt * .9)
    n.lift.scale.set(1 - n.b * .35, 1 + n.b * .55, 1 - n.b * .35); n.lift.position.y = Math.max(0, n.b) * .5 + (n.hover ? .1 : 0); n.lift.rotation.z = Math.sin(this.t * 26) * n.shake * n.shake * .1; n.g.scale.setScalar(smooth(Math.min(1, n.show)))
    const tk = n.m.userData.tick; tk && n.dim < .5 && tk(this.t + n.seed)
    const d = Math.max(n.dimT, n.dimOff || 0)
    if (Math.abs(n.dim - d) > .002 || Math.abs(n.mk - n.mkT) > .002 || !n.lit) {
      n.dim = damp(n.dim, d, 3, dt); n.mk = damp(n.mk, n.mkT, 4, dt); n.lit = true
      const cc = this.cc || (this.cc = new Color())
      for (const m of n.K.mats) { const u = m.userData; if (u.role === 'sign') { m.opacity = 1 - n.dim * .75; continue } if (!u.base) continue; cc.copy(u.base); if (u.role === 'accent' && n.mark) cc.lerp(n.mark, n.mk); cc.lerp(this.P.fog, n.dim * .88); m.color.copy(cc); if (m.emissive) { m.emissive.copy(cc); m.emissiveIntensity = u.glow * (1 - n.dim) } }
    }
  }
  /** Sekin qurilmada: avval aniqlik, keyin soya pasayadi. */
  meter(ms) { if (ms > 250) return; this.fa = (this.fa ?? 16) * .95 + ms * .05; this.fn = (this.fn || 0) + 1; if (this.fn < 50) return; if (this.fa > 30 && (this.maxDpr || 2) > 1) { this.maxDpr = 1; this.fn = 0; this.resize() } else if (this.fa > 42 && this.r.shadowMap.enabled) { this.r.shadowMap.enabled = false; this.fn = 0; this.scene.traverse(o => { o.material && (o.material.needsUpdate = true) }) } }
  pick(x, y) { let best = null, bd = 60 * 60; const o = {}; for (const n of this.nodes.values()) { this.place(V(n.pos.x, .7, n.pos.z), o); const d = (o.x - x) ** 2 + (o.y - y) ** 2; if (d < bd) { bd = d; best = n.id } } return best }
  clear() { for (const f of this.jobs) this.jobs.delete(f); for (const n of this.nodes.values()) n.K.dropMats(); for (const l of this.links.values()) l.K.dropMats(); this.nodes.clear(); this.links.clear(); if (this.dots) { this.dots.material.map.dispose(); this.dots.material.dispose(); this.dots.geometry.dispose() } this.env && this.env.dispose(); this.gt && this.gt.dispose(); this.gt = null; this.kit.dispose() }
  dispose() { this.stop(); this.clear(); this.r.dispose(); this.r.forceContextLoss() }
}
