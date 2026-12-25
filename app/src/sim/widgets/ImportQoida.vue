<script setup>
// Feature-Sliced Design: qaysi modul qaysisini import qila oladi
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const LAYERS = [['app', ['app']], ['pages', ['board', 'login']], ['widgets', ['task-board', 'header']], ['features', ['task-assign', 'task-filter']], ['entities', ['task', 'user']], ['shared', ['ui', 'api']]]
const WHAT = { app: 'ishga tushirish, router, global stil', pages: 'sahifalar', widgets: 'yirik bloklar', features: 'foydalanuvchi amallari', entities: 'biznes tushunchalar', shared: 'loyihani bilmaydigan kod' }
const key = (l, s) => l + '/' + s, idx = k => LAYERS.findIndex(x => x[0] === k.split('/')[0])
const from = ref('widgets/task-board'), to = ref('entities/task'), deep = ref(false), side = ref('to')
const CASES = [['Doska kartani ko‘rsatadi', 'widgets/task-board', 'entities/task', false], ['Kartada “O‘zimga olish” tugmasi', 'entities/task', 'features/task-assign', false], ['Filtr biriktirishni ishlatmoqchi', 'features/task-filter', 'features/task-assign', false], ['Sahifa ichki faylni oldi', 'pages/board', 'entities/task', true], ['Tugma foydalanuvchini biladi', 'shared/ui', 'entities/user', false]]
function pick(k) { if (side.value === 'from') { from.value = k; side.value = 'to' } else { to.value = k; side.value = 'from' } }
function load(c) { [, from.value, to.value, deep.value] = c; side.value = 'from' }
const v = computed(() => {
  const f = from.value, t = to.value, i = idx(f), j = idx(t)
  if (f === t) return { ok: true, t: 'Ikkala fayl ham bitta papkada, bu yerda cheklov yo‘q: ular bir-birini `./model` kabi qisqa yo‘l bilan oladi.' }
  if (j < i) return { ok: false, t: `**Pastdagi yuqoridagini chaqiryapti.** \`${t}\` ning o‘zi \`${f.split('/')[0]}\` dan foydalanadi. Endi ikkisi bir-biriga bog‘lanib qoldi: \`${f}\` ni boshqa sahifada alohida ishlatib bo‘lmaydi.`, fix: f === 'entities/task' ? 'Kartada bo‘sh joy (`#actions` slot) qoldiring. Tugmani esa yuqoridagi `widgets/task-board` o‘sha joyga qo‘yadi.' : f.startsWith('shared') ? '`shared` da hech qaysi loyihaga bog‘lanmagan narsalar turadi. Unga vazifa yoki foydalanuvchini emas, oddiy qiymatni bering: `name`, `avatarUrl`.' : 'Ikkalasiga kerak qismni pastroq qatlamga ko‘chiring yoki natijani yuqoridan prop, slot yoki hodisa orqali bering.' }
  if (j === i && !['app', 'shared'].includes(f.split('/')[0])) return { ok: false, t: `Bir qatlamdagi **qo‘shnilar** bir-birini ishlatmaydi. Aks holda \`${t.split('/')[1]}\` ni o‘chirsangiz yoki o‘zgartirsangiz, \`${f.split('/')[1]}\` ham sinadi.`, fix: 'Ikkalasini yuqoriroq qatlamda birga ishlating yoki umumiy qismini `entities` yoki `shared` ga chiqaring.' }
  if (deep.value && t.split('/')[0] !== 'shared') return { ok: false, t: 'Yo‘nalish to‘g‘ri, lekin papkaning **ichki fayli** olingan. Ertaga kimdir uni ko‘chirsa yoki nomini o‘zgartirsa, sizning kodingiz sinadi.', fix: `Papkaning \`index.ts\` fayli orqali oling: \`import { TaskCard } from '@/${t}'\`. Unda tashqariga berish mumkin bo‘lgan narsalar yozilgan, qolgani — ichki ish.` }
  return { ok: true, t: `**To‘g‘ri: yuqoridagi pastdagini ishlatyapti.** \`${t}\` ${WHAT[t.split('/')[0]]}. U \`${f}\` borligini bilmaydi, shuning uchun uni boshqa joyda ham ishlatsa bo‘ladi.` }
})
const line = computed(() => `import { … } from '@/${to.value}${deep.value ? '/model/internal' : ''}'`)
const el = ref(null), path = ref('')
const LC = ['violet', 'blue', 'cyan', 'teal', 'amber', 'gray'], at = k => { const i = idx(k), ss = LAYERS[i][1], j = ss.indexOf(k.split('/')[1]); return [(j - (ss.length - 1) / 2) * 3.1 + .9, (5 - i) * .62 + .12, -3.6 + i * 1.45] }
const items = computed(() => { const o = []; LAYERS.forEach(([l, ss], i) => { o.push({ id: 'L' + l, p: [0, 0, -3.6 + i * 1.45], z: [9.6, (5 - i) * .62 + .1, 1.38], c: 'body2', l, ls: null, lx: -4.1, la: 1, lc: '' }); ss.forEach(s => { const k = key(l, s), f = from.value === k, t = to.value === k; o.push({ id: k, p: at(k), z: [2.3, f || t ? .72 : .5, .92], c: f ? 'blue' : t ? (v.value.ok ? 'green' : 'coral') : LC[i], g: f || t ? .28 : 0, o: 1, l: s, lc: f || t ? 'on sm' : 'inv sm', la: .5, pick: true }) }) })
  if (from.value !== to.value) { const a = at(from.value), b = at(to.value), hi = Math.max(a[1], b[1]) + 1.5, m = [(a[0] + b[0]) / 2, hi, (a[2] + b[2]) / 2], c = v.value.ok ? 'green' : 'coral'; const P = [...Array(9)].map((_, i) => { const u = (i + 1) / 10, q = 1 - u; return [0, 1, 2].map(z => q * q * (a[z] + (z === 1 ? .7 : 0)) + 2 * q * u * m[z] + u * u * (b[z] + (z === 1 ? .7 : 0))) }); P.forEach((p, i) => o.push({ id: 'q' + i, s: 'ball', p, z: .07 + i * .012, c, g: .5, sh: false, out: true, k: 5 })) }
  return o })
function draw() {
  if (!el.value) return
  const R = el.value.getBoundingClientRect(), g = k => { const n = el.value.querySelector(`[data-k="${k}"]`); if (!n) return null; const b = n.getBoundingClientRect(); return { x: b.left - R.left + b.width / 2, y: b.top - R.top, h: b.height, w: b.width } }, a = g(from.value), b = g(to.value)
  if (!a || !b || from.value === to.value) { path.value = ''; return }
  if (Math.abs(a.y - b.y) < 4) { const s = b.x > a.x ? 1 : -1; path.value = `M${a.x + s * a.w / 2} ${a.y + a.h / 2}L${b.x - s * (b.w / 2 + 7)} ${b.y + b.h / 2}`; return }
  const dn = b.y > a.y, y1 = dn ? a.y + a.h : a.y, y2 = dn ? b.y - 7 : b.y + b.h + 7, m = (y1 + y2) / 2; path.value = `M${a.x} ${y1}C${a.x} ${m} ${b.x} ${m} ${b.x} ${y2}`
}
let ro
onMounted(() => { draw(); if (el.value && typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(draw); ro.observe(el.value) } })
onBeforeUnmount(() => ro && ro.disconnect())
watch([from, to, deep], () => { nextTick(draw); emit('finish') })
</script>
<template>
  <WidgetFrame title="Kim kimni import qila oladi?" intro="Loyiha papkalari qavat-qavat joylashgan. Qoida bitta: **yuqoridagi pastdagini ishlatadi, aksincha emas**. Avval ishlatuvchini, keyin ishlatiladiganni bosing yoki tayyor misollardan birini oching." note="Bu qoida **Feature-Sliced Design** deyiladi. Uni odam yodda saqlamaydi, ESLint tekshiradi: `eslint-plugin-boundaries` yoki `import/no-restricted-paths`.">
    <div class="cd-p"><button v-for="c in CASES" :key="c[0]" type="button" class="btn btn-sm" :class="{ 'btn-soft': from === c[1] && to === c[2] && deep === c[3] }" @click="load(c)">{{ c[0] }}</button></div>
    <Blocks3D :items="items" :h="440" :az="-.34" :el=".6" :floor=".5" :pad="{ x: 10, t: 34, b: 8 }" label="Loyiha qatlamlari, 3D" @pick="pick"><template #flat><div ref="el" class="wiq" :class="v.ok ? 'fine' : 'bad'">
      <svg aria-hidden="true"><defs><marker id="wiq-a" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="4.6" markerHeight="4.6" orient="auto"><path d="M0 0L8 4L0 8z" /></marker></defs><path v-if="path" :d="path" marker-end="url(#wiq-a)" /></svg>
      <div v-for="[l, ss] in LAYERS" :key="l" class="wiq-r"><span><b>{{ l }}</b><small>{{ WHAT[l] }}</small></span><div><button v-for="s in ss" :key="s" type="button" :data-k="key(l, s)" :class="{ from: from === key(l, s), to: to === key(l, s) }" @click="pick(key(l, s))">{{ s }}</button></div></div>
    </div></template></Blocks3D>
    <div class="wiq-c"><code><i>// src/{{ from }}/…</i>{{ line }}</code><label class="wd-ch"><input v-model="deep" type="checkbox" /> ichki fayldan olish</label></div>
    <div class="wiq-v" :class="v.ok ? 'fine' : 'bad'"><Icon :name="v.ok ? 'check' : 'x'" :size="18" :stroke="3" /><div><p v-html="fmt(v.t)"></p><p v-if="v.fix" class="wd-hint" v-html="fmt('**Yechim:** ' + v.fix)"></p></div></div>
  </WidgetFrame>
</template>
