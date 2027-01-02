/* Jonli sahna asosi: kamera, yorug‘lik dog‘lari, nurlar va kadr sikli.
   Hamma narsa videokartada chiziladi; kadr sekinlashsa, aniqlik o‘zi pasayadi — qotmaydi. */
import { AddEquation, BufferAttribute, CustomBlending, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, LinearSRGBColorSpace, Mesh, Matrix4, NoColorSpace, OneFactor, OneMinusSrcAlphaFactor, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Texture, Vector2, Vector3, Vector4, WebGLRenderTarget, WebGLRenderer } from 'three'
const rad = Math.PI / 180
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t
export const ss = (a, b, t) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t) }, s5 = (a, b, t) => { t = clamp((t - a) / (b - a)); return t * t * t * (t * (6 * t - 15) + 10) }
/** a da paydo bo‘ladi, b da yo‘qoladi */
export const win = (a, b, t, i = .25, o = i) => ss(a, a + i, t) * (1 - ss(b - o, b, t))
/** prujina: joyiga sakrab tushadi */
export const spring = (t, z = 5.5, w = 11) => t <= 0 ? 0 : 1 - Math.exp(-z * t) * (Math.cos(w * t) + z / w * Math.sin(w * t))
export const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
/* hamma model shu burchakdan suratga olingan */
const A = 27 * rad, B = 34 * rad, FV = 22, TF = Math.tan(FV / 2 * rad)
export const B34 = Math.sin(B), DIR = new Vector3(-Math.sin(A) * Math.cos(B), -Math.cos(A) * Math.cos(B), Math.sin(B)), RIGHT = new Vector3(Math.cos(A), -Math.sin(A), 0), UP = new Vector3(Math.sin(A) * Math.sin(B), Math.cos(A) * Math.sin(B), Math.cos(B)), AWAY = new Vector3(Math.sin(A), Math.cos(A), 0)
export const COL = { a: [1, .60, .22], b: [.30, .58, 1], g: [.24, .86, .48], r: [1, .27, .20], w: [1, .97, .93] }
export const premul = { blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, transparent: true }
export const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }'

export function tex(img, { mip = true, aniso = 4 } = {}) {
  const t = new Texture(img); t.flipY = false; t.colorSpace = NoColorSpace; t.generateMipmaps = mip; t.minFilter = mip ? LinearMipmapLinearFilter : LinearFilter; t.magFilter = LinearFilter; t.anisotropy = aniso; t.needsUpdate = true; return t
}
export async function loadTex(url, o = {}) {
  const r = await fetch(url); if (!r.ok) throw new Error(url)
  const b = await createImageBitmap(await r.blob(), { premultiplyAlpha: o.data ? 'none' : 'premultiply', colorSpaceConversion: 'none' }); return tex(b, o)
}
/** kalit kadrlar: tezlik uzilmaydigan (C1) egri chiziq — kamera to‘xtab-to‘xtab yurmaydi */
export function curve(keys) {
  const n = keys.length, d = keys[0].v.length, m = keys.map((k, i) => { const a = keys[Math.max(0, i - 1)], b = keys[Math.min(n - 1, i + 1)]; if (k.hold || a === k || b === k) return new Array(d).fill(0); return k.v.map((v, j) => { const p = (v - a.v[j]) / (k.t - a.t), q = (b.v[j] - v) / (b.t - k.t); return p * q <= 0 ? 0 : 2 * p * q / (p + q) }) })
  return t => { if (t <= keys[0].t) return keys[0].v; if (t >= keys[n - 1].t) return keys[n - 1].v; let i = 0; while (keys[i + 1].t < t) i++; const a = keys[i], b = keys[i + 1], h = b.t - a.t, u = (t - a.t) / h, u2 = u * u, u3 = u2 * u; return a.v.map((v, j) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * m[i][j] + (3 * u2 - 2 * u3) * b.v[j] + (u3 - u2) * h * m[i + 1][j]) }
}

/* ---- yorug‘lik dog‘lari va uchqunlar: bitta chizish buyrug‘i ---- */
class Glow {
  constructor(max = 700) {
    const g = this.g = new InstancedBufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.max = max; this.n = 0
    for (const [k, s] of [['iP', 4], ['iC', 4], ['iS', 4]]) { const a = this[k] = new InstancedBufferAttribute(new Float32Array(max * s), s); a.setUsage(DynamicDrawUsage); g.setAttribute(k, a) }
    this.mesh = new Mesh(g, new ShaderMaterial({ ...premul, blendDst: OneFactor, depthWrite: false, vertexShader: `attribute vec4 iP, iC, iS; varying vec2 p; varying vec4 c; varying float k; void main(){ p = position.xy; c = iC; k = iS.z; vec4 v = viewMatrix * vec4(iP.xyz, 1.); float cs = cos(iS.w), sn = sin(iS.w); vec2 q = position.xy * iS.xy; v.xy += vec2(q.x * cs - q.y * sn, q.x * sn + q.y * cs); gl_Position = projectionMatrix * v; vec4 w = projectionMatrix * vec4(v.xy, v.z + iP.w, 1.); gl_Position.z = w.z / w.w * gl_Position.w; }`, fragmentShader: `varying vec2 p; varying vec4 c; varying float k; void main(){ float r = length(p); if (r > 1.) discard; float a; if (k < .5) { float q = 1. - r; a = q * q * q * .55 + pow(q, 9.) * .9; } else if (k < 1.5) a = smoothstep(1., .55, r); else { float e = abs(r - .8); a = smoothstep(.2, 0., e) * (1. - .3 * r); } gl_FragColor = vec4(c.rgb * c.a * a, 0.); }` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 60
  }
  reset() { this.n = 0 }
  /** kind: 0 — halo, 1 — yadro, 2 — halqa; bias — shuncha masofadagi sirtdan oldinda chiziladi */
  add(x, y, z, s, c, a, kind = 0, bias = 3, sy = s, rot = 0) { if (a <= .002 || this.n >= this.max) return; const i = this.n++ * 4, P = this.iP.array, C = this.iC.array, S = this.iS.array; P[i] = x; P[i + 1] = y; P[i + 2] = z; P[i + 3] = bias; C[i] = c[0]; C[i + 1] = c[1]; C[i + 2] = c[2]; C[i + 3] = a; S[i] = s; S[i + 1] = sy; S[i + 2] = kind; S[i + 3] = rot }
  flush() { this.g.instanceCount = this.n; for (const k of ['iP', 'iC', 'iS']) { this[k].clearUpdateRanges(); this[k].addUpdateRange(0, this.n * 4); this[k].needsUpdate = true } this.mesh.visible = this.n > 0 }
}
/* ---- nurlar: ikki nuqta orasidagi yorug‘ chiziq (iz, havo oqimi, ma’lumot yo‘li) ---- */
class Beams {
  constructor(max = 260) {
    const g = this.g = new InstancedBufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.max = max; this.n = 0
    for (const [k, s] of [['iA', 4], ['iB', 4], ['iC', 4]]) { const a = this[k] = new InstancedBufferAttribute(new Float32Array(max * s), s); a.setUsage(DynamicDrawUsage); g.setAttribute(k, a) }
    this.mesh = new Mesh(g, new ShaderMaterial({ ...premul, blendDst: OneFactor, depthWrite: false, vertexShader: `attribute vec4 iA, iB, iC; varying vec2 p; varying vec4 c; varying float u; void main(){ p = position.xy; c = vec4(iC.rgb, abs(iC.w)); u = iC.w < 0. ? 1. : 0.; vec4 a = viewMatrix * vec4(iA.xyz, 1.), b = viewMatrix * vec4(iB.xyz, 1.); vec2 d = b.xy - a.xy; float l = max(length(d), 1e-4); d /= l; vec4 v = mix(a, b, position.x); v.xy += vec2(-d.y, d.x) * position.y * iA.w; v.z += iB.w; gl_Position = projectionMatrix * v; }`, fragmentShader: `varying vec2 p; varying vec4 c; varying float u; void main(){ float e = 1. - abs(p.y); float a = e * e * mix(smoothstep(0., .12, 1. - p.x) * p.x * p.x, 1., u); gl_FragColor = vec4(c.rgb * c.a * a, 0.); }` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 59
  }
  reset() { this.n = 0 }
  /** quyruq a dan boshlanadi, b — yorug‘ uchi */
  add(a, b, w, c, al, bias = 1, full = 0) { if (al <= .003 || this.n >= this.max) return; const i = this.n++ * 4, X = this.iA.array, Y = this.iB.array, C = this.iC.array; X[i] = a.x; X[i + 1] = a.y; X[i + 2] = a.z; X[i + 3] = w; Y[i] = b.x; Y[i + 1] = b.y; Y[i + 2] = b.z; Y[i + 3] = bias; C[i] = c[0]; C[i + 1] = c[1]; C[i + 2] = c[2]; C[i + 3] = full ? -al : al }
  flush() { this.g.instanceCount = this.n; for (const k of ['iA', 'iB', 'iC']) { this[k].clearUpdateRanges(); this[k].addUpdateRange(0, this.n * 4); this[k].needsUpdate = true } this.mesh.visible = this.n > 0 }
}

/* pol: to‘q, sal yaltiroq. Studiya chiroqlari (to‘rtburchak softbokslar) unda xira aks etadi, kamera aylansa aks ham siljiydi */
export const FLOOR = /* glsl */`uniform sampler2D ref; uniform vec2 rs; uniform float rk; uniform vec3 eye; uniform float expo, time, dk; varying vec3 d; varying vec2 v; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); }
float soft(vec3 p, vec3 r, vec3 c, vec2 s, float b){ vec3 n = normalize(-c), x = normalize(cross(vec3(0., 0., 1.), n)), y = cross(n, x); float k = dot(c - p, n) / min(dot(r, n), -1e-3); if (dot(r, n) > -.02 || k < 0.) return 0.; vec3 q = p + r * k - c; vec2 e = vec2(abs(dot(q, x)), abs(dot(q, y))) - s * .5; float w = b * k; return (1. - smoothstep(-w, w, e.x)) * (1. - smoothstep(-w, w, e.y)); }
void main(){ vec3 r = normalize(d); float t = eye.z / max(-r.z, 1e-3); vec2 p = eye.xy + r.xy * t; float dn = step(r.z, -1e-3), far = smoothstep(220., 1100., length(p)); vec3 P = vec3(p, 0.), R = vec3(r.xy, abs(r.z)); float fr = .055 + .945 * pow(1. - abs(r.z), 5.), g = n2(p * .045) * .6 + n2(p * .13) * .4;
  vec2 q = (p - vec2(0., 40.)) / vec2(230., 200.); vec3 c = vec3(.184, .189, .201) * (.80 + .36 * exp(-dot(q, q))); float b = .15 + .08 * g;
  vec3 s = vec3(.90, .95, 1.) * soft(P, R, vec3(-330., -130., 190.), vec2(160., 300.), b) * 1.0 + vec3(1., .93, .85) * soft(P, R, vec3(350., 90., 160.), vec2(90., 300.), b) * 1.1 + vec3(.88, .94, 1.) * soft(P, R, vec3(40., 420., 270.), vec2(420., 110.), b) + vec3(.92, .96, 1.) * soft(P, R, vec3(210., 400., 420.), vec2(400., 170.), b) * .8 + vec3(1., .99, .97) * soft(P, R, vec3(-50., 30., 330.), vec2(390., 240.), b) * .55;
  c += s * (.20 + fr * .9) * (.84 + .32 * g); if (rk > .5) { vec2 u = gl_FragCoord.xy * rs; vec4 m = vec4(0.); for (int i = 0; i < 9; i++) { float a = float(i) * 2.4 + h(gl_FragCoord.xy) * 1.2, q = sqrt((float(i) + .5) / 9.) * 13.; m += textureLod(ref, u + vec2(cos(a), sin(a)) * q * rs * 1.6, 2.); } m /= 9.; c = mix(c, c * .55 + m.rgb / max(m.a, .02) * .62, m.a * (.34 + fr * 1.1)); } c = mix(c, vec3(.158, .162, .173), far); c = mix(vec3(.158, .162, .173) + vec3(.05) * smoothstep(0., .5, r.z), c, dn); c *= expo * dk * (1. - .13 * dot(v, v)); gl_FragColor = vec4(c + (h(gl_FragCoord.xy + fract(time) * 61.) - .5) * .010, 1.); }`
export class Stage {
  constructor(canvas, host) {
    this.host = host; const r = this.r = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false }); r.outputColorSpace = LinearSRGBColorSpace; r.setClearColor(0x17191d, 1); r.sortObjects = true
    this.scene = new Scene(); this.cam = new PerspectiveCamera(FV, 1, 10, 3000); this.cam.up.set(0, 0, 1)
    /* hamma relyef shu yorug‘liklardan foydalanadi: xabar o‘tganda qurilmalar yoritiladi */
    this.U = { lp: { value: Array.from({ length: 6 }, () => new Vector4(0, 0, -1e4, 1)) }, lc: { value: Array.from({ length: 6 }, () => new Vector3()) }, expo: { value: 1 }, eye: { value: new Vector3() }, time: { value: 0 }, mir: { value: 0 } }; this.models = []; this.nl = 0
    this.glow = new Glow(); this.beams = new Beams(); this.scene.add(this.glow.mesh, this.beams.mesh)
    this.hand = { z: 1, yaw: 0, pitch: 0, x: 0, y: 0 }; this.want = { ...this.hand }; this.lim = { z: [.4, 4.5], yaw: [-1e9, 1e9], pitch: [-27, 50] }; this.fns = []; this.t = 0; this.pad = 0; this.vh = this.vh0 = 60; this.dt = 1 / 60; this.seen = true; this.q = Math.min(2, devicePixelRatio || 1); this.qm = this.q; this.acc = 0; this.cnt = 0; this.size()
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(host); this.io = new IntersectionObserver(e => (this.seen = e[e.length - 1].isIntersecting)); this.io.observe(host)
  }
  /** kanvasni boshqa oynaga ko‘chiradi: tekstura va shaderlar qayta yuklanmaydi */
  attach(host) { if (this.host === host) return this.size(); this.ro.disconnect(); this.io.disconnect(); this.host = host; host.prepend(this.r.domElement); this.seen = true; this.ro.observe(host); this.io.observe(host); this.size() }
  size() { const w = this.host.clientWidth, h = this.host.clientHeight; if (!w || !h) return; this.w = w; this.h = h; this.r.setPixelRatio(this.q); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.dirty = true }
  /** studiya: pol va uzoqdagi devor. Kamera aylansa ham, yorug‘lik joyida qoladi */
  backdrop() {
    const u = this.bu = { rx: { value: new Vector3() }, ry: { value: new Vector3() }, rf: { value: new Vector3() }, eye: this.U.eye, expo: this.U.expo, time: this.U.time, ref: { value: null }, rs: { value: new Vector2(1, 1) }, rk: { value: 1 }, dk: { value: 1 } }; this.bg = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'uniform vec3 rx, ry, rf; varying vec3 d; varying vec2 v; void main(){ v = position.xy; d = rf + rx * v.x + ry * v.y; gl_Position = vec4(v, 1., 1.); }', fragmentShader: FLOOR })); this.bg.frustumCulled = false; this.bg.renderOrder = -100; this.scene.add(this.bg)
  }
  mirror() {
    const r = this.r, c = this.cam, W = Math.max(8, Math.round(this.w * this.q / 4)), H = Math.max(8, Math.round(this.h * this.q / 4)); if (!this.mrt) { this.mrt = new WebGLRenderTarget(W, H, { generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter }); this.mc = new PerspectiveCamera(); this.mc.matrixAutoUpdate = this.mc.matrixWorldAutoUpdate = false; this.mc.layers.set(1); this.bu.ref.value = this.mrt.texture } if (this.mrt.width !== W || this.mrt.height !== H) this.mrt.setSize(W, H); this.bu.rs.value.set(1 / (this.w * this.q), 1 / (this.h * this.q))
    const m = this.mc, e = this.U.eye.value; m.projectionMatrix.copy(c.projectionMatrix); m.projectionMatrixInverse.copy(c.projectionMatrixInverse); m.matrixWorldInverse.copy(c.matrixWorldInverse).multiply(FLIP); m.matrixWorld.copy(m.matrixWorldInverse).invert(); e.z = -e.z; this.U.mir.value = 1; for (const q of this.models) q.aim(e, 0); const a = r.autoClear; r.autoClear = true; r.setRenderTarget(this.mrt); r.setClearColor(0, 0); r.render(this.scene, m); r.setRenderTarget(null); r.setClearColor(0x17191d, 1); r.autoClear = a; e.z = -e.z; this.U.mir.value = 0; for (const q of this.models) q.aim(e, 0)
  }
  /** p — nishon nuqta, bw×bh — kadrga sig‘adigan o‘lcham (birlik), yaw/pitch — burilish (gradus) */
  look(p, bw, bh, yaw = 0, pitch = 0, k = 1) {
    const ph = this.pad / this.h, H = this.hand, vh0 = Math.max(bh / (1 - ph), bw / this.cam.aspect), vh = vh0 / H.z, Y = (yaw + H.yaw + Math.sin(this.t * .23) * 1.1 * k) * rad, P = (pitch + H.pitch + Math.sin(this.t * .19 + 1) * .6 * k) * rad, a = -A + Y, b = clamp(B + P, 5 * rad, 86 * rad), cb = Math.cos(b), d = this.d = vh / 2 / TF, D = _d.set(Math.sin(a) * cb, -Math.cos(a) * cb, Math.sin(b)); this.vh = vh; this.vh0 = vh0
    _u.set(-Math.sin(a) * Math.sin(b), Math.cos(a) * Math.sin(b), Math.cos(b)); _r.set(Math.cos(a), Math.sin(a), 0); _t.copy(p).addScaledVector(_u, -vh * ph / 2); _t.x += H.x; _t.y += H.y; this.ya = yaw; this.pi = pitch; const c = this.cam; c.position.copy(_t).addScaledVector(D, d); c.lookAt(_t); c.fov = FV; c.near = Math.max(1, d * .12); c.far = d + 900; c.updateProjectionMatrix(); c.updateMatrixWorld(); this.U.eye.value.copy(c.position); this.view = { right: _r, up: _u, dir: D }
    if (this.bg) { const u = this.bu; u.rx.value.copy(_r).multiplyScalar(TF * c.aspect); u.ry.value.copy(_u).multiplyScalar(TF); u.rf.value.copy(D).negate() }
  }
  /** ekranda (x o‘ngga, y tepaga) T yonida turgandek ko‘rinadigan, lekin kameraga z birlik yaqin nuqta */
  hud(T, x, y, z, o) { return o.copy(T).addScaledVector(this.view.right, x).addScaledVector(this.view.up, y).lerp(this.cam.position, z / this.d) }
  /** nuqtaning nishonga nisbatan uzoqligi: 1 — nishon bilan bir xil masofada */
  far(p) { return _t.copy(this.cam.position).sub(p).dot(this.view.dir) / this.d }
  /** harakatlanuvchi yorug‘lik: r — ta’sir radiusi */
  light(x, y, z, r, c, k) { if (k > .003) (this.LL || (this.LL = [])).push([k * r, x, y, z, r, c[0] * k, c[1] * k, c[2] * k]) }
  /** chiroqlar ko‘p bo‘lsa, eng kuchli oltitasi qoladi */
  lamps() { const L = this.LL || []; if (L.length > 6) L.sort((a, b) => b[0] - a[0]); this.nl = Math.min(6, L.length); for (let i = 0; i < 6; i++) { const q = L[i]; if (q) { this.U.lp.value[i].set(q[1], q[2], q[3], q[4]); this.U.lc.value[i].set(q[5], q[6], q[7]) } else this.U.lc.value[i].set(0, 0, 0) } L.length = 0 }
  /** 3D nuqtaning ekrandagi joyi (CSS px) */
  px(p) { _t.copy(p).project(this.cam); return [(_t.x * .5 + .5) * this.w, (-_t.y * .5 + .5) * this.h] }
  start() { let last = performance.now(); const f = now => { this.raf = requestAnimationFrame(f); const ms = now - last; last = now; if (this.idle || !this.seen || document.hidden) return; this.tune(ms); this.frame(Math.min(.05, ms / 1000)) }; this.raf = requestAnimationFrame(f) }
  /** sekin kompyuterda aniqlik pog‘onama-pog‘ona pasayadi */
  tune(ms) { if (ms > 250) return; this.acc += ms; if (++this.cnt < 45) return; const a = this.acc / this.cnt; this.acc = this.cnt = 0; this.fps = 1000 / a; if (a > 21 && this.q > 1) { this.q = Math.max(1, this.q - .34); this.size() } else if (a > 30 && this.q > .7) { this.q -= .15; this.size() } }
  /** yumshoq chegara: chetga yetganda qo‘l ostida sekinlashadi, qo‘yib yuborilsa qaytadi */
  turn(dyaw, dpitch) { const W = this.want, f = (k, d) => { const [a, b] = this.lim[k], v = W[k], o = v > b ? v - b : v < a ? a - v : 0; W[k] = v + d * (d * (v > 0 ? 1 : -1) > 0 ? 1 / (1 + o * .7) : 1) }; f('yaw', dyaw); f('pitch', dpitch) }
  /** kamera o‘qlari (qo‘l bilan burilgani bilan birga) */
  axes() { if (this.tekis) return AX0; const W = this.want, a = -A + ((this.ya || 0) + W.yaw) * rad, b = clamp(B + ((this.pi || 0) + W.pitch) * rad, 5 * rad, 86 * rad); return [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b)] }
  /* Siljish (x, y) polda o‘lchanadi: surilgandan keyin aylantirilsa, sahna shu joy atrofida aylanadi. */
  /** f marta yaqinlashtirish; nx, ny — kursor joyi (−1…1, y tepaga): kursor ostidagi narsa joyida qoladi. Joy berilmasa — ekran o‘rtasiga. tekis — 2D ko‘rinish */
  zoom(f, nx, ny) {
    const W = this.want, flat = this.tekis, s0 = this.vh0 / W.z / 2; if (f > 1.7 || f < .6) this.sekin = this.t + 1; W.z = clamp(W.z * f, this.lim.z[0], Math.min(this.lim.z[1], Math.max(2.5, this.vh0 / 2 / TF / 40)))
    if (nx != null) { const [sa, ca, sb, cb] = this.axes(), m = s0 - this.vh0 / W.z / 2, R = nx * this.cam.aspect, r = m * R, u = m * (ny - (flat ? 0 : this.pad / this.h)); if (flat) this.sur(r, u, 0); else { const l = -u * cb / Math.min(-.06, -sb + ny * TF * cb); W.x += ca * r - sa * sb * u + l * (-sa * cb + ca * R * TF - sa * sb * ny * TF); W.y += sa * r + ca * sb * u + l * (ca * cb + sa * R * TF + ca * sb * ny * TF) } }
    this.keep()
  }
  /** nishonni ekran bo‘ylab suradi: r — o‘ngga, u — tepaga (birlik) */
  sur(r, u, lo = .34) { const W = this.want, [sa, ca, sb] = this.axes(), k = u / Math.max(lo, sb); W.x += ca * r - sa * k; W.y += sa * r + ca * k }
  pan(dx, dy) { const k = this.vh0 / this.want.z / this.h; this.sur(-dx * k, dy * k); this.keep() }
  /** 2D uchun: siljishning ekrandagi ikki qismi */
  get xy() { const H = this.hand, [sa, ca, sb] = this.axes(); return [H.x * ca + H.y * sa, (H.y * ca - H.x * sa) * sb] }
  keep() { const W = this.want, R = this.vh0 * Math.max(this.cam.aspect, 1.79) * .62, q = Math.hypot(W.x, W.y); if (q > R) { W.x *= R / q; W.y *= R / q } }
  home() { this.sekin = this.t + 1.2; Object.assign(this.want, { z: 1, yaw: 0, pitch: 0, x: 0, y: 0 }) }
  get moved() { const W = this.want; return Math.abs(Math.log(W.z)) > .02 || Math.abs(W.yaw) > .6 || Math.abs(W.pitch) > .6 || Math.hypot(W.x, W.y) > this.vh0 * .01 }
  frame(dt) { this.dt = dt; this.t += dt; const e = 1 - Math.exp(-dt * (this.t < this.sekin ? 4.6 : 9)), W = this.want, H = this.hand; if (!this.held) for (const k of ['yaw', 'pitch']) { const [a, b] = this.lim[k]; W[k] += (clamp(W[k], a, b) - W[k]) * (1 - Math.exp(-dt * 7)) } for (const k in H) if (k !== 'z') H[k] += (W[k] - H[k]) * e; H.z = 1 / (1 / H.z + (1 / W.z - 1 / H.z) * e); this.U.time.value = this.t; this.nl = 0; this.glow.reset(); this.beams.reset(); for (const f of this.fns) f(dt, this.t); this.lamps(); this.glow.flush(); this.beams.flush(); this.post?.(); if (this.off) return; if (this.bg && this.q > .85) { this.mirror(); this.bu.rk.value = 1 } else if (this.bg) this.bu.rk.value = 0; this.r.render(this.scene, this.cam) }
  /** hamma shakl va shader oldindan yuklanadi: birinchi marta ko‘ringanda kadr uzilmaydi */
  warm() { const v = []; this.scene.traverse(o => { if (!o.visible) { v.push(o); o.visible = true } }); this.glow.g.instanceCount = this.beams.g.instanceCount = 1; this.r.compile(this.scene, this.cam); this.r.render(this.scene, this.cam); for (const o of v) o.visible = false }
  dispose() { cancelAnimationFrame(this.raf); this.mrt?.dispose(); this.ro.disconnect(); this.io.disconnect(); this.scene.traverse(o => { o.geometry?.dispose(); if (o.material) { for (const u of Object.values(o.material.uniforms || {})) u.value?.isTexture && u.value.dispose(); o.material.dispose() } }); this.r.dispose(); this.r.forceContextLoss() }
}
const AX0 = [-Math.sin(A), Math.cos(A), Math.sin(B), Math.cos(B)]
const FLIP = new Matrix4().makeScale(1, 1, -1), _d = new Vector3(), _u = new Vector3(), _t = new Vector3(), _r = new Vector3()
