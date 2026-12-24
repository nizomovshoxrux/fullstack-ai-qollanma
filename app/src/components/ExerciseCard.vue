<script setup>
import { ref, computed, watch } from 'vue'
import Icon from './Icon.vue'
import ExerciseWork from './ExerciseWork.vue'
import QuizWork from './QuizWork.vue'
import { SPECS, specState, loadSpecs } from '../lib/specs.js'
import { P, exerciseById, xpFor, markRevealed } from '../lib/store.js'
import { exAnchor } from '../lib/router.js'
import { exShort, exVol } from '../lib/volumes.js'
import { highlight } from '../lib/highlight.js'
import { fmt } from '../sim/player.js'

const props = defineProps({ id: String, standalone: Boolean })
const ex = computed(() => exerciseById(props.id))
const spec = computed(() => SPECS[props.id])
const rec = computed(() => P.ex[props.id] || {})
const status = computed(() => (rec.value.s === 'done' ? 'done' : rec.value.s === 'review' ? 'review' : 'todo'))
const xp = computed(() => xpFor(props.id))
const started = ref(props.standalone)
const showAnswer = ref(false)
const confirmReveal = ref(false)
const justSolved = ref(false)
const KIND = { code: 'Kod + testlar', predict: 'Natijani toping', tests: 'Test yozish', quiz: 'Savollar' }
const load = computed(() => specState[exVol(props.id)]) // loading | ready | error
const isQuiz = computed(() => !!spec.value && spec.value.mode === 'quiz')
const LVL = { 'oson': 'o', 'o‘rta': 'm', 'qiyin': 'h' }

function reveal() {
  if (showAnswer.value) { showAnswer.value = false; return }
  if (status.value !== 'done' && !rec.value.rev && !confirmReveal.value) { confirmReveal.value = true; return }
  confirmReveal.value = false
  if (status.value !== 'done') markRevealed(props.id)
  showAnswer.value = true
}
function onSolved() {
  justSolved.value = true
  setTimeout(() => (justSolved.value = false), 1600)
}
const solHtml = computed(() => (spec.value && spec.value.solution ? highlight(spec.value.solution, spec.value.lang) : ''))
watch(() => props.id, () => { started.value = props.standalone; showAnswer.value = false; confirmReveal.value = false })
</script>

<template>
  <article v-if="ex" :id="exAnchor(id)" class="exc" :class="['is-' + status, { 'is-solved-now': justSolved, 'is-open': started || showAnswer }]">
    <header class="exc-h">
      <span class="exc-n">{{ exShort(id) }}</span>
      <div class="exc-ht">
        <h3 class="exc-t" v-html="ex.title"></h3>
        <div class="exc-meta">
          <span class="lvl" :class="'lvl-' + LVL[ex.lvl]">{{ ex.lvl }}</span>
          <span v-if="spec" class="exc-kind is-run"><Icon :name="isQuiz ? 'list' : 'terminal'" :size="13" /> {{ KIND[spec.mode] }}</span>
          <span class="exc-xp" :class="{ 'is-got': status === 'done' }"><Icon name="zap" :size="13" />
            {{ status === 'done' ? rec.xp + ' XP olindi' : (rec.rev ? '+' + Math.round(xp / 2) + ' XP (javob ko‘rilgan)' : '+' + xp + ' XP') }}</span>
        </div>
      </div>
      <span class="exc-st" :title="status === 'done' ? 'Bajarilgan' : status === 'review' ? 'Qayta ko‘rish kerak' : 'Bajarilmagan'">
        <Icon v-if="status === 'done'" name="check" :size="16" :stroke="3" />
        <Icon v-else-if="status === 'review'" name="reset" :size="15" />
      </span>
    </header>

    <!-- savol-mashqda shart savollarning o‘zida: to‘liq matn takrorlanmaydi -->
    <div v-if="isQuiz && spec.intro" class="exc-task ch-body"><p v-for="(p, i) in spec.intro.split(/\n{2,}/)" :key="i" v-html="fmt(p)"></p></div>
    <div v-else class="exc-task ch-body" v-html="ex.task"></div>

    <QuizWork v-if="isQuiz && started" :key="id" :id="id" :spec="spec" @solved="onSolved" />
    <ExerciseWork v-else-if="spec && started" :key="'w' + id" :id="id" :spec="spec" @solved="onSolved" />

    <div class="exc-act">
      <button v-if="spec && !started" class="btn btn-pri" type="button" @click="started = true">
        <Icon name="play" :size="15" /> {{ status === 'done' ? 'Qayta yechish' : isQuiz ? 'Javob berish' : 'Mashqni boshlash' }}
      </button>
      <button v-else-if="!spec && load === 'error'" class="btn" type="button" @click="loadSpecs(exVol(id))"><Icon name="reset" :size="15" /> Mashq yuklanmadi, qayta urinish</button>
      <button v-else-if="!spec" class="btn btn-pri" type="button" disabled>Yuklanmoqda…</button>
      <button class="btn btn-ghost" type="button" :aria-expanded="showAnswer" @click="reveal">
        <Icon name="bulb" :size="15" /> {{ showAnswer ? 'Javobni yashirish' : 'Javobni ko‘rish' }}
      </button>
      <span v-if="spec && !started" class="exc-hint">{{ isQuiz ? spec.qs.length + ' ta savol · darhol tekshiriladi' : 'Brauzerda ishlaydi · avtomatik tekshiriladi' }}</span>
    </div>

    <div v-if="confirmReveal" class="exc-confirm" role="alert">
      <span>Javobni ochsangiz, bu mashq uchun XP yarmiga tushadi.</span>
      <button class="btn btn-sm" type="button" @click="reveal">Ha, ko‘rsat</button>
      <button class="btn btn-sm btn-ghost" type="button" @click="confirmReveal = false">O‘zim yechaman</button>
    </div>

    <Transition name="fold">
      <div v-if="showAnswer" class="exc-ans">
        <div class="exc-ans-k">Javob</div>
        <div class="ch-body" v-html="ex.answer"></div>
        <template v-if="solHtml">
          <div class="exc-ans-k">Namuna yechim</div>
          <pre class="code wk-pre"><code v-html="solHtml"></code></pre>
        </template>
      </div>
    </Transition>
  </article>
</template>
