/* 3D qurilmalar uchun asboblar qutisi: mavzu ranglari, materiallar, oddiy shakllar.
   Rasm yoki model fayli yo‘q — hamma narsa shu yerda oddiy shakllardan yig‘iladi. */
import {
  BoxGeometry, BufferGeometry, CanvasTexture, Color, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Group, IcosahedronGeometry,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const NAMES = { blue: '--blue', teal: '--teal', amber: '--amber', coral: '--coral', violet: '--v4', green: '--v2', cyan: '--v5', gray: '--muted' }
// yorug‘ mavzuda matn ranglari to‘q (o‘qilishi uchun); buyumlar uchun o‘sha ranglarning yorqinrog‘i
const VIVID = { blue: '#2563eb', teal: '#10a99a', amber: '#f29d0c', coral: '#ee5a2a', violet: '#7a3ff0', green: '#1fae57', cyan: '#0f9fd6', gray: '#8a9ab3' }

function parse(s) {
  const m = s.match(/color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)/)
  if (m) return new Color().setRGB(+m[1], +m[2], +m[3], SRGBColorSpace)
  const n = (s.match(/[\d.]+/g) || [128, 128, 128]).map(Number)
  return new Color().setRGB(n[0] / 255, n[1] / 255, n[2] / 255, SRGBColorSpace)
}
/** Sahifadagi CSS o‘zgaruvchilaridan ranglar (yorug‘ va qorong‘i mavzu uchun bir xil nomlar). */
/** CSS rangini (masalan, `var(--v3)`) joriy mavzuda three.js rangiga aylantiradi. */
export function cssColor(el, expr) { const p = document.createElement('i'); p.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;color:' + expr; el.appendChild(p); const c = parse(getComputedStyle(p).color); p.remove(); return c }
export function palette(el) {
  const p = document.createElement('i'); p.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none'; el.appendChild(p)
  const get = v => { p.style.color = `var(${v})`; return parse(getComputedStyle(p).color) }
  const bg = get('--bg'), dark = bg.getHSL({}).l < .4, P = { dark, bg, panel: get('--panel'), panel2: get('--panel2'), line: get('--line'), ink: get('--ink') }
  for (const [k, v] of Object.entries(NAMES)) P[k] = dark ? get(v) : new Color(VIVID[k])
  p.remove()
  P.body = dark ? new Color('#33466b') : new Color('#ffffff')
  P.body2 = dark ? new Color('#24344f') : new Color('#c9d6ea')
  P.night = dark ? new Color('#0b1322') : new Color('#1c2a44')
  P.pad = dark ? new Color('#24344f') : new Color('#e6eefa')
  P.board = dark ? new Color('#17233a') : new Color('#ffffff')
  P.gray = P.gray
  P.fog = dark ? new Color('#141f35') : new Color('#dde6f3')
  return P
}

export class Kit {
  constructor(pal, geo) { this.P = pal; this.geo = geo || new Map(); this.mats = [] }
  /** Bitta tugun uchun alohida materiallar: xira qilish va belgilash boshqalariga ta’sir qilmasin. */
  fork() { return new Kit(this.P, this.geo) }
  g(key, make) { let g = this.geo.get(key); if (!g) { g = make(); this.geo.set(key, g) } return g }
  mat(color, o = {}) {
    const { role = 'body', glow = 0, basic = false, ...rest } = o, c = color.isColor ? color : new Color(color)
    const f = this.mats.find(m => m.userData.role === role && m.userData.base.equals(c) && m.userData.glow === glow && m.userData.basic === basic && !Object.keys(rest).length && !m.userData.own)
    if (f) return f
    const m = basic ? new MeshBasicMaterial({ color: c, ...rest }) : new MeshStandardMaterial({ color: c, roughness: .46, metalness: .06, ...rest })
    if (glow && !basic) { m.emissive = c.clone(); m.emissiveIntensity = glow }
    m.userData = { role, base: c.clone(), glow, basic, own: Object.keys(rest).length > 0 }
    this.mats.push(m); return m
  }
  mesh(geo, color, o = {}) { const { shadow = true, ...r } = o, m = new Mesh(geo, this.mat(color, r)); m.castShadow = shadow; m.receiveShadow = shadow; return m }
  /** Hamma yordamchilar joyini ham oladi: box(w,h,d,rang,{x,y,z,…}) */
  put(m, o) { m.position.set(o.x || 0, o.y || 0, o.z || 0); if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; return m }
  split(o) { const { x, y, z, rx, ry, rz, r, ...m } = o; return [{ x, y, z, rx, ry, rz }, m, r] }
  box(w, h, d, color, o = {}) { const [p, m, r = Math.min(w, h, d) * .28] = this.split(o), k = Math.min(r, Math.min(w, h, d) / 2 - .002); return this.put(this.mesh(k > .012 ? this.g(`b${w}|${h}|${d}|${k}`, () => new RoundedBoxGeometry(w, h, d, 3, k)) : this.g(`q${w}|${h}|${d}`, () => new BoxGeometry(w, h, d)), color, m), p) }
  cyl(r, h, color, o = {}) { const [p, m, r2 = r] = this.split(o); return this.put(this.mesh(this.g(`c${r}|${r2}|${h}`, () => new CylinderGeometry(r, r2, h, 36)), color, m), p) }
  cone(r, h, color, o = {}) { const [p, m] = this.split(o); return this.put(this.mesh(this.g(`k${r}|${h}`, () => new ConeGeometry(r, h, 28)), color, m), p) }
  ball(r, color, o = {}) { const [p, m] = this.split(o); return this.put(this.mesh(this.g(`s${r}`, () => new SphereGeometry(r, 28, 20)), color, m), p) }
  gem(r, color, o = {}) { const [p, m] = this.split(o); return this.put(this.mesh(this.g(`i${r}`, () => new IcosahedronGeometry(r, 1)), color, m), p) }
  ring(r, t, color, o = {}) { const { arc = Math.PI * 2, ...q } = o, [p, m] = this.split(q); return this.put(this.mesh(this.g(`t${r}|${t}|${arc}`, () => new TorusGeometry(r, t, 12, 44, arc)), color, m), p) }
  /** Yassi shaklni qalinlashtirish: nuqtalar ro‘yxati yoki Shape. */
  ext(key, make, d, color, o = {}) { const [p, m, r = .025] = this.split(o); return this.put(this.mesh(this.g(`e${key}|${d}`, () => { const s = make(new Shape()), g = new ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 3, curveSegments: 20 }); g.translate(0, 0, -d / 2); return g }), color, m), p) }
  /** Yozuvli yuzacha: harflar kanvasda chiziladi. */
  sign(text, w, h, o = {}) {
    const { fg = '#ffffff', bg = null, font = 700, size = .62, ...q } = o, [p, m] = this.split(q)
    const c = document.createElement('canvas'), S = 96; c.width = Math.round(S * w / h * 2); c.height = S * 2; const x = c.getContext('2d')
    if (bg) { x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height) }
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${font} ${Math.round(c.height * size)}px "JetBrains Mono", ui-monospace, monospace`; x.fillText(text, c.width / 2, c.height * .53)
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4
    const e = new Mesh(this.g(`p${w}|${h}`, () => new PlaneGeometry(w, h)), new MeshBasicMaterial({ map: t, transparent: true, ...m })); e.material.userData = { role: 'sign', tex: t }; this.mats.push(e.material)
    return this.put(e, p)
  }
  group(...kids) { const g = new Group(); for (const k of kids.flat(Infinity)) if (k) g.add(k); return g }
  dropMats() { for (const m of this.mats) { m.userData.tex && m.userData.tex.dispose(); m.dispose() } this.mats = [] }
  dispose() { this.dropMats(); for (const g of this.geo.values()) if (g instanceof BufferGeometry) g.dispose(); this.geo.clear() }
}
