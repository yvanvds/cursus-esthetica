/**
 * De vorm van een hangende ketting, uitgerekend.
 *
 * Een ketting onder verticale lasten volgt het momentenverloop van een balk met
 * diezelfde lasten: y(x) = M(x) / H. De ketting rekt niet uit, dus wordt de
 * trekkracht H zo gekozen dat de lijn altijd even lang is. Hang er een gewicht
 * bij en de hele vorm verschuift, zoals in Gaudí's kettingmodel.
 *
 * Vereenvoudigd: een gewicht en het eigen gewicht van de ketting blijven op hun
 * horizontale plaats, ook als de ketting verschuift.
 *
 * Geen DOM, geen framework: gebruikt door `ketting-model.ts` (site en deck) en
 * door de tekeningen van het Slidev-thema.
 */
export interface Gewicht {
  /** Plaats langs de overspanning, 0 … 1. */
  x: number;
  /** Gewicht, in een willekeurige eenheid. */
  gewicht: number;
}

/** Aantal stukken waarin de overspanning verdeeld is. */
export const STUKKEN = 120;

/** Het stuk waarop een gewicht op plaats `x` hangt. */
export function stukVan(x: number): number {
  return Math.round(Math.min(1, Math.max(0, x)) * STUKKEN);
}

/**
 * De doorhang in elk van de `STUKKEN + 1` punten, als deel van de overspanning.
 *
 * @param gewichten wat er aan de ketting hangt
 * @param eigen     eigen gewicht van de ketting; 0 geeft een touw, met rechte
 *                  stukken tussen de gewichten
 * @param lengte    lengte t.o.v. de overspanning (1.5 = anderhalve keer)
 */
export function kettingvorm(gewichten: readonly Gewicht[], eigen: number, lengte: number): number[] {
  const n = STUKKEN;
  const last = new Array<number>(n + 1).fill(eigen / n);
  for (const g of gewichten) last[stukVan(g.x)] += g.gewicht;

  const oplegging = last.reduce((som, w, i) => som + w * (1 - i / n), 0);
  const moment = last.map((_, i) => {
    let m = (oplegging * i) / n;
    for (let j = 0; j < i; j++) m -= (last[j] * (i - j)) / n;
    return m;
  });
  if (Math.max(...moment) < 1e-9 || lengte <= 1) return moment.map(() => 0);

  const lengteBij = (k: number): number => {
    let som = 0;
    for (let i = 1; i <= n; i++) som += Math.hypot(1 / n, k * (moment[i] - moment[i - 1]));
    return som;
  };
  let laag = 0;
  let hoog = 1;
  while (lengteBij(hoog) < lengte) hoog *= 2;
  for (let i = 0; i < 40; i++) {
    const midden = (laag + hoog) / 2;
    if (lengteBij(midden) < lengte) laag = midden;
    else hoog = midden;
  }
  return moment.map(m => m * laag);
}
