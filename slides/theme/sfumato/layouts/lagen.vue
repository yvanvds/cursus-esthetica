<!--
  Van lijn naar schaduw: één bol, per klik een stap. Eerst een omtrek, dan een
  licht en een donker vlak, dan steeds meer doorschijnende lagen over elkaar,
  tot er aan de schaduwkant geen rand meer aan te wijzen is.

    stappen    { lagen, label } per stap; `lagen: 0` is de lijntekening

  De bol is berekend, niet geschilderd: elke laag dekt even veel, en samen
  zijn ze altijd even donker. Alleen het aantal verschilt, en de fijnste lagen
  krijgen een zachte rand. De layout
  registreert haar klikken zelf (#93). Thema-eigen (sfumato).
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useSlideContext } from '@slidev/client'
import { useOwnClicks } from '../../layouts-base/utils'

const props = defineProps<{ stappen: { lagen: number; label: string }[] }>()

const { $clicks } = useSlideContext()
useOwnClicks(() => Math.max(props.stappen.length - 1, 0))

const R = 200
const M = 230
const DONKER = 0.96

const nu = computed(() => Math.min($clicks.value, props.stappen.length - 1))
const stap = computed(() => props.stappen[nu.value])

/** Elke laag: het vlak buiten een cirkel die naar het licht toe kruipt. */
const schaduw = computed(() => {
  const n = stap.value?.lagen ?? 0
  return Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n
    const r = R * (1.8 - 1.76 * t)
    const c = M - R * (0.42 + 0.06 * t)
    return `M0 0H${2 * M}V${2 * M}H0Z M${c - r} ${c}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
  })
})
const dekking = computed(() => {
  const n = schaduw.value.length
  return n ? 1 - (1 - DONKER) ** (1 / n) : 0
})
</script>

<template>
  <div class="slidev-layout lagen">
    <svg :viewBox="`0 0 ${2 * M} ${2 * M}`" aria-hidden="true">
      <defs><clipPath id="sf-bol"><circle :cx="M" :cy="M" :r="R" /></clipPath></defs>
      <circle v-if="!schaduw.length" class="lagen-lijn" :cx="M" :cy="M" :r="R" />
      <g v-else clip-path="url(#sf-bol)" :class="{ 'lagen-dun': schaduw.length > 9 }">
        <rect class="lagen-licht" :width="2 * M" :height="2 * M" />
        <path v-for="(d, i) in schaduw" :key="i" class="lagen-laag" :d="d" fill-rule="evenodd" :fill-opacity="dekking" />
      </g>
    </svg>
    <div class="lagen-tekst">
      <slot />
      <p>{{ stap?.label }}</p>
    </div>
  </div>
</template>
