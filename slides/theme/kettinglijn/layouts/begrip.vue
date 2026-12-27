<!--
  De begrippenslide: een term of een kop, groot, met één regel of een korte
  lijst eronder. Zelfde gebruik als `begrip` in `rangorde`.

    label    optioneel; plaats, tijd of context, klein bovenaan
    image    optioneel; een beeld naast de tekst (volledig deploy-pad)

  Een term schrijf je cursief (`## *cantilever*`). Wat per klik verschijnt, zet
  je in de slot in `<v-clicks>`; de layout stapt zelf niet op `$clicks`.
  Grid, label en beeld deelt hij met `antwoord` via styles/layout.css.

  Thema-eigen (kettinglijn).
-->
<script setup lang="ts">
import { computed } from 'vue'
import { resolveAsset } from '../../layouts-base/utils'

const props = withDefaults(defineProps<{ label?: string; image?: string }>(), { label: '', image: '' })
const src = computed(() => (props.image ? resolveAsset(props.image) : ''))
</script>

<template>
  <div class="slidev-layout begrip" :class="{ 'kl--beeld': src }">
    <div class="kl-tekst">
      <p class="kl-label" :aria-hidden="label ? undefined : true">{{ label }}</p>
      <slot />
    </div>
    <figure v-if="src" class="kl-beeld"><img :src="src" alt="" /></figure>
  </div>
</template>
