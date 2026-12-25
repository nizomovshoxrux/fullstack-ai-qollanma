<script setup>
// Treys sharsharasi: sekin so‘rovni toping va tuzating
import { reactive, ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
import { fmt, isNarrow } from '../player.js'
const emit = defineEmits(['finish'])
const fx = reactive({ index: false, n1: false, par: false, cache: false, json: false })
const FIX = [['json', 'JSON’ni tezroq yig‘ish', 'kutubxonani almashtirish'], ['index', 'Indeks qo‘shish', 'tasks (project_id, status)'], ['n1', 'N+1 ni yo‘qotish', 'include: { owner: true }'], ['par', 'Tashqi so‘rovlarni parallel', 'Promise.all'], ['cache', 'Kursni keshlash', 'Redis, 1 soat']]
function build(f) {
  const S = [], add = (id, n, k, at, d, x) => { S.push({ id, n, k, at, d, ...x }); return at + d }
  let t = 6
  t = add('auth', 'JWT tekshiruvi', 'app', t, 3, { i: 'Kim so‘rayotganini tekshirish. Doim tez.' })
  t = add('proj', 'SELECT projects', 'db', t, 4, { i: 'Loyihaning o‘zini olish: raqami bo‘yicha bitta qator.' })
  t = add('tasks', 'SELECT tasks', 'db', t, f.index ? 6 : 310, { i: f.index ? 'Indeks bo‘yicha 40 qator.' : 'Indeks yo‘q: 40 ta kerakli qator uchun baza butun jadvalni, 1,2 million qatorni o‘qib chiqdi.', q: 'WHERE project_id = $1 AND status <> \'done\'' })
  t = f.n1 ? add('own', 'SELECT users IN (…)', 'db', t, 5, { i: 'Bitta so‘rov, 40 ta egasi.' }) : add('own', 'SELECT users × 40', 'db', t, 40 * 4, { i: 'Bir xil so‘rov 40 marta ketdi, har vazifaning egasi uchun bittadan. Yonma-yon turgan bir xil mayda bo‘laklar — N+1 belgisi.', many: 40 })
  const c = f.cache ? 2 : 260, k = 190
  const a = add('rate', f.cache ? 'Redis GET kurs' : 'GET valyuta kursi', f.cache ? 'db' : 'ext', t, c, { i: f.cache ? 'Kurs kuniga bir marta o‘zgaradi, shuning uchun saqlab qo‘yilganini oldik.' : 'Boshqa saytdan valyuta kursi so‘ralyapti. Kurs esa kuniga faqat bir marta o‘zgaradi.' })
  const b = add('cal', 'GET kalendar', 'ext', f.par ? t : a, k, { i: 'Boshqa saytdan kalendar. U har safar yangi bo‘lishi kerak, saqlab qo‘yib bo‘lmaydi.' })
  t = add('json', 'JSON yig‘ish', 'app', Math.max(a, b), f.json ? 3 : 8, { i: 'Natijani matnga aylantirish.' })
  return { S, T: t + 2 }
}
const tr = computed(() => build(fx)), base = build({}).T, goal = 260
const gain = computed(() => Object.fromEntries(FIX.map(([k]) => [k, build({ ...fx, [k]: false }).T - build({ ...fx, [k]: true }).T])))
const sel = ref('tasks'), cur = computed(() => tr.value.S.find(s => s.id === sel.value) || tr.value.S[0]), n = computed(() => FIX.filter(f => fx[f[0]]).length)
const say = computed(() => {
  const big = [...tr.value.S].sort((a, b) => b.d - a.d)[0], best = FIX.filter(f => !fx[f[0]]).sort((a, b) => gain.value[b[0]] - gain.value[a[0]])[0]
  if (tr.value.T <= goal) return `**${tr.value.T} ms** — maqsadga yetdik, ${n.value} ta o‘zgarish kerak bo‘ldi. Endi eng uzuni — ${big.n} (${big.d} ms). U boshqa sayt, tezlashtirib bo‘lmaydi; faqat orqa fonga chiqarsa bo‘ladi.`
  if (fx.json && n.value === 1) return 'Bir kun ishladingiz, foydasi — **5 ms**. Shuning uchun avval o‘lchang, keyin eng uzun bo‘lakdan boshlang.'
  return `Jami ${tr.value.T} ms. Eng uzun bo‘lak — **${big.n}** (${big.d} ms).${n.value ? ` Endi eng foydali keyingi qadam: ${best[1].toLowerCase()} (−${gain.value[best[0]]} ms).` : ' Qaysi tuzatish eng ko‘p foyda beradi — taxmin qiling, keyin yoqing.'}`
})
// 3D Gantt: gorizontal — vaqt, chuqurlik — bosqichlar tartibi
const slim = isNarrow(), RZ = slim ? 1.12 : .78, KC = { app: 'blue', db: 'teal', ext: 'amber' }, W = slim ? 6.8 : 9.6, X = ms => ms / base * W - W / 2
const items = computed(() => { const S = tr.value.S, N = S.length, Z = i => (i - (N - 1) / 2) * RZ, o = []
  S.forEach((s, i) => { const on = sel.value === s.id, w = Math.max(.07, s.d / base * W), h = on ? .62 : .4; o.push({ id: 'p' + s.id, p: [0, 0, Z(i)], z: [W + .3, .05, .62], c: 'body', pick: true, l: s.n, lc: on ? 'on' : 'sm', la: 0, lx: -W / 2 + .2, lz: 0, ly: .1 })
    if (s.many) for (let k = 0; k < 20; k++) o.push({ id: `b${s.id}${k}`, p: [X(s.at + s.d * (k + .5) / 20), .05, Z(i)], z: [s.d / 20 / base * W * .72, h, .46], c: KC[s.k], g: on ? .25 : 0, pick: true, k: 4 })
    else o.push({ id: 'b' + s.id, p: [X(s.at) + w / 2, .05, Z(i)], z: [w, h, .46], c: KC[s.k], g: on ? .25 : 0, pick: true, k: 4, ...(on || s.d > 150 ? { l: s.d + ' ms', lc: on ? 'on' : 'sm', la: 1, lx: w * .28 } : {}) }) })
  o.push({ id: 'goal', p: [X(goal), 0, 0], z: [.05, 1.15, N * RZ], c: 'green', o: .32, sh: false, l: 'maqsad', lc: 'ok', la: 1 }, { id: 'end', s: 'model', m: 'flag', p: [X(tr.value.T) + .12, 0, (N / 2 + .05) * RZ], z: .62, c: tr.value.T <= goal ? 'green' : 'coral', l: tr.value.T + ' ms', lc: tr.value.T <= goal ? 'ok' : 'bad', la: 0, k: 4 }); return o })
const pick = id => { const s = tr.value.S.find(x => id === 'p' + x.id || (id.startsWith('b' + x.id))); if (s) sel.value = s.id }
watch(fx, () => emit('finish'))
</script>
<template>
  <WidgetFrame title="Sahifa sekin: vaqt qayerga ketdi?" :intro="`Bitta so‘rov ichida bir nechta ish bajariladi: tekshirish, bazadan olish, boshqa saytdan so‘rash. **Treys** har biri qachon boshlanib, qancha davom etganini ko‘rsatadi. Bu so‘rov ${base} ms da javob beryapti, kerakligi — ${goal} ms. Bo‘lakni bossangiz, izohi chiqadi; pastda beshta tuzatish bor.`">
    <div class="wts-h"><b :class="{ fine: tr.T <= goal }">{{ tr.T }} ms</b><span class="wts-t"><i :style="{ width: tr.T / base * 100 + '%' }" :class="{ fine: tr.T <= goal }"></i><em :style="{ left: goal / base * 100 + '%' }"></em></span><small>maqsad {{ goal }} ms</small></div>
    <Blocks3D :items="items" :h="slim ? 430 : 390" :az="slim ? -.1 : -.22" :el="slim ? .82 : .62" :tor="false" :floor=".35" :pad="{ x: 14, t: 26, b: 26 }" label="So‘rov treysi: bosqichlar vaqt o‘qida" @pick="pick" />
    <div class="cd-p"><button v-for="s in tr.S" :key="s.id" type="button" class="btn btn-sm" :class="{ 'btn-soft': sel === s.id }" @click="sel = s.id">{{ s.n }} · {{ s.d }} ms</button></div>
    <p class="wts-i"><b>{{ cur.n }}</b> <code v-if="cur.q">{{ cur.q }}</code> <span v-html="fmt(cur.i)"></span></p>
    <div class="ax-o"><label v-for="f in FIX" :key="f[0]" class="wd-ch" :class="{ on: fx[f[0]] }"><input v-model="fx[f[0]]" type="checkbox" /><span><b>{{ f[1] }}</b><small>{{ f[2] }}</small></span><em v-if="fx[f[0]]">−{{ gain[f[0]] }} ms</em></label></div>
    <div class="cd-lg"><span><i class="wts-c k-app"></i>bizning kod</span><span><i class="wts-c k-db"></i>baza va kesh</span><span><i class="wts-c k-ext"></i>tashqi API</span></div>
    <p class="wd-say" aria-live="polite" v-html="fmt(say)"></p>
    <p class="wd-hint"><Icon name="bulb" :size="14" /> Bir xil mayda bo‘laklar qatori — N+1. Bitta uzun bo‘lak — indeks yo‘q yoki boshqa sayt sekin. Bir-birini kutib turgan, lekin bog‘liq bo‘lmagan bo‘laklarni bir vaqtda bajarsa bo‘ladi.</p>
  </WidgetFrame>
</template>
