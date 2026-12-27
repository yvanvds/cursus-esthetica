<!--
  De sferische oplossing: hoe alle schalen van Sydney uit één bol komen.

    klik 0   de bol
    klik 1   drie partjes op de bol
    klik 2   de partjes komen los en worden schalen
    klik 3   de ribben: overal dezelfde kromming

  Elk partje is een bolsegment met straal R: een voetpunt P op de bol en een
  nok, de cirkel waar het symmetrievlak de bol snijdt. De ribben zijn
  grootcirkelbogen van het voetpunt naar de nok. Van bol naar gebouw schuift en
  draait een partje alleen; het vervormt nooit. Dat is het argument.
  Een schema, geen opmeting van het gebouw.

  Registreert zijn klikken met `useOwnClicks` (#93). Thema-eigen (kettinglijn).
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useSlideContext } from '@slidev/client'
import { useOwnClicks } from '../../layouts-base/utils'

const props = withDefaults(defineProps<{ labels?: string[] }>(), {
  labels: () => ['één bol', 'drie partjes', 'drie schalen', 'overal dezelfde kromming'],
})
const { $clicks } = useSlideContext()
useOwnClicks(() => 3)
const stap = computed(() => Math.min(Math.max($clicks.value, 0), 3))

const R = 190
type V = [number, number, number]
const rad = (g: number) => (g * Math.PI) / 180

/* Het symmetrievlak ligt op diepte `d` achter het middelpunt van de kijker af
   gezien; de nok is de cirkel met straal √(R² − d²). Hoeken in graden, y omhoog. */
function partje(voet: number, voetDiepte: number, van: number, tot: number, d: number) {
  const r = Math.sqrt(1 - d * d)
  const rv = Math.sqrt(1 - voetDiepte * voetDiepte)
  const P: V = [rv * Math.cos(rad(voet)), rv * Math.sin(rad(voet)), voetDiepte]
  const nok = (t: number): V => {
    const a = rad(van + (tot - van) * t)
    return [r * Math.cos(a), r * Math.sin(a), d]
  }
  const boog = (Q: V) => {
    const dot = P[0] * Q[0] + P[1] * Q[1] + P[2] * Q[2]
    const w = Math.acos(Math.min(1, Math.max(-1, dot)))
    return Array.from({ length: 21 }, (_, i) => {
      const t = i / 20
      const a = Math.sin((1 - t) * w) / Math.sin(w)
      const b = Math.sin(t * w) / Math.sin(w)
      return [(a * P[0] + b * Q[0]) * R, -(a * P[1] + b * Q[1]) * R] as [number, number]
    })
  }
  const pad = (p: [number, number][], m = 'M') => p.map((q, i) => `${i ? 'L' : m}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('')
  const nokPunten = Array.from({ length: 31 }, (_, i) => {
    const q = nok(i / 30)
    return [q[0] * R, -q[1] * R] as [number, number]
  })
  const omtrek = `${pad(boog(nok(0)))}${pad(nokPunten, 'L')}${pad(boog(nok(1)).reverse(), 'L')}Z`
  const ribben = Array.from({ length: 9 }, (_, i) => pad(boog(nok((i + 1) / 10))))
  return { omtrek, ribben, voet: [P[0] * R, -P[1] * R] as [number, number] }
}

const CX = 440
const CY = 215
const GROND = 372
/* `draai` is de plek op de bol, `recht` de stand van de schaal op de grond. */
const stukken = [
  { p: partje(8, 0.62, 62, 150, 0.12), draai: 0, recht: 62, x: 330 },
  { p: partje(8, 0.7, 56, 132, 0.12), draai: 120, recht: 60, x: 465 },
  { p: partje(8, 0.78, 50, 112, 0.12), draai: 240, recht: 56, x: 585 },
].map(({ p, draai, recht, x }) => {
  const c = Math.cos(rad(recht))
  const s = Math.sin(rad(recht))
  const voetX = p.voet[0] * c - p.voet[1] * s
  const voetY = p.voet[0] * s + p.voet[1] * c
  return {
    ...p,
    opBol: `translate(${CX}px, ${CY}px) rotate(${draai}deg)`,
    staand: `translate(${x - voetX}px, ${GROND - voetY}px) rotate(${recht}deg)`,
  }
})
/* Alleen de voorste helft van elke breedtecirkel: de bol is niet doorzichtig. */
const breedtes = [-50, -25, 0, 25, 50].map((g) => {
  const rx = R * Math.cos(rad(g))
  const y = CY - R * Math.sin(rad(g)) * 0.96
  return `M${CX - rx} ${y}A${rx} ${rx * 0.28} 0 0 0 ${CX + rx} ${y}`
})
</script>

<template>
  <div class="slidev-layout bol" v-bind="{ 'data-stap': stap }">
    <svg class="bol-svg" viewBox="0 0 880 420" aria-hidden="true">
      <g class="bol-grond"><path :d="`M90 ${GROND}H790`" /></g>
      <g class="bol-lichaam">
        <circle :cx="CX" :cy="CY" :r="R" />
        <path v-for="b in breedtes" :key="b" :d="b" />
      </g>
      <g v-for="(s, i) in stukken" :key="i" class="bol-stuk" :style="{ transform: stap >= 2 ? s.staand : s.opBol, transitionDelay: `${i * 0.15}s` }">
        <path class="bol-schil" :d="s.omtrek" />
        <path v-for="(r, j) in s.ribben" :key="j" class="bol-rib" :d="r" />
      </g>
    </svg>
    <p class="bol-label" aria-live="polite">{{ labels[stap] }}</p>
  </div>
</template>

<style scoped>
.slidev-layout.bol { display: grid; grid-template-rows: 1fr auto; justify-items: center; padding: var(--space-md) var(--space-lg); }
.bol-svg { width: 100%; height: 100%; min-height: 0; }
.bol-lichaam circle { fill: var(--color-bg-elevated); stroke: var(--color-text-muted); stroke-width: 1.8; }
.bol-lichaam path { fill: none; stroke: var(--color-rule); stroke-width: 1; }
.bol-lichaam, .bol-grond { transition: opacity 0.9s ease; }
.bol-grond { opacity: 0; }
.bol-grond path { stroke: var(--color-text-quiet); stroke-width: 1.2; }
.bol-stuk { opacity: 0; transition: transform 1.8s cubic-bezier(0.5, 0, 0.2, 1), opacity 0.6s ease; }
.bol-schil { fill: var(--color-accent-soft); stroke: var(--color-accent); stroke-width: 2.4; stroke-linejoin: round; transition: fill 0.8s ease; }
.bol-rib { fill: none; stroke: var(--color-accent); stroke-width: 1.3; opacity: 0; transition: opacity 0.8s ease; }
[data-stap="1"] .bol-stuk, [data-stap="2"] .bol-stuk, [data-stap="3"] .bol-stuk { opacity: 1; }
[data-stap="2"] .bol-lichaam, [data-stap="3"] .bol-lichaam { opacity: 0; }
[data-stap="2"] .bol-grond, [data-stap="3"] .bol-grond { opacity: 1; }
[data-stap="3"] .bol-rib { opacity: 1; }
.slidev-layout .bol-label { margin: 0; font-family: var(--font-display); font-size: var(--step-4); line-height: 1.1; color: var(--color-text); }
@media (prefers-reduced-motion: reduce) { .bol-stuk { transition: none; } }
</style>
