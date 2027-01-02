<script setup>
// Chipta sotish: bitta zal, bir xil xaridorlar — to‘rt usul. Hisob: ../chipta.js
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
import { fmt, reduced } from '../player.js'
import { simulate, hall, SEATS, COLS, END } from '../chipta.js'
const emit = defineEmits(['finish'])
const M = {
  naive: ['Himoyasiz', 'avval ko‘r, keyin yoz', "SELECT status FROM seats WHERE id = $1;      -- 'free'\n-- … karta kiritiladi, bir necha daqiqa o‘tadi …\nUPDATE seats SET status = 'sold' WHERE id = $1;"],
  late: ['To‘lovda tekshirish', 'to‘g‘ri, lekin kech', "-- pul yechilgandan keyin:\nUPDATE seats SET status = 'sold'\nWHERE id = $1 AND status = 'free';           -- 0 qator → pulni qaytaramiz"],
  hold: ['Muddatsiz band', 'tanlagan zahoti band', "-- o‘rin tanlanganda:\nUPDATE seats SET status = 'held', held_by = $2\nWHERE id = $1 AND status = 'free';           -- 0 qator → “boshqa joy tanlang”"],
  ttl: ['Muddatli band', 'vaqti tugasa, bo‘shaydi', "UPDATE seats SET status = 'held', held_by = $2, held_until = now() + $3\nWHERE id = $1 AND (status = 'free'\n   OR (status = 'held' AND held_until < now()));"],
}
const mode = ref('naive'), n = ref(240), ttl = ref(10), t = ref(0), run = ref(false), pickd = ref(null), seen = ref(new Set())
const ev = computed(() => simulate(mode.value, n.value, ttl.value * 60))
const now = computed(() => hall(ev.value, t.value, mode.value, ttl.value * 60))
const end = computed(() => hall(ev.value, END, mode.value, ttl.value * 60).m)
const clock = s => `10:${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const place = i => `${Math.floor(i / COLS) + 1}-qator, ${i % COLS + 1}-o‘rin`
const cls = x => (x.n > 1 ? 'dup' : x.s === 'sold' ? 'sold' : x.s === 'held' ? (x.gone && mode.value === 'hold' ? 'dead' : 'held') : x.busy ? 'busy' : '')
const txt = x => (x.n > 1 ? '×' + x.n : x.s === 'sold' ? '✓' : x.s === 'held' ? '' : x.busy > 1 ? x.busy : '')
const word = x => (x.n > 1 ? `${x.n} marta sotilgan` : x.s === 'sold' ? 'sotilgan' : x.s === 'held' ? (x.gone && mode.value === 'hold' ? 'band, egasi ketgan' : 'band') : x.busy ? `bo‘sh ko‘rinyapti, ${x.busy} kishi to‘layapti` : 'bo‘sh')
// eng ko‘p voqea bo‘lgan o‘rin — tarixi o‘zi ochiladi
const hot = computed(() => { const c = {}; for (const e of ev.value) if (e.seat >= 0) c[e.seat] = (c[e.seat] || 0) + ({ dup: 6, refund: 6, expire: 5, quit: mode.value === 'hold' ? 9 : 2, sold: 3 }[e.k] || .02); return +Object.entries(c).sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0] })
const cur = computed(() => pickd.value ?? hot.value)
const SAY = { pick: ['tanladi, lekin o‘rin hammaga bo‘sh ko‘rinadi', ''], hold: ['tanladi — o‘rin **unga band qilindi**', 'old'], sold: ['to‘ladi — **sotildi**', 'ok'], dup: ['ham to‘ladi — **yana sotildi!**', 'no'], refund: ['to‘ladi, lekin o‘rin endi boshqaniki — **pul qaytadi**', 'no'], expire: ['ulgurmadi: muddat tugadi, o‘rin bo‘shadi', ''], quit: ['sahifani yopib ketdi', ''] }
const story = computed(() => {
  const L = []
  for (const e of ev.value) {
    if (e.t > t.value) break
    if (e.seat !== cur.value) continue
    const p = L[L.length - 1]
    if (e.k === 'taken') { if (p && p.k === 'taken') { p.c++; p.t = e.t } else L.push({ k: 'taken', c: 1, t: e.t }) } else L.push({ ...e })
  }
  return L.map((e, i) => ({ key: i + e.k, t: clock(e.t), c: e.k === 'taken' ? '' : SAY[e.k][1], x: e.k === 'taken' ? `${e.c} kishiga “band” deyildi — boshqa joy qidiradi` : `**${e.who}-xaridor** ${SAY[e.k][0]}` })).reverse()
})
const items = computed(() => { const o = [{ id: 'st', p: [0, .1, -4.3], z: [8.6, 1.5, .22], c: 'night', l: 'Sahna', la: .5, lc: 'inv' }, { id: 'sf', p: [0, 0, -3.5], z: [8.8, .16, 1.3], c: 'body2' }], CC = { dup: 'coral', sold: 'teal', held: 'amber', dead: 'gray', busy: 'amber', '': 'body' }
  now.value.seats.forEach((x, i) => { const r = Math.floor(i / COLS), X = (i % COLS - (COLS - 1) / 2) * .78 + (i % COLS >= COLS / 2 ? .22 : -.22), Y = r * .17, Z = -2 + r * .84, k = cls(x), g = i === cur.value ? .45 : 0, c = CC[k], op = k === 'busy' ? .55 : 1; o.push({ id: 'a' + i, p: [X, Y, Z], z: [.6, .26, .52], c, g, o: op, pick: true, rd: .06, k: 6, fade: true }, { id: 'b' + i, p: [X, Y + .2, Z + .3], z: [.6, .52, .13], c, g, o: op, pick: true, rd: .05, k: 6, fade: true })
    if (k === 'busy' && x.busy) o.push({ id: 'p' + i, s: 'ball', p: [X, Y + .34, Z], z: .1 + Math.min(.16, x.busy * .012), c: 'blue', l: x.busy > 1 ? x.busy : null, lc: 'bare sm' })
    if (x.n > 1) for (let q = 0; q < Math.min(9, x.n); q++) o.push({ id: 't' + i + '-' + q, p: [X, Y + .34 + q * .13, Z - .02], z: [.4, .07, .28], c: q % 2 ? 'amber' : 'coral', from: .8, rd: .02 }) })
  return o })
let raf = 0, last = 0
const stop = () => { run.value = false; cancelAnimationFrame(raf) }
const ended = () => { stop(); seen.value.add(mode.value); emit('finish') }
function loop(ts) { if (!run.value) return; const v = t.value < 420 ? 26 : 85; t.value = Math.min(END, t.value + Math.min(.05, (ts - last) / 1000) * v); last = ts; if (t.value >= END) return ended(); raf = requestAnimationFrame(loop) }
function play() { if (run.value) return stop(); if (t.value >= END) t.value = 0; if (reduced()) { t.value = END; return ended() } run.value = true; last = performance.now(); raf = requestAnimationFrame(loop) }
watch(mode, () => { stop(); pickd.value = null; t.value = 0; play() })
watch([n, ttl], () => { stop(); pickd.value = null; t.value = END; emit('finish') })
onBeforeUnmount(stop)
const say = computed(() => ({
  naive: `Odam to‘layotgan bir necha daqiqada o‘rin boshqalarga ham **bo‘sh** ko‘rinadi. Natijada ${end.value.sold} ta o‘ringa **${end.value.dup} ta ortiqcha** chipta sotildi. \`UPDATE\` da “hali bo‘sh bo‘lsa” degan shart yo‘q, shuning uchun xato bilinmaydi ham.`,
  late: `Endi bitta o‘rin ikki kishiga sotilmaydi: “hali bo‘sh bo‘lsa” sharti qo‘shildi. Lekin **${end.value.refund} kishi** pul to‘lab, joysiz qoldi: tekshiruv to‘lovdan keyin bo‘lyapti.`,
  hold: `O‘rin tanlagan zahoti band qilinadi, ortiqcha to‘lov yo‘q. Lekin **${end.value.dead} ta o‘rin** egasi sahifani yopib ketdi va ular konsertgacha bekor turadi.`,
  ttl: ttl.value < 7 ? `Muddat juda qisqa: **${end.value.refund} kishi** to‘lashga ulgurmadi, puli qaytarildi. Karta kiritish va bank tasdig‘iga 1–6 daqiqa ketadi.` : ttl.value > 13 ? `To‘lashga hamma ulguradi (${end.value.refund} ta kechikdi), lekin tashlab ketilgan o‘rin ${ttl.value} daqiqa bekor turadi. 30 daqiqada ${end.value.sold} ta o‘rin sotildi.` : `Tashlab ketilgan o‘rin o‘zi bo‘shaydi: **${end.value.sold} / ${SEATS}** sotildi. ${end.value.refund ? `${end.value.refund} kishining to‘lovi muddatdan keyin keldi — puli qaytadi. Bu holat **albatta** bo‘ladi, uni oldindan yozib qo‘ying.` : 'Kech kelgan to‘lov ham bo‘lmadi.'}`,
}[mode.value]))
</script>
<template>
  <WidgetFrame title="Bitta o‘rindiq, minglab xaridor" intro="Soat 10:00, konsert chiptalari savdosi ochildi. Odam o‘rinni tanlaydi va bir necha daqiqa to‘laydi. **Shu daqiqalarda o‘rin kimniki?** To‘rt usulni ketma-ket sinang, xaridorlar har safar bir xil. Pastdagi kod — bazaga yuboriladigan buyruq." note="Bu yerda xaridorlarning 16 foizi sotib olmay ketadi, 10 foizi 10 daqiqadan ko‘p to‘laydi. Haqiqiy savdoda oldinda yana **kutish xonasi** bo‘ladi: 300 000 kishi birdan kirmasligi uchun navbat bilan qo‘yiladi.">
    <template #actions><button type="button" class="btn btn-pri btn-sm" @click="play"><Icon :name="run ? 'pause' : 'play'" :size="14" /> {{ run ? 'To‘xtatish' : t >= END ? 'Qayta ko‘rish' : 'O‘ynatish' }}</button></template>
    <div class="jn-tabs"><button v-for="(v, k) in M" :key="k" type="button" :class="{ on: mode === k }" @click="mode = k">{{ v[0] }}<small>{{ v[1] }}</small></button></div>
    <pre class="c4-code cz-q"><code>{{ M[mode][2] }}</code></pre>
    <div class="wd-c"><div class="nv-s"><span>Xaridorlar</span><span class="ar-sg"><button v-for="x in [120, 240, 480]" :key="x" type="button" :class="{ on: n === x }" @click="n = x">{{ x }}</button></span></div><label v-if="mode === 'ttl'"><span>Band muddati: <b>{{ ttl }} daqiqa</b></span><input v-model.number="ttl" type="range" min="2" max="20" /></label></div>
    <div class="cz">
      <div class="cz-l">
 <Blocks3D :items="items" :h="440" :az="-.3" :el=".74" :floor=".5" :pad="{ x: 6, t: 8, b: 8 }" label="Zal, 3D" @pick="id => (pickd = parseInt(id.slice(1)))"><template #flat><div class="cz-s">Sahna</div>
        <div class="cz-g" role="group" aria-label="Zal sxemasi"><button v-for="(x, i) in now.seats" :key="i" type="button" :class="[cls(x), { me: i === cur }]" :aria-label="`${place(i)}: ${word(x)}`" :aria-pressed="i === cur" @click="pickd = i">{{ txt(x) }}</button></div></template></Blocks3D>
        <input v-model.number="t" type="range" min="0" :max="END" step="5" aria-label="Vaqt" @input="stop" />
        <p class="cz-k"><b>{{ clock(t) }}</b><span><i></i>bo‘sh</span><span v-if="mode === 'naive' || mode === 'late'"><i class="busy"></i>bo‘sh ko‘rinadi, lekin to‘lanyapti (son — necha kishi)</span><span v-if="mode === 'hold' || mode === 'ttl'"><i class="held"></i>band</span><span v-if="mode === 'hold'"><i class="dead"></i>egasi ketgan</span><span><i class="sold"></i>sotilgan</span><span v-if="mode === 'naive'"><i class="dup"></i>ko‘p marta sotilgan</span></p>
      </div>
      <div class="cz-r"><b class="cz-h">{{ place(cur) }}</b><ul class="kv-g" aria-live="off"><li v-for="s in story.slice(0, 6)" :key="s.key" :class="s.c"><small>{{ s.t }}</small> <span v-html="fmt(s.x)"></span></li><li v-if="!story.length" class="wd-hint">Hali hech kim tanlamadi. “O‘ynatish”ni bosing yoki boshqa o‘rinni tanlang.</li></ul></div>
    </div>
    <dl class="cd-f"><div><dt>Sotilgan o‘rin</dt><dd>{{ now.m.sold }} / {{ SEATS }}</dd></div><div><dt>Ortiqcha chipta</dt><dd :class="{ bad: now.m.dup }">{{ now.m.dup }}</dd></div><div><dt>To‘lab, joysiz qolgan</dt><dd :class="{ bad: now.m.refund > 20 }">{{ now.m.refund }}</dd></div><div><dt>Bekor band turgan</dt><dd :class="{ bad: mode === 'hold' && now.m.dead }">{{ now.m.dead }}</dd></div></dl>
    <p class="wd-say" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
