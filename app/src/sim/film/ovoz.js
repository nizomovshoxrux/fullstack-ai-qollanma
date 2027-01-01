/* Ovoz: hammasi brauzerning o‘zida hosil qilinadi, fayl yuklanmaydi. Foydalanuvchi yoqmaguncha jim. */
import { clamp, hash } from './sahna.js'
export class Sound {
  constructor() { this.on = false }
  toggle() { this.on = !this.on; if (this.on && !this.c) this.boot(); this.c?.resume(); this.m.gain.setTargetAtTime(this.on ? .5 : 0, this.c.currentTime, .05); return this.on }
  boot() {
    const c = this.c = new (window.AudioContext || window.webkitAudioContext)(), b = this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const k = c.createDynamicsCompressor(); this.m = c.createGain(); this.m.gain.value = 0; this.m.connect(k).connect(c.destination)
    /* doimiy fon: server ventilyatori va disk motori */
    this.fan = this.loop('bandpass', 420, .6); this.air = this.loop('lowpass', 190, .7); const o = this.mo = c.createOscillator(), f = c.createBiquadFilter(), g = this.mg = c.createGain(); o.type = 'sawtooth'; o.frequency.value = 40; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0; o.connect(f).connect(g).connect(this.m); o.start()
  }
  loop(type, fr, q) { const c = this.c, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; s.loop = true; f.type = type; f.frequency.value = fr; f.Q.value = q; g.gain.value = 0; s.connect(f).connect(g).connect(this.m); s.start(); return g }
  /** near — server yaqinligi, v — disk tezligi, d — disk yaqinligi */
  bed(near, v, d) { if (!this.on) return; const t = this.c.currentTime; this.fan.gain.setTargetAtTime(.018 + near * .05, t, .2); this.air.gain.setTargetAtTime(.05 + near * .09, t, .2); this.mo.frequency.setTargetAtTime(38 + Math.abs(v) * 4.2, t, .12); this.mg.gain.setTargetAtTime(clamp(Math.abs(v) / 30) * d * .035, t, .12) }
  tone(f, d = .12, g = .2, type = 'sine', f2 = f, at = 0) { if (!this.on) return; const c = this.c, t = c.currentTime + at, o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .006); a.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(a).connect(this.m); o.start(t); o.stop(t + d + .02) }
  noise(f, d = .03, g = .3, f2 = f, q = 1.2, type = 'bandpass') { if (!this.on) return; const c = this.c, t = c.currentTime, s = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); s.buffer = this.nb; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + d); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + Math.min(.004 + d * .25, d * .5)); a.gain.exponentialRampToValueAtTime(.0004, t + d); s.connect(b).connect(a).connect(this.m); s.start(t, Math.random()); s.stop(t + d + .02) }
  key(i) { const h = hash(i * 3.7); this.noise(2100 + h * 900, .028, .5, 1500, 1.6); this.noise(320 + h * 60, .05, .35, 180, 2) }
  click() { this.noise(3400, .014, .5, 2600, 2); setTimeout(() => this.noise(2600, .012, .3, 2000, 2), 70) }
  whoosh(d = .8, g = .16, up = 1) { this.noise(up > 0 ? 380 : 1500, d, g, up > 0 ? 1500 : 380, .9) }
  land(p = 1) { this.tone(520 * p, .16, .16, 'sine', 260 * p); this.noise(900, .07, .16, 300, 1) }
  tick(p = 1) { this.tone(740 * p, .09, .13, 'triangle'); this.tone(1110 * p, .16, .12, 'triangle', 1110 * p, .07) }
  bad() { this.tone(196, .26, .16, 'square', 150); this.tone(147, .34, .14, 'square', 110, .14) }
  blip(i) { this.tone(900 + hash(i) * 1500, .03, .035, 'square') }
  seek() { this.noise(1250, .05, .4, 420, 3); this.tone(150, .05, .22, 'triangle', 90) }
  done() { [523, 659, 784].forEach((f, i) => this.tone(f, .5, .09, 'sine', f, i * .07)) }
}
/** vaqt chizig‘idagi tovushlar */
export function cues(mode, TK, RD) {
  const q = [[.95, s => s.click()], [1.04, s => s.whoosh(.25, .07)], ...TK.map((t, i) => [t, s => s.key(i)]), [3.48, s => s.click()], [3.66, s => s.whoosh(.9, .13)]]; for (let i = 0; i < 3; i++) q.push([RD(i) - .35, s => s.whoosh(1.5, .12)], [RD(i) + 1.58, s => s.land(1 + i * .12)]); q.push([9.05, s => s.whoosh(.7, .10)]); for (let i = 0; i < 16; i++) q.push([9.6 + i * .17, s => s.blip(i + 3)])
  if (mode === 'bad') q.push([10.15, s => s.tick()], [11.72, s => s.bad()], [12.2, s => s.whoosh(.7, .1, -1)], [13.4, s => s.whoosh(1.5, .13)], [15.5, s => s.bad()])
  else { q.push([10.15, s => s.tick()], [11.75, s => s.tick(1.12)], [12.5, s => s.tick(1.26)], [12.8, s => s.whoosh(.7, .1, -1)], [13.05, s => s.whoosh(.4, .08)], [14.1, s => s.whoosh(1.5, .13)], [15.34, s => s.seek()], [15.74, s => s.seek()], [16.12, s => s.seek()], [18.6, s => s.tick(1.12)], [18.9, s => s.seek()], [19.5, s => s.whoosh(1.3, .12)], [20.65, s => s.land(1.1)], [21.45, s => s.whoosh(1.4, .12)], [22.75, s => s.whoosh(1.1, .10, -1)], [23.95, s => s.land(1.3)], [24.35, s => s.done()]); for (let i = 0; i < 24; i++) q.push([16.6 + i * .077, s => s.noise(2600 + hash(i) * 2400, .02, .10, 1800, 4)]) }
  return q.sort((a, b) => a[0] - b[0])
}
