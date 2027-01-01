<script setup>
// Deklarativ 3D sahna komponenti: <Blocks3D :items="…" /> — elementlar o‘zgarsa, sahna silliq moslashadi.
// Yorliqlar HTML’da: element.l — nomi, element.ls — kichik yozuv, element.la — langar balandligi (0 — ost, 1 — ust).
import { ref, shallowRef, computed, watch, inject, onMounted, onBeforeUnmount } from 'vue'
import Icon from '../../components/Icon.vue'
import { canGL, claim, release, pref } from './gl.js'
const props = defineProps({ items: Array, h: { type: Number, default: 340 }, az: { type: Number, default: -.45 }, el: { type: Number, default: .62 }, fov: { type: Number, default: 28 }, floor: { default: true }, pad: Object, live: Boolean, focus: Function, span: Number, k: Number, label: String, tor: { type: [Boolean, Object], default: true }, el2: Number })
const emit = defineEmits(['pick', 'ready', 'ground', 'hover'])
const big = inject('simBig', null), canBig = !!big, isBig = computed(() => !!(big && big.value)), toggleBig = () => (big.value = !big.value), HH = computed(() => (big && big.value ? Math.max(props.h, Math.min(780, innerHeight - 300)) : props.h))
const host = ref(null), cv = ref(null), S = shallowRef(null), ready = ref(false), moved = ref(false), fit = ref(0), gl = canGL(), L = {}, flat = ref(!!pref.flat)
const tags = computed(() => (props.items || []).filter(i => i.l != null || i.ls != null))
let mod, vis = false, wide = 0, io, ro, mo, mq, off, drag = null, dead = false, was = ''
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
  const bw = st.sw < 560 ? 44 : 172, put = [{ x: st.sw - bw / 2, y: 4, w: bw / 2, h: 44, n: -1e4 }], act = spots.find(s => s.pr === 0), ys = spots.map(s => s.y).sort((a, b) => a - b), mid = act ? act.y : ys[ys.length >> 1]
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
// telefonda kamera tepadan qaraydi: qatorlar orasi ochiladi, yorliqlar bir-biriga tiqilmaydi
const eye = () => (props.tor && host.value.clientWidth < 480 ? { az: props.az * .6, el: Math.max(props.el, Math.min(1.05, props.el + .24)), ...(props.tor === true ? null : props.tor) } : { az: props.az, el: props.el })
/** 3D ↔ 2D: tanlov hamma sahna uchun eslab qolinadi */
const back = () => { moved.value = false; S.value && S.value.home() }, zm = k => { if (S.value) { S.value.zoom(k); moved.value = Math.abs(S.value.zm - 1) > .02 || moved.value } }
const turn = () => { pref.flat = flat.value = !flat.value; moved.value = false; if (S.value) S.value.view(flat.value) }
const opts = () => ({ ...eye(), flat: flat.value, el2: props.el2, fov: props.fov, floor: props.floor, pad: props.pad, live: props.live, focus: props.focus, span: props.span, k: props.k, onPlace: place, onFit: h => { const v = Math.round(Math.max(190, Math.min(HH.value, h))); if (v > fit.value + 5) fit.value = v } }) // tor ekranda sahna bo‘yi mazmuniga moslashadi: faqat o‘sadi, sakramaydi
/** chiziq qurilma rasmi ustidan o‘tmasin: uchlari qurilma chetida tugaydi */
const near = (a, b) => Math.abs(a[0] - b[0]) < .2 && Math.abs(a[2] - b[2]) < .2
function trim(list) { const M = list.filter(i => i.s === 'model'); return !M.length ? list : list.map(i => { if (i.s !== 'link' || !i.p || !i.b) return i; const d = [0, 1, 2].map(k => i.b[k] - i.p[k]), l = Math.hypot(...d); if (l < .5) return i; const a = M.find(m => near(m.p, i.p)), b = M.find(m => near(m.p, i.b)); if (!a && !b) return i; const q = m => (m ? Math.min(.86 * (m.z || 1), l * .36) / l : 0), u = q(a), v = q(b); return { ...i, p: i.p.map((x, k) => x + d[k] * u), b: i.b.map((x, k) => x - d[k] * v) } }) }
async function make() { if (S.value || dead || !gl || !host.value || !host.value.clientWidth) return; mod = mod || await import('./blocks.js'); if (S.value || dead || !host.value) return; S.value = new mod.Blocks(cv.value, host.value, opts()); S.value.set(trim(props.items || [])); claim(api); if (vis) S.value.start(); ready.value = true; emit('ready') }
function drop() { if (!S.value) return; ready.value = false; S.value.dispose(); S.value = null; const n = cv.value.cloneNode(); cv.value.replaceWith(n); cv.value = n; bind(n); release(api) }
const api = { drop, onScreen: () => vis }
watch(HH, () => (fit.value = 0)); watch(() => props.items, v => S.value && S.value.set(trim(v || [])), { deep: false }); watch(() => props.live, v => { if (S.value) { S.value.o.live = v; S.value.wake(1) } })
watch(() => JSON.stringify(props.pad || 0), () => { if (S.value) { S.value.o.pad = props.pad; S.value.aim(); S.value.wake(2) } })
watch(() => props.focus, f => { if (S.value) { S.value.o.focus = f; S.value.aim(); S.value.wake(2) } })
const lost = e => { e.preventDefault(); if (dead || !S.value || e.target !== cv.value) return; drop(); if (vis) setTimeout(make, 400) } // brauzer kontekstni tortib oldi (telefonda ilova fonga o‘tsa bo‘ladi)
function bind(c) {
  off && off(); const at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }; let hov = null, from = null
  const h = id => { if (id === hov || !S.value) return; const a = S.value.map.get(hov), b = S.value.map.get(id); if (a) a.hv = 0; if (b) b.hv = 1; hov = id; c.style.cursor = id != null ? 'pointer' : ''; S.value.wake(.6); emit('hover', id) }
  /* ikki barmoq: yaqinlashtirish va surish; 2D’da yoki Shift / o‘ng tugma bilan sudrash — surish */
  const P = new Map(), mid = () => { const [a, b] = [...P.values()]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, d: Math.hypot(a[0] - b[0], a[1] - b[1]) } }, nrm = (x, y) => [x / c.clientWidth * 2 - 1, 1 - y / c.clientHeight * 2]; let two = null, slide = false
  const dn = e => { if (e.button === 1 || (e.button && e.pointerType !== 'mouse')) return; P.set(e.pointerId, at(e)); drag = [e.clientX, e.clientY]; from = drag; slide = e.button === 2 || e.shiftKey; if (P.size === 2) two = mid(); c.setPointerCapture(e.pointerId) }
  const mv = e => {
    const s = S.value; if (!s) return
    if (P.size === 2 && P.has(e.pointerId)) { P.set(e.pointerId, at(e)); const m = mid(); s.zoom(m.d / Math.max(20, two.d), ...nrm(m.x, m.y)); s.pan(m.x - two.x, m.y - two.y); two = m; moved.value = true; return }
    if (!drag) { if (e.pointerType === 'mouse') h(s.hit(...at(e))); return }
    const pan = slide || s.flat; if ((pan && s.zm < 1.02) || (Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 5 && !moved.value)) return
    const dx = e.clientX - drag[0], dy = e.pointerType === 'touch' ? 0 : e.clientY - drag[1]; pan ? s.pan(dx, dy) : s.orbit(dx, dy); drag = [e.clientX, e.clientY]; moved.value = true
  }
  const up = e => { const one = P.size < 2 && !two; P.delete(e.pointerId); if (!P.size) two = null; if (drag && one && !e.button && e.type === 'pointerup' && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 6 && S.value) { const id = S.value.hit(...at(e)); if (id != null) emit('pick', id); else { const q = S.value.ground(...at(e)); q && emit('ground', q) } } drag = null }, lv = () => h(null)
  const wh = e => { if (!(e.ctrlKey || e.metaKey || isBig.value) || !S.value) return; e.preventDefault(); S.value.zoom(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), ...nrm(...at(e))); moved.value = true }, dbl = () => moved.value && back(), cm = e => e.preventDefault()
  const E = [['pointerdown', dn], ['pointermove', mv], ['pointerup', up], ['pointercancel', up], ['pointerleave', lv], ['webglcontextlost', lost], ['wheel', wh], ['dblclick', dbl], ['contextmenu', cm]]
  for (const [n, f] of E) c.addEventListener(n, f, { passive: false })
  off = () => { for (const [n, f] of E) c.removeEventListener(n, f) }
}
onMounted(() => {
  if (!gl) return; bind(cv.value)
  io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { S.value ? (claim(api), S.value.start()) : make() } else S.value && S.value.stop() }, { rootMargin: '80px 0px' }); io.observe(host.value)
  ro = new ResizeObserver(() => { const w = host.value ? host.value.clientWidth : 0; if (w && w !== wide) { wide = w; fit.value = 0 } S.value ? S.value.resize() : vis && make() }); ro.observe(host.value); was = getComputedStyle(document.body).backgroundColor
  const chk = () => requestAnimationFrame(() => { const b = getComputedStyle(document.body).backgroundColor; if (b !== was) { was = b; S.value && S.value.retheme() } }); mo = new MutationObserver(chk); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] }); mq = matchMedia('(prefers-color-scheme: dark)'); mq.addEventListener('change', chk); mo.chk = chk
})
onBeforeUnmount(() => { dead = true; if (!gl) return; io.disconnect(); ro.disconnect(); mo.disconnect(); mq.removeEventListener('change', mo.chk); off && off(); if (S.value) { S.value.dispose(); S.value = null } release(api) })
defineExpose({ world: () => S.value, home: back })
</script>
<template>
  <div v-if="gl" ref="host" class="s3 b3" :class="{ on: ready, flat }" :style="{ height: (fit || HH) + 'px' }" role="img" :aria-label="label">
    <canvas ref="cv" class="s3-c"></canvas>
    <div v-for="i in tags" :key="i.id" :ref="e => (L[i.id] = e)" class="b3-l" :class="i.lc"><b v-if="i.l != null">{{ i.l }}</b><small v-if="i.ls != null">{{ i.ls }}</small></div>
    <div class="s3-ct">
      <button v-if="moved" type="button" class="s3-b" title="Kamerani joyiga qaytarish" aria-label="Kamerani joyiga qaytarish" @click="back"><Icon name="reset" :size="15" /></button>
      <span class="s3-zm"><button type="button" title="Uzoqlashtirish" aria-label="Uzoqlashtirish" @click="zm(1 / 1.35)"><Icon name="minus" :size="15" /></button><button type="button" title="Yaqinlashtirish" aria-label="Yaqinlashtirish" @click="zm(1.35)"><Icon name="plus" :size="15" /></button></span>
      <button type="button" class="s3-b s3-2" :title="flat ? 'Hajmli ko‘rinish' : 'Yassi ko‘rinish'" :aria-label="flat ? '3D ko‘rinish' : '2D ko‘rinish'" @click="turn">{{ flat ? '3D' : '2D' }}</button>
      <button v-if="canBig" type="button" class="s3-b s3-f" :title="isBig ? 'Kichraytirish (Esc)' : 'Kattalashtirish'" :aria-label="isBig ? 'Kichraytirish' : 'Kattalashtirish'" @click="toggleBig"><Icon :name="isBig ? 'shrink' : 'expand'" :size="15" /></button>
    </div>
    <slot />
  </div>
  <slot v-else name="flat"><p class="wd-hint">Bu ko‘rinish uchun brauzerda WebGL kerak.</p></slot>
</template>
