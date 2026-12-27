/**
 * De parametrische toren (#193): vier getallen, en de hele vorm rekent zich
 * opnieuw uit. De gebruiker tekent geen lijn maar bepaalt de regels.
 *
 *   const stop = monteerToren(element)   // later: stop()
 *
 * Een schema, geen model van een bestaand gebouw. Zie `basis.ts` voor de opzet
 * die site en deck delen.
 */
import { deel, minderBeweging, scheidVanDeck } from './basis';
import type { ModelOpties } from './basis';

/** Verdiepingen, draaiing in graden, taille in procent, hoeken. */
type Waarden = [verdiepingen: number, draaiing: number, taille: number, hoeken: number];

interface Regelaar {
  naam: string;
  min: number;
  max: number;
  eenheid: string;
  /** Grenzen voor "Laat de computer kiezen": geen saaie doos als uitkomst. */
  gok: [number, number];
}

const REGELAARS: readonly Regelaar[] = [
  { naam: 'Verdiepingen', min: 6, max: 60, eenheid: '', gok: [14, 56] },
  { naam: 'Draaiing', min: 0, max: 270, eenheid: '°', gok: [30, 270] },
  { naam: 'Taille', min: 0, max: 75, eenheid: '%', gok: [10, 75] },
  { naam: 'Hoeken', min: 3, max: 12, eenheid: '', gok: [3, 9] },
];
const DOOS: Waarden = [30, 0, 0, 4];

const MIDDEN = 200;
const VOET = 362;
const HOOGTE = 326;
const STRAAL = 96;
/** Hoe plat de verdiepingen liggen: de blik komt schuin van boven. */
const KANTEL = 0.26;
/** Zo staat de doos met een hoek naar de kijker, en niet plat van voren. */
const STAND = 22;

function verdiepingen([n0, draaiing, taille, h0]: Waarden): string {
  const n = Math.round(n0);
  const h = Math.round(h0);
  let uit = '';
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const straal = STRAAL * (1 - (taille / 100) * Math.sin(Math.PI * u));
    const begin = ((draaiing * u + STAND) * Math.PI) / 180;
    let pad = '';
    for (let j = 0; j < h; j++) {
      const hoek = begin + (j * 2 * Math.PI) / h;
      const x = MIDDEN + straal * Math.cos(hoek);
      const y = VOET - u * HOOGTE + straal * KANTEL * Math.sin(hoek);
      pad += `${j ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    uit += `<path d="${pad}Z"/>`;
  }
  return uit;
}

const toon = (w: number, i: number): string => `${Math.round(w)}${REGELAARS[i].eenheid}`;

function telling(w: Waarden): string {
  return `Vier getallen, ${w[0] * w[3]} hoekpunten. Je tekende er geen enkel zelf.`;
}

export function torenMarkup(): string {
  const regelaars = REGELAARS.map((r, i) => `
  <label class="mdl-regelaar">
    <span>${r.naam}</span>
    <input type="range" min="${r.min}" max="${r.max}" step="1" value="${DOOS[i]}" autocomplete="off">
    <output>${toon(DOOS[i], i)}</output>
  </label>`).join('');
  return `
<svg class="mdl-tekening mdl-toren" viewBox="0 0 400 396" role="img" aria-label="Een toren, verdieping per verdieping uitgerekend">
  <g class="mdl-verdiepingen">${verdiepingen(DOOS)}</g>
</svg>
<div class="mdl-bediening">${regelaars}
  <p class="mdl-status" aria-live="polite">${telling(DOOS)}</p>
  <div class="mdl-knoppen">
    <button type="button" data-doe="gok">Laat de computer kiezen</button>
    <button type="button" data-doe="doos">Terug naar de doos</button>
  </div>
</div>`;
}

export function monteerToren(root: HTMLElement, opties: ModelOpties = {}): () => void {
  if (!root.firstElementChild) root.innerHTML = torenMarkup();
  const einde = new AbortController();
  const { signal } = einde;

  const laag = deel<SVGGElement>(root, '.mdl-verdiepingen');
  const status = deel<HTMLElement>(root, '.mdl-status');
  const invoer = [...root.querySelectorAll<HTMLInputElement>('input')];
  const uitvoer = [...root.querySelectorAll<HTMLOutputElement>('output')];

  /* Uit de invoer zelf: een browser kan de stand van vóór het herladen terugzetten. */
  const lees = () => invoer.map(el => Number(el.value)) as Waarden;
  let nu = lees();
  let frame = 0;

  function teken(w: Waarden): void {
    nu = w;
    laag.innerHTML = verdiepingen(w);
  }
  function schrijf(w: Waarden): void {
    w.forEach((v, i) => { uitvoer[i].textContent = toon(v, i); });
  }

  /** Van de huidige toren naar een andere, met de regelaars mee. */
  function gaNaar(doel: Waarden): void {
    cancelAnimationFrame(frame);
    doel.forEach((v, i) => { invoer[i].value = String(v); });
    schrijf(doel);
    if (minderBeweging()) {
      teken(doel);
      return;
    }
    const van = nu;
    const begin = performance.now();
    const stap = (tijd: number): void => {
      const t = Math.min(1, Math.max(0, tijd - begin) / 900);
      const e = 1 - (1 - t) ** 3;
      teken(van.map((v, i) => v + (doel[i] - v) * e) as Waarden);
      if (t < 1) frame = requestAnimationFrame(stap);
    };
    stap(begin);
  }

  for (const el of invoer)
    el.addEventListener('input', () => {
      cancelAnimationFrame(frame);
      const w = lees();
      teken(w);
      schrijf(w);
      status.textContent = telling(w);
    }, { signal });

  deel(root, '[data-doe="gok"]').addEventListener('click', () => {
    gaNaar(REGELAARS.map(({ gok: [a, b] }) => Math.round(a + Math.random() * (b - a))) as Waarden);
    status.textContent = 'De computer koos vier getallen. Wie is nu de architect?';
  }, { signal });
  deel(root, '[data-doe="doos"]').addEventListener('click', () => {
    gaNaar([...DOOS]);
    status.textContent = telling(DOOS);
  }, { signal });
  if (opties.inDeck) scheidVanDeck(root, signal);

  teken(nu);
  schrijf(nu);
  status.textContent = telling(nu);

  return () => {
    einde.abort();
    cancelAnimationFrame(frame);
    root.innerHTML = '';
  };
}
