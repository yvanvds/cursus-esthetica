<!--
  Een tekenopdracht met een klok. De opdracht staat in de slot. Eén klik start
  de klok; terug naar klik 0 zet haar weer op het begin.

    seconden   hoe lang ze tekenen (standaard 90)
    klaar      wat er staat als de tijd om is

  De klok loopt in elk venster apart, vanaf dezelfde klik: projectie en
  presentator lopen dus gelijk. In de overview en de voorvertoning staat ze
  stil. Het deck gaat niet vanzelf verder. Thema-eigen (sfumato).
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useSlideContext } from '@slidev/client'
import { useIsLiveSlide, useOwnClicks } from '../../layouts-base/utils'

const props = withDefaults(defineProps<{ seconden?: number; klaar?: string }>(), {
  seconden: 90,
  klaar: 'Potlood neer.',
})

const { $clicks } = useSlideContext()
const live = useIsLiveSlide()
useOwnClicks(() => 1)

const rest = ref(props.seconden)
let timer: ReturnType<typeof setInterval> | undefined

function stop() {
  if (timer !== undefined) clearInterval(timer)
  timer = undefined
}

const loopt = computed(() => live.value && $clicks.value >= 1)
watch(
  loopt,
  (aan) => {
    stop()
    rest.value = props.seconden
    if (!aan) return
    const einde = performance.now() + props.seconden * 1000
    timer = setInterval(() => {
      rest.value = Math.max(0, (einde - performance.now()) / 1000)
      if (rest.value === 0) stop()
    }, 100)
  },
  { immediate: true },
)
onBeforeUnmount(stop)

const om = computed(() => rest.value === 0)
const cijfer = computed(() => Math.ceil(rest.value))
const deel = computed(() => rest.value / props.seconden)
</script>

<template>
  <div class="slidev-layout tekenklok">
    <slot />
    <p class="klok-tijd" :class="{ 'klok-tijd--om': om }">{{ om ? klaar : cijfer }}</p>
    <div class="klok-rook" :style="{ transform: `scaleX(${deel})` }" />
  </div>
</template>
