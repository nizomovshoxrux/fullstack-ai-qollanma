/* Namuna sahnasi: bitta so‘rovning to‘liq yo‘li. Hamma harakat bitta vaqt chizig‘iga bog‘langan: oldinga, orqaga surish va sekinlatish mumkin. */
import { BoxGeometry, BufferAttribute, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, Quaternion, ShaderMaterial, Vector3 } from 'three'
import { COL, Stage, clamp, curve, hash, lerp, loadTex, premul, s5, spring, ss, win } from './sahna.js'
import { geom } from './model.js'
import { Cable, Pools } from './kabel.js'
import { Badge, Slab, face, font, paint, txt } from './karta.js'
import { CW, CX, CY, MODAL } from './ekran.js'
import { Disk, Laptop, Server } from './qurilma.js'
import { Sound, cues } from './ovoz.js'
const V = (x, y, z) => new Vector3(x, y, z), _a = V(), _b = V(), _c = V(), _q = new Quaternion(), _r = new Quaternion(), X1 = V(1, 0, 0), Y1 = V(0, 1, 0), Z1 = V(0, 0, 1)
/** hi — katta va zich ekranlar uchun 2 barobar aniq suratlar */
export async function loadAssets(base, onp = () => {}, hi = false) {
  const model = await (await fetch(base + 'model.json')).json(), buf = Uint8Array.from(atob(model.b64), c => c.charCodeAt(0)).buffer, A = { model, base, geo: {} }; for (const k in model.dev) { A.geo[k] = {}; for (const q in model.dev[k].geo) A.geo[k][q] = geom(model.dev[k].geo[q], buf) }
  const L = [['server', { aniso: 8 }], ['laptop', { aniso: 8 }], ['hdd', { aniso: 8 }], ['plata'], ['sovut'], ['hdd_H0'], ['server_L'], ['server_P', { mip: false }], ['yorug', { mip: false }], ['server_s'], ['laptop_s'], ['hdd_s']]; let n = 0; await Promise.all(L.map(async ([k, o]) => { A[k] = await loadTex(base + k + (hi && model.hi?.includes(k) ? '2' : '') + '.webp', o); onp(++n / L.length) })); return A
}
/** qolgan tomonlarning suratlari: sahna boshlangach, orqa fonda yuklanadi */
export async function loadExtras(film, next = () => new Promise(r => setTimeout(r, 30))) {
  const L = [film.lap, film.srv, film.dsk].flatMap(d => d.extra).sort((a, b) => b[0].endsWith('_A') - a[0].endsWith('_A'))
  for (const [k, v] of L) { const im = await Promise.all([1, 2, 3, 4, 5, 6].map(async i => createImageBitmap(await (await fetch(film.A.base + k + i + '.webp')).blob(), { premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' }))); for (let i = 0; i < 6; i++) { await next(); if (film.dead) return; v.layer(i, im[i], i === 5); im[i].close() } await next() }
}
/* 0 va 1 raqamlari: disk ustiga yog‘iladigan bitlar */
class Bits {
  constructor(stage, max = 140) { this.max = max; const g = this.g = new InstancedBufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const [k, s] of [['iP', 4], ['iC', 4]]) { const a = this[k] = new InstancedBufferAttribute(new Float32Array(max * s), s); a.setUsage(DynamicDrawUsage); g.setAttribute(k, a) } const t = paint(128, 64, 2, x => { txt(x, '0', 32, 49, font(700, 50, 1), '#fff', 'center'); txt(x, '1', 96, 49, font(700, 50, 1), '#fff', 'center') }); this.m = new Mesh(g, new ShaderMaterial({ ...premul, depthWrite: false, uniforms: { map: { value: t } }, vertexShader: 'attribute vec4 iP, iC; varying vec2 v; varying vec4 c; void main(){ float s = abs(iP.w); v = vec2((position.x * .5 + .5 + (iC.w < 0. ? 1. : 0.)) * .5, .5 - position.y * .5); c = vec4(iC.rgb, abs(iC.w)); vec4 p = viewMatrix * vec4(iP.xyz, 1.); p.xy += position.xy * s; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform sampler2D map; varying vec2 v; varying vec4 c; void main(){ float a = texture2D(map, v).a * c.a; gl_FragColor = vec4(c.rgb * a, a); }' })); this.m.frustumCulled = false; this.m.renderOrder = 74; stage.scene.add(this.m); this.n = 0; this.tex = t }
  add(p, s, one, c, a) { if (this.n >= this.max || a < .01) return; const i = this.n++ * 4; this.iP.array.set([p.x, p.y, p.z, s], i); this.iC.array.set([c[0], c[1], c[2], one ? -a : a], i) }
  flush() { this.g.instanceCount = this.n; this.iP.needsUpdate = this.iC.needsUpdate = true; this.m.visible = this.n > 0; this.n = 0 }
}
/** serverning yon devoridagi tarmoq uyasi */
function port(stage, p) { const m = new Mesh(new BoxGeometry(1.5, 2.1, 1.7), new ShaderMaterial({ uniforms: { expo: stage.U.expo }, vertexShader: 'varying vec3 n, p; void main(){ n = normal; p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 n, p; uniform float expo; void main(){ float e = max(smoothstep(.70, .75, abs(p.x)) * (1. - abs(n.x)), max(smoothstep(.98, 1.05, abs(p.y)) * (1. - abs(n.y)), smoothstep(.78, .85, abs(p.z)) * (1. - abs(n.z)))); vec3 c = vec3(.10, .104, .115) * (.5 + 1.5 * max(n.z, 0.) + .5 * max(-n.x, 0.)) + e * .22; gl_FragColor = vec4(c * expo, 1.); }' })); m.position.copy(p); m.renderOrder = 8; stage.scene.add(m); return m }

/* ikki holat: to‘g‘ri token — vazifa saqlanadi; soxta token — server rad etadi, baza tegilmaydi */
export const STORY = {
  ok: { flow: { nodes: [{ id: 'b', k: 'noutbuk', n: 'Brauzer', d: 'so‘rov yuboradi' }, { id: 's', k: 'server', n: 'API serveri', d: 'tekshiradi' }, { id: 'd', k: 'baza', n: 'Ma’lumotlar bazasi', d: 'saqlaydi' }], steps: [
      { t: 1.0, e: 3.5, at: 'b', c: 'a', n: 'Vazifa yoziladi', d: 'To‘lov sahifasi' }, { t: 6.0, e: 9.3, from: 'b', to: 's', c: 'a', n: 'So‘rov', p: ['POST /tasks', 'token', 'To‘lov sahifasi'] },
      { t: 9.6, e: 12.9, at: 's', c: 'a', n: 'Tekshiruv', l: [['manzil', 10.15], ['token', 11.75], ['nomi', 12.5]] }, { t: 13.9, e: 15.8, from: 's', to: 'd', c: 'b', n: 'Buyruq', p: ['INSERT INTO tasks'] },
      { t: 16.3, e: 18.8, at: 'd', c: 'b', n: 'Diskka yoziladi', d: 'yangi qator, id = 77' }, { t: 19.4, e: 20.9, from: 'd', to: 's', c: 'g', n: 'Baza javobi', p: ['id = 77'] },
      { t: 21.4, e: 23.1, from: 's', to: 'b', c: 'g', n: 'Javob', p: ['201 Created'] }, { t: 23.8, e: 25.2, at: 'b', c: 'g', n: 'Yangi karta', d: 'taxtada paydo bo‘ldi' }] }, dur: 28.5, end: 'Haqiqatda bularning hammasi yarim sekundga ham yetmaydi.', ch: [
    { t: 0, n: 'Yozish', d: 'Foydalanuvchi vazifa nomini yozadi va “Saqlash”ni bosadi.' },
    { t: 3.55, n: 'Yig‘ish', d: 'Brauzer so‘rov yig‘adi: nima qilinsin, kim so‘rayapti va qanday ma’lumot bor.' },
    { t: 6.0, n: 'Yo‘l', d: 'So‘rov bo‘laklarga bo‘linadi va kabeldan yorug‘lik bo‘lib o‘tadi.' },
    { t: 8.9, n: 'Server', d: 'Server bo‘laklarni qayta yig‘adi. Protsessor so‘rovni o‘qiydi, token va maydonni tekshiradi.' },
    { t: 14.1, n: 'Baza', d: 'Dastak kerakli yo‘lakka suriladi. Yangi qator 0 va 1 bo‘lib diskka yoziladi.' },
    { t: 19.6, n: 'Javob', d: 'Javob o‘sha yo‘ldan qaytadi: 77-raqamli vazifa saqlandi. U taxtada paydo bo‘ladi.' } ] },
  bad: { flow: { nodes: [{ id: 'b', k: 'noutbuk', n: 'Begona odam', d: 'soxta so‘rov yuboradi' }, { id: 's', k: 'server', n: 'API serveri', d: 'tekshiradi' }, { id: 'd', k: 'baza', n: 'Ma’lumotlar bazasi', d: 'so‘rov kelmaydi' }], steps: [
      { t: 1.0, e: 3.5, at: 'b', c: 'a', n: 'Vazifa yoziladi', d: 'birovning nomidan' }, { t: 6.0, e: 9.3, from: 'b', to: 's', c: 'r', n: 'So‘rov', p: ['POST /tasks', 'soxta token'] },
      { t: 9.6, e: 12.0, at: 's', c: 'r', n: 'Tekshiruv', l: [['manzil', 10.15], ['token', 11.7, 0]] }, { t: 13.4, e: 15.1, from: 's', to: 'b', c: 'r', n: 'Rad javobi', p: ['401 Unauthorized'] },
      { t: 15.5, e: 16.6, at: 'b', c: 'r', n: 'Xato chiqadi', d: 'vazifa saqlanmadi' }] }, dur: 20.5, end: 'Baza tinch turibdi: soxta so‘rov unga yetib bormadi.', ch: [
    { t: 0, n: 'Yozish', d: 'Begona odam birovning nomidan vazifa qo‘shmoqchi.' },
    { t: 3.55, n: 'Yig‘ish', d: 'So‘rovga soxta token qo‘yilgan. Token — kirganingizni isbotlaydigan belgi.' },
    { t: 6.0, n: 'Yo‘l', d: 'Soxta so‘rov ham xuddi shu kabeldan keladi. Yo‘lda uni hech kim to‘xtatmaydi.' },
    { t: 8.9, n: 'Tekshiruv', d: 'Server tokenni o‘zidagi maxfiy kalit bilan solishtiradi. Token mos kelmadi.' },
    { t: 12.3, n: 'Rad etish', d: 'Server 401 javobini qaytaradi: “kirish yo‘q”. Bazaga hech narsa bormaydi.' } ] } }
/* umumiy sur’at: yozuvni o‘qishga ulgurish uchun biroz sekin */
const PACE = .82
const WORD = [...'To‘lov sahifasi'], KEYS = WORD.map(c => c === ' ' ? 'space' : c === '‘' ? "'" : c.toUpperCase()), TK = WORD.map((_, i) => 1.5 + i * .104 + hash(i) * .03), RD = i => 6.0 + i * .72, arc = u => Math.sin(u * Math.PI)
/* dastakning yo‘li: [vaqt, radius] */
const SEEK = [[0, 4.42], [15.3, 4.42], [15.52, 2.3], [15.72, 2.3], [15.9, 4.1], [16.1, 4.1], [16.3, 3.3], [18.6, 3.3], [19.3, 4.42], [99, 4.42]]

export class Film {
  constructor(canvas, host, A) {
    const s = this.s = new Stage(canvas, host); s.backdrop(); new Pools(s); this.A = A; this.t = 0; this.rate = 1; this.play = false; this.expo = 0; this.mode = 'ok'; this.trail = [0, 1, 2].map(() => [])
    this.lap = new Laptop(s, A, -58, -8); this.srv = new Server(s, A); this.dsk = new Disk(s, A, 57, -13); const L = this.lap.b, D = this.dsk.b, c7 = Math.cos(.12217), s7 = Math.sin(.12217), lr = (x, y, z) => L.at(x * c7 + y * s7, -x * s7 + y * c7, z), r18 = (x, y, z) => { const a = Math.PI / 10; return D.at(x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z) }
    const sv = (x, y, z) => this.srv.b.at(x, y, z), p0 = this.p0 = lr(15.5, 3.6, .72), p3 = this.p3 = sv(-22.7, 14.4, 2.2); this.c1 = new Cable(s, [p0, lr(30, 1, .25), V(-43, 8, .1), p3]); const q0 = this.q0 = sv(21.4, 6, 2.4), q3 = this.q3 = r18(4.9, 2.2, 1.0); this.c2 = new Cable(s, [q0, V(41, 9, .1), q3.clone().add(V(30, 22, -2.2)), q3]); port(s, p3)
    const f = o => face(12.6, 3.35, o), F = this.F = { post: f({ c: 'a', ic: 'qoshish', l: 'Nima qilinsin', v: 'POST /tasks', mono: 1 }), tok: f({ c: 'a', ic: 'odam', l: 'Kim so‘rayapti', v: 'Token: eyJhbG…', mono: 1 }), soxta: f({ c: 'r', ic: 'odam', l: 'Kim so‘rayapti', v: 'Soxta token', mono: 0 }), data: f({ c: 'a', ic: 'yozuv', l: 'Ma’lumot', v: 'To‘lov sahifasi' }), sql: f({ c: 'b', ic: 'baza', l: 'Bazaga buyruq', v: 'INSERT INTO tasks', mono: 1 }), ok: f({ c: 'g', ic: 'baza', l: 'Baza javobi', v: 'Saqlandi, id = 77' }), res: f({ c: 'g', ic: 'ok', l: 'Serverning javobi', v: '201 Created', mono: 1 }), rad: f({ c: 'r', ic: 'yoq', l: 'Serverning javobi', v: '401 Kirish yo‘q', mono: 1 }) }
    this.r = [new Slab(s, 12.6, 3.35, F.post), new Slab(s, 12.6, 3.35, F.tok, F.rad, { order: 80 }), new Slab(s, 12.6, 3.35, F.data, F.sql, { order: 90 })]; this.tk = [0, 1, 2].map(i => new Badge(s, 'g', 'ok', 2.2, 76 + i * 10)); this.no = new Badge(s, 'r', 'yoq', 2.4, 87); this.bits = new Bits(s)
    this.cpu = sv(-9.2, 6.6, 1.6); this.ram = sv(-2.3, 6.5, 4.9); const aa = (this.dsk.aim(3.3) + 18) * Math.PI / 180, arm = D.at(this.dsk.pv[0] + Math.cos(aa) * 1.9, this.dsk.pv[1] + Math.sin(aa) * 1.9, 2.25); this.notes = [{ p: sv(-14.3, 7.6, 1.3), side: 'l', t: [9.75, 12.6], b: 'Protsessor', d: 'so‘rovni o‘qiydi' }, { p: sv(-1.3, 2.4, 4.7), side: 'd', t: [10.55, 11.95], b: 'Xotira', d: 'maxfiy kalit shu yerda' }, { p: D.at(3.1, 3.2, 2.05), side: 'r', t: [16.5, 18.55], m: 'ok', b: 'Plastina', d: 'ma’lumot shu yerda turadi' }, { p: arm, side: 'd', t: [15.9, 18.3], m: 'ok', b: 'Dastak', d: 'o‘qiydi va yozadi' }]; /* javob kartasi orqa yuzi bilan qo‘nadi: ekran yo‘nalishi + 180° */
    this.QF = this.lap.scr.Q.clone().multiply(new Quaternion().setFromAxisAngle(X1, Math.PI)); this.cams(); s.fns.push(dt => this.update(dt)); this.tags = []; this.snd = new Sound(); this.cue = { ok: cues('ok', TK, RD), bad: cues('bad', TK, RD) }
  }
  get story() { return STORY[this.mode] }
  textures() { const o = Object.values(this.A).filter(x => x?.isTexture); o.push(...this.lap.scr.textures(), ...Object.values(this.F), this.bits.tex); this.s.scene.traverse(m => m.material && Object.values(m.material.uniforms || {}).forEach(u => u.value?.isTexture && o.push(u.value))); return [...new Set(o)] }
  cams() { // nishon nuqta; kadr eni va bo‘yi; burilish; sichqonchaga sezgirlik
    const S = this.lap.scr, d = this.dsk.b, hd = d.at(-1.2, 1.4, 2), dc = d.at(0, 0, 1), m1 = this.c1.at(.45), m2 = this.c2.at(.5), cpu = V(-5.2, 4.8, 7.4), far = w => w > 150 ? 1.06 : 1.28, k = (t, p, w, h, y = 0, x = 0, c = 1) => ({ t, v: [p.x, p.y, p.z, Math.log(w * far(w)), Math.log(h * far(w)), y, x, c] }), O = V(14, -12, 2), up = (p, z, x = 0) => p.clone().add(V(x, 0, z))
    const A = [k(0, O, 208, 80, -4, 1, .6), k(.4, O, 206, 80, -4, 1, .6), k(1.25, S.at(720, 560), 42, 30, -7, -1), k(3.5, S.at(740, 640), 40, 29, -2, 2), k(4.9, S.at(1330, 520, 300), 50, 32, 4, 2), k(5.9, S.at(1500, 700, 200), 52, 33, 4, 3), k(7.4, up(m1, 5), 50, 31, 1, 1, .5), k(8.8, V(-11, 8, 8), 44, 29, -.3, .2, .15), k(9.9, cpu, 34, 22, -.25, .15, .1)]
    this.Ks = { ok: curve([...A, k(12.5, V(-4.6, 4.4, 7.4), 31, 20.5, .25, .25, .1), k(13.7, V(4, 3, 7), 50, 32, .6, .6, .3), k(15.1, m2.clone().lerp(dc, .62).add(V(0, 0, 3)), 56, 40, 3, 2, .7), k(16.2, up(hd, 5), 41, 30, -3, 3, .7), k(18.5, up(hd, 5.5, 1), 37, 28, 3, 4, .7), k(19.6, up(dc, 6, -3), 52, 37, 3, 2, .7), k(20.8, V(16, 4, 6), 58, 35, 1, 1, .4), k(21.9, V(-16, 6, 6), 56, 34, -1, 1, .4), k(23.1, up(m1, 5, -6), 52, 32, -3, 1), k(24.4, S.at(640, 430), 36, 24, -5, -1), k(25.9, S.at(620, 430), 34, 23, -1, 0), k(28.2, O, 206, 80, 2, 1, .6)]),
      bad: curve([...A, k(11.9, V(-4.6, 4.4, 7.4), 31, 20.5, .25, .25, .1), k(13.2, V(-10, 7, 8), 46, 30, -1, 1, .4), k(14.6, up(m1, 5), 50, 31, -3, 1, .7), k(15.9, S.at(760, 430), 37, 24, -4, 0), k(17.6, S.at(740, 420), 35, 23, 0, 0), k(20.1, O, 206, 80, 2, 1, .6)]) }
  }
  cam(t) { const v = this.T = this.Ks[this.mode](t), w = Math.exp(v[3]), f = this.s.cam.aspect < 1 ? lerp(.82, 1, ss(75, 160, w)) : 1; this.s.look(_c.set(v[0], v[1], v[2]), w * f, Math.exp(v[4]) * f, v[5], v[6], v[7]) }
  face(rx = 0, ry = 0, rz = 0) { _q.copy(this.s.cam.quaternion); if (ry) _q.multiply(_r.setFromAxisAngle(Y1, ry)); if (rx) _q.multiply(_r.setFromAxisAngle(X1, rx)); if (rz) _q.multiply(_r.setFromAxisAngle(Z1, rz)); return _q }
  update(dt) {
    const t0 = this.t, df = dt * PACE * (this.play ? this.rate : 1); if (this.play) { this.t += df; if (this.t >= this.story.dur) { this.t = this.story.dur; this.play = false; this.onend?.() } }
    const t = this.t, s = this.s; this.expo = Math.min(1, this.expo + dt / 1.1); s.U.expo.value = .24 + .76 * s5(0, 1, this.expo); s.pools.reset(); this.cam(t); for (const d of [this.lap, this.srv, this.dsk]) { d.b.cull(s, d.R); d.b.aim(s.U.eye.value, dt) } this.ui(t); this.server(t, dt); this.disk(t, df); this.cards(t); s.pools.flush(); this.bits.flush(); this.label(); if (this.snd.on) { if (this.play && t > t0) for (const [q, f] of this.cue[this.mode]) if (q > t0 && q <= t) f(this.snd); this.snd.bed(this.srv.near * .8 + .2, this.dsk.v, ss(30, 60, t * 0 + Math.max(0, 75 - Math.abs(this.T[0] - 60)))) }
  }
  /** xabar yetib kelgandagi chaqnash: halqa va uchqunlar */
  burst(p, t0, c, k = 1, n = 20) {
    const u = (this.t - t0) / .8; if (u <= 0 || u >= 1) return; const s = this.s, e = 1 - Math.exp(-u * 4.2), f = (1 - u) * (1 - u); s.glow.add(p.x, p.y, p.z, 7 * k * (.5 + u), c, .8 * f, 0, 5); s.glow.add(p.x, p.y, p.z, (1.2 + 7.5 * e) * k, c, .55 * f, 2, 5); s.light(p.x, p.y, p.z + 2, 7 * k, c, 2 * f)
    for (let i = 0; i < n; i++) { const a = hash(i + t0 * 7) * 6.283, b = hash(i * 3.3 + t0) * 1.35, d = e * (3.5 + 6.5 * hash(i * 1.9 + t0)) * k, z = Math.sin(b) * d - u * u * 3.2 * k, x = Math.cos(a) * Math.cos(b) * d, y = Math.sin(a) * Math.cos(b) * d; s.beams.add(_a.set(p.x + x * .82, p.y + y * .82, p.z + z * .82 + .1), _b.set(p.x + x, p.y + y, p.z + z), .13 * k, i % 3 ? c : [1, 1, 1], f * 1.3, 5) }
  }
  /** ikki narsani bog‘lovchi zarralar oqimi: qaysi bo‘lakni qaysi qism tekshirayotgani ko‘rinadi */
  stream(a, b, h, c, al) { if (al < .01) return; const s = this.s, up = s.view.up, at = (u, o) => o.copy(a).lerp(b, u).addScaledVector(up, arc(u) * h); for (let i = 0; i < 16; i++) s.beams.add(at(i / 16, _a), at((i + 1) / 16, _b), .07, c, al * .55, 30, 1); for (let i = 0; i < 9; i++) { const u = (s.t * .95 + i / 9) % 1, p = at(u, _a), k = win(0, 1, u, .12) * al; s.glow.add(p.x, p.y, p.z, 1.05, c, k * .8, 0, 30); s.glow.add(p.x, p.y, p.z, .24, [1, 1, 1], k, 1, 30) } }
  /** karta ortidan qoladigan yorug‘ iz */
  tail(i, p, c, a) { const q = this.trail[i], T = this.s.t, h = q[q.length - 1]; if (h && h.distanceTo(p) > 14) q.length = 0; const n = q.length > 22 ? q.shift() : V(); n.copy(p); n.t = T; q.push(n); while (q.length && T - q[0].t > .34) q.shift(); if (a < .02) return; for (let j = 1; j < q.length; j++) { const k = 1 - (T - q[j].t) / .34; if (q[j].distanceToSquared(q[j - 1]) > .002) this.s.beams.add(_a.copy(q[j - 1]).addScaledVector(this.s.view.dir, -1), _b.copy(q[j]).addScaledVector(this.s.view.dir, -1), 1.1 * k, c, a * .30 * k, 0, 1) } }
  /* ---------- noutbuk ---------- */
  ui(t) {
    const L = this.lap, S = L.scr, bad = this.mode === 'bad', on = this.expo, M = S.mods.length; L.glow(ss(.3, .8, on)); S.g.visible = on > .2 && L.b.seen
    const k = []; for (let i = 0; i < KEYS.length; i++) { const d = Math.abs(t - TK[i] - .035); if (d < .085) k.push([KEYS[i], 1 - ss(.03, .085, d)]) } k.sort((a, b) => b[1] - a[1]); L.keys(k); let n = 0; while (n < TK.length && TK[n] <= t) n++; const er = bad && t > 15.55; S.text(er ? M - 1 : t > 3.55 ? M - 2 : n)
    const mo = spring(t - 1.02, 7, 12), mc = bad ? 0 : ss(23.0, 23.35, t), ma = ss(1.02, 1.16, t) * (1 - mc), y = MODAL.y + (1 - mo) * 46 + mc * 26, sc = .9 + .1 * mo - mc * .05 - .02 * win(3.48, 3.66, t, .07), sh = er ? Math.exp(-(t - 15.55) * 5) * Math.sin((t - 15.55) * 42) * 15 : 0; S.put(S.shade, 0, 0, 1, ma * .46); S.put(S.msh, MODAL.x - 90 + sh, y - 90, sc, ma); S.put(S.modal, MODAL.x + sh, y, sc, ma)
    const land = bad ? -9 : t - 24.0, g = spring(land, 6, 10); S.col1.forEach((m, j) => S.put(m, CX(0), CY(j) - 12 + (bad ? 0 : 135 * clamp(spring(t - 23.72, 6.5, 9), 0, 1.06)))); S.put(S.nw, CX(0), CY(0) - 12, land > 0 ? .94 + .06 * g : 1, land > 0 ? ss(0, .1, land) : 0, 1); S.put(S.cnt[0], CX(0) + CW - 44, 186, 1, land < 0 ? 1 : 0); S.put(S.cnt[1], CX(0) + CW - 44, 186, 1, land < 0 ? 0 : 1); const to = spring(t - 24.35, 6, 9); S.put(S.toast, 555, 74 - (1 - to) * 60, 1, bad ? 0 : win(24.35, 27.2, t, .2, .5))
    const e1 = bad ? [[15.4, MODAL.x + 352, MODAL.y + 232], [16.6, 1120, 700], [21, 1120, 700]] : [[23.5, MODAL.x + 352, MODAL.y + 232], [24.6, 760, 560], [29, 1120, 700]], P = [[0, 1120, 700], [.3, 1120, 700], [.88, 1332, 118], [1.2, 1332, 118], [1.75, 860, 360], [2.9, 860, 360], [3.36, MODAL.x + 352, MODAL.y + 232], ...e1]; let i = 0; while (i < P.length - 2 && P[i + 1][0] < t) i++; const a = P[i], b = P[i + 1], e = s5(a[0], b[0], t), cx = lerp(a[1], b[1], e), cy = lerp(a[2], b[2], e) - arc(e) * 14, cl = win(.92, 1.06, t, .05) + win(3.46, 3.62, t, .05); S.put(S.cur, cx, cy, 1 - cl * .14, 1, 2)
    S.ring.visible = false; for (const [q, X, Y] of [[.97, 1337, 124], [3.5, MODAL.x + 358, MODAL.y + 240]]) { const r = (t - q) / .6; if (r > 0 && r < 1) S.put(S.ring, X - 60, Y - 60, .3 + 1.5 * s5(0, 1, r), (1 - r) * .8, 1) }
    const hit = bad ? t - 15.55 : land; if (hit > -.3 && hit < .9) { const p = bad ? S.at(MODAL.x + 330, MODAL.y + 150, 20, _a) : S.at(CX(0) + CW / 2, CY(0) + 60, 20, _a); this.s.light(p.x, p.y, p.z + 3, 8, bad ? COL.r : COL.g, 1.5 * win(-.3, .9, hit, .3, .7)); this.burst(p, bad ? 15.5 : 23.95, bad ? COL.r : COL.g, .62, 16) }
  }
  /* ---------- server ---------- */
  server(t, dt) {
    const S = this.srv, s = this.s, bad = this.mode === 'bad', c0 = bad ? 12.15 : 12.75; S.near = ss(8.3, 9.0, t) * (1 - ss(c0 + .75, c0 + 1.25, t)); S.open = spring((t - 9.05) * .9, 5, 6.5) * (1 - s5(c0, c0 + .75, t)); S.act = .22 + .78 * Math.max(win(7.6, c0 + 1.2, t, .4, .8), bad ? 0 : win(20.4, 22.4, t, .3, .8)); S.wave = t > 8.5 && t < 9.6 ? lerp(-4, 28, ss(8.55, 9.5, t)) : !bad && t > 20.5 && t < 21.6 ? lerp(28, -4, ss(20.6, 21.5, t)) : -99; S.busy = win(9.5, c0 + .15, t, .35, .3) * (.72 + .28 * Math.max(win(9.6, 10.5, t), win(11.9, 12.8, t)))
    /* yorug‘lik: uya → protsessor → xotira → protsessor */
    const red = bad ? ss(11.35, 11.6, t) : 0, c = [lerp(COL.a[0], COL.r[0], red), lerp(COL.a[1], COL.r[1], red), lerp(COL.a[2], COL.r[2], red)], k = t < 15 ? win(7.7, c0 + .5, t, .5, .5) * ss(.35, .95, S.near) : 0, w = t < 9.6 ? S.path([2, 3, 4, 5], s5(8.5, 9.5, t)) : t < 11.2 ? S.path([5, 6, 7, 8, 9], s5(10.45, 11.05, t)) : S.path([9, 8, 7, 6, 5], s5(11.5, 12.0, t)); S.light(w, c, k * lerp(.9, .42, S.open * ss(13, 7, _a.copy(w.p).distanceTo(S.b.at(-10.4, 5.2, 3.2, _b))))); S.cu.c.value.set(...c)
    if (k > .02 && S.near > .2) { const p = w.p; s.glow.add(p.x, p.y, p.z, 3.2, c, .5 * k * S.near, 0, 1); s.glow.add(p.x, p.y, p.z, .8, [1, 1, 1], .8 * k * S.near, 0, 1.2); const z = S.open * S.busy, q = S.b.at(-10.4, 5.2, 5.2, _a); s.light(q.x, q.y, q.z, 4.5, c, .32 * z) }
    const in0 = win(7.6, 9.2, t, .25, .4) * (1 - ss(.3, .9, S.near)) * .7, g = in0 + (bad ? win(12.3, 14.2, t, .25, .9) * .8 : win(20.5, 22.0, t, .3, .6) * .9 + win(13.4, 14.4, t, .2, .6) * .7), cc = t < 9.5 ? COL.a : bad ? COL.r : t > 18 ? COL.g : COL.b; S.pc.value.set(cc[0] * g, cc[1] * g, cc[2] * g)
    /* xotira chiplari: token solishtirilayotgan payt */
    const m = win(10.9, 11.75, t, .2, .3) * S.near; if (m > .01) for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) { const h = hash(i * 9 + j), a = .5 + .5 * Math.sin(s.t * (9 + h * 14) + h * 30), q = S.b.at(-10.4 + 6.3 + i * .94, -.5 + j * 1.35, 4.75, _a); s.glow.add(q.x, q.y, q.z, .62, c, a * a * m * .85, 0, .6) }
    /* ventilyator havosi: sovuq kiradi, sovutgichdan issiq chiqadi */
    const f = S.near * .5; if (f > .01) for (let i = 0; i < 26; i++) { if (!(i % 2) && S.open > .1) continue; const h = hash(i * 7.7), x = (i % 2 ? 10.4 : -10.4) + (hash(i) - .5) * 8.6, u = (s.t * (.42 + h * .3) + h) % 1, y = lerp(-5, 21, u), z = 3.2 + hash(i * 3) * 4.4, hot = ss(0, 10, y); s.beams.add(S.b.at(x, y - 3.2, z, _a), S.b.at(x, y, z, _b), .07, [lerp(.35, 1, hot), lerp(.6, .5, hot), lerp(1, .2, hot)], f * win(0, 1, u, .2) * .8, 2.5) }
    for (let i = 0; i < 3; i++) this.burst(this.p3, RD(i) + 1.58, bad && i === 1 ? COL.r : COL.a, .62, 14); if (!bad) { this.burst(this.q0, 14.15, COL.b, .6, 12); this.burst(this.q0, 20.62, COL.g, .7, 14); this.burst(this.p0, 22.72, COL.g, .6, 12) } else this.burst(this.p0, 15.0, COL.r, .6, 12)
    S.update(dt, s.t)
  }
  /* ---------- disk ---------- */
  disk(t, dt) {
    const D = this.dsk, s = this.s, bad = this.mode === 'bad', go = bad ? 0 : ss(14.4, 15.4, t) * (1 - ss(20.2, 21.8, t)), slow = ss(15.9, 16.5, t) * (1 - ss(18.5, 19.2, t)); D.v = lerp(.5, lerp(30, 1.55, slow), go)
    const a = SEEK; let i = 0; while (a[i + 1][0] < t) i++; const f = D.aim(a[i][1]), g = D.aim(a[i + 1][1]), e = s5(a[i][0], a[i + 1][0], t), st = i && f === g ? Math.exp(-(t - a[i][0]) * 22) * Math.sin((t - a[i][0]) * 62) * (f - D.aim(a[i - 1][1])) * .05 : 0; D.ang = bad ? D.aim(4.42) : lerp(f, g, e) + st; D.update(dt)
    const wr = bad ? 0 : win(16.55, 18.45, t, .12, .15), h = D.polar()[1], cov = t > 16.55 ? Math.min(6.28, (Math.min(t, 18.45) - 16.55) * 1.55 + Math.max(0, t - 18.45) * 3) : 0; if (wr > .3 || this.ha === undefined) { const q = D.ang; D.ang = D.aim(3.3); this.ha = D.polar()[1]; D.ang = q } D.pu.w.value[0].set(3.3, this.ha ?? h, cov, !bad && t > 16.5 ? 1 - ss(21, 22.5, t) : 0)
    if (wr > .01) { const p = D.head(_a), fl = .75 + .25 * Math.sin(s.t * 55); s.glow.add(p.x, p.y, p.z + .3, 2.6, COL.b, wr * .9 * fl, 0, 2); s.glow.add(p.x, p.y, p.z + .3, .8, [1, 1, 1], wr * fl, 0, 2); s.light(p.x, p.y, p.z + 2, 4, COL.b, 1.1 * wr) }
  }
  /* ---------- kartalar ---------- */
  cards(t) {
    const s = this.s, S = this.lap.scr, R = this.r, F = this.F, c1 = this.c1, c2 = this.c2, sc = S.sx, bad = this.mode === 'bad', { up, right: rt, dir } = s.view; c1.begin(); c2.begin()
    const wide = s.cam.aspect > 1, VH = s.vh0 * (1 - s.pad / s.h), VW = s.vh0 * s.cam.aspect, sb = wide ? 1.08 : Math.min(1.12, VW / 17), rs = wide ? 1.0 : .9, ho = 1.28, sA = 1.18, A0 = S.at(1440, 330, 420), last = bad ? 15.75 : 24.1, map = (m, x) => (m.material.uniforms.map.value = x)
    const tp = wide ? 0 : ((s.top || 66) + 8) / s.h * s.vh0, sa = (i, o) => o.copy(A0).addScaledVector(up, (1 - i) * 3.95 * sA).addScaledVector(rt, 5.5), TT = _t.set(this.T[0], this.T[1], this.T[2]), stB = (i, o) => s.hud(TT, wide ? VW * .5 - 7 * sb - 1 - 72 / s.h * s.vh0 : 0, (wide ? VH * .12 : VH * .5 - 6.6 * sb - tp) + (1 - i) * 3.9 * sb, 10, o); map(R[1].front, bad ? F.soxta : F.tok)
    for (let i = 0; i < 3; i++) {
      const r = R[i], e0 = 3.62 + i * .13, out = s5(e0, e0 + 1.05, t), g0 = RD(i) - .45, dive = s5(g0, g0 + .62, t), u = s5(RD(i), RD(i) + 1.95, t), inn = s5(RD(i) + 1.55, RD(i) + 2.45, t), rot = bad && i === 1; let al = ss(e0, e0 + .25, t), sz = 1, rx = 0, ry = 0, rz = 0, col = rot ? COL.r : COL.a, gl = lerp(.55, 1, dive) * (1 - .45 * inn), ld = 0, tl = win(e0, e0 + 1.05, t, .2, .4) * .7 + win(g0, RD(i) + 2.4, t, .3, .5)
      if (t < e0 || t > last) { r.set(_a, 0, _q, 0); this.trail[i].length = 0; continue }
      /* 1. ekrandagi oynadan ajraladi */
      const p = S.at(MODAL.x + 330, MODAL.y + 70 + i * 78, 4, _p).lerp(sa(i, _a), out); p.addScaledVector(dir, arc(out) * 5).addScaledVector(up, (Math.sin(s.t * 1.7 + i * .8) * .12 + ss(5.5, 6.7, t) * 4.6) * out * (1 - dive)); sz = lerp(560 * sc / 12.6, sA, out); ry = arc(out) * -.5
      /* 2. kabel ustida yuradi */
      if (dive > 0) { const c = c1.at(u, _a); c.z += 5.6 + Math.sin(s.t * 5 + i) * .14; p.lerp(c, dive); p.z += arc(dive) * 2.2; sz = lerp(sz, rs, dive); const sp = win(RD(i), RD(i) + 1.95, t, .5, .5); ry += sp * .24; rz -= sp * .06; rx += arc(dive) * .4; if (u < 1) c1.pulse(lerp(-.03, 1.02, u), 1, col, ss(g0 + .3, g0 + .6, t), 8, .95) }
      /* 3. serverda qayta yig‘iladi */
      if (inn > 0) { p.lerp(stB(i, _a), inn); p.z += arc(inn) * 4; sz = lerp(sz, sb, inn); ry = ry * (1 - inn) + arc(inn) * .3; rz *= 1 - inn }
      const foc = [win(9.65, 10.2, t, .25), win(10.6, 11.7, t, .25), bad ? 0 : win(11.95, 12.55, t, .25)][i]; if (foc > 0) { p.addScaledVector(rt, -foc * 1.1).addScaledVector(dir, foc * 2); sz *= 1 + foc * .06 }
      if (bad ? i !== 1 : i < 2) { const go = bad ? s5(12.1 + i * .05, 12.7 + i * .05, t) : s5(12.95 + i * .1, 13.5 + i * .1, t); p.addScaledVector(up, bad ? -go * 4 : go * 3); al *= 1 - go; sz *= 1 - .25 * go } else if (bad) {
        /* soxta token: rad javobiga aylanib, orqaga qaytadi */
        const fp = s5(12.35, 13.0, t), d2 = s5(13.0, 13.7, t), v = s5(13.45, 15.0, t); ld = s5(14.85, 15.6, t); rx += Math.PI * fp; sz *= 1 + .05 * arc(fp) + (t > 11.75 ? .05 * Math.exp(-(t - 11.75) * 6) * Math.sin((t - 11.75) * 40) : 0); if (d2 > 0) { const c = c1.at(1 - v, _a); c.z += 5; p.lerp(c, d2); p.z += arc(d2) * 4; sz = lerp(sz, rs, d2); if (v < 1) c1.pulse(1.02 - v * 1.05, -1, COL.r, ss(13.4, 13.7, t), 9, 1.05) } if (ld > 0) { p.lerp(S.at(MODAL.x + 330, MODAL.y + 150, 10, _a), ld).addScaledVector(up, arc(ld) * 5).addScaledVector(dir, arc(ld) * 6); sz = lerp(sz, 560 * sc / 12.6, ld); al *= 1 - ss(15.5, 15.68, t) } gl = 1; tl += win(12.9, 15.6, t, .3, .3)
      } else {
        /* 4. uchinchi bo‘lak aylanib, bazaga buyruq bo‘ladi */
        const fp = s5(13.0, 13.65, t), fq = s5(18.55, 19.15, t), fr = s5(20.75, 21.35, t); rx += Math.PI * (fp + fq + fr); col = fq > .5 ? COL.g : fp > .5 ? COL.b : COL.a; map(r.front, fq > .5 ? F.ok : F.data); map(r.back, fr > .5 || t > 21 ? F.res : F.sql); p.addScaledVector(up, -fp * 1.6); const d2 = s5(13.7, 14.35, t), v = s5(14.05, 15.75, t); if (d2 > 0) { const c = c2.at(v, _a); c.z += 5.2; p.lerp(c, d2); p.z += arc(d2) * 3; sz = lerp(sz, rs, d2); if (v < 1) c2.pulse(lerp(-.03, 1.02, v), 1, COL.b, ss(13.95, 14.2, t), 9, 1.05) }
        /* 5. disk ustida yozuv bitlarga aylanadi */
        const hv = s5(15.35, 16.2, t), hb = s5(19.35, 20.0, t), hp = this.dsk.b.at(-2.2, 3.6, 7.0, _h); p.lerp(hp, hv * (1 - hb)); sz = lerp(sz, ho, hv * (1 - hb)); r.wipe.value = t < 18.85 ? clamp((t - 16.35) / 1.75) * (1 - ss(18.6, 18.85, t)) : 0
        /* 6. javob o‘sha yo‘ldan qaytadi */
        const b2 = s5(19.5, 20.85, t), x0 = s5(20.65, 21.6, t), b1 = s5(21.45, 22.95, t); ld = s5(22.75, 23.95, t); if (hb > 0) { const c = c2.at(1 - b2, _a); c.z += 5.2; p.copy(hp).lerp(c, hb); p.z += arc(hb) * 2; sz = lerp(ho, rs, hb); if (t > 19.45 && b2 < 1) c2.pulse(1.02 - b2 * 1.05, -1, COL.g, ss(19.45, 19.7, t), 9, 1.05) }
        if (x0 > 0) { const c = c1.at(1, _a); c.z += 5; p.lerp(c, x0); p.z += arc(x0) * 9 } if (b1 > 0) { c1.at(1 - b1, p); p.z += 5; if (b1 < 1) c1.pulse(1.02 - b1 * 1.05, -1, COL.g, ss(21.45, 21.7, t), 9, 1.05) }
        /* 7. taxtaga qo‘nadi */
        if (ld > 0) { p.lerp(S.at(CX(0) + CW / 2, CY(0) + 50, 6, _a), ld).addScaledVector(up, arc(ld) * 7).addScaledVector(dir, arc(ld) * 6); sz = lerp(rs, (CW - 24) * sc / 12.6, ld); al *= 1 - ss(23.82, 24.0, t); gl *= 1 - ld * .5 } const ride = win(13.8, 15.6, t, .4, .4) - win(19.6, 23.0, t, .4, .6); ry += ride * .2; rz -= ride * .05; tl += win(13.6, 15.9, t, .3, .5) + win(19.3, 23.9, t, .3, .3)
      }
      sz *= lerp(1, s.far(p), out * (1 - ld)); const q = this.face(rx, ry, rz); if (out < 1) q.slerp(S.Q, 1 - s5(.05, .8, out)); if (ld > 0) q.slerp(this.QF, s5(.45, .95, ld)); r.set(p, sz, q, al, gl + foc * .5, col); if (foc > .01) this.stream(_s.set(-6.2, 0, 0).multiplyScalar(sz).applyQuaternion(q).add(p), i === 1 ? this.ram : this.cpu, 2.2, rot && t > 11.35 ? COL.r : COL.a, foc); this.tail(i, p, col, Math.min(1, tl) * al)
      if (al > .1 && !(t > 8.9 && t < 13.9)) { const z = clamp(1 - p.z / 30, .1, 1); s.pools.add(p.x + p.z * .1, p.y + p.z * .25, 9 * sz, COL.w, .34 * al * z, true, 5.5 * sz, -.47); s.pools.add(p.x, p.y, 13 * sz, col, .10 * al * gl * z) }
      const tt = bad ? [10.15, 99, 99] : [10.15, 11.75, 12.5]; this.tk[i].on(r, 6.0, 1.45, t < 13.1 ? spring(t - tt[i], 7, 13) : i < 2 ? 1 : 0)
    }
    this.no.on(R[1], 6.0, 1.45, bad && t < 12.6 ? spring(t - 11.7, 6, 14) : 0)
    /* bitlar yog‘ishi */
    if (!bad && t > 16.3 && t < 18.75) { const g = R[2].g, hd = this.dsk.head(_h); for (let i = 0; i < 70; i++) { const u = (t - 16.4 - i / 70 * 1.72) / .62; if (u < 0 || u > 1) continue; const h = hash(i * 1.7), e = u * u * (3 - 2 * u), p = _p.set((i / 70 - .5) * 11.6, -1.2 + h * 1.6, .4).multiplyScalar(g.scale.x).applyQuaternion(g.quaternion).add(g.position).lerp(hd, e).addScaledVector(rt, arc(u) * (h - .5) * 5).addScaledVector(up, arc(u) * 1.6); this.bits.add(p, lerp(.72, .24, ss(.5, 1, u)), h > .45, [lerp(.16, .55, u), lerp(.40, .78, u), 1], win(0, 1, u, .12, .12)) } }
    c1.end(); c2.end()
  }
  label() { const s = this.s, t = this.t; for (const n of this.notes) if (n.show) { const a = !n.m || n.m === this.mode ? win(n.t[0], this.mode === 'bad' ? Math.min(12.05, n.t[1]) : n.t[1], t, .25) : 0; n.show(a, a > 0 ? s.px(n.p) : null) } const big = s.vh0 * s.cam.aspect > 176 && s.hand.z < 2.2; for (const g of this.tags) { let p = null; if (big && g.d.b.seen) { let x0 = 1e9, x1 = -1e9, y = -1e9; for (const c of g.c) { const q = s.px(c); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y = Math.max(y, q[1]) } p = [(x0 + x1) / 2, y + 2] } g.show(!!p && p[0] > 60 && p[0] < s.w - 60 && p[1] > 60 && p[1] < s.h - s.pad - 34, p) } }
  seek(t) { this.t = clamp(t, 0, this.story.dur); this.trail.forEach(q => (q.length = 0)) }
  set(mode) { if (mode === this.mode) return; this.mode = mode; this.seek(0) }
}
const _p = V(), _h = V(), _s = V(), _t = V()
