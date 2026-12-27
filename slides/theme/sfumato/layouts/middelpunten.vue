<!--
  De Vitruviusman met zijn twee middelpunten. Klik 1 licht het vierkant op met
  zijn midden, klik 2 de cirkel met het zijne. De uitleg ernaast stapt mee.

    image      het beeld (volledig deploy-pad)
    maat       { w, h } van het beeld, in de eenheid van de vormen
    vierkant   { punten: 'x,y x,y …', x, y, label }
    cirkel     { r, x, y, label }

  De vormen liggen op het getoonde beeld via `useContainBox` (#77, #92). De
  layout registreert haar klikken zelf (#93). Thema-eigen (sfumato).
-->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useSlideContext } from '@slidev/client'
import { resolveAsset, useContainBox, useOwnClicks } from '../../layouts-base/utils'

const props = defineProps<{
  image: string
  maat: { w: number; h: number }
  vierkant: { punten: string; x: number; y: number; label: string }
  cirkel: { r: number; x: number; y: number; label: string }
}>()

const { $clicks } = useSlideContext()
useOwnClicks(() => 2)

const src = computed(() => resolveAsset(props.image))
const stage = ref<HTMLElement | null>(null)
const { onImageLoad, boxStyle } = useContainBox(stage)
</script>

<template>
  <div class="slidev-layout middelpunten">
    <div ref="stage" class="mp-podium">
      <img :src="src" alt="" @load="onImageLoad" />
      <svg :style="boxStyle" :viewBox="`0 0 ${maat.w} ${maat.h}`" aria-hidden="true">
        <g class="mp-vorm" :class="{ aan: $clicks >= 1 }">
          <polygon :points="vierkant.punten" />
          <circle class="mp-punt" :cx="vierkant.x" :cy="vierkant.y" r="17" />
        </g>
        <g class="mp-vorm mp-vorm--cirkel" :class="{ aan: $clicks >= 2 }">
          <circle :cx="cirkel.x" :cy="cirkel.y" :r="cirkel.r" />
          <circle class="mp-punt" :cx="cirkel.x" :cy="cirkel.y" r="17" />
        </g>
      </svg>
    </div>
    <div class="mp-tekst">
      <slot />
      <p class="mp-regel" :class="{ aan: $clicks >= 1 }">{{ vierkant.label }}</p>
      <p class="mp-regel mp-regel--cirkel" :class="{ aan: $clicks >= 2 }">{{ cirkel.label }}</p>
    </div>
  </div>
</template>
