// Takrorlash (spaced repetition): nazorat savollari unutish arafasida qayta chiqadi.
// Karta holati P.srs[id] = [bosqich, keyingi vaqt, oxirgi vaqt, xatolar] — vaqtlar millisekundda.
import { computed, reactive, ref } from 'vue'
import { P, vdata, loadedVols, volChapters, dayKey } from './store.js'
import { readKey } from './volumes.js'

export const STEPS = [0, 1, 3, 7, 16, 35, 80, 180]      // bosqichlar orasidagi kunlar
export const MASTERED = 4                               // shu bosqichdan “o‘zlashtirilgan” (16+ kun)
const DAY = 864e5
const AGAIN = 10 * 60e3
export const GRADES = [
  { g: 0, name: 'Bilmadim', key: '1', c: 'coral' },
  { g: 1, name: 'Qiynaldim', key: '2', c: 'amber' },
  { g: 2, name: 'Bildim', key: '3', c: 'teal' },
]

// bir kunda o‘rganilgan kartalar keyin ham bir kunga to‘planmasligi uchun ±8% siljish (id bo‘yicha doimiy)
const spread = id => { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0; return 1 + ((Math.abs(h) % 17) - 8) / 100 }

/** Baho qo‘yilsa nima bo‘ladi: { box, ms, early } */
export function plan(id, g, now = Date.now()) {
  const c = P.srs[id]
  const box = c ? c[0] : 0
  if (g === 0) return { box: 0, ms: AGAIN, early: false }
  // muddatidan ancha oldin takrorlash oraliqni uzaytirmaydi — yodda qolganini hali tekshirmadik
  const early = !!c && box > 0 && now < c[2] + (c[1] - c[2]) * 0.5
  if (early && g === 2) return { box, ms: Math.max(c[1] - now, AGAIN), early }
  if (g === 1) { const b = Math.max(1, box); return { box: b, ms: Math.max(1, Math.round(STEPS[b] / 2)) * DAY, early } }
  const b = c ? Math.min(box + 1, STEPS.length - 1) : 2      // birinchi ko‘rishdayoq bilgan bo‘lsa — darhol 3 kun
  const d = STEPS[b]
  return { box: b, ms: (d >= 7 ? d * spread(id) : d) * DAY, early }
}

export function grade(id, g, now = Date.now()) {
  const c = P.srs[id]
  const n = plan(id, g, now)
  if (!c) { const k = dayKey(); setPref('newN', pref.newDay === k ? (pref.newN || 0) + 1 : 1); setPref('newDay', k) }
  P.srs[id] = [n.box, Math.round(now + n.ms), now, (c ? c[3] : 0) + (g === 0 && c && c[0] > 0 ? 1 : 0)]
  if (!n.early) { const k = dayKey(); P.days[k] = (P.days[k] || 0) + 1 }   // har takror — kunlik maqsadga +1
  return n
}

export function span(ms) {
  if (ms < 3600e3) return Math.max(1, Math.round(ms / 60e3)) + ' daqiqa'
  const d = Math.round(ms / DAY)
  if (d < 1) return Math.round(ms / 3600e3) + ' soat'
  return d < 30 ? d + ' kun' : d < 360 ? Math.round(d / 30) + ' oy' : '1 yil'
}
/** Kartaning ko‘rinadigan holati */
export function stateOf(id) {
  const c = P.srs[id]
  if (!c) return 'new'
  return c[0] >= MASTERED ? 'known' : c[0] === 0 ? 'again' : 'learn'
}

/* ---------- hamma kartalar (yuklangan tomlardan) ---------- */
export const cards = computed(() => {
  const m = new Map()
  for (const v of loadedVols.value) for (const ch of volChapters(v)) for (const b of ch.blocks) if (b.t === 'q') for (const it of b.items) if (it.a) m.set(it.id, { ...it, vol: v, ch: ch.num, short: ch.short })
  return m
})
export const chapterCards = (vol, num) => [...cards.value.values()].filter(c => c.vol === vol && c.ch === num)

// `now` sekin yangilanadi: sahifa ochiq tursa ham muddati kelgan kartalar chiqadi
export const now = ref(Date.now())
if (typeof window !== 'undefined') {
  setInterval(() => (now.value = Date.now()), 60e3)
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') now.value = Date.now() })
}

const PREF = 'fq-srs-pref'
function readPref() { try { return JSON.parse(localStorage.getItem(PREF)) || {} } catch { return {} } }
export const pref = reactive({ perDay: 10, vol: null, ...readPref() })
export function setPref(k, v) { pref[k] = v; try { localStorage.setItem(PREF, JSON.stringify(pref)) } catch { /* ignore */ } }

if (pref.pv !== 2) { if (!pref.vol) pref.vol = null; pref.pv = 2 } // ilgari 0 “hammasi” degani edi, endi 0-tom bor
const inVol = c => pref.vol == null || c.vol === pref.vol
export const due = computed(() => [...cards.value.values()].filter(c => inVol(c) && P.srs[c.id] && P.srs[c.id][1] <= now.value).sort((a, b) => P.srs[a.id][1] - P.srs[b.id][1]))
// bugun birinchi marta baholangan kartalar soni: yangi savollarning kunlik chegarasi uchun
const newToday = computed(() => (pref.newDay === dayKey(new Date(now.value)) ? pref.newN || 0 : 0))
export const fresh = computed(() => [...cards.value.values()].filter(c => inVol(c) && !P.srs[c.id] && P.read[readKey(c.vol, c.ch)]))
export const freshToday = computed(() => fresh.value.slice(0, Math.max(0, pref.perDay - newToday.value)))
export const known = computed(() => Object.values(P.srs).filter(c => c[0] >= MASTERED).length)
export const started = computed(() => Object.keys(P.srs).length)
export const queue = computed(() => [...due.value, ...freshToday.value])
/** Yaqin 7 kunda muddati keladigan kartalar */
export const forecast = computed(() => {
  const base = new Date(now.value); base.setHours(0, 0, 0, 0)
  const out = Array.from({ length: 7 }, (_, i) => ({ d: new Date(+base + i * DAY + 12 * 3600e3), n: 0 }))
  for (const [id, c] of Object.entries(P.srs)) {
    if (!cards.value.has(id)) continue
    const i = Math.max(0, Math.floor((c[1] - base) / DAY))
    if (i < 7) out[i].n++
  }
  return out
})
export const vready = computed(() => !!vdata[1])
