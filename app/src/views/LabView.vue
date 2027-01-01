<script setup>
import { ref, computed, nextTick } from 'vue'
import Icon from '../components/Icon.vue'
import SimFrame from '../sim/SimFrame.vue'
import { SIMS, KINDS, seen, simById } from '../sim/registry.js'
import { fmt } from '../sim/player.js'
import { route, chHash } from '../lib/router.js'
import { VOLUMES, volByN } from '../lib/volumes.js'
import { chapterOf } from '../lib/store.js'
import { canGL } from '../sim/three/gl.js'
import { reduced } from '../sim/player.js'
import { TOPICS, inTopic } from '../sim/topics.js'
import LabHero from '../components/LabHero.vue'
import LabCard from '../components/LabCard.vue'

const cur = computed(() => (route.sim ? simById(route.sim) : null))
const q = ref('')
const vol = ref(null)
const kind = ref('')
const topic = ref(null), T = computed(() => TOPICS.find(t => t.id === topic.value)), hero = ref(canGL() && !reduced()), listEl = ref(null)
function pick(id) { topic.value = topic.value === id ? null : id; if (topic.value) nextTick(() => { const y = listEl.value && listEl.value.getBoundingClientRect().top; if (y > innerHeight * .8) listEl.value.scrollIntoView({ behavior: 'smooth', block: 'center' }) }) }
const norm = s => s.toLowerCase().replace(/[‘’ʻʼ`´]/g, "'")
const list = computed(() => SIMS.filter(s => (vol.value == null || s.vol === vol.value) && (!kind.value || s.kind === kind.value) && (!T.value || inTopic(T.value, s)) && (!q.value || norm(s.t + ' ' + s.d).includes(norm(q.value.trim())))))
const groups = computed(() => VOLUMES.map(v => ({ v, items: list.value.filter(s => s.vol === v.n) })).filter(g => g.items.length))
const seenN = computed(() => SIMS.filter(s => seen[s.id]).length)
const i = computed(() => SIMS.indexOf(cur.value))
const prev = computed(() => SIMS[i.value - 1])
const next = computed(() => SIMS[i.value + 1])
const chName = s => { const c = chapterOf(s.vol, s.ch); return c ? `${s.vol}-tom · ${c.num}. ${c.short}` : `${s.vol}-tom · ${s.ch}-bob` }
</script>

<template>
  <div v-if="cur" class="page labv">
    <a class="lab-back" href="#lab"><Icon name="chevL" :size="15" /> Laboratoriya</a>
    <header class="lab-h">
      <div><h1 class="pg-t">{{ cur.t }}</h1><p class="pg-lead" v-html="fmt(cur.d)"></p></div>
      <a class="btn btn-soft" :href="chHash(cur.vol, cur.ch, 'sim-' + cur.id)"><Icon name="book" :size="15" /> Bobda o‘qish: {{ chName(cur) }}</a>
    </header>
    <SimFrame :id="cur.id" :key="cur.id" />
    <nav class="pn" aria-label="Simulyatsiyalar orasida">
      <a v-if="prev" class="pn-a" :href="'#lab-' + prev.id"><Icon name="chevL" :size="16" /><span><small>Oldingi</small>{{ prev.t }}</span></a><span v-else></span>
      <a v-if="next" class="pn-a pn-n" :href="'#lab-' + next.id"><span><small>Keyingi</small>{{ next.t }}</span><Icon name="chevR" :size="16" /></a>
    </nav>
  </div>
  <div v-else class="page labv">
    <header class="lab-h">
      <div>
        <h1 class="pg-t">Laboratoriya</h1>
        <p class="pg-lead">Ko‘rib o‘rganing: so‘rov, token, indeks yoki AI agent aslida qanday ishlashini bosqichma-bosqich o‘ynating. Sahnani 3D, 2D yoki sxema ko‘rinishida oching, ichini ko‘ring va sozlamasini o‘zgartirib sinang.</p>
      </div>
      <div class="lab-n"><b>{{ seenN }}<small>/{{ SIMS.length }}</small></b><span>ko‘rilgan</span></div>
    </header>
    <LabHero v-if="hero" :topic="topic" @pick="pick" @fail="hero = false" />
    <div class="lab-tp" role="group" aria-label="Mavzu"><button type="button" :aria-pressed="!topic" @click="topic = null">Hamma mavzu</button><button v-for="t in TOPICS" :key="t.id" type="button" :aria-pressed="topic === t.id" @click="pick(t.id)"><Icon :name="t.icon" :size="15" /> {{ t.label }}</button></div>
    <div ref="listEl" class="lab-f">
      <label class="lab-q"><Icon name="search" :size="16" /><input v-model="q" type="search" placeholder="Mavzu bo‘yicha qidirish: CORS, indeks, RAG…" aria-label="Simulyatsiya qidirish" /></label>
      <div class="seg" role="group" aria-label="Tom">
        <button type="button" :aria-selected="vol == null" @click="vol = null">Hammasi</button>
        <button v-for="v in VOLUMES" :key="v.n" type="button" :aria-selected="vol === v.n" :title="v.title" @click="vol = v.n">{{ v.n }}-tom</button>
      </div>
      <div class="seg" role="group" aria-label="Turi">
        <button type="button" :aria-selected="!kind" @click="kind = ''">Hamma tur</button>
        <button v-for="(k, id) in KINDS" :key="id" type="button" :aria-selected="kind === id" @click="kind = id">{{ k[0] }}</button>
      </div>
    </div>
    <section v-if="topic && list.length" class="lab-g">
      <h2><span class="lab-vn" style="--vc: var(--blue)"><Icon :name="T.icon" :size="15" /></span>{{ T.label }} <small>{{ list.length }}</small></h2>
      <div class="lab-c"><LabCard v-for="s in list" :key="s.id" :s="s" :where="chName(s)" :style="{ '--vc': volByN(s.vol).color, '--vb': volByN(s.vol).bg }" /></div>
    </section>
    <section v-for="g in topic ? [] : groups" :key="g.v.n" class="lab-g" :style="{ '--vc': g.v.color, '--vb': g.v.bg }">
      <h2><span class="lab-vn">{{ g.v.n }}</span>{{ g.v.title }} <small>{{ g.items.length }}</small></h2>
      <div class="lab-c">
        <LabCard v-for="s in g.items" :key="s.id" :s="s" :where="chName(s)" />
      </div>
    </section>
    <p v-if="!groups.length" class="lab-none">“{{ q }}” bo‘yicha simulyatsiya topilmadi.</p>
  </div>
</template>
