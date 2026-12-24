<script setup>
import { ref, watch, onMounted } from 'vue'
import Icon from '../components/Icon.vue'
import RunPad from '../components/RunPad.vue'
import { SAMPLES, LANG_NAME, pg } from '../lib/playground.js'
import { DEMO_TABLES } from '../runner/demo-db.js'
import { fmt } from '../sim/player.js'

const LANGS = ['js', 'ts', 'vue', 'jsx', 'html', 'sql', 'sh']
const LEAD = {
  js: 'JavaScript yozing va natijani darhol ko‘ring. `tasks`, `users`, `sleep(ms)`, soxta `fetch(\'/api/tasks\')`, `test` va `expect` tayyor. `express`, `zod`, `redis`, `bullmq` ham import qilinadi.',
  ts: 'Kod haqiqiy TypeScript kompilyatori bilan tekshiriladi: xatolar yozish paytida chiqadi, kursor turgan nomning tipi ko‘rinadi. `@nestjs/*` ham ishlaydi.',
  vue: 'Vue komponent yozing, u “Ko‘rinish” oynasida chiziladi. Bir nechta fayl kerak bo‘lsa, har birini `<!-- fayl: Nomi.vue -->` bilan boshlang.',
  jsx: 'React komponent yozing: `App` “Ko‘rinish” oynasida chiziladi.',
  sql: 'Haqiqiy PostgreSQL 19 shu brauzerda ishlaydi. Har ishga tushirishda baza boshidan tiklanadi, shuning uchun `DELETE` va `DROP` ham xavfsiz.',
  html: 'Sahifa yozing: HTML, `<style>` ichida CSS, xohlasangiz `<script>` ham. “Ko‘rinish” oynasida chiziladi.',
  sh: 'Buyruqlarni ketma-ket yozing — virtual Linux’da bajariladi: fayllar, `grep`, `awk`, `git`, skriptlar. Har ishga tushirishda toza holatdan boshlanadi.',
}
const read = k => { try { return localStorage.getItem('fq-pg:' + k) } catch { return null } }
const lang = ref(read('lang') || 'js')
const codes = ref(Object.fromEntries(LANGS.map(k => [k, read(k) ?? SAMPLES[k][0].code])))
const db = ref('') // qayerda bajariladi (RunPad: db)
const PLACE = {
  sql: [['', 'Namuna baza'], ['empty', 'Bo‘sh baza']],
  sh: [['', 'Bo‘sh papka'], ['demo', 'Tayyor loyiha']],
}
if (!codes.value[lang.value]) lang.value = 'js'
const pad = ref(null)
let t
watch([codes, lang], () => {
  clearTimeout(t)
  t = setTimeout(() => { try { localStorage.setItem('fq-pg:lang', lang.value); for (const k in codes.value) localStorage.setItem('fq-pg:' + k, codes.value[k]) } catch { /* ignore */ } }, 400)
}, { deep: true })
function take() {
  if (pg.incoming) {
    lang.value = pg.incoming.lang
    codes.value[pg.incoming.lang] = pg.incoming.code
    db.value = pg.incoming.db || ''
    pg.incoming = null
  }
}
onMounted(take)
watch(() => pg.incoming, take)
function sample(e) {
  const s = SAMPLES[lang.value][Number(e.target.value)]
  if (s) { codes.value[lang.value] = s.code; db.value = ''; setTimeout(() => pad.value && pad.value.run(), 30) }
  e.target.value = ''
}
</script>

<template>
  <div class="page pgv">
    <header class="pgv-h">
      <div>
        <h1 class="pg-t">Konsol</h1>
        <p class="pg-lead"><span v-html="fmt(LEAD[lang])"></span> <a v-if="lang === 'sh'" href="#lab-terminal-asos">Jonli terminal va topshiriqlar</a></p>
      </div>
    </header>
    <div class="pgv-bar">
      <div class="seg" role="tablist" aria-label="Til">
        <button v-for="l in LANGS" :key="l" type="button" role="tab" :aria-selected="lang === l" @click="lang = l; db = ''">{{ LANG_NAME[l] }}</button>
      </div>
      <select class="sel" aria-label="Namuna" @change="sample">
        <option value="">Namuna tanlang…</option>
        <option v-for="(s, i) in SAMPLES[lang]" :key="s.name" :value="i">{{ s.name }}</option>
      </select>
      <select v-if="PLACE[lang]" v-model="db" class="sel" aria-label="Qayerda bajariladi">
        <option v-for="[v, n] in PLACE[lang]" :key="v" :value="v">{{ n }}</option>
      </select>
    </div>
    <details v-if="lang === 'sql' && !db" class="pgv-db">
      <summary>Bazada nima bor: {{ DEMO_TABLES.length }} ta jadval</summary>
      <ul><li v-for="[t, c, n] in DEMO_TABLES" :key="t"><b>{{ t }}</b> <span>{{ c }}</span> <small>{{ n ? n + ' qator' : 'bo‘sh' }}</small></li></ul>
    </details>
    <RunPad ref="pad" v-model="codes[lang]" :lang="lang" :db="db" :min-lines="16" layout="split" />
  </div>
</template>
