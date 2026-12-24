<script setup>
// Virtual fayl tizimi daraxti: joriy papka va oxirgi buyruqda o‘zgargan fayllar ajratib ko‘rsatiladi.
import { computed, ref, watch } from 'vue'
import Icon from '../../components/Icon.vue'
const props = defineProps({ sh: Object, tick: Number, root: String, perm: Boolean })
const sel = ref(null)
const flash = ref(new Set())
let prev = null
const rows = computed(() => {
  void props.tick
  const sh = props.sh, base = (props.root || '~').replace(/^~/, sh.vars.HOME), out = [], cwd = sh.cwd
  const mode = n => [6, 3, 0].map(s => { const b = (n.m >> s) & 7; return (b & 4 ? 'r' : '-') + (b & 2 ? 'w' : '-') + (b & 1 ? 'x' : '-') }).join('')
  const rec = (p, n, d) => {
    const ks = [...n.c.keys()].filter(k => !(k[0] === '.' && d === 0 && /^\.(gitconfig|bash|ssh$)/.test(k) && k !== '.ssh')).sort((a, b) => (n.c.get(b).t === 'd') - (n.c.get(a).t === 'd') || (a < b ? -1 : 1))
    for (const k of ks) { const c = n.c.get(k), q = p + '/' + k; if (out.length > 60) return; out.push({ q, k, d, t: c.t, x: c.t === 'f' && (c.m & 0o111) > 0, m: mode(c), u: c.u, s: c.t === 'f' ? c.s : c.t === 'l' ? c.to : '', here: q === cwd, n: c.t === 'd' ? c.c.size : 0 }); if (c.t === 'd' && !c.repo && k !== 'node_modules' && (d < 4 || cwd.startsWith(q))) rec(q, c, d + 1) }
  }
  const n = sh.get(base); if (n && n.t === 'd') rec(base, n, 0)
  return { list: out, base, here: cwd === base, out: !cwd.startsWith(base) }
})
watch(() => props.tick, () => {
  const now = new Map(rows.value.list.map(r => [r.q, r.t + r.m + r.s + r.u])), f = new Set(); if (prev) for (const [k, v] of now) if (prev.get(k) !== v) f.add(k); prev = now; flash.value = f
}, { immediate: true })
watch(() => props.sh, () => { prev = null; sel.value = null })
const cur = computed(() => rows.value.list.find(r => r.q === sel.value && r.t === 'f'))
</script>
<template>
  <div class="fv">
    <h5 class="fv-h"><Icon name="folder" :size="14" /> Fayllar <small>{{ rows.base.replace(sh.vars.HOME, '~') }}</small></h5>
    <p v-if="rows.out" class="fv-out">Siz shu daraxtdan tashqaridasiz: <code>{{ sh.cwd }}</code></p>
    <div class="fv-l" role="list">
      <div class="fv-r" :class="{ here: rows.here }" role="listitem"><span class="fv-n"><Icon name="home" :size="14" />{{ rows.base.replace(sh.vars.HOME, '~') }}</span><em v-if="rows.here">siz shu yerdasiz</em></div>
      <TransitionGroup name="fv">
        <div v-for="r in rows.list" :key="r.q" class="fv-r" :class="{ here: r.here, dir: r.t === 'd', hid: r.k[0] === '.', fl: flash.has(r.q), on: sel === r.q }" role="listitem" :style="{ paddingLeft: 12 + r.d * 16 + 16 + 'px' }">
          <button v-if="r.t === 'f'" type="button" class="fv-n" :title="'Ichini ko‘rish: ' + r.k" @click="sel = sel === r.q ? null : r.q"><Icon name="file" :size="13" /><span :class="{ x: r.x }">{{ r.k }}</span></button>
          <span v-else class="fv-n"><Icon :name="r.t === 'l' ? 'external' : 'folder'" :size="13" /><span>{{ r.k }}{{ r.t === 'd' ? '/' : ' → ' + r.s }}</span></span>
          <em v-if="r.here">siz shu yerdasiz</em><code v-else-if="perm" class="fv-p">{{ r.m }}<template v-if="r.u !== sh.user"> {{ r.u }}</template></code>
        </div>
      </TransitionGroup>
      <p v-if="!rows.list.length" class="fv-e">bo‘sh</p>
    </div>
    <div v-if="cur" class="fv-c"><b>{{ cur.k }}</b><pre>{{ cur.s.slice(0, 1500) || '(bo‘sh fayl)' }}</pre></div>
  </div>
</template>
