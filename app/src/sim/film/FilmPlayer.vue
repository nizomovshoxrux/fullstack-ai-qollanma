<script setup>
/* Pleyerning Vue qobig‘i: ekranga yaqinlashganda yuklanadi, sahifadan chiqqanda hammasini tozalaydi */
import { onMounted, onBeforeUnmount, ref } from 'vue'
const props = defineProps({ auto: { type: Boolean, default: true } })
const host = ref(null), err = ref(false); let api, io, dead = false
onMounted(() => { io = new IntersectionObserver(async ([e]) => { if (!e.isIntersecting) return; io.disconnect(); try { const { mount } = await import('./pleyer.js'); if (dead) return; api = await mount(host.value, { base: './film/', auto: props.auto }); if (dead) api?.dispose() } catch (x) { console.warn(x); err.value = true } }, { rootMargin: '200px' }); io.observe(host.value) })
onBeforeUnmount(() => { dead = true; io?.disconnect(); api?.dispose() })
</script>
<template>
  <div class="fp-w"><div v-show="!err" ref="host" class="fp-st"></div><p v-if="err" class="fp-er">3D sahnani ochib bo‘lmadi: brauzeringizda WebGL o‘chirilgan bo‘lishi mumkin.</p></div>
</template>
