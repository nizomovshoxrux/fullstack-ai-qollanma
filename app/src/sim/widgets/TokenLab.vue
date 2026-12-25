<script setup>
// Token laboratoriyasi: primitiv → semantik → komponent zanjiri 3D’da va jonli ko‘rinish yonida
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt } from '../player.js'
import { ramp, contrast, STEPS } from '../rang.js'
const emit = defineEmits(['finish'])
const BR = { kok: ['Ko‘k', 262, .2], yashil: ['Yashil', 152, .17], binafsha: ['Binafsha', 300, .22], olov: ['Olov', 45, .18] }
const theme = ref('light'), brand = ref('kok'), raw = ref(false), sel = ref('button.bg')
const GR = { 0: '#ffffff', ...ramp(262, .018) }, GS = [0, ...STEPS], pal = k => ramp(BR[k][1], BR[k][2])
// semantik token → primitiv: mavzu faqat shu jadvalni almashtiradi
const SEM = { light: { 'surface.page': 'gray.50', 'surface.card': 'gray.0', 'border.default': 'gray.300', 'text.muted': 'gray.600', 'text.default': 'gray.900', 'action.text': 'gray.0', 'action.bg': 'brand.600' }, dark: { 'surface.page': 'gray.950', 'surface.card': 'gray.900', 'border.default': 'gray.700', 'text.muted': 'gray.400', 'text.default': 'gray.50', 'action.text': 'gray.950', 'action.bg': 'brand.400' } }
const COMP = { 'card.bg': 'surface.card', 'input.border': 'border.default', 'card.note': 'text.muted', 'card.title': 'text.default', 'button.text': 'action.text', 'button.bg': 'action.bg' }
const SK = Object.keys(SEM.light), CK = Object.keys(COMP)
const B = computed(() => pal(brand.value)), sem = computed(() => SEM[theme.value]), hex = p => { const [g, s] = p.split('.'); return g === 'gray' ? GR[s] : B.value[s] }
// raw — komponentlar primitivga to‘g‘ridan-to‘g‘ri bog‘langan: mavzu ham, brend ham ularga yetib bormaydi
const FIX = pal('kok'), prim = c => (raw.value ? SEM.light[COMP[c]] : sem.value[COMP[c]]), val = c => { const p = prim(c); return raw.value && p.startsWith('brand') ? FIX[p.split('.')[1]] : hex(p) }
const css = computed(() => ({ '--pg': hex(sem.value['surface.page']), '--pt': hex(sem.value['text.default']), '--card': val('card.bg'), '--ln': val('input.border'), '--nt': val('card.note'), '--tt': val('card.title'), '--bt': val('button.text'), '--bb': val('button.bg') }))
const px = p => { const [g, s] = p.split('.'); return g === 'gray' ? [(GS.indexOf(+s) - 5.5) * .74, 0, 3.05] : [(STEPS.indexOf(+s) - 5) * .74, 0, 2.15] }
const sx = i => [(i - 3) * 1.24, 1.5, .1], cx = i => [(i - 2.5) * 1.42, 3, -1.9], name = v => '--' + v.replace(/\./g, '-')
const items = computed(() => {
  const o = [], c = sel.value, s = COMP[c], p = prim(c), up = ([x, y, z], h) => [x, y + h, z]
  o.push({ id: 'f2', p: [0, 1.28, .1], z: [8.9, .1, 1.1], c: 'teal', o: .2, sh: false, l: 'semantik: vazifasi', lc: 'sm', la: 0, lx: -3.1 }, { id: 'f3', p: [0, 2.78, -1.9], z: [8.9, .1, 1.15], c: 'violet', o: .2, sh: false, l: 'komponent: qayerda', lc: 'sm', la: 1, lx: -3.1, ly: .3 })
  GS.forEach(k => o.push({ id: 'g' + k, p: px('gray.' + k), z: [.62, .3, .62], c: GR[k], g: p === 'gray.' + k ? .25 : 0, ...(p === 'gray.' + k ? { l: p, lc: 'on mono', la: 0 } : {}) }))
  STEPS.forEach(k => o.push({ id: 'b' + k, p: px('brand.' + k), z: [.62, .3, .62], c: raw.value && p === 'brand.' + k ? FIX[k] : B.value[k], g: p === 'brand.' + k ? .2 : 0, ...(p === 'brand.' + k ? { l: raw.value ? 'blue.' + k : p, lc: 'on mono', la: 0, lz: 1.35 } : {}) }))
  SK.forEach((k, i) => { const on = !raw.value && k === s, a = sx(i), b = px(sem.value[k]); o.push({ id: 's' + k, p: up(a, on ? .16 : 0), z: [1.02, .24, .72], c: hex(sem.value[k]), pick: true, ...(on ? { l: k, lc: 'on mono', la: 1, lz: .5 } : {}) }, { id: 'ls' + k, s: 'link', p: up(a, .02), b: up(b, .3), z: on ? .055 : .016, c: on ? 'blue' : 'gray', g: on ? .7 : 0, o: on ? 1 : .5, sh: false, k: 3 }) })
  CK.forEach((k, i) => { const on = k === c, a = cx(i), b = raw.value ? up(px(prim(k)), .3) : up(sx(SK.indexOf(COMP[k])), .24); o.push({ id: 'c' + k, p: up(a, on ? .2 : 0), z: [1.18, .26, .76], c: val(k), g: on ? .1 : 0, pick: true, ...(on ? { l: k, lc: 'on mono', la: 1 } : {}) }, { id: 'lc' + k, s: 'link', p: up(a, .02), b, z: on ? .055 : .016, c: raw.value ? 'coral' : on ? 'violet' : 'gray', g: on ? .7 : 0, o: on ? 1 : .5, sh: false, k: 3 }) })
  return o
})
const pick = id => { const k = id.slice(1); if (id[0] === 'c') sel.value = k; else if (id[0] === 's') { const c = CK.find(x => COMP[x] === k); if (c) sel.value = c } }
const code = computed(() => { const c = sel.value, p = prim(c), h = val(c), P = raw.value && p.startsWith('brand') ? p.replace('brand', 'blue') : p; return raw.value ? [[name(P), h, 'primitiv'], [name(c), `var(${name(P)})`, 'komponent rangni to‘g‘ridan-to‘g‘ri chaqiradi']] : [[name(P), h, 'primitiv'], [name(COMP[c]), `var(${name(P)})`, theme.value === 'dark' ? 'semantik, qorong‘i mavzu' : 'semantik, yorug‘ mavzu'], [name(c), `var(${name(COMP[c])})`, 'komponent']] })
const cr = computed(() => ({ t: contrast(val('card.title'), val('card.bg')), n: contrast(val('card.note'), val('card.bg')), b: contrast(val('button.text'), val('button.bg')) })), n1 = v => v.toFixed(1).replace('.', ',')
const say = computed(() => (raw.value ? (theme.value === 'dark' ? 'Sahifa qoraydi, karta esa **oq qoldi**. Komponentlarda aniq rang yozilgan, “karta foni” degan umumiy nom yo‘q, almashtiradigan joyning o‘zi yo‘q.' : brand.value !== 'kok' ? 'Brend rangi almashdi, tugma esa **ko‘k qoldi**: uning kodida `blue.600` deb aniq yozilgan.' : 'Hozircha hammasi joyida ko‘rinadi. Endi mavzuni yoki brendni almashtiring.') : theme.value === 'dark' ? 'Qorong‘i mavzuda birorta komponent kodi o‘zgarmadi. Faqat o‘rtadagi nomlar **boshqa ranglarga** ulandi: iplarga qarang.' : brand.value !== 'kok' ? 'Pastdagi rang almashdi va tugma o‘zi yangilandi. Komponent kodiga hech kim tegmadi.' : 'Kartaning istalgan qismini bosing va ip bo‘ylab pastga qarang: u qaysi rangga ulangan. Keyin mavzuni almashtiring.'))
watch([theme, brand, raw], () => emit('finish'))
</script>
<template>
  <WidgetFrame title="Rang komponentga uch qavat orqali yetib boradi" intro="**Token** — nom qo‘yilgan qiymat: `#2261dd` o‘rniga `action.bg`. Pastda — bor ranglar, o‘rtada — ularning **vazifasi** (“tugma foni”), tepada — qayerda ishlatilgani. Ip kim kimdan rang olishini ko‘rsatadi." note="Mavzu yoki brend almashganda faqat o‘rta qavat boshqa rangga ulanadi. Shuning uchun komponentda aniq rang yozilmaydi, vazifa nomi yoziladi.">
    <div class="cd-p">
      <button type="button" class="btn btn-sm" :class="{ 'btn-soft': theme === 'light' }" @click="theme = 'light'">Yorug‘</button><button type="button" class="btn btn-sm" :class="{ 'btn-soft': theme === 'dark' }" @click="theme = 'dark'">Qorong‘i</button>
      <span class="ds-sep"></span>
      <button v-for="(v, k) in BR" :key="k" type="button" class="btn btn-sm ds-br" :class="{ 'btn-soft': brand === k }" @click="brand = k"><i :style="{ background: pal(k)[600] }"></i>{{ v[0] }}</button>
    </div>
    <label class="wd-ch"><input v-model="raw" type="checkbox" /> Xato usul: komponentlarda aniq rang yozilgan</label>
    <Blocks3D :items="items" :h="380" :az="-.3" :el=".5" :floor=".5" :pad="{ x: 16, t: 34, b: 34 }" label="Tokenlarning uch qavati" @pick="pick" />
    <div class="ds-2">
      <div class="ds-pv" :style="css">
        <div class="ds-card" :class="{ on: sel === 'card.bg' }" @click="sel = 'card.bg'">
          <button type="button" class="ds-x ds-tt" :class="{ on: sel === 'card.title' }" @click.stop="sel = 'card.title'">Sprint rejasi</button>
          <button type="button" class="ds-x ds-nt" :class="{ on: sel === 'card.note' }" @click.stop="sel = 'card.note'">12 ta vazifa, juma kuni yakun</button>
          <button type="button" class="ds-x ds-in" :class="{ on: sel === 'input.border' }" @click.stop="sel = 'input.border'">Vazifa nomi…</button>
          <button type="button" class="ds-x ds-bt" :class="{ on: sel === 'button.bg' || sel === 'button.text' }" @click.stop="sel = sel === 'button.bg' ? 'button.text' : 'button.bg'">Qo‘shish</button>
        </div>
      </div>
      <div class="ds-code"><p v-for="r in code" :key="r[0]"><code><b>{{ r[0] }}</b>: {{ r[1] }};</code><small>{{ r[2] }}</small></p></div>
    </div>
    <div class="wd-st"><div :class="cr.t >= 4.5 ? 'ok' : 'bad'"><b>{{ n1(cr.t) }} : 1</b><small>sarlavha va karta</small></div><div :class="cr.n >= 4.5 ? 'ok' : 'bad'"><b>{{ n1(cr.n) }} : 1</b><small>izoh va karta</small></div><div :class="cr.b >= 4.5 ? 'ok' : 'bad'"><b>{{ n1(cr.b) }} : 1</b><small>tugma matni va foni</small></div></div>
    <p class="wd-say" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
