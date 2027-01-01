/* Qurilma ekrani: kanvasda chiziladigan haqiqiy interfeys (sahifa, terminal, forma, kod). Faqat o‘zgarganda qayta chiziladi. */
import { CanvasTexture, MeshBasicMaterial, SRGBColorSpace } from 'three'
const SANS = '"Inter", system-ui, sans-serif', MONO = '"JetBrains Mono", ui-monospace, monospace'
const rr = (x, a, b, w, h, r, f) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fillStyle = f; x.fill() }
const e3 = t => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3)
const cut = (x, s, w) => { s = String(s); if (x.measureText(s).width <= w) return s; while (s.length > 1 && x.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…' }
const mix = (c, k) => `color-mix(in srgb, ${c} ${k}%, #0b1222)`
export class Screen {
  constructor(w, h, view, c) { this.c = document.createElement('canvas'); this.c.width = w; this.c.height = h; this.x = this.c.getContext('2d'); this.w = w; this.h = h; this.view = view; this.col = c; this.s = { rows: null, last: '', title: '', sub: '', mark: '', wait: 0 }; this.p = 1; this.tx = new CanvasTexture(this.c); this.tx.colorSpace = SRGBColorSpace; this.tx.anisotropy = 8; this.m = new MeshBasicMaterial({ map: this.tx, toneMapped: false }); this.m.color.setScalar(1.45); this.draw() }
  set(o) { let d = false; for (const k in o) if (this.s[k] !== o[k]) { this.s[k] = o[k]; d = true } if (d) { this.dirty = true } }
  hit() { this.p = 0; this.dirty = true }
  tick(dt, t) { if (this.p < 1) { this.p = Math.min(1, this.p + dt / 1.1); this.dirty = true } const cur = (t * 1.6 | 0) % 2; if (this.view === 'term' && cur !== this.cur) { this.cur = cur; this.dirty = true } if (this.s.wait && (t * 20 | 0) !== this.wt) { this.wt = t * 20 | 0; this.t = t; this.dirty = true } if (this.dirty) { this.dirty = false; this.draw() } }
  draw() {
    const { x, w, h, s, col } = this, g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#101b33'); g.addColorStop(1, '#0a1122'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.textBaseline = 'middle'
    const U = w / 768, top = this.view === 'term' ? 46 * U : 58 * U
    if (this.view !== 'phone') { x.fillStyle = '#1a2746'; x.fillRect(0, 0, w, top);['#ff6b5c', '#ffc25c', '#57df8e'].forEach((c, i) => { x.beginPath(); x.arc((26 + i * 24) * U, top / 2, 7 * U, 0, 7); x.fillStyle = c; x.fill() }) } else { x.fillStyle = '#c8d6ee'; x.font = `600 ${26 * U * 1.5}px ${SANS}`; x.fillText('14:02', 40 * U, 50 * U); rr(x, w / 2 - 70 * U, 24 * U, 140 * U, 44 * U, 22 * U, '#04070d') }
    if (this.view === 'web' || this.view === 'code') { rr(x, 112 * U, 13 * U, w - 140 * U, 32 * U, 9 * U, '#0c1528'); x.fillStyle = '#b4c6e6'; x.font = `500 ${20 * U}px ${MONO}`; x.fillText(cut(x, s.sub || s.title || 'app.uz', w - 190 * U), 128 * U, top / 2 + 1) }
    else if (this.view === 'term') { x.fillStyle = '#93a8cc'; x.font = `600 ${20 * U}px ${SANS}`; x.textAlign = 'center'; x.fillText(cut(x, s.title || 'terminal', w - 260 * U), w / 2, top / 2); x.textAlign = 'left' }
    const y0 = this.view === 'phone' ? 110 * U : top
    if (s.rows) this.rows(y0, U); else if (this.view === 'term') this.term(y0, U); else if (this.view === 'code') this.code(y0, U); else if (this.view === 'user') this.user(y0, U); else this.web(y0, U)
    if (s.wait) { const k = (this.t || 0) % 1.6 / 1.6; x.fillStyle = col; x.fillRect(w * (k * 1.4 - .4), y0, w * .4, 5 * U) }
    if (s.mark === 'bad' || s.mark === 'ok') { const ok = s.mark === 'ok'; x.strokeStyle = ok ? '#57df8e' : '#ff5c45'; x.lineWidth = 14 * U; x.strokeRect(0, 0, w, h); if (!s.rows) { x.globalAlpha = .5; x.fillStyle = ok ? '#0c3a24' : '#4a1210'; x.fillRect(0, y0, w, h); x.globalAlpha = 1; x.strokeStyle = ok ? '#8dffbf' : '#ff9c8a'; x.lineWidth = 15 * U; x.lineCap = x.lineJoin = 'round'; const cx = w / 2, cy = (h + y0) / 2, q = 48 * U; x.beginPath(); if (ok) { x.moveTo(cx - q, cy); x.lineTo(cx - q * .3, cy + q * .7); x.lineTo(cx + q, cy - q * .7) } else { x.moveTo(cx - q * .8, cy - q * .8); x.lineTo(cx + q * .8, cy + q * .8); x.moveTo(cx + q * .8, cy - q * .8); x.lineTo(cx - q * .8, cy + q * .8) } x.stroke() } }
    this.tx.needsUpdate = true
  }
  web(y, U) {
    const { x, w, h, col } = this, L = 34 * U, bars = [[L, y + 30 * U, w * .46, h - y - 64 * U, 14], [w * .55, y + 30 * U, w * .38, 30 * U, 8], [w * .55, y + 78 * U, w * .33, 16 * U, 6], [w * .55, y + 108 * U, w * .37, 16 * U, 6], [w * .55, y + 138 * U, w * .25, 16 * U, 6], [w * .55, h - 92 * U, w * .2, 50 * U, 12]]
    bars.forEach((b, i) => { const k = e3((this.p * 1.9 - i * .15)); if (k <= 0) return; x.globalAlpha = k; const q = x.createLinearGradient(b[0], b[1], b[0] + b[2], b[1] + b[3]); if (i === 0) { q.addColorStop(0, mix(col, 62)); q.addColorStop(1, mix(col, 20)) } else if (i === 5) { q.addColorStop(0, col); q.addColorStop(1, col) } else { q.addColorStop(0, '#43598a'); q.addColorStop(1, '#2b3c62') } rr(x, b[0], b[1], b[2] * k, b[3], b[4] * U, q) }); x.globalAlpha = 1
  }
  code(y, U) { const { x, w, col } = this, C = ['#7aa7ff', '#57df8e', '#ffc05c', '#c8d6ee', '#ab90ff'], P = [[0, 90, 3], [0, 150, 1, 120, 3], [1, 120, 0, 190, 1], [1, 210, 3, 90, 2], [2, 160, 4, 120, 3], [1, 70, 0], [0, 40, 3]]; P.forEach((l, i) => { const yy = y + (38 + i * 47) * U; x.fillStyle = '#4d6290'; x.font = `500 ${20 * U}px ${MONO}`; x.fillText(i + 1, 24 * U, yy); let px = (64 + l[0] * 42) * U; for (let k = 1; k < l.length; k += 2) { const q = e3(this.p * 2 - i * .14); rr(x, px, yy - 8 * U, l[k] * 1.25 * U * q, 16 * U, 6 * U, C[l[k + 1]]); px += (l[k] * 1.25 + 16) * U } }); void w; void col }
  term(y, U) {
    const { x, w, h, s, col } = this, f = 27 * U; x.font = `500 ${f}px ${MONO}`; const A = [['$ ', s.sub || s.title || 'sh'], ...(s.log || []).map(l => ['› ', l])].slice(-6), n = A.length
    A.forEach((l, i) => { const yy = y + (42 + i * 48) * U; x.fillStyle = col; x.fillText(l[0], 30 * U, yy); const last = i === n - 1 && n > 1, t = last ? l[1].slice(0, Math.ceil(l[1].length * Math.min(1, this.p * 1.5))) : l[1]; x.fillStyle = i ? '#eaf1ff' : '#8ba0c6'; const q = cut(x, t, w - 110 * U); x.fillText(q, 66 * U, yy); if (i === n - 1 && this.cur) { x.fillStyle = col; x.fillRect(72 * U + x.measureText(q).width, yy - 15 * U, 15 * U, 30 * U) } }); void h
  }
  user(y, U) {
    const { x, w, h, s, col } = this, cy = y + (h - y) * .5, r = 84 * U, cx = 150 * U; const g = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, '#f2f7ff'); g.addColorStop(1, col); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = g; x.fill(); x.save(); x.clip(); x.fillStyle = '#10203f'; x.beginPath(); x.arc(cx, cy - r * .2, r * .36, 0, 7); x.fill(); x.beginPath(); x.ellipse(cx, cy + r * .78, r * .66, r * .56, 0, 0, 7); x.fill(); x.restore()
    x.fillStyle = '#f4f8ff'; x.font = `700 ${40 * U}px ${SANS}`; x.fillText(cut(x, s.title || '', w - 320 * U), 276 * U, cy - 44 * U); x.fillStyle = '#93a8cc'; x.font = `500 ${26 * U}px ${SANS}`; x.fillText(cut(x, s.sub || '', w - 320 * U), 276 * U, cy + 4 * U);[w * .46, w * .32].forEach((b, i) => rr(x, 276 * U, cy + (40 + i * 34) * U, b * e3(this.p * 1.6 - i * .2), 17 * U, 7 * U, i ? '#2f4270' : mix(col, 60)))
  }
  /** Ssenariy bergan ekran: [tur, matn] yoki [tur, yorliq, qiymat]. */
  rows(y, U) {
    const { x, w, h, s, col } = this, R = s.rows, ph = this.view === 'phone', G = Math.min((h - y - 26 * U) / R.length, (ph ? 116 : 66) * U), fs = Math.min(G * .47, (ph ? 46 : 31) * U), L = 30 * U
    R.forEach((r, i) => {
      const k = e3(this.p * 2.1 - i * .17), yy = y + 14 * U + i * G, H = G - 9 * U, [t, a, b] = r; if (k <= 0) return; x.globalAlpha = k; const X = L + (1 - k) * 26 * U, W = w - L * 2, C = { ok: ['#12462c', '#9cf7c0'], bad: ['#58201b', '#ffb9ab'], warn: ['#4d3915', '#ffdb9a'], btn: [col, '#071022'], in: ['#0d1730', '#eef4ff'], code: ['#091021', '#b9cff8'], msg: ['#1e2f57', '#eaf1ff'] }[t]
      if (C) { rr(x, X, yy, W, H, 11 * U, C[0]); if (t === 'in') { x.strokeStyle = '#3b5185'; x.lineWidth = 2.5 * U; x.stroke() } } x.fillStyle = C ? C[1] : t === 'b' ? '#ffffff' : t === 'mut' ? '#8499bd' : '#d3dff5'; x.font = `${t === 'b' || t === 'btn' ? 700 : 500} ${fs}px ${t === 'code' ? MONO : SANS}`
      if (t === 'btn') { x.textAlign = 'center'; x.fillText(cut(x, a, W - 30 * U), X + W / 2, yy + H / 2 + 1); x.textAlign = 'left' } else if (b != null) { x.fillStyle = '#8ea3c8'; x.fillText(a, X + 16 * U, yy + H / 2 + 1); const q = x.measureText(a + '  ').width; x.fillStyle = C ? C[1] : '#eef4ff'; x.fillText(cut(x, b, W - q - 34 * U), X + 18 * U + q, yy + H / 2 + 1) } else x.fillText(cut(x, a, W - 30 * U), X + (C ? 16 : 2) * U, yy + H / 2 + 1)
    }); x.globalAlpha = 1
  }
  dispose() { this.tx.dispose(); this.m.dispose() }
}
