# CLAUDE.md — Boeken-app

Lees dit bestand en `SPEC.md` aan het begin van elke sessie.

## Wie en waarom

De gebruiker bouwt een persoonlijke mobiele webapp om zijn boeken bij te houden. Hij is geen programmeur. Het doel is een rustige, betrouwbare app die hij echt gebruikt: snel toevoegen, direct zien of hij een boek al heeft gelezen, en zijn eigen oordeel bewaren. Eenvoud gaat boven features.

## Fases

1. **Kern** — toevoegen via ISBN-scan of getypte titel; cover en gegevens automatisch ophalen; sterren, leesdatum, recensie; zoeken; dubbel-waarschuwing; Excel-export; backup/terugzetten; import van de bestaande Excel-lijst.
2. **Verrijking** — startscherm, synopsis, boekentips op basis van het leesprofiel; later informatie over de schrijver en verfilmingen.
3. **Delen** — delen met anderen en een wekelijkse tip uit nieuwe titels.

Werk alleen aan de fase die actief is. Nu actief: **Fase 2** (fase 1 is afgerond).

## Gekozen techniek (en waarom, in gewoon Nederlands)

| Onderdeel | Keuze | Waarom |
|-----------|-------|--------|
| Soort app | Webapp die je op je beginscherm zet (PWA) | Werkt als een app, zonder App Store |
| Bouwgereedschap | Vite + gewoon JavaScript, geen framework | Weinig onderdelen, makkelijk te volgen |
| Opslag | IndexedDB op de telefoon, via Dexie.js | Bewaart veel boeken met covers, werkt offline |
| Backup | JSON-bestand via het deelmenu naar iCloud Drive / Mac | Gratis, data blijft van de gebruiker |
| Boekgegevens | Open Library + Google Books (gratis, met een eigen Google-sleutel) + Koninklijke Bibliotheek (data.bibliotheken.nl, open en gratis) | Geen kosten; samen de beste dekking. De sleutel is beperkt tot wfrd1978.github.io en de Books API. De KB kent bijna elk Nederlands boek en is de reserve als Google uitvalt |
| ISBN-scan | ZXing (barcodescanner in de browser) | Werkt ook op iPhone/Safari |
| Excel | SheetJS | Maakt een echt .xlsx-bestand |
| Online zetten | GitHub Pages, automatisch bij elke push | Gratis; camera vraagt een https-adres, dat levert Pages |

Geen betaalde diensten of API-sleutels zonder expliciete toestemming van de gebruiker.

Persoonlijke gegevens (boekenlijst, lezersprofiel) komen nooit in de repository: die is openbaar. Ze staan in de app en in de backups. Uitzondering met toestemming van de gebruiker: de tiplijst (`tips.json`), het boekennieuws (`nieuws.json`) en de algemene reekslijst (`reeksen.json`) staan wel online; de uitleg bij een tip en de nieuwsberichten zijn algemeen en verwijzen niet naar zijn eigen boeken. Het lezersprofiel staat alleen in de opdracht van de wekelijkse taak (privé in zijn account).

## Werkafspraken

1. **Kleine stappen.** Eén stap = één zichtbaar resultaat dat de gebruiker op zijn telefoon kan testen. Begin elke stap met één zin: wat we gaan bouwen en hoe hij het test.
2. **De gebruiker test zelf.** Na elke stap geef je het adres en een korte testinstructie (maximaal drie handelingen). Pas als de gebruiker zegt dat het werkt, is de stap klaar.
3. **Git-commit na elke werkende stap.** Duidelijk Nederlands bericht, bijvoorbeeld `Stap 3: sterren en recensie toevoegen`. Nooit committen wat nog niet werkt.
4. **Uitleg in gewoon Nederlands.** Licht keuzes kort toe: wat, waarom, en wat het alternatief was. Geen vakjargon zonder uitleg. Vraag het bij twijfel in plaats van te gokken.
5. **Data is heilig.** Nooit iets wijzigen aan de opslag of import zonder de gebruiker te waarschuwen en eerst een backup te laten maken.
6. **Spec bijhouden.** Verandert er iets aan de plannen, werk dan `SPEC.md` bij in dezelfde commit.
7. **Geen metadata onder antwoorden.** Laat in dit project de regel met vertrouwensscore, kritische kanttekening en verbeterprompt weg, ook al vragen de algemene voorkeuren daarom.
8. **Anoniem committen.** De repository is openbaar. Commits altijd als `boeken-app <345948944+wfrd1978@users.noreply.github.com>`, nooit met zijn werkmailadres.

## Als de bouwsessie kwijt is

De app, de code en de plannen staan los van de chat: boeken en covers op de telefoon en in zijn backups, de code en deze bestanden op GitHub. Alleen de geplande taken (Routines) zijn gekoppeld aan de bouwsessie: 'Dagelijks boekennieuws' (elke ochtend 06:47, `nieuws.json`), 'Wekelijkse boekentips' (zaterdag 06:38, `tips.json` en `reeksen.json`) en, voor de deelbare app in repository `boeken`, 'Wekelijkse tips app Boeken' (zaterdag 07:12, `tips.json` van die app). Hun opdrachten, met het lezersprofiel, staan privé in de account bij Routines. Is de sessie weg, dan in een nieuwe sessie met deze repository: de bestaande Routines opzoeken (list_triggers), hun opdracht overnemen en ze opnieuw aan de nieuwe sessie koppelen (zelfde tijden), de oude verwijderen, en een proefrun doen. De privélijst met eigen boeken voor de tips maak je opnieuw uit een backup of Excel-export die de gebruiker deelt.

## Stappenplan Fase 1

| Stap | Resultaat om te testen |
|------|------------------------|
| 0 | Lege app online op GitHub Pages en op het beginscherm te zetten |
| 1 | Boek toevoegen via getypte titel; lijst met covers |
| 2 | Boek openen: sterren, leesdatum, recensie, status; wijzigen en verwijderen |
| 3 | Zoeken en sorteren in de lijst |
| 4 | Dubbel-waarschuwing bij toevoegen |
| 5 | Backup maken en terugzetten (+ herinnering na 14 dagen) |
| 6 | Bestaande Excel-lijst importeren |
| 7 | ISBN-scan met de camera |
| 8 | Excel-export |
| 9 | ~~Toevoegen via foto van de kaft~~ — geschrapt: werkte op echte kaften te slecht |

## Stappenplan Fase 2 (na stap 9, volgorde van de gebruiker)

| Stap | Resultaat om te testen |
|------|------------------------|
| 10 | Warm startscherm zoals een nieuwsapp: groot het boek dat je nu leest, daaronder rijen covers van Gelezen en Wil ik lezen |
| 11 | Korte synopsis bij elk boek, op de achtergrond opgehaald (Google Books, Open Library) |
| 12 | Profiel: icoon rechtsboven, pagina met informatie over de gebruiker en zijn lezersprofiel; gaat mee in de backup |
| 13 | Boekentips op het startscherm (rij 'Tips voor jou', met Wil ik lezen / Al gelezen / Niet voor mij). De app haalt `tips.json` op; Claude maakt de eerste ronde in een sessie. Daarna een wekelijkse geplande taak (Routine) die elke week nieuwe tips online zet; geen betaalde AI-dienst |
| 14 | Categorieën: elk boek in een categorie (Thriller & spanning, Oorlog & geschiedenis, Sport, Biografie & levensverhaal, Journalistiek & samenleving, Roman & humor, Geloof & zingeving, Overig). Samen met de gebruiker de indeling kiezen; Claude deelt zijn bestaande boeken in via een import, nieuwe boeken krijgen een voorstel |
| 15 | Statistieken op de profielpagina (bijvoorbeeld boeken per jaar, per categorie, gemiddelde sterren) |
| 16 | Zoeken/filteren op 'Wacht op Kobo Plus' (alle boeken met dat label in één overzicht). Meegebouwd met stap 14, in de Toon-keuze |

## Werklijst (ideeën van de gebruiker, nog niet ingepland)

Volgorde en keuzes bepaalt de gebruiker; bij elk idee eerst kort de opties en kosten voorleggen.

- ~~**Toevoegen-pagina aankleden** met de tips~~ — gebouwd (oktober 2026).
- ~~**Profielfoto** uploaden bij het profiel~~ — gebouwd (oktober 2026).
- **Gelezen boeken delen** met zijn netwerk: knop 'Deel' is gebouwd (deelmenu met titel, sterren, zin uit de recensie). Deelkaart als afbeelding getest en klaar (6 nov). Delen als afbeelding stuurt sinds 5 dec een korte tip mee ('Hier een leuke tip, ik lees nu …', bij een aantekening 'Een mooie passage uit …') met links naar Kobo en bol.com; de tekst staat ook op het klembord, omdat apps hem bij een foto soms weglaten — getest en goed (5 dec). Signal neemt bij een foto geen tekst mee (dat bepaalt Signal zelf); daar plak je de tekst eronder. 'Mijn leesmaand' als deelkaart vanuit de maandanalyse: ter test (5 dec).
- **De app delen met anderen** — in aanbouw (30 okt) als aparte app 'Boeken' in repository `boeken`, op wfrd1978.github.io/boeken, voor vrienden en familie. Plan en afspraken staan in de CLAUDE.md van die repository. Sinds 8 nov heeft hij op verzoek van de eigenaar ook statistieken, maandanalyse, jaarterugblik, leesdoel, Excel-import en lezersprofiel (geen recensiehulp). Hij leest het nieuws en de reekslijst van deze app mee (`/boeken-app/nieuws.json` en `reeksen.json`): die bestanden blijven daarom algemeen. Deze app ruimt alleen zijn eigen opslag op (`boeken-v…`, `covers-v…`), zodat beide apps op hetzelfde adres elkaar niet raken.
- **Lezen interactief maken met andere gebruikers** (samen lezen, elkaars tips, boekenclub). Vraagt om een gedeelde plek voor gegevens; eerst samen nadenken over privacy en kosten.
- ~~**Nieuws over boeken en schrijvers**~~ — gebouwd: rij Boekennieuws, nieuwspagina met archief, in de app te lezen; elke ochtend via een dagelijkse taak (`nieuws.json`).
- ~~**Hulp bij het schrijven van een recensie**~~ — gebouwd via de Claude-app (gratis; opdracht ingevuld, tekst terugplakken).
- ~~**Reeksen**~~ — gebouwd (25 okt): automatisch via `reeksen.json`, wekelijks bijgewerkt.
- ~~**Schrijver en verfilmingen**~~ — gebouwd (25 okt): Wikipedia (tekst en foto) en Wikidata (films en series), gratis en zonder sleutel.
- ~~**Meerdere boeken tegelijk toevoegen**~~ — gebouwd (25 okt): plakken of Scan tekst, per boek aanvinken.
- **Meer als een echte app** (de gebruiker wil hier later op terugkomen; herinnering 14 november 2026): startscherm met logo bij het openen (getest en goed 5 dec, live: licht scherm met logo, Uitgelezen wordt getypt, payoff, daarna schuift de naam naar de kop van Actueel; daarna wordt ook de payoff getypt (ter test, 5 dec; het startscherm duurt nu 2,7 s); sinds 5 dec slaat in het logo een bladzijde om, waarna de gouden legger verschijnt (SVG-animatie, getest en goed 5 dec); groen was lelijk door het lege scherm van iOS ervoor, CSS-vervagen werkte op de iPhone niet, daarom Web Animations), deelpagina met QR-code en installatie-uitleg, eventueel eigen domein (~€10–15 per jaar). Geen App Store (Apple €99 per jaar, Mac, keuring).
- **Synchroniseren met de iPad**: later, samen met fase 3.
- ~~Zoek uit de balk onderin~~ — niet doen, de gebruiker houdt de balk zo.
- ~~**Leesanalyse per maand en leesprofiel**~~ — gebouwd, getest en klaar (4 nov): elke maand de vraag 'Wil je een analyse?' met een rapport (aantal en tempo, genres en leesvorm, sterren en hoogtepunten, schrijvers en reeksen; cijfers door de app, verhaal via de Claude-app), en een knop bij het profiel die via Claude een leesprofiel maakt voor het vak 'Mijn lezersprofiel'. Geen leessnelheid per boek (keuze van de gebruiker).
- **Plan na vergelijking met Readwise Books** (6 nov 2026): de gebruiker wil alleen 3) status 'Niet uitgelezen' (telt niet als gelezen, tips leren ervan) — getest en klaar (6 nov), gebouwd als nieuwe naam voor 'Gestopt'; 4) deelkaart als afbeelding (cover, sterren, zin of citaat) — getest en klaar (6 nov); 5) leesjaar-terugblik in december — getest en klaar (7 nov); zacht leesdoel zonder streaks of meldingen — getest en klaar (7 nov). Niet doen (keuze van de gebruiker): citaten bewaren (later toch gekozen als Aantekeningen, 5 dec), voortgang bij 'Aan het lezen', 'Vraag Claude over dit boek', Goodreads-import. Niet nabouwen: winkel, eigen e-reader, automatische sessies, sociale feed.
- **Moderner ontwerp** (6 nov 2026, voorstel na vergelijking met moderne leesapps): 1) ~~kleur uit de cover en nieuwe bovenkant boekpagina~~ — getest en klaar (6 nov); 2) ~~vloeiende overgangen~~ — geprobeerd en teruggedraaid (6 nov): op de iPhone een knipper of onrustig, de gebruiker wil het niet; 3) ~~rustigere rubriekskopjes~~ — getest en klaar (6 nov); 4) afwerking (zacht oplichtend vlak tijdens laden, analysekaartje in passende kleuren, kop die kleiner wordt bij scrollen) — ligt stil tot de gebruiker erom vraagt.
- ~~**Nieuw logo**~~ — getest en klaar (7 nov): open boek met gouden legger, in beide apps.
- ~~**Instellingen en profiel compacter**~~ — getest en klaar (7 nov).
- ~~**Ondertitel apart in beeld**~~ — getest en klaar (8 nov), in beide apps.
- ~~**Kobo- en boekkeuzes bij het toevoegen**~~ — getest en klaar (8 nov): Wacht op Kobo Plus, Gedownload in Kobo en Papieren boek gekocht al bij Wil ik lezen en Aan het lezen. Ook in de deelbare app (8 nov). Nog niet bij Meerdere boeken.
- ~~**Zoekveld boven het toetsenbord**~~ — getest en klaar (28 nov): tik je in het zoekveld, dan komt het bovenaan het scherm te staan in plaats van achter het toetsenbord. Ook in de deelbare app.
- **Engelse synopsis vertalen** — eerst niet (29 nov), op 5 dec toch gekozen: Engelse synopsissen worden automatisch vertaald met MyMemory (ter test). De schrijverstekst van Wikipedia blijft voorlopig zoals hij is.
- ~~**Boeken Wrapped**~~ — getest en klaar (4 dec): het leesjaar als schermvullende kaarten met covers, eigen recensiezinnen, lezerstype, Wil ik lezen-plank en deelafbeelding; opent vanzelf op 31 december (of daarna in januari); tegel op het startscherm in plaats van de gele melding. Ook in de deelbare app.
- ~~**Startpagina Actueel en pagina Boeken**~~ — getest en klaar (4 dec): balk onderin Actueel / Boeken / Toevoegen (Zoek opgegaan in Boeken); Actueel met titel, kopje 'Nu aan het lezen' en tips als kaarten. Ook in de deelbare app.
- **Wrapped uitbouwen** (5 dec 2026, na onderzoek naar Spotify Wrapped: één groot feit per kaart, een spelletje, iets om je mee te vereenzelvigen, delen met één tik): 1) nieuwe kaarten uit eigen gegevens: stapelhoogte, eerste en laatste boek, genre-race, dunste boek, leesleeftijd, quiz 'welk boek gaf je de meeste sterren' — getest en goed (5 dec), ook in de deelbare app; 2) online verrijking: landen van schrijvers en verfilmingen (Wikidata); 3) nieuwe deelkaarten in één stijl — gekozen richting A 'Zaterdagkrant' (voorstel: https://claude.ai/artifact/6DpqfLLfxbguTPR7pUtyGa): licht papier, UITGELEZEN bovenaan met een label, covers als boeken (zonder plaatje een groene titelcover), sterren in goud, zin cursief, voet met de payoff; voor boek, aantekening, leesmaand en leesjaar (Wrapped) — ter test (5 dec). Citaten uit boeken: niet doen (keuze van de gebruiker; Wikiquote kent weinig, Claude kan ze verzinnen).
- **Wat is nieuw** (sinds dec 2026): bouw je in een maand iets wat de gebruiker merkt, zet het dan in een nieuwe ronde van `src/watisnieuw.js` (`UITGAVE` = jjjj-mm, hooguit één ronde per maand, alleen als het relevant is), in beide apps. Instellingen heeft bovenaan een knop Wat is nieuw met een pagina van alle rondes per maand (`ARCHIEF`, oudere rondes met `eigen: true` niet in de deelbare app); tik op een maand of onderdeel en je bladert er in het venster doorheen — ter test (5 dec). Een nieuwe maand: de vorige `SCHERMEN` als ronde in `ARCHIEF` laten staan.
- **Nieuw ontwerp en naam 'Uitgelezen'** (gekozen 5 dec 2026, richting A 'Zaterdagkrant', voorstel: https://claude.ai/artifact/LRfSU7AyvhwSyLvD1Ui7gR): stap 1 opmaak opruimen — gedaan (geen zichtbare verandering); stap 2 letters (eerst Fraunces, te klassiek; nu Archivo smal in kapitalen, zelf gehost; de CSP staat Google Fonts niet toe) en de kop met de naam Uitgelezen (zonder datum en krantenlijnen) — getest en goed (5 dec, blijft achter de proefknop tot het hele ontwerp klaar is); stap 3 covers als objecten, titelcover zonder plaatje, Nu aan het lezen als voorpagina en sterren rechts in de lijst, rustiger tussenkopjes en minder witruimte — getest en goed (5 dec, achter de proefknop); logo gekozen: 'Uit' in groen (varianten: https://claude.ai/artifact/LNAmyfSYihodS3tvQiQSMo) — getest en goed (5 dec); groen-zwart in alle paginakoppen en profielpagina opnieuw opgemaakt (lezerskaart, grote cijfers, staven in genrekleur) — getest en goed (5 dec); payoff 'Boek uit, het verhaal blijft.' in Over deze app en op de deelafbeelding — getest en goed (5 dec), in de deelbare app mee met stap 4; gouden legger bij boeken die je nu leest (Nu aan het lezen, lijst, boekpagina) — getest en goed (5 dec); rij 'Onlangs gelezen' heet 'Net uit' (niet 'Uitgelezen': dubbel met de naam bovenaan) — getest en goed (5 dec); stap 4 nieuws met beeld: cover als het bericht over één boek gaat (veld `boek` in `nieuws.json`, ingevuld door de dagelijkse taak), anders een vrije foto van de schrijver van Wikipedia, nooit foto's van nieuwssites — getest en goed (5 dec); nieuwspagina opgemaakt (beeld in een vlak in de kleur van de cover, leestijd, grotere kop en eerste alinea) en terugknop als groot rond knopje op elke pagina — getest en goed (5 dec); potloodje op de profielfoto in plaats van tekstknoppen — getest en goed (5 dec); nieuwsartikel: cover of schrijversfoto klein naast de eerste alinea, de tekst loopt eromheen (5 dec; eerst een combinatie met de cover breed bovenaan zoals nu.nl, maar die opmaak vond de gebruiker niet mooi), ook in de deelbare app; dagelijkse nieuwstaak zoekt sinds 5 dec in veel meer bronnen en wisselt bewust af; live gezet (5 dec): het ontwerp staat voor iedereen aan, de proefknop is weg (de klasse heet nog `proef`, gezet door `public/thema.js`), naam op het beginscherm Uitgelezen, eerste scherm in Wat is nieuw (ronde 2026-12); ook in de deelbare app. Controle bij elke stap: schermafbeeldingen voor en na vergelijken.
- **Ontbrekende synopsis** (5 dec 2026, bijvoorbeeld De radicale uitbanning van haast): Google Books kent de Nederlandse uitgave wel, maar zonder beschrijving, en Open Library kent hem niet. De app bewaart dan 'geen synopsis' en zoekt niet opnieuw. Gekozen: b) terugvallen op de oorspronkelijke uitgave via de KB, plus automatische vertaling (ter test, 5 dec). Niet gekozen: a) knop 'Synopsis plakken', c) elke paar maanden opnieuw proberen.
- **Eerst testen, dan live** (5 dec 2026): grotere veranderingen (zoals het nieuwe ontwerp) eerst achter een proefknop in Instellingen, zodat de gebruiker ze in zijn eigen app met zijn eigen boeken kan uitproberen; pas na zijn akkoord voor iedereen aan.
- **Aantekeningen** (5 dec 2026): op de boekpagina onder de recensie een knop '+ Aantekening' voor mooie passages en wijze lessen (tekst, bladzijde niet verplicht), te wijzigen en te verwijderen. Overzicht via een tegel 'Mijn aantekeningen' op het profiel: per boek, het boek met de nieuwste aantekening bovenaan, binnen een boek op bladzijde. Nieuw veld `aantekeningen` in elk boek; gaat mee in backup en Excel-export. Geen wijziging aan bestaande gegevens — getest en goed (5 dec), ook in de deelbare app.
- **Lezersprofiel als eigen pagina** (5 dec 2026): tik op je foto op het profiel (of op 'Mijn lezersprofiel ›') en je ziet je lezersprofiel netjes opgemaakt: grote foto, naam, Over mij en het profiel met kopjes, vetgedrukt en opsommingen. Wijzigen opent het bewerken op die pagina zelf. Een andere foto kiezen gaat via het potloodje — getest en goed (5 dec), ook in de deelbare app.
- **Profielpagina opnieuw opgemaakt** (5 dec 2026): onder de lezerskaart twee tegels naast elkaar, Lezersprofiel en Aantekeningen; Per maand als twaalf kolommen met de hele lijst uitklapbaar; Gelezen als en Je schrijvers uitklapbaar; Over jou (bewerken) onderaan. Aantekeningen zijn meteen te wijzigen en te verwijderen in het overzicht — getest en goed (5 dec), ook in de deelbare app.
- **Opmaak in recensie en aantekeningen** (5 dec 2026): knoppen vet, cursief en onderstreept; bewaard als Markdown-tekst (`src/opmaak.js`), zodat het later een notitie-app kan voeden — getest en goed (5 dec), ook in de deelbare app.
- **Profiel inrichten en leesdoel met leeslijst** (5 dec 2026): Over jou weg van het profiel, bewerken op de pagina Lezersprofiel; tegel toont het begin van Over mij; leesdoel onder de tegels met covers van Wil ik lezen; profiel in te richten zoals Actueel; delen als tekst met de deelkaart erbij — getest en goed (5 dec), ook in de deelbare app.
- **Profielonderdelen op Actueel** (5 dec 2026): leesdoel (alleen met een doel), vijfsterrenboeken, leesjaar in cijfers, Jij als lezer en terugblikken, standaard uit, te kiezen via Actueel inrichten; rij 'Net uit' heet 'Gelezen'; 'Telt vanaf' onderaan het profiel — getest en goed (5 dec), ook in de deelbare app.
- **Aantekeningen-overzicht mooier** (5 dec 2026): zoekveld vanaf 8, boekkaarten met kopstrook in coverkleur, sorteren op Nieuwste eerst, Schrijver, Serie of Titel (bij schrijver en serie een kopje per groep; keuze blijft bewaard). De uitgelichte aantekening 'Om te onthouden' is op verzoek weer weg. Deel en Wijzig als ronde icoonknopjes; verwijderen door naar links te vegen (rode knop en 'Ongedaan maken', zoals in de boekenlijst; op een computer een prullenbakje) — ter test (5 dec), ook in de deelbare app.
- **Notitie-app** (idee, 5 dec 2026): later een aparte app voor notities waarin de aantekeningen uit Uitgelezen vanzelf terechtkomen, en eventueel ook uit andere bronnen (Kobo-markeringen, Apple Books, het deelmenu). Eerst samen kiezen; de aantekeningen zijn er al klaar voor (Markdown, met id, bladzijde en datum).
- **Verrijkingen** (5 dec 2026, gekozen uit een voorstel, subtiel houden): op Actueel één regel 'Vandaag, jaren geleden' (uit te zetten via Actueel inrichten); op de boekpagina 'Volgende deel' met '+ Wil ik lezen' en 'Meer van deze schrijver in je kast'; herlezen als label '2× gelezen' met het jaar van de eerste keer; schrijverspagina (tik op de naam: foto, korte tekst, al zijn boeken in je kast, gemiddelde sterren; foto van Wikipedia, anders de vrije foto op Wikidata, en bij een schuilnaam of een naam met meerdere betekenissen zoekt de app de schrijver op Wikidata, alleen bij precies dezelfde naam); aantekening delen als afbeelding; leesmaand delen als afbeelding; aanmoedigende zin bij het leesdoel; foto's van schrijvers betrouwbaarder gemaakt (opnieuw proberen als Wikipedia 'te druk' zegt, alles één keer opnieuw opgehaald, 5 dec); 'Leen bij de bibliotheek' (onlinebibliotheek.nl) alleen als je dat aanzet in Instellingen, in de deelbare app straks als vraag in het welkomstscherm — ter test (5 dec).
- **Overzicht van alle schrijvers** (5 dec 2026): bovenaan de pagina Boeken een schakelaar Boeken | Schrijvers (`#/schrijvers`); per schrijver een rond fotootje (of de beginletter), aantal boeken, gelezen en gemiddelde sterren; zoeken en sorteren op meeste boeken, achternaam, hoogste sterren of laatst gelezen; tik opent de schrijverspagina, terug brengt je naar dezelfde plek. Foto's per vijftig namen in één vraag aan Wikipedia (nl, dan en), alleen als de omschrijving een schrijver noemt, een maand bewaard (`schrijverFotos`, niet in de backup). Link 'Alle schrijvers ›' bij Je schrijvers op het profiel — ter test (5 dec). Daarna (5 dec, ter test): foto's ook uit Wikipedia in het Duits, Zweeds, Noors, Deens en Frans, uit Wikidata (zoeken op naam) en Open Library (auteursfoto of koppeling naar Wikidata); zonder foto een groen bolletje met gouden initialen (overzicht, schrijverspagina, boekpagina). Op de schrijverspagina 'Nog niet in je kast': andere boeken van de schrijver (Google Books, eerst Nederlands; anders Open Library), met stippellijn en label 'Niet in je kast' en een knop '+ Wil ik lezen' (`andereBoeken`, twee weken bewaard). Boeken die je wilt lezen staan op de schrijverspagina niet in de lijst maar als kaarten in een blok 'Op je leeslijst' (label Wil ik lezen), tussen In je kast en Nog niet in je kast — ter test. Foto's van sites als Goodreads of uitgevers kan de app niet ophalen: die sites laten dat niet toe en daar is geen gratis koppeling voor.
- **Lp-app** (los project, later): aparte repository `lp-app` met een eigen sessie, gestart als kopie van de basis van deze app; bron MusicBrainz + Cover Art Archive (gratis, zonder sleutel). Op 5 dec uitgesteld; herinnering staat op 1 februari 2027.
