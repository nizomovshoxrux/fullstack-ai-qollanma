// Kichik, bog‘liqliksiz SHA-256 va HMAC (vidjetlar uchun; https bo‘lmasa ham ishlaydi)
const K = [], H0 = []
;(() => { let n = 2, c = 0; const fr = x => ((x - Math.floor(x)) * 4294967296) | 0; while (c < 64) { let p = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break } if (p) { if (c < 8) H0.push(fr(Math.sqrt(n))); K.push(fr(Math.cbrt(n))); c++ } n++ } })()
const rr = (x, n) => (x >>> n) | (x << (32 - n))
export function sha256(b) {
  const l = b.length, n = ((l + 72) >> 6) << 6, m = new Uint8Array(n); m.set(b); m[l] = 128
  const v = new DataView(m.buffer); v.setUint32(n - 4, l * 8); v.setUint32(n - 8, Math.floor(l / 536870912))
  const h = H0.slice(), w = new Int32Array(64)
  for (let o = 0; o < n; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = v.getInt32(o + i * 4)
    for (let i = 16; i < 64; i++) { const a = w[i - 15], c = w[i - 2]; w[i] = (w[i - 16] + (rr(a, 7) ^ rr(a, 18) ^ (a >>> 3)) + w[i - 7] + (rr(c, 17) ^ rr(c, 19) ^ (c >>> 10))) | 0 }
    let [a, bb, c, d, e, f, g, hh] = h
    for (let i = 0; i < 64; i++) { const t1 = (hh + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, t2 = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0; hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0 }
    ;[a, bb, c, d, e, f, g, hh].forEach((x, i) => { h[i] = (h[i] + x) | 0 })
  }
  const r = new Uint8Array(32), rv = new DataView(r.buffer); h.forEach((x, i) => rv.setInt32(i * 4, x)); return r
}
export const utf8 = s => new TextEncoder().encode(s)
export const hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('')
export function hmac(key, msg) {
  let k = utf8(key); if (k.length > 64) k = sha256(k)
  const pad = x => { const p = new Uint8Array(64).fill(x); k.forEach((v, i) => { p[i] ^= v }); return p }, cat = (a, b) => { const r = new Uint8Array(a.length + b.length); r.set(a); r.set(b, a.length); return r }
  return sha256(cat(pad(0x5c), sha256(cat(pad(0x36), utf8(msg)))))
}
