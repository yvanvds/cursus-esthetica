<!--
  De stuklijst van de tekening: rijen in haarlijnkaders, één per klik. Voor een
  overzicht dat de les opbouwde.

    kolommen   de koppen van de kolommen
    rijen      lijst van rijen, elk evenveel cellen als er kolommen zijn

  De slot is de kop. De klikken komen van `v-click`. Thema-eigen (kettinglijn).
-->
<script setup lang="ts">
withDefaults(defineProps<{ kolommen?: string[]; rijen?: string[][] }>(), { kolommen: () => [], rijen: () => [] })
</script>

<template>
  <div class="slidev-layout stuklijst">
    <header><slot /></header>
    <table>
      <thead><tr><th v-for="k in kolommen" :key="k" scope="col">{{ k }}</th></tr></thead>
      <tbody>
        <tr v-for="(rij, i) in rijen" :key="i" v-click>
          <td v-for="(cel, j) in rij" :key="j">{{ cel }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.slidev-layout.stuklijst { display: grid; grid-template-rows: auto 1fr; gap: var(--space-md); padding: var(--space-lg); }
.stuklijst header :deep(h2) { margin: 0; }
table { align-self: start; width: 100%; border-collapse: collapse; border: 1.5px solid var(--color-accent); }
th, td { padding: 0.65rem 1rem; text-align: left; border: 1px solid var(--color-rule); }
th { font-family: var(--font-mono); font-weight: 400; font-size: var(--step--1); color: var(--color-text-quiet); }
td { font-size: var(--step-1); line-height: 1.3; color: var(--color-text-muted); }
td:first-child { font-family: var(--font-display); font-weight: 500; font-size: var(--step-2); color: var(--color-text); }
</style>
