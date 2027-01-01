/* Qurilmalar: noutbuk (tugmalar, ekran), server (ko‘tariladigan sovutgich, protsessor, plata bo‘ylab yorug‘lik), disk (aylanish, dastak, yozilayotgan bitlar) */
import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, Vector2, Vector3, Vector4 } from 'three'
import { AWAY, B34, RIGHT, UP, clamp, hash, premul, ss } from './sahna.js'
import { Model, Views } from './model.js'
import { Screen } from './ekran.js'
const S0 = new Vector3(1, -1.5, 1), bx4 = b => new Vector4(b[0] / 1600, b[1] / 1200, 1600 / (b[2] - b[0]), 1200 / (b[3] - b[1]))
/** model nishoni ekranda (X o‘ngga, Y tepaga, birlik) joyida tursin: poldagi siljishni topadi */
export function place(t, s, X, Y) { const q = new Vector3(...t).multiplyScalar(s), a = X + S0.dot(RIGHT) - q.dot(RIGHT), b = (Y + S0.dot(UP) - q.dot(UP)) / B34; return new Vector3().addScaledVector(RIGHT, a).addScaledVector(AWAY, b).add(q).toArray() }
const foot = g => [g.userData.lo.x, g.userData.lo.y, g.userData.hi.x, g.userData.hi.y], STD = 'gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);'

/* ================= NOUTBUK ================= */
export class Laptop {
  constructor(stage, A, X, Y) {
    const D = A.model.dev.laptop, s = this.s = 1.075, b = this.b = new Model(stage, { t0: D.t0, scale: s, at: place(D.t0, s, X, Y), order: 2 }); this.stage = stage; this.R = 26; this.ka = { value: [0, 0, 0, 0] }; this.ki = { value: [-1, -1, -1, -1] }; this.kq = {}
    /* tugma nomi → to‘rdagi raqami */
    const c = Math.cos(.12217), n = Math.sin(.12217); for (const [k, q] of Object.entries(A.model.keys)) { const x = (q[0][0] + q[2][0]) / 2, y = (q[0][1] + q[2][1]) / 2, X = x * c - y * n, Y = x * n + y * c; let m = 9, j = -1; D.tugma.forEach((t, i) => { const d = Math.hypot(t[0] - X, t[1] - Y); if (d < m) { m = d; j = i } }); if (m < .6) this.kq[k] = { i: j + 1, c: [x, y] } }
    const v = this.v = new Views(stage, { hero: D.hero, cams: D.kA, t0: D.t0, map: A.laptop }), g = A.geo.laptop.asos; v.depth([g]); b.floor(A.laptop_s, D.soya); b.foot = foot(g)
    b.part(g, { views: v, gloss: .35, uniforms: { ka: this.ka, ki: this.ki }, vh: 'uniform float ka[4], ki[4]; varying float kp;', move: 'kp = 0.; if (g > .5) for (int i = 0; i < 4; i++) if (abs(ki[i] - g) < .5) kp = max(kp, ka[i]); p.z -= kp * .125;', head: 'varying float kp;', body: 'c *= 1. - .12 * kp; add += vec3(.25, .45, 1.) * kp * .07;' })
    this.scr = new Screen(stage, b, D.ekran.map(p => new Vector3(...p))); this.extra = [['laptop_A', v]]
  }
  /** list: [[tugma, bosilish 0…1], …] */
  keys(list) { for (let i = 0; i < 4; i++) { const k = list[i], q = k && this.kq[k[0]]; this.ka.value[i] = q ? k[1] : 0; this.ki.value[i] = q ? q.i : -1 } }
  glow(k) { const p = this.scr.at(720, 560, 130, _v); this.stage.light(p.x, p.y, p.z, 9, [.80, .88, 1], .34 * k) }
}

/* ================= SERVER ================= */
/* platadagi yorug‘lik: asosiy burchakdan chizilgan kadrlar sirtga yotadi, shuning uchun aylantirganda ham joyida qoladi */
const YH = 'uniform sampler2D ymap, pmap; uniform vec4 yb; uniform vec3 yc, yg, pc; uniform vec2 yp; vec3 fr(float i, vec2 q){ return texture2D(ymap, (vec2(mod(i, yg.x), floor(i / yg.x)) + clamp(q, .004, .996)) / yg.xy).rgb; }', YB = 'vec4 hq = vm_A[0] * vec4(R, 1.); vec2 v = .5 + vec2(.5, -.5) * hq.xy / hq.w, yq = (v - yb.xy) * yb.zw; if (V0 > .01 && yq.x > 0. && yq.y > 0. && yq.x < 1. && yq.y < 1.) { if (yc.r + yc.g + yc.b > .003) { vec3 m = mix(fr(yp.x, yq), fr(yp.y, yq), yg.z); add += pow(m, vec3(2.1)) * yc * 1.9 * V0; } if (pc.r + pc.g + pc.b > .003) add += pow(texture2D(pmap, yq).rgb, vec3(2.1)) * pc * V0; }'
export class Server {
  constructor(stage, A) {
    const M = A.model, D = M.dev.server, b = this.b = new Model(stage, { t0: D.t0, at: S0.toArray(), order: 1 }), G = A.geo.server; this.stage = stage; this.R = 42; this.bay = { value: new Array(24).fill(.3) }; this.ear = { value: .8 }; this.yp = { value: new Vector2() }; this.yg = { value: new Vector3(M.yorug.cols, M.yorug.rows, 0) }; this.yc = { value: new Vector3() }; this.pc = { value: new Vector3() }; this.nu = { value: 0 }; this.fan = { value: 0 }; this.lift = { value: new Vector3() }; const U = { ymap: { value: A.yorug }, pmap: { value: A.server_P }, yb: { value: bx4(M.yorug.box) }, yp: this.yp, yg: this.yg, yc: this.yc, pc: this.pc }
    const t2 = [-10.4, 5.2, 4], a = new Views(stage, { hero: D.hero, cams: D.kA, t0: D.t0, map: A.server }), o = new Views(stage, { hero: D.hero, cams: D.kO, t0: D.t0, map: A.plata, box: M.plata.box, tile: 768 }), h = new Views(stage, { hero: D.hero, cams: D.kH, t0: D.t0, map: A.sovut, box: M.sovut, tile: 768 }); void t2
    a.depth([G.asos, G.hara]); o.depth([G.asos]); h.depth([G.hara]); b.floor(A.server_s, D.soya); b.foot = foot(G.asos)
    b.part(G.asos, { views: a, views2: o, near: this.nu, box2: [[-21.2, -4.4], [.5, 14.2]], gloss: .6, uniforms: { ...U, lmap: { value: A.server_L }, lb: { value: bx4(M.lbox) }, bay: this.bay, ear: this.ear, fan: this.fan }, vh: 'uniform float fan;', move: 'if (g > 1.5) { float fx = (g - 4.5) * 7., cs = cos(fan + g), sn = sin(fan + g); vec2 d = p.xz - vec2(fx, 4.2); p.xz = vec2(fx, 4.2) + vec2(d.x * cs - d.y * sn, d.x * sn + d.y * cs); n.xz = vec2(n.x * cs - n.z * sn, n.x * sn + n.z * cs); }', head: YH + 'uniform sampler2D lmap; uniform vec4 lb; uniform float bay[24], ear;', body: YB + ' vec2 lq = (v - lb.xy) * lb.zw; if (V0 > .01 && lq.x > 0. && lq.y > 0. && lq.x < 1. && lq.y < 1.) { float i = (v.x * 1600. - 668.) / 34.7826; int k = int(clamp(floor(i + .5), 0., 23.)); add += pow(texture2D(lmap, lq).rgb, vec3(2.)) * (i > -.7 && i < 23.7 ? bay[k] : ear) * V0; }' })
    b.part(G.hara, { views: h, gloss: .9, order: 1, uniforms: { lift: this.lift }, vh: 'uniform vec3 lift;', move: 'p += lift;' }); this.extra = [['server_A', a], ['server_O', o], ['server_H', h]]
    this.yol = M.yorug.yol.map(p => b.at(...p)); this.chips(D.kristall); this.near = 0; this.open = 0; this.act = .25; this.wave = -9; this.ph = Array.from({ length: 24 }, (_, i) => hash(i) * 9)
  }
  /** kristallar ustidagi hisoblash naqshi */
  chips(K) { const n = K.length, p = new Float32Array(n * 12), q = new Float32Array(n * 12), ix = []; K.forEach(([x, y, w, h], i) => { [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], k) => { p.set([x + a * w / 2, y + b * h / 2, 1.315], (i * 4 + k) * 3); q.set([a * w / 2 + x, b * h / 2 + y, i], (i * 4 + k) * 3) }); ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3) }); const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('q', new BufferAttribute(q, 3)); g.setIndex(ix); this.cu = { busy: { value: 0 }, c: { value: new Vector3(1, .6, .2) }, time: this.stage.U.time }
    this.cm = new Mesh(g, new ShaderMaterial({ ...premul, depthWrite: false, uniforms: this.cu, vertexShader: `attribute vec3 q; varying vec3 k; void main(){ k = q; ${STD} }`, fragmentShader: 'uniform float busy, time; uniform vec3 c; varying vec3 k; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } void main(){ vec2 g = k.xy / .125, e = floor(g), f = fract(g) - .5; float n = h(e), tw = .5 + .5 * sin(time * (2.5 + n * 8.) + n * 50.), cell = smoothstep(.47, .36, max(abs(f.x), abs(f.y))); float on = smoothstep(.45, 1., tw) * step(.28, n); float r = length(k.xy - vec2(-10.4, 5.2)), w = exp(-pow(r - mod(time * 5.5, 9.) + 1., 2.) * 1.6); float a = cell * (on * 1.15 + w * 1.1 + .10) + w * .16; vec3 o = mix(c, vec3(1.), on * cell * .45) * a; gl_FragColor = vec4(o, .88) * busy; }' })); this.cm.renderOrder = 30; this.cm.frustumCulled = false; this.b.g.add(this.cm) }
  /** yorug‘likning plata bo‘ylab joyi: u — yo‘l bekatlari orasidagi o‘rin */
  path(seq, u) { const n = seq.length - 1, f = clamp(u) * n, i = Math.min(n - 1, Math.floor(f)), q = f - i; return { a: seq[i], b: seq[i + 1], q, p: _v.copy(this.yol[seq[i]]).lerp(this.yol[seq[i + 1]], q).clone() } }
  light(w, c, k) { this.yp.value.set(w.a, w.b); this.yg.value.z = w.q; this.yc.value.set(c[0] * k, c[1] * k, c[2] * k) }
  update(dt, t) {
    this.nu.value = this.near; this.lift.value.set(0, this.open * .6, this.open * 8.6); this.fan.value = (this.fan.value + dt * (5 + this.act * 9)) % 628.318; this.cu.busy.value = (this.busy || 0) * this.near * ss(.12, .5, this.open); this.cm.visible = this.cu.busy.value > .01; const s = this.stage, f = clamp(-s.view.dir.y * 1.6), bl = [.20, .50, 1], gr = [.16, 1, .42]
    for (let i = 0; i < 24; i++) { this.ph[i] += dt * (1.6 + this.act * 13) * (1 + hash(i * 3.1) * .8); const o = Math.sin(this.ph[i]) + .5 * Math.sin(this.ph[i] * 2.7 + i) > .25 - this.act * .6 ? 1 : .10, w = Math.exp(-Math.pow((i - this.wave) / 1.7, 2)) * 3.2, v = this.bay.value; v[i] += (o * (.5 + this.act * .9) + w - v[i]) * (1 - Math.exp(-dt * 30)); if (f > .02 && this.b.seen) { const p = this.b.at((i - 11.5) * 1.715, -28.2, 1.08, _v); s.glow.add(p.x + .28, p.y, p.z, .42, bl, .5 * v[i] * f, 0, .5); s.glow.add(p.x - .28, p.y, p.z, .36, gr, .34 * v[i] * f, 0, .5) } }
  }
}

/* ================= DISK ================= */
/** plastina ustidagi ma’lumot yo‘laklari va yozilayotgan bitlar; c — markaz, pu — uniformlar */
export function plastina(c, pu) {
  const disc = (r0, r1, z, n = 160) => { const p = [], ix = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; for (const r of [r0, r1]) p.push(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, z); if (i < n) { const o = i * 2; ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3) } } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); return g }
    return new Mesh(disc(1.56, 4.70, 2.018), new ShaderMaterial({ ...premul, side: 2, depthWrite: false, uniforms: pu, vertexShader: `varying vec2 p; void main(){ p = position.xy; ${STD} }`, fragmentShader: `uniform vec2 c; uniform float spin, sp, al; uniform vec4 w[4]; varying vec2 p; float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
void main(){ vec2 d = p - c; float r = length(d), a = atan(d.y, d.x), t = (r - 1.62) / .098, i = floor(t), f = abs(fract(t) - .5), fw = fwidth(t); float n = floor(44. + i * 2.6), k = (a + spin) / 6.28318 * n, b = floor(k), g = fract(k); b = mod(b + n * 8., n); float on = step(.42, h(vec2(i, b))), ed = smoothstep(0., .10, g) * smoothstep(1., .90, g), bar = smoothstep(.36, .26, f); float m = mix(on * ed, .5, sp); float fk = min(fwidth(k), fwidth(fract(k / n + .5) * n)), lod = (1. - smoothstep(.18, .55, fw)) * (1. - smoothstep(.16, .5, fk)); vec4 o = vec4(.10, .30, .78, 1.) * bar * m * .20 * lod * step(0., i) * step(i, 29.);
  for (int j = 0; j < 4; j++) { if (w[j].w <= .004) continue; float q = abs(r - w[j].x) / .060, x = mod(w[j].y - a, 6.28318), cov = smoothstep(w[j].z, w[j].z - .05, x); if (q < 4.5 && cov > 0.) { float n2 = floor(w[j].x * 19.), k2 = (a + spin) / 6.28318 * n2, b2 = mod(floor(k2) + n2 * 8., n2), g2 = fract(k2), on2 = step(.40, h(vec2(w[j].x * 7., b2))), e2 = smoothstep(0., .12, g2) * smoothstep(1., .88, g2), hot = exp(-x * 1.1); float line = smoothstep(1.15, .75, q); vec4 z = vec4(mix(vec3(.07, .30, .95), vec3(.55, .80, 1.), hot * .5), 1.) * line * mix(on2 * e2 * .95 + .05, .55, sp) ; z += vec4(.16, .42, 1., .55) * exp(-q * q * .35) * (.16 + .42 * hot); z *= cov * w[j].w; o = z + o * (1. - clamp(z.a, 0., 1.)); } }
  gl_FragColor = o * al; }` }))
}
const PX = 0, PY = 2.05, AX = -2.70, AY = -2.80, A0 = 87, R18 = 18 * Math.PI / 180, r18 = (x, y) => [x * Math.cos(R18) - y * Math.sin(R18), x * Math.sin(R18) + y * Math.cos(R18)]
const ROT = 'vec2 rt2(vec2 p, vec2 c, float a){ vec2 d = p - c; float x = cos(a), y = sin(a); return c + vec2(d.x * x - d.y * y, d.x * y + d.y * x); }'
export class Disk {
  constructor(stage, A, X, Y) {
    const M = A.model, D = M.dev.hdd, s = this.s = 2.69, b = this.b = new Model(stage, { t0: D.t0, scale: s, at: place(D.t0, s, X, Y), order: 5 }), G = A.geo.hdd; this.stage = stage; this.R = 30; this.c = r18(PX, PY); this.pv = r18(AX, AY); this.ang = 101; this.spin = 0; this.v = 0; this.al = { value: 1 }
    this.pu = { c: { value: new Vector2(...this.c) }, spin: { value: 0 }, sp: { value: 0 }, w: { value: Array.from({ length: 4 }, () => new Vector4(0, 0, 0, 0)) }, al: this.al }; this.bl = { value: 0 }; this.ar = { value: new Vector3(...this.pv, 0) }
    const a = new Views(stage, { hero: D.hero, cams: D.kA, t0: D.t0, map: A.hdd }), h = new Views(stage, { hero: D.hero, cams: D.kH, t0: D.t0, map: A.hdd_H0, box: M.hddH0, tile: 768 }); a.depth([G.asos]); h.depth([G.hara]); b.floor(A.hdd_s, D.soya); b.foot = foot(G.asos); this.extra = [['hdd_A', a], ['hdd_H', h]]
    /* o‘rtadagi qisqich haqiqatan aylanadi; tezlashganda vintlar surkaladi */
    b.part(G.asos, { views: a, gloss: .8, bias: .05, uniforms: { c2: this.pu.c, spin: this.pu.spin, bl: this.bl }, vh: `uniform vec2 c2; uniform float spin; varying float hb; ${ROT}`, move: "hb = g > 1.5 && g < 2.5 ? 1. : 0.; if (hb > .5) { p.xy = rt2(p.xy, c2, -spin); n.xy = rt2(n.xy, vec2(0.), -spin); }", head: `uniform vec2 c2; uniform float bl; varying float hb; ${ROT}`, body: 'if (hb > .5 && bl > .02) { vec3 z = c; for (int j = 1; j < 5; j++) { float W3, V3; vec4 q = pick_A(vec3(rt2(R.xy, c2, (float(j) - 2.) * bl * .26), R.z), n0, bias, 1.3, W3, V3); z += q.rgb / max(q.a, .2); } c = z * .2; }' })
    b.part(G.hara, { views: h, gloss: .8, bias: .05, order: 1, uniforms: { ar: this.ar }, vh: `uniform vec3 ar; ${ROT}`, move: 'p.xy = rt2(p.xy, ar.xy, ar.z); n.xy = rt2(n.xy, vec2(0.), ar.z);' })
    /* plastina: ma’lumot yo‘laklari va yozilayotgan bitlar */
    this.disc = plastina(this.c, this.pu); this.disc.renderOrder = 12; this.disc.frustumCulled = false; b.g.add(this.disc)
  }
  /** plastina markazidan r (sm) uzoqdagi yo‘lak uchun dastak burchagi */
  aim(r) { const L = 5.67, dx = PX - AX, dy = PY - AY, d = Math.hypot(dx, dy), b = Math.atan2(dy, dx), c = clamp((L * L + d * d - r * r) / (2 * L * d), -1, 1); return (b + Math.acos(c)) * 180 / Math.PI }
  head(out = new Vector3()) { const a = (this.ang + 18) * Math.PI / 180; return this.b.at(this.pv[0] + Math.cos(a) * 5.67, this.pv[1] + Math.sin(a) * 5.67, 2.06, out) }
  /** dastak uchining plastinadagi burchagi va radiusi */
  polar() { const a = (this.ang + 18) * Math.PI / 180, x = this.pv[0] + Math.cos(a) * 5.67 - this.c[0], y = this.pv[1] + Math.sin(a) * 5.67 - this.c[1]; return [Math.hypot(x, y), Math.atan2(y, x)] }
  update(dt) { this.spin = (this.spin + this.v * dt) % (Math.PI * 200); this.pu.spin.value = this.spin; this.pu.sp.value = ss(9, 22, Math.abs(this.v)); this.bl.value = Math.min(1, Math.max(0, Math.abs(this.v) - 4) * .07); this.ar.value.z = (this.ang - A0) * Math.PI / 180 }
}
const _v = new Vector3()
