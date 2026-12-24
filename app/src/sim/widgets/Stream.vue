<script setup>
// readFile, qo‘lda ulangan stream va pipeline: 2 GB faylni sekin mijozga uzatish
import { reactive, ref, computed, watch, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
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
  const total = v.size / v.net + 4, dt = total / 420
  if (reduced()) { while (!s.dead && !s.done) step(dt); on.value = false; emit('finish'); return }
  const f = () => { if (!on.value) return; for (let i = 0; i < 2 && !s.dead && !s.done; i++) step(dt); hist.value = [...hist.value, [s.t / total, s.mem]]; if (s.dead || s.done) { on.value = false; emit('finish'); return } raf = requestAnimationFrame(f) }
  raf = requestAnimationFrame(f)
}
watch(v, zero); onBeforeUnmount(() => cancelAnimationFrame(raf))
const mb = x => (x >= 1000 ? (x / 1000).toFixed(1).replace('.', ',') + ' GB' : Math.round(x) + ' MB'), sec = x => (x === null ? '—' : x < 1 ? Math.max(1, Math.round(x * 1000)) + ' ms' : Math.round(x) + ' s')
const MAX = LIMIT * 1.25
const line = computed(() => hist.value.map((p, i) => `${i ? 'L' : 'M'}${(p[0] * 300).toFixed(1)} ${(78 - Math.min(1, p[1] / MAX) * 74).toFixed(1)}`).join(''))
const say = computed(() => {
  if (s.dead) return v.m === 'read' ? `Fayl **to‘liq** xotiraga o‘qildi. Konteyner chegarasi ${LIMIT} MB — jarayon o‘ldirildi (OOM), **hamma** foydalanuvchi uzildi. Birinchi bayt ham ketmagan edi.` : 'Disk tez, mijoz sekin: farq xotirada yig‘ildi. `res.write()` “bufer to‘ldi” deb `false` qaytargan edi — kod quloq solmadi.'
  if (s.done) return v.m === 'pipe' ? `Tugadi: ${mb(v.size)} uzatildi, xotira esa **${mb(s.peak)}** dan oshmadi. Fayl 10 baravar katta bo‘lsa ham shu raqam o‘zgarmaydi.` : `Bu safar sig‘di (${mb(s.peak)}). Foydalanuvchilar yoki fayl kattalashsa — yiqiladi. Kod “ishlayapti” degani xavfsiz degani emas.`
  if (on.value) return v.m === 'pipe' ? 'Bufer to‘ldi — o‘quvchi **to‘xtab turibdi**. Mijoz bir bo‘lakni olgach, `drain` hodisasi o‘qishni davom ettiradi. Shu — backpressure.' : 'Xotira o‘syapti…'
  return 'Uch usul bir xil ko‘rinadi, natijasi esa butunlay boshqa. “Boshlash” ni bosing, keyin usulni almashtiring.'
})
</script>
<template>
  <WidgetFrame title="Katta faylni uzatish: xotira nima bo‘ladi" intro="Disk soniyasiga ~900 MB o‘qiydi, mijozning interneti esa ancha sekin. Orada qolgan ma’lumot qayerda turadi?" note="Soddalashtirilgan model. `highWaterMark` — standart 64 KiB; o‘qish va yozish buferlari birga ~128 KiB.">
    <div class="jn-tabs"><button v-for="(m, k) in M" :key="k" type="button" :class="{ on: v.m === k }" @click="v.m = k">{{ m[0] }}</button></div>
    <pre class="wst-c">{{ M[v.m][1] }}</pre>
    <div class="wd-c"><label><span>Fayl: <b>{{ mb(v.size) }}</b></span><input v-model.number="v.size" type="range" min="100" max="4000" step="100" /></label><label><span>Mijoz tezligi: <b>{{ v.net }} MB/s</b></span><input v-model.number="v.net" type="range" min="5" max="200" step="5" /></label><label><span>Bir vaqtda: <b>{{ v.users }} kishi</b></span><input v-model.number="v.users" type="range" min="1" max="20" /></label></div>
    <div class="wst" :class="{ dead: s.dead }">
      <div class="wst-n"><Icon name="file" :size="18" /><b>Disk</b><span class="wst-p"><i :style="{ width: s.read / v.size * 100 + '%' }"></i></span><small>{{ mb(s.read) }} o‘qildi</small></div>
      <div class="wst-a" :class="{ run: on && !s.pause && s.read < v.size, stop: on && s.pause }"><small>{{ on && s.pause ? 'to‘xtab turibdi' : '' }}</small></div>
      <div class="wst-m"><b>Xotira</b><span><i :style="{ height: Math.min(100, s.mem / MAX * 100) + '%' }"></i><em :style="{ bottom: LIMIT / MAX * 100 + '%' }">{{ LIMIT }} MB</em></span><small>{{ s.dead ? 'OOM ✕' : mb(s.mem) }}</small></div>
      <div class="wst-a" :class="{ run: on && s.first !== null }"><small></small></div>
      <div class="wst-n"><Icon name="browser" :size="18" /><b>Mijoz</b><span class="wst-p"><i :style="{ width: s.sent / v.size * 100 + '%' }"></i></span><small>{{ mb(s.sent) }} oldi</small></div>
    </div>
    <svg class="wst-g" viewBox="0 0 300 80" preserveAspectRatio="none" role="img" aria-label="Xotira grafigi"><line x1="0" x2="300" :y1="78 - LIMIT / MAX * 74" :y2="78 - LIMIT / MAX * 74" /><path :d="line" /></svg>
    <div class="cd-lg"><span>eng ko‘p xotira — <b>{{ mb(s.peak) }}</b></span><span>birinchi bayt — <b>{{ sec(s.first) }}</b></span><span>vaqt — <b>{{ sec(s.t) }}</b></span></div>
    <div class="cd-p"><button type="button" class="btn btn-pri" :disabled="on" @click="go"><Icon name="play" :size="15" /> {{ s.t ? 'Qayta' : 'Boshlash' }}</button></div>
    <p class="wd-say" aria-live="polite" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
