<script setup>
// Sahna: 3D — studiyadagi haqiqiy qurilmalar (dunyo/), 2D — jonli panellar (world.js). Yozuvlar har ikkisida ham HTML: doim tiniq.
import { ref, shallowRef, computed, watch, inject, onMounted, onBeforeUnmount, nextTick } from 'vue'
import Icon from '../../components/Icon.vue'
import Body from './Body.vue'
import { World, TINT } from './world.js'
import { reduced } from '../ekran.js'
import { canGL } from '../three/gl.js'
import { bosh, turi } from '../dunyo/turlar.js'
const props = defineProps({ nodes: Array, links: Array, used: Object, chips: Object, marks: Object, uis: Object, focus: Object, feed: Object, rows: Object, idle: Boolean, busy: String, picked: String, foot: { type: Number, default: 26 }, head: { type: Number, default: 14 }, h: Number, clickable: { type: Boolean, default: true }, cap: String, mode: { type: String, default: '3d' }, exact: Array, shift: Number, tor: { type: Boolean, default: null } })
const emit = defineEmits(['ready', 'pick', 'flat'])
const host = ref(null), back = ref(null), front = ref(null), pk = ref(null), wall = ref(null), w = shallowRef(null), els = {}
const d3 = ref(props.mode === '3d' && canGL() && !reduced()), moved = ref(false), msg = ref(null), stopBy = ref(''), narrow = ref(false), hit = ref(null), on = ref(false), cvk = ref(0), yuk = ref([0, 0])
const big = inject('simBig', null), canBig = !!big, isBig = computed(() => !!(big && big.value)), toggleBig = () => (big.value = !big.value)
const shown = computed(() => props.nodes.filter(n => !props.used || props.used.has(n.id)))
const tint = c => TINT[c] || TINT.blue
/** tor ekranda boshlash tugmasi sahna ustida emas, pastdagi panelda turadi */
const footOf = () => (narrow.value ? (props.idle ? 22 : 76) : props.foot)
const rowsOf = n => { const r = (props.rows && props.rows[n.id]) || 0; return r }
let io, pre, ro, vis = false, mod = null, making = false, dead = false
/* ---------- dunyoni yaratish va bo‘shatish ---------- */
async function make() {
  if (w.value || making || dead || !host.value || !host.value.clientWidth) return; making = true
  try { if (d3.value) { mod = mod || await import('../dunyo/dunyo.js'); if (dead || !host.value) return } w.value = new (d3.value ? mod.Dunyo : World)(host.value, back.value, front.value, { foot: props.foot, head: props.head, exact: props.exact, shift: props.shift, tint, moved: v => (moved.value = v), ready: () => (on.value = true), load: (a, b) => (yuk.value = [a, b]), vis: () => vis, lost: () => { w.value = null; flat() } }) } catch (e) { if (d3.value) { making = false; return flat() } throw e } finally { making = false }
  layout(true); feedAll(); if (vis && !reduced()) w.value.start(); if (!d3.value) on.value = true; emit('ready')
}
function drop() { const s = w.value; if (!s) return; w.value = null; on.value = false; moved.value = false; s.dispose(); cvk.value++ }
/** 3D ishlamasa yoki kerak bo‘lmasa — 2D sahna */
async function flat() { drop(); d3.value = false; cvk.value++; emit('flat'); await nextTick(); make() }
watch(() => props.mode, async m => { const v = m === '3d' && canGL() && !reduced(); if (v === d3.value) return; drop(); d3.value = v; cvk.value++; await nextTick(); make() })
/** ekranda ikkita sahna bo‘lsa, ishlatilayotgani jonlanadi */
function wake() { const s = w.value; if (s && d3.value && !s.on && !reduced()) s.start(true) }
function layout(snap) {
  const s = w.value; if (!s || !host.value || !host.value.clientWidth) return
  s.resize(); narrow.value = props.tor ?? host.value.clientWidth < 560; s.o.foot = footOf(); s.o.head = props.head; s.o.exact = props.exact; s.o.shift = props.shift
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
  if (o.first !== false && !d3.value) { await show(m); pk.value.style.opacity = 0 }
  const r = await s.fly(a, b, { c: tint(m.c), stop: !!m.x, enc: !!m.enc, first: o.first, last: o.last, msg: m }, ctx, pk.value, wall.value)
  if (o.last !== false || m.x) hide()
  if (r && !m.x) { hit.value = null; nextTick(() => (hit.value = b)) }
  return r
}
async function work(a, m, ctx) { const s = w.value; if (!s || !s.on || reduced()) return null; if (!d3.value) { await show(m); pk.value.style.opacity = 0 } const r = await s.work(a, { c: tint(m.c), ms: m.ms || 1700, msg: m }, ctx, pk.value); hide(); return r }
function look(ids, snap) { const s = w.value; if (!s) return; s.frame(ids); if (snap || reduced() || !s.on) { s.snap(); if (!s.on) s.still() } }
function clear() { if (pk.value) pk.value.style.opacity = 0; if (wall.value) wall.value.classList.remove('on', 'hit'); hide(); hit.value = null; echo(null); if (w.value) { if (w.value.wipe) w.value.wipe(); w.value.flows.length = 0; w.value.dots.length = 0 } }
/** sahna yuklanib, jonlanguncha kutadi: shundan keyin bosilgan “O‘ynatish” darrov harakatdan boshlanadi */
async function tayyor(ctx) { const t0 = performance.now(); while (ctx.alive()) { const s = w.value; if (s && on.value && (s.on || reduced())) return true; if (s && vis && !s.on && !reduced()) s.start(true); if (performance.now() - t0 > 20000) return true; await new Promise(r => setTimeout(r, 50)) } return false }
const echo = l => w.value && w.value.setEcho && w.value.setEcho(l && l.map(m => ({ c: tint(m.c), h: m.h }))), touch = ids => ids.forEach(i => w.value && w.value.act && w.value.act(i, .9))
defineExpose({ fly, work, look, clear, wake, tayyor, echo, touch, live: () => !!(w.value && w.value.on), world: () => w.value })

watch(() => [props.links, shown.value], () => nextTick(() => { layout(false); feedAll() }))
watch(() => props.head, () => layout(false))
watch(() => [props.idle, props.foot], () => { if (w.value) { w.value.idle = props.idle; w.value.o.foot = footOf(); if (props.idle) w.value.frame(null) } })
/* ---------- sichqoncha va barmoq: aylantirish (3D), surish, yaqinlashtirish, bosish ---------- */
let drag = null, justDragged = 0; const PT = new Map(), nrm = e => { const r = host.value.getBoundingClientRect(); return [((e.clientX - r.left) / r.width - .5) * 2, (.5 - (e.clientY - r.top) / r.height) * 2] }
const dn = e => { if (e.target.closest('button:not(.kn-n)')) return; PT.set(e.pointerId, [e.clientX, e.clientY]); wake(); if (PT.size === 2) { const [a, b] = [...PT.values()]; drag = { two: Math.hypot(a[0] - b[0], a[1] - b[1]), m: true }; return } drag = { x: e.clientX, y: e.clientY, m: false, id: e.pointerId, pan: e.button === 2 || e.button === 1 || e.shiftKey } }
const mv = e => {
  const s = w.value; if (!s) return; if (PT.has(e.pointerId)) PT.set(e.pointerId, [e.clientX, e.clientY])
  if (drag && drag.two) { const [a, b] = [...PT.values()]; if (!b) return; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); s.zoom(d / drag.two); drag.two = d; return }
  if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.m && Math.hypot(dx, dy) < 6) return; if (!drag.m) { drag.m = true; try { host.value.setPointerCapture(drag.id) } catch { /* barmoq ketib bo‘lgan */ } } if (d3.value && !drag.pan) s.turn(dx, e.pointerType === 'touch' ? 0 : dy); else s.pan(dx, e.pointerType === 'touch' ? 0 : dy); drag.x = e.clientX; drag.y = e.clientY; if (!d3.value && !s.on) s.still(); return }
  if (e.pointerType === 'mouse' && !d3.value) { const [x, y] = nrm(e); s.par.tx = -x; s.par.ty = y }
}
const up = e => { PT.delete(e.pointerId); const d = drag; drag = null; if (d && d.m) justDragged = performance.now(); else if (d && d3.value && w.value && props.clickable && e.type === 'pointerup' && !e.target.closest('.kn-n')) { const r = host.value.getBoundingClientRect(), id = w.value.hit(e.clientX - r.left, e.clientY - r.top); if (id) emit('pick', id) } }
const pick = id => { if (performance.now() - justDragged < 250) return; emit('pick', id) }
const lv = () => { if (w.value) w.value.par.tx = w.value.par.ty = 0 }
const wh = e => { if (!(e.ctrlKey || e.metaKey || isBig.value) || !w.value) return; e.preventDefault(); wake(); w.value.zoom(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), ...nrm(e)) }
const zm = k => { wake(); w.value && w.value.zoom(k) }, dbl = e => { if (d3.value && w.value && !e.target.closest('button')) w.value.home() }, cm = e => d3.value && e.preventDefault()
/* sahnaga yaqinlashganda qurilma fayllari oldindan olib qo‘yiladi: ko‘ringanda tez ochilsin */
const oldin = () => { const c = navigator.connection; if (!d3.value || (c && c.saveData)) return; for (const k of new Set(shown.value.map(n => turi(n.icon).k))) for (const e of ['json', 'webp']) fetch('./qurilma/' + k + '.' + e, { priority: 'low' }).catch(() => {}) }
onMounted(() => {
  pre = new IntersectionObserver(([e]) => { if (e.isIntersecting) { pre.disconnect(); if (!w.value) oldin() } }, { rootMargin: '1100px 0px' }); pre.observe(host.value)
  io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { if (!w.value) make(); else { layout(true); if (!reduced()) w.value.start() } } else if (w.value) w.value.stop() }, { rootMargin: '40px 0px' }); io.observe(host.value)
  ro = new ResizeObserver(() => { const s = w.value; if (!s) return vis && make(); const a = s.W; s.resize(); layout(a !== s.W); if (vis && !s.on && !reduced()) s.start() }); ro.observe(host.value)
  host.value.addEventListener('wheel', wh, { passive: false })
})
onBeforeUnmount(() => { dead = true; pre.disconnect(); io.disconnect(); ro.disconnect(); hide(); if (w.value) { w.value.dispose(); w.value = null } })
</script>
<template>
  <div ref="host" class="kino" :class="{ idle, focusing: !!focus, d3, on, narrow }" :style="h ? { height: h + 'px' } : null" @pointerdown="dn" @pointermove="mv" @pointerup="up" @pointercancel="up" @pointerleave="lv" @dblclick="dbl" @contextmenu="cm">
    <canvas :key="'b' + cvk" ref="back" class="kn-c"></canvas>
    <component :is="clickable ? 'button' : 'div'" v-for="n in shown" :key="n.id" :ref="e => { els[n.id] = e && (e.$el || e); w && w.el(n.id, els[n.id]) }" :type="clickable ? 'button' : null" class="kn-n"
      :class="[{ dim: focus && !focus.has(n.id), hit: hit === n.id, busy: busy === n.id, pick: picked === n.id }, marks && marks[n.id] ? 'm-' + marks[n.id] : '']" :style="{ '--c': tint(n.c) }" @click="clickable && pick(n.id)">
      <span class="kn-h"><span v-if="!d3" class="kn-i"><Icon :name="n.icon" :size="21" :stroke="1.8" /></span><span class="kn-t"><b>{{ bosh(n.label) }}</b><small v-if="n.sub">{{ bosh(n.sub) }}</small></span><i class="kn-led"></i></span>
      <Body v-if="!d3" :ui="uis && uis[n.id]" :icon="n.icon" :view="n.view" :label="n.label" :sub="n.sub" :url="n.url" :rx="feed && feed[n.id] ? feed[n.id].rx : 0" :tx="feed && feed[n.id] ? feed[n.id].tx : 0" :self="feed && feed[n.id] ? feed[n.id].self : 0" :last="feed && feed[n.id] ? feed[n.id].last : ''" :mark="marks && marks[n.id]" />
      <span v-if="feed && !d3" class="kn-g"><span v-for="g in feed[n.id] ? feed[n.id].g : []" :key="g.k" :class="g.d" :style="{ '--k': tint(g.c) }"><u>{{ g.d === 'in' ? '←' : g.d === 'out' ? '→' : g.d === 'stop' ? '✕' : '·' }}</u>{{ g.l }}</span></span>
      <span v-if="chips && chips[n.id]" class="kn-s"><span v-for="(v, k) in chips[n.id]" :key="k"><em v-if="!String(k).startsWith('_')">{{ k }}</em><b :key="v">{{ v }}</b></span></span>
    </component>
    <canvas v-show="!d3" ref="front" class="kn-c f"></canvas>
    <div ref="wall" class="kn-w"><i></i><span v-if="stopBy"><Icon name="shield" :size="13" :stroke="2.4" /> {{ stopBy }}</span></div>
    <div ref="pk" class="kn-pk" :style="msg ? { '--c': tint(msg.c) } : null"><template v-if="msg"><span class="kn-pi"><Icon :name="msg.icon || (msg.enc ? 'lock' : 'mailS')" :size="17" :stroke="2" /></span><span class="kn-pt"><b>{{ msg.l }}</b><small v-if="msg.i">{{ msg.i }}</small></span></template></div>
    <p v-if="cap && !idle" :key="cap" class="kn-cap"><span v-html="cap"></span></p>
    <p v-if="d3 && !on" class="kn-ld"><i></i><span>3D sahna yuklanmoqda<template v-if="yuk[1] > 1 && yuk[0]">: {{ yuk[0] }}/{{ yuk[1] }}</template></span></p>
    <div class="kn-ct"><button v-if="d3" type="button" class="zb" title="Yaqinlashtirish" aria-label="Yaqinlashtirish" @click="zm(1.3)"><Icon name="plus" :size="17" /></button><button v-if="d3" type="button" class="zb" title="Uzoqlashtirish" aria-label="Uzoqlashtirish" @click="zm(1 / 1.3)"><Icon name="minus" :size="17" /></button><button v-if="canBig" type="button" :title="isBig ? 'Kichraytirish (Esc)' : 'To‘liq ekran'" :aria-label="isBig ? 'Kichraytirish' : 'To‘liq ekran'" @click="toggleBig"><Icon :name="isBig ? 'shrink' : 'expand'" :size="16" /></button><button v-if="moved" type="button" title="Kamerani joyiga qaytarish" aria-label="Kamerani joyiga qaytarish" @click="w.home()"><Icon name="reset" :size="16" /></button></div>
    <slot />
  </div>
</template>
