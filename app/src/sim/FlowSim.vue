<script setup>
import Txt from './Txt.vue'
// Oqim simulyatsiyasi: tugunlar orasida harakatlanuvchi xabarlar, ketma-ketlik ko‘rinishi,
// hodisalar jurnali va har bir xabarning ichini qatorma-qator tushuntiruvchi inspektor.
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import Icon from '../components/Icon.vue'
import SimControls from './SimControls.vue'
import { usePlayer, fmt, COLORS, reduced, plain, readMs } from './player.js'
import Kino from './kino/Kino.vue'
import { pref, canGL } from './three/gl.js'
import { GLOSSARY, loadGlossary, refFor, defHtml } from '../lib/terms.js'

const props = defineProps({ scene: Object })
const emit = defineEmits(['finish'])
const S = props.scene
const variants = S.variants || [{ id: 'main', label: '', steps: S.steps }]
const vi = ref(0)
const V = computed(() => variants[vi.value])
const steps = computed(() => V.value.steps)
const nodes = Object.entries(S.nodes).map(([id, n]) => ({ id, ...n }))
const kindOf = k => (S.kinds && S.kinds[k]) || [k || 'Xabar', 'blue']
const color = k => COLORS[kindOf(k)[1]] || COLORS.blue

// hamma xabarlar bitta raqamlangan ro‘yxatda (variant bo‘yicha)
const allMsgs = computed(() => {
  const out = []
  steps.value.forEach((st, si) => (st.m || []).forEach(m => out.push({ ...m, si, n: out.length + 1 })))
  return out
})
const msgsOf = si => allMsgs.value.filter(m => m.si === si)

/* ---- holat: tugun belgilari, jurnal ---- */
const chips = reactive({})
const marks = reactive({})
const uis = reactive({})            // panel ichidagi ekran: [[tur, matn], …]
const log = ref([])
const active = ref(null)            // hozir harakatlanayotgan xabar
function clearState() {
  for (const k in chips) delete chips[k]
  for (const k in marks) delete marks[k]
  for (const k in uis) delete uis[k]
  log.value = []
  active.value = null
}
function apply(o) {
  if (!o) return
  if (o.set) for (const [n, kv] of Object.entries(o.set)) {
    if (kv === null) { delete chips[n]; continue }
    const cur = { ...(chips[n] || {}) }
    for (const [k, v] of Object.entries(kv)) { if (v == null) delete cur[k]; else cur[k] = String(v) }
    if (Object.keys(cur).length) chips[n] = cur; else delete chips[n]
  }
  if (o.ui) for (const [n, u] of Object.entries(o.ui)) { if (u) uis[n] = u; else delete uis[n] }
  if (o.mark) for (const [n, m] of Object.entries(o.mark)) { if (m) marks[n] = m; else delete marks[n] }
}
function jump(i) {
  clearState()
  hidePacket()
  for (let s = 0; s <= i; s++) {
    apply(steps.value[s])
    for (const m of msgsOf(s)) { log.value.push(m); apply(m) }
  }
  nextTick(() => kn.value && kn.value.look(focus.value ? [...focus.value] : null))
}

/* ---- yo‘llar va fokus ---- */
const hops = m => { const p = [m.f, ...(m.via || []), m.t]; const out = []; for (let i = 0; i < p.length - 1; i++) if (p[i] !== p[i + 1]) out.push([p[i], p[i + 1]]); return out }
const pairs = computed(() => {
  const seen = new Map()
  for (const m of allMsgs.value) for (const [a, b] of hops(m)) if (!seen.has(a + '>' + b)) seen.set(a + '>' + b, [a, b])
  return [...seen.values()]
})
const usedNodes = computed(() => { const u = new Set(); for (const m of allMsgs.value) { u.add(m.f); u.add(m.t); (m.via || []).forEach(v => u.add(v)) } for (const s of steps.value) (s.hl || []).forEach(h => u.add(h)); return u })
const focus = computed(() => {
  if (idx.value < 0 || done.value) return null
  const st = steps.value[idx.value]
  const s = new Set(st.hl || [])
  for (const m of msgsOf(idx.value)) { s.add(m.f); s.add(m.t); (m.via || []).forEach(v => s.add(v)) }
  return s.size ? s : null
})

// har panel uchun: nechta xabar keldi/ketdi va oxirgi ikkitasi
const feed = computed(() => {
  const F = {}, at = id => (F[id] = F[id] || { rx: 0, tx: 0, self: 0, last: '', g: [], hist: [] })
  const add = (id, d, m, l) => { const q = at(id); q.g = [...q.g, { k: m.n + d, d, l: l || m.l, c: kindOf(m.k)[1] }].slice(-2); q.hist.push((d === 'in' ? '← ' : '') + (m.i || m.l)) }
  for (const m of log.value) {
    if (m.f === m.t) { at(m.f).self++; at(m.f).last = m.l; add(m.f, 'self', m); continue }
    at(m.f).tx++; at(m.f).last = m.l; add(m.f, 'out', m)
    if (m.x) add(m.t, 'stop', m); else { at(m.t).rx++; at(m.t).last = m.l; add(m.t, 'in', m) }
  }
  const a = active.value
  if (a && a.f !== a.t) { at(a.f).tx++; at(a.f).last = a.l; add(a.f, 'out', a) }
  return F
})
// panel balandligi sakrab ketmasin: har tugunda eng ko‘pi bilan nechta holat qatori bo‘lishi oldindan hisoblanadi
const rows = computed(() => {
  const R = {}, X = {}; for (const v of variants) { const cur = {}; for (const st of v.steps) for (const o of [st, ...(st.m || [])]) { for (const [n, u] of Object.entries(o.ui || {})) if (u) X[n] = Math.max(X[n] || 0, (u.length * 24 + 16 - 66) / 25); for (const [n, kv] of Object.entries(o.set || {})) { if (kv === null) { cur[n] = {}; continue } cur[n] = { ...(cur[n] || {}) }; for (const [k, x] of Object.entries(kv)) if (x == null) delete cur[n][k]; else cur[n][k] = 1; R[n] = Math.max(R[n] || 0, Object.keys(cur[n]).length) } } } for (const n in X) R[n] = (R[n] || 0) + Math.max(0, X[n]); return R
})

/* ---- xabar harakati ---- */
const kn = ref(null), busy = ref('')
const isEnc = m => m.enc ?? /shifrlangan/i.test(kindOf(m.k)[0])
async function fly(m, ctx) {
  const K = kn.value, path = hops(m), info = { l: m.l, i: m.i || (m.p && m.p.find(r => r[0]) ? m.p.find(r => r[0])[0] : ''), c: kindOf(m.k)[1], x: m.x, enc: isEnc(m), icon: m.ic }
  active.value = { ...m, h: path[0] || [m.f, m.f] }
  if (!K || view.value !== 'net' || reduced() || !K.live()) return ctx.sleep(path.length ? 420 : 250)
  if (!path.length) { busy.value = m.f; const r = await K.work(m.f, info, ctx); busy.value = ''; return r === null ? ctx.sleep(600) : r }
  for (let i = 0; i < path.length; i++) {
    const last = i === path.length - 1, r = await K.fly(path[i][0], path[i][1], last ? info : { ...info, x: null }, ctx, { first: i === 0, last })
    if (r === false) return false
    if (r === null && !(await ctx.sleep(700))) return false
  }
  return true
}

const hidePacket = () => { busy.value = ''; kn.value && kn.value.clear() }

/* ---- pleyer ---- */
const answers = reactive({})
let gateRes = null
const { idx, playing, speed, done, atEnd, play, pause, next, prev, goTo, reset } = usePlayer({
  total: () => steps.value.length,
  jump,
  async enter(i, ctx) {
    if (view.value === 'net' && kn.value) kn.value.wake(); apply(steps.value[i]); picked.value = ''
    kn.value && kn.value.look(focus.value && !msgsOf(i).length ? [...focus.value] : msgsOf(i).length ? [msgsOf(i)[0].f, msgsOf(i)[0].t] : null)
    if (!(await ctx.sleep(reduced() ? 60 : 700))) return
    for (const m of msgsOf(i)) {
      const ok = await fly(m, ctx)
      if (ok === false || !ctx.alive()) return
      active.value = null
      apply(m)
      log.value.push(m)
      scrollLogs()
      if (!(await ctx.sleep(m.p || m.i ? 760 : 520))) return
    }
  },
  dwell: i => { const st = steps.value[i]; const n = (st.d || '').length + (st.kv || []).length * 26; return readMs(n) },
  gate: (i, ctx) => {
    const st = steps.value[i]
    if (!st.ask || answers[akey(i)] != null) return Promise.resolve(true)
    return new Promise(res => {
      const w = setInterval(() => { if (!ctx.alive()) { clearInterval(w); gateRes = null; res(false) } }, 150)
      gateRes = () => { clearInterval(w); gateRes = null; ctx.sleep(1600).then(res) }
    })
  },
})
watch(done, d => { if (d) emit('finish') })
const akey = i => vi.value + ':' + i
function answer(i, o) { if (answers[akey(i)] == null) { answers[akey(i)] = o; if (gateRes) gateRes() } }
function setVariant(i) { vi.value = i; reset(); nextTick(() => { if (!reduced()) play() }) }

/* ---- ko‘rinish: sahna yoki ketma-ketlik ---- */
const gl = canGL() && !reduced(), view = ref('net'), mode = ref(gl && !pref.flat ? '3d' : '2d')
function look(v) { const n = v === 'seq' ? 'seq' : 'net'; if (n !== view.value) { pause(); view.value = n } if (n === 'net' && v !== 'net' && v !== mode.value) { pause(); mode.value = v; pref.flat = v === '2d' } }
// panelni bosish: bu qurilma nima, hozir unda nima bor, qaysi xabarlar o‘tdi
const picked = ref('')
onMounted(loadGlossary)
const nodeInfo = computed(() => {
  const n = S.nodes[picked.value]; if (!n) return null
  const nm = [n.label, n.sub].filter(Boolean).map(x => x.toLowerCase()), g = (GLOSSARY.value || []).find(x => x.k.some(k => nm.some(q => q === k.toLowerCase()))) || (GLOSSARY.value || []).find(x => x.k.some(k => k.length > 3 && nm[0].split(/[ ,()]+/).includes(k.toLowerCase())))
  return { ...n, id: picked.value, def: n.d ? fmt(n.d) : g ? defHtml(refFor(g, 1)[2]) : '', ms: log.value.filter(m => m.f === picked.value || m.t === picked.value) }
})
function pickNode(id) { if (playing.value) pause(); picked.value = picked.value === id ? '' : id; if (picked.value) kn.value.look([id]); else kn.value.look(focus.value ? [...focus.value] : null) }
const seqBody = ref(null)
const logBody = ref(null)
const lanes = computed(() => {
  const list = S.seq || (() => { const o = []; for (const m of allMsgs.value) for (const n of [m.f, m.t]) if (!o.includes(n)) o.push(n); return o })()
  return list.filter(id => allMsgs.value.some(m => m.f === id || m.t === id))
})
const seqW = ref(640)
const lx = id => { const n = lanes.value.length; const pad = 64; const i = lanes.value.indexOf(id); return n < 2 ? pad : pad + ((seqW.value - pad - 60) * i) / (n - 1) }
const ROW = 42
function scrollLogs() {
  nextTick(() => {
    if (logBody.value) logBody.value.scrollTop = logBody.value.scrollHeight
    if (seqBody.value) seqBody.value.scrollTop = seqBody.value.scrollHeight
  })
}
watch(view, () => nextTick(measure))
function measure() {
  if (seqBody.value) seqW.value = Math.max(300, seqBody.value.clientWidth)
}

/* ---- inspektor ---- */
const insp = ref(null)
const inspMsg = computed(() => (insp.value ? allMsgs.value.find(m => m.n === insp.value) : null))
function openInsp(m) { pause(); insp.value = m.n; nextTick(() => { const b = root.value && root.value.querySelector('.sim-in-x'); b && b.focus() }) }
function stepInsp(d) { const a = allMsgs.value.filter(m => m.p); const i = a.findIndex(m => m.n === insp.value); const x = a[(i + d + a.length) % a.length]; if (x) insp.value = x.n }

/* ---- klaviatura va ko‘rinib turish ---- */
const root = ref(null)
function onKey(e) {
  if (e.target.closest('input,select,textarea') || e.ctrlKey || e.metaKey || e.altKey) return
  if (insp.value) { if (e.key === 'Escape') { insp.value = null; e.preventDefault() } return }
  if (e.key === ' ' || e.key === 'k') { e.preventDefault(); play() }
  else if (e.key === 'ArrowRight') { e.preventDefault(); next() }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); prev() }
  else if (e.key === 'r') reset()
  else if (e.key === 's') look(view.value === 'seq' ? 'net' : 'seq')
}
let io, ro
onMounted(() => {
  measure()
  ro = new ResizeObserver(measure)
  if (seqBody.value) ro.observe(seqBody.value)
  io = new IntersectionObserver(([e]) => { if (!e.isIntersecting && playing.value) pause() }, { threshold: .05 })
  io.observe(root.value)
})
onBeforeUnmount(() => { ro && ro.disconnect(); io && io.disconnect() })

const st = computed(() => (idx.value >= 0 ? steps.value[idx.value] : null))
// jurnalda faqat bor ma’lumot ustunlari ko‘rinsin; vaqt ham, ichki matn ham bo‘lmasa, jurnal yig‘ilgan turadi
const col = computed(() => ({ at: allMsgs.value.some(m => m.at), sz: allMsgs.value.some(m => m.sz), p: allMsgs.value.some(m => m.p) }))
const lastMsg = computed(() => { const m = log.value[log.value.length - 1]; return m && idx.value >= 0 && m.si === idx.value ? m : null })
// savol qadamdagi hamma xabarlar yetib borgach ko‘rinadi
const askReady = computed(() => { const s = st.value; if (!s || !s.ask) return false; const k = msgsOf(idx.value); return !k.length || log.value.some(m => m.n === k[k.length - 1].n) })
const panel = ref(null)
watch([askReady, idx], () => nextTick(() => { if (panel.value) panel.value.scrollTop = 0 }))
const end = computed(() => V.value.end || S.end)
const legend = computed(() => { const u = new Set(allMsgs.value.map(m => m.k)); return Object.entries(S.kinds || {}).filter(([k]) => u.has(k)).map(([k, v]) => ({ k, label: v[0], c: COLORS[v[1]] })) })
const lbl = id => (S.nodes[id] ? S.nodes[id].label : id)
defineExpose({ play, pause })
</script>

<template>
  <div ref="root" class="sim sim-fl" tabindex="0" @keydown="onKey">
    <header class="sim-h">
      <div class="sim-ttl"><span class="sim-tag"><Icon name="scene" :size="13" /> Simulyatsiya</span><b>{{ S.title }}</b></div>
      <div v-if="variants.length > 1" class="sim-vars" role="tablist" aria-label="Ssenariy">
        <button v-for="(v, i) in variants" :key="v.id" type="button" role="tab" :aria-selected="i === vi" :class="{ on: i === vi, bad: v.bad }" @click="setVariant(i)">{{ v.label }}</button>
      </div>
    </header>

    <div class="sim-g">
      <div class="sim-main">
        <div class="sim-vw">
        <div class="sim-top">
          <div class="sim-view" role="tablist" aria-label="Ko‘rinish">
            <button v-if="gl" type="button" role="tab" :aria-selected="view === 'net' && mode === '3d'" @click="look('3d')">3D</button>
            <button type="button" role="tab" :aria-selected="view === 'net' && mode === '2d'" @click="look('2d')">2D</button>
            <button type="button" role="tab" :aria-selected="view === 'seq'" @click="look('seq')">Sxema</button>
          </div>
          <div class="sim-leg"><span v-for="l in legend" :key="l.k"><i :style="{ background: l.c }"></i>{{ l.label }}</span></div>
        </div>
        <div v-show="view === 'net'" class="sim-kn">
          <Kino ref="kn" :mode="mode" :nodes="nodes" :links="pairs" :used="usedNodes" :chips="chips" :marks="marks" :uis="uis" :focus="focus" :feed="feed" :rows="rows" :idle="idx < 0" :busy="busy" :picked="picked" :head="58" :foot="idx < 0 ? 84 : 50" :cap="st ? fmt(st.t) : ''" @pick="pickNode" @flat="mode = '2d'">
            <button v-if="idx < 0" class="kn-go" type="button" @click="play"><Icon name="play" :size="18" /> Ishga tushirish</button>
          </Kino>
        </div>

        <div v-show="view === 'seq'" ref="seqBody" class="sim-seq">
          <div class="sim-lanes" :style="{ width: seqW + 'px' }">
            <span v-for="id in lanes" :key="id" :style="{ left: lx(id) + 'px' }"><b>{{ lbl(id) }}</b><small>{{ S.nodes[id].sub }}</small></span>
          </div>
          <svg :width="seqW" :height="Math.max(260, log.length * ROW + 46)" aria-hidden="true">
            <line v-for="id in lanes" :key="id" :x1="lx(id)" :x2="lx(id)" y1="0" :y2="Math.max(260, log.length * ROW + 46)" class="sim-ll" />
            <g v-for="(m, i) in log" :key="m.n" :style="{ color: color(m.k) }" class="sim-row" :class="{ cur: m.si === idx }">
              <text x="6" :y="26 + i * ROW" class="sim-at">{{ m.at || m.n }}</text>
              <template v-if="m.f !== m.t">
                <line :x1="lx(m.f)" :y1="22 + i * ROW" :x2="lx(m.t) + (lx(m.t) > lx(m.f) ? -9 : 9)" :y2="22 + i * ROW" pathLength="1" class="sim-ar" />
                <path :d="`M${lx(m.t)},${22 + i * ROW} l${lx(m.t) > lx(m.f) ? -9 : 9},-4.5 v9 z`" class="sim-ah" />
              </template>
              <template v-else>
                <path :d="`M${lx(m.f)},${16 + i * ROW} h22 v12 h-16`" class="sim-ar" fill="none" pathLength="1" />
                <path :d="`M${lx(m.f)},${28 + i * ROW} l9,-4.5 v9 z`" class="sim-ah" />
              </template>
              <text :x="m.f === m.t ? lx(m.f) + 28 : (lx(m.f) + lx(m.t)) / 2" :y="16 + i * ROW" :text-anchor="m.f === m.t ? 'start' : 'middle'" class="sim-al">{{ m.l }}</text>
            </g>
          </svg>
          <p v-if="!log.length" class="sim-empty">Hali xabar yo‘q — “O‘ynatish”ni bosing.</p>
        </div>

        </div>

        <div class="sim-bar">
        <SimControls :playing="playing" :done="done" :idx="idx" :at-end="atEnd" :speed="speed" @play="play" @next="next" @prev="prev" @reset="reset" @speed="v => (speed = pref.speed = v)" />
        <ol class="sim-steps" aria-label="Qadamlar">
          <li v-for="(s, i) in steps" :key="i" :class="{ on: i === idx, past: i < idx || done }">
            <button type="button" :title="`${i + 1}. ${plain(s.t)}`" @click="goTo(i)"><span>{{ i + 1 }}</span><em>{{ plain(s.t) }}</em></button>
          </li>
        </ol>
        </div>
      </div>

      <div class="sim-dw"><aside ref="panel" class="sim-d" aria-live="polite">
        <div v-if="nodeInfo" class="sim-nd">
          <header><Icon :name="nodeInfo.icon" :size="20" /><b>{{ nodeInfo.label }}<small v-if="nodeInfo.sub">{{ nodeInfo.sub }}</small></b><button type="button" class="ib" aria-label="Yopish" @click="pickNode(nodeInfo.id)"><Icon name="x" /></button></header>
          <p v-if="nodeInfo.def" v-html="nodeInfo.def"></p>
          <table v-if="chips[nodeInfo.id]" class="sim-kv"><tr v-for="(v, k) in chips[nodeInfo.id]" :key="k"><th>{{ String(k).startsWith('_') ? 'holat' : k }}</th><td>{{ v }}</td></tr></table>
          <button v-for="m in nodeInfo.ms" :key="m.n" type="button" class="sim-msg" :style="{ '--c': color(m.k) }" :disabled="!m.p" @click="openInsp(m)"><span class="sim-ml">{{ m.l }}</span><span class="sim-mr">{{ lbl(m.f) }} → {{ lbl(m.t) }}</span></button>
          <p v-if="!nodeInfo.ms.length" class="sim-note">Bu qism hali xabar olmadi va yubormadi.</p>
        </div>
        <template v-if="idx < 0">
          <div class="sim-dl"><p class="sim-k">Nimani ko‘ramiz</p>
          <h4>{{ V.title || S.title }}</h4>
          <Txt :s="V.intro || S.intro" /></div>
          <div v-if="S.facts || S.watch" class="sim-dr">
          <table v-if="S.facts" class="sim-kv"><tr v-for="f in S.facts" :key="f[0]"><th>{{ f[0] }}</th><td v-html="fmt(f[1])"></td></tr></table>
          <div v-if="S.watch" class="sim-watch"><b><Icon name="eye" :size="14" /> Nimaga e’tibor bering</b><ul><li v-for="w in S.watch" :key="w" v-html="fmt(w)"></li></ul></div></div>
        </template>
        <template v-else-if="done && end">
          <div class="sim-dl"><p class="sim-k ok"><Icon name="check" :size="13" :stroke="3" /> Xulosa</p>
          <h4 v-html="fmt(end.t)"></h4>
          <Txt :s="end.d" />
          <div v-if="variants.length > 1" class="sim-more">
            <span>Boshqa ssenariyni ham ko‘ring:</span>
            <button v-for="(v, i) in variants" v-show="i !== vi" :key="v.id" type="button" class="btn btn-soft btn-sm" @click="setVariant(i)">{{ v.label }}</button>
          </div>
          </div>
          <div v-if="end.kv" class="sim-dr"><table class="sim-kv"><tr v-for="f in end.kv" :key="f[0]"><th>{{ f[0] }}</th><td v-html="fmt(f[1])"></td></tr></table></div>
        </template>
        <template v-else-if="st">
          <div class="sim-dl"><p class="sim-k">{{ idx + 1 }}-qadam <span>/ {{ steps.length }}</span></p>
          <h4 v-html="fmt(st.t)"></h4>
          <p v-if="st.s" class="sim-s">{{ st.s }}</p>
          <Txt :s="st.d" /></div>
          <div v-if="askReady || lastMsg || st.kv || st.n" class="sim-dr">
          <div v-if="askReady" class="sim-ask">
            <b><Icon name="bulb" :size="15" /> <span v-html="fmt(st.ask.q)"></span></b>
            <button v-for="(o, k) in st.ask.o" :key="k" type="button" :disabled="answers[akey(idx)] != null"
              :class="answers[akey(idx)] != null ? (k === st.ask.a ? 'ok' : k === answers[akey(idx)] ? 'no' : '') : ''" @click="answer(idx, k)" v-html="fmt(o)"></button>
            <p v-if="answers[akey(idx)] != null" v-html="(answers[akey(idx)] === st.ask.a ? '<b class=ok>To‘g‘ri.</b> ' : '<b class=no>Aslida boshqacha.</b> ') + fmt(st.ask.w)"></p>
          </div>
          <button v-if="lastMsg" type="button" class="sim-msg" :style="{ '--c': color(lastMsg.k) }" :disabled="!lastMsg.p" @click="openInsp(lastMsg)">
            <span class="sim-ml">{{ lastMsg.l }}</span><span class="sim-mr">{{ lbl(lastMsg.f) }} → {{ lbl(lastMsg.t) }}</span>
            <span v-if="lastMsg.i" class="sim-mi">{{ lastMsg.i }}</span>
            <span v-if="lastMsg.p" class="sim-mo"><Icon name="eye" :size="13" /> Ichini ochib ko‘rish</span>
          </button>
          <table v-if="st.kv" class="sim-kv"><tr v-for="f in st.kv" :key="f[0]"><th>{{ f[0] }}</th><td v-html="fmt(f[1])"></td></tr></table>
          <p v-if="st.n" class="sim-note" v-html="fmt(st.n)"></p></div>
        </template>
      </aside></div>
    </div>

    <details class="sim-log">
      <summary><Icon name="list" :size="15" /> Hodisalar jurnali <span>{{ log.length }}/{{ allMsgs.length }}</span><em v-if="col.p">qatorni bosing — xabar ichi ochiladi</em></summary>
      <div ref="logBody" class="sim-lb">
        <table>
          <thead><tr><th>#</th><th v-if="col.at">Vaqt</th><th>Qayerdan → qayerga</th><th>Turi</th><th>Mazmuni</th><th v-if="col.sz">Hajm</th></tr></thead>
          <tbody>
            <tr v-for="m in log" :key="m.n" :class="{ cur: m.si === idx, open: m.p }" @click="m.p && openInsp(m)">
              <td><span class="sim-no" :style="{ background: color(m.k) }">{{ m.n }}</span></td>
              <td v-if="col.at" class="mono">{{ m.at || '—' }}</td>
              <td>{{ lbl(m.f) }} → {{ lbl(m.t) }}</td>
              <td>{{ kindOf(m.k)[0] }}</td>
              <td class="mono">{{ m.i || m.l }}</td>
              <td v-if="col.sz" class="mono">{{ m.sz || '' }}</td>
            </tr>
            <tr v-if="!log.length"><td colspan="6" class="sim-none">Hali hech narsa yuborilmadi.</td></tr>
          </tbody>
        </table>
      </div>
    </details>

    <div v-if="inspMsg" class="sim-in" role="dialog" aria-label="Xabar ichi">
      <header>
        <span class="sim-no" :style="{ background: color(inspMsg.k) }">{{ inspMsg.n }}</span>
        <div><b>{{ inspMsg.l }}</b><small>{{ lbl(inspMsg.f) }} → {{ lbl(inspMsg.t) }} · {{ kindOf(inspMsg.k)[0] }}<template v-if="inspMsg.sz"> · {{ inspMsg.sz }}</template></small></div>
        <button type="button" class="ib" aria-label="Oldingi xabar" @click="stepInsp(-1)"><Icon name="chevL" /></button>
        <button type="button" class="ib" aria-label="Keyingi xabar" @click="stepInsp(1)"><Icon name="chevR" /></button>
        <button type="button" class="ib sim-in-x" aria-label="Yopish" @click="insp = null"><Icon name="x" /></button>
      </header>
      <div class="sim-in-b">
        <p v-if="inspMsg.i" class="sim-in-i" v-html="fmt(inspMsg.i)"></p>
        <table class="sim-pl"><tr v-for="(r, i) in inspMsg.p" :key="i" :class="{ sep: !r[0] && !r[1], note: !r[0] && r[1] }"><td><code>{{ r[0] || ' ' }}</code></td><td v-html="fmt(r[1])"></td></tr></table>
      </div>
    </div>
  </div>
</template>
