<script setup>
// Terminal: kiritish, tarix (↑↓), Tab bilan to‘ldirish, izoh paneli va ichki matn muharriri.
import { ref, computed, watch, nextTick, onBeforeUnmount } from 'vue'
import Icon from '../../components/Icon.vue'
import { explain, man } from './doc.js'
import { fmt, reduced } from '../player.js'
const props = defineProps({ sh: Object, hello: String, suggest: Array })
const emit = defineEmits(['ran', 'change'])
const lines = ref([]), text = ref(''), buf = ref(''), edit = ref(null), prm = ref(null), inp = ref(null), box = ref(null), hint = ref([]), last = ref(''), busy = ref(false)
let hi = 0, draft = '', key = 0, typing = 0
const COL = { 1: 'b', 2: 'dim', 30: 'k', 31: 'r', 32: 'g', 33: 'y', 34: 'bl', 35: 'm', 36: 'c' }
function ansi(s) { // SGR ranglari → bo‘laklar
  const out = []; let cls = []
  for (const p of s.split(/(\x1b\[[\d;]*m)/)) { const m = /^\x1b\[([\d;]*)m$/.exec(p); if (m) { for (const c of (m[1] || '0').split(';')) { if (c === '0' || c === '') cls = []; else if (COL[c]) cls = [...cls.filter(z => (c === '1' ? z !== 'b' : z === 'b' || z === 'dim')), COL[c]] } } else if (p) out.push([cls.map(c => 'a-' + c).join(' '), p]) }
  return out
}
// git ko‘p oddiy xabarni ham stderr’ga yozadi: faqat buyruq yiqilganda qizartiramiz, hint — sariq
const seg = (chunks, code) => chunks.flatMap(([fd, s]) => { s = s.replace(/Rebasing \(\d+\/\d+\)\r| +\r/g, ''); if (fd !== 2 || !code) return ansi(s); return s.split(/(?<=\n)/).map(l => [/^hint:/.test(l) ? 'a-y' : /^(To |From |   [0-9a-f]{7}\.\.)/.test(l) ? '' : 'err', l]) })
const prompt = () => ({ ...props.sh.prompt(), bad: props.sh.st !== 0 })
function reset() {
  lines.value = props.hello ? [{ i: ++key, note: props.hello }] : []; text.value = buf.value = last.value = ''; edit.value = null; hint.value = []; prm.value = prompt(); hi = props.sh.hist.length
  const h = props.sh.hooks
  h.man = man
  h.edit = (path, tool, cb) => { edit.value = { path, tool, cb, text: (props.sh.get(path) || {}).s || '', title: tool === 'rebase' ? 'Rebase rejasi: qatorlar tartibi va amalini o‘zgartiring' : path } }
  h.commitMsg = (done, st) => { edit.value = { path: '.git/COMMIT_EDITMSG', tool: 'commit', done, title: 'Commit xabari: birinchi qator — qisqa mazmun', text: '\n# Xabarni yozing. # bilan boshlangan qatorlar tashlab yuboriladi.\n#\n' + st.replace(/^/gm, '# ').trimEnd() + '\n' }; return 0 }
}
watch(() => props.sh, reset, { immediate: true })
const bottom = () => nextTick(() => { if (box.value) box.value.scrollTop = box.value.scrollHeight })
function run(cmd) {
  const sh = props.sh, p = buf.value ? null : prompt(), src = buf.value ? buf.value + '\n' + cmd : cmd
  hint.value = []
  if (!src.trim()) { lines.value.push({ i: ++key, p, c: cmd, o: [] }); return bottom() }
  if (cmd.trim()) { sh.hist.push(cmd); hi = sh.hist.length; draft = '' }
  sh.clock += 3; sh.seen = []
  const r = sh.run(src, { tty: true, partial: true, in: null })
  if (r.need) { lines.value.push({ i: ++key, p, c: cmd, cont: !p }); buf.value = src; return bottom() }
  buf.value = ''
  if (/\x1b\[2J/.test(r.out)) { lines.value = []; prm.value = prompt(); emit('ran', { cmd: src, res: r }); return }
  const l = { i: ++key, p, c: cmd, cont: !p, r, o: seg(r.chunks, r.code), bad: r.code !== 0 }
  lines.value.push(l); if (lines.value.length > 200) lines.value.splice(0, 50)
  last.value = src; prm.value = prompt()
  if (r.exited) lines.value.push({ i: ++key, note: 'Bu o‘quv terminali — yopilmaydi. Davom eting.' })
  if (!edit.value) emit('ran', { cmd: src, res: r, seen: sh.seen }); else pend = { l, r, src }
  bottom()
}
let pend = null
function saveEdit(ok) {
  const e = edit.value, sh = props.sh; edit.value = null
  if (e.done) { const t = e.text.split('\n').filter(x => x[0] !== '#').join('\n').trim(); try { sh.st = sh.git.resume(() => e.done(ok ? t : '')) || 0 } catch (x) { pend.r.chunks.push([2, x.message + '\n']); sh.st = 1 } } else if (ok) {
    const er = sh.writeFile(e.path, e.text); if (er) lines.value.push({ i: ++key, note: `${e.path}: ${er}` })
    if (e.cb) try { sh.st = sh.git.resume(() => e.cb(e.text)) || 0 } catch (x) { pend.r.chunks.push([2, x.message + '\n']); sh.st = 1 }
  } else if (e.cb) { const d = sh.get(sh.dirname(sh.dirname(e.path))); if (d) d.c.delete('rebase-merge'); pend.r.chunks.push([2, 'Rebase bekor qilindi.\n']) }
  if (pend) { const p = pend; pend = null; p.r.code = sh.st; p.r.out = p.r.chunks.filter(x => x[0] === 1).map(x => x[1]).join(''); p.r.err = p.r.chunks.filter(x => x[0] === 2).map(x => x[1]).join(''); const l = lines.value.find(x => x.i === p.l.i); if (l) { l.o = seg(p.r.chunks, sh.st); l.bad = sh.st !== 0 } prm.value = prompt(); emit('ran', { cmd: p.src, res: p.r, seen: sh.seen }) } else emit('change')
  bottom(); nextTick(focus)
}
function submit() { if (busy.value) return; const c = text.value; text.value = ''; run(c) }
function complete() {
  const r = props.sh.complete(text.value), L = r.list
  if (!L.length) return
  let c = L[0]; for (const x of L) while (!x.startsWith(c)) c = c.slice(0, -1)
  if (c.length > r.w.length || L.length === 1) text.value = r.pre + (L.length === 1 ? L[0] : c)
  hint.value = L.length > 1 ? L.slice(0, 40).map(x => x.trim()) : []
}
function onKey(e) {
  if (e.key === 'Enter') { e.preventDefault(); submit() } else if (e.key === 'Tab' && !e.shiftKey) { if (text.value) { e.preventDefault(); complete() } } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    e.preventDefault(); hist(e.key === 'ArrowUp' ? -1 : 1)
  } else if (e.ctrlKey && e.key.toLowerCase() === 'c' && inp.value.selectionStart === inp.value.selectionEnd) { e.preventDefault(); lines.value.push({ i: ++key, p: buf.value ? null : prompt(), c: text.value + '^C', o: [] }); text.value = buf.value = ''; bottom() } else if (e.ctrlKey && e.key.toLowerCase() === 'l') { e.preventDefault(); lines.value = [] } else if (e.ctrlKey && e.key.toLowerCase() === 'u') { e.preventDefault(); text.value = '' }
}
function hist(d) { const h = props.sh.hist; if (hi === h.length) draft = text.value; hi = Math.max(0, Math.min(h.length, hi + d)); text.value = hi === h.length ? draft : h[hi]; nextTick(() => { const n = text.value.length; inp.value && inp.value.setSelectionRange(n, n) }) }
function put(s) { const el = inp.value, a = el.selectionStart ?? text.value.length; text.value = text.value.slice(0, a) + s + text.value.slice(el.selectionEnd ?? a); nextTick(() => { el.focus({ preventScroll: true }); el.setSelectionRange(a + s.length, a + s.length) }) }
const focus = () => inp.value && inp.value.focus({ preventScroll: true })
// buyruqlarni “yozib” bajarish (yechimni ko‘rsatish)
async function type(list) {
  const t = ++typing; busy.value = true
  for (const c of list) {
    if (c.edit) { if (edit.value) { edit.value.text = typeof c.edit === 'function' ? c.edit(edit.value.text) : c.edit; await wait(900, t); if (t !== typing) return; saveEdit(true) } await wait(500, t); continue }
    for (const ln of c.split('\n')) { text.value = ''; if (reduced()) text.value = ln; else for (const ch of ln) { text.value += ch; await wait(22, t); if (t !== typing) return } await wait(260, t); if (t !== typing) return; const x = text.value; text.value = ''; run(x) }
    await wait(650, t); if (t !== typing) return
  }
  busy.value = false
}
const wait = (ms, t) => new Promise(r => setTimeout(() => r(t === typing), ms))
const stop = () => { typing++; busy.value = false; text.value = '' }
onBeforeUnmount(stop)
const about = computed(() => { const s = text.value.trim() || last.value.split('\n')[0]; return s ? explain(s).filter(x => x.d) : [] })
const clicked = () => { const s = window.getSelection && String(window.getSelection()); if (!s) focus() }
const touch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches
defineExpose({ type, stop, focus, run, reset, busy })
</script>
<template>
  <div class="tm">
    <div class="tm-h"><i></i><i></i><i></i><span>{{ prm ? prm.u : '' }}</span></div>
    <div ref="box" class="tm-b" @click="clicked">
      <div v-for="l in lines" :key="l.i" class="tm-l">
        <p v-if="l.note" class="tm-n" v-html="fmt(l.note)"></p>
        <template v-else>
          <div class="tm-c"><span v-if="l.p" class="tm-p"><b>{{ l.p.p }}</b><u v-if="l.p.b">({{ l.p.b.b }}{{ l.p.b.op ? '|' + l.p.b.op : '' }})</u><i :class="{ bad: l.p.bad }">$</i></span><span v-else class="tm-p"><i>&gt;</i></span><span class="tm-t">{{ l.c }}</span></div>
          <pre v-if="l.o && l.o.length" class="tm-o"><span v-for="(s, k) in l.o" :key="k" :class="s[0]">{{ s[1] }}</span></pre>
        </template>
      </div>
      <div v-if="!edit" class="tm-c tm-in">
        <span class="tm-p"><template v-if="!buf && prm"><b>{{ prm.p }}</b><u v-if="prm.b">({{ prm.b.b }}{{ prm.b.op ? '|' + prm.b.op : '' }})</u><i>$</i></template><i v-else>&gt;</i></span>
        <input ref="inp" v-model="text" class="tm-i" type="text" aria-label="Buyruq" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" :readonly="busy" @keydown="onKey">
      </div>
      <p v-if="hint.length" class="tm-hint"><button v-for="h in hint" :key="h" type="button" @click.stop="text = text.replace(/\S*$/, '') + h; focus()">{{ h }}</button></p>
    </div>
    <div v-if="touch && !edit" class="tm-q"><button type="button" @click="complete(); focus()">Tab</button><button type="button" aria-label="Oldingi buyruq" @click="hist(-1)">↑</button><button type="button" aria-label="Keyingi buyruq" @click="hist(1)">↓</button><button v-for="k in ['-', '/', '|', '>', '~', '*', '&quot;', '$']" :key="k" type="button" @click="put(k)">{{ k }}</button><button type="button" class="go" @click="submit(); focus()">Enter</button></div>
    <div v-if="edit" class="tm-e"><header><b>{{ edit.title }}</b><span>muharrir</span></header><textarea v-model="edit.text" spellcheck="false" aria-label="Matn muharriri" autofocus @keydown.ctrl.s.prevent="saveEdit(true)" @keydown.meta.s.prevent="saveEdit(true)" @keydown.esc="saveEdit(false)"></textarea><footer><button type="button" class="btn btn-pri btn-sm" @click="saveEdit(true)">Saqlash va yopish</button><button type="button" class="btn btn-sm" @click="saveEdit(false)">Bekor qilish</button></footer></div>
    <div class="tm-x" aria-live="polite">
      <template v-if="about.length"><span v-for="(a, k) in about" :key="k" class="tm-w" :class="'w-' + a.k"><code>{{ a.s }}</code><span v-html="fmt(a.d)"></span></span></template>
      <span v-else class="tm-w0">Buyruq yozing — har bo‘lagi nima qilishi shu yerda chiqadi. <kbd>Tab</kbd> to‘ldiradi, <kbd>↑</kbd> oldingisini qaytaradi.</span>
    </div>
  </div>
</template>
