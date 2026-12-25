<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { VOLUMES, STATUS } from '../lib/volumes.js'
import { vdata, stationsOf, chapterProgress, currentChapter, volProgress, zoneOf } from '../lib/store.js'
import { chHash, volHash } from '../lib/router.js'
import Blocks3D from '../sim/three/Blocks3D.vue'

const box = ref(null), full = ref(900), W = computed(() => Math.max(200, full.value < 640 ? full.value : full.value - 224))
let ro
onMounted(() => { ro = new ResizeObserver(([e]) => { full.value = Math.round(e.contentRect.width) }); ro.observe(box.value); full.value = box.value.clientWidth || 900 })
onBeforeUnmount(() => ro && ro.disconnect())

const rows = computed(() => VOLUMES.map(v => {
  const st = stationsOf(v.n)
  const pad = 12
  const step = (W.value - pad * 2) / Math.max(1, st.length - 1)
  const cur = currentChapter.value
  const pts = st.map((s, i) => {
    const pr = s.ch ? chapterProgress(s.ch) : null
    return {
      ...s, x: pad + i * step, pr,
      color: s.ch ? zoneOf(s.ch).css : v.color,
      state: !s.ch ? 'na' : pr.complete ? 'done' : pr.pct > 0 ? 'part' : 'none',
      here: !!(cur && s.ch && (cur.vol ?? 1) === v.n && cur.num === s.num),
    }
  })
  const pr = vdata[v.n] ? volProgress(v.n) : null
  // the line is lit up to the furthest station with any progress
  let lit = -1
  pts.forEach((p, i) => { if (p.pr && p.pr.pct > 0) lit = i })
  return { ...v, pts, pr, lit, litX: lit >= 0 ? pts[lit].x : pad }
}))
const r = computed(() => (W.value < 420 ? 6 : 8))

/* 3D: har tom — rels, har bob — bekat. O‘qilgan bekat ko‘tariladi, chiroqlar liniya bo‘ylab yuradi */
const HEAD = ['terminal', 'browser', 'server', 'database', 'sparkle', 'bot', 'layers']
const slim = computed(() => full.value < 620), mid = computed(() => full.value < 820), tip = ref(null)
const items = computed(() => {
  const o = [], sl = slim.value, len = sl ? 7.2 : 11.6, dz = sl ? 1.66 : 1.3, x0 = sl ? -3.6 : -3.5
  rows.value.forEach((v, i) => {
    const z = (i - (rows.value.length - 1) / 2) * dz, n = v.pts.length, X = k => x0 + k * len / Math.max(1, n - 1), pct = v.pr ? Math.round(v.pr.pct * 100) : 0
    o.push({ id: 'r' + v.n, s: 'link', p: [X(0), .15, z], b: [X(n - 1), .15, z], z: .06, c: v.color, o: .42, fade: true, pick: true, sh: false, fl: { n: 2, s: .07, c: v.color, r: .1 } })
    if (v.lit > 0) o.push({ id: 'l' + v.n, s: 'link', p: [X(0), .15, z], b: [X(v.lit), .15, z], z: .09, c: v.color, g: .3, sh: false })
    if (!sl) o.push({ id: 'm' + v.n, s: 'model', m: HEAD[v.n] || 'book', p: [x0 - 1.2, 0, z], z: .44, c: v.color, pick: true })
    o.push({ id: 't' + v.n, p: sl ? [x0 + 1.2, .02, z - .62] : [x0 - 3.55, .02, z], z: [sl ? .01 : 3.6, .01, .2], o: 0, sh: false, l: `${v.n} · ${v.title}`, ls: mid.value && !sl ? null : v.pr ? pct + '%' : STATUS[v.status], lc: mid.value ? 'row sm' : 'row', la: .5, stay: true })
    v.pts.forEach((p, k) => {
      const id = `s${v.n}-${p.num}`, part = p.pr ? p.pr.pct : 0, done = p.state === 'done', h = done ? .46 : .22 + part * .2, d = sl ? .34 : .42, on = tip.value === id
      o.push({ id, s: 'cyl', p: [X(k), 0, z], z: [d, h, d], c: p.ch ? p.color : v.color, o: p.ch ? 1 : .4, g: done ? .22 : 0, pick: !!p.ch, k: 4, ...(on ? { l: `${p.num}. ${p.short}`, ls: Math.round(part * 100) + '%', lc: 'on', la: 1 } : p.here && !sl ? { l: 'Siz shu yerda', lc: 'on', la: 1, ly: .55 } : {}) })
      if (!done) o.push({ id: 'k' + id, s: 'cyl', p: [X(k), h - .01, z], z: [d * .62, .05, d * .62], c: 'body', pick: !!p.ch, sh: false, k: 4 })
      if (p.here) o.push({ id: 'you', s: 'model', m: 'user', p: [X(k), h + .02, z], z: .32, c: 'amber', pick: true })
    })
  })
  return o
})
function pick(id) {
  const s = id.replace(/^k/, '').match(/^s(\d+)-(\d+)$/); if (s) { location.hash = chHash(+s[1], +s[2]); return }
  if (id === 'you') { const c = currentChapter.value; if (c) location.hash = chHash(c.vol ?? 1, c.num); return }
  const v = id.match(/^[rm](\d+)$/); if (v) location.hash = volHash(+v[1])
}
const hover = id => { const s = id && id.replace(/^k/, ''); tip.value = s && /^s\d/.test(s) ? s : null }
</script>

<template>
  <div ref="box">
  <Blocks3D :key="slim" :items="items" :h="slim ? 600 : 480" :az="slim ? -.07 : -.13" :el="slim ? 1 : .8" :floor="slim ? .5 : .7" :pad="{ x: slim ? 10 : 18, t: 22, b: 18 }" label="Tarmoq xaritasi: yetti tom — yetti liniya, har bob — bekat" @pick="pick" @hover="hover"><template #flat>
  <div class="nw">
    <div v-for="v in rows" :key="v.n" class="nw-row" :class="'st-' + v.status" :style="{ '--vc': v.color, '--vb': v.bg }">
      <a class="nw-l" :href="volHash(v.n)">
        <span class="nw-n">{{ v.n }}</span>
        <span class="nw-t"><b>{{ v.title }}</b><small>{{ v.pr ? Math.round(v.pr.pct * 100) + '% · ' + v.pr.done + '/' + v.pr.total + ' mashq' : STATUS[v.status] }}</small></span>
      </a>
      <div class="nw-tr">
        <svg :width="W" height="40" :viewBox="`0 0 ${W} 40`" role="img" :aria-label="`${v.n}-tom ${v.title}: ${v.pts.length} bekat`">
          <line :x1="12" y1="20" :x2="W - 12" y2="20" class="nw-base" :stroke-dasharray="v.status === 'planned' ? '2 9' : null" />
          <line v-if="v.lit >= 0" :x1="12" y1="20" :x2="v.litX" y2="20" class="nw-lit" pathLength="1" />
          <component :is="p.ch ? 'a' : 'g'" v-for="p in v.pts" :key="p.num" :href="p.ch ? chHash(v.n, p.num) : null" class="nw-st" :class="['is-' + p.state, { here: p.here }]" :style="{ '--z': p.color }">
            <title>{{ v.n }}-tom · {{ p.num }}. {{ p.short }}{{ p.pr ? ' — ' + Math.round(p.pr.pct * 100) + '%' : v.status === 'planned' ? ' — rejada' : ' — yozilmoqda' }}</title>
            <circle v-if="p.here" :cx="p.x" cy="20" :r="r + 7" class="nw-halo" />
            <circle :cx="p.x" cy="20" :r="r" class="nw-dot" />
            <circle v-if="p.state === 'part'" :cx="p.x" cy="20" :r="r" class="nw-arc" pathLength="1" :stroke-dasharray="`${p.pr.pct} 1`" :transform="`rotate(-90 ${p.x} 20)`" />
          </component>
        </svg>
      </div>
    </div>
  </div>
  </template></Blocks3D>
  </div>
</template>
