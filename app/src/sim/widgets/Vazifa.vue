<script setup>
// Kod agentiga topshiriq: har aytilmagan narsa — agentning taxmini
import { reactive, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const p = reactive({ where: false, sym: false, done: false, scope: false, pref: false, stack: false, clean: false })
const Q = [
  ['where', 'Joy', 'Qayerdan boshlayman?', '“login” so‘zi bor hamma faylni o‘qiydi — kontekst to‘ladi.', '`src/auth/` dagi token yangilashni ko‘r.'],
  ['sym', 'Simptom', 'Aslida nima bo‘lyapti?', 'Birinchi shubhali joyni “xato” deb hisoblaydi.', 'Sessiya muddati tugagach, login sahifasi aylanaveradi. Kutilgani: bir marta qayta kirish.'],
  ['done', 'Tayyor mezoni', 'Tugaganini qayerdan bilaman?', 'Kod “to‘g‘ri ko‘ringanda” to‘xtaydi.', 'Avval xatoni takrorlaydigan test yoz, oxirida `npm test -- auth` yashil bo‘lsin.'],
  ['scope', 'Doira', 'Yana nimaga tegsam bo‘ladi?', 'Yo‘l-yo‘lakay qo‘shni kodni ham “yaxshilaydi”.', 'Faqat shu xato. Boshqa fayllarni refaktor qilma, yangi paket qo‘shma.'],
  ['pref', 'Afzallik', 'Ikki to‘g‘ri yo‘ldan qaysi biri?', 'O‘zi tanlaydi — balki siz rad etadiganini.', 'Tokenni jimgina yangilash emas, foydalanuvchini login’ga qaytarish kerak.'],
]
const N = [['stack', 'Loyihada Vue 3 va Pinia ishlatiladi.', 'Buni `package.json` dan bir soniyada topadi.', 'Loyiha haqida'], ['clean', 'Toza va sifatli kod yoz!', 'Hech qaysi savolga javob bermaydi: “toza” nima ekanini baribir taxmin qiladi.', 'Sifat haqida']]
const open = computed(() => Q.filter(q => !p[q[0]])), noise = computed(() => N.filter(n => p[n[0]]))
const diff = computed(() => { const files = 2 + (p.where ? 0 : 2) + (p.sym ? 0 : 2) + (p.scope ? 0 : 7) + (p.pref ? 0 : 1); return { files, add: 34 + (p.sym ? 0 : 46) + (p.scope ? 0 : 268) + (p.pref ? 0 : 61), read: 4 + (p.where ? 0 : 23) + (p.sym ? 0 : 6) } })
const lines = computed(() => ['Login ishlamayapti, tuzat.', ...Q.filter(q => p[q[0]]).map(q => q[4]), ...noise.value.map(n => n[1])])
const say = computed(() => {
  if (!open.value.length) return noise.value.length ? 'Hamma savolga javob bor. Endi keraksiz qatorni **olib tashlang**: u joy egallaydi, foyda bermaydi.' : 'Agentga taxmin qiladigan narsa qolmadi. Shu besh qator — ikki daqiqa yozish, bir soat qayta ishlash o‘rniga.'
  if (noise.value.length && open.value.length === 5) return `${noise.value[0][2]} Asosiy savollar esa ochiq turibdi.`
  return open.value.length === 5 ? 'Bitta jumla — beshta taxmin. Agent hammasiga **o‘zi** javob topadi va hech qayerda “bilmayman” demaydi.' : `Yana **${open.value.length} ta** taxmin qoldi: ${open.value.map(q => q[1].toLowerCase()).join(', ')}.`
})
watch(p, () => emit('finish'))
</script>
<template>
  <WidgetFrame title="Topshiriqda nima yetishmayapti?" intro="Agent aytilmagan narsani so‘ramaydi — taxmin qiladi. Qatorlarni qo‘shing va nechta taxmin qolishini kuzating." note="Pastdagi diff — o‘quv modeli: raqamlar emas, **yo‘nalish** muhim. Qatorlarning hammasi har safar kerak emas — faqat agent kodni o‘qib topa olmaydigani.">
    <div class="wpq">
      <div class="wpq-p"><h5>Topshiriqqa qo‘shish</h5><label v-for="q in Q" :key="q[0]" class="wd-ch" :class="{ on: p[q[0]] }"><input v-model="p[q[0]]" type="checkbox" /><span><b>{{ q[1] }}</b><small v-html="fmt(q[4])"></small></span></label><label v-for="n in N" :key="n[0]" class="wd-ch" :class="{ wvz: p[n[0]] }"><input v-model="p[n[0]]" type="checkbox" /><span><b>{{ n[3] }}</b><small>{{ n[1] }}</small></span></label></div>
      <div class="wpq-o"><h5>Agent oladigan matn</h5><pre class="wvz-t">{{ lines.join('\n').replaceAll('`', '') }}</pre>
        <h5>Agent ichidagi savollar</h5><ul class="wvz-q"><li v-for="q in Q" :key="q[0]" :class="{ fine: p[q[0]] }"><Icon :name="p[q[0]] ? 'check' : 'bulb'" :size="15" /><span>{{ q[2] }}<small v-if="!p[q[0]]">Taxmin: {{ q[3] }}</small></span></li></ul>
        <div class="wvz-d"><span><b>{{ diff.read }}</b> fayl o‘qildi</span><span :class="{ bad: diff.files > 5 }"><b>{{ diff.files }}</b> fayl o‘zgardi</span><span><b>+{{ diff.add }}</b> qator</span><span :class="p.done ? 'fine' : 'bad'">{{ p.done ? 'test: yashil' : 'tekshirilmagan' }}</span></div></div>
    </div>
    <p class="wd-say" aria-live="polite" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
