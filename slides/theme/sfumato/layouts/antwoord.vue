<!--
  De antwoordslide na een stemming: de vraag klein bovenaan, de kop in de slot
  is het antwoord, de alinea eronder de verantwoording. Geen klikken.

    vraag    de vraag van de stemslide ervoor
    image    optioneel; een beeld naast het antwoord (volledig deploy-pad)

  Zelfde gebruik als `antwoord` in `rangorde`. Thema-eigen (sfumato).
-->
<script setup lang="ts">
import { computed } from 'vue'
import { resolveAsset } from '../../layouts-base/utils'

const props = withDefaults(defineProps<{ vraag?: string; image?: string }>(), { vraag: '', image: '' })
const src = computed(() => (props.image ? resolveAsset(props.image) : ''))
</script>

<template>
  <div class="slidev-layout antwoord" :class="{ 'sf--beeld': src }">
    <div class="sf-tekst">
      <p v-if="vraag" class="sf-label">{{ vraag }}</p>
      <slot />
    </div>
    <figure v-if="src" class="sf-beeld"><img :src="src" alt="" /></figure>
  </div>
</template>
