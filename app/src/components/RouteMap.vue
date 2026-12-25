<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { stationsOf, chapterProgress, currentChapter, ZONES } from '../lib/store.js'
import { volByN } from '../lib/volumes.js'
import { chHash } from '../lib/router.js'
import Blocks3D from '../sim/three/Blocks3D.vue'
const props = defineProps({ vol: { type: Number, default: 1 } })
const list = computed(() => stationsOf(props.vol))

const box = ref(null)
const scroller = ref(null)
const W = ref(960)
let ro
onMounted(() => {
  ro = new ResizeObserver(([e]) => { W.value = Math.round(e.contentRect.width) })
  ro.observe(box.value)
  W.value = box.value.clientWidth || 960
  nextTick(() => {
    if (narrow.value && scroller.value) {
      const s = stations.value[here.value]
      if (s) scroller.value.scrollLeft = Math.max(0, s.x - scroller.value.clientWidth / 2)
    }
  })
})
onBeforeUnmount(() => ro && ro.disconnect())

const narrow = computed(() => W.value < 640)
const R = 52
const geo = computed(() => {
  const n = list.value.length
  if (narrow.value) {
    const step = 92, pad = 40
    return { w: pad * 2 + step * (n - 1), h: 150, pts: list.value.map((c, i) => ({ x: pad + i * step, y: 46, row: 0 })), step }
  }
  const per = Math.ceil(n / 2)
  const pad = 44
  const step = (W.value - pad * 2 - R) / (per - 1)
  const y1 = 46, y2 = y1 + 2 * R
  const pts = list.value.map((c, i) => i < per
    ? { x: pad + i * step, y: y1, row: 0 }
    : { x: pad + (per - 1) * step - (i - per) * step, y: y2, row: 1 })
  return { w: W.value, h: y2 + 76, pts, step, per }
})

const here = computed(() => {
  const cur = currentChapter.value
  if (!cur || (cur.vol ?? 1) !== props.vol) return -1
  return list.value.findIndex(s => s.num === cur.num)
})

const stations = computed(() => list.value.map((s, i) => {
  const p = geo.value.pts[i]
  const c = s.ch
  const pr = c ? chapterProgress(c) : { pct: 0, complete: false }
  const color = c ? (ZONES[c.zone] || ZONES.blue).css : volByN(props.vol).color
  return { c: c || { num: s.num, short: s.short }, i, ...p, pr, color, na: !c, state: !c ? 'na' : pr.complete ? 'done' : pr.pct > 0 ? 'part' : 'none' }
}))

const segs = computed(() => {
  const st = stations.value, out = []
  for (let i = 0; i < st.length - 1; i++) {
    const a = st[i], b = st[i + 1]
    let d
    if (a.row !== b.row) d = `M${a.x} ${a.y} A ${R} ${R} 0 0 1 ${b.x} ${b.y}`
    else d = `M${a.x} ${a.y} L${b.x} ${b.y}`
    out.push({ d, color: b.color, lit: i + 1 <= here.value, na: b.na, i })
  }
  return out
})

function words(t, max) {
  const out = []
  let line = ''
  for (const w of t.split(' ')) {
    if ((line + ' ' + w).trim().length > max && line) { out.push(line); line = w } else line = (line + ' ' + w).trim()
  }
  if (line) out.push(line)
  return out.slice(0, 2)
}
const maxChars = computed(() => Math.max(9, Math.floor((geo.value.step - 6) / 7.4)))
/* 3D: bekatlar ilon izi bo‘lib joylashadi, bosib o‘tilgan yo‘l yonadi, o‘qilgan bekat ko‘tariladi */
const slim = computed(() => W.value < 620)
const items = computed(() => {
  const st = stations.value, n = st.length, o = [], per = slim.value ? 3 : Math.ceil(n / 2), sx = slim.value ? 2.35 : Math.min(2, 13.4 / Math.max(1, per - 1)), sz = slim.value ? 2.4 : 3, R = Math.ceil(n / per), d = slim.value ? .92 : .98
  const P = i => { const r = Math.floor(i / per), k = i % per; return [((r % 2 ? per - 1 - k : k) - (per - 1) / 2) * sx, (r - (R - 1) / 2) * sz] }
  st.forEach((s, i) => {
    const [x, z] = P(i), done = s.state === 'done', h = s.na ? .1 : done ? .5 : .24 + s.pr.pct * .2, me = i === here.value, id = 's' + s.c.num
    o.push({ id, s: 'cyl', p: [x, 0, z], z: [d, h, d], c: s.color, o: s.na ? .35 : 1, fade: true, g: done || me ? .2 : 0, pick: !s.na, k: 3.4, l: String(s.c.num), lc: done ? 'inv' : 'bare', la: .5, ly: h * .5 + .05, stay: true })
    if (!done && !s.na) o.push({ id: 'k' + s.c.num, s: 'cyl', p: [x, h - .01, z], z: [d * .74, .06, d * .74], c: 'body', pick: true, sh: false, k: 3.4 })
    o.push({ id: 'n' + s.c.num, p: [x, 0, z + .56], z: [slim.value ? .01 : 1.5, .01, .3], o: 0, sh: false, l: words(s.c.short, slim.value ? 13 : 12).join('\n'), lc: (me ? 'on' : 'sm') + ' ml', la: 0, lz: slim.value ? -.04 : .06 })
    if (me) o.push({ id: 'you', s: 'model', m: 'user', p: [x + .3, h + .02, z - .16], z: .42, c: 'amber', l: 'Siz shu yerda', lc: 'on', la: 1 })
    if (i) { const [a, b] = P(i - 1), D = Math.hypot(x - a, z - b), t = d / 2 / D, on = i <= here.value || (done && st[i - 1].state === 'done'); o.push({ id: 'l' + i, s: 'link', p: [a + (x - a) * t, .12, b + (z - b) * t], b: [x - (x - a) * t, .12, z - (z - b) * t], z: on ? .1 : .07, c: s.color, o: on ? 1 : .4, g: on ? .3 : 0, fade: true, sh: false, fl: { n: 1, s: on ? .5 : .22, c: s.color, r: on ? .13 : .09 } }) }
  })
  return o
})
const pick = id => { const m = id.match(/^[sk](\d+)$/); if (m) location.hash = chHash(props.vol, +m[1]) }
// izoh: shu tomdagi zonalar o‘z nomi bilan
const legend = computed(() => {
  const m = new Map()
  for (const { ch } of stationsOf(props.vol)) if (ch) { if (!m.has(ch.zone)) m.set(ch.zone, new Set()); m.get(ch.zone).add(ch.zonename || 'Kirish') }
  return [...m].map(([k, names]) => ({ css: (ZONES[k] || ZONES.blue).css, name: [...names].join(', ') }))
})
</script>

<template>
  <div ref="box" class="rmap">
    <Blocks3D :key="slim" :items="items" :h="slim ? 660 : 420" :az="slim ? -.07 : -.2" :el="slim ? .92 : .7" :floor=".7" :pad="{ x: slim ? 12 : 20, t: 24, b: 26 }" :label="`O‘quv yo‘li: ${list.length} bekat, har biri bitta bob`" @pick="pick"><template #flat>
    <div ref="scroller" class="rmap-sc" :class="{ 'is-narrow': narrow }">
      <svg :width="geo.w" :height="geo.h" :viewBox="`0 0 ${geo.w} ${geo.h}`" role="img" :aria-label="`O‘quv yo‘li: ${list.length} bekat, har biri bitta bob`">
        <g fill="none" stroke-linecap="round">
          <path v-for="s in segs" :key="'b' + s.i" :d="s.d" :stroke="`color-mix(in srgb, ${s.color} ${s.na ? 14 : 24}%, var(--bg))`" stroke-width="8" :stroke-dasharray="s.na ? '2 12' : null" />
          <path v-for="s in segs" v-show="s.lit" :key="'l' + s.i" :d="s.d" :stroke="s.color" stroke-width="8" pathLength="1" class="rmap-lit" :style="{ animationDelay: s.i * 90 + 'ms' }" />
        </g>
        <component :is="s.na ? 'g' : 'a'" v-for="s in stations" :key="s.c.num" :href="s.na ? null : chHash(vol, s.c.num)" class="rmap-st" :class="['is-' + s.state, { 'is-here': s.i === here }]" :style="{ '--z': s.color, animationDelay: 120 + s.i * 60 + 'ms' }">
          <title>{{ s.c.num }}-bob · {{ s.c.short }} — {{ s.na ? 'yozilmoqda' : Math.round(s.pr.pct * 100) + '%' }}</title>
          <circle v-if="s.i === here" class="rmap-halo" :cx="s.x" :cy="s.y" r="22" :fill="s.color" />
          <circle :cx="s.x" :cy="s.y" r="15" class="rmap-dot" :stroke="s.state === 'none' || s.na ? `color-mix(in srgb, ${s.color} ${s.na ? 30 : 55}%, var(--bg))` : s.color" :stroke-dasharray="s.na ? '3 4' : null" />
          <circle v-if="s.state === 'part'" :cx="s.x" :cy="s.y" r="15" fill="none" :stroke="s.color" stroke-width="4" pathLength="1"
            :stroke-dasharray="`${s.pr.pct} 1`" :transform="`rotate(-90 ${s.x} ${s.y})`" />
          <path v-if="s.state === 'done'" :d="`M${s.x - 5.5} ${s.y + 0.5} l3.8 3.8 l7.2 -7.6`" stroke="#fff" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round" />
          <text v-else :x="s.x" :y="s.y + 4.2" text-anchor="middle" class="rmap-n">{{ s.c.num }}</text>
          <text :x="s.x" :y="s.y + 34" text-anchor="middle" class="rmap-lb">
            <tspan v-for="(w, k) in words(s.c.short, maxChars)" :key="k" :x="s.x" :dy="k ? 15 : 0">{{ w }}</tspan>
          </text>
        </component>
        <g v-if="here >= 0 && stations[here]" class="rmap-you" :transform="`translate(${stations[here].x} ${stations[here].y - 34})`">
          <rect x="-44" y="-12" width="88" height="22" rx="11" />
          <text y="3.5" text-anchor="middle">Siz shu yerda</text>
        </g>
      </svg>
    </div>
    </template></Blocks3D>
    <ul class="rmap-legend">
      <li v-for="z in legend" :key="z.css"><span :style="{ background: z.css }"></span>{{ z.name }}</li>
    </ul>
  </div>
</template>
