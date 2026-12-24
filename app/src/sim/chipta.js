/* Chipta sotish: bir xil xaridorlar to‘rt usulda. Hisob shu yerda, ko‘rinishi — widgets/Chipta.vue.
   Vaqt — soniyada, 0 = savdo ochilgan payt. */
export const SEATS = 96, COLS = 12, END = 1800

function rng(seed) {
  let h = seed >>> 0
  return () => { h = (h + 0x6d2b79f5) >>> 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
// yaxshi joylar — oldingi qatorlar va o‘rta: hamma o‘shalarga talashadi
const RANK = Array.from({ length: SEATS }, (_, i) => i).sort((a, b) => score(a) - score(b))
function score(i) { const r = Math.floor(i / COLS), c = i % COLS; return r * 1.15 + Math.abs(c - 5.5) * .9 }

/** Xaridorlar: qachon keladi, qancha tanlaydi, to‘lovga qancha ketadi, tashlab ketadimi. */
export function crowd(n, seed = 7) {
  const r = rng(seed)
  return Array.from({ length: n }, (_, i) => ({
    i: i + 1,
    at: Math.round(-Math.log(1 - r() * .995) * 95),   // ko‘pi birinchi ikki daqiqada
    look: 6 + Math.round(r() * 22),                   // sxemaga qarab o‘ylaydi
    pay: r() < .1 ? 620 + Math.round(r() * 260) : 70 + Math.round(r() * 330), // 10 % — sekin bank
    quit: r() < .16,
    taste: r(),
  })).sort((a, b) => a.at - b.at || a.i - b.i)
}

/** Usullar: naive — tekshirib, keyin shartsiz yozadi; late — faqat to‘lovda; hold — muddatsiz band; ttl — muddatli band. */
export function simulate(mode, n, hold = 600, seed = 7) {
  const st = Array.from({ length: SEATS }, () => ({ s: 'free', by: 0, until: 0 }))
  const ev = [], q = []
  const push = (t, f) => { q.push({ t, f, n: q.length }) }
  const log = (t, seat, who, k) => ev.push({ t, seat, who, k })
  const free = (x, t) => x.s === 'free' || (x.s === 'held' && mode === 'ttl' && x.until <= t)
  const pay = (b, seat, t) => {
    const x = st[seat]
    if (b.quit) { log(t, seat, b.i, 'quit'); return }
    if (mode === 'naive') { log(t, seat, b.i, x.s === 'sold' ? 'dup' : 'sold'); x.s = 'sold'; x.by = b.i; return }
    if (mode === 'late') { if (x.s === 'sold') return log(t, seat, b.i, 'refund'); x.s = 'sold'; x.by = b.i; return log(t, seat, b.i, 'sold') }
    // band qilingan: o‘ziniki bo‘lsa yoki muddati o‘tib, hali bo‘sh tursa — sotiladi
    if ((x.s === 'held' && x.by === b.i) || (mode === 'ttl' && free(x, t))) { x.s = 'sold'; x.by = b.i; return log(t, seat, b.i, 'sold') }
    log(t, seat, b.i, 'refund')
  }
  const pick = (b, t, tries) => {
    // sxema `look` soniya oldin yuklangan: odam eskirgan rasmga qarab tanlaydi
    const seen = b.map
    const list = RANK.filter(i => seen[i])
    if (!list.length) { if (tries < 40 && t + 45 < END) { push(t + 45, tt => look(b, tt, tries + 1)) } else log(t, -1, b.i, 'none'); return }
    const seat = list[Math.min(list.length - 1, Math.floor(b.taste * Math.min(14, list.length)))], x = st[seat]
    if (mode === 'naive' || mode === 'late') { log(t, seat, b.i, 'pick'); push(t + b.pay, tt => pay(b, seat, tt)); return }
    if (!free(x, t)) { log(t, seat, b.i, 'taken'); push(t + 2, tt => look(b, tt, tries + 1)); return }
    if (x.s === 'held') log(t, seat, x.by, 'expire')
    x.s = 'held'; x.by = b.i; x.until = t + hold
    log(t, seat, b.i, 'hold'); push(t + b.pay, tt => pay(b, seat, tt))
  }
  const look = (b, t, tries) => { b.map = st.map(x => free(x, t)); push(t + (tries ? 3 : b.look), tt => pick(b, tt, tries)) }
  for (const c of crowd(n, seed)) { const b = { ...c }; push(b.at, t => look(b, t, 0)) }
  while (q.length) {
    let k = 0; for (let i = 1; i < q.length; i++) if (q[i].t < q[k].t || (q[i].t === q[k].t && q[i].n < q[k].n)) k = i
    const e = q.splice(k, 1)[0]
    if (e.t > END) continue
    e.f(e.t)
  }
  return ev
}

/** `t` soniyadagi zal: har o‘rin holati va hisoblar. */
export function hall(ev, t, mode, hold = 600) {
  const seats = Array.from({ length: SEATS }, () => ({ s: 'free', n: 0, busy: 0, until: 0, by: 0, gone: false }))
  const m = { sold: 0, dup: 0, refund: 0, taken: 0, quit: 0 }
  for (const e of ev) {
    if (e.t > t) break
    if (e.seat < 0) continue
    const x = seats[e.seat]
    if (e.k === 'pick') x.busy++
    else if (e.k === 'hold') { x.s = 'held'; x.until = e.t + hold; x.by = e.who; x.gone = false }
    else if (e.k === 'taken') m.taken++
    else if (e.k === 'quit') { m.quit++; x.busy = Math.max(0, x.busy - 1); if (x.s === 'held' && x.by === e.who) x.gone = true }
    else if (e.k === 'sold') { x.s = 'sold'; x.n = 1; m.sold++; x.busy = Math.max(0, x.busy - 1) }
    else if (e.k === 'dup') { x.n++; m.dup++; x.busy = Math.max(0, x.busy - 1) }
    else if (e.k === 'refund') { m.refund++; x.busy = Math.max(0, x.busy - 1) }
  }
  if (mode === 'ttl') for (const x of seats) if (x.s === 'held' && x.until <= t) x.s = 'free'
  m.dead = seats.filter(x => x.s === 'held' && x.gone).length
  m.held = seats.filter(x => x.s === 'held' && !x.gone).length
  m.free = seats.filter(x => x.s === 'free').length
  return { seats, m }
}
