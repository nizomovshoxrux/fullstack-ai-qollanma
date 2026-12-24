<script setup>
// Treys sharsharasi: sekin so‘rovni toping va tuzating
import { reactive, ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const fx = reactive({ index: false, n1: false, par: false, cache: false, json: false })
const FIX = [['json', 'JSON’ni tezroq yig‘ish', 'kutubxonani almashtirish'], ['index', 'Indeks qo‘shish', 'tasks (project_id, status)'], ['n1', 'N+1 ni yo‘qotish', 'include: { owner: true }'], ['par', 'Tashqi so‘rovlarni parallel', 'Promise.all'], ['cache', 'Kursni keshlash', 'Redis, 1 soat']]
function build(f) {
  const S = [], add = (id, n, k, at, d, x) => { S.push({ id, n, k, at, d, ...x }); return at + d }
  let t = 6
  t = add('auth', 'JWT tekshiruvi', 'app', t, 3, { i: 'Imzo va muddat. Doim tez.' })
  t = add('proj', 'SELECT projects', 'db', t, 4, { i: 'Asosiy kalit bo‘yicha bitta qator.' })
  t = add('tasks', 'SELECT tasks', 'db', t, f.index ? 6 : 310, { i: f.index ? 'Indeks bo‘yicha 40 qator.' : '`Seq Scan`: 40 ta qator uchun 1,2 mln qator o‘qildi.', q: 'WHERE project_id = $1 AND status <> \'done\'' })
  t = f.n1 ? add('own', 'SELECT users IN (…)', 'db', t, 5, { i: 'Bitta so‘rov, 40 ta egasi.' }) : add('own', 'SELECT users × 40', 'db', t, 40 * 4, { i: 'Bir xil so‘rov 40 marta — N+1 ning imzosi: treysda “zina”.', many: 40 })
  const c = f.cache ? 2 : 260, k = 190
  const a = add('rate', f.cache ? 'Redis GET kurs' : 'GET valyuta kursi', f.cache ? 'db' : 'ext', t, c, { i: f.cache ? 'Kurs kuniga bir marta o‘zgaradi — keshdan olindi.' : 'Tashqi API. Kurs esa kuniga bir marta o‘zgaradi.' })
  const b = add('cal', 'GET kalendar', 'ext', f.par ? t : a, k, { i: 'Tashqi API, har safar yangi javob kerak.' })
  t = add('json', 'JSON yig‘ish', 'app', Math.max(a, b), f.json ? 3 : 8, { i: 'Natijani matnga aylantirish.' })
  return { S, T: t + 2 }
}
const tr = computed(() => build(fx)), base = build({}).T, goal = 260
const gain = computed(() => Object.fromEntries(FIX.map(([k]) => [k, build({ ...fx, [k]: false }).T - build({ ...fx, [k]: true }).T])))
const sel = ref('tasks'), cur = computed(() => tr.value.S.find(s => s.id === sel.value) || tr.value.S[0]), n = computed(() => FIX.filter(f => fx[f[0]]).length)
const say = computed(() => {
  const big = [...tr.value.S].sort((a, b) => b.d - a.d)[0], best = FIX.filter(f => !fx[f[0]]).sort((a, b) => gain.value[b[0]] - gain.value[a[0]])[0]
  if (tr.value.T <= goal) return `**${tr.value.T} ms** — maqsad bajarildi, ${n.value} ta o‘zgarish bilan. Endi eng uzun bo‘lak — ${big.n} (${big.d} ms): u bizning kodimiz emas, undan tezroq javob faqat uni fonga chiqarsangiz bo‘ladi.`
  if (fx.json && n.value === 1) return 'Bir kun ishlandi, yutuq — **5 ms**. Shuning uchun avval o‘lchanadi, keyin tuzatiladi: eng uzun chiziqdan boshlang.'
  return `Jami ${tr.value.T} ms. Eng uzun bo‘lak — **${big.n}** (${big.d} ms).${n.value ? ` Endi eng foydali keyingi qadam: ${best[1].toLowerCase()} (−${gain.value[best[0]]} ms).` : ' Qaysi tuzatish eng ko‘p foyda beradi — taxmin qiling, keyin yoqing.'}`
})
watch(fx, () => emit('finish'))
</script>
<template>
  <WidgetFrame title="Treysni o‘qish: vaqt qayerga ketdi" :intro="`\`GET /projects/42/stats\` ${base} ms da javob beryapti. Maqsad — ${goal} ms. Chiziqni bossangiz — ichini ko‘rasiz, pastda — beshta tuzatish.`">
    <div class="wts-h"><b :class="{ fine: tr.T <= goal }">{{ tr.T }} ms</b><span class="wts-t"><i :style="{ width: tr.T / base * 100 + '%' }" :class="{ fine: tr.T <= goal }"></i><em :style="{ left: goal / base * 100 + '%' }"></em></span><small>maqsad {{ goal }} ms</small></div>
    <div class="wts"><button v-for="s in tr.S" :key="s.id" type="button" :class="{ on: sel === s.id }" @click="sel = s.id"><span>{{ s.n }}</span><span class="wts-l"><i :class="['k-' + s.k, { many: s.many }]" :style="{ left: s.at / base * 100 + '%', width: Math.max(.6, s.d / base * 100) + '%' }"></i></span><em>{{ s.d }} ms</em></button></div>
    <p class="wts-i"><b>{{ cur.n }}</b> <code v-if="cur.q">{{ cur.q }}</code> <span v-html="fmt(cur.i)"></span></p>
    <div class="ax-o"><label v-for="f in FIX" :key="f[0]" class="wd-ch" :class="{ on: fx[f[0]] }"><input v-model="fx[f[0]]" type="checkbox" /><span><b>{{ f[1] }}</b><small>{{ f[2] }}</small></span><em v-if="fx[f[0]]">−{{ gain[f[0]] }} ms</em></label></div>
    <div class="cd-lg"><span><i class="wts-c k-app"></i>bizning kod</span><span><i class="wts-c k-db"></i>baza va kesh</span><span><i class="wts-c k-ext"></i>tashqi API</span></div>
    <p class="wd-say" aria-live="polite" v-html="fmt(say)"></p>
    <p class="wd-hint"><Icon name="bulb" :size="14" /> Zina (bir xil kalta chiziqlar) — N+1. Bitta uzun chiziq — indeks yoki tashqi servis. Ketma-ket turgan mustaqil chiziqlar — parallel qilsa bo‘ladi.</p>
  </WidgetFrame>
</template>
