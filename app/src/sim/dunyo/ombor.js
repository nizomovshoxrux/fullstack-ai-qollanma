/* Qurilmalar ombori: shakl va suratlar bir marta yuklanadi, keyin hamma sahnalar birga ishlatadi. Ko‘p yig‘ilsa, eskisi bo‘shatiladi. */
import { geom, Views } from '../film/model.js'
import { tex } from '../film/sahna.js'
const BASE = './qurilma/', MAX = 9
export const kichik = () => innerWidth < 720 || (navigator.deviceMemory || 8) < 4
const bitmap = async url => { const r = await fetch(url); if (!r.ok) throw new Error(url); return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none' }) }
const slice = (im, x, y, w, h, W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(im, x, y, w, h, 0, 0, W, H); return c }
/** gzip → baytlar */
async function ochish(b64) { const u = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); if (typeof DecompressionStream === 'function') return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); return (await import('three/examples/jsm/libs/fflate.module.js')).gunzipSync(u) }
/** ustun-ustun va farq ko‘rinishida yozilgan shaklni videokarta o‘qiydigan tartibga keltiradi */
function yoy({ o, nv, ni }, b) {
  const big = nv > 65535, out = new ArrayBuffer(nv * 16 + ni * (big ? 4 : 2)), P = new Uint16Array(out, 0, nv * 4), N = new Int8Array(out, nv * 8, nv * 4), C = new Uint8Array(out, nv * 12, nv * 4), I = new (big ? Uint32Array : Uint16Array)(out, nv * 16, ni)
  for (let k = 0; k < 3; k++) { let v = 0; for (let i = 0; i < nv; i++) { v = (v + b[o + i] + b[o + nv + i] * 256) & 65535; P[i * 4 + k] = v } o += nv * 2 } for (let i = 0; i < nv; i++) P[i * 4 + 3] = b[o + i]; o += nv; for (let k = 0; k < 3; k++) { for (let i = 0; i < nv; i++) N[i * 4 + k] = b[o + i]; o += nv } for (let k = 0; k < 3; k++) { let v = 0; for (let i = 0; i < nv; i++) { v = (v + b[o + i]) & 255; C[i * 4 + k] = v } o += nv } for (let i = 0; i < nv; i++) C[i * 4 + 3] = 255
  let v = 0; for (let i = 0; i < ni; i++) { const z = b[o + i] + b[o + ni + i] * 256 + b[o + ni * 2 + i] * 65536; v += z & 1 ? -(z + 1) / 2 : z / 2; I[i] = v } return out
}
const tick = () => new Promise(r => setTimeout(r, 0))
export class Ombor {
  constructor(stage) { this.stage = stage; this.M = new Map() }
  get(k) { let e = this.M.get(k); if (!e) { e = { k, n: 0 }; e.p = this.load(k, e).catch(x => { this.M.delete(k); throw x }); this.M.set(k, e) } e.last = performance.now(); return e.p }
  async load(k, e) {
    const [J, im] = await Promise.all([fetch(BASE + k + '.json').then(r => { if (!r.ok) throw new Error(k); return r.json() }), bitmap(BASE + k + '.webp')]), S = this.stage, sm = kichik(), q = sm ? .5 : 1
    const buf = await ochish(J.b64), geo = Object.fromEntries(Object.entries(J.geo).map(([n, m]) => [n, geom({ ...m, o: 0 }, yoy(m, buf))])), tile = sm ? 384 : 512
    const hero = tex(slice(im, 0, 1200, 1200, 900, 1200 * (sm ? .6 : 1), 900 * (sm ? .6 : 1)), { aniso: 8 }); hero.premultiplyAlpha = false; await tick(); const v = new Views(S, { hero: J.kam[0], cams: J.kam.slice(1), t0: J.t0, map: hero, tile })
    for (let i = 0; i < 6; i++) { v.layer(i, slice(im, i % 3 * 800, (i / 3 | 0) * 600, 800, 600, 800 * q, 600 * q), i === 5); if (i % 2) await tick() } im.close?.(); v.depth([geo.asos]); v.ready.fill(1); v.have.fill(1)
    const sh = new Image(); sh.src = 'data:image/webp;base64,' + J.soya.i; await sh.decode(); const soya = tex(sh); let v2 = null
    if (J.h) { const im2 = await bitmap(BASE + J.h.f + '.webp'); const hm = tex(slice(im2, 0, 1200, J.h.wh[0], J.h.wh[1], J.h.wh[0], J.h.wh[1])); hm.premultiplyAlpha = true; v2 = new Views(S, { hero: J.kam[0], cams: J.h.kam, t0: J.t0, map: hm, box: J.h.box, tile }); for (let i = 0; i < 6; i++) v2.layer(i, slice(im2, i % 3 * 800, (i / 3 | 0) * 600, 800, 600, 800 * q, 600 * q), i === 5); v2.depth([geo.hara]); v2.ready.fill(1); v2.have.fill(1); im2.close?.() }
    return Object.assign(e, { J, geo, v, v2, soya, s: J.sz })
  }
  use(k) { const e = this.M.get(k); if (e) e.n++ }
  free(k) { const e = this.M.get(k); if (!e) return; e.n--; const idle = [...this.M.values()].filter(x => x.n <= 0 && x.v).sort((a, b) => a.last - b.last); while (this.M.size > MAX && idle.length) { const x = idle.shift(); this.M.delete(x.k); for (const v of [x.v, x.v2]) if (v) { v.u.hmap.value.dispose(); v.dispose() } x.soya.dispose(); for (const g of Object.values(x.geo)) g.dispose() } }
}
