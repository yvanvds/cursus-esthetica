<!--
  De sectieslide: de verte krijgt er een laag bij, en rechts staat een notitie
  van Leonardo in spiegelschrift. Eén klik draait haar om.

    laag       1 … 7, het nummer van de beweging
    notitie    de notitie, gewoon leesbaar geschreven

  Geen beeldpad. De layout registreert haar klik zelf (#93).
  Thema-eigen (sfumato).
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useSlideContext } from '@slidev/client'
import { useOwnClicks } from '../../layouts-base/utils'
import Verte from '../parts/Verte.vue'
import Spiegel from '../parts/Spiegel.vue'

const props = withDefaults(defineProps<{ laag?: number; notitie?: string }>(), { laag: 1, notitie: '' })
const { $clicks } = useSlideContext()
useOwnClicks(() => (props.notitie ? 1 : 0))
const open = computed(() => $clicks.value >= 1)
</script>

<template>
  <div class="slidev-layout section">
    <Verte :lagen="laag" />
    <div class="section-kop"><slot /></div>
    <Spiegel v-if="notitie" :tekst="notitie" :open="open" />
  </div>
</template>
