<script setup>
// Arxitektura grafigi: komponentlar, ular orasidagi oqim va har birining yuklamasi (jonli kadr bo‘yicha)
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import Icon from '../../components/Icon.vue'
const props = defineProps({ d: Object, f: Object, off: { type: Array, default: () => [] }, click: Boolean })
const emit = defineEmits(['node'])
const ICON = { client: 'user', cdn: 'globe', lb: 'router', service: 'server', cache: 'zap', db: 'database', external: 'bot', storage: 'bucket', queue: 'queue', worker: 'cog' }
const NARROW = { client: 1, cdn: 1, lb: 1 }
const el = ref(null), W = ref(760)
let ro
onMounted(() => { const s = () => { if (el.value) W.value = el.value.clientWidth || W.value }; s(); if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(s); ro.observe(el.value) } })
onBeforeUnmount(() => ro && ro.disconnect())
const NW = 80, NH = 82, WH = 96
const list = computed(() => [{ name: 'client', type: 'client', label: 'Mijozlar' }, ...Object.values(props.d.C)])
const L = computed(() => {
  const by = t => list.value.filter(n => n.type === t), P = {}, put = (n, x, y, w, h) => { P[n.name] = { x, y, w, h, cx: x + w / 2, cy: y + h / 2 } }
  const data = [...by('cache'), ...by('db'), ...by('external'), ...by('storage'), ...by('queue')], front = [by('client'), by('cdn'), by('lb'), ...by('service').map(s => [s])].filter(c => c.length)
  const cols = [...front, data, by('worker')].filter(c => c.length), thin = cols.filter(c => NARROW[c[0].type]).length, fat = cols.length - thin, room = (W.value - thin * NW - (cols.length - 1) * 34) / fat, WW = Math.max(124, Math.min(158, room)), ws = cols.map(c => (NARROW[c[0].type] ? NW : WW)), need = ws.reduce((a, b) => a + b, 0)
  if (W.value - need >= (cols.length - 1) * 22) { // keng ekran: chapdan o‘ngga
    const gap = Math.min(92, (W.value - need) / (cols.length - 1)), left = (W.value - need - gap * (cols.length - 1)) / 2, H = Math.max(by('cdn').length ? 184 : 104, data.length * (WH + 14) - 14)
    let x = left
    cols.forEach((c, i) => {
      const w = ws[i], h = NARROW[c[0].type] ? NH : WH, tot = c.length * (h + 14) - 14
      c.forEach((n, k) => { let y = (H - tot) / 2 + k * (h + 14); if (n.type === 'cdn') y -= 49; if (n.type === 'worker' && by('queue')[0]) y = P[by('queue')[0].name].y; put(n, x, y, w, h) })
      x += w + gap
    })
    return { P, H, wide: true }
  }
  // tor ekran: yuqoridan pastga
  const w0 = W.value, top = [by('client'), by('cdn'), by('lb')].flat(), cdn = by('cdn').length, g0 = Math.min(56, (w0 - top.length * NW) / Math.max(1, top.length - 1)), l0 = (w0 - top.length * NW - g0 * (top.length - 1)) / 2
  let y = 0
  top.forEach((n, i) => put(n, l0 + i * (NW + g0), n.type === 'cdn' || !cdn ? 0 : 46, NW, NH)); y += NH + (cdn ? 46 : 0) + 30
  by('service').forEach(n => { const w = Math.min(230, w0); put(n, (w0 - w) / 2, y, w, WH); y += WH + 32 })
  let a = [...by('cache'), ...by('queue')], b = [...by('db'), ...by('external'), ...by('storage')]
  if (!a.length && b.length > 1) a = [b.shift()]
  const g = 28, w = Math.min(190, (w0 - g) / 2), cl = w0 / 2 - g / 2 - w, cr = w0 / 2 + g / 2
  if (!a.length && b.length === 1) { put(b[0], (w0 - w) / 2, y, w, WH); y += WH }
  else { a.forEach((n, i) => put(n, cl, y + i * (WH + 26), w, WH)); b.forEach((n, i) => put(n, cr, y + i * (WH + 26), w, WH)); const q = by('queue')[0], wk = by('worker')[0]; let rows = Math.max(a.length, b.length); if (wk) { const k = a.indexOf(q) + 1; put(wk, cl, y + k * (WH + 26), w, WH); rows = Math.max(rows, k + 1) } y += rows * (WH + 26) - 26 }
  return { P, H: y, wide: false }
})
const flow = k => (props.f ? props.f.link[k] || 0 : 0)
const badOf = n => { const f = props.f; if (!f) return 0; let s = 0; for (const k in f.why) if (k.slice(0, k.lastIndexOf(':')) === n) s += f.why[k]; return f.flow[n] ? s / Math.max(f.flow[n], 1) : 0 }
const edges = computed(() => Object.entries(props.d.links).map(([k, [a, b]]) => {
  const { P, wide } = L.value, s = P[a], t = P[b]; if (!s || !t) return null
  let d
  if (wide) {
    if (t.x > s.x) { const x1 = s.x + s.w, x2 = t.x, m = Math.max(14, (x2 - x1) * .5); d = `M${x1} ${s.cy}C${x1 + m} ${s.cy} ${x2 - m} ${t.cy} ${x2} ${t.cy}` } else d = `M${s.cx} ${s.y}C${s.cx} ${t.cy + 6} ${s.cx} ${t.cy} ${t.x + t.w} ${t.cy}`
  } else {
    const mid = W.value / 2
    if (Math.abs(s.y - t.y) < 50 && s.h === NH) d = `M${s.x + s.w} ${s.cy}C${s.x + s.w + 12} ${s.cy} ${t.x - 12} ${t.cy} ${t.x} ${t.cy}`
    else if (s.h === NH || Math.abs(s.cx - t.cx) < 4) d = `M${s.cx} ${s.y + s.h}C${s.cx} ${s.y + s.h + 18} ${t.cx} ${t.y - 18} ${t.cx} ${t.y}`
    else if (t.y > s.y && t.y - (s.y + s.h) < 40) d = `M${mid} ${s.y + s.h}C${mid} ${s.y + s.h + 18} ${t.cx} ${t.y - 18} ${t.cx} ${t.y}`
    else if (t.y > s.y) { const inn = t.cx < mid ? t.x + t.w : t.x; d = `M${mid} ${s.y + s.h}L${mid} ${t.cy - 14}Q${mid} ${t.cy} ${inn} ${t.cy}` }
    else { const a1 = s.cx < mid ? s.x + s.w : s.x, b1 = t.cx < mid ? t.x + t.w : t.x, m = mid + 6; d = `M${a1} ${s.cy}Q${m} ${s.cy} ${m} ${s.cy - 14}L${m} ${t.cy + 14}Q${m} ${t.cy} ${b1} ${t.cy}` }
  }
  const v = flow(k), bad = badOf(b) > .02
  return { k, d, v, bad, w: v ? Math.min(6, 2 + Math.log10(1 + v)) : 1.5, s: v ? Math.max(.35, 2.6 - Math.log10(1 + v) * .7) : 0 }
}).filter(Boolean))
const n0 = v => (v >= 1000 ? (v / 1000).toFixed(v < 10000 ? 1 : 0).replace('.', ',') + 'k' : v < 10 && v % 1 ? v.toFixed(1).replace('.', ',') : Math.round(v).toString())
const view = computed(() => list.value.map(n => {
  const p = L.value.P[n.name], f = props.f, u = f ? f.util[n.name] || 0 : 0, up = f ? f.alive[n.name] : 1
  const o = { ...n, p, icon: ICON[n.type], narrow: !!NARROW[n.type], cls: '', bar: null, right: '', sub: '', boxes: null }
  const t = o.type
  if (t === 'client') { o.sub = f ? n0(f.rps) + '/s' : ''; return o }
  if (t === 'cdn') { o.sub = Math.round(n.hit * 100) + '% hit'; return o }
  if (t === 'lb') { o.sub = f ? n0(f.flow[n.name] || 0) + '/s' : ''; return o }
  const dead = f && !up, lam = f ? f.flow[n.name] || 0 : 0
  if (t === 'service' || t === 'worker') {
    const tot = Math.max(n.replicas, up || 0), pend = f && f.pend[n.name] ? f.pend[n.name] : 0
    o.boxes = tot + pend > 10 ? null : [...Array.from({ length: tot }, (_, i) => (i < (f ? up : tot) ? 'a' : 'x')), ...Array(pend).fill('p')]
    o.sub = o.boxes ? n.size : `${f ? up : tot} nusxa · ${n.size}`; o.right = Math.round(u * 100) + '%'; o.bar = u; o.foot = t === 'worker' && f && f.backlog[n.name] > 1 ? `navbatda ${n0(f.backlog[n.name])} ish` : n0(lam) + (t === 'worker' ? ' ish/s' : ' so‘rov/s')
  } else if (t === 'db') {
    o.boxes = ['a', ...Array(Math.min(8, n.replicas)).fill('r'), ...(n.standby ? ['s'] : [])]; if (dead) o.boxes[0] = 'x'
    o.sub = n.size + (n.shards > 1 ? ` · ${n.shards} shard` : ''); o.right = Math.round(u * 100) + '%'; o.bar = u; o.foot = n0(lam) + ' so‘rov/s'
  } else if (t === 'cache') { const w = f ? f.warm[n.name] : 1; o.boxes = Array.from({ length: n.replicas }, (_, i) => (i < (f ? up : 1) ? 'a' : 'x')); o.sub = n.size; o.right = Math.round(n.hit * w * 100) + '%'; o.bar = n.hit * w; o.good = true; o.foot = 'keshdan topildi' }
  else if (t === 'queue') { o.sub = 'xabarlar'; o.foot = n0(lam) + ' ish/s' }
  else if (t === 'external') { o.sub = dead ? 'javob yo‘q' : `javob ${n.latency >= 1000 ? (n.latency / 1000).toFixed(1).replace('.', ',') + ' s' : n.latency + ' ms'}`; o.note = [n.timeout ? n.timeout / 1000 + ' s timeout' : 'timeoutsiz', n.breaker ? 'breaker' : ''].filter(Boolean).join(' · '); o.foot = n0(lam) + ' so‘rov/s' }
  else { o.sub = ''; o.foot = n0(lam) + ' so‘rov/s' }
  o.cls = dead ? 'dead' : o.good ? '' : u >= 1 ? 'over' : u > .8 ? 'hot' : ''
  if (!dead && badOf(n.name) > .02) o.cls = 'over'
  return o
}))
</script>
<template>
  <div ref="el" class="ar-g" :style="{ height: L.H + 'px' }">
    <svg class="ar-e" :viewBox="`0 0 ${W} ${L.H}`" :width="W" :height="L.H" aria-hidden="true">
      <g v-for="e in edges" :key="e.k" :class="{ bad: e.bad, idle: !e.v }"><path :d="e.d" class="ar-e0" /><path v-if="e.v" :d="e.d" class="ar-e1" :style="{ strokeWidth: e.w, animationDuration: e.s + 's' }" /></g>
    </svg>
    <component :is="click && n.type !== 'client' ? 'button' : 'div'" v-for="n in view" :key="n.name" :type="click && n.type !== 'client' ? 'button' : null" class="ar-n" :class="[n.cls, { nar: n.narrow }]" :style="{ left: n.p.x + 'px', top: n.p.y + 'px', width: n.p.w + 'px', height: n.p.h + 'px' }" :title="click && n.type !== 'client' ? n.label + ': bosib o‘chiring yoki tiklang' : null" @click="click && emit('node', n)">
      <template v-if="n.narrow"><Icon :name="n.icon" :size="19" /><b>{{ n.label }}</b><small>{{ n.sub }}</small></template>
      <template v-else>
        <span class="ar-h"><Icon :name="n.icon" :size="15" /><b>{{ n.label }}</b></span>
        <span class="ar-s"><i v-for="(b, i) in n.boxes || []" :key="i" :class="b"></i><small>{{ n.sub }}</small></span>
        <span v-if="n.bar !== null" class="ar-br"><span class="ar-b" :class="{ good: n.good }"><i :style="{ width: Math.min(100, n.bar * 100) + '%' }"></i></span><em>{{ n.right }}</em></span>
        <small v-if="n.note" class="ar-f">{{ n.note }}</small>
        <small class="ar-f">{{ n.foot }}</small>
      </template>
    </component>
  </div>
</template>
