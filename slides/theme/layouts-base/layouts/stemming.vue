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

  Typen in de embed (#186): een pagina kan niet zien wat er in een iframe van
  een andere site gebeurt, dus typen en navigeren zijn niet uit elkaar te
  houden. Het terughalen maakt typen onmogelijk (een aanmeldscherm, een
  zoekveld): na één teken is de cursor weg. Daarom staat er linksboven op de
  live embed een knop met een toetsenbord. Aan: de focus blijft in de iframe en
  een rand in de accentkleur zegt dat de clicker nu naar de embed gaat. Uit,
  of zodra de slide niet meer live is: het terughalen werkt weer. De toestand
  wordt niet bewaard. Na een klik op de knop gaat de focus naar het deck, niet
  naar de knop: Slidev negeert zijn sneltoetsen zolang een knop de focus heeft.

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

/** Typen in de embed: zolang dit aanstaat, haalt de slide de focus niet terug. */
const typing = ref(false)

/* Weg van de slide (of de link gewist): de knop staat weer uit. */
watch(showEmbed, (on) => {
  if (!on) typing.value = false
})

function toggleTyping(event: MouseEvent) {
  typing.value = !typing.value
  if (event.currentTarget instanceof HTMLElement) event.currentTarget.blur()
}

/* Zolang de embed live is: na een klik in de iframe de focus terughalen. */
watch(
  showEmbed,
  (on, _, onCleanup) => {
    if (!on) return
    let timer: ReturnType<typeof setTimeout> | undefined

    function focusBack() {
      timer = undefined
      const el = frame.value
      if (typing.value || !el || document.activeElement !== el) return
      el.blur()
      window.focus()
    }

    function schedule() {
      if (typing.value) return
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
  <div
    class="slidev-layout stemming"
    :class="[src ? 'stemming--embed' : 'stemming--tekst', { 'stemming--typen': showEmbed && typing }]"
  >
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
      <button
        v-if="showEmbed"
        type="button"
        class="stemming-typen"
        :aria-pressed="typing"
        :title="typing ? 'Typen in de embed staat aan: klik om de clicker terug te geven' : 'Typen in de embed (bv. om aan te melden)'"
        @click="toggleTyping"
      >
        <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false">
          <rect x="2.5" y="6" width="19" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6" />
          <path d="M6 9.5h1M9.5 9.5h1M13 9.5h1M16.5 9.5h1.5M6 12.5h1M9.5 12.5h1M13 12.5h1M16.5 12.5h1.5M8 15h8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        </svg>
        <span class="stemming-typen-label">{{ typing ? 'Typen aan · klik om te stoppen' : 'Typen' }}</span>
      </button>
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
