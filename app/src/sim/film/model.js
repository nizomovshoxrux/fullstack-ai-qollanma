/* Model: qurilmaning haqiqiy shakli ustiga 7 tomondan chizilgan suratlari yotqiziladi.
   Kamera qaysi tomonda bo‘lsa, o‘sha tomondan olingan surat ustun turadi; oraliqda ular silliq almashadi.
   Hech bir suratda ko‘rinmagan joy uchun har bir uchning oldindan pishirilgan rangi ishlatiladi. */
import { BufferAttribute, BufferGeometry, ClampToEdgeWrapping, DepthTexture, ExternalTexture, Group, Matrix4, Mesh, NearestFilter, ShaderMaterial, UnsignedIntType, Vector2, Vector3, Vector4, WebGLRenderTarget } from 'three'
import { premul } from './sahna.js'
export const LIGHT = /* glsl */`
uniform vec4 lp[6]; uniform vec3 lc[6]; uniform vec3 eye; uniform float expo, mir;
vec3 lit(vec3 base, vec3 N, vec3 P, float gloss){
  vec3 alb = pow(max(base, 0.), vec3(1.7)) * 1.25 + .012, V = normalize(eye - P), s = vec3(0.);
  for (int i = 0; i < 6; i++) { vec3 L = lp[i].xyz - P; float r = lp[i].w, d2 = dot(L, L), q = clamp(1. - d2 / (r * r * 30.), 0., 1.); if (q <= 0. || dot(lc[i], lc[i]) < 1e-5) continue;
    float a = q * q * r * r / (d2 + r * r * .22); L *= inversesqrt(d2 + 1e-4); float nl = max(dot(N, L), 0.), h = pow(max(dot(N, normalize(L + V)), 0.), 34.); s += lc[i] * a * (alb * (nl * .85 + .10) + gloss * h * (.25 + .75 * alb) * step(.001, nl)); }
  return s; }
vec3 tone(vec3 c, vec3 add){ return pow(pow(max(c, 0.), vec3(2.2)) + add, vec3(.45454)); }`
export function geom(m, buf) {
  const { o, nv, ni } = m, g = new BufferGeometry(); g.setAttribute('a', new BufferAttribute(new Uint16Array(buf, o, nv * 4), 4, true)); g.setAttribute('nr', new BufferAttribute(new Int8Array(buf, o + nv * 8, nv * 4), 4, true)); g.setAttribute('cl', new BufferAttribute(new Uint8Array(buf, o + nv * 12, nv * 4), 4, true)); const q = o + nv * 16; g.setIndex(new BufferAttribute(nv > 65535 ? new Uint32Array(buf, q, ni) : new Uint16Array(buf, q, ni), 1)); g.userData = { lo: new Vector3(...m.lo), hi: new Vector3(...m.hi) }; return g
}
/** gzip (base64) → baytlar */
export async function ochish(b64) { const u = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); if (typeof DecompressionStream === 'function') return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); return (await import('three/examples/jsm/libs/fflate.module.js')).gunzipSync(u) }
/** film-siqish.py yozgan oqimni ochadi: farqlar qo‘shib chiqilib, eski joylashuv (o, nv, ni) tiklanadi */
export async function yoyish(model) {
  const d = await ochish(model.z), buf = new ArrayBuffer(model.n); let p = 0
  for (const q of Object.values(model.dev)) for (const { o, nv, ni } of Object.values(q.geo)) {
    const P = new Uint16Array(buf, o, nv * 4), B = new Uint8Array(buf, o + nv * 8, nv * 8), I = nv > 65535 ? new Uint32Array(buf, o + nv * 16, ni) : new Uint16Array(buf, o + nv * 16, ni)
    for (let c = 0; c < 4; c++) { let v = 0; const l = p + c * nv, h = l + nv * 4; for (let i = 0; i < nv; i++) { const x = d[l + i] | d[h + i] << 8; v = v + (x >>> 1 ^ -(x & 1)) & 65535; P[i * 4 + c] = v } } p += nv * 8
    for (let k = 0; k < 2; k++) { for (let c = 0; c < 4; c++) { let v = 0; for (let i = 0; i < nv; i++) { v = v + d[p++] & 255; B[k * nv * 4 + i * 4 + c] = v } } }
    for (let i = 0, m = 0; i < ni; i++) { const x = m - (d[p + i] | d[p + ni + i] << 8 | d[p + ni * 2 + i] << 16); I[i] = x; if (x >= m) m = x + 1 } p += ni * 3
  }
  return buf
}
/* kamera → matritsa: nuqtaning suratdagi joyi (xy) va undan uzoqligi (w) */
const NF = D => [D * .55, D * 1.6], mat = (c, D) => { const [n, f] = NF(D), A = (f + n) / (f - n), B = -2 * f * n / (f - n), row = (v, k) => [v[0] * k, v[1] * k, v[2] * k, -(v[0] * c.C[0] + v[1] * c.C[1] + v[2] * c.C[2]) * k], w = row(c.f, 1); return new Matrix4().set(...row(c.r, 1 / c.tx), ...row(c.u, 1 / c.ty), w[0] * A, w[1] * A, w[2] * A, w[3] * A + B, ...w) }
/** suratlar to‘plami: 0 — asosiy burchak (alohida, zich surat), 1…6 — atrofi va tepasi */
export class Views {
  /** hero, cams — kameralar; t0 — qurilma markazi; box — asosiy suratning kesimi [x0, y0, x1, y1] (1600×1200 da) */
  constructor(stage, { hero, cams, t0, map, box = [0, 0, 1600, 1200], tile = 1024 }) {
    this.stage = stage; const c = [hero, ...cams], n = this.n = c.length, T = new Vector3(...t0), D = c.map(k => Math.hypot(k.C[0] - t0[0], k.C[1] - t0[1], k.C[2] - t0[2])); this.dirs = c.map(k => new Vector3(...k.C).sub(T).normalize()); this.ready = [1, ...cams.map(() => 0)]; this.have = [...this.ready]; this.tile = tile
    this.u = { hmap: { value: map }, hc: { value: new Vector4(box[0] / 1600, box[1] / 1200, 1600 / (box[2] - box[0]), 1200 / (box[3] - box[1])) }, amap: { value: null }, dmap: { value: null }, dh: { value: null }, vm: { value: c.map((k, i) => mat(k, D[i])) }, vc: { value: c.map(k => new Vector3(...k.C)) }, zf: { value: D.map(d => { const [a, b] = NF(d); return new Vector2((b + a) / (b - a), -2 * b * a / (b - a)) }) }, wv: { value: c.map((_, i) => i ? 0 : 1) }, dt: { value: [new Vector2(1 / (tile * 2), 1 / (tile * 1.5)), new Vector2(1 / tile, 1 / (tile * .75))] }, pw: { value: c.map((k, i) => 2 * D[i] * k.tx / (i ? tile : tile * 2)) } }
  }
  /** xuddi shu suratlar, lekin boshqa joydagi nusxa uchun */
  share() { const v = Object.create(this); v.u = { ...this.u, wv: { value: [...this.u.wv.value] } }; v.have = [...this.have]; return v }
  /** kamera yo‘nalishiga qarab suratlarning ulushi */
  aim(dir, dt) { let m = 0; const w = this.dirs.map((d, i) => { this.have[i] += (this.ready[i] - this.have[i]) * Math.min(1, dt * 4); const c = Math.max(0, d.dot(dir)), v = (Math.pow(c, 15) * (i ? 1 : 7) + (i ? .0025 : .006)) * this.have[i]; m = Math.max(m, v); return v }); w.forEach((v, i) => (this.u.wv.value[i] = v / m)) }
  /** har bir kameradan chuqurlik: qaysi nuqta suratda ko‘rinadi, qaysi biri to‘silgan */
  depth(meshes) {
    const r = this.stage.r, t = this.tile, mk = (w, h) => new WebGLRenderTarget(w, h, { minFilter: NearestFilter, magFilter: NearestFilter, generateMipmaps: false, depthTexture: new DepthTexture(w, h, UnsignedIntType) }); this.rt = [mk(t * 2, t * 1.5), mk(t * 3, t * 1.5)]
    const m = new ShaderMaterial({ side: 2, uniforms: { pm: { value: new Matrix4() }, lo: { value: null }, hi: { value: null } }, vertexShader: 'attribute vec4 a; uniform mat4 pm; uniform vec3 lo, hi; void main(){ gl_Position = pm * vec4(mix(lo, hi, a.xyz), 1.); }', fragmentShader: 'void main(){ gl_FragColor = vec4(1.); }' })
    const old = r.getRenderTarget(), ac = r.autoClear, G = new Group(), L = meshes.map(g => { const q = new Mesh(g, m.clone()); q.material.uniforms.lo.value = g.userData.lo; q.material.uniforms.hi.value = g.userData.hi; q.frustumCulled = false; G.add(q); return q }); r.autoClear = false
    for (let i = 0; i < this.n; i++) { const rt = this.rt[i ? 1 : 0]; if (i < 2) { rt.viewport.set(0, 0, rt.width, rt.height); r.setRenderTarget(rt); r.clear(true, true, false) } if (i) rt.viewport.set((i - 1) % 3 * t, Math.floor((i - 1) / 3) * t * .75, t, t * .75); r.setRenderTarget(rt); for (const q of L) q.material.uniforms.pm.value = this.u.vm.value[i]; r.render(G, this.stage.cam) }
    r.autoClear = ac; r.setRenderTarget(old); for (const q of L) q.material.dispose(); m.dispose(); this.u.dh.value = this.rt[0].depthTexture; this.u.dmap.value = this.rt[1].depthTexture
  }
  /** qo‘shimcha suratlar: bitta ko‘p qatlamli tekstura */
  alloc(w, h) { const gl = this.gl = this.stage.r.getContext(), t = gl.createTexture(), T = gl.TEXTURE_2D_ARRAY; this.stage.r.state.activeTexture(gl.TEXTURE0); gl.bindTexture(T, t); this.lv = Math.floor(Math.log2(Math.max(w, h))) + 1; gl.texStorage3D(T, this.lv, gl.RGBA8, w, h, this.n - 1); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(T, e.TEXTURE_MAX_ANISOTROPY_EXT, 4); gl.bindTexture(T, null); this.stage.r.resetState(); const x = this.tex = new ExternalTexture(t); x.isDataArrayTexture = false; x.wrapS = x.wrapT = ClampToEdgeWrapping; this.u.amap.value = x; this.sz = [w, h] }
  layer(i, img, last) { if (!this.tex) this.alloc(img.width, img.height); const gl = this.gl, T = gl.TEXTURE_2D_ARRAY; gl.bindTexture(T, this.tex.sourceTexture); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, img instanceof HTMLCanvasElement); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); gl.texSubImage3D(T, 0, 0, 0, i, this.sz[0], this.sz[1], 1, gl.RGBA, gl.UNSIGNED_BYTE, img); if (last) { gl.generateMipmap(T); this.ready.fill(1) } gl.bindTexture(T, null); this.stage.r.resetState() }
  dispose() { for (const t of this.rt || []) { t.depthTexture.dispose(); t.dispose() } if (this.tex) this.gl.deleteTexture(this.tex.sourceTexture) }
}
/* suratlarni nuqtaga yig‘ish. s — to‘plam nomi (bitta materialda ikkita bo‘lishi mumkin) */
const DECL = s => `uniform sampler2D hmap${s}, dmap${s}, dh${s}; uniform highp sampler2DArray amap${s}; uniform vec4 hc${s}; uniform mat4 vm${s}[7]; uniform vec3 vc${s}[7]; uniform vec2 zf${s}[7]; uniform float wv${s}[7]; uniform vec2 dt${s}[2]; uniform float pw${s}[7];
float dp${s}(int i, vec2 c){ return i == 0 ? textureLod(dh${s}, c, 0.).r : textureLod(dmap${s}, (vec2(float((i - 1) % 3), float((i - 1) / 3)) + clamp(c, .003, .997)) / vec2(3., 2.), 0.).r; }
float vis${s}(int i, vec4 q, vec2 c, float bias, float k){ if (q.w <= 0. || c.x < .002 || c.y < .002 || c.x > .998 || c.y > .998) return 0.; float w = q.w - bias, z = (zf${s}[i].x * w + zf${s}[i].y) / w * .5 + .5; vec2 e = dt${s}[i == 0 ? 0 : 1] * k; vec4 d = vec4(dp${s}(i, c + vec2(-e.x, -e.y * .4)), dp${s}(i, c + vec2(e.x * .4, -e.y)), dp${s}(i, c + vec2(e.x, e.y * .4)), dp${s}(i, c + vec2(-e.x * .4, e.y))); vec4 o = step(vec4(z), d); if (o.x * o.y * o.z * o.w < .5) return 0.;
  e *= 2.6; d = vec4(dp${s}(i, c + vec2(-e.x, e.y * .5)), dp${s}(i, c + vec2(e.x * .5, e.y)), dp${s}(i, c + vec2(e.x, -e.y * .5)), dp${s}(i, c + vec2(-e.x * .5, -e.y))); return .25 + dot(step(vec4(z), d), vec4(.1875)); }
vec4 pick${s}(vec3 R, vec3 N, float bias, float k, out float W, out float V0){ vec4 S = vec4(0.); W = 0.; V0 = 0.;
  for (int i = 0; i < 7; i++) { vec4 q = vm${s}[i] * vec4(R, 1.); vec2 c = q.xy / q.w * .5 + .5, uv = vec2(c.x, 1. - c.y), gx = dFdx(uv), gy = dFdy(uv); float w = wv${s}[i]; if (w < .0004 || (W > .3 && w < .03)) continue; float nd = dot(N, normalize(vc${s}[i] - R)), f = smoothstep(.03, .34, nd); if (f <= 0.) continue; float v = vis${s}(i, q, c, bias + pw${s}[i] * k * 1.35 * sqrt(max(0., 1. - nd * nd)) / max(nd, .08), k); vec2 b = min(c, 1. - c); w *= f * v * smoothstep(.0, .09, min(b.x, b.y)); if (w < .0002) continue;
    if (i == 0) { vec2 h = (uv - hc${s}.xy) * hc${s}.zw; if (h.x < 0. || h.y < 0. || h.x > 1. || h.y > 1.) continue; V0 = v; vec4 t = textureGrad(hmap${s}, h, gx * hc${s}.zw, gy * hc${s}.zw); S += t * w; W += w; } else { S += textureGrad(amap${s}, vec3(uv, float(i - 1)), gx, gy) * w; W += w; } }
  return S / max(W, 1e-5); }`
const ren = (u, s) => Object.fromEntries(Object.entries(u).map(([k, v]) => [k + s, v]))
export class Model {
  /** views — asosiy to‘plam; views2 — ikkinchi holat (masalan, ochiq protsessor), box2 — u amal qiladigan joy; move — uchlarning harakati */
  constructor(stage, { t0, scale = 1, at = [0, 0, 0], order = 1 }) { this.stage = stage; this.t0 = new Vector3(...t0); this.scale = scale; this.T = new Vector3(...at); this.g = new Group(); this.g.scale.setScalar(scale); this.g.position.copy(this.T).addScaledVector(this.t0, -scale); this.g.updateMatrixWorld(); stage.scene.add(this.g); stage.models.push(this); this.order = order; this.sets = []; this.dir = new Vector3() }
  part(geo, { views, views2, box2, near, uniforms = {}, vh = '', move = '', head = '', body = '', tail = '', gloss = .5, bias = .11, order = 0 }) {
    for (const v of [views, views2]) if (v && !this.sets.includes(v)) this.sets.push(v); const two = !!views2, u = { ...this.stage.U, lo: { value: geo.userData.lo }, hi: { value: geo.userData.hi }, gloss: { value: gloss }, bias: { value: bias }, ...ren(views.u, '_A'), ...(two ? { ...ren(views2.u, '_B'), b2: { value: new Vector4(box2[0][0], box2[0][1], box2[1][0], box2[1][1]) }, near } : {}), ...uniforms }
    const m = new Mesh(geo, new ShaderMaterial({ side: 2, uniforms: u, vertexShader: `attribute vec4 a; attribute vec3 nr, cl; uniform vec3 lo, hi; varying vec3 R, N0, P, N, C; ${vh} void main(){ R = mix(lo, hi, a.xyz); N0 = nr; C = cl; vec3 p = R, n = nr; float g = floor(a.w * 65535. + .5); ${move} vec4 w = modelMatrix * vec4(p, 1.); P = w.xyz; N = mat3(modelMatrix) * n; gl_Position = projectionMatrix * viewMatrix * w; }`, fragmentShader: `varying vec3 R, N0, P, N, C; uniform float gloss, bias; ${LIGHT} ${DECL('_A')} ${two ? DECL('_B') + ' uniform vec4 b2; uniform float near;' : ''} ${head}
void main(){ vec3 n0 = normalize(N0), n = normalize(N), add = vec3(0.); if (dot(n, eye - P) < 0.) { n = -n; n0 = -n0; } float W, V0; vec4 s = pick_A(R, n0, bias, 1.3, W, V0); float k = W / (W + .0006); vec3 c = mix(C, s.rgb / max(s.a, .2), k);
  ${two ? 'if (near > .003 && R.x > b2.x && R.y > b2.y && R.x < b2.z && R.y < b2.w) { float W2, V2; vec4 s2 = pick_B(R, n0, bias, 1.3, W2, V2); vec2 e = min(R.xy - b2.xy, b2.zw - R.xy); c = mix(c, s2.rgb / max(s2.a, .2), W2 / (W2 + .0006) * near * smoothstep(0., .7, min(e.x, e.y))); V0 = mix(V0, V2, near); }' : ''}
  ${body} add += lit(c, n, P, gloss); c = tone(c * expo, add); ${tail} gl_FragColor = vec4(c, 1.) * (mir > .5 ? (P.z < .02 ? 0. : exp(-P.z * .085)) : 1.); }` })); m.frustumCulled = false; m.renderOrder = this.order + order; m.layers.enable(1); this.g.add(m); return m
  }
  /** poldagi soya: tepadan pishirilgan, qarash burchagiga bog‘liq emas. j — [markaz x, y, eni] */
  floor(map, [x, y, w]) { const s = w / 2, g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([x - s, y - s, 0, x + s, y - s, 0, x + s, y + s, 0, x - s, y + s, 0]), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array([0, 1, 1, 1, 1, 0, 0, 0]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = new Mesh(g, new ShaderMaterial({ ...premul, depthWrite: false, uniforms: { map: { value: map }, expo: this.stage.U.expo }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D map; uniform float expo; varying vec2 v; void main(){ vec2 e = min(v, 1. - v); gl_FragColor = vec4(0., 0., 0., texture2D(map, v).r * smoothstep(0., .16, min(e.x, e.y)) * (.4 + .6 * expo)); }' })); m.frustumCulled = false; m.renderOrder = -30; this.g.add(m); this.box = [x, y, w]; return m }
  /** model koordinatasidan (sm) sahnaga */
  at(x, y, z, out = new Vector3()) { return out.set(x, y, z).sub(this.t0).multiplyScalar(this.scale).add(this.T) }
  aim(eye, dt) { this.dir.copy(eye).sub(this.T).normalize(); for (const v of this.sets) v.aim(this.dir, dt) }
  /** kadrga tushmasa, chizilmaydi */
  cull(stage, R) { const [x, y] = stage.px(this.T), k = stage.h / stage.vh * R * 1.5; this.seen = x > -k && x < stage.w + k && y > -k && y < stage.h + k; this.g.visible = this.seen }
}
