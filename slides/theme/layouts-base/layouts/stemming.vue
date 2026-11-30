<!--
  Een stemmoment: de klas stemt met de gsm, en de vraag en de live resultaten
  staan in het deck zelf (#179). Met een link toont de slide de embed zo groot
  als de slide toelaat; zonder link de vraag en de opties groot als tekst, en
  dan stemt de klas met de hand. Zo blijft een publiek deck bruikbaar zonder
  account, op een andere school of met een andere tool.

  Gebruik:
    ---
    layout: stemming
    stem: genres-rangorde            # uniek per deck; de sleutel van de link
    vraag: Welk genre stond bovenaan?
    opties:                          # optioneel, alleen voor de terugval
      - Het historiestuk
      - Het portret
      - Het landschap
      - Het stilleven
    ---

  De link staat niet in de frontmatter maar in `localStorage`, onder
  `stemming:<deck-id>:<stem>`; de docent plakt hem in `<StemmingConfig />` op
  de titelslide (zie die component en `useStemmingLinks` in `../utils`). Een
  deelnameslide (QR-code, eventcode) is een stemslide waarvan de link naar het
  deelnamescherm wijst.

  Met link: alleen de iframe. Wooclap toont de vraag zelf, dus geen tweede kop
  erboven; de `vraag` staat in het `title`-attribuut van de iframe. Zonder link:
  de vraag, de opties met A, B, C … ervoor, en daaronder de slot-inhoud, als
  die er is (een beeld bij de vraag). Bij een slide mét link wordt de slot niet
  getoond — ze zou de embed verkleinen.

  De iframe bestaat alleen op de huidige slide, in de projectie en in het
  hoofdbeeld van de presentator (`useIsLiveSlide`). Slidev rendert de
  volgende slide al vooraf en de presentator toont er een voorvertoning van;
  die kopieën — en de overview, en een print — krijgen een stille placeholder
  met de vraag, zodat ze nooit een vraag laden of activeren. Wie terugkeert
  naar een stemslide krijgt een verse iframe en klikt opnieuw om te activeren.

  Focus terug: een klik in de iframe (de activeerklik van Wooclap) geeft de
  iframe de toetsenbordfocus, en dan sturen de pijltjes en de clicker Wooclap
  aan in plaats van Slidev (→ is daar "volgende vraag"). Een klik in een
  iframe kan je niet onderscheppen, wel zien: `window` krijgt `blur` terwijl
  `document.activeElement` de iframe is. ~300 ms later — Wooclap heeft de klik
  dan verwerkt — gaat de focus terug naar het deck. Een tweede vangnet kijkt
  zolang de embed live is elke 250 ms of de iframe de focus heeft; dat dekt
  een klik in een venster dat zelf nog geen focus had (de projectie naast de
  presentator), waar geen `blur` op volgt. Gevolg: Wooclaps eigen sneltoetsen
  (Ctrl+Enter, Alt+C …) werken in de iframe niet; gebruik zijn knoppen.

  Geen eigen klikken, geen `v-click`: de layout registreert niets.
-->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { stemOf, useIsLiveSlide, useStemmingLinks } from '../utils'
import { useSlideContext } from '@slidev/client'

const props = withDefaults(
  defineProps<{
    stem?: string
    vraag?: string
    opties?: (string | number)[]
  }>(),
  { stem: '', vraag: '', opties: () => [] },
)

/** Hoe lang na de klik in de iframe de focus terug naar het deck gaat. */
const FOCUS_BACK_MS = 300
/** Hoe vaak het vangnet kijkt of de iframe de focus heeft. */
const FOCUS_POLL_MS = 250

const { $page } = useSlideContext()
const { links } = useStemmingLinks()
const live = useIsLiveSlide()

const key = computed(() => stemOf(props.stem, $page.value))
const src = computed(() => links.value[key.value] ?? '')
const showEmbed = computed(() => live.value && !!src.value)

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const options = computed(() =>
  props.opties.map((text, i) => ({ label: LETTERS[i] ?? String(i + 1), text: String(text) })),
)

const frame = ref<HTMLIFrameElement | null>(null)

/* Zolang de embed live is: na een klik in de iframe de focus terughalen. */
watch(
  showEmbed,
  (on, _, onCleanup) => {
    if (!on) return
    let timer: ReturnType<typeof setTimeout> | undefined

    function focusBack() {
      timer = undefined
      const el = frame.value
      if (!el || document.activeElement !== el) return
      el.blur()
      window.focus()
    }

    function schedule() {
      if (timer === undefined) timer = setTimeout(focusBack, FOCUS_BACK_MS)
    }

    /* `activeElement` staat pas na het `blur`-event op de iframe; kijk dus
       pas bij het terughalen zelf. */
    window.addEventListener('blur', schedule)
    const poll = setInterval(() => {
      if (frame.value && document.activeElement === frame.value) schedule()
    }, FOCUS_POLL_MS)

    onCleanup(() => {
      window.removeEventListener('blur', schedule)
      clearInterval(poll)
      if (timer !== undefined) clearTimeout(timer)
    })
  },
  { immediate: true },
)
</script>

<template>
  <div class="slidev-layout stemming" :class="src ? 'stemming--embed' : 'stemming--tekst'">
    <template v-if="src">
      <iframe
        v-if="showEmbed"
        ref="frame"
        class="stemming-frame"
        :src="src"
        :title="vraag || 'Stemming'"
        allow="fullscreen; clipboard-write"
        allowfullscreen
      />
      <div v-else class="stemming-placeholder">
        <p class="stemming-placeholder-meta">stemming</p>
        <p v-if="vraag" class="stemming-placeholder-vraag">{{ vraag }}</p>
      </div>
    </template>

    <template v-else>
      <h2 v-if="vraag" class="stemming-vraag">{{ vraag }}</h2>
      <ol
        v-if="options.length"
        class="stemming-opties"
        :class="{ 'stemming-opties--twee': options.length >= 4 }"
      >
        <li v-for="option in options" :key="option.label">
          <span class="stemming-optie-label">{{ option.label }}</span>
          <span class="stemming-optie-tekst">{{ option.text }}</span>
        </li>
      </ol>
      <div class="stemming-slot">
        <slot />
      </div>
    </template>
  </div>
</template>
