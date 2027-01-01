/* Sahnadagi belgi: qora metall asosda turgan shisha plastina, ichida yorug‘ ikona.
   Hamma buyum bitta shaklda — ma’noni shakl emas, ikona va yozuv beradi. */
import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three'
import { ICONS } from '../../lib/icons.js'
export { tint } from '../tint.js'
const TEX = new Map()
function icon(name) {
  let t = TEX.get(name); if (t) return t
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.scale(256 / 24, 256 / 24); x.strokeStyle = '#fff'; x.lineWidth = 1.75; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(ICONS[name] || ICONS.box))
  t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; TEX.set(name, t); return t
}
export function model(K, name, color) {
  const g = K.group(
    K.box(1.28, .1, .78, K.P.metal, { y: .05, r: .045 }), K.box(1.02, .03, .1, color, { y: .112, z: .12, r: .012, role: 'accent', glow: .8, shadow: false }),
    K.box(1.22, 1.16, .1, K.P.glass, { y: .76, r: .14 }), K.box(1.28, 1.22, .05, color, { y: .76, z: -.045, r: .16, role: 'accent', glow: .5 }))
  const p = new Mesh(K.g('ikona', () => new PlaneGeometry(.94, .94)), new MeshBasicMaterial({ map: icon(name), transparent: true, depthWrite: false, toneMapped: false })); p.material.color.copy(color).lerp(K.P.white, .58); p.material.userData = { role: 'accent2', base: p.material.color.clone() }; K.mats.push(p.material); p.position.set(0, .77, .062); g.add(p)
  g.userData.tick = null; return g
}
