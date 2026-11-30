import { computed, onBeforeUnmount, onMounted, readonly, ref, watch } from 'vue';
import type { CSSProperties, Ref } from 'vue';
import { useNav, useSlideContext } from '@slidev/client';

const SITE_BASE = '/cursus-esthetica';

/**
 * Resolved asset URL for layout `image` props. Verschilt van Slidev's
 * standaard-resolver doordat paden die al absoluut zijn t.o.v. de site
 * (`/cursus-esthetica/...`) ongewijzigd doorgegeven worden i.p.v. nog
 * eens de deck-base ervoor te krijgen.
 */
export function resolveAsset(path: string): string {
  if (!path) return path;
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path;
  if (path.startsWith(SITE_BASE + '/') || path === SITE_BASE) return path;
  if (path.startsWith('/')) {
    const base = import.meta.env.BASE_URL || '/';
    return base.replace(/\/$/, '') + path;
  }
  return path;
}

/**
 * Mirror van Slidev's eigen `handleBackground`, maar via `resolveAsset` zodat
 * `/cursus-esthetica/...`-paden niet dubbel-geprefixed worden.
 */
export function handleBackground(
  background?: string,
  dim = false,
  backgroundSize = 'cover',
): CSSProperties {
  const isColor = !!background && (background.startsWith('#') || background.startsWith('rgb'));
  let backgroundImage: string | undefined;
  if (background && !isColor) {
    const url = `url("${resolveAsset(background)}")`;
    backgroundImage = dim ? `linear-gradient(#0005, #0008), ${url}` : url;
  }
  const style: CSSProperties = {
    background: isColor ? background : undefined,
    color: background && !isColor ? 'white' : undefined,
    backgroundImage,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'center',
    backgroundSize,
  };
  if (!style.background) delete style.background;
  return style;
}

/**
 * De werkelijk weergegeven rechthoek van een beeld dat met
 * `object-fit: contain` in een podium (`stage`) gepast is.
 *
 * Waarom dit bestaat: `max-height: 100%` op een <img> in een figure met
 * automatische hoogte grijpt niet — die procentuele waarde heeft geen
 * definitieve hoogte om tegen op te lossen. Het beeld wordt dan alleen in
 * breedte begrensd en puilt onder zijn eigen frame uit, terwijl een overlay of
 * bijschrift dat op het frame steunt (`inset: 0`, `bottom: 0`) het te kleine
 * frame volgt. Dat is precies wat er misging in `vanishing-point` (#77) en
 * daarna in `raking` en `dimmer` (#92).
 *
 * De remedie is overal dezelfde: laat het beeld het podium vullen met
 * `width/height: 100%; object-fit: contain`, en reken uit de natuurlijke
 * afmetingen uit welk deel van het podium het beeld écht dekt. Die doos
 * (`box`, in px t.o.v. het podium) krijgt een absoluut gepositioneerd frame,
 * en dat frame draagt de overlay en het bijschrift. Zo kunnen beeld en frame
 * per constructie niet meer uit elkaar lopen.
 *
 * Gebruik:
 *   const stage = ref<HTMLElement | null>(null)
 *   const { onImageLoad, box, boxStyle } = useContainBox(stage)
 *
 *   <div ref="stage" style="position: relative; width: 100%; height: 100%">
 *     <img :src="src" @load="onImageLoad"
 *          style="width: 100%; height: 100%; object-fit: contain" />
 *     <figure :style="boxStyle" style="position: absolute">…</figure>
 *   </div>
 *
 * Zolang het beeld of het podium nog geen maten heeft, is `box` het hele
 * podium — dan staat het frame in elk geval niet op een verkeerde plek.
 *
 * `stageSize` zijn de podiummaten zelf, in dezelfde (ongetransformeerde)
 * pixels als `box`. Een layout die muiscoördinaten op het beeld wil
 * terugrekenen heeft die nodig: de slide staat onder een CSS-transform, dus
 * `getBoundingClientRect()` is al geschaald en `box` niet — de verhouding
 * `rect.width / stageSize.width` is die schaal (`vanishing-point`).
 */
export function useContainBox(stage: Ref<HTMLElement | null>) {
  const stageW = ref(0);
  const stageH = ref(0);
  const natW = ref(0);
  const natH = ref(0);

  let observer: ResizeObserver | null = null;

  onMounted(() => {
    if (!stage.value) return;
    observer = new ResizeObserver(([entry]) => {
      stageW.value = entry.contentRect.width;
      stageH.value = entry.contentRect.height;
    });
    observer.observe(stage.value);
  });

  onBeforeUnmount(() => observer?.disconnect());

  /** Aan de `@load` van de <img> hangen; leest de natuurlijke afmetingen. */
  function onImageLoad(event: Event) {
    const img = event.target as HTMLImageElement;
    natW.value = img.naturalWidth;
    natH.value = img.naturalHeight;
  }

  /** De podiummaten in px, zoals de ResizeObserver ze meldt. */
  const stageSize = computed(() => ({ width: stageW.value, height: stageH.value }));

  /** De beeldrechthoek in px t.o.v. het podium. */
  const box = computed(() => {
    if (!stageW.value || !stageH.value || !natW.value || !natH.value)
      return { left: 0, top: 0, width: stageW.value, height: stageH.value };
    const scale = Math.min(stageW.value / natW.value, stageH.value / natH.value);
    const width = natW.value * scale;
    const height = natH.value * scale;
    return {
      left: (stageW.value - width) / 2,
      top: (stageH.value - height) / 2,
      width,
      height,
    };
  });

  /** Dezelfde rechthoek als inline style voor een absoluut gepositioneerd frame. */
  const boxStyle = computed<CSSProperties>(() => ({
    left: `${box.value.left}px`,
    top: `${box.value.top}px`,
    width: `${box.value.width}px`,
    height: `${box.value.height}px`,
  }));

  return { onImageLoad, stageSize, box, boxStyle };
}

/** Volgnummer voor de registratiesleutel van `useOwnClicks`. */
let ownClicksSeq = 0;

/**
 * Registreert `count` klikken voor een layout die zelf op `$clicks` stapt.
 *
 * Waarom dit bestaat: Slidev telt de klikken van een slide niet uit wat een
 * layout met `$clicks` dóét, maar uit wat er bij de clicks-context van die
 * slide geregistreerd staat. Normaal doet de `v-click`-directive dat bij
 * mount. Een layout zonder `v-click` in zijn template — `dimmer`, `breathe` —
 * registreert niets, dus is het kliktotaal nul, klemt Slidev `$clicks` op nul
 * en gaat de pijltjestoets meteen naar de volgende slide. Geen buildfout, geen
 * waarschuwing; de stappen worden gewoon nooit getoond (#93).
 *
 * De registratie gebeurt zoals `v-click` het zelf doet: `calculateSince(1, n)`
 * levert dezelfde `ClicksInfo` als een `v-click="1"` dat `n` klikken beslaat
 * (absoluut, dus `delta: 0` — de relatieve offsets van eventuele `v-click`s in
 * de slot-inhoud verschuiven er niet door), en `register` zet daarvan `max`
 * in de telling. De sleutel is een string per instantie, want de overview, de
 * presenter-modus en de volgende-slide-preview renderen de layout elk nog een
 * keer, elk tegen een eigen context; bij unmount wordt de registratie weer
 * opgeruimd zodat een oude instantie de telling niet vervuilt.
 *
 * `count` mag reactief zijn (HMR op de frontmatter). Bij 0 wordt niets
 * geregistreerd — een dimmer met één stap is dan gewoon een stilstaand beeld.
 *
 * `leading: true` zet de klikken van de layout vóór die van de slot-inhoud:
 * de registratie krijgt dan `delta: n`, zodat een relatieve `v-click` in de
 * slot (`<v-click>`, `v-click="+1"`) pas op klik n + 1 valt. Relatieve clicks
 * rekenen vanaf de som van alle geregistreerde delta's, en de layout
 * registreert in zijn setup, vóór de directives in zijn slot. Zo komt de vraag
 * op de tussenstand pas ná het inzoomen (#170). Zonder `leading` blijft het
 * zoals het was: de slot-clicks tellen vanaf 1, gelijk met die van de layout.
 *
 * Gebruik, in een layout die `useSlideContext()` al aanroept:
 *   useOwnClicks(() => Math.max(props.steps.length - 1, 0))
 */
export function useOwnClicks(count: () => number, options: { leading?: boolean } = {}): void {
  const { $clicksContext } = useSlideContext();
  const key = `own-clicks-${++ownClicksSeq}`;

  watch(
    count,
    (n) => {
      if (n <= 0) $clicksContext.unregister(key);
      else if (options.leading) $clicksContext.register(key, { delta: n, max: n });
      else $clicksContext.register(key, $clicksContext.calculateSince(1, n));
    },
    { immediate: true },
  );

  onBeforeUnmount(() => $clicksContext.unregister(key));
}

/** Bijsnede van een beeld, in procent van het beeld (zoals `crop` in legering). */
export interface MagnifyCrop {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

/**
 * Eén beeld voor het inzoomen (`magnify`), zoals een layout het aan
 * `MagnifyLayer` doorgeeft. `register` is een klasse op het vergrote kader:
 * een layout die twee registers op één slide zet (legering: tussenstand,
 * boven-beneden) laat zo elk beeld bewegen zoals zijn eigen helft. Zonder
 * `register` erft het kader de tokens van de slide.
 */
export interface MagnifyItem {
  src: string;
  alt?: string;
  crop?: MagnifyCrop;
  register?: string;
}

export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Past een beeld met verhouding `aspect` (b/h) in een doos, zoals `contain`. */
export function fitContain(box: Rect, aspect: number): Rect {
  if (!box.width || !box.height || !aspect) return { ...box };
  const width = Math.min(box.width, box.height * aspect);
  const height = width / aspect;
  return {
    left: box.left + (box.width - width) / 2,
    top: box.top + (box.height - height) / 2,
    width,
    height,
  };
}

/**
 * Per klik inzoomen op één beeld van een slide met meerdere beelden (#170):
 * de klikstappen en de staat. De vorm — het vergrote beeld, de strook — zit in
 * `parts/MagnifyLayer.vue`; de beweging in de tokens van het thema.
 *
 *   klik 0        het overzicht, zoals zonder `magnify`
 *   klik 1 … n    beeld k groot, zonder bijschrift, de andere als strook
 *   klik n + 1    terug naar het overzicht
 *
 * De layout handelt die n + 1 klikken zelf af, dus registreert ze met
 * `useOwnClicks` (#93), en wel `leading`: een `v-click` in de slot-inhoud
 * komt ná de terugkeer naar het overzicht.
 *
 * `step` is de klikstand binnen het inzoomen (0 … n + 1), `active` het
 * vergrote beeld (1 … n, 0 = overzicht). `rootAttrs` hoort met `v-bind` op de
 * root van de layout: `data-magnify="k"` (k = `active`) en `--magnify-step`.
 * Daarop stylen layouts-base (het overzicht wijkt) en het thema (een tandwiel
 * dat per klik een tand draait). Staat `magnify` uit, dan is `rootAttrs` leeg,
 * registreert de layout niets en verandert er niets aan de slide.
 *
 * Gebruik:
 *   const { active, rootAttrs } = useMagnify(() => props.magnify, () => items.value.length)
 *   <div class="slidev-layout triptych" v-bind="rootAttrs">
 *     …
 *     <MagnifyLayer v-if="magnify" :items="items" :active="active" />
 *   </div>
 */
export function useMagnify(enabled: () => boolean, count: () => number) {
  const { $clicks } = useSlideContext();
  const n = computed(() => (enabled() && count() > 1 ? count() : 0));

  useOwnClicks(() => (n.value ? n.value + 1 : 0), { leading: true });

  const step = computed(() => (n.value ? Math.min(Math.max($clicks.value, 0), n.value + 1) : 0));
  const active = computed(() => (step.value >= 1 && step.value <= n.value ? step.value : 0));

  const rootAttrs = computed<Record<string, unknown>>(() =>
    n.value
      ? { 'data-magnify': String(active.value), style: { '--magnify-step': String(step.value) } }
      : {},
  );

  return { step, active, rootAttrs };
}

/* ── Stemming (#179) ────────────────────────────────────────────────────
   `layout: stemming` toont per stemslide een embed (Wooclap, of elke andere
   https-embed) of, zonder link, de vraag en de opties als tekst. De links
   staan niet in het deck — het deck is publiek en hoort ook zonder account
   bruikbaar te zijn — maar in `localStorage` van de browser waarin de les
   gegeven wordt, per deck en per `stem`:

     stemming:<deck-id>:<stem>  →  https://app.wooclap.com/events/…/questions/…

   De docent plakt ze in `<StemmingConfig />` op de titelslide. Hieronder de
   gedeelde stukken: de deck-id, het uitlezen van een geplakte embed, de
   opslag, en wanneer een stemslide haar iframe mag laden. */

/** Voorvoegsel van elke opslagsleutel van de stemming. */
export const STEMMING_STORAGE = 'stemming';

/**
 * De id van dit deck: de mapnaam onder `slides/`, en dus de theme-id. Komt uit
 * `__LAYOUTS_BASE_DECK_ID__`, dat `vite.config.ts` van dit addon in dev en in
 * de build gelijk zet. Ontbreekt die constante toch (een deck dat buiten
 * Slidevs gewone config-keten gebouwd wordt), dan de id uit de deploy-base
 * `/cursus-esthetica/slides/<id>/`; in dev is die base `/`, en dan `deck`.
 */
export function deckId(): string {
  if (typeof __LAYOUTS_BASE_DECK_ID__ === 'string' && __LAYOUTS_BASE_DECK_ID__)
    return __LAYOUTS_BASE_DECK_ID__;
  const match = /\/slides\/([^/]+)\/?$/.exec(import.meta.env.BASE_URL || '');
  return match?.[1] ?? 'deck';
}

/** `stemming:<deck-id>:` — alle sleutels van dit deck, en alleen die. */
export function stemmingPrefix(): string {
  return `${STEMMING_STORAGE}:${deckId()}:`;
}

/**
 * De `stem` van een stemslide, met een terugval op het dianummer als de
 * frontmatter er geen heeft. Die terugval verschuift zodra er een slide
 * bijkomt, dus `StemmingConfig` toont hem als waarschuwing: zet altijd `stem`.
 */
export function stemOf(stem: unknown, no: number): string {
  const value = typeof stem === 'string' || typeof stem === 'number' ? String(stem).trim() : '';
  return value || `dia-${no}`;
}

const HTML_ENTITIES: Record<string, string> = {
  amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', '#39': "'", '#x27': "'",
};

/**
 * De embed-URL uit wat de docent plakt: de iframe-code die Wooclap kopieert
 * ("Copy iFrame code (embed)"), of de link zelf. Alleen `https:` komt erdoor
 * (een protocol-relatief `//…` wordt https); al het andere — `http:`,
 * `javascript:`, losse tekst — geeft `null`, en dan wordt er niets bewaard.
 *
 * Geen Wooclap-specifieke regels: elke https-embed werkt.
 */
export function extractEmbedSrc(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;

  let candidate = raw;
  if (/<iframe\b/i.test(raw)) {
    const match = /\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(raw);
    if (!match) return null;
    candidate = match[1] ?? match[2] ?? match[3] ?? '';
  }
  candidate = candidate
    .trim()
    .replace(/&(amp|quot|apos|lt|gt|#39|#x27);/g, (_, name: string) => HTML_ENTITIES[name] ?? '');
  if (candidate.startsWith('//')) candidate = `https:${candidate}`;

  try {
    const url = new URL(candidate);
    return url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

/** Alle bewaarde links van dit deck, per `stem`. Opnieuw gevalideerd bij het lezen. */
function readStemmingLinks(): Record<string, string> {
  const links: Record<string, string> = {};
  try {
    const prefix = stemmingPrefix();
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(prefix)) continue;
      const src = extractEmbedSrc(localStorage.getItem(key) ?? '');
      if (src) links[key.slice(prefix.length)] = src;
    }
  } catch {
    /* Geen opslag (geblokkeerd, privévenster): geen links, het deck valt terug op tekst. */
  }
  return links;
}

/* Eén gedeelde staat per pagina: de config op de titelslide en de stemslides
   lezen dezelfde ref. Een ander venster van hetzelfde deck (de presentator
   naast de projectie) volgt via het `storage`-event. */
const stemmingLinks = ref<Record<string, string>>({});
let stemmingLoaded = false;

/**
 * De bewaarde links van dit deck, reactief, met schrijven en wissen.
 *
 * `set` geeft `false` als `localStorage` weigert; de link geldt dan alleen tot
 * de pagina herladen wordt. `clear` wist alleen de sleutels met het voorvoegsel
 * van dít deck en geeft terug hoeveel.
 */
export function useStemmingLinks() {
  if (!stemmingLoaded && typeof window !== 'undefined') {
    stemmingLoaded = true;
    stemmingLinks.value = readStemmingLinks();
    window.addEventListener('storage', (event) => {
      if (event.key === null || event.key.startsWith(stemmingPrefix()))
        stemmingLinks.value = readStemmingLinks();
    });
  }

  function set(stem: string, src: string | null): boolean {
    const next = { ...stemmingLinks.value };
    if (src) next[stem] = src;
    else delete next[stem];
    stemmingLinks.value = next;
    try {
      const key = stemmingPrefix() + stem;
      if (src) localStorage.setItem(key, src);
      else localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }

  function clear(): number {
    stemmingLinks.value = {};
    let removed = 0;
    try {
      const prefix = stemmingPrefix();
      const keys: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith(prefix)) keys.push(key);
      }
      for (const key of keys) {
        localStorage.removeItem(key);
        removed++;
      }
    } catch {
      /* Niets te wissen als er geen opslag is. */
    }
    return removed;
  }

  return { links: readonly(stemmingLinks), set, clear };
}

/**
 * Of deze instantie van een slide de echte, huidige slide is: de projectie
 * (`slide`) of het hoofdbeeld van de presentator (`presenter`), op de pagina
 * waar het deck nu staat, en niet bij het printen.
 *
 * Slidev rendert meer dan de huidige slide: de volgende staat al verborgen in
 * de DOM (voorladen), de presentator toont haar als voorvertoning
 * (`previewNext`), en de overview rendert alles. Een stemslide laadt haar
 * iframe alleen waar dit `true` is, zodat geen van die kopieën een vraag kan
 * laden of activeren. `StemmingConfig` toont zijn tandwiel onder dezelfde
 * voorwaarde.
 */
export function useIsLiveSlide() {
  const { $page, $renderContext } = useSlideContext();
  const { currentSlideNo, isPrintMode } = useNav();
  return computed(
    () =>
      !isPrintMode.value &&
      ($renderContext.value === 'slide' || $renderContext.value === 'presenter') &&
      $page.value === currentSlideNo.value,
  );
}
