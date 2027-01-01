<script setup>
// Flexbox va Grid uchun topshiriqlar: qutilarni punktir joyiga tushiring (Flexbox Froggy g‘oyasi)
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
const props = defineProps({ pack: Object })
const emit = defineEmits(['finish'])
const n = ref(0), done = ref({}), hint = ref(false), root = ref(null), ok = ref(false)
const m = computed(() => props.pack.missions[n.value])
const st = ref({})
const over = ref([]) // qutilar nishondan pastga toshsa, sahna osti shuncha uzayadi
const need = ref([]) // tor ekranda nishon sahnaga sig‘masa, sahna bo‘yi o‘sadi
const key = c => c[0] + '.' + c[1]
const init = () => { if (need.value.length) need.value = []; st.value = Object.fromEntries(m.value.ctl.map(c => [key(c), c[3] ?? c[2][0]])); ok.value = false; hint.value = false }
init()
const css = p => p.replace(/[A-Z]/g, x => '-' + x.toLowerCase())
const own = who => Object.fromEntries(m.value.ctl.filter(c => c[0] === who).map(c => [c[1], st.value[key(c)]]))
const boxStyle = computed(() => ({ ...m.value.c, ...own('c') }))
const itemStyle = i => ({ ...(m.value.all || {}), ...(m.value.items[i].s || {}), ...own('*'), ...own('i' + (i + 1)) })
const goalBox = computed(() => ({ ...m.value.c, ...(m.value.goal.c || {}) }))
const goalItem = i => ({ ...(m.value.all || {}), ...(m.value.items[i].s || {}), ...(m.value.goal['*'] || {}), ...(m.value.goal['i' + (i + 1)] || {}) })
const groups = computed(() => { const g = {}; for (const c of m.value.ctl) (g[c[0]] ||= []).push(c); return Object.entries(g).map(([w, l]) => ({ w, sel: w === 'c' ? '.quti' : w === '*' ? '.quti > *' : '.b' + w.slice(1), l })) })
function check() {
  if (!root.value) return
  const hs = [...root.value.querySelectorAll('.ll-g')].map(g => Math.max(m.value.h || 0, ...[...g.children].map(e => e.offsetTop + e.offsetHeight)))
  if (hs.join() !== need.value.join()) { need.value = hs; nextTick(check); return }
  over.value = [...root.value.querySelectorAll('.ll-x')].map(x => { const r = x.querySelector('.ll-r'); return Math.max(0, Math.max(...[...r.children].map(e => e.offsetTop + e.offsetHeight)) - x.offsetHeight) })
  let good = true
  root.value.querySelectorAll('.ll-st').forEach(s => { const a = s.querySelectorAll('.ll-r > .ll-i'), g = s.querySelectorAll('.ll-g > .ll-i'); a.forEach((e, i) => { const x = e.getBoundingClientRect(), y = g[i].getBoundingClientRect(); if (Math.abs(x.left - y.left) > 1.6 || Math.abs(x.top - y.top) > 1.6 || Math.abs(x.width - y.width) > 1.6 || Math.abs(x.height - y.height) > 1.6) good = false }) })
  ok.value = good
  if (good) { done.value = { ...done.value, [n.value]: true }; emit('finish') }
}
watch(st, () => nextTick(check), { deep: true })
const go = i => { n.value = i; init(); nextTick(check) }
let ro; onMounted(() => { check(); if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(() => check()); ro.observe(root.value) } }); onBeforeUnmount(() => ro && ro.disconnect())
const solve = () => { const g = m.value.goal, s = { ...st.value }; for (const c of m.value.ctl) { const v = (g[c[0]] || {})[c[1]]; if (v !== undefined) s[key(c)] = v } st.value = s }
</script>
<template>
  <WidgetFrame :title="pack.title" :intro="pack.intro" :note="pack.note">
    <template #actions><span class="ll-pr">{{ Object.keys(done).length }}/{{ pack.missions.length }}</span></template>
    <div class="ll-n"><button v-for="(x, i) in pack.missions" :key="i" type="button" :class="{ on: i === n, ok: done[i] }" :aria-label="`${i + 1}-topshiriq: ${x.t}`" @click="go(i)"><Icon v-if="done[i] && i !== n" name="check" :size="13" /><template v-else>{{ i + 1 }}</template></button></div>
    <div class="ll-t"><b>{{ m.t }}</b><p v-html="fmt(m.d)"></p></div>
    <div ref="root" class="ll">
      <div class="ll-code">
        <div v-for="g in groups" :key="g.w" class="ll-rule"><span class="ll-sel">{{ g.sel }}</span> {<div v-for="c in g.l" :key="key(c)" class="ll-ln"><label><span>{{ css(c[1]) }}:</span><em><select v-model="st[key(c)]" :class="{ ch: st[key(c)] !== (c[3] ?? c[2][0]) }"><option v-for="v in c[2]" :key="v" :value="v">{{ v }}</option></select>;</em></label></div>}</div>
        <div class="ll-h"><button type="button" class="btn btn-sm" @click="hint = !hint"><Icon name="bulb" :size="14" /> Maslahat</button><button v-if="hint" type="button" class="btn btn-sm btn-soft" @click="solve">Yechimni ko‘rsatish</button></div>
        <p v-if="hint" class="ll-hint" v-html="fmt(m.hint)"></p>
      </div>
      <div class="ll-stages">
        <div v-for="(w, k) in m.w || ['100%']" :key="k" class="ll-st" :class="{ ok }" :style="{ width: w }">
          <div class="ll-x" :style="{ height: (need[k] || m.h) + 'px', marginBottom: (over[k] || 0) + 'px' }">
            <div class="ll-g" aria-hidden="true" :style="goalBox"><div v-for="(x, i) in m.items" :key="i" class="ll-i" :style="goalItem(i)"><span>{{ x.l }}</span></div></div>
            <div class="ll-r" :style="boxStyle"><div v-for="(x, i) in m.items" :key="i" class="ll-i" :class="'k' + (i % 5)" :style="itemStyle(i)"><span>{{ x.l }}</span></div></div>
          </div>
        </div>
      </div>
    </div>
    <div v-if="ok" class="ll-ok"><Icon name="check" :size="17" /><div v-html="fmt(m.done)"></div><button v-if="n < pack.missions.length - 1" type="button" class="btn btn-pri btn-sm" @click="go(n + 1)">Keyingisi</button></div>
    <p v-else class="wd-hint">Punktir — nishon. Rangli qutilar aynan ustiga tushsa, topshiriq bajariladi.</p>
  </WidgetFrame>
</template>
