/**
 * Het kettingmodel van Gaudí, om zelf te bedienen (#192).
 *
 * Klik op de ketting: daar hangt een zakje loodhagel. Sleep het, of klik erop
 * voor meer gewicht. "Klap om" maakt van de hangende ketting een boog.
 *
 *   const stop = monteerKetting(element)   // later: stop()
 *
 * `kettingMarkup()` geeft de beginstand als HTML, zodat de site ze op de server
 * kan tonen; `monteerKetting` hangt daar de bediening aan.
 */
import { kettingvorm, stukVan, STUKKEN } from './kettingvorm';
import { deel, minderBeweging, scheidVanDeck } from './basis';
import type { ModelOpties } from './basis';

interface Zakje {
  x: number;
  gewicht: number;
  el: SVGGElement;
}

const BREEDTE = 500;
const LINKS = 90;
const BOVEN = 20;
const HOOGTE = 330;
const LENGTE = 1.5;
const EIGEN = 2;
const MAX = 10;
const GEWICHTEN = [1, 2.5, 4];
const RAND = 0.05;
/** Waar "Zakje erbij" hangt: van het midden naar buiten. */
const PLAATSEN = [0.5, 0.25, 0.75, 0.38, 0.62, 0.15, 0.85, 0.45, 0.55, 0.32];
const NS = 'http://www.w3.org/2000/svg';

const UITLEG = 'Klik op de ketting om er een zakje aan te hangen. Sleep een zakje, of klik erop voor meer gewicht.';

function padVan(y: readonly number[]): string {
  return y
    .map((v, i) => `${i ? 'L' : 'M'}${(LINKS + (i / STUKKEN) * BREEDTE).toFixed(1)} ${(BOVEN + v * BREEDTE).toFixed(1)}`)
    .join('');
}

export function kettingMarkup(): string {
  const pad = padVan(kettingvorm([], EIGEN, LENGTE));
  return `
<svg class="mdl-tekening" viewBox="0 0 680 ${HOOGTE}" role="group" aria-label="Een ketting tussen twee haken">
  <g class="mdl-om">
    <path class="mdl-haak" d="M81 8h18l-9 12zM581 8h18l-9 12z"/>
    <path class="mdl-lijn" d="${pad}"/>
    <path class="mdl-raak" d="${pad}"/>
    <g class="mdl-zakjes"></g>
  </g>
</svg>
<p class="mdl-status" aria-live="polite">${UITLEG}</p>
<div class="mdl-knoppen">
  <button type="button" data-doe="erbij">Zakje erbij</button>
  <button type="button" data-doe="om">Klap om</button>
  <button type="button" data-doe="leeg">Begin opnieuw</button>
</div>`;
}

export function monteerKetting(root: HTMLElement, opties: ModelOpties = {}): () => void {
  if (!root.firstElementChild) root.innerHTML = kettingMarkup();
  const einde = new AbortController();
  const { signal } = einde;

  const svg = deel<SVGSVGElement>(root, 'svg');
  const lijn = deel<SVGPathElement>(root, '.mdl-lijn');
  const raak = deel<SVGPathElement>(root, '.mdl-raak');
  const laag = deel<SVGGElement>(root, '.mdl-zakjes');
  const status = deel<HTMLElement>(root, '.mdl-status');
  const knopOm = deel<HTMLButtonElement>(root, '[data-doe="om"]');

  let zakjes: Zakje[] = [];
  let om = false;
  let y = kettingvorm([], EIGEN, LENGTE);
  let frame = 0;

  const klem = (x: number) => Math.min(1 - RAND, Math.max(RAND, x));

  function teken(): void {
    const pad = padVan(y);
    lijn.setAttribute('d', pad);
    raak.setAttribute('d', pad);
    for (const z of zakjes)
      z.el.setAttribute('transform', `translate(${LINKS + z.x * BREEDTE} ${BOVEN + y[stukVan(z.x)] * BREEDTE})`);
  }

  /** Naar de nieuwe vorm schommelen: een gedempte trilling rond het doel. */
  function schik(meteen = false): void {
    cancelAnimationFrame(frame);
    const doel = kettingvorm(zakjes, EIGEN, LENGTE);
    if (meteen || minderBeweging()) {
      y = doel;
      teken();
      return;
    }
    const van = y;
    const begin = performance.now();
    const stap = (nu: number): void => {
      const t = Math.max(0, nu - begin) / 1000;
      const rest = t > 1.6 ? 0 : Math.exp(-4 * t) * Math.cos(9 * t);
      y = doel.map((d, i) => d + (van[i] - d) * rest);
      teken();
      if (rest !== 0) frame = requestAnimationFrame(stap);
    };
    stap(begin);
  }

  function meld(): void {
    if (om) status.textContent = 'Omgeklapt: overal alleen drukkracht. Dit kan je in steen bouwen.';
    else if (zakjes.length)
      status.textContent = 'Overal alleen trekkracht. Verander één zakje, en de hele ketting schikt zich opnieuw.';
    else status.textContent = UITLEG;
  }

  function plaatsVan(e: MouseEvent): number {
    const matrix = svg.getScreenCTM();
    if (!matrix) return 0.5;
    const punt = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
    return klem((punt.x - LINKS) / BREEDTE);
  }

  function vormZakje(z: Zakje): void {
    const s = 9 + 6 * Math.sqrt(z.gewicht);
    z.el.innerHTML = `<circle class="mdl-greep" cy="${12 + s}" r="${s + 10}"/><path class="mdl-touw" d="M0 0V13"/>`
      + `<path class="mdl-zak" d="M0 12C${s * 0.45} ${12 + s * 0.5} ${s * 0.95} ${12 + s} ${s * 0.7} ${12 + s * 1.8}`
      + `Q0 ${12 + s * 2.2} ${-s * 0.7} ${12 + s * 1.8}C${-s * 0.95} ${12 + s} ${-s * 0.45} ${12 + s * 0.5} 0 12Z"/>`
      + '<circle class="mdl-knoop" r="4"/>';
    z.el.setAttribute('aria-label',
      `Zakje, gewicht ${GEWICHTEN.indexOf(z.gewicht) + 1} van ${GEWICHTEN.length}. Pijltjes verschuiven, Enter maakt zwaarder, Delete haalt weg.`);
  }

  function verzwaar(z: Zakje): void {
    z.gewicht = GEWICHTEN[(GEWICHTEN.indexOf(z.gewicht) + 1) % GEWICHTEN.length];
    vormZakje(z);
    schik();
    meld();
  }

  function hang(x: number): void {
    if (zakjes.length >= MAX) {
      status.textContent = `Meer dan ${MAX} zakjes draagt deze ketting niet.`;
      return;
    }
    const z: Zakje = { x: klem(x), gewicht: GEWICHTEN[0], el: document.createElementNS(NS, 'g') };
    z.el.setAttribute('class', 'mdl-zakje');
    z.el.setAttribute('tabindex', '0');
    z.el.setAttribute('role', 'button');

    let beginX: number | null = null;
    let versleept = false;
    z.el.addEventListener('pointerdown', (e) => {
      beginX = e.clientX;
      versleept = false;
      z.el.setPointerCapture(e.pointerId);
    }, { signal });
    z.el.addEventListener('pointermove', (e) => {
      if (beginX === null || (!versleept && Math.abs(e.clientX - beginX) < 5)) return;
      versleept = true;
      z.x = plaatsVan(e);
      schik(true);
    }, { signal });
    z.el.addEventListener('pointerup', () => {
      if (beginX !== null && !versleept) verzwaar(z);
      beginX = null;
    }, { signal });
    z.el.addEventListener('pointercancel', () => { beginX = null; }, { signal });
    z.el.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        z.x = klem(z.x + (e.key === 'ArrowLeft' ? -0.03 : 0.03));
        schik();
      } else if (e.key === 'Enter' || e.key === ' ') {
        verzwaar(z);
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        zakjes = zakjes.filter(q => q !== z);
        z.el.remove();
        schik();
        meld();
        deel<HTMLButtonElement>(root, '[data-doe="erbij"]').focus();
      } else return;
      e.preventDefault();
    }, { signal });

    vormZakje(z);
    zakjes.push(z);
    laag.append(z.el);
    schik();
    meld();
  }

  function klap(naar: boolean): void {
    om = naar;
    svg.classList.toggle('mdl-omgeklapt', om);
    knopOm.textContent = om ? 'Hang terug' : 'Klap om';
    meld();
  }

  raak.addEventListener('click', e => hang(plaatsVan(e)), { signal });
  deel(root, '[data-doe="erbij"]').addEventListener('click', () => {
    hang(PLAATSEN.find(p => !zakjes.some(z => Math.abs(z.x - p) < 0.04)) ?? 0.5);
  }, { signal });
  knopOm.addEventListener('click', () => klap(!om), { signal });
  deel(root, '[data-doe="leeg"]').addEventListener('click', () => {
    for (const z of zakjes) z.el.remove();
    zakjes = [];
    klap(false);
    schik();
  }, { signal });
  if (opties.inDeck) scheidVanDeck(root, signal);

  return () => {
    einde.abort();
    cancelAnimationFrame(frame);
    root.innerHTML = '';
  };
}
