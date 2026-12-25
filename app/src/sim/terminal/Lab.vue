<script setup>
import { inject as inj } from 'vue'
import Mini from '../three/Mini.vue'
const sid = inj('simId', () => '')
// Terminal laboratoriyasi: topshiriqlar + terminal + jonli ko‘rinish (fayllar daraxti yoki git grafigi).
import { ref, computed, shallowRef, watch, nextTick } from 'vue'
import '../../runner/shell.js'
import '../../runner/git-emu.js'
import Term from './Term.vue'
import GitView from './GitView.vue'
import FsView from './FsView.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
import { delta } from './gitview.js'
import { boot, context } from './pack.js'
const props = defineProps({ scene: Object })
const emit = defineEmits(['finish'])
const P = props.scene, KEY = 'fq-term:' + P.id
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] } }
const ok = ref(new Set(read()))
const cur = ref(Math.max(0, P.tasks.findIndex(t => !ok.value.has(t.t))))      // -1 — erkin rejim
const task = computed(() => P.tasks[cur.value] || null)
const sh = shallowRef(null), tick = ref(0), snap = shallowRef(null), remote = shallowRef(null), said = ref([]), won = ref(false), help = ref(0), term = ref(null), log = []
let peers = 0
function refresh() {
  const s = sh.value; tick.value++
  if (P.view === 'git') { const R = s.git.find(); snap.value = s.git.snap(); const u = P.remote && R && R.cfg['remote.origin.url'], X = u && remoteOf(s, u); remote.value = P.remote ? (X ? s.git.snap(X) : null) : null }
}
const remoteOf = (s, u) => s.git.remotes[u.replace(/^(?:https?:\/\/|ssh:\/\/)?(?:[\w.-]+@)?/, '').replace(':', '/').replace(/\.git$/, '')]
function start(i) {
  cur.value = i; won.value = false; help.value = 0; said.value = []; log.length = 0; peers = 0
  sh.value = boot(P, i); if (P.view === 'git') snap.value = null; refresh()
}
start(cur.value)
const hello = computed(() => (cur.value < 0 ? 'Erkin rejim: istalgan buyruqni sinang. Bu virtual kompyuter — hech narsa buzilmaydi.' : P.hello || ''))
function ran(e) {
  const before = snap.value; refresh()
  if (P.view === 'git') said.value = delta(before, snap.value)
  log.push({ cmd: e.cmd, code: e.res.code, out: e.res.out, err: e.res.err, seen: (e.seen || []).map(a => a.join(' ')) })
  if (task.value && !won.value && task.value.ok(context(sh.value, log, snap.value))) win()
}
function win() {
  won.value = true; const s = new Set(ok.value); s.add(task.value.t); ok.value = s
  try { localStorage.setItem(KEY, JSON.stringify([...s])) } catch { /* xotira yo‘q */ }
  if (s.size >= Math.min(3, P.tasks.length)) emit('finish')
}
const next = () => { start(cur.value + 1 < P.tasks.length ? cur.value + 1 : -1); nextTick(() => term.value && term.value.focus()) }
function peer() { const l = P.peers || []; if (!l.length) return; const x = l[peers++ % l.length], s = sh.value, before = snap.value; s.clock += 45; s.git.peer(P.remote, typeof x.files === 'function' ? x.files(peers) : x.files, x.msg, x); refresh(); said.value = [`Hamkasbingiz GitHub’ga push qildi: “${x.msg}”. Sizning repo’ngizda hali hech narsa o‘zgarmadi — \`git fetch\` qilib ko‘ring.`]; void before }
const show = () => { help.value = 2; term.value.stop(); start(cur.value); help.value = 2; nextTick(() => term.value.type(task.value.sol)) }
watch(cur, () => {})
const pct = computed(() => P.tasks.filter(t => ok.value.has(t.t)).length)
</script>
<template>
  <div class="sim tl" :class="'v-' + P.view">
    <header class="sim-h">
      <Mini v-if="sid()" :id="sid()" /><div class="sim-ttl"><span class="sim-tag tl-tag"><Icon name="terminal" :size="13" /> Terminal</span><b>{{ P.title }}</b></div>
      <div class="tl-n" role="tablist" aria-label="Topshiriqlar">
        <button v-for="(t, i) in P.tasks" :key="t.t" type="button" role="tab" :aria-selected="cur === i" :title="`${i + 1}. ${t.t}`" :class="{ on: cur === i, ok: ok.has(t.t) }" @click="start(i)"><Icon v-if="ok.has(t.t) && cur !== i" name="check" :size="12" :stroke="3.2" /><template v-else>{{ i + 1 }}</template></button>
        <button type="button" role="tab" :aria-selected="cur < 0" class="tl-free" :class="{ on: cur < 0 }" @click="start(-1)">Erkin</button>
      </div>
    </header>
    <section class="tl-m" :class="{ won }" aria-live="polite">
      <template v-if="task">
        <div class="tl-mt"><small>{{ cur + 1 }}/{{ P.tasks.length }} · {{ pct }} ta bajarildi</small><h4>{{ task.t }}</h4><p v-html="fmt(task.d)"></p></div>
        <div v-if="won" class="tl-w"><p><Icon name="check" :size="16" :stroke="3" /> <span v-html="fmt(task.done || 'To‘g‘ri!')"></span></p><button type="button" class="btn btn-pri btn-sm" @click="next">{{ cur + 1 < P.tasks.length ? 'Keyingi topshiriq' : 'Erkin rejim' }} <Icon name="arrowR" :size="14" /></button></div>
        <div v-else class="tl-hp">
          <p v-if="help > 0" class="tl-hint" v-html="fmt(task.hint)"></p>
          <button v-if="help < 1" type="button" class="btn btn-sm" @click="help = 1"><Icon name="bulb" :size="14" /> Maslahat</button>
          <button v-if="help > 0" type="button" class="btn btn-sm" @click="show"><Icon name="play" :size="14" /> Yechimni bajarib ko‘rsat</button>
          <button type="button" class="btn btn-sm btn-ghost" title="Shu topshiriqni boshidan" @click="start(cur)"><Icon name="reset" :size="14" /> Boshidan</button>
        </div>
      </template>
      <template v-else><div class="tl-mt"><h4>Erkin rejim</h4><p v-html="fmt(P.free || 'Istalgan buyruqni sinang. Xato qilishdan qo‘rqmang: hammasi virtual, “Boshidan” tugmasi hamma narsani qaytaradi.')"></p></div><div class="tl-hp"><button type="button" class="btn btn-sm" @click="start(-1)"><Icon name="reset" :size="14" /> Boshidan</button></div></template>
    </section>
    <div class="tl-g">
      <Term ref="term" :sh="sh" :hello="hello" @ran="ran" @change="refresh" />
      <div class="tl-v">
        <GitView v-if="P.view === 'git'" :snap="snap" :remote="remote" :peer="!!P.peers" @peer="peer" />
        <FsView v-else :sh="sh" :tick="tick" :root="P.root" :perm="P.perm" />
        <ul v-if="P.view === 'git' && said.length" class="tl-s"><li v-for="s in said" :key="s" v-html="fmt(s)"></li></ul>
      </div>
    </div>
  </div>
</template>
