/* Rang hisoblari: OKLCH → sRGB, WCAG yorqinligi va kontrasti, palitra pog‘onalari */
const lin = v => (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055), un = v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
function raw(L, C, H) {
  const a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]
}
const inside = q => q.every(v => v >= -.0005 && v <= 1.0005)
/** OKLCH → #hex. Ekran ko‘rsata olmaydigan to‘yinganlik sig‘guncha kamaytiriladi (yorqinlik saqlanadi). */
export function oklch(L, C, H) {
  let q = raw(L, C, H); if (!inside(q)) { let lo = 0, hi = C; for (let i = 0; i < 18; i++) { const c = (lo + hi) / 2; inside(raw(L, c, H)) ? (lo = c) : (hi = c) } q = raw(L, lo, H) }
  return '#' + q.map(v => Math.round(Math.max(0, Math.min(1, lin(Math.max(0, v)))) * 255).toString(16).padStart(2, '0')).join('')
}
export const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
/** WCAG nisbiy yorqinlik va kontrast (1–21) */
export const lum = h => { const [r, g, b] = rgb(h).map(un); return .2126 * r + .7152 * g + .0722 * b }
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) }
export const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
const LS = [.975, .94, .885, .81, .71, .62, .53, .46, .39, .32, .24], CS = [.1, .22, .42, .68, .92, 1, 1, .92, .78, .62, .44]
/** Bitta tus va to‘yinganlikdan 11 pog‘onali palitra: { 50: '#…', … 950: '#…' } */
export const ramp = (h, c) => Object.fromEntries(STEPS.map((s, i) => [s, oklch(LS[i], c * CS[i], h)]))
