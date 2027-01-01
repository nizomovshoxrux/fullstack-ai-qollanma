<script>
let n = 0
</script>
<script setup>
/* Belgi: “Q” harfi va ayni paytda serverdagi port. Dumi — disk qulfi: signal aylanib o‘tadi, qulf chiqib-kiradi, chiroq yonadi. word — “Qo‘llanma” so‘zi bilan */
defineProps({ word: Boolean, run: Boolean })
const id = 'lg' + ++n
</script>
<template>
  <component :is="word ? 'span' : 'i'" :class="word ? 'brand lh' : 'lh lgi'" :aria-label="word ? 'Qo‘llanma' : null" :aria-hidden="word ? null : 'true'">
    <svg class="lg" :class="{ run }" viewBox="0 0 64 64" aria-hidden="true">
      <mask :id="id" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64"><rect width="64" height="64" fill="#fff" /><rect class="lg-l" x="28.500" y="32.700" width="36" height="24" rx="12" fill="#000" /></mask>
      <g :mask="`url(#${id})`"><rect class="lg-r" x="8" y="8" width="42.500" height="42.500" rx="15.500" pathLength="100" /><rect class="lg-p" x="8" y="8" width="42.500" height="42.500" rx="15.500" pathLength="100" /></g>
      <g class="lg-l"><rect class="lg-b" x="32.700" y="36.900" width="27.600" height="15.600" rx="7.800" /><circle class="lg-d" cx="52.400" cy="44.700" r="3.300" /></g>
    </svg><template v-if="word">o‘llanma</template>
  </component>
</template>
