<script setup>
// AI yozgan PR: shubhali qatorlarni toping
import { ref, computed } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
// [belgi, kod, izoh?] — izoh bor qator = muammo
const PR = [
  { t: 'Vazifalarni CSV’ga eksport', s: 'Tavsif: “Eksport qo‘shildi, hamma testlar o‘tdi ✅”', l: [
    ['@', 'src/tasks/export.controller.ts'],
    ['+', "import { toCsv } from 'csv-easy-export'", 'Notanish paket. Haqiqatan bormi, kim chiqargan? Model ba’zan yo‘q paket nomini to‘qiydi, hujumchi esa shu nom bilan zararli paket chiqarib qo‘yadi (slopsquatting).'],
    ['+', "import { prisma } from '../db'"],
    ['+', "@Get('projects/:id/export')", 'Ruxsat tekshirilmaydi. Istalgan odam begona loyihani yuklab oladi (BOLA).'],
    ['+', "async exportTasks(@Param('id') id: string, @Query('status') status: string) {"],
    ['+', '  try {'],
    ['+', '    const rows = await prisma.$queryRawUnsafe('],
    ['+', "      `SELECT * FROM tasks WHERE project_id = '${id}' AND status = '${status}'`)", 'SQL’ga odam yozgan matn to‘g‘ridan-to‘g‘ri qo‘shilgan: `status=\' OR 1=1 --` hamma vazifani qaytaradi. `$queryRaw` tagged template yoki oddiy `findMany` ishlating.'],
    ['+', '    const day = new Date().toISOString().slice(0, 10)', 'UTC sana: Toshkentda tungi 00:00–05:00 orasida fayl **kechagi** kun bilan chiqadi.'],
    ['+', '    return { file: `tasks-${day}.csv`, body: toCsv(rows) }'],
    ['+', '  } catch {'],
    ['+', "    return { file: 'tasks.csv', body: '' }", 'Xato yashirilgan: baza ishlamasa, odam bo‘sh fayl oladi va “vazifam yo‘q ekan” deb o‘ylaydi. Jurnalda ham hech narsa yo‘q.'],
    ['+', '  }'], ['+', '}'],
    ['@', 'src/tasks/export.spec.ts'],
    ['-', "expect(res.body.split('\\n')).toHaveLength(4)"],
    ['+', 'expect(res.body).toBeDefined()', 'Test juda yumshoq: bo‘sh matn ham o‘tadi. “Hamma testlar o‘tdi” degani shundan. Testlardagi o‘zgarishni **birinchi** o‘qing.'],
  ] },
  { t: 'Vazifaga izohlar bloki', s: 'Tavsif: “Izohlar har 5 soniyada yangilanadi”', l: [
    ['@', 'src/components/TaskComments.vue'],
    ['+', 'const props = defineProps<{ task: any }>()', '`any` — TypeScript tekshiruvi shu joyda o‘chdi. API o‘zgarsa, xatoni hech kim aytmaydi.'],
    ['+', 'const comments = ref<Comment[]>([])'],
    ['+', 'onMounted(() => setInterval(load, 5000))', 'Taymer to‘xtatilmaydi: sahifadan chiqilsa ham so‘rov ketaveradi, qayta kirilsa — ikki baravar. `onUnmounted` da `clearInterval` kerak.'],
    ['+', 'async function load() {'],
    ['+', '  const res = await fetch(`/api/tasks/${props.task.id}/comments`)'],
    ['+', '  comments.value = await res.json()', 'Javob muvaffaqiyatlimi — tekshirilmagan (`res.ok`). 401 kelsa, izohlar o‘rniga xato obyekti tushadi.'],
    ['+', '}'],
    ['+', '<h3>{{ task.title }}</h3>'],
    ['+', '<div v-html="task.description" />', 'XSS: tavsifga `<img onerror=…>` yozgan odam boshqalarning sessiyasida kod ishlatadi. Matn yoki DOMPurify.'],
    ['+', '<li v-for="c in comments" :key="c.id">{{ c.text }}</li>'],
    ['+', '<button @click="emit(\'delete\')"><IconTrash /></button>', 'Tugmaning nomi yo‘q: ekran o‘quvchi “tugma” deydi, xolos. `aria-label="O‘chirish"`.'],
  ] },
]
const cur = ref(0), flag = ref({}), shown = ref({}), P = computed(() => PR[cur.value]), F = computed(() => flag.value[cur.value] || []), open = computed(() => !!shown.value[cur.value])
const bugs = computed(() => P.value.l.map((x, i) => (x[2] ? i : -1)).filter(i => i >= 0)), hit = computed(() => bugs.value.filter(i => F.value.includes(i)).length), extra = computed(() => F.value.filter(i => !bugs.value.includes(i)).length)
function tap(i) { if (open.value || P.value.l[i][0] === '@' || P.value.l[i][0] === '-') return; const f = F.value; flag.value = { ...flag.value, [cur.value]: f.includes(i) ? f.filter(x => x !== i) : [...f, i] } }
function check() { shown.value = { ...shown.value, [cur.value]: true }; emit('finish') }
function again() { flag.value = { ...flag.value, [cur.value]: [] }; shown.value = { ...shown.value, [cur.value]: false } }
</script>
<template>
  <WidgetFrame title="AI yozgan kodda xatolarni toping" intro="Bu kod ishlaydi va chiroyli ko‘rinadi, lekin ichida xatolar bor. Shubhali qatorlarni bosib belgilang, keyin “Tekshirish”ni bosing. Nechta xato borligini aytmaymiz: haqiqiy ishda ham hech kim aytmaydi.">
    <div class="jn-tabs"><button v-for="(x, i) in PR" :key="i" type="button" :class="{ on: cur === i }" @click="cur = i">{{ x.t }}<small>{{ shown[i] ? 'tekshirildi' : x.l.length + ' qator' }}</small></button></div>
    <p class="wd-hint">{{ P.s }}</p>
    <div class="wrw"><template v-for="(x, i) in P.l" :key="cur + '-' + i">
      <div v-if="x[0] === '@'" class="wrw-f"><Icon name="file" :size="14" /> {{ x[1] }}</div>
      <button v-else type="button" class="wrw-l" :class="[x[0] === '-' ? 'del' : 'add', { mark: F.includes(i), hit: open && x[2] && F.includes(i), miss: open && x[2] && !F.includes(i), extra: open && !x[2] && F.includes(i) }]" :aria-pressed="F.includes(i)" @click="tap(i)"><i>{{ x[0] }}</i><code>{{ x[1] }}</code><Icon v-if="F.includes(i) || (open && x[2])" :name="open ? (x[2] ? (F.includes(i) ? 'check' : 'eye') : 'x') : 'flag'" :size="15" /></button>
      <p v-if="open && x[2]" class="wrw-w" v-html="fmt(x[2])"></p>
    </template></div>
    <div class="cd-p"><button v-if="!open" type="button" class="btn btn-pri" :disabled="!F.length" @click="check"><Icon name="check" :size="15" /> Tekshirish ({{ F.length }})</button><button v-else type="button" class="btn" @click="again"><Icon name="reset" :size="15" /> Qayta</button></div>
    <p v-if="open" class="wd-say"><b>{{ hit }}/{{ bugs.length }}</b> muammo topildi{{ extra ? `, ${extra} ta ortiqcha belgi` : '' }}. {{ hit === bugs.length ? 'Hammasini topdingiz! Endi o‘ylang: bularning qaysi birini avtomatik tekshirsa bo‘ladi? Turlar, lint, ruxsat testlari.' : 'O‘tkazib yuborganlaringizni o‘qing: kod ishlagani uchun ular ko‘zga tashlanmaydi.' }}</p>
  </WidgetFrame>
</template>
