<script setup>
// Xesh, HMAC imzo va parol: uch xil vazifa — uch xil vosita
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
import { sha256, hmac, hex, utf8 } from '../hash.js'
const emit = defineEmits(['finish'])
const tab = ref('hash')
const TABS = [['hash', 'Xesh: barmoq izi'], ['mac', 'HMAC: kim yubordi'], ['pass', 'Parol: ataylab sekin']]
// 1. ko‘chki effekti
const a = ref('Hisob: 100 000 so‘m'), b = ref('Hisob: 900 000 so‘m')
const HA = computed(() => sha256(utf8(a.value))), HB = computed(() => sha256(utf8(b.value)))
const bitsOf = h => Array.from(h).flatMap(x => x.toString(2).padStart(8, '0').split(''))
const diff = computed(() => { const x = bitsOf(HA.value), y = bitsOf(HB.value); return x.map((v, i) => v !== y[i]) })
const nd = computed(() => diff.value.filter(Boolean).length)
// 3D: 256 bit — 16 × 16 kub; farq qilganlari ko‘tariladi
const items = computed(() => { const x = bitsOf(HA.value); return diff.value.map((d, i) => ({ id: 'q' + i, p: [(i % 16 - 7.5) * .4, 0, (Math.floor(i / 16) - 7.5) * .4], z: [.33, d ? .62 : x[i] === '1' ? .2 : .09, .33], c: d ? 'coral' : x[i] === '1' ? 'blue' : 'body', g: d ? .1 : 0, k: 3 + (i % 7) * .6 })) })
// 2. HMAC
const BODY = '{"order":42,"amount":150000}', KEY = 'whsec_7f3a'
const body = ref(BODY), key = ref(KEY)
const sig = hex(hmac(KEY, BODY)), got = computed(() => hex(hmac(key.value, body.value))), okSig = computed(() => got.value === sig)
// 3. parol
const len = ref(8), cs = ref('lower'), alg = ref('sha')
const CS = { lower: ['faqat kichik harf', 26], alnum: ['harf va raqam', 62], all: ['belgilar bilan', 94] }
const AL = { sha: ['SHA-256', 28.35e9], bc: ['bcrypt, cost 12', 2380] } // RTX 5090, hashcat
const secs = computed(() => CS[cs.value][1] ** len.value / AL[alg.value][1] / 2)
const human = s => { const U = [[31557600 * 1e9, 'mlrd yil'], [31557600 * 1e6, 'mln yil'], [31557600 * 1e3, 'ming yil'], [31557600, 'yil'], [86400, 'kun'], [3600, 'soat'], [60, 'daqiqa'], [1, 'soniya']]; for (const [n, u] of U) if (s >= n) { const v = s / n; return `${v >= 1000 ? 'mingdan ortiq' : v >= 10 ? Math.round(v) : v.toFixed(1).replace('.', ',').replace(',0', '')} ${u}` } return 'bir zumda' }
const bar = computed(() => Math.max(1, Math.min(100, (Math.log10(secs.value + 1e-3) + 3) / 18 * 100)))
const sayP = computed(() => `Bitta o‘yin videokartasi sekundiga ${alg.value === 'sha' ? '**28 milliard** SHA-256' : '**2 400** ta bcrypt'} tekshiradi. ` + (alg.value === 'sha' ? 'SHA-256 juda **tez** hisoblanadi. Fayl tekshirishda bu yaxshi, parolda esa yomon: hujumchi ham soniyasiga milliardlab variantni sinab ko‘radi.' : 'Bu usul ataylab sekin. Foydalanuvchi kirishda 0,2 soniyani sezmaydi, har variantga shuncha vaqt sarflaydigan hujumchi esa parolni yillab qidiradi.'))
watch([tab, a, b, body, key, len, cs, alg], () => emit('finish'))
</script>
<template>
  <WidgetFrame title="Xesh, imzo va parol" intro="**Xesh** — matndan hisoblanadigan qisqa kod, uning “barmoq izi”. Undan asl matnni qaytarib bo‘lmaydi.
Uch bo‘lim xeshning uch xil ishlatilishini ko‘rsatadi: matn o‘zgarganini sezish, xabar kimdan kelganini tekshirish (HMAC) va parolni saqlash. Har birida boshqa usul kerak." note="Tezliklar RTX 5090 videokartasida o‘lchangan (hashcat dasturi). Yangi loyihada parol uchun **Argon2id** ni tanlang: u vaqtdan tashqari ko‘p xotira ham talab qiladi, shuning uchun videokartada parol tanlash yanada qimmatlashadi.">
    <div class="jn-tabs"><button v-for="t in TABS" :key="t[0]" type="button" :class="{ on: tab === t[0] }" @click="tab = t[0]">{{ t[1] }}</button></div>

    <template v-if="tab === 'hash'">
      <div class="xs-2"><label>Birinchi matn<input v-model="a" type="text" class="by-in" maxlength="60" /></label><label>Ikkinchi matn<input v-model="b" type="text" class="by-in" maxlength="60" /></label></div>
      <Blocks3D :items="items" :h="360" :az="-.5" :el=".62" :floor=".5" :pad="{ x: 14, t: 14, b: 14 }" :label="`${nd} bit farq qiladi`" />
      <p class="xs-n"><b>{{ nd }}</b> / 256 bit farq qiladi — {{ Math.round(nd / 2.56) }} %</p>
      <div class="xs-h"><code>{{ hex(HA) }}</code><code>{{ hex(HB) }}</code></div>
      <p class="wd-say" v-html="fmt(nd === 0 ? 'Matnlar bir xil — xesh ham bir xil. Fayl buzilmaganini shunday tekshirasiz.' : 'Bitta belgi o‘zgarsa ham xeshning **taxminan yarmi** o‘zgaradi (ko‘chki effekti). Natijaga qarab matnni topib bo‘lmaydi, uzunligi doim 32 bayt.')"></p>
    </template>

    <template v-else-if="tab === 'mac'">
      <div class="xs-2"><label>Kelgan xabar tanasi<input v-model="body" type="text" class="by-in mono" maxlength="80" spellcheck="false" /></label><label>Imzolash kaliti<input v-model="key" type="text" class="by-in mono" maxlength="30" spellcheck="false" /></label></div>
      <div class="cd-p"><button type="button" class="btn btn-soft btn-sm" @click="body = BODY.replace('150000', '1500'); key = KEY">Summani o‘zgartirish</button><button type="button" class="btn btn-soft btn-sm" @click="key = 'taxmin'; body = BODY">Kalitni taxmin qilish</button><button type="button" class="btn btn-sm" @click="body = BODY; key = KEY">Asl holat</button></div>
      <div class="xs-h"><span>Sarlavhada kelgan imzo</span><code>{{ sig }}</code><span>Server o‘zi hisoblagan</span><code :class="okSig ? 'ok' : 'no'">{{ got }}</code></div>
      <div class="cd-v" :class="okSig ? 'ok' : 'no'"><Icon :name="okSig ? 'check' : 'x'" :size="16" /> {{ okSig ? 'Mos keldi: xabar yo‘lda o‘zgarmagan va uni kalitni biladigan tomon yuborgan' : 'Mos kelmadi: xabar o‘zgartirilgan yoki begonadan kelgan. 401 qaytarib, hech narsa bajarmang' }}</div>
      <p class="wd-say" v-html="fmt('HMAC — xabar va **maxfiy kalit** birga xeshlangani. Oddiy xeshni istalgan odam hisoblay oladi, HMAC’ni esa faqat kalitni biladigan. To‘lov tizimidan kelgan webhook, JWT (`HS256`) va presigned URL shu usulda tekshiriladi.')"></p>
    </template>

    <template v-else>
      <div class="wd-c">
        <label>Uzunligi: <b>{{ len }} belgi</b><input v-model.number="len" type="range" min="4" max="16" /></label>
        <div class="xs-o"><span>Tarkibi</span><div class="jn-tabs"><button v-for="(v, k) in CS" :key="k" type="button" :class="{ on: cs === k }" @click="cs = k">{{ v[0] }}</button></div></div>
        <div class="xs-o"><span>Bazada nima bilan saqlangan</span><div class="jn-tabs"><button v-for="(v, k) in AL" :key="k" type="button" :class="{ on: alg === k }" @click="alg = k">{{ v[0] }}</button></div></div>
      </div>
      <div class="xs-t"><span>Baza o‘g‘irlansa, o‘rtacha topish vaqti</span><b>{{ human(secs) }}</b><div class="xs-bar"><i :style="{ width: bar + '%' }" :class="{ bad: secs < 86400 * 30, mid: secs >= 86400 * 30 && secs < 31557600 * 100 }"></i></div></div>
      <p class="wd-say" v-html="fmt(sayP)"></p>
      <p class="wd-hint" v-html="fmt('Bu vaqt — tasodifiy belgilardan tuzilgan parol uchun. `Toshkent2026!` kabi so‘z va yildan iborat parol tayyor lug‘atda bor: uni har qanday usulda ham bir necha daqiqada topishadi.')"></p>
    </template>
  </WidgetFrame>
</template>
