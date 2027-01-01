<script setup>
// Sahna: 3D qurilmalar (world3.js) yoki WebGL bo‘lmasa — jonli panellar (world.js). Yozuvlar har ikkisida ham HTML: doim tiniq.
import { ref, shallowRef, computed, watch, inject, onMounted, onBeforeUnmount, nextTick } from 'vue'
import Icon from '../../components/Icon.vue'
import Body from './Body.vue'
import { World, TINT } from './world.js'
import { reduced } from '../ekran.js'
import { canGL, claim, release } from '../three/gl.js'
const props = defineProps({ nodes: Array, links: Array, used: Object, chips: Object, marks: Object, uis: Object, focus: Object, feed: Object, rows: Object, idle: Boolean, busy: String, picked: String, foot: { type: Number, default: 26 }, head: { type: Number, default: 14 }, h: Number, clickable: { type: Boolean, default: true }, cap: String })
const emit = defineEmits(['ready', 'pick'])
const host = ref(null), back = ref(null), front = ref(null), pk = ref(null), wall = ref(null), w = shallowRef(null), els = {}
const d3 = ref(false), moved = ref(false), msg = ref(null), stopBy = ref(''), narrow = ref(false), hit = ref(null), on = ref(false), cvk = ref(0)
const big = inject('simBig', null), isBig = computed(() => !!(big && big.value)), toggleBig = () => (big.value = !big.value)
const shown = computed(() => props.nodes.filter(n => !props.used || props.used.has(n.id)))
const tint = c => TINT[c] || TINT.blue
const SCREEN = /^(browser|panel|tiles|swatch|bars|gauge|curve|code|braces|type|phone|chat|mail|mailS|bell|terminal|play|bug|hood|radar|user|eye)$/
const rowsOf = n => { const r = (props.rows && props.rows[n.id]) || 0; return r }
let io, ro, vis = false, mod = null, making = false, dead = false
/* ---------- dunyoni yaratish va bo‘shatish ---------- */
const api = { onScreen: () => vis, drop }
async function make() {
  if (w.value || making || dead || !host.value || !host.value.clientWidth) return; making = true
  try { if (d3.value) { mod = mod || await import('./world3.js'); if (dead || !host.value) return } w.value = new (d3.value ? mod.World3 : World)(host.value, back.value, front.value, { foot: props.foot, head: props.head, tint, moved: v => (moved.value = v) }) } catch (e) { if (d3.value) { d3.value = false; cvk.value++; await nextTick(); making = false; return make() } throw e } finally { making = false }
  if (d3.value) claim(api); layout(true); feedAll(); if (vis && !reduced()) w.value.start(); on.value = true; emit('ready')
}
function drop() { const s = w.value; if (!s) return; s.dispose(); w.value = null; on.value = false; release(api); cvk.value++ }
const lost = e => { e.preventDefault(); drop(); if (!dead) setTimeout(() => vis && make(), 500) }
function layout(snap) {
  const s = w.value; if (!s || !host.value || !host.value.clientWidth) return
  s.resize(); narrow.value = host.value.clientWidth < 560; s.o.foot = props.foot; s.o.head = props.head
  s.setNodes(shown.value.map(n => ({ ...n, rows: rowsOf(n) })), props.links || [], narrow.value)
  for (const n of shown.value) s.el(n.id, els[n.id])
  s.idle = props.idle; s.frame(props.focus ? [...props.focus] : null); if (snap) s.snap(); if (!s.on) s.still()
}
/* ---------- qurilma ekrani va holati ---------- */
function feedOne(n) { const s = w.value; if (!s || !d3.value) return; const f = (props.feed && props.feed[n.id]) || {}; s.info(n.id, { title: n.label, sub: n.url || n.sub || '', rows: (props.uis && props.uis[n.id]) || null, mark: (props.marks && props.marks[n.id]) || '', wait: f.tx > f.rx ? 1 : 0, log: f.hist || [], count: f.rx != null ? f.rx - f.tx + 1 : 1 }) }
const feedAll = () => shown.value.forEach(feedOne)
watch(() => [props.feed, props.marks, props.uis], feedAll, { deep: true, flush: 'post' })
/* ---------- tashqaridan boshqarish ---------- */
const SCR = '01#%&$@/\\{}<>*+=abcdef'
function scramble(t) { let s = ''; for (const c of String(t)) s += c === ' ' ? ' ' : SCR[(Math.random() * SCR.length) | 0]; return s }
let scr = null
function show(m) { clearInterval(scr); scr = null; msg.value = { ...m }; if (m.enc) { const tx = m.i || m.l; msg.value.i = scramble(tx).slice(0, 34); scr = setInterval(() => { if (msg.value) msg.value = { ...msg.value, i: scramble(tx).slice(0, 34) } }, 90) } return nextTick() }
function hide() { clearInterval(scr); scr = null }
async function fly(a, b, m, ctx, o = {}) {
  const s = w.value; if (!s || !s.on || reduced()) return null
  stopBy.value = typeof m.x === 'string' ? m.x : ''
  if (o.first !== false) { await show(m); pk.value.style.opacity = 0 }
  const r = await s.fly(a, b, { c: tint(m.c), stop: !!m.x, enc: !!m.enc, first: o.first, last: o.last }, ctx, pk.value, wall.value)
  if (o.last !== false || m.x) hide()
  if (r && !m.x) { hit.value = null; nextTick(() => (hit.value = b)) }
  return r
}
async function work(a, m, ctx) { const s = w.value; if (!s || !s.on || reduced()) return null; await show(m); pk.value.style.opacity = 0; const r = await s.work(a, { c: tint(m.c), ms: m.ms || 1700 }, ctx, pk.value); hide(); return r }
function look(ids, snap) { const s = w.value; if (!s) return; s.frame(ids); if (snap || reduced() || !s.on) { s.snap(); if (!s.on) s.still() } }
function clear() { if (pk.value) pk.value.style.opacity = 0; if (wall.value) wall.value.classList.remove('on', 'hit'); hide(); hit.value = null; if (w.value) { w.value.flows.length = 0; w.value.dots.length = 0 } }
defineExpose({ fly, work, look, clear, live: () => !!(w.value && w.value.on), world: () => w.value })

watch(() => [props.links, shown.value], () => nextTick(() => { layout(false); feedAll() }))
watch(() => [props.idle, props.foot], () => { if (w.value) { w.value.idle = props.idle; w.value.o.foot = props.foot; if (props.idle) w.value.frame(null) } })
/* ---------- sichqoncha: surish, yaqinlashtirish, bosish ---------- */
let drag = null, justDragged = 0
const dn = e => { if (e.button || e.target.closest('button:not(.kn-n)')) return; drag = { x: e.clientX, y: e.clientY, m: false, id: e.pointerId } }
const mv = e => {
  const s = w.value; if (!s) return
  if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.m && Math.hypot(dx, dy) < 6) return; if (!drag.m) { drag.m = true; try { host.value.setPointerCapture(drag.id) } catch {} } s.pan(dx, e.pointerType === 'touch' ? 0 : dy); drag.x = e.clientX; drag.y = e.clientY; if (!s.on) s.still(); return }
  if (e.pointerType === 'mouse') { const r = host.value.getBoundingClientRect(); s.par.tx = -((e.clientX - r.left) / r.width - .5) * 2; s.par.ty = -((e.clientY - r.top) / r.height - .5) * 2 }
}
const up = () => { const m = drag && drag.m; drag = null; if (m) justDragged = performance.now() }
const pick = id => { if (performance.now() - justDragged < 250) return; emit('pick', id) }
const lv = () => { if (w.value) w.value.par.tx = w.value.par.ty = 0 }
const wh = e => { if (!(e.ctrlKey || e.metaKey) || !w.value) return; e.preventDefault(); w.value.zoom(Math.exp(-e.deltaY * .004)) }
onMounted(() => {
  io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { if (!w.value) make(); else { if (d3.value) claim(api); layout(true); if (!reduced()) w.value.start() } } else if (w.value) w.value.stop() }, { rootMargin: '60px 0px' }); io.observe(host.value)
  ro = new ResizeObserver(() => { const s = w.value; if (!s) return vis && make(); const a = s.W; s.resize(); layout(a !== s.W); if (vis && !s.on && !reduced()) s.start() }); ro.observe(host.value)
  host.value.addEventListener('wheel', wh, { passive: false })
})
onBeforeUnmount(() => { dead = true; io.disconnect(); ro.disconnect(); hide(); release(api); if (w.value) { w.value.dispose(); w.value = null } })
</script>
<template>
  <div ref="host" class="kn" :class="{ idle, focusing: !!focus, d3, on, narrow }" :style="h ? { height: h + 'px' } : null" @pointerdown="dn" @pointermove="mv" @pointerup="up" @pointercancel="up" @pointerleave="lv">
    <canvas :key="'b' + cvk" ref="back" class="kn-c" @webglcontextlost="lost"></canvas>
    <component :is="clickable ? 'button' : 'div'" v-for="n in shown" :key="n.id" :ref="e => { els[n.id] = e && (e.$el || e); w && w.el(n.id, els[n.id]) }" :type="clickable ? 'button' : null" class="kn-n"
      :class="[{ dim: focus && !focus.has(n.id), hit: hit === n.id, busy: busy === n.id, pick: picked === n.id }, marks && marks[n.id] ? 'm-' + marks[n.id] : '']" :style="{ '--c': tint(n.c) }" @click="clickable && pick(n.id)">
      <span class="kn-h"><span class="kn-i"><Icon :name="n.icon" :size="21" :stroke="1.8" /></span><span class="kn-t"><b>{{ n.label }}</b><small v-if="n.sub">{{ n.sub }}</small></span><i class="kn-led"></i></span>
      <Body v-if="!d3 || (uis && uis[n.id] && !SCREEN.test(n.icon))" :ui="uis && uis[n.id]" :icon="n.icon" :view="n.view" :label="n.label" :sub="n.sub" :url="n.url" :rx="feed && feed[n.id] ? feed[n.id].rx : 0" :tx="feed && feed[n.id] ? feed[n.id].tx : 0" :self="feed && feed[n.id] ? feed[n.id].self : 0" :last="feed && feed[n.id] ? feed[n.id].last : ''" :mark="marks && marks[n.id]" />
      <span v-if="feed && feed[n.id] && feed[n.id].g.length || (feed && !d3)" class="kn-g"><span v-for="g in feed[n.id] ? feed[n.id].g : []" :key="g.k" :class="g.d" :style="{ '--k': tint(g.c) }"><u>{{ g.d === 'in' ? '←' : g.d === 'out' ? '→' : g.d === 'stop' ? '✕' : '·' }}</u>{{ g.l }}</span></span>
      <span v-if="chips && chips[n.id]" class="kn-s"><span v-for="(v, k) in chips[n.id]" :key="k"><em v-if="!String(k).startsWith('_')">{{ k }}</em><b :key="v">{{ v }}</b></span></span>
    </component>
    <canvas v-show="!d3" ref="front" class="kn-c f"></canvas>
    <div ref="wall" class="kn-w"><i></i><span v-if="stopBy"><Icon name="shield" :size="13" :stroke="2.4" /> {{ stopBy }}</span></div>
    <div ref="pk" class="kn-pk" :style="msg ? { '--c': tint(msg.c) } : null"><template v-if="msg"><span class="kn-pi"><Icon :name="msg.icon || (msg.enc ? 'lock' : 'mailS')" :size="17" :stroke="2" /></span><span class="kn-pt"><b>{{ msg.l }}</b><small v-if="msg.i">{{ msg.i }}</small></span></template></div>
    <p v-if="cap && !idle" :key="cap" class="kn-cap"><span v-html="cap"></span></p>
    <button v-if="big" type="button" class="kn-b" :title="isBig ? 'Kichraytirish (Esc)' : 'Kattalashtirish'" :aria-label="isBig ? 'Kichraytirish' : 'Kattalashtirish'" @click="toggleBig"><Icon :name="isBig ? 'shrink' : 'expand'" :size="15" /></button>
    <button v-if="moved" type="button" class="kn-b two" title="Kamerani joyiga qaytarish" aria-label="Kamerani joyiga qaytarish" @click="w.home()"><Icon name="reset" :size="15" /></button>
    <slot />
  </div>
</template>
