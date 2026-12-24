<script setup>
// Hamma tomlar lug‘ati: bitta joyda, qidiruv bilan
import { ref, computed, onMounted } from 'vue'
import Icon from '../components/Icon.vue'
import { GLOSSARY, loadGlossary, refHash, whereOf, defHtml } from '../lib/terms.js'
import { VOLUMES } from '../lib/volumes.js'
onMounted(loadGlossary)
const q = ref(''), vol = ref(null)
const norm = s => s.toLowerCase().replace(/[‘’ʻʼ`´]/g, "'")
const list = computed(() => { const s = norm(q.value.trim()); return GLOSSARY.value.filter(g => (vol.value === null || g.r.some(r => r[0] === vol.value)) && (!s || norm(g.t + ' ' + g.e + ' ' + g.r.map(r => r[2]).join(' ')).includes(s))) })
const LET = /^(o‘|g‘|sh|ch)/i
const letter = t => { const m = t.match(LET); const c = (m ? m[0] : t[0]).toUpperCase(); return /[A-ZO‘G‘]/.test(c) ? c : '#' }
const groups = computed(() => { const m = new Map(); for (const g of list.value) { const l = letter(g.t); m.has(l) ? m.get(l).push(g) : m.set(l, [g]) } return [...m].sort((a, b) => (a[0] === '#' ? 1 : b[0] === '#' ? -1 : a[0].localeCompare(b[0], 'en'))) })
</script>
<template>
  <div class="page lugv">
    <header class="lab-h"><div><h1 class="pg-t">Lug‘at</h1><p class="pg-lead">Hamma tomlardagi {{ GLOSSARY.length }} ta atama. Bob o‘qiyotganda tagiga nuqta chizilgan so‘zni bossangiz, shu izoh o‘sha yerning o‘zida chiqadi.</p></div></header>
    <div class="lugv-f"><label class="lab-q"><Icon name="search" :size="16" /><input v-model="q" type="search" placeholder="Atama yoki izohdagi so‘z…" aria-label="Lug‘atdan qidirish" /></label>
      <div class="lugv-v"><button type="button" :class="{ on: vol === null }" @click="vol = null">Hammasi</button><button v-for="v in VOLUMES" :key="v.n" type="button" :class="{ on: vol === v.n }" :title="v.title" @click="vol = vol === v.n ? null : v.n">{{ v.n }}-tom</button></div></div>
    <p v-if="GLOSSARY.length && !list.length" class="empty">“{{ q }}” topilmadi. Boshqacha yozib ko‘ring yoki <kbd>Ctrl K</kbd> bilan butun qo‘llanmadan qidiring.</p>
    <section v-for="[l, gs] in groups" :key="l" class="lugv-g"><h2>{{ l }}</h2>
      <dl><div v-for="g in gs" :key="g.t"><dt>{{ g.t }}<small v-if="g.e">{{ g.e }}</small></dt><dd v-for="r in g.r" :key="r[0] + '-' + r[1][0]"><span v-html="defHtml(r[2])"></span> <a :href="refHash(r)">{{ whereOf(r) }}</a></dd></div></dl></section>
  </div>
</template>
