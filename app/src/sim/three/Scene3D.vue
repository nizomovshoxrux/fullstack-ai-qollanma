<script setup>
// 3D sahna + ustidagi HTML yorliqlar. Sahnaning o‘zi — stage.js; kutubxona faqat kerak bo‘lganda yuklanadi.
import { ref, shallowRef, computed, watch, inject, onMounted, onBeforeUnmount, nextTick } from 'vue'
import Icon from '../../components/Icon.vue'
import { COLORS } from '../player.js'
import { claim, release, spread } from './gl.js'
const props = defineProps({ nodes: Array, links: Array, used: Object, chips: Object, marks: Object, focus: Object, active: Object, color: String, idle: Boolean, opts: Object, hint: { type: String, default: 'Sudrab aylantiring' }, clickable: Boolean })
const emit = defineEmits(['fail', 'ready', 'pick'])
const big = inject('simBig', null), canBig = !!big, isBig = computed(() => !!(big && big.value)), toggleBig = () => (big.value = !big.value), maxH = W => (big && big.value ? Math.min(760, innerHeight - 250) : Math.min(500, W * .8))
const host = ref(null), cv = ref(null), pk = ref(null), S = shallowRef(null), ready = ref(false), moved = ref(false), hgt = ref(420)
const labs = {}
let mod, vis = false, io, ro, mo, mq, small, off, drag = null, dead = false
const place = st => {
  const o = {}, T = [], ease = (e, k, v) => { const c = e[k] ?? v, n = c + (v - c) * .16; if (Math.abs(n - v) > .4) st.wake(.3); return (e[k] = Math.abs(n - v) > .4 ? n : v) }
  for (const n of st.nodes.values()) {
    const e = labs[n.id]; if (!e || !e.offsetWidth) continue
    st.place({ x: n.pos.x, y: 0, z: n.pos.z + 1.1, isVector3: true }, o)
    const w = e.offsetWidth / 2 + 3, h = e.offsetHeight, dim = n.dim > .4 || n.show < .5, x = Math.max(w, Math.min(st.sw - w, o.x)); T.push({ e, n, w, h, dim, x, x0: x, y0: o.y, y: dim ? o.y : Math.min(o.y, st.sh - h - 4) })
  }
  // faol yorliqlar bir-birini yopsa — ikki yonga suriladi; so‘ngan yorliq faolining ostida qolsa — ko‘rinmaydi
  const A = T.filter(t => !t.dim), hit = (a, b) => (Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 3 ? a.w + b.w - Math.abs(a.x - b.x) : 0), go = (t, d) => { t.x = Math.max(t.w, t.x0 - 56, Math.min(st.sw - t.w, t.x0 + 56, t.x + d)) }
  for (let k = 0; k < 6; k++) for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const v = hit(A[i], A[j]) - 2; if (v > 0) { const d = (A[i].x < A[j].x ? -v : v) / 2; go(A[i], d); go(A[j], -d) } }
  for (const t of T) {
    const { e, n } = t, dx = ease(e, 'sx', t.x - t.x0), dy = ease(e, 'sy', t.y - t.y0), c = ease(e, 'so', t.dim && A.some(a => hit(t, a) > 12) ? 0 : 100) / 100
    e.style.transform = `translate(${(t.x0 + dx).toFixed(1)}px, ${(t.y0 + dy).toFixed(1)}px) translateX(-50%)`; e.style.opacity = n.show < .5 ? 0 : (1 - n.dim * .72) * c
  }
  const p = pk.value; if (!p) return
  if (st.packet) { st.place(st.packet, o); const h = p.offsetWidth / 2 + 4; p.style.opacity = '1'; p.style.transform = `translate(${Math.max(h, Math.min(st.sw - h, o.x)).toFixed(1)}px, ${Math.max(20, o.y - 27).toFixed(1)}px) translate(-50%, -50%)` } else p.style.opacity = '0'
}
const shown = () => props.nodes.filter(n => !props.used || !props.used.size || props.used.has(n.id))
const layout = () => {
  const W = host.value.clientWidth, L = spread(shown(), W, maxH(W), props.opts); hgt.value = L.h
  return { small: L.m, az: L.az, el: L.el, pad: { x: L.m ? 34 : 46, t: 12, b: L.m ? 50 : 56 }, nodes: L.N.map(({ n, x, z }) => ({ id: n.id, icon: n.icon, color: n.c, x, z })), links: props.links, onPlace: place }
}
async function make() {
  if (S.value || dead || !host.value || !host.value.clientWidth) return
  try { mod = mod || await import('./stage.js') } catch { return emit('fail') }
  if (S.value || dead || !host.value) return
  try { const L = layout(); small = L.small; S.value = new mod.Stage(cv.value, host.value, L) } catch (e) { console.warn('3D sahna ochilmadi:', e.message); return emit('fail') }
  claim(api); sync(); if (vis) S.value.start(); ready.value = true; emit('ready')
}
function drop() { if (!S.value) return; ready.value = false; S.value.dispose(); S.value = null; const c = cv.value; if (c) { const n = c.cloneNode(); c.replaceWith(n); cv.value = n; bind(n) } release(api) }
const api = { drop, onScreen: () => vis }
function sync() { const s = S.value; if (!s) return; s.focus(props.focus); for (const n of props.nodes) s.mark(n.id, props.marks[n.id] || null) }
watch(() => props.links, () => { if (S.value) { drop(); make() } })
watch(() => props.focus, f => S.value && S.value.focus(f))
watch(() => props.marks, sync, { deep: true })
watch(() => props.chips, () => nextTick(() => S.value && S.value.wake(1)), { deep: true })

const lost = e => { e.preventDefault(); if (dead || !S.value || e.target !== cv.value) return; drop(); if (vis) setTimeout(make, 400) } // brauzer kontekstni tortib oldi (telefonda ilova fonga o‘tsa bo‘ladi)
/* aylantirish: gorizontal sudrash; telefonda vertikal surish sahifaga qoladi */
function bind(c) {
  off && off(); const at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  const dn = e => { if (e.button) return; drag = [e.clientX, e.clientY]; dn.at = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); c.classList.add('grab') }
  const mv = e => { const s = S.value; if (!s) return; if (drag) { s.orbit(e.clientX - drag[0], e.pointerType === 'touch' ? 0 : e.clientY - drag[1]); drag = [e.clientX, e.clientY]; moved.value = true } else if (e.pointerType === 'mouse') { const id = s.pick(...at(e)); for (const n of s.nodes.values()) n.hover = n.id === id; if (props.clickable) c.style.cursor = id ? 'pointer' : ''; s.wake(1) } }
  const up = e => { if (drag && props.clickable && e.type === 'pointerup' && Math.hypot(e.clientX - dn.at[0], e.clientY - dn.at[1]) < 6) { const id = S.value && S.value.pick(...at(e)); id && emit('pick', id) } drag = null; c.classList.remove('grab') }
  const lv = () => { const s = S.value; if (s) { for (const n of s.nodes.values()) n.hover = false; s.wake(1) } }
  c.addEventListener('pointerdown', dn); c.addEventListener('pointermove', mv); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('pointerleave', lv); c.addEventListener('webglcontextlost', lost)
  off = () => { c.removeEventListener('pointerdown', dn); c.removeEventListener('pointermove', mv); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up); c.removeEventListener('pointerleave', lv); c.removeEventListener('webglcontextlost', lost) }
}
function home() { moved.value = false; S.value && S.value.home() }
const theme = () => S.value && nextTick(() => { S.value.retheme(); sync() })
let was = ''
onMounted(() => {
  bind(cv.value); layout()
  io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { S.value ? (claim(api), S.value.start()) : make() } else S.value && S.value.stop() }, { rootMargin: '80px 0px' }); io.observe(host.value)
  ro = new ResizeObserver(() => { const s = S.value; if (!s) return vis && make(); if ((host.value.clientWidth < 520) !== small) { drop(); make() } else { hgt.value = spread(shown(), host.value.clientWidth, maxH(host.value.clientWidth), props.opts).h; s.resize() } }); ro.observe(host.value)
  was = getComputedStyle(document.body).backgroundColor
  const chk = () => requestAnimationFrame(() => { const b = getComputedStyle(document.body).backgroundColor; if (b !== was) { was = b; theme() } })
  mo = new MutationObserver(chk); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] }); mq = matchMedia('(prefers-color-scheme: dark)'); mq.addEventListener('change', chk); mo.chk = chk
})
onBeforeUnmount(() => { dead = true; io.disconnect(); ro.disconnect(); mo.disconnect(); mq.removeEventListener('change', mo.chk); off && off(); if (S.value) { S.value.dispose(); S.value = null } release(api) })
defineExpose({ fly: (a, b, c, ctx, o) => (S.value ? S.value.fly(a, b, c, ctx, o) : null), pulse: id => S.value && S.value.pulse(id), home, stage: () => S.value })
</script>
<template>
  <div ref="host" class="s3" :class="{ on: ready, idle }" :style="{ height: hgt + 'px' }">
    <canvas ref="cv" class="s3-c" aria-hidden="true"></canvas>
    <div v-for="n in nodes" :key="n.id" :ref="e => (labs[n.id] = e)" v-show="!used || !used.size || used.has(n.id)" class="s3-l" :class="[marks[n.id] ? 'm-' + marks[n.id] : '', { click: clickable }]" :style="{ '--nc': n.c ? COLORS[n.c] : null }">
      <button v-if="clickable" type="button" @click="emit('pick', n.id)"><b>{{ n.label }}</b></button><b v-else>{{ n.label }}</b><small v-if="n.sub">{{ n.sub }}</small>
      <TransitionGroup v-if="chips[n.id]" name="chip" tag="span" class="sim-chips"><span v-for="(v, k) in chips[n.id]" :key="k" class="sim-chip"><em v-if="!k.startsWith('_')">{{ k }}</em>{{ v }}</span></TransitionGroup>
    </div>
    <div ref="pk" class="s3-p"><span v-if="active" :style="{ '--c': color }">{{ active.l }}</span></div>
    <button v-if="canBig" type="button" class="s3-b s3-f" :title="isBig ? 'Kichraytirish (Esc)' : 'Kattalashtirish'" :aria-label="isBig ? 'Kichraytirish' : 'Kattalashtirish'" @click="toggleBig"><Icon :name="isBig ? 'shrink' : 'expand'" :size="15" /></button>
    <button v-if="moved" type="button" class="s3-b" title="Kamerani joyiga qaytarish" aria-label="Kamerani joyiga qaytarish" @click="home"><Icon name="reset" :size="15" /></button>
    <span v-else-if="idle && ready" class="s3-h">{{ hint }}</span>
  </div>
</template>
