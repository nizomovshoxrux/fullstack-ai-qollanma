/* Simning qurilmaga ulanishi: qurilma asosining haqiqiy o‘lchami, devordagi ulanish joyi va razyom.
   O‘lchamlar modelning poldan olingan kesimidan o‘lchangan, shuning uchun sim har doim qurilma devoriga tegib kiradi. */
import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, Vector3 } from 'three'
/* burchagi°, eni, bo‘yi, markazi (model tayanch nuqtasiga nisbatan), sim kiradigan balandlik, alohida joylar { tomon: [x, y, z] }, qulaylik { tomon: jarima } — hammasi model birligida */
const T = {
  laptop: [-7, 31.2, 22, -.6, -1.6, .72, { r: [15.6, 5.6, .72], l: [-15.6, 5.6, .72] }, { f: 130, b: 20 }], telefon: [-10, 9.4, 8.8, 0, 0, .42, null, { f: 50 }], odam: [-8, 8, 4.4, -2.06, -2.68, .7, null, { f: 30, b: 60 }],
  server: [0, 48.4, 56.7, -1, .7, 2.4, null, { f: 70 }], hdd: [18, 10.2, 14.7, -.1, .1, 1.1], ai: [0, 17, 12.1, 0, 0, .34], xotira: [-8, 18, 11.6, 0, 0, .5], darvoza: [-6, 31, 12.5, 0, 0, .55, null, { f: 40 }],
  qulf: [-14, 13.4, 5.8, 0, 2.34, 2.1, null, { f: 40 }], javon: [-18, 19, 24, 0, .1, 3.6, null, { f: 60 }], globus: [-27, 13.8, 13.8, -.89, 1.6, .36], router: [-6, 27, 17, -1.05, -.95, 1.35, null, { f: 40 }],
  konveyer: [-4, 46, 16.4, 0, 1.52, 7, { l: [-23, -7.6, 7.2], r: [23, -7.6, 7.2], f: [-3, -8.2, 7.2], b: [0, 8.2, 7.2] }, { f: 20 }], konteyner: [9, 38.6, 15.8, .1, 0, 1.7, null, { f: 30 }],
  hujjat: [-8, 23, 20, -.15, -.7, 1.8, { l: [-11.4, -8.3, 3.1], r: [11.4, -8.3, 3.1], f: [0, -11.9, 2], b: [0, 9.95, 5] }, { f: 40, b: 10 }], protsessor: [-12, 19, 19, 0, 0, .5], quti: [-10, 7.6, 8.2, 0, 0, 1.2],
}
const rad = Math.PI / 180
/** razyomning devordan chiqib turgan uzunligi, simning poldagi balandligi */
export const RZ = 3.1, POL = .40
export const asos = k => { const [a, w, d, cx, cy, h, o, p] = T[k] || T.quti; return { r: k === 'globus' ? w / 2 : 0, j: k === 'konveyer', c: Math.cos(a * rad), s: Math.sin(a * rad), w, d, cx, cy, h, o: o || {}, p: p || {} } }
/** devordagi ulanish joyi: q — poldagi nuqta (qurilma markazidan), balandligi va devordan tashqariga yo‘nalish. off — devor bo‘ylab siljish */
export function devor(F, k, side, off = 0) {
  const r = side === 'r' ? 1 : side === 'l' ? -1 : 0, b = side === 'b' ? 1 : side === 'f' ? -1 : 0, v = F.o[side]; let [x, y, z] = v || [r * F.w / 2, b * F.d / 2, F.h]; if (r && F.j) y = off > .01 ? -y : y; else if (r) y += off / k; else x += off / k; if (F.r) { const e = Math.sqrt(Math.max(0, F.r * F.r - (r ? y * y : x * x))); if (r) x = r * e; else y = b * e }
  return { x: (F.cx + x * F.c - y * F.s) * k, y: (F.cy + x * F.s + y * F.c) * k, z: Math.max(z * k, .92), nx: r * F.c - b * F.s, ny: r * F.s + b * F.c }
}
/** shu devorga yonma-yon sig‘adigan joy (dunyo birligida) */
export const sigim = (F, k, side) => (side === 'r' || side === 'l' ? (F.o[side] ? F.d * .42 : F.d * .7) : F.w * (F.o[side] ? .5 : .74)) * k
/** poldagi nuqta qurilma asosining ichidami (m — zaxira, dunyo birligida) */
export const ichida = (F, k, x, y, m) => { const X = x / k - F.cx, Y = y / k - F.cy; return Math.abs(X * F.c + Y * F.s) < F.w / 2 + m / k && Math.abs(-X * F.s + Y * F.c) < F.d / 2 + m / k }
/* ---------- razyom ---------- */
let geo = null
/* kesimlar: x, yarim eni, yarim bo‘yi, yumaloqligi (2 — doira), turi (0 — plastik, 1 — metall, 2 — chiroq) */
const KS = [[-.6, 1.06, .80, 5, 0], [.20, 1.06, .80, 5, 0], [.20, .82, .60, 5, 1], [.42, .82, .60, 5, 1], [.42, 1.0, .76, 5, 0], [1.42, 1.0, .76, 5, 0], [1.42, 1.02, .78, 5, 2], [1.68, 1.02, .78, 5, 2], [1.68, .98, .74, 5, 0], [2.1, .90, .68, 4, 0], [2.5, .64, .58, 2.6, 0], [RZ + .15, .47, .47, 2, 0]]
function shakl() {
  if (geo) return geo; const M = 28, P = [], N = [], G = [], I = [], at = (k, t) => { const c = Math.cos(t), s = Math.sin(t), e = 2 / k[3]; return new Vector3(k[0], Math.sign(c) * Math.abs(c) ** e * k[1], Math.sign(s) * Math.abs(s) ** e * k[2]) }
  const A = new Vector3(), B = new Vector3(); for (let i = 0; i + 1 < KS.length; i++) { const a = KS[i], b = KS[i + 1], o = P.length / 3; for (let j = 0; j <= M; j++) { const t = j / M * Math.PI * 2, p = at(a, t), q = at(b, t), u = at(a, t + .02), v = at(b, t + .02); A.copy(u).sub(at(a, t - .02)).add(v.sub(at(b, t - .02))); B.copy(q).sub(p); if (B.lengthSq() < 1e-6) B.set(1, 0, 0); const n = A.cross(B).normalize(); if (n.dot(new Vector3(0, p.y + q.y, p.z + q.z)) < 0 && Math.abs(n.x) < .98) n.negate(); if (Math.abs(n.x) >= .98) n.set(b[1] > a[1] ? -1 : 1, 0, 0); for (const r of [p, q]) { P.push(r.x, r.y, r.z); N.push(n.x, n.y, n.z); G.push(a[4] === b[4] ? a[4] : 0) } if (j < M) { const e = o + j * 2; I.push(e, e + 1, e + 2, e + 1, e + 3, e + 2) } } }
  geo = new BufferGeometry(); geo.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); geo.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); geo.setAttribute('g', new BufferAttribute(new Float32Array(G), 1)); geo.setIndex(I); return geo
}
/** devorga kirib turgan razyom; u.hot — undan o‘tayotgan signal rangi va kuchi */
export function razyom(stage, w) {
  const u = { ...stage.U, hot: { value: [1, .5, .16, 0] } }, m = new Mesh(shakl(), new ShaderMaterial({ side: 2, uniforms: u, vertexShader: 'attribute float g; varying vec3 N, P; varying float t; void main(){ vec4 p = modelMatrix * vec4(position, 1.); N = mat3(modelMatrix) * normal; P = p.xyz; t = g; gl_Position = projectionMatrix * viewMatrix * p; }', fragmentShader: `varying vec3 N, P; varying float t; uniform vec3 eye; uniform float expo; uniform vec4 hot;
void main(){ vec3 n = normalize(N), V = normalize(eye - P); if (dot(n, V) < 0.) n = -n; vec3 R = reflect(-V, n); float nv = max(dot(n, V), 0.), top = smoothstep(.45, .95, R.z), side = smoothstep(.45, .9, dot(R, normalize(vec3(-.8, -.25, .45)))), up = .5 + .5 * n.z;
  vec3 pl = vec3(.060, .063, .072) * (.5 + up) + vec3(.50, .54, .60) * top * .42 + vec3(.34, .37, .42) * side * .40, me = vec3(.30, .31, .34) * (.35 + up * .8) + vec3(.9, .94, 1.) * top * .55 + vec3(.6) * side * .35, c = t > .5 && t < 1.5 ? me : pl; c += pow(1. - nv, 3.) * .12; c *= expo;
  vec3 e = t > 1.5 ? vec3(1., .36, .07) * .55 * (.4 + .6 * nv) + hot.rgb * hot.a * 1.9 + hot.a * hot.a * .7 : hot.rgb * hot.a * .16 * up; gl_FragColor = vec4(pow(pow(c * (t > 1.5 ? .35 : 1.), vec3(2.2)) + e, vec3(.4545)), 1.); }` }))
  m.position.set(w.x, w.y, w.z); m.rotation.z = Math.atan2(w.ny, w.nx); m.renderOrder = -19; m.frustumCulled = false; return m
}
