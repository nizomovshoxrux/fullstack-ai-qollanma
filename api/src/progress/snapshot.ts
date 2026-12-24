/** Progress “snapshot” — frontenddagi `P` obyekti bilan bir xil shakl. Sof funksiyalar (DB’siz) — unit testlanadi. */
export type ExStatus = 'done' | 'review'
export interface ExRec { s?: ExStatus; xp?: number; at?: number; q?: number; auto?: boolean; rev?: boolean }
/** [bosqich 0–7, keyingi vaqt, oxirgi vaqt, unutishlar soni] — vaqtlar millisekundda */
export type SrsRec = [number, number, number, number]
export interface Snapshot {
  v: 1
  ex: Record<string, ExRec>
  read: Record<string, number>
  days: Record<string, number>
  runs: number
  ach: Record<string, number>
  srs: Record<string, SrsRec>
}
export interface Catalog { exercises: Record<string, number>; chapters: string[]; cards: string[] }

export const emptySnapshot = (): Snapshot => ({ v: 1, ex: {}, read: {}, days: {}, runs: 0, ach: {}, srs: {} })

const DAY = 864e5
const MIN_TS = Date.UTC(2025, 0, 1)
export const MAX_BOX = 7
const MAX_GAP = 400 * DAY
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/
const ACH_RE = /^[a-z0-9_-]{1,32}$/
const okTs = (t: unknown, now: number): t is number => typeof t === 'number' && Number.isFinite(t) && t >= MIN_TS && t <= now + DAY

/** Mijoz ma’lumotini katalog va chegaralar bo‘yicha tozalaydi: noma’lum mashq/bob tashlanadi, XP chegaralanadi. */
export function sanitize(input: Snapshot, catalog: Catalog, now = Date.now()): Snapshot {
  const out = emptySnapshot()
  const chapters = new Set(catalog.chapters)
  for (const [id, r] of Object.entries(input.ex ?? {})) {
    const max = catalog.exercises[id]
    if (max === undefined || !r || typeof r !== 'object') continue
    const rec: ExRec = {}
    if (r.s === 'done' || r.s === 'review') rec.s = r.s
    if (typeof r.xp === 'number') rec.xp = Math.max(0, Math.min(Math.round(r.xp), max))
    if (okTs(r.at, now)) rec.at = r.at
    if (typeof r.q === 'number' && r.q >= 0 && r.q <= 1) rec.q = r.q
    if (r.auto === true) rec.auto = true
    if (r.rev === true) rec.rev = true
    if (rec.s === 'done' && !rec.xp) rec.xp = 1
    if (Object.keys(rec).length) out.ex[id] = rec
  }
  for (const [k, t] of Object.entries(input.read ?? {})) if (chapters.has(k) && okTs(t, now)) out.read[k] = t
  const maxDay = new Date(now + DAY).toISOString().slice(0, 10)
  for (const [k, xp] of Object.entries(input.days ?? {})) {
    if (DAY_RE.test(k) && k >= '2025-01-01' && k <= maxDay && typeof xp === 'number' && xp > 0) out.days[k] = Math.min(Math.round(xp), 5000)
  }
  for (const [k, t] of Object.entries(input.ach ?? {})) if (ACH_RE.test(k) && okTs(t, now)) out.ach[k] = t
  const cards = new Set(catalog.cards)
  for (const [k, c] of Object.entries(input.srs ?? {})) {
    if (!cards.has(k) || !Array.isArray(c)) continue
    const [box, due, last, lapses] = c
    if (!Number.isInteger(box) || box < 0 || box > MAX_BOX || !okTs(last, now) || typeof due !== 'number' || due < last || due > now + MAX_GAP) continue
    out.srs[k] = [box, Math.round(due), Math.round(last), Math.max(0, Math.min(Math.floor(lapses || 0), 1000))]
  }
  out.runs = Math.max(0, Math.min(Math.floor(Number(input.runs) || 0), 10_000_000))
  return out
}

/** Qaysi qurilmada keyinroq ko‘rilgan bo‘lsa — o‘sha holat; teng bo‘lsa — yuqori bosqich. */
export const newerCard = (a: SrsRec | undefined, b: SrsRec | undefined): SrsRec => {
  if (!a || !b) return (a ?? b)!
  for (const i of [2, 0, 1, 3] as const) if (a[i] !== b[i]) return a[i] > b[i] ? a : b
  return a
}
export const sameCard = (a: SrsRec | undefined, b: SrsRec | undefined) => !!a && !!b && a.every((x, i) => x === b[i])

const score = (e: ExRec | undefined) => (e ? (e.s === 'done' ? 1000 : 0) + (e.xp ?? 0) : -1)

/**
 * Ikki holatni birlashtiradi (kommutativ ma’noda “eng yaxshisi”):
 * mashq — yuqori ball (done > boshqasi, keyin XP), javob ko‘rilgan belgisi saqlanadi;
 * o‘qilgan bob va yutuq — eng erta vaqt; kunlik XP va ishga tushirishlar — eng kattasi;
 * takrorlash kartasi — oxirgi ko‘rilgan qurilmadagi holat.
 */
export function merge(a: Snapshot, b: Snapshot): Snapshot {
  const out = emptySnapshot()
  for (const id of new Set([...Object.keys(a.ex), ...Object.keys(b.ex)])) {
    const x = a.ex[id], y = b.ex[id]
    const best = score(y) > score(x) ? y! : x!
    const rec = { ...best }
    if ((x?.rev || y?.rev) && rec.s !== 'done') rec.rev = true
    out.ex[id] = rec
  }
  for (const k of new Set([...Object.keys(a.read), ...Object.keys(b.read)])) out.read[k] = Math.min(a.read[k] ?? Infinity, b.read[k] ?? Infinity)
  for (const k of new Set([...Object.keys(a.days), ...Object.keys(b.days)])) out.days[k] = Math.max(a.days[k] ?? 0, b.days[k] ?? 0)
  for (const k of new Set([...Object.keys(a.ach), ...Object.keys(b.ach)])) out.ach[k] = Math.min(a.ach[k] ?? Infinity, b.ach[k] ?? Infinity)
  for (const k of new Set([...Object.keys(a.srs), ...Object.keys(b.srs)])) out.srs[k] = newerCard(a.srs[k], b.srs[k])
  out.runs = Math.max(a.runs, b.runs)
  return out
}

export const sameEx = (x: ExRec | undefined, y: ExRec | undefined) =>
  !!x && !!y && x.s === y.s && (x.xp ?? 0) === (y.xp ?? 0) && !!x.rev === !!y.rev && !!x.auto === !!y.auto && x.at === y.at && x.q === y.q

/** Umumiy XP — frontenddagi `xpTotal` formulasi bilan bir xil. */
export const READ_XP = 15
export const totalXp = (s: Snapshot) => Object.values(s.ex).reduce((n, e) => n + (e.xp ?? 0), 0) + Object.keys(s.read).length * READ_XP
