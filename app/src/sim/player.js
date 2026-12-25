// Simulyatsiyalar uchun umumiy “pleyer”: o‘ynatish, qadam, orqaga, tezlik, to‘xtatish.
// `enter(i, ctx)` — i-qadamni animatsiya bilan bajaradi, `jump(i)` — holatni i-qadam oxiriga darhol keltiradi,
// `dwell(i)` — avtomatik o‘ynatishda qadam matnini o‘qish uchun kutish (ms), `gate(i)` — savolga javob kutish.
import { reduced, isNarrow } from './ekran.js'
import { ref, computed, onBeforeUnmount } from 'vue'
import { pref } from './three/gl.js'

export { reduced, isNarrow }

export function usePlayer({ total, enter, jump, dwell = () => 1200, gate = null }) {
  const idx = ref(-1)          // -1 — umumiy ko‘rinish (hali boshlanmagan)
  const playing = ref(false)
  const busy = ref(false)
  const speed = ref(pref.speed)
  const done = ref(false)
  let token = 0

  const mkCtx = t => ({
    alive: () => t === token,
    speed,
    // tezlik o‘zgarsa ham to‘g‘ri ishlaydigan kutish
    sleep(ms) {
      return new Promise(res => {
        let left = ms, last = performance.now()
        const f = () => {
          if (t !== token) return res(false)
          const n = performance.now()
          left -= (n - last) * speed.value
          last = n
          if (left <= 0) return res(true)
          setTimeout(f, Math.min(50, Math.max(8, left)))
        }
        f()
      })
    },
  })

  async function step(i, t) {
    idx.value = i
    done.value = false
    busy.value = true
    const ctx = mkCtx(t)
    await enter(i, ctx)
    if (!ctx.alive()) return false
    busy.value = false
    return true
  }

  async function play() {
    if (playing.value) return pause()
    const t = ++token
    playing.value = true
    if (busy.value) { busy.value = false; if (idx.value >= 0) jump(idx.value) }
    let i = idx.value + 1
    if (done.value || i >= total()) { jump(-1); idx.value = -1; done.value = false; i = 0 }
    for (; i < total(); i++) {
      if (!(await step(i, t))) return
      const ctx = mkCtx(t)
      if (gate) { const ok = await gate(i, ctx); if (!ok) return }
      if (!(await ctx.sleep(dwell(i)))) return
    }
    playing.value = false
    done.value = true
  }
  function pause() { token++; playing.value = false; if (busy.value) { busy.value = false; if (idx.value >= 0) jump(idx.value) } }
  async function next() {
    const t = ++token
    playing.value = false
    if (busy.value) { busy.value = false; jump(idx.value); return }
    const i = idx.value + 1
    if (i >= total()) { done.value = true; return }
    await step(i, t)
  }
  function goTo(i) {
    token++
    playing.value = false
    busy.value = false
    done.value = false
    idx.value = Math.max(-1, Math.min(total() - 1, i))
    jump(idx.value)
  }
  const prev = () => goTo(done.value ? idx.value : idx.value - 1)
  function reset() { goTo(-1) }
  onBeforeUnmount(() => { token++ })
  const atEnd = computed(() => idx.value >= total() - 1)
  return { idx, playing, busy, speed, done, atEnd, play, pause, next, prev, goTo, reset }
}

// matn: `kod`, **qalin** — xavfsiz HTML
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
export function fmt(s) {
  if (s == null) return ''
  const code = [] // qalin yozuv ichida kod bo‘lishi mumkin: avval kod ajratib olinadi
  return esc(s).replace(/`([^`]+)`/g, (_, x) => { code.push(x); return `\u0001${code.length - 1}\u0001` }).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\u0001(\d+)\u0001/g, (_, k) => `<code>${code[k]}</code>`)
}
/** Belgilarsiz oddiy matn: title atributi va qisqa yorliqlar uchun. */
export const plain = s => String(s ?? '').replace(/`|\*\*/g, '')
export const COLORS = {
  blue: 'var(--blue)', teal: 'var(--teal)', amber: 'var(--amber)', coral: 'var(--coral)',
  violet: 'var(--v4)', green: 'var(--v2)', cyan: 'var(--v5)', gray: 'var(--muted)',
}
/** Bir necha qatorli matn: har qator — alohida xatboshi, `**Yorliq:** …` bilan boshlansa — yorliqli qator. */
export const rich = s => String(s ?? '').split('\n').filter(x => x.trim()).map(x => {
  const m = /^\*\*([^*:]{2,40}):\*\*\s*(.*)$/.exec(x.trim())
  return m ? `<p class="stx-l"><b>${fmt(m[1])}</b><span>${fmt(m[2].replace(/^\p{Ll}/u, c => c.toUpperCase()))}</span></p>` : `<p>${fmt(x)}</p>`
}).join('')
/** Matnni o‘qib chiqishga yetadigan vaqt (ms): texnik matn uchun sekundiga ~18 belgi. */
export const readMs = (n, min = 2600) => Math.min(26000, Math.max(min, n * 55))
