import { useEffect, useRef, useState } from 'react';
import type { PointerEvent, ReactNode } from 'react';
import styles from './TekenEenFiets.module.css';

/* Alle bladen delen één assenstelsel, zodat de eigen tekening en de echte fiets
   even groot naast elkaar staan, op elk scherm. */
const B = 800;
const H = 520;
const SECONDEN = 90;

type Fase = 'start' | 'tekenen' | 'woorden' | 'vergelijken';
type Punt = 'frame' | 'trappers' | 'ketting';

interface Verbinding {
  id: Punt;
  /** Na het tekenen: kijk het na op je eigen blad. */
  nakijken: string;
  /** Zonder tekening: dezelfde vraag, met keuzes. */
  vraag: string;
  keuzes: { tekst: string; juist?: true }[];
  uitleg: string;
}

const VERBINDINGEN: Verbinding[] = [
  {
    id: 'frame',
    nakijken: 'Zit je frame vast aan het midden van het achterwiel?',
    vraag: 'Waar zit het frame vast aan het achterwiel?',
    keuzes: [
      { tekst: 'Aan de rand, bij de band' },
      { tekst: 'In het midden, aan de as', juist: true },
      { tekst: 'Alleen via de ketting' },
    ],
    uitleg: 'Er komen buizen naar de as uit twee richtingen: van onder het zadel en van bij de trappers.',
  },
  {
    id: 'trappers',
    nakijken: 'Hangen je trappers aan het frame, tussen de wielen?',
    vraag: 'Waar zitten de trappers aan vast?',
    keuzes: [
      { tekst: 'Aan het midden van het voorwiel' },
      { tekst: 'Aan het midden van het achterwiel' },
      { tekst: 'Aan het laagste punt van het frame', juist: true },
    ],
    uitleg: 'Ze zitten op het laagste punt, waar de buis van het zadel en die van het stuur samenkomen.',
  },
  {
    id: 'ketting',
    nakijken: 'Loopt je ketting van de trappers naar het achterwiel, en nergens anders heen?',
    vraag: 'Waar loopt de ketting naartoe?',
    keuzes: [
      { tekst: 'Van de trappers naar het achterwiel', juist: true },
      { tekst: 'Van de trappers naar het voorwiel' },
      { tekst: 'Rond allebei de wielen' },
    ],
    uitleg: 'Liep ze ook rond het voorwiel, dan kon je niet meer sturen.',
  },
];

const klok = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function TekenEenFiets() {
  const [fase, setFase] = useState<Fase>('start');
  const [lijnen, setLijnen] = useState<string[]>([]);
  const [huidig, setHuidig] = useState('');
  const [vorige, setVorige] = useState<string[]>([]);
  const [rest, setRest] = useState(SECONDEN);
  const [inWoorden, setInWoorden] = useState(false);
  const [keuzes, setKeuzes] = useState<Partial<Record<Punt, string>>>({});
  const [oordeel, setOordeel] = useState<Partial<Record<Punt, boolean>>>({});
  const [actief, setActief] = useState<Punt | null>(null);

  const titel = useRef<HTMLParagraphElement>(null);
  const fiets = useRef<HTMLDivElement>(null);
  const pen = useRef({ id: -1, d: '', gezien: false });

  /* Elke fase vervangt de knop waar de focus op stond: zet ze op de titel. */
  function naar(volgende: Fase) {
    setFase(volgende);
    requestAnimationFrame(() => {
      titel.current?.focus({ preventScroll: true });
      titel.current?.scrollIntoView({ block: 'nearest' });
    });
  }

  function rondLijnAf() {
    const { d } = pen.current;
    pen.current.id = -1;
    pen.current.d = '';
    setHuidig('');
    if (d) setLijnen((l) => [...l, d]);
  }

  function klaar() {
    rondLijnAf();
    naar('vergelijken');
  }

  function begin() {
    if (lijnen.length) setVorige(lijnen);
    setLijnen([]);
    setOordeel({});
    setActief(null);
    setInWoorden(false);
    setRest(SECONDEN);
    naar('tekenen');
  }

  function beginInWoorden() {
    setKeuzes({});
    setActief(null);
    setInWoorden(true);
    naar('woorden');
  }

  useEffect(() => {
    if (fase !== 'tekenen') return undefined;
    const einde = performance.now() + SECONDEN * 1000;
    const timer = setInterval(() => {
      const over = Math.max(0, Math.ceil((einde - performance.now()) / 1000));
      setRest(over);
      if (over === 0) {
        clearInterval(timer);
        klaar();
      }
    }, 200);
    return () => clearInterval(timer);
    // `klaar` leest alleen refs en setters: de klok hangt enkel aan de fase.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase]);

  /* ── Tekenen ─────────────────────────────────────────────────────── */

  function plek(e: PointerEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * B;
    const y = ((e.clientY - r.top) / r.height) * H;
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  }

  function neer(e: PointerEvent<SVGSVGElement>) {
    if (e.pointerType === 'pen') pen.current.gezien = true;
    /* Wie met een pen tekent, legt ook zijn hand op het scherm. */
    if (e.pointerType === 'touch' && pen.current.gezien) return;
    if (e.button !== 0 || pen.current.id !== -1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pen.current.id = e.pointerId;
    pen.current.d = `M${plek(e)}l0 0`;
    setHuidig(pen.current.d);
  }

  function beweeg(e: PointerEvent<SVGSVGElement>) {
    if (e.pointerId !== pen.current.id) return;
    pen.current.d += `L${plek(e)}`;
    setHuidig(pen.current.d);
  }

  function op(e: PointerEvent<SVGSVGElement>) {
    if (e.pointerId === pen.current.id) rondLijnAf();
  }

  /* ── Vergelijken ─────────────────────────────────────────────────── */

  /* Op een telefoon staat de fiets boven de vragen, vaak buiten beeld. */
  function toon(id: Punt) {
    const aan = actief !== id;
    setActief(aan ? id : null);
    if (aan) fiets.current?.scrollIntoView({ block: 'nearest' });
  }

  function verstuur(e: { preventDefault(): void }) {
    e.preventDefault();
    const uitslag: Partial<Record<Punt, boolean>> = {};
    for (const v of VERBINDINGEN) {
      uitslag[v.id] = v.keuzes.some((k) => k.juist && k.tekst === keuzes[v.id]);
    }
    setOordeel(uitslag);
    naar('vergelijken');
  }

  const beantwoord = VERBINDINGEN.filter((v) => oordeel[v.id] !== undefined).length;
  const juist = VERBINDINGEN.filter((v) => oordeel[v.id]).length;

  const titels: Record<Fase, string> = {
    start: 'Teken een fiets',
    tekenen: 'Teken een fiets, uit je hoofd',
    woorden: 'Beschrijf een fiets, uit je hoofd',
    vergelijken: inWoorden ? 'Zo zit het' : 'Leg ze naast elkaar',
  };

  return (
    <section id="teken-een-fiets" className={styles.root} aria-label="Oefening: teken een fiets">
      <p ref={titel} tabIndex={-1} className={styles.titel}>{titels[fase]}</p>

      {fase === 'start' && (
        <>
          <div className={`${styles.blad} ${styles.leeg}`}>
            <p className={styles.spiegel} aria-hidden="true">Uit je hoofd, en niet door het raam kijken.</p>
            <button type="button" className={styles.knop} onClick={begin}>Begin te tekenen</button>
          </div>
          <p className={styles.klein}>
            Je krijgt anderhalve minuut. Met je vinger, een muis of een pen, of op papier terwijl de klok hier loopt.
            Je tekening blijft op deze pagina en is weg als je ze sluit.
          </p>
          <button type="button" className={styles.link} onClick={beginInWoorden}>
            Ik teken niet: stel me de vragen in woorden
          </button>
        </>
      )}

      {fase === 'tekenen' && (
        <>
          <svg
            className={`${styles.blad} ${styles.vlak}`}
            viewBox={`0 0 ${B} ${H}`}
            role="img"
            aria-label="Tekenvlak"
            onPointerDown={neer}
            onPointerMove={beweeg}
            onPointerUp={op}
            onPointerCancel={op}
          >
            <Lijnen lijnen={huidig ? [...lijnen, huidig] : lijnen} />
          </svg>
          <div className={styles.rook} style={{ transform: `scaleX(${rest / SECONDEN})` }} />
          <div className={styles.balk}>
            <span role="timer" className={styles.tijd}>{klok(rest)}</span>
            <button type="button" className={styles.knopStil} disabled={!lijnen.length} onClick={() => setLijnen((l) => l.slice(0, -1))}>
              Laatste lijn weg
            </button>
            <button type="button" className={styles.knop} onClick={klaar}>Klaar</button>
          </div>
          <p className={styles.verborgen} aria-live="polite">
            {rest <= 10 ? 'Nog tien seconden' : rest <= 30 ? 'Nog dertig seconden' : ''}
          </p>
        </>
      )}

      {fase === 'woorden' && (
        <form className={styles.vragen} onSubmit={verstuur}>
          {VERBINDINGEN.map((v) => (
            <fieldset key={v.id}>
              <legend>{v.vraag}</legend>
              {v.keuzes.map((k) => (
                <label key={k.tekst}>
                  <input
                    type="radio"
                    name={`fiets-${v.id}`}
                    required
                    checked={keuzes[v.id] === k.tekst}
                    onChange={() => setKeuzes((s) => ({ ...s, [v.id]: k.tekst }))}
                  />
                  {k.tekst}
                </label>
              ))}
            </fieldset>
          ))}
          <button type="submit" className={styles.knop}>Toon een echte fiets</button>
        </form>
      )}

      {fase === 'vergelijken' && (
        <>
          <div className={inWoorden ? styles.enkel : styles.paar}>
            {!inWoorden && (
              <Blad onderschrift={lijnen.length ? 'de jouwe' : 'de jouwe, op papier'}>
                <svg className={styles.blad} viewBox={`0 0 ${B} ${H}`} role="img" aria-label="Jouw tekening">
                  <Lijnen lijnen={lijnen} />
                </svg>
              </Blad>
            )}
            <Blad onderschrift="een echte">
              <div ref={fiets} className={styles.anker}><EchteFiets actief={actief} /></div>
            </Blad>
            {!inWoorden && vorige.length > 0 && (
              <Blad onderschrift="de jouwe, daarstraks">
                <svg className={styles.blad} viewBox={`0 0 ${B} ${H}`} role="img" aria-label="Jouw vorige tekening">
                  <Lijnen lijnen={vorige} />
                </svg>
              </Blad>
            )}
          </div>

          <ol className={styles.punten}>
            {VERBINDINGEN.map((v) => (
              <li key={v.id} className={actief === v.id ? styles.puntActief : undefined}>
                <p className={styles.punt}>{inWoorden ? v.vraag : v.nakijken}</p>
                {inWoorden ? (
                  <p className={oordeel[v.id] ? styles.antwoord : styles.antwoordFout}>
                    {oordeel[v.id] ? 'Juist: ' : 'Niet juist: '}{keuzes[v.id]?.toLowerCase()}
                  </p>
                ) : (
                  <span className={styles.janee} role="group" aria-label={v.nakijken}>
                    {([true, false] as const).map((ja) => (
                      <button
                        key={String(ja)}
                        type="button"
                        className={styles.keuze}
                        aria-pressed={oordeel[v.id] === ja}
                        onClick={() => {
                          setOordeel((s) => ({ ...s, [v.id]: ja }));
                          setActief(v.id);
                        }}
                      >
                        {ja ? 'Ja' : 'Nee'}
                      </button>
                    ))}
                  </span>
                )}
                {oordeel[v.id] !== undefined && (
                  <p className={styles.uitleg}>
                    {v.uitleg}{' '}
                    <button type="button" className={styles.link} aria-pressed={actief === v.id} onClick={() => toon(v.id)}>
                      Toon op de fiets
                    </button>
                  </p>
                )}
              </li>
            ))}
          </ol>

          <p className={styles.slot} role="status">
            {beantwoord === VERBINDINGEN.length &&
              (juist === VERBINDINGEN.length
                ? 'Alle drie juist. Wanneer heb je dat voor het laatst echt bekeken?'
                : 'Je hebt er al duizenden gezien. Tot daarnet wist je niet dat je dit niet wist.')}
          </p>
          <button type="button" className={styles.knop} onClick={begin}>
            {inWoorden ? 'Toch eens tekenen' : 'Teken opnieuw'}
          </button>
        </>
      )}
    </section>
  );
}

function Lijnen({ lijnen }: { lijnen: string[] }) {
  return (
    <g className={styles.potlood}>
      {lijnen.map((d, i) => <path key={i} d={d} />)}
    </g>
  );
}

function Blad({ onderschrift, children }: { onderschrift: string; children: ReactNode }) {
  return (
    <figure className={styles.figuur}>
      {children}
      <figcaption>{onderschrift}</figcaption>
    </figure>
  );
}

/* De echte fiets, op schaal: 125 eenheden is een wiel van 34 cm straal. De
   wielbasis is 105 cm, de zadel- en de stuurbuis staan onder 73 graden. */
const ACHTER = { x: 210, y: 350 };
const VOOR = { x: 596, y: 350 };
const SPAKEN = Array.from({ length: 9 }, (_, i) => {
  const a = (i * Math.PI) / 9;
  return { dx: Math.cos(a) * 121, dy: Math.sin(a) * 121 };
});
const NUMMERS: { id: Punt; x: number; y: number }[] = [
  { id: 'frame', x: 226, y: 268 },
  { id: 'trappers', x: 432, y: 440 },
  { id: 'ketting', x: 282, y: 418 },
];

function EchteFiets({ actief }: { actief: Punt | null }) {
  const deel = (id: Punt) => `${styles.deel} ${actief === id ? styles.deelActief : ''}`;
  return (
    <svg
      className={`${styles.blad} ${actief ? styles.gedimd : ''}`}
      viewBox={`0 0 ${B} ${H}`}
      role="img"
      aria-label="Een fiets van opzij. Het frame zit met twee buizen vast aan de as van het achterwiel, de trappers hangen onderaan het frame tussen de wielen, en de ketting loopt van de trappers naar het achterwiel."
    >
      <g className={styles.rest}>
        {[ACHTER, VOOR].map((w) => (
          <g key={w.x}>
            <circle cx={w.x} cy={w.y} r={125} className={styles.band} />
            <circle cx={w.x} cy={w.y} r={8} />
            {SPAKEN.map((s) => (
              <line key={s.dx} className={styles.spaak} x1={w.x - s.dx} y1={w.y - s.dy} x2={w.x + s.dx} y2={w.y + s.dy} />
            ))}
          </g>
        ))}
        {/* zadelbuis, bovenbuis, onderbuis, balhoofd, voorvork */}
        <path d="M366 376L294 140M311 196L527 181M366 376L537 212M519 152L540 221Q556 290 596 350" />
        <path className={styles.dik} d="M254 134Q290 122 334 134" />
        <path d="M519 152L546 146Q566 136 548 126L494 122" />
      </g>
      <g className={deel('frame')}><path d="M210 350L311 196M210 350L366 376" /></g>
      <g className={deel('ketting')}>
        <path d="M210.7 335L367.5 342A34 34 0 1 1 356.4 408.6L205.8 364.4A15 15 0 0 1 210.7 335Z" />
      </g>
      <g className={deel('trappers')}>
        <path d="M312 345L420 407M294 345H330M402 407H438" />
        <circle cx={366} cy={376} r={9} />
      </g>
      {NUMMERS.map((n, i) => (
        <g key={n.id} className={`${styles.nummer} ${actief === n.id ? styles.nummerActief : ''}`}>
          <circle cx={n.x} cy={n.y} r={19} />
          <text x={n.x} y={n.y}>{i + 1}</text>
        </g>
      ))}
    </svg>
  );
}
