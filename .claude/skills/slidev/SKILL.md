---
name: slidev
description: Bouw of werk een Slidev-deck bij voor deze cursus esthetica — de klassikale presentatie bij een hoofdstuk, onder slides/<theme-id>/slides.md. Gebruik dit bij elk issue met label `slides`, en bij vragen als "maak een deck voor hoofdstuk X", "de presentatie mist de video's", "bouw een layout voor deze slide", of "dit deck volgt het hoofdstuk niet". Legt vast waarvoor een deck dient (de lesdraad van de docent), hoe het de bewegingen van het hoofdstuk volgt, dat alle beelden en video's uit de cursustekst mee moeten, dat elk hoofdstuk een eigen visueel thema krijgt, en welke projecttechniek (layouts-base, CourseVideo, siteAssetsPlugin, padgedrag) niet in de upstream-documentatie staat.
---

# Slidedecks voor deze cursus

Elk hoofdstuk heeft een klassikale presentatie onder `slides/<theme-id>/slides.md`,
gepubliceerd op `/cursus-esthetica/slides/<theme-id>/`. Dit document beschrijft
wat zo'n deck moet zijn. De techniek eromheen — mappen, paden, build — staat in
`slides/README.md`; hieronder alleen wat je bij het schrijven nodig hebt.

## 1 — Waarvoor een deck dient

**Het deck is de lesdraad van de docent.** Het staat er om ervoor te zorgen dat er
tijdens de les geen deel van het verhaal wordt overgeslagen, en dat niets te snel
wordt afgeraffeld omdat de docent het al kent.

Het is **geen samenvatting van het hoofdstuk voor de leerling**. Dat hoofdstuk
staat al op de site, in betere zinnen dan op een slide passen. Een deck dat de
cursustekst overschrijft is dubbel werk dat bij elke tekstwijziging uit elkaar
loopt.

Twee gevolgen voor de vorm:

- **De sprekersnotities zijn het script, niet de decoratie.** Wat er verteld
  wordt hoort in de `<!-- -->`-notitie onder de slide: de anekdote, het jaartal,
  de vraag aan de klas, de valkuil. Bekijk `slides/inleiding/slides.md` — de
  notities dragen daar het grootste deel van de les.
- **De slide toont wat de klas moet zien.** Beeld, een fragment, vier woorden,
  een vergelijking. Geen alinea's. Kan de slide zonder de docent gelezen worden,
  dan staat er te veel op.

Schrijf de notitie in de tweede persoon tegen de docent ("houd ze stil", "niet
voorzeggen — eerst de klas laten praten"), niet als een verslag van wat de slide
toont.

## 2 — Het deck volgt de bewegingen van het hoofdstuk

Elke `##` in de MDX wordt een sectieslide `# N — <beweging>`. Dat is geen
formaliteit: het is wat maakt dat je tijdens de les weet waar je bent, en het is
de reden dat het hoofdstuk en het deck niet uit elkaar lopen.

De bestaande decks doen dit al: inleiding 5 van 5 bewegingen, meerstemmigheid
7 van 7, belgisch-experiment 6 van 7.

**Bewust afwijken mag, per ongeluk niet.** Meerstemmigheid opent met een extra
`0 — Een gouden plaat` die in het hoofdstuk niet als kop staat — dat is winst,
een concreet anker vóór de theorie. Belgisch-experiment laat de openingsbeweging
`Vijf namen` wegvallen — dat is verlies, want de rest van de les slaat erop
terug. Als je afwijkt, zeg dan in de PR waarom.

**Omvang volgt het hoofdstuk, niet de klok.** Er is geen richtgetal voor het
aantal slides en geen poging om een deck op één lesuur te snijden. Een deck dekt
het hele hoofdstuk; hoe ver je in een lesuur komt, beslis je in de klas. De
bewegingen zijn de natuurlijke pauzepunten.

**De slotslide volgt uit de collectie, niet uit je geheugen.** `layout: end` met
"Volgende keer" noemt het volgende hoofdstuk in de cursusvolgorde: sorteer op de
`order` van de module (`src/content/modules/<module>.md`) en dan op de `order` van
het thema (`src/content/themes/*.mdx`), en neem het volgende — dat kan de eerste
van de volgende module zijn. Is er geen volgende, dan belooft het deck er ook geen.

Dit is drie keer op drie fout gegaan, één keer naar een hoofdstuk dat niet
bestaat. `npm run check:slides` controleert het sinds #40 mee, dus je hoeft het
niet met de hand na te lopen — maar schrijf het wel op uit de collectie en niet
uit je hoofd.

## 3 — Alles wat het hoofdstuk toont, toont het deck ook

**Elke `figures:`-key en elke `videos:`-key uit de frontmatter van het hoofdstuk
komt minstens één keer in het deck.** Zo stonden de decks ervoor toen die regel
werd opgeschreven, en zo staan ze er nu:

| deck | toen | nu |
|---|---|---|
| inleiding | 9/10 beelden, 4/4 video | **10/10, 4/4** (#65) |
| meerstemmigheid | 12/16, 5/8 | **16/16, 8/8** (#38) |
| belgisch-experiment | 21/29, 2/2 | **29/29, 2/2** (#39) |
| licht-en-schaduw | 0/20, 0/4 | **20/20, 4/4** (#37) |

`npm run check:slides` staat sindsdien op exit 0 over alle vijf de decks. Dat is
de toestand die je achterlaat, niet een die je mag verslechteren.

En het lekt niet willekeurig. Het zijn de **figuurgroepen met meerdere beelden**
die tot één worden teruggebracht: Rosetta 1 van 3, Art Farm 1 van 3, de
Logos-robots 0 van 3. Zo'n gat valt bij het doorklikken niet op — een reeks
waarvan één beeld in het deck staat, ziet er compleet uit. Alleen tellen vindt
het.

Dus: **een figuurgroep met meerdere beelden wordt niet tot één beeld
gereduceerd.** `compare`, `triptych`, `paired-reveal` en `quadrants` bestaan
precies daarvoor.
Staan er drie beelden in de groep, dan is de vraag welke layout die drie draagt —
niet welk beeld het beste is.

**Maar "niet reduceren" betekent niet "altijd op één slide".** Een figuurgroep is
soms een reeks — Richters raam van vier kanten, de drie Rosetta-stills — en dan
hoort ze bij elkaar. Soms zijn het twee argumenten op twee momenten in dezelfde
beweging. De Bach-groep in `meerstemmigheid` is dat laatste: een portret en een
autograaf-folio, en die naast elkaar zetten breekt de kijk-dan-luisterbeweging
die de les daar maakt. De regel is dat elk beeld een plek krijgt, niet dat de
groep één slide krijgt.

Bij meerstemmigheid ontbreken `chakrulo`, `erraji` en `perotin`: dat zijn geen
illustraties maar de luistervoorbeelden zelf, in een hoofdstuk dat over horen
gaat. Een ontbrekende video is daarom zwaarder dan een ontbrekend beeld — zonder
die drie kan je de les wel geven, maar niet laten horen.

**Tel het na voor je de PR opent, en zet de telling in de PR-body.** Handmatig
doorklikken werkt niet: bij belgisch-experiment gaat het om 29 beelden over 96
slides. Tel daarom met `npm run check:slides` (één deck:
`npm run check:slides -- <theme-id>`). Dat rapporteert per figuurgroep — `rosetta
1/3` — precies omdat een reeks waarvan één beeld in het deck staat er compleet
uitziet. Plak de uitvoer voor je deck in de PR-body. Het script breekt de build
niet en zit niet in `npm run build`; het geeft alleen exitcode 1 zolang er iets
ontbreekt. Ontbreekt iets bewust — de eigenaar haalt een fragment uit de les —
dan hoort dat in de `AANVAARD`-lijst bovenaan `slides/check-coverage.mjs`:
reden plus issuenummer per regel, zichtbaar in de uitvoer, en gemeld als dode
ballast zodra het beeld of de video weer in het deck staat. Het is een keuze
van de eigenaar met een issue erachter, geen manier om een telling groen te
krijgen.

**Extra lesmateriaal mag erbij.** Wat om rechtenredenen niet in de cursustekst
kan maar in een les wel verantwoord is (SMOLE, beschermd beeld) hoort thuis in
het deck. Zie `docs/REDACTIE.md` — dat document geldt ook voor decks, inclusief
de afspraken over register, leenwoorden en lange video's.

**Een deck-eigen beeld staat wél bij de andere beelden, maar niet in
`figures:`.** Mist het deck een beeld dat het hoofdstuk niet heeft — het
stichtende werk van een beweging, een buitenaanzicht dat een vergelijking
afmaakt — dan zoek je het en zet je het als bestand onder
`public/images/<theme-id>/`, precies zoals elk ander beeld, en verwijs je
ernaar met het volledige deploy-pad. Zet het **niet** in de `figures:` van het
hoofdstuk: elke key daar hoort minstens één keer in de body van de MDX gebruikt
te worden, en de body aanpassen is werk voor een `hoofdstuk`-issue, niet voor
een `slides`-issue. De dekkingscheck telt alleen de keys uit `figures:`, dus een
extra beeld verstoort de telling niet.

Daar zit één probleem aan: **zo'n beeld heeft geen frontmatter om zijn `source:`
in te zetten.** De bron hoort dan in de sprekersnotitie van de slide waar het
staat — één regel, met maker, jaar en licentie, geformuleerd zodat de docent hem
kan voorlezen als iemand het vraagt. `sources.json` naast het bestand krijgt zijn
entry sowieso via de image-downloader, maar dat bestand komt niet mee de les in.
Noem in de PR-body welke beelden deck-eigen zijn en waar hun bron staat.

## 4 — Elk hoofdstuk krijgt een eigen visueel thema

Zo zijn we begonnen en zo gaan we door. Het thema draagt de sfeer van dít
hoofdstuk, niet die van de vorige les.

| thema | deck |
|---|---|
| `manifest` | inleiding |
| `contrapunctus` | meerstemmigheid |
| `aigles` | belgisch-experiment |
| `oculus` | perspectief-en-ruimte |
| `penumbra` | licht-en-schaduw |
| `pagina37` | graffiti-en-street-art |
| `chronofoto` | beweging-en-dynamiek |
| `rangorde` | onderwerpen-en-themas |
| `kettinglijn` | architectuur-en-bouwprincipes |
| `sfumato` | leonardo-da-vinci |

Een nieuw deck betekent normaal een nieuw thema onder `slides/theme/<naam>/`:

```
slides/theme/<naam>/
  package.json          # name: slidev-theme-<naam>, keywords: ["slidev-theme", "slidev"]
  styles/index.ts       # import '@slidev/client/styles/layouts-base.css' + './layout.css'
  styles/layout.css     # de tokens en de vorm
```

`layouts-base/styles/layouts.css` is bewust kleur- en fontloos en leest alleen
tokens uit het actieve thema. Een thema dat die tokens niet zet, breekt de
gedeelde layouts stil. Het contract staat in `slides/README.md` §
*Tokens-contract voor nieuwe thema's* — minstens `--color-text`,
`--color-text-quiet`, `--space-sm/md/lg/xl`, `--font-mono`, `--step--1`, plus
optioneel `--color-rule`.

`--color-rule` is optioneel in de code (`layouts.css` regels 31 en 83 schrijven
`var(--color-rule, var(--color-text))`), maar bij een donker thema is die
fallback een lichte rand rond elk quadrant en rond het paired-reveal-beeld. Zet
hem daar dus altijd. In de praktijk bijt dit nu nergens — alle vier de bestaande
thema's definiëren `--color-rule` al — maar het is de val die op je wacht zodra
je hem vergeet.

De omgekeerde val zit bij een **licht thema**: Slidevs ingebouwde `end`-layout
zet `bg-black text-white` in een *scoped* style op zijn root, en die
specificiteit (`.slidev-layout.end[data-v-…]`) wint van elke themaregel. De
donkere thema's merken dat niet; op krantenpapier is de slotslide een zwart gat
(#109). Een licht thema levert daarom een eigen `layouts/end.vue` mee dat alleen
de slot rendert — zie `pagina37/layouts/end.vue`.

Startpunt voor de sfeer is de `accentColor` en het `customStyles`-bestand van het
hoofdstuk zelf (`src/styles/themes/<theme-id>.css`). Het deck en de
hoofdstukpagina horen herkenbaar familie te zijn, zonder dezelfde CSS te delen —
de site gebruikt `src/styles/tokens.css`, het deck zijn eigen thema.

## 5 — Een nieuwe layout maken is de normale reflex

Dit is een cursus over kunst. De slides mogen dat laten zien, en de gedeelde
layouts zijn er niet om je binnen te houden.

Wat er nu is in `slides/theme/layouts-base/layouts/`:

| layout | waarvoor |
|---|---|
| `image` | één beeld, volle slide (`backgroundSize: contain` voor werken) |
| `image-left` / `image-right` | beeld naast tekst |
| `compare` | twee beelden naast elkaar, `left:` en `right:` — **geen slot**, zie hieronder |
| `duet` | twee *fragmenten* naast elkaar, `left:`/`right:` als `{ id, label }` — voor een hoorbare vergelijking; heeft wél een slot voor de vraag erboven |
| `triptych` | drie (of twee/vier) beelden op één rij, `images:` + optioneel `captions:`, `reveal: true` voor één per klik |
| `detail` | uitsneden van één werk (`details:`, elk met het label *detail* erboven en zijn bijschrift eronder), optioneel met het werk zelf groot ernaast (`image:`); zonder `image:` staan de uitsneden als rij over de volle breedte — kies dat als het geheel al op de slide ervóór stond. Voor een figuurgroep die geen drie werken is maar een werk plus crops; `reveal: true` voor één per klik |
| `paired-reveal` | tekststappen links, wisselend beeld rechts — per klik het volgende beeld uit `images:` |
| `quadrants` | vier vakken, `::q1::` t/m `::q4::` |
| `breathe` | full-bleed beeld op een grond die traag van kleur verschuift, één beeld per klik; leest `--breathe-from` / `--breathe-to` uit het thema |
| `scale` | beelden op één rij als *schaal*: `images:` op vaste plekken (de lege plekken staan er al), één per klik, `labels:`/`captions:` per beeld, `axis:`/`axis2:` als `{ from, to }` eronder; `stage: true` zet het laatst onthulde beeld groot boven de rij — voor een gradatie (tag → throw-up → piece → wildstyle), niet voor drie losse werken |
| `spotlight` | één beeld (`image:`) met `regions:` (elk `{ x, y, w, h, label }` in procenten van het beeld); per klik licht één zone op en dimt de rest, label ernaast; `finale: true` geeft een laatste klik met alle zones omlijnd — de docent leest het werk voor, zone na zone, zonder dat het beeld verspringt |
| `rol` | één heel breed beeld (`image:`) — een handrol, een fries, een panorama — op volle hoogte, dat per klik een halte opschuift; `stops:` haltes, `from: right` (standaard, begint rechts) of `left`, `caption:`; heeft een slot voor een kop. Traag (`--rol-duration`, 5s): het beeld rolt voorbij in plaats van te verspringen. Voor Huaisu's handrol van 23427 × 480 px, die met `image` een streep wordt |
| `stemming` | een stemmoment met de gsm (#179): `stem:` (uniek per deck, de sleutel van de link), `vraag:`, optioneel `opties:`. Met een link de embed over de volle slide, zonder kop (Wooclap toont de vraag zelf); zonder link de `vraag` groot en de `opties` met A, B, C … — de klas stemt met de hand, en de slot-inhoud komt eronder. De link staat niet in het deck maar in `localStorage` (`stemming:<theme-id>:<stem>`), ingevuld via `<StemmingConfig />`. De iframe bestaat alleen op de huidige slide (projectie en presentator), nooit in de voorvertoning, de overview of de vooraf geladen volgende slide; na een klik in de embed gaat de focus na ~300 ms terug naar het deck. Een deelnameslide is een stemslide met de link naar het deelnamescherm. Zie `slides/README.md` § *Stemmen met Wooclap* |
| `<StemmingConfig />` *(component, geen layout)* | op de titelslide, als laatste element: een tandwiel rechtsboven dat een popup opent met één veld per `layout: stemming` van het deck, in deckvolgorde, uit hun eigen frontmatter. Plak iframe-code of link; alleen https, meteen bewaard. "Alles wissen" wist alleen de sleutels van dit deck. De theme-id in de sleutel is de mapnaam van het deck, gezet door `layouts-base/vite.config.ts` |
| `antwoord` *(thema-eigen: `rangorde`)* | de antwoordslide na een stemming (#188): `vraag:` klein bovenaan, de kop in de slot is het antwoord, de alinea eronder de verantwoording (één of twee regels), optioneel `image:` rechts (`object-fit: contain`). Geen klikken. Staat in `slides/theme/rangorde/layouts/`, niet in `layouts-base`: alleen een deck met `theme: ../theme/rangorde` vindt hem |
| `begrip` *(thema-eigen: `rangorde`)* | een begrip of context zichtbaar voor de klas (#189): optioneel `label:` klein bovenaan (plaats, tijd), met dezelfde korte streep als `antwoord` (ook zonder label); de kop in de slot is de term of de vraag, een term cursief (`## *icoon*`) en iets groter; daaronder één regel (`p`) en/of een korte lijst. Klikken zet je in de slot met `<v-clicks>` of `<v-click>`: de layout stapt zelf niet op `$clicks`, dus geen `useOwnClicks`. Optioneel `image:` rechts (`object-fit: contain`). Geen alinea's: het verhaal staat in de notitie. Grid, label en beeld deelt hij met `antwoord` via `rangorde/styles/layout.css`. Alleen een deck met `theme: ../theme/rangorde` vindt hem |
| `antwoord`, `begrip` *(thema-eigen: `kettinglijn`)* | hetzelfde gebruik als in `rangorde`, met een hangende ketting in plaats van een streep onder het label. `antwoord` kent ook `omklappen: true`: één klik zet het beeld ondersteboven (het kettingmodel van Gaudí wordt de kerk) |
| `model` *(thema-eigen: `kettinglijn`)* | een interactief model van de hoofdstukpagina op een slide: `model: ketting` of `model: toren`, de slot is de kop. Dezelfde code als op de site (`src/lib/models/`, zie `add-interactive-component`), met `inDeck: true`. De stand loopt niet mee tussen presentator en projectie: bedien het model in het projectievenster en zet dat in de notitie |
| `ketting`, `bol`, `stuklijst` *(thema-eigen: `kettinglijn`)* | een ketting in standen per klik (`stappen:` met `label`, `zakjes`, `om`); de schalen van Sydney uit één bol, in vier standen; een overzichtstabel met één rij per klik (`kolommen:`, `rijen:`) |
| `antwoord`, `begrip` *(thema-eigen: `sfumato`)* | hetzelfde gebruik als in `rangorde`, met rook in plaats van een streep onder het label |
| `section` *(thema-eigen: `sfumato`)* | de sectieslide met `laag:` (1 … 7, hoeveel bergen er in de verte staan) en `notitie:` (een zin van Leonardo in spiegelschrift, die één klik omdraait) |
| `tekenklok` *(thema-eigen: `sfumato`)* | een tekenopdracht in de slot met een klok van `seconden:`; één klik start haar, terug naar klik 0 zet haar op het begin, `klaar:` staat er als de tijd om is |
| `middelpunten`, `lagen`, `klep` *(thema-eigen: `sfumato`)* | de Vitruviusman met zijn vierkant en cirkel per klik, op het beeld gelegd; een bol van omtrek naar dertig doorschijnende lagen (`stappen:` met `lagen`, `label`); een schema van de aortaklep in vier stappen |
| `magnify: true` *(sleutel, geen layout)* | op `triptych`, `compare`, `detail` en thema-layouts die `parts/MagnifyLayer.vue` gebruiken (legering: `vitrine`, `tussenstand`, `boven-beneden`): klik 1 … n zet beeld k zo groot als de slide toelaat, zonder bijschrift, de rest als strook aan de rand; klik n + 1 terug naar het overzicht. Vervangt `reveal`. Niet `zoom:` — die sleutel is van Slidev zelf. Beweging uit `--magnify-*`-tokens van het thema; zie `slides/README.md` (#170) |

Vraagt een beweging om iets anders — een tijdlijn, een detail dat in het geheel
schuift, een overlay, een partituurstrook onder een fragment, drie beelden in
plaats van twee — dan **bouw je die layout**. Niet: de beweging platslaan tot wat
`compare` toevallig kan.

Waar hij hoort:

- **Gedeeld gedrag → `layouts-base/layouts/`.** Iets wat elk deck kan gebruiken.
  Zet de vorm-neutrale CSS in `layouts-base/styles/layouts.css` en gebruik alleen
  tokens, geen kleuren of fonts.
- **Thema-eigen vorm → het thema zelf.** Iets wat alleen bij dít hoofdstuk hoort,
  in `slides/theme/<naam>/`.

**Let op welke layout een slot heeft.** `compare` heeft er géén: die rendert
alleen zijn twee beelden, dus een kop of een bijschrift op zo'n slide verdwijnt
zonder waarschuwing. `triptych` heeft er wél een, plus `captions:`. Die
asymmetrie is precies omgekeerd aan wat je verwacht, en ze kost je een halve dag
als je haar pas ontdekt nadat je de bijschriften geschreven hebt. Wil je bij een
`compare` iets zeggen, dan gaat dat naar de sprekersnotitie — wat meestal ook de
betere plek is (§1), maar het hoort een keuze te zijn. `duet` — de
fragmentvariant van `compare` — heeft om die reden bewust wél een slot: op een
vergelijkingsslide hoort de vraag van de docent boven de twee kanten te kunnen
staan (#61).

Vier dingen om niet mis te doen in een eigen layout:

1. **Beeldpaden door `resolveAsset()`.** Elke layout die een `image`-prop
   verwerkt moet `resolveAsset` uit `../utils` gebruiken. Slidev prefixt anders
   `BASE_URL` (`/cursus-esthetica/slides/<id>/`) vóór een pad dat al absoluut is
   t.o.v. de site, en dan laadt het beeld niet. Dat is de reden dat `image.vue`,
   `image-left.vue`, `image-right.vue`, `compare.vue` en `paired-reveal.vue`
   Slidevs eigen layouts overschrijven.
2. **De layout zet zijn eigen naam als klasse op zijn root.** Slidev doet dat
   niet voor je. Elke layout in `layouts-base/` en elke thema-eigen layout doet
   het nu — `<div class="slidev-layout triptych">`, `… image">`, `… breathe">` —
   en een nieuwe layout hoort dat ook te doen. Vergeet je het, dan grijpt élke
   themaregel op `.slidev-layout.<naam>` niets: geen buildfout, geen
   waarschuwing, alleen een slide die er anders uitziet dan bedoeld. Dat is
   precies wat er maandenlang misging bij `image`, `image-left` en
   `image-right` (#49).

   De niet-vanzelfsprekende helft: bij **`image-left` en `image-right` staat de
   klasse op de teksthelft**, niet op de grid-wrapper eromheen. Die wrapper is
   geen `.slidev-layout` en kan dus door geen enkele themaregel geraakt worden;
   de beeldhelft evenmin, en die hoort ook geen thema-chroom te dragen. Richt
   een themaregel voor die layouts dus op de teksthelft, en gebruik géén
   `[class*="image-"]`-vangnet om `image` en `image-left/-right` in één regel te
   pakken — dat treft de teksthelft mee.
3. **Geen registratie nodig, wel bewijs dat het werkte.** Slidev laadt
   `layouts/` en `components/` van een addon automatisch. Een layout of component
   die níét gevonden wordt geeft **geen buildfout** — alleen een stille
   runtime-waarschuwing en een lege plek. Open het deck dus altijd echt.
4. **Een layout die zelf op `$clicks` stapt, registreert zijn klikken.**
   Slidev telt de klikken van een slide uit wat er bij de clicks-context
   geregistreerd staat, en normaal doet de `v-click`-directive dat. Leest een
   layout `$clicks` rechtstreeks uit `useSlideContext()` — een dimstand, een
   beeld per klik — zonder `v-click` in zijn template, dan is het kliktotaal
   nul, klemt Slidev `$clicks` op nul en verlaat de pijltjestoets de slide
   zonder één stap te tonen. Geen buildfout, geen waarschuwing, en in de
   overview valt niets op (#93). Roep daarom `useOwnClicks(() => n)` uit
   `layouts-base/utils` aan, met `n` het aantal klikken dat de layout zelf
   afhandelt — `dimmer` en `breathe` doen dat. Een `clicks:`-regel in de
   frontmatter is géén alternatief: die verplaatst de val naar de auteur.
   Horen de `v-click`s in de slot-inhoud ná de klikken van de layout te
   komen, geef dan `{ leading: true }` mee: `useMagnify` doet dat, zodat de
   vraag op de tussenstand pas na het inzoomen verschijnt (#170).

## 6 — Video's

Nooit een YouTube-embed met de hand in een slide. Gebruik de componenten uit
`layouts-base/components/`; die lezen `videos.generated.json`, dat
`npm run sync:videos` uit de frontmatter van de hoofdstukken haalt. Zo staan
YouTube-id en tijdcodes op één plaats — in de cursustekst — en spelen deck en
site hetzelfde fragment.

```md
<CourseVideo id="inleiding/beethoven" label="Beethoven, 5e symfonie" />
<CourseVideoInline id="meerstemmigheid/leonin" style="width: 60%;" />
```

- `CourseVideo` — klikbare titel, speelt fullscreen in een overlay. De standaard.
- `CourseVideoInline` — speelt op de slide zelf. Voor wanneer het beeld naast
  iets anders moet staan (een partituur, een tweede fragment) en wegklikken naar
  een overlay het punt kapotmaakt.
- `id` is `<theme-id>/<video-key>`. Staat de key er niet in, dan rendert de
  component zichtbaar `Onbekend fragment: <id>` in het rood — dat is opzet, zodat
  een typo in de les niet als lege plek verschijnt.
- `label` weglaten en de titel uit de cursustekst wordt gebruikt.
- `:start="2160"` / `:end="…"` (seconden) overschrijven de tijden uit het
  hoofdstuk, met het bijschrift mee — alleen als het deck bewust een ander
  fragment wil dan de cursustekst (Style Wars op 36:00 in de les, integraal
  op de site, #114). Voor site én deck hoort de tijd in de frontmatter van
  het hoofdstuk.

Moeten er **twee** fragmenten naast elkaar — hetzelfde stuk in twee uitvoeringen,
vóór en ná een ingreep — gebruik dan `layout: duet` (§5) en niet twee
`CourseVideoInline`'s in een handgeschreven flex-div. Die laatste vorm vraagt een
`flex: 1`-wrapper per speler, een lege `style`-prop (anders krijg je 60% van 50%)
en een bijschrift dat je met de hand als `<p class="meta-quiet">` moet
onderhangen.

Voeg je een video toe aan een hoofdstuk, draai dan `npm run sync:videos` voor je
het deck opent. `npm run build:slides` doet dat zelf.

## 7 — Projecttechniek

Kort; het volledige verhaal staat in `slides/README.md`.

```yaml
---
theme: ../theme/<naam>          # resolved t.o.v. slides/<id>/ → vandaar ../
addons:
  - ./theme/layouts-base        # resolved t.o.v. slides/ → vandaar ./
title: <titel van het hoofdstuk>
info: |
  Cursus Esthetica — hoofdstuk NN
  <shortDescription>
routerMode: hash
---
```

Het verschil tussen `../` en `./` op die twee regels is geen typo.

**`routerMode: hash` is verplicht, niet optioneel.** GitHub Pages heeft geen
SPA-rewrite, dus in de standaard history-modus bestaat alleen de index van een
deck: `/slides/<id>/2` en `/slides/<id>/presenter` geven allebei 404. Die tweede
is de fatale — in dit project staat de hele les in de sprekersnotities (§1), en
die zijn alleen via `/presenter` te zien. Een F5 midden in de les is dan ook het
einde van de les.

Geen enkele gate vangt dit: de build is groen mét en zonder, en lokaal in
`npx slidev` werkt history-modus prima. Alleen de gedeployde site breekt. Het
inleiding-deck heeft daar maanden zonder gestaan (#46).

Elk deck heeft daarnaast `slides/<theme-id>/vite.config.ts`:

```ts
import { defineConfig } from 'vite';
import { siteAssetsPlugin } from '../theme/dev-site-public';

export default defineConfig({ plugins: [siteAssetsPlugin()] });
```

Zonder dat bestand laden de site-beelden niet in dev. Beeldpaden zijn altijd het
volledige deploy-pad, `/cursus-esthetica/images/<theme-id>/<bestand>` — één set
bytes op disk, geen kopieën onder `slides/`. Cross-theme hergebruik mag: het
inleiding-deck gebruikt een beeld uit `licht-en-schaduw`.

Een deck bestaat zodra `slides/<theme-id>/slides.md` er staat: `src/lib/has-slides.ts`
zet dan de `slides →`-knop op de ThemeCard. **Er is dus geen concept-toestand.**
Een half deck committen betekent een half deck op de live site.

## 8 — Werkwijze bij een deck-issue

Volg `work-issues`. Daarbovenop:

**Checkpoint: de slide-outline vóór het uitschrijven.** Toon in één blok:

- de bewegingen met per beweging wat er te zien is en wat de docent doet;
- waar elke figuurgroep en elke video landt (dat is meteen je dekkingstelling);
- bij een nieuw deck: het themavoorstel, als één uitgewerkte slide in plaats van
  een beschrijving;
- de layouts die je wil bouwen, met wat ze moeten kunnen.

Dat is één stop, niet vier. Verzamel de kleine vragen tot dat blok.

**Verificatie.** `npm run build:slides` groen is niet genoeg — dat bewijst dat het
bouwt, niet dat het klopt. Open het deck met `npx slidev slides/<theme-id>/slides.md`
en klik het door:

- laadt elk beeld (een mislukt pad geeft geen buildfout);
- rendert elke eigen layout en component (een niet-gevonden component geeft geen
  buildfout, alleen een lege plek);
- speelt elk fragment, met de juiste starttijd;
- klopt de dekkingstelling met de frontmatter van het hoofdstuk;
- noemt de slotslide het juiste volgende hoofdstuk.

**Die render-check vraagt een scherm.** Er is geen headless alternatief in dit
project: `slidev export` heeft `playwright-chromium` nodig en dat zit niet in de
dependencies (toevoegen is een aparte afweging, doe dat niet en passant). Werk je
zonder scherm, dan sla je de check niet stil over — je meldt in de PR expliciet
wat je wél en niet hebt kunnen vaststellen, en je toont per nieuwe layout en
component bewijs uit de gebouwde bundel: een eigen chunk met de scoped klassen
erin (`.triptych-panel`, `.vp-rays`) en nul `resolveComponent(...)` in `dist/`.
Een niet-gevonden layout laat precies dat achterwege, dus het onderscheid is
hard. Wat het níét bewijst is of het er goed uitziet; zeg dat er dan ook bij.

**Typecheck.** Raak je iets aan onder `slides/theme/` (een layout, een component,
`layouts-base/utils.ts`), draai dan `npm run check:vue`: `vue-tsc` in strict mode,
met `strictTemplates`, over alle `.vue` en de `.ts` die ze importeren. Het vangt
wat de build doorlaat: een prop van het verkeerde type, een tikfout in `v-click`
of in een propnaam (die negeert Vue stil), een component die niet geïmporteerd
is. Bij #101 ging `raking.vue` nog met de hand door `tsc --strict`; dat is nu dit
commando. `@slidev/client` is daarbij getypeerd via `slides/types/slidev-client.d.ts`,
niet via het pakket zelf: dat levert ruwe bron die buiten Slidevs eigen monorepo
niet typecheckt. Gebruikt een layout een export, directive of ingebouwde component
die daar nog niet staat (`onSlideEnter`, `v-after`, `<Arrow>`), dan wordt de check
rood; voeg hem toe in dat bestand, met het echte type.

Zet de echte uitkomsten in de PR-body, inclusief de telling vóór en na.

## Naslag

`slides/README.md` — mappen, paden, build, tokens-contract, waarom de
post-build-rewrite bestaat.

`references/` — upstream Slidev-documentatie, gesnoeid tot wat hier van
toepassing is. De developer-features (Monaco, twoslash, magic-move, code-groups,
PlantUML, editor-integraties) zijn eruit; die gebruiken we niet.

| onderwerp | bestand |
|---|---|
| slide-syntaxis, scheidingstekens, notities | [core-syntax](references/core-syntax.md) |
| klikanimaties, `v-click`, transities | [core-animations](references/core-animations.md) |
| headmatter (deckbreed) | [core-headmatter](references/core-headmatter.md) |
| frontmatter (per slide) | [core-frontmatter](references/core-frontmatter.md) |
| ingebouwde layouts | [core-layouts](references/core-layouts.md) |
| ingebouwde componenten | [core-components](references/core-components.md) |
| layout-slots (`::right::`) | [layout-slots](references/layout-slots.md) |
| globale lagen | [layout-global-layers](references/layout-global-layers.md) |
| versleepbare elementen | [layout-draggable](references/layout-draggable.md) |
| canvasgrootte, zoom, schalen | [layout-canvas-size](references/layout-canvas-size.md), [layout-zoom](references/layout-zoom.md), [layout-transform](references/layout-transform.md) |
| scoped CSS in een slide | [style-scoped](references/style-scoped.md) |
| iconen | [style-icons](references/style-icons.md) |
| markeerstift-effect (`v-mark`) | [animation-rough-marker](references/animation-rough-marker.md) |
| tekenen tijdens de les | [animation-drawing](references/animation-drawing.md) |
| richting-afhankelijke animatie | [style-direction](references/style-direction.md) |
| presentermodus, timer, afstandsbediening | [presenter-timer](references/presenter-timer.md), [presenter-remote](references/presenter-remote.md), [presenter-recording](references/presenter-recording.md) |
| `[click]` in een sprekersnotitie | [animation-click-marker](references/animation-click-marker.md) |
| slides importeren, frontmatter samenvoegen | [syntax-importing-slides](references/syntax-importing-slides.md), [syntax-frontmatter-merging](references/syntax-frontmatter-merging.md), [syntax-block-frontmatter](references/syntax-block-frontmatter.md) |
| thema ejecten | [tool-eject-theme](references/tool-eject-theme.md) |
| CLI, export, hosting | [core-cli](references/core-cli.md), [core-exporting](references/core-exporting.md), [core-hosting](references/core-hosting.md) |
| build: pdf, remote assets, og-image, seo | [build-pdf](references/build-pdf.md), [build-remote-assets](references/build-remote-assets.md), [build-og-image](references/build-og-image.md), [build-seo-meta](references/build-seo-meta.md) |
| LaTeX, mermaid | [diagram-latex](references/diagram-latex.md), [diagram-mermaid](references/diagram-mermaid.md) |
| `$nav`, composables, slide-hooks | [core-global-context](references/core-global-context.md), [api-slide-hooks](references/api-slide-hooks.md) |
