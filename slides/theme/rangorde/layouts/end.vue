<!--
  De slotslide ("Volgende keer").

  Overschrijft Slidevs ingebouwde `end`, omdat die in een scoped style
  `bg-black text-white` op zijn root zet, met een specificiteit die geen
  themaregel kan overrulen (#109). Dit thema is donker, dus onleesbaar wordt
  het niet, maar de grond verspringt dan naar puur zwart. Deze layout
  rendert alleen de slot; de vorm komt uit `styles/layout.css`
  (`.slidev-layout.end`).

  Gebruik: `layout: end`, zoals in elk ander deck.
-->
<template>
  <div class="slidev-layout end">
    <slot />
  </div>
</template>
