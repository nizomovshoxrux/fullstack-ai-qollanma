<script setup>
// Kaskad: to‘rt bosqichli saralash — muhimlik, qatlam, aniqlik (specificity), tartib
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Icon from '../../components/Icon.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt, isNarrow } from '../player.js'
const emit = defineEmits(['finish'])
const C = { gray: ['kulrang', '#64748b'], blue: ['ko‘k', '#2563eb'], green: ['yashil', '#15803d'], orange: ['to‘q sariq', '#c2410c'], pink: ['pushti', '#be185d'] }
const START = () => [
  { id: 1, s: 'button', c: 'gray', on: true, imp: false, l: '' },
  { id: 2, s: '.btn', c: 'blue', on: true, imp: false, l: '' },
  { id: 3, s: '.btn.primary', c: 'green', on: true, imp: false, l: '' },
  { id: 4, s: '#buy', c: 'orange', on: false, imp: false, l: '' },
  { id: 5, s: '', c: 'pink', on: false, imp: false, l: '', inline: true },
]
const rules = ref(START())
const LAY = [['', 'qatlamsiz'], ['base', 'base'], ['ui', 'ui']] // @layer base, ui;
// selektor aniqligi: (id, class, teg)
function spec(sel) {
  let s = sel.trim(), r = [0, 0, 0]; const add = x => { r = r.map((v, i) => v + x[i]) }, best = l => l.map(spec).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).pop() || [0, 0, 0]
  const split = t => { const o = []; let d = 0, c = ''; for (const ch of t) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { o.push(c); c = '' } else c += ch } o.push(c); return o }
  for (let g = 0; g < 20; g++) { // funksional psevdoklasslar
    const m = /:(is|not|has|where|nth-child|nth-last-child)\(/.exec(s); if (!m) break
    let i = m.index + m[0].length, d = 1; while (i < s.length && d) { if (s[i] === '(') d++; if (s[i] === ')') d--; i++ }
    const inner = s.slice(m.index + m[0].length, i - 1); if (m[1].startsWith('nth')) add([0, 1, 0]); else if (m[1] !== 'where') add(best(split(inner)))
    s = s.slice(0, m.index) + s.slice(i)
  }
  s = s.replace(/::[\w-]+(\([^)]*\))?/g, () => (add([0, 0, 1]), '')).replace(/#[\w-]+/g, () => (add([1, 0, 0]), '')).replace(/\.[\w-]+|\[[^\]]*\]|:[\w-]+(\([^)]*\))?/g, () => (add([0, 1, 0]), ''))
  s.replace(/[a-zA-Z][\w-]*/g, () => (add([0, 0, 1]), '')); return r
}
const LI = { '': 2, base: 0, ui: 1 }
const live = computed(() => rules.value.map((r, i) => ({ ...r, i, sp: r.inline ? null : spec(r.s) })).filter(r => r.on))
const steps = computed(() => {
  let l = live.value; const out = []
  if (!l.length) return out
  const cut = (name, keep, why) => { const n = l.filter(keep); if (n.length < l.length) out.push({ name, why, left: n.map(x => x.id), out: l.filter(x => !n.includes(x)).map(x => x.id) }); l = n }
  if (l.some(x => x.imp)) cut('1. Muhimlik', x => x.imp, '`!important` li qoidalar qoldi')
  if (l.some(x => x.inline)) cut('2. style atributi', x => x.inline, 'elementning `style` atributiga yozilgan uslub har qanday selektordan kuchli')
  const imp = l[0].imp, rank = x => (imp ? -1 : 1) * LI[x.l], top = Math.max(...l.map(rank))
  cut('2. Qatlam', x => rank(x) === top, imp ? 'ikkalasida ham `!important` bor: bunda tartib **teskari** — birinchi e’lon qilingan qatlam yutadi' : top === 2 ? 'qatlamga (`@layer`) solinmagan qoida qatlamdagisidan kuchli' : 'ikkalasi ham qatlamda: keyin e’lon qilingan qatlam yutadi')
  if (l[0].sp) { const m = l.map(x => x.sp).sort((a, b) => b[0] - a[0] || b[1] - a[1] || b[2] - a[2])[0]; cut('3. Aniqlik', x => x.sp.join() === m.join(), `eng aniq selektor: (${m.join(', ')})`) }
  const lastI = Math.max(...l.map(x => x.i)); cut('4. Tartib', x => x.i === lastI, 'selektorlar kuchi teng: kodda pastroqda yozilgani yutadi')
  return out
})
const win = computed(() => { const s = steps.value, id = s.length ? s[s.length - 1].left[0] : live.value[0]?.id; return rules.value.find(r => r.id === id) || null })
const move = (i, d) => { const j = i + d; if (j < 0 || j > 3) return; const a = rules.value.slice(); [a[i], a[j]] = [a[j], a[i]]; rules.value = a }
const my = ref('nav ul li a:hover'), mySp = computed(() => spec(my.value))
watch(rules, () => emit('finish'), { deep: true })
const lost = id => steps.value.find(s => s.out.includes(id))
// 3D: to‘rtta darvoza. Yutqazgan qoida o‘z darvozasi oldida qoladi, g‘olib supachaga chiqadi
const slim = isNarrow(), GATE = ['Muhimlik', 'Qatlam', 'Aniqlik', 'Tartib'], at = (a, b) => (slim ? [b * 1.22, a * .92] : [a, b]) // a — yo‘l bo‘ylab, b — yo‘lakcha
const items = computed(() => { const o = [], P = (a, b, y = 0) => { const [x, z] = at(a, b); return [x, y, z] }, S = (along, h, across) => (slim ? [across * 1.22, h, along] : [along, h, across])
  GATE.forEach((g, i) => { const a = -2.6 + i * 2.05, s = steps.value.filter(x => +x.name[0] === i + 1), n = s.reduce((t, x) => t + x.out.length, 0), c = n ? 'blue' : 'gray', q = n ? 1 : .45; for (const k of [-1, 1]) o.push({ id: 'g' + i + k, p: P(a, 2.45 * k), z: [.16, 1.5, .16], c, o: q, fade: true }); o.push({ id: 'g' + i, p: P(a, 0, 1.5), z: S(.16, .16, 5.06), c, o: q, fade: true, g: n ? .25 : 0, l: g, ls: n ? `−${n}` : null, lc: n ? 'on row' : 'row' }) })
  o.push({ id: 'pod', s: 'cyl', p: P(5.5, 0), z: [1.7, .3, 1.7], c: win.value ? C[win.value.c][1] : 'gray', o: .45, fade: true })
  rules.value.forEach((r, i) => { const L = r.on && lost(r.id), w = win.value && win.value.id === r.id, a = !r.on ? -4.9 : w ? 5.5 : L ? -2.6 + (+L.name[0] - 1) * 2.05 - .78 : -4.9, b = w ? 0 : (i - 2) * .98; o.push({ id: 'r' + r.id, p: P(a, b, w ? .3 : 0), z: [.86, w ? .72 : .5, .7], c: C[r.c][1], o: !r.on ? .16 : w ? 1 : .6, fade: true, g: w ? .25 : 0, k: 1.5, l: r.on ? (r.inline ? 'style="…"' : r.s) : null, lc: w ? 'ok mono' : 'mono sm' }) })
  return o })
</script>
<template>
  <WidgetFrame title="Kaskad: bir nechta qoidadan qaysi biri ishlaydi" intro="Bitta tugmaga beshta qoida har xil rang bermoqchi. Brauzer ulardan bittasini tanlashi kerak — bu tanlash tartibi **kaskad** deyiladi.
**Nima qilasiz:** qoidalarni yoqing va o‘chiring, joyini almashtiring, `!important` yoki qatlam qo‘shing. Pastda qaysi qoida va nima uchun yutgani yoziladi." note="**Kundalik ishda:** rang berish uchun `#id` va `!important` ni ishlatmang — keyin ularni o‘zgartirish qiyin bo‘ladi. Qoidani kuchliroq yoki kuchsizroq qilish kerak bo‘lsa, `@layer` va `:where()` dan foydalaning.">
    <template #actions><button type="button" class="btn btn-sm" @click="rules = START()">Boshidan</button></template>
    <div class="ks">
      <ul class="ks-r">
        <li v-for="(r, i) in rules" :key="r.id" :class="{ off: !r.on, win: win && win.id === r.id, lost: r.on && win && win.id !== r.id }">
          <label class="wd-ch"><input v-model="r.on" type="checkbox" :aria-label="'Qoida ' + (r.s || 'style')" /></label>
          <code class="ks-s">{{ r.inline ? '&lt;button style=&quot;…&quot;&gt;' : r.s }}<small v-if="!r.inline">({{ spec(r.s).join(', ') }})</small></code>
          <span class="ks-c"><i :style="{ background: C[r.c][1] }"></i>{{ C[r.c][0] }}</span>
          <span class="ks-o">
            <button type="button" class="ks-b" :class="{ on: r.imp }" :disabled="!r.on" @click="r.imp = !r.imp">!important</button>
            <select v-if="!r.inline" v-model="r.l" :disabled="!r.on" aria-label="Qatlam"><option v-for="l in LAY" :key="l[0]" :value="l[0]">{{ l[0] ? '@layer ' + l[0] : l[1] }}</option></select>
            <template v-if="!r.inline"><button type="button" class="ks-m" :disabled="i === 0" aria-label="Yuqoriga" @click="move(i, -1)">↑</button><button type="button" class="ks-m" :disabled="i === 3" aria-label="Pastga" @click="move(i, 1)">↓</button></template>
          </span>
          <em v-if="r.on && lost(r.id)">{{ lost(r.id).name.slice(3) }}da chiqib ketdi</em><em v-else-if="win && win.id === r.id" class="w"><Icon name="check" :size="13" /> yutdi</em>
        </li>
      </ul>
      <div class="ks-v"><span class="ks-btn" :style="{ background: win ? C[win.c][1] : 'transparent', color: win ? '#fff' : 'var(--ink)' }">Sotib olish</span><code>&lt;button id="buy"<br />&nbsp;class="btn primary"&gt;</code></div>
    </div>
    <Blocks3D :items="items" :h="slim ? 470 : 380" :az="slim ? -.1 : -.32" :el="slim ? .74 : .56" :tor="false" :floor=".6" :pad="{ x: 24, t: 30, b: 14 }" label="Qoidalar to‘rtta darvozadan o‘tadi: muhimlik, qatlam, aniqlik, tartib" />
    <ol class="ks-st"><li v-for="s in steps" :key="s.name"><b>{{ s.name }}</b> <span v-html="fmt(s.why)"></span> <i>−{{ s.out.length }}</i></li><li v-if="!steps.length"><span>{{ live.length ? 'Faqat bitta qoida yoqilgan, shuning uchun u ishlaydi.' : 'Birorta ham qoida yoqilmagan: tugma brauzerning o‘z ko‘rinishida.' }}</span></li></ol>
    <div class="cd-in ks-my"><label style="flex: 1 1 260px">O‘z selektoringizni sinang<input v-model="my" type="text" spellcheck="false" /></label>
      <span class="ks-sp"><b>{{ mySp[0] }}</b><small>#id</small></span><span class="ks-sp"><b>{{ mySp[1] }}</b><small>.class, [atr], :holat</small></span><span class="ks-sp"><b>{{ mySp[2] }}</b><small>teg, ::element</small></span></div>
  </WidgetFrame>
</template>
