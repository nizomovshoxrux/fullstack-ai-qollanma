<script setup>
// Komponent matritsasi: variant × o‘lcham × holat × mavzu — nechta ko‘rinish bor va qaysilarini suratga olish kerak
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const v = ref(3), s = ref(3), h = ref(5), dark = ref(true), flags = ref(0), mode = ref('all'), VC = ['blue', 'gray', 'coral', 'green', 'violet'], VN = ['primary', 'ghost', 'danger', 'success', 'link'], HN = ['oddiy', 'hover', 'fokus', 'o‘chiq', 'yuklanmoqda', 'bosilgan'], SN = ['md', 'sm', 'lg']
const total = computed(() => v.value * s.value * h.value * (dark.value ? 2 : 1) * 2 ** flags.value)
// oqilona to‘plam: har o‘q alohida — variantlar (ikkala mavzuda), o‘lchamlar va holatlar bittadan
const smart = (a, b, c, d) => (b === 0 && c === 0) || (a === 0 && c === 0 && d === 0) || (a === 0 && b === 0 && d === 0)
const cells = computed(() => { const o = []; for (let d = 0; d < (dark.value ? 2 : 1); d++) for (let a = 0; a < v.value; a++) for (let b = 0; b < s.value; b++) for (let c = 0; c < h.value; c++) o.push({ a, b, c, d, on: mode.value === 'all' || smart(a, b, c, d) }); return o })
const picked = computed(() => cells.value.filter(x => x.on).length + (mode.value === 'all' ? total.value - cells.value.length : flags.value)), hov = ref(null)
const items = computed(() => {
  const W = v.value * s.value + (v.value - 1) * .7, o = cells.value.map(q => { const id = `${q.a}-${q.b}-${q.c}-${q.d}`, on = q.on; return { id, p: [(q.a * (s.value + .7) + q.b - W / 2 + .5) * .56, q.c * .5, q.d ? -1.5 : 1.1], z: on ? .4 : .2, c: q.d ? 'night' : VC[q.a], o: on ? 1 : .35, g: hov.value === id ? .4 : 0, pick: true, k: 5, sh: on } })
  cells.value.forEach(q => { if (q.d && q.on) o.push({ id: `k${q.a}-${q.b}-${q.c}`, p: [(q.a * (s.value + .7) + q.b - W / 2 + .5) * .56, q.c * .5 + .13, -1.27], z: [.26, .14, .04], c: VC[q.a], g: .3, sh: false, k: 5 }) })
  for (let a = 0; a < v.value; a++) o.push({ id: 'n' + a, p: [(a * (s.value + .7) + (s.value - 1) / 2 - W / 2 + .5) * .56, 0, 1.75], z: .01, c: 'body', o: 0, l: VN[a], lc: 'sm mono', la: 0, sh: false })
  for (let i = 1; i < 2 ** flags.value; i++) o.push({ id: 'f' + i, p: [W * .28 + 1.05 + (i - 1) * .62, 0, -.2], z: [.42, h.value * .5, 3], c: 'amber', o: .5, k: 4, ...(i === 1 ? { l: `yana ${2 ** flags.value - 1} nusxa`, lc: 'bad', la: 1 } : {}) })
  return o
})
const pick = id => { hov.value = hov.value === id ? null : id }, what = computed(() => { const m = hov.value && hov.value.match(/^(\d)-(\d)-(\d)-(\d)$/); return m ? `${VN[m[1]]} · ${SN[m[2]]} · ${HN[m[3]]} · ${m[4] === '1' ? 'qorong‘i' : 'yorug‘'}` : 'kubni bosing' })
const say = computed(() => (flags.value >= 2 ? `${flags.value} ta “ha/yo‘q” sozlamasi ko‘rinishlar sonini **${2 ** flags.value} baravar** oshirdi. \`rounded\`, \`outlined\`, \`dense\` bir-biridan mustaqil ko‘rinadi, lekin har biri qolganlari bilan birikma hosil qiladi. Ular o‘rniga bitta \`variant\` yozing.` : mode.value === 'smart' ? `${total.value} tadan **${picked.value}** tasini tekshirish yetadi: “bosilgan” holati hamma variantda bir xil ishlasa, uni bittasida ko‘rish kifoya.` : total.value > 120 ? `${total.value} ta ko‘rinish. Bitta burchak o‘lchami o‘zgarsa, kimdir hammasini ko‘rib chiqishi kerak. Amalda hech kim ko‘rmaydi va “hammasini tasdiqlash”ni bosadi.` : `${total.value} ta ko‘rinish. Hali boshqarsa bo‘ladi. Endi bitta holat yoki “ha/yo‘q” sozlamasini qo‘shib ko‘ring.`))
watch([v, s, h, dark, flags, mode], () => { hov.value = null; emit('finish') })
</script>
<template>
  <WidgetFrame title="Bitta tugmaning nechta ko‘rinishi bor" intro="Oddiy tugmaning ham rangi, o‘lchami, holati va mavzusi bor. Har kub — shularning bitta birikmasi, ya’ni alohida ko‘rinish. Yangi sozlama qo‘shing va kublar qanday ko‘payishini kuzating." note="Ma’nosiz birikmalarni TypeScript bilan taqiqlang, masalan, `danger` va `link` birga. Yo‘q narsani tekshirish ham, hujjatlash ham kerak emas.">
    <div class="wd-c"><label>Variantlar: <b>{{ v }}</b><input v-model.number="v" type="range" min="1" max="5" /></label><label>O‘lchamlar: <b>{{ s }}</b><input v-model.number="s" type="range" min="1" max="3" /></label><label>Holatlar: <b>{{ h }}</b><input v-model.number="h" type="range" min="1" max="6" /></label><label>Yana boolean prop: <b>{{ flags }}</b><input v-model.number="flags" type="range" min="0" max="3" /></label></div>
    <div class="cd-p"><button type="button" class="btn btn-sm" :class="{ 'btn-soft': mode === 'all' }" @click="mode = 'all'">Hammasini suratga olish</button><button type="button" class="btn btn-sm" :class="{ 'btn-soft': mode === 'smart' }" @click="mode = 'smart'">Har o‘qni alohida</button><label class="wd-ch"><input v-model="dark" type="checkbox" /> Qorong‘i mavzu ham</label></div>
    <Blocks3D :items="items" :h="360" :az="-.5" :el=".46" :floor=".5" :pad="{ x: 18, t: 24, b: 30 }" label="Komponent ko‘rinishlari matritsasi" @pick="pick" />
    <div class="wd-st"><div :class="{ bad: total > 120 }"><b>{{ total }}</b><small>ko‘rinish jami</small></div><div :class="{ ok: picked <= 25 }"><b>{{ picked }}</b><small>suratga olinadi</small></div><div :class="{ bad: picked > 120 }"><b>{{ picked * 8 >= 3600 ? (picked * 8 / 3600).toFixed(1).replace('.', ',') + ' soat' : Math.max(1, Math.round(picked * 8 / 60)) + ' daq' }}</b><small>token o‘zgarsa, ko‘rib chiqish (8 s dan)</small></div><div><b class="ds-w">{{ what }}</b><small>tanlangan ko‘rinish</small></div></div>
    <p class="wd-say" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
