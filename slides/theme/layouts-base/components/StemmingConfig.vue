<!--
  De setup van de stemming, verborgen in de titelslide (#179). Een tandwiel in
  de hoek opent een popup binnen de slide met één veld per stemslide van het
  deck; daar plakt de docent per vraag de iframe-code of de link.

  Gebruik, op de titelslide:
    <StemmingConfig />

  De lijst komt uit het deck zelf: elke slide met `layout: stemming`, in
  deckvolgorde, met haar `vraag` als label en haar `stem` klein erbij. Ze
  wordt nergens apart bijgehouden. Wat geplakt wordt gaat door
  `extractEmbedSrc` (alleen https, de `src` uit iframe-code) en meteen naar
  `localStorage` onder `stemming:<deck-id>:<stem>` (`useStemmingLinks` in
  `../utils`); het veld toont daarna wat er bewaard is. "Alles wissen" wist
  alleen de sleutels van dít deck, na een tweede klik.

  Het tandwiel staat alleen op de huidige slide in de projectie en bij de
  presentator (`useIsLiveSlide`), niet in de overview, de voorvertoning of een
  print. Het staat absoluut in de rechterbovenhoek van de slide: zet de
  component dus op het hoogste niveau van de titelslide, niet in een element
  met een eigen `position`.

  Toetsen: in een tekstveld negeert Slidev de toetsen al zelf (`isInputting`),
  en zolang een knop de focus heeft ook (`isOnFocus`). De popup houdt
  daarbovenop elke toets, klik en scrolbeweging binnen zichzelf, zodat dat niet
  van Slidevs interne regels afhangt. Esc, ✕ of het tandwiel sluit; de focus
  gaat dan naar het deck en niet terug naar het tandwiel, anders doet → niets
  tot je ergens klikt.

  Opmaak in `styles/layouts.css` (`.stemming-config`), alleen tokens.
-->
<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import type { SlideRoute } from '@slidev/types'
import { useNav } from '@slidev/client'
import {
  extractEmbedSrc,
  stemmingPrefix,
  stemOf,
  useIsLiveSlide,
  useStemmingLinks,
} from '../utils'

interface Question {
  no: number
  stem: string
  vraag: string
  hasStem: boolean
  duplicate: boolean
}

type Note = 'invalid' | 'unsaved'

const uid = `stemming-config-${Math.random().toString(36).slice(2, 8)}`

const live = useIsLiveSlide()
const { slides } = useNav()
const { links, set, clear } = useStemmingLinks()
const prefix = stemmingPrefix()

const open = ref(false)
const panel = ref<HTMLElement | null>(null)
const drafts = ref<Record<string, string>>({})
const notes = ref<Record<string, Note | undefined>>({})
const confirming = ref(false)
const cleared = ref<number | null>(null)
let confirmTimer: ReturnType<typeof setTimeout> | undefined

function frontmatterOf(route: SlideRoute): Record<string, unknown> {
  return route.meta.slide?.frontmatter ?? {}
}

/** De stemslides van dit deck, in deckvolgorde, uit hun eigen frontmatter. */
const questions = computed<Question[]>(() => {
  const list = slides.value.flatMap((route) => {
    const fm = frontmatterOf(route)
    if (fm.layout !== 'stemming') return []
    const rawStem = fm.stem
    return [
      {
        no: route.no,
        stem: stemOf(rawStem, route.no),
        vraag: typeof fm.vraag === 'string' ? fm.vraag : '',
        hasStem:
          (typeof rawStem === 'string' && rawStem.trim() !== '') || typeof rawStem === 'number',
        duplicate: false,
      },
    ]
  })
  const seen = new Map<string, number>()
  for (const q of list) seen.set(q.stem, (seen.get(q.stem) ?? 0) + 1)
  return list.map((q) => ({ ...q, duplicate: (seen.get(q.stem) ?? 0) > 1 }))
})

function fieldId(i: number) {
  return `${uid}-veld-${i}`
}

function statusId(i: number) {
  return `${uid}-status-${i}`
}

function openPanel() {
  drafts.value = Object.fromEntries(questions.value.map((q) => [q.stem, links.value[q.stem] ?? '']))
  notes.value = {}
  cleared.value = null
  open.value = true
  nextTick(() => panel.value?.querySelector('input')?.focus({ preventScroll: true }))
}

/* Sluiten geeft de focus niet terug aan het tandwiel maar aan het deck:
   Slidev negeert zijn sneltoetsen zolang een knop de focus heeft
   (`isOnFocus`), en na het instellen hoort → gewoon de volgende slide te
   geven. */
function close() {
  open.value = false
  confirming.value = false
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
}

/* Naar een andere slide: de popup gaat dicht, de volgende keer opent hij vers. */
watch(live, (isLive) => {
  if (!isLive) open.value = false
})

/** Bewaren bij elke invoer: leeg wist de link, onherkenbare tekst laat hem staan. */
function onInput(stem: string, value: string) {
  drafts.value = { ...drafts.value, [stem]: value }
  cleared.value = null
  if (!value.trim()) {
    notes.value = { ...notes.value, [stem]: set(stem, null) ? undefined : 'unsaved' }
    return
  }
  const src = extractEmbedSrc(value)
  if (!src) {
    notes.value = { ...notes.value, [stem]: 'invalid' }
    return
  }
  notes.value = { ...notes.value, [stem]: set(stem, src) ? undefined : 'unsaved' }
}

/** Bij het verlaten van een veld: toon wat er bewaard is, niet wat er geplakt werd. */
function onBlur(stem: string) {
  if (notes.value[stem] === 'invalid') return
  drafts.value = { ...drafts.value, [stem]: links.value[stem] ?? '' }
}

function onClear() {
  if (!confirming.value) {
    confirming.value = true
    clearTimeout(confirmTimer)
    confirmTimer = setTimeout(() => (confirming.value = false), 4000)
    return
  }
  clearTimeout(confirmTimer)
  confirming.value = false
  cleared.value = clear()
  drafts.value = Object.fromEntries(questions.value.map((q) => [q.stem, '']))
  notes.value = {}
}

/* Geen toets uit de popup bereikt Slidev; Esc sluit. */
function onPanelKeydown(event: KeyboardEvent) {
  event.stopPropagation()
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
  }
}
</script>

<template>
  <div v-if="live" class="stemming-config">
    <button
      type="button"
      class="stemming-config-toggle"
      aria-label="Stemming instellen: de links per stemslide"
      :aria-expanded="open"
      :aria-controls="`${uid}-popup`"
      @click="open ? close() : openPanel()"
    >
      <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false">
        <circle
          cx="12" cy="12" r="8.6"
          fill="none" stroke="currentColor" stroke-width="3.2"
          stroke-dasharray="3.38 3.38"
        />
        <circle cx="12" cy="12" r="6.4" fill="none" stroke="currentColor" stroke-width="2" />
        <circle cx="12" cy="12" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6" />
      </svg>
    </button>

    <section
      v-if="open"
      :id="`${uid}-popup`"
      ref="panel"
      class="stemming-config-popup"
      role="dialog"
      :aria-labelledby="`${uid}-titel`"
      @keydown="onPanelKeydown"
      @keyup.stop
      @click.stop
      @pointerdown.stop
      @wheel.stop
    >
      <header class="stemming-config-header">
        <h2 :id="`${uid}-titel`" class="stemming-config-title">Stemming</h2>
        <button type="button" class="stemming-config-close" aria-label="Sluiten" @click="close()">
          ✕
        </button>
      </header>

      <p class="stemming-config-intro">
        Per stemslide de iframe-code of de link. In Wooclap: de drie puntjes bij de vraag,
        <q>Copy iFrame code (embed)</q>. Bewaard in deze browser, alleen voor dit deck. Zonder
        link toont de slide de vraag als tekst.
      </p>

      <p v-if="!questions.length" class="stemming-config-empty">
        Dit deck heeft geen stemslides (<code>layout: stemming</code>).
      </p>

      <ol v-else class="stemming-config-list">
        <li v-for="(q, i) in questions" :key="q.no" class="stemming-config-item">
          <label :for="fieldId(i)" class="stemming-config-label">
            <span class="stemming-config-vraag">{{ q.vraag || '(geen vraag)' }}</span>
            <span class="stemming-config-key">dia {{ q.no }} · {{ q.stem }}</span>
          </label>
          <input
            :id="fieldId(i)"
            class="stemming-config-field"
            type="text"
            autocomplete="off"
            spellcheck="false"
            placeholder="Plak de iframe-code of de https-link"
            :value="drafts[q.stem] ?? ''"
            :aria-invalid="notes[q.stem] === 'invalid'"
            :aria-describedby="statusId(i)"
            @input="onInput(q.stem, ($event.target as HTMLInputElement).value)"
            @blur="onBlur(q.stem)"
          />
          <p
            :id="statusId(i)"
            class="stemming-config-status"
            :class="{ 'is-problem': notes[q.stem] }"
            aria-live="polite"
          >
            <template v-if="notes[q.stem] === 'invalid'">
              Niet herkend: plak een https-link of de iframe-code. Niets bewaard.
              <template v-if="links[q.stem]">
                Bewaard blijft <code>{{ links[q.stem] }}</code>
              </template>
            </template>
            <template v-else-if="notes[q.stem] === 'unsaved'">
              Niet bewaard: deze browser staat geen opslag toe. De link geldt tot je de pagina
              herlaadt.
            </template>
            <template v-else-if="links[q.stem]">
              Bewaard: <code>{{ links[q.stem] }}</code>
            </template>
            <template v-else>Geen link: de slide toont de vraag als tekst.</template>
          </p>
          <p v-if="!q.hasStem" class="stemming-config-status is-problem">
            Geen <code>stem</code> in de frontmatter: de sleutel volgt het dianummer en verschuift
            als er een slide bijkomt.
          </p>
          <p v-if="q.duplicate" class="stemming-config-status is-problem">
            Deze <code>stem</code> staat op meer dan één stemslide: ze delen één link.
          </p>
        </li>
      </ol>

      <footer class="stemming-config-footer">
        <button
          type="button"
          class="stemming-config-clear"
          :class="{ 'is-confirming': confirming }"
          @click="onClear"
        >
          {{ confirming ? 'Klik nog eens om alles te wissen' : 'Alles wissen' }}
        </button>
        <span class="stemming-config-meta" aria-live="polite">
          <template v-if="cleared !== null">
            {{ cleared === 1 ? '1 link gewist' : `${cleared} links gewist` }}
          </template>
          <template v-else>sleutels <code>{{ prefix }}…</code></template>
        </span>
      </footer>
    </section>
  </div>
</template>
