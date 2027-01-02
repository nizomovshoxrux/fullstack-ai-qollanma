<script setup>
// Graf bo‘ylab yo‘l topish: BFS, DFS, Dijkstra, A* — bir xil xarita
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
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
const AL = { bfs: ['Kenglikka (BFS)', 'navbat: avval topilgani avval ko‘riladi'], dfs: ['Chuqurlikka (DFS)', 'stek: oxirgi topilgani avval ko‘riladi'], dij: ['Dijkstra', 'hozirgacha eng arzon yetib borilgani avval ko‘riladi'], ast: ['A*', 'narxi va manzilgacha taxminiy masofasi eng kichigi avval'] }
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
const loop = ts => { if (!last) last = ts; t.value += (ts - last) / 1000 * (R.value.seen.length > 90 ? 34 : 20); last = ts; if (fin.value) { on.value = false; return } raf = requestAnimationFrame(loop) }
function play() { emit('finish'); cancelAnimationFrame(raf); if (reduced()) { t.value = 1e9; return } t.value = 0; last = 0; on.value = true; raf = requestAnimationFrame(loop) }
const stop = () => { cancelAnimationFrame(raf); on.value = false; t.value = 0 }
watch([alg, map], () => play()); watch(map, m => { cells.value = MAPS[m].replace(/\|/g, '').split('') }, { flush: 'sync' })
onBeforeUnmount(() => cancelAnimationFrame(raf))
let paint = null
const down = i => { if (i === S || i === G) return; stop(); paint = cells.value[i] === '#' ? '.' : '#'; put(i) }
const put = i => { if (paint === null || i === S || i === G || cells.value[i] === paint) return; const a = cells.value.slice(); a[i] = paint; cells.value = a; emit('finish') }
const move = e => { if (paint === null) return; const el = document.elementFromPoint(e.clientX, e.clientY), i = el && el.dataset && el.dataset.i; if (i !== undefined && i !== null) put(+i) }
const up = () => { paint = null }
const U = .56, XY = i => [((i % W) - (W - 1) / 2) * U, (((i / W) | 0) - (H - 1) / 2) * U], items = computed(() => { const o = [], n = R.value.seen.length, T = t.value
  cells.value.forEach((c, i) => { const [x, z] = XY(i), v = seenAt.value.has(i) && seenAt.value.get(i) < T, p = pathSet.value.has(i); if (i === S || i === G) return; if (c === '#') o.push({ id: 'w' + i, p: [x, 0, z], z: [U * .96, .62, U * .96], c: 'night', rd: .06, pick: true }); else if (p) o.push({ id: 'v' + i, p: [x, 0, z], z: [U * .9, .3, U * .9], c: 'green', g: .4, k: 5, rd: .05 }); else if (v) { const k = seenAt.value.get(i) / n; o.push({ id: 'v' + i, p: [x, 0, z], z: [U * .9, .1 + .06 * k, U * .9], c: k < .34 ? 'blue' : k < .67 ? 'violet' : 'cyan', k: 5, rd: .04 }) } if (c === '~') o.push({ id: 'm' + i, s: 'cyl', p: [x, 0, z], z: [U * .62, v || p ? .34 : .16, U * .62], c: 'amber' }) })
  const a = XY(S), b = XY(G); o.push({ id: 'S', s: 'model', m: 'user', p: [a[0], 0, a[1]], z: .55, c: 'blue', l: 'Boshi', lc: 'on sm' }, { id: 'G', s: 'model', m: 'flag', p: [b[0], 0, b[1]], z: .62, c: 'coral', l: 'Manzil', lc: 'bad sm' }, { id: 'c0', p: [-W / 2 * U, 0, -H / 2 * U], z: .01, sh: false }, { id: 'c1', p: [W / 2 * U, 0, H / 2 * U], z: .01, sh: false }); return o })
const toggle3 = i => { if (i < 0 || i >= W * H || i === S || i === G) return; stop(); paint = cells.value[i] === '#' ? '.' : '#'; put(i); paint = null }
const ground = q => { const x = Math.round(q.x / U + (W - 1) / 2), y = Math.round(q.z / U + (H - 1) / 2); if (x >= 0 && x < W && y >= 0 && y < H) toggle3(y * W + x) }
const say = computed(() => {
  if (!R.value.path.length) return 'Yo‘l yo‘q: devor manzilni butunlay to‘sib qo‘ygan. Algoritm buni yetib borish mumkin bo‘lgan **hamma** katakni ko‘rib chiqqandan keyingina biladi.'
  const r = R.value, x = { bfs: 'BFS suvdagi to‘lqin kabi hamma tomonga bir qadamdan yuradi. Shuning uchun **eng kam qadamli** yo‘lni topadi. Lekin botqoqdan o‘tish qimmatligini hisobga olmaydi.', dfs: 'DFS bitta yo‘nalishda oxirigacha boradi, yo‘l tugasa orqaga qaytadi. Topgan yo‘li **eng qisqasi bo‘lmasligi mumkin**. Papkalarni aylanib chiqish va aylana bog‘lanishni topish uchun yaxshi.', dij: 'Dijkstra har safar boshlanishdan **eng arzon** yetib boriladigan katakni tanlaydi. Shuning uchun botqoq qimmat bo‘lsa, uni aylanib o‘tadigan arzon yo‘lni topadi. Navigatorlar shu usuldan boshlangan.', ast: 'A* — Dijkstra, faqat “manzil qaysi tomonda” degan taxmin ham qo‘shilgan. Natija bir xil, lekin **kamroq** katakni ko‘rib chiqadi.' }[alg.value]
  return x + (r.cost > best.value ? ` Bu yerda narxi **${r.cost}**, eng yaxshisi — ${best.value}.` : '')
})
</script>
<template>
  <WidgetFrame title="Yo‘l topish: BFS, DFS, Dijkstra, A*" intro="**Graf** — nuqtalar (tugun) va ular orasidagi bog‘lanishlar. Bu yerda har katak — tugun, yonidagi kataklarga o‘tish — bog‘lanish. To‘rt algoritm boshlanishdan manzilgacha yo‘l qidiradi.
**Nima qilasiz:** algoritmni tanlang, kataklarni bosib devor quring yoki olib tashlang va yo‘l qanday o‘zgarishini ko‘ring." note="Graf faqat xarita emas: odamlar orasidagi do‘stlik, kutubxonalar bog‘liqligi, Git tarixi, veb-sahifalar orasidagi havolalar ham graf.">
    <template #actions><button type="button" class="btn btn-pri btn-sm" @click="play"><Icon name="play" :size="14" /> O‘ynatish</button></template>
    <div class="jn-tabs"><button v-for="(v, k) in AL" :key="k" type="button" :class="{ on: alg === k }" @click="alg = k">{{ v[0] }}</button></div>
    <div class="cd-p"><button v-for="(v, k) in MN" :key="k" type="button" class="btn btn-sm" :class="{ 'btn-soft': map === k }" @click="map = k">{{ v }}</button></div>
    <Blocks3D :items="items" :h="420" :az="-.3" :el=".86" :floor=".5" :pad="{ x: 6, t: 20, b: 6 }" label="Xarita, 3D" @ground="ground" @pick="id => toggle3(+id.slice(1))"><template #flat><div class="gf" :style="{ gridTemplateColumns: `repeat(${W}, minmax(0, 1fr))` }" @pointermove="move" @pointerup="up" @pointerleave="up"><i v-for="(c, i) in cells" :key="i" :data-i="i" :class="{ w: c === '#', m: c === '~', v: seenAt.has(i) && seenAt.get(i) < t, p: pathSet.has(i), s: i === S, g: i === G }" @pointerdown.prevent="down(i)"></i></div></template></Blocks3D>
    <table class="bo-r gf-t"><thead><tr><th>Usul</th><th>Ko‘rilgan tugun</th><th>Qadam</th><th>Narx</th></tr></thead><tbody><tr v-for="(r, k) in all" :key="k" :class="{ on: k === alg }"><td>{{ AL[k][0] }}</td><td>{{ r.seen.length }}</td><td>{{ r.path.length ? r.len : '—' }}</td><td :class="{ ok: r.path.length && r.cost === best }">{{ r.path.length ? r.cost : '—' }}</td></tr></tbody></table>
    <p class="wd-say" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
