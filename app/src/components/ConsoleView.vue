<script setup>
import { ref, watch, nextTick } from 'vue'
import Icon from './Icon.vue'
const props = defineProps({ events: { type: Array, default: () => [] }, running: Boolean, empty: { type: String, default: 'Konsol bo‘sh. Kodni ishga tushiring — Ctrl+Enter.' }, ms: Number, stay: Boolean }) // stay — qator qiymatlari: boshidan o‘qiladi, pastga surilmaydi
defineEmits(['goto'])
const box = ref(null)
watch(() => props.events.length, () => nextTick(() => { if (box.value && !props.stay) box.value.scrollTop = box.value.scrollHeight }))
</script>

<template>
  <div ref="box" class="con" role="log" aria-live="polite" aria-label="Konsol natijasi">
    <p v-if="!events.length && !running" class="con-empty">{{ empty }}</p>
    <template v-for="(e, i) in events" :key="i">
      <div v-if="e.type === 'log'" class="con-row" :class="'lv-' + e.level">
        <span class="con-gl" aria-hidden="true">{{ e.level === 'warn' ? '!' : e.level === 'error' ? '×' : '›' }}</span>
        <span class="con-t"><template v-for="(p, j) in e.parts" :key="j"><span :class="'k-' + p.k">{{ p.s }}</span>{{ j < e.parts.length - 1 ? ' ' : '' }}</template></span>
      </div>
      <div v-else-if="e.type === 'ctx'" class="con-row con-ctx"><span>Tayyor qiymatlar:</span> <code v-for="[n, v] in e.items" :key="n"><b>{{ n }}</b> = {{ v }}</code></div>
      <button v-else-if="e.type === 'val'" type="button" class="con-row con-val" :title="e.line + '-qatorga o‘tish'" @click="$emit('goto', e.line)">
        <span class="con-vl">{{ e.line }}</span><code>{{ e.src }}</code><span class="con-vv" :class="'k-' + e.k">{{ e.k === 'str' ? `'${e.s}'` : e.s }}</span>
      </button>
      <div v-else-if="e.type === 'error'" class="con-row lv-error">
        <span class="con-gl" aria-hidden="true">×</span><span class="con-t">{{ e.message }}<span v-if="e.hint" class="con-hint">{{ e.hint }}</span></span>
      </div>
      <div v-else-if="e.type === 'table'" class="con-tbl">
        <div class="con-tbl-h"><span v-if="e.line" class="con-ln">{{ e.line }}-qator</span><b>{{ e.title || 'Natija' }}</b><span>{{ e.count }} qator</span></div>
        <div class="con-tbl-w" tabindex="0" :aria-label="'Natija jadvali, ' + e.count + ' qator'">
          <table>
            <thead><tr><th v-for="(c, j) in e.cols" :key="j">{{ c }}</th></tr></thead>
            <tbody>
              <tr v-for="(r, k) in e.rows" :key="k"><td v-for="(v, j) in r" :key="j" :class="{ nil: v === null }">{{ v === null ? 'NULL' : v }}</td></tr>
              <tr v-if="!e.rows.length"><td :colspan="e.cols.length || 1" class="nil">(0 qator)</td></tr>
            </tbody>
          </table>
        </div>
        <p v-if="e.more" class="con-tbl-m">… yana {{ e.more }} qator ko‘rsatilmadi</p>
      </div>
      <div v-else-if="e.type === 'test'" class="con-row con-test" :class="e.ok ? 'is-ok' : 'is-no'">
        <span class="con-ti" aria-hidden="true"><Icon :name="e.ok ? 'check' : 'x'" :size="13" :stroke="3" /></span>
        <span class="con-t"><b>{{ e.name }}</b><span v-if="!e.ok" class="con-err">{{ e.error }}</span></span>
        <span v-if="e.ok && e.ms != null" class="con-ms">{{ e.ms }} ms</span>
      </div>
      <div v-else-if="e.type === 'sh'" class="con-row con-sh"><span class="con-t"><b v-if="e.cmd"><i>$</i> {{ e.cmd }}</b><span v-for="(c, j) in e.chunks" :key="j" :class="{ 'k-e': c[0] === 2 }">{{ c[1] }}</span></span></div>
      <div v-else-if="e.type === 'note'" class="con-row con-note"><span class="con-t"><span v-if="e.line" class="con-ln">{{ e.line }}-qator</span>{{ e.text }}</span></div>
    </template>
    <div v-if="running" class="con-row con-run"><span class="spin" aria-hidden="true"></span><span class="con-t">Bajarilmoqda…</span></div>
  </div>
</template>
