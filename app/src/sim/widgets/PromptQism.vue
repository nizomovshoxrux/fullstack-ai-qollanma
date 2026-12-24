<script setup>
// Prompt qismlari: har biri javobning qaysi kamchiligini yopadi
import { reactive, ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const p = reactive({ ctx: false, cats: false, format: false, ex: false, priv: false, unsure: false }), msg = ref(0)
const MSG = [['Aniq murojaat', 'Assalomu alaykum! Obuna uchun pul ikki marta yechildi, chek ham kelmadi. Iltimos, qaytaring. Raqamim 90 123-45-67.'], ['Noaniq murojaat', 'Salom, ishlamayapti!!!']]
const PART = {
  ctx: ['Vazifa va sabab', 'Natija yordam navbatida saralash uchun ishlatiladi: pul yo‘qotgan mijozga birinchi javob beramiz. Mijozga javob yozma.'],
  cats: ['Toifalar ro‘yxati', 'Toifalar: billing — to‘lov va obuna; bug — nosozlik; other — qolgani.'],
  format: ['Chiqish formati', 'Faqat JSON qaytar: category, priority (low, normal, high), summary.'],
  ex: ['Bitta misol', '<misol>“Parolni unutdim” → summary: “Parolni tiklash kerak”</misol>'],
  priv: ['Qoida va sababi', 'Telefon va karta raqamini summary’ga ko‘chirma: uni butun jamoa ko‘radi.'],
  unsure: ['Bilmasa nima qilsin', 'Muammo aniq bo‘lmasa taxmin qilma: category “other”, summary’da nima yetishmayotganini yoz.'],
}
const hard = computed(() => msg.value === 1)
const o = computed(() => {
  const h = hard.value, sum = h ? (p.unsure ? 'Nima ishlamayotgani aytilmagan' : p.ex ? 'Ilovaga kirib bo‘lmayapti' : 'Foydalanuvchi ilovaga kira olmayotganini va bundan juda xafa ekanini bildirmoqda') : p.ex ? 'Obuna uchun ikki marta pul yechilgan, chek yo‘q' : 'Foydalanuvchi obuna uchun hisobidan pul ikki marta yechilganini, chek kelmaganini aytib, mablag‘ni qaytarishni so‘ramoqda'
  return { cat: p.cats ? (h ? (p.unsure ? 'other' : 'bug') : 'billing') : h ? 'Texnik nosozlik' : 'To‘lov muammosi', pr: p.format ? (p.ctx ? (h ? 'normal' : 'high') : 'normal') : p.ctx ? (h ? 'o‘rtacha' : 'yuqori') : 'o‘rtacha', sum: sum + (h || p.priv ? '' : ' (tel. 90 123-45-67)') }
})
const text = computed(() => {
  const x = o.value
  if (p.format) return `{\n  "category": "${x.cat}",\n  "priority": "${x.pr}",\n  "summary": "${x.sum}"\n}`
  return `**Murojaat tahlili**\n\nToifa: ${x.cat}\nMuhimlik: ${x.pr}\n\n${x.sum}.${p.ctx ? '' : hard.value ? '\n\nHurmatli mijoz, noqulaylik uchun uzr so‘raymiz! Ilovani qayta o‘rnatib ko‘ring…' : '\n\nHurmatli mijoz, noqulaylik uchun uzr so‘raymiz! Mablag‘ 3 kunda qaytariladi…'}`
})
const checks = computed(() => {
  const h = hard.value, x = o.value
  return [['Kod o‘qiy oladi', p.format, 'format'], ['Toifa bizning ro‘yxatdan', p.cats, 'cats'], [h ? 'Ustuvorlik asossiz ko‘tarilmagan' : 'Pul masalasi birinchi navbatda', h || p.ctx, 'ctx'], ['Mijozga o‘zicha va’da bermagan', p.ctx || p.format, 'ctx'], ['Xulosa qisqa', x.sum.length < 62, 'ex'], h ? ['Yo‘q muammoni to‘qimagan', p.unsure, 'unsure'] : ['Telefon ko‘chirilmagan', p.priv, 'priv']]
})
const good = computed(() => checks.value.filter(c => c[1]).length)
const say = computed(() => { const b = checks.value.find(c => !c[1]); if (!b) return hard.value ? 'Hammasi joyida. Endi ikkala murojaatda ham sinang: yaxshi prompt bitta misolda emas, **har xil** holatlarda ishlaydi (10-bob — eval).' : 'Bu murojaatda hammasi yashil. “Noaniq murojaat” ga o‘ting: qaysi qism yetishmaydi?'; return `Yetishmayapti: **${b[0].toLowerCase()}**. Buni “${PART[b[2]][0]}” qismi yopadi.` })
watch([p, msg], () => emit('finish'))
</script>
<template>
  <WidgetFrame title="Promptni qismlab yig‘ing" intro="Boshida bitta jumla: “Murojaatni tahlil qil”. Qismlarni yoqing va javob qanday o‘zgarishini kuzating." note="Javoblar oldindan tayyorlangan namuna. Haqiqiy model har safar biroz boshqacha yozadi — shuning uchun bitta yaxshi javob hali isbot emas.">
    <template #actions><span class="ll-pr">{{ good }}/{{ checks.length }}</span></template>
    <div class="jn-tabs"><button v-for="(m, i) in MSG" :key="i" type="button" :class="{ on: msg === i }" @click="msg = i">{{ m[0] }}<small>{{ m[1].slice(0, 44) }}{{ m[1].length > 44 ? '…' : '' }}</small></button></div>
    <div class="wpq">
      <div class="wpq-p"><h5>Prompt</h5><p>Murojaatni tahlil qil.</p><label v-for="(x, k) in PART" :key="k" class="wd-ch" :class="{ on: p[k] }"><input v-model="p[k]" type="checkbox" /><span><b>{{ x[0] }}</b><small>{{ x[1] }}</small></span></label><p class="wpq-m">{{ MSG[msg][1] }}</p></div>
      <div class="wpq-o"><h5>Model javobi</h5><pre>{{ text }}</pre><ul><li v-for="c in checks" :key="c[0]" :class="{ fine: c[1] }"><Icon :name="c[1] ? 'check' : 'x'" :size="14" :stroke="3" /> {{ c[0] }}</li></ul></div>
    </div>
    <p class="wd-say" aria-live="polite" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
