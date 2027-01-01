/* Studiya: kino darajasidagi real vaqt 3D. Fizik materiallar, HDR yorug‘lik, polning aksi,
   fokus chuqurligi (DOF), yumshoq porlash (bloom) va rang bilan yakuniy ishlov. Sahnalar faqat shu yadro ustiga quriladi. */
import {
  ACESFilmicToneMapping, AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, DepthTexture, DirectionalLight, DoubleSide, Fog, HalfFloatType,
  HemisphereLight, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, NoBlending, NoToneMapping, OrthographicCamera, PCFShadowMap, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, Points, RGBAFormat, Scene, ShaderMaterial, SphereGeometry, BackSide, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget,
} from 'three'
void ACESFilmicToneMapping
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, V3 = (x = 0, y = 0, z = 0) => new Vector3(x, y, z)
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt))
export const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
const TRI = new BufferGeometry(); TRI.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))
const VS = 'varying vec2 v; void main(){ v = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }'
const pass = (fs, u, o = {}) => new ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: Object.fromEntries(Object.entries(u).map(([k, x]) => [k, { value: x }])), depthTest: false, depthWrite: false, blending: NoBlending, toneMapped: false, ...o })

/** Studiya yoritgichlari: metall va shishadagi uzun yaltiroq chiziqlar aynan shulardan keladi. */
function softbox() { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 6, 64, 64, 90); g.addColorStop(0, '#fff'); g.addColorStop(.6, '#c9c9c9'); g.addColorStop(1, '#5a5a5a'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new CanvasTexture(c) }
export function studioEnv(r, mood = {}) {
  const s = new Scene(), map = softbox(), G = new BoxGeometry(1, 1, 1), M = [], { warm = '#ff8a3d', cool = '#3f86ff', k = 1, fill = 1 } = mood
  const lamp = (w, h, x, y, z, c, i) => { const m = new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i), map }), e = new Mesh(G, m); e.scale.set(w, h, .1); e.position.set(x, y, z); e.lookAt(0, 0, 0); s.add(e); M.push(m) }
  const room = new Mesh(new SphereGeometry(40, 24, 16), new MeshBasicMaterial({ color: '#0b111d', side: BackSide })); s.add(room)
  lamp(11, 4.5, 0, 13, 3, '#ffffff', 7 * k); lamp(2.2, 13, -12, 4, 5, cool, 9 * k); lamp(2, 12, 12, 3.5, 4, warm, 10 * k); lamp(13, 1.1, 0, 6, -13, '#dfe9ff', 9 * k); lamp(5, 2.4, -7, 1.5, 12, '#a9c4ff', 1.5 * fill); lamp(4, 1.6, 8, 8, 9, '#fff1e2', 4 * fill); lamp(20, 7, -3, 7, 17, '#9fb2d6', 1.15 * fill); lamp(9, 5, 9, 1, 15, '#c9a389', .8 * fill); lamp(14, 9, 15, 4, -6, '#5a6f99', .6 * fill); lamp(14, 9, -15, 4, -5, '#8a7468', .55 * fill); lamp(20, 7, 7, -5, 15, '#b9c8e4', .95 * fill); lamp(12, 6, -10, -5, 13, '#8fa4cc', .8 * fill); lamp(30, 30, 0, -15, 0, '#131c30', 1)
  const p = new PMREMGenerator(r), t = p.fromScene(s, .012); p.dispose(); G.dispose(); map.dispose(); M.forEach(m => m.dispose()); room.geometry.dispose(); room.material.dispose(); return t
}

const DOWN = `varying vec2 v; uniform sampler2D t; uniform vec2 px; void main(){ vec2 p = px; vec4 a = texture2D(t, v + p*vec2(-2.,2.)), b = texture2D(t, v + p*vec2(0.,2.)), c = texture2D(t, v + p*vec2(2.,2.)), d = texture2D(t, v + p*vec2(-2.,0.)), e = texture2D(t, v), f = texture2D(t, v + p*vec2(2.,0.)), g = texture2D(t, v + p*vec2(-2.,-2.)), h = texture2D(t, v + p*vec2(0.,-2.)), i = texture2D(t, v + p*vec2(2.,-2.)), j = texture2D(t, v + p*vec2(-1.,1.)), k = texture2D(t, v + p*vec2(1.,1.)), l = texture2D(t, v + p*vec2(-1.,-1.)), m = texture2D(t, v + p*vec2(1.,-1.)); gl_FragColor = e*.125 + (a+c+g+i)*.03125 + (b+d+f+h)*.0625 + (j+k+l+m)*.125; }`
const UP = `varying vec2 v; uniform sampler2D t; uniform vec2 px; uniform float k; void main(){ vec2 p = px; vec4 s = texture2D(t, v)*4.; s += (texture2D(t, v+vec2(p.x,0.))+texture2D(t, v-vec2(p.x,0.))+texture2D(t, v+vec2(0.,p.y))+texture2D(t, v-vec2(0.,p.y)))*2.; s += texture2D(t, v+p)+texture2D(t, v-p)+texture2D(t, v+vec2(p.x,-p.y))+texture2D(t, v+vec2(-p.x,p.y)); gl_FragColor = vec4(s.rgb/16.*k, 1.); }`
const COC = `varying vec2 v; uniform sampler2D t, d; uniform vec2 px; uniform float near, far, focus, range; float lin(float z){ return near*far/(far-(far-near)*z); }
void main(){ vec3 s = vec3(0.); float w = 0.; for (int i = 0; i < 4; i++) { vec2 o = vec2(float(i & 1) - .5, float(i >> 1) - .5) * px; vec3 c = min(texture2D(t, v + o).rgb, vec3(24.)); float k = 1. / (1. + max(c.r, max(c.g, c.b)) * .25); s += c * k; w += k; } float z = lin(texture2D(d, v).x); gl_FragColor = vec4(s / w, clamp((abs(z - focus) - range) / (range * 1.7), 0., 1.)); }`
const FINAL = `varying vec2 v; uniform sampler2D t, b, h; uniform vec2 px, half_; uniform float ex, bs, dof, time, vig, asp, ca; uniform vec3 lift, tint;
vec3 aces(vec3 x){ mat3 a = mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777), o = mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); x = a*x; x = (x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081); return clamp(o*x, 0., 1.); }
float n(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time*7.13)*43758.5453); }
void main(){ vec2 c = v - .5; vec2 o = c * dot(c, c) * ca; vec3 s = vec3(texture2D(t, v - o).r, texture2D(t, v).g, texture2D(t, v + o).b);
#ifdef DOF
  float coc = texture2D(h, v).a;
  if (coc > .015) { vec3 q = s * .5; float w = .5, a = n(v * 91.) * 1.7; for (int i = 1; i < 30; i++) { float r = sqrt(float(i) / 29.); a += 2.39996; vec2 p = vec2(cos(a), sin(a)) * r; vec4 x = texture2D(h, v + p * half_ * dof * (.25 + .75 * coc)); float k = smoothstep(.0, .3, x.a - r * .35 * coc) + .0015; q += x.rgb * k; w += k; } s = mix(s, q / w, smoothstep(.015, .22, coc)); }
#endif
  s = mix(s, texture2D(b, v).rgb, bs); s *= ex; s *= tint; float e = dot(c * vec2(asp, 1.), c * vec2(asp, 1.)); s *= mix(1., smoothstep(.95, .12, e), vig); s = aces(s); s = s + lift * (1. - s) * (1. - s); s = pow(max(s, 0.), vec3(1. / 2.2)); s += (n(v * 513.7) - .5) * .022; gl_FragColor = vec4(s, 1.); }`

/** Polning aksi: sahna ko‘zgudagi kameradan chiziladi va masofaga qarab xiralashadi. */
function makeFloor(size, o) {
  const m = new MeshStandardMaterial({ color: o.color || '#0b0f17', roughness: o.rough ?? .58, metalness: .0, envMapIntensity: .16 }), u = { tRef: { value: null }, texM: { value: new Matrix4() }, str: { value: o.reflect ?? .55 }, blur: { value: o.blur ?? 2.4 } }
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 texM; varying vec4 vRf; varying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wp_ = modelMatrix * vec4(transformed, 1.); vRf = texM * wp_; vWp = wp_.xyz;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tRef; uniform float str, blur; varying vec4 vRf; varying vec3 vWp; float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.54); }')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nvec2 ru = vRf.xy / vRf.w; float fr = pow(1. - abs(normalize(vViewPosition).z * 0. + dot(normalize(cameraPosition - vWp), vec3(0., 1., 0.))), 2.2); vec2 jt = (vec2(h2(gl_FragCoord.xy), h2(gl_FragCoord.yx + 7.)) - .5) * .0035 * blur; vec3 rc = textureLod(tRef, ru + jt, blur).rgb * .55 + textureLod(tRef, ru - jt, blur + 1.6).rgb * .45; totalEmissiveRadiance += min(rc, vec3(6.)) * str * (.16 + .84 * fr);')
  }
  const f = new Mesh(new PlaneGeometry(size, size), m); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; f.userData.u = u; return f
}

export class Studio {
  constructor(canvas, host, o = {}) {
    this.canvas = canvas; this.host = host; this.o = o; this.t = 0; this.live = false; this.raf = 0; this.W = this.H = 0; this.upd = []
    const r = (this.r = new WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' })); r.toneMapping = NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap; r.autoClear = true; r.info.autoReset = true; r.transmissionResolutionScale = .7
    this.scene = new Scene(); this.cam = new PerspectiveCamera(o.fov || 24, 1, .5, 260); this.env = studioEnv(r, o.mood); this.scene.environment = this.env.texture; this.scene.environmentIntensity = o.env ?? 1
    const bg = new Color(o.bg || '#060a14'); this.scene.background = bg; this.scene.fog = new Fog(bg, 30, 90); this.focus = 10; this.range = o.range ?? 3; this.q = { dpr: o.dpr || 2, dof: o.dof ?? true, ref: o.floor !== false, ms: 4 }; if (o.low) Object.assign(this.q, { dpr: 1.5, dof: false })
    const k = (this.key = new DirectionalLight('#ffffff', o.key ?? 2.2)); k.position.set(-6, 12, 7); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.radius = 6; k.shadow.bias = -.0004; k.shadow.normalBias = .03; this.scene.add(k, k.target); this.shadowBox(o.span || 9)
    const rim = new DirectionalLight('#6ea2ff', .5); rim.position.set(7, 5, -9); this.scene.add(rim, new HemisphereLight('#6f8fd0', '#05070c', .35))
    if (o.floor !== false) { this.floor = makeFloor(260, o.floor || {}); this.scene.add(this.floor); this.mirror = new PerspectiveCamera() }
    this.quad = new Mesh(TRI, null); this.quad.frustumCulled = false; this.qs = new Scene(); this.qs.add(this.quad); this.qc = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
    this.m = { coc: pass(COC, { t: null, d: null, px: new Vector2(), near: .5, far: 260, focus: 10, range: 3 }), down: pass(DOWN, { t: null, px: new Vector2() }), up: pass(UP, { t: null, px: new Vector2(), k: 1 }, { blending: AdditiveBlending }), fin: pass(FINAL, { t: null, b: null, h: null, px: new Vector2(), half_: new Vector2(), ex: o.exposure ?? 1, bs: o.bloom ?? .09, dof: 9, time: 0, vig: o.vig ?? .8, asp: 1, ca: o.ca ?? .006, lift: new Color(o.lift || '#03050b'), tint: new Color('#ffffff') }) }
    this.tick = this.tick.bind(this); this.dofDef()
  }
  dofDef() { const f = this.m.fin; if (this.q.dof) f.defines = { DOF: '' }; else f.defines = {}; f.needsUpdate = true }
  shadowBox(s) { const c = this.key.shadow.camera; Object.assign(c, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 40 }); c.updateProjectionMatrix() }
  targets() {
    this.free(); const w = Math.max(8, Math.round(this.W * this.dpr)), h = Math.max(8, Math.round(this.H * this.dpr)), T = (a, b, o) => new WebGLRenderTarget(Math.max(2, a), Math.max(2, b), { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false, ...o })
    this.rt = T(w, h, { samples: this.q.ms, depthBuffer: true }); this.rt.depthTexture = new DepthTexture(w, h); this.dn = []; this.up = []; let a = w, b = h
    for (let i = 0; i < 6 && Math.min(a, b) > 12; i++) { a = a >> 1; b = b >> 1; this.dn.push(T(a, b)); this.up.push(T(a, b)) } if (this.floor && this.q.ref) this.rf = T(w >> 1, h >> 1, { depthBuffer: true, generateMipmaps: true, minFilter: LinearMipmapLinearFilter })
  }
  free() { for (const t of [this.rt, this.rf, ...(this.dn || []), ...(this.up || [])]) if (t) { t.depthTexture && t.depthTexture.dispose(); t.dispose() } this.rt = this.rf = null; this.dn = []; this.up = [] }
  resize() {
    const W = this.host.clientWidth, H = this.host.clientHeight; if (!W || !H) return false; const d = Math.min(this.q.dpr, devicePixelRatio || 1); if (W === this.W && H === this.H && d === this.dpr && this.rt) return true
    this.W = W; this.H = H; this.dpr = d; this.r.setPixelRatio(d); this.r.setSize(W, H, false); this.cam.aspect = W / H; this.cam.updateProjectionMatrix(); this.targets(); if (this.onResize) this.onResize(); if (this.live) this.render(0); return true
  }
  /** Bitta yozuvsiz kadr: aks → sahna → xiralik va porlash → yakuniy rang. */
  render(dt) {
    const { r, scene, cam, m } = this; if (!this.rt) return; cam.updateMatrixWorld()
    if (this.floor) { const u = this.floor.userData.u; if (this.rf) { this.aimMirror(); this.floor.visible = false; const s = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = true; r.setRenderTarget(this.rf); r.render(scene, this.mirror); r.shadowMap.autoUpdate = false; this.floor.visible = true; u.tRef.value = this.rf.texture; r.setRenderTarget(this.rt); r.render(scene, cam); r.shadowMap.autoUpdate = s } else { u.str.value = 0; u.tRef.value = this.blk || (this.blk = new CanvasTexture(document.createElement('canvas'))); r.setRenderTarget(this.rt); r.render(scene, cam) } } else { r.setRenderTarget(this.rt); r.render(scene, cam) }
    const go = (mat, to) => { this.quad.material = mat; r.setRenderTarget(to); r.render(this.qs, this.qc) }, ac = r.autoClear
    const c = m.coc.uniforms; c.t.value = this.rt.texture; c.d.value = this.rt.depthTexture; c.px.value.set(1 / this.rt.width, 1 / this.rt.height); c.near.value = cam.near; c.far.value = cam.far; c.focus.value = this.focus; c.range.value = this.range; go(m.coc, this.dn[0])
    for (let i = 1; i < this.dn.length; i++) { m.down.uniforms.t.value = this.dn[i - 1].texture; m.down.uniforms.px.value.set(1 / this.dn[i - 1].width, 1 / this.dn[i - 1].height); go(m.down, this.dn[i]) }
    const n = this.dn.length; m.up.blending = NoBlending; m.down.uniforms.t.value = this.dn[n - 1].texture; m.down.uniforms.px.value.set(0, 0); go(m.down, this.up[n - 1])
    for (let i = n - 2; i >= 0; i--) { m.down.uniforms.t.value = this.dn[i].texture; m.down.uniforms.px.value.set(0, 0); go(m.down, this.up[i]); r.autoClear = false; m.up.blending = AdditiveBlending; m.up.uniforms.t.value = this.up[i + 1].texture; m.up.uniforms.px.value.set(1 / this.up[i + 1].width, 1 / this.up[i + 1].height); m.up.uniforms.k.value = .95; go(m.up, this.up[i]); r.autoClear = ac }
    const f = m.fin.uniforms; f.t.value = this.rt.texture; f.b.value = this.up[0].texture; f.h.value = this.dn[0].texture; f.px.value.set(1 / this.rt.width, 1 / this.rt.height); f.half_.value.set(1 / this.dn[0].width, 1 / this.dn[0].height); f.dof.value = (this.o.blurPx || 9) * this.dpr * .5 * (this.H / 440); f.time.value = this.t % 10; f.asp.value = this.W / this.H; m.fin.uniforms.bs.value = (this.o.bloom ?? .09) ; go(m.fin, null)
  }
  aimMirror() {
    const c = this.cam, v = this.mirror, n = V3(0, 1, 0), p = V3().setFromMatrixPosition(c.matrixWorld), rot = new Matrix4().extractRotation(c.matrixWorld), view = V3().sub(p).reflect(n).negate(), look = V3(0, 0, -1).applyMatrix4(rot).add(p), tg = V3().sub(look).reflect(n).negate()
    v.position.copy(view); v.up.set(0, 1, 0).applyMatrix4(rot).reflect(n); v.lookAt(tg); v.near = c.near; v.far = c.far; v.updateMatrixWorld(); v.projectionMatrix.copy(c.projectionMatrix)
    this.floor.userData.u.texM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse)
  }
  tick(now) {
    if (!this.live) return; this.raf = requestAnimationFrame(this.tick); const ms = now - this.last; if (this.slow && ms < 30) return; this.last = now; const dt = clamp(ms / 1000, 0, .05); this.t += dt; for (const f of this.upd) f(dt, this.t); this.render(dt); this.watch(ms)
  }
  /** Sekin qurilmada sifat o‘zi pasayadi: avval piksel zichligi, keyin fokus chuqurligi, keyin pol aksi. */
  watch(ms) { if (ms > 250 || this.slow) return; this.fa = (this.fa ?? 16) * .94 + ms * .06; this.fn = (this.fn || 0) + 1; if (this.fn < 50 || this.fa < 25) return; this.fn = 0; this.fa = 16; const q = this.q; if (q.dpr > 1.3) q.dpr = 1.25; else if (q.dof) { q.dof = false; this.dofDef(); return } else if (q.ref) { q.ref = false; this.W = 0 } else if (q.dpr > .9) q.dpr = .85; else return; this.rt && this.resize() }
  start() { if (this.live || !this.resize()) return; this.live = true; this.last = performance.now(); this.raf = requestAnimationFrame(this.tick) }
  stop() { this.live = false; cancelAnimationFrame(this.raf) }
  frame() { if (this.resize()) { for (const f of this.upd) f(0, this.t); this.render(0) } }
  /** 3D nuqtaning ekrandagi joyi (CSS px) va o‘sha masofadagi 1 birlik necha piksel. */
  project(p, out = {}) { const q = (this.pv || (this.pv = V3())).copy(p).applyMatrix4(this.cam.matrixWorldInverse), d = -q.z; q.applyMatrix4(this.cam.projectionMatrix); out.x = (q.x + 1) / 2 * this.W; out.y = (1 - q.y) / 2 * this.H; out.d = d; out.s = this.H / (2 * Math.tan(this.cam.fov * Math.PI / 360) * d); return out }
  dispose() { this.stop(); this.free(); this.scene.traverse(o => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); const L = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []; for (const x of L) if (!x.userData.shared) { for (const k of ['map', 'emissiveMap', 'alphaMap', 'bumpMap', 'roughnessMap']) x[k] && !x[k].userData.shared && x[k].dispose(); x.dispose() } }); for (const k in this.m) this.m[k].dispose(); this.env.dispose(); this.r.dispose(); this.r.forceContextLoss() }
}
void DoubleSide; void Points
