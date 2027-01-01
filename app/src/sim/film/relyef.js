/* Relyef: suratga olingan model chuqurlik to‘riga yotqiziladi. Kamera biroz burilganda u haqiqiy 3D bo‘lib ko‘rinadi,
   harakatlanuvchi yorug‘lik esa sirt yo‘nalishiga (normal) qarab tushadi. */
import { BufferAttribute, BufferGeometry, Group, Matrix3, Mesh, ShaderMaterial, Vector2, Vector3, Vector4 } from 'three'
import { premul } from './sahna.js'
export const LIGHT = /* glsl */`
uniform vec4 lp[6]; uniform vec3 lc[6]; uniform vec3 eye; uniform float expo;
vec3 lit(vec3 base, vec3 N, vec3 P, float gloss){
  vec3 alb = pow(max(base, 0.), vec3(1.7)) * 1.25 + .012, V = normalize(eye - P), s = vec3(0.);
  for (int i = 0; i < 6; i++) { vec3 L = lp[i].xyz - P; float r = lp[i].w, d2 = dot(L, L), q = clamp(1. - d2 / (r * r * 30.), 0., 1.); if (q <= 0. || dot(lc[i], lc[i]) < 1e-5) continue;
    float a = q * q * r * r / (d2 + r * r * .22); L *= inversesqrt(d2 + 1e-4); float nl = max(dot(N, L), 0.), h = pow(max(dot(N, normalize(L + V)), 0.), 34.); s += lc[i] * a * (alb * (nl * .85 + .10) + gloss * h * (.25 + .75 * alb) * step(.001, nl)); }
  return s; }
vec3 tone(vec3 c, vec3 add){ return pow(pow(max(c, 0.), vec3(2.2)) + add, vec3(.45454)); }`
/* warp: model nuqtasi → sahna. Suratning perspektivasi tekislanadi, shuning uchun to‘g‘ridan qaralganda model suratdagidek aniq, kamera burilganda esa chuqurlik seziladi */
export const WARP = /* glsl */`uniform vec3 hC, hR, hU, hF, T; uniform vec2 hT; uniform float S, hD; vec3 warp(vec3 m){ m -= hC; float z = dot(m, hF); return T + (hR * (dot(m, hR) / z * hD) + hU * (dot(m, hU) / z * hD) + hF * (z - hD)) * S; }`
const VS = /* glsl */`
attribute float d; attribute vec2 st; uniform vec3 L; varying vec2 v; varying vec3 P; varying vec3 Q; ${WARP}
void main(){ v = st; vec3 p = hC + (hF + hR * (st.x * 2. - 1.) * hT.x + hU * (1. - st.y * 2.) * hT.y) * d; Q = p; P = warp(p + L); gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.); }`
/** model suratga olingan kamera: nuqta ↔ surat koordinatasi */
export class Hero {
  constructor(j, t) { this.D = (t[0] - j.C[0]) * j.f[0] + (t[1] - j.C[1]) * j.f[1] + (t[2] - j.C[2]) * j.f[2]; this.C = new Vector3(...j.C); this.r = new Vector3(...j.r); this.u = new Vector3(...j.u); this.f = new Vector3(...j.f); this.tx = j.tx; this.ty = j.ty }
  uv(x, y, z) { const a = x - this.C.x, b = y - this.C.y, c = z - this.C.z, d = a * this.f.x + b * this.f.y + c * this.f.z; return [.5 + (a * this.r.x + b * this.r.y + c * this.r.z) / d / this.tx / 2, .5 - (a * this.u.x + b * this.u.y + c * this.u.z) / d / this.ty / 2, d] }
  /** surat nuqtasidan z balandlikdagi tekislikka */
  hit(u, v, z) { const a = (u * 2 - 1) * this.tx, b = (1 - v * 2) * this.ty, x = this.f.x + this.r.x * a + this.u.x * b, y = this.f.y + this.r.y * a + this.u.y * b, w = this.f.z + this.r.z * a + this.u.z * b, t = (z - this.C.z) / w; return [this.C.x + x * t, this.C.y + y * t, z] }
}
export function grid(meta, buf) {
  const { o, nx, ny, box: [x0, y0, x1, y1], lo, hi } = meta, q = new Uint16Array(buf, o, nx * ny), d = new Float32Array(nx * ny), st = new Float32Array(nx * ny * 2), ix = new Uint32Array((nx - 1) * (ny - 1) * 6)
  for (let j = 0, i = 0; j < ny; j++) for (let k = 0; k < nx; k++, i++) { d[i] = lo + (hi - lo) * q[i] / 65535; st[i * 2] = (x0 + (x1 - x0) * k / (nx - 1)) / 1600; st[i * 2 + 1] = (y0 + (y1 - y0) * j / (ny - 1)) / 1200 }
  let m = 0; for (let j = 0; j < ny - 1; j++) for (let k = 0; k < nx - 1; k++) { const a = j * nx + k, b = a + 1, c = a + nx, e = c + 1; if (Math.abs(d[a] - d[e]) < Math.abs(d[b] - d[c])) { ix[m++] = a; ix[m++] = c; ix[m++] = e; ix[m++] = a; ix[m++] = e; ix[m++] = b } else { ix[m++] = a; ix[m++] = c; ix[m++] = b; ix[m++] = b; ix[m++] = c; ix[m++] = e } }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(nx * ny * 3), 3)); g.setAttribute('d', new BufferAttribute(d, 1)); g.setAttribute('st', new BufferAttribute(st, 2)); g.setIndex(new BufferAttribute(ix, 1)); return g
}
export class Relief {
  /** box — rasm qoplaydigan joy (surat pikselida), to‘liq bo‘lsa butun kadr */
  constructor(stage, { hero, geo, map, nmap, scale = 1, at = [0, 0, 0], box = [0, 0, 1600, 1200], order = 1, gloss = .5, uniforms = {}, head = '', body = '', nbox, tail = '', cut }) {
    this.hero = hero; this.scale = scale; this.T = new Vector3(...at); this.lift = new Vector3(); const bx = b => new Vector4(b[0] / 1600, b[1] / 1200, 1600 / (b[2] - b[0]), 1200 / (b[3] - b[1]))
    this.u = { ...stage.U, hC: { value: hero.C }, hR: { value: hero.r }, hU: { value: hero.u }, hF: { value: hero.f }, hT: { value: new Vector2(hero.tx, hero.ty) }, S: { value: scale }, hD: { value: hero.D }, T: { value: this.T }, L: { value: this.lift }, map: { value: map }, nmap: { value: nmap }, bx: { value: bx(box) }, nb: { value: bx(nbox || box) }, al: { value: 1 }, gloss: { value: gloss }, cutb: { value: cut ? new Vector4(cut[0] / 1600, cut[1] / 1200, cut[2] / 1600, cut[3] / 1200) : new Vector4(9, 9, 9, 9) }, cutn: { value: 0 }, ...uniforms }
    const m = new ShaderMaterial({ ...premul, depthWrite: false, depthTest: false, uniforms: this.u, vertexShader: VS, fragmentShader: `uniform sampler2D map, nmap; uniform vec4 bx, nb; uniform float al, gloss; varying vec2 v; varying vec3 P, Q; ${LIGHT} ${head}
void main(){ vec2 uv = (v - bx.xy) * bx.zw; vec4 b = texture2D(map, uv); vec3 add = vec3(0.); float a = al; ${body}
  if (b.a * a < .004) discard; vec3 N = normalize(texture2D(nmap, (v - nb.xy) * nb.zw).xyz * 2. - 1.), c = b.rgb / max(b.a, .001); add += lit(c, N, P, gloss) * smoothstep(.3, .9, b.a); c = tone(c * expo, add); ${tail} gl_FragColor = vec4(c * b.a, b.a) * a; }` })
    this.mesh = new Mesh(geo, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = order
    /* faqat chuqurlik: yorug‘lik dog‘lari va kartalar modelning orqasiga to‘g‘ri yashirinadi */
    this.deep = new Mesh(geo, new ShaderMaterial({ colorWrite: false, uniforms: this.u, vertexShader: VS, fragmentShader: `uniform sampler2D map; uniform vec4 bx, cutb; uniform float al, cutn; varying vec2 v; void main(){ if (al < .5 || texture2D(map, (v - bx.xy) * bx.zw).a < .6 || (cutn > .5 && v.x > cutb.x && v.y > cutb.y && v.x < cutb.z && v.y < cutb.w)) discard; gl_FragColor = vec4(1.); }` })); this.deep.frustumCulled = false; this.deep.renderOrder = 40 + order
    this.g = new Group(); this.g.add(this.mesh, this.deep); stage.scene.add(this.g)
  }
  /** model koordinatasidan (sm) sahnaga — warp bilan bir xil hisob */
  get hu() { const u = this.u; return { hC: u.hC, hR: u.hR, hU: u.hU, hF: u.hF, hT: u.hT, hD: u.hD, S: u.S, T: u.T } }
  at(x, y, z, out = new Vector3()) { const h = this.hero, a = x - h.C.x, b = y - h.C.y, c = z - h.C.z, d = a * h.f.x + b * h.f.y + c * h.f.z, k = h.D / d, s = this.scale; return out.copy(this.T).addScaledVector(h.r, (a * h.r.x + b * h.r.y + c * h.r.z) * k * s).addScaledVector(h.u, (a * h.u.x + b * h.u.y + c * h.u.z) * k * s).addScaledVector(h.f, (d - h.D) * s) }
  /** kadrga tushmasa, chizilmaydi */
  cull(stage) { const [x, y] = stage.px(this.T), k = stage.h / stage.vh * this.hero.D * this.scale; this.seen = x > -k * this.hero.tx * 1.04 && x < stage.w + k * this.hero.tx * 1.04 && y > -k * this.hero.ty * 1.04 && y < stage.h + k * this.hero.ty * 1.04; this.g.visible = this.seen }
  set alpha(a) { this.u.al.value = a; this.g.visible = a > .003 }
}
/** surat pikselidagi to‘rtburchak uchun teskari affin matritsa (0…1 ichida bo‘lsa — shu joy) */
export function inv2(p) { const [o, a, , b] = p, e = [a[0] - o[0], a[1] - o[1]], f = [b[0] - o[0], b[1] - o[1]], k = 1 / (e[0] * f[1] - e[1] * f[0]); return new Matrix3().set(f[1] * k, -f[0] * k, (f[0] * o[1] - f[1] * o[0]) * k, -e[1] * k, e[0] * k, (e[1] * o[0] - e[0] * o[1]) * k, 0, 0, 1) }
