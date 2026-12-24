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
    ['+', "import { toCsv } from 'csv-easy-export'", 'Notanish paket. Mavjudmi, kim chiqargan, qachondan beri? Model o‘ylab topgan nomni hujumchi ro‘yxatdan o‘tkazib qo‘yishi mumkin (slopsquatting).'],
    ['+', "import { prisma } from '../db'"],
    ['+', "@Get('projects/:id/export')", 'Ruxsat tekshiruvi yo‘q: na guard, na `orgId`. Istalgan foydalanuvchi begona loyihani yuklab oladi (BOLA).'],
    ['+', "async exportTasks(@Param('id') id: string, @Query('status') status: string) {"],
    ['+', '  try {'],
    ['+', '    const rows = await prisma.$queryRawUnsafe('],
    ['+', "      `SELECT * FROM tasks WHERE project_id = '${id}' AND status = '${status}'`)", 'SQL satr bilan yig‘ilgan: `status=\' OR 1=1 --` hamma vazifani qaytaradi. `$queryRaw` tagged template yoki oddiy `findMany` ishlating.'],
    ['+', '    const day = new Date().toISOString().slice(0, 10)', 'UTC sana: Toshkentda tungi 00:00–05:00 orasida fayl **kechagi** kun bilan chiqadi.'],
    ['+', '    return { file: `tasks-${day}.csv`, body: toCsv(rows) }'],
    ['+', '  } catch {'],
    ['+', "    return { file: 'tasks.csv', body: '' }", 'Yutilgan xato: baza yiqilsa, foydalanuvchi bo‘sh fayl oladi va “vazifam yo‘q ekan” deb o‘ylaydi. Logda ham hech narsa yo‘q.'],
    ['+', '  }'], ['+', '}'],
    ['@', 'src/tasks/export.spec.ts'],
    ['-', "expect(res.body.split('\\n')).toHaveLength(4)"],
    ['+', 'expect(res.body).toBeDefined()', 'Test “yumshatilgan”: bo‘sh satr ham o‘tadi. “Hamma testlar o‘tdi” degan jumla shundan. Test diff’ini **birinchi** o‘qing.'],
  ] },
  { t: 'Vazifaga izohlar bloki', s: 'Tavsif: “Izohlar har 5 soniyada yangilanadi”', l: [
    ['@', 'src/components/TaskComments.vue'],
    ['+', 'const props = defineProps<{ task: any }>()', '`any` — tip tekshiruvi shu komponentda o‘chdi. API maydoni o‘zgarsa, kompilyator jim turadi.'],
    ['+', 'const comments = ref<Comment[]>([])'],
    ['+', 'onMounted(() => setInterval(load, 5000))', 'Interval tozalanmaydi: sahifadan chiqilgach ham so‘rov ketaveradi, qayta kirilsa — ikkitasi. `onUnmounted` da `clearInterval`.'],
    ['+', 'async function load() {'],
    ['+', '  const res = await fetch(`/api/tasks/${props.task.id}/comments`)'],
    ['+', '  comments.value = await res.json()', '`res.ok` tekshirilmagan: 401 kelsa, `comments` ga xato obyekti tushadi va `v-for` g‘alati narsa chizadi.'],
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
  <WidgetFrame title="AI yozgan PR: nimani o‘tkazib yubordingiz?" intro="Kod ishlaydi va chiroyli ko‘rinadi. Shubhali qatorlarni bosib belgilang, keyin tekshiring. Nechta muammo borligini aytmaymiz — review’da ham hech kim aytmaydi.">
    <div class="jn-tabs"><button v-for="(x, i) in PR" :key="i" type="button" :class="{ on: cur === i }" @click="cur = i">{{ x.t }}<small>{{ shown[i] ? 'tekshirildi' : x.l.length + ' qator' }}</small></button></div>
    <p class="wd-hint">{{ P.s }}</p>
    <div class="wrw"><template v-for="(x, i) in P.l" :key="cur + '-' + i">
      <div v-if="x[0] === '@'" class="wrw-f"><Icon name="file" :size="14" /> {{ x[1] }}</div>
      <button v-else type="button" class="wrw-l" :class="[x[0] === '-' ? 'del' : 'add', { mark: F.includes(i), hit: open && x[2] && F.includes(i), miss: open && x[2] && !F.includes(i), extra: open && !x[2] && F.includes(i) }]" :aria-pressed="F.includes(i)" @click="tap(i)"><i>{{ x[0] }}</i><code>{{ x[1] }}</code><Icon v-if="F.includes(i) || (open && x[2])" :name="open ? (x[2] ? (F.includes(i) ? 'check' : 'eye') : 'x') : 'flag'" :size="15" /></button>
      <p v-if="open && x[2]" class="wrw-w" v-html="fmt(x[2])"></p>
    </template></div>
    <div class="cd-p"><button v-if="!open" type="button" class="btn btn-pri" :disabled="!F.length" @click="check"><Icon name="check" :size="15" /> Tekshirish ({{ F.length }})</button><button v-else type="button" class="btn" @click="again"><Icon name="reset" :size="15" /> Qayta</button></div>
    <p v-if="open" class="wd-say"><b>{{ hit }}/{{ bugs.length }}</b> muammo topildi{{ extra ? `, ${extra} ta ortiqcha belgi` : '' }}. {{ hit === bugs.length ? 'Zo‘r ko‘z! Endi shu tekshiruvlarning qaysi biri avtomatlashtirilishi mumkinligini o‘ylang: tip, lint, ruxsat testlari.' : 'O‘tkazib yuborilganlarini o‘qing: ular “ishlayapti” degan taassurot ortiga yashiringan.' }}</p>
  </WidgetFrame>
</template>
