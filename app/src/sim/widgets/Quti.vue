<script setup>
// Quti modeli: width aslida nima, box-sizing, margin qo‘shilib ketishi
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const tab = ref('box')
const w = ref(240), pad = ref(20), bor = ref(4), mar = ref(16), bs = ref('content-box'), full = ref(false)
const PAR = 300
const wid = computed(() => (full.value ? PAR : w.value))
const total = computed(() => (bs.value === 'border-box' ? wid.value : wid.value + 2 * (pad.value + bor.value)))
const inner = computed(() => (bs.value === 'border-box' ? Math.max(0, wid.value - 2 * (pad.value + bor.value)) : wid.value))
const over = computed(() => total.value - PAR)
const say = computed(() => {
  if (full.value && bs.value === 'content-box' && over.value > 0) return `Kenglik 100 % qilib berildi, ustiga padding va chegara qo‘shildi: jami **${total.value}px**. Element otasidan ${over.value}px chiqib ketdi — telefonda sahifa yon tomonga surilib qolishining eng ko‘p sababi shu.`
  return bs.value === 'content-box' ? `Siz \`width: ${full.value ? '100%' : wid.value + 'px'}\` yozdingiz, element esa ekranda **${total.value}px** joy oldi. Sababi: odatda (\`content-box\`) \`width\` faqat matn qismining kengligi, padding va chegara uning ustiga qo‘shiladi.` : `\`border-box\` yoqilgan: siz yozgan ${wid.value}px — chegarasi bilan birga **hamma narsa**. Padding ichkaridan joy oladi, matnga ${inner.value}px qoladi.`
})
const a = ref(32), b = ref(20), fix = ref('none')
const gap = computed(() => (fix.value === 'flex' ? a.value + b.value : Math.max(a.value, b.value)))
watch([w, pad, bor, mar, bs, full, a, b, fix, tab], () => emit('finish'))
// qatlamlar brauzer DevTools’idagi ranglarda, bir-birining ustida
const up = ref(.55), U = 40, items = computed(() => {
  const e = up.value, H = 60
  if (tab.value === 'mar') { const g = gap.value / U, y = .3; return [{ id: 'par', p: [0, 0, 0], z: [8.1, .12, 3.6 + g], c: 'body2' }, { id: 'h', p: [0, .16, -(.7 + g / 2)], z: [7.5, y, 1.4], c: 'blue', l: 'Sarlavha', la: .5, lc: 'inv' }, { id: 'g', p: [0, .16, 0], z: [7.5, .06, Math.max(.02, g)], c: 'amber', o: .75, l: gap.value + 'px', lc: 'on' }, { id: 't', p: [0, .16, .7 + g / 2], z: [7.5, y, 1.4], c: 'teal', l: 'Matn paragrafi', la: .5, lc: 'inv' }] }
  const T = total.value, I = inner.value, hB = H + 2 * (pad.value + bor.value), L = (T - PAR) / 2 / U
  return [{ id: 'par', p: [0, 0, 0], z: [PAR / U, .1, (hB + 2 * mar.value + 40) / U], c: 'body2', l: `ota element — ${PAR}px`, la: 0 },
    { id: 'm', p: [L, .12, 0], z: [T / U, .07, (hB + 2 * mar.value) / U], c: 'coral', o: .42, l: mar.value ? `margin ${mar.value}px` : null, lc: 'sm', la: .5, lx: T / 2 / U, lz: (hB + 2 * mar.value) / 2 / U, sh: false },
    { id: 'b', p: [L, .22 + e * .35, 0], z: [T / U, .16, hB / U], c: over.value > 0 ? 'coral' : 'amber', l: bor.value ? `border ${bor.value}px` : null, lc: 'sm', la: .5, lx: -T / 2 / U, lz: hB / 2 / U },
    { id: 'p', p: [L, .4 + e * .95, 0], z: [Math.max(.05, (I + 2 * pad.value) / U), .16, (H + 2 * pad.value) / U], c: 'green', l: pad.value ? `padding ${pad.value}px` : null, lc: 'sm', la: .5, lx: (I + 2 * pad.value) / 2 / U, lz: (H + 2 * pad.value) / 2 / U },
    { id: 'c', p: [L, .58 + e * 1.55, 0], z: [Math.max(.05, I / U), .2, H / U], c: 'blue', g: .12, l: `matn — ${I}px`, lc: 'on' }]
})
</script>
<template>
  <WidgetFrame title="Quti modeli: element aslida qancha joy oladi" intro="Sahifadagi har element — ichma-ich to‘rtta quti. Ichkaridan tashqariga: **matn**, `padding` (matn bilan chegara orasidagi bo‘sh joy), `border` (chegara chizig‘i), `margin` (qo‘shni elementgacha masofa).
**Nima qilasiz:** surgichlarni suring va siz yozgan `width` bilan haqiqiy kenglik qanday farq qilishini ko‘ring." note="**Har loyihaning boshiga yoziladi:** `*, *::before, *::after { box-sizing: border-box }`. Shunda yozgan kengligingiz haqiqiy kenglikka teng bo‘ladi. Tailwind buni o‘zi qo‘shadi.">
    <div class="jn-tabs"><button type="button" :class="{ on: tab === 'box' }" @click="tab = 'box'">Kenglik va box-sizing</button><button type="button" :class="{ on: tab === 'mar' }" @click="tab = 'mar'">Margin qo‘shilib ketishi</button></div>
    <template v-if="tab === 'box'">
      <div class="wd-c">
        <label>width: <b>{{ full ? '100%' : w + 'px' }}</b><input v-model.number="w" type="range" min="80" max="300" step="10" :disabled="full" /></label>
        <label>padding: <b>{{ pad }}px</b><input v-model.number="pad" type="range" min="0" max="48" step="2" /></label>
        <label>border: <b>{{ bor }}px</b><input v-model.number="bor" type="range" min="0" max="20" /></label>
        <label>margin: <b>{{ mar }}px</b><input v-model.number="mar" type="range" min="0" max="40" step="2" /></label>
      </div>
      <div class="cd-p"><button v-for="x in ['content-box', 'border-box']" :key="x" type="button" class="btn btn-sm" :class="{ 'btn-soft': bs === x }" :aria-pressed="bs === x" @click="bs = x"><span class="mono">{{ x }}</span></button><label class="wd-ch"><input v-model="full" type="checkbox" /> width: 100%</label></div>
      <Blocks3D :items="items" :h="360" :az="-.42" :el=".6" :floor="false" :pad="{ x: 26, t: 30, b: 30 }" label="Quti qatlamlari"><template #flat><div class="qt"><div class="qt-par" :style="{ width: PAR + 'px' }"><span class="qt-l">ota element — {{ PAR }}px</span>
        <div class="qt-m" :style="{ padding: mar + 'px 0' }"><div class="qt-b" :style="{ boxSizing: bs, width: wid + 'px', padding: pad + 'px', borderWidth: bor + 'px' }"><div class="qt-c">matn<small>{{ inner }}px</small></div></div></div>
        <span class="qt-r" :style="{ width: total + 'px' }" :class="{ bad: over > 0 }"><b>{{ total }}px</b></span></div></div></template></Blocks3D>
      <div class="wd-c"><label>Qatlamlarni yoyish<input v-model.number="up" type="range" min="0" max="1.4" step=".01" /></label><p class="qt-t" :class="{ bad: over > 0 }">Ekrandagi kenglik: <b>{{ total }}px</b></p></div>
    </template>
    <template v-else>
      <div class="wd-c"><label>Sarlavha margin-bottom: <b>{{ a }}px</b><input v-model.number="a" type="range" min="0" max="60" step="2" /></label><label>Matn margin-top: <b>{{ b }}px</b><input v-model.number="b" type="range" min="0" max="60" step="2" /></label></div>
      <div class="cd-p"><button type="button" class="btn btn-sm" :class="{ 'btn-soft': fix === 'none' }" @click="fix = 'none'">Oddiy bloklar</button><button type="button" class="btn btn-sm" :class="{ 'btn-soft': fix === 'flex' }" @click="fix = 'flex'"><span class="mono">display: flex</span> ichida</button></div>
      <Blocks3D :items="items" :h="300" :az="-.4" :el=".7" :floor="false" :pad="{ x: 20, t: 20, b: 20 }" label="Ikki blok orasidagi masofa"><template #flat><div class="qt"><div class="qt-par qt-2" :style="{ width: PAR + 'px' }"><div class="qt-x">Sarlavha</div><div class="qt-g" :style="{ height: gap + 'px' }"><b>{{ gap }}px</b></div><div class="qt-x">Matn paragrafi</div></div></div></template></Blocks3D>
    </template>
    <p class="wd-say" v-html="fmt(tab === 'box' ? say : fix === 'flex' ? `Flex va grid ichida marginlar **qo‘shilib ketmaydi**: ${a} + ${b} = ${a + b}px. Zamonaviy usul — margin o‘rniga \`gap\`.` : `Vertikal marginlar qo‘shilmaydi, **kattasi qoladi**: max(${a}, ${b}) = ${gap}px. Shuning uchun matn bloklari orasidagi masofa kutilganidan kichik chiqadi.`)"></p>
  </WidgetFrame>
</template>
