<script setup>
// Avtorizatsiya matritsasi: bitta tekshiruvni o‘chiring — qaysi eshiklar ochilib qoladi
import { reactive, ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const WHO = [{ id: 'aziz', n: 'Aziz', role: 'owner', org: 'A' }, { id: 'malika', n: 'Malika', role: 'member', org: 'A' }, { id: 'sardor', n: 'Sardor', role: 'viewer', org: 'A' }, { id: 'bek', n: 'Bekzod', role: 'admin', org: 'B' }, { id: 'anon', n: 'Anonim', role: null, org: null }]
const T = { t_1: { org: 'A', who: 'malika' }, t_2: { org: 'A', who: 'aziz' } }
const ACT = [['GET', 'read', 't_1'], ['PATCH', 'update', 't_1'], ['PATCH', 'update', 't_2'], ['DELETE', 'delete', 't_1']]
const CAN = { viewer: ['read'], member: ['read', 'update'], admin: ['read', 'update', 'delete'], owner: ['read', 'update', 'delete'] }
const on = reactive({ authn: true, tenant: true, role: true, object: true })
const CH = [['authn', 'Kirganmi?', 'token tekshiruvi', 'API2: autentifikatsiya buzilgan'], ['tenant', 'Shu tashkilotdanmi?', 'WHERE org_id = …', 'API1: BOLA — begona tashkilotning vazifasi ochilib qoldi'], ['role', 'Roli ruxsat beradimi?', 'permissions', 'API5: BFLA — roli yetmaydigan ishni qildi'], ['object', 'Vazifa unikimi?', 'assignee / creator', 'API1: BOLA — hamkasbining vazifasini o‘zgartirdi']]
function run(u, a, k, c) { // qadamlar: [tekshiruv, natija: ok | no | skip]
  const t = T[a[2]], st = []; let code = 200
  const chk = (id, pass, bad) => { if (code !== 200) return; if (!c[id]) { st.push([id, 'gap', pass]); return } st.push([id, pass ? 'ok' : 'no', pass]); if (!pass) code = bad }
  chk('authn', !!u.role, 401); chk('tenant', u.org === t.org, 404); chk('role', (CAN[u.role] || []).includes(a[1]), 403)
  chk('object', a[1] !== 'update' || u.role !== 'member' || t.who === u.id, 403)
  return { code, st }
}
const FULL = { authn: true, tenant: true, role: true, object: true }
const grid = computed(() => WHO.map(u => ACT.map(a => { const r = run(u, a, 0, on), w = run(u, a, 0, FULL); return { ...r, want: w.code, leak: r.code === 200 && w.code !== 200, miss: w.st.find(s => s[1] === 'no') } })))
const leaks = computed(() => grid.value.flat().filter(x => x.leak).length)
const sel = ref([1, 2]), cell = computed(() => grid.value[sel.value[0]][sel.value[1]]), su = computed(() => WHO[sel.value[0]]), sa = computed(() => ACT[sel.value[1]])
const say = computed(() => {
  const c = cell.value, who = `**${su.value.n}**${su.value.role ? ` (${su.value.role}, ${su.value.org} tashkilot)` : ''} — \`${sa.value[0]} /tasks/${sa.value[2]}\``
  if (c.leak) { const m = CH.find(x => x[0] === c.miss[0]); return `${who}: server **bajardi** (200), aslida ${c.want} qaytarishi kerak edi. Sababi: “${m[1]}” tekshiruvi o‘chiq (${m[3]}).` }
  const t = { 200: 'ruxsat bor.', 401: '401 — kim ekanini bilmaymiz.', 404: '404 — boshqa tashkilotning vazifasi. “Mumkin emas” desak, bunday vazifa borligini aytib qo‘yamiz, shuning uchun “topilmadi” deymiz.', 403: '403 — vazifani ko‘ra oladi, lekin bu ishni qilishga ruxsati yo‘q.' }
  return `${who}: ${t[c.code]}`
})
// 3D: baland qulfli blok — yopiq eshik, past yashil — ruxsat, qizil va xato belgisi — ochilib qolgan eshik
const items = computed(() => { const o = [], X = j => (j - 1.5) * 1.75, Z = i => (i - 2) * 1.42
  grid.value.forEach((row, i) => { row.forEach((c, j) => { const id = `${i}-${j}`, me = sel.value[0] === i && sel.value[1] === j, open = c.code === 200; o.push({ id: 'c' + id, p: [X(j), 0, Z(i)], z: [1.4, open ? .16 : .8, .85], c: c.leak ? 'coral' : open ? 'green' : 'gray', g: c.leak ? .35 : me ? .2 : 0, pick: true, k: 4, l: c.leak ? 'ochiq!' : String(c.code), lc: c.leak ? 'bad' : me ? 'on' : 'sm', la: .5, ly: open ? .08 : .4, stay: true }); if (c.leak) o.push({ id: 'x' + id, s: 'model', m: 'bug', p: [X(j) - .35, .16, Z(i) + .1], z: .42, c: 'coral' }) })
    o.push({ id: 'u' + i, p: [X(0) - 1.75, 0, Z(i)], z: .01, o: 0, sh: false, l: WHO[i].n, ls: WHO[i].role || 'tokensiz', lc: 'nx', la: .5, stay: true }) })
  ACT.forEach((a, j) => o.push({ id: 'a' + j, p: [X(j), 0, Z(4) + .75], z: .01, o: 0, sh: false, l: a[0], ls: a[2], lc: 'mono', la: 0, stay: true })); return o })
const pick = id => { if (id[0] === 'c') sel.value = id.slice(1).split('-').map(Number) }
watch(on, () => emit('finish'))
</script>
<template>
  <WidgetFrame title="Ruxsat: to‘rtta tekshiruv" intro="Qatorda — kim, ustunda — nima qilmoqchi. Baland blok — yopiq, past yashil — ruxsat bor. Yuqoridagi to‘rt tekshiruvdan birini **o‘chiring**: qizil bloklar — ochilib qolgan joylar. Blokni bossangiz, qaysi tekshiruvda to‘xtagani ko‘rinadi." note="`t_1` vazifasi Malikaga berilgan, `t_2` ni Aziz yaratgan. Ikkalasi ham A tashkilotniki. Bekzod esa B tashkilotdan.">
    <div class="waz-c"><label v-for="(c, i) in CH" :key="c[0]" class="wd-ch" :class="{ off: !on[c[0]] }"><input v-model="on[c[0]]" type="checkbox" /><span><b>{{ i + 1 }}. {{ c[1] }}</b><small>{{ c[2] }}</small></span></label></div>
    <div class="waz-s" :class="{ bad: leaks }"><Icon :name="leaks ? 'flame' : 'shield'" :size="16" /> {{ leaks ? `${leaks} ta eshik ochiq` : 'Hamma eshik joyida' }}</div>
    <Blocks3D :items="items" :h="440" :az="-.18" :el=".98" :floor=".5" :pad="{ x: 34, t: 20, b: 40 }" label="Kim nima qila oladi, 3D" @pick="pick" />
    <div class="waz-w"><table class="waz"><thead><tr><th></th><th v-for="(a, j) in ACT" :key="j"><b>{{ a[0] }}</b><small>{{ a[2] }}</small></th></tr></thead>
      <tbody><tr v-for="(u, i) in WHO" :key="u.id"><th><b>{{ u.n }}</b><small>{{ u.role ? `${u.role} · ${u.org}` : 'tokensiz' }}</small></th><td v-for="(a, j) in ACT" :key="j"><button type="button" :class="[grid[i][j].leak ? 'leak' : grid[i][j].code === 200 ? 'yes' : 'non', { on: sel[0] === i && sel[1] === j }]" @click="sel = [i, j]">{{ grid[i][j].code }}<small v-if="grid[i][j].leak">ochiq!</small></button></td></tr></tbody></table></div>
    <ol class="waz-f"><li v-for="c in CH" :key="c[0]" :class="(cell.st.find(s => s[0] === c[0]) || [0, 'none'])[1]"><Icon :name="{ ok: 'check', no: 'x', gap: 'stepF', none: 'pause' }[(cell.st.find(s => s[0] === c[0]) || [0, 'none'])[1]]" :size="14" :stroke="3" /><span>{{ c[1] }}</span></li><li class="end" :class="cell.leak ? 'no' : cell.code === 200 ? 'ok' : 'no'"><b>{{ cell.code }}</b></li></ol>
    <p class="wd-say" aria-live="polite" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
