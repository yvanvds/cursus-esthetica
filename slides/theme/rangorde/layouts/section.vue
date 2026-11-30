<!--
  De sectieslide: de trap van de onderwerpen.

  Rechts staan vier treden, van het goddelijke bovenaan tot de politiek
  onderaan: de rangorde die het hoofdstuk afloopt. De trede van de beweging
  licht op in ultramarijn, het ranglabel staat boven de kop, en de kop krimpt
  met haar rang, zoals op de hoofdstukpagina (#133).

    rang: 1 … 4    de trede licht op; de kop op --rank-1 … --rank-4. Rang 1
                   krijgt de band in oud goud: de grond van het icoon.
    rang: buiten   geen trede licht op, de trap verbleekt; de kop staat
                   cursief en uit de kolom geschoven.
    rang: vandaag  de treden zakken bij binnenkomst naar één niveau en
                   liggen dan plat, alle vier in ultramarijn; de kop is de
                   grootste van het deck, groter dan de titel.
    geen rang      de proloog: de trap staat er, niets licht op.

  Gebruik:
    ---
    layout: section
    rang: 1
    ---

    # 2 — Toen alleen het goddelijke mocht

    Sinaï, zesde eeuw

  Overschrijft Slidevs ingebouwde `section` (die rendert alleen de slot). De
  animatie van `vandaag` loopt bij elke binnenkomst opnieuw: Slidev verbergt
  inactieve slides met `display: none`, en een CSS-animatie start opnieuw
  zodra het element weer getoond wordt. Bij prefers-reduced-motion ligt de
  trap meteen plat. Geen beeldpad, dus geen resolveAsset; geen klikken.

  Thema-eigen (rangorde).
-->
<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 1 … 4, `buiten` of `vandaag`; leeg voor de proloog. */
    rang?: string | number
  }>(),
  { rang: '' },
)

const TREDEN = ['het goddelijke', 'de mens en de mythe', 'het dagelijkse', 'de politiek']

const rank = computed(() => String(props.rang).trim())
const rankNumber = computed(() => {
  const n = Number(rank.value)
  return Number.isInteger(n) && n >= 1 && n <= TREDEN.length ? n : 0
})

const variant = computed(() => {
  if (rankNumber.value) return `rang-${rankNumber.value}`
  if (rank.value === 'buiten') return 'buiten'
  if (rank.value === 'vandaag') return 'vandaag'
  return 'proloog'
})

const label = computed(() => {
  if (rankNumber.value) return `rang ${rankNumber.value} · ${TREDEN[rankNumber.value - 1]}`
  if (rank.value === 'buiten') return 'buiten de rangorde'
  return ''
})
</script>

<template>
  <div class="slidev-layout section" :class="variant">
    <div class="section-body">
      <div v-if="label" class="section-rank">{{ label }}</div>
      <div class="section-head">
        <slot />
      </div>
    </div>

    <ol class="trap" aria-label="De rangorde van de onderwerpen">
      <li
        v-for="(trede, i) in TREDEN"
        :key="trede"
        :style="{ '--k': i }"
        :class="{ hier: variant === 'vandaag' || i + 1 === rankNumber }"
      >
        <span>{{ trede }}</span>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.slidev-layout.section {
  --trede-w: 4.6rem;
  --trede-h: 3.4rem;
  --trap-w: calc(4 * var(--trede-w));

  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-left: var(--space-2xl);
  padding-right: calc(var(--trap-w) + var(--space-xl) + var(--space-lg));
}

.section-body { position: relative; }

.section-rank {
  font-family: var(--font-mono);
  font-size: var(--step--1);
  letter-spacing: 0.12em;
  color: var(--color-accent-text);
  margin-bottom: var(--space-sm);
}

.section-head :deep(h1) {
  font-size: var(--step-5);
  line-height: 1.04;
  letter-spacing: -0.02em;
  margin-bottom: 0;
}
.section-head :deep(p) {
  font-family: var(--font-mono);
  font-size: var(--step--1);
  letter-spacing: 0.12em;
  color: var(--color-text-quiet);
  margin-top: var(--space-md);
}

/* ── De trap ─────────────────────────────────────────────────────────
   Vier treden die van linksboven naar rechtsonder afdalen. Elke trede is
   een lijn met haar naam erboven; een stootbord verbindt haar met de trede
   erboven. Het label loopt naar rechts uit, boven de lagere treden, waar
   de lucht vrij is. */
.trap {
  position: absolute;
  right: var(--space-xl);
  top: 50%;
  width: var(--trap-w);
  height: calc(4 * var(--trede-h));
  transform: translateY(-50%);
  margin: 0;
  padding: 0;
  list-style: none;
}
.trap li {
  position: absolute;
  left: calc(var(--k) * var(--trede-w));
  top: calc((var(--k) + 1) * var(--trede-h));
  width: var(--trede-w);
  margin: 0;
  padding: 0;
  border-top: 2px solid var(--color-rule);
}
.trap li::before { display: none; }
.trap li + li::after {
  content: '';
  position: absolute;
  left: -2px;
  bottom: 100%;
  height: var(--trede-h);
  border-left: 2px solid var(--color-rule);
}
.trap span {
  position: absolute;
  left: 0;
  bottom: 0.45rem;
  white-space: nowrap;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.1em;
  line-height: 1;
  color: var(--color-text-quiet);
}
.trap li.hier {
  border-top: 4px solid var(--color-accent);
  margin-top: -1px;
}
.trap li.hier span { color: var(--color-accent-text); }

/* ── Rang 1: de gouden grond ─────────────────────────────────────── */
.slidev-layout.section.rang-1 .section-body {
  border-left: 0.35rem solid var(--color-gold-ground);
  padding-left: var(--space-md);
  margin-left: calc(-1 * (0.35rem + var(--space-md)));
}

/* ── De kop krimpt met haar rang ─────────────────────────────────── */
.slidev-layout.section.rang-1 .section-head :deep(h1) { font-size: var(--rank-1); }
.slidev-layout.section.rang-2 .section-head :deep(h1) { font-size: var(--rank-2); }
.slidev-layout.section.rang-3 .section-head :deep(h1) { font-size: var(--rank-3); }
.slidev-layout.section.rang-4 .section-head :deep(h1) { font-size: var(--rank-4); }

/* ── Buiten de rangorde ──────────────────────────────────────────── */
.slidev-layout.section.buiten .section-body { margin-left: var(--space-xl); }
.slidev-layout.section.buiten .section-head :deep(h1) {
  font-size: var(--rank-out);
  font-style: italic;
}
.slidev-layout.section.buiten .trap { opacity: 0.45; }

/* ── Vandaag: de trap ligt plat ──────────────────────────────────────
   De kop krijgt de volle breedte; de trap zakt naar de onderrand en de
   treden vallen op het niveau van de onderste, tot één lijn. */
.slidev-layout.section.vandaag {
  padding-right: var(--space-xl);
  justify-content: flex-start;
  padding-top: var(--space-xl);
}
.slidev-layout.section.vandaag .section-head :deep(h1) {
  font-size: var(--rank-today);
  line-height: 0.98;
}
.slidev-layout.section.vandaag .trap {
  top: auto;
  bottom: var(--space-xl);
  transform: none;
}
.slidev-layout.section.vandaag .trap li {
  top: calc(4 * var(--trede-h));
  animation: rangorde-plat 1.4s cubic-bezier(0.5, 0, 0.2, 1) 0.5s backwards;
}
.slidev-layout.section.vandaag .trap li::after { display: none; }
.slidev-layout.section.vandaag .trap span { display: none; }
@keyframes rangorde-plat {
  from { transform: translateY(calc((var(--k) - 3) * var(--trede-h))); }
  to   { transform: none; }
}

@media (prefers-reduced-motion: reduce) {
  .slidev-layout.section.vandaag .trap li { animation: none; }
}
</style>
