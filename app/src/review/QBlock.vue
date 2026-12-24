<script setup>
// Bob oxiridagi nazorat savollari: avval o‘zingiz javob berasiz, keyin ochib solishtirasiz va baholaysiz.
import { reactive, ref, computed } from 'vue'
import Icon from '../components/Icon.vue'
import Grades from './Grades.vue'
import { P } from '../lib/store.js'
import { stateOf, grade, span } from '../lib/srs.js'
import { revHash } from '../lib/router.js'
const props = defineProps({ items: Array, vol: Number, ch: Number })
const open = reactive({})
const done = reactive({})          // shu tashrifda baholangan: id → keyingi oraliq
const has = computed(() => props.items.filter(i => i.a))
const all = computed(() => has.value.length > 0 && has.value.every(i => open[i.id]))
const n = computed(() => props.items.filter(i => ['learn', 'known'].includes(stateOf(i.id))).length)
const live = ref('')
function toggleAll() { const v = !all.value; for (const i of has.value) open[i.id] = v }
function onGrade(id, g) {
  const r = grade(id, g)
  done[id] = span(r.ms)
  live.value = `Baholandi. Keyingi takrorlash ${done[id]}dan keyin.`
  // keyingi javob berilmagan savolga o‘tish oson bo‘lishi uchun shu javob ochiq qoladi, yangi ochilmaydi
}
const NAME = { new: 'yangi', again: 'qayta ko‘rish kerak', learn: 'o‘rganilmoqda', known: 'o‘zlashtirilgan' }
</script>
<template>
  <section class="qb" id="nazorat">
    <header class="qb-h">
      <h3><Icon name="cards" :size="18" /> Nazorat savollari</h3>
      <span class="qb-n">{{ n }}/{{ items.length }} bilasiz</span>
      <button v-if="has.length" type="button" class="btn btn-sm btn-ghost" @click="toggleAll">{{ all ? 'Hammasini yopish' : 'Hamma javobni ochish' }}</button>
    </header>
    <p class="qb-i">Avval o‘zingiz javob bering, keyin oching va halol baholang: savol kerakli kuni <a href="#takror">Takrorlash</a> bo‘limida qayta chiqadi.</p>
    <ol class="qb-l">
      <li v-for="(it, i) in items" :key="it.id" :class="['st-' + stateOf(it.id), { on: open[it.id] }]">
        <button type="button" class="qb-q" :aria-expanded="!!open[it.id]" :aria-controls="'a-' + it.id" :disabled="!it.a" @click="open[it.id] = !open[it.id]">
          <span class="qb-num" :title="NAME[stateOf(it.id)]"><Icon v-if="stateOf(it.id) === 'known'" name="check" :size="13" :stroke="3" /><template v-else>{{ i + 1 }}</template></span>
          <span class="qb-t" v-html="it.q"></span>
          <Icon v-if="it.a" class="qb-c" name="chevD" :size="17" />
        </button>
        <div v-if="open[it.id]" :id="'a-' + it.id" class="qb-a">
          <div class="qb-ab" v-html="it.a"></div>
          <p v-if="done[it.id]" class="qb-ok"><Icon name="check" :size="14" :stroke="3" /> Keyingi takrorlash: {{ done[it.id] }}dan keyin <button type="button" @click="delete done[it.id]">qayta baholash</button></p>
          <Grades v-else :id="it.id" @grade="g => onGrade(it.id, g)" />
        </div>
      </li>
    </ol>
    <a v-if="has.length" class="qb-go" :href="revHash(vol, ch)">Shu bob savollarini karta qilib takrorlash <Icon name="arrowR" :size="14" /></a>
    <span class="vh" aria-live="polite">{{ live }}</span>
  </section>
</template>
