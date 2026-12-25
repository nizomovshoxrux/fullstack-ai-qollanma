<script setup>
import { ref, computed } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const PROMPTS = [
  { q: 'Toshkent — O‘zbekistonning', o: [[' poytaxti', 9.4], [' eng', 6.6], [' markazi', 6.1], [' yuragi', 5.2], [' katta', 4.8], [' go‘zal', 4.0], [' sport', 2.6], [' banan', -2]] },
  { q: 'Kodda xato topildi, uni', o: [[' tuzatish', 8.1], [' tuzatdim', 7.5], [' tuzatamiz', 7.1], [' qayta', 5.9], [' ko‘rib', 5.6], [' e’tiborsiz', 3.2], [' nishonlash', 1.1], [' qovurish', -3]] },
  { q: '2 + 2 =', o: [[' 4', 13.2], [' 5', 4.6], [' 22', 4.4], [' to‘rt', 4.2], [' 3', 3.1], [' ?', 2.4], [' javob', 1.8], [' qalam', -4]] },
]
const pi = ref(0), T = ref(1), topP = ref(1)
const text = ref(''), picks = ref({}), nP = ref(0), last = ref(null)
const cur = computed(() => PROMPTS[pi.value])
const probs = computed(() => {
  const t = Math.max(.05, T.value)
  const e = cur.value.o.map(([w, l]) => [w, Math.exp((l - 9) / t)])
  const s = e.reduce((a, [, v]) => a + v, 0)
  const p = e.map(([w, v]) => ({ w, p: v / s })).sort((a, b) => b.p - a.p)
  let acc = 0
  for (const x of p) { x.in = acc < topP.value - 1e-9; acc += x.p }
  const kept = p.filter(x => x.in).reduce((a, x) => a + x.p, 0)
  for (const x of p) x.q = x.in ? x.p / kept : 0
  return p
})
const items = computed(() => probs.value.flatMap((q, i) => { const x3 = (i - 3.5) * 1.35, on = last.value === q.w, o = [{ id: 'b' + pi.value + q.w, p: [x3, 0, 0], z: [.95, .1 + q.q * 4, .95], c: !q.in ? 'gray' : on ? 'green' : 'violet', o: q.in ? 1 : .4, g: on ? .4 : 0, l: q.w.trim(), ls: (q.q * 100).toFixed(q.q < .1 ? 1 : 0) + ' %' + (nP.value ? ` · ${picks.value[q.w] || 0} marta` : ''), lc: on ? 'ok' : '', k: 2.6 }]; if (nP.value) o.push({ id: 'p' + pi.value + q.w, p: [x3 + .1, 0, 1.05], z: [.6, .06 + (picks.value[q.w] || 0) / 100 * 4, .5], c: 'amber', k: 2.2 }); return o }))
function draw() { let r = Math.random(); for (const x of probs.value) { r -= x.q; if (r <= 0) return x.w } return probs.value[0].w }
function pick() { const w = draw(); text.value = w; last.value = w; emit('finish') }
function pick100() { const o = {}; for (let i = 0; i < 100; i++) { const w = draw(); o[w] = (o[w] || 0) + 1 } picks.value = o; nP.value = 100; emit('finish') }
function setP(i) { pi.value = i; text.value = ''; picks.value = {}; nP.value = 0; last.value = null }
</script>
<template>
  <WidgetFrame title="Model keyingi so‘zni qanday tanlaydi" intro="Model javobni birdaniga emas, **bo‘lak-bo‘lak** yozadi (bitta bo‘lak — **token**). Har safar “keyin nima keladi?” deb hamma variantga ehtimol beradi va bittasini tanlaydi. Ustun balandligi — shu ehtimol. Tasodifiylikni o‘zgartirib, 100 marta tanlab ko‘ring." note="Bir xil savolga har safar biroz boshqa javob kelishining sababi shu. Shuning uchun testda aniq matnni emas, **ma’nosini** tekshirasiz. Claude API’da bu ikki sozlama (`temperature`, `top_p`) endi yo‘q: yangi modellar tanlovni o‘zi boshqaradi.">
    <div class="jn-tabs"><button v-for="(p, i) in PROMPTS" :key="i" type="button" :class="{ on: i === pi }" @click="setP(i)">{{ p.q }}…</button></div>
    <p class="tk-q">{{ cur.q }}<span :key="last + text" class="tk-new">{{ text || ' ▁' }}</span></p>
    <div class="wd-c">
      <label>Tasodifiylik (harorat) <b>{{ T.toFixed(1) }}</b><input v-model.number="T" type="range" min="0" max="2" step=".1" /></label>
      <label>Eng ehtimollilarning qancha qismi qoladi (top-p) <b>{{ topP.toFixed(2) }}</b><input v-model.number="topP" type="range" min=".3" max="1" step=".05" /></label>
      <button type="button" class="btn btn-pri btn-sm" @click="pick"><Icon name="play" :size="14" /> Tanlash</button>
      <button type="button" class="btn btn-soft btn-sm" @click="pick100">×100</button>
    </div>
    <Blocks3D :items="items" :h="360" :az="-.28" :el=".36" :floor=".8" :pad="{ x: 14, t: 50, b: 8 }" label="Keyingi so‘z ehtimollari, 3D"><template #flat><ul class="tk">
      <li v-for="x in probs" :key="x.w" :class="{ out: !x.in, on: last === x.w }">
        <span class="tk-w">{{ x.w.trim() }}</span>
        <span class="tk-b"><i :style="{ width: (x.q * 100) + '%' }"></i><u v-if="nP" :style="{ width: (picks[x.w] || 0) + '%' }"></u></span>
        <span class="tk-p">{{ (x.q * 100).toFixed(x.q < .1 ? 1 : 0) }}%<em v-if="nP"> · {{ picks[x.w] || 0 }}</em></span>
      </li>
    </ul></template></Blocks3D>
    <p class="wd-say" v-html="fmt(T < .3 ? '**0 ga yaqin:** deyarli har doim eng ehtimolli so‘z tanlanadi. Javob bir xil, lekin zerikarli.' : T > 1.4 ? '**Yuqori:** g‘alati so‘zlar ham chiqa boshlaydi, hatto “banan” ham. She’r uchun qiziq, kod uchun xavfli.' : 'Eng ehtimolli so‘z ko‘proq chiqadi, lekin har doim emas. Tanlangan so‘z **keyingisiga ham ta’sir qiladi**, shuning uchun ikki javob oxirida butunlay boshqacha bo‘lishi mumkin.')"></p>
  </WidgetFrame>
</template>
