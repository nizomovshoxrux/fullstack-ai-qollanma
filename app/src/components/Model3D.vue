<script setup>
// Tom va bob sarlavhasidagi rasm: shisha plastinalar va jonli kabel
import Poster from './Poster.vue'
defineProps({ spec: Array, still: Boolean })
</script>
<template><Poster class="m3d" :class="{ still }" :spec="spec" bare /></template>
