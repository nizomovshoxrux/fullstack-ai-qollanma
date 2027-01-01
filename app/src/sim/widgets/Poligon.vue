<script setup>
// Himoya poligoni: byudjetga sig‘adigan himoyalarni tanlang va yetti hujumni ustidan o‘tkazing
import { ref, reactive, computed, nextTick, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import FlowSim from '../FlowSim.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
import { DEF, ATT, nodes, kinds, all, score } from './poligon.js'
const emit = defineEmits(['finish'])
const on = reactive({}), budget = ref(5), cur = ref(null), key = ref(0), fs = ref(null), msg = ref('')
const H = computed(() => { const o = {}; for (const d of DEF) if (on[d.id] && (!d.need || on[d.need])) o[d.id] = true; return o })
const spent = computed(() => DEF.reduce((n, d) => n + (on[d.id] ? d.n : 0), 0)), res = computed(() => all(H.value)), sc = computed(() => res.value.reduce((n, r) => n + 2 - r.lvl, 0))
const kun = n => String(n).replace('.', ',')
function toggle(d) { msg.value = ''; if (on[d.id]) { delete on[d.id]; return } if (spent.value + d.n > budget.value) { msg.value = `Vaqt yetmaydi: “${d.l}” uchun ${kun(d.n)} kun kerak, sizda ${kun(Math.max(0, budget.value - spent.value))} kun qoldi. Bittasini olib tashlang yoki vaqtni oshiring.`; return } on[d.id] = true }
watch(budget, () => { msg.value = ''; for (const d of [...DEF].reverse()) if (spent.value > budget.value && on[d.id]) delete on[d.id] })
// keyingi eng foydali himoya: bitta kunga nechta hujum yengillashadi
const next = computed(() => { let b = null; for (const d of DEF) if (!on[d.id] && spent.value + d.n <= budget.value) { const o = { ...H.value, [d.id]: true }; if (d.need && !on[d.need]) continue; const g = (score(o) - sc.value) / d.n; if (g > 0 && (!b || g > b.g)) b = { d, g } } return b && b.d })
// bitta himoya kutilmaganda ishlamay qolsa: eng yomon holat
const weak = computed(() => { let w = null; for (const d of DEF) if (H.value[d.id]) { const o = { ...H.value }; delete o[d.id]; if (d.id === 'kuzatuv') delete o.avto; const v = score(o); if (!w || v < w.v) w = { d, v } } return w })
const scene = ref(null), stage = ref(null)
function make(id) { const a = ATT.find(x => x.id === id), r = a.run({ ...H.value }); cur.value = id; scene.value = { title: a.l, nodes, kinds, intro: `**${a.d}**\nPastdan himoyalarni tanlang, keyin hujumni ishga tushiring va u qayerda to‘xtashini kuzating.`, steps: r.S, end: { ...r.end }, lvl: r.lvl }; key.value++ }
make('agent')
function go(id) { make(id); nextTick(() => { const e = stage.value, r = e.getBoundingClientRect(); if (r.top < 60 || r.top > innerHeight * .45) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(() => fs.value && fs.value.play(), 500) }) }
// himoya o‘zgarsa, tanlangan hujum yangi holatda boshidan tayyorlanadi
let tm; watch(() => Object.keys(H.value).join(), () => { clearTimeout(tm); tm = setTimeout(() => make(cur.value), 450) })
function preset(l) { for (const k in on) delete on[k]; msg.value = ''; if (l === 'all') budget.value = 13; nextTick(() => { for (const d of DEF) if (l === 'all' || (Array.isArray(l) && l.includes(d.id))) on[d.id] = true }) }
watch(sc, v => { if (v >= 10) emit('finish') })
const LV = [['check', 'eshikda to‘xtadi'], ['shield', 'ichkarida ushlandi'], ['x', 'katta zarar']]
</script>
<template>
  <WidgetFrame title="Himoya poligoni" intro="Kichik kompaniyangizni himoya qilish uchun **bir necha ish kuni** bor. Himoyalarni tanlang, keyin yetti hujumni birma-bir ustidan o‘tkazing. Har hujum qayerda to‘xtaganini 3D sahnada ko‘rasiz." note="Raqamlar taxminiy: kichik jamoa va bitta loyiha uchun. Lekin xulosa hamma joyda bir xil: bir necha arzon himoya ko‘p hujumni to‘xtatadi, qolgani uchun qatlam kerak.">
    <template #actions><button type="button" class="btn btn-sm" @click="preset([])">Hech narsa</button><button type="button" class="btn btn-sm" @click="preset('all')">Hammasi</button></template>
    <div ref="stage" class="pol-s"><FlowSim ref="fs" :key="key" :scene="scene" /></div>
    <h4 class="pol-h">Hujumni tanlang <small>{{ sc }} / 14 ball</small></h4>
    <div class="pol-a" aria-label="Hujumlar"><button v-for="(a, i) in ATT" :key="a.id" type="button" :class="['l' + res[i].lvl, { on: cur === a.id }]" @click="go(a.id)"><span class="pol-i"><Icon :name="a.i" :size="20" /></span><span><b>{{ a.l }}</b><small>{{ res[i].t }}</small></span><Icon :name="LV[res[i].lvl][0]" :size="16" :stroke="2.6" /></button></div>
    <p class="wd-say"><b>{{ res.filter(r => r.lvl === 0).length }}</b> ta hujum eshikda to‘xtadi, <b>{{ res.filter(r => r.lvl === 1).length }}</b> tasi ichkarida ushlandi, <b>{{ res.filter(r => r.lvl === 2).length }}</b> tasi katta zarar keltirdi.<template v-if="weak"> Ertaga bitta himoya ishlamay qolsa, ball <b>{{ weak.v }}</b> ga tushadi. Eng nozik joy: <b>{{ weak.d.l }}</b>.{{ sc >= 12 && weak.v < 10 ? ' Shuning uchun eshikdagi himoya yetmaydi: ichkarida ham qatlam qo‘shing.' : '' }}</template></p>
    <h4 class="pol-h">Himoyalar <small>bosib yoqing yoki o‘chiring</small></h4>
    <div class="pol-b"><label><span>Ish vaqti: <b>{{ kun(budget) }} kun</b></span><input v-model.number="budget" type="range" min="1" max="13" step=".5" /></label><div class="pol-m" :class="{ f: spent > budget - .5 }"><i :style="{ width: spent / budget * 100 + '%' }"></i><span>{{ kun(spent) }} kun sarflandi</span></div></div>
    <p v-if="msg" class="pol-w" role="status">{{ msg }}</p>
    <p v-else-if="next" class="wd-hint">Shu vaqtga sig‘adigan eng foydali keyingi ish: <b>{{ next.l }}</b>.</p>
    <div class="pol-d"><button v-for="d in DEF" :key="d.id" type="button" :class="{ on: on[d.id], hint: next && next.id === d.id, dim: d.need && on[d.id] && !on[d.need] }" :aria-pressed="!!on[d.id]" @click="toggle(d)"><Icon :name="d.i" :size="19" /><span><b>{{ d.l }}</b><small>{{ d.need && on[d.id] && !on[d.need] ? 'Kuzatuvsiz ishlamaydi' : d.d }}</small></span><em>{{ kun(d.n) }} kun</em></button></div>
  </WidgetFrame>
</template>
