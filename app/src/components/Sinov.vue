<script setup>
/* Bosh sahifadagi kichik mashq: CSS yoziladi, tugma shu zahoti o‘zgaradi, tekshiruv o‘zi yashil bo‘ladi */
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import Icon from './Icon.vue'
import CodeEditor from './CodeEditor.vue'
import JAMI from '../lib/jami.json'
import { bus } from '../lib/store.js'
import { reduced } from '../sim/ekran.js'
const BOSH = '.tugma {\n  background: gray;\n  border-radius: 0px;\n}', TAYYOR = [['gray', 'orange'], ['0px', '16px']]
const code = ref(BOSH), host = ref(null), ok = ref([false, false]), typing = ref(false), win = computed(() => ok.value.every(Boolean)); let root, sheet, btn, tm, dead = false
const BASE = `:host{all:initial}.k{font-family:Onest,"Onest Variable",system-ui,sans-serif;display:grid;justify-items:center;gap:4px;color:#14171b;text-align:center}.k img{width:132px;height:auto;display:block;margin-bottom:2px;filter:drop-shadow(0 12px 14px rgb(20 23 27 / .28))}.k b{font-size:17px}.k span{font-size:15px;color:#5b646f}@media(max-width:640px){.k{grid-template-columns:auto auto;justify-items:start;align-items:end;column-gap:16px}.k img{width:92px;grid-row:1/4;margin:0}.k b{align-self:end}.k .tugma{margin-top:8px}}
.tugma{all:unset;box-sizing:border-box;margin-top:12px;padding:13px 24px;font:600 16px Onest,"Onest Variable",system-ui,sans-serif;color:#fff;cursor:pointer;transition:background .35s,border-radius .35s,transform .25s;text-align:center}.tugma:active{transform:scale(.96)}`
/* ko‘rinmas nusxada o‘lchanadi: unda silliq o‘tish yo‘q, natija darrov aniq */
function look() { if (!btn) return; sheet.textContent = code.value; const s = getComputedStyle(btn), m = (s.backgroundColor.match(/[\d.]+/g) || []).map(Number); ok.value = [m[0] > 215 && m[1] > 85 && m[1] < 195 && m[2] < 95, parseFloat(s.borderTopLeftRadius) >= 12] }
watch(code, look)
watch(win, v => { if (v && !reduced()) bus.confetti++ })
/* ko‘rsatib berish: kod harfma-harf yoziladi */
async function show() {
  if (typing.value) return; typing.value = true; if (win.value) code.value = BOSH; const nap = ms => new Promise(r => (tm = setTimeout(r, ms))); await nap(250)
  for (const [a, b] of TAYYOR) { const i = code.value.indexOf(': ' + a); if (i < 0) continue; const h = code.value.slice(0, i + 2), t = code.value.slice(i + 2 + a.length); for (let k = a.length - 1; k >= 0 && !dead; k--) { code.value = h + a.slice(0, k) + t; await nap(55) } for (let k = 1; k <= b.length && !dead; k++) { code.value = h + b.slice(0, k) + t; await nap(105) } await nap(520) }
  typing.value = false
}
onMounted(() => { root = host.value.attachShadow({ mode: 'open' }); root.innerHTML = `<style>${BASE}</style><style id="u"></style><div class="k"><img src="./qurilma/telefon_t.webp" alt=""><b>Telefon</b><span>4 200 000 so‘m</span><button class="tugma" type="button">Savatga qo‘shish</button></div><i class="tugma" aria-hidden="true" style="position:absolute;visibility:hidden;pointer-events:none;transition:none!important">.</i>`; sheet = root.getElementById('u'); btn = root.querySelector('i.tugma'); look() })
onBeforeUnmount(() => { dead = true; clearTimeout(tm) })
</script>
<template>
  <div class="snv" :class="{ win }">
    <div class="snv-c">
      <p class="snv-t">Tugma zerikarli ko‘rinyapti. Rangini <code>orange</code>, burchagini <code>16px</code> qiling.</p>
      <div class="snv-e" :class="{ tegilgan: code !== BOSH }"><p><Icon name="file" :size="14" /> uslub.css <span>shu yerda o‘zgartiring</span></p><CodeEditor v-model="code" lang="css" :min-lines="4" label="CSS kod" /></div>
      <ul class="snv-k"><li v-for="(t, i) in ['Tugma to‘q sariq rangda', 'Burchagi yumaloq']" :key="t" :class="{ ok: ok[i] }"><i><Icon name="check" :size="13" :stroke="3.4" /></i>{{ t }}</li></ul>
      <p v-if="win" class="snv-w" role="status">Ishladi, bu sizning kodingiz. Shunaqa {{ JAMI.ex }} ta mashq bor: HTML, CSS, JavaScript, SQL, Git, server va AI.</p>
      <button v-else type="button" class="btn btn-sm" :disabled="typing" @click="show"><Icon name="play" :size="14" /> Qanday yozilishini ko‘rsatish</button>
    </div>
    <div class="snv-v"><div class="snv-b" aria-hidden="true"><i></i><i></i><i></i><span>dokon.uz</span></div><div ref="host" class="snv-h"></div></div>
  </div>
</template>
