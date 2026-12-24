<script setup>
// Dizayn mashqi uchun jonli sxema: YAML yozilishi bilan chiziladi, mashq testidagi sinovlarni shu yerning o‘zida o‘ynatadi
import { ref, shallowRef, computed, watch, onBeforeUnmount } from 'vue'
import { load } from 'js-yaml'
import Icon from '../../components/Icon.vue'
import ArchGraph from './ArchGraph.vue'
import { fmt, reduced } from '../player.js'
import { ms, pct, N, say } from './say.js'
import '../../runner/sdsim.js'
const { run, normalize, cost, spof } = globalThis.__sd
const props = defineProps({ code: String, tests: String })

// testdagi sim('nom', { rps, seconds, events }) chaqiruvlari — sinovlar ro‘yxati
const TESTS = (() => {
  const src = props.tests || '', out = [], re = /\bsim\((?:'([^']+)'|`[^\n]*?`),\s*\{/g; let m
  while ((m = re.exec(src))) {
    let i = re.lastIndex, d = 1; while (i < src.length && d) { if (src[i] === '{') d++; else if (src[i] === '}') d--; i++ }
    try { const sc = JSON.parse(src.slice(re.lastIndex - 1, i).replace(/'/g, '"').replace(/([{,]\s*)([a-z]\w*)\s*:/gi, '$1"$2":')); if (sc.rps && !out.some(x => x.key === JSON.stringify(sc))) out.push({ t: m[1] || `${N(sc.rps)} so‘rov/s`, sc, key: JSON.stringify(sc) }) } catch { /* literal emas — sinov tugmasi chiqmaydi */ }
  }
  return out
})()

const D = shallowRef(null), err = ref(''), cur = ref(0), f = shallowRef(null), t = ref(0), playing = ref(false), done = shallowRef(null)
let raw = null, raf = 0, timer
const sc = computed(() => (TESTS[cur.value] || { sc: { rps: 100, seconds: 40 } }).sc)
function read(code) {
  let y
  try { y = load(code || '') } catch (e) { return { e: e.mark ? `${e.mark.line + 1}-qatorda YAML xatosi: chekinish, qavs yoki vergulni tekshiring.` : 'YAML o‘qilmadi.' } }
  if (!y || typeof y !== 'object' || !y.components) return { e: 'Dizayn hali bo‘sh: components va routes yozing.' }
  try {
    const x = JSON.parse(JSON.stringify(y)) // nom — YAML’dagi kalitning o‘zi: sxema va kod bir tilda gapirsin
    for (const [n, c] of Object.entries(x.components)) if (c && typeof c === 'object') c.label ||= n; else x.components[n] = { type: c, label: n }
    return { raw: x, D: normalize(x) }
  } catch (e) { return { e: e.message } }
}
const stop = () => { cancelAnimationFrame(raf); playing.value = false }
function calm() { stop(); done.value = null; t.value = 0; try { f.value = run(raw, { rps: sc.value.rps, seconds: 30 }).series[29] } catch { f.value = null } }
function apply() { const r = read(props.code); err.value = r.e || ''; if (r.D) { raw = r.raw; D.value = r.D; calm() } else stop() }
apply()
watch(() => props.code, () => { clearTimeout(timer); timer = setTimeout(apply, 350) })
function play(i) {
  clearTimeout(timer); apply(); cur.value = i; if (err.value || !raw) return
  const r = run(raw, sc.value), T = r.series.length, end = () => { playing.value = false; t.value = T; f.value = r.series[T - 1]; done.value = r }
  if (reduced()) return end()
  playing.value = true; done.value = null; const t0 = performance.now(); let last = -1
  const tick = ts => { if (!playing.value) return; const k = Math.floor(Math.max(0, ts - t0) / 1000 * Math.max(11, T / 8)); if (k >= T) return end(); if (k !== last) { last = k; t.value = k + 1; f.value = r.series[k] } raf = requestAnimationFrame(tick) }
  raf = requestAnimationFrame(tick)
}
function pick(i) { cur.value = i; play(i) }
onBeforeUnmount(() => { stop(); clearTimeout(timer) })

const money = computed(() => (D.value ? cost(D.value, TESTS.length ? Math.max(...TESTS.map(x => x.sc.rps)) : sc.value.rps).total : 0))
const single = computed(() => (D.value ? spof(D.value) : []))
const lost = computed(() => (D.value ? D.value.unused : []))
const said = computed(() => {
  const r = done.value
  if (!r) return say(f.value, D.value)
  const bad = r.errors > .01 || r.p95 === null
  const w = r.why[0], n = w && D.value.C[w.node]
  return { c: bad ? 'bad' : r.p95 > 500 ? 'warn' : 'fine', t: `Sinov tugadi: p95 **${ms(r.p95)}**, xato **${pct(r.errors)}**${r.downSeconds ? `, uzilish **${r.downSeconds} s**` : ''}.${bad && n ? ` Eng ko‘p zarar bergan qism — **${n.label}**.` : ''}` }
})
const evT = e => (e.spike ? `yuklama ×${e.spike}` : e.zone ? 'bitta zona o‘chadi' : e.flush ? `${e.flush} bo‘shaydi` : e.kill ? `${e.kill} yiqiladi` : e.slow ? `${e.slow} sekinlashadi` : '')
</script>
<template>
  <section class="dz" aria-label="Dizaynning jonli sxemasi">
    <div class="dz-h"><b>Jonli sxema</b><span v-if="TESTS.length" class="dz-s"><button v-for="(x, i) in TESTS" :key="x.key" type="button" class="btn btn-sm" :class="{ on: i === cur }" :disabled="!!err" @click="pick(i)"><Icon name="play" :size="12" /> {{ x.t }}</button></span></div>
    <p v-if="err" class="dz-e"><Icon name="pencil" :size="15" /> {{ err }}</p>
    <div v-if="D" class="dz-b" :class="{ old: err }">
      <div class="ar-k">
        <div><span>Yuklama</span><b>{{ f ? N(f.rps) : sc.rps }}<small>/s</small></b></div>
        <div :class="{ bad: f && (f.p95 === null || f.p95 > 1000), warn: f && f.p95 > 300 && f.p95 <= 1000 }"><span>p95 kechikish</span><b>{{ f ? ms(f.p95) : '—' }}</b></div>
        <div :class="{ bad: f && f.errors > .01 }"><span>Xatolar</span><b>{{ f ? pct(f.errors) : '—' }}</b></div>
        <div><span>Oyiga</span><b>${{ N(money) }}</b></div>
      </div>
      <ArchGraph :d="D" :f="f" />
      <p class="ar-dg" :class="said.c" aria-live="polite" v-html="fmt(said.t)"></p>
      <div class="ar-tl"><span class="ar-tb"><i :style="{ width: Math.min(100, t / sc.seconds * 100) + '%' }"></i><em v-for="(e, i) in sc.events || []" :key="i" :style="{ left: e.at / sc.seconds * 100 + '%' }" :class="{ past: t > e.at }"></em></span><small><template v-if="playing">{{ t }}-soniya</template><template v-else>{{ sc.seconds }} soniyalik sinov</template><template v-for="(e, i) in sc.events || []" :key="i"> · <b>{{ e.at }}-s:</b> {{ evT(e) }}</template></small></div>
      <p class="dz-f"><span v-if="single.length" class="one"><Icon name="flame" :size="14" /> Zaxirasiz (SPOF): <code v-for="n in single" :key="n">{{ n }}</code></span><span v-else class="two"><Icon name="check" :size="14" :stroke="3" /> Zaxirasiz qism yo‘q</span><span v-if="lost.length">Yo‘llarda ishlatilmagan: <code v-for="n in lost" :key="n">{{ n }}</code></span></p>
    </div>
  </section>
</template>
