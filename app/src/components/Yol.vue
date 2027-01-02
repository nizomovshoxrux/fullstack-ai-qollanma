<script setup>
/* Bosh sahna: 8 tom — 8 qurilma, bitta sim. Signal 0-tomdan 7-tomgacha yuradi; qurilma bosilsa, shu tom haqida yozuv chiqadi.
   Sahna yuklanguncha (yoki 3D ishlamasa) xuddi shu joylashuvdagi rasm va yozuvlar turadi. */
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import Icon from './Icon.vue'
import Kino from '../sim/kino/Kino.vue'
import { canGL } from '../sim/three/gl.js'
import { reduced } from '../sim/ekran.js'
import { TINT } from '../sim/kino/world.js'
import { VOLUMES } from '../lib/volumes.js'
import { volHash } from '../lib/router.js'
import JAMI from '../lib/jami.json'
import JOY from '../lib/yol.json'
const props = defineProps({ done: { type: Array, default: () => [] }, cur: { type: Number, default: null } })
/* joylashuv: w — yozuv sahna ustida, m — uch ustun, t — telefon. Sonlar — qurilmaning poldagi markazi */
const OLCH = { w: [1280, 768], m: [1080, 838], t: [670, 1054] }
const ST = [
  { ic: 'terminal', c: 'amber', s: 'Poydevor', w: [229, 579], m: [124, 139], t: [148, 179], h: ['git init', 'npm run dev'], k: ['Terminal', 'Git', 'Tarmoq', 'HTML', 'CSS', 'Algoritmlar'], d: 'Hammasi shu yerdan boshlanadi: kompyuterga buyruq berish, kod tarixini saqlash, internet va sahifa qanday ishlashi.' },
  { ic: 'phone', c: 'blue', s: 'Frontend', w: [481, 608], m: [537, 167], t: [523, 106], k: ['JavaScript', 'TypeScript', 'Vue 3', 'Nuxt 4', 'Dizayn tizimi'], d: 'Foydalanuvchi ko‘radigan va bosadigan qism: tez, qulay va telefonda ham to‘g‘ri ishlaydigan interfeyslar.' },
  { ic: 'server', c: 'green', s: 'Backend', w: [769, 562], m: [949, 127], t: [497, 333], k: ['Node.js', 'REST', 'Express', 'NestJS', 'Kirish va ruxsat'], d: 'Ekran ortidagi qism: so‘rovni qabul qiladigan, kim ekanini tekshiradigan va javob qaytaradigan server.' },
  { ic: 'database', c: 'amber', s: 'Ma’lumotlar', w: [1061, 563], m: [886, 404], t: [172, 420], k: ['PostgreSQL', 'Prisma', 'Redis', 'Docker', 'CI/CD'], d: 'Ma’lumot yo‘qolmaydigan va tez topiladigan baza hamda dasturni serverga chiqarish.' },
  { ic: 'bot', c: 'violet', s: 'AI Engineering', w: [1131, 375], m: [540, 423], t: [192, 647], k: ['Claude API', 'RAG', 'Asbob chaqirish', 'Agentlar', 'MCP'], d: 'Ilovangizga AI qo‘shasiz: u hujjatdan javob topadi, asboblarni ishlatadi va vazifani o‘zi bajaradi.' },
  { ic: 'code', c: 'cyan', s: 'AI bilan kod', w: [1206, 147], m: [193, 419], t: [485, 610], k: ['Claude Code', 'CLAUDE.md', 'Skills', 'Hook’lar', 'Agent SDK'], d: 'Kodni AI bilan birga yozish: vazifani to‘g‘ri berish, natijani tekshirish va xatosini topish.' },
  { ic: 'globe', c: 'teal', s: 'System Design', w: [825, 176], m: [418, 639], t: [465, 834], k: ['Hisob-kitob', 'Masshtab', 'Izchillik', 'Ishonchlilik', 'Haqiqiy tizimlar'], d: 'Millionlab odam kirsa ham ishlayveradigan tizimni loyihalash va qarorni hisob bilan asoslash.' },
  { ic: 'lock', c: 'coral', s: 'Xavfsizlik', w: [800, 392], m: [711, 648], t: [213, 844], k: ['Parol va token', 'OWASP', 'DDoS', 'AI hujumlari', 'Javob rejasi'], d: 'Hujum qanday bo‘ladi va undan qanday himoyalanasiz: o‘g‘irlangan paroldan AI hujumlarigacha.' },
]
const root = ref(null), kn = ref(null), lay = ref('w'), qisqa = ref(false), live = ref(false), gl = ref(canGL() && !reduced()), pick = ref(null), hov = ref(null), at = ref(-1)
const nodes = computed(() => ST.map((s, n) => ({ id: 'v' + n, icon: s.ic, c: s.c, label: qisqa.value ? s.s : VOLUMES[n].title, sub: String(n), x: s[lay.value][0], y: s[lay.value][1] })))
const links = ST.slice(1).map((_, i) => ['v' + i, 'v' + (i + 1)]), feed = Object.fromEntries(ST.map((s, n) => ['v' + n, { hist: s.h || [], rx: 0, tx: 0 }]))
const marks = computed(() => Object.fromEntries(props.done.map(n => ['v' + n, 'ok']))), chips = computed(() => (props.cur != null ? { ['v' + props.cur]: { _: 'Siz shu yerdasiz' } } : {}))
const V = computed(() => (pick.value == null ? null : { ...VOLUMES[pick.value], ...ST[pick.value], n: pick.value, ch: JAMI.vols[pick.value][0], ex: JAMI.vols[pick.value][1] }))
const fit = () => { const w = root.value ? root.value.clientWidth : 0; if (!w) return; lay.value = w >= 900 ? 'w' : w >= 480 ? 'm' : 't'; qisqa.value = w < 720 }
const choose = id => { const n = id == null ? null : typeof id === 'number' ? id : +id.slice(1); pick.value = pick.value === n ? null : n }
/* keng ekranda kamera tanlangan qurilmaga yaqinlashadi, tor ekranda ma’lumot pastdan chiqadi */
const wide = computed(() => lay.value === 'w'), esc = e => e.key === 'Escape' && (pick.value = null)
watch([pick, wide], () => { const k = kn.value; if (k) k.look(wide.value && pick.value != null ? ['v' + pick.value] : null) })
watch(pick, n => (n == null ? removeEventListener : addEventListener)('keydown', esc))
/* signal: qurilmadan qurilmaga, tom tartibida */
let run = 0, ro
const nap = ms => new Promise(r => setTimeout(r, ms))
async function tour() {
  const me = ++run
  for (let i = 0; ; i = (i + 1) % ST.length) {
    while (me === run && (!kn.value || !kn.value.live() || document.hidden || pick.value != null)) await nap(220)
    if (me !== run) return
    const w = kn.value.world(); at.value = i; w.act('v' + i, 1.1)
    if (i < ST.length - 1) { w.comet('v' + i, 'v' + (i + 1), TINT[ST[i + 1].c], 1300); await nap(1420) } else await nap(2600)
  }
}
function ready() { const s = () => { const w = kn.value && kn.value.world(); if (!w) return; if (!w.full) return void setTimeout(s, 80); live.value = true; dispatchEvent(new Event('sahna-tayyor')); setTimeout(tour, 500) }; s() }
const move = e => { const w = kn.value && kn.value.world(); if (e.pointerType !== 'mouse' || !w || !live.value) return; const r = root.value.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5; if (pick.value == null && !e.buttons) w.yw = -x * 9; const s = w.host.getBoundingClientRect(), id = e.target.closest('.yl-t') ? null : w.hit(e.clientX - s.left, e.clientY - s.top); if (id !== hov.value) { hov.value = id; id && w.act(id, .5) } }
/* aylantirib qo‘yib yuborilsa, sahna birozdan keyin o‘z joyiga qaytadi */
let back = 0
const hold = () => clearTimeout(back)
const drop = () => { clearTimeout(back); back = setTimeout(() => { const w = kn.value && kn.value.world(); if (w && live.value) w.home() }, 1600) }
const leave = () => { hov.value = null; const w = kn.value && kn.value.world(); if (w && pick.value == null) w.yw = 0 }
onMounted(() => { fit(); ro = new ResizeObserver(fit); ro.observe(root.value); if (!gl.value) dispatchEvent(new Event('sahna-tayyor')) })
onBeforeUnmount(() => { run++; clearTimeout(back); ro && ro.disconnect(); removeEventListener('keydown', esc) })
defineExpose({ choose })
</script>
<template>
  <section ref="root" class="yl" :class="[lay, { live, qisqa, 'yl-in': V, hov }]" @pointermove="move" @pointerleave="leave" @pointerdown="hold" @pointerup="drop" @pointercancel="drop">
    <div class="yl-t"><Transition name="yl-x" mode="out-in">
      <div v-if="!V || !wide" key="t" class="yl-b"><slot /></div>
      <div v-else :key="V.n" class="yl-b yl-v" aria-live="polite">
        <button type="button" class="yl-q" @click="pick = null"><Icon name="chevL" :size="16" /> Orqaga</button>
        <h2><i>{{ V.n }}</i>{{ V.title }}</h2>
        <p class="yl-p">{{ V.d }}</p>
        <ul class="yl-k"><li v-for="k in V.k" :key="k">{{ k }}</li></ul>
        <div class="yl-c"><a class="btn btn-pri btn-lg" :href="volHash(V.n)">Tomni ochish <Icon name="arrowR" :size="17" /></a><span>{{ V.ch }} bob, {{ V.ex }} mashq</span></div>
      </div>
    </Transition></div>
    <div class="yl-s">
      <div class="yl-im" :class="{ off: live }" :aria-hidden="live"><picture><img :src="`./film/yol-${lay}.webp`" alt="8 tom bitta simga ulangan: noutbuk, telefon, server, disk, AI plata, kod yoziladigan noutbuk, globus va qulf" decoding="async" fetchpriority="high" /></picture>
        <button v-for="(s, n) in nodes" :key="n" type="button" class="yl-l" :class="{ pick: pick === n }" :style="{ left: JOY[lay][n][0] + '%', top: JOY[lay][n][1] + '%' }" :tabindex="live ? -1 : 0" @click="choose(n)"><b>{{ s.sub }}</b>{{ s.label }}</button></div>
      <Kino v-if="gl" ref="kn" :nodes="nodes" :links="links" :feed="feed" :marks="marks" :chips="chips" :exact="OLCH[lay]" :shift="lay === 'w' ? .24 : 0" :tor="qisqa" :head="lay === 'w' ? 20 : 14" :foot="26" idle :focus="V ? new Set(['v' + V.n]) : null" :picked="hov || (V ? 'v' + V.n : '')" :busy="!V && at >= 0 ? 'v' + at : ''" @pick="choose" @ready="ready" @flat="gl = live = false" />
    </div>
    <Teleport to="body"><Transition name="yl-sh"><div v-if="V && !wide" class="yl-sh" role="dialog" :aria-label="V.title">
      <button type="button" class="yl-sx" aria-label="Yopish" @click="pick = null"><Icon name="x" :size="18" /></button>
      <div :key="V.n" class="yl-v"><h2><i>{{ V.n }}</i>{{ V.title }}</h2><p class="yl-p">{{ V.d }}</p><ul class="yl-k"><li v-for="k in V.k" :key="k">{{ k }}</li></ul><div class="yl-c"><a class="btn btn-pri" :href="volHash(V.n)">Tomni ochish <Icon name="arrowR" :size="16" /></a><span>{{ V.ch }} bob, {{ V.ex }} mashq</span></div></div>
    </div></Transition></Teleport>
  </section>
</template>
