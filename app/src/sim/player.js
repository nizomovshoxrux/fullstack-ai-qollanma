// Simulyatsiyalar uchun umumiy “pleyer”.
//   O‘ynatish  — birinchi harakat darrov boshlanadi va simulyatsiya oxirigacha o‘zi yuradi.
//   To‘xtatish — harakat joyida muzlaydi; Davom etish — aynan o‘sha joydan davom etadi.
//   Keyingi    — navbatdagi qadam animatsiyasi; o‘ynab turgan bo‘lsa, o‘ynash davom etaveradi.
// `enter(i, ctx)` — i-qadamni animatsiya bilan bajaradi, `jump(i)` — holatni i-qadam oxiriga darhol keltiradi,
// `read(i)` — qadam matnining uzunligi (belgi), `ask(i)` — qadam savoli, `answered(i)` — unga javob berilganmi.
import { reduced, isNarrow } from './ekran.js'
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { pref } from './three/gl.js'

export { reduced, isNarrow }
let faol = null // bir vaqtda bitta simulyatsiya yuradi
const now = () => performance.now(), wait0 = ms => new Promise(r => setTimeout(r, ms))

export function usePlayer({ total, enter, jump, read = () => 0, ask = () => null, answered = () => true }) {
  const idx = ref(-1)          // -1 — umumiy ko‘rinish (hali boshlanmagan)
  const playing = ref(false)   // qadamdan qadamga o‘zi o‘tadi
  const paused = ref(false)    // harakat joyida to‘xtab turibdi
  const hidden = ref(false)    // sahna ekrandan chiqib ketgan: shuncha vaqt kutib turadi
  const busy = ref(false)      // qadam animatsiyasi ketmoqda
  const asking = ref(false)    // savol ochiq
  const done = ref(false)
  const wait = ref(0)          // keyingi qadamgacha: 0…1
  const speed = ref(pref.speed)
  const rate = computed(() => (paused.value || hidden.value ? 0 : speed.value))
  let token = 0, acc = 0, at = 0
  // qadam boshlanganidan beri o‘tgan vaqt (to‘xtab turgan payti hisobga kirmaydi)
  watch(rate, (v, old) => { const n = now(); acc += (n - at) * old; at = n }, { flush: 'sync' })
  const clock = () => acc + (now() - at) * rate.value

  const mkCtx = t => ({
    alive: () => t === token,
    speed: rate,
    /** tezlik o‘zgarsa ham, to‘xtatib turilsa ham to‘g‘ri ishlaydigan kutish */
    sleep(ms, tick) {
      return new Promise(res => {
        let left = ms, last = now()
        const f = () => {
          if (t !== token) return res(false)
          const n = now()
          left -= Math.min(160, n - last) * rate.value
          last = n
          if (tick) tick(Math.min(1, Math.max(0, 1 - left / ms)))
          if (left <= 0) return res(true)
          setTimeout(f, rate.value ? Math.min(40, Math.max(8, left / rate.value)) : 90)
        }
        f()
      })
    },
    /** to‘xtab turgan bo‘lsa, davom etguncha kutadi */
    async go() { do { await wait0(70); if (t !== token) return false } while (!rate.value); return true },
  })

  async function run(i, auto) {
    const t = ++token, ctx = mkCtx(t)
    if (faol && faol !== me) faol.pause()
    faol = me
    playing.value = auto; paused.value = false; done.value = false
    for (;;) {
      idx.value = i; wait.value = 0; asking.value = false; busy.value = true; acc = 0; at = now()
      await enter(i, ctx)
      if (!ctx.alive()) return
      busy.value = false
      const q = ask(i)
      if (q && !answered(i)) {
        asking.value = true
        while (!answered(i)) { await wait0(80); if (!ctx.alive()) return }
        if (!playing.value) return
        // javob izohini o‘qish vaqti
        if (!(await ctx.sleep(readMs(String(q.w || '').length, 3200), p => (wait.value = p)))) return
        asking.value = false
      } else {
        if (!playing.value) return
        // matn qadam boshlanganda chiqadi: animatsiya ketgan vaqt ham o‘qish vaqtiga kiradi
        if (!(await ctx.sleep(Math.max(1500, readMs(read(i), 0) - clock()), p => (wait.value = p)))) return
      }
      wait.value = 0
      if (!playing.value) return
      if (i + 1 >= total()) return finish()
      i++
    }
  }
  function finish() { token++; playing.value = paused.value = busy.value = asking.value = false; wait.value = 0; if (idx.value >= 0) jump(idx.value); done.value = true }
  function halt() { token++; playing.value = paused.value = busy.value = asking.value = done.value = false; wait.value = 0 }

  function play() {
    if (asking.value && playing.value && !answered(idx.value)) return next()
    if (playing.value) { paused.value = !paused.value; if (!paused.value && faol !== me) { faol && faol.pause(); faol = me } return }
    if (busy.value) { playing.value = true; paused.value = false; return }   // boshlangan qadam tugagach o‘zi davom etadi
    const i = idx.value + 1
    if (done.value || i >= total()) { jump(-1); return run(0, true) }
    return run(i, true)
  }
  const pause = () => { if (playing.value || busy.value) paused.value = true }
  const resume = () => { paused.value = false }
  function next() {
    if (done.value) return
    const auto = playing.value && !paused.value, i = idx.value + 1
    if (i >= total()) return finish()
    if (busy.value) { token++; jump(idx.value) }
    return run(i, auto)
  }
  /** i-qadamni boshidan ko‘rsatadi */
  function goTo(i) {
    i = Math.min(total() - 1, i)
    if (i < 0) return reset()
    const auto = playing.value && !paused.value
    token++
    jump(i - 1)
    return run(i, auto)
  }
  const prev = () => goTo(done.value ? total() - 1 : idx.value - 1)
  /** animatsiyasiz: holat darrov i-qadam oxirida */
  function show(i) { halt(); idx.value = Math.max(-1, Math.min(total() - 1, i)); jump(idx.value) }
  const reset = () => show(-1)
  const me = { pause }
  onBeforeUnmount(() => { token++; if (faol === me) faol = null })
  const atEnd = computed(() => idx.value >= total() - 1)
  /** boshqaruv tugmasi uchun holat: start | play | pause | next | end */
  const state = computed(() => (idx.value < 0 ? 'start' : done.value ? 'end' : paused.value ? 'pause' : asking.value && !answered(idx.value) && playing.value ? 'next' : playing.value ? 'play' : busy.value || !atEnd.value ? 'next' : 'end'))
  return { idx, playing, paused, hidden, busy, asking, wait, speed, done, atEnd, state, play, pause, resume, next, prev, goTo, show, reset }
}

/** Sahna ekrandan chiqsa simulyatsiya kutib turadi, qaytsa o‘zi davom etadi. Qaytaradi: sahnani ekranga olib keluvchi funksiya. */
export function useSahna(P, el) {
  let io
  onMounted(() => { io = new IntersectionObserver(([e]) => { P.hidden.value = e.intersectionRatio < .2 }, { threshold: [0, .1, .2, .3] }); io.observe(el.value) })
  onBeforeUnmount(() => io && io.disconnect())
  return () => {
    const r = el.value && el.value.getBoundingClientRect(); if (!r || !r.height) return
    const top = 72, room = innerHeight - top, seen = Math.min(r.bottom, innerHeight) - Math.max(r.top, top)
    if (seen < Math.min(r.height, room) * .78) window.scrollTo({ top: Math.max(0, scrollY + r.top - top - Math.max(0, (room - r.height) * .25)), behavior: reduced() ? 'auto' : 'smooth' })
  }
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
/** Matnni o‘qib chiqishga yetadigan vaqt (ms): sekundiga ~20 belgi, ko‘pi bilan 12 sekund. */
export const readMs = (n, min = 1500) => Math.min(12000, Math.max(min, n * 50))
