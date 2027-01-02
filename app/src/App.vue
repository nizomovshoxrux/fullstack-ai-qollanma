<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import Sidebar from './components/Sidebar.vue'
import Topbar from './components/Topbar.vue'
import SearchPalette from './components/SearchPalette.vue'
import TryDrawer from './components/TryDrawer.vue'
import { runnable } from './lib/playground.js'
import Toasts from './components/Toasts.vue'
import Confetti from './components/Confetti.vue'
import Icon from './components/Icon.vue'
import Logo from './components/Logo.vue'
import Dashboard from './views/Dashboard.vue'
import VolumeView from './views/VolumeView.vue'
import ChapterView from './views/ChapterView.vue'
import ExercisesView from './views/ExercisesView.vue'
import PlaygroundView from './views/PlaygroundView.vue'
import LeaderboardView from './views/LeaderboardView.vue'
import LabView from './views/LabView.vue'
import ReviewView from './review/ReviewView.vue'
import GlossaryView from './views/GlossaryView.vue'
import AccountModal from './components/AccountModal.vue'
import { BACKEND, auth, initAuth } from './lib/backend.js'
import { route, VT } from './lib/router.js'
import { content, contentError, loadVolume, startSync, checkAchievements, profile, lastVisit } from './lib/store.js'
import { VOLUMES } from './lib/volumes.js'
import { queue } from './lib/srs.js'

const menu = ref(false)
const search = ref(false)
const tryState = reactive({ open: false, code: '', lang: 'js', db: '' })

const view = computed(() => ({ chapter: ChapterView, exercises: ExercisesView, playground: PlaygroundView, volume: VolumeView, lab: LabView, review: ReviewView, glossary: GlossaryView, ...(BACKEND ? { leaderboard: LeaderboardView } : {}) }[route.name] || Dashboard))
const viewKey = computed(() => route.name + (route.name === 'chapter' ? '-' + route.vol + '-' + route.ch : route.name === 'volume' ? '-' + route.vol : route.name === 'lab' ? '-' + (route.sim || '') : ''))

watch(() => [route.name, route.ch, route.vol, route.sim], ([n, , , s], old) => {
  menu.value = false
  if (n !== 'chapter' && !(old && old[0] === n && old[3] === s)) window.scrollTo({ top: 0 })
})

function focusMain() { const m = document.getElementById('main'); m && m.focus() }
function onKey(e) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); search.value = !search.value; return }
  const tag = (e.target.tagName || '').toLowerCase()
  if (e.key === '/' && !['input', 'textarea', 'select'].includes(tag) && !e.target.isContentEditable) { e.preventDefault(); search.value = true }
  if (e.key === 'Escape') { menu.value = false }
}
function onDocClick(e) {
  const b = e.target.closest && e.target.closest('.code .copy, .code .try')
  if (!b) return
  const pre = b.closest('.code').querySelector('pre')
  const text = (pre ? pre.textContent : '').replace(/\n$/, '')
  if (b.classList.contains('copy')) {
    const done = ok => { b.textContent = ok ? 'Nusxalandi' : 'Nusxalanmadi'; b.classList.toggle('ok', ok); setTimeout(() => { b.textContent = 'Nusxa'; b.classList.remove('ok') }, 1400) }
    try { navigator.clipboard.writeText(text).then(() => done(true), () => done(false)) } catch { done(false) }
  } else {
    tryState.lang = b.dataset.lang || 'js'
    tryState.code = runnable(text, tryState.lang) + (b.dataset.more ? '\n\n' + b.dataset.more : '')
    tryState.db = b.dataset.db || ''
    tryState.open = true
  }
}
/** 3D sahna tayyor bo‘lishini kutadi. Foydalanuvchi boshqa sahifa yoki qidiruvni ochsa yoki 8 soniya o‘tsa — kutmaydi */
const sahnadanKeyin = () => new Promise(done => {
  const stop = watch(() => [route.name, search.value], ok), t = setTimeout(ok, 8000)
  function ok() { stop(); clearTimeout(t); removeEventListener('sahna-tayyor', ok); done() }
  addEventListener('sahna-tayyor', ok)
})
onMounted(async () => {
  window.addEventListener('keydown', onKey)
  document.addEventListener('click', onDocClick)
  // hisob va progress sinxroni tomlarni ham, 3D sahnani ham kutmaydi
  const synced = (BACKEND ? initAuth() : Promise.resolve()).then(startSync)
  if (route.vol != null && route.vol !== 1) loadVolume(route.vol)
  await loadVolume(1)
  // Qolgan tomlar orqa fonda yuklanadi: qidiruv, takrorlash va umumiy hisob ularni ko‘radi. Bosh sahifada avval 3D sahna yuklansin.
  if (lastVisit.vol) loadVolume(lastVisit.vol)
  if (route.name === 'home') await sahnadanKeyin()
  await Promise.all(VOLUMES.filter(v => v.file && v.n !== 1).map(v => loadVolume(v.n)))
  checkAchievements()
  synced.then(checkAchievements)
})
onBeforeUnmount(() => { window.removeEventListener('keydown', onKey); document.removeEventListener('click', onDocClick) })
</script>

<template>
  <div class="app" :class="{ 'menu-open': menu }">
    <a class="skip" href="#main" @click.prevent="focusMain">Asosiy qismga o‘tish</a>
    <Sidebar v-if="content" :open="menu" @close="menu = false" />
    <div v-else class="sbar sb-ghost"></div>
    <Transition name="fade"><div v-if="menu" class="sb-bg" @click="menu = false"></div></Transition>
    <div class="main">
      <Topbar @menu="menu = !menu" @search="search = true" />
      <main id="main" tabindex="-1">
        <div v-if="!content" class="boot">
          <Logo run />
          <p v-if="!contentError">Qo‘llanma yuklanmoqda…</p>
          <p v-else>Qo‘llanmani yuklab bo‘lmadi. Sahifani yangilang.</p>
        </div>
        <Transition v-else name="page" :css="!VT" :mode="VT ? undefined : 'out-in'">
          <component :is="view" :key="viewKey" />
        </Transition>
      </main>
      <footer v-if="content" class="foot">
        <span>Qo‘llanma: full-stack va AI, {{ VOLUMES.length }} tom. Ma’lumotlar 2026-yil dekabr holatiga mos.</span>
        <span class="foot-s"><Icon :name="profile.synced ? 'check' : 'server'" :size="13" /> {{ profile.synced ? 'Progress hisobingizda saqlanadi' : 'Progress shu brauzerda saqlanadi' }}<template v-if="BACKEND && !auth.user"> · <button class="btn btn-ghost btn-sm" type="button" @click="auth.modal = true">Hisobga kirish</button></template></span>
      </footer>
    </div>
    <nav v-if="content" class="tabbar" aria-label="Pastki menyu">
      <a href="#" :class="{ on: route.name === 'home' }"><Icon name="home" :size="20" /><span>Bosh</span></a>
      <button type="button" :class="{ on: route.name === 'chapter' || route.name === 'volume' }" @click="menu = true"><Icon name="book" :size="20" /><span>Tomlar</span></button>
      <a href="#mashqlar" :class="{ on: route.name === 'exercises' }"><Icon name="grid" :size="20" /><span>Mashqlar</span></a>
      <a href="#lab" :class="{ on: route.name === 'lab' }"><Icon name="flask" :size="20" /><span>Lab</span></a>
      <a href="#takror" :class="{ on: route.name === 'review' }"><Icon name="cards" :size="20" /><span>Takror</span><em v-if="queue.length">{{ queue.length }}</em></a>
    </nav>
    <SearchPalette :open="search" @close="search = false" />
    <TryDrawer :open="tryState.open" :code="tryState.code" :lang="tryState.lang" :db="tryState.db" @close="tryState.open = false" />
    <AccountModal v-if="BACKEND" />
    <Toasts />
    <Confetti />
  </div>
</template>
