<!--
  De begrippenslide: een term, een kop of een vraag, groot, met één regel of een
  korte lijst eronder. Zelfde gebruik als `begrip` in `rangorde`: een term
  schrijf je cursief (`## *sfumato*`), en wat per klik verschijnt zet je in de
  slot in `<v-clicks>`.

    label    optioneel; plaats, tijd of context, klein bovenaan
    image    optioneel; een beeld naast de tekst (volledig deploy-pad)

  Grid, label en beeld deelt hij met `antwoord` via styles/layout.css.
  Thema-eigen (sfumato).
-->
<script setup lang="ts">
import { computed } from 'vue'
import { resolveAsset } from '../../layouts-base/utils'

const props = withDefaults(defineProps<{ label?: string; image?: string }>(), { label: '', image: '' })
const src = computed(() => (props.image ? resolveAsset(props.image) : ''))
</script>

<template>
  <div class="slidev-layout begrip" :class="{ 'sf--beeld': src }">
    <div class="sf-tekst">
      <p class="sf-label" :aria-hidden="label ? undefined : true">{{ label }}</p>
      <slot />
    </div>
    <figure v-if="src" class="sf-beeld"><img :src="src" alt="" /></figure>
  </div>
</template>
