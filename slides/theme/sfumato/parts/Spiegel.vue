<!--
  Een notitie van Leonardo in spiegelschrift. `open` draait haar om, met
  dezelfde beweging als in de marge van de hoofdstukpagina. De tekst staat
  leesbaar in de DOM; alleen de CSS spiegelt haar.
-->
<script setup lang="ts">
defineProps<{ tekst: string; open: boolean }>()
</script>

<template>
  <p class="spiegel" :class="{ 'spiegel--open': open }">{{ tekst }}</p>
</template>
