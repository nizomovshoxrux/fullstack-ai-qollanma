<script setup>
// IEEE 754 double: 64 bit, aslida saqlangan qiymat, 0.1 + 0.2
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const raw = ref('0.1')
const PRE = ['0.1', '0.5', '3', '0.3', '9007199254740993', '1e21', '-0']
const dv = new DataView(new ArrayBuffer(8))
const val = computed(() => { const s = raw.value.replace(/\s/g, '').replace(',', '.'); return s === '' || !/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s) ? NaN : Number(s) })
const toBits = x => { dv.setFloat64(0, x); return dv.getBigUint64(0).toString(2).padStart(64, '0') }
const bits = computed(() => toBits(val.value))
// aniq o‘nlik qiymat: BigInt bilan, yaxlitlashsiz
function exact(x) {
  if (!Number.isFinite(x)) return String(x)
  dv.setFloat64(0, x); const b = dv.getBigUint64(0), neg = b >> 63n, e = Number((b >> 52n) & 0x7ffn), f = b & 0xfffffffffffffn
  let m = e ? f | (1n << 52n) : f, p = (e || 1) - 1075
  if (m === 0n) return neg ? '-0' : '0'
  while (m % 2n === 0n && p < 0) { m /= 2n; p++ }
  let s
  if (p >= 0) s = (m << BigInt(p)).toString()
  else { const d = m * 5n ** BigInt(-p), t = d.toString().padStart(-p + 1, '0'); s = t.slice(0, p) + '.' + t.slice(p) }
  return (neg ? '-' : '') + s
}
function flip(i) { const b = bits.value.split(''); b[i] = b[i] === '1' ? '0' : '1'; dv.setBigUint64(0, BigInt('0b' + b.join(''))); const x = dv.getFloat64(0); raw.value = Object.is(x, -0) ? '-0' : Number.isFinite(x) ? String(x) : raw.value; emit('finish') }
const E = computed(() => parseInt(bits.value.slice(1, 12), 2))
const ulp = computed(() => { const x = Math.abs(val.value); if (!Number.isFinite(x)) return null; dv.setFloat64(0, x); dv.setBigUint64(0, dv.getBigUint64(0) + 1n); return dv.getFloat64(0) - x })
const same = computed(() => { const s = raw.value.trim().replace(',', '.').replace(/^\+/, ''); if (/e/i.test(s)) return exact(val.value) === exact(Number(s)) && Number.isInteger(val.value); const norm = t => t.replace(/^(-?)0+(?=\d)/, '$1').replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '').replace(/^(-?)\./, '$10.'); return norm(s) === norm(exact(val.value)) })
const say = computed(() => {
  if (Number.isNaN(val.value)) return 'Son yozing: `0.1`, `19.99`, `1e21`.'
  if (Object.is(val.value, -0)) return 'Manfiy nol ham bor: `-0 === 0` — `true`, lekin `Object.is(-0, 0)` — `false`.'
  if (Math.abs(val.value) > Number.MAX_SAFE_INTEGER) return `Bunchalik katta sonlar orasida bo‘shliq bor: ikki qo‘shni son orasi **${ulp.value}**. Oradagi sonni yozib bo‘lmaydi, u eng yaqiniga almashadi. Bazadan keladigan uzun ID’lar shu sababli buziladi — ularni matn yoki \`BigInt\` qilib uzating.`
  return same.value ? 'Bu son **aniq** saqlanadi: uni ikkining darajalari (1/2, 1/4, 1/8…) yig‘indisi qilib yozish mumkin.' : 'Bu sonni 0 va 1 bilan aniq yozib bo‘lmaydi: kasr cheksiz davom etadi, xuddi 1/3 = 0,333… kabi. Kompyuter 64 bitga sig‘adigan **eng yaqin** sonni saqlaydi. Farq juda kichik, lekin hisob-kitobda yig‘ilib, ko‘rinib qoladi.'
})
// 3D: 64 ta kub — baland tursa 1, past tursa 0; bosilsa almashadi
const items = computed(() => bits.value.split('').map((b, i) => ({ id: 'b' + i, p: [(i % 16 - 7.5) * .62, 0, (Math.floor(i / 16) - 1.5) * .72], z: [.52, b === '1' ? .72 : .16, .56], c: b === '0' ? (i ? 'body' : 'gray') : i === 0 ? 'coral' : i < 12 ? 'teal' : 'blue', g: b === '1' ? .08 : 0, pick: true, k: 6, ...(i === 0 ? { l: 'ishora', lc: 'sm', la: 1 } : i === 6 ? { l: 'daraja', lc: 'sm', la: 1 } : i === 40 ? { l: 'kasr', lc: 'sm', la: 1 } : {}) })))
watch(raw, () => emit('finish'))
</script>
<template>
  <WidgetFrame title="Son kompyuterda qanday saqlanadi" intro="JavaScript’da har son 64 ta 0 va 1 bilan saqlanadi. Ular uch qismga bo‘lingan: ishora (musbat yoki manfiy), daraja (son qanchalik katta) va kasr qismi.
**Nima qilasiz:** son yozing yoki **kubchani bosib**, bitini o‘zgartiring. Yozgan soningiz o‘rniga aslida qaysi son saqlanganini solishtiring." note="**Pulni bunday saqlamang.** Summani eng kichik birlikda (tiyin, sent) butun son qilib yoki bazada `numeric` turida saqlang. Kasr son (`float`, `double`) og‘irlik, harorat kabi o‘lchovlar uchun yaraydi.">
    <div class="cd-p"><button v-for="x in PRE" :key="x" type="button" class="btn btn-soft btn-sm" @click="raw = x"><span class="mono">{{ x }}</span></button></div>
    <input v-model="raw" class="by-in" type="text" inputmode="decimal" maxlength="28" spellcheck="false" aria-label="Son" />
    <Blocks3D :items="items" :h="300" :az="-.28" :el=".7" :floor=".45" :pad="{ x: 14, t: 24, b: 12 }" label="64 bit: baland kub — 1, past — 0" @pick="id => flip(+id.slice(1))" />
    <div class="fl-b" role="group" aria-label="64 bit">
      <button v-for="(b, i) in bits" :key="i" type="button" :class="[i === 0 ? 's' : i < 12 ? 'e' : 'f', { on: b === '1' }]" :aria-label="`${i}-bit: ${b}`" @click="flip(i)">{{ b }}</button>
    </div>
    <div class="cd-lg"><span><i class="fl-s"></i>ishora — 1 bit</span><span><i class="fl-e"></i>daraja — 11 bit ({{ E }} − 1023 = {{ E - 1023 }})</span><span><i class="fl-f"></i>kasr — 52 bit</span></div>
    <div class="fl-x"><span>Aslida saqlangan qiymat</span><code :class="same ? 'ok' : 'no'">{{ exact(val) }}</code></div>
    <p class="wd-say" v-html="fmt(say)"></p>
    <table class="fl-t"><tbody>
      <tr><th>0.1</th><td>{{ exact(0.1) }}</td></tr>
      <tr><th>+ 0.2</th><td>{{ exact(0.2) }}</td></tr>
      <tr class="sum"><th>= yig‘indi</th><td>{{ exact(0.1 + 0.2) }}</td></tr>
      <tr><th>0.3</th><td>{{ exact(0.3) }}</td></tr>
    </tbody></table>
    <p class="wd-hint" v-html="fmt('Oxirgi ikki qator har xil — shuning uchun `0.1 + 0.2 === 0.3` → `false`.')"></p>
  </WidgetFrame>
</template>
