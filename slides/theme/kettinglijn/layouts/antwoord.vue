<!--
  De antwoordslide na een stemming: de vraag klein bovenaan, de kop in de slot
  is het antwoord, de alinea eronder de verantwoording.

    vraag       de vraag van de stemslide ervoor
    image       optioneel; een beeld naast het antwoord (volledig deploy-pad)
    omklappen   één klik zet het beeld ondersteboven: het kettingmodel van
                Gaudí wordt dan de kerk. De layout registreert die klik zelf
                (`useOwnClicks`, #93).

  Thema-eigen (kettinglijn).
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useSlideContext } from '@slidev/client'
import { resolveAsset, useOwnClicks } from '../../layouts-base/utils'

const props = withDefaults(
  defineProps<{ vraag?: string; image?: string; omklappen?: boolean }>(),
  { vraag: '', image: '', omklappen: false },
)
const { $clicks } = useSlideContext()
useOwnClicks(() => (props.omklappen ? 1 : 0))

const src = computed(() => (props.image ? resolveAsset(props.image) : ''))
const om = computed(() => props.omklappen && $clicks.value >= 1)
</script>

<template>
  <div class="slidev-layout antwoord" :class="{ 'kl--beeld': src }">
    <div class="kl-tekst">
      <p v-if="vraag" class="kl-label">{{ vraag }}</p>
      <slot />
    </div>
    <figure v-if="src" class="kl-beeld" :class="{ 'kl-beeld--om': om }"><img :src="src" alt="" /></figure>
  </div>
</template>
