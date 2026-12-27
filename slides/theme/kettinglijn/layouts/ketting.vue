<!--
  Het kettingmodel in vier standen, één per klik: hangen, een zakje erbij, meer
  zakjes, omklappen. De ketting houdt haar lengte; de vorm is uitgerekend in
  parts/Ketting.vue.

    stappen   lijst van { label, zakjes: [{ x, gewicht }], om }

  De layout stapt zelf op `$clicks` en registreert zijn klikken met
  `useOwnClicks` (#93). Thema-eigen (kettinglijn).
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useSlideContext } from '@slidev/client'
import { useOwnClicks } from '../../layouts-base/utils'
import Ketting from '../parts/Ketting.vue'
import type { Gewicht } from '../../../../src/lib/models/kettingvorm'

interface Stap { label: string; zakjes?: Gewicht[]; om?: boolean }

const props = withDefaults(defineProps<{ stappen?: Stap[] }>(), { stappen: () => [] })
const { $clicks } = useSlideContext()
useOwnClicks(() => Math.max(props.stappen.length - 1, 0))

const stap = computed(() => Math.min(Math.max($clicks.value, 0), props.stappen.length - 1))
const nu = computed<Stap>(() => props.stappen[stap.value] ?? { label: '' })
</script>

<template>
  <div class="slidev-layout ketting">
    <div class="ketting-podium">
      <Ketting :zakjes="nu.zakjes ?? []" :eigen="2" :lengte="1.5" :om="nu.om" :breedte="700" :hoogte="380" />
    </div>
    <p class="ketting-label" aria-live="polite">{{ nu.label }}</p>
  </div>
</template>

<style scoped>
.slidev-layout.ketting { display: grid; grid-template-rows: 1fr auto; justify-items: center; padding: var(--space-md) var(--space-lg); }
.ketting-podium { width: 43rem; max-width: 100%; }
.slidev-layout .ketting-label { margin: 0; font-family: var(--font-display); font-size: var(--step-4); line-height: 1.1; color: var(--color-text); }
</style>
