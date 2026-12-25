<script setup>
// Deploy strategiyalari: 10 nusxa, v1 → v2; xatoli versiya nechta foydalanuvchiga yetib boradi
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
import { fmt, reduced } from '../player.js'
const emit = defineEmits(['finish'])
const ST = {
  recreate: ['Recreate', 'hammasini o‘chir, yangisini yoq'],
  rolling: ['Rolling', '2 tadan almashtirish'],
  blue: ['Blue-green', 'ikki muhit, bitta tugma'],
  canary: ['Canary', 'avval 5 % foydalanuvchiga'],
}
const st = ref('rolling'), bug = ref(false), t = ref(0), run = ref(false)
const BOOT = 20, SEE = 60 // yangi nusxa tayyor bo‘lishi; xatoni sezib, qaror qilish (soniya)
// har soniyadagi holat: nusxalar (v1, v2, off), v2 ga ketayotgan trafik, xato ulushi, server soni
const line = computed(() => {
  const F = [], push = (v, share, n, down = 0) => F.push({ v, share, err: down ? 1 : bug.value ? share * .4 : 0, n, down }), all = x => Array(10).fill(x), T = 300
  for (let s = 0; s < T; s++) {
    if (st.value === 'recreate') {
      if (s < 10) push(all(1), 0, 10); else if (s < 10 + BOOT) push(all(0), 0, 10, 1)
      else if (!bug.value || s < 30 + SEE) push(all(2), 1, 10); else if (s < 30 + SEE + BOOT) push(all(0), 0, 10, 1); else push(all(1), 0, 10)
    } else if (st.value === 'rolling') {
      const step = 25, k = x => Math.max(0, Math.min(5, Math.floor((x - 10) / step) + (x >= 10 ? 0 : 0))), stopAt = 10 + step + SEE
      let done = k(s), busy = s >= 10 && done < 5
      if (bug.value && s >= stopAt) { const top = k(stopAt), back = Math.floor((s - stopAt) / step); done = Math.max(0, top - back); busy = done > 0 }
      const v = Array.from({ length: 10 }, (_, i) => (i < done * 2 ? 2 : busy && i < done * 2 + 2 && !(bug.value && s >= stopAt) ? 0 : 1)), up = v.filter(x => x).length
      push(v, v.filter(x => x === 2).length / up, 10)
    } else if (st.value === 'blue') {
      const sw = 10 + BOOT + 15
      if (s < 10) push(all(1), 0, 10); else if (s < sw) push(all(1), 0, 20); else if (!bug.value) push(all(2), 1, s < sw + 60 ? 20 : 10); else if (s < sw + SEE) push(all(2), 1, 20); else push(all(1), 0, s < sw + SEE + 30 ? 20 : 10)
    } else {
      const a = 10 + BOOT, seen = a + SEE
      if (s < a) push(all(1), 0, s < 10 ? 10 : 11); else if (bug.value) { if (s < seen) push([2, ...Array(9).fill(1)], .05, 11); else push(all(1), 0, 10) } else { const q = s < seen ? .05 : s < seen + 50 ? .25 : s < seen + 100 ? .5 : 1; push(Array.from({ length: 10 }, (_, i) => (i < Math.max(1, Math.round(q * 10)) ? 2 : 1)), q, 11) }
    }
  }
  return F
})
const f = computed(() => line.value[Math.max(0, Math.min(line.value.length - 1, Math.floor(t.value) || 0))])
const items = computed(() => {
  const x = f.value, two = st.value === 'blue' && x.n > 10, o = [{ id: 'gate', s: 'model', m: 'user', p: [0, 0, 5.2], z: .95, c: 'blue', l: 'Foydalanuvchilar', la: 0 }], put = (id, v, i, z, bad) => { const X = (i % 5 - 2) * 2.5, Z = z + Math.floor(i / 5) * 2.3; o.push({ id, s: 'model', m: 'server', p: [X, 0, Z], z: .92, c: v === 2 ? (bad ? 'coral' : 'green') : v ? 'blue' : 'gray', o: v ? 1 : .35, l: v ? 'v' + v : '…', lc: v === 2 ? (bad ? 'bad sm' : 'ok sm') : 'sm', la: 1.05 }) }
  if (two) { for (let i = 0; i < 10; i++) { put('s' + i, 1, i, -5.4, false); put('n' + i, 2, i, -.4, bug.value) } } else x.v.forEach((v, i) => put('s' + i, v, i, -2.6, bug.value))
  const T = Math.floor(t.value * 1.3), up = x.v.map((v, i) => [v, i]).filter(q => q[0]) // so‘rovlar: ulushga qarab eski yoki yangi versiyaga
  if (!x.down) for (let k = 0; k < 8; k++) { const u = ((t.value * .11 + k / 8) % 1), sd = (Math.floor(t.value * .11 + k / 8) * 7 + k * 3), nv = (sd * 37 % 100) / 100 < x.share, C = up.filter(q => (q[0] === 2) === nv), tgt = two ? (nv ? [((sd % 10) % 5 - 2) * 2.5, -.4 + Math.floor((sd % 10) / 5) * 2.3] : [((sd % 10) % 5 - 2) * 2.5, -5.4 + Math.floor((sd % 10) / 5) * 2.3]) : (() => { const q = (C.length ? C : up)[sd % (C.length || up.length)]; return [(q[1] % 5 - 2) * 2.5, -2.6 + Math.floor(q[1] / 5) * 2.3] })(); const e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; o.push({ id: 'q' + k, s: 'ball', p: [tgt[0] * e, .7 + Math.sin(e * Math.PI) * 1.6, 5.2 + (tgt[1] - 5.2) * e], z: .17, c: nv ? (bug.value ? 'coral' : 'green') : 'blue', g: .5, snap: true, out: true }) } void T
  return o
})
const sum = F => ({ bad: F.reduce((a, x) => a + x.err, 0), down: F.filter(x => x.down).length, max: Math.max(...F.map(x => x.err)), srv: Math.max(...F.map(x => x.n)), end: F.findLastIndex((x, i) => i > 0 && (x.share !== F[i - 1].share || x.down !== F[i - 1].down)) })
const RPS = 200
const res = computed(() => sum(line.value))
const N = v => Math.round(v).toString().replace(/\B(?=(\d{3})+$)/g, ' ')
const dur = s => (s >= 90 ? (s / 60).toFixed(1).replace('.', ',') + ' daqiqa' : s + ' s')
const path = k => 'M' + line.value.map((x, i) => `${(i / 299 * 300).toFixed(1)} ${(58 - x[k] * 54).toFixed(1)}`).join('L')
let raf = 0, last = 0
function loop(ts) { if (!run.value) return; t.value += Math.min(.05, (ts - last) / 1000) * 15; last = ts; if (t.value >= 299) { t.value = 299; run.value = false; emit('finish'); return } raf = requestAnimationFrame(loop) }
function play() { if (run.value) { run.value = false; cancelAnimationFrame(raf); return } if (t.value >= 299) t.value = 0; if (reduced()) { t.value = 299; emit('finish'); return } run.value = true; last = performance.now(); raf = requestAnimationFrame(loop) }
watch([st, bug], () => { t.value = 0; if (!run.value) play() }); onMounted(() => { t.value = 0 })
onBeforeUnmount(() => { run.value = false; cancelAnimationFrame(raf) })
const say = computed(() => ({
  recreate: bug.value ? `Eng og‘ir holat: ${dur(res.value.down)} to‘liq to‘xtash, orada hamma xatoli versiyada. Orqaga qaytish ham — yana to‘xtash.` : `Oddiy va arzon, lekin ${dur(res.value.down)} sayt yo‘q. Ichki asbob yoki migratsiya eski kod bilan mutlaqo mos kelmasa — mumkin.`,
  rolling: bug.value ? 'Sog‘liq tekshiruvi (`readiness`) nusxa “tirik”ligini biladi, xato javobni emas. Shuning uchun deploy davom etaveradi — xato ulushi o‘sib borib, odam yoki alert to‘xtatadi.' : 'Standart tanlov: qo‘shimcha server kerak emas, to‘xtash yo‘q. Sharti: **v1 va v2 bir vaqtda** ishlaydi — baza sxemasi va API ikkalasiga ham mos bo‘lsin.',
  blue: bug.value ? 'Hamma birdan xatoga tushdi, lekin qaytish — **bir soniya**: trafik eski muhitga qaytariladi. U hali yoniq turibdi.' : 'Yangi muhit oldindan tekshiriladi, almashtirish bir zumda. Narxi — deploy paytida ikki baravar server.',
  canary: bug.value ? `Xatoni foydalanuvchilarning atigi **5 %** i ko‘rdi va metrika deploy’ni o‘zi to‘xtatdi. Eng xavfsiz, lekin trafikni bo‘lish va avtomatik solishtirish kerak.` : 'Sekin, lekin har bosqichda xato ulushi va p95 eski versiya bilan solishtiriladi. Trafik kam bo‘lsa (5 % — soatiga 3 so‘rov), ma’nosi yo‘q.',
}[st.value]))
</script>
<template>
  <WidgetFrame title="Deploy: yangi versiyani qanday chiqaramiz?" intro="10 nusxa, soniyasiga 200 so‘rov. Strategiyani tanlang, so‘ng **v2 da xato bor** ni yoqing — farq aynan shu yerda ko‘rinadi." note="Xatoli versiya so‘rovlarning 40 % ini yiqitadi, sezish va qaror — 60 soniya deb olingan. Hech bir strategiya buzuvchi migratsiyadan qutqarmaydi: sxemani **kengaytir → ko‘chir → tozala** tartibida o‘zgartiring.">
    <template #actions><button type="button" class="btn btn-pri btn-sm" @click="play"><Icon :name="run ? 'pause' : 'play'" :size="14" /> {{ run ? 'Pauza' : t >= 299 ? 'Qayta' : 'Boshlash' }}</button></template>
    <div class="jn-tabs"><button v-for="(v, k) in ST" :key="k" type="button" :class="{ on: st === k }" @click="st = k">{{ v[0] }}<small>{{ v[1] }}</small></button></div>
    <label class="wd-ch"><input v-model="bug" type="checkbox" /> v2 da xato bor (testlar tutmagan)</label>
    <div class="dp">
      <Blocks3D :items="items" :h="390" :az="-.34" :el=".66" :floor="1" :pad="{ x: 6, t: 20, b: 18 }" :live="run" label="10 ta server va foydalanuvchilar, 3D"><template #flat><div class="dp-n"><i v-for="(x, i) in f.v" :key="i" :class="['v' + x]">{{ x ? 'v' + x : '…' }}</i></div></template></Blocks3D>
      <div class="dp-t"><span>v2 ga trafik</span><b>{{ Math.round(f.share * 100) }} %</b><span class="bo-b"><i :style="{ width: f.share * 100 + '%', background: 'var(--teal)' }"></i></span><span>Xato javoblar</span><b :class="{ bad: f.err > .001 }">{{ Math.round(f.err * 100) }} %</b><span class="bo-b"><i :style="{ width: f.err * 100 + '%', background: 'var(--coral)' }"></i></span></div>
      <svg viewBox="0 0 300 62" preserveAspectRatio="none" class="dp-s" role="img" aria-label="Vaqt bo‘yicha xato va trafik"><path :d="path('share')" class="a" /><path :d="path('err')" class="b" /><line :x1="t / 299 * 300" :x2="t / 299 * 300" y1="0" y2="62" class="nv-l" /></svg>
      <input v-model.number="t" type="range" min="0" max="299" step="1" aria-label="Vaqt" @input="run = false" /><small class="wd-hint">{{ Math.floor(t) }}-soniya · <span class="dp-a">—</span> v2 trafigi · <span class="dp-b">—</span> xato</small>
    </div>
    <dl class="cd-f"><div><dt>Xato ko‘rgan so‘rovlar</dt><dd>{{ N(res.bad * RPS) }}</dd></div><div><dt>To‘liq to‘xtash</dt><dd class="t">{{ res.down ? dur(res.down) : 'yo‘q' }}</dd></div><div><dt>Eng ko‘p server</dt><dd>{{ res.srv }}</dd></div><div><dt>Eng yomon lahza</dt><dd>{{ Math.round(res.max * 100) }} %</dd></div></dl>
    <p class="wd-say" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
