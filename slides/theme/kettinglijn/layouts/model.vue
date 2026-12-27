<!--
  Een interactief model van de hoofdstukpagina, op een slide: het kettingmodel
  of de parametrische toren. Dezelfde code als op de site (src/lib/models), met
  de kleuren van dit thema.

    model: ketting    zakjes hangen, slepen, omklappen
    model: toren      vier regelaars, en "Laat de computer kiezen"

  De slot is de kop. Bedien het model in het projectievenster: de stand loopt
  niet mee tussen de presentator en de projectie. Na elke muisklik krijgt het
  deck de focus terug, zodat → en de clicker blijven werken. Geen klikken.

  Thema-eigen (kettinglijn).
-->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { monteerKetting } from '../../../../src/lib/models/ketting-model'
import { monteerToren } from '../../../../src/lib/models/toren-model'
import '../../../../src/lib/models/modellen.css'

const props = defineProps<{ model: 'ketting' | 'toren' }>()

const plaats = ref<HTMLElement | null>(null)
let stop: (() => void) | undefined

onMounted(() => {
  if (!plaats.value) return
  const monteer = props.model === 'toren' ? monteerToren : monteerKetting
  stop = monteer(plaats.value, { inDeck: true })
})
onBeforeUnmount(() => stop?.())
</script>

<template>
  <div class="slidev-layout model" :class="`model--${model}`">
    <header class="model-kop"><slot /></header>
    <div ref="plaats" class="mdl" />
  </div>
</template>

<style scoped>
.slidev-layout.model { display: grid; grid-template-rows: auto minmax(0, 1fr); gap: var(--space-sm); padding: var(--space-md) var(--space-lg); }
.model-kop :deep(h2) { margin: 0; font-size: var(--step-4); }

.model--ketting .mdl :deep(.mdl-tekening) { height: 21.5rem; }
.model--ketting .mdl :deep(.mdl-status) { min-height: 0; margin: var(--space-xs) 0; text-align: center; }
.model--ketting .mdl :deep(.mdl-knoppen) { justify-content: center; }

.model--toren .mdl { display: grid; grid-template-columns: 1.1fr 1fr; gap: var(--space-lg); align-items: center; min-height: 0; }
.model--toren .mdl :deep(.mdl-tekening) { height: 27rem; max-height: none; }
</style>
