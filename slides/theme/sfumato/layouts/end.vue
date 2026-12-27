<!--
  De slotslide ("Volgende keer"). Overschrijft Slidevs ingebouwde `end`, die in
  een scoped style een zwarte grond op zijn root zet (#109).
-->
<script setup lang="ts">
import Verte from '../parts/Verte.vue'
</script>

<template>
  <div class="slidev-layout end">
    <Verte />
    <div class="end-tekst"><slot /></div>
  </div>
</template>
