<script setup>
// Commitlar grafigi: yangisi tepada, yo‘laklar — branch chiziqlari. Ko‘rsatkichlar (branch, HEAD) siljib o‘tadi.
import { computed, ref, onBeforeUpdate, onUpdated } from 'vue'
import { layout, laneColor } from './gitview.js'
import { reduced } from '../player.js'
const props = defineProps({ snap: Object, title: String, empty: String, compact: Boolean })
const H = computed(() => (props.compact ? 32 : 38)), W = 20, R = 6.5
const L = computed(() => layout(props.snap))
const x = l => 13 + l * W, y = r => r * H.value + H.value / 2
const path = e => {
  const [x1, y1, x2, y2] = [x(e.a[0]), y(e.a[1]), x(e.b[0]), y(e.b[1])], h = H.value
  if (x1 === x2) return `M${x1} ${y1}V${y2}`
  return e.m ? `M${x1} ${y1}C${x1} ${y1 + h * .6},${x2} ${y1 + h * .4},${x2} ${y1 + h}V${y2}` : `M${x1} ${y1}V${y2 - h}C${x1} ${y2 - h * .4},${x2} ${y2 - h * .6},${x2} ${y2}`
}
const root = ref(null)
let old = new Map()
const measure = () => { const m = new Map(); if (!root.value) return m; const o = root.value.getBoundingClientRect(); root.value.querySelectorAll('[data-fk]').forEach(el => { const r = el.getBoundingClientRect(); m.set(el.dataset.fk, { x: r.left - o.left, y: r.top - o.top, el }) }); return m }
onBeforeUpdate(() => { old = measure() })
onUpdated(() => {
  if (reduced()) return
  for (const [k, n] of measure()) {
    const o = old.get(k), dx = o ? o.x - n.x : 0, dy = o ? o.y - n.y : 0
    if (o && (Math.abs(dx) > 1 || Math.abs(dy) > 1)) n.el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' })
    else if (!o) n.el.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,1.4,.4,1)' })
  }
})
</script>
<template>
  <div ref="root" class="gg" :class="{ 'gg-c': compact }">
    <h5 v-if="title" class="gg-t">{{ title }}</h5>
    <p v-if="!L.rows.length" class="gg-e">{{ empty || 'Hali commit yo‘q' }}</p>
    <div v-else class="gg-b" :style="{ height: L.rows.length * H + 'px' }">
      <svg class="gg-s" :width="x(L.lanes) + 4" :height="L.rows.length * H" aria-hidden="true">
        <path v-for="e in L.edges" :key="e.id" :d="path(e)" class="gg-l" :class="{ lost: e.lost }" :style="{ stroke: e.lost ? 'var(--muted)' : laneColor(e.c) }" />
        <g v-for="c in L.rows" :key="c.id" class="gg-n" :class="{ lost: c.lost, head: c.id === snap.head, merge: c.p.length > 1 }" :style="{ transform: `translate(${x(c.lane)}px,${y(c.row)}px)`, '--gc': c.lost ? 'var(--muted)' : laneColor(c.lane) }"><circle v-if="c.id === snap.head" :r="R + 4.5" class="gg-h" /><circle :r="R" /></g>
      </svg>
      <div v-for="c in L.rows" :key="c.id" class="gg-r" :class="{ lost: c.lost }" :style="{ transform: `translateY(${c.row * H}px)`, height: H + 'px', paddingLeft: x(L.lanes) + 6 + 'px' }" :title="`${c.id}\n${c.an}\n${c.body}`">
        <span v-for="r in c.refs" :key="r.k + r.n" class="gg-ref" :class="['k-' + r.k, { cur: r.cur }]" :data-fk="r.k + ':' + r.n" :style="{ '--gc': laneColor(c.lane) }"><i v-if="r.cur" class="gg-hd">HEAD</i>{{ r.n }}</span>
        <span class="gg-m">{{ c.msg }}</span><code>{{ c.s }}</code>
      </div>
    </div>
  </div>
</template>
