<script setup>
// Matn → grafema → kod nuqta → UTF-8 bayt; noto‘g‘ri kodlashda nima bo‘ladi
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt } from '../player.js'
import { utf8 } from '../hash.js'
const emit = defineEmits(['finish'])
const text = ref('Oʻzbek 👋🏽')
const PRE = [['Salom', 'Faqat lotin'], ['Oʻzbek 👋🏽', 'Oʻzbek va emoji'], ["o‘ o' oʻ o’", 'To‘rt xil apostrof'], ['é é', 'Ikki xil é'], ['👨‍👩‍👧', 'Oila']]
const sel = ref(null), bits = ref(false)
const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('uz', { granularity: 'grapheme' }) : null
const hex = (n, w) => n.toString(16).toUpperCase().padStart(w, '0')
const NAMES = { 0x27: 'oddiy apostrof', 0x2018: 'chap tirnoq ‘', 0x2019: 'o‘ng tirnoq ’', 0x02bb: 'ʻ — o‘zbek belgisi', 0x200d: 'ko‘rinmas ulagich (ZWJ)', 0x0301: 'ustiga urg‘u qo‘yuvchi', 0x20: 'bo‘shliq', 0xe9: 'tayyor é' }
const G = computed(() => {
  const s = text.value.slice(0, 40), list = seg ? [...seg.segment(s)].map(x => x.segment) : [...s]
  return list.map(g => ({ g, cps: [...g].map(c => { const cp = c.codePointAt(0); return { cp, u: 'U+' + hex(cp, 4), n: NAMES[cp] || (cp >= 0x1f3fb && cp <= 0x1f3ff ? 'teri rangi' : ''), b: Array.from(utf8(c)) } }) }))
})
const all = computed(() => Array.from(utf8(text.value)))
const st = computed(() => [['Ko‘rinadigan belgi', G.value.length, 'odam sanaydi'], ['Kod nuqta', [...text.value].length, '[...s].length'], ['UTF-16 birligi', text.value.length, 's.length'], ['UTF-8 bayt', all.value.length, 'tarmoqda, faylda, bazada']])
const CP = [0x20ac, 0x81, 0x201a, 0x192, 0x201e, 0x2026, 0x2020, 0x2021, 0x2c6, 0x2030, 0x160, 0x2039, 0x152, 0x8d, 0x17d, 0x8f, 0x90, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2013, 0x2014, 0x2dc, 0x2122, 0x161, 0x203a, 0x153, 0x9d, 0x17e, 0x178]
const moj = computed(() => all.value.map(b => String.fromCodePoint(b >= 0x80 && b < 0xa0 ? CP[b - 0x80] : b)).join(''))
const url = computed(() => { try { return encodeURIComponent(text.value) } catch { return '—' } })
const b64 = computed(() => btoa(String.fromCharCode(...all.value)))
const cls = b => (b < 0x80 ? 'a' : b < 0xc0 ? 'c' : 'h')
const bin = b => { const s = b.toString(2).padStart(8, '0'), n = b < 0x80 ? 1 : b < 0xc0 ? 2 : b < 0xe0 ? 3 : b < 0xf0 ? 4 : 5; return [s.slice(0, n), s.slice(n)] }
const cur = computed(() => (sel.value !== null && G.value[sel.value]) || null)
const say = computed(() => {
  const s = text.value
  if (!s) return 'Biror matn yozing.'
  if (cur.value) { const g = cur.value, n = g.cps.reduce((a, c) => a + c.b.length, 0); return g.cps.length > 1 ? `Ekranda **bitta** belgi, lekin kompyuterda u **${g.cps.length} ta** belgidan yig‘ilgan va ${n} bayt joy oladi. Matn o‘rtasidan kesilsa, bu belgi buzilib chiqadi.` : `${g.cps[0].u}${g.cps[0].n ? ' (' + g.cps[0].n + ')' : ''} — ${n} bayt. ` + (n === 1 ? 'Lotin harfi, raqam va oddiy tinish belgilari 1 baytga sig‘adi. Bu eski ASCII kodlashi bilan bir xil.' : 'Bu belgi bir nechta baytda saqlanadi. Birinchi baytning boshidagi birlar soni nechta bayt ekanini aytadi, qolgan baytlar doim `10` bilan boshlanadi — kompyuter shunga qarab belgilarni ajratadi.') }
  const n = G.value.length, b = all.value.length
  return b === n ? 'Bu matnda har belgi bir bayt, shuning uchun hamma o‘lchov bir xil chiqdi. O‘zbekcha `ʻ`, kirill harfi yoki emoji qo‘shsangiz, farq paydo bo‘ladi.' : `Odam ${n} ta belgi ko‘radi, JavaScript \`.length\` ${s.length} deydi, bazada esa matn ${b} bayt joy oladi. Belgi kartochkasini bosib, ichini ko‘ring.`
})
// 3D: har belgi — ustidagi minora, bitta kub — bitta bayt
const items = computed(() => { const L = G.value.slice(0, 16), o = [], C = { a: 'gray', h: 'blue', c: 'cyan' }
  L.forEach((x, i) => { let y = 0; const X = (i - (L.length - 1) / 2) * .95, on = sel.value === i; x.cps.forEach((c, q) => { c.b.forEach((b, k) => { o.push({ id: `${i}-${q}-${k}`, p: [X, y, 0], z: [.72, .34, .72], c: C[cls(b)], g: on ? .25 : 0, pick: true, k: 4, ...(L.length < 11 || on ? { l: hex(b, 2), lc: cls(b) === 'a' || cls(b) === 'c' ? 'mono bare sm nh' : 'mono inv sm nh', la: .5, lz: .38 } : {}) }); y += .37 }); y += .1 }); o.push({ id: 't' + i, p: [X, y, 0], z: .01, o: 0, sh: false, l: x.g === ' ' ? '␣' : x.g, lc: on ? 'on big' : 'big', la: 1 }) }); return o })
const pick = id => { const i = parseInt(id); sel.value = sel.value === i ? null : i }
watch(text, () => { sel.value = null; emit('finish') })
</script>
<template>
  <WidgetFrame title="Matn kompyuterda qanday saqlanadi" intro="Kompyuter harfni bilmaydi, faqat sonlarni saqlaydi. Har belgining **Unicode** jadvalida raqami bor (**kod nuqta**), **UTF-8** esa shu raqamni baytlarga aylantirish qoidasi.
**Nima qilasiz:** matn yozing yoki tayyor namunani tanlang, keyin belgini bosib, uning raqami va baytlarini ko‘ring." note="**O‘zbekcha matn uchun muhim:** klaviaturadagi `'`, telefon qo‘yadigan `‘` va rasmiy `ʻ` — uchta boshqa-boshqa belgi. Ko‘zga bir xil, kompyuter uchun esa har xil so‘z. Shuning uchun saqlashdan oldin bittaga keltiriladi.">
    <div class="cd-p"><button v-for="x in PRE" :key="x[1]" type="button" class="btn btn-soft btn-sm" @click="text = x[0]">{{ x[1] }}</button></div>
    <input v-model="text" class="by-in" type="text" maxlength="40" spellcheck="false" aria-label="Matn" />
    <Blocks3D v-if="G.length" :items="items" :h="320" :az="-.26" :el=".32" :floor=".5" :pad="{ x: 18, t: 40, b: 14 }" label="Belgilar va ularning baytlari, 3D" @pick="pick" />
    <div class="by-g">
      <button v-for="(x, i) in G" :key="i" type="button" class="by-c" :class="{ on: sel === i }" @click="sel = sel === i ? null : i">
        <b>{{ x.g === ' ' ? '␣' : x.g }}</b>
        <span v-for="(c, j) in x.cps" :key="j" class="by-u"><small>{{ c.u }}</small><span class="by-bs"><i v-for="(b, k) in c.b" :key="k" :class="cls(b)"><template v-if="bits"><u>{{ bin(b)[0] }}</u>{{ bin(b)[1] }}</template><template v-else>{{ hex(b, 2) }}</template></i></span></span>
      </button>
    </div>
    <div class="cd-lg"><span><i class="by-a"></i>1 baytli (ASCII)</span><span><i class="by-h"></i>bosh bayt</span><span><i class="by-d"></i>davomi</span><label class="wd-ch"><input v-model="bits" type="checkbox" /> bitlarni ko‘rsatish</label></div>
    <dl class="cd-f"><div v-for="s in st" :key="s[0]"><dt>{{ s[0] }}</dt><dd>{{ s[1] }}</dd><small class="by-s">{{ s[2] }}</small></div></dl>
    <p class="wd-say" v-html="fmt(say)"></p>
    <dl class="by-o">
      <div><dt>Base64</dt><dd>{{ b64 }}</dd></div>
      <div><dt>URL ichida</dt><dd>{{ url }}</dd></div>
      <div class="bad"><dt>UTF-8 matnni Windows-1252 deb o‘qisak</dt><dd>{{ moj }}</dd></div>
    </dl>
  </WidgetFrame>
</template>
