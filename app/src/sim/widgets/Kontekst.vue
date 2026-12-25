<script setup>
// Kontekst oynasi: nima joy egallaydi, qachon siqiladi
import { ref, computed } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const CAP = 200
const KIND = {
  sys: ['Tizim ko‘rsatmasi va asboblar', 'var(--muted)'], md: ['CLAUDE.md', 'var(--v5)'], mcp: ['MCP asboblari', 'var(--v4)'],
  chat: ['Suhbat', 'var(--blue)'], file: ['O‘qilgan fayllar', 'var(--amber)'], log: ['Buyruq natijalari', 'var(--coral)'], sum: ['Xulosa', 'var(--v2)'],
}
const START = [{ k: 'sys', n: 14, l: 'tizim' }, { k: 'md', n: 4, l: 'CLAUDE.md' }]
const items = ref([...START, { k: 'chat', n: 1, l: 'savol' }])
const say = ref('Suhbat boshlandi. Hali hech narsa so‘ramagan bo‘lsangiz ham, umumiy ko‘rsatma, asboblar ro‘yxati va CLAUDE.md joy oldi.')
let id = 1
const used = computed(() => items.value.reduce((a, x) => a + x.n, 0))
const pct = computed(() => used.value / CAP * 100)
const by = computed(() => { const o = {}; for (const x of items.value) o[x.k] = (o[x.k] || 0) + x.n; return Object.entries(o).map(([k, n]) => ({ k, n, t: KIND[k][0], c: KIND[k][1] })) })
const C3 = { sys: 'gray', md: 'cyan', mcp: 'violet', chat: 'blue', file: 'amber', log: 'coral', sum: 'green' }, blocks = computed(() => { const H = 4.6, o = [{ id: 'glass', p: [0, .1, 0], z: [3.3, H + .1, 2.4], c: 'body', o: .13, sh: false, rd: .06 }, { id: 'base', p: [0, 0, 0], z: [3.8, .12, 2.9], c: 'body2' }, { id: 'lim', p: [0, .12 + H * .92, 0], z: [3.42, .035, 2.52], c: 'coral', o: .8, l: 'siqish chegarasi', lc: 'bad sm', lx: 2.7, la: .5, sh: false }]; let y = .13
  items.value.forEach((x, i) => { const h = Math.max(.05, x.n / CAP * H); o.push({ id: 'i' + (x.id || 'b' + i), p: [0, y, 0], z: [2.9, h - .02, 2.0], c: C3[x.k], from: 3.4, k: 3, rd: .04, l: h > .2 ? `${x.l} · ${x.n}k` : null, la: .5, lc: 'inv sm', lz: 1.05 }); y += h }); return o })
function add(k, n, l, msg) {
  emit('finish')
  items.value.push({ k, n, l, id: ++id })
  say.value = msg
  if (used.value > CAP * .92) compact(true)
}
function compact(auto) {
  const keep = items.value.filter(x => ['sys', 'md', 'mcp'].includes(x.k))
  const last = items.value.filter(x => !['sys', 'md', 'mcp'].includes(x.k)).slice(-1)
  items.value = [...keep, { k: 'sum', n: 6, l: 'suhbat xulosasi', id: ++id }, ...last]
  say.value = auto ? 'Joy tugadi va suhbat **o‘zi ixchamlandi**: eski xabarlar o‘rniga qisqa xulosa qoldi. Mayda gaplar yo‘qolishi mumkin, muhimini CLAUDE.md ga yozib qo‘ying.' : '**/compact** — eskisi qisqa xulosaga aylandi. Nimani saqlab qolishni aytsa bo‘ladi: `/compact API o‘zgarishlariga e’tibor ber`.'
  emit('finish')
}
const A = [
  ['chat', 2, 'savol-javob', '+ Savol-javob', 'Oddiy savol kam joy oladi. Lekin butun suhbat **har safar qaytadan yuboriladi**.'],
  ['file', 12, 'tasks.service.ts + 5 fayl', '+ 6 ta fayl o‘qish', 'O‘qilgan fayl suhbatda qoladi. Keraksizi o‘qilsa, oxirigacha joy egallab turadi.'],
  ['log', 24, 'test logi', '+ Test logi (24k)', 'Uzun jurnal eng ko‘p joy yeydi. Faqat xatolarni ko‘rsatadigan buyruq bering: `pnpm test --reporter=dot`.'],
  ['mcp', 15, 'yana bir MCP server', '+ MCP server', 'Ulangan har MCP serverning asboblari **har so‘rovda** joy oladi, ishlatilmasa ham.'],
]
function sub() { items.value.push({ k: 'chat', n: 1, l: 'subagent xulosasi', id: ++id }); say.value = 'Yordamchi agent 70 ming tokenni **o‘zining alohida suhbatida** o‘qidi, bu yerga faqat qisqa xulosasi keldi.'; emit('finish') }
function clear() { items.value = [...START, { k: 'chat', n: 1, l: 'yangi savol', id: ++id }]; say.value = '**/clear** — toza boshlash. Yangi vazifa boshlaganda shu qulay.'; emit('finish') }
</script>
<template>
  <WidgetFrame title="Agent xotirasi nimaga ketadi (kontekst)" :intro="`**Kontekst** — agent hozir ko‘rib turgan hamma narsa. Joyi cheklangan (bu yerda ${CAP} ming token). Tugmalarni bosib, qaysi ish ko‘p joy olishini ko‘ring. To‘lsa, eskisi qisqa xulosaga aylantiriladi.`" note="Raqamlar taxminiy. O‘z suhbatingizdagi haqiqiy holatni `/context` buyrug‘i ko‘rsatadi.">
    <Blocks3D :items="blocks" :h="380" :az="-.5" :el=".32" :floor=".9" :pad="{ x: 60, t: 14, b: 10 }" label="Kontekst oynasi: qatlamlar to‘lib boradi, 3D" />
    <div class="kx-bar" role="img" :aria-label="`${Math.round(pct)}% to‘la`"><TransitionGroup name="kx"><i v-for="(x, i) in items" :key="x.id || 'b' + i" :style="{ width: x.n / CAP * 100 + '%', background: KIND[x.k][1] }" :title="`${x.l}: ${x.n}k`"></i></TransitionGroup><b class="kx-w" :style="{ left: '92%' }"></b></div>
    <div class="kx-n"><b :class="{ bad: pct > 80 }">{{ used }}k / {{ CAP }}k</b> · {{ Math.round(pct) }}%<span v-if="pct > 60"> · sifat pasayishi mumkin</span></div>
    <div class="kx-a">
      <button v-for="a in A" :key="a[2]" type="button" class="btn btn-soft btn-sm" @click="add(a[0], a[1], a[2], a[4])">{{ a[3] }}</button>
      <button type="button" class="btn btn-sm" @click="sub">Subagentga berish</button>
      <button type="button" class="btn btn-sm" @click="compact(false)">/compact</button>
      <button type="button" class="btn btn-sm" @click="clear">/clear</button>
    </div>
    <p class="wd-say" v-html="fmt(say)"></p>
    <ul class="kx-l"><li v-for="b in by" :key="b.k"><i :style="{ background: b.c }"></i>{{ b.t }} <b>{{ b.n }}k</b></li></ul>
  </WidgetFrame>
</template>
