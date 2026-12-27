<!--
  De verte achter de Mona Lisa, in lagen. Er is geen enkele lijn in getekend:
  elke bergkam is een vlak met een zachte rand, vager naarmate ze verder ligt,
  dat naar beneden toe in de mist verdwijnt.

    lagen   1 … 7, van ver naar dichtbij. Elke beweging van de les legt er één
            laag bij, zoals Leonardo zijn schaduwen opbouwde. Op de titelslide
            en de slotslide staan ze er allemaal.

  Thema-eigen (sfumato): gebruikt door cover, section en end.
-->
<script setup lang="ts">
import { computed, useId } from 'vue'

const props = withDefaults(defineProps<{ lagen?: number }>(), { lagen: 7 })

/* Elke verte haar eigen verlopen: Slidev houdt meerdere slides tegelijk in de DOM. */
const id = `verte-${useId()}`

const B = 980
const H = 552

/** Een bergkam als som van golven; vaste getallen, dus elke keer dezelfde. */
function kam(i: number): string {
  const basis = 262 + i * 41
  const grof = 46 - i * 3
  const punten: string[] = []
  for (let x = -40; x <= B + 40; x += 14) {
    const a = Math.sin(x / (118 + i * 17) + i * 1.9) * grof
    const b = Math.abs(Math.sin(x / (47 + i * 6) + i * 2.7)) * (26 - i * 2)
    const c = Math.sin(x / 19 + i) * (3.4 - i * 0.3)
    punten.push(`${x} ${(basis - a - b - c).toFixed(1)}`)
  }
  return `M-40 ${H + 40}L${punten.join('L')}L${B + 40} ${H + 40}Z`
}

const kammen = computed(() =>
  Array.from({ length: Math.min(Math.max(props.lagen, 0), 7) }, (_, i) => ({
    d: kam(i),
    vaag: 7 - i * 0.85,
    kleur: `color-mix(in srgb, var(--color-accent) ${46 - i * 5}%, var(--color-bg))`,
    top: 190 + i * 41,
  })),
)
</script>

<template>
  <svg class="verte" :viewBox="`0 0 ${B} ${H}`" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <linearGradient v-for="(k, i) in kammen" :id="`${id}-${i}`" :key="i" gradientUnits="userSpaceOnUse" x1="0" x2="0" :y1="k.top" :y2="k.top + 190">
        <stop offset="0" :style="{ stopColor: k.kleur }" />
        <stop offset="1" style="stop-color: var(--color-bg)" />
      </linearGradient>
    </defs>
    <path
      v-for="(k, i) in kammen"
      :key="i"
      :d="k.d"
      :class="{ nieuw: i === kammen.length - 1 }"
      :style="{ filter: `blur(${k.vaag}px)`, fill: `url(#${id}-${i})` }"
    />
  </svg>
</template>

<style scoped>
.verte { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.verte .nieuw { animation: optrekken 3s ease-out; }
@keyframes optrekken { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .verte .nieuw { animation: none; } }
</style>
