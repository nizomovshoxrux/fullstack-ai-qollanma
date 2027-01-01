<script setup>
// Panel ichidagi jonli ko‘rinish: har qurilma o‘z ishini ko‘rsatadi (sahifa chiziladi, jadvalga qator tushadi, terminalda buyruq yoziladi).
// rx — kelgan xabarlar soni, tx — ketganlari; ular o‘zgarsa, tegishli harakat qaytadan boshlanadi.
import { computed } from 'vue'
import Icon from '../../components/Icon.vue'
import { bodyOf } from './types.js'
const p = defineProps({ icon: String, view: String, label: String, sub: String, rx: Number, tx: Number, self: Number, mark: String, last: String, url: String, ui: Array })
const t = computed(() => p.view || bodyOf(p.icon)), act = computed(() => p.rx + p.tx + p.self), wait = computed(() => p.tx > p.rx)
const url = computed(() => p.url || (/\.|localhost|\//.test(p.sub || '') ? p.sub : /\./.test(p.label || '') ? p.label : 'app.uz'))
const R = [[34, 52, 26], [46, 38, 40], [28, 60, 32], [40, 44, 22]], TK = [22, 34, 14, 28, 40, 18, 26, 36, 16, 30, 24, 38]
</script>
<template>
  <div v-if="ui" class="kb kb-ui"><p v-for="(r, i) in ui" :key="i + r[1]" :class="'u-' + r[0]" :style="{ '--i': i }"><i v-if="r[2] != null">{{ r[1] }}</i><span>{{ r[2] ?? r[1] }}</span></p></div>
  <div v-else class="kb" :class="['kb-' + t, { wait, act }]" aria-hidden="true">
    <template v-if="t === 'web' || t === 'phone'">
      <div class="kb-u"><i></i><i></i><i></i><span>{{ url }}</span></div><em v-if="wait" class="kb-ld"></em>
      <div :key="rx" class="kb-pg" :class="{ hot: rx }"><b></b><b></b><b></b><b></b></div>
      <div v-if="mark === 'bad'" class="kb-al"><Icon name="alert" :size="17" /></div><div v-else-if="mark === 'ok'" class="kb-al ok"><Icon name="check" :size="16" :stroke="3" /></div>
    </template>
    <template v-else-if="t === 'srv'">
      <div class="kb-bay"><span v-for="i in 3" :key="i"><i></i><i></i><u></u></span></div>
      <div :key="act" class="kb-eq" :class="{ hot: act }"><i v-for="i in 18" :key="i" :style="{ '--i': i, '--q': ((i * 47) % 53) / 53 }"></i></div>
    </template>
    <template v-else-if="t === 'db'">
      <div class="kb-tb"><div class="h"><i></i><i></i><i></i></div><div v-for="(r, i) in R" :key="i + ':' + (i === act % 4 ? act : 0)" :class="{ hot: act && i === act % 4, out: tx > 0 && tx >= rx }"><i v-for="w in r" :key="w" :style="{ width: w + '%' }"></i></div></div>
    </template>
    <template v-else-if="t === 'term'">
      <div class="kb-tm"><p><s>$</s> <span class="dim">{{ sub || label }}</span></p><p :key="act"><s>›</s> <span class="ty" :style="{ '--n': Math.max(4, Math.min(26, (last || '').length || 4)) }">{{ last || '…' }}</span><u></u></p></div>
    </template>
    <template v-else-if="t === 'ai'">
      <div :key="act" class="kb-tk" :class="{ hot: act }"><i v-for="(w, i) in TK" :key="i" :style="{ width: w + 'px', '--i': i }"></i></div>
    </template>
    <template v-else-if="t === 'user'">
      <div class="kb-us"><span class="av"><Icon name="user" :size="25" :stroke="1.7" /></span><div :key="act" :class="{ hot: act }"><i></i><i></i><i></i></div></div>
    </template>
    <template v-else-if="t === 'queue'">
      <div class="kb-qu"><i v-for="i in 7" :key="i" :class="{ on: i <= Math.max(0, Math.min(7, rx - tx)) + 1 }"></i><u></u></div>
    </template>
    <template v-else-if="t === 'gate'">
      <div class="kb-gt" :class="'g-' + (mark || 'n')"><span><i v-for="i in 5" :key="i"></i></span><b><Icon :name="mark === 'bad' ? 'x' : mark === 'ok' ? 'check' : icon" :size="19" :stroke="mark ? 3 : 1.9" /></b><span><i v-for="i in 5" :key="i"></i></span><u :key="act"></u></div>
    </template>
    <template v-else-if="t === 'net'">
      <svg class="kb-gl" viewBox="0 0 120 64"><circle cx="60" cy="32" r="27" /><ellipse v-for="i in 4" :key="i" cx="60" cy="32" rx="27" ry="27" :style="{ '--i': i }" class="m" /><path d="M35.500 21h49M33 32h54M35.500 43h49" /><g class="pg"><circle v-for="(c, i) in [[44, 22], [72, 27], [56, 41], [79, 40], [63, 15]]" :key="i" :cx="c[0]" :cy="c[1]" r="1.900" :style="{ '--i': i }" /></g></svg>
    </template>
    <template v-else-if="t === 'proc'">
      <div :key="act" class="kb-pr" :class="{ hot: act }"><template v-for="i in 4" :key="i"><b :style="{ '--i': i }"></b><i v-if="i < 4" :style="{ '--i': i }"></i></template></div>
    </template>
    <template v-else>
      <div :key="act" class="kb-dc" :class="{ hot: act }"><i v-for="(w, i) in [44, 82, 68, 76]" :key="i" :style="{ width: w + '%', '--i': i }"></i></div>
    </template>
  </div>
</template>
