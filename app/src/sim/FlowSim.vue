<script setup>
// Oqim simulyatsiyasi: tugunlar orasida harakatlanuvchi xabarlar, ketma-ketlik ko‘rinishi,
// hodisalar jurnali va har bir xabarning ichini qatorma-qator tushuntiruvchi inspektor.
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import Icon from '../components/Icon.vue'
import SimControls from './SimControls.vue'
import { usePlayer, fmt, COLORS, reduced, plain } from './player.js'
import Scene3D from './three/Scene3D.vue'
import { canGL, pref } from './three/gl.js'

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
const log = ref([])
const active = ref(null)            // hozir harakatlanayotgan xabar
const arrived = ref(null)
function clearState() {
  for (const k in chips) delete chips[k]
  for (const k in marks) delete marks[k]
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
  if (o.mark) for (const [n, m] of Object.entries(o.mark)) { if (m) marks[n] = m; else delete marks[n] }
}
function jump(i) {
  clearState()
  hidePacket()
  for (let s = 0; s <= i; s++) {
    apply(steps.value[s])
    for (const m of msgsOf(s)) { log.value.push(m); apply(m) }
  }
  arrived.value = null
}

/* ---- geometriya ---- */
const stage = ref(null)
const packet = ref(null)
const trail = ref(null)
const box = reactive({ w: 720, h: 420 })
let ro
const tile = computed(() => (box.w < 430 ? 44 : box.w < 640 ? 52 : 62))
const pos = id => {
  const n = S.nodes[id], m = box.w < 520, r = tile.value / 2 + 6
  const x = ((m && n.mx != null ? n.mx : n.x) / 100) * box.w, y = ((m && n.my != null ? n.my : n.y) / 100) * box.h
  return { x: Math.max(r, Math.min(box.w - r, x)), y: Math.max(r, Math.min(box.h - tile.value / 2 - (n.sub ? 42 : 26), y)) }
}
// yorliq va belgilar sahnadan chiqib ketmasin: chetdagi tugunlarda ichkariga suriladi, pastda joy bo‘lmasa — tepaga
function fit() {
  if (!stage.value || view.value !== 'net') return
  const R = stage.value.getBoundingClientRect()
  if (!R.width) return
  stage.value.querySelectorAll('.sim-node').forEach(nd => {
    const ch = nd.querySelector('.sim-chips')
    if (ch) { ch.classList.remove('up'); if (ch.classList.contains('cp-b') && ch.getBoundingClientRect().bottom > R.bottom - 3) ch.classList.add('up') }
    nd.querySelectorAll(':scope > b, :scope > small, :scope > .sim-chips').forEach(e => {
      // joriy (ehtimol animatsiyadagi) surilishni ayirib, tabiiy joyidan hisoblaymiz
      const cur = parseFloat(getComputedStyle(e).translate) || 0
      const q = e.getBoundingClientRect(), l = q.left - cur, r = q.right - cur
      const dx = l < R.left + 5 ? R.left + 5 - l : r > R.right - 5 ? R.right - 5 - r : 0
      e.style.translate = dx ? `${dx}px 0` : ''
    })
  })
}
const fitSoon = () => nextTick(fit)
function seg(a, b) {
  // ikki yo‘nalish — ikki parallel “rels”: har biri o‘z tomoniga 6px surilgan
  const p = pos(a), q = pos(b)
  const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1
  const ux = dx / d, uy = dy / d, r = tile.value / 2 + 5, o = 6
  const ox = -uy * o, oy = ux * o
  return { x1: p.x + ux * r + ox, y1: p.y + uy * r + oy, x2: q.x - ux * (r + 4) + ox, y2: q.y - uy * (r + 4) + oy }
}
const hops = m => { const p = [m.f, ...(m.via || []), m.t]; const out = []; for (let i = 0; i < p.length - 1; i++) if (p[i] !== p[i + 1]) out.push([p[i], p[i + 1]]); return out }
const pairs = computed(() => {
  const seen = new Map()
  for (const m of allMsgs.value) for (const [a, b] of hops(m)) if (!seen.has(a + '>' + b)) seen.set(a + '>' + b, [a, b])
  return [...seen.values()]
})
const rails = computed(() => pairs.value.map(([a, b]) => ({ id: a + '>' + b, ...seg(a, b), on: active.value && active.value.h[0] === a && active.value.h[1] === b, c: active.value ? color(active.value.k) : null })))
const usedNodes = computed(() => { const u = new Set(); for (const m of allMsgs.value) { u.add(m.f); u.add(m.t); (m.via || []).forEach(v => u.add(v)) } for (const s of steps.value) (s.hl || []).forEach(h => u.add(h)); return u })
const focus = computed(() => {
  if (idx.value < 0 || done.value) return null
  const st = steps.value[idx.value]
  const s = new Set(st.hl || [])
  for (const m of msgsOf(idx.value)) { s.add(m.f); s.add(m.t); (m.via || []).forEach(v => s.add(v)) }
  return s.size ? s : null
})

/* ---- paket harakati ---- */
function hidePacket() { if (packet.value) packet.value.style.opacity = '0'; if (trail.value) trail.value.style.opacity = '0' }
async function fly3(m, ctx) {
  const path = hops(m), cn = kindOf(m.k)[1]
  for (const h of path.length ? path : [[m.f, m.f]]) { active.value = { ...m, h }; if ((await (s3.value.fly(h[0], h[1], cn, ctx) || ctx.sleep(900))) === false) return false }
  return true
}
function fly(m, ctx) {
  if (view.value === '3d' && s3.value && !reduced()) return fly3(m, ctx)
  const path = hops(m)
  const el = packet.value, tr = trail.value
  if (!path.length || !el || reduced() || view.value !== 'net' || !box.w) return ctx.sleep(path.length ? 420 : 250)
  el.style.setProperty('--c', color(m.k))
  if (tr) tr.style.stroke = color(m.k)
  return new Promise(res => {
    let i = 0, t = 0, last = performance.now()
    active.value = { ...m, h: path[0] }
    const frame = now => {
      if (!ctx.alive()) { hidePacket(); return res(false) }
      const g = seg(path[i][0], path[i][1])
      const len = Math.hypot(g.x2 - g.x1, g.y2 - g.y1)
      const dur = Math.max(900, Math.min(2200, len * 5.4))
      t += ((now - last) / dur) * ctx.speed.value
      last = now
      const e = Math.min(1, t)
      const k = e < .5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2
      const x = g.x1 + (g.x2 - g.x1) * k, y = g.y1 + (g.y2 - g.y1) * k
      el.style.opacity = '1'
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
      if (tr) {
        const back = Math.max(0, k - .35)
        tr.setAttribute('x1', g.x1 + (g.x2 - g.x1) * back); tr.setAttribute('y1', g.y1 + (g.y2 - g.y1) * back)
        tr.setAttribute('x2', x); tr.setAttribute('y2', y)
        tr.style.opacity = '.55'
      }
      if (t >= 1) {
        i++; t = 0
        if (i >= path.length) { setTimeout(hidePacket, 60); return res(true) }
        active.value = { ...m, h: path[i] }
      }
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  })
}
function pulse(id) { arrived.value = null; nextTick(() => { arrived.value = id }) }

/* ---- pleyer ---- */
const answers = reactive({})
let gateRes = null
const s3 = ref(null)
const { idx, playing, speed, done, atEnd, play, pause, next, prev, goTo, reset } = usePlayer({
  total: () => steps.value.length,
  jump,
  async enter(i, ctx) {
    apply(steps.value[i])
    if (!(await ctx.sleep(reduced() ? 60 : 800))) return
    for (const m of msgsOf(i)) {
      const ok = await fly(m, ctx)
      if (ok === false || !ctx.alive()) return
      active.value = null
      apply(m)
      log.value.push(m)
      pulse(m.t)
      scrollLogs()
      if (!(await ctx.sleep(m.p || m.i ? 760 : 520))) return
    }
  },
  dwell: i => { const st = steps.value[i]; const n = (st.d || '').length + (st.kv || []).length * 26; return Math.min(15000, Math.max(2600, n * 38)) },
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
const gl = canGL() && !reduced(), view = ref(gl && !pref.flat ? '3d' : 'net')
function look(v) { if (v !== view.value) { pause(); view.value = v; if (v !== 'seq') pref.flat = v === 'net' } }
function no3d() { if (view.value === '3d') view.value = 'net' }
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
watch([chips, vi], fitSoon, { deep: true })
function measure() {
  if (stage.value) { box.w = stage.value.clientWidth || box.w; box.h = stage.value.clientHeight || box.h }
  fitSoon()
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
  else if (e.key === 's') look(view.value === 'seq' ? (gl && !pref.flat ? '3d' : 'net') : 'seq')
}
let io
onMounted(() => {
  measure()
  ro = new ResizeObserver(measure)
  if (stage.value) ro.observe(stage.value)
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
  <div ref="root" class="sim" tabindex="0" @keydown="onKey">
    <header class="sim-h">
      <div class="sim-ttl"><span class="sim-tag"><Icon name="scene" :size="13" /> Simulyatsiya</span><b>{{ S.title }}</b></div>
      <div v-if="variants.length > 1" class="sim-vars" role="tablist" aria-label="Ssenariy">
        <button v-for="(v, i) in variants" :key="v.id" type="button" role="tab" :aria-selected="i === vi" :class="{ on: i === vi, bad: v.bad }" @click="setVariant(i)">{{ v.label }}</button>
      </div>
    </header>

    <div class="sim-g">
      <div class="sim-main">
        <div class="sim-top">
          <div class="sim-view" role="tablist" aria-label="Ko‘rinish">
            <button v-if="gl" type="button" role="tab" :aria-selected="view === '3d'" @click="look('3d')"><Icon name="cube" :size="14" /> 3D</button>
            <button type="button" role="tab" :aria-selected="view === 'net'" @click="look('net')"><Icon name="scene" :size="14" /> {{ gl ? '2D' : 'Sahna' }}</button>
            <button type="button" role="tab" :aria-selected="view === 'seq'" @click="look('seq')"><Icon name="seq" :size="14" /> Ketma-ketlik</button>
          </div>
          <div class="sim-leg"><span v-for="l in legend" :key="l.k"><i :style="{ background: l.c }"></i>{{ l.label }}</span></div>
        </div>

        <div v-if="view === '3d'" class="sim-3d">
          <Scene3D ref="s3" :nodes="nodes" :links="pairs" :used="usedNodes" :chips="chips" :marks="marks" :focus="focus" :active="active" :color="active ? color(active.k) : ''" :idle="idx < 0" @fail="no3d" />
          <button v-if="idx < 0" class="sim-go" type="button" @click="play"><Icon name="play" :size="18" /> Ishga tushirish</button>
        </div>
        <div v-show="view === 'net'" ref="stage" class="sim-stage" :class="{ idle: idx < 0 }">
          <svg class="sim-svg" :width="box.w" :height="box.h" aria-hidden="true">
            <line v-for="r in rails" :key="r.id" :x1="r.x1" :y1="r.y1" :x2="r.x2" :y2="r.y2" class="sim-rail" :class="{ on: r.on }" :style="r.on ? { stroke: r.c } : null" />
            <line ref="trail" class="sim-trail" />
          </svg>
          <template v-for="n in nodes" :key="n.id">
          <div v-if="usedNodes.has(n.id)" class="sim-node"
            :class="[{ dim: focus && !focus.has(n.id), hit: arrived === n.id }, marks[n.id] ? 'm-' + marks[n.id] : '']"
            :style="{ left: pos(n.id).x + 'px', top: pos(n.id).y - tile / 2 + 'px', '--t': tile + 'px', '--nc': n.c ? COLORS[n.c] : null }">
            <span class="sim-ic"><Icon :name="n.icon" :size="Math.round(tile * .5)" :stroke="1.7" /></span>
            <b>{{ n.label }}</b>
            <small v-if="n.sub">{{ n.sub }}</small>
            <TransitionGroup v-if="chips[n.id]" name="chip" tag="span" class="sim-chips" :class="'cp-' + (n.cp || 'b')">
              <span v-for="(v, k) in chips[n.id]" :key="k" class="sim-chip"><em v-if="!k.startsWith('_')">{{ k }}</em>{{ v }}</span>
            </TransitionGroup>
          </div>
          </template>
          <div ref="packet" class="sim-pk"><span v-if="active">{{ active.l }}</span></div>
          <button v-if="idx < 0" class="sim-go" type="button" @click="play"><Icon name="play" :size="18" /> Ishga tushirish</button>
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

        <ol class="sim-steps" aria-label="Qadamlar">
          <li v-for="(s, i) in steps" :key="i" :class="{ on: i === idx, past: i < idx || done }">
            <button type="button" :title="`${i + 1}. ${plain(s.t)}`" @click="goTo(i)"><span>{{ i + 1 }}</span><em>{{ plain(s.t) }}</em></button>
          </li>
        </ol>
        <SimControls :playing="playing" :done="done" :idx="idx" :at-end="atEnd" :speed="speed" @play="play" @next="next" @prev="prev" @reset="reset" @speed="v => (speed = pref.speed = v)" />
      </div>

      <div class="sim-dw"><aside ref="panel" class="sim-d" aria-live="polite">
        <template v-if="idx < 0">
          <p class="sim-k">Nimani ko‘ramiz</p>
          <h4>{{ V.title || S.title }}</h4>
          <p v-html="fmt(V.intro || S.intro)"></p>
          <table v-if="S.facts" class="sim-kv"><tr v-for="f in S.facts" :key="f[0]"><th>{{ f[0] }}</th><td v-html="fmt(f[1])"></td></tr></table>
          <div v-if="S.watch" class="sim-watch"><b><Icon name="eye" :size="14" /> Nimaga e’tibor bering</b><ul><li v-for="w in S.watch" :key="w" v-html="fmt(w)"></li></ul></div>
        </template>
        <template v-else-if="done && end">
          <p class="sim-k ok"><Icon name="check" :size="13" :stroke="3" /> Xulosa</p>
          <h4 v-html="fmt(end.t)"></h4>
          <p v-html="fmt(end.d)"></p>
          <table v-if="end.kv" class="sim-kv"><tr v-for="f in end.kv" :key="f[0]"><th>{{ f[0] }}</th><td v-html="fmt(f[1])"></td></tr></table>
          <div v-if="variants.length > 1" class="sim-more">
            <span>Boshqa ssenariyni ham ko‘ring:</span>
            <button v-for="(v, i) in variants" v-show="i !== vi" :key="v.id" type="button" class="btn btn-soft btn-sm" @click="setVariant(i)">{{ v.label }}</button>
          </div>
        </template>
        <template v-else-if="st">
          <p class="sim-k">{{ idx + 1 }}-qadam <span>/ {{ steps.length }}</span></p>
          <h4 v-html="fmt(st.t)"></h4>
          <p v-if="st.s" class="sim-s">{{ st.s }}</p>
          <p v-html="fmt(st.d)"></p>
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
          <p v-if="st.n" class="sim-note" v-html="fmt(st.n)"></p>
        </template>
      </aside></div>
    </div>

    <details class="sim-log" :open="col.p || col.at">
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
