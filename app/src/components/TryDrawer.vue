<script setup>
import { ref, watch, nextTick } from 'vue'
import RunPad from './RunPad.vue'
import Icon from './Icon.vue'
import { sendToPlayground } from '../lib/playground.js'
import { go } from '../lib/router.js'
import { LANG_NAME } from '../lib/playground.js'
const props = defineProps({ open: Boolean, code: String, lang: String, db: String })
const NOTE = {
  js: 'Kodni o‘zgartiring: har qatorning qiymati yozishingiz bilan yangilanadi. <code>tasks</code>, <code>users</code>, <code>sleep(ms)</code> va soxta <code>fetch(\'/api/…\')</code> tayyor.',
  ts: 'Kodni o‘zgartiring: tip xatolari va qiymatlar yozishingiz bilan yangilanadi. Kursorni nomga qo‘ysangiz, tipi ko‘rinadi.',
  vue: 'Kodni o‘zgartirib qayta ishga tushiring: komponent “Ko‘rinish” oynasida chiziladi.',
  jsx: 'Kodni o‘zgartirib qayta ishga tushiring: <code>App</code> komponenti “Ko‘rinish” oynasida chiziladi.',
  html: 'HTML yoki CSS’ni o‘zgartirib qayta ishga tushiring: sahifa “Ko‘rinish” oynasida chiziladi.',
  sh: 'Buyruqlar shu brauzerdagi o‘quv Linux’ida bajariladi. Har ishga tushirishda toza holatdan boshlanadi.',
  demo: 'Buyruqlar o‘quv Linux’idagi tayyor loyihada bajariladi: fayllar, loglar va uch branch’li Git repo bor. Avval <code>ls</code> yoki <code>git log --oneline --all</code> qo‘shib ko‘ring.',
  sql: 'So‘rovni o‘zgartirib ko‘ring. Namuna baza (<code>users</code>, <code>projects</code>, <code>tasks</code>, <code>comments</code>…) har ishga tushirishda boshidan tiklanadi.',
  empty: 'So‘rovni o‘zgartirib ko‘ring. Bu misol bo‘sh bazada bajariladi, har ishga tushirishda boshidan.',
}
const emit = defineEmits(['close'])
const text = ref('')
const pad = ref(null)
const panel = ref(null)
watch(() => [props.open, props.code], ([o]) => {
  if (o) {
    text.value = props.code || ''
    nextTick(() => { panel.value && panel.value.focus(); pad.value && pad.value.run() })
  }
})
function toPlayground() { sendToPlayground(text.value, props.lang, props.db); emit('close'); go('#konsol') }
function onKey(e) { if (e.key === 'Escape') emit('close') }
</script>
<template>
  <Transition name="drawer">
    <div v-if="open" class="dr-wrap" @keydown="onKey">
      <div class="dr-bg" @click="emit('close')"></div>
      <aside ref="panel" class="dr" role="dialog" aria-modal="true" aria-label="Kodni sinash" tabindex="-1">
        <header class="dr-h">
          <Icon name="terminal" :size="18" />
          <b>Sinab ko‘rish</b>
          <span class="dr-l">{{ LANG_NAME[lang] }}</span>
          <span class="wk-sp"></span>
          <button class="btn btn-ghost btn-sm" type="button" @click="toPlayground"><Icon name="external" :size="14" /> Konsol sahifasida</button>
          <button class="ib" type="button" aria-label="Yopish" @click="emit('close')"><Icon name="x" :size="18" /></button>
        </header>
        <p class="dr-note" v-html="NOTE[db || lang]"></p>
        <RunPad ref="pad" v-model="text" :lang="lang" :db="db" live :min-lines="6" />
      </aside>
    </div>
  </Transition>
</template>
