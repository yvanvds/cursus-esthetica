<!--
  De antwoordslide: wat er na een stemming op het scherm komt (#188).

  Bovenaan klein de vraag waarop de klas net stemde, in de mono van de
  ranglabels. Daaronder een ultramarijnen streep, de verlichte trede van de
  sectieslide, en dan het antwoord groot in Fraunces, met de verantwoording
  in één of twee regels eronder. Met `image` staat er rechts een beeld bij,
  helemaal zichtbaar (`object-fit: contain`): het bewijs naast het antwoord.

    vraag    de vraag van de stemslide ervoor; klein bovenaan
    image    optioneel; een beeld naast het antwoord (volledig deploy-pad)

  Gebruik:
    ---
    layout: antwoord
    vraag: Waar hang je het Zwart Vierkant?
    image: /cursus-esthetica/images/onderwerpen-en-themas/malevich-0-10.jpg
    ---

    ## In de bovenhoek

    In een Russisch huis is dat de hoek voor de icoon.

  De kop in de slot is het antwoord, de alinea eronder de verantwoording.
  Meer hoort er niet op: de bron, de nuance en het verhaal staan in de
  notitie. Zo ziet elk antwoord er hetzelfde uit en herkent de klas het
  moment: de vraag van daarnet, en wat de les erop zegt.

  Het beeldpad gaat door `resolveAsset`; zonder dat prefixt Slidev de
  deck-base vóór een pad dat al absoluut is, en laadt het beeld stil niet.
  Geen klikken: de layout registreert niets.

  Thema-eigen (rangorde).
-->
<script setup lang="ts">
import { computed } from 'vue'
import { resolveAsset } from '../../layouts-base/utils'

const props = withDefaults(
  defineProps<{
    /** De vraag van de stemslide ervoor. */
    vraag?: string
    /** Optioneel beeld naast het antwoord. */
    image?: string
  }>(),
  { vraag: '', image: '' },
)

const src = computed(() => (props.image ? resolveAsset(props.image) : ''))
</script>

<template>
  <div class="slidev-layout antwoord" :class="{ 'antwoord--beeld': src }">
    <div class="antwoord-body">
      <p v-if="vraag" class="antwoord-vraag">{{ vraag }}</p>
      <div class="antwoord-tekst">
        <slot />
      </div>
    </div>

    <figure v-if="src" class="antwoord-beeld">
      <img :src="src" alt="" />
    </figure>
  </div>
</template>

<style scoped>
.slidev-layout.antwoord {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
  align-items: center;
  padding-left: var(--space-2xl);
  padding-right: var(--space-2xl);
}

/* Met beeld: tekst links, het beeld rechts zo groot als de kolom toelaat.
   Twee gelijke kolommen: smaller en de verantwoording loopt over drie
   regels. */
.slidev-layout.antwoord.antwoord--beeld {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  column-gap: var(--space-lg);
  padding-right: var(--space-lg);
}

/* ── De vraag, en de trede eronder ──────────────────────────────── */
.antwoord-vraag {
  margin: 0;
  font-family: var(--font-mono);
  font-weight: 400;
  font-size: var(--step--1);
  letter-spacing: 0.12em;
  line-height: 1.5;
  color: var(--color-accent-text);
}
.antwoord-vraag::after {
  content: '';
  display: block;
  width: var(--space-xl);
  margin-top: var(--space-sm);
  border-top: 4px solid var(--color-accent);
}

/* ── Het antwoord en de verantwoording ──────────────────────────── */
.antwoord-tekst :deep(h2) {
  margin: var(--space-md) 0 0;
  font-size: var(--step-5);
  line-height: 1.04;
  letter-spacing: -0.02em;
  color: var(--color-text);
  text-wrap: balance;
}
.antwoord-tekst :deep(p) {
  margin: var(--space-md) 0 0;
  max-width: 40em;
  font-size: var(--step-2);
  line-height: 1.45;
  color: var(--color-text-muted);
  text-wrap: pretty;
}

.antwoord--beeld .antwoord-tekst :deep(h2) { font-size: var(--step-4); }
.antwoord--beeld .antwoord-tekst :deep(p) { font-size: var(--step-1); }

/* ── Het beeld ──────────────────────────────────────────────────── */
.antwoord-beeld {
  position: relative;
  align-self: stretch;
  margin: 0;
}
.antwoord-beeld img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}
</style>
