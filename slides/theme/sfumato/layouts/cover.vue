<!--
  De titelslide: de titel staat in spiegelschrift. Eén klik draait haar om, en
  dan pas verschijnt de ondertitel. De layout registreert die klik zelf (#93).
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useSlideContext } from '@slidev/client'
import { useOwnClicks } from '../../layouts-base/utils'
import Verte from '../parts/Verte.vue'

const { $clicks } = useSlideContext()
useOwnClicks(() => 1)
const open = computed(() => $clicks.value >= 1)
</script>

<template>
  <div class="slidev-layout cover" :class="{ 'cover--open': open }">
    <Verte />
    <div class="cover-tekst"><slot /></div>
  </div>
</template>
