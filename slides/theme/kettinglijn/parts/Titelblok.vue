<!-- Het titelblok rechts onderaan de tekening: label links, waarde rechts. -->
<script setup lang="ts">
defineProps<{ regels: { label: string; waarde: string }[] }>()
</script>

<template>
  <dl class="titelblok">
    <template v-for="r in regels" :key="r.label">
      <dt>{{ r.label }}</dt>
      <dd>{{ r.waarde }}</dd>
    </template>
  </dl>
</template>

<style scoped>
.titelblok {
  position: absolute;
  right: var(--space-md);
  bottom: var(--space-md);
  display: grid;
  grid-template-columns: max-content max-content;
  margin: 0;
  border: 1.5px solid var(--color-accent);
  background: var(--color-bg);
  font-family: var(--font-mono);
  font-size: 0.78rem;
  line-height: 1.35;
  letter-spacing: 0.04em;
}
dt, dd { margin: 0; padding: 0.35rem 0.8rem; border-top: 1px solid var(--color-rule); }
dt:first-of-type, dt:first-of-type + dd { border-top: 0; }
dt { color: var(--color-text-quiet); border-right: 1px solid var(--color-rule); }
dd { color: var(--color-text); }
</style>
