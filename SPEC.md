# SPEC.md — Boeken-app

Dit document beschrijft wát de app doet. `CLAUDE.md` beschrijft hóé we werken. Verandert een plan, dan passen we dit bestand aan in dezelfde commit.

## Doel

Een persoonlijke boeken-app op de iPhone. Drie dingen moeten moeiteloos gaan:

1. Een boek snel toevoegen.
2. In één oogopslag zien of een boek al in de lijst staat en of het gelezen is.
3. Een eigen oordeel bewaren: sterren en een korte recensie.

Eenvoud gaat boven features. Alles werkt op het toestel zelf, ook zonder internet (behalve het ophalen van boekgegevens).

## Adres

https://wfrd1978.github.io/boeken-app/

## Wat we per boek bewaren

| Veld | Uitleg | Verplicht |
|------|--------|-----------|
| Titel | | ja |
| Auteur(s) | Eén of meer namen | nee |
| ISBN | 13 cijfers, of 10 bij oudere boeken | nee |
| Cover | Afbeelding, opgeslagen op het toestel zodat hij offline zichtbaar is | nee |
| Uitgever, jaar, aantal pagina's, taal | Automatisch opgehaald waar mogelijk | nee |
| Status | *Wil ik lezen*, *Aan het lezen*, *Gelezen*, *Niet uitgelezen* (in de opslag heten *Aan het lezen* en *Niet uitgelezen* nog 'Bezig' en 'Gestopt') | ja, standaard *Wil ik lezen* |
| Sterren | 1 t/m 5, alleen hele sterren | nee |
| Leesdata | Eén of meer datums waarop het boek uit was; herlezen voegt een datum toe. Is alleen de maand bekend, dan bewaren we alleen maand en jaar (geen verzonnen dag) | nee |
| Recensie | Vrije tekst | nee |
| Wacht op Kobo Plus | Aan/uit: boek staat op de verlanglijst maar zit nog niet in Kobo Plus. Zichtbaar als label naast de status | nee |
| Gedownload in Kobo | Aan/uit: het boek staat al op de Kobo. Zet *Wacht op Kobo Plus* uit (en andersom) | nee |
| Papieren boek gekocht | Aan/uit: het boek ligt als papieren boek klaar | nee |
| Categorie | Eén van: Thriller & spanning, Oorlog & geschiedenis, Sport, Biografie & levensverhaal, Journalistiek & samenleving, Roman & humor, Geloof & zingeving, Overig. Bij toevoegen doet de app een voorstel (eerst op basis van andere boeken van dezelfde schrijver, anders de onderwerpen bij Google Books of Open Library); de gebruiker kiest zelf | nee |
| Gelezen als | Papier, E-book of Luisterboek (of leeg), op de boekpagina onder de sterren; nog een keer tikken haalt de keuze weg. Voorstel uit de labels: *Gedownload in Kobo* = e-book, *Papieren boek gekocht* = papier (bij bestaande boeken eenmalig ingevuld, en bij het aanzetten van een label als er nog niets gekozen is). Telt mee in de statistieken (*Gelezen als*), staat in de Excel-export en gaat mee in de backup | nee |
| Reeks | Naam van de reeks, deel (1–999), aantal delen en een korte regel over het volgende deel (bijvoorbeeld 'deel 27 · maart 2027'). Op de boekpagina één regel ('Afdeling Q · deel 4 van 10'), daaronder de delen uit de eigen lijst als knopjes (✓ gelezen, ◐ aan het lezen). **Automatisch:** de app haalt `reeksen.json` van de eigen site (een algemene, openbare lijst van reeksen met Nederlandse en oorspronkelijke titels, met toestemming van de gebruiker; zonder zijn naam of boeken) en herkent op de telefoon zelf welke boeken erin staan (titel en achternaam van de schrijver), bij elke start, na toevoegen, importeren en terugzetten. Onder de regel staat het eerstvolgende deel dat nog niet in de lijst staat ('Volgende: deel 3 · De noodkreet in de fles'), of anders wat er is aangekondigd. De wekelijkse taak houdt de lijst bij (nieuwe delen, aangekondigde delen). Zelf aan te passen met *Wijzig*; een import met de kolommen Reeks, Deel, Delen en Volgende deel kan ook (een indeellijst: voegt niets toe). Reeks en deel vullen alleen lege velden; aantal delen en volgende deel mogen worden bijgewerkt. Geen gratis bron kent reeksen goed (getest: KB, Wikidata, Open Library) | nee |
| Schrijver en verfilming | Niet opgeslagen bij het boek. Op de boekpagina, op de achtergrond: *Over de schrijver* met kleine ronde foto, hooguit zes regels uit Wikipedia (nl, anders en; is de samenvatting erg kort, dan de eerste drie zinnen van het artikel; alleen als de pagina over een schrijver of journalist gaat) en *Meer op Wikipedia*; onder de reeksregel één regel *Verfilmd: … (film, 2009) · … (serie, 2014)* uit Wikidata (films en series gebaseerd op het werk, gekoppeld op titel, ook de oorspronkelijke titel uit de reekslijst). Alleen de naam van de schrijver gaat mee; per schrijver een maand bewaard (mislukte het ophalen deels, door storing of een trage verbinding, dan na een uur opnieuw) (`instellingen`, sleutel `schrijvers`) | nee |
| Synopsis | Korte beschrijving (achterflaptekst), automatisch opgehaald bij Google Books of Open Library; een bestaande synopsis wordt nooit overschreven | nee |
| Opmerking | Korte toevoeging uit de Excel-lijst, bijvoorbeeld de serie ("Amos Decker 1") | nee |
| Toegevoegd op | Automatisch | ja |
| Bron | Hoe het boek erin kwam: getypt, scan, foto, Excel-import | ja |

## Schermen

0. **Startscherm** (boven de lijst) — groet met datum; groot het boek dat je nu leest, met de wazige cover als achtergrond (meerdere: veeg opzij); rijen covers *Onlangs gelezen* (laatste leesdatum eerst) en *Wil ik lezen* (laatst toegevoegd eerst), elk met *Alles ›* naar die tab in de lijst. Volgorde: *Onlangs gelezen*, *Boekennieuws*, *Wil ik lezen*, *Tips voor jou*, en dan *Al je boeken*.
1. **Lijst** — alle boeken met cover, titel, auteur, status en sterren. Naar links vegen toont een rode knop Verwijder (zoals Apple Mail); daarna kan het 5 seconden ongedaan worden gemaakt. Bovenin een zoekveld. Sorteren op: laatst toegevoegd (standaard), titel, auteur, laatste leesdatum, sterren. *Toon*: alles, één categorie, *Nog geen categorie*, *Wacht op Kobo Plus*, *Gedownload in Kobo* of *Papieren boek gekocht*; werkt samen met de tabs en het zoekveld, en de keuze blijft bewaard.
2. **Toevoegen** — twee manieren: titel of ISBN typen, streepjescode scannen met de camera (ZXing, alleen geldige ISBN's met controlecijfer). **Meerdere boeken tegelijk** (link op Toevoegen): een rijtje titels plakken of met Scan tekst van het bibliotheekscherm van de ereader in het vak zetten, één per regel ('Titel – schrijver' mag; een naam op de regel onder een titel geldt als schrijver; regels als '42% gelezen' tellen niet). De app zoekt ze één voor één op (hooguit 30), kiest per regel het best passende resultaat (zelfde titel en schrijver, Nederlands, met cover) met *Ander resultaat* om te wisselen, vinkt boeken die er al staan niet aan, en voegt de aangevinkte toe met één gekozen status. Cover, gegevens, synopsis en reeks komen daarna op de achtergrond. Een gedeelde Kobo-link (uit de Kobo-app) plakken in het zoekveld: de app haalt de titel uit de link (kobo.com/…/ebook/titel-van-het-boek) en zoekt meteen; de Kobo-site zelf kan de app niet lezen. Altijd eerst een voorstel tonen ("Bedoel je dit boek?") voordat het wordt opgeslagen.
3. **Boek** — rechtsboven *Deel*: opent het deelmenu met een tekst: vaste opening ("Hé, hier een leuke boekentip voor je:"), titel en auteur, categorie en (bij gelezen) sterren, bij gelezen de recensie (hooguit 600 tekens), de synopsis (hooguit 350 tekens, afgekapt op een hele zin) en zoeklinks naar Kobo en bol.com (op ISBN, anders titel en auteur). Bij aan het lezen of wil ik lezen een korte zin in plaats van oordeel en recensie. Zonder deelmenu wordt de tekst gekopieerd. Alle gegevens; synopsis onder 'Over het boek' (eerste regels, met Lees meer); cover kiezen uit alle uitgaven die Google Books en Open Library kennen (of zelf zoeken op internet) of een eigen foto; categorie kiezen (nog een keer tikken haalt hem weg); onder *Kobo en boek* de labels Wacht op Kobo Plus, Gedownload in Kobo en Papieren boek gekocht aan/uit, en een knop Zoek bij Kobo (opent kobo.com met titel en auteur ingevuld); sterren, status, leesdata en recensie aanpassen; onder de recensie *Hulp van Claude*: steekwoorden kiezen, eventueel eigen woorden en een lengte, dan opent claude.ai (of de Claude-app) met de opdracht ingevuld (en gekopieerd als reserve); de recensie die Claude schrijft plakt de gebruiker met één knop terug. Gratis, geen sleutel, de app zelf praat met geen AI-dienst; een leesdatum toevoegen bij herlezen; verwijderen (met bevestiging).
4. **Profiel** (rond icoon linksboven) — profielfoto (tik op het rondje; vierkant uit het midden, 400 bij 400 pixels, op het toestel bewaard en mee in de backup; ook te zien in het icoon linksboven), naam, over mij, lezersprofiel (vanzelf bewaard) en een rij met de vijfsterrenboeken. De naam komt in de groet op het startscherm. Bovenaan statistieken, die alleen tellen vanaf een startmaand (*Telt vanaf*; standaard de maand waarin de statistieken voor het eerst werden geopend, bewaard in het profiel en mee in de backup). Alleen leesdatums vanaf die maand tellen; de oude lijst zonder datums blijft erbuiten, zodat het beeld niet scheef wordt. Te zien: drie tegels (gelezen, deze maand, gemiddelde sterren), *Per maand* (hooguit twaalf maanden), *Per jaar* (zodra er twee jaren zijn), *Wat je leest* (per categorie met gemiddelde sterren) en de schrijvers die hij het vaakst las (minstens twee boeken). Zonder lezingen: een korte uitleg. Bewaard in de app (vakje 'instellingen') en mee in de backup (backup-versie 2; versie 1 blijft terug te zetten).
6. **Kobo-check** (`#/kobo`) — alle boeken met *Wacht op Kobo Plus*, op titel, met per boek *Kobo ↗* (zoeken op kobo.com) en *Gedownload* (zet *Wacht op Kobo Plus* uit en *Gedownload in Kobo* aan). Onderaan *Klaar, volgende maand weer*. Eens per 30 dagen staat er een seintje op het startscherm (*Tijd voor je Kobo-check*), met *Over een week* om uit te stellen. Automatisch controleren kan niet: Kobo heeft geen openbare koppeling en blokkeert automatische verzoeken; de interne Kobo-koppeling vraagt om inloggen met de account en wordt daarom niet gebruikt. Te openen via het seintje en via Instellingen.
5. **Instellingen** — backup maken, backup terugzetten, Excel importeren, covers opnieuw zoeken, *Covers zelf nalopen* (lijst van boeken zonder cover, per boek *Zoek* in Google Afbeeldingen en *Plak* een gekopieerde afbeelding; ook in *Kies een cover* bij een boek), Excel-export. Onderaan *Over deze app*: uitklapbare uitleg in gewone taal (waar gegevens staan, wat over internet gaat, covers en synopsis, hoe de tips leren, wat de app niet kan, waarom zo gebouwd). Verandert er iets aan de werking, dan deze uitleg meteen bijwerken. Het blok *Covers en synopsis* klapt dicht met *Alles binnen ✓* als elk boek een cover heeft en er niets meer wordt aangevuld; tikken klapt het open. **Nieuwe versie:** komt de app terug op het scherm (of elk half uur), dan kijkt hij of er een nieuwe versie online staat; zo ja, dan bovenin een knop *Nieuwe versie klaar · tik om te vernieuwen* (een openstaande recensie wordt eerst bewaard).

## Gedrag

**Gegevens ophalen.** Eerst Open Library, daarna Google Books als aanvulling. Beide gratis. Bij scannen, ISBN typen en zoeken vraagt de app ook de Koninklijke Bibliotheek (data.bibliotheken.nl): open, gratis en zonder sleutel, met bijna elk Nederlands boek (titel, schrijvers, uitgever, jaar, bladzijden; geen covers). De KB zoekt alleen op precies dezelfde titel of naam, dus de app probeert een paar varianten (alles als titel, de eerste of laatste woorden als schrijver) en houdt alleen boeken over waarin alle zoekwoorden voorkomen. Google Books gebruikt een eigen gratis sleutel (beperkt tot het adres van de app en de Books API), omdat de gedeelde limiet zonder sleutel steeds op was. Lukt ophalen niet, dan kan de gebruiker het boek gewoon met de hand invullen. **Zuinig met Google:** de sleutel mag 1.000 vragen per dag (de teller gaat om 9:00 of 10:00 Nederlandse tijd op nul). Het ophalen op de achtergrond (covers, synopsis) gebruikt er hooguit 600 per dag; de rest blijft voor zoeken en toevoegen. Is de daglimiet bereikt, dan vraagt de app die dag niets meer aan Google en gaat het achtergrondwerk de volgende dag verder; zoeken loopt dan via Open Library. De bronnentest in Instellingen toont hoeveel vragen er vandaag zijn gebruikt. **Boeken met een cover** (zelf toegevoegd of al gevonden) krijgen hun ontbrekende gegevens (ISBN, uitgever, jaar) van Open Library en de Koninklijke Bibliotheek, zonder Google: dat spaart de Google-vragen voor de synopsis. Vindt geen bron het boek, dan is het toch klaar. **Storing bij Google:** heeft een boek al een cover en vindt Open Library het boek, dan gaat het ophalen van gegevens gewoon door zonder Google; alleen boeken zonder cover en de synopsis wachten op Google. **Covers bewaren:** Google-covers mag de app niet als bestand opslaan; de service worker bewaart ze wel (hooguit 600, en alleen als er ruim plek is), zodat ze na een herstart meteen zichtbaar zijn.

**Dubbel-waarschuwing.** Bij toevoegen kijkt de app of het boek er al staat: gelijk ISBN, hetzelfde werk bij Open Library (zo worden vertalingen herkend), of dezelfde titel en achternaam van de auteur (hoofdletters, leestekens, lidwoorden vooraan en ondertitels maken niet uit). Dan verschijnt: "Dit boek staat al in je lijst (status: Gelezen, 4 sterren)". De gebruiker kiest zelf of hij het toch toevoegt.

**Zoeken.** Zoekt in titel, auteur en ISBN, terwijl je typt.

**Backup.** Eén JSON-bestand met alle boeken én covers (plus profiel, profielfoto, reacties op tips, openstaande tips en de keuzes in de lijst: sorteren, tab en Toon), te bewaren via het deelmenu (bijvoorbeeld in iCloud Drive). De app maakt het bestand al klaar zodra je Instellingen opent (en opnieuw als je daar iets verandert), zodat één tik op *Backup maken* meteen het deelmenu opent; is het nog niet klaar, dan eerst klaarmaken en nog een tik. Automatisch naar iCloud kan een webapp niet: die mag op de achtergrond niets naar je cloud sturen. Terugzetten vervangt de huidige lijst pas na een duidelijke bevestiging, en alleen als er van de huidige lijst een backup van het afgelopen kwartier is; bij een lege lijst (nieuwe telefoon) hoeft dat niet. Na terugzetten vult de app ontbrekende covers, gegevens en synopsis meteen aan. Elk boek in de backup wordt eerst gecontroleerd (een kapotte backup wordt geweigerd vóór er iets verandert), en werk op de achtergrond stopt voordat de lijst wordt vervangen. Is de laatste backup 7 dagen of ouder, of zijn er sinds de laatste backup 10 wijzigingen (nieuwe boeken, sterren, recensie, status, leesdatum, gelezen als; teller op het toestel), dan toont de app een rustige herinnering. **Verhuizen:** onder Backup staat wat er in de backup zit, met hoeveel covers als plaatje en hoeveel alleen als internetadres. *Covers als plaatje vastleggen* bewaart covers die alleen een adres hebben alsnog als plaatje: Google staat dat niet toe, dus de app zoekt dezelfde uitgave (zelfde ISBN) bij Open Library; het adres blijft staan. Wat overblijft staat in *Covers nalopen* onder *Alleen via internet*: cover vasthouden, *Voeg toe aan Foto's*, dan *Foto* (kiezen uit Foto's). *Plak* kan ook, maar bij covers van een andere site zet de iPhone soms alleen een link in het klembord; de melding noemt dan wat er wel in stond.

**Excel-import.** De bestaande boekenlijst (.xlsx) inlezen. Welke kolom wat betekent (titel, auteur, sterren, datum, status …) stellen we vast aan de hand van zijn eigen bestand; bij twijfel vraagt de app het. Covers en ontbrekende gegevens (ISBN, jaar, uitgever) worden daarna op de achtergrond opgehaald, zolang de app open is en er internet is; het gaat de volgende keer vanzelf verder. Titel en auteur uit de lijst blijven altijd zoals de gebruiker ze schreef. Importeren kan pas als er die dag of de dag ervoor een backup is gemaakt. Staat een boek er al en heeft het nog geen sterren, dan vult de import de sterren uit het bestand aan (vooraf getoond); sterren die de gebruiker zelf gaf, blijven staan. Hetzelfde geldt voor een kolom *Categorie*: alleen een lege categorie wordt aangevuld. Een bestand met alleen Auteur, Titel en Categorie is een indeellijst: die vult alleen bestaande boeken aan en voegt nooit boeken toe (niet gevonden boeken worden gemeld). Vooraf een backup; dubbele boeken worden overgeslagen en gemeld, en vooraf toont de app hoeveel boeken er worden toegevoegd. Indeling van het (verbeterde) bestand: kolommen Auteur, Titel, Gelezen (maand), Sterren, Opmerking; alle boeken krijgen status *Gelezen*. Het bestand zelf komt niet in de repository (die is openbaar).

**Excel-export.** Eén .xlsx-bestand met één regel per boek, gesorteerd op achternaam van de auteur, met de velden hierboven als kolommen (zonder cover) en een filter op de kop. Bij herlezen staan alle leesdata in één cel, gescheiden door een puntkomma. Delen via het deelmenu (twee tikken: klaarmaken, dan delen).

## Boekentips (stap 13)

- **Wat:** elke week 16 tips; ongeveer tweederde recent verschenen (afgelopen jaar), eenderde oudere parels, verspreid over minstens vier categorieën. De app toont er 8 tegelijk; reageert de gebruiker, dan schuift de volgende door.
- **Covers:** elke tip krijgt waar mogelijk een `coverUrl` mee (het coverplaatje van de boekpagina op Hebban, gecontroleerd door de wekelijkse taak). Zonder `coverUrl` zoekt de app zelf; een mislukte zoekpoging wordt na drie dagen opnieuw geprobeerd. Met `bijwerkingen` in `tips.json` kan een latere ronde een tip die al op de telefoon staat verbeteren (cover, titel, ISBN, jaar, uitgever, categorie). Zet de gebruiker een tip op zijn lijst, dan neemt het boek de cover van de tip mee.
- **Leren van keuzes:** op de telefoon zelf, zonder dat er iets online gaat. Per categorie en per soort (nieuw of parel) telt *Wil ik lezen* +2, *Al gelezen* +1 en *Niet voor mij* −2; vijfsterrenboeken tellen licht mee voor hun categorie. De tips met de hoogste score staan vooraan. De wekelijkse taak ziet de reacties niet (ze staan alleen op de telefoon); wil de gebruiker dat Claude ook leert, dan deelt hij af en toe een backup in een sessie en past Claude het profiel in de taak aan. Nederlandse uitgaven die in Nederland te krijgen zijn.
- **Vermijden:** heel dikke boeken, literaire romans, Engelstalige boeken. Nooit een boek dat al in de lijst staat (ook niet als vertaling) of eerder met *Niet voor mij* is weggetikt.
- **Op het startscherm:** rij *Tips voor jou* met cover, titel, auteur en één zin waarom. Tik: synopsis en knoppen *Wil ik lezen*, *Al gelezen* (met sterren) en *Niet voor mij*. Reacties gaan mee in de backup. Tips zonder reactie blijven staan als er een nieuwe ronde komt (nieuwe vooraan, hooguit 12 tegelijk); de app bewaart ze op het toestel.
- **Op de Toevoegen-pagina:** dezelfde tips onder elkaar, met de reden erbij en een knop **+** die de tip meteen op *Wil ik lezen* zet. Tikken op een tip opent hem helemaal (zoals op het startscherm). Elke tip heeft een categorie (veld `categorie` in `tips.json`); die krijgt het boek mee.
- **Hoe:** de app haalt `tips.json` op van de eigen site. Een wekelijkse geplande taak van Claude (Routine 'Wekelijkse boekentips', zaterdag 06:38, draait in de vaste bouwsessie omdat alleen die mag schrijven in de repository) zet daar nieuwe tips neer; de gebruiker hoeft niets te doen. De uitleg bij een tip is algemeen ("voor wie houdt van …") en noemt zijn eigen boeken niet. Eens per maand of zo stuurt de gebruiker een backup, zodat de smaak wordt bijgesteld.

## Boekennieuws

- **Wat:** elke ochtend 1 of 2 berichten over boeken en schrijvers die bij de smaak passen: nieuwe boeken van zijn schrijvers, prijzen, verfilmingen, interviews. Elk bericht met een bron; niets verzonnen. Liever geen bericht dan een zwak bericht.
- **In het Nederlands in de app:** tik op een bericht en je leest een samenvatting in eigen woorden (2 tot 4 alinea's, ook als de bron anderstalig is), met onderaan de knop *Lees het hele bericht bij [bron] ↗* naar de website.
- **Op het startscherm:** de rij *Boekennieuws* met drie berichten uit het recente nieuws (berichten over een schrijver uit zijn lijst eerst, met het label *Schrijver die je leest*; dat bepaalt de telefoon zelf) en *Alle nieuws ›*.
- **Gelezen of niet:** ongelezen berichten staan vetgedrukt; na openen niet meer vet en wat zachter, zoals in een nieuwsapp. De telefoon onthoudt welke berichten gelezen zijn (gaat mee in de backup).
- **Nieuwspagina (`#/nieuws`):** alle berichten die de app ooit kreeg, per maand, nieuwste eerst. Het archief staat op de telefoon (vakje `nieuwsArchief`) en gaat mee in de backup.
- **Hoe:** `nieuws.json` op de eigen site (velden id, titel, tekst, artikel, bron, url, datum, schrijvers; hooguit de 40 nieuwste), aangevuld door de dagelijkse taak 'Dagelijks boekennieuws' (elke dag 06:47, in de bouwsessie). Het bestand is openbaar en noemt de gebruiker, zijn profiel en zijn lijst niet.

## Veiligheid en betrouwbaarheid

- **Controle 24 oktober:** tips uit `tips.json` en uit een backup worden bij binnenkomst gecontroleerd (een verkeerde tip kan het startscherm niet meer laten vastlopen); een backup accepteert alleen echte Open Library-werken en echte datums; de camera gaat ook uit als je tijdens het opstarten op Annuleren tikt; *Kies een cover* reageert niet meer op een zoekpoging van een eerder geopend venster; de service worker ruimt oude bestanden op.

- Alles wat van buiten komt (zoekbronnen, backups, tips) wordt afgeschermd voordat het in beeld komt, ook aanhalingstekens. Als cover worden alleen https-, blob- en ingebakken plaatjes gebruikt.
- Een Content-Security-Policy staat alleen de eigen code toe; geen inline scripts.
- Ophalen op de achtergrond vult alleen velden die nog leeg zijn, in één handeling, en alleen als het nog hetzelfde boek is.
- De service worker wacht hooguit 3 seconden op internet en bewaart alleen goede antwoorden.
- Automatische tests (`npm test`) draaien vóór elke keer online zetten.

## Vormgeving

Inspiratie: de apps van de Volkskrant, Trouw en NOS. Simpel en strak, zoals een nieuwsapp. Wat we daaruit overnemen:

1. **Rustige basis.** Witte achtergrond, zwarte tekst, dunne grijze scheidingslijnen. Geen schaduwen of versieringen.
2. **Beeld voorop.** Covers groot en scherp, zoals de foto's in een nieuwsapp; het nieuwste of huidige boek groot bovenaan.
3. **Letters met karakter.** Titels in een stevige schreefletter (zoals de Volkskrant); de rest in een eenvoudige, schreefloze letter.
4. **Eén accentkleur.** Zoals rood bij NOS en blauw bij Trouw. Gebruikt voor kleine labels (status, zoals "ANALYSE" bij de Volkskrant) en de actieve knop.
5. **Woordmerk in het midden.** "Boeken" als titel bovenaan in het midden.
6. **Tabjes bovenaan** met een streep onder de actieve: Alles · Aan het lezen · Gelezen · Wil ik lezen.
7. **Zwevende balk onderin** met de belangrijkste plekken: Boeken, Zoek, Toevoegen. Instellingen zit onder een tandwiel rechtsboven op het startscherm; de profielknop staat linksboven.

Gekozen: accentkleur donkergroen (#1F4D3F), de lijst als rijtje (kleine cover links). Titels in de schreefletter van de iPhone (New York), de rest in de systeemletter. De lijst heeft tabjes per status; de balk onderin vervangt de losse +-knop en de link naar Instellingen.


**Een vleugje kleur (24 okt):** warm papierwit als achtergrond in plaats van wit; een kort gouden streepje (goud uit het logo) boven elke kop; *Tips voor jou* op een zacht groen vlak; elke categorie een eigen gedempte kleur (bolletje met naam in de lijst, gekleurde knoppen bij het boek); de eerste statistiektegel in het groen. Donkere modus doet mee.

**Iets stoerder (24 okt):** donkergroen (de kleur van het logo) als grote vlakken: de kaart met het boek dat je nu leest en het vlak *Tips voor jou*; het woordmerk Boeken in het groen met een gouden streep; gekozen tab en het gekozen onderdeel in de balk onderin gevuld groen; stevigere gouden streepjes boven koppen; statistiektegels in groen en zacht goud; de bron bij nieuws in het groen. Het tipvlak loopt van rand tot rand, zodat de covers van de schermrand komen.

**Licht en donker:** keuze in Instellingen onder *Weergave*: *Donker 's avonds* (standaard: van 20:00 tot 7:00 donker, en altijd als de iPhone op donker staat), *Zoals mijn iPhone*, *Altijd licht*, *Altijd donker*. Het wisselen gebeurt in `thema.js`, dat vóór de app laadt (geen witte flits) en elke minuut en bij terugkomen in de app opnieuw kijkt. De keuze gaat mee in de backup.

## Nog te doen en buiten beeld

Fase 2: startscherm, synopsis en profiel zijn klaar (stap 10–12); boekentips (stap 13), daarna categorieën (stap 14) en statistieken (stap 15); zie CLAUDE.md. Daarna eventueel informatie over de schrijver en verfilmingen. Delen met anderen en wekelijkse tips (Fase 3). Geen accounts, geen synchronisatie tussen apparaten, geen betaalde diensten.

## Besluiten

| Datum | Besluit |
|-------|---------|
| 2026-10-23 | Vier statussen: Wil ik lezen, Bezig, Gelezen, Gestopt |
| 2026-10-23 | Sterren: alleen hele sterren, 1 t/m 5 |
| 2026-10-23 | Herlezen vastleggen: per boek één of meer leesdata |
| 2026-10-23 | Bij toevoegen kies je meteen de status (standaard *Wil ik lezen*) |
| 2026-10-23 | Import uit Excel in plaats van Goodreads: de lijst staat in Excel |
| 2026-10-23 | Leesdatum mag alleen maand en jaar zijn (bijv. oktober 2025) |
| 2026-10-23 | Verzamelregels in de Excel-lijst (zoals een trilogie) worden losse boeken |
| 2026-10-23 | Typefouten worden in de Excel-lijst zelf verbeterd, niet door de app |
| 2026-10-23 | Vormgeving naar het voorbeeld van nieuwsapps (Volkskrant, Trouw, NOS); ontwerpronde na stap 6 |
| 2026-10-23 | Verwijderen ook door naar links te vegen in de lijst, met 'Ongedaan maken' in plaats van een bevestigingsvraag |
| 2026-10-23 | Ontwerp: donkergroen, rijtje, tabjes per status, zwevende balk onderin |
| 2026-10-23 | Weigert een bron tijdelijk (daglimiet Google), dan wordt het boek later opnieuw geprobeerd; knop in Instellingen om ontbrekende covers opnieuw te zoeken |
| 2026-10-23 | Geen automatische koppeling met Kobo (geen openbare API, niet gratis te bouwen); wel label 'Wacht op Kobo Plus' bij het boek en een knop 'Zoek bij Kobo' |
| 2026-10-23 | Status 'Bezig' heet in beeld 'Aan het lezen' |
| 2026-10-23 | Eerst fase 1 afmaken (stap 7–9), dan startscherm, synopsis en tips |
| 2026-10-23 | Boekentips maakt Claude in een sessie (gratis), niet automatisch via een betaalde AI-dienst |
| 2026-10-23 | Toevoegen via foto van de kaft (stap 9) geschrapt: herkenning op echte kaften te onbetrouwbaar. Scannen en typen blijven |
| 2026-10-23 | Fase 1 afgerond; Fase 2 actief |
| 2026-10-23 | Eigen gratis Google-sleutel voor de Books API, met toestemming van de gebruiker |
| 2026-10-23 | Synopsis: liefst de Nederlandse beschrijving van Google Books, anders die van Open Library; op de achtergrond, na de covers |
| 2026-10-23 | Profielpagina met lezersprofiel; opslag krijgt een tweede vakje (instellingen), backup versie 2 |
| 2026-10-23 | Nieuw logo: witte schreef-B met gouden streep op donkergroen (optie 1) |
| 2026-10-23 | Tips: 8 per week, automatisch via een wekelijkse taak en `tips.json` (openbaar, met algemene uitleg); vermijden: dikke boeken, literaire romans, Engelstalig. Haalt de wekelijkse tip uit fase 3 naar voren |
| 2026-10-23 | Terug naar het startscherm: verder waar je was; onderin op Boeken tikken gaat naar boven |
| 2026-10-23 | Categorieën toegevoegd aan het plan (stap 14), vóór de statistieken |
| 2026-10-23 | Acht categorieën (zie velden); bestaande boeken ingedeeld via een indeellijst die de gebruiker zelf importeert. Het filter op 'Wacht op Kobo Plus' (stap 16) zit in dezelfde Toon-keuze en is daarmee meegebouwd |
| 2026-10-24 | Statistieken tellen pas vanaf een startmaand (oktober 2026), op verzoek van de gebruiker: de oude lijst heeft bijna geen datums en vooral sterren bij topboeken |
| 2026-10-25 | Gegevens aanvullen bij boeken met een cover via Open Library en de KB; de synopsis wacht daar niet meer op. Duidelijkere tekst in Instellingen |
| 2026-10-25 | Kobo-check: maandelijks seintje en een nalooplijst voor boeken die wachten op Kobo Plus (automatisch kijken kan niet) |
| 2026-10-25 | Boekennieuws in de app lezen (Nederlandse samenvatting, knop naar de bron), nieuwspagina met archief, elke ochtend 1 of 2 nieuwe berichten via een dagelijkse taak; de wekelijkse taak doet alleen nog de tips |
| 2026-10-25 | Werkmailadres uit de openbare geschiedenis gehaald (alle versies herschreven met het anonieme GitHub-adres, oude logboeken van het online zetten verwijderd); commits voortaan anoniem |
| 2026-10-24 | Algemene controle (met een tweede, onafhankelijke review): geen beveiligingslekken; negen kleinere fouten hersteld |
| 2026-10-24 | Getest en klaar: Koninklijke Bibliotheek als bron, stoerdere vormgeving, donkere modus 's avonds en tipvlak van rand tot rand |
| 2026-10-24 | Donkere modus die vanzelf aangaat ('s avonds van 20:00 tot 7:00), met keuze in Instellingen; tipvlak van rand tot rand |
| 2026-10-24 | Vormgeving iets stoerder: donkergroene vlakken, gevulde tabs, gouden accenten |
| 2026-10-24 | Koninklijke Bibliotheek als derde bron: nieuwe Nederlandse boeken (zoals Mijn laatste radiojaar) en scannen werken ook als Google uitvalt |
| 2026-10-24 | Getest en klaar: verhuizen, boekennieuws, tipcovers, nieuwe volgorde startscherm, kleur, en de labels Gedownload in Kobo en Papieren boek gekocht |
| 2026-10-24 | Labels Gedownload in Kobo en Papieren boek gekocht, naast Wacht op Kobo Plus (ook in Toon en de Excel-export) |
| 2026-10-24 | Iets meer kleur, subtiel: warm papierwit, gouden streepjes, groen tipvlak, categoriekleuren |
| 2026-10-24 | Nalooplijst: knop Foto naast Plak, omdat kopiëren van Google-covers op de iPhone geen plaatje opleverde |
| 2026-10-24 | Bij een storing van Google gaan boeken met een cover door op Open Library |
| 2026-10-24 | Tips en nieuws onder de rij Wil ik lezen; covers van tips direct zichtbaar zodra een ronde is bijgewerkt (kleinere plaatjes, 320 pixels) |
| 2026-10-24 | Tips krijgen een cover mee uit Hebban; oude tips kunnen worden bijgewerkt. 'Trage paarden' (Mick Herron) heet in de huidige uitgave 'Slome paarden' |
| 2026-10-24 | Boekennieuws: wekelijks via dezelfde taak als de tips (nieuws.json, openbaar, met bron per bericht) |
| 2026-10-24 | Verhuizen naar een andere telefoon: verhuisoverzicht, covers vastleggen als plaatje, en de backup neemt ook openstaande tips en lijstkeuzes mee |
| 2026-10-24 | Eerste automatische ronde (week 44) kon niet online: een losse taak-sessie mag niet in de repository schrijven. Tips handmatig online gezet (15, één zonder Nederlandse uitgave weggelaten); de taak draait voortaan in de bouwsessie |
| 2026-10-24 | Getest en klaar: recensiehulp via Claude, covers kopiëren en plakken, uitgebreide deeltekst |
| 2026-10-24 | Covers: automatisch de eerste hit van Google Afbeeldingen kan niet (Google's zoekkoppeling is dicht voor nieuwe gebruikers en stopt in januari 2027). Daarom kopiëren en plakken, met een nalooplijst |
| 2026-10-24 | Recensiehulp via de Claude-app (gratis, met een eigen account) in plaats van een AI-dienst met sleutel |
| 2026-10-24 | Getest en klaar: tips op de Toevoegen-pagina, Deel-knop, zuinig met Google, covers bewaren, tips leren van keuzes, profielfoto en de uitleg in Instellingen |
| 2026-10-24 | Profielfoto, apart bewaard in het vakje instellingen en mee in de backup (backup blijft versie 2; een backup zonder foto laat de huidige foto staan) |
| 2026-10-24 | Tips: 16 per week, 8 tegelijk zichtbaar, geordend op de eerdere keuzes |
| 2026-10-24 | Google-daglimiet (1.000) was om 0:10 al op door het achtergrondwerk: budget van 600 voor de achtergrond, stoppen bij de daglimiet, covers bewaard door de service worker |
| 2026-10-24 | Van de werklijst: tips op de Toevoegen-pagina en een boek delen (tekst via het deelmenu, nog geen deelkaart als afbeelding) |
| 2026-10-24 | Stap 15 getest en klaar; daarmee is het stappenplan van fase 2 (10–16) af. Volgende werk komt van de werklijst, in de volgorde van de gebruiker |
| 2026-10-24 | Stap 14 getest en klaar. Statistieken (stap 15) op de profielpagina, zonder grafiekbibliotheek: eenvoudige staafjes in de accentkleur |
| 2026-10-25 | Boekennieuws: ongelezen berichten vet, gelezen niet meer |
| 2026-10-25 | Toevoegen: Kobo-link plakken zoekt op de titel uit de link |
| 2026-10-25 | Controle en onderhoud: terugzetten vraagt eerst een verse backup, Excel-import weigert niet-bestaande datums, foutafhandeling bij backup, foto en tips, geen dubbel tekenen van het startscherm, eerlijkere uitleg over wat over internet gaat |
| 2026-10-25 | Instellingen: blok Covers en synopsis klapt dicht als alles binnen is; knop bij een nieuwe versie |
| 2026-10-25 | Reeksen: reeks, deel, aantal delen en volgende deel per boek; zichtbaar en aan te passen op de boekpagina; import en export met kolommen Reeks, Deel, Delen, Volgende deel |
| 2026-10-25 | Reeksen automatisch: openbare reekslijst `reeksen.json` (66 reeksen), herkenning op de telefoon, 'Volgende deel', wekelijks bijgewerkt door de taak |
| 2026-10-25 | Meerdere boeken tegelijk toevoegen (plakken of Scan tekst) |
| 2026-10-25 | Over de schrijver (Wikipedia, met foto) en verfilmingen (Wikidata) op de boekpagina |
| 2026-10-25 | Gelezen als: papier, e-book of luisterboek, met statistiek |
| 2026-10-25 | Boekpagina: volgorde sterren, recensie, gelezen als, status, gelezen op, categorie, Kobo en boek; Kobo en boek verborgen bij Gelezen; recensieveld groeit mee |
| 2026-10-25 | Backup-herinnering na 7 dagen of na 10 wijzigingen |
| 2026-10-26 | Synopsis bij storing in Google-zoeken: boeken met een Google-cover rechtstreeks opvragen (dat werkt nog), anders een Nederlandse tekst van Open Library; tijdens een storing een half uur niet zoeken bij Google (spaart vragen) |
| 2026-10-27 | Sneller opstarten: reeksen herkennen via een register (was seconden rekenwerk bij elke start), de app zelf opent direct uit de opslag en haalt een nieuwe versie op de achtergrond (melding 'Nieuwe versie klaar', ook kort na het opstarten) |
| 2026-10-28 | Instellingen als tandwiel rechtsboven op het startscherm, profiel linksboven; balk onderin met drie plekken |
| 2026-10-28 | Controle en onderhoud (tweede onafhankelijke review): nieuwe versie pas bewaard als alle bestanden binnen zijn (ook Excel en scanner), zodat de app na een update ook zonder internet start; zelf weggehaalde reeks blijft weg (reeksZelf), geen reeks op alleen een titel; tip pas 'gereageerd' als het boek is toegevoegd; Meerdere boeken voegt een boek niet twee keer toe; tipcovers alleen https; Open Library-adressen gecontroleerd; backup-teller telt een recensie één keer per bezoek en onthoudt het moment van de momentopname; schrijverslijst ruimt oude namen op; kapot nieuwsadres of mislukt bewaren laat de app niet hangen; Kobo-check zet Gedownload op e-book; tekstvak verspringt niet; persoonlijke bestanden in .gitignore; dubbele code weg |
| 2026-10-30 | Deelbare app Boeken gestart in repository `boeken` (wfrd1978.github.io/boeken); deze app ruimt bij een update alleen nog zijn eigen opslag op, zodat beide apps op hetzelfde adres naast elkaar werken |
| 2026-10-30 | Toevoegen-pagina opnieuw opgemaakt: twee tegels naast elkaar (Scan de streepjescode, Meerdere boeken tegelijk) en één ronde zoekbalk met vergrootglas en Zoek-knop |
| 2026-10-30 | Google-zoeken bij een storing (503) tot drie keer proberen; pas daarna tien minuten pauze (was een half uur na één storing). De synopsis zoekt op de hoofdtitel zonder ondertitel |
| 2026-10-30 | Covers die alleen een internetadres hebben, legt de app vanzelf als plaatje vast (na covers en synopsis, één poging per boek en cover-adres). De knop daarvoor in Instellingen is weg |
| 2026-10-31 | Controle en onderhoud (derde review, samen met de app Boeken): 'Nieuwe versie klaar' pas als de nieuwe versie compleet bewaard is; een kapotte cover in een backup houdt het terugzetten niet meer tegen; een mislukte profielfoto wist de oude niet; recensiehulp plakt nooit de opdracht zelf en vraagt voor het vervangen van een recensie; een tip wordt nooit twee keer toegevoegd; open lagen sluiten bij een ander scherm; een zelf gekozen cover van internet wordt niet vervangen door het plaatje van Open Library; Instellingen maakt de backup alleen opnieuw klaar als er iets veranderd is; tips worden vergeleken met de 200 nieuwste uit het archief; ongebruikte CSS en exports weg |
| 2026-11-01 | Kobo-check: titel over de volle breedte (hooguit twee regels), daaronder de knoppen Bekijk bij Kobo en Gedownload |
| 2026-11-01 | Een gezocht boek toevoegen als Gelezen opent meteen de boekpagina (sterren, recensie), net als bij een tip; andere statussen gaan terug naar de lijst |
| 2026-11-01 | Zoek (en 'Alles ›' bij een rij) springt naar de lijst en blijft daar 2,5 seconde staan terwijl erboven nieuws, tips en covers verschijnen; zelf scrollen stopt dat meteen |
| 2026-11-01 | Covers van Nederlandse uitgaven ook via Biblion (de coverdienst van de bibliotheken; gratis, zonder sleutel, geen officiële koppeling; alleen het ISBN gaat mee): in zoekresultaten zonder cover, en bij toevoegen en op de achtergrond na Open Library, alleen als het een echte cover is (een leeg plaatje wordt de beginletter). Niet als bestand vast te leggen (zoals Google), wel bewaard voor snel tonen. Schrijver uit de KB zonder 'door' ervoor |
| 2026-11-01 | Terugswipen: van een boek terug naar dat boek in de lijst (met zoekwoord), niet naar de zoekbalk; een gekozen zoekresultaat bij Toevoegen heeft een eigen adres (#/toevoegen/boek), zodat terugswipen bij de zoekresultaten uitkomt; na toevoegen wordt dat scherm vervangen, zodat terug niet bij een al toegevoegd boek uitkomt |
| 2026-11-01 | Laadt een opgeslagen cover leeg (Safari kan het plaatje soms niet lezen), dan toont de lijst de cover van internet in plaats van meteen de beginletter (de controle voor lege Biblion-plaatjes was hier te streng) |
| 2026-11-02 | Bij elke wijziging aan een boek (sterren, recensie, status…) gaat een verse kopie van het opgeslagen coverplaatje mee: Safari kon de cover anders soms niet meer lezen nadat het boek opnieuw was weggeschreven |
| 2026-11-04 | Leesanalyse: de eerste tien dagen van een maand vraagt een kaart op het startscherm 'Je leesmaand <maand>: wil je de analyse?' (Later = over drie dagen weer). Rapport (#/analyse/jjjj-mm): boeken, bladzijden, gemiddelde sterren, tempo tegenover de drie maanden ervoor en dezelfde maand vorig jaar, wat je las, genres, leesvorm, beste boek, zinnen uit recensies, schrijvers (nieuw voor jou) en reeksen; cijfers door de app (src/analyse.js). 'Laat Claude er een verhaal van maken' via de Claude-app; de teruggeplakte tekst wordt per maand bewaard (instellingen 'leesrapporten', mee in de backup). Profielpagina: maandanalyses van de laatste twaalf maanden en 'Maak mijn leesprofiel met Claude', dat na bevestiging in Mijn lezersprofiel komt. Geen leessnelheid per boek |
| 2026-11-06 | Zoeken in de lijst ook op genre (categorie) en reeks ('thriller', 'sport', 'afdeling q') |
| 2026-11-06 | Een tik op Zoek, Toevoegen of Boeken in de balk onderin begint met een leeg zoekveld (ook als je daar al was); terugswipen vanaf een boek houdt het zoekwoord vast |
| 2026-11-06 | Stijl 'strak' (keuze A van de eigenaar, in beide apps): strakke schreefloze letter voor koppen en titels, woordmerk en rubriekskopjes in vette hoofdletters, koeler lichtgrijs, dieper groen, warmer goud, hoekigere covers; donkere weergave ongewijzigd |
| 2026-11-06 | Kleur uit de cover (src/kleur.js): de kaart 'Aan het lezen' en de bovenkant van de boekpagina krijgen een verloop in de sfeerkleur van de cover, donker genoeg voor witte letters; lukt uitlezen niet (cover van een andere website), dan het gewone groen. Boekpagina: cover groter op het gekleurde vlak, sterren en status direct eronder (status als één balk), 'Kies een cover' en 'Eigen foto' achter ⋯ rechtsboven. Covers met een lichte schaduw. Niets aan de opslag veranderd |
| 2026-11-06 | Rustigere kopjes: de rubriekskopjes op het startscherm, in de lijst en bij de statistieken in gewone letters (geen hoofdletters, geen gouden streepje erboven, geen lijn); 'Alles ›' en 'Alle nieuws ›' in grijs. Het woordmerk BOEKEN blijft zoals het was |
| 2026-11-06 | Status 'Gestopt' heet in beeld 'Niet uitgelezen' (opslag en backups ongewijzigd; Excel-import kent beide namen). Telt niet als gelezen in statistieken en maandanalyse. De tips leren ervan: tips van een schrijver die je niet uitlas gaan achteraan, die categorie zakt iets. Op de boekpagina staan de vier statussen in een blok van twee bij twee |
| 2026-11-06 | Deelkaart (src/deelkaart.js): Deel op de boekpagina toont eerst een kaart (1080×1350, jpg) met cover, sterren, titel, schrijver, de eerste zin van je recensie en 'Gelezen in <maand>', op een verloop in de kleur van de cover; getekend op de telefoon. Keuze: Deel als afbeelding (deelmenu) of Deel als tekst (zoals voorheen). Een cover van een andere website die niet in een afbeelding mag, wordt de beginletter |
| 2026-11-06 | Lijst: keuze 'Niet uitgelezen' erbij (naast Alles, Aan het lezen, Gelezen, Wil ik lezen) |
| 2026-11-06 | Jaarterugblik (#/jaar/jjjj): in december en januari vraagt een kaart op het startscherm 'Je leesjaar <jaar>' (Later = over drie dagen weer). Pagina met aantal, bladzijden, gemiddelde sterren, vergelijking met het jaar ervoor, drukste maand, staafjes per maand, vijfsterrenboeken (of beste boeken) als covers, zinnen uit recensies, genres, leesvorm, schrijvers (nieuw voor jou) en het dikste boek; niet uitgelezen boeken tellen niet mee. 'Laat Claude er een verhaal van maken' via de Claude-app; de tekst wordt bij het jaar bewaard (in 'leesrapporten' met sleutel 'jjjj', mee in de backup). Profiel: lijst Jaaroverzichten, het hele jaar door te openen |
| 2026-11-07 | Zacht leesdoel: op de profielpagina 'Leesdoel <jaar>' (niet verplicht): een aantal boeken invullen, daarna '17 van 25 boeken' met een rustige balk en 'gehaald' als het zover is; Wijzig en Geen leesdoel. Geen meldingen, geen streaks, geen 'achter op schema'. Telt zoals de jaarterugblik (niet uitgelezen telt niet mee). In de jaarterugblik één zin over het doel. Bewaard in het profiel ('leesdoelen', per jaar), mee in de backup |
| 2026-11-07 | Reeksherkenning iets ruimer: bij dezelfde schrijver mag een titel van 8 tot 11 letters één letter verschillen en een langere titel twee ('Staatsgeheimen' wordt herkend als 'Staatsgeheim', Travis Devine deel 2), alleen als er precies één deel zo dichtbij komt. Op de eigen lijst gaf dit één extra koppeling en geen verkeerde |
| 2026-11-07 | Nieuw logo (keuze van de eigenaar, in beide apps hetzelfde): een open boek in wit met een gouden boekenlegger op diep groen (#0f3d2e, goud #d9a514), in de strakke stijl. Nieuwe bestandsnamen (…-c.png) zodat telefoons het oude icoon niet uit hun geheugen halen; bron public/icons/logo.svg. Een icoon dat al op het beginscherm staat, verandert op de iPhone pas als je de app opnieuw op het beginscherm zet |
| 2026-11-07 | Instellingen en profiel compacter: backup bovenaan met de stand ('Laatste: vandaag') en twee knoppen naast elkaar, uitleg en inhoud van de backup onder 'Hoe werkt het en wat zit erin?'; Excel importeren, Excel-export, Kobo-check en Weergave als korte regels die openklappen (Weergave toont de huidige keuze). Profiel: kortere teksten, jaar- en maandoverzichten samen onder 'Terugblikken' (de jaren en de laatste drie maanden, de rest onder 'Eerdere maanden'), 'Over jou' klapt in (open zolang het nog leeg is) |
| 2026-11-07 | Toevoegen: bij Wil ik lezen en Aan het lezen meteen de keuzes 'Wacht op Kobo Plus', 'Gedownload in Kobo' en 'Papieren boek gekocht' (meer tegelijk mogelijk; bij Gelezen en Niet uitgelezen verborgen). Zelfde velden als op de boekpagina; de leesvorm volgt er zoals altijd uit |
| 2026-11-08 | Ondertitel apart in beeld: in de lijst, de rijen, de kaart 'Aan het lezen' en op de deelkaart alleen de hoofdtitel; op de boekpagina de ondertitel kleiner onder de titel. Gesplitst bij de eerste dubbele punt met spatie erna of een gedachtestreepje met spaties ('De 6:20 man' blijft heel). De opgeslagen titel verandert niet |
| 2026-11-28 | Zoeken in de lijst: tik je in het zoekveld, dan zet de app het veld bovenaan het zichtbare stuk, net onder de statusbalk, zodat het niet achter het toetsenbord (met de balk met pijltjes) verdwijnt. Tijdens het typen extra ruimte onderin, zodat dit ook bij een korte lijst lukt |
| 2026-12-04 | Boeken Wrapped: het leesjaar als schermvullende kaarten in kleur (pagina #/wrapped/jjjj), tik rechts voor de volgende en links voor de vorige, zonder bewegende overgangen. Kaarten: intro, aantal boeken en bladzijden (met vorig jaar), drukste maand met staafjes, topgenre in procenten, meest gelezen schrijver en nieuwe schrijvers, dikste boek en leesvorm, vijfsterrenboeken met covers en gemiddelde sterren, lezerstype (op het topgenre; breed gelezen = 'De alleslezer') en een samenvatting als afbeelding om te delen. De jaarkaart op het startscherm opent Wrapped; op de pagina Je leesjaar staat een knop. Alles op de telefoon, geen dienst |
