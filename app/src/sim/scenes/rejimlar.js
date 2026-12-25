// Claude Code ruxsat rejimlari: qaysi amal so‘ramay o‘tadi
import { isNarrow } from '../ekran.js'
const M = ['default', 'acceptEdits', 'plan', 'auto', 'dontAsk', 'bypass'], A = ['fayl o‘qish', 'tahrirlash', 'npm test', 'curl … | sh', 'deny’dagi amal']
// 2 — o‘tadi, 1 — so‘raydi, 0 — rad, 3 — klassifikator
const T = [[2, 1, 1, 1, 0], [2, 2, 1, 1, 0], [2, 0, 3, 0, 0], [2, 2, 3, 3, 0], [2, 0, 0, 0, 0], [2, 2, 2, 2, 0]]
const C = { 2: ['green', 1.1, 'o‘tadi', 'ok'], 1: ['amber', .62, 'so‘raydi', 'sm'], 0: ['coral', .2, 'rad', 'bad'], 3: ['violet', .85, 'tekshiradi', 'sm'] }
export default {
  kind: 'blocks', title: 'Agent so‘ramasdan nima qila oladi', start: 3, cam: { h: 460, az: -.18, el: .98, floor: .7, pad: { x: 34, t: 24, b: 14 }, tor: { h: 540, az: -.05, el: 1.12, pad: { x: 16, t: 30, b: 12 } } },
  intro: '**Rejim** — agent sizdan **so‘ramasdan** nimalar qila olishi. Chapdan o‘ngga ish tezlashadi, nazorat kamayadi. Baland yashil — o‘zi qiladi, sariq — sizdan so‘raydi, past qizil — taqiqlangan.',
  watch: ['Qaysi qator hamma rejimda bir xil?', '`plan` rejimida fayl o‘zgaradimi?'],
  steps: [
    { t: 'default (Manual)', d: '`default` — faqat o‘qish erkin, qolganini har safar so‘raydi. Notanish loyihada yoki har qadamni ko‘rmoqchi bo‘lsangiz.' },
    { t: 'acceptEdits', d: '`acceptEdits` — fayllarni o‘zi o‘zgartiradi, buyruq ishlatishdan oldin so‘raydi. O‘zgarishlarni oxirida birdan ko‘rasiz.' },
    { t: 'plan', d: '`plan` — o‘qiydi, qidiradi va reja yozadi, lekin **hech narsani o‘zgartirmaydi**. Katta ishdan oldin eng arzon himoya.' },
    { t: 'auto', d: '`auto` — hammasini o‘zi qiladi, lekin fonda alohida **tekshiruvchi** har amalga qaraydi va xavflisini to‘xtatadi. Hozir odatiy rejim shu.' },
    { t: 'dontAsk', d: '`dontAsk` — so‘raydigan odam yo‘q joy uchun (CI, skript). Oldindan ruxsat berilmagan hamma narsa **rad** etiladi, kutib qolmaydi.' },
    { t: 'bypassPermissions', d: '`bypassPermissions` — hammasini tekshiruvsiz qiladi. Faqat buzilsa achinmaydigan **konteyner** ichida, o‘z kompyuteringizda emas.', ask: { q: 'Oxirgi qatordagi amal `deny` ro‘yxatida. Nega u hamma rejimda qizil?', o: ['Xato', '`deny` rejimdan **ustun**: u `bypass` da ham ishlaydi', 'Rejim uni hali o‘qimagan'], a: 1, w: 'Shuning uchun `.env` ni o‘qish va `git push --force` kabi taqiqlarni rejimga emas, `deny` ga yozing.' } },
  ],
  end: { t: 'Shift+Tab — uzatmalar qutisidek', d: 'Rejimlar `Shift+Tab` bilan almashadi. O‘rganishda — `plan`, odatdagi ishda — `auto` yoki `acceptEdits`, CI’da — `dontAsk`.' },
  draw(i) {
    const o = [], q = Math.max(0, i), tor = isNarrow(), dz = tor ? 2.05 : 1.15, X = k => (k - (tor ? 2.5 : 1.9)) * 1.42 // telefonda qator nomi katakchalar ustida
    M.forEach((m, k) => o.push({ id: 'm' + k, p: [X(k), 0, -2 * dz - (tor ? 1.9 : 1.15) - (k % 2) * .75], z: [1.26, .12, .6], c: k === q ? 'blue' : 'body', g: k === q ? .3 : 0, l: m, lc: k === q ? 'on mono' : 'mono sm', la: 1, stay: true }))
    A.forEach((a, r) => { const z = (r - 2) * dz; o.push(tor ? { id: 'a' + r, p: [-2.7, 0, z - 1.1], z: .02, c: 'body', l: a, lc: 'sm', la: .5, stay: true } : { id: 'a' + r, p: [-4.6, 0, z], z: [2.0, .12, .8], c: 'body', l: a, lc: 'sm', la: 1 }); M.forEach((_, k) => { const [c, H, l, lc] = C[T[k][r]], h = H * (tor ? .55 : .7), on = k === q; o.push({ id: `${r}-${k}`, p: [X(k), 0, z], z: [1.1, on ? h : h * .4 + .06, .86], c: on ? c : 'body2', g: on ? .15 : 0, l: on ? l : null, lc, k: 3, stay: true, la: .5, ly: h / 2 }) }) })
    return o
  },
}
