<script setup>
// Fayl ruxsatlari: 9 ta tugma — 3 ta raqam. Kim nima qila olishi darhol tekshiriladi
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const mode = ref(0o755), kind = ref('file'), WHO = [['egasi', 'user', 6], ['guruh', 'group', 3], ['qolganlar', 'other', 0]], BIT = [['r', 'o‘qish', 4, 'blue'], ['w', 'yozish', 2, 'amber'], ['x', 'bajarish', 1, 'green']]
const has = (g, b) => !!(mode.value >> g & b), oct = computed(() => mode.value.toString(8).padStart(3, '0')), sym = computed(() => WHO.map(w => BIT.map(b => (has(w[2], b[2]) ? b[0] : '-')).join('')).join(''))
const flip = (g, b) => { mode.value ^= b << g; emit('finish') }
const PRE = [[0o644, '644', 'oddiy fayl'], [0o755, '755', 'skript, papka'], [0o600, '600', '.env, SSH kaliti'], [0o777, '777', 'hammaga hammasi']]
const items = computed(() => { const o = []; WHO.forEach((w, i) => { const z = (i - 1) * 1.75, n = mode.value >> w[2] & 7
  o.push({ id: 'w' + i, s: 'model', m: 'user', p: [-3.9, 0, z], z: .72, c: ['blue', 'teal', 'gray'][i], l: w[0], lc: 'sm', la: 0 })
  BIT.forEach((b, k) => { const on = has(w[2], b[2]); o.push({ id: `${w[2]}-${b[2]}`, p: [-1.75 + k * 1.65, 0, z], z: [1.35, on ? .82 : .24, 1.2], c: on ? b[3] : 'body2', g: on ? .14 : 0, pick: true, l: b[0], ls: on ? b[2] : null, lc: on ? 'inv mono' : 'mono', la: 1, k: 4.4 }) })
  o.push({ id: 'n' + i, p: [3.55, 0, z], z: [1.05, .2 + n * .2, 1.05], c: n === 7 && i === 2 ? 'coral' : 'violet', g: .1, l: n, lc: n === 7 && i === 2 ? 'bad' : 'on', la: 1, k: 3.2 }) }); return o })
const tests = computed(() => { const d = kind.value === 'dir', T = d ? [['ls papka/', 4, 'ro‘yxatini ko‘rish'], ['cd papka/', 1, 'ichiga kirish'], ['touch papka/yangi', 3, 'ichida fayl yaratish yoki o‘chirish']] : [['cat deploy.sh', 4, 'mazmunini o‘qish'], ['echo … >> deploy.sh', 2, 'oxiriga qo‘shish'], ['./deploy.sh', 5, 'skriptni ishga tushirish']]; return T.map(t => [t[0], t[2], ...WHO.map(w => ((mode.value >> w[2] & 7) & t[1]) === t[1])]) })
const say = computed(() => { const m = oct.value, o = mode.value & 7; if (m === '777') return '`777` — hamma o‘qiydi, yozadi va ishga tushiradi. Serverdagi **istalgan** dastur bu faylni almashtirib qo‘yishi mumkin. “Ishlamayapti, 777 qilib ko‘ray” degan yechim muammoni yashiradi: odatda faylning egasi noto‘g‘ri bo‘ladi, uni `chown` tuzatadi.'; if (o & 2) return 'Qolganlarga ham **yozish** ruxsati berilgan. Serverdagi begona dastur bu fayl ichini o‘zgartirib qo‘ysa, keyingi safar uning kodi bajariladi.'; if (o & 4 && m[1] === '4' && m[0] === '6') return '`644` — oddiy fayl uchun odatiy ruxsat: egasi o‘qiydi va yozadi, qolganlar faqat o‘qiydi. Parol yoki kalit turgan `.env` uchun esa yaramaydi: uni hamma o‘qiy oladi.'; if (m === '600') return '`600` — faqat egasi o‘qiydi va yozadi. SSH maxfiy kaliti shunday bo‘lishi shart: boshqalar ham o‘qiy olsa, `ssh` kalitni ishlatmaydi va `UNPROTECTED PRIVATE KEY FILE` xatosini beradi.'; if (kind.value === 'dir' && !(mode.value >> 6 & 1)) return 'Papkada `x` “ishga tushirish” emas, **ichiga kirish** ruxsati. `x` bo‘lmasa, `r` bor bo‘lsa ham faqat fayl nomlari ko‘rinadi, ularni ochib bo‘lmaydi.'; if (m === '755') return '`755` — skript va papkalar uchun odatiy ruxsat: hamma o‘qiydi va ishga tushiradi, lekin faqat egasi o‘zgartira oladi.'; return `\`${m}\` — uchta raqam uchta guruhga tegishli: egasi, guruh, qolganlar. Har raqam yoqilgan ruxsatlarning yig‘indisi: \`r\` (o‘qish) = 4, \`w\` (yozish) = 2, \`x\` (bajarish) = 1.` })
watch(mode, () => emit('finish'))
</script>
<template>
  <WidgetFrame title="Fayl ruxsatlari: kim nima qila oladi" intro="Linux’da har faylga uch xil ruxsat beriladi: **o‘qish** (`r`), **yozish** (`w`), **bajarish** (`x`). Ular uch guruhga alohida belgilanadi: faylning egasi, uning guruhi va qolgan hamma.
**Nima qilasiz:** kublarni bosib, ruxsatni yoqing yoki o‘chiring. O‘ngda `chmod` buyrug‘iga yoziladigan raqam yig‘iladi, pastda kim nima qila olishi ko‘rinadi." note="**Harf bilan ham yozish mumkin:** `chmod u+x deploy.sh` — egasiga (`u`, user) bajarish ruxsatini qo‘shadi, qolgan ruxsatlarga tegmaydi. Raqam esa to‘qqizta ruxsatning hammasini qaytadan belgilaydi.">
    <div class="cd-p"><button v-for="p in PRE" :key="p[0]" type="button" class="btn btn-sm" :class="{ 'btn-soft': mode === p[0] }" @click="mode = p[0]"><span class="mono">{{ p[1] }}</span> <small>{{ p[2] }}</small></button></div>
    <Blocks3D :items="items" :h="360" :az="-.3" :el=".74" :floor=".7" :pad="{ x: 20, t: 26, b: 18 }" label="Ruxsat kalitlari" @pick="id => /^\d-\d$/.test(id) && flip(+id[0], +id[2])"><template #flat><div class="cd-p"><template v-for="w in WHO" :key="w[1]"><button v-for="b in BIT" :key="b[0]" type="button" class="btn btn-sm" :class="{ 'btn-soft': has(w[2], b[2]) }" @click="flip(w[2], b[2])">{{ w[0] }}: {{ b[0] }}</button></template></div></template></Blocks3D>
    <p class="chm"><code>chmod {{ oct }} deploy.sh</code> <code>{{ kind === 'dir' ? 'd' : '-' }}{{ sym }} aziz dev</code></p>
    <div class="cd-p"><button type="button" class="btn btn-sm" :class="{ 'btn-soft': kind === 'file' }" @click="kind = 'file'">Fayl</button><button type="button" class="btn btn-sm" :class="{ 'btn-soft': kind === 'dir' }" @click="kind = 'dir'">Papka</button></div>
    <div class="tw"><table class="chm-t"><thead><tr><th>Buyruq</th><th v-for="w in WHO" :key="w[1]">{{ w[0] }}</th></tr></thead><tbody><tr v-for="t in tests" :key="t[0]"><td><code>{{ t[0] }}</code> <small>{{ t[1] }}</small></td><td v-for="i in 3" :key="i" :class="t[i + 1] ? 'ok' : 'no'">{{ t[i + 1] ? 'bo‘ladi' : 'Permission denied' }}</td></tr></tbody></table></div>
    <p class="wd-say" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
