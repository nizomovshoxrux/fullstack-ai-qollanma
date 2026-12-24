/* Savol-mashqlar: tanlash, bir nechtasini tanlash, tartiblash, qator topish, to‘ldirish.
   Bu yerda faqat hisob; ko‘rinishi — components/QuizWork.vue. */

function rng(seed) {
  let h = 2166136261
  for (const c of String(seed)) h = Math.imul(h ^ c.codePointAt(0), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    h ^= h >>> 16
    return (h >>> 0) / 4294967296
  }
}

/** Variantlar tartibi: har mashqda bir xil, lekin to‘g‘risi doim birinchi turmaydi. */
export function optOrder(q, seed) {
  const n = q.o ? q.o.length : 0, a = Array.from({ length: n }, (_, i) => i)
  if (q.fix || q.k === 'line' || n < 2) return a
  const r = rng(seed)
  for (let t = 0; t < 8; t++) {
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
    if (q.k !== 'order' || !inOrder(q, a)) break
  }
  return a
}
const inOrder = (q, a) => a.every((x, i) => !i || q.o[a[i - 1]].r <= q.o[x].r)

export const emptyAnswer = (q, seed) => (q.k === 'pick' ? null : q.k === 'fill' ? '' : q.k === 'order' ? optOrder(q, seed) : [])
export const isEmpty = (q, a) => (q.k === 'pick' ? a == null : q.k === 'fill' ? !String(a || '').trim() : q.k === 'order' ? false : !a.length)

const same = (a, b) => a.length === b.length && a.every(x => b.includes(x))
const rx = ([re, fl]) => new RegExp(re, fl)

/** { ok, empty, bad: [xato tanlangan indekslar], msg } */
export function grade(q, a) {
  if (isEmpty(q, a)) return { ok: false, empty: true, bad: [], msg: 'Javob berilmagan.' }
  if (q.k === 'pick') {
    const o = q.o[a]
    return o.ok ? { ok: true, bad: [], msg: o.w || '' } : { ok: false, bad: [a], msg: o.w || 'Bu to‘g‘ri kelmaydi. Shartni qaytadan o‘qing.' }
  }
  if (q.k === 'many') {
    const right = q.o.flatMap((o, i) => (o.ok ? [i] : []))
    const bad = a.filter(i => !q.o[i].ok), left = right.length - (a.length - bad.length)
    if (same(a, right)) return { ok: true, bad: [], msg: '' }
    return { ok: false, bad, msg: [bad.length ? (bad.length > 1 ? 'Ortiqcha tanlanganlari bor.' : 'Bittasi ortiqcha.') : '', left ? `Yana ${left} ta to‘g‘ri variant qoldi.` : ''].filter(Boolean).join(' ') }
  }
  if (q.k === 'line') {
    const right = q.o.filter(o => o.ok).map(o => o.l)
    // bir nechta izoh bo‘lsa, har biri qaysi qatorniki ekani yoziladi
    const say = os => os.filter(o => o && o.w).map((o, _, all) => (all.length > 1 ? `**${o.l}-qator.** ` : '') + o.w)
    if (same(a, right)) return { ok: true, bad: [], msg: say(q.o.filter(o => o.ok)).join('\n') }
    const bad = a.filter(l => !right.includes(l)).sort((x, y) => x - y), left = right.length - (a.length - bad.length)
    const why = say(bad.map(l => q.o.find(o => o.l === l)))
    return { ok: false, bad, msg: [...(why.length ? why : bad.length ? ['Belgilangan qatorda muammo yo‘q.'] : []), left ? `Yana ${left} ta qator topilmadi.` : ''].filter(Boolean).join('\n') }
  }
  if (q.k === 'order') {
    const want = a.map(i => q.o[i].r).sort((x, y) => x - y)
    const bad = a.flatMap((x, i) => (q.o[x].r !== want[i] ? [x] : []))
    return bad.length ? { ok: false, bad, msg: `${bad.length} ta qadam o‘z joyida emas.` } : { ok: true, bad: [], msg: '' }
  }
  const s = String(a).trim().replace(/\s+/g, ' ')
  for (const r of q.bad || []) if (rx(r).test(s)) return { ok: false, bad: [], msg: r[2] || 'Bu javob to‘g‘ri kelmaydi.' }
  for (const r of q.need || []) if (!rx(r).test(s)) return { ok: false, bad: [], msg: r[2] || 'Bir qismi yetishmayapti.' }
  if (q.any && !q.any.some(r => rx(r).test(s))) return { ok: false, bad: [], msg: q.any[0][2] || 'Hozircha to‘g‘ri kelmadi.' }
  return { ok: true, bad: [], msg: '' }
}

/** Namunaviy javob — tekshiruv skripti va “javobni ko‘rish” uchun. */
export function correct(q) {
  if (q.k === 'pick') return q.o.findIndex(o => o.ok)
  if (q.k === 'many') return q.o.flatMap((o, i) => (o.ok ? [i] : []))
  if (q.k === 'line') return q.o.filter(o => o.ok).map(o => o.l)
  if (q.k === 'order') return q.o.map((_, i) => i).sort((x, y) => q.o[x].r - q.o[y].r || x - y)
  return q.a
}
