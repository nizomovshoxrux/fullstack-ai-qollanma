<script setup>
// Shrift va oraliq shkalasi: asos × nisbat^n, suyuq (clamp) o‘lcham va 4 pikselli oraliqlar
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const base = ref(16), ratio = ref(1.25), w = ref(1280), fluid = ref(false), N = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'], RS = [[1.125, 'kichik'], [1.2, 'o‘rtacha'], [1.25, 'odatiy'], [1.333, 'katta']], SP = [4, 8, 12, 16, 24, 32, 48, 64]
const at = (r, i) => base.value * r ** (i - 2), MIN = 1.15, W0 = 360, W1 = 1280
// suyuq rejim: 360 px da nisbat kichik, 1280 px da tanlangani; oralig‘i vw bilan
const size = i => { const mx = at(ratio.value, i); if (!fluid.value || i < 3) return mx; const mn = Math.min(mx, at(Math.min(MIN, ratio.value), i)); return Math.max(mn, Math.min(mx, mn + (mx - mn) * (w.value - W0) / (W1 - W0))) }
const S = computed(() => N.map((n, i) => ({ n, px: size(i) }))), f = v => String(Math.round(v * 10) / 10).replace('.', ',')
const items = computed(() => { const o = S.value.map((s, i) => ({ id: 't' + i, p: [(i - 3) * 1.24, 0, -.5], z: [1.04, s.px / 16 * .62, 1.2], c: i === 2 ? 'blue' : i < 2 ? 'cyan' : 'violet', l: s.n, ls: f(s.px) + ' px', lc: i === 2 ? 'on' : i % 2 ? 'nx' : '', la: 1, k: 4 }))
  let x = -4.3; SP.forEach(v => { const z = v / 64 * 1.05; x += z / 2; o.push({ id: 's' + v, p: [x, 0, 1.75], z: [z, z, z], c: 'teal', l: String(v), lc: [4, 16, 32, 64].includes(v) ? 'sm' : 'sm nh', la: 0, k: 4 }); x += z / 2 + .52 }); return o })
// eng uzun so‘z sarlavhada: “Autentifikatsiya” ≈ 8,3 em
const word = computed(() => S.value[6].px * 8.3), room = computed(() => w.value - 32), rem = v => String(Math.round(v / 16 * 1000) / 1000)
const css = computed(() => N.map((n, i) => { const mx = at(ratio.value, i); if (!fluid.value || i < 3) return [`--text-${n}`, rem(mx) + 'rem']; const mn = Math.min(mx, at(Math.min(MIN, ratio.value), i)), k = (mx - mn) / (W1 - W0); return [`--text-${n}`, `clamp(${rem(mn)}rem, ${rem(mn - k * W0)}rem + ${String(Math.round(k * 10000) / 100)}vw, ${rem(mx)}rem)`] }).slice(2))
const say = computed(() => (word.value > room.value ? `Ekran kengligi ${w.value} px, \`3xl\` sarlavha esa **${f(S.value[6].px)} px**: “Autentifikatsiya” so‘zining o‘zi ${Math.round(word.value)} px joy oladi va sig‘maydi. O‘zbekcha so‘zlar uzun, inglizcha maketda bu sezilmaydi. “Suyuq o‘lcham”ni yoqing.` : fluid.value ? `Endi sarlavha ekranga qarab o‘zgaradi: telefonda kichrayadi, kompyuterda to‘liq bo‘ladi. Oddiy matn (\`md\` va kichigi) o‘zgarmaydi, aks holda o‘qish qiyinlashadi.` : ratio.value >= 1.3 ? 'Katta nisbat: sarlavhalar kuchli ajraladi. Landing uchun yaxshi, zich jadval va panellar uchun ortiqcha.' : ratio.value <= 1.13 ? 'Nisbat kichik: o‘lchamlar bir-biriga yaqin. Ma’lumot ko‘p ekranga yaraydi, lekin sarlavhani qalinlik va rang bilan ham ajrating.' : 'Har o‘lcham oldingisidan bir xil **marta** katta. Shuning uchun ular tartibli ko‘rinadi va “17 px” kabi tasodifiy sonlar qolmaydi.'))
watch([base, ratio, w, fluid], () => emit('finish'))
</script>
<template>
  <WidgetFrame title="Shkala: shrift va oraliq" intro="**Shkala** — oldindan kelishilgan o‘lchamlar ro‘yxati. Orqada matn o‘lchamlari, oldinda oraliqlar (4 ga karrali). Nisbatni o‘zgartiring, keyin ekranni telefon kengligigacha toraytiring." note="Shkala tanlovni **kamaytiradi**: 7 ta matn o‘lchami va 8 ta oraliq bo‘lsa, har sahifada “necha piksel bo‘lsin” deb bahslashilmaydi.">
    <div class="cd-p"><button v-for="r in RS" :key="r[0]" type="button" class="btn btn-sm" :class="{ 'btn-soft': ratio === r[0] }" @click="ratio = r[0]">× {{ String(r[0]).replace('.', ',') }} {{ r[1] }}</button></div>
    <div class="wd-c"><label>Asos: <b>{{ base }} px</b><input v-model.number="base" type="range" min="14" max="20" /></label><label>Ekran kengligi: <b>{{ w }} px</b><input v-model.number="w" type="range" min="320" max="1440" step="10" /></label></div>
    <label class="wd-ch"><input v-model="fluid" type="checkbox" /> Suyuq o‘lcham: <code>clamp()</code></label>
    <Blocks3D :items="items" :h="360" :az="-.3" :el=".42" :floor=".5" :pad="{ x: 18, t: 40, b: 28 }" label="Shrift va oraliq shkalasi" />
    <div class="ds-2">
      <div class="ds-ty" :class="{ bad: word > room }"><div :style="{ width: Math.min(100, w / 14.4) + '%' }"><b :style="{ fontSize: S[6].px + 'px' }">Autentifikatsiya</b><strong :style="{ fontSize: S[4].px + 'px' }">Bugungi vazifalar</strong><p :style="{ fontSize: S[2].px + 'px' }">Kod emailingizga yuborildi. U o‘n daqiqa amal qiladi.</p><small :style="{ fontSize: S[1].px + 'px' }">Kelmadimi? Spam papkasini tekshiring.</small></div></div>
      <div class="ds-code"><p v-for="c in css" :key="c[0]"><code><b>{{ c[0] }}</b>: {{ c[1] }};</code></p></div>
    </div>
    <p class="wd-say" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
