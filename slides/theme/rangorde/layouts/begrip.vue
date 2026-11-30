<!--
  De begrippenslide: een term of een kop, groot, met één regel of een korte
  lijst eronder (#189). Zo ziet de klas de woorden en de context die anders
  alleen in de notitie staan.

  Bovenaan een klein label in de mono van de ranglabels, met dezelfde korte
  ultramarijnen streep als de vraag van `antwoord`: de verlichte trede van
  de sectieslide. De streep staat er ook zonder label, zodat elke
  begrippenslide dezelfde trede heeft. Daaronder de kop in Fraunces; een
  term schrijf je cursief (`## *icoon*`) en staat dan een tikje groter.
  Eronder één regel (`p`), een korte lijst, of allebei. Met `image` staat
  er rechts een beeld bij, helemaal zichtbaar (`object-fit: contain`).

    label    optioneel; plaats, tijd of context, klein bovenaan
    image    optioneel; een beeld naast de tekst (volledig deploy-pad)

  Gebruik:
    ---
    layout: begrip
    label: Italië · eind 15e eeuw
    ---

    ## *icoon*

    het eeuwige: geen verhaal, geen ruimte

    <v-clicks>

    - hete was op hout
    - overleefde de beeldenstormen

    </v-clicks>

  Een term, één regel, hooguit een handvol korte punten: geen alinea's. Het
  verhaal staat in de notitie. Wat per klik moet verschijnen, zet je in de
  slot in `<v-clicks>` of `<v-click>`: Slidev registreert die klikken zelf.
  De layout stapt niet op `$clicks` en heeft dus geen `useOwnClicks` nodig.

  Het beeldpad gaat door `resolveAsset`; zonder dat prefixt Slidev de
  deck-base vóór een pad dat al absoluut is, en laadt het beeld stil niet.
  De grid, het label en het beeld deelt deze layout met `antwoord`: die
  regels staan in styles/layout.css.

  Thema-eigen (rangorde).
-->
<script setup lang="ts">
import { computed } from 'vue'
import { resolveAsset } from '../../layouts-base/utils'

const props = withDefaults(
  defineProps<{
    /** Optioneel: plaats, tijd of context, klein boven de kop. */
    label?: string
    /** Optioneel beeld naast de tekst. */
    image?: string
  }>(),
  { label: '', image: '' },
)

const src = computed(() => (props.image ? resolveAsset(props.image) : ''))
</script>

<template>
  <div class="slidev-layout begrip" :class="{ 'begrip--beeld': src }">
    <div class="begrip-body">
      <p class="rangorde-label" :aria-hidden="label ? undefined : true">{{ label }}</p>
      <div class="begrip-tekst">
        <slot />
      </div>
    </div>

    <figure v-if="src" class="rangorde-beeld">
      <img :src="src" alt="" />
    </figure>
  </div>
</template>

<style scoped>
/* ── De kop: een term of een vraag ──────────────────────────────── */
.begrip-tekst :deep(h2) {
  margin: var(--space-md) 0 0;
  font-size: var(--step-5);
  line-height: 1.04;
  letter-spacing: -0.02em;
  color: var(--color-text);
  text-wrap: balance;
}
/* Een term staat cursief, in de kleur van de kop en iets groter dan een
   vraag: het woord zelf is wat de klas moet onthouden. */
.begrip-tekst :deep(h2 em) {
  font-size: 1.2em;
  letter-spacing: -0.01em;
  color: var(--color-text);
}

/* ── De regel eronder ───────────────────────────────────────────── */
.begrip-tekst :deep(p) {
  margin: var(--space-md) 0 0;
  max-width: 40em;
  font-size: var(--step-2);
  line-height: 1.45;
  color: var(--color-text-muted);
  text-wrap: pretty;
}

/* ── De korte lijst — het opsommingsteken is de trede van het thema ─ */
.begrip-tekst :deep(ul) {
  margin: var(--space-md) 0 0;
}
/* Gelijk met de kop en de streep: het streepje van het thema staat in de
   eigen padding van de li, dus de marge die Slidevs basisstijl op elke li
   zet, valt hier weg. */
.begrip-tekst :deep(li) {
  margin-left: 0;
  font-size: var(--step-2);
  line-height: 1.45;
  color: var(--color-text-muted);
}
.begrip-tekst :deep(li + li) { margin-top: 0.3em; }

.begrip--beeld .begrip-tekst :deep(h2) { font-size: var(--step-4); }
.begrip--beeld .begrip-tekst :deep(p),
.begrip--beeld .begrip-tekst :deep(li) { font-size: var(--step-1); }
</style>
