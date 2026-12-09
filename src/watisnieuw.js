// Wat is nieuw: één keer na een update een venster met een paar schermen om opzij te vegen,
// zoals in de Kijkwijzer. Hooguit één ronde per maand, en alleen als er echt iets nieuws is:
// verander dan UITGAVE (jjjj-mm) en de schermen. Wie de vorige ronde al zag, krijgt de nieuwe
// één keer. Nieuwe gebruikers (nog geen boeken) krijgen hem niet. Altijd terug te zien via
// Instellingen › Wat is nieuw, met alle eerdere rondes.
export const UITGAVE = '2026-12';
const SLEUTEL = 'watIsNieuwGezien';
// Halverwege de maand kwam er veel bij. VERSIE telt dan door ('2026-12b'): wie de ronde van
// december al zag, krijgt één keer alleen de nieuwe schermen (NIEUW); in het archief blijft het één maand.
export const VERSIE = '2026-12b';

// Erbij gekomen sinds de ronde van december (6–9 december).
export const NIEUW = [
  {
    label: 'De Bijbel',
    titel: 'De Bijbel in twee jaar',
    tekst: 'Elke dag een gedeelte uit het Oude en het Nieuwe Testament, met Groot Nieuws Radio. Het kaartje bovenaan Actueel kleurt mee met het moment van de dag. <b>Lees</b> het in de app of <b>luister</b> naar de podcast, en vink de dag af. Begin wanneer je wilt; mis je een dag, dan ga je gewoon verder.',
    waar: 'Bovenaan Actueel',
    beeld: symbool('<span style="font: 900 64px/1 Georgia, serif; color: #f3cf6e">✦</span>', 'Dag 5 van 730'),
    kleur: ['#24456b', '#0b1626'],
  },
  {
    label: 'De Bijbel',
    titel: 'Lees in je eigen vertaling',
    tekst: 'Laad je Bijbel als <b>e-book</b> in, of meer dan één: NBV, BGT, BasisBijbel. Wissel met het knopje bovenin de lezer. De kaften staan als stapeltje in je boekenlijst, en met <b>terugvegen</b> sluit je de lezer.',
    waar: 'Instellingen › Bijbel, en via Boeken › De Bijbel',
    beeld: symbool('<span class="wn-stapel"><i style="--c:#1d5a43"></i><i style="--c:#7a6440"></i><i style="--c:#2f6f8f"></i></span>', 'NBV · BGT · BB'),
    kleur: ['#1d5a43', '#0b2219'],
  },
  {
    label: 'De Bijbel',
    titel: 'Aantekeningen bij een vers',
    tekst: 'Tik op een of meer verzen en schrijf erbij wat je raakt. Deel het als kaart met het vers in sierschrift, op een <b>sterrenhemel</b>, gras, zee of waterlelies.',
    waar: 'In de Bijbellezer',
    beeld: symbool('<span style="font: 900 72px/1 Georgia, serif; color: #f3cf6e">❝</span>', 'Psalm 23:1'),
    kleur: ['#2b2f5a', '#0c0e22'],
  },
  {
    label: 'Leesplan',
    titel: 'Je statistieken en je Bijbelmaand',
    tekst: 'Op de pagina <b>Leesplan</b> zie je hoe je las: in de app, geluisterd of elders, in welke vertaling, hoeveel <b>minuten</b> je luisterde en ongeveer hoeveel <b>bladzijden</b> je las. Elke nieuwe maand krijg je één keer een overzicht van de maand ervoor.',
    waar: 'Leesplan › Statistieken',
    beeld: symbool('<span style="font: 900 64px/1 Georgia, serif; color: #f3cf6e">21</span>', 'minuten geluisterd'),
    kleur: ['#6e4710', '#1b1204'],
  },
  {
    label: 'Aantekeningen',
    titel: 'Schrijven zoals in Notities',
    tekst: 'Een aantekening schrijf je nu op een eigen, rustig vel. De knoppen voor <b>vet</b>, <i>cursief</i> en <u>onderstreept</u> staan vast boven het toetsenbord. Delen kan meteen vanuit het schrijfscherm.',
    waar: 'Bij elk boek en in de Bijbellezer',
    beeld: symbool('<span style="font: 900 64px/1 Georgia, serif; color: #f3cf6e">✎</span>', '<b>B</b> &nbsp; <i>I</i> &nbsp; <u>U</u> &nbsp; Klaar'),
    kleur: ['#8a6a24', '#2b1f08'],
  },
  {
    label: 'Boeken',
    titel: 'Boeken, Schrijvers, Aantekeningen',
    tekst: 'Bovenaan Boeken staat een balk met drie knoppen. Al je aantekeningen, uit boeken en uit de Bijbel, vind je zo naast je boeken en schrijvers. Sorteer ze met de knopjes, verwijder met het prullenbakje of door te vegen.',
    waar: 'Bovenaan Boeken',
    beeld: `
      <div class="wn-schets wn-balk">
        <span>▥<small>Boeken</small></span><span>☺<small>Schrijvers</small></span><span class="aan">✎<small>Aantekeningen</small></span>
      </div>`,
    kleur: ['#2a6b52', '#0b2219'],
  },
  {
    label: 'Je boeken',
    titel: 'Meer boeken met een synopsis',
    tekst: 'De app zoekt nu ook bij <b>Apple Books</b> naar de flaptekst, en vertaalt synopsissen in het Frans, Duits, Spaans en meer. Nog boeken zonder? In Instellingen staat <b>Zoek de ontbrekende synopsissen</b>.',
    waar: 'Instellingen › Covers en synopsis',
    beeld: symbool('<span style="font: 900 64px/1 Georgia, serif; color: #f3cf6e">¶</span>', 'Waar gaat het over?'),
    kleur: ['#34505e', '#0f1a20'],
  },
  {
    label: 'Terugblikken',
    titel: 'Ook op het scherm',
    tekst: 'Boeken Wrapped laat zien welke boeken van dit jaar <b>verfilmd</b> zijn. Op je profiel staan je laatste maanden en jaren nu als kaarten, en bij een schrijver zie je eerst de <b>Nederlandse uitgaven</b> die nog niet in je kast staan.',
    waar: 'Wrapped, Profiel en de schrijverspagina',
    beeld: symbool('<span style="font: 900 64px/1 Georgia, serif; color: #f3cf6e">▶</span>', 'Ook op het scherm'),
    kleur: ['#7a3d2a', '#22100a'],
  },
];

// De schermen. 'beeld' is een kleine nagebouwde schets van het onderdeel (geen echte gegevens).
export const SCHERMEN = [
  ...NIEUW,
  {
    label: 'Nieuw ontwerp',
    titel: 'Boeken heet nu Uitgelezen',
    tekst: 'Een nieuwe naam en een eigen gezicht: stoere koppen, covers als echte boeken en een gouden legger bij wat je nu leest. Het nieuws heeft beeld en terug gaat met een groot rond knopje linksboven.',
    waar: 'Overal in de app',
    beeld: `
      <div class="wn-schets wn-merk">
        <strong><span>Uit</span>gelezen</strong>
        <small>Het verhaal blijft.</small>
      </div>`,
    kleur: ['#1d5a43', '#0b2219'],
  },
  {
    label: 'Actueel',
    titel: 'Een rustige nieuwe start',
    tekst: 'Onderin staan nu <b>Actueel</b>, <b>Boeken</b> en <b>Toevoegen</b>. Op Actueel zie je wat je nu leest, het nieuws en tips. Al je boeken, met zoeken bovenaan, staan bij Boeken.',
    waar: 'In de balk onderin',
    beeld: `
      <div class="wn-schets wn-balk">
        <span class="aan">⌂<small>Actueel</small></span><span>▥<small>Boeken</small></span><span>+<small>Toevoegen</small></span>
      </div>`,
    kleur: ['#2a6b52', '#0b2219'],
  },
  {
    label: 'Actueel',
    titel: 'Richt Actueel zelf in',
    tekst: 'Onderaan Actueel staat <b>Actueel inrichten</b>. Zet blokken aan of uit, en houd <b>⠿</b> vast om een blok met je vinger naar een andere plek te slepen.',
    waar: 'Onderaan Actueel',
    beeld: `
      <div class="wn-schets wn-inrichten">
        <div class="wn-rij wn-opgetild"><i class="wn-knop aan"></i><span>Tips voor jou</span><b>⠿</b></div>
        <div class="wn-rij"><i class="wn-knop aan"></i><span>Nu aan het lezen</span><b>⠿</b></div>
        <div class="wn-rij"><i class="wn-knop"></i><span>Boekennieuws</span><b>⠿</b></div>
      </div>`,
    kleur: ['#3c4f7d', '#141c31'],
  },
  {
    label: 'Tips',
    titel: 'Elke keer andere tips',
    tekst: 'Tips zijn nu <b>kaarten</b> in de kleur van hun genre. Bij elke keer openen kiest de app een <b>nieuwe greep</b> uit wat het best bij je past. Tik op een kaart voor Wil ik lezen of Niet voor mij.',
    waar: 'Op Actueel, bij Tips voor jou',
    beeld: `
      <div class="wn-schets wn-tips">
        <div class="wn-tip" style="--c:#8e3b46"><i></i><span></span></div>
        <div class="wn-tip" style="--c:#2f6f8f"><i></i><span></span></div>
      </div>`,
    kleur: ['#8e3b46', '#3a1218'],
  },
  {
    label: 'Boeken Wrapped',
    titel: 'Je leesjaar in kaarten',
    tekst: 'Op <b>31 december</b> opent je leesjaar vanzelf: je mooiste boeken, zinnen uit je eigen recensies, je lezerstype en wat er nog op je wacht. Nu al kijken? Tik op de tegel bovenaan Actueel.',
    waar: 'Bovenaan Actueel, en via Profiel › Terugblikken',
    beeld: '<div class="wn-schets wn-wrapped"><small>Boeken Wrapped</small><strong>2026</strong></div>',
    kleur: ['#6e4710', '#1b1204'],
  },
  {
    label: 'Boeken Wrapped',
    titel: 'Wrapped is rijker',
    tekst: 'Nieuwe kaarten: hoe hoog je boeken <b>opgestapeld</b> zijn, je eerste en laatste boek, de <b>genre-race</b> door het jaar, hoe oud je boeken gemiddeld zijn en een <b>quiz</b>: welk boek gaf je de meeste sterren?',
    waar: 'In Boeken Wrapped',
    beeld: symbool('<span class="wn-stapel"><i style="--c:#8e3b46"></i><i style="--c:#2f6f8f"></i><i style="--c:#7a6440"></i><i style="--c:#5f7f4f"></i></span>', 'Bijna zo hoog als een voordeur'),
    kleur: ['#7a3d2a', '#22100a'],
  },
  {
    label: 'Boekennieuws',
    titel: 'Nieuws met beeld',
    tekst: 'Bij elk bericht staat een beeld <b>naast de tekst</b>: de cover als het over één boek gaat, anders een foto van de schrijver. Het nieuws komt uit <b>veel meer bronnen</b>.',
    waar: 'Op Actueel, bij Boekennieuws',
    beeld: symbool('<span class="wn-krant"><i></i><b></b><b></b><b></b></span>', 'Elke ochtend vers'),
    kleur: ['#34505e', '#0f1a20'],
  },
  {
    label: 'Aantekeningen',
    titel: 'Bewaar wat je wilt onthouden',
    tekst: 'Bij elk boek kun je nu <b>aantekeningen</b> maken: mooie passages en wijze lessen, met de bladzijde erbij. Alles samen vind je op je profiel. In je recensie en aantekeningen kun je woorden <b>vet</b>, <i>cursief</i> en <u>onderstreept</u> maken.',
    waar: 'Op de boekpagina, onder je recensie',
    beeld: symbool('<span style="font: 900 72px/1 Georgia, serif; color: #f3cf6e">❝</span>', '<b>B</b> &nbsp; <i>I</i> &nbsp; <u>U</u>'),
    kleur: ['#8a6a24', '#2b1f08'],
  },
  {
    label: 'Profiel',
    titel: 'Je profiel naar jouw smaak',
    tekst: 'Tik op je foto voor je <b>lezersprofiel</b>. Je leesdoel toont nu ook wat er op je leeslijst wacht. Onderaan staat <b>Profiel inrichten</b>, en via Actueel inrichten zet je onderdelen van je profiel ook op Actueel.',
    waar: 'Rechtsboven op Actueel, via je foto',
    beeld: symbool('<span style="font: 900 64px/1 Georgia, serif; color: #f3cf6e">✦</span>', 'Lezersprofiel · Leesdoel · Inrichten'),
    kleur: ['#2a6b52', '#0b2219'],
  },
  {
    label: 'Je boeken',
    titel: 'Meer rond elk boek',
    tekst: 'Tik op de naam van een schrijver voor een eigen pagina met <b>foto</b> en al zijn boeken in je kast. Onder een boek uit een reeks staat het <b>volgende deel</b>, herlezen boeken krijgen <b>2× gelezen</b>, en op Actueel zie je soms wat je <b>vandaag, jaren geleden</b> uitlas.',
    waar: 'Op de boekpagina en op Actueel',
    beeld: symbool('<span style="font: 900 64px/1 Georgia, serif; color: #f3cf6e">↺</span>', 'Een jaar geleden las je…'),
    kleur: ['#3c4f7d', '#141c31'],
  },
  {
    label: 'Delen',
    titel: 'Deel een mooie passage',
    tekst: 'Een aantekening of je leesmaand deel je nu als <b>afbeelding</b>. Lid van de bibliotheek? Zet het aan in Instellingen, dan kun je elk boek met één tik <b>lenen</b> bij de online bibliotheek.',
    waar: 'Bij een aantekening en in je maandanalyse',
    beeld: symbool('<span style="font: 900 72px/1 Georgia, serif; color: #f3cf6e">❝</span>', 'Deel als afbeelding'),
    kleur: ['#1d5a43', '#0b2219'],
  },
];

// Een eenvoudige schets: een tekening of teken in het midden, met een regel eronder.
function symbool(teken, regel) {
  return `<div class="wn-schets wn-symbool"><div class="wn-teken">${teken}</div>${regel ? `<small>${regel}</small>` : ''}</div>`;
}

// Alle eerdere rondes, nieuwste eerst, om terug te lezen via Instellingen › Wat is nieuw.
// 'eigen: true' = alleen in de app van de eigenaar (de deelbare app had het vanaf het begin, of niet).
export const ARCHIEF = [
  { uitgave: '2026-12', schermen: SCHERMEN },
  {
    uitgave: '2026-11',
    schermen: [
      {
        label: 'Je boeken',
        titel: 'Niet uitgelezen',
        tekst: 'Gestopt met een boek? Kies <b>Niet uitgelezen</b>. Het telt niet mee als gelezen, en de tips leren ervan wat je minder ligt.',
        waar: 'Bij de status van een boek',
        beeld: symbool('<span class="wn-pil">Niet uitgelezen</span>', ''),
        kleur: ['#6b5b4b', '#1e1813'],
      },
      {
        label: 'Delen',
        titel: 'Deel een boek als kaart',
        tekst: 'Deel een gelezen boek als <b>mooie afbeelding</b>: cover, sterren en een zin uit je recensie, klaar voor WhatsApp of Instagram.',
        waar: 'Op de pagina van een boek, knop Deel',
        beeld: symbool('<span class="wn-kaartje"><i></i><b>★★★★★</b></span>', ''),
        kleur: ['#2f6f8f', '#0e2230'],
      },
      {
        label: 'Terugblikken',
        titel: 'Je leesmaand en leesjaar',
        tekst: 'Elke maand een <b>leesanalyse</b>: hoeveel je las, welke genres en je hoogtepunten. In december een terugblik op je jaar, en een <b>zacht leesdoel</b> zonder meldingen of druk.',
        waar: 'Op Actueel en bij Profiel',
        beeld: symbool('<span class="wn-staafjes"><i style="--h:40%"></i><i style="--h:70%"></i><i style="--h:55%"></i><i style="--h:90%"></i><i style="--h:65%"></i></span>', ''),
        kleur: ['#5a3f7d', '#1b1229'],
      },
      {
        label: 'Ontwerp',
        titel: 'Kleur uit de cover',
        tekst: 'De bovenkant van een boekpagina krijgt de <b>kleur van de cover</b>. Plus een nieuw logo: een open boek met een gouden legger.',
        waar: 'Op de pagina van een boek',
        beeld: symbool('<span class="wn-boekje"></span>', ''),
        kleur: ['#8a5a2b', '#24170a'],
      },
      {
        label: 'Toevoegen',
        titel: 'Sneller toevoegen',
        tekst: 'Bij Wil ik lezen en Aan het lezen kies je meteen <b>Wacht op Kobo Plus</b>, <b>Gedownload in Kobo</b> of <b>Papieren boek gekocht</b>. Ondertitels staan apart, en het zoekveld schuift boven het toetsenbord.',
        waar: 'Bij Toevoegen en Boeken',
        beeld: symbool('<span class="wn-plus">+</span>', ''),
        kleur: ['#2a6b52', '#0b2219'],
      },
    ],
  },
  {
    uitgave: '2026-10',
    eigen: true,
    schermen: [
      {
        label: 'Tips',
        titel: 'Tips voor jou',
        tekst: 'Elke week <b>nieuwe boekentips</b> die passen bij wat je leest. Tik op Wil ik lezen, Al gelezen of Niet voor mij.',
        waar: 'Op Actueel',
        beeld: symbool('<span class="wn-tips"><span class="wn-tip" style="--c:#8e3b46"><i></i><span></span></span></span>', ''),
        kleur: ['#8e3b46', '#3a1218'],
      },
      {
        label: 'Boekennieuws',
        titel: 'Elke ochtend boekennieuws',
        tekst: 'Nieuwe boeken van je schrijvers, prijzen en verfilmingen, <b>in de app te lezen</b> in eigen woorden, met een link naar het hele bericht.',
        waar: 'Op Actueel',
        beeld: symbool('<span class="wn-krant"><i></i><b></b><b></b><b></b></span>', ''),
        kleur: ['#34505e', '#0f1a20'],
      },
      {
        label: 'Je boeken',
        titel: 'Reeksen, schrijvers en films',
        tekst: 'De app weet welk deel van een <b>reeks</b> je hebt en wat het volgende is. Bij een boek lees je over de <b>schrijver</b> en zie je of het verfilmd is.',
        waar: 'Op de pagina van een boek',
        beeld: symbool('<span class="wn-reeks"><i>1</i><i>2</i><i class="leeg">3</i></span>', ''),
        kleur: ['#3c4f7d', '#141c31'],
      },
      {
        label: 'Toevoegen',
        titel: 'Meerdere boeken tegelijk',
        tekst: 'Plak een lijstje titels of <b>scan een stuk tekst</b>, vink aan wat klopt, en alles staat in één keer in je lijst.',
        waar: 'Bij Toevoegen',
        beeld: symbool('<span class="wn-vinkjes"><i>✓</i><i>✓</i><i></i></span>', ''),
        kleur: ['#2a6b52', '#0b2219'],
      },
      {
        label: 'Profiel',
        titel: 'Categorieën en statistieken',
        tekst: 'Elk boek heeft een <b>categorie</b>. Op je profiel zie je hoeveel je per jaar en per genre leest, en je gemiddelde sterren.',
        waar: 'Bij Profiel',
        beeld: symbool('<span class="wn-staafjes"><i style="--h:80%"></i><i style="--h:50%"></i><i style="--h:65%"></i><i style="--h:35%"></i></span>', ''),
        kleur: ['#5f7f4f', '#1a2414'],
      },
    ],
  },
];

// Het archief voor deze app: in de deelbare app zonder de rondes van vóór zijn start.
export function archief({ deelbaar = false } = {}) {
  return ARCHIEF.filter((r) => !(deelbaar && r.eigen));
}

const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
export function uitgaveNaam(uitgave) {
  const [j, m] = uitgave.split('-');
  return `${MAANDEN[Number(m) - 1]} ${j}`;
}

// De pagina Wat is nieuw: per maand een kaart; tik op de kaart of op een onderdeel om door te bladeren.
export function archiefHtml(opties) {
  return archief(opties)
    .map(
      (r) => `
    <section class="wn-maand">
      <button class="wn-maandkop" data-wn-maand="${r.uitgave}" data-wn-start="0" style="--van:${r.schermen[0].kleur[0]};--tot:${r.schermen[0].kleur[1]}">
        <span class="wn-maandlabel">${r.uitgave === UITGAVE ? 'Nieuwste' : 'Eerder'}</span>
        <strong>${uitgaveNaam(r.uitgave)}</strong>
        <span class="wn-maandaantal">${r.schermen.length} vernieuwingen · bekijk ›</span>
      </button>
      <ol class="wn-lijst">${r.schermen
        .map(
          (sch, i) => `
        <li><button data-wn-maand="${r.uitgave}" data-wn-start="${i}">
          <i style="--van:${sch.kleur[0]};--tot:${sch.kleur[1]}"></i>
          <span><small>${sch.label}</small>${sch.titel}</span><b aria-hidden="true">›</b>
        </button></li>`
        )
        .join('')}</ol>
    </section>`
    )
    .join('');
}

// opslag: localStorage, of in de deelbare app het eigen 'lokaal' (met voorvoegsel).
// Welke schermen de ronde laat zien: wie december al zag, alleen wat erbij kwam.
export function teTonenSchermen(opslag) {
  try {
    return opslag.getItem(SLEUTEL) === UITGAVE ? NIEUW : SCHERMEN;
  } catch {
    return SCHERMEN;
  }
}
export function moetWatIsNieuwTonen(opslag) {
  try {
    return opslag.getItem(SLEUTEL) !== VERSIE;
  } catch {
    return false;
  }
}
export function markeerWatIsNieuw(opslag) {
  try {
    opslag.setItem(SLEUTEL, VERSIE);
  } catch {
    // Geen opslag: dan zie je hem volgende keer opnieuw.
  }
}

// Toont het venster. Sluiten (Klaar, Overslaan, Escape of buiten tikken) markeert hem als gezien.
export function toonWatIsNieuw(opslag, { app = 'Boeken', schermen = SCHERMEN, start = 0, kop = '' } = {}) {
  if (document.querySelector('.wn-laag')) return;
  const laag = document.createElement('div');
  laag.className = 'wn-laag';
  laag.innerHTML = `
    <div class="wn-venster" role="dialog" aria-modal="true" aria-labelledby="wn-titel-0">
      <div class="wn-boven"><span class="wn-nieuw">${kop || `Nieuw in ${app}`}</span><button class="wn-sluit" aria-label="Sluiten">✕</button></div>
      <div class="wn-schermen" tabindex="-1">${schermen
        .map(
          (s, i) => `
        <section class="wn-scherm" aria-label="${i + 1} van ${schermen.length}">
          <div class="wn-beeld" style="--van:${s.kleur[0]};--tot:${s.kleur[1]}">${s.beeld}</div>
          <p class="wn-label">${s.label}</p>
          <h2 id="wn-titel-${i}">${s.titel}</h2>
          <p class="wn-tekst">${s.tekst}</p>
          <p class="wn-waar">${s.waar}</p>
        </section>`
        )
        .join('')}</div>
      <div class="wn-onder">
        <div class="wn-stippen" aria-hidden="true">${schermen.map((_, i) => `<span${i ? '' : ' class="aan"'}></span>`).join('')}</div>
        <button class="hoofdknop wn-verder">Volgende</button>
      </div>
    </div>`;
  document.body.append(laag);
  document.documentElement.classList.add('wn-open');
  const rij = laag.querySelector('.wn-schermen');
  const verder = laag.querySelector('.wn-verder');
  const stippen = [...laag.querySelectorAll('.wn-stippen span')];
  const nu = () => Math.round(rij.scrollLeft / rij.clientWidth);
  const bij = () => {
    const i = nu();
    stippen.forEach((s, k) => s.classList.toggle('aan', k === i));
    verder.textContent = i === schermen.length - 1 ? 'Aan de slag' : 'Volgende';
  };
  rij.addEventListener('scroll', () => requestAnimationFrame(bij), { passive: true });
  const sluit = () => {
    markeerWatIsNieuw(opslag);
    document.removeEventListener('keydown', toets);
    document.documentElement.classList.remove('wn-open');
    laag.classList.add('weg');
    setTimeout(() => laag.remove(), 200);
  };
  const toets = (e) => {
    if (e.key === 'Escape') sluit();
    if (e.key === 'ArrowRight') rij.scrollBy({ left: rij.clientWidth, behavior: 'smooth' });
    if (e.key === 'ArrowLeft') rij.scrollBy({ left: -rij.clientWidth, behavior: 'smooth' });
  };
  document.addEventListener('keydown', toets);
  verder.addEventListener('click', () => (nu() >= schermen.length - 1 ? sluit() : rij.scrollTo({ left: (nu() + 1) * rij.clientWidth, behavior: 'smooth' })));
  laag.querySelector('.wn-sluit').addEventListener('click', sluit);
  laag.addEventListener('click', (e) => e.target === laag && sluit());
  if (start > 0) {
    // Meteen op het gekozen onderdeel beginnen, zonder te schuiven.
    requestAnimationFrame(() => {
      rij.scrollLeft = start * rij.clientWidth;
      bij();
    });
  }
  verder.focus();
}
