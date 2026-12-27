<!-- De titelslide: de volle ketting uit het hoofdstuk en het titelblok van het blad. -->
<script setup lang="ts">
import Ketting from '../parts/Ketting.vue'
import Titelblok from '../parts/Titelblok.vue'

withDefaults(defineProps<{ titelblok?: { label: string; waarde: string }[] }>(), { titelblok: () => [] })
const zakjes = Array.from({ length: 11 }, (_, i) => ({ x: (i + 1) / 12, gewicht: i === 5 ? 3.2 : i % 2 ? 1.1 : 0.45 }))
</script>

<template>
  <div class="slidev-layout cover">
    <Ketting class="cover-ketting" :zakjes="zakjes" :eigen="1" :lengte="1.62" :breedte="560" :hoogte="380" />
    <slot />
    <Titelblok v-if="titelblok.length" :regels="titelblok" />
  </div>
</template>

<style scoped>
.slidev-layout .cover-ketting { position: absolute; right: 1.5rem; top: 0.4rem; width: 29rem; }
</style>
