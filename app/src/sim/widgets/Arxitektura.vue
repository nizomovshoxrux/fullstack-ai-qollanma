<script setup>
// Arxitektura simulyatori: dizaynni o‘zgartiring, yuklama bering, qismlarni o‘chiring — kechikish, xato va narx darhol ko‘rinadi
import { ref, shallowRef, reactive, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Icon from '../../components/Icon.vue'
import ArchGraph from '../arch/ArchGraph.vue'
import { fmt, reduced } from '../player.js'
import { MISSIONS, FREE, startOf, designOf, check } from '../arch/missions.js'
import { ms, pct, N, say } from '../arch/say.js'
import '../../runner/sdsim.js'
const { run, Sim, normalize } = globalThis.__sd
const emit = defineEmits(['finish'])
const KEY = 'fq-arch'
const solved = reactive((() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {} } catch { return {} } })())
const first = MISSIONS.findIndex(m => !solved[m.id])
const cur = ref(first < 0 ? MISSIONS.length : first)
const m = computed(() => MISSIONS[cur.value] || FREE), free = computed(() => cur.value === MISSIONS.length)
const st = ref(startOf(m.value)), rps = ref(300), lg = ref(Math.log10(300))
const dz = computed(() => designOf(m.value, st.value)), D = computed(() => normalize(dz.value))
const f = shallowRef(null), hist = shallowRef([]), res = shallowRef(null), goals = ref(null), playing = ref(false), hint = ref(false), auto = ref(true), fast = ref(false)
const stage = ref(null)
let raf = 0, timer = 0, sim = null, io = null, visible = true

/* ---------- ko‘rinish: sokin holat ---------- */
function calm() { cancelAnimationFrame(raf); playing.value = false; const r = run(dz.value, { rps: m.value.sc.rps, seconds: 30 }); f.value = r.series[29]; hist.value = []; res.value = null }
function rebuild() { // erkin sinovda o‘zgarish ishlab turgan tizimga qo‘llanadi
  const old = sim; sim = new Sim(dz.value, { rps: rps.value })
  if (old) { sim.t = old.t; sim.spike = old.spike; sim.spikeEnd = old.spikeEnd; sim.log = old.log; for (const n in sim.S) if (old.S[n]) for (const k of ['down', 'slow', 'warm', 'back', 'back2', 'infR', 'brk']) if (old.S[n][k] !== undefined) sim.S[n][k] = old.S[n][k] }
}
function step() { if (!sim || !visible || !auto.value) return; f.value = sim.tick(); hist.value = [...hist.value.slice(-119), f.value] }
function loop() { clearInterval(timer); if (free.value) timer = setInterval(step, fast.value ? 60 : 250) }
function open() { hint.value = false; goals.value = null; if (free.value) { sim = null; hist.value = []; rebuild(); for (let i = 0; i < 12; i++) f.value = sim.tick(); res.value = null } else calm(); loop() }
function go(i) { cancelAnimationFrame(raf); playing.value = false; cur.value = i; st.value = startOf(m.value); open() }
watch(st, () => { if (free.value) rebuild(); else { goals.value = null; calm() } }, { deep: true })
watch(lg, v => { rps.value = Math.round(10 ** v / (v > 3 ? 50 : 10)) * (v > 3 ? 50 : 10); if (sim) sim.rps = rps.value })
watch(fast, loop)

/* ---------- topshiriqni sinash ---------- */
function test() {
  const r = run(dz.value, m.value.sc), T = r.series.length; res.value = r; goals.value = null; playing.value = true; emit('finish')
  const end = () => {
    playing.value = false; f.value = r.series[T - 1]; hist.value = r.series; goals.value = check(m.value, r)
    if (goals.value.every(g => g.ok)) { solved[m.value.id] = Math.min(solved[m.value.id] || Infinity, r.cost); try { localStorage.setItem(KEY, JSON.stringify(solved)) } catch { /* xotira yo‘q */ } }
  }
  if (reduced()) return end()
  const b = stage.value.getBoundingClientRect(); if (b.top < 60 || b.top > innerHeight * .6) stage.value.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const t0 = performance.now(); let last = -1
  const tick = ts => { if (!playing.value) return; const t = Math.floor(Math.max(0, ts - t0) / 1000 * Math.max(11, T / 8)); if (t >= T) return end(); if (t !== last) { last = t; f.value = r.series[t]; hist.value = r.series.slice(0, t + 1) } raf = requestAnimationFrame(tick) }
  raf = requestAnimationFrame(tick)
}
const todo = computed(() => (free.value ? [] : check(m.value, run(dz.value, { ...m.value.sc, seconds: 1, from: 0 }))))
const ok = computed(() => goals.value && goals.value.every(g => g.ok))
const solve = () => { st.value = { ...startOf(m.value), ...m.value.sol } }
const reset = () => { st.value = startOf(m.value) }

/* ---------- erkin sinov hodisalari ---------- */
const on = n => D.value.C[n] && sim
function ev(e) { if (!sim) return; sim.event(e); emit('finish') }
const broken = n => { const s = sim && sim.S[n], c = D.value.C[n]; return s && (s.down || s.slow > 1 || (c.type !== 'db' && c.type !== 'external' && s.alive < c.replicas)) }
function hit(n) { if (broken(n.name)) ev({ restore: n.name }); else ev({ kill: n.name }); step() }
const EV = computed(() => { f.value; const C = D.value.C; return [['Odam 5 barobar ko‘paysin', 'flame', { spike: 5, for: 30 }], ['Data-markazni o‘chirish', 'zap', { zone: 'a' }], C.cache && ['Keshni tozalash', 'reset', { flush: 'cache' }], C.llm && ['AI jim qolsin', 'bot', { kill: 'llm' }], ['Bazani o‘chirish', 'database', { kill: 'db' }]].filter(Boolean) })
function heal() { if (!sim) return; sim.spike = 1; sim.spikeEnd = 0; Object.keys(sim.S).forEach(n => { if (broken(n)) sim.event({ restore: n }) }) }

/* ---------- ko‘rsatkichlar ---------- */
const cost = computed(() => globalThis.__sd.cost(D.value, free.value ? rps.value : m.value.sc.rps))
const span = computed(() => (free.value ? 120 : m.value.sc.seconds))
const lineP = computed(() => { let o = '', pen = false; hist.value.forEach((r, i) => { if (r.p95 === null) { pen = false; return } const x = i / (span.value - 1) * 120, y = 28 - Math.max(0, Math.min(1, (Math.log10(Math.max(10, r.p95)) - 1) / 3)) * 26; o += (pen ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); pen = true }); return o })
const areaE = computed(() => { const h = hist.value; if (!h.length) return ''; const X = i => (i / (span.value - 1) * 120).toFixed(1); return 'M0 29' + h.map((r, i) => `L${X(i)} ${(29 - r.errors * 27).toFixed(1)}`).join('') + `L${X(h.length - 1)} 29Z` })
const lineR = computed(() => { const h = hist.value, mx = Math.max(1, ...h.map(r => r.rps)); return h.map((r, i) => `${i ? 'L' : 'M'}${(i / (span.value - 1) * 120).toFixed(1)} ${(29 - r.rps / mx * 26).toFixed(1)}`).join('') })
const evT = e => { const n = e.kill && dz.value.components[e.kill], l = n && (n.label || e.kill); return e.spike ? `odamlar ${e.spike} barobar ko‘payadi` : e.zone ? 'bitta data-markaz o‘chadi' : n ? (n.type === 'service' ? `bitta ${l} serveri o‘chadi` : n.type === 'external' ? `${l} jim qoladi` : `${l} o‘chadi`) : '' }
const said = computed(() => say(f.value, D.value))

/* ---------- boshqaruv ---------- */
const LB = { replicas: 'Nechta', size: 'Kattaligi', zones: 'Nechta data-markazda', pool: 'Har biri bazaga nechta ulanadi', timeout: 'Javobni kutish chegarasi', pooler: 'PgBouncer: ulanishlarni birlashtiruvchi', standby: 'Zaxira nusxa: asosiysi o‘chsa, o‘rniga o‘tadi', breaker: 'Circuit breaker: o‘chgan xizmatga so‘rov yubormaslik', fallback: 'Zaxira javob: o‘rniga boshqa narsa ko‘rsatish' }
// har qism nima qiladi — boshlovchi uchun bir gap
const WHAT = { cdn: 'Rasm va tayyor sahifalarni foydalanuvchiga yaqin joydan beradi.', lb: 'So‘rovlarni serverlar orasida taqsimlaydi.', service: 'So‘rovni qabul qilib, javob tayyorlaydigan dastur serveri.', cache: 'Ko‘p so‘raladigan javoblarni tez xotirada tayyor ushlab turadi.', db: 'Asosiy ma’lumot saqlanadigan baza.', queue: 'Sekin ishlarni navbatga qo‘yadi, foydalanuvchi kutmaydi.', worker: 'Navbatdagi ishlarni fonda bajaradi.', external: 'Boshqa kompaniyaning xizmati: tezligi sizga bog‘liq emas.' }
const groups = computed(() => { const g = {}; for (const [n, k, v] of m.value.ctl) (g[n] ||= []).push({ k, v, key: n + '.' + k }); return Object.entries(g).map(([n, l]) => { const c = m.value.design.components[n]; return { n, label: c.label || n, type: c.type, on: l.find(x => x.k === 'on'), l: l.filter(x => x.k !== 'on') } }) })
const val = (k, v) => (k === 'timeout' ? (v ? v / 1000 + ' s' : 'yo‘q') : v)
const bump = (c, d) => { const i = c.v.indexOf(st.value[c.key]) + d; if (c.v[i] !== undefined) st.value[c.key] = c.v[i] }
onMounted(() => { open(); io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(stage.value) })
onBeforeUnmount(() => { cancelAnimationFrame(raf); clearInterval(timer); playing.value = false; io && io.disconnect() })
void nextTick
</script>
<template>
  <WidgetFrame title="O‘zingiz server quring" intro="Har topshiriqda haqiqiy hayotdagi bitta muammo bor. Pastda server sonini, kattaligini va qo‘shimcha qismlarni o‘zgartiring, keyin **Sinash** ni bosing: odamlar kela boshlaydi va qaysi qism to‘lib qolishini ko‘rasiz." note="Bu — o‘quv modeli, narxlar taxminiy. O‘z tizimingizda aniq raqamni **yuklama testi** beradi, sabab va oqibat esa aynan shunday.">
    <template #actions><span class="ll-pr">{{ MISSIONS.filter(x => solved[x.id]).length }}/{{ MISSIONS.length }}</span></template>
    <div class="ll-n ar-m"><button v-for="(x, i) in MISSIONS" :key="x.id" type="button" :class="{ on: i === cur, ok: solved[x.id] }" :aria-label="`${i + 1}-topshiriq: ${x.t}`" @click="go(i)"><Icon v-if="solved[x.id] && i !== cur" name="check" :size="13" /><template v-else>{{ i + 1 }}</template></button><button type="button" class="ar-fr" :class="{ on: free }" @click="go(MISSIONS.length)"><Icon name="flask" :size="14" /> Erkin sinov</button></div>
    <div class="ll-t"><b>{{ m.t }}</b><p v-html="fmt(m.d)"></p></div>
    <div class="ar-w"><div class="ar">
      <div ref="stage" class="ar-st">
        <div class="ar-k">
          <div><span>So‘rovlar</span><b>{{ f ? N(f.rps) : 0 }}<small>/s</small></b><svg viewBox="0 0 120 30" preserveAspectRatio="none" aria-hidden="true"><path :d="lineR" /></svg></div>
          <div :class="{ bad: f && (f.p95 === null || f.p95 > 1000), warn: f && f.p95 > 300 && f.p95 <= 1000 }"><span>Javob vaqti (p95)</span><b>{{ f ? ms(f.p95) : '—' }}</b><svg viewBox="0 0 120 30" preserveAspectRatio="none" aria-hidden="true"><path :d="lineP" /></svg></div>
          <div :class="{ bad: f && f.errors > .01 }"><span>Xatolar</span><b>{{ f ? pct(f.errors) : '—' }}</b><svg viewBox="0 0 120 30" preserveAspectRatio="none" aria-hidden="true"><path :d="areaE" class="ar-ar" /></svg></div>
          <div :class="{ bad: m.goals.cost && cost.total > m.goals.cost }"><span>Oylik narxi</span><b>${{ N(cost.total) }}</b><small v-if="m.goals.cost">byudjet ${{ m.goals.cost }}</small></div>
        </div>
        <ArchGraph :d="D" :f="f" :click="free" @node="hit" />
        <p class="ar-dg" :class="said.c" aria-live="polite" v-html="fmt(said.t)"></p>
        <div v-if="!free" class="ar-tl"><span class="ar-tb"><i :style="{ width: (playing || goals ? hist.length / m.sc.seconds * 100 : 0) + '%' }"></i><em v-for="(e, i) in m.sc.events || []" :key="i" :style="{ left: e.at / m.sc.seconds * 100 + '%' }" :class="{ past: hist.length > e.at }"></em></span><small><template v-if="playing">{{ hist.length }}-soniya</template><template v-else>{{ m.sc.seconds }} soniyalik sinov</template><template v-for="(e, i) in m.sc.events || []" :key="i"> · <b>{{ e.at }}-s:</b> {{ evT(e) }}</template></small></div>
      </div>
      <div class="ar-sd">
        <div v-if="free" class="ar-ev">
          <div class="wd-c"><label><span>Soniyasiga so‘rov: <b>{{ N(rps) }}</b></span><input v-model.number="lg" type="range" min="1" max="4.4" step="0.02" /></label></div>
          <div class="cd-p"><button v-for="e in EV" :key="e[0]" type="button" class="btn btn-sm" @click="ev(e[2])"><Icon :name="e[1]" :size="14" /> {{ e[0] }}</button><button type="button" class="btn btn-sm btn-soft" @click="heal"><Icon name="check" :size="14" /> Hammasini tiklash</button></div>
          <div class="cd-p"><button type="button" class="btn btn-sm" @click="auto = !auto"><Icon :name="auto ? 'pause' : 'play'" :size="14" /> {{ auto ? 'To‘xtatish' : 'Davom etish' }}</button><button type="button" class="btn btn-sm" :aria-pressed="fast" @click="fast = !fast"><Icon name="stepF" :size="14" /> {{ fast ? '4×' : '1×' }}</button><small class="wd-hint">Rasmdagi qismni bosing — uning bitta serveri o‘chadi.</small></div>
        </div>
        <div class="ar-c">
          <fieldset v-for="g in groups" :key="g.n" :class="{ off: g.on && !st[g.on.key] }">
            <legend><label v-if="g.on" class="wd-ch"><input v-model="st[g.on.key]" type="checkbox" /> {{ g.label }}</label><template v-else>{{ g.label }}</template><small v-if="cost.by[g.n]">${{ cost.by[g.n] }}</small></legend>
            <small v-if="WHAT[g.type]" class="ar-wh">{{ WHAT[g.type] }}</small>
            <template v-if="!g.on || st[g.on.key]"><div v-for="c in g.l" :key="c.key" class="ar-l">
              <label v-if="!c.v" class="wd-ch"><input v-model="st[c.key]" type="checkbox" /> {{ LB[c.k] }}</label>
              <template v-else><span>{{ c.k === 'replicas' && g.type === 'db' ? 'O‘qish uchun nusxalar' : LB[c.k] }}</span>
                <span v-if="c.k === 'replicas'" class="ar-n2"><button type="button" :disabled="st[c.key] === c.v[0]" :aria-label="g.label + ': kamaytirish'" @click="bump(c, -1)">−</button><b>{{ st[c.key] }}</b><button type="button" :disabled="st[c.key] === c.v[c.v.length - 1]" :aria-label="g.label + ': ko‘paytirish'" @click="bump(c, 1)">+</button></span>
                <span v-else class="ar-sg"><button v-for="v in c.v" :key="v" type="button" :class="{ on: st[c.key] === v }" @click="st[c.key] = v">{{ val(c.k, v) }}</button></span>
              </template>
            </div></template>
          </fieldset>
        </div>
        <template v-if="!free">
          <ul class="ar-gl"><li v-for="(g, i) in goals || todo" :key="i" :class="goals ? (g.ok ? 'ok' : 'no') : ''"><Icon :name="goals ? (g.ok ? 'check' : 'x') : 'target'" :size="14" /> {{ g.t }}<b v-if="goals">{{ g.v }}</b></li></ul>
          <div class="ar-go"><button type="button" class="btn btn-pri" :disabled="playing" @click="test"><Icon name="play" :size="15" /> {{ playing ? 'Sinalmoqda…' : 'Sinash' }}</button><button type="button" class="btn btn-sm" @click="hint = !hint"><Icon name="bulb" :size="14" /> Maslahat</button><button type="button" class="btn btn-sm" aria-label="Boshlang‘ich holat" @click="reset"><Icon name="reset" :size="14" /></button><button v-if="hint" type="button" class="btn btn-sm btn-soft" @click="solve">Yechimni qo‘yish</button></div>
          <p v-if="hint" class="ll-hint" v-html="fmt(m.hint)"></p>
        </template>
      </div>
    </div></div>
    <div v-if="ok" class="ll-ok"><Icon name="check" :size="17" /><div><p v-html="fmt(m.done)"></p><p v-if="res.cost > m.best" class="ar-bs">Sizniki — ${{ res.cost }}. <b>${{ m.best }}</b> ga ham qilsa bo‘ladi, topib ko‘ring.</p><p v-else class="ar-bs">Bu — eng arzon yechim: <b>${{ res.cost }}</b>.</p></div><button type="button" class="btn btn-pri btn-sm" @click="go(cur + 1)">{{ cur < MISSIONS.length - 1 ? 'Keyingisi' : 'Erkin sinov' }}</button></div>
    <p v-else-if="goals" class="wd-hint">Hali emas. Qizil shartlarga va rasmdagi eng qizil qismga qarang: o‘sha to‘lib qolgan. Bitta narsani o‘zgartirib, qayta sinang.</p>
  </WidgetFrame>
</template>
