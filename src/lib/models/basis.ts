/**
 * Gedeeld gereedschap voor de interactieve modellen die op de site én in een
 * slidedeck draaien. Een model is een gewone functie op een element: React
 * (site) en Vue (deck) zijn er dunne lagen omheen, zodat er maar één
 * implementatie is. De vorm staat in `modellen.css` en leest alleen tokens.
 */
export interface ModelOpties {
  /**
   * In een deck: geef de focus vrij na elke muisbediening, zodat → en de
   * clicker weer het deck sturen, en hou vegen op een aanraakscherm bij het
   * model. Op de site niet nodig.
   */
  inDeck?: boolean;
}

/** Of de lezer minder beweging vraagt; telkens opnieuw gelezen. */
export function minderBeweging(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Een verplicht element uit de markup van het model zelf. */
export function deel<T extends Element>(root: Element, selector: string): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Model: "${selector}" ontbreekt in de markup`);
  return el;
}

/**
 * Zorgt dat het model de bediening van het deck niet in de weg zit en
 * omgekeerd. Pijltjes op een bediend onderdeel sturen het model, niet het deck.
 */
export function scheidVanDeck(root: HTMLElement, signal: AbortSignal): void {
  root.addEventListener('keydown', (e) => {
    if (e.key.startsWith('Arrow') || e.key === ' ' || e.key === 'Enter' || e.key === 'Home' || e.key === 'End')
      e.stopPropagation();
  }, { signal });
  for (const type of ['pointerdown', 'touchstart'] as const)
    root.addEventListener(type, e => e.stopPropagation(), { signal, passive: true });
  /* `click` komt ook van Enter en spatie; alleen een muis of vinger heeft detail > 0. */
  const laatLos = () => {
    const actief = document.activeElement;
    if (actief instanceof HTMLElement || actief instanceof SVGElement)
      if (root.contains(actief)) actief.blur();
  };
  root.addEventListener('click', (e) => { if (e.detail > 0) laatLos(); }, { signal });
  root.addEventListener('pointerup', () => { setTimeout(laatLos, 0); }, { signal });
}
