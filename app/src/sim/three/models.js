/* Sahnadagi belgi: haqiqiy qurilmaning surati, har doim kameraga qarab turadi. Ikonka qaysi qurilma ekanini dunyo/turlar.js aytadi. */
import { Color, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, TextureLoader } from 'three'
import { rasm } from '../dunyo/turlar.js'
import { MIR } from './stage.js'
export { tint } from '../tint.js'
const L = new TextureLoader(), TEX = new Map()
function surat(src) { let t = TEX.get(src); if (!t) { t = { o: [] }; t.tx = L.load(src, x => { x.colorSpace = SRGBColorSpace; t.k = x.image.height / x.image.width; t.o.splice(0).forEach(f => f(t)) }); t.tx.colorSpace = SRGBColorSpace; t.tx.anisotropy = 8; TEX.set(src, t) } return t }
export function model(K, name, color, done) {
  const g = new Group(), t = surat(rasm(name)), m = new MeshBasicMaterial({ map: t.tx, transparent: true, depthWrite: false, toneMapped: false }), p = new Mesh(K.g('surat', () => { const q = new PlaneGeometry(1, 1); q.translate(0, .5, 0); return q }), m); m.userData = { role: 'photo', base: new Color(1, 1, 1) }; K.mats.push(m); p.renderOrder = 4; p.castShadow = p.receiveShadow = false; g.add(p); const W = 2.05, fit = x => { p.scale.set(W, W * x.k, 1); p.position.y = -W * x.k * .05; done && done() }; t.k ? fit(t) : t.o.push(fit); p.scale.set(W, .001, 1)
  p.onBeforeRender = (r, s, cam) => { p.visible = true; void MIR; void cam }; g.userData = { face: (cam, top) => {
    p.quaternion.copy(g.parent ? g.parent.getWorldQuaternion(p.quaternion).invert() : p.quaternion.identity()).multiply(cam.quaternion)
    /* 2D’da tepadan qaralsa: surat taxtaning o‘rtasida, ustida yotadi */
    if (top || p.userData.top) { const H = W * (t.k || 1); p.position.set(0, -.44 * H * top, 1.1 * top).applyQuaternion(p.quaternion); p.position.y -= H * .05 * (1 - top); p.userData.top = top }
  }, tick: null }; void color; return g
}
