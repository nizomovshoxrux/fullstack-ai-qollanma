// Git surati (git.snap) → chizish uchun joylashuv va “nima o‘zgardi” izohi
const LANE = ['var(--g0)', 'var(--g1)', 'var(--g2)', 'var(--g3)', 'var(--g4)', 'var(--g5)']
export const laneColor = i => LANE[i % LANE.length]

export function layout(s) {
  if (!s) return { rows: [], edges: [], lanes: 0, pos: new Map() }
  const C = s.commits.map((c, i) => ({ ...c, i })).sort((a, b) => b.t - a.t || a.i - b.i), row = new Map(C.map((c, i) => [c.id, i])), by = new Map(C.map(c => [c.id, c]))
  const lane = new Map(), used = [] // used[l] = [[tepa, past], …]
  const take = (l, a, b) => ((used[l] ||= []).push([a, b]), l)
  const free = (a, b, from) => { for (let l = from; ; l++) if (!(used[l] || []).some(([x, y]) => a <= y && b >= x)) return l }
  const chain = (id, top, l0) => {
    const seg = []; let c = by.get(id)
    while (c && !lane.has(c.id)) { seg.push(c); c = by.get(c.p[0]) }
    if (!seg.length) return
    const bottom = c ? row.get(c.id) - 1 : row.get(seg[seg.length - 1].id), l = l0 != null ? take(l0, top, bottom) : take(free(top, Math.max(top, bottom), used.length ? 1 : 0), top, Math.max(top, bottom))
    seg.forEach(x => lane.set(x.id, l))
  }
  const trunk = s.branches.main || s.branches.master || s.remotes['origin/main'] || Object.values(s.branches)[0] || s.head
  if (trunk && by.has(trunk)) chain(trunk, 0, 0)
  const kidTop = new Map(); C.forEach((c, i) => c.p.forEach(p => { if (!kidTop.has(p)) kidTop.set(p, i) }))
  C.forEach((c, i) => { if (!lane.has(c.id)) chain(c.id, Math.min(i, kidTop.has(c.id) ? kidTop.get(c.id) + 1 : i)) })
  const refs = new Map(), add = (id, r) => { if (!refs.has(id)) refs.set(id, []); refs.get(id).push(r) }
  if (s.head && !s.branch) add(s.head, { k: 'head', n: 'HEAD' })
  for (const [n, id] of Object.entries(s.branches).sort((a, b) => (b[0] === s.branch) - (a[0] === s.branch))) add(id, { k: 'b', n, cur: n === s.branch })
  for (const [n, id] of Object.entries(s.remotes)) add(id, { k: 'r', n })
  for (const [n, id] of Object.entries(s.tags)) add(id, { k: 't', n })
  const rows = C.map((c, i) => ({ ...c, row: i, lane: lane.get(c.id), refs: refs.get(c.id) || [] }))
  const edges = []
  for (const c of rows) c.p.forEach((p, k) => { const q = by.get(p); if (q) edges.push({ id: c.id + p, a: [lane.get(c.id), c.row], b: [lane.get(p), row.get(p)], m: k > 0, lost: c.lost, c: k > 0 ? lane.get(p) : lane.get(c.id) }) })
  return { rows, edges, lanes: Math.max(1, used.length), pos: row }
}

const q = s => '`' + s + '`'
const list = a => a.slice(0, 4).map(q).join(', ') + (a.length > 4 ? ` va yana ${a.length - 4} ta` : '')
// ikki surat orasidagi farq — oddiy tilda
export function delta(a, b) {
  const out = []
  if (!b) return a ? ['`.git` papkasi yo‘qoldi — tarix ham, branch’lar ham o‘chdi.'] : []
  if (!a) return ['Yangi repo: `.git` papkasi paydo bo‘ldi. Tarix hali bo‘sh.']
  const A = new Map(a.commits.map(c => [c.id, c])), B = new Map(b.commits.map(c => [c.id, c])), fresh = b.commits.filter(c => !A.has(c.id) && !c.lost), lost = b.commits.filter(c => c.lost && A.has(c.id) && !A.get(c.id).lost), back = b.commits.filter(c => !c.lost && A.has(c.id) && A.get(c.id).lost)
  if (fresh.length === 1) { const c = fresh[0]; out.push(c.p.length > 1 ? `Merge commit ${q(c.s)}: **ikkita ota-onasi** bor.` : `Yangi commit ${q(c.s)}.`) } else if (fresh.length) out.push(`${fresh.length} ta yangi commit.`)
  for (const [n, id] of Object.entries(b.branches)) { const o = a.branches[n]; if (!o) out.push(`Yangi branch ${q(n)} — u shunchaki ${q(B.get(id) ? B.get(id).s : id.slice(0, 7))} ga ko‘rsatkich.`); else if (o !== id) out.push(`${q(n)}: ${q(o.slice(0, 7))} → ${q(id.slice(0, 7))}`) }
  for (const n of Object.keys(a.branches)) if (!b.branches[n]) out.push(`${q(n)} ko‘rsatkichi o‘chdi. Commitlarning o‘zi qoldi.`)
  if (a.branch !== b.branch) out.push(b.branch ? `HEAD endi ${q(b.branch)} da.` : `HEAD branch’dan uzildi (detached): u to‘g‘ridan-to‘g‘ri ${q((b.head || '').slice(0, 7))} ga qaraydi.`)
  for (const [n, id] of Object.entries(b.remotes)) { const o = a.remotes[n]; if (o !== id) out.push(o ? `${q(n)} yangilandi: ${q(o.slice(0, 7))} → ${q(id.slice(0, 7))}` : `${q(n)} — masofaviy branch’ning sizdagi nusxasi.`) }
  for (const n of Object.keys(a.remotes)) if (!b.remotes[n]) out.push(`${q(n)} o‘chdi.`)
  for (const n of Object.keys(b.tags)) if (!a.tags[n]) out.push(`${q(n)} tag’i qo‘yildi.`)
  if (lost.length) out.push(`${lost.length} ta commit endi **hech qaysi branch’da yo‘q** (kulrang). O‘chmagan: ${q('git reflog')} orqali topiladi.`)
  if (back.length) out.push(`${back.length} ta “yo‘qolgan” commit qaytdi.`)
  if (!a.op && b.op) out.push({ merge: 'Merge to‘xtadi', rebase: 'Rebase to‘xtadi', 'cherry-pick': 'Cherry-pick to‘xtadi', revert: 'Revert to‘xtadi' }[b.op] + (b.conflicts.length ? `: ${list(b.conflicts)} da konflikt.` : '.'))
  if (a.op && !b.op) out.push('Jarayon tugadi.')
  const names = (x, k) => x[k].map(d => d.p || d), ns = names(b, 'staged').filter(p => !names(a, 'staged').includes(p)), us = names(a, 'staged').filter(p => !names(b, 'staged').includes(p))
  if (!fresh.length && ns.length) out.push(`Index’ga tushdi: ${list(ns)}.`)
  if (!fresh.length && us.length && a.head === b.head) out.push(`Index’dan chiqdi: ${list(us)}.`)
  const nu = b.untracked.filter(p => !a.untracked.includes(p)), nm = names(b, 'unstaged').filter(p => !names(a, 'unstaged').includes(p) && !b.conflicts.includes(p))
  if (nu.length) out.push(`Git hali tanimaydigan fayl: ${list(nu)}.`)
  if (nm.length && !ns.length) out.push(`O‘zgardi, lekin index’da yo‘q: ${list(nm)}.`)
  if (b.stash > a.stash) out.push('O‘zgarishlar stash’ga olindi, ish papkasi toza.'); if (b.stash < a.stash) out.push('Stash’dagi o‘zgarish qaytdi yoki o‘chirildi.')
  return out
}
