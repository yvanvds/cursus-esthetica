# Cursus Esthetica

Een Astro-site voor een cursus esthetica. Inhoud bestaat uit ~14 thema's
verdeeld over drie tot vier modules, met interactieve componenten ingebed
in MDX-hoofdstukken. Elk thema krijgt daarnaast een eigen Slidev-presentatie
voor klassikaal gebruik.

Live: https://yvanvds.github.io/cursus-esthetica

## Stack

- **Astro 6** met MDX en React-eilanden voor interactieve componenten
- **Slidev** voor per-thema presentaties
- **Pure CSS** met design tokens — geen framework
- **TypeScript strict mode**
- Deploy via GitHub Actions naar GitHub Pages

## Structuur

```text
/
├── src/
│   ├── content/
│   │   ├── modules/        # markdown — module-metadata
│   │   └── themes/         # mdx — één bestand per thema-hoofdstuk
│   ├── components/         # Astro/React componenten (per-thema submappen)
│   ├── layouts/            # base + per-thema custom layouts
│   ├── lib/                # helpers (reading-time, has-slides, …)
│   ├── pages/              # routes
│   ├── styles/
│   │   ├── tokens.css      # design tokens — single source of truth
│   │   └── themes/         # per-thema custom stylesheets
│   └── content.config.ts   # collection schema's
├── public/
│   ├── fonts/
│   └── images/             # per-thema submappen
├── slides/
│   ├── theme/              # gedeelde lokale Slidev-theme
│   ├── <theme-id>/slides.md
│   └── build-all.mjs       # bouwt alle decks naar dist/slides/<id>/
├── docs/
│   └── BRIEFING.md         # complete technische en design-spec
├── astro.config.mjs
└── package.json
```

### Inhoud

- **Modules** (`src/content/modules/*.md`) groeperen thema's. Schema in
  `src/content.config.ts`.
- **Thema's** (`src/content/themes/*.mdx`) zijn de hoofdstukken. Frontmatter
  bepaalt accent, custom layout, custom styles, figures en videos.
- **URL-slug** = bestandsnaam (`licht-en-schaduw.mdx` →
  `/licht-en-schaduw/`). Slidev-decks volgen dezelfde slug.

### Per-thema customisatie

Drie escalerende niveaus (zie `docs/BRIEFING.md` §5):

1. `accentColor` in frontmatter — overschrijft `--color-accent`.
2. `customStyles: "<file>.css"` — laadt `src/styles/themes/<file>.css`.
3. `customLayout: "<Name>"` — vervangt de standaardlayout volledig.

### Conventies

- **Inhoud is Nederlands.** URL's, button-labels en gebruikersgerichte
  teksten ook. Codenamen, variabelen en commentaar zijn Engels.
- **Geen hardcoded waarden** in componenten. Altijd `var(--color-*)`,
  `var(--font-*)`, `var(--space-*)` uit `tokens.css`.
- **TypeScript strict** in alle `.astro`/`.ts`-bestanden.

## Astro-commando's

Vanaf de root van het project, in een terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build site **én** alle Slidev-decks naar `./dist/` |
| `npm run build:site`      | Bouw alleen de Astro-site                        |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## Slidev-commando's

Elk thema heeft een optionele klassikale presentatie onder
`slides/<theme-id>/slides.md`. De `slides →`-knop op een ThemeCard
verschijnt automatisch zodra het bestand bestaat.

| Command                                          | Action                                            |
| :----------------------------------------------- | :------------------------------------------------ |
| `npx slidev slides/<theme-id>/slides.md`         | Dev-server voor één deck (http://localhost:3030)  |
| `npm run build:slides`                           | Bouw alle decks naar `dist/slides/<theme-id>/`    |
| `npm run check:vue`                              | Typecheck de layouts en componenten onder `slides/theme/` (vue-tsc, strict) |
| `npx slidev export slides/<theme-id>/slides.md`  | Export naar PDF (vereist `playwright-chromium`)   |

Een nieuw deck toevoegen:

1. Maak `slides/<theme-id>/slides.md` aan met headmatter `theme: ../theme`.
2. Schrijf interactief: `npx slidev slides/<theme-id>/slides.md`.
3. Commit. De `slides →`-knop verschijnt bij de volgende build.

> **Let op — `slides →` in lokale dev:** Astro's dev-server (`npm run dev`)
> serveert geen build-output, dus de `slides →`-knop op de ThemeCard geeft
> daar 404. Om de volledige site lokaal te testen (inclusief slides):
> `npm run build && npm run preview`. Voor het bewerken van een deck zelf
> gebruik je Slidev's eigen dev-server op port 3030.

Zie [`slides/README.md`](slides/README.md) voor verdere details.

## Deployment

`.github/workflows/build.yml` triggered op push naar `main`. Voert
`npm run build` uit (Astro dan Slidev), upload `dist/` naar GitHub Pages.

`base` is geconfigureerd op `/cursus-esthetica` in `astro.config.mjs`.
Slidev-decks krijgen `--base /cursus-esthetica/slides/<id>/` mee in
`slides/build-all.mjs`.

## Licentie

© 2026 yvan vander sanden. De repo heeft twee licenties, een voor de inhoud en
een voor de code. Materiaal van derden valt daar niet onder.

| Wat | Licentie |
| :-- | :-- |
| Eigen inhoud: cursustekst, slides, sprekersnotities, eigen schema's en downloads (`src/content/`, `slides/<theme-id>/*.md`, `public/downloads/`), ook eigen lesinhoud die in een component staat | [CC BY-SA 4.0](LICENSE-CONTENT) |
| Code: componenten, layouts, stylesheets, scripts en configuratie (`src/` buiten `src/content/`, `slides/theme/`, `slides/*.mjs`, `scripts/`, configuratiebestanden) | [MIT](LICENSE) |
| Beelden van derden, ook in de slides | Verschilt per beeld, **niet** CC BY-SA |
| Ingesloten video's | Rechten bij de makers, **niet** CC BY-SA |
| Fonts | SIL Open Font License 1.1, zie [`public/fonts/OFL.txt`](public/fonts/OFL.txt) |
| Slidev-documentatie in `.claude/skills/slidev/references/` | [MIT](https://github.com/slidevjs/slidev/blob/main/LICENSE), van de makers van Slidev |

Je mag de inhoud delen en bewerken, ook commercieel, als je de maker vermeldt,
aangeeft wat je gewijzigd hebt en je bewerking onder dezelfde licentie deelt.
Een naamsvermelding kan er zo uitzien:

> Gebaseerd op [Cursus Esthetica](https://yvanvds.github.io/cursus-esthetica)
> van yvan vander sanden, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.nl).
> Ingekort en aangepast.

### Beelden van derden

Een deel van de beelden is publiek domein of heeft een vrije licentie. Andere
zijn auteursrechtelijk beschermd en staan in de cursus op basis van het
citaatrecht. Dat recht hangt af van de context en gaat niet automatisch over
op wie de cursus hergebruikt. Ga dus zelf na of je een beeld mag gebruiken, of
vervang het.

Maker, licentie en bron van elk gebruikt beeld staan per hoofdstuk op
[Beeldbronnen](https://yvanvds.github.io/cursus-esthetica/beeldbronnen/). Die
pagina wordt bij de build gemaakt uit `public/images/<map>/sources.json`.

## Verder lezen

- [`docs/BRIEFING.md`](docs/BRIEFING.md) — complete technische en design-spec
- [`CLAUDE.md`](CLAUDE.md) — context voor Claude Code-sessies
- [`slides/README.md`](slides/README.md) — werken aan presentaties
