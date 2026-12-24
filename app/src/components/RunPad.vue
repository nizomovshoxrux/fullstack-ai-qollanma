<script setup>
import { ref, computed, onBeforeUnmount, nextTick, watch } from 'vue'
import CodeEditor from './CodeEditor.vue'
import ConsoleView from './ConsoleView.vue'
import TsBar from './TsBar.vue'
import Icon from './Icon.vue'
import { run } from '../runner/host.js'
import { countRun } from '../lib/store.js'
import { isDark } from '../lib/theme.js'
import { DEMO_TYPES } from '../runner/demo-types.js'

// db — SQL: '' — namuna baza (demo-db.js), 'empty' — bo‘sh; terminal: 'demo' — tayyor loyiha (demo-sh.js)
// live — matndagi misol: har qator alohida baholanadi va yozish paytida natija yangilanadi
const props = defineProps({ lang: { type: String, default: 'js' }, modelValue: String, minLines: { type: Number, default: 10 }, layout: { type: String, default: 'stack' }, db: { type: String, default: '' }, live: Boolean })
const emit = defineEmits(['update:modelValue'])
const code = computed({ get: () => props.modelValue, set: v => emit('update:modelValue', v) })
const events = ref([])
const running = ref(false)
const ms = ref(null)
const host = ref(null)
const tab = ref('console')
const empty = computed(() => (ms.value == null || running.value ? 'Konsol bo‘sh. Kodni ishga tushiring: Ctrl+Enter.'
  : props.lang === 'ts' ? 'Kod bajarildi. Bu yerda chiqariladigan qiymat yo‘q: kursorni istalgan nomga qo‘ying, tipi muharrir ostida ko‘rinadi.' : 'Kod bajarildi, konsolga hech narsa chiqmadi.'))
const at = ref(null), marks = ref([]), ed = ref(null)
const isVue = computed(() => ['vue', 'html', 'jsx'].includes(props.lang)) // ko‘rinishi bor tillar
let cur = null, turn = 0, wait = null
const setup = async () => {
  if (props.lang === 'sql' && props.db !== 'empty') return { schema: (await import('../runner/demo-db.js')).DEMO_SQL }
  if (props.lang === 'sh' && props.db === 'demo') return { setup: (await import('../runner/demo-sh.js')).DEMO_SH }
  return {}
}

// auto — yozish paytidagi qayta ishga tushirish: eski natija yangisi tayyor bo‘lguncha turadi
async function go(auto = false) {
  auto = auto === true
  clearTimeout(wait)
  if (running.value && !auto) return
  const my = ++turn, out = auto ? [] : (events.value = [])
  if (!auto) { countRun(); running.value = true }
  if (cur) cur.dispose()
  cur = null
  const extra = await setup()
  await nextTick()
  if (my !== turn || !host.value) return
  host.value.replaceChildren() // oldingi natija oynasi (keep: true — dispose uni qoldiradi)
  const c = code.value, libs = []
  if (/\bmarked\b/.test(c)) libs.push('marked')
  if (/\bDOMPurify\b/.test(c)) libs.push('dompurify')
  if (['js', 'ts'].includes(props.lang) && /\bVue\b|from ['"]vue['"]/.test(c)) libs.push('vue')
  const t0 = performance.now()
  cur = run({
    lang: props.lang, code: c, libs, ...extra, values: props.live ? 'repl' : 'script',
    container: host.value, visible: isVue.value, keep: true, dark: isDark(),
    collectTests: !['sql', 'sh'].includes(props.lang) && /\b(test|it)(\.each)?\s*\(/.test(c),
    onEvent: e => { if (my === turn) (auto ? out : events.value).push(e) },
  })
  const res = await cur.done
  if (my !== turn) return
  ms.value = Math.round(performance.now() - t0)
  const s = res.summary
  if (s && s.total) (auto ? out : events.value).push({ type: 'note', text: `${s.passed}/${s.total} test o‘tdi` })
  if (auto) events.value = out
  running.value = false
  if (isVue.value && !events.value.some(e => e.type === 'error')) tab.value = 'preview'
  if (props.live && code.value !== c && ['js', 'ts'].includes(props.lang)) wait = setTimeout(() => go(true), 200) // ishlab turganda kod o‘zgargan
}
// jonli rejim: yozish to‘xtagach natija o‘zi yangilanadi
watch(code, () => {
  if (!props.live || !['js', 'ts'].includes(props.lang) || ms.value == null) return
  clearTimeout(wait)
  wait = setTimeout(() => go(true), 450)
})
function clear() { events.value = [] }
watch(() => [props.lang, props.db], () => { turn++; clearTimeout(wait); running.value = false; ms.value = null; events.value = []; marks.value = []; at.value = null; tab.value = 'console'; if (cur) { cur.dispose(); cur = null } })
onBeforeUnmount(() => { turn++; clearTimeout(wait); cur && cur.dispose() })
defineExpose({ run: go })
</script>

<template>
  <div class="pad" :class="'pad-' + layout">
    <div class="pad-ed">
      <CodeEditor ref="ed" v-model="code" :lang="lang" :min-lines="minLines" :marks="marks" @run="go()" @cursor="at = $event" />
      <TsBar v-if="lang === 'ts'" :code="code" :at="at" :prelude="live ? DEMO_TYPES : ''" soft @marks="marks = $event" @goto="(l, c) => ed.goto(l, c)" />
      <div class="wk-tools">
        <button class="btn btn-pri" type="button" :disabled="running" @click="go()"><Icon name="play" :size="15" /> Ishga tushirish</button>
        <kbd class="wk-kbd">Ctrl</kbd><span class="wk-plus">+</span><kbd class="wk-kbd">Enter</kbd>
        <span class="wk-sp"></span>
        <span v-if="ms != null && !running" class="pad-ms">{{ ms }} ms</span>
        <button class="btn btn-ghost btn-sm" type="button" @click="clear">Tozalash</button>
      </div>
    </div>
    <div class="pad-out">
      <div v-if="isVue" class="tabs" role="tablist">
        <button role="tab" type="button" :aria-selected="tab === 'console'" @click="tab = 'console'"><Icon name="terminal" :size="14" /> Konsol</button>
        <button role="tab" type="button" :aria-selected="tab === 'preview'" @click="tab = 'preview'"><Icon name="eye" :size="14" /> Ko‘rinish</button>
      </div>
      <ConsoleView v-show="!isVue || tab === 'console'" :events="events" :running="running" :empty="empty" :stay="live" @goto="l => ed.goto(l, 1)" />
      <div v-if="isVue" v-show="tab === 'preview'" class="prev">
        <p v-if="!running && !ms" class="prev-empty">Ishga tushiring — natija shu yerda chiziladi.</p>
        <div ref="host" class="run-host is-prev"></div>
      </div>
      <div v-else ref="host" class="run-host"></div>
    </div>
  </div>
</template>
