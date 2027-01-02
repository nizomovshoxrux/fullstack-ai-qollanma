<script setup>
// Istalgan 3D chizma: scene.draw(qadam, variant) → Blocks3D elementlari. Qadam almashsa, farqi silliq animatsiya bo‘ladi.
import { computed, ref } from 'vue'
import Blocks3D from '../three/Blocks3D.vue'
import { reduced, isNarrow } from '../player.js'
const props = defineProps({ scene: Object, v: Object, idx: Number, done: Boolean }), emit = defineEmits(['go']), S = props.scene, C = { ...S.cam, ...(isNarrow() ? S.cam?.tor : null) }, sub = ref(0)
const items = computed(() => S.draw(props.done ? props.v.steps.length - 1 : props.idx < 0 ? S.start ?? props.v.steps.length - 1 : props.idx, props.v.id, props.idx < 0 ? 0 : sub.value)), focus = computed(() => (S.focus && props.idx >= 0 ? (i => () => S.focus(i, props.v.id))(props.idx) : undefined))
// qadam ichida `sub` marta kichik harakat bo‘lsa (masalan, shar yo‘l bosadi)
async function enter(i, ctx) { const n = props.v.steps[i].sub || 0; sub.value = 0; if (!(await ctx.sleep(reduced() ? 40 : 1000))) return; for (let k = 1; k <= n; k++) { sub.value = k; if (!(await ctx.sleep(props.v.steps[i].ms || 1100))) return } }
function jump(i) { sub.value = i < 0 ? 0 : props.v.steps[i].sub || 0 }
defineExpose({ enter, jump })
const pick = id => { const i = props.v.steps.findIndex(s => [].concat(s.on || []).includes(id)); if (i >= 0) emit('go', i) }
</script>
<template><Blocks3D :items="items" :h="C.h || 420" :az="C.az ?? -.38" :el="C.el ?? .58" :el2="C.el2" :tor="!S.cam?.tor" :floor="C.floor ?? .8" :pad="{ x: 16, t: 26, b: 16, ...(C.pad || {}), ...(idx < 0 ? { b: 62 } : {}) }" :focus="focus" :step="idx < 0 ? -1 : idx * 100 + sub" :label="S.title" @pick="pick" /></template>
