<script setup>
// CSS position: element nimaga nisbatan joylashadi, scroll va z-index qatlamlari
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const pos = ref('static'), sc = ref(0), par = ref(true), tab = ref('pos'), P = ['static', 'relative', 'absolute', 'fixed', 'sticky']
const z1 = ref(1), z2 = ref(9999), iso = ref(true), op = ref(false)
watch([pos, sc, par, z1, z2, iso, op, tab], () => emit('finish'))
// sahifa: oyna balandligi 6, sahifa 11; scroll 0…5. z koordinata — sahifadagi vertikal joy
const W = 5.4, VH = 5.6, SC = computed(() => sc.value / 100 * 4.2), top = -VH / 2
const items = computed(() => { const o = []
  if (tab.value === 'z') { const g = iso.value, a = +z1.value, b = +z2.value, inside = op.value || !g
    // karta A (stacking context ochgan), ichida modal z2; karta B z1
    const over = inside && !g ? b > a : false, yA = over ? 1.5 : .3, yB = a >= 0 ? .9 : 0
    return [{ id: 'pg', p: [0, 0, 0], z: [8.4, .12, 5.2], c: 'body2', l: 'sahifa', la: 0, lc: 'sm' }, { id: 'A', p: [-1.5, .12, .1], z: [4.2, .22, 3.4], c: 'teal', l: g ? 'Karta A — o‘z guruhi (0)' : 'Karta A', lc: 'sm', la: 1, lx: -1.0, lz: 1.3 }, { id: 'B', p: [1.8, yB, .5], z: [3.4, .26, 3.0], c: 'violet', l: `Karta B — z-index: ${a}`, lc: 'sm', la: 1, lx: .3, lz: 1.1 }, { id: 'M', p: [-.1, over ? 1.75 : .42, -.35], z: [3.6, .24, 1.7], c: 'amber', g: .2, l: `menyu — z-index: ${b}`, lc: over ? 'ok' : 'bad', la: 1, lx: -.7 }, ...(g ? [{ id: 'cg', s: 'ring', p: [-1.5, .2, .1], z: 2.45, w: .035, r: [Math.PI / 2, 0, 0], c: 'teal', sh: false }] : []), void yA].filter(Boolean) }
  const s = SC.value, v = z => top + z - s
  o.push({ id: 'vp', p: [0, -.2, 0], z: [W + .5, .1, VH + .2], c: 'blue', l: 'oyna (viewport)', la: 0, lc: 'sm' })
  const blk = (id, z, h, l, c = 'body2') => { const y = v(z); o.push({ id, p: [0, 0, y + h / 2], z: [W, .26, h - .14], c, o: y + h < top + .2 || y > -top - .2 ? .1 : 1, l: y + h < top + .2 || y > -top - .2 ? null : l || null, lc: 'sm', la: 1, lx: -W / 2 + .8 }) }
  blk('b1', .1, 1.1, 'blok 1'); const PZ = 1.3, PH = 4.6, py = v(PZ), flow = pos.value === 'static' || pos.value === 'relative' || pos.value === 'sticky'
  o.push({ id: 'par', p: [0, -.02, py + PH / 2], z: [W + .2, .18, PH], c: 'teal', l: par.value ? 'ota: position: relative' : 'ota: position: static', lc: par.value ? 'sm' : 'sm', la: 0, lx: -1 })
  // quti oqimda egallagan joy va hozirgi joyi
  const own = PZ + .35, H = 1.0
  if (pos.value !== 'static') o.push({ id: 'gh', p: [-1, .16, v(own) + H / 2], z: [2.9, .05, H - .1], c: 'amber', o: flow ? .4 : .001, sh: false, l: flow ? 'o‘z joyi saqlangan' : null, lc: 'sm', la: .5, lx: 2.6 })
  let bx = -1, bz = v(own) + H / 2, by = .16
  if (pos.value === 'relative') { bx += .5; bz += .5; by = .55 }
  if (pos.value === 'absolute') { const base = par.value ? v(PZ) : v(0); bx = W / 2 - 1.65; bz = base + .2 + H / 2; by = .75 }
  if (pos.value === 'fixed') { bx = W / 2 - 1.65; bz = top + .2 + H / 2; by = 1.05 }
  if (pos.value === 'sticky') { const natural = v(own), stop = v(PZ + PH) - H - .1; bz = Math.min(Math.max(natural, top + .2), stop) + H / 2; by = natural < top + .2 ? .75 : .2 }
  o.push({ id: 'q', p: [bx, by, bz], z: [2.9, .4, H - .1], c: 'amber', g: .22, l: pos.value, lc: 'on mono', la: 1, k: 6 })
  const shift = flow ? H : 0; blk('c1', own + shift + .05, 1.0, 'qo‘shni 1', 'blue'); blk('c2', own + shift + 1.1, 1.0, 'qo‘shni 2', 'blue'); blk('b2', PZ + PH + .15, 1.7, 'blok 2'); blk('b3', PZ + PH + 1.95, 1.7, 'blok 3')
  return o })
const eye = () => ({ x0: -W / 2 - .5, x1: W / 2 + .5, y0: -.2, y1: 1.4, z0: top - .4, z1: -top + .4 })
const SAY = { static: '`static` — odatiy holat. Element sahifada o‘z navbati bilan turadi: oldingisidan keyin, keyingisidan oldin. `top`, `left` va `z-index` unga ta’sir qilmaydi.', relative: '`relative` — element o‘z joyidan 20px pastga va o‘ngga surildi, lekin **eski joyi bo‘sh qoldi**, qo‘shnilari qimirlamadi. Ko‘pincha surish uchun emas, ichidagi `absolute` element shunga nisbatan joylashishi uchun yoziladi.', absolute: '', fixed: '`fixed` — element oynaga yopishadi: sahifa aylansa ham joyidan qimirlamaydi. Ehtiyot bo‘ling: ota elementda `transform` yoki `filter` bo‘lsa, u oynaga emas, **o‘sha otaga** yopishadi.', sticky: '`sticky` — avval oddiy element kabi sahifa bilan suriladi, tepaga yetganda (`top: 0`) **yopishib qoladi**, otasi tugaganda u bilan birga ketadi. Ishlamasa, `top` yozilmagan yoki otalaridan birida `overflow: hidden` bor.' }
const say = computed(() => (tab.value === 'z' ? (iso.value ? `Menyuda \`z-index: ${z2.value}\`, lekin bu son faqat **karta A ichida** solishtiriladi. Tashqarida A ning o‘zi (0) va B (${z1.value}) solishtiriladi. B kattaroq, shuning uchun u A ni ham, uning ichidagi menyuni ham yopib qo‘ydi.` : +z2.value > +z1.value ? `Endi karta A alohida guruh emas. Menyu (${z2.value}) va karta B (${z1.value}) to‘g‘ridan-to‘g‘ri solishtiriladi va kattasi ustida chiqadi.` : `Karta A alohida guruh emas, lekin ${z2.value} ≤ ${z1.value} — shuning uchun B ustida.`) : pos.value === 'absolute' ? (par.value ? '`absolute` — element umumiy navbatdan chiqdi, joyini qo‘shnilari egalladi. `top: 0; right: 0` uni eng yaqin **`position` yozilgan otasining** o‘ng tepa burchagiga qo‘ydi.' : 'Otasida `position` yozilmagan, shuning uchun element yanada **yuqoridagi** otaga — sahifaning burchagiga yopishdi. “Nishoncha noto‘g‘ri joyda chiqyapti” degan xato shundan. Yechim — otaga `position: relative`.') : SAY[pos.value]))
</script>
<template>
  <WidgetFrame title="position: element nimaga nisbatan turadi" intro="`position` elementning **nimaga nisbatan** joylashishini belgilaydi: o‘z joyiga, otasiga yoki oynaga.
**Nima qilasiz:** qiymatini almashtiring va sahifani aylantiring. Sariq quti qayerda qolishiga qarang." note="**Oyna va menyu uchun** katta `z-index` yozish shart emas: `<dialog>` va `popover` ni brauzer o‘zi hamma narsaning ustida chiqaradi.">
    <div class="jn-tabs"><button type="button" :class="{ on: tab === 'pos' }" @click="tab = 'pos'">Besh qiymat</button><button type="button" :class="{ on: tab === 'z' }" @click="tab = 'z'">z-index va guruhlar</button></div>
    <template v-if="tab === 'pos'"><div class="cd-p"><button v-for="p in P" :key="p" type="button" class="btn btn-sm" :class="{ 'btn-soft': pos === p }" :aria-pressed="pos === p" @click="pos = p"><span class="mono">{{ p }}</span></button><label v-if="pos === 'absolute'" class="wd-ch"><input v-model="par" type="checkbox" /> otada <span class="mono">position: relative</span></label></div><div class="wd-c"><label>Sahifani aylantirish<input v-model.number="sc" type="range" min="0" max="100" /></label></div></template>
    <div v-else class="wd-c"><label>Karta B z-index: <b>{{ z1 }}</b><input v-model.number="z1" type="range" min="0" max="10" /></label><label class="wd-ch"><input v-model="iso" type="checkbox" /> Karta A’da <span class="mono">transform</span> yoki <span class="mono">opacity &lt; 1</span> bor</label></div>
    <Blocks3D :key="tab" :items="items" :h="tab === 'pos' ? 430 : 360" :az="-.42" :el="tab === 'pos' ? .86 : .5" :floor="false" :focus="tab === 'pos' ? eye : undefined" :pad="{ x: 30, t: 30, b: 34 }" label="Sahifa qatlamlari" />
    <p class="wd-say" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
