<!--
  Een ketting van vaste lengte tussen twee haken, met zakjes loodhagel eraan.

  De vorm is uitgerekend, niet getekend. Een ketting onder verticale lasten
  volgt het momentenverloop van een balk met diezelfde lasten: y(x) = M(x) / H.
  H volgt uit de lengte: de ketting rekt niet uit, dus wordt H zo gekozen dat
  de lijn telkens even lang is. Hang er een zakje bij en alles verschuift,
  zoals in Gaudí's model.

    zakjes    plaatsen (0 … 1) langs de overspanning, met een gewicht
    eigen     eigen gewicht van de ketting; 0 geeft rechte stukken tussen de
              zakjes (een touw), meer geeft de kettinglijn
    lengte    lengte t.o.v. de overspanning (1.3 = 30 % langer)
    om        omgeklapt: de haken onderaan, de ketting een boog

  Thema-eigen (kettinglijn): gebruikt door section, ketting en cover.
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

export interface Zakje {
  x: number
  gewicht: number
}

const props = withDefaults(
  defineProps<{
    zakjes?: Zakje[]
    eigen?: number
    lengte?: number
    om?: boolean
    breedte?: number
    hoogte?: number
  }>(),
  { zakjes: () => [], eigen: 0, lengte: 1.3, om: false, breedte: 800, hoogte: 300 },
)

const N = 120
const RAND = 14

function vorm(): number[] {
  const last = new Array<number>(N + 1).fill(props.eigen / N)
  for (const z of props.zakjes) last[Math.round(z.x * N)] += z.gewicht
  const totaalMoment = last.reduce((s, w, i) => s + w * (1 - i / N), 0)
  const m: number[] = []
  for (let i = 0; i <= N; i++) {
    let v = totaalMoment * (i / N)
    for (let j = 0; j < i; j++) v -= last[j] * ((i - j) / N)
    m.push(v)
  }
  const lang = (k: number) => {
    let s = 0
    for (let i = 1; i <= N; i++) s += Math.hypot(1 / N, k * (m[i] - m[i - 1]))
    return s
  }
  if (Math.max(...m) < 1e-9) return m.map(() => 0)
  let lo = 0
  let hi = 1
  while (lang(hi) < props.lengte) hi *= 2
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2
    if (lang(mid) < props.lengte) lo = mid
    else hi = mid
  }
  return m.map(v => v * lo)
}

const doel = computed(vorm)
const y = ref<number[]>(doel.value)
let frame = 0

/* Naar de nieuwe vorm toe schommelen: een gedempte trilling rond het doel. */
watch(doel, (naar) => {
  cancelAnimationFrame(frame)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    y.value = naar
    return
  }
  const van = y.value.slice()
  const t0 = performance.now()
  const stap = (nu: number) => {
    const t = (nu - t0) / 1000
    const rest = t > 1.8 ? 0 : Math.exp(-3.4 * t) * Math.cos(8 * t)
    y.value = naar.map((v, i) => v + (van[i] - v) * rest)
    if (rest !== 0) frame = requestAnimationFrame(stap)
  }
  frame = requestAnimationFrame(stap)
})
onBeforeUnmount(() => cancelAnimationFrame(frame))

const span = computed(() => props.breedte - 2 * RAND)
const px = (i: number) => RAND + (i / N) * span.value
const py = (i: number) => RAND + y.value[i] * span.value

const pad = computed(() => y.value.map((_, i) => `${i ? 'L' : 'M'}${px(i).toFixed(1)} ${py(i).toFixed(1)}`).join(''))
const hangers = computed(() =>
  props.zakjes.map((z) => {
    const i = Math.round(z.x * N)
    const s = 5 + 5 * Math.sqrt(z.gewicht)
    return { x: px(i), y: py(i), s }
  }),
)
</script>

<template>
  <svg class="ketting-svg" :class="{ om }" :viewBox="`0 0 ${breedte} ${hoogte}`" aria-hidden="true">
    <g class="ketting-om">
      <path class="ketting-haak" :d="`M${RAND - 9} ${RAND - 13}h18l-9 13zM${breedte - RAND - 9} ${RAND - 13}h18l-9 13z`" />
      <path class="ketting-lijn" :d="pad" />
      <g v-for="(h, i) in hangers" :key="i" class="ketting-zakje" :transform="`translate(${h.x} ${h.y})`">
        <path :d="`M0 0V${14}`" />
        <path class="vol" :d="`M0 14 C${h.s * 0.5} ${14 + h.s * 0.6} ${h.s} ${14 + h.s * 1.3} ${h.s * 0.7} ${14 + h.s * 2.3} Q0 ${14 + h.s * 2.8} ${-h.s * 0.7} ${14 + h.s * 2.3} C${-h.s} ${14 + h.s * 1.3} ${-h.s * 0.5} ${14 + h.s * 0.6} 0 14Z`" />
        <circle r="3" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
.ketting-svg { display: block; width: 100%; height: auto; overflow: visible; }
.ketting-om { transform-box: view-box; transform-origin: 50% 50%; transition: transform 1.4s cubic-bezier(0.6, 0, 0.2, 1); }
.om .ketting-om { transform: scaleY(-1); }
.ketting-lijn { fill: none; stroke: var(--color-accent); stroke-width: 2.5; stroke-linejoin: round; }
.ketting-haak { fill: var(--color-accent); }
.ketting-zakje path { fill: none; stroke: var(--color-text-muted); stroke-width: 1.2; }
.ketting-zakje .vol { fill: var(--color-surface); }
.ketting-zakje circle { fill: var(--color-accent); }
@media (prefers-reduced-motion: reduce) { .ketting-om { transition: none; } }
</style>
