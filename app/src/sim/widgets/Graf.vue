<script setup>
// Graf bo‘ylab yo‘l topish: BFS, DFS, Dijkstra, A* — bir xil xarita
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Icon from '../../components/Icon.vue'
import { fmt, reduced } from '../player.js'
const emit = defineEmits(['finish'])
const W = 21, H = 11, S = 5 * W + 3, G = 5 * W + 17
const MAPS = {
  devor: '.....................|.....................|..........#..........|..........#..........|..........#..........|..........#..........|..........#..........|..........#..........|..........#..........|.....................|.....................',
  labirint: '...#.....#.......#...|.#.#.###.#.#####.#.#.|.#...#.....#...#...#.|.#####.#####.#.#####.|.#...#.#.....#.....#.|...#...#.###.#.###...|####.###...#.#.#.###.|...#.....#.#.#.#...#.|.#.#####.#.#...###.#.|.#.......#.#####...#.|.#########.......#...',
  botqoq: '.....................|.......~~~~~~~.......|.......~~~~~~~.......|.......~~~~~~~.......|.......~~~~~~~.......|.......~~~~~~~.......|.......~~~~~~~.......|.......~~~~~~~.......|.......~~~~~~~.......|.......~~~~~~~.......|.....................',
}
const MN = { devor: 'Devor', labirint: 'Labirint', botqoq: 'Botqoq (5 baravar sekin)' }
const map = ref('devor'), cells = ref(MAPS.devor.replace(/\|/g, '').split('')), alg = ref('bfs'), t = ref(0), on = ref(false)
const AL = { bfs: ['Kenglikka (BFS)', 'navbat: birinchi kirgan birinchi chiqadi'], dfs: ['Chuqurlikka (DFS)', 'stek: oxirgi kirgan birinchi chiqadi'], dij: ['Dijkstra', 'eng arzon yo‘lli tugun birinchi'], ast: ['A*', 'arzonligi + manzilgacha taxminiy masofa'] }
const cost = i => (cells.value[i] === '~' ? 5 : 1)
const nb = i => { const x = i % W, y = (i / W) | 0, o = []; if (y > 0) o.push(i - W); if (x < W - 1) o.push(i + 1); if (y < H - 1) o.push(i + W); if (x > 0) o.push(i - 1); return o.filter(j => cells.value[j] !== '#') }
const hst = i => Math.abs((i % W) - (G % W)) + Math.abs(((i / W) | 0) - ((G / W) | 0))
function solve(a) {
  const prev = { [S]: -1 }, d = { [S]: 0 }, seen = [], done = new Set(), q = [S]
  while (q.length) {
    let i
    if (a === 'bfs') i = q.shift(); else if (a === 'dfs') i = q.pop(); else { let b = 0; const f = z => d[z] + (a === 'ast' ? hst(z) : 0); for (let k = 1; k < q.length; k++) if (f(q[k]) < f(q[b]) || (f(q[k]) === f(q[b]) && a === 'ast' && hst(q[k]) < hst(q[b]))) b = k; i = q.splice(b, 1)[0] }
    if (done.has(i)) continue; done.add(i); seen.push(i); if (i === G) break
    for (const j of a === 'dfs' ? nb(i).reverse() : nb(i)) { if (done.has(j)) continue; const c = d[i] + cost(j); if (a === 'dfs' ? true : a === 'bfs' ? !(j in d) : c < (d[j] ?? Infinity)) { d[j] = c; prev[j] = i; q.push(j) } }
  }
  const path = []; if (done.has(G)) for (let i = G; i !== -1; i = prev[i]) path.unshift(i)
  return { seen, path, len: Math.max(0, path.length - 1), cost: path.slice(1).reduce((s, i) => s + cost(i), 0) }
}
const R = computed(() => solve(alg.value)), all = computed(() => Object.fromEntries(Object.keys(AL).map(k => [k, solve(k)])))
const best = computed(() => Math.min(...Object.values(all.value).filter(r => r.path.length).map(r => r.cost)))
const seenAt = computed(() => new Map(R.value.seen.map((i, k) => [i, k])))
const fin = computed(() => t.value >= R.value.seen.length), pathSet = computed(() => new Set(fin.value ? R.value.path : []))
let raf = 0, last = 0
const loop = ts => { if (!last) last = ts; t.value += (ts - last) / 1000 * (R.value.seen.length > 90 ? 70 : 45); last = ts; if (fin.value) { on.value = false; return } raf = requestAnimationFrame(loop) }
function play() { emit('finish'); cancelAnimationFrame(raf); if (reduced()) { t.value = 1e9; return } t.value = 0; last = 0; on.value = true; raf = requestAnimationFrame(loop) }
const stop = () => { cancelAnimationFrame(raf); on.value = false; t.value = 0 }
watch([alg, map], () => play()); watch(map, m => { cells.value = MAPS[m].replace(/\|/g, '').split('') }, { flush: 'sync' })
onBeforeUnmount(() => cancelAnimationFrame(raf))
let paint = null
const down = i => { if (i === S || i === G) return; stop(); paint = cells.value[i] === '#' ? '.' : '#'; put(i) }
const put = i => { if (paint === null || i === S || i === G || cells.value[i] === paint) return; const a = cells.value.slice(); a[i] = paint; cells.value = a; emit('finish') }
const move = e => { if (paint === null) return; const el = document.elementFromPoint(e.clientX, e.clientY), i = el && el.dataset && el.dataset.i; if (i !== undefined && i !== null) put(+i) }
const up = () => { paint = null }
const say = computed(() => {
  if (!R.value.path.length) return 'Yo‘l yo‘q: devor to‘liq yopib qo‘ygan. BFS buni **hamma** yetib boriladigan tugunni ko‘rib bo‘lgach biladi.'
  const r = R.value, x = { bfs: 'To‘lqin kabi teng tarqaladi, shuning uchun **eng kam qadamli** yo‘lni kafolatlaydi. Lekin yo‘l narxini (botqoq) hisobga olmaydi.', dfs: 'Bir yo‘nalishda oxirigacha boradi. Topgan yo‘li **eng qisqasi emas**. Aylana (sikl) topish, papkalarni aylanish va tartiblash uchun yaxshi.', dij: 'Har safar boshidan **eng arzon** tugunni oladi: narxlar har xil bo‘lsa ham eng arzon yo‘lni topadi. Navigatorlar shundan boshlangan.', ast: 'Dijkstra + “manzil qaysi tomonda” degan taxmin. Bir xil natija, lekin **kamroq** tugun ko‘riladi.' }[alg.value]
  return x + (r.cost > best.value ? ` Bu yerda narxi **${r.cost}**, eng yaxshisi — ${best.value}.` : '')
})
</script>
<template>
  <WidgetFrame title="Yo‘l topish: BFS, DFS, Dijkstra, A*" intro="Katak — tugun, qo‘shni kataklar — bog‘lanish. Kataklarni bosib yoki surib devor chizing." note="Graf faqat xarita emas: do‘stlar, paketlar bog‘liqligi, Git tarixi, CI bosqichlari, veb-sahifalar — hammasi tugun va bog‘lanish.">
    <template #actions><button type="button" class="btn btn-pri btn-sm" @click="play"><Icon name="play" :size="14" /> Boshlash</button></template>
    <div class="jn-tabs"><button v-for="(v, k) in AL" :key="k" type="button" :class="{ on: alg === k }" @click="alg = k">{{ v[0] }}</button></div>
    <div class="cd-p"><button v-for="(v, k) in MN" :key="k" type="button" class="btn btn-sm" :class="{ 'btn-soft': map === k }" @click="map = k">{{ v }}</button></div>
    <div class="gf" :style="{ gridTemplateColumns: `repeat(${W}, minmax(0, 1fr))` }" @pointermove="move" @pointerup="up" @pointerleave="up"><i v-for="(c, i) in cells" :key="i" :data-i="i" :class="{ w: c === '#', m: c === '~', v: seenAt.has(i) && seenAt.get(i) < t, p: pathSet.has(i), s: i === S, g: i === G }" @pointerdown.prevent="down(i)"></i></div>
    <table class="bo-r gf-t"><thead><tr><th>Usul</th><th>Ko‘rilgan tugun</th><th>Qadam</th><th>Narx</th></tr></thead><tbody><tr v-for="(r, k) in all" :key="k" :class="{ on: k === alg }"><td>{{ AL[k][0] }}</td><td>{{ r.seen.length }}</td><td>{{ r.path.length ? r.len : '—' }}</td><td :class="{ ok: r.path.length && r.cost === best }">{{ r.path.length ? r.cost : '—' }}</td></tr></tbody></table>
    <p class="wd-say" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
