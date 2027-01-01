/* Materiallar va shakl quruvchi. Ranglar fizik: po‘lat, mis, anodlangan alyuminiy, akril, shisha. */
import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, Color, CustomBlending, CylinderGeometry, DoubleSide, Euler, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry,
  Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, Quaternion, RepeatWrapping, Shape, Path, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export const PI = Math.PI
const share = m => { m.userData.shared = true; return m }
function rnd(seed) { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280) }
export { rnd }

/* ---------- teksturalar: shu yerda chiziladi, rasm fayli yo‘q ---------- */
const TX = {}
const tex = (k, w, h, f, srgb = true) => TX[k] || (TX[k] = (() => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.userData.shared = true; return t })())
const grain = () => tex('grain', 256, 256, (x, w, h) => { const d = x.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = 118 + Math.random() * 42; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255 } x.putImageData(d, 0, 0) }, false)
/** Bosma plata yo‘llari: gorizontal, 45° burilishli mis yo‘lchalar. */
function traces(x, w, h, col, seed = 3, n = 46) {
  const r = rnd(seed); x.lineCap = 'round'; x.lineJoin = 'round'
  for (let i = 0; i < n; i++) { let px = r() * w, py = Math.round(r() * h / 9) * 9; x.strokeStyle = col; x.globalAlpha = .35 + r() * .65; x.lineWidth = 1.4 + r() * 1.5; x.beginPath(); x.arc(px, py, 2.4, 0, 7); x.moveTo(px, py); for (let k = 0; k < 3 + r() * 3; k++) { const d = 14 + r() * 90, s = r() < .5 ? -1 : 1; px += d; x.lineTo(px, py); const q = 9 * (1 + Math.floor(r() * 3)); px += q; py += q * s; x.lineTo(px, py) } x.stroke(); x.beginPath(); x.arc(px, py, 2.6, 0, 7); x.stroke() }
  x.globalAlpha = 1
}
const pcbMap = () => tex('pcb', 1024, 512, (x, w, h) => { x.fillStyle = '#0a1a24'; x.fillRect(0, 0, w, h); traces(x, w, h, '#1d4a55', 3, 70); const r = rnd(8); for (let i = 0; i < 60; i++) { x.fillStyle = ['#0d1116', '#1a2026', '#b98a4a', '#d7dce2'][Math.floor(r() * 4)]; x.globalAlpha = .9; x.fillRect(r() * w, r() * h, 6 + r() * 26, 4 + r() * 12) } x.globalAlpha = 1 })
const pcbGlow = () => tex('pcbg', 1024, 512, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); traces(x, w, h, '#ffffff', 21, 26) })

/* ---------- materiallar ---------- */
/** Yupqa shaffof plastik: tekis yuzasi deyarli ko‘rinmaydi, chetlari va yaltirog‘i ko‘rinadi. */
export function acrylic(o = {}) {
  const m = new MeshPhysicalMaterial({ color: o.color || '#dcebff', metalness: 0, roughness: o.rough ?? .06, envMapIntensity: o.env ?? 1, specularIntensity: 1, ior: 1.5, transparent: true, side: DoubleSide, depthWrite: o.depth ?? true })
  m.blending = CustomBlending; m.blendSrc = OneFactor; m.blendDst = OneMinusSrcAlphaFactor; m.blendSrcAlpha = OneFactor; m.blendDstAlpha = OneMinusSrcAlphaFactor
  m.userData.u = { gA: { value: o.a ?? .035 }, gF: { value: o.f ?? .42 }, gE: { value: new Color(o.edge || '#9cc4ff') }, gP: { value: o.p ?? 2.6 } }
  m.onBeforeCompile = s => { Object.assign(s.uniforms, m.userData.u); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float gA, gF, gP; uniform vec3 gE;').replace('#include <opaque_fragment>', 'float nv_ = abs(dot(normalize(normal), normalize(vViewPosition))); float fr_ = pow(1. - nv_, gP); float sm_ = max(totalSpecular.r, max(totalSpecular.g, totalSpecular.b)); diffuseColor.a = clamp(gA + fr_ * gF * .5 + min(sm_, 1.) * .55, 0., 1.); outgoingLight = gE * (gA * .55 + fr_ * gF * .34) + totalSpecular + totalEmissiveRadiance;\n#include <opaque_fragment>') }
  m.customProgramCacheKey = () => 'akril'; return m
}
let SET = null
export function mats() {
  if (SET) return SET
  const S = (c, r, o = {}) => share(new MeshStandardMaterial({ color: c, metalness: 1, roughness: r, ...o })), A = (c, r, an = .75) => share(new MeshPhysicalMaterial({ color: c, metalness: 1, roughness: r, anisotropy: an, anisotropyRotation: 0 }))
  return (SET = {
    steel: S('#dfe4ec', .25), steelA: A('#d3d9e2', .27), dark: S('#6b7583', .36), darkA: A('#6a7482', .34, .7), black: share(new MeshStandardMaterial({ color: '#1b212c', metalness: .8, roughness: .36 })), matte: share(new MeshStandardMaterial({ color: '#141922', metalness: .3, roughness: .55 })),
    copper: S('#e39263', .17), copperA: A('#e39263', .24), gold: S('#f2c272', .22), rubber: share(new MeshStandardMaterial({ color: '#07090c', roughness: .85 })), blueW: share(new MeshPhysicalMaterial({ color: '#1763c9', roughness: .32, clearcoat: 1, clearcoatRoughness: .1 })), orangeW: share(new MeshPhysicalMaterial({ color: '#e8601c', roughness: .32, clearcoat: 1, clearcoatRoughness: .1 })),
    pcb: share(new MeshPhysicalMaterial({ map: pcbMap(), roughness: .78, metalness: .1, envMapIntensity: .55 })), glassK: share(new MeshPhysicalMaterial({ color: '#05070b', roughness: .07, metalness: 0, clearcoat: 1, clearcoatRoughness: .03 })),
    acr: share(acrylic()), edge: share(acrylic({ a: .2, f: .9, p: 1.4, edge: '#d6e6ff', env: 1.5 })), frost: share(new MeshPhysicalMaterial({ color: '#c7d6ee', roughness: .42, metalness: 0, clearcoat: 1, clearcoatRoughness: .14, transparent: true, opacity: .62 })),
  })
}
/** Yorug‘lik chiqaradigan qism: HDR rang, shuning uchun atrofida porlash paydo bo‘ladi. */
export const glowMat = (c, i = 2.4, o = {}) => { const m = new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i), toneMapped: false, ...o }); m.userData.base = new Color(c); m.userData.i = i; return m }
export const setGlow = (m, i, c) => { if (c) m.userData.base.set(c); m.color.copy(m.userData.base).multiplyScalar(i) }
export const traceMat = c => { const m = new MeshStandardMaterial({ color: '#000', emissive: new Color(c), emissiveMap: pcbGlow(), emissiveIntensity: .6, transparent: true, blending: AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); return m }

/* ---------- shakllar ---------- */
const GEO = new Map()
export const geo = (k, f) => { let g = GEO.get(k); if (!g) { g = f(); g.userData.shared = true; GEO.set(k, g) } return g }
export const box = (w, h, d, r = .02) => geo(`b${w}|${h}|${d}|${r}`, () => (r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new BoxGeometry(w, h, d)))
/** Pastki yuzasi yo‘q quti: akril korpus tagidagi plata ustida oq dog‘ bo‘lib qolmaydi. */
export const open = (w, h, d, r) => geo(`o${w}|${h}|${d}|${r}`, () => { const g = new RoundedBoxGeometry(w, h, d, 3, r).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, P = [], N = [], U = []; for (let i = 0; i < p.count; i += 3) { if ((n.getY(i) + n.getY(i + 1) + n.getY(i + 2)) / 3 < -.6) continue; for (let k = i; k < i + 3; k++) { P.push(p.getX(k), p.getY(k), p.getZ(k)); N.push(n.getX(k), n.getY(k), n.getZ(k)); U.push(u.getX(k), u.getY(k)) } } const q = new BufferGeometry(); q.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); q.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); q.setAttribute('uv', new BufferAttribute(new Float32Array(U), 2)); return q })
export const cyl = (r, h, n = 40, r2 = r) => geo(`c${r}|${r2}|${h}|${n}`, () => new CylinderGeometry(r, r2, h, n))
export const ball = (r, n = 40) => geo(`s${r}|${n}`, () => new SphereGeometry(r, n, Math.round(n * .7)))
export const torus = (r, t, n = 64, a = PI * 2) => geo(`t${r}|${t}|${n}|${a}`, () => new TorusGeometry(r, t, 14, n, a))
export const plane = (w, h) => geo(`p${w}|${h}`, () => new PlaneGeometry(w, h))
export const pill = (r, l) => geo(`k${r}|${l}`, () => new CapsuleGeometry(r, l, 10, 22))
/** Aylanma jism: [[radius, balandlik], …] — yo‘nilgan detal profili. */
export const lathe = (pts, n = 72, a0 = 0, a1 = PI * 2) => geo('l' + JSON.stringify(pts) + n + a0 + '|' + a1, () => new LatheGeometry(pts.map(p => new Vector2(p[0], p[1])), n, a0, a1))
export const tube = (pts, r, n = 60, closed = false) => geo('u' + JSON.stringify(pts) + r + n, () => new TubeGeometry(new CatmullRomCurve3(pts.map(p => new Vector3(...p)), closed, 'catmullrom', .5), n, r, 12, closed))
export const helix = (R, h, turns, r, n = 260) => geo(`h${R}|${h}|${turns}|${r}`, () => new TubeGeometry(new CatmullRomCurve3(Array.from({ length: turns * 14 + 1 }, (_, i) => { const t = i / (turns * 14), a = t * turns * PI * 2; return new Vector3(Math.cos(a) * R, (t - .5) * h, Math.sin(a) * R) })), n, r, 9))
export const ext = (k, f, d, bev = .015, seg = 24) => geo('e' + k + d + bev, () => { const s = new Shape(); f(s, Path); const g = new ExtrudeGeometry(s, { depth: d, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: seg }); g.translate(0, 0, -d / 2); return g })
export const gear = (r, teeth, d, hole = .3) => ext(`g${r}|${teeth}|${hole}`, (s, P) => { const n = teeth * 4, a = r * (PI / teeth) * .55; for (let i = 0; i < n; i++) { const q = i / n * PI * 2, k = i % 4, R = k === 1 || k === 2 ? r + a : r - a * .5; const x = Math.cos(q) * R, y = Math.sin(q) * R; i ? s.lineTo(x, y) : s.moveTo(x, y) } s.closePath(); const h = new P(); h.absarc(0, 0, r * hole, 0, PI * 2, true); s.holes.push(h); for (let i = 0; i < 5; i++) { const q = i / 5 * PI * 2, c = new P(); c.absarc(Math.cos(q) * r * .62, Math.sin(q) * r * .62, r * .15, 0, PI * 2, true); s.holes.push(c) } }, d, .012, 10)
/** Parrak: burama kurakchalar — bitta geometriyada. */
export const blades = (r0, r1, n, w, twist = .9, curve = .25) => geo(`f${r0}|${r1}|${n}|${w}|${twist}`, () => {
  const P = [], I = [], U = [], S = 7; for (let b = 0; b < n; b++) { const A = b / n * PI * 2, base = P.length / 3; for (let i = 0; i <= S; i++) { const t = i / S, r = r0 + (r1 - r0) * t, tw = .5 + twist * (1 - t * .6), ang = A + curve * t; for (const e of [-1, 1]) { const u = e * w * .5 * (1 - t * .15); P.push(Math.cos(ang + u * Math.cos(tw) / r) * r, u * Math.sin(tw), Math.sin(ang + u * Math.cos(tw) / r) * r); U.push(t, (e + 1) / 2) } if (i < S) { const a = base + i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) } } }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(U), 2)); g.setIndex(I); g.computeVertexNormals(); return g
})
const _m = new Matrix4(), _q = new Quaternion(), _e = new Euler(), _p = new Vector3(), _s = new Vector3()
const mx = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), Array.isArray(s) ? _s.set(...s) : _s.set(s, s, s))
/** Detallarni material bo‘yicha birlashtiradi: bitta qurilma — 6–10 ta chizish buyrug‘i. */
export class Kit {
  constructor() { this.L = new Map(); this.g = new Group(); this.M = mats() }
  add(m, g, ...t) { const q = g.index ? g.toNonIndexed() : g.clone(); for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); q.applyMatrix4(mx(...t)); if (!this.L.has(m)) this.L.set(m, []); this.L.get(m).push(q); return this }
  /** Takroriy mayda detal (bolt, qovurg‘a, tugma): joylar ro‘yxati. */
  many(m, g, list) { for (const t of list) this.add(m, g, ...t); return this }
  done(parent) {
    for (const [m, list] of this.L) { const M = typeof m === 'string' ? this.M[m] : m, e = new Mesh(mergeGeometries(list), M), glass = m === 'acr' || m === 'edge' || M.transparent; e.castShadow = !glass && !(M.isMeshBasicMaterial); e.receiveShadow = !glass; if (glass) e.renderOrder = m === 'edge' ? 6 : 5; (parent || this.g).add(e); for (const q of list) q.dispose() } this.L.clear(); return parent || this.g
  }
}
export const mesh = (g, m, ...t) => { const e = new Mesh(g, typeof m === 'string' ? mats()[m] : m); e.applyMatrix4(mx(...t)); const M = e.material; e.castShadow = !M.transparent && !M.isMeshBasicMaterial; e.receiveShadow = e.castShadow; if (M.transparent) e.renderOrder = 5; return e }
export { Group, InstancedMesh, Mesh, Vector3, Color, CatmullRomCurve3, TubeGeometry }
void grain; void RepeatWrapping
