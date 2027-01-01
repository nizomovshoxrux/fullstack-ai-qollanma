/* Kabel: polda yotgan sim. Ichidan yorug‘lik zarbalari o‘tadi, atrofi yoritiladi. */
import { BufferAttribute, BufferGeometry, CubicBezierCurve3, CurvePath, LineCurve3, Mesh, ShaderMaterial, TubeGeometry, Vector3, Vector4 } from 'three'
import { premul } from './sahna.js'
export class Cable {
  /** pts: kubik egri chiziq nuqtalari (har 3 tasi keyingi bo‘lak) yoki tayyor, teng oraliqli nuqtalar (P, L) */
  constructor(stage, pts, r = .46, P = null, L = 0) {
    this.stage = stage; this.r = r; this.N = 240; this.pulses = []; if (P) { this.P = P; this.N = P.length - 1; this.L = L } else { const c = new CurvePath(); for (let i = 0; i + 3 < pts.length; i += 3) c.add(new CubicBezierCurve3(pts[i], pts[i + 1], pts[i + 2], pts[i + 3])); this.P = c.getSpacedPoints(this.N); this.L = c.getLength() }
    const path = { getPointAt: (u, o = new Vector3()) => o.copy(this.at(u)), getTangentAt: (u, o = new Vector3()) => o.copy(this.at(Math.min(1, u + .004), _a)).sub(this.at(Math.max(0, u - .004), _b)).normalize() }, g = new TubeGeometry(Object.assign(new LineCurve3(new Vector3(), new Vector3(1)), path, { computeFrenetFrames: LineCurve3.prototype.computeFrenetFrames }), P ? 110 : 200, r, P ? 9 : 12)
    this.u = { ...stage.U, len: { value: this.L }, pu: { value: Array.from({ length: 6 }, () => new Vector4(-99, 1, 1, 0)) }, pc: { value: Array.from({ length: 6 }, () => new Vector3()) } }
    const m = new ShaderMaterial({ uniforms: this.u, vertexShader: 'varying vec3 N, P; varying float s; uniform float len; void main(){ N = normalize(normal); P = position; s = uv.x * len; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 N, P; varying float s; uniform vec3 eye; uniform float expo; uniform vec4 pu[6]; uniform vec3 pc[6];
void main(){ vec3 n = normalize(N), V = normalize(eye - P); float nv = max(dot(n, V), 0.); vec3 R = reflect(-V, n); float top = smoothstep(.55, .95, R.z) * smoothstep(1., .9, R.z * .5 + .5 - .12), side = smoothstep(.55, .9, dot(R, normalize(vec3(-.8, -.25, .45)))), back = smoothstep(.5, .9, dot(R, normalize(vec3(.2, .9, .35))));
  vec3 c = vec3(.030, .032, .037) + vec3(.58, .62, .68) * top * .62 + vec3(.34, .37, .42) * side * .55 + vec3(.5, .55, .62) * back * .5; c += pow(1. - nv, 3.) * .10; c *= expo; vec3 e = vec3(0.);
  for (int i = 0; i < 6; i++) { float x = (s - pu[i].x) * sign(pu[i].y), a = x > 0. ? exp(-x * x / .9) : exp(x / abs(pu[i].y)) ; float core = exp(-x * x / 3.); e += (pc[i] * a * (.35 + .95 * nv * nv) + vec3(1.) * core * nv * .9) * pu[i].w; }
  gl_FragColor = vec4(pow(pow(c, vec3(2.2)) + e * e * .8 + e * .25, vec3(.4545)), 1.); }` })
    this.mesh = new Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = -20; this.shadow(); stage.scene.add(this.sh, this.mesh)
  }
  at(u, o = new Vector3()) { const f = Math.max(0, Math.min(1, u)) * this.N, i = Math.min(this.N - 1, Math.floor(f)); return o.copy(this.P[i]).lerp(this.P[i + 1], f - i) }
  shadow() { const n = this.N, W = this.r * 7.5, p = new Float32Array((n + 1) * 6), q = new Float32Array((n + 1) * 4), ix = []; for (let i = 0; i <= n; i++) { const a = this.P[Math.max(0, i - 1)], b = this.P[Math.min(n, i + 1)], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, c = this.P[i], k = Math.min(1, this.r * 1.6 / Math.max(c.z, .01)) * Math.min(1, i / 14, (n - i) / 26); for (const s of [0, 1]) { const w = (s ? 1 : -1) * W; p.set([c.x - .35 - c.z * .5 - dy / l * w, c.y - .15 - c.z * .2 + dx / l * w, .02], i * 6 + s * 3); q.set([s ? 1 : -1, k], i * 4 + s * 2) } if (i < n) { const o = i * 2; ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2) } } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('uv', new BufferAttribute(q, 2)); g.setIndex(ix); this.sh = new Mesh(g, new ShaderMaterial({ ...premul, side: 2, depthWrite: false, uniforms: { expo: this.stage.U.expo }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; uniform float expo; void main(){ float x = abs(v.x); gl_FragColor = vec4(0., 0., 0., (exp(-x * x * 42.) * .55 + exp(-x * x * 7.) * .34) * v.y * (.4 + .6 * expo)); }' })); this.sh.frustumCulled = false; this.sh.renderOrder = -21 }
  begin() { this.k = 0 }
  /** u — bosh joyi (0…1, tashqarida ham bo‘lishi mumkin), dir ±1, tail — iz uzunligi (birlik) */
  pulse(u, dir, c, a = 1, tail = 9, big = 1) {
    if (u < -.25 || u > 1.25 || this.k > 5 || a <= .01) return; const s = this.stage, i = this.k++; this.u.pu.value[i].set(u * this.L, dir * tail, 0, a); this.u.pc.value[i].set(...c); const e = Math.min(1, Math.max(0, (Math.min(u, 1 - u) + .02) * 16)) * a; if (e <= .01) return; const p = this.at(u, _a)
    s.glow.add(p.x, p.y, p.z + .2, 5.2 * big, c, .62 * e, 0, 1.2); s.glow.add(p.x, p.y, p.z + .2, 1.7 * big, [1, 1, 1], .8 * e, 0, 1.4); s.pools?.add(p.x, p.y, 15 * big, c, .42 * e); s.light(p.x, p.y, p.z + 2.4, 5.5 * big, c, 1.5 * e); return p
  }
  end() { for (let i = this.k; i < 6; i++) this.u.pu.value[i].w = 0 }
}
/* poldagi yorug‘lik doiralari va karta soyalari */
export class Pools {
  constructor(stage, n = 14) {
    this.m = []; this.stage = stage; for (let i = 0; i < n; i++) { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = new Mesh(g, new ShaderMaterial({ ...premul, depthWrite: false, uniforms: { c: { value: new Vector3() }, a: { value: 0 }, dark: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; uniform vec3 c; uniform float a, dark; void main(){ float r = length(v); if (r > 1.) discard; float q = 1. - r; if (dark > .5) { gl_FragColor = vec4(0., 0., 0., a * q * q * (3. - 2. * q)); return; } float k = q * q * (.45 * q + .55 * q * q * q * 1.6); gl_FragColor = vec4(c * k * a, 0.); }' })); m.frustumCulled = false; m.renderOrder = -19; m.visible = false; stage.scene.add(m); this.m.push(m) } this.k = 0; stage.pools = this
  }
  reset() { this.k = 0 }
  add(x, y, s, c, a, dark = false, sy = s, rot = 0) { if (this.k >= this.m.length || a <= .004) return; const m = this.m[this.k++]; m.visible = true; m.position.set(x, y, .03); m.scale.set(s, sy, 1); m.rotation.z = rot; m.material.uniforms.c.value.set(...c); m.material.uniforms.a.value = a; m.material.uniforms.dark.value = dark ? 1 : 0; m.renderOrder = dark ? -22 : -19 }
  flush() { for (let i = this.k; i < this.m.length; i++) this.m[i].visible = false }
}
const _a = new Vector3(), _b = new Vector3()
