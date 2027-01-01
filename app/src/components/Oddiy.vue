<script setup>
/* Bob boshi: “avval oddiy qilib”. Qurilmalar studiyada turadi, yorug‘lik biridan ikkinchisiga yuradi va har biri o‘z ishini aytadi.
   Harakat faqat ko‘rinib turganda ishlaydi; qurilmani bossangiz, o‘sha joyda to‘xtab turadi. */
import { ref, reactive, onMounted, onBeforeUnmount, nextTick } from 'vue'
const props = defineProps({ o: { type: Object, required: true } })
const el = ref(null), st = ref(null), cur = ref(-1), W = ref(0), H = ref(0), segs = reactive([]), heads = ref([])
const dev = props.o.d.map(([k, n, r]) => { const [b, v] = k.split(':'); return { src: './qurilma/' + b + (v ? '-' + v : '') + '_t.webp', k: b, evil: v === 'evil', n, r } })
const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
let io, ro, timer, run = false, an, hold = 0

function measure() {
  const s = st.value; if (!s) return
  const R = s.getBoundingClientRect(), b = [...s.querySelectorAll('.odd-i')].map(e => e.getBoundingClientRect()); if (!b.length || !R.width) return
  W.value = Math.round(R.width); H.value = Math.round(R.height)
  const col = b.length > 1 && Math.abs(b[1].left - b[0].left) < 8
  segs.splice(0, segs.length, ...b.slice(1).map((q, i) => {
    const p = b[i]
    if (col) { const x = p.left - R.left + p.width / 2, y0 = p.bottom - R.top - 14, y1 = q.top - R.top + 12, d = i % 2 ? 9 : -9; return `M${x} ${y0}C${x + d} ${y0 + (y1 - y0) * .35} ${x + d} ${y0 + (y1 - y0) * .65} ${x} ${y1}` }
    const y = p.bottom - R.top - 26, x0 = p.left - R.left + p.width * .74, x1 = q.left - R.left + q.width * .26, k = (x1 - x0) * .32
    return `M${x0} ${y}C${x0 + k} ${y + 22} ${x1 - k} ${y + 22} ${x1} ${y}`
  }))
}
const wait = ms => new Promise(r => { timer = setTimeout(r, ms) })
async function loop() {
  if (run || calm) return
  run = true
  while (run) {
    for (let i = Math.max(0, cur.value); i < dev.length && run; i++) {
      cur.value = i; await wait(hold || 1500); hold = 0
      if (!run) return
      if (i < dev.length - 1) {
        const g = heads.value[i]
        if (g) { an = [...g.children].map(c => c.animate([{ strokeDashoffset: .3, opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .86 }, { strokeDashoffset: -1.02, opacity: 0 }], { duration: 1250, easing: 'cubic-bezier(.45, .05, .4, 1)' })); await wait(1060) }
      }
    }
    if (!run) return
    await wait(2600); cur.value = -1; await wait(700)
  }
}
function halt() { run = false; clearTimeout(timer); an?.forEach(a => a.cancel()) }
function pick(i) { halt(); cur.value = i; hold = 5200; nextTick(loop) }
onMounted(() => {
  if (calm) cur.value = dev.length
  ro = new ResizeObserver(measure); ro.observe(st.value); measure()
  io = new IntersectionObserver(es => (es[0].isIntersecting ? loop() : halt()), { threshold: .35 }); io.observe(st.value)
})
onBeforeUnmount(() => { halt(); io?.disconnect(); ro?.disconnect() })
</script>

<template>
  <section ref="el" class="odd" :class="{ calm }" aria-label="Avval oddiy qilib">
    <div ref="st" class="odd-s" :style="{ '--n': dev.length }">
      <svg class="odd-w" :width="W" :height="H" :viewBox="`0 0 ${W || 1} ${H || 1}`" aria-hidden="true">
        <g v-for="(d, i) in segs" :key="i" :class="{ lit: cur > i, evil: dev[i].evil }"><path class="w0" :d="d" /><path class="w1" :d="d" /><g :ref="e => (heads[i] = e)"><path class="h0" :d="d" pathLength="1" /><path class="h1" :d="d" pathLength="1" /></g></g>
      </svg>
      <button v-for="(d, i) in dev" :key="i" type="button" class="odd-d" :class="['k-' + d.k, { now: cur === i, seen: cur > i, evil: d.evil }]" @click="pick(i)">
        <span class="odd-i"><img :src="d.src" alt="" decoding="async" draggable="false" @load="measure"></span>
        <span class="odd-l"><b>{{ d.n }}</b><small>{{ d.r }}</small></span>
      </button>
    </div>
    <div class="odd-b">
      <div class="odd-x"><p class="odd-k">Avval oddiy qilib</p><p v-html="o.t"></p></div>
      <div class="odd-r"><p class="odd-k">Bobdan keyin</p><ul><li v-for="(x, i) in o.r" :key="i" v-html="x"></li></ul></div>
    </div>
  </section>
</template>
