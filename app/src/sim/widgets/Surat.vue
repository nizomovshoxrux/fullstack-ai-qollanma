<script setup>
// Kim mehmon, kim hujumchi? Olti mehmonning bir daqiqasi va uchta belgi
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
import { fmt, isNarrow } from '../player.js'
const emit = defineEmits(['finish'])
let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647 }
// [soniya, holat (200/404…), bitta manzilning varianti raqami]
const line = (n, gap, jit, err, vars) => { const o = []; let t = rnd() * gap * .6; for (let i = 0; i < n && t < 60; i++) { o.push({ t, e: typeof err === 'function' ? err(i) : rnd() < err, v: vars(i) }); t += gap * (1 - jit + rnd() * jit * 2) } return o }
const WHO = [
  { k: 'd', n: 'Dilnoza', s: 'vazifalarini ko‘ryapti', ok: true, ex: ['GET /tasks', 'GET /tasks/41', 'POST /tasks'], ev: line(9, 6.8, .6, 0, () => 0) },
  { k: 'a', n: 'Aziz', s: 'parolini unutgan', ok: true, ex: ['POST /login 401', 'POST /login 401', 'GET /reset'], ev: line(8, 7.2, .4, i => i < 6, () => 0) },
  { k: 'o', n: 'Ofis', s: '30 kishi, bitta IP', ok: true, ex: ['GET /tasks', 'GET /style.css', 'GET /projects/3'], ev: line(72, .8, .7, .02, i => i % 3) },
  { k: 'q', n: 'Qidiruv roboti', s: 'saytni ro‘yxatga oladi', ok: true, ex: ['GET /blog/1', 'GET /blog/2', 'GET /blog/3'], ev: line(40, 1.5, .1, .05, i => i % 4) },
  { k: 's', n: 'Oddiy skaner', s: 'tayyor ro‘yxatni teradi', ok: false, ex: ['GET /.env 404', 'GET /backup.zip 404', 'GET /wp-login.php 404'], ev: line(74, .7, .15, .98, () => 0) },
  { k: 'x', n: 'AI agent', s: 'javobga qarab o‘zgartiradi', ok: false, ex: ['GET /api/v1/users 403', 'GET /api/v2/users 404', 'GET /api/users?role=admin 403'], ev: line(42, 1.4, .25, .6, i => Math.floor(i * .42)) },
]
const slowEv = line(4, 21, .3, .5, i => i)
const slow = ref(false), need = ref(1), R = reactive({ gap: { on: true, v: 2 }, err: { on: true, v: 40 }, va: { on: true, v: 8 } })
const med = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 60 }
const rows = computed(() => WHO.map(w => {
  const ev = w.k === 'x' && slow.value ? slowEv : w.ev, gap = med(ev.slice(1).map((e, i) => e.t - ev[i].t)), err = ev.filter(e => e.e).length / ev.length * 100, va = new Set(ev.map(e => e.v)).size
  const sig = { gap: R.gap.on && gap < R.gap.v, err: R.err.on && err > R.err.v, va: R.va.on && va > R.va.v }, hit = Object.values(sig).filter(Boolean).length, stop = hit >= need.value
  return { ...w, ev, gap, err, va, sig, hit, stop, good: stop !== w.ok }
}))
const fp = computed(() => rows.value.filter(r => r.ok && r.stop)), fn = computed(() => rows.value.filter(r => !r.ok && !r.stop))
const say = computed(() => {
  if (!fp.value.length && !fn.value.length) { emit('finish'); return slow.value ? 'Topdingiz, lekin qarang: bu sozlama juda nozik. Sekinlashgan agentni faqat tezligiga qarab ushlab bo‘lmaydi, shuning uchun **tuzoq** va **kam ruxsat** ham kerak.' : '**Aynan shu kerak edi.** Birorta begunoh to‘xtatilmadi, ikkala hujumchi ushlandi. Sababi: bitta belgi odamda ham uchraydi, **ikkitasi birga** esa deyarli uchramaydi. Endi “Agent o‘zini sekinlashtirsa” ni yoqib ko‘ring.' }
  const a = []
  if (fp.value.length) a.push(`**Begunohlar to‘xtatildi:** ${fp.value.map(r => r.n).join(', ')}. ${fp.value.some(r => r.k === 'a') ? 'Aziz shunchaki parolini unutgan.' : fp.value.some(r => r.k === 'o') ? 'Ofisda 30 kishi bitta manzildan kiradi, shuning uchun tez ko‘rinadi.' : ''}`)
  if (fn.value.length) a.push(`**O‘tib ketdi:** ${fn.value.map(r => r.n).join(', ')}.${slow.value && fn.value.some(r => r.k === 'x') ? ' U odamdek sekin: bir daqiqada atigi to‘rtta so‘rov. Tezlik qoidasi yordam bermaydi, boshqa himoya kerak.' : ''}`)
  return a.join('\n') + (need.value === 1 && fp.value.length ? '\nMaslahat: “kamida nechta belgi” ni 2 ga oshirib ko‘ring.' : '')
})
// 3D yo‘laklar: har mehmon — bitta yo‘lak, kub — so‘rov (yashil — topildi, qizil — xato)
const now = ref(60), run = ref(false); let raf = 0, last = 0
function play() { if (run.value) return stop(); if (now.value >= 60) now.value = 0; run.value = true; last = performance.now(); raf = requestAnimationFrame(tick) }
function tick(t) { now.value = Math.min(60, now.value + (t - last) / 1000 * 5); last = t; if (now.value >= 60) return stop(); raf = requestAnimationFrame(tick) }
function stop() { run.value = false; cancelAnimationFrame(raf) }
const slim = isNarrow(), W = slim ? 6.4 : 10, X = t => t / 60 * W - W / 2, Z = i => (i - 2.5) * 1.16
const items = computed(() => { const o = []
  rows.value.forEach((r, i) => { const z = Z(i), seen = r.ev.filter(e => e.t <= now.value), all = now.value >= 60
    o.push({ id: 'y' + r.k, p: [0, 0, z], z: [W + .3, .1, .86], c: 'body', l: r.n, lc: all ? (r.stop ? 'bad' : 'ok') : 'on', la: 1, lx: -W / 2 + .7, lz: -.5, ly: .12 })
    const H = {}; seen.forEach((e, j) => { const b = Math.floor(e.t / 1.5), n = (H[b] = (H[b] || 0) + 1) - 1; o.push({ id: r.k + (r.k === 'x' && slow.value ? 's' : '') + j, p: [X(b * 1.5 + .75), .1 + n * .25, z], z: [W / 44, .2, .42], c: e.e ? 'coral' : 'teal', g: e.e ? .22 : .06, from: .7, k: 9, sh: false }) })
    if (all && r.stop) o.push({ id: 'w' + r.k, p: [W / 2 + .32, .1, z], z: [.14, .95, .9], c: 'coral', g: .35, from: 1.2, k: 3 }) })
  return o })
const root = ref(null); let io
onMounted(() => { io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) stop() }); io.observe(root.value) })
onBeforeUnmount(() => { stop(); io && io.disconnect() })
const f1 = x => x.toFixed(1).replace('.', ',')
</script>
<template>
  <div ref="root"><WidgetFrame title="Bu odammi, skanermi yoki AI agentmi?" intro="Saytga bir daqiqada olti mehmon keldi. Ikkitasi hujumchi. Himoya ularning yuzini ko‘rmaydi, faqat **so‘rovlarini** ko‘radi: qanchalik tez, qanchasi xato bilan tugagan, bitta manzilni necha xil yozib ko‘rgan.
Qoidani shunday sozlangki, hujumchilar to‘xtasin, **begunohlar esa o‘tsin**." note="O‘lchangan farq: AI agent buyruqlari orasi o‘rtacha 1,4 soniya, odamda 23,9 soniya (Bellekens, 2026-yil dekabr). Lekin hujumchi agentni ataylab sekinlashtira oladi. Shuning uchun tezlik — yordamchi belgi, yagona himoya emas.">
    <template #actions><button type="button" class="btn btn-sm" @click="play"><Icon :name="run ? 'pause' : 'play'" :size="14" /> {{ run ? 'To‘xtatish' : 'Bir daqiqani ko‘rish' }}</button></template>
    <Blocks3D :items="items" :h="slim ? 330 : 400" :az="-.16" :el=".74" :floor=".5" :pad="{ x: 20, t: 26, b: 16 }" label="Olti mehmonning bir daqiqadagi so‘rovlari" />
    <div class="cd-lg"><span><i style="background:var(--teal)"></i>javob topildi</span><span><i style="background:var(--coral)"></i>xato: 401, 403, 404</span></div>
    <div class="srt-c">
      <fieldset :class="{ off: !R.gap.on }"><legend><label class="wd-ch"><input v-model="R.gap.on" type="checkbox" /> Tezlik</label></legend><label><span>So‘rovlar orasi <b>{{ f1(R.gap.v) }} s</b> dan kam bo‘lsa</span><input v-model.number="R.gap.v" type="range" min=".5" max="10" step=".5" :disabled="!R.gap.on" /></label></fieldset>
      <fieldset :class="{ off: !R.err.on }"><legend><label class="wd-ch"><input v-model="R.err.on" type="checkbox" /> Xatolar ulushi</label></legend><label><span>Xato javoblar <b>{{ R.err.v }} %</b> dan ko‘p bo‘lsa</span><input v-model.number="R.err.v" type="range" min="5" max="95" step="5" :disabled="!R.err.on" /></label></fieldset>
      <fieldset :class="{ off: !R.va.on }"><legend><label class="wd-ch"><input v-model="R.va.on" type="checkbox" /> Variantlar</label></legend><label><span>Bitta manzil <b>{{ R.va.v }}</b> xildan ko‘p yozilsa</span><input v-model.number="R.va.v" type="range" min="2" max="20" :disabled="!R.va.on" /></label></fieldset>
      <fieldset><legend>To‘xtatish uchun</legend><div class="jn-tabs"><button v-for="n in 3" :key="n" type="button" :class="{ on: need === n }" @click="need = n">{{ n === 1 ? 'bitta belgi' : n + ' ta belgi' }}</button></div><label class="wd-ch"><input v-model="slow" type="checkbox" /> Agent o‘zini sekinlashtirsa</label></fieldset>
    </div>
    <div class="srt-t"><table><thead><tr><th>Mehmon</th><th>Oralig‘i</th><th>Xato</th><th>Variant</th><th>Qaror</th></tr></thead><tbody>
      <tr v-for="r in rows" :key="r.k" :class="r.good ? 'g' : 'b'"><td><b>{{ r.n }}</b><small>{{ r.s }}</small></td><td :class="{ h: r.sig.gap }">{{ f1(r.gap) }} s</td><td :class="{ h: r.sig.err }">{{ Math.round(r.err) }} %</td><td :class="{ h: r.sig.va }">{{ r.va }}</td><td><span class="srt-v" :class="r.stop ? 'x' : 'o'"><Icon :name="r.stop ? 'x' : 'check'" :size="13" :stroke="3" />{{ r.stop ? 'to‘xtatildi' : 'o‘tdi' }}</span><small>{{ r.good ? 'to‘g‘ri' : r.ok ? 'begunoh edi!' : 'hujumchi edi!' }}</small></td></tr></tbody></table></div>
    <p class="wd-say" aria-live="polite" v-html="fmt(say).replace(/\n/g, '<br>')"></p>
  </WidgetFrame></div>
</template>
