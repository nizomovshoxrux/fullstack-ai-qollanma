<script setup>
// Loyihangizni baholang: 40 savol, natijada aniq ishlar navbati. Javoblar faqat shu brauzerda saqlanadi
import { ref, reactive, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
import { isNarrow } from '../player.js'
import { AUD } from './audit.js'
const emit = defineEmits(['finish'])
const KEY = 'qo-audit', A = reactive({}), cur = ref(0), copied = ref(false)
try { Object.assign(A, JSON.parse(localStorage.getItem(KEY) || '{}')) } catch { /* saqlangan javob yo‘q */ }
watch(A, () => { try { localStorage.setItem(KEY, JSON.stringify(A)) } catch { /* saqlab bo‘lmadi */ } if (Object.keys(A).length >= 20) emit('finish') })
const P = { ha: 1, qis: .5, yo: 0 }, k = (s, i) => s.id + i
const st = computed(() => AUD.map(s => { const w = s.q.reduce((n, q) => n + q.w, 0), a = s.q.filter((q, i) => A[k(s, i)]).length, g = s.q.reduce((n, q, i) => n + q.w * (P[A[k(s, i)]] ?? 0), 0); return { ...s, a, v: w ? g / w : 0 } }))
const ans = computed(() => Object.keys(A).length), tot = computed(() => { const w = AUD.reduce((n, s) => n + s.q.reduce((m, q) => m + q.w, 0), 0); return Math.round(AUD.reduce((n, s) => n + s.q.reduce((m, q, i) => m + q.w * (P[A[k(s, i)]] ?? 0), 0), 0) / w * 100) })
const todo = computed(() => AUD.flatMap(s => s.q.map((q, i) => ({ ...q, s, a: A[k(s, i)] }))).filter(q => q.a && q.a !== 'ha').sort((x, y) => y.w * (1 - P[y.a]) - x.w * (1 - P[x.a])))
function set(s, i, v) { const id = k(s, i); if (A[id] === v) delete A[id]; else A[id] = v }
function wipe() { for (const x in A) delete A[x] }
const WH = { 3: 'bugun', 2: 'shu hafta', 1: 'shu oy' }
async function copy() { const t = `# Xavfsizlik rejasi (${tot.value} %)\n\n` + todo.value.map((q, i) => `${i + 1}. [${WH[q.w]}] ${q.h} (${q.s.l})`).join('\n'); try { await navigator.clipboard.writeText(t); copied.value = true; setTimeout(() => (copied.value = false), 1800) } catch { /* nusxa olinmadi */ } }
// 3D: har bo‘lim — ustun, balandligi — bajarilgan qismi
const slim = isNarrow(), items = computed(() => { const o = [], n = AUD.length, c = slim ? 4 : n; st.value.forEach((s, i) => { const x = (i % c - (c - 1) / 2) * (slim ? 1.5 : 1.34), z = slim ? (Math.floor(i / c) - .5) * 2.3 : 0, h = .12 + s.v * 2.1, on = i === cur.value
  o.push({ id: 'g' + s.id, p: [x, 0, z], z: [.92, .1, .92], c: on ? 'amber' : 'body', g: on ? .35 : 0, l: s.l.split(' ')[0], lc: on ? 'on' : '', la: 1, lz: .78, ly: .05 }, { id: 'b' + s.id, p: [x, .1, z], z: [.66, h, .66], c: !s.a ? 'gray' : s.v > .75 ? 'green' : s.v > .4 ? 'amber' : 'coral', o: s.a ? 1 : .35, fade: true, k: 2.6, ...(s.a ? { ls: Math.round(s.v * 100) + ' %', la: 1 } : {}) }) }); return o })
</script>
<template>
  <WidgetFrame title="Loyihangizni baholang" intro="Sakkiz bo‘lim, 40 savol. Rostini belgilang: bu imtihon emas, **ishlar ro‘yxati** tuzish usuli. Bilmasangiz, “Yo‘q” deb belgilang: bilinmagan narsa himoyalanmagan hisoblanadi. Oxirida eng muhimidan boshlangan reja chiqadi." note="Javoblar faqat shu brauzerda saqlanadi, hech qayerga yuborilmaydi. Uch oyda bir marta qaytadan to‘ldiring.">
    <template #actions><span class="fsh-sc">{{ tot }} %</span><button v-if="ans" type="button" class="btn btn-sm" aria-label="Javoblarni tozalash" title="Javoblarni tozalash" @click="wipe"><Icon name="reset" :size="14" /></button></template>
    <Blocks3D :items="items" :h="slim ? 290 : 260" :az="-.1" :el=".34" :floor=".4" :pad="{ x: 10, t: 30, b: 14 }" label="Sakkiz bo‘limning holati" />
    <div class="aud-t" role="tablist"><button v-for="(s, i) in st" :key="s.id" type="button" role="tab" :aria-selected="i === cur" :class="{ on: i === cur, f: s.a === s.q.length }" @click="cur = i"><Icon :name="s.i" :size="16" />{{ s.l }}<small>{{ s.a }}/{{ s.q.length }}</small></button></div>
    <ol class="aud-q"><li v-for="(q, i) in AUD[cur].q" :key="cur + '-' + i"><span>{{ q.t }}</span><div><button v-for="(l, v) in { ha: 'Ha', qis: 'Qisman', yo: 'Yo‘q' }" :key="v" type="button" :class="[v, { on: A[k(AUD[cur], i)] === v }]" :aria-pressed="A[k(AUD[cur], i)] === v" @click="set(AUD[cur], i, v)">{{ l }}</button></div></li></ol>
    <div class="cd-p"><button type="button" class="btn btn-pri btn-sm" @click="cur = (cur + 1) % AUD.length">Keyingi bo‘lim <Icon name="chevR" :size="14" /></button><a class="btn btn-sm" :href="'#t7-bob-' + AUD[cur].b">Shu mavzu bobi</a></div>
    <div v-if="todo.length" class="aud-p"><header><b>Sizning rejangiz</b><button type="button" class="btn btn-sm" @click="copy"><Icon :name="copied ? 'check' : 'copy'" :size="14" /> {{ copied ? 'Nusxalandi' : 'Nusxalash' }}</button></header><ol><li v-for="q in todo.slice(0, 8)" :key="q.t"><em :class="'w' + q.w">{{ WH[q.w] }}</em><span>{{ q.h }}<small>{{ q.s.l }}</small></span></li></ol><p v-if="todo.length > 8" class="wd-hint">Yana {{ todo.length - 8 }} ta ish bor: “Nusxalash” hammasini oladi.</p></div>
    <p v-else-if="ans === 40" class="wd-say"><b>40 tadan 40 ta.</b> Endi eng qiyini: shu holatda ushlab turish. Kalendarga uch oydan keyingi sanani yozing.</p>
  </WidgetFrame>
</template>
