<script setup>
// Quti modeli: width aslida nima, box-sizing, margin qo‘shilib ketishi
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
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
  if (full.value && bs.value === 'content-box' && over.value > 0) return `\`width: 100%\` + padding = **${total.value}px**: ota elementdan ${over.value}px chiqib ketdi. Telefondagi gorizontal surishning eng ko‘p sababi.`
  return bs.value === 'content-box' ? `Siz \`width: ${full.value ? '100%' : wid.value + 'px'}\` yozdingiz, ekranda esa **${total.value}px**: standart \`content-box\` da \`width\` — faqat ichki matnning kengligi.` : `\`border-box\`: siz yozgan ${wid.value}px — chegaragacha **hammasi**. Padding ichkariga kiradi, matnga ${inner.value}px qoladi.`
})
const a = ref(32), b = ref(20), fix = ref('none')
const gap = computed(() => (fix.value === 'flex' ? a.value + b.value : Math.max(a.value, b.value)))
watch([w, pad, bor, mar, bs, full, a, b, fix, tab], () => emit('finish'))
</script>
<template>
  <WidgetFrame title="Quti modeli: kenglik aslida qancha" intro="Har element — ichma-ich to‘rtta quti: matn, `padding`, `border`, `margin`. Slayderlarni suring va haqiqiy o‘lchamni kuzating." note="Har loyihaning birinchi qatori: `*, *::before, *::after { box-sizing: border-box }`. Tailwind va hamma reset’lar shuni qiladi.">
    <div class="jn-tabs"><button type="button" :class="{ on: tab === 'box' }" @click="tab = 'box'">Kenglik va box-sizing</button><button type="button" :class="{ on: tab === 'mar' }" @click="tab = 'mar'">Margin qo‘shilib ketishi</button></div>
    <template v-if="tab === 'box'">
      <div class="wd-c">
        <label>width: <b>{{ full ? '100%' : w + 'px' }}</b><input v-model.number="w" type="range" min="80" max="300" step="10" :disabled="full" /></label>
        <label>padding: <b>{{ pad }}px</b><input v-model.number="pad" type="range" min="0" max="48" step="2" /></label>
        <label>border: <b>{{ bor }}px</b><input v-model.number="bor" type="range" min="0" max="20" /></label>
        <label>margin: <b>{{ mar }}px</b><input v-model.number="mar" type="range" min="0" max="40" step="2" /></label>
      </div>
      <div class="cd-p"><button v-for="x in ['content-box', 'border-box']" :key="x" type="button" class="btn btn-sm" :class="{ 'btn-soft': bs === x }" :aria-pressed="bs === x" @click="bs = x"><span class="mono">{{ x }}</span></button><label class="wd-ch"><input v-model="full" type="checkbox" /> width: 100%</label></div>
      <div class="qt"><div class="qt-par" :style="{ width: PAR + 'px' }"><span class="qt-l">ota element — {{ PAR }}px</span>
        <div class="qt-m" :style="{ padding: mar + 'px 0' }"><div class="qt-b" :style="{ boxSizing: bs, width: wid + 'px', padding: pad + 'px', borderWidth: bor + 'px' }"><div class="qt-c">matn<small>{{ inner }}px</small></div></div></div>
        <span class="qt-r" :style="{ width: total + 'px' }" :class="{ bad: over > 0 }"><b>{{ total }}px</b></span></div></div>
    </template>
    <template v-else>
      <div class="wd-c"><label>Sarlavha margin-bottom: <b>{{ a }}px</b><input v-model.number="a" type="range" min="0" max="60" step="2" /></label><label>Matn margin-top: <b>{{ b }}px</b><input v-model.number="b" type="range" min="0" max="60" step="2" /></label></div>
      <div class="cd-p"><button type="button" class="btn btn-sm" :class="{ 'btn-soft': fix === 'none' }" @click="fix = 'none'">Oddiy bloklar</button><button type="button" class="btn btn-sm" :class="{ 'btn-soft': fix === 'flex' }" @click="fix = 'flex'"><span class="mono">display: flex</span> ichida</button></div>
      <div class="qt"><div class="qt-par qt-2" :style="{ width: PAR + 'px' }"><div class="qt-x">Sarlavha</div><div class="qt-g" :style="{ height: gap + 'px' }"><b>{{ gap }}px</b></div><div class="qt-x">Matn paragrafi</div></div></div>
    </template>
    <p class="wd-say" v-html="fmt(tab === 'box' ? say : fix === 'flex' ? `Flex va grid ichida marginlar **qo‘shilib ketmaydi**: ${a} + ${b} = ${a + b}px. Zamonaviy usul — margin o‘rniga \`gap\`.` : `Vertikal marginlar qo‘shilmaydi, **kattasi qoladi**: max(${a}, ${b}) = ${gap}px. Shuning uchun matn bloklari orasidagi masofa kutilganidan kichik chiqadi.`)"></p>
  </WidgetFrame>
</template>
