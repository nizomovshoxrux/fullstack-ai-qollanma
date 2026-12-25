<script setup>
// Kod agentiga topshiriq: har aytilmagan narsa — agentning taxmini
import { reactive, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Icon from '../../components/Icon.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt, isNarrow } from '../player.js'
const emit = defineEmits(['finish'])
const p = reactive({ where: false, sym: false, done: false, scope: false, pref: false, stack: false, clean: false })
const Q = [
  ['where', 'Joy', 'Qayerdan boshlayman?', '“login” so‘zi bor hamma faylni o‘qiydi, vaqt ham, joy ham ketadi.', '`src/auth/` dagi token yangilashni ko‘r.'],
  ['sym', 'Simptom', 'Aslida nima bo‘lyapti?', 'Birinchi shubhali joyni “xato” deb hisoblaydi.', 'Sessiya muddati tugagach, login sahifasi aylanaveradi. Kutilgani: bir marta qayta kirish.'],
  ['done', 'Tayyor mezoni', 'Tugaganini qayerdan bilaman?', 'Kod “to‘g‘riga o‘xshaganda” to‘xtaydi, tekshirmaydi.', 'Avval xatoni takrorlaydigan test yoz, oxirida `npm test -- auth` yashil bo‘lsin.'],
  ['scope', 'Doira', 'Yana nimaga tegsam bo‘ladi?', 'Yo‘l-yo‘lakay qo‘shni kodni ham “yaxshilaydi”.', 'Faqat shu xato. Boshqa fayllarga tegma, yangi paket qo‘shma.'],
  ['pref', 'Afzallik', 'Ikki to‘g‘ri yo‘ldan qaysi biri?', 'O‘zi tanlaydi — balki siz rad etadiganini.', 'Tokenni jimgina yangilash emas, foydalanuvchini login’ga qaytarish kerak.'],
]
const N = [['stack', 'Loyihada Vue 3 va Pinia ishlatiladi.', 'Buni `package.json` dan bir soniyada topadi.', 'Loyiha haqida'], ['clean', 'Toza va sifatli kod yoz!', 'Hech qaysi savolga javob bermaydi: “toza” nima ekanini baribir o‘zi taxmin qiladi.', 'Sifat haqida']]
const open = computed(() => Q.filter(q => !p[q[0]])), noise = computed(() => N.filter(n => p[n[0]]))
const diff = computed(() => { const files = 2 + (p.where ? 0 : 2) + (p.sym ? 0 : 2) + (p.scope ? 0 : 7) + (p.pref ? 0 : 1); return { files, add: 34 + (p.sym ? 0 : 46) + (p.scope ? 0 : 268) + (p.pref ? 0 : 61), read: 4 + (p.where ? 0 : 23) + (p.sym ? 0 : 6) } })
const lines = computed(() => ['Login ishlamayapti, tuzat.', ...Q.filter(q => p[q[0]]).map(q => q[4]), ...noise.value.map(n => n[1])])
const say = computed(() => {
  if (!open.value.length) return noise.value.length ? 'Hamma savolga javob bor. Endi keraksiz qatorni **olib tashlang**: foydasi yo‘q, faqat joy oladi.' : 'Agentga taxmin qiladigan narsa qolmadi. Shu besh qatorni yozish — ikki daqiqa, noto‘g‘ri ishni qaytadan qilish — bir soat.'
  if (noise.value.length && open.value.length === 5) return `${noise.value[0][2]} Asosiy savollar esa ochiq turibdi.`
  return open.value.length === 5 ? 'Bitta gapda beshta savol javobsiz. Agent hammasiga **o‘zi** javob topadi va “bilmayman” deb aytmaydi.' : `Yana **${open.value.length} ta** taxmin qoldi: ${open.value.map(q => q[1].toLowerCase()).join(', ')}.`
})
// 3D: agent atrofida — javobsiz savollar, o‘ngda — u o‘zgartirgan fayllar (qizili — so‘ralmagan)
const slim = isNarrow()
const items = computed(() => { const o = [], bx = slim ? 0 : -2.3, bz = slim ? -1.5 : 0, fx = slim ? 0 : 3.1, fz = slim ? 2.5 : 0
  o.push({ id: 'bot', s: 'model', m: 'bot', p: [bx, 0, bz], z: 1.05, c: 'violet', l: 'agent', la: 0 })
  Q.forEach((q, i) => { const a = -2.62 + i * .53, r = 2.35, x = bx + Math.cos(a) * r * (slim ? 1.05 : 1.12), z = bz + Math.sin(a) * r * .5 + .35, ok = p[q[0]], y = (ok ? .5 : .95) + [0, .4, .8, .4, 0][i]; o.push({ id: 'q' + i, s: 'ball', p: [x, y, z], z: ok ? .2 : .32, c: ok ? 'green' : 'amber', g: ok ? .2 : .5, k: 2.2, l: q[1], lc: ok ? 'ok sm' : 'sm', la: 1 }, { id: 'w' + i, s: 'link', p: [x, y + .2, z], b: [bx, .9, bz], z: .03, c: ok ? 'green' : 'amber', o: ok ? .35 : .7, fade: true, sh: false, k: 2.2 }) })
  const n = diff.value.files, m = 14; for (let i = 0; i < m; i++) { const need = i < 2, on = i < n, x = fx + ((i % 5) - 2) * .62, z = fz + (Math.floor(i / 5) - 1) * .72; if (on) o.push({ id: 'f' + i, p: [x, 0, z], z: [.5, need ? .62 : .46, .5], c: need ? 'green' : 'coral', from: 1.2, k: 3 }) }
  o.push({ id: 'fl', p: [fx, 0, fz + 1.05], z: .01, o: 0, sh: false, l: `${n} fayl o‘zgardi`, ls: n > 2 ? `${n - 2} tasi so‘ralmagan` : 'faqat keraklisi', lc: n > 5 ? 'bad' : 'ok', la: 0 }, { id: 'go', s: 'link', p: slim ? [0, .1, bz + .9] : [bx + .9, .1, 0], b: slim ? [0, .1, fz - 1.25] : [fx - 1.75, .1, 0], z: .05, c: 'blue', sh: false, fl: { n: 2, s: .5, c: 'cyan' } })
  o.push({ id: 'test', s: 'model', m: 'flag', p: slim ? [2, 0, fz - .4] : [fx + 2.05, 0, -.5], z: .55, c: p.done ? 'green' : 'gray', o: p.done ? 1 : .5, l: p.done ? 'test yashil' : 'tekshirilmagan', lc: p.done ? 'ok sm' : 'sm nh', la: 1 })
  return o })
watch(p, () => emit('finish'))
</script>
<template>
  <WidgetFrame title="Topshiriqda nima yetishmayapti?" intro="Agentga “login xatosini tuzat” dedingiz. Aytilmagan narsani u so‘ramaydi, **taxmin qiladi**. Topshiriqqa qatorlarni qo‘shing va nechta taxmin qolishini kuzating." note="Pastdagi o‘zgarishlar taxminiy misol. Hamma qator har safar kerak emas: faqat agent kodni o‘qib **o‘zi topa olmaydiganini** yozing.">
    <Blocks3D :items="items" :h="slim ? 400 : 360" :az="slim ? -.12 : -.22" :el="slim ? .62 : .48" :tor="false" :floor=".6" :pad="{ x: 26, t: 30, b: 30 }" label="Agentning javobsiz savollari va u o‘zgartirgan fayllar" />
    <div class="wpq">
      <div class="wpq-p"><h5>Topshiriqqa qo‘shish</h5><label v-for="q in Q" :key="q[0]" class="wd-ch" :class="{ on: p[q[0]] }"><input v-model="p[q[0]]" type="checkbox" /><span><b>{{ q[1] }}</b><small v-html="fmt(q[4])"></small></span></label><label v-for="n in N" :key="n[0]" class="wd-ch" :class="{ wvz: p[n[0]] }"><input v-model="p[n[0]]" type="checkbox" /><span><b>{{ n[3] }}</b><small>{{ n[1] }}</small></span></label></div>
      <div class="wpq-o"><h5>Agent oladigan matn</h5><pre class="wvz-t">{{ lines.join('\n').replaceAll('`', '') }}</pre>
        <h5>Agent ichidagi savollar</h5><ul class="wvz-q"><li v-for="q in Q" :key="q[0]" :class="{ fine: p[q[0]] }"><Icon :name="p[q[0]] ? 'check' : 'bulb'" :size="15" /><span>{{ q[2] }}<small v-if="!p[q[0]]">Taxmin: {{ q[3] }}</small></span></li></ul>
        <div class="wvz-d"><span><b>{{ diff.read }}</b> fayl o‘qildi</span><span :class="{ bad: diff.files > 5 }"><b>{{ diff.files }}</b> fayl o‘zgardi</span><span><b>+{{ diff.add }}</b> qator</span><span :class="p.done ? 'fine' : 'bad'">{{ p.done ? 'test: yashil' : 'tekshirilmagan' }}</span></div></div>
    </div>
    <p class="wd-say" aria-live="polite" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
