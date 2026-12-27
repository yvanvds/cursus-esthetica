<!--
  De sectieslide: een blad van de tekening.

  Bovenaan hangt een ketting met evenveel zakjes als het bladnummer: elke
  beweging hangt er één bij en de hele vorm verschuift mee. Op het laatste blad
  klapt de ketting om tot boog. Rechts onderaan het titelblok, met het
  gereedschap van de beweging: de rode draad van het hoofdstuk.

    blad         1 … 7
    gereedschap  wat deze vorm bouwbaar maakte
    van          aantal bladen (standaard 7)
    om           true: de ketting klapt bij binnenkomst om

  Geen beeldpad, geen klikken. Thema-eigen (kettinglijn).
-->
<script setup lang="ts">
import { computed } from 'vue'
import Ketting from '../parts/Ketting.vue'
import Titelblok from '../parts/Titelblok.vue'

const props = withDefaults(
  defineProps<{ blad?: number; van?: number; gereedschap?: string; om?: boolean }>(),
  { blad: 1, van: 7, gereedschap: '', om: false },
)

const zakjes = computed(() =>
  Array.from({ length: props.blad }, (_, i) => ({ x: (i + 1) / (props.blad + 1), gewicht: 1 })),
)
const regels = computed(() => [
  { label: 'blad', waarde: `${props.blad} van ${props.van}` },
  ...(props.gereedschap ? [{ label: 'gereedschap', waarde: props.gereedschap }] : []),
])
</script>

<template>
  <div class="slidev-layout section" :class="{ 'section--om': om }">
    <div class="section-ketting">
      <Ketting :zakjes="zakjes" :lengte="1.16" :breedte="900" :hoogte="290" />
    </div>
    <div class="section-kop"><slot /></div>
    <Titelblok :regels="regels" />
  </div>
</template>

<style scoped>
.section-ketting { position: absolute; left: 4%; right: 4%; top: 1.2rem; transform-origin: 50% 0; animation: hangen 1.6s ease-out; }
@keyframes hangen {
  0% { transform: scaleY(0.7); }
  30% { transform: scaleY(1.08); }
  58% { transform: scaleY(0.97); }
  80% { transform: scaleY(1.01); }
  100% { transform: none; }
}
.section--om .section-ketting { transform-origin: 50% 50%; transform: scaleY(-1); animation: omklappen 2.2s cubic-bezier(0.6, 0, 0.2, 1) 0.6s backwards; }
@keyframes omklappen { from { transform: none; } to { transform: scaleY(-1); } }
.section-kop { position: absolute; left: var(--space-xl); right: 20rem; bottom: var(--space-md); }
.section-kop :deep(h1) { font-size: var(--step-5); margin: 0; }
.section-kop :deep(p) { margin: var(--space-xs) 0 0; font-family: var(--font-mono); font-size: var(--step--1); color: var(--color-text-muted); }
@media (prefers-reduced-motion: reduce) { .section-ketting { animation: none !important; } }
</style>
