<script setup>
// Git’ning uch joyi: ish papkasi → index → repo (grafik), kerak bo‘lsa — masofaviy repo.
import { computed, ref, onBeforeUpdate, onUpdated } from 'vue'
import GitGraph from './GitGraph.vue'
import Icon from '../../components/Icon.vue'
import { reduced } from '../player.js'
const props = defineProps({ snap: Object, remote: Object, remoteName: String, peer: Boolean })
defineEmits(['peer'])
const X = { M: ['o‘zgargan', 'm'], A: ['yangi', 'a'], D: ['o‘chirilgan', 'd'], R: ['nomi o‘zgargan', 'r'], U: ['konflikt', 'u'], '?': ['git tanimaydi', 'q'] }
const work = computed(() => { const s = props.snap; if (!s) return []; return [...s.conflicts.map(p => ({ p, x: 'U' })), ...s.unstaged.map(d => ({ p: d.p, x: d.x })), ...s.untracked.map(p => ({ p, x: '?' }))] })
const staged = computed(() => (props.snap ? props.snap.staged : []))
const root = ref(null)
let old = new Map(), oldHead = null
const measure = () => { const m = new Map(); if (!root.value) return m; const o = root.value.getBoundingClientRect(); root.value.querySelectorAll('[data-ff]').forEach(el => { const r = el.getBoundingClientRect(); m.set(el.dataset.ff, { x: r.left - o.left, y: r.top - o.top, w: r.width, el, area: el.dataset.area }) }); return m }
onBeforeUpdate(() => { old = measure(); old.forEach(v => (v.html = v.el.outerHTML)) })
onUpdated(() => {
  const now = measure(), head = props.snap && props.snap.head, moved = head !== oldHead; oldHead = head
  if (reduced() || !root.value) return
  for (const [k, n] of now) { const o = old.get(k); if (o && (o.x !== n.x || o.y !== n.y)) n.el.animate([{ transform: `translate(${o.x - n.x}px,${o.y - n.y}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' }); else if (!o) n.el.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 300 }) }
  // commit bo‘lganda index’dagi fayllar yangi commit nuqtasiga “kiradi”
  const dot = moved && root.value.querySelector('.gg-n.head')
  if (!dot) return
  const o = root.value.getBoundingClientRect(), d = dot.getBoundingClientRect()
  for (const [k, v] of old) if (!now.has(k) && v.area === 's') {
    const t = document.createElement('div'); t.innerHTML = v.html; const el = t.firstElementChild; Object.assign(el.style, { position: 'absolute', left: v.x + 'px', top: v.y + 'px', width: v.w + 'px', margin: 0, zIndex: 5, pointerEvents: 'none' }); el.removeAttribute('data-ff'); root.value.appendChild(el)
    el.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${d.left - o.left - v.x - v.w / 2 + 6}px,${d.top - o.top - v.y}px) scale(.15)`, opacity: .25 }], { duration: 620, easing: 'cubic-bezier(.4,0,.3,1)' }).onfinish = () => el.remove()
  }
})
</script>
<template>
  <div ref="root" class="gv">
    <p v-if="!snap" class="gv-no"><Icon name="branch" :size="20" /> Bu papka hali git repo emas. <code>git init</code> yozing.</p>
    <template v-else>
      <div class="gv-a">
        <section class="gv-w"><h5>Ish papkasi</h5>
          <p v-if="!work.length" class="gv-c">toza</p>
          <span v-for="f in work" :key="f.p" class="gv-f" :class="'x-' + X[f.x][1]" :data-ff="f.p" data-area="w" :title="X[f.x][0]"><Icon name="file" :size="13" />{{ f.p }}<em>{{ X[f.x][0] }}</em></span>
        </section>
        <div class="gv-ar" aria-hidden="true"><span>git add</span><Icon name="arrowR" :size="16" /></div>
        <section class="gv-i"><h5>Index <small>(staging)</small></h5>
          <p v-if="!staged.length" class="gv-c">bo‘sh</p>
          <span v-for="f in staged" :key="f.p" class="gv-f on" :class="'x-' + X[f.x][1]" :data-ff="f.p" data-area="s" :title="X[f.x][0]"><Icon name="file" :size="13" />{{ f.p }}<em>{{ X[f.x][0] }}</em></span>
        </section>
      </div>
      <div class="gv-st"><span v-if="snap.op" class="gv-op">{{ { merge: 'MERGE', rebase: 'REBASE', 'cherry-pick': 'CHERRY-PICK', revert: 'REVERT' }[snap.op] }} davom etmoqda</span><span v-if="snap.bisect" class="gv-op">BISECT</span><span v-if="snap.stash" class="gv-sh"><Icon name="layersS" :size="13" /> stash: {{ snap.stash }}</span></div>
      <div class="gv-g" :class="{ two: remote }">
        <GitGraph :snap="snap" :title="remote ? 'Sizning repo’ngiz' : 'Tarix (commitlar)'" />
        <div v-if="remote" class="gv-rm">
          <GitGraph :snap="remote" :title="remoteName || 'GitHub (origin)'" compact empty="Bo‘sh repo — hali push qilinmagan" />
          <button v-if="peer" type="button" class="btn btn-sm" @click="$emit('peer')"><Icon name="user" :size="14" /> Hamkasb push qildi</button>
        </div>
      </div>
    </template>
  </div>
</template>
