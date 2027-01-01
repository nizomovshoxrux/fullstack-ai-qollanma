<script setup>
/* Pleyerning Vue qobig‘i: avval birinchi kadrning rasmi ko‘rinadi, jonli sahna orqa fonda yuklanib, o‘rnini oladi */
import { onMounted, onBeforeUnmount, ref } from 'vue'
const props = defineProps({ auto: { type: Boolean, default: true } })
const host = ref(null), err = ref(false); let api, io, dead = false
onMounted(() => { io = new IntersectionObserver(async ([e]) => { if (!e.isIntersecting) return; io.disconnect(); try { const { mount } = await import('./pleyer.js'); if (dead) return; api = await mount(host.value, { base: './film/', auto: props.auto, lit: true }); if (dead) api?.dispose() } catch (x) { console.warn(x); err.value = true } finally { dispatchEvent(new Event('film-tayyor')) } }, { rootMargin: '200px' }); io.observe(host.value) })
onBeforeUnmount(() => { dead = true; io?.disconnect(); api?.dispose() })
</script>
<template>
  <div class="fp-w">
    <picture class="fp-po"><source media="(max-width: 720px)" :srcset="'./film/kutish-tor.webp'" /><source media="(max-width: 1340px)" :srcset="'./film/kutish-o.webp'" /><img :src="'./film/kutish.webp'" alt="Noutbuk, server va qattiq disk kabel bilan ulangan" decoding="async" fetchpriority="high" /></picture>
    <div v-show="!err" ref="host" class="fp-st"></div>
    <p v-if="err" class="fp-er">Jonli 3D sahna ochilmadi: brauzeringizda WebGL o‘chirilgan bo‘lishi mumkin.</p>
  </div>
</template>
