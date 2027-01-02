<script setup>
// Deklarativ 3D sahna komponenti: <Blocks3D :items="…" /> — elementlar o‘zgarsa, sahna silliq moslashadi.
// Yorliqlar HTML’da: element.l — nomi, element.ls — kichik yozuv, element.la — langar balandligi (0 — ost, 1 — ust).
import { ref, shallowRef, computed, watch, inject, getCurrentInstance, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { canGL, claim, release, pref } from './gl.js'
import Asboblar from '../Asboblar.vue'
import { boshqar, useAsbob } from '../boshqaruv.js'
const props = defineProps({ items: Array, h: { type: Number, default: 340 }, az: { type: Number, default: -.45 }, el: { type: Number, default: .62 }, fov: { type: Number, default: 28 }, floor: { default: true }, pad: Object, live: Boolean, focus: Function, span: Number, k: Number, label: String, tor: { type: [Boolean, Object], default: true }, el2: Number, step: Number })
const emit = defineEmits(['pick', 'ready', 'ground', 'hover'])
const big = inject('simBig', null), canBig = !!big, isBig = computed(() => !!(big && big.value)), toggleBig = () => (big.value = !big.value), HH = computed(() => (big && big.value ? Math.max(props.h, Math.min(780, innerHeight - 300)) : props.h))
const host = ref(null), cv = ref(null), S = shallowRef(null), ready = ref(false), moved = ref(false), fit = ref(0), gl = canGL(), L = {}, flat = ref(!!pref.flat)
const tags = computed(() => (props.items || []).filter(i => i.l != null || i.ls != null))
let mod, vis = false, wide = 0, io, ro, mo, mq, off, dead = false, was = ''
const place = st => {
  const o = {}, v = { x: 0, y: 0, z: 0, isVector3: true }, spots = []
  for (const it of tags.value) {
    const el = L[it.id], e = st.map.get(it.id); if (!el || !e) continue
    const C = e.C, s = it.s || 'box', H = s === 'ball' ? C.w * 2 : s === 'model' ? 1.45 * C.w : s === 'ring' || s === 'link' ? 0 : C.h, a = it.la ?? 1
    if (s === 'link') { v.x = (C.x + C.bx) / 2; v.y = (C.y + C.by) / 2; v.z = (C.z + C.bz) / 2 } else { v.x = C.x + (it.lx || 0); v.y = C.y + H * a + (it.ly || 0); v.z = C.z + (it.lz ?? (a === 0 ? (s === 'model' ? .42 : (C.d || C.w) / 2 + .12) * (s === 'model' ? C.w : 1) : 0)) }
    st.place(v, o); const out = o.x < -10 || o.x > st.sw + 10 || o.y < -10 || o.y > st.sh + 26, w = el.offsetWidth / 2 + 2, h = el.offsetHeight, x = Math.max(w, Math.min(st.sw - w, o.x)), y = Math.max(2, Math.min(st.sh - h - 2, o.y + (a === 0 ? 4 : a === .5 ? -h / 2 : -h - 4)))
    el.op = (el.op ?? +!out) + (!out - (el.op ?? +!out)) * .18; if (Math.abs(el.op - !out) > .02) st.wake(.3); else el.op = +!out // langari ekrandan chiqqan yorliq chetga yopishmaydi — so‘nadi
    if (out && el.op < .04) { el.style.opacity = 0; continue }
    spots.push({ el, e, it, x, y, w, h, ax: o.x, ay: o.y, fix: it.stay || it.lc === 'inv', pr: it.stay || it.lc === 'inv' ? -1 : /\b(on|bad|ok)\b/.test(it.lc || '') ? 0 : 1 })
  }
  // Yorliqlar ustma-ust tushsa: tanlangani joyida qoladi, qolgani undan boshlab eng yaqin bo‘sh joyga suriladi.
  // Bitta ustundagilar tartibi buzilmaydi; uzoqroq surilgani o‘z buyumiga chiziq bilan bog‘lanadi.
  const bw = asb()[0], put = [{ x: st.sw - bw / 2, y: 4, w: bw / 2, h: 46, n: -1e4 }], act = spots.find(s => s.pr === 0), ys = spots.map(s => s.y).sort((a, b) => a - b), mid = act ? act.y : ys[ys.length >> 1]
  spots.sort((p, q) => p.pr - q.pr || Math.abs(p.y - mid) - Math.abs(q.y - mid))
  for (const s of spots) {
    const el = s.el, dx = r => Math.abs(r.x - s.x) / (r.w + s.w - 8), hit = y => put.some(r => dx(r) < 1 && y < r.y + r.h + 1 && y + s.h > r.y - 1), swap = y => put.some(r => dx(r) < .6 && Math.abs(r.n - s.y) > 3 && r.n < s.y !== r.y < y)
    let d = 0, best = 96
    if (!s.fix && (hit(s.y) || swap(s.y))) for (const r of put) if (dx(r) < 1) for (const y of [r.y - s.h - 2, r.y + r.h + 2]) { const q = y - s.y, cost = Math.abs(q) * (Math.sign(q) === Math.sign(el.dy || 0) ? .7 : 1) + (swap(y) ? 48 : 0); if (cost < best && y >= 0 && y + s.h <= st.sh && !hit(y)) { best = cost; d = q } }
    el.dy = (el.dy ?? d) + (d - (el.dy ?? d)) * .16; if (Math.abs(el.dy - d) > .4) st.wake(.3); put.push({ x: s.x, y: s.y + d, w: s.w, h: s.h, n: s.y })
    const y = s.y + el.dy, up = s.ay - y - s.h, dn = y - s.ay, ln = Math.abs(el.dy) < 12 ? 0 : up > 9 ? up : dn > 9 ? -dn : 0
    if (Math.abs((el.ln || 0) - ln) > .6) { el.ln = ln; const S = el.style; S.setProperty('--ln', Math.abs(ln).toFixed(0) + 'px'); S.setProperty('--lx', Math.max(8 - s.w, Math.min(s.w - 8, s.ax - s.x)).toFixed(0) + 'px'); S.setProperty('--lt', ln < 0 ? 'auto' : '100%'); S.setProperty('--lb', ln < 0 ? '100%' : 'auto') }
    el.style.transform = `translate(${s.x.toFixed(1)}px, ${y.toFixed(1)}px) translateX(-50%)`; el.style.opacity = s.e.gone ? 0 : Math.min(1, s.e.C.k * 1.2) * (s.it.lo ?? 1) * el.op
  }
}
/** tugmalar egallagan joy: [eni, bo‘yi] */
const ab = ref(null), asb = () => { const e = ab.value && ab.value.$el; return [(e && e.offsetWidth || 250) + 16, (e && e.offsetHeight || 38) + 12] }
// telefonda kamera tepadan qaraydi: qatorlar orasi ochiladi, yorliqlar bir-biriga tiqilmaydi
const eye = () => (props.tor && host.value.clientWidth < 480 ? { az: props.az * .6, el: Math.max(props.el, Math.min(1.05, props.el + .24)), ...(props.tor === true ? null : props.tor) } : { az: props.az, el: props.el })
/** 3D ↔ 2D: tanlov hamma sahna uchun eslab qolinadi */
const { tool, setTool, tark } = useAsbob(), pol = !!getCurrentInstance().vnode.props.onGround; let B = null // pol — polga bosish sahnada o‘z vazifasiga ega
const back = () => { moved.value = false; S.value && S.value.home() }, zm = k => { if (S.value) { S.value.zoom(k); B && B.arm(); belgi() } }, belgi = () => { const s = S.value; moved.value = !!s && (Math.abs(s.zm - 1) > .02 || s.of.length() > s.zB * .02 || (!s.flat && (Math.abs(s.azT - (s.o.az ?? -.45)) > .02 || Math.abs(s.elT - (s.o.el ?? .62)) > .02))) }
const turn = () => { pref.flat = flat.value = !flat.value; moved.value = false; if (S.value) S.value.view(flat.value) }
const opts = () => ({ ...eye(), tool: asb, flat: flat.value, el2: props.el2, fov: props.fov, floor: props.floor, pad: props.pad, live: props.live, focus: props.focus, span: props.span, k: props.k, onPlace: place, onFit: h => { const v = Math.round(Math.max(190, Math.min(HH.value, h))); if (v > fit.value + 5) fit.value = v } }) // tor ekranda sahna bo‘yi mazmuniga moslashadi: faqat o‘sadi, sakramaydi
async function make() { if (S.value || dead || !gl || !host.value || !host.value.clientWidth) return; mod = mod || await import('./blocks.js'); if (S.value || dead || !host.value) return; S.value = new mod.Blocks(cv.value, host.value, opts()); S.value.set(props.items || []); claim(api); if (vis) S.value.start(); ready.value = true; emit('ready') }
function drop() { if (!S.value) return; ready.value = false; S.value.dispose(); S.value = null; const n = cv.value.cloneNode(); cv.value.replaceWith(n); cv.value = n; bind(n); release(api) }
const api = { drop, onScreen: () => vis }
watch(HH, () => (fit.value = 0)); watch(() => props.items, v => S.value && S.value.set(v || []), { deep: false }); watch(() => props.live, v => { if (S.value) { S.value.o.live = v; S.value.wake(1) } })
watch(() => JSON.stringify(props.pad || 0), () => { if (S.value) { S.value.o.pad = props.pad; S.value.aim(); S.value.wake(2) } })
watch(() => props.focus, f => { if (S.value) { S.value.o.focus = f; S.value.aim(); S.value.wake(2) } })
watch(() => props.step, () => nextTick(() => { if (S.value && S.value.topil()) belgi() })) // qadam almashdi: voqea kadrdan chiqib ketgan bo‘lsa, kamera unga qaytadi
const lost = e => { e.preventDefault(); if (dead || !S.value || e.target !== cv.value) return; drop(); if (vis) setTimeout(make, 400) } // brauzer kontekstni tortib oldi (telefonda ilova fonga o‘tsa bo‘ladi)
function bind(c) {
  off && off(); let hov = null
  const h = id => { if (id === hov || !S.value) return; const a = S.value.map.get(hov), b = S.value.map.get(id); if (a) a.hv = 0; if (b) b.hv = 1; hov = id; c.style.cursor = id != null ? 'pointer' : ''; S.value.wake(.6); emit('hover', id) }
  const cam = { turn: (dx, dy) => { S.value.orbit(dx, dy); belgi() }, pan: (dx, dy) => { S.value.pan(dx, dy); belgi() }, zoom: (k, x, y) => { S.value.zoom(k, x, y); belgi() }, home: back, zm: () => S.value.zm }
  B = boshqar(c, { cam: () => (S.value ? cam : null), tool: () => tool.value, flat: () => flat.value, big: () => isBig.value, hover: p => S.value && h(S.value.hit(...p)), leave: () => h(null), dbl: p => !pol && S.value && S.value.hit(...p) == null,
    tap: p => { if (!S.value) return; const id = S.value.hit(...p); if (id != null) emit('pick', id); else { const q = S.value.ground(...p); q && emit('ground', q) } } })
  c.addEventListener('webglcontextlost', lost); off = () => { B.dispose(); c.removeEventListener('webglcontextlost', lost) }
}
onMounted(() => {
  if (!gl) return; bind(cv.value)
  io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { S.value ? (claim(api), S.value.start()) : make() } else { tark(); S.value && S.value.stop() } }, { rootMargin: '80px 0px' }); io.observe(host.value)
  ro = new ResizeObserver(() => { const w = host.value ? host.value.clientWidth : 0; if (w && w !== wide) { wide = w; fit.value = 0 } S.value ? S.value.resize() : vis && make() }); ro.observe(host.value); was = getComputedStyle(document.body).backgroundColor
  const chk = () => requestAnimationFrame(() => { const b = getComputedStyle(document.body).backgroundColor; if (b !== was) { was = b; S.value && S.value.retheme() } }); mo = new MutationObserver(chk); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] }); mq = matchMedia('(prefers-color-scheme: dark)'); mq.addEventListener('change', chk); mo.chk = chk
})
onBeforeUnmount(() => { dead = true; if (!gl) return; io.disconnect(); ro.disconnect(); mo.disconnect(); mq.removeEventListener('change', mo.chk); off && off(); if (S.value) { S.value.dispose(); S.value = null } release(api) })
defineExpose({ world: () => S.value, home: back })
</script>
<template>
  <div v-if="gl" ref="host" class="s3 b3" :class="{ on: ready, flat, 't-pan': flat ? moved : tool === 'pan' }" :style="{ height: (fit || HH) + 'px' }" role="img" :aria-label="label">
    <canvas ref="cv" class="s3-c"></canvas>
    <div v-for="i in tags" :key="i.id" :ref="e => (L[i.id] = e)" class="b3-l" :class="i.lc"><b v-if="i.l != null">{{ i.l }}</b><small v-if="i.ls != null">{{ i.ls }}</small></div>
    <Asboblar ref="ab" :tool="flat ? '' : tool" :moved="moved" :can-big="canBig" :is-big="isBig" @tool="setTool" @zoom="zm" @home="back" @big="toggleBig"><button type="button" class="ab-2" :title="flat ? 'Hajmli ko‘rinish' : 'Yassi ko‘rinish'" :aria-label="flat ? '3D ko‘rinish' : '2D ko‘rinish'" @click="turn">{{ flat ? '3D' : '2D' }}</button></Asboblar>
    <slot />
  </div>
  <slot v-else name="flat"><p class="wd-hint">Bu ko‘rinish uchun brauzerda WebGL kerak.</p></slot>
</template>
