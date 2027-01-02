<script setup>
// Saralash poygasi: bir xil ma’lumot, uch algoritm, har solishtirish ko‘rinadi
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
import { fmt, reduced } from '../player.js'
const emit = defineEmits(['finish'])
const N = ref(24), kind = ref('rand'), seed = ref(5), t = ref(0), on = ref(false), sp = ref(1)
const K = { rand: 'Tasodifiy', near: 'Deyarli saralangan', rev: 'Teskari', few: 'Takrorlar ko‘p' }
const data = computed(() => { let s = seed.value * 7919 + 17; const r = () => ((s = (s * 48271) % 2147483647) / 2147483647), n = N.value, a = Array.from({ length: n }, (_, i) => i + 1); if (kind.value === 'rev') return a.reverse(); if (kind.value === 'near') { for (let i = 0; i < 2; i++) { const j = Math.floor(r() * (n - 2)); [a[j], a[j + 1]] = [a[j + 1], a[j]] } return a } if (kind.value === 'few') return a.map(() => Math.ceil(r() * 4) * Math.floor(n / 4)); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a })
// har algoritm kadrlar ro‘yxatini beradi: [massiv, faol indekslar, solishtirishlar]
const ALG = {
  ins: { t: 'Joylashtirish', o: 'O(n²)', d: 'Har elementni chapdagi saralangan qismning o‘z joyiga qo‘yadi, qartani tartiblagandek', f(a, c) { for (let i = 1; i < a.length; i++) for (let j = i; j > 0; j--) { c(a, [j, j - 1]); if (a[j - 1] <= a[j]) break; [a[j - 1], a[j]] = [a[j], a[j - 1]]; c(a, [j, j - 1], 1) } } },
  mer: { t: 'Birlashtirish', o: 'O(n log n)', d: 'Ro‘yxatni ikkiga bo‘ladi, har yarmini saralaydi va birlashtiradi', f(a, c) { const go = (l, r) => { if (r - l < 2) return; const m = (l + r) >> 1; go(l, m); go(m, r); const x = a.slice(l, m), y = a.slice(m, r); let i = 0, j = 0, k = l; while (i < x.length && j < y.length) { c(a, [l + i, m + j], 0, [l, r]); a[k] = x[i] <= y[j] ? x[i++] : y[j++]; c(a, [k], 1, [l, r]); k++ } while (i < x.length) { a[k] = x[i++]; c(a, [k++], 1, [l, r]) } while (j < y.length) { a[k] = y[j++]; c(a, [k++], 1, [l, r]) } }; go(0, a.length) } },
  qui: { t: 'Tezkor (oxirgi tayanch)', o: 'o‘rtacha O(n log n), yomoni O(n²)', d: 'Bitta elementni tanlaydi: undan kichiklarni chapga, kattalarni o‘ngga o‘tkazadi', f(a, c) { const go = (l, r) => { if (l >= r) return; const p = a[r]; let i = l; for (let j = l; j < r; j++) { c(a, [j, r], 0, [l, r + 1]); if (a[j] < p) { if (i !== j) { [a[i], a[j]] = [a[j], a[i]]; c(a, [i, j], 1, [l, r + 1]) } i++ } } if (i !== r) { [a[i], a[r]] = [a[r], a[i]]; c(a, [i, r], 1, [l, r + 1]) } go(l, i - 1); go(i + 1, r) }; go(0, a.length - 1) } },
}
const runs = computed(() => Object.entries(ALG).map(([k, x]) => { const fr = []; let cmp = 0, a = data.value.slice(); x.f(a, (b, ix, w, rg) => { if (!w) cmp++; fr.push({ a: b.slice(), ix, w, rg, cmp }) }); fr.push({ a: a.slice(), ix: [], cmp, end: true }); return { k, ...x, fr, cmp } }))
const longest = computed(() => Math.max(...runs.value.map(r => r.fr.length)))
const at = r => r.fr[Math.min(Math.floor(t.value), r.fr.length - 1)]
let raf = 0, last = 0
function loop(ts) { if (!last) last = ts; t.value += (ts - last) / 1000 * 26 * sp.value; last = ts; if (t.value >= longest.value) { t.value = longest.value; on.value = false; return } raf = requestAnimationFrame(loop) }
function play() { emit('finish'); if (on.value) { on.value = false; cancelAnimationFrame(raf); return } if (t.value >= longest.value) t.value = 0; if (reduced()) { t.value = longest.value; return } on.value = true; last = 0; raf = requestAnimationFrame(loop) }
const reset = () => { cancelAnimationFrame(raf); on.value = false; t.value = 0 }
watch([N, kind, seed], reset); onBeforeUnmount(() => cancelAnimationFrame(raf))
// uch yo‘lak: orqada — joylashtirish, oldinda — tezkor
const LANE = ['blue', 'teal', 'violet'], items = computed(() => {
  const n = N.value, w = 11 / n, out = []
  runs.value.forEach((r, li) => { const f = at(r), z = -2.9 + li * 2.9; f.a.forEach((v, i) => { const act = f.ix.includes(i), off = f.rg && (i < f.rg[0] || i >= f.rg[1]); out.push({ id: r.k + i, p: [-5.5 + (i + .5) * w, act ? .16 : 0, z], z: [w * .78, .16 + v / n * 2.05, Math.min(.9, w * 1.7)], c: act ? (f.w ? 'coral' : 'amber') : f.end ? 'green' : LANE[li], g: act ? .35 : 0, o: 1, k: 13, rd: .05, c2: off }) }); out.push({ id: 'n' + li, s: 'ball', z: .01, p: [-6.1, .1, z + .35], l: r.t, ls: f.cmp + ' solishtirish', lx: 0, sh: false, la: 0, lz: .3 }) })
  return out
})
const win = computed(() => runs.value.slice().sort((a, b) => a.cmp - b.cmp)[0])
const say = computed(() => ({ near: 'Ma’lumot deyarli tartibda bo‘lgani uchun oddiy **joylashtirish** yutdi: u ro‘yxatni bir marta aylanib, bir-ikki elementni surdi, xolos. Tezkor saralash esa bu yerda eng yomon holatga tushdi, chunki tayanch qilib oxirgi (eng katta) elementni oladi.', rev: 'Teskari tartib joylashtirish uchun eng yomon holat: har element eng boshigacha suriladi. Oxirgi elementni tayanch qiladigan tezkor saralash ham qiynaladi. Amalda tayanch tasodifiy tanlanadi.', few: 'Bir xil elementlar ko‘p bo‘lsa, oddiy tezkor saralash sekinlashadi: ularning hammasi bir tomonga yig‘ilib qoladi.', rand: 'Tartibsiz ma’lumotda birlashtirish va tezkor saralash yutadi, elementlar ko‘paygan sari farq kattalashadi. Elementlar sonini oshirib ko‘ring.' })[kind.value])
</script>
<template>
  <WidgetFrame title="Saralash poygasi" intro="**Saralash** — ro‘yxatni tartibga solish. Buning turli usuli bor va qaysi biri tezligi ma’lumotga bog‘liq. Uchta usul bitta ro‘yxatni bir vaqtda saralaydi.
**Rasmni o‘qish:** sariq — ikki element solishtirilyapti, qizil — o‘rni almashtirilyapti. Har kadrda bitta amal." note="**Amalda** saralash kodini o‘zingiz yozmaysiz: JavaScript’ning `sort()` funksiyasi ikki usulni birga ishlatadi (TimSort). U teng elementlarning tartibini saqlaydi — bu **barqaror** saralash deyiladi.">
    <template #actions><button type="button" class="btn btn-pri btn-sm" @click="play"><Icon :name="on ? 'pause' : 'play'" :size="14" /> {{ on ? 'To‘xtatish' : 'O‘ynatish' }}</button><button type="button" class="btn btn-sm" @click="reset">Boshidan</button></template>
    <div class="jn-tabs"><button v-for="(v, k) in K" :key="k" type="button" :class="{ on: kind === k }" @click="kind = k">{{ v }}</button><button type="button" @click="seed++">Aralashtirish</button></div>
    <div class="wd-c"><label>Elementlar: <b>{{ N }}</b><input v-model.number="N" type="range" min="8" max="60" step="4" /></label><label>Tezlik: <b>{{ sp }}×</b><input v-model.number="sp" type="range" min="0.25" max="6" step="0.25" /></label></div>
    <Blocks3D :items="items" :h="430" :az="-.36" :el=".6" :floor=".7" :pad="{ x: 6, t: 14, b: 16 }" :span="11" label="Uch algoritmning ustunlari"><template #flat><div class="srt"><div v-for="r in runs" :key="r.k" class="sr-v" :class="{ end: at(r).end }">
      <div class="hv-h"><b>{{ r.t }}</b><span>{{ r.d }}</span><em :class="{ on: at(r).end }">{{ at(r).cmp }} solishtirish</em></div>
      <div class="sr-b"><i v-for="(v, i) in at(r).a" :key="i" :style="{ height: v / N * 100 + '%' }" :class="{ c: at(r).ix.includes(i) && !at(r).w, w: at(r).ix.includes(i) && at(r).w, off: at(r).rg && (i < at(r).rg[0] || i >= at(r).rg[1]) }"></i></div>
      <small>{{ r.o }}</small></div></div></template></Blocks3D>
    <dl class="cd-f"><div v-for="r in runs" :key="r.k"><dt>{{ r.t }} · {{ r.o }}</dt><dd>{{ at(r).cmp }} solishtirish{{ at(r).end ? ' ✓' : '' }}</dd></div></dl>
    <p class="wd-say" v-html="fmt((t >= longest ? `Eng kam solishtirish: **${win.t}** — ${win.cmp} ta. ` : '') + say)"></p>
  </WidgetFrame>
</template>
