<script setup>
// Harakat tokenlari: davomiylik va egri chiziq (easing). Nuqtalar teng vaqt oralig‘ida qo‘yilgan: siyrak — tez, zich — sekin
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const bez = (a, b, c, d) => x => { const X = u => 3 * a * u * (1 - u) ** 2 + 3 * c * u * u * (1 - u) + u ** 3, Y = u => 3 * b * u * (1 - u) ** 2 + 3 * d * u * u * (1 - u) + u ** 3; let lo = 0, hi = 1; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; X(m) < x ? (lo = m) : (hi = m) } return x <= 0 ? 0 : x >= 1 ? 1 : Y(lo) }
const spring = t => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.exp(-6.2 * t) * Math.cos(10.5 * t))
const L = [
  { id: 'lin', l: 'bir tekis', c: 'gray', f: t => t, css: 'linear', d: 'Boshidan oxirigacha bir xil tezlik. Tabiiy ko‘rinmaydi, faqat aylanib turadigan yuklanish belgisi va jarayon chizig‘i uchun.' },
  { id: 'out', l: 'kirish', c: 'green', f: bez(.16, 1, .3, 1), css: 'cubic-bezier(.16, 1, .3, 1)', d: 'Tez boshlanib, sekin to‘xtaydi. **Paydo bo‘layotgan** narsa uchun: ko‘z uni darhol ko‘radi.' },
  { id: 'in', l: 'chiqish', c: 'coral', f: bez(.7, 0, .84, 0), css: 'cubic-bezier(.7, 0, .84, 0)', d: 'Sekin boshlanib, tezlashadi. **Yo‘qolayotgan** narsa uchun. Paydo bo‘lishda ishlatsangiz, oxirida “urilgandek” bo‘ladi.' },
  { id: 'io', l: 'ko‘chish', c: 'blue', f: bez(.65, 0, .35, 1), css: 'cubic-bezier(.65, 0, .35, 1)', d: 'Sekin boshlanib, sekin to‘xtaydi. Ekrandagi narsa **joyini o‘zgartirganda**: karta ustundan ustunga ko‘chganda.' },
  { id: 'sp', l: 'prujina', c: 'violet', f: spring, css: null, d: 'Joyidan biroz o‘tib, qaytadi. Sudrab qo‘yilgan narsa va o‘yinqaroq joylar uchun, jiddiy formada ortiqcha.' },
]
L[4].css = 'linear(' + Array.from({ length: 21 }, (_, i) => +spring(i / 20).toFixed(3)).join(', ') + ')'
const dur = ref(300), slow = ref(true), sel = ref('out'), t = ref(1), reduce = ref(false), shown = ref(true), lane = computed(() => L.find(x => x.id === sel.value))
let raf = 0, t0 = 0, dead = false
const run = now => { if (dead) return; t0 = t0 || now; t.value = Math.min(1, (now - t0) / (dur.value * (slow.value ? 8 : 1))); if (t.value < 1) raf = requestAnimationFrame(run) }
function play() { cancelAnimationFrame(raf); t0 = 0; t.value = 0; raf = requestAnimationFrame(run); emit('finish') }
function flip() { shown.value = !shown.value; emit('finish') }
onMounted(() => { reduce.value = matchMedia('(prefers-reduced-motion: reduce)').matches; setTimeout(() => !dead && !reduce.value && play(), 900) }); onBeforeUnmount(() => { dead = true; cancelAnimationFrame(raf) })
watch([dur, slow, sel, reduce], () => play())
const X = v => -4.2 + 8.4 * v, Z = i => (i - 2) * 1.2
const still = computed(() => L.flatMap((q, i) => [{ id: 'p' + q.id, p: [0, 0, Z(i)], z: [9.6, .14, .92], c: q.id === sel.value ? q.c : 'body', o: q.id === sel.value ? .34 : 1, pick: true, l: q.l, lc: q.id === sel.value ? 'on' : 'sm', la: 1, lx: -5.6, ly: -.1 }, ...Array.from({ length: 11 }, (_, k) => ({ id: `n${q.id}${k}`, s: 'ball', p: [X(q.f(k / 10)), .14, Z(i)], z: .065, c: q.c, o: .75, sh: false }))]))
const items = computed(() => [...still.value, ...L.map((q, i) => ({ id: 'm' + q.id, p: [X(reduce.value ? 1 : q.f(t.value)), .15, Z(i)], z: [.52, .52, .52], c: q.c, g: q.id === sel.value ? .3 : .05, o: reduce.value ? Math.max(.08, t.value) : 1, snap: true, fade: true }))])
const pick = id => { const q = L.find(x => id === 'p' + x.id); if (q) sel.value = q.id }
const box = computed(() => ({ transition: reduce.value ? 'opacity 150ms linear' : `transform ${dur.value}ms ${lane.value.css}, opacity ${Math.round(dur.value * .8)}ms linear`, transform: shown.value || reduce.value ? 'none' : 'translateY(130%)', opacity: shown.value ? 1 : 0 }))
const say = computed(() => (reduce.value ? 'Harakat kamaytirildi: joy almashinuvi yo‘q, faqat yumshoq paydo bo‘lish qoldi. Vestibulyar muammosi bor odam uchun bu qulaylik emas, **ehtiyoj**.' : dur.value < 120 ? `${dur.value} ms: ko‘z ulgurmaydi, o‘zgarish “sakrash” bo‘lib ko‘rinadi. Faqat bosilgan tugma va rang uchun.` : dur.value <= 350 ? `${dur.value} ms: menyu va kichik oynalar uchun odatiy vaqt. ${lane.value.d}` : dur.value <= 550 ? `${dur.value} ms: katta oyna yoki uzoq masofa uchun. Kichik menyuda bu **sekin** tuyuladi.` : `${dur.value} ms: foydalanuvchi animatsiya tugashini **kutib turibdi**. Kuniga yuz marta ochiladigan narsada bunday qilmang.`))
</script>
<template>
  <WidgetFrame title="Animatsiya qancha davom etadi va qanday tezlashadi" intro="Beshta kub bir vaqtda boshlaydi va bir vaqtda yetib keladi, lekin yo‘lda har xil tezlashadi. Nuqtalar **teng vaqt** oralig‘ida qo‘yilgan: orasi uzoq joyda kub tez yurgan." note="Loyihada bu qiymatlarga nom qo‘yiladi: `--duration-fast: 150ms`, `--duration-base: 250ms`, `--ease-enter`, `--ease-exit`, `--ease-move`. Yo‘qolish paydo bo‘lishdan taxminan chorakka tezroq: ketayotgan narsani kutishning hojati yo‘q.">
    <div class="wd-c"><label>Davomiyligi: <b>{{ dur }} ms</b><input v-model.number="dur" type="range" min="60" max="900" step="10" /></label><button type="button" class="btn btn-sm btn-soft" @click="play">Qayta yurgizish</button></div>
    <div class="cd-p"><label class="wd-ch"><input v-model="slow" type="checkbox" /> 8 marta sekin ko‘rsatish</label><label class="wd-ch"><input v-model="reduce" type="checkbox" /> <code>prefers-reduced-motion</code></label></div>
    <Blocks3D :items="items" :h="350" :az="-.24" :el=".72" :floor=".45" :pad="{ x: 14, t: 18, b: 14 }" label="Beshta egri chiziq poygasi" @pick="pick" />
    <div class="ds-2">
      <div class="ds-mo"><div class="ds-ts" :style="box"><b>Vazifa saqlandi</b><span>“Hisobot” sprintga qo‘shildi</span></div><button type="button" class="btn btn-sm" @click="flip">{{ shown ? 'Yashirish' : 'Ko‘rsatish' }}</button></div>
      <div class="ds-code"><p><code><b>--duration-base</b>: {{ dur }}ms;</code></p><p><code><b>--ease-{{ { lin: 'linear', out: 'enter', in: 'exit', io: 'move', sp: 'spring' }[sel] }}</b>: {{ sel === 'sp' ? lane.css.split(', ').slice(0, 7).join(', ') + ', …, 1)' : lane.css }};</code><small v-if="sel === 'sp'">prujina CSS’da `linear()` nuqtalari bilan yoziladi</small></p></div>
    </div>
    <p class="wd-say" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
