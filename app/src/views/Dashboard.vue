<script setup>
import { computed, onMounted, nextTick } from 'vue'
import Icon from '../components/Icon.vue'
import Ring from '../components/Ring.vue'
import Rack from '../components/Rack.vue'
import { defineAsyncComponent } from 'vue'
const FilmPlayer = defineAsyncComponent(() => import('../sim/film/FilmPlayer.vue'))
import Heatmap from '../components/Heatmap.vue'
import { SIMS, seen, simsOf } from '../sim/registry.js'
import LabCard from '../components/LabCard.vue'
import { queue } from '../lib/srs.js'
import JAMI from '../lib/jami.json'
import { route, chHash, exHash, volHash } from '../lib/router.js'
import { VOLUMES, volByN } from '../lib/volumes.js'
import Yol from '../components/Yol.vue'
import Sinov from '../components/Sinov.vue'
import Karta from '../components/Karta.vue'
import { surat } from '../sim/dunyo/turlar.js'
import {
  P, profile, vdata, chapterProgress, currentChapter, lastVisit, xpTotal, level, todayXp, DAILY_GOAL,
  streak, doneCount, readCount, allStudy, volProgress, ACHIEVEMENTS, LEVELS, isDone,
} from '../lib/store.js'

const hour = new Date().getHours()
const hello = hour < 5 ? 'Xayrli tun' : hour < 11 ? 'Xayrli tong' : hour < 18 ? 'Xayrli kun' : 'Xayrli kech'
const started = computed(() => xpTotal.value > 0)
const cur = computed(() => currentChapter.value)
const curVol = computed(() => volByN(cur.value ? cur.value.vol ?? 1 : 1))
const curPr = computed(() => (cur.value ? chapterProgress(cur.value) : null))
const nextEx = computed(() => {
  if (!cur.value) return null
  return cur.value.exercises.find(id => !isDone(id)) || null
})
const fresh = computed(() => !started.value && lastVisit.ch == null) // birinchi marta kelgan
const contHref = computed(() => {
  if (!cur.value || fresh.value) return chHash(0, 0)
  const v = cur.value.vol ?? 1
  return chHash(v, cur.value.num, lastVisit.vol === v && lastVisit.ch === cur.value.num ? lastVisit.sec : null)
})
// o‘quvchining hozirgi darajasi → mos tom
const BOSHLA = [
  { v: 0, i: 'terminal', t: 'Umuman yangiman', d: 'terminal, Git, HTML, CSS' },
  { v: 1, i: 'phone', t: 'HTML va CSS bilaman', d: 'JavaScript, TypeScript, Vue' },
  { v: 2, i: 'server', t: 'Frontend yozaman', d: 'server, API, kirish va ruxsat' },
  { v: 4, i: 'bot', t: 'Dasturchiman, AI kerak', d: 'Claude API, RAG, agentlar' },
]
const volDone = computed(() => VOLUMES.filter(v => vdata[v.n] && volProgress(v.n).pct >= 1).map(v => v.n))
const toTry = () => document.getElementById('sinov')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
const goalPct = computed(() => Math.min(1, todayXp.value / DAILY_GOAL))
// joriy bobga mos simulyatsiyalar, keyin ko‘rilmaganlar
const labPicks = computed(() => {
  const c = started.value ? cur.value : null
  const near = c ? simsOf(c.vol ?? 1, c.num).concat(simsOf(c.vol ?? 1)) : []
  const rest = ['url-sahifa', 'git-branch', 'rag', 'ddos', 'load-balancer', 'flexbox', 'event-loop', 'jwt-refresh', 'indeks'].map(id => SIMS.find(s => s.id === id))
  return [...new Set([...near, ...rest])].sort((a, b) => !!seen[a.id] - !!seen[b.id]).slice(0, c ? 3 : 6)
})
const achList = computed(() => ACHIEVEMENTS.map(a => ({ ...a, got: !!P.ach[a.id] })))
const achGot = computed(() => achList.value.filter(a => a.got).length)
const short = id => (id && id[0] === 't' ? id.slice(id.indexOf(':') + 1) : id)

onMounted(() => {
  if (route.sec === 'yutuqlar') nextTick(() => { const el = document.getElementById('yutuqlar'); el && el.scrollIntoView({ behavior: 'smooth', block: 'start' }) })
})
</script>

<template>
  <div class="page dash">
    <Yol :done="volDone" :cur="started && cur ? cur.vol ?? 1 : null">
      <template v-if="started">
        <h1 class="sm">{{ hello }}{{ profile.name ? ', ' + profile.name : '' }}!</h1>
        <p v-if="cur" class="yl-p">To‘xtagan joyingiz: <b>{{ curVol.title }}, {{ cur.num }}-bob, {{ cur.short }}</b>. {{ curPr.done }}/{{ curPr.total }} mashq bajarilgan. <template v-if="todayXp < DAILY_GOAL">Bugungi maqsadga {{ DAILY_GOAL - todayXp }} XP qoldi.</template><template v-else>Bugungi maqsad bajarildi.</template></p>
        <div class="yl-c">
          <a class="btn btn-pri btn-lg" :href="contHref"><Icon name="play" :size="17" /> Davom ettirish</a>
          <a v-if="nextEx" class="btn btn-lg btn-soft" :href="exHash(nextEx)"><Icon name="terminal" :size="17" /> {{ short(nextEx) }}-mashq</a>
          <a v-if="queue.length" class="btn btn-lg btn-alt" href="#takror"><Icon name="cards" :size="17" /> {{ queue.length }} ta savol</a>
        </div>
      </template>
      <template v-else>
        <h1><span>Noldan</span> <em>dasturchigacha</em></h1>
        <p class="yl-p">Full-stack va AI dasturlash bo‘yicha interaktiv qo‘llanma, o‘zbek tilida. Jarayonni 3D sahnada ko‘rasiz, kodni shu yerda yozib, darrov tekshirasiz.</p>
        <div class="yl-c">
          <a class="btn btn-pri btn-lg" :href="contHref"><Icon name="play" :size="17" /> Boshlash</a>
          <button type="button" class="btn btn-lg btn-soft" @click="toTry">Sinab ko‘rish</button>
        </div>
        <ul class="yl-f"><li><b>{{ VOLUMES.length }}</b> tom</li><li><b>{{ JAMI.ch }}</b> bob</li><li><b>{{ JAMI.ex }}</b> mashq</li><li><b>{{ SIMS.length }}</b> simulyatsiya</li></ul>
      </template>
    </Yol>

    <template v-if="!started">
      <section class="bq" aria-labelledby="bq-h">
        <h2 id="bq-h" class="bs-h">Qayerdan boshlaysiz?</h2>
        <div class="bq-r"><a v-for="b in BOSHLA" :key="b.v" :href="b.v ? volHash(b.v) : chHash(0, 0)" :style="{ '--i': b.v }"><img :src="surat(b.i)" alt="" decoding="async" /><span><b>{{ b.t }}</b><span>{{ b.v }}-tom: {{ b.d }}</span></span><Icon name="arrowR" :size="18" /></a></div>
      </section>

      <section class="qo" aria-labelledby="qo-h">
        <h2 id="qo-h" class="bs-h">Qanday o‘rganasiz</h2>
        <div class="qo-f"><header><h3>Ko‘rasiz</h3><p>“Saqlash” bosilganda so‘rov qayerlardan o‘tadi? Jarayonni o‘ynating, to‘xtating, sahnani aylantiring, soxta token bilan ham sinang.</p></header><FilmPlayer /></div>
        <div id="sinov" class="qo-c"><header><h3>Yozasiz</h3><p>Kod shu sahifada yoziladi va yozishingiz bilan tekshiriladi. Hech narsa o‘rnatilmaydi.</p></header><Sinov /></div>
        <div class="qo-c"><header><h3>Eslab qolasiz</h3><p>Har bobning savollari 1, 3, 7 va 16 kundan keyin qaytib keladi.</p></header><Karta /></div>
      </section>

      <section aria-labelledby="ro-h"><h2 id="ro-h" class="bs-h">Nimalarni o‘rganasiz</h2><Rack fresh /></section>
    </template>
    <template v-else>
      <section class="stn">
        <div :title="`Bugun ${todayXp} XP`"><Ring :value="goalPct" :size="54" :width="7" color="var(--acc)" track="var(--panel2)" /><span><b>{{ todayXp }}<small>/{{ DAILY_GOAL }}</small></b><span>bugungi XP</span></span></div>
        <div><span><b>{{ streak }}</b><span>kun ketma-ket</span></span></div>
        <a href="#mashqlar"><span><b>{{ doneCount }}<small>/{{ JAMI.ex }}</small></b><span>mashq bajarildi</span></span></a>
        <div><span><b>{{ readCount }}<small>/{{ allStudy.length }}</small></b><span>bob o‘qildi</span></span></div>
      </section>
      <Rack />
    </template>

    <section class="card lab-pr">
      <header class="card-h"><h2>Laboratoriya</h2><a class="card-m" href="#lab">Hammasi: {{ SIMS.length }} ta interaktiv simulyatsiya <Icon name="arrowR" :size="13" /></a></header>
      <p class="lab-pr-t">So‘rov, token, indeks yoki AI agent aslida qanday ishlashini bosqichma-bosqich o‘ynating.</p>
      <div class="lab-c">
        <LabCard v-for="s in labPicks" :key="s.id" :s="s" :where="volByN(s.vol).title" :style="{ '--vc': volByN(s.vol).color, '--vb': volByN(s.vol).bg }" />
      </div>
    </section>

    <section v-if="started" class="qo"><div class="qo-f"><header><h3>So‘rov yo‘li</h3><p>“Saqlash” bosilganda so‘rov qayerlardan o‘tadi? Jarayonni o‘ynating, to‘xtating, sahnani aylantiring, soxta token bilan ham sinang.</p></header><FilmPlayer /></div></section>

    <section v-if="started" class="dash-2">
      <div id="yutuqlar" class="card">
        <header class="card-h"><h2>Yutuqlar</h2><span class="card-m">{{ achGot }}/{{ achList.length }} ochilgan</span></header>
        <ul class="ach">
          <li v-for="a in achList" :key="a.id" :class="{ got: a.got }">
            <span class="ach-i"><Icon :name="a.got ? a.icon : 'lock'" :size="20" /></span>
            <b>{{ a.title }}</b><span>{{ a.text }}</span>
          </li>
        </ul>
        <div class="lvls">
          <span v-for="(l, i) in LEVELS" :key="l[1]" class="lvl-chip" :class="{ on: i <= level.idx, cur: i === level.idx }" :title="l[0] + ' XP'">{{ i + 1 }}. {{ l[1] }}</span>
        </div>
      </div>
      <div class="card">
        <header class="card-h"><h2>Faollik</h2><span class="card-m">so‘nggi 14 hafta</span></header>
        <Heatmap />
        <p class="hm-note">Har kuni oz-ozdan: kuniga {{ DAILY_GOAL }} XP — taxminan ikki mashq yoki bitta bob. Seriya kun o‘tkazib yuborilsa noldan boshlanadi.</p>
      </div>
    </section>
  </div>
</template>
