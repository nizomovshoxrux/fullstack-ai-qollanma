<script setup>
import Txt from './Txt.vue'
// Kod ijrosi simulyatsiyasi: qatorma-qator bajarilish, chaqiruv steki, navbatlar, xotira va konsol.
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import Icon from '../components/Icon.vue'
import SimControls from './SimControls.vue'
import { pref } from './three/gl.js'
import Mini from './Mini.vue'
import { inject } from 'vue'
const sid = inject('simId', () => '')
import { usePlayer, fmt, COLORS, reduced, readMs } from './player.js'
import { highlight } from '../lib/highlight.js'

const props = defineProps({ scene: Object })
const emit = defineEmits(['finish'])
const S = props.scene
const variants = S.variants || [{ id: 'main', label: '', steps: S.steps, code: S.code }]
const vi = ref(0)
const V = computed(() => variants[vi.value])
const steps = computed(() => V.value.steps)
const code = computed(() => (V.value.code || S.code || '').replace(/\n$/, ''))
const lines = computed(() => {
  const html = highlight(code.value, S.lang || 'js')
  // teglar qatorlar orasida ochiq qolmasin (ko‘p qatorli kommentlar uchun)
  const out = []; let open = []
  for (const l of html.split('\n')) {
    let s = open.join('') + l
    const re = /<span[^>]*>|<\/span>/g; let m; const st = []
    while ((m = re.exec(l))) { if (m[0][1] === '/') st.pop(); else st.push(m[0]) }
    open = st
    out.push(s + '</span>'.repeat(st.length))
  }
  return out
})
const panels = computed(() => V.value.panels || S.panels)
const state = reactive({ p: {}, out: [] })
const line = ref(null)
const nextLine = ref(null)
const root = ref(null)
const grid = ref(null)

function fresh() { state.p = Object.fromEntries(panels.value.map(p => [p.id, []])); state.out = [] }
fresh()
function apply(op) {
  const [k, a, b, c, d] = op
  if (k === 'push') state.p[a].push({ id: b, label: c, c: d })
  else if (k === 'pop') state.p[a].splice(-(b || 1), b || 1)
  else if (k === 'move') { let it = null; for (const q of Object.values(state.p)) { const i = q.findIndex(x => x.id === a); if (i >= 0) [it] = q.splice(i, 1) } if (it) state.p[b].push(it) }
  else if (k === 'del') { for (const q of Object.values(state.p)) { const i = q.findIndex(x => x.id === a); if (i >= 0) q.splice(i, 1) } }
  else if (k === 'set') { for (const q of Object.values(state.p)) { const it = q.find(x => x.id === a); if (it) { it.label = b; if (c !== undefined) it.c = c; it.bump = (it.bump || 0) + 1 } } }
  else if (k === 'log') state.out.push({ t: a, c: b })
  else if (k === 'clear') state.p[a] = []
}
const lineOf = i => { const l = steps.value[i] && steps.value[i].line; return Array.isArray(l) ? l : l ? [l, l] : null }
function jump(i) {
  fresh()
  for (let s = 0; s <= i; s++) for (const op of steps.value[s].ops || []) apply(op)
  line.value = i >= 0 ? lineOf(i) : null
  nextLine.value = null
}

/* FLIP: element joyidan yangi joyiga “uchib” o‘tadi — stek va navbatlar orasidagi harakat ko‘rinadi */
function snapshot() {
  const m = new Map()
  if (grid.value) grid.value.querySelectorAll('[data-fid]').forEach(e => m.set(e.dataset.fid, e.getBoundingClientRect()))
  return m
}
async function mutate(fn) {
  const before = snapshot()
  fn()
  await nextTick()
  if (reduced() || !grid.value) return
  grid.value.querySelectorAll('[data-fid]').forEach(e => {
    const b = before.get(e.dataset.fid), a = e.getBoundingClientRect()
    if (!b) { // yangi element: bajarilayotgan kod qatoridan uchib chiqadi
      const src = line.value && codeEl.value && codeEl.value.querySelector(`[data-l="${line.value[0]}"]`), q = src && src.getBoundingClientRect(), C = codeEl.value && codeEl.value.getBoundingClientRect()
      if (!q || q.bottom < C.top || q.top > C.bottom) { e.animate([{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.7,.2,1)' }); return }
      const x = q.left + Math.min(q.width, C.width) * .5 - (a.left + a.width / 2), y = q.top + q.height / 2 - (a.top + a.height / 2)
      e.style.zIndex = 5; e.style.position = 'relative'
      e.animate([{ opacity: 0, transform: `translate(${x}px,${y}px) scale(.6)`, filter: 'brightness(1.9)' }, { opacity: 1, offset: .22, transform: `translate(${x * .86}px,${y * .86 - 14}px) scale(1.04)`, filter: 'brightness(1.7)' }, { transform: 'none', filter: 'none', opacity: 1 }], { duration: 950, easing: 'cubic-bezier(.45,.05,.2,1)' }).onfinish = () => { e.style.zIndex = '' }
      return
    }
    const dx = b.left - a.left, dy = b.top - a.top
    if (Math.abs(dx) + Math.abs(dy) > 2) e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 820, easing: 'cubic-bezier(.45,.05,.2,1)' })
  })
}

const answers = reactive({})
let gateRes = null
const { idx, playing, speed, done, atEnd, play, pause, next, prev, goTo, reset } = usePlayer({
  total: () => steps.value.length,
  jump,
  async enter(i, ctx) {
    line.value = lineOf(i)
    if (!(await ctx.sleep(reduced() ? 60 : 320))) return
    for (const op of steps.value[i].ops || []) {
      await mutate(() => apply(op))
      if (!(await ctx.sleep(op[0] === 'log' ? 420 : op[0] === 'push' || op[0] === 'move' ? 900 : 560))) return
    }
  },
  dwell: i => { const st = steps.value[i]; return readMs((st.d || '').length, 1800) },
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
function setVariant(i) { vi.value = i; fresh(); reset(); nextTick(() => { if (!reduced()) play() }) }
const st = computed(() => (idx.value >= 0 ? steps.value[idx.value] : null))
const end = computed(() => V.value.end || S.end)
function onKey(e) {
  if (e.target.closest('input,select,textarea') || e.ctrlKey || e.metaKey || e.altKey) return
  if (e.key === ' ' || e.key === 'k') { e.preventDefault(); play() }
  else if (e.key === 'ArrowRight') { e.preventDefault(); next() }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); prev() }
  else if (e.key === 'r') reset()
}
const codeEl = ref(null)
watch(line, l => { if (!l || !codeEl.value) return; const el = codeEl.value.querySelector(`[data-l="${l[0]}"]`); if (!el) return; const c = codeEl.value; const y = el.offsetTop; if (y < c.scrollTop + 20 || y > c.scrollTop + c.clientHeight - 44) c.scrollTo({ top: y - c.clientHeight / 2, behavior: reduced() ? 'auto' : 'smooth' }) })
let io
onMounted(() => { io = new IntersectionObserver(([e]) => { if (!e.isIntersecting && playing.value) pause() }, { threshold: .05 }); io.observe(root.value) })
onBeforeUnmount(() => io && io.disconnect())
</script>

<template>
  <div ref="root" class="sim sim-tr" tabindex="0" @keydown="onKey">
    <header class="sim-h">
      <Mini v-if="sid()" :id="sid()" /><div class="sim-ttl"><span class="sim-tag"><Icon name="code" :size="13" /> Kod ijrosi</span><b>{{ S.title }}</b></div>
      <div v-if="variants.length > 1" class="sim-vars" role="tablist" aria-label="Misol">
        <button v-for="(v, i) in variants" :key="v.id" type="button" role="tab" :aria-selected="i === vi" :class="{ on: i === vi, bad: v.bad }" @click="setVariant(i)">{{ v.label }}</button>
      </div>
    </header>
    <div ref="grid" class="tr-g">
      <div class="tr-code">
        <div class="tr-ch"><span>{{ V.file || S.file || 'kod.js' }}</span><span v-if="line" class="tr-cur">→ {{ line[0] }}-qator</span></div>
        <div class="code tr-hl"><pre ref="codeEl"><code><span v-for="(l, i) in lines" :key="i" class="tr-l" :data-l="i + 1" :class="{ on: line && i + 1 >= line[0] && i + 1 <= line[1] }"><i>{{ i + 1 }}</i><span v-html="l || ' '"></span></span></code></pre></div>
      </div>
      <div class="tr-side">
        <section v-for="p in panels" :key="p.id" class="tr-p" :class="['t-' + (p.type || 'list')]" :style="{ '--pc': COLORS[p.c || 'blue'] }">
          <h5>{{ p.label }} <small v-if="p.hint">{{ p.hint }}</small></h5>
          <div class="tr-items">
            <span v-for="it in (p.type === 'stack' ? [...state.p[p.id]].reverse() : state.p[p.id])" :key="it.id" :data-fid="it.id" class="tr-it" :class="{ bump: it.bump }" :style="it.c ? { '--pc': COLORS[it.c] } : null"><span :key="it.bump || 0">{{ it.label }}</span></span>
            <span v-if="!state.p[p.id].length" class="tr-em">bo‘sh</span>
          </div>
        </section>
        <section v-if="S.console !== false" class="tr-p tr-out">
          <h5><Icon name="terminal" :size="13" /> Konsol</h5>
          <div class="tr-con"><div v-for="(o, i) in state.out" :key="i" :class="o.c">{{ o.t }}</div><span v-if="!state.out.length" class="tr-em">—</span></div>
        </section>
      </div>
    </div>
    <div class="tr-foot">
      <div class="tr-say" aria-live="polite">
        <template v-if="idx < 0"><Txt :s="V.intro || S.intro" /><ul v-if="S.watch"><li v-for="w in S.watch" :key="w" v-html="fmt(w)"></li></ul></template>
        <template v-else-if="done && end"><p class="sim-k ok"><Icon name="check" :size="13" :stroke="3" /> Xulosa</p><h4 v-html="fmt(end.t)"></h4><Txt :s="end.d" />
          <div v-if="variants.length > 1" class="sim-more"><button v-for="(v, i) in variants" v-show="i !== vi" :key="v.id" type="button" class="btn btn-soft btn-sm" @click="setVariant(i)">{{ v.label }}</button></div></template>
        <template v-else-if="st">
          <p class="sim-k">{{ idx + 1 }}-qadam <span>/ {{ steps.length }}</span></p>
          <h4 v-if="st.t" v-html="fmt(st.t)"></h4>
          <Txt :s="st.d" />
          <div v-if="st.ask" class="sim-ask">
            <b><Icon name="bulb" :size="15" /> <span v-html="fmt(st.ask.q)"></span></b>
            <button v-for="(o, k) in st.ask.o" :key="k" type="button" :disabled="answers[akey(idx)] != null" :class="answers[akey(idx)] != null ? (k === st.ask.a ? 'ok' : k === answers[akey(idx)] ? 'no' : '') : ''" @click="answer(idx, k)" v-html="fmt(o)"></button>
            <p v-if="answers[akey(idx)] != null" v-html="(answers[akey(idx)] === st.ask.a ? '<b class=ok>To‘g‘ri.</b> ' : '<b class=no>Aslida boshqacha.</b> ') + fmt(st.ask.w)"></p>
          </div>
        </template>
      </div>
      <div class="tr-prog" aria-hidden="true"><i v-for="(s, i) in steps" :key="i" :class="{ past: i <= idx || done }"></i></div>
      <SimControls :playing="playing" :done="done" :idx="idx" :at-end="atEnd" :speed="speed" @play="play" @next="next" @prev="prev" @reset="reset" @speed="v => (speed = pref.speed = v)" />
    </div>
  </div>
</template>
