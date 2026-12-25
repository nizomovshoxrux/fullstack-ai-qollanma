/* Kichik 3D rasmchalar: hammasi bitta yashirin sahnada chiziladi va oddiy kanvasga ko‘chiriladi,
   shuning uchun yuzta kartochka ham bitta WebGL konteksti bilan ishlaydi. */
import { PerspectiveCamera, Scene } from 'three'
import { Kit, palette } from './kit.js'
import { model, tint } from './models.js'
import { environment, lights, renderer } from './stage.js'

const W = 460, H = 260
let T = null, key = ''
function setup() {
  const k = getComputedStyle(document.body).backgroundColor
  if (T && k === key) return T
  if (T) { T.env.dispose(); T.kit.dispose(); T.r.dispose(); T.r.forceContextLoss() }
  key = k
  const P = palette(document.body), cv = document.createElement('canvas'), r = renderer(cv, P, { preserveDrawingBuffer: true }), scene = new Scene(), cam = new PerspectiveCamera(24, W / H, .1, 60)
  r.setPixelRatio(1); r.setSize(W, H, false); const env = environment(r, scene, P); lights(scene, P, 4.4)
  T = { P, cv, r, scene, cam, env, kit: new Kit(P) }
  return T
}
const SPOT = { 1: [[0, 0, 1.12]], 2: [[-1.02, .1, .94], [1.02, -.05, .94]], 3: [[-1.72, .1, .82], [0, .45, .94], [1.72, .1, .82]] }
/** spec: ['browser', 'server:teal', …] — ko‘pi bilan uchta buyum. */
function build(S, spec) {
  const K = S.kit.fork(), list = spec.slice(0, 3), g = list.map((x, i) => {
    const [n, c] = x.split(':'), [px, pz, s] = SPOT[list.length][i], m = model(K, n, S.P[c || tint(n)] || S.P.blue), o = K.group(m, K.cyl(.98, .12, S.P.pad, { y: -.06, r: 1.03 }), K.ring(1.0, .032, S.P[c || tint(n)] || S.P.blue, { y: 0, rx: Math.PI / 2, shadow: false }))
    o.position.set(px, 0, pz); o.scale.setScalar(s); o.userData.m = m; return o
  })
  return { K, g }
}
function shoot(S, b, t, spin) {
  b.g.forEach((o, i) => { const f = o.userData.m.userData.tick; f && f(t + i * 1.3); o.userData.m.rotation.y = spin * Math.sin(t * .9 + i * .8) * .38; o.position.y = spin * .05 * Math.sin(t * 1.3 + i) })
  const n = b.g.length, d = [0, 6.1, 7.6, 9.9][n], a = -.28 + spin * Math.sin(t * .4) * .1
  S.cam.position.set(Math.sin(a) * d, d * .43 + .5, Math.cos(a) * d); S.cam.lookAt(0, .56, .1); b.g.forEach(o => S.scene.add(o)); S.r.render(S.scene, S.cam); b.g.forEach(o => S.scene.remove(o))
}
const paint = (S, c) => { if (c.width !== W) { c.width = W; c.height = H } const x = c.getContext('2d'); x.clearRect(0, 0, W, H); x.drawImage(S.cv, 0, 0) }
export function still(canvas, spec) { const S = setup(), b = build(S, spec); shoot(S, b, 1.1, 0); paint(S, canvas); b.K.dropMats() }
/** Sichqoncha ustida — sekin aylanadi. Qaytargan funksiya to‘xtatadi. */
export function live(canvas, spec, skip = 1) {
  const S = setup(), b = build(S, spec); let t = 1.1, k = 0, on = true, last = performance.now(), raf, n = 0, me = key
  const f = now => { if (me !== key || key !== themeKey()) { b.K.dropMats(); const again = on ? live(canvas, spec, skip) : null; cut = () => again && again(); if (!on) still(canvas, spec); return } if (++n % skip) { raf = requestAnimationFrame(f); return } const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt; k += ((on ? 1 : 0) - k) * (1 - Math.exp(-3.2 * dt)); shoot(S, b, t, k); paint(S, canvas); if (on || k > .02) raf = requestAnimationFrame(f); else { b.K.dropMats(); still(canvas, spec) } }
  raf = requestAnimationFrame(f); void raf
  let cut = null; return () => { on = false; cut && cut() }
}
export const themeKey = () => getComputedStyle(document.body).backgroundColor
