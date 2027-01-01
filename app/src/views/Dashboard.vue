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
import { route, chHash, exHash } from '../lib/router.js'
import { volByN } from '../lib/volumes.js'
import {
  P, profile, vdata, chapterProgress, currentChapter, lastVisit, xpTotal, level, todayXp, DAILY_GOAL,
  streak, doneCount, readCount, allStudy, ACHIEVEMENTS, LEVELS, isDone,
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
const goalPct = computed(() => Math.min(1, todayXp.value / DAILY_GOAL))
// joriy bobga mos simulyatsiyalar, keyin ko‘rilmaganlar
const labPicks = computed(() => {
  const c = cur.value
  const near = c ? simsOf(c.vol ?? 1, c.num).concat(simsOf(c.vol ?? 1)) : []
  const rest = ['flexbox', 'git-branch', 'url-sahifa', 'event-loop', 'load-balancer', 'jwt-refresh', 'indeks', 'rag'].map(id => SIMS.find(s => s.id === id))
  return [...new Set([...near, ...rest])].sort((a, b) => !!seen[a.id] - !!seen[b.id]).slice(0, 3)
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
    <section class="ho">
      <h1 class="ho-t"><template v-if="started">{{ hello }}{{ profile.name ? ', ' + profile.name : '' }}!</template><template v-else>Saytni <em>ichidan</em> ko‘ring</template></h1>
      <div class="ho-r">
        <p v-if="started && cur" class="ho-p">To‘xtagan joyingiz: <b>{{ curVol.title }}, {{ cur.num }}-bob, {{ cur.short }}</b>. {{ curPr.done }}/{{ curPr.total }} mashq bajarilgan. <template v-if="todayXp < DAILY_GOAL">Bugungi maqsadga {{ DAILY_GOAL - todayXp }} XP qoldi.</template><template v-else>Bugungi maqsad bajarildi.</template></p>
        <p v-else class="ho-p">So‘rov, server, baza va AI ichida nima bo‘lishini o‘zingiz aylantirib, to‘xtatib, sekinlatib ko‘rasiz. Kod ham shu yerda yoziladi va tekshiriladi.</p>
        <div class="dh-cta">
          <a class="btn btn-pri btn-lg" :href="contHref"><Icon name="play" :size="17" /> {{ started ? 'Davom ettirish' : 'Boshlash' }}</a>
          <a v-if="fresh" class="btn btn-lg btn-soft" href="#tom-1">Terminal va Git’ni bilaman</a>
          <a v-else-if="nextEx" class="btn btn-lg btn-soft" :href="exHash(nextEx)"><Icon name="terminal" :size="17" /> {{ short(nextEx) }}-mashq</a>
          <a v-if="queue.length" class="btn btn-lg" href="#takror"><Icon name="cards" :size="17" /> {{ queue.length }} ta savol</a>
        </div>
      </div>
    </section>

    <FilmPlayer v-if="!started" />
    <Rack />
    <section class="stn">
      <div :title="`Bugun ${todayXp} XP`"><Ring :value="goalPct" :size="54" :width="7" color="var(--acc)" track="var(--panel2)" /><span><b>{{ todayXp }}<small>/{{ DAILY_GOAL }}</small></b><span>bugungi XP</span></span></div>
      <div><span><b>{{ streak }}</b><span>kun ketma-ket</span></span></div>
      <a href="#mashqlar"><span><b>{{ doneCount }}<small>/{{ JAMI.ex }}</small></b><span>mashq bajarildi</span></span></a>
      <div><span><b>{{ readCount }}<small>/{{ allStudy.length }}</small></b><span>bob o‘qildi</span></span></div>
    </section>
    <FilmPlayer v-if="started" />

    <section class="card lab-pr">
      <header class="card-h"><h2>Laboratoriya</h2><a class="card-m" href="#lab">Hammasi: {{ SIMS.length }} ta interaktiv simulyatsiya <Icon name="arrowR" :size="13" /></a></header>
      <p class="lab-pr-t">So‘rov, token, indeks yoki AI agent aslida qanday ishlashini bosqichma-bosqich o‘ynating.</p>
      <div class="lab-c">
        <LabCard v-for="s in labPicks" :key="s.id" :s="s" :where="volByN(s.vol).title" :style="{ '--vc': volByN(s.vol).color, '--vb': volByN(s.vol).bg }" />
      </div>
    </section>

    <section class="dash-2">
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
