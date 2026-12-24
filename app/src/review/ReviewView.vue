<script setup>
// Takrorlash sahifasi: bugungi kartalar, sessiya va boblar bo‘yicha holat.
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import Icon from '../components/Icon.vue'
import Ring from '../components/Ring.vue'
import Grades from './Grades.vue'
import { s } from './session.js'
import { route, go, chHash, revHash } from '../lib/router.js'
import { VOLUMES, volByN } from '../lib/volumes.js'
import { P, loadVolume, loadedVols, volChapters } from '../lib/store.js'
import { cards, chapterCards, due, freshToday, fresh, queue, known, started, forecast, pref, setPref, stateOf, grade, span, STEPS, MASTERED } from '../lib/srs.js'

const note = ref('')
const card = computed(() => cards.value.get(s.ids[s.pos]))
const ended = computed(() => s.on && s.pos >= s.ids.length)
const box = ref(null)

function start(list, key = '') {
  Object.assign(s, { on: true, key, ids: list.map(c => c.id), pos: 0, shown: false, res: [0, 0, 0], total: list.length, again: {} })
  note.value = ''
  nextTick(() => { window.scrollTo({ top: 0 }); box.value && box.value.focus() })
}
function startChapter(vol, num) {
  const list = chapterCards(vol, num)
  const ord = { again: 0, new: 1, learn: 2, known: 3 }
  start([...list].sort((a, b) => ord[stateOf(a.id)] - ord[stateOf(b.id)]), vol + ':' + num)
}
function reveal() { s.shown = true }
function onGrade(g) {
  const id = s.ids[s.pos]
  grade(id, g)
  if (!s.again[id]) s.res[g]++
  // “Bilmadim” — shu sessiyada, kamida uch kartadan keyin yana chiqadi
  if (g === 0 && (s.again[id] || 0) < 3) { s.again[id] = (s.again[id] || 0) + 1; s.ids.splice(Math.min(s.pos + 4, s.ids.length), 0, id) }
  s.pos++; s.shown = false; note.value = ''
  nextTick(() => box.value && box.value.focus())
}
function stop() { s.on = false; s.key = ''; if (route.ch != null) go('#takror') }
function onKey(e) {
  if (!s.on || ended.value || e.ctrlKey || e.metaKey || e.altKey) return
  const tag = (e.target.tagName || '').toLowerCase()
  if (tag === 'textarea' || tag === 'input' || tag === 'select') { if (e.key === 'Enter' && !e.shiftKey && tag === 'textarea') { e.preventDefault(); reveal(); box.value.focus() } return }
  if (!s.shown && (e.key === ' ' || e.key === 'Enter') && tag !== 'button' && tag !== 'a') { e.preventDefault(); reveal(); return }
  if (s.shown && ['1', '2', '3'].includes(e.key)) { e.preventDefault(); onGrade(Number(e.key) - 1) }
}
onMounted(() => { window.addEventListener('keydown', onKey); VOLUMES.forEach(v => v.file && loadVolume(v.n)) })
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
// #takror-t3-5 — bitta bob kartalari
watch(() => [route.name, route.vol, route.ch, cards.value.size > 0 && chapterCards(route.vol ?? 1, route.ch).length], ([n, v, c, k]) => {
  if (n === 'review' && c != null && k && s.key !== v + ':' + c) startChapter(v, c)
}, { immediate: true })

const max = computed(() => Math.max(1, ...forecast.value.map(f => f.n)))
const DAYS = ['yak', 'du', 'se', 'chor', 'pay', 'ju', 'sha']
const chapters = computed(() => loadedVols.value.filter(v => pref.vol == null || v === pref.vol).map(v => ({
  v: volByN(v),
  list: volChapters(v).map(c => {
    const ids = c.blocks.filter(b => b.t === 'q').flatMap(b => b.items).filter(i => i.a).map(i => i.id)
    const k = { new: 0, again: 0, learn: 0, known: 0 }
    ids.forEach(i => k[stateOf(i)]++)
    return { num: c.num, short: c.short, n: ids.length, k }
  }).filter(c => c.n),
})).filter(x => x.list.length))
const nextDue = computed(() => {
  const t = Math.min(...Object.entries(P.srs).filter(([id]) => cards.value.has(id)).map(([, c]) => c[1]))
  return Number.isFinite(t) ? span(Math.max(60e3, t - Date.now())) : ''
})
const chHref = c => chHash(c.vol, c.ch, 'nazorat')
</script>

<template>
  <div class="page rev" :class="{ 'is-run': s.on }">
    <!-- sessiya -->
    <template v-if="s.on && !ended && card">
      <div class="rvs-top">
        <button type="button" class="ib" aria-label="Sessiyani yopish" title="Yopish" @click="stop"><Icon name="x" :size="18" /></button>
        <span class="bar"><i :style="{ width: Math.round(s.pos / s.ids.length * 100) + '%' }"></i></span>
        <span class="rvs-n">{{ s.pos + 1 }}/{{ s.ids.length }}</span>
      </div>
      <article ref="box" class="rvs-card" tabindex="-1" :key="s.pos" :style="{ '--vc': volByN(card.vol).color }">
        <a class="rvs-ch" :href="chHref(card)"><i></i>{{ card.vol }}-tom · {{ card.ch }}. {{ card.short }}</a>
        <h1 class="rvs-q" v-html="card.q"></h1>
        <template v-if="!s.shown">
          <label class="rvs-w"><span>O‘z javobingizni qisqacha yozing (ixtiyoriy)</span><textarea v-model="note" rows="3" placeholder="Eslab ko‘ring, keyin solishtiring…"></textarea></label>
          <button type="button" class="btn btn-pri btn-lg rvs-show" @click="reveal">Javobni ko‘rish <kbd>bo‘sh joy</kbd></button>
        </template>
        <template v-else>
          <div v-if="note.trim()" class="rvs-mine"><small>Sizning javobingiz</small><p>{{ note }}</p></div>
          <div class="rvs-a" v-html="card.a"></div>
          <p class="rvs-ask">Qanchalik esladingiz?</p>
          <Grades :id="card.id" keys @grade="onGrade" />
        </template>
      </article>
    </template>

    <!-- yakun -->
    <section v-else-if="s.on" class="rvs-end">
      <span class="rvs-ei"><Icon name="check" :size="28" :stroke="3" /></span>
      <h1 class="pg-t">Sessiya tugadi</h1>
      <p class="pg-lead">{{ s.total }} ta savol: <b>{{ s.res[2] }}</b> bildingiz, <b>{{ s.res[1] }}</b> qiynaldingiz, <b>{{ s.res[0] }}</b> bilmadingiz.<template v-if="nextDue"> Keyingi karta {{ nextDue }}dan keyin.</template></p>
      <div class="rvs-ea">
        <button v-if="queue.length" type="button" class="btn btn-pri" @click="start(queue)">Yana {{ queue.length }} ta</button>
        <button type="button" class="btn" @click="stop">Takrorlash sahifasiga</button>
      </div>
    </section>

    <!-- bosh holat -->
    <template v-else>
      <header class="rev-h">
        <div>
          <h1 class="pg-t">Takrorlash</h1>
          <p class="pg-lead">Boblardagi nazorat savollari karta bo‘lib qaytadi. Bilganingiz sari oraliq uzayadi: {{ STEPS.slice(1, 6).join(', ') }} kun. Bir marta o‘qilgan narsa unutiladi, vaqtida eslangani qoladi.</p>
        </div>
      </header>
      <section class="card rev-now">
        <div class="rev-num"><b>{{ queue.length }}</b><span>bugun</span></div>
        <div class="rev-w">
          <h2 v-if="queue.length">{{ due.length ? `${due.length} ta takrorlash` : '' }}{{ due.length && freshToday.length ? ' + ' : '' }}{{ freshToday.length ? `${freshToday.length} ta yangi savol` : '' }}</h2>
          <h2 v-else-if="started">Bugungi kartalar tugadi</h2>
          <h2 v-else>Hali kartalar yo‘q</h2>
          <p v-if="queue.length">Taxminan {{ Math.max(1, Math.round(queue.length * 0.6)) }} daqiqa.</p>
          <p v-else-if="started">Keyingisi {{ nextDue }}dan keyin. Hozir davom etmoqchi bo‘lsangiz, pastdan bob tanlang.</p>
          <p v-else>Bobni “o‘qib chiqdim” deb belgilasangiz, savollari shu yerga tushadi. Yoki pastdan istalgan bobni tanlab hozir boshlang.</p>
          <div class="rev-f">
            <button v-if="queue.length" type="button" class="btn btn-pri btn-lg" @click="start(queue)"><Icon name="play" :size="15" /> Boshlash</button>
            <label>Kuniga yangi
              <select :value="pref.perDay" @change="setPref('perDay', Number($event.target.value))"><option v-for="n in [0, 5, 10, 20, 40]" :key="n" :value="n">{{ n }}</option></select>
            </label>
            <label>Tom
              <select :value="pref.vol ?? ''" @change="setPref('vol', $event.target.value === '' ? null : Number($event.target.value))"><option value="">Hammasi</option><option v-for="v in VOLUMES" :key="v.n" :value="v.n">{{ v.n }}. {{ v.title }}</option></select>
            </label>
          </div>
        </div>
        <div class="rev-kn">
          <Ring :value="cards.size ? known / cards.size : 0" :size="92" :width="9" color="var(--teal)" track="var(--panel2)" />
          <span><b>{{ known }}</b>/{{ cards.size }}<small>o‘zlashtirilgan</small></span>
        </div>
      </section>
      <section v-if="started" class="card rev-fc">
        <header class="card-h"><h2>Yaqin 7 kun</h2><span class="card-m">{{ started }} ta savol jadvalda<template v-if="fresh.length"> · {{ fresh.length }} tasi navbatda</template></span></header>
        <ol class="rv-fc">
          <li v-for="(f, i) in forecast" :key="i"><b>{{ f.n || '' }}</b><i :style="{ height: 6 + f.n / max * 64 + 'px' }" :class="{ z: !f.n }"></i><span>{{ i === 0 ? 'bugun' : DAYS[f.d.getDay()] }}</span></li>
        </ol>
      </section>
      <section v-for="x in chapters" :key="x.v.n" class="rev-v" :style="{ '--vc': x.v.color }">
        <h2><span>{{ x.v.n }}</span>{{ x.v.title }}</h2>
        <ul>
          <li v-for="c in x.list" :key="c.num">
            <a :href="revHash(x.v.n, c.num)">
              <b>{{ c.num }}. {{ c.short }}</b>
              <span class="rv-b" :title="`${c.k.known} o‘zlashtirilgan, ${c.k.learn} o‘rganilmoqda, ${c.k.again} qayta, ${c.k.new} yangi`">
                <i class="k" :style="{ flex: c.k.known }"></i><i class="l" :style="{ flex: c.k.learn }"></i><i class="a" :style="{ flex: c.k.again }"></i><i class="n" :style="{ flex: c.k.new }"></i>
              </span>
              <small>{{ c.k.known + c.k.learn }}/{{ c.n }}</small>
            </a>
          </li>
        </ul>
      </section>
      <p class="rev-lg"><i class="k"></i> o‘zlashtirilgan ({{ STEPS[MASTERED] }}+ kun) <i class="l"></i> o‘rganilmoqda <i class="a"></i> qayta ko‘rish kerak <i class="n"></i> yangi</p>
    </template>
  </div>
</template>
