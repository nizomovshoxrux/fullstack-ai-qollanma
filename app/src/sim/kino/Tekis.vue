<script setup>
/* 2D ko‘rinish: hamma qism bitta varaqda, kamera qimirlamaydi. Kartada qurilma rasmi, nomi va holati;
   xabar chiziq bo‘ylab yozuvi bilan yuradi. 3D ishlamaydigan qurilmalarda ham shu ko‘rinish chiqadi. */
import { ref, reactive, shallowRef, computed, watch, inject, onMounted, onBeforeUnmount, nextTick } from 'vue'
import Icon from '../../components/Icon.vue'
import { TINT, clamp, lerp, mj, out3 } from './world.js'
import { bosh, surat } from '../dunyo/turlar.js'
import { reduced } from '../ekran.js'
import Asboblar from '../Asboblar.vue'
import { boshqar } from '../boshqaruv.js'
const props = defineProps({ nodes: Array, links: Array, used: Object, chips: Object, marks: Object, uis: Object, focus: Object, rows: Object, idle: Boolean, busy: String, picked: String, cap: String })
const emit = defineEmits(['pick', 'ready'])
const host = ref(null), pk = ref(null), els = {}, P = reactive({}), edges = shallowRef([]), W = ref(0), H = ref(0), S = ref(1), on = ref(false), hit = ref(''), msg = ref(null), hot = ref(''), trail = ref(null), narrow = ref(false), mini = ref(false)
const big = inject('simBig', null), canBig = !!big, isBig = computed(() => !!(big && big.value)), toggleBig = () => (big.value = !big.value)
const shown = computed(() => props.nodes.filter(n => !props.used || props.used.has(n.id))), tint = c => TINT[c] || TINT.blue
const KET = [[1.18, 1], [1.06, 1], [.97, 1], [.89, 1], [1, 0], [.92, 0], [.83, 0], [.75, 0], [.68, 0], [.95, 0, 1], [.84, 0, 1], [.74, 0, 1], [.64, 0, 1]] // [kattalik, keng oraliqmi, ixcham kartami]
let ro, dead = false

/* ---------- joylashuv: kartalar bir-biriga tegmasin, iloji boricha katta bo‘lsin ---------- */
function solve(L, w, h, x0, y0, gx, gy) {
  const mm = k => { const v = L.map(n => n[k]); return [Math.min(...v), Math.max(...v)] }, [ax, bx] = mm('px'), [ay, by] = mm('py'), mw = Math.max(...L.map(n => n.w)), mh = Math.max(...L.map(n => n.h))
  const uniq = (k, t) => { const v = L.map(n => n[k]).sort((a, b) => a - b); return v.reduce((c, x, i) => c + (i && x - v[i - 1] > t ? 1 : 0), 1) }, nc = uniq('px', 9), nr = uniq('py', 13)
  const ew = Math.min(w, nc * mw + (nc - 1) * 190), eh = Math.min(h, nr * mh + (nr - 1) * 120), ox = x0 + (w - ew) / 2, oy = y0 + (h - eh) / 2
  for (const n of L) { n.x = bx - ax < 2 ? ox + ew / 2 : ox + mw / 2 + (n.px - ax) / (bx - ax) * (ew - mw); n.y = by - ay < 2 ? oy + eh / 2 : oy + mh / 2 + (n.py - ay) / (by - ay) * (eh - mh) }
  let bad = 0
  for (let q = 0; q < 160; q++) {
    bad = 0
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], dx = b.x - a.x, dy = b.y - a.y, u = (a.w + b.w) / 2 + gx - Math.abs(dx), v = (a.h + b.h) / 2 + gy - Math.abs(dy); if (u <= .5 || v <= .5) continue; bad++; if (u / (a.w + gx) <= v / (a.h + gy)) { const s = (dx < 0 ? -1 : 1) * u / 2; a.x -= s; b.x += s } else { const s = (dy < 0 ? -1 : 1) * v / 2; a.y -= s; b.y += s } }
    for (const n of L) { n.x = clamp(n.x, x0 + n.w / 2, x0 + w - n.w / 2); n.y = clamp(n.y, y0 + n.h / 2, y0 + h - n.h / 2) }
    if (!bad) break
  }
  return !bad
}
/** deyarli bir qatorda turganlar aniq bir qatorga tushadi */
function snap(L) { for (const [k, t] of [['y', 26], ['x', 22]]) { const s = [...L].sort((a, b) => a[k] - b[k]); let g = [s[0]]; const end = () => { if (g.length > 1) { const m = g.reduce((c, n) => c + n[k], 0) / g.length; for (const n of g) n[k] = m } }; for (const n of s.slice(1)) { if (n[k] - g[0][k] < t) g.push(n); else { end(); g = [n] } } end() } }
function place() {
  const el = host.value; if (!el || !el.clientWidth) return; W.value = el.clientWidth; H.value = el.clientHeight; const nr = narrow.value = W.value < 560
  const top = 60, bot = nr ? 50 : 66, pad = nr ? 9 : 26, list = shown.value; let L = null
  for (const [s, wide, mn] of KET) {
    el.style.setProperty('--s', s); el.classList.toggle('mini', !!mn); mini.value = !!mn; L = list.map(n => { const e = els[n.id], r = Math.min(6, (props.rows && props.rows[n.id]) || 0); return { id: n.id, w: e.offsetWidth, h: e.offsetHeight + (r ? r * 17 * Math.max(.8, s) + 10 : 0), ch: e.offsetHeight, px: nr && n.mx != null ? n.mx : n.x, py: nr && n.my != null ? n.my : n.y } })
    if (L.reduce((c, n) => c + n.w * n.h, 0) > W.value * H.value * .62) continue
    if (solve(L, W.value - pad * 2, H.value - top - bot, pad, top, nr ? (wide ? 26 : 12) : wide ? 58 : 30, nr ? (wide ? 26 : 14) : wide ? 42 : 22)) { S.value = s; break } S.value = s
  }
  const C = L.map(n => ({ ...n })); snap(C); const ok = C.every((a, i) => C.every((b, j) => i >= j || Math.abs(a.x - b.x) >= (a.w + b.w) / 2 + 6 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2 + 6)); if (ok) L = C
  for (const k in P) delete P[k]; for (const n of L) P[n.id] = { x: n.x, y: n.y - (n.h - n.ch) / 2, w: n.w, h: n.ch, fh: n.h }
  wire(); on.value = true
}

/* ---------- chiziqlar: kartadan kartaga, boshqa karta ustidan o‘tmaydi ---------- */
const bz = (p, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * p[0] + b * p[2] + c * p[4] + d * p[6], a * p[1] + b * p[3] + c * p[5] + d * p[7]] }
const str = p => `M${p.slice(0, 2).map(v => v.toFixed(1))}C${[2, 4, 6].map(i => p[i].toFixed(1) + ' ' + p[i + 1].toFixed(1)).join(' ')}`, rev = p => [p[6], p[7], p[4], p[5], p[2], p[3], p[0], p[1]]
function wire() {
  const seen = new Map(); for (const [a, b] of props.links || []) { if (!P[a] || !P[b] || a === b) continue; const r = seen.get(b + '>' + a); if (r) { r.two = true; continue } if (!seen.has(a + '>' + b)) seen.set(a + '>' + b, { a, b, two: false }) }
  const E = [...seen.values()], side = {}; for (const e of E) { const A = P[e.a], B = P[e.b], dx = B.x - A.x, dy = B.y - A.y; e.hz = Math.abs(dx) / (A.w + B.w) >= Math.abs(dy) / (A.h + B.h) * .92; e.sa = e.hz ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'b' : 't'; e.sb = e.hz ? (dx > 0 ? 'l' : 'r') : dy > 0 ? 't' : 'b'; (side[e.a + e.sa] = side[e.a + e.sa] || []).push([e, 'a', e.hz ? B.y : B.x]); (side[e.b + e.sb] = side[e.b + e.sb] || []).push([e, 'b', e.hz ? A.y : A.x]) }
  for (const k in side) { const l = side[k].sort((p, q) => p[2] - q[2]), n = l.length; l.forEach(([e, w], i) => { const N = P[e[w]], room = (e.hz ? N.h : N.w) * .62; e['o' + w] = (i - (n - 1) / 2) * Math.min(20, room / Math.max(1, n - 1 || 1)) }) }
  for (const e of E) { const A = P[e.a], B = P[e.b], k = e.hz ? 'y' : 'x', h = e.hz ? 'h' : 'w', lo = Math.max(A[k] - A[h] / 2, B[k] - B[h] / 2) + 13, hi = Math.min(A[k] + A[h] / 2, B[k] + B[h] / 2) - 13; if (hi < lo) continue; const m = clamp((A[k] + (e.oa || 0) + B[k] + (e.ob || 0)) / 2, lo, hi); e.oa = m - A[k]; e.ob = m - B[k] }
  const pt = (n, s, o, g = 0) => (s === 'r' ? [n.x + n.w / 2 + g, n.y + o] : s === 'l' ? [n.x - n.w / 2 - g, n.y + o] : s === 'b' ? [n.x + o, n.y + n.h / 2 + g] : [n.x + o, n.y - n.h / 2 - g]), dir = { r: [1, 0], l: [-1, 0], b: [0, 1], t: [0, -1] }
  const curve = (e, sa, sb, oa, ob, far) => { const p = pt(P[e.a], sa, oa), q = pt(P[e.b], sb, ob), d = Math.hypot(q[0] - p[0], q[1] - p[1]), k = far || Math.max(22, d * .42), u = dir[sa], v = dir[sb]; return [...p, p[0] + u[0] * k, p[1] + u[1] * k, q[0] + v[0] * k, q[1] + v[1] * k, ...q] }
  const cost = (e, c) => { let n = 0; for (let i = 1; i < 30; i++) { const [x, y] = bz(c, i / 30); if (x < 4 || x > W.value - 4 || y < 50 || y > H.value - 14) n += 3; for (const id in P) { if (id === e.a || id === e.b) continue; const q = P[id]; if (Math.abs(x - q.x) < q.w / 2 + 7 && Math.abs(y - q.y) < q.h / 2 + 7) n += 4 } for (const id of [e.a, e.b]) { const q = P[id]; if (Math.abs(x - q.x) < q.w / 2 - 2 && Math.abs(y - q.y) < q.h / 2 - 2) n += 2 } } return n }
  for (const e of E) {
    const base = curve(e, e.sa, e.sb, e.oa || 0, e.ob || 0); let best = base, bc = cost(e, base)
    if (bc) for (const s of ['t', 'b', 'l', 'r']) for (const k of [46, 84, 130]) { const c = curve(e, s, s, 0, 0, k), v = cost(e, c) + 1.5 + k * .01; if (v < bc) { bc = v; best = c } }
    e.c = best; e.d = str(best); e.k = e.a + '>' + e.b; e.len = (() => { let l = 0, q = bz(best, 0); for (let i = 1; i <= 24; i++) { const r = bz(best, i / 24); l += Math.hypot(r[0] - q[0], r[1] - q[1]); q = r } return l })()
    const head = (p, q) => { const a = Math.atan2(p[1] - q[1], p[0] - q[0]) * 57.296; return `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${a.toFixed(1)})` }; e.hb = head(bz(best, 1), bz(best, .93)); e.ha = e.two ? head(bz(best, 0), bz(best, .07)) : ''
  }
  edges.value = E
}

/* ---------- surish va yaqinlashtirish: varaq bir butun siljiydi ---------- */
const varaq = ref(null), moved = ref(false), K = { x: 0, y: 0, z: 1, tx: 0, ty: 0, tz: 1 }; let B = null, kraf = 0
function kadr(now) { const e = reduced() ? 1 : 1 - Math.exp(-Math.min(50, now - (K.l || now - 16)) * .010); K.l = now; for (const k of ['x', 'y', 'z']) K[k] += (K['t' + k] - K[k]) * e; const t = Math.abs(K.tx - K.x) + Math.abs(K.ty - K.y) < .3 && Math.abs(K.tz - K.z) < .002; if (t) for (const k of ['x', 'y', 'z']) K[k] = K['t' + k]; if (varaq.value) varaq.value.style.transform = moved.value || !t ? `translate(${K.x.toFixed(2)}px,${K.y.toFixed(2)}px) scale(${K.z.toFixed(4)})` : ''; kraf = t || dead ? 0 : requestAnimationFrame(kadr); if (t) K.l = 0 }
/** chegara: varaqning bir qismi doim ko‘rinib turadi */
const ketdi = () => { K.tx = clamp(K.tx, W.value * (.5 - K.tz), W.value * .5); K.ty = clamp(K.ty, H.value * (.5 - K.tz), H.value * .5); moved.value = Math.abs(K.tz - 1) > .02 || Math.hypot(K.tx, K.ty) > 3; if (!kraf && !dead) kraf = requestAnimationFrame(kadr) }
const kam = { turn(dx, dy) { kam.pan(dx, dy) }, pan(dx, dy) { K.tx += dx; K.ty += dy; ketdi() }, zoom(k, nx = 0, ny = 0) { const z = clamp(K.tz * k, .6, 4), cx = (nx + 1) / 2 * W.value, cy = (1 - ny) / 2 * H.value; K.tx = cx - (cx - K.tx) * z / K.tz; K.ty = cy - (cy - K.ty) * z / K.tz; K.tz = z; ketdi() }, home() { K.tx = K.ty = 0; K.tz = 1; ketdi() }, zm: () => K.tz }
/** yangi qadam kadrdan tashqarida qolsa, varaq joyiga qaytadi */
const topil = ids => { if (moved.value && ids && [...ids].some(i => { const n = P[i], x = n && n.x * K.tz + K.tx, y = n && n.y * K.tz + K.ty; return n && (x < 30 || x > W.value - 30 || y < 50 || y > H.value - 40) })) kam.home() }
const zm = k => { kam.zoom(k); B.arm() }, bos = id => { if (!B || !B.jim()) emit('pick', id) }

/* ---------- xabar harakati ---------- */
const run = f => new Promise(res => { let last = performance.now(); const t = now => { const d = Math.min(64, now - last); last = now; const r = dead ? false : f(d); if (r === undefined) requestAnimationFrame(t); else res(r) }; requestAnimationFrame(t) })
const put = (x, y, k, op, r = 0) => { const e = pk.value; if (!e) return; const w = e.offsetWidth * k / 2 + 5, h = e.offsetHeight * k / 2 + 4; e.style.transform = `translate3d(${clamp(x, w, W.value - w).toFixed(1)}px,${clamp(y, h + 48, H.value - h - 2).toFixed(1)}px,0) translate(-50%,-50%) rotate(${r}deg) scale(${k.toFixed(3)})`; e.style.opacity = op.toFixed(2) }
const hide = () => { if (pk.value) pk.value.style.opacity = 0; trail.value = null; hot.value = '' }
async function fly(a, b, m, ctx, o = {}) {
  const e = edges.value.find(q => (q.a === a && q.b === b) || (q.a === b && q.b === a)); if (!e || reduced() || !on.value) return null
  const c = e.a === a ? e.c : rev(e.c), stop = !!m.x, first = o.first !== false, last = o.last !== false, D = clamp(e.len * 2.6 + 620, 980, 2000), cut = stop ? .6 : 1, P0 = first ? 300 : 40, P2 = stop ? 1000 : last ? 260 : 40
  msg.value = { ...m, bad: false }; hot.value = e.k; trail.value = { d: str(c), c: tint(m.c), u: 0 }; await nextTick(); let t = 0
  const r = await run(dt => {
    if (!ctx.alive()) return false
    t += dt * ctx.speed.value; const u = t < P0 ? 0 : mj((t - P0) / (D * (stop ? .8 : 1))) * cut, [x, y] = bz(c, u); trail.value.u = u
    if (t < P0) put(x, y, first ? lerp(.6, 1, out3(t / P0)) : 1, first ? out3(t / P0) : 1)
    else if (t < P0 + D * (stop ? .8 : 1)) put(x, y - 3 * Math.sin(Math.PI * u / cut), 1, 1)
    else { const q = (t - P0 - D * (stop ? .8 : 1)) / P2; if (stop) { if (!msg.value.bad) msg.value = { ...msg.value, bad: true, i: typeof m.x === 'string' ? m.x : 'Rad etildi' }; put(x + Math.sin(q * 34) * 5 * Math.max(0, 1 - q * 3), y, 1, 1 - mj((q - .7) / .3)) } else put(x, y, last ? 1 - .45 * q : 1, last ? 1 - q : 1); if (q >= 1) return true }
  })
  if (last || stop || r === false) hide(); if (r && !stop) { hit.value = ''; nextTick(() => (hit.value = b)) } return r
}
async function work(a, m, ctx) {
  const n = P[a]; if (!n || reduced() || !on.value) return null; msg.value = { ...m, self: true }; await nextTick(); let t = 0; const ms = m.ms || 1700, y = n.y - n.h / 2 - 20
  const r = await run(dt => { if (!ctx.alive()) return false; t += dt * ctx.speed.value; const q = out3(t / 380), e = mj((t - ms + 320) / 320); put(n.x, y - 6 * q - 10 * e, lerp(.7, 1, q), q * (1 - e)); if (t >= ms) return true }); hide(); if (r) { hit.value = ''; nextTick(() => (hit.value = a)) } return r
}
/** qadam tugagach chiziqlarda oqim ko‘rinib turadi: kimdan kimga */
const eko = shallowRef([]), echo = l => { eko.value = (l || []).flatMap(m => m.h.map(([a, b]) => { const e = edges.value.find(q => (q.a === a && q.b === b) || (q.a === b && q.b === a)); return e ? { k: a + b, d: str(e.a === a ? e.c : rev(e.c)), c: tint(m.c) } : null }).filter(Boolean)) }
const touch = ids => { hit.value = ''; nextTick(() => (hit.value = ids[0] || '')) }, tayyor = async ctx => { while (ctx.alive() && !on.value) await new Promise(r => setTimeout(r, 40)); return ctx.alive() }
defineExpose({ fly, work, look: topil, clear() { hide(); eko.value = [] }, wake() {}, tayyor, echo, touch, live: () => on.value && !reduced(), world: () => null })
watch(() => [shown.value, props.links], () => nextTick(place))
onMounted(() => { B = boshqar(host.value, { cam: () => kam, tool: () => 'pan', flat: () => true, big: () => isBig.value, skip: e => e.target.closest('button:not(.tk-n)'), dbl: () => true }); ro = new ResizeObserver(() => { if (host.value && (host.value.clientWidth !== W.value || host.value.clientHeight !== H.value)) place() }); ro.observe(host.value); place(); document.fonts && document.fonts.ready.then(() => !dead && place()); emit('ready') })
onBeforeUnmount(() => { dead = true; cancelAnimationFrame(kraf); B && B.dispose(); ro.disconnect() })
const load = () => { clearTimeout(load.t); load.t = setTimeout(() => !dead && place(), 60) }
</script>

<template>
  <div ref="host" class="tk" :class="{ on, idle, narrow, mini, focusing: !!focus, 't-pan': moved }">
    <div ref="varaq" class="tk-v">
    <svg class="tk-w" :width="W" :height="H" aria-hidden="true">
      <g v-for="e in edges" :key="e.k" class="tk-e" :class="{ hot: hot === e.k, dim: focus && !(focus.has(e.a) && focus.has(e.b)) }"><path class="c0" :d="e.d" /><path class="c1" :d="e.d" /><path class="ah" d="M-7 0L-16-5v10z" :transform="e.hb" /><path v-if="e.two" class="ah" d="M-7 0L-16-5v10z" :transform="e.ha" /><circle v-for="(q, i) in [0, 6]" :key="i" class="pt" :cx="e.c[q]" :cy="e.c[q + 1]" r="6" /></g>
      <path v-for="e in eko" :key="e.k" class="tk-ek" :d="e.d" :style="{ stroke: e.c }" />
      <path v-if="trail" class="tk-tr" :d="trail.d" pathLength="1" :style="{ stroke: trail.c, strokeDashoffset: 1 - trail.u }" />
    </svg>
    <button v-for="n in shown" :key="n.id" :ref="e => (els[n.id] = e)" type="button" class="tk-n" :class="[{ dim: focus && !focus.has(n.id), hit: hit === n.id, busy: busy === n.id, pick: picked === n.id }, marks && marks[n.id] ? 'm-' + marks[n.id] : '']"
      :style="{ '--c': tint(n.c), left: (P[n.id] ? P[n.id].x : 0) + 'px', top: (P[n.id] ? P[n.id].y : 0) + 'px' }" @click="bos(n.id)">
      <span class="tk-i"><img :src="surat(n.icon, n.c)" alt="" decoding="async" draggable="false" @load="load"></span>
      <span class="tk-t"><b>{{ bosh(n.label) }}</b><small v-if="n.sub">{{ bosh(n.sub) }}</small></span>
      <i class="tk-m" aria-hidden="true"><Icon v-if="marks && marks[n.id] === 'bad'" name="x" :size="13" :stroke="3.2" /><Icon v-else-if="marks && marks[n.id] === 'ok'" name="check" :size="13" :stroke="3.2" /></i>
      <span v-if="(chips && chips[n.id]) || (uis && uis[n.id])" class="tk-s"><span v-for="(u, k) in (uis && uis[n.id]) || []" :key="'u' + k" class="u"><b>{{ u[1] }}</b></span><span v-for="(v, k) in (chips && chips[n.id]) || {}" :key="k"><em v-if="!String(k).startsWith('_')">{{ k }}</em><b :key="v">{{ v }}</b></span></span>
    </button>
    <div ref="pk" class="tk-pk" :class="{ bad: msg && msg.bad, self: msg && msg.self }" :style="msg ? { '--c': tint(msg.c) } : null"><template v-if="msg"><i><Icon :name="msg.bad ? 'x' : msg.icon || (msg.enc ? 'lock' : msg.self ? 'cog' : 'mailS')" :size="14" :stroke="2.3" /></i><span><b>{{ msg.l }}</b><small v-if="msg.i">{{ msg.i }}</small></span></template></div>
    </div>
    <p v-if="cap && !idle" :key="cap" class="tk-cap"><span v-html="cap"></span></p>
    <Asboblar :moved="moved" :can-big="canBig" :is-big="isBig" @zoom="zm" @home="kam.home()" @big="toggleBig" />
    <slot />
  </div>
</template>
