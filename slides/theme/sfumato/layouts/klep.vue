<!--
  De aortaklep volgens Leonardo, in stappen. Schema, geen anatomische plaat:
  onderaan het hart, bovenaan de slagader, daartussen de verbreding waar het
  bloed terugkrult.

    stappen    vier labels: dicht, open, wervels, sluiten

  De layout registreert haar klikken zelf (#93). Thema-eigen (sfumato).
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useSlideContext } from '@slidev/client'
import { useOwnClicks } from '../../layouts-base/utils'

const props = defineProps<{ stappen: string[] }>()

const { $clicks } = useSlideContext()
useOwnClicks(() => Math.max(props.stappen.length - 1, 0))
const nu = computed(() => Math.min($clicks.value, props.stappen.length - 1))

const DICHT = 'path("M200 400 C206 330 250 300 299 340 C262 352 232 372 200 400 Z")'
const OPEN = 'path("M200 400 C212 340 222 270 220 206 C232 270 224 344 200 400 Z")'
const HALF = 'path("M200 400 C214 330 252 278 272 262 C262 318 232 362 200 400 Z")'
const vlies = computed(() => ({ d: [DICHT, OPEN, OPEN, HALF][nu.value] ?? DICHT }))

/** Een spiraal van buiten naar binnen. */
const spiraal = (() => {
  const p: string[] = []
  for (let a = 0; a <= Math.PI * 5.2; a += 0.18) {
    const r = 36 - a * 2.05
    p.push(`${(Math.cos(a) * r).toFixed(1)} ${(-Math.sin(a) * r).toFixed(1)}`)
  }
  return `M${p.join('L')}`
})()
const WAND = 'M160 552 C176 500 196 450 200 400 C116 372 104 262 206 188 L206 0'
</script>

<template>
  <div class="slidev-layout klep">
    <svg viewBox="60 0 480 552" aria-hidden="true">
      <g class="klep-stroom" :class="{ aan: nu === 1 || nu === 2 }">
        <path d="M300 552V20M272 552C274 470 262 420 262 330V20M328 552C326 470 338 420 338 330V20" />
      </g>
      <g v-for="kant in [1, -1]" :key="kant" :transform="kant === 1 ? undefined : 'translate(600 0) scale(-1 1)'">
        <path class="klep-wand" :d="WAND" />
        <path class="klep-vlies" :style="vlies" />
        <g class="klep-wervel" :class="{ aan: nu >= 2, duwt: nu >= 3 }"><path :d="spiraal" /></g>
      </g>
    </svg>
    <div class="klep-tekst">
      <slot />
      <ol>
        <li v-for="(s, i) in stappen" :key="i" :class="{ nu: i === nu, later: i > nu }">{{ s }}</li>
      </ol>
    </div>
  </div>
</template>
