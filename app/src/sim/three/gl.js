/* WebGL bormi va bir vaqtda nechta 3D sahna ochiq — kutubxonaning o‘zini yuklamasdan bilish uchun.
   Videokartasiz (protsessorda) chiziladigan WebGL juda sekin: bunday qurilmada 2D ko‘rinish ochiladi. Majburlab yoqish: localStorage['fq-3d'] = '1'. */
let ok = null
const sekin = g => { const e = g.getExtension('WEBGL_debug_renderer_info'); return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER))) }
export function canGL() {
  if (ok == null) try { const c = document.createElement('canvas').getContext('webgl2'); ok = !!c && (import.meta.env.DEV || get('fq-3d', '') === '1' || !sekin(c)); c && c.getExtension('WEBGL_lose_context')?.loseContext() } catch { ok = false }
  return ok
}
// brauzer ~8–16 ta kontekstdan keyin eskisini o‘zi o‘chiradi; undan oldin ekrandan uzoqdagisini bo‘shatamiz
const MAX = 4, live = []
export function claim(s) { const i = live.indexOf(s); if (i >= 0) live.splice(i, 1); live.push(s); while (live.length > MAX) { const j = live.findIndex(x => !x.onScreen() && x !== s); if (j < 0) break; live.splice(j, 1)[0].drop() } }
export function release(s) { const i = live.indexOf(s); if (i >= 0) live.splice(i, 1) }

const get = (k, d) => { try { return localStorage.getItem(k) ?? d } catch { return d } }
const put = (k, v) => { try { localStorage.setItem(k, v) } catch { /* maxfiy oyna */ } }
export const pref = { get flat() { return get('fq-2d', '') === '1' }, set flat(v) { put('fq-2d', v ? '1' : '') }, get speed() { const v = +get('fq-tezlik', 1); return [.5, .75, 1, 1.5, 2].includes(v) ? v : 1 }, set speed(v) { put('fq-tezlik', v) } }

/* Tugunlarni taxtaga joylash: har biriga (yorlig‘i bilan) joy yetsin, bir qatorda ko‘p bo‘lsa — ikki qator bo‘lib oladi. */
const BX = 2.55, BZ = 3.8
export function spread(list, W, H, o = {}) {
  const m = W < 520, A = W / H, w = m ? 7.2 : o.w || Math.max(8.6, Math.min(14.5, 8.4 * A)), d = m ? 10.4 : o.d || 8
  const N = list.map(n => ({ n, x: ((m && n.mx != null ? n.mx : n.x) / 100 - .5) * w, z: ((m && n.my != null ? n.my : n.y) / 100 - .5) * d }))
  for (const a of N) { // bir qatordagilar
    const row = N.filter(b => Math.abs(b.z - a.z) < .7).sort((p, q) => p.x - q.x)
    if (row.length >= 5 && row[0] === a && (row[row.length - 1].x - row[0].x) / (row.length - 1) < 2.1 && N.length - row.length < 2) row.forEach((b, i) => { b.z += i % 2 ? 1.95 : -1.95 })
  }
  for (let k = 0; k < 60; k++) { let hit = false
    for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
      const a = N[i], b = N[j], dx = b.x - a.x, dz = b.z - a.z, px = BX - Math.abs(dx), pz = BZ - Math.abs(dz); if (px <= .01 || pz <= .01) continue
      hit = true; if (px / BX < pz / BZ) { const s = (dx < 0 ? -1 : 1) * px / 2; a.x -= s; b.x += s } else { const s = (dz < 0 ? -1 : 1) * pz / 2; a.z -= s; b.z += s }
    }
    if (!hit) break
  }
  const X = N.map(p => p.x), Z = N.map(p => p.z), bw = Math.max(4.6, Math.max(...X) - Math.min(...X) + 3.3), bd = Math.max(4.2, Math.max(...Z) - Math.min(...Z) + 3.7)
  const az = m ? -.16 : -.34, el = m ? 1.0 : o.el || (A < 1.35 ? .8 : .72), pw = bw * Math.cos(az) + bd * Math.sin(-az), ph = (bw * Math.sin(-az) + bd * Math.cos(az)) * Math.sin(el) + 1.5 * Math.cos(el)
  return { m, az, el, N, h: Math.round(Math.max(300, Math.min(m ? 460 : o.max || 540, W * ph / pw * 1.04 + 46))) }
}
