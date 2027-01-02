<script setup>
/* Bosh sahifadagi takrorlash namunasi: karta ag‘dariladi, “Bildim” desa, keyingi uchrashuv uzoqlashadi */
import { ref, computed } from 'vue'
import Icon from './Icon.vue'
const Q = [
  ['Sayt manzilini yozganingizda brauzer avval nimani topadi?', 'Serverning IP manzilini. Uni DNS aytib beradi: telefon kitobchasidan raqam topgandek.'],
  ['Cookie bilan localStorage farqi nimada?', 'Cookie har so‘rov bilan serverga o‘zi boradi. localStorage esa faqat brauzerda turadi.'],
  ['Indeks bazadagi qidiruvni nega tezlashtiradi?', 'Baza hamma qatorni o‘qib chiqmaydi: tartiblangan ro‘yxatdan kerakli joyga birdan boradi.'],
  ['Parol bazada nega xesh ko‘rinishida saqlanadi?', 'Baza o‘g‘irlansa ham, xeshdan parolning o‘zini qaytarib bo‘lmasligi uchun.'],
]
const KUN = [1, 3, 7, 16], i = ref(0), flip = ref(false), lv = ref(0), go = ref(false), q = computed(() => Q[i.value % Q.length])
function next(k) { if (go.value) return; go.value = true; lv.value = k ? Math.min(KUN.length - 1, lv.value + 1) : 0; setTimeout(() => { flip.value = false; setTimeout(() => { i.value++; go.value = false }, 260) }, 420) }
</script>
<template>
  <div class="krt">
    <button type="button" class="krt-c" :class="{ flip, go }" :aria-label="flip ? 'Javob: ' + q[1] : 'Savol: ' + q[0] + '. Javobni ko‘rish uchun bosing'" @click="flip = !flip"><span class="krt-i"><span class="krt-f"><b>{{ q[0] }}</b><small>Javobni ko‘rish uchun bosing</small></span><span class="krt-f r"><b>{{ q[1] }}</b></span></span></button>
    <div class="krt-a" :class="{ on: flip }"><button type="button" class="btn btn-sm" :disabled="!flip" @click="next(0)">Bilmadim</button><button type="button" class="btn btn-sm btn-pri" :disabled="!flip" @click="next(1)"><Icon name="check" :size="15" :stroke="3" /> Bildim</button></div>
    <ol class="krt-l" aria-label="Takrorlash kunlari"><li v-for="(k, n) in KUN" :key="k" :class="{ on: n === lv, past: n < lv }"><i></i>{{ k }} kun</li></ol>
  </div>
</template>
