<script setup>
import Txt from './Txt.vue'
// Oqim simulyatsiyasi: tugunlar orasida harakatlanuvchi xabarlar, ketma-ketlik ko‘rinishi,
// hodisalar jurnali va har bir xabarning ichini qatorma-qator tushuntiruvchi inspektor.
import { ref, reactive, shallowRef, computed, watch, inject, onMounted, onBeforeUnmount, nextTick } from 'vue'
import Icon from '../components/Icon.vue'
import SimControls from './SimControls.vue'
import SimSteps from './SimSteps.vue'
import Savol from './Savol.vue'
import { usePlayer, useSahna, fmt, COLORS, reduced } from './player.js'
import Kino from './kino/Kino.vue'
import Tekis from './kino/Tekis.vue'
import Ketma from './kino/Ketma.vue'
import { pref, canGL } from './three/gl.js'
import { GLOSSARY, loadGlossary, refFor, defHtml } from '../lib/terms.js'
import { surat } from './dunyo/turlar.js'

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
const k3 = ref(null), k2 = ref(null), kn = computed(() => (mode.value === '2d' ? k2.value : k3.value)), busy = ref('')
const isEnc = m => m.enc ?? /shifrlangan/i.test(kindOf(m.k)[0])
async function fly(m, ctx) {
  const K = kn.value, path = hops(m), info = { l: m.l, i: m.i || (m.p && m.p.find(r => r[0]) ? m.p.find(r => r[0])[0] : ''), c: kindOf(m.k)[1], x: m.x, enc: isEnc(m), icon: m.ic }
  active.value = { ...m, h: path[0] || [m.f, m.f] }
  if (view.value === 'seq' && !reduced()) return ctx.sleep(path.length ? 1120 : 1000)
  if (!K || reduced() || !K.live()) return ctx.sleep(path.length ? 420 : 250)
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
const answers = reactive({}), stage = ref(null), topEl = ref(null), head = ref(58)
/** tepadagi tugma va izohlar ikki qatorga tushsa, qurilmalar ularning ostida qolmaydi */
let topRo
onMounted(() => { topRo = new ResizeObserver(() => { if (topEl.value) head.value = Math.max(58, topEl.value.offsetHeight + 20) }); topRo.observe(topEl.value) })
onBeforeUnmount(() => topRo && topRo.disconnect())
const akey = i => vi.value + ':' + i
const P = usePlayer({
  total: () => steps.value.length,
  jump,
  read: i => { const s = steps.value[i]; return (s.d || '').length + (s.kv || []).length * 26 },
  ask: i => steps.value[i].ask,
  answered: i => answers[akey(i)] != null,
  async enter(i, ctx) {
    const L = msgsOf(i), net = () => (view.value === 'net' ? kn.value : null)
    picked.value = ''; keep = false
    if (net() && !reduced() && !(await net().tayyor(ctx))) return          // sahna yuklanmaguncha harakat boshlanmaydi
    apply(steps.value[i])
    if (net()) { net().echo(null); net().look(L.length ? [L[0].f, L[0].t] : focus.value ? [...focus.value] : null); net().touch(L.length ? [L[0].f] : [...(focus.value || [])]) }
    if (!(await ctx.sleep(reduced() ? 60 : L.length ? 140 : 1100))) return
    for (const m of L) {
      for (;;) {                                                            // sahna ekrandan chiqib, harakat uzilib qolsa — shu xabar qaytadan yuriladi
        const ok = await fly(m, ctx)
        if (!ctx.alive()) return
        if (ok !== false) break
        if (!(await ctx.go()) || (net() && !(await net().tayyor(ctx)))) return
      }
      active.value = null
      apply(m)
      log.value.push(m)
      scrollLogs()
      if (!(await ctx.sleep(m === L[L.length - 1] ? 380 : 560))) return
    }
    if (net()) net().echo(L.filter(m => !m.x).map(m => ({ c: kindOf(m.k)[1], h: hops(m) })))
  },
})
const { idx, done, asking, goTo, reset } = P, see = useSahna(P, stage)
const play = () => { P.play(); see() }
watch(done, d => { if (d) emit('finish') })
const answer = k => { if (answers[akey(idx.value)] == null) answers[akey(idx.value)] = k }
function setVariant(i) { reset(); vi.value = i; reset(); nextTick(() => { if (!reduced()) play() }) }

/* ---- ko‘rinish: sahna yoki ketma-ketlik ---- */
const gl = canGL() && !reduced(), view = ref('net'), mode = ref(gl && !pref.flat ? '3d' : '2d')
function look(v) { view.value = v === 'seq' ? 'seq' : 'net'; if (v === '2d' || v === '3d') { mode.value = v; pref.flat = v === '2d' } }
// panelni bosish: bu qurilma nima, hozir unda nima bor, qaysi xabarlar o‘tdi
const picked = ref('')
let keep = false // panel yopilgach simulyatsiya o‘zi davom etsinmi
const hold = () => { if (P.playing.value && !P.paused.value) { keep = true; P.pause() } }, free = () => { if (keep) { keep = false; P.resume() } }
const simId = inject('simId', () => ''), izoh = shallowRef({}) // har qurilmaning “bu nima, shu yerda nima ish qiladi” izohi
onMounted(() => { loadGlossary(); import('./qismlar.js').then(m => { izoh.value = m.default[simId()] || {} }, () => {}) })
const nodeInfo = computed(() => {
  const n = S.nodes[picked.value]; if (!n) return null
  const nm = [n.label, n.sub].filter(Boolean).map(x => x.toLowerCase()), G = (GLOSSARY.value || []).filter(x => x.k), g = G.find(x => x.k.some(k => nm.some(q => q === k.toLowerCase()))) || G.find(x => x.k.some(k => k.length > 3 && nm[0].split(/[ ,()]+/).includes(k.toLowerCase())))
  return { ...n, id: picked.value, def: izoh.value[picked.value] || n.d ? fmt(izoh.value[picked.value] || n.d) : g ? defHtml(refFor(g, 1)[2]) : '', ms: log.value.filter(m => m.f === picked.value || m.t === picked.value) }
})
// 2D’da tanlangan karta pastda bo‘lsa, izoh uni yopib qo‘ymasligi uchun tepada chiqadi
const tepada = ref(false)
watch(picked, () => { tepada.value = false; nextTick(() => { const v = stage.value, e = v && v.querySelector('.tk-n.pick'), k = v && v.querySelector('.sim-iz'); if (!e || !k) return; const a = k.getBoundingClientRect(), b = e.getBoundingClientRect(); const past = b.bottom - a.top, yuqori = v.getBoundingClientRect().top + head.value + 4 + a.height - b.top; tepada.value = Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && past > -12 && yuqori < past }) })
function pickNode(id) { picked.value = picked.value === id ? '' : id; if (picked.value) { hold(); kn.value && kn.value.look([id]) } else { kn.value && kn.value.look(focus.value ? [...focus.value] : null); free() } }
// boshlashdan oldingi tanishtiruv: shu ssenariyda qatnashadigan qurilmalar
const qismlar = computed(() => nodes.filter(n => usedNodes.value.has(n.id) && izoh.value[n.id])), keng = typeof matchMedia === 'undefined' || matchMedia('(min-width: 700px)').matches
function korsat(id) { if (view.value === 'seq') look('net'); pickNode(id); if (picked.value) see() }
const logBody = ref(null)
const lanes = computed(() => {
  const list = S.seq || (() => { const o = []; for (const m of allMsgs.value) for (const n of [m.f, m.t]) if (!o.includes(n)) o.push(n); return o })()
  return list.filter(id => allMsgs.value.some(m => m.f === id || m.t === id)).map(id => ({ id, ...S.nodes[id] }))
})
function scrollLogs() { nextTick(() => { if (logBody.value) logBody.value.scrollTop = logBody.value.scrollHeight }) }

/* ---- inspektor ---- */
const insp = ref(null)
const inspMsg = computed(() => (insp.value ? allMsgs.value.find(m => m.n === insp.value) : null))
function closeInsp() { insp.value = null; free() }
function openInsp(m) { hold(); insp.value = m.n; nextTick(() => { const b = root.value && root.value.querySelector('.sim-in-x'); b && b.focus() }) }
function stepInsp(d) { const a = allMsgs.value.filter(m => m.p); const i = a.findIndex(m => m.n === insp.value); const x = a[(i + d + a.length) % a.length]; if (x) insp.value = x.n }

/* ---- klaviatura va ko‘rinib turish ---- */
const root = ref(null)
function onKey(e) {
  if (e.target.closest('input,select,textarea') || e.ctrlKey || e.metaKey || e.altKey) return
  if (insp.value) { if (e.key === 'Escape') { closeInsp(); e.preventDefault() } return }
  if (e.key === ' ' && e.target.closest('button,a,summary')) return   // fokusdagi tugmaning o‘zi ishlaydi
  if (e.key === ' ' || e.key === 'k') { e.preventDefault(); play() }
  else if (e.key === 'ArrowRight') { e.preventDefault(); P.next() }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); P.prev() }
  else if (e.key === 'r') reset()
  else if (e.key === 's') look(view.value === 'seq' ? 'net' : 'seq')
}
const st = computed(() => (idx.value >= 0 ? steps.value[idx.value] : null))
// jurnalda faqat bor ma’lumot ustunlari ko‘rinsin; vaqt ham, ichki matn ham bo‘lmasa, jurnal yig‘ilgan turadi
const col = computed(() => ({ at: allMsgs.value.some(m => m.at), sz: allMsgs.value.some(m => m.sz), p: allMsgs.value.some(m => m.p) }))
const lastMsg = computed(() => { const m = log.value[log.value.length - 1]; return m && idx.value >= 0 && m.si === idx.value ? m : null })
// savol sahna ustida ochiladi; javob berilgach matn yonida izohi bilan qoladi
const asked = computed(() => !!(st.value && st.value.ask && answers[akey(idx.value)] != null && !asking.value))
const panel = ref(null)
watch([asked, idx], () => nextTick(() => { if (panel.value) panel.value.scrollTop = 0 }))
const end = computed(() => V.value.end || S.end)
const legend = computed(() => { const u = new Set(allMsgs.value.map(m => m.k)); return Object.entries(S.kinds || {}).filter(([k]) => u.has(k)).map(([k, v]) => ({ k, label: v[0], c: COLORS[v[1]] })) })
const lbl = id => (S.nodes[id] ? S.nodes[id].label : id)
defineExpose({ play, pause: P.pause })
</script>

<template>
  <div ref="root" class="sim sim-fl" :class="{ many: nodes.length > 5, much: nodes.length > 7 }" tabindex="0" @keydown="onKey">
    <header class="sim-h">
      <div class="sim-ttl"><span class="sim-tag"><Icon name="scene" :size="13" /> Simulyatsiya</span><b>{{ S.title }}</b></div>
      <div v-if="variants.length > 1" class="sim-vars" role="tablist" aria-label="Ssenariy">
        <button v-for="(v, i) in variants" :key="v.id" type="button" role="tab" :aria-selected="i === vi" :class="{ on: i === vi, bad: v.bad }" @click="setVariant(i)">{{ v.label }}</button>
      </div>
    </header>

    <div class="sim-g">
      <div class="sim-main">
        <div ref="stage" class="sim-vw">
        <div ref="topEl" class="sim-top">
          <div class="sim-view" role="tablist" aria-label="Ko‘rinish">
            <button v-if="gl" type="button" role="tab" :aria-selected="view === 'net' && mode === '3d'" @click="look('3d')">3D</button>
            <button type="button" role="tab" :aria-selected="view === 'net' && mode === '2d'" @click="look('2d')">2D</button>
            <button type="button" role="tab" :aria-selected="view === 'seq'" @click="look('seq')">Sxema</button>
          </div>
          <div class="sim-leg"><span v-for="l in legend" :key="l.k"><i :style="{ background: l.c }"></i>{{ l.label }}</span></div>
        </div>
        <div v-show="view === 'net'" class="sim-kn">
          <Tekis v-if="mode === '2d'" ref="k2" :nodes="nodes" :links="pairs" :used="usedNodes" :chips="chips" :marks="marks" :uis="uis" :focus="focus" :rows="rows" :idle="idx < 0" :busy="busy" :picked="picked" :cap="st ? fmt(st.t) : ''" @pick="pickNode">
            <button v-if="idx < 0" class="kn-go" type="button" @click="play"><Icon name="play" :size="18" /> O‘ynatish</button>
          </Tekis>
          <Kino v-else ref="k3" mode="3d" :nodes="nodes" :links="pairs" :used="usedNodes" :chips="chips" :marks="marks" :uis="uis" :focus="focus" :feed="feed" :rows="rows" :idle="idx < 0" :busy="busy" :picked="picked" :head="head" :foot="idx < 0 ? 84 : 50" :cap="st ? fmt(st.t) : ''" @pick="pickNode" @flat="mode = '2d'">
            <button v-if="idx < 0" class="kn-go" type="button" @click="play"><Icon name="play" :size="18" /> O‘ynatish</button>
          </Kino>
        </div>

        <Ketma v-if="view === 'seq'" :lanes="lanes" :steps="steps" :msgs="allMsgs" :idx="idx" :done="done" :past="log.length" :active="active ? active.n : 0" :marks="marks" :color="color" @go="goTo" @open="openInsp" @pick="pickNode" />
        <div v-if="nodeInfo && !asking" :key="nodeInfo.id" class="sim-iz" :class="{ up: tepada }" :style="tepada ? { top: head + 4 + 'px' } : null" role="status"><b>{{ nodeInfo.label }}<small v-if="nodeInfo.sub">{{ nodeInfo.sub }}</small></b><p v-if="nodeInfo.def" v-html="nodeInfo.def"></p><button type="button" aria-label="Izohni yopish" @click="pickNode(nodeInfo.id)"><Icon name="x" :size="15" :stroke="2.4" /></button></div>
        <Savol v-if="asking && st" :key="akey(idx)" :q="st.ask" :a="answers[akey(idx)]" :P="P" @answer="answer" />
        </div>

        <div class="sim-bar">
        <SimControls :P="P" :see="see" />
        <SimSteps :P="P" :steps="steps" :see="see" />
        </div>
      </div>

      <div class="sim-dw"><aside ref="panel" class="sim-d" aria-live="polite">
        <div v-if="nodeInfo && (nodeInfo.ms.length || chips[nodeInfo.id])" class="sim-nd">
          <header><Icon :name="nodeInfo.icon" :size="20" /><b>{{ nodeInfo.label }}<small>{{ nodeInfo.ms.length ? 'olgan va yuborgan xabarlari' : 'hozirgi holati' }}</small></b><button type="button" class="ib" aria-label="Yopish" @click="pickNode(nodeInfo.id)"><Icon name="x" /></button></header>
          <table v-if="chips[nodeInfo.id]" class="sim-kv"><tr v-for="(v, k) in chips[nodeInfo.id]" :key="k"><th>{{ String(k).startsWith('_') ? 'holat' : k }}</th><td>{{ v }}</td></tr></table>
          <button v-for="m in nodeInfo.ms" :key="m.n" type="button" class="sim-msg" :style="{ '--c': color(m.k) }" :disabled="!m.p" @click="openInsp(m)"><span class="sim-ml">{{ m.l }}</span><span class="sim-mr">{{ lbl(m.f) }} → {{ lbl(m.t) }}</span></button>
        </div>
        <template v-if="idx < 0">
          <div class="sim-dl"><p class="sim-k">Nimani ko‘ramiz</p>
          <h4>{{ V.title || S.title }}</h4>
          <Txt :s="V.intro || S.intro" /></div>
          <div v-if="S.facts || S.watch" class="sim-dr">
          <table v-if="S.facts" class="sim-kv"><tr v-for="f in S.facts" :key="f[0]"><th>{{ f[0] }}</th><td v-html="fmt(f[1])"></td></tr></table>
          <div v-if="S.watch" class="sim-watch"><b><Icon name="eye" :size="14" /> Nimaga e’tibor bering</b><ul><li v-for="w in S.watch" :key="w" v-html="fmt(w)"></li></ul></div></div>
          <details v-if="qismlar.length" class="sim-qs" :open="keng">
            <summary><Icon name="chevD" :size="15" /> Sahnadagi qurilmalar <span>{{ qismlar.length }} ta</span><em>bossangiz, sahnada ko‘rsatadi</em></summary>
            <ul><li v-for="n in qismlar" :key="n.id"><button type="button" :aria-pressed="picked === n.id" @click="korsat(n.id)"><img :src="surat(n.icon, n.c)" alt="" loading="lazy" decoding="async"><span><b>{{ n.label }}</b><span v-html="fmt(izoh[n.id])"></span></span></button></li></ul>
          </details>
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
          <div v-if="asked || lastMsg || st.kv || st.n" class="sim-dr">
          <div v-if="asked" class="sim-ask"><b><Icon name="bulb" :size="15" /> <span v-html="fmt(st.ask.q)"></span></b><p v-html="'<b class=ok>' + fmt(st.ask.o[st.ask.a]) + '.</b> ' + fmt(st.ask.w)"></p></div>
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
        <button type="button" class="ib sim-in-x" aria-label="Yopish" @click="closeInsp()"><Icon name="x" /></button>
      </header>
      <div class="sim-in-b">
        <p v-if="inspMsg.i" class="sim-in-i" v-html="fmt(inspMsg.i)"></p>
        <table class="sim-pl"><tr v-for="(r, i) in inspMsg.p" :key="i" :class="{ sep: !r[0] && !r[1], note: !r[0] && r[1] }"><td><code>{{ r[0] || ' ' }}</code></td><td v-html="fmt(r[1])"></td></tr></table>
      </div>
    </div>
  </div>
</template>
