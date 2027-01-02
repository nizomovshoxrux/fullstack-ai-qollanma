<script setup>
// readFile, qo‘lda ulangan stream va pipeline: 2 GB faylni sekin mijozga uzatish
import { reactive, ref, computed, watch, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
import { fmt, reduced } from '../player.js'
const emit = defineEmits(['finish'])
const M = { read: ['readFile', "const buf = await readFile('export.csv')\nres.end(buf)"], raw: ['data → write', "src.on('data', chunk => res.write(chunk))\n// write() qaytargan false ga qaralmadi"], pipe: ['pipeline()', "await pipeline(createReadStream('export.csv'), res)"] }
const v = reactive({ m: 'read', size: 2000, net: 40, users: 1 }), LIMIT = 512, DISK = 900
const s = reactive({ t: 0, read: 0, sent: 0, mem: 0, peak: 0, first: null, dead: false, done: false, pause: false }), on = ref(false), hist = ref([])
let raf = 0
const zero = () => { cancelAnimationFrame(raf); on.value = false; Object.assign(s, { t: 0, read: 0, sent: 0, mem: 0, peak: 0, first: null, dead: false, done: false, pause: false }); hist.value = [] }
function step(dt) { // bitta foydalanuvchi uchun MB; xotira — hamma uchun
  const r = Math.min(v.size - s.read, DISK / v.users * dt), cap = v.m === 'pipe' ? .13 : Infinity, buf = s.read - s.sent
  let got = r; if (v.m === 'pipe') { got = Math.min(r, Math.max(0, cap - buf) + v.net * dt); s.pause = got < r }
  s.read += got
  if (v.m !== 'read' || s.read >= v.size) { const out = Math.min(s.read - s.sent, v.net * dt); s.sent += out; if (out > 0 && s.first === null) s.first = s.t }
  s.t += dt; s.mem = 60 + (v.m === 'read' ? (s.read >= v.size ? v.size : s.read) : Math.min(s.read - s.sent, v.m === 'pipe' ? .13 : Infinity)) * v.users; s.peak = Math.max(s.peak, s.mem)
  if (s.mem > LIMIT) s.dead = true
  if (s.sent >= v.size - .01) s.done = true
}
function go() {
  zero(); on.value = true
  const total = v.size / v.net + 4, dt = total / 900
  if (reduced()) { while (!s.dead && !s.done) step(dt); on.value = false; emit('finish'); return }
  const f = () => { if (!on.value) return; for (let i = 0; i < 2 && !s.dead && !s.done; i++) step(dt); hist.value = [...hist.value, [s.t / total, s.mem]]; if (s.dead || s.done) { on.value = false; emit('finish'); return } raf = requestAnimationFrame(f) }
  raf = requestAnimationFrame(f)
}
watch(v, zero); onBeforeUnmount(() => cancelAnimationFrame(raf))
const items = computed(() => { const h = Math.max(.06, Math.min(1.12, s.mem / MAX) * 3.6), hot = s.dead || s.mem > LIMIT * .8, o = [{ id: 'd', s: 'model', m: 'file', p: [-5, 0, 0], z: 1.25, c: 'amber', l: 'Disk', ls: mb(s.read) + ' o‘qildi', la: 0 }, { id: 'u', s: 'model', m: 'browser', p: [5, 0, 0], z: 1.25, c: 'blue', l: 'Mijoz', ls: mb(s.sent) + ' oldi', la: 0 }, { id: 'g', s: 'cyl', p: [0, .1, 0], z: [2.5, 3.9, 2.5], c: 'body', o: .16, sh: false }, { id: 'w', s: 'cyl', p: [0, .12, 0], z: [2.25, h, 2.25], c: hot ? 'coral' : 'cyan', g: hot ? .2 : .05, l: s.dead ? 'OOM ✕' : mb(s.mem), lc: hot ? 'bad' : 'on', la: 1, k: 6 }, { id: 'lim', s: 'ring', p: [0, .12 + LIMIT / MAX * 3.6, 0], z: 1.3, w: .03, r: [Math.PI / 2, 0, 0], c: 'coral', l: LIMIT + ' MB chegara', lc: 'bad sm', lx: 1.9 }, { id: 'b', s: 'cyl', p: [0, 0, 0], z: [2.8, .12, 2.8], c: 'body2' }]
  const N3 = 5, T = s.t * 60 / (v.size / v.net + 4)
  if (on.value && !s.pause && s.read < v.size) for (let k = 0; k < N3; k++) { const u = (T * 1.4 + k / N3) % 1; o.push({ id: 'i' + k, p: [-4.1 + u * 3.1, 1.2 + Math.sin(u * Math.PI) * 1.9, 0], z: .34, c: 'amber', g: .2, snap: true, out: true }) }
  if (on.value && s.first !== null) for (let k = 0; k < 3; k++) { const u = (T * .8 + k / 3) % 1; o.push({ id: 'o' + k, p: [1.1 + u * 3, .9 + Math.sin(u * Math.PI) * 1.1, 0], z: .26, c: 'blue', g: .3, snap: true, out: true }) }
  if (on.value && s.pause) o.push({ id: 'stop', s: 'model', m: 'flag', p: [-2.7, 0, .9], z: .8, c: 'coral', l: 'o‘qish to‘xtab turibdi', lc: 'bad' })
  return o })
const mb = x => (x >= 1000 ? (x / 1000).toFixed(1).replace('.', ',') + ' GB' : Math.round(x) + ' MB'), sec = x => (x === null ? '—' : x < 1 ? Math.max(1, Math.round(x * 1000)) + ' ms' : Math.round(x) + ' s')
const MAX = LIMIT * 1.25
const line = computed(() => hist.value.map((p, i) => `${i ? 'L' : 'M'}${(p[0] * 300).toFixed(1)} ${(78 - Math.min(1, p[1] / MAX) * 74).toFixed(1)}`).join(''))
const say = computed(() => {
  if (s.dead) return v.m === 'read' ? `Fayl **to‘liq** xotiraga o‘qildi. Serverga ${LIMIT} MB xotira ajratilgan, u tugadi va dastur o‘ldirildi. **Hamma** foydalanuvchi uzildi, birinchi bayt ham ketmagan edi.` : 'Disk tez o‘qiydi, foydalanuvchining interneti sekin. Orada qolgan ma’lumot xotirada to‘plandi. \\`res.write()\\` “to‘xtab tur” deb \\`false\\` qaytargan edi, kod e’tibor bermadi.'
  if (s.done) return v.m === 'pipe' ? `Tugadi: ${mb(v.size)} yuborildi, xotiradan esa atigi **${mb(s.peak)}** ishlatildi. Fayl 10 baravar katta bo‘lsa ham shuncha ketadi.` : `Bu safar xotira yetdi (${mb(s.peak)}). Foydalanuvchi ko‘paysa yoki fayl kattalashsa, server yiqiladi.`
  if (on.value) return v.m === 'pipe' ? 'Vaqtinchalik joy (**bufer**) to‘ldi va o‘qish **to‘xtab turibdi**. Foydalanuvchi bir bo‘lakni olgach, o‘qish davom etadi. Bu **backpressure** deyiladi: tez tomon sekinini kutadi.' : 'Xotira o‘syapti…'
  return 'Uch usul ham faylni yuboradi, natijasi esa butunlay boshqa. “O‘ynatish” ni bosing, keyin usulni almashtiring.'
})
</script>
<template>
  <WidgetFrame title="Katta faylni uzatish: xotira nima bo‘ladi" intro="**Stream** — ma’lumotni birdan emas, bo‘lak-bo‘lak uzatish. Disk soniyasiga ~900 MB o‘qiydi, foydalanuvchining interneti esa ancha sekin. Savol: orada qolgan ma’lumot qayerda turadi?" note="Soddalashtirilgan model. Bitta bo‘lak hajmi (`highWaterMark`) odatda 64 KiB, o‘qish va yozish birga ~128 KiB xotira oladi.">
    <div class="jn-tabs"><button v-for="(m, k) in M" :key="k" type="button" :class="{ on: v.m === k }" @click="v.m = k">{{ m[0] }}</button></div>
    <pre class="wst-c">{{ M[v.m][1] }}</pre>
    <div class="wd-c"><label><span>Fayl: <b>{{ mb(v.size) }}</b></span><input v-model.number="v.size" type="range" min="100" max="4000" step="100" /></label><label><span>Mijoz tezligi: <b>{{ v.net }} MB/s</b></span><input v-model.number="v.net" type="range" min="5" max="200" step="5" /></label><label><span>Bir vaqtda: <b>{{ v.users }} kishi</b></span><input v-model.number="v.users" type="range" min="1" max="20" /></label></div>
    <Blocks3D :items="items" :h="380" :az="-.26" :el=".42" :floor=".8" :pad="{ x: 10, t: 22, b: 40 }" :live="on" label="Disk, xotira va mijoz, 3D"><template #flat><div class="wst" :class="{ dead: s.dead }">
      <div class="wst-n"><Icon name="file" :size="18" /><b>Disk</b><span class="wst-p"><i :style="{ width: s.read / v.size * 100 + '%' }"></i></span><small>{{ mb(s.read) }} o‘qildi</small></div>
      <div class="wst-a" :class="{ run: on && !s.pause && s.read < v.size, stop: on && s.pause }"><small>{{ on && s.pause ? 'to‘xtab turibdi' : '' }}</small></div>
      <div class="wst-m"><b>Xotira</b><span><i :style="{ height: Math.min(100, s.mem / MAX * 100) + '%' }"></i><em :style="{ bottom: LIMIT / MAX * 100 + '%' }">{{ LIMIT }} MB</em></span><small>{{ s.dead ? 'OOM ✕' : mb(s.mem) }}</small></div>
      <div class="wst-a" :class="{ run: on && s.first !== null }"><small></small></div>
      <div class="wst-n"><Icon name="browser" :size="18" /><b>Mijoz</b><span class="wst-p"><i :style="{ width: s.sent / v.size * 100 + '%' }"></i></span><small>{{ mb(s.sent) }} oldi</small></div>
    </div></template></Blocks3D>
    <svg class="wst-g" viewBox="0 0 300 80" preserveAspectRatio="none" role="img" aria-label="Xotira grafigi"><line x1="0" x2="300" :y1="78 - LIMIT / MAX * 74" :y2="78 - LIMIT / MAX * 74" /><path :d="line" /></svg>
    <div class="cd-lg"><span>eng ko‘p xotira — <b>{{ mb(s.peak) }}</b></span><span>birinchi bayt — <b>{{ sec(s.first) }}</b></span><span>vaqt — <b>{{ sec(s.t) }}</b></span></div>
    <div class="cd-p"><button type="button" class="btn btn-pri" :disabled="on" @click="go"><Icon name="play" :size="15" /> {{ s.t ? 'Qayta ko‘rish' : 'O‘ynatish' }}</button></div>
    <p class="wd-say" aria-live="polite" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
