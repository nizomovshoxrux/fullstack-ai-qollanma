<script setup>
/* Stoyka: har tom — bitta blok, har bob — disk uyasi. Chiroq: yashil — bob tugagan, sariq — boshlangan. Uya bosilsa, bob ochiladi. */
import { ref, computed } from 'vue'
import { VOLUMES } from '../lib/volumes.js'
import { vdata, stationsOf, chapterProgress, currentChapter, volProgress } from '../lib/store.js'
import JAMI from '../lib/jami.json'
defineProps({ fresh: Boolean }) // hali boshlamagan odamga foiz emas, mashqlar soni ko‘rsatiladi
import { chHash, volHash } from '../lib/router.js'
const rows = computed(() => VOLUMES.map(v => {
  const cur = currentChapter.value, pr = vdata[v.n] ? volProgress(v.n) : null
  const bays = stationsOf(v.n).map(s => { const p = s.ch ? chapterProgress(s.ch) : null; return { num: s.num, t: s.short, href: v.file ? chHash(v.n, s.num) : null, p: p ? p.pct : 0, c: !p ? (v.file ? '' : 'na') : p.complete ? 'done' : p.pct > 0 ? 'part' : '', here: !!(cur && s.ch && (cur.vol ?? 1) === v.n && cur.num === s.num), m: p && p.total ? `${p.done}/${p.total} mashq` : '' } })
  return { ...v, bays, pct: pr ? Math.round(pr.pct * 100) : 0 }
}))
const tip = ref(null)
function show(e, v, b) { const r = e.currentTarget.getBoundingClientRect(), x = Math.max(12, Math.min(innerWidth - 250, r.left + r.width / 2 - 110)); tip.value = { b, v, x, y: r.top - 14 } }
function move(e) { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--mx', e.clientX - r.left + 'px'); e.currentTarget.style.setProperty('--my', e.clientY - r.top + 'px') }
</script>
<template>
  <div class="rack" role="list" aria-label="Tomlar" @pointerleave="tip = null">
    <div v-for="(v, i) in rows" :key="v.n" class="ru plate" role="listitem" :style="{ '--i': i }" @pointermove="move">
      <a class="ru-e" :href="volHash(v.n)" tabindex="-1" aria-hidden="true">{{ v.n }}</a>
      <a class="ru-n" :href="volHash(v.n)"><b>{{ v.title }}</b><span>{{ v.sub }}</span></a>
      <div class="bays">
        <component :is="b.href ? 'a' : 'span'" v-for="b in v.bays" :key="b.num" class="bay" :class="[b.c, { here: b.here }]" :href="b.href" :style="{ '--p': b.p }" :aria-label="`${v.n}-tom, ${b.num}-bob: ${b.t}`" @pointerenter="show($event, v, b)" @pointerleave="tip = null" @focus="show($event, v, b)" @blur="tip = null"><i></i></component>
      </div>
      <a class="ru-p" :href="volHash(v.n)" tabindex="-1" aria-hidden="true"><template v-if="fresh"><b>{{ v.bays.length }} <small>bob</small></b><span>{{ JAMI.vols[v.n][1] }} mashq</span></template><template v-else><b>{{ v.pct }}%</b><span>{{ v.bays.length }} bob</span></template></a>
    </div>
    <Teleport to="body"><div v-if="tip" class="tip" :style="{ transform: `translate(${tip.x}px, ${tip.y}px) translateY(-100%)` }">{{ tip.b.num }}. {{ tip.b.t }}<small>{{ tip.b.here ? 'Siz shu yerdasiz' : tip.v.title }}<template v-if="tip.b.m"> · {{ tip.b.m }}</template></small></div></Teleport>
  </div>
</template>
