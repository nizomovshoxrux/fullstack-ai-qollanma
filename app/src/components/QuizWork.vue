<script setup>
import { ref, computed, onMounted } from 'vue'
import Icon from './Icon.vue'
import { grade, optOrder, emptyAnswer, isEmpty } from '../runner/quiz.js'
import { highlight } from '../lib/highlight.js'
import { fmt } from '../sim/player.js'
import { P, award, markAuto, markRevealed, countRun } from '../lib/store.js'
import { loadDraft, saveDraft, pullDraft } from '../lib/drafts.js'

const props = defineProps({ id: String, spec: Object })
const emit = defineEmits(['solved'])
const qs = props.spec.qs
const seed = i => props.id + '#' + i
const orders = qs.map((q, i) => optOrder(q, seed(i)))
const fresh = () => qs.map((q, i) => emptyAnswer(q, seed(i)))

// saqlangan javob: shakli mos kelmasa (mashq o‘zgargan bo‘lsa) — boshidan
function parse(s) {
  try {
    const a = JSON.parse(s)
    if (!Array.isArray(a) || a.length !== qs.length) return null
    return qs.map((q, i) => {
      const v = a[i], n = q.o ? q.o.length : 0
      if (q.k === 'pick') return Number.isInteger(v) && v >= 0 && v < n ? v : null
      if (q.k === 'fill') return typeof v === 'string' ? v : ''
      if (!Array.isArray(v)) return emptyAnswer(q, seed(i))
      if (q.k === 'order') return v.length === n && new Set(v).size === n && v.every(x => q.o[x]) ? v : emptyAnswer(q, seed(i))
      return v.filter(x => (q.k === 'line' ? Number.isInteger(x) : q.o[x]))
    })
  } catch { return null }
}
const ans = ref(parse(loadDraft(props.id)) || fresh())
const res = ref(qs.map(() => null))
const tries = ref(0)
const drag = ref(null)
let touched = false
onMounted(() => pullDraft(props.id).then(c => { const a = c != null && !touched && parse(c); if (a) ans.value = a }))

function set(i, v) {
  touched = true
  ans.value[i] = v
  res.value[i] = null
  saveDraft(props.id, JSON.stringify(ans.value))
}
const toggle = (i, x) => set(i, ans.value[i].includes(x) ? ans.value[i].filter(y => y !== x) : [...ans.value[i], x])
function move(i, from, to) {
  if (to < 0 || to >= ans.value[i].length || from === to) return
  const a = [...ans.value[i]]
  a.splice(to, 0, a.splice(from, 1)[0])
  set(i, a)
}
function over(i, to) {
  if (!drag.value || drag.value.i !== i || drag.value.at === to) return
  move(i, drag.value.at, to)
  drag.value.at = to
}

const done = computed(() => (P.ex[props.id] || {}).s === 'done')
const right = computed(() => res.value.filter(r => r && r.ok).length)
const checked = computed(() => res.value.some(Boolean))
const allOk = computed(() => right.value === qs.length)
const started = computed(() => qs.some((q, i) => q.k !== 'order' && !isEmpty(q, ans.value[i])) || qs.some(q => q.k === 'order'))
const NEED = { many: 'Bir nechtasini tanlang' }
const need = q => (q.k === 'line' ? `${q.o.filter(o => o.ok).length} ta qatorni belgilang` : NEED[q.k])

function check() {
  countRun()
  res.value = qs.map((q, i) => grade(q, ans.value[i]))
  if (allOk.value) {
    const g = award(props.id, { quality: 1, label: { auto: true } })
    markAuto(props.id)
    emit('solved', g)
  } else if (res.value.some(r => !r.ok && !r.empty) && ++tries.value >= 2) markRevealed(props.id)
}
function reset() { ans.value = fresh(); res.value = qs.map(() => null); saveDraft(props.id, '') }
const optCls = (q, i, x) => {
  const r = res.value[i], on = q.k === 'pick' ? ans.value[i] === x : ans.value[i].includes(x)
  return { on, good: r && on && (r.ok || (q.k === 'many' && q.o[x].ok)), bad: r && r.bad.includes(x) }
}
// ko‘p qatorli token (izoh, shablon satr) bo‘linsa, teg har qatorda yopilib, keyingisida qayta ochiladi
function lined(html) {
  let open = []
  return html.split('\n').map(l => {
    const pre = open.join('')
    for (const m of l.matchAll(/<span[^>]*>|<\/span>/g)) m[0][1] === '/' ? open.pop() : open.push(m[0])
    return pre + l + '</span>'.repeat(open.length)
  })
}
// uzun qator o‘raladi va davomi o‘z chekinishidan ichkariroq turadi
const codeLines = qs.map(q => {
  if (!q.code || q.k !== 'line') return null
  const src = q.code.split('\n')
  return lined(highlight(q.code, q.lang)).map((h, l) => ({ h, in: (/^ */.exec(src[l] || '')[0]).length }))
})
</script>

<template>
  <section class="wk qz" :class="{ 'is-solved': done }" aria-label="Savollar">
    <div v-if="spec.note" class="wk-note"><span class="wk-note-k">Eslatma</span><div v-html="fmt(spec.note)"></div></div>
    <ol class="qz-l" :class="{ one: qs.length === 1 }">
      <li v-for="(q, i) in qs" :key="i" class="qz-q" :class="res[i] && (res[i].ok ? 'good' : 'bad')">
        <p class="qz-t"><span v-html="fmt(q.q)"></span> <small v-if="need(q)">{{ need(q) }}</small></p>
        <pre v-if="q.code && q.k !== 'line'" class="code wk-pre"><code v-html="highlight(q.code, q.lang)"></code></pre>

        <div v-if="q.k === 'pick' || q.k === 'many'" class="qz-o" :class="{ chips: q.fix }" :role="q.k === 'pick' ? 'radiogroup' : 'group'" :aria-label="q.q">
          <label v-for="x in orders[i]" :key="x" :class="optCls(q, i, x)">
            <input :type="q.k === 'pick' ? 'radio' : 'checkbox'" :name="id + '-' + i" :checked="q.k === 'pick' ? ans[i] === x : ans[i].includes(x)"
              @change="q.k === 'pick' ? set(i, x) : toggle(i, x)">
            <span><span v-html="fmt(q.o[x].t)"></span>
              <small v-if="q.o[x].w && res[i] && (q.k === 'many' ? (res[i].ok || res[i].bad.includes(x)) : res[i].ok && !q.fix && ans[i] !== x)" v-html="fmt(q.o[x].w)"></small></span>
          </label>
        </div>

        <div v-else-if="q.k === 'line'" class="qz-c code" role="group" :aria-label="q.q">
          <button v-for="(c, l) in codeLines[i]" :key="l" type="button" :aria-pressed="ans[i].includes(l + 1)"
            :class="{ on: ans[i].includes(l + 1), good: res[i] && ans[i].includes(l + 1) && !res[i].bad.includes(l + 1), bad: res[i] && res[i].bad.includes(l + 1) }"
            @click="toggle(i, l + 1)"><i>{{ l + 1 }}</i><code :style="{ '--in': c.in }" v-html="c.h || ' '"></code></button>
        </div>

        <TransitionGroup v-else-if="q.k === 'order'" name="qzm" tag="ol" class="qz-r">
          <li v-for="(x, at) in ans[i]" :key="x" draggable="true" :class="{ bad: res[i] && res[i].bad.includes(x), good: res[i] && res[i].ok, held: drag && drag.i === i && drag.at === at }"
            @dragstart="drag = { i, at }" @dragover.prevent="over(i, at)" @dragend="drag = null" @drop.prevent>
            <b>{{ at + 1 }}</b>
            <span><span v-html="fmt(q.o[x].t)"></span><small v-if="q.o[x].w && res[i] && res[i].ok" v-html="fmt(q.o[x].w)"></small></span>
            <span class="qz-mv">
              <button type="button" :disabled="!at" :aria-label="`${at + 1}-qadamni yuqoriga`" @click="move(i, at, at - 1)"><Icon name="chevR" :size="16" style="transform: rotate(-90deg)" /></button>
              <button type="button" :disabled="at === ans[i].length - 1" :aria-label="`${at + 1}-qadamni pastga`" @click="move(i, at, at + 1)"><Icon name="chevR" :size="16" style="transform: rotate(90deg)" /></button>
            </span>
          </li>
        </TransitionGroup>

        <template v-else>
          <input class="qz-f" type="text" :value="ans[i]" :placeholder="q.ph || ''" :aria-label="q.q" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"
            @input="set(i, $event.target.value)" @keydown.enter.prevent="check">
          <p v-if="res[i] && res[i].ok" class="qz-a">Namuna: <code>{{ q.a }}</code></p>
        </template>

        <p v-if="res[i] && (res[i].msg || (res[i].ok && q.n))" class="qz-w" role="status">
          <Icon :name="res[i].ok ? 'check' : res[i].empty ? 'pencil' : 'x'" :size="15" :stroke="3" />
          <span><span v-html="fmt(res[i].msg)"></span> <span v-if="res[i].ok && q.n" v-html="fmt(q.n)"></span></span>
        </p>
      </li>
    </ol>
    <div class="wk-tools">
      <button class="btn btn-pri" type="button" :disabled="!started" @click="check"><Icon name="check" :size="15" :stroke="3" /> Tekshirish</button>
      <div v-if="checked" class="qz-s" role="status"><span class="rs-segs" aria-hidden="true"><span v-for="(r, i) in res" :key="i" :class="r && r.ok ? 'ok' : 'no'"></span></span> <b :class="{ all: allOk }">{{ allOk ? 'Hammasi to‘g‘ri' : `${right}/${qs.length} to‘g‘ri` }}</b></div>
      <span class="wk-sp"></span>
      <button v-if="checked" class="btn btn-ghost btn-sm" type="button" @click="reset"><Icon name="reset" :size="14" /> Boshidan</button>
    </div>
    <p v-if="checked && !allOk && !done && tries === 1" class="qz-h">Izohni o‘qib, qizil savollarni qayta tanlang. Yana xato bo‘lsa, XP yarmiga tushadi.</p>
  </section>
</template>
