import { maakDeelkaart, maakCitaatkaart, maakMaandkaart } from './deelkaart.js';
import { maakBijbelkaart, ACHTERGRONDEN } from './bijbelkaart.js';
import { opmaakHtml, opmaakUitHtml, opmaakVeldHtml, startOpmaak, inlineOpmaak, kaal as zonderOpmaak } from './opmaak.js';
import { moetWatIsNieuwTonen, teTonenSchermen, toonWatIsNieuw, archief, archiefHtml, uitgaveNaam } from './watisnieuw.js';
import { maakInrichten, inrichtenHtml, koppelInrichten, PROFIEL_BLOKKEN, terugblikVoorTop, zetBijbelBlok } from './inrichten.js';
import { wrappedKaarten, maakWrappedAfbeelding, wrappedVanzelf, tegelTekst, LEESCITAAT } from './wrapped.js';
import { kleurVlakNaarCover } from './kleur.js';
import { gemiddeldeBladzijden, doelInCijfers, doelAanmoediging, moetDoelVragen } from './leesdoel.js';
import './style.css';
import {
  haalLeesRapporten,
  bewaarLeesRapport,
  alleBoeken,
  boekToevoegen,
  telWijziging,
  haalBoek,
  boekBijwerken,
  boekVerwijderen,
  boekTerugzetten,
  boekenImporteren,
  boekenAanvullen,
  CATEGORIEEN,
  vraagBlijvendeOpslag,
  vulWerkenAan,
  vulLeesvormAan,
  LEESVORMEN,
  leesvormUitLabels,
  zetKoboOm,
  STATUSSEN,
  statusNaam,
  haalProfiel,
  bewaarProfiel,
  haalProfielFoto,
  bewaarProfielFoto,
  nieuwAantekeningId,
} from './db.js';
import { db } from './db.js';
import { maakKoppeling } from './koppeling/koppeling.js';
import { uitBijbel, uitBoeken } from './koppeling/omzetten.js';
import { verkleinFoto as fotoVoorNotitie } from './koppeling/foto.js';
import {
  MIN_COVER_BREEDTE,
  zoekBoeken,
  verkleinFoto,
  zoekWerk,
  zoekOpIsbn,
  testBronnen,
  GoogleWeigert,
  zoekCover,
  zoekCoverKeuzes,
  bewaarbareCover,
  googleStand,
  googleWeerOm,
  vierkanteFoto,
  googleAfbeeldingenUrl,
  coverUitKlembord,
  zoekSynopsis,
  haalPlaatje,
} from './zoeken.js';
import { vertaalNaarNl, vreemdeTaal } from './vertalen.js';
import { startScanner, geldigIsbn13 } from './scanner.js';
import { kaal, achternaam, eersteAuteur, vindDubbel, titelDelen } from './dubbel.js';
import { letterVan, maakAlfabet, haalAlfabetWeg } from './alfabet.js';
import { koboZoekUrl } from './kobo.js';
import { raadCategorie } from './categorie.js';
import { leesRegels, ordenOpPassend } from './meerdere.js';
import { bolZoekUrl, deelTekst, deelBoek, deelBeeld, tipBericht, passageBericht } from './delen.js';
import { isKoboLink, titelUitKoboLink } from './kobolink.js';
import { bekendeReeksen, delenInLijst, leesDeel, reeksOpNaam, reeksTekst, volgendDeel } from './reeks.js';
import { reeksLijst, vulReeksenAan } from './reekslijst.js';
import { filmsVoorBoek, filmsVanSchrijver, schrijverGegevens, schrijverFotos, andereBoeken, schrijversAanvullen, zoekOntbrekendeFotos, bewaardeFotos, nederlandseTekst, vetgedrukt } from './schrijver.js';
import { schrijversUit, sorteerSchrijvers, SCHRIJVER_SORTERINGEN } from './schrijvers.js';
import { haalNieuws, nieuwsArchief, ordenNieuws, overMijnSchrijver } from './nieuws.js';
import { STEEKWOORDEN, recensieOpdracht, claudeAdres } from './recensie.js';
import { berekenStatistieken, huidigeMaand, geldigeStartmaand } from './statistieken.js';
import { recensieLink } from './recensies.js';
import { startBijBezig, lopendeStart, lezingenMetDuur, dagenTussen, leestijdStatistiek } from './leestijd.js';
import { eersteZin, maandRapport, rapportOpdracht, profielOpdracht, vorigeMaand, maandNaam, gelezenIn, maandenMetLezen, geldigeMaand, MAX_ADRES, jaarRapport, jaarOpdracht, terugblikJaar, jarenMetLezen, geldigJaar } from './analyse.js';
import { veilig, veiligeUrl } from './veilig.js';
import { delen as bijbelDelen, bibleUrl, minuten as bijbelMinuten, naarTelling, inBereik, BIJBELBOEKEN, EERSTE_NT, boekNaam, buurHoofdstuk, leesplanMaanden, HOOFDSTUKKEN_BB } from './bijbel.js';
import { bijbelStatistiek, registreer as registreerBijbel, hoeAfgevinkt, telGeluisterd, telWoorden, bewaarWoorden, berekenStatistiek, maandAanmoediging, zetOnbekend } from './bijbelstats.js';
import { bijbelVoortgang, markeerGelezen as markeerBijbelGelezen, gedeelteGelezen, dagKlaar, huidigeDag, vandaagIso, telKlaar, startDatum, bijbelAantekeningen, bewaarBijbelAantekening, verwijderBijbelAantekening, versLabel, sorteerAantekeningen, herstelBijbelAantekening, bijbelCover } from './bijbelplan.js';
import { openNotitie } from './notitie.js';
import { laadBijbel, bijbelInfo, hoofdstuk as bijbelHoofdstuk, verwijderBijbel, hoofdstukAantallen, vertalingen as bijbelVertalingen, kiesVertaling, versTekst, vertalingKaft } from './bijbeltekst.js';
import { tipsUitArchief, verversTips, zetTipReactie } from './tips.js';
import {
  maakBackupBestand,
  bewaarBackup,
  laatsteBackup,
  dagenSindsBackup,
  wijzigingenSindsBackup,
  moetHerinneren,
  herinnerLater,
  leesBackup,
  zetBackupTerug,
} from './backup.js';
import { leesExcel, planImport } from './importeren.js';
import { maakExcel, deelBestand } from './exporteren.js';
import {
  coverZelfGekozen,
  verrijkAlles,
  opVoortgang,
  aantalTeVerrijken,
  zonderCoverOpnieuw,
  aantalZonderSchrijver,
  vulSchrijversAan,
  coverTelling,
  coverStand,
  synopsisTelling,
  zoekSynopsisOpnieuw,
} from './verrijken.js';

// Het leesplan 'De Bijbel in twee jaar' en de Bijbelaantekeningen staan sinds 13 december 2026 uit:
// die zitten nu in de aparte Bijbel-app op de iPad. Lezen in De Bijbel kan hier gewoon.
// De code en de gegevens (voortgang, aantekeningen, statistieken) blijven bewaard en gaan mee in
// de backup. Zet een schakelaar op true om het onderdeel terug te halen.
const LEESPLAN_AAN = false;
const BIJBEL_AANT_AAN = false;

const app = document.getElementById('app');

// Service worker: zorgt dat de app ook zonder internet opent.
startOpmaak();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`);
  });
}

// Nieuwe versie online? Dan een knop om te vernieuwen, zodat de app niet helemaal dicht hoeft.
// De app vergelijkt het hoofdbestand van de site met het bestand dat nu draait.
const HUIDIG_SCRIPT = document.querySelector('script[type="module"][src*="/assets/"]')?.getAttribute('src');

async function kijkNaarNieuweVersie() {
  if (!HUIDIG_SCRIPT || document.getElementById('nieuwe-versie')) return;
  try {
    const html = await (await fetch(import.meta.env.BASE_URL, { cache: 'no-store' })).text();
    const online = html.match(/<script[^>]+type="module"[^>]+src="([^"]+\/assets\/[^"]+)"/)?.[1];
    if (!online || online === HUIDIG_SCRIPT) return;
  } catch {
    return; // Geen internet: dan later nog eens.
  }
  const knop = Object.assign(document.createElement('button'), {
    id: 'nieuwe-versie',
    textContent: 'Nieuwe versie klaar · tik om te vernieuwen',
  });
  knop.addEventListener('click', async () => {
    await toonBoek.bewaarOpenstaand?.();
    location.reload();
  });
  document.body.append(knop);
}
if (HUIDIG_SCRIPT) {
  // De app start uit de opslag op; kijk daarom kort na het opstarten of er iets nieuws is.
  setTimeout(kijkNaarNieuweVersie, 4000);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && kijkNaarNieuweVersie());
  setInterval(kijkNaarNieuweVersie, 30 * 60000);
}

vraagBlijvendeOpslag();
zetKoboOm()
  .then(vulLeesvormAan)
  .then(() => vulWerkenAan(zoekWerk))
  // Gaat een van de omzettingen mis, dan toch gewoon covers en synopsis ophalen.
  .catch(() => {})
  .then(verrijkAlles);
// Reeksen herkennen met de lijst van de site (ook bij elke start: dan komen nieuwe delen mee).
vulReeksenAan().catch(() => {});

// Voortgang van het ophalen van covers tonen waar dat kan.
opVoortgang(({ soort = 'covers', klaar, totaal, gestopt, wacht, laatsteFout, googleOp }) => {
  // Een vertaalde synopsis: stil op de achtergrond, geen meldingen.
  if (soort === 'vertaald') return;
  const naam = soort === 'synopsis' ? 'Synopsis' : 'Gegevens';
  const code = laatsteFout ? ` (Google: fout ${laatsteFout})` : '';
  const el = document.getElementById('verrijk-status');
  if (el) {
    el.textContent =
      klaar < totaal
        ? googleOp
          ? `${naam} ophalen gaat morgen verder (${klaar} van ${totaal}): Google beantwoordt maar een beperkt aantal vragen per dag, en zoeken naar nieuwe boeken gaat voor.`
          : gestopt
          ? `${naam} ophalen gepauzeerd (${klaar} van ${totaal})${code}: een bron weigert even. Het gaat later vanzelf verder.`
          : wacht
            ? `${naam} ophalen: ${klaar} van ${totaal}. Google vraagt om even te wachten${code}; over ${wacht} seconden verder…`
            : `${soort === 'synopsis' ? 'Synopsis ophalen' : 'Boekgegevens aanvullen (zoals uitgever, jaar en aantal bladzijden; een cover alleen waar die nog ontbreekt)'}: ${klaar} van ${totaal}…${soort === 'covers' ? ' Daarna volgt de synopsis.' : ''}`
        : '';
    el.hidden = !el.textContent;
  }
  if (klaar === totaal && totaal > 0) {
    melding(soort === 'synopsis' ? 'Synopsis ophalen is klaar' : 'Boekgegevens zijn aangevuld');
    // Lijst bijwerken als die open staat en er niet getypt wordt.
    if (soort === 'covers' && (location.hash === '' || location.hash === '#/')) {
      if (document.activeElement?.id !== 'lijst-zoek') {
        const y = window.scrollY;
        herteken().then(() => window.scrollTo(0, y));
      }
    }
  }
});
window.addEventListener('online', verrijkAlles);

// --- Hulpjes ---

function auteurTekst(boek) {
  return boek.auteurs?.length ? boek.auteurs.join(', ') : 'Onbekende auteur';
}

// Cover als <img>, of een rustig vlak met de beginletter als er geen cover is.
// Tijdelijke adressen van covers op het toestel; de lijst ververst die van zichzelf
// vaak (bij typen), dus die houden we apart van de rest van het scherm.
const coverLinks = new Set();
const lijstLinks = new Set();

function coverSrc(boek, links = coverLinks) {
  if (boek.cover instanceof Blob) {
    const src = URL.createObjectURL(boek.cover);
    links.add(src);
    return src;
  }
  return veiligeUrl(boek.coverUrl);
}

// Kleuren voor een boek zonder plaatje (in het nieuwe ontwerp een nette titelcover).
const TITELCOVER_KLEUREN = ['#0f3d2e', '#5b1f2a', '#1f2f4f', '#6b4a12', '#2f3a34', '#4a2a55'];
function titelCoverKleur(titel) {
  let h = 0;
  for (const t of String(titel)) h = (h * 31 + t.codePointAt(0)) >>> 0;
  return TITELCOVER_KLEUREN[h % TITELCOVER_KLEUREN.length];
}

// Het vlak zonder plaatje: nu de beginletter; met de proef aan de titel als een eenvoudige cover.
function leegCoverVlak(klasse, titel) {
  const t = String(titel || '?');
  const vlak = document.createElement('div');
  vlak.className = `${klasse} geen-cover tc`;
  vlak.style.setProperty('--gc', titelCoverKleur(t));
  const letter = document.createElement('span');
  letter.className = 'gc-letter';
  letter.textContent = t.charAt(0);
  const naam = document.createElement('span');
  naam.className = 'gc-titel';
  naam.textContent = titelDelen(t).hoofd;
  vlak.append(letter, naam);
  return vlak;
}

function coverHtml(boek, klasse, links = coverLinks) {
  const src = coverSrc(boek, links);
  const titel = boek.titel || '?';
  const letter = veilig(titel.charAt(0));
  // Laadt een cover niet (bijvoorbeeld offline bij een Google-cover), dan het vlak met de beginletter.
  if (src) {
    const id = Number.isInteger(boek.id) ? ` data-boek="${boek.id}"` : '';
    return `<img class="${klasse} laadt" src="${veilig(src)}" alt="" loading="lazy" data-letter="${letter}" data-titel="${veilig(titel)}" data-bij-fout="letter"${id} />`;
  }
  return leegCoverVlak(klasse, titel).outerHTML;
}

// Een tekstvak dat meegroeit met de tekst, zodat je er niet in hoeft te scrollen
// en vegen over het vak gewoon de pagina laat scrollen.
function laatMeegroeien(vak) {
  const pas = () => {
    // Even 'auto' maakt de pagina korter; de plek op de pagina houden we vast, zodat hij niet verspringt.
    const y = window.scrollY;
    vak.style.height = 'auto';
    vak.style.height = `${vak.scrollHeight + 2}px`;
    if (window.scrollY !== y) window.scrollTo(0, y);
  };
  vak.addEventListener('input', pas);
  requestAnimationFrame(pas);
  return pas;
}

function sterrenTekst(aantal) {
  return aantal ? '★'.repeat(aantal) + '☆'.repeat(5 - aantal) : '';
}

// Leesdata zijn 'jjjj-mm-dd', of 'jjjj-mm' als alleen de maand bekend is.
function datumTekst(iso) {
  const alleenMaand = iso.length === 7;
  return new Date(`${alleenMaand ? `${iso}-15` : iso}T12:00:00`).toLocaleDateString('nl-NL', {
    ...(alleenMaand ? {} : { day: 'numeric' }),
    month: 'long',
    year: 'numeric',
  });
}

function vandaag() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Laadt een plaatje niet: een cover wordt het vlak met de beginletter, een keuze verdwijnt.
// (Eén luisteraar voor de hele pagina in plaats van onerror in de HTML; dat is veiliger.)
document.addEventListener(
  'error',
  (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    // Een kapotte cover niet bewaard houden, zodat hij de volgende keer opnieuw wordt gehaald.
    if (img.src.startsWith('https://')) {
      navigator.serviceWorker?.controller?.postMessage({ coverWeg: img.src });
      // Vaak is het een hapering van de bron: na twee seconden nog één keer proberen.
      if (img.dataset.bijFout === 'letter' && !img.dataset.opnieuw) {
        img.dataset.opnieuw = '1';
        const src = img.src;
        setTimeout(() => {
          if (img.isConnected) img.src = src;
        }, 2000);
        return;
      }
    }
    // Een eigen cover (plaatje op de telefoon) die niet laadt, bijvoorbeeld na terugkomen uit
    // een andere app: het plaatje opnieuw uit de opslag halen en nog één keer proberen.
    // De iPhone kan zo'n plaatje na terugkomen soms niet meer rechtstreeks lezen; een kopie in
    // het geheugen lukt dan vaak wel. Anders de cover van internet (als het boek die heeft).
    if (img.src.startsWith('blob:') && img.dataset.boek && !img.dataset.opnieuw) {
      img.dataset.opnieuw = '1';
      haalBoek(Number(img.dataset.boek)).then(async (boek) => {
        let nieuw = '';
        if (boek?.cover instanceof Blob) {
          try {
            const kopie = new Blob([await boek.cover.arrayBuffer()], { type: boek.cover.type || 'image/jpeg' });
            nieuw = URL.createObjectURL(kopie);
            coverLinks.add(nieuw);
          } catch {
            // Het plaatje zelf is niet meer te lezen.
          }
        }
        if (!nieuw) nieuw = veiligeUrl(boek?.coverUrl) || '';
        if (!img.isConnected) return;
        if (nieuw) img.src = nieuw;
        else img.dispatchEvent(new Event('error'));
      });
      return;
    }
    if (img.dataset.bijFout === 'letter') {
      img.replaceWith(leegCoverVlak(img.className.replace(' laadt', ''), img.dataset.titel || img.dataset.letter));
    } else if (img.dataset.bijFout === 'weg') {
      (img.closest('.keuze-cover, .nieuws-beeld, .nieuws-figuur') ?? img).remove();
    }
  },
  true
);

// Een cover die wel laadt maar leeg is (Biblion kent het boek niet): ook het vlak met de beginletter.
document.addEventListener(
  'load',
  (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    // Binnen: het oplichtende vlak mag weg.
    img.classList.remove('laadt');
    if (img.dataset.bijFout !== 'letter') return;
    if (img.naturalWidth >= MIN_COVER_BREEDTE) return;
    // Een eigen plaatje (van de telefoon) dat leeg laadt: Safari kon het niet lezen. Dan de cover
    // van internet (als het boek die heeft), niet meteen de letter.
    if (img.src.startsWith('blob:') && img.dataset.boek && !img.dataset.leeg) {
      img.dataset.leeg = '1';
      img.dataset.opnieuw = '1';
      haalBoek(Number(img.dataset.boek)).then((boek) => {
        const url = veiligeUrl(boek?.coverUrl);
        if (!img.isConnected) return;
        if (url) img.src = url;
        else img.dispatchEvent(new Event('error'));
      });
      return;
    }
    img.replaceWith(leegCoverVlak(img.className.replace(' laadt', ''), img.dataset.titel || img.dataset.letter));
  },
  true
);

// Pas na een halve minuut opruimen: het oude scherm staat er soms nog even (tijdens het
// opnieuw tekenen), en een cover die dan nog laadt zou anders als letter verschijnen.
function ruimOp(links) {
  const oud = [...links];
  links.clear();
  setTimeout(() => oud.forEach((url) => URL.revokeObjectURL(url)), 30000);
}

function ruimCoversOp() {
  ruimOp(coverLinks);
  ruimOp(lijstLinks);
}

// Korte melding onderin, eventueel met een knop (zoals 'Ongedaan maken').
function melding(tekst, knop) {
  const el = document.getElementById('melding');
  el.textContent = tekst;
  if (knop) {
    const b = Object.assign(document.createElement('button'), { textContent: knop.tekst });
    b.addEventListener('click', () => {
      el.classList.remove('zichtbaar');
      knop.actie();
    });
    el.append(b);
  }
  el.classList.toggle('met-knop', Boolean(knop));
  el.classList.add('zichtbaar');
  clearTimeout(melding.timer);
  melding.timer = setTimeout(() => el.classList.remove('zichtbaar'), knop ? 5000 : 2500);
}

// --- Lijst ---

const SORTERINGEN = {
  toegevoegd: 'Laatst toegevoegd',
  titel: 'Titel',
  auteur: 'Auteur',
  gelezen: 'Laatst gelezen',
  sterren: 'Sterren',
};
// Korte namen voor op het knopje; de keuzelijst toont de hele naam.
const SORTEER_KORT = { toegevoegd: 'Nieuwste', gelezen: 'Gelezen' };
const sorteerKort = (k) => SORTEER_KORT[k] ?? SORTERINGEN[k] ?? '';

// Tabjes bovenaan de lijst, zoals in een nieuwsapp.
const TABS = ['Alles', 'Bezig', 'Gelezen', 'Wil ik lezen', 'Gestopt'];

// Waar het boek is: voor de labels in de lijst, de knoppen bij een boek en de Toon-keuze.
// De sleutel 'kobo' blijft voor Wacht op Kobo Plus, zodat een bewaarde keuze blijft werken.
const BEZIT = {
  kobo: { veld: 'koboWacht', naam: 'Wacht op Kobo Plus' },
  gedownload: { veld: 'koboGedownload', naam: 'Gedownload in Kobo' },
  papier: { veld: 'papierGekocht', naam: 'Papieren boek gekocht' },
};

// Zoekterm, tab en sortering blijven bewaard als je een boek opent en terugkomt.
let zoekterm = '';
let sortering = 'toegevoegd';
let tab = 'Alles';
// '' = alles, anders een categorie of 'kobo' (Wacht op Kobo Plus).
let toon = '';
try {
  sortering = localStorage.getItem('sortering') || sortering;
  tab = localStorage.getItem('tab') || tab;
  if (!TABS.includes(tab)) tab = 'Alles';
  toon = localStorage.getItem('toon') || toon;
} catch {
  // Zonder opslag gewoon de standaard.
}
// Een bewaarde keuze die niet meer bestaat, valt terug op alles.
if (toon && !['geen', ...Object.keys(BEZIT), ...CATEGORIEEN].includes(toon)) toon = '';

function laatsteLeesdatum(boek) {
  return boek.leesdata?.length ? boek.leesdata[boek.leesdata.length - 1] : '';
}

function sorteer(boeken) {
  const opTitel = (a, b) => kaal(a.titel).localeCompare(kaal(b.titel), 'nl');
  const regels = {
    toegevoegd: (a, b) => b.toegevoegdOp.localeCompare(a.toegevoegdOp),
    titel: opTitel,
    auteur: (a, b) => achternaam(a).localeCompare(achternaam(b), 'nl') || opTitel(a, b),
    // Boeken zonder datum of sterren achteraan.
    gelezen: (a, b) => laatsteLeesdatum(b).localeCompare(laatsteLeesdatum(a)) || opTitel(a, b),
    sterren: (a, b) => (b.sterren || 0) - (a.sterren || 0) || opTitel(a, b),
  };
  return [...boeken].sort(regels[sortering] || regels.toegevoegd);
}

function filter(boeken) {
  const woorden = kaal(zoekterm).split(/\s+/).filter(Boolean);
  const inTab = boeken.filter(
    (b) =>
      (tab === 'Alles' || b.status === tab) &&
      (!toon || (BEZIT[toon] ? b[BEZIT[toon].veld] : toon === 'geen' ? !b.categorie : b.categorie === toon))
  );
  if (!woorden.length) return inTab;
  return inTab.filter((b) => {
    // Ook op genre (categorie) en reeks: 'thriller', 'sport' of 'afdeling q' vindt die boeken.
    const tekst = kaal(`${b.titel} ${(b.auteurs || []).join(' ')} ${b.isbn} ${b.categorie ?? ''} ${b.reeks ?? ''}`);
    return woorden.every((w) => tekst.includes(w));
  });
}

// Kleine lijniconen voor de knopjes Sorteer en Toon.
const ICOON_SORTEER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4m-3.5 3.5L17 4l3.5 3.5"/></svg>';
const ICOON_TOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>';

// Kaft van één vertaling (een adres voor <img>, of ''). Geen vertaling: de NBV21.
const KAFT_ISBN = { NBV: '9789089124005', NBV21: '9789089124005', BGT: '9789089120403' };
const kaftAdressen = new Map();
async function bijbelKaftAdres(v) {
  const isbn = v ? KAFT_ISBN[v.kort] : KAFT_ISBN.NBV21;
  if (isbn) {
    const src = await bijbelCover(zoekCover, haalPlaatje, isbn).catch(() => '');
    if (src) return src;
  }
  if (!v) return '';
  if (!kaftAdressen.get(v.id)) {
    const blob = await vertalingKaft(v.id).catch(() => null);
    if (blob) kaftAdressen.set(v.id, URL.createObjectURL(blob));
  }
  return kaftAdressen.get(v.id) ?? '';
}

// De Bijbel als regel in je boekenlijst: titelcover met gouden legger, de dag van je leesplan.
async function bijbelRegel() {
  const [rooster, v, info] = await Promise.all([haalBijbelRooster(), bijbelVoortgang(), bijbelInfo().catch(() => null)]);
  const nu = huidigeDag(rooster ?? [], v);
  const gelezen = telKlaar(rooster ?? [], v);
  const alle = await bijbelVertalingen().catch(() => []);
  const plan = LEESPLAN_AAN && gelezen ? `Dag ${nu.dag} van 730` : '';
  // Per vertaling een echte kaft: de uitgave in de winkel (NBV, BGT), anders de kaft uit de epub,
  // anders een groen kaftje met de afkorting. De vertaling waarin je leest ligt vooraan.
  const wacht = (p) => Promise.race([p.catch(() => ''), new Promise((r) => setTimeout(() => r(''), 1500))]);
  const vooraan = alle.length ? [...alle].sort((a, b) => (b.id === info?.id) - (a.id === info?.id)) : [null];
  const kaften = await Promise.all(vooraan.slice(0, 3).map((v) => wacht(bijbelKaftAdres(v))));
  const kaftHtml = (src, v, i) => {
    const klasse = `cover-klein${i ? ` bijbel-achter bijbel-achter-${i}` : ''}`;
    if (src) return `<img class="${klasse}" src="${veilig(src)}" alt="" data-letter="B" data-titel="De Bijbel" data-bij-fout="letter" />`;
    const leeg = leegCoverVlak(klasse, v?.kort ?? 'De Bijbel');
    leeg.style.setProperty('--gc', i ? (i === 1 ? '#2f7a5e' : '#6fa58b') : '#0f3d2e');
    return leeg.outerHTML;
  };
  // Achterste eerst in de html, zodat de voorste kaft erbovenop ligt.
  const kaft = { outerHTML: kaften.map((src, i) => kaftHtml(src, vooraan[i], i)).reverse().join('') };
  // Meerdere vertalingen: één Bijbel, met een stapeltje kaften en de vertalingen als labels;
  // de vertaling waarin je nu leest is gevuld. Kiezen doe je op De Bijbel.
  const stapel = alle.length > 1;
  const labels = alle.length
    ? `<span class="bijbel-vt">${alle.map((v) => `<b class="${v.id === info?.id ? 'aan' : ''}">${veilig(v.kort)}</b>`).join('')}</span>`
    : '';
  return `<li><a class="boek" href="#/bijbel">
      <span class="leest-cover${stapel ? ' bijbel-stapel' : ''}"${stapel ? ` data-aantal="${alle.length}"` : ''}>${kaft.outerHTML}<i class="legger" aria-hidden="true"></i></span>
      <div class="boek-tekst">
        <span class="regel"><span class="status status-${STATUSSEN.indexOf('Bezig')}">${veilig(statusNaam('Bezig'))}</span>${stapel ? `<span class="status kobo">· ${alle.length} vertalingen</span>` : ''}</span>
        <strong>De Bijbel</strong>
        ${labels ? `<span class="bijbel-onder">${labels}${plan ? `<span>${veilig(plan)}</span>` : ''}</span>` : `<span>${veilig(['BasisBijbel', plan].filter(Boolean).join(' · '))}</span>`}
      </div>
    </a></li>`;
}

function boekRegel(b) {
  return `
    <li class="veeg" data-id="${b.id}">
      <button class="veeg-actie" tabindex="-1" aria-label="Verwijder">${PRULLENBAK}<span>Verwijder</span></button>
      <a class="boek" href="#/boek/${b.id}">
      ${b.status === 'Bezig' ? `<span class="leest-cover">${coverHtml(b, 'cover-klein', lijstLinks)}<i class="legger" aria-hidden="true"></i></span>` : coverHtml(b, 'cover-klein', lijstLinks)}
      <div class="boek-tekst">
        <span class="regel">
          <span class="status status-${STATUSSEN.indexOf(b.status)}">${veilig(statusNaam(b.status))}</span>
          ${b.leesdata?.length > 1 ? `<span class="status herlees">· ${b.leesdata.length}× gelezen</span>` : ''}
          ${Object.values(BEZIT).filter((x) => b[x.veld]).map((x) => `<span class="status kobo">· ${x.naam}</span>`).join('')}
          ${categorieStip(b.categorie)}
          ${b.sterren ? `<span class="sterren-klein" aria-label="${b.sterren} sterren">${sterrenTekst(b.sterren)}</span>` : ''}
        </span>
        <strong>${veilig(titelDelen(b.titel).hoofd)}</strong>
        <span>${veilig(auteurTekst(b))}</span>
      </div>
      ${b.sterren ? `<span class="sterren-rechts" aria-hidden="true">${sterrenTekst(b.sterren)}</span>` : ''}
    </a></li>`;
}

// Letterbalk rechts (zoals Contacten op de iPhone), alleen bij een lijst op alfabet en vanaf
// ALFABET_VANAF regels. `letterVoor` geeft per item de letter waarop gesorteerd is.
const ALFABET_VANAF = 12;
function zetAlfabet(lijst, items, letterVoor) {
  haalAlfabetWeg();
  lijst.classList.toggle('met-alfabet', Boolean(letterVoor) && items.length >= ALFABET_VANAF);
  if (!letterVoor || items.length < ALFABET_VANAF) return;
  [...lijst.children].forEach((li, i) => {
    if (items[i]) li.dataset.letter = letterVan(letterVoor(items[i]));
  });
  maakAlfabet(lijst);
}

// Naar links vegen toont een rode knop, zoals in Apple Mail.
const VEEG_BREEDTE = 96;
// Prullenbak in dezelfde lijnstijl als de iconen in de app.
const PRULLENBAK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>';

function maakVeegbaar(lijst, onVerwijder) {
  let open = null;
  let start = null;
  let frame = 0;

  const zet = (li, x, animeer) => {
    const a = li.querySelector('.veeg-deel, .boek');
    li.classList.add('veegt');
    a.style.transition = animeer ? 'transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)' : 'none';
    a.style.transform = x ? `translate3d(${x}px, 0, 0)` : '';
    // Hoe ver de regel open staat (0 tot 1): de knop groeit daarmee zacht mee.
    li.style.setProperty('--veeg', String(Math.min(1, Math.abs(x) / VEEG_BREEDTE)));
    li.classList.toggle('veeg-animeer', Boolean(animeer));
    // Dicht geschoven: knop en extra laag weer weg zodra de beweging klaar is.
    if (!x) {
      clearTimeout(li.veegTimer);
      li.veegTimer = setTimeout(() => {
        if (!a.style.transform) li.classList.remove('veegt');
      }, animeer ? 350 : 0);
    }
  };
  const sluit = () => {
    if (open) zet(open, 0, true);
    open = null;
  };
  // Voorbij de knop gaat het zwaarder, zoals een elastiek.
  const elastiek = (x) => (x >= -VEEG_BREEDTE ? x : -VEEG_BREEDTE + (x + VEEG_BREEDTE) * 0.3);

  lijst.addEventListener('touchstart', (e) => {
    const li = e.target.closest('.veeg');
    if (!li || e.target.closest('.veeg-actie')) return;
    if (open && open !== li) sluit();
    const t = e.touches[0];
    start = { li, x: t.clientX, y: t.clientY, basis: open === li ? -VEEG_BREEDTE : 0, richting: null, laatste: [] };
  }, { passive: true });

  lijst.addEventListener('touchmove', (e) => {
    if (!start) return;
    const t = e.touches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    // Pas beslissen na een paar pixels: vegen opzij of gewoon scrollen.
    if (!start.richting) {
      if (Math.abs(dx) + Math.abs(dy) < 10) return;
      start.richting = Math.abs(dx) > Math.abs(dy) ? 'opzij' : 'scroll';
      // Vanaf hier meten, zodat de regel niet verspringt.
      start.x = t.clientX;
    }
    if (start.richting !== 'opzij') return;
    e.preventDefault();
    start.laatste.push({ x: t.clientX, t: e.timeStamp });
    if (start.laatste.length > 5) start.laatste.shift();
    const x = elastiek(Math.min(0, start.basis + t.clientX - start.x));
    const li = start.li;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => zet(li, x, false));
  }, { passive: false });

  // Onderbroken (bijvoorbeeld door een melding): regel netjes dichtschuiven.
  lijst.addEventListener('touchcancel', () => {
    if (start?.li) zet(start.li, start.basis, true);
    start = null;
  });

  lijst.addEventListener('touchend', (e) => {
    if (!start) return;
    if (start.richting === 'opzij') {
      cancelAnimationFrame(frame);
      const x = start.basis + (e.changedTouches[0].clientX - start.x);
      // Snelheid van de laatste beweging: een snelle veeg telt ook als hij kort is.
      const p = start.laatste;
      const snelheid = p.length > 1 ? (p[p.length - 1].x - p[0].x) / Math.max(1, p[p.length - 1].t - p[0].t) : 0;
      const openen = snelheid < -0.4 || (snelheid <= 0.4 && x < -VEEG_BREEDTE / 2);
      zet(start.li, openen ? -VEEG_BREEDTE : 0, true);
      open = openen ? start.li : open === start.li ? null : open;
      // Na vegen geen boek openen.
      const li = start.li;
      li.dataset.geveegd = 'ja';
      setTimeout(() => delete li.dataset.geveegd, 400);
    }
    start = null;
  });

  lijst.addEventListener('click', (e) => {
    const li = e.target.closest('.veeg');
    if (!li) return;
    if (e.target.closest('.veeg-actie')) {
      open = null;
      onVerwijder(li);
      return;
    }
    // Tik op een open regel (of net geveegd): dichtschuiven in plaats van openen.
    if (li.dataset.geveegd || open === li) {
      e.preventDefault();
      sluit();
    }
  });
}

// --- Startscherm: zoals de voorpagina van een nieuwsapp ---

function heldHtml(b) {
  const src = coverSrc(b);
  return `
    <a class="held" href="#/boek/${b.id}">
      ${src ? `<div class="held-achtergrond" data-achtergrond="${veilig(src)}"></div>` : ''}
      ${coverHtml(b, 'held-cover')}
      <div class="held-tekst">
        ${b.status === 'Bezig' ? '' : `<span class="status status-1">${veilig(statusNaam(b.status))}</span>`}
        <strong>${veilig(titelDelen(b.titel).hoofd)}</strong>
        <span>${veilig(auteurTekst(b))}</span>
        ${b.opmerking ? `<span class="zacht">${veilig(b.opmerking)}</span>` : ''}
      </div>
    </a>`;
}

function rijHtml(titel, boeken, naarTab) {
  if (!boeken.length) return '';
  return `
    <section class="rij">
      <div class="rij-kop">
        <h2>${titel}</h2>
        <button class="link-knop" data-naar-tab="${naarTab}">Alles ›</button>
      </div>
      <div class="rij-covers">
        ${boeken
          .map(
            (b) => `
          <a class="rij-boek" href="#/boek/${b.id}">
            ${coverHtml(b, 'rij-cover')}
            <span class="rij-titel">${veilig(titelDelen(b.titel).hoofd)}</span>
            ${b.sterren ? `<span class="sterren-klein">${'★'.repeat(b.sterren)}</span>` : ''}
          </a>`
          )
          .join('')}
      </div>
    </section>`;
}

// --- Kobo-check: eens per maand nalopen welke wachtende boeken nu in Kobo Plus zitten ---
// Kobo heeft geen koppeling en blokkeert automatisch kijken, dus je kijkt zelf;
// de app zet de lijst klaar en geeft eens per maand een seintje.

const KOBO_CHECK_DAGEN = 30;
const KOBO_LATER_DAGEN = 7;

function leesDatum(sleutel) {
  try {
    const waarde = localStorage.getItem(sleutel);
    return waarde ? new Date(waarde) : null;
  } catch {
    return null;
  }
}

function zetDatum(sleutel, datum = new Date()) {
  try {
    localStorage.setItem(sleutel, datum.toISOString());
  } catch {
    // Niet erg; dan komt het seintje wat eerder terug.
  }
}

function dagenGeleden(datum) {
  return datum ? (Date.now() - datum) / 86400000 : Infinity;
}

function koboSeintjeHtml(boeken) {
  const aantal = boeken.filter((b) => b.koboWacht).length;
  if (!aantal) return '';
  if (dagenGeleden(leesDatum('koboCheck')) < KOBO_CHECK_DAGEN || dagenGeleden(leesDatum('koboLater')) < KOBO_LATER_DAGEN) return '';
  return `
    <div class="herinnering kobo-seintje" id="kobo-seintje">
      <p><strong>Tijd voor je Kobo-check</strong><br />${aantal === 1 ? '1 boek wacht' : `${aantal} boeken wachten`} op Kobo Plus. Kijk even of er al iets te downloaden is.</p>
      <div class="herinnering-knoppen">
        <a href="#/kobo">Bekijk de lijst</a>
        <button class="link-knop" id="kobo-later">Over een week</button>
      </div>
    </div>`;
}

// --- Leesanalyse ---
// De eerste tien dagen van een maand vraagt het startscherm of je de analyse van de vorige
// maand wilt zien. 'Later' = over drie dagen weer; na het openen niet meer voor die maand.
const ANALYSE_DAGEN = 10;
const ANALYSE_LATER_DAGEN = 3;

function analyseKaartHtml(boeken) {
  const nu = new Date();
  if (nu.getDate() > ANALYSE_DAGEN) return '';
  const maand = vorigeMaand(huidigeMaand(nu));
  if (!gelezenIn(boeken, maand).length) return '';
  try {
    if (localStorage.getItem('analyseGezien') === maand) return '';
  } catch {
    // Geen opslag: dan gewoon tonen.
  }
  if (dagenGeleden(leesDatum('analyseLater')) < ANALYSE_LATER_DAGEN) return '';
  const covers = gelezenIn(boeken, maand)
    .filter((b) => b.cover instanceof Blob || b.coverUrl)
    .slice(0, 3);
  return `
    <a class="verhaal-tegel maand-tegel" id="analyse-kaart" href="#/analyse/${maand}">
      <div class="tegel-covers" aria-hidden="true">${covers.map((b) => coverHtml(b, 'tegel-cover')).join('')}</div>
      <div class="tegel-tekst">
        <span class="tegel-label">Je leesmaand</span>
        <strong>${veilig(maandNaam(maand, false))} in boeken</strong>
        <span>Wat las je, wat vond je ervan en wat zegt dat over jou?</span>
        <span class="tegel-knop">Bekijk</span>
      </div>
      <button class="tegel-later" id="analyse-later" aria-label="Later">×</button>
    </a>`;
}

// In december en januari: een tegel voor Boeken Wrapped, met covers van je mooiste boeken.
function jaarKaartHtml(boeken) {
  const jaar = terugblikJaar();
  if (!jaar) return '';
  const r = jaarRapport(boeken, jaar);
  if (!r.aantal) return '';
  try {
    if (localStorage.getItem('jaarGezien') === jaar) return '';
  } catch {
    // Geen opslag: dan gewoon tonen.
  }
  if (dagenGeleden(leesDatum('jaarLater')) < ANALYSE_LATER_DAGEN) return '';
  const { kop, regel, knop } = tegelTekst();
  const mooi = r.boeken
    .map((b) => boeken.find((x) => x.id === b.id))
    .filter((b) => b && (b.cover instanceof Blob || b.coverUrl))
    .sort((a, b) => (b.sterren ?? 0) - (a.sterren ?? 0))
    .slice(0, 3);
  return `
    <a class="verhaal-tegel wrapped-tegel" id="jaar-kaart" href="#/wrapped/${jaar}">
      <div class="tegel-covers" aria-hidden="true">${mooi.map((b) => coverHtml(b, 'tegel-cover')).join('')}</div>
      <div class="tegel-tekst">
        <span class="tegel-label">Boeken Wrapped ${jaar}</span>
        <strong>${veilig(kop)}</strong>
        <span>${veilig(regel)}</span>
        <span class="tegel-knop">${veilig(knop)}</span>
      </div>
      <button class="tegel-later" id="jaar-later" aria-label="Later">×</button>
    </a>`;
}

// Venster om Claude (in je eigen Claude-app) iets te laten schrijven en de tekst terug te plakken.
// De app zelf praat met geen enkele AI-dienst: pas als je op Open Claude tikt, gaat de opdracht mee.
function toonClaudeHulp({ kop, uitleg, opdracht, plakKnop, opPlak }) {
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div class="laag" id="claude-laag">
       <div class="laag-blad">
         <div class="laag-kop"><h2>${veilig(kop)}</h2><button class="link-knop" id="laag-sluit">Sluiten</button></div>
         <p class="zacht">${veilig(uitleg)}</p>
         <button class="hoofdknop" id="claude-open">Open Claude</button>
         <p class="zacht klein">De opdracht wordt ook gekopieerd. Staat hij niet vanzelf in Claude, plak hem daar dan zelf.</p>
         <button class="tweede-knop" id="claude-plak">${veilig(plakKnop)}</button>
         <p class="zacht klein">Kopieer in Claude de tekst, kom terug naar deze app en tik hierboven.</p>
       </div>
     </div>`
  );
  const laag = document.getElementById('claude-laag');
  const sluit = () => laag.remove();
  document.getElementById('laag-sluit').addEventListener('click', sluit);
  laag.addEventListener('click', (e) => e.target === laag && sluit());
  document.getElementById('claude-open').addEventListener('click', () => {
    // Een heel lange opdracht past niet in een adres: dan alleen kopiëren en zelf plakken.
    const adres = claudeAdres(opdracht);
    window.open(adres.length <= MAX_ADRES ? adres : 'https://claude.ai/new', '_blank', 'noopener');
    navigator.clipboard?.writeText(opdracht).catch(() => {});
    if (adres.length > MAX_ADRES) melding('De opdracht is lang: plak hem zelf in Claude (hij is gekopieerd)');
  });
  document.getElementById('claude-plak').addEventListener('click', async () => {
    let tekst = '';
    try {
      tekst = (await navigator.clipboard.readText()).trim();
    } catch {
      // Geen toestemming: dan niets.
    }
    if (!tekst) return melding('Kopieer eerst de tekst in Claude');
    if (tekst === opdracht.trim()) return melding('Op het klembord staat nog de opdracht. Kopieer eerst de tekst in Claude.');
    sluit();
    await opPlak(tekst);
  });
}

// Delen: eerst een voorbeeld van de deelkaart, dan kiezen tussen de afbeelding of de tekst.
function toonDeelkaart(boek, recensie) {
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div class="laag" id="deel-laag">
       <div class="laag-blad">
         <div class="laag-kop"><h2>Delen</h2><button class="link-knop" id="laag-sluit">Sluiten</button></div>
         <div class="deelkaart-vak" id="deelkaart-vak"><p class="zacht">Kaart maken…</p></div>
         <button class="hoofdknop" id="deel-beeld" disabled>Deel als afbeelding</button>
         <p class="zacht klein deel-uitleg">Met een korte tip en links naar Kobo en bol.com. Valt de tekst weg? Plak hem dan zelf: hij staat op het klembord.</p>
         <button class="tweede-knop" id="deel-tekst">Deel als tekst, met afbeelding</button>
       </div>
     </div>`
  );
  const laag = document.getElementById('deel-laag');
  let adres = '';
  const sluit = () => {
    laag.remove();
    if (adres) URL.revokeObjectURL(adres);
  };
  document.getElementById('laag-sluit').addEventListener('click', sluit);
  laag.addEventListener('click', (e) => e.target === laag && sluit());

  let bestand = null;
  maakDeelkaart(boek, recensie, document.querySelector('#cover-vak img'), proefAan() ? `Uitgelezen · ${PAYOFF}` : '')
    .then((blob) => {
      if (!laag.isConnected) return;
      const naam = `${(boek.titel || 'boek').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase() || 'boek'}.jpg`;
      bestand = new File([blob], naam, { type: 'image/jpeg' });
      adres = URL.createObjectURL(blob);
      document.getElementById('deelkaart-vak').innerHTML = `<img class="deelkaart" src="${adres}" alt="Deelkaart van ${veilig(boek.titel)}" />`;
      document.getElementById('deel-beeld').disabled = false;
    })
    .catch(() => {
      document.getElementById('deelkaart-vak').innerHTML = '<p class="zacht">De kaart maken lukte niet. Delen als tekst kan wel.</p>';
    });

  document.getElementById('deel-beeld').addEventListener('click', async () => {
    if (!bestand) return;
    try {
      const uit = await deelBeeld(bestand, tipBericht(boek));
      if (uit === 'kan niet') melding('Houd de afbeelding vast en kies Bewaar of Deel');
      if (uit === 'gedeeld') sluit();
    } catch {
      melding('Delen lukt hier niet');
    }
  });
  document.getElementById('deel-tekst').addEventListener('click', async () => {
    try {
      const uit = await deelBoek(deelTekst(boek, recensie), bestand);
      if (uit === 'gekopieerd') melding('Tekst gekopieerd. Plak hem waar je wilt.');
      if (uit !== 'geannuleerd') sluit();
    } catch {
      melding('Delen lukt hier niet');
    }
  });
}

// Een cover die op de telefoon zelf staat; die mag in een afbeelding (een plaatje van een website soms niet).
function lokaleCover(b) {
  return new Promise((klaar) => {
    if (!(b?.cover instanceof Blob)) return klaar(null);
    const img = new Image();
    const src = URL.createObjectURL(b.cover);
    coverLinks.add(src);
    img.onload = () => klaar(img);
    img.onerror = () => klaar(null);
    img.src = src;
  });
}

// Een afbeelding delen (aantekening, leesmaand): eerst een voorbeeld, dan het deelmenu.
function toonBeeldDelen({ kop = 'Delen', maak, naam = 'uitgelezen.jpg', tekst = '', bijschrift = '', keuzes = null, keuze = '', opKeuze = null, uitleg = '' }) {
  document.querySelectorAll('#beeld-laag').forEach((l) => l.remove());
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div class="laag" id="beeld-laag">
       <div class="laag-blad">
         <div class="laag-kop"><h2>${veilig(kop)}</h2><button class="link-knop" id="beeld-sluit">Sluiten</button></div>
         <div class="deelkaart-vak" id="beeld-vak"><p class="zacht">Kaart maken…</p></div>
         ${
           keuzes
             ? `<div class="achtergrond-keuze" role="radiogroup" aria-label="Achtergrond">${keuzes
                 .map((k) => `<button class="ak-staal${k.id === keuze ? ' gekozen' : ''}" role="radio" aria-checked="${k.id === keuze}" data-keuze="${k.id}" aria-label="${veilig(k.naam)}" style="background:${k.staal}"></button>`)
                 .join('')}</div>
                <p class="zacht klein ak-naam" id="ak-naam">${veilig(keuzes.find((k) => k.id === keuze)?.naam ?? '')}</p>`
             : ''
         }
         <button class="hoofdknop" id="beeld-deel" disabled>Deel als afbeelding</button>
         ${uitleg ? `<p class="zacht klein deel-uitleg">${veilig(uitleg)}</p>` : bijschrift ? '<p class="zacht klein deel-uitleg">Met links naar Kobo en bol.com. Valt de tekst weg? Plak hem dan zelf: hij staat op het klembord.</p>' : ''}
         ${tekst ? '<button class="tweede-knop" id="beeld-tekst">Deel als tekst, met afbeelding</button>' : ''}
       </div>
     </div>`
  );
  const laag = document.getElementById('beeld-laag');
  let adres = '';
  let bestand = null;
  const sluit = () => {
    laag.remove();
    if (adres) URL.revokeObjectURL(adres);
  };
  document.getElementById('beeld-sluit').addEventListener('click', sluit);
  laag.addEventListener('click', (e) => e.target === laag && sluit());
  let beurt = 0;
  const maakNu = () => {
    const deze = ++beurt;
    document.getElementById('beeld-deel').disabled = true;
    maak(keuze)
      .then((blob) => {
        if (!laag.isConnected || deze !== beurt) return;
        bestand = new File([blob], naam, { type: 'image/jpeg' });
        if (adres) URL.revokeObjectURL(adres);
        adres = URL.createObjectURL(blob);
        document.getElementById('beeld-vak').innerHTML = `<img class="deelkaart" src="${adres}" alt="" />`;
        document.getElementById('beeld-deel').disabled = false;
      })
      .catch(() => {
        if (deze === beurt) document.getElementById('beeld-vak').innerHTML = '<p class="zacht">De kaart maken lukte niet.</p>';
      });
  };
  maakNu();
  laag.querySelectorAll('[data-keuze]').forEach((k) =>
    k.addEventListener('click', () => {
      keuze = k.dataset.keuze;
      laag.querySelectorAll('[data-keuze]').forEach((x) => {
        x.classList.toggle('gekozen', x === k);
        x.setAttribute('aria-checked', String(x === k));
      });
      document.getElementById('ak-naam').textContent = keuzes.find((x) => x.id === keuze)?.naam ?? '';
      opKeuze?.(keuze);
      maakNu();
    })
  );
  document.getElementById('beeld-deel').addEventListener('click', async () => {
    if (!bestand) return;
    try {
      const uit = await deelBeeld(bestand, bijschrift);
      if (uit === 'kan niet') melding('Houd de afbeelding vast en kies Bewaar of Deel');
      if (uit === 'gedeeld') sluit();
    } catch {
      melding('Delen lukt hier niet');
    }
  });
  document.getElementById('beeld-tekst')?.addEventListener('click', async () => {
    try {
      const uit = await deelBoek(tekst, bestand);
      if (uit === 'gekopieerd') melding('Tekst gekopieerd. Plak hem waar je wilt.');
      if (uit !== 'geannuleerd') sluit();
    } catch {
      melding('Delen lukt hier niet');
    }
  });
}

// Een aantekening delen als kaart: de passage groot, het boek eronder.
function deelAantekening(a, boek) {
  const titel = (boek.auteurs ?? []).length ? `${boek.titel}, ${boek.auteurs.join(' & ')}` : boek.titel;
  toonBeeldDelen({
    kop: 'Aantekening delen',
    naam: 'aantekening.jpg',
    bijschrift: passageBericht(boek),
    tekst: `“${zonderOpmaak(a.tekst).trim()}”\n— ${titel}${a.pagina ? `, blz. ${a.pagina}` : ''}`,
    maak: async () => maakCitaatkaart(a, boek, await lokaleCover(boek), `Uitgelezen · ${PAYOFF}`),
  });
}

// Zoeken bij de online bibliotheek (alleen als je een abonnement hebt, zie Instellingen).
function biebZoekUrl(boek) {
  return `https://www.onlinebibliotheek.nl/catalogus.html?q=${encodeURIComponent(`${titelDelen(boek.titel).hoofd} ${eersteAuteur(boek)}`.trim())}`;
}

const schrijverHref = (naam) => `#/schrijver/${encodeURIComponent(naam)}`;

function alineasHtml(tekst) {
  return tekst
    .split(/\n\s*\n|\n/)
    .map((a) => a.trim())
    .filter(Boolean)
    .map((a) => `<p>${veilig(a)}</p>`)
    .join('');
}

async function toonAnalyse(maand) {
  const nr = schermNr;
  ruimCoversOp();
  const [boeken, rapporten] = await Promise.all([alleBoeken(), haalLeesRapporten()]);
  if (nr !== schermNr) return;
  try {
    if (maand === vorigeMaand(huidigeMaand())) localStorage.setItem('analyseGezien', maand);
  } catch {
    // Niet erg.
  }
  const r = maandRapport(boeken, maand);
  const tekst = rapporten[maand]?.tekst ?? '';
  const n = (x, een, meer) => `${x} ${x === 1 ? een : meer}`;
  const komma = (x) => x.toLocaleString('nl-NL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const tempo = (() => {
    const gem = r.gemiddeldEerder;
    const vergelijk = r.aantal > gem + 0.5 ? 'meer dan' : r.aantal < gem - 0.5 ? 'minder dan' : 'ongeveer evenveel als';
    const [j, m] = maand.split('-');
    return `Dat is ${vergelijk} in de drie maanden ervoor (gemiddeld ${komma(gem)}). In ${maandNaam(`${Number(j) - 1}-${m}`)} las je er ${r.vorigJaar}.`;
  })();
  app.innerHTML = `
    <header class="kop">
      <a class="terug" href="#/profiel"><span class="pijl" aria-hidden="true">‹</span> Profiel</a>
      <h1>${tweeKleur('Je', ' leesmaand')}</h1>
    </header>
    <p class="analyse-maand">${veilig(maandNaam(maand))}</p>
    ${
      !r.aantal
        ? '<p class="leeg">In deze maand heb je geen boek uitgelezen (of er staat geen leesdatum bij).</p>'
        : `
    <section class="statistieken">
      <div class="tegels">
        <div class="tegel"><strong>${r.aantal}</strong><span>${r.aantal === 1 ? 'boek' : 'boeken'}</span></div>
        <div class="tegel"><strong>${r.bladzijden || '–'}</strong><span>bladzijden</span></div>
        <div class="tegel"><strong>${r.sterren ? `${komma(r.sterren)}<small>★</small>` : '–'}</strong><span>gemiddeld</span></div>
      </div>
      <p class="zacht">${veilig(tempo)}</p>
      <button class="tweede-knop analyse-deel" id="analyse-deel">Deel je leesmaand</button>

      ${
        tekst
          ? `<h2 class="stat-kop">Het verhaal van je maand</h2><div class="analyse-tekst">${alineasHtml(tekst)}</div>
             <button class="link-knop" id="analyse-claude">Opnieuw laten schrijven door Claude</button>`
          : `<button class="tweede-knop" id="analyse-claude">Laat Claude er een verhaal van maken</button>`
      }

      <h2 class="stat-kop">Wat je las</h2>
      <ul class="analyse-boeken">${r.boeken
        .map((b) => `<li><strong>${veilig(b.titel)}</strong> <span class="zacht">${veilig(b.auteurs.join(', '))}${b.sterren ? ` · ${'★'.repeat(b.sterren)}` : ''}</span></li>`)
        .join('')}</ul>

      <h2 class="stat-kop">Genres</h2>
      ${stavenHtml(r.categorieen.map((c) => ({ label: c.naam, aantal: c.aantal })))}
      ${r.vormen.length ? `<h2 class="stat-kop">Gelezen als</h2>${stavenHtml(r.vormen.map((v) => ({ label: v.naam, aantal: v.aantal })))}` : ''}

      ${
        r.beste || r.zinnen.length
          ? `<h2 class="stat-kop">Hoogtepunten</h2>
             ${r.beste ? `<p>Je beste boek: <strong>${veilig(r.beste.titel)}</strong> van ${veilig(r.beste.auteurs.join(', '))} (${'★'.repeat(r.beste.sterren)}).</p>` : ''}
             ${r.zinnen.map((z) => `<blockquote class="analyse-zin">"${veilig(z.zin)}"<span>${veilig(z.titel)}</span></blockquote>`).join('')}`
          : ''
      }

      <h2 class="stat-kop">Schrijvers en reeksen</h2>
      <p>${((meer) => (meer.length ? `Meest gelezen: ${meer.map((s) => `${veilig(s.naam)} (${s.aantal})`).join(', ')}.` : ''))(r.schrijvers.filter((s) => s.aantal > 1))}
      ${r.nieuweSchrijvers.length ? `<br />Nieuw voor jou: ${r.nieuweSchrijvers.map(veilig).join(', ')}.` : ''}</p>
      ${r.reeksen.length ? `<p>Verder in een reeks: ${r.reeksen.map((x) => `${veilig(x.reeks)}${x.deel ? ` (deel ${x.deel})` : ''}`).join(', ')}.</p>` : ''}
    </section>`
    }
    <p class="zacht klein">Eerdere maanden vind je op je profielpagina.</p>
  `;
  document.getElementById('analyse-deel')?.addEventListener('click', () => {
    const deze = gelezenIn(boeken, maand).sort((a, b) => (b.sterren ?? 0) - (a.sterren ?? 0));
    toonBeeldDelen({
      kop: 'Je leesmaand delen',
      naam: `leesmaand-${maand}.jpg`,
      maak: async () => {
        const covers = (await Promise.all(deze.slice(0, 5).map(lokaleCover))).filter(Boolean);
        return maakMaandkaart(r, covers, r.zinnen[0]?.zin || eersteZin(tekst, 150), `Uitgelezen · ${PAYOFF}`);
      },
    });
  });
  document.getElementById('analyse-claude')?.addEventListener('click', () =>
    toonClaudeHulp({
      kop: `Je leesmaand ${maandNaam(maand, false)}`,
      uitleg: 'Claude maakt van de cijfers en je boeken een korte, persoonlijke terugblik. Die plak je hier terug; hij wordt bij deze maand bewaard.',
      opdracht: rapportOpdracht(r),
      plakKnop: 'Plak de terugblik van Claude',
      opPlak: async (tekst) => {
        await bewaarLeesRapport(maand, tekst);
        melding('Terugblik bewaard');
        if (location.hash === `#/analyse/${maand}`) toonAnalyse(maand);
      },
    })
  );
}

async function toonJaar(jaar) {
  const nr = schermNr;
  ruimCoversOp();
  const [boeken, rapporten, profiel] = await Promise.all([alleBoeken(), haalLeesRapporten(), haalProfiel()]);
  if (nr !== schermNr) return;
  try {
    if (jaar === terugblikJaar()) localStorage.setItem('jaarGezien', jaar);
  } catch {
    // Niet erg.
  }
  const r = jaarRapport(boeken, jaar);
  const tekst = rapporten[jaar]?.tekst ?? '';
  const komma = (x) => x.toLocaleString('nl-NL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const lopend = jaar === String(new Date().getFullYear()) && new Date().getMonth() < 11;
  const metId = (lijst) => lijst.map((b) => boeken.find((x) => x.id === b.id)).filter(Boolean);
  const kortMaand = (m) => ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'][Number(m.slice(5, 7)) - 1];
  app.innerHTML = `
    <header class="kop">
      <a class="terug" href="#/profiel"><span class="pijl" aria-hidden="true">‹</span> Profiel</a>
      <h1>${tweeKleur('Je', ' leesjaar')}</h1>
    </header>
    <p class="analyse-maand">${veilig(jaar)}${lopend ? ' <span class="tot-nu">tot nu toe</span>' : ''}</p>
    ${r.aantal ? `<a class="hoofdknop wrapped-knop" href="#/wrapped/${veilig(jaar)}">Bekijk je Boeken Wrapped</a>` : ''}
    ${
      !r.aantal
        ? '<p class="leeg">In dit jaar heb je geen boek uitgelezen (of er staat geen leesdatum bij).</p>'
        : `
    <section class="statistieken">
      <div class="tegels">
        <div class="tegel"><strong>${r.aantal}</strong><span>${r.aantal === 1 ? 'boek' : 'boeken'}</span></div>
        <div class="tegel"><strong>${r.bladzijden ? r.bladzijden.toLocaleString('nl-NL') : '–'}</strong><span>bladzijden</span></div>
        <div class="tegel"><strong>${r.sterren ? `${komma(r.sterren)}<small>★</small>` : '–'}</strong><span>gemiddeld</span></div>
      </div>
      <p class="zacht">${r.vorigJaar ? `In ${Number(jaar) - 1} las je er ${r.vorigJaar}. ` : ''}${r.drukste?.aantal ? `Je las het meest in ${veilig(maandNaam(r.drukste.maand, false))} (${r.drukste.aantal}).` : ''}${
        ((doel) => (doel ? ` ${r.aantal >= doel ? `Je leesdoel van ${doel} boeken heb je gehaald.` : `Je leesdoel was ${doel} boeken.`}` : ''))(profiel.leesdoelen?.[jaar])
      }</p>

      ${
        tekst
          ? `<h2 class="stat-kop">Het verhaal van je jaar</h2><div class="analyse-tekst">${alineasHtml(tekst)}</div>
             <button class="link-knop" id="jaar-claude">Opnieuw laten schrijven door Claude</button>`
          : `<button class="tweede-knop" id="jaar-claude">Laat Claude er een verhaal van maken</button>`
      }

      <h2 class="stat-kop">Per maand</h2>
      ${stavenHtml(r.perMaand.map((m) => ({ label: kortMaand(m.maand), aantal: m.aantal })))}
    </section>
    ${rijHtml(r.vijfSterren.length ? 'Je vijfsterrenboeken' : 'Je beste boeken', metId(r.vijfSterren.length ? r.vijfSterren : r.beste), 'Gelezen')}
    <section class="statistieken">
      ${
        r.zinnen.length
          ? `<h2 class="stat-kop">Uit je recensies</h2>
             ${r.zinnen.map((z) => `<blockquote class="analyse-zin">"${veilig(z.zin)}"<span>${veilig(z.titel)}</span></blockquote>`).join('')}`
          : ''
      }
      <h2 class="stat-kop">Genres</h2>
      ${stavenHtml(r.categorieen.map((c) => ({ label: c.naam, aantal: c.aantal })))}
      ${r.vormen.length ? `<h2 class="stat-kop">Gelezen als</h2>${stavenHtml(r.vormen.map((v) => ({ label: v.naam, aantal: v.aantal })))}` : ''}

      <h2 class="stat-kop">Schrijvers</h2>
      ${((meer) => (meer.length ? `<p>Meest gelezen: ${meer.map((x) => `${veilig(x.naam)} (${x.aantal})`).join(', ')}.</p>` : ''))(r.schrijvers.filter((x) => x.aantal > 1))}
      ${r.nieuweSchrijvers.length ? `<p>${r.nieuweSchrijvers.length === 1 ? 'Eén schrijver' : `${r.nieuweSchrijvers.length} schrijvers`} nieuw voor jou${r.nieuweSchrijvers.length <= 8 ? `: ${r.nieuweSchrijvers.map(veilig).join(', ')}` : ''}.</p>` : ''}
      ${r.langste ? `<p>Je dikste boek: <strong>${veilig(r.langste.titel)}</strong> (${r.langste.paginas} bladzijden).</p>` : ''}
    </section>`
    }
  `;
  // De rij covers hoort hier niet bij een tab in de lijst: dan ook geen 'Alles ›'.
  app.querySelectorAll('.rij-kop .link-knop').forEach((k) => k.remove());
  document.getElementById('jaar-claude')?.addEventListener('click', () =>
    toonClaudeHulp({
      kop: `Je leesjaar ${jaar}`,
      uitleg: 'Claude maakt van de cijfers en je boeken een persoonlijke terugblik op je jaar. Die plak je hier terug; hij wordt bij dit jaar bewaard.',
      opdracht: jaarOpdracht(r),
      plakKnop: 'Plak de terugblik van Claude',
      opPlak: async (t) => {
        await bewaarLeesRapport(jaar, t);
        melding('Terugblik bewaard');
        if (location.hash === `#/jaar/${jaar}`) toonJaar(jaar);
      },
    })
  );
}

// Boeken Wrapped: je leesjaar als schermvullende kaarten. Tik rechts voor de volgende,
// links voor de vorige. Bewust zonder bewegende overgangen (die knipperen op de iPhone).
// Elke kaart heeft een eigen kleur met daaroverheen een wazige cover voor de sfeer.
const WRAPPED_KLEUREN = ['#123a2d', '#5e2230', '#1b3760', '#6e4710', '#3a2459', '#1c4a4f', '#5a2f18', '#262f44', '#4a1f3d', '#203a2a', '#0d2a20', '#0d2a20', '#0d2a20'];

// Voor Wrapped: welke boeken van dit jaar verfilmd zijn. Met een grens; wat daarna nog
// binnenkomt, wordt toch bewaard (de volgende keer staat het er meteen).
function binnen(belofte, ms, anders) {
  return Promise.race([belofte.catch(() => anders), new Promise((klaar) => setTimeout(() => klaar(anders), ms))]);
}
async function wrappedFilms(volledig, namen, snel) {
  const films = [];
  const rij = namen.slice(0, 40);
  const werker = async () => {
    while (rij.length) {
      const naam = rij.shift();
      const lijst = await filmsVanSchrijver(naam, { snel }).catch(() => []);
      if (!lijst.length) continue;
      for (const b of volledig.filter((x) => eersteAuteur(x) === naam)) {
        const f = filmsVoorBoek(b, lijst)[0];
        if (f) films.push({ id: b.id, titel: b.titel, film: f.titel, jaar: f.jaar, serie: f.serie });
      }
    }
  };
  await Promise.all([werker(), werker(), werker()]);
  // Zelfde volgorde als het jaar, niet in de volgorde waarin het binnenkwam.
  const plek = new Map(volledig.map((b, i) => [b.id, i]));
  return films.sort((a, b) => plek.get(a.id) - plek.get(b.id));
}
async function wrappedOnline(volledig, { ms = 0, snel = false } = {}) {
  const namen = [...new Set(volledig.map((b) => eersteAuteur(b)).filter(Boolean))];
  const filmsKlaar = wrappedFilms(volledig, namen, snel);
  return { films: ms ? await binnen(filmsKlaar, ms, []) : await filmsKlaar.catch(() => []) };
}

// In december en januari: kort na het openen, één keer per dag, de verfilmingen van het
// leesjaar alvast ophalen. Dan hoeft Wrapped er straks niet op te wachten.
function wrappedVoorbereiden() {
  const jaar = terugblikJaar();
  const dag = vandaag();
  try {
    if (!jaar || !navigator.onLine || localStorage.getItem('wrappedVoorbereid') === dag) return;
  } catch {
    return;
  }
  setTimeout(async () => {
    const boeken = await alleBoeken();
    const r = jaarRapport(boeken, jaar);
    const volledig = r.boeken.map((b) => boeken.find((x) => x.id === b.id)).filter(Boolean);
    if (!volledig.length) return;
    await wrappedOnline(volledig).catch(() => null);
    try {
      localStorage.setItem('wrappedVoorbereid', dag);
    } catch {
      // Niet erg.
    }
  }, 20000);
}

// Laadscherm van Wrapped: drie covers van het jaar die om beurten opveren, en een regel die wisselt.
function wrappedLaden(volledig) {
  const covers = [...volledig].sort((a, b) => (b.cover instanceof Blob || !!b.coverUrl) - (a.cover instanceof Blob || !!a.coverUrl) || (b.sterren ?? 0) - (a.sterren ?? 0)).slice(0, 3);
  const zinnen = ['Bladzijden tellen…', 'Schrijvers opzoeken…', 'Verfilmingen zoeken…', 'Je jaar in kaarten zetten…'];
  app.innerHTML = `
    <div class="wrapped w-laden" role="status" aria-live="polite">
      <div class="w-laden-midden">
        <div class="w-laden-stapel">${covers.map((b) => coverHtml(b, 'w-laden-cover')).join('')}</div>
        <p class="w-laden-jaar">Je leesjaar</p>
        <p class="w-laden-zin">${zinnen[0]}</p>
      </div>
    </div>`;
  const animaties = [];
  // Web Animations: werkt op de iPhone betrouwbaarder dan CSS-animaties bij een nieuw scherm.
  app.querySelectorAll('.w-laden-cover').forEach((el, i) => {
    const kant = (i - (covers.length - 1) / 2) * 6;
    animaties.push(
      el.animate(
        [
          { transform: `translateY(0) rotate(${kant}deg)` },
          { transform: `translateY(-26px) rotate(${-kant / 2}deg)`, offset: 0.35 },
          { transform: `translateY(0) rotate(${kant}deg)`, offset: 0.7 },
          { transform: `translateY(0) rotate(${kant}deg)` },
        ],
        { duration: 1500, delay: i * 220, iterations: Infinity, easing: 'ease-in-out' }
      )
    );
  });
  const zin = app.querySelector('.w-laden-zin');
  let n = 0;
  const wissel = setInterval(() => {
    n = (n + 1) % zinnen.length;
    if (!zin?.isConnected) return;
    zin.textContent = zinnen[n];
    zin.animate?.([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'ease-out' });
  }, 1300);
  return () => {
    clearInterval(wissel);
    animaties.forEach((a) => a.cancel());
  };
}

async function toonWrapped(jaar) {
  const nr = schermNr;
  ruimCoversOp();
  const boeken = await alleBoeken();
  if (nr !== schermNr) return;
  const officieel = !!wrappedVanzelf(new Date(), '');
  try {
    // Pas als Wrapped 'officieel' klaar is (31 december of januari) telt hij als gezien.
    if (officieel && jaar === terugblikJaar()) {
      localStorage.setItem('jaarGezien', jaar);
      localStorage.setItem('wrappedVanzelf', jaar);
    }
  } catch {
    // Niet erg.
  }
  const r = jaarRapport(boeken, jaar);
  const wil = boeken
    .filter((b) => b.status === 'Wil ik lezen')
    .sort((a, b) => (b.cover instanceof Blob) - (a.cover instanceof Blob) || b.toegevoegdOp.localeCompare(a.toegevoegdOp))
    .map((b) => b.id);
  const volledig = r.boeken.map((b) => boeken.find((x) => x.id === b.id)).filter(Boolean);
  // Verfilmingen komen van internet; meestal staan ze al op de telefoon (zie
  // wrappedVoorbereiden). Hooguit tien seconden wachten, met een laadscherm; daarna zonder die
  // kaart (wat nog binnenkomt, wordt bewaard voor de volgende keer).
  let stopLaden = null;
  const laadTimer = setTimeout(() => {
    if (nr === schermNr) stopLaden = wrappedLaden(volledig);
  }, 300);
  const online = await wrappedOnline(volledig, { ms: 10000, snel: true });
  clearTimeout(laadTimer);
  stopLaden?.();
  if (nr !== schermNr) return;
  const kaarten = wrappedKaarten(r, { wil, volledig, films: online.films ?? [] });
  const lopend = jaar === String(new Date().getFullYear()) && !officieel;
  const komma = (x) => x.toLocaleString('nl-NL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const getal = (n) => n.toLocaleString('nl-NL');
  const kortMaand = (m) => ['j', 'f', 'm', 'a', 'm', 'j', 'j', 'a', 's', 'o', 'n', 'd'][Number(m.slice(5, 7)) - 1];
  const boek = (id) => boeken.find((x) => x.id === id);
  // Boeken van dit jaar, mooiste eerst en met een cover vooraan.
  const jaarBoeken = r.boeken
    .map((b) => boek(b.id))
    .filter(Boolean)
    .sort((a, b) => !!(b.cover instanceof Blob || b.coverUrl) - !!(a.cover instanceof Blob || a.coverUrl) || (b.sterren ?? 0) - (a.sterren ?? 0));
  const metCover = jaarBoeken.filter((b) => b.cover instanceof Blob || b.coverUrl);
  const covers = (lijst, klasse) => lijst.map((b) => coverHtml(b, klasse)).join('');
  const sfeer = (b) => (b && (b.cover instanceof Blob || b.coverUrl) ? coverSrc(b) : '');

  // Welke cover zorgt voor de sfeer op welke kaart.
  const sfeerVan = (k) => {
    switch (k.soort) {
      case 'quote':
        return sfeer(boek(k.id));
      case 'schrijvers':
        return sfeer(boek(k.ids?.[0]));
      case 'langste':
        return sfeer(boek(k.langste?.id));
      case 'begin':
        return sfeer(boek(k.eerste.id));
      case 'leeftijd':
        return sfeer(boek(k.oudste.id));
      case 'films':
        return sfeer(boek(k.films[0]?.id));
      case 'stapel':
      case 'race':
      case 'quiz':
        return '';
      case 'hoogtepunten':
        return sfeer(boek(k.boeken[0]?.id));
      case 'vooruit':
        return sfeer(boek(k.ids[0]));
      case 'intro':
      case 'slot':
        return '';
      default:
        return sfeer(metCover[kaarten.indexOf(k) % Math.max(1, metCover.length)]);
    }
  };

  const inhoud = (k) => {
    switch (k.soort) {
      case 'intro':
        return `<div class="w-muur" aria-hidden="true">${covers(metCover.concat(metCover, metCover).slice(0, 18), 'w-muur-cover')}</div>
          <div class="w-midden">
            <p class="w-label">Boeken Wrapped</p>
            <p class="w-jaar">${veilig(k.jaar)}</p>
            <p class="w-tekst w-zacht">${r.aantal ? `Een jaar vol verhalen${lopend ? ', tot nu toe' : ''}.` : 'In dit jaar staat nog geen uitgelezen boek met een leesdatum.'}</p>
            ${r.aantal ? '<p class="w-hint">Tik om te beginnen</p>' : ''}
          </div>`;
      case 'aantal':
        return `<p class="w-label">Dit jaar las je</p>
          <p class="w-reuze">${k.aantal}</p><p class="w-groot">${k.aantal === 1 ? 'boek' : 'boeken'}</p>
          ${k.bladzijden ? `<p class="w-tekst">Samen <strong>${getal(k.bladzijden)}</strong> bladzijden.</p>` : ''}
          ${k.vergelijking ? `<p class="w-tekst w-zacht">${veilig(k.vergelijking)}.</p>` : ''}
          <div class="w-stapel">${covers(metCover.slice(0, 7), 'w-stapel-cover')}</div>`;
      case 'maanden': {
        const max = Math.max(1, ...k.perMaand.map((m) => m.aantal));
        return `<p class="w-label">Je drukste leesmaand</p><p class="w-groot">${veilig(k.drukste)}</p>
          <p class="w-tekst">${k.druksteAantal} ${k.druksteAantal === 1 ? 'boek' : 'boeken'} uitgelezen. Het lezen had toen even voorrang.</p>
          <div class="w-staven">${k.perMaand
            .map((m) => `<div><span style="height:${Math.max(3, Math.round((m.aantal / max) * 100))}%"${m.aantal === k.druksteAantal ? ' class="top"' : ''}></span><small>${kortMaand(m.maand)}</small></div>`)
            .join('')}</div>`;
      }
      case 'stapel': {
        const rij = jaarBoeken.slice(0, 14);
        return `<p class="w-label">Als je ze op elkaar legt</p>
          <p class="w-reuze w-middel">${veilig(k.tekst)}</p>
          <p class="w-tekst">${veilig(k.zin)} Al je ${getal(k.bladzijden)} bladzijden op papier, op één stapel.</p>
          <div class="w-toren" style="--h:${Math.round(k.hoogte * 100)}%">${rij
            .map((b, i) => `<i style="--c:${CATEGORIE_KLEUR[b.categorie] ?? '#8a8f8c'};--d:${Math.max(4, Math.min(16, Math.round((b.paginas || 250) / 40)))}px;--s:${(i % 3) - 1}"></i>`)
            .join('')}</div>`;
      }
      case 'begin': {
        const a = boek(k.eerste.id);
        const z = boek(k.laatste.id);
        const dag = (d) => new Date(`${d}T12:00`).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' });
        return `<p class="w-label">Van kaft tot kaft</p><p class="w-groot">Zo begon en eindigde je jaar</p>
          <div class="w-tweeluik">
            <figure>${a ? coverHtml(a, 'w-cover') : ''}<figcaption><small>Eerste · ${veilig(dag(k.eerste.datum))}</small>${veilig(titelDelen(a?.titel ?? '').hoofd)}</figcaption></figure>
            <span class="w-pijl" aria-hidden="true">→</span>
            <figure>${z ? coverHtml(z, 'w-cover') : ''}<figcaption><small>${lopend ? 'Laatste tot nu toe' : 'Laatste'} · ${veilig(dag(k.laatste.datum))}</small>${veilig(titelDelen(z?.titel ?? '').hoofd)}</figcaption></figure>
          </div>`;
      }
      case 'race': {
        const max = Math.max(...k.genres.map((g) => g.aantal));
        const winnaar = k.wissels.at(-1);
        const tekst =
          k.wissels.length === 1
            ? `${winnaar.genre} lag het hele jaar voorop.`
            : `In ${maandNaam(winnaar.maand, false)} nam ${winnaar.genre} de leiding${k.wissels.length > 2 ? `, na ${k.wissels.length - 1} wissels` : ''}.`;
        return `<p class="w-label">De genre-race</p><p class="w-groot">Wie won je jaar?</p>
          <div class="w-race">${k.genres
            .map((g, i) => `<div class="w-baan"><span class="w-naam">${veilig(g.naam)}</span><span class="w-balk" style="--w:${Math.max(8, Math.round((g.aantal / max) * 100))}%;--c:${CATEGORIE_KLEUR[g.naam] ?? '#8a8f8c'}"><b>${g.aantal}</b></span>${i === 0 ? '<span class="w-vlag" aria-hidden="true">🏁</span>' : ''}</div>`)
            .join('')}</div>
          <p class="w-tekst">${veilig(tekst)}</p>`;
      }
      case 'leeftijd': {
        const b = boek(k.oudste.id);
        return `<p class="w-label">Je leesleeftijd</p><p class="w-reuze">${k.leeftijd}</p><p class="w-groot">jaar</p>
          <p class="w-tekst">Zo oud zijn je boeken gemiddeld${k.nieuw ? `, en ${k.nieuw === 1 ? 'één was' : `${k.nieuw} waren`} gloednieuw` : ''}. ${veilig(k.zin)}</p>
          <div class="w-bron">${b ? coverHtml(b, 'w-bron-cover') : ''}<span>Het oudste: <strong>${veilig(titelDelen(k.oudste.titel).hoofd)}</strong><br />uit ${k.oudste.jaar}</span></div>`;
      }
      case 'films':
        return `<p class="w-label">Ook op het scherm</p><p class="w-reuze">${k.aantal}</p><p class="w-groot">${k.aantal === 1 ? 'boek is verfilmd' : 'boeken zijn verfilmd'}</p>
          <ul class="w-films">${k.films
            .map((f) => {
              const b = boek(f.id);
              return `<li>${b ? coverHtml(b, 'w-bron-cover') : ''}<span><strong>${veilig(titelDelen(f.titel).hoofd)}</strong><br />${f.serie ? 'Serie' : 'Film'}${f.jaar ? ` uit ${f.jaar}` : ''}${kaal(f.film) !== kaal(f.titel) ? `: ${veilig(f.film)}` : ''}</span></li>`;
            })
            .join('')}</ul>
          <p class="w-tekst w-zacht">Eerst het boek, dan de film. Of andersom?</p>`;
      case 'quiz':
        return `<p class="w-label">Even testen</p><p class="w-groot">Welk boek gaf je dit jaar de meeste sterren?</p>
          <div class="w-quiz" data-winnaar="${k.winnaar}">${k.opties
            .map((o) => {
              const b = boek(o.id);
              return `<button class="w-optie" data-id="${o.id}">${b ? coverHtml(b, 'w-cover') : ''}<span class="w-optie-titel">${veilig(titelDelen(o.titel).hoofd)}</span><span class="w-optie-sterren">${'★'.repeat(o.sterren)}</span></button>`;
            })
            .join('')}</div>
          <p class="w-tekst w-zacht w-quiz-uitslag">Tik op een cover.</p>`;
      case 'genre':
        return `<p class="w-label">Je topgenre</p><p class="w-reuze">${k.procent}%</p><p class="w-groot">${veilig(k.naam)}</p>
          ${k.rest.length ? `<ul class="w-lijst">${k.rest.map((g) => `<li><span>${veilig(g.naam)}</span><span>${g.procent}%</span></li>`).join('')}</ul>` : ''}`;
      case 'schrijvers': {
        const van = (k.ids ?? []).map(boek).filter(Boolean).slice(0, 3);
        return `${k.top ? `<p class="w-label">Je meest gelezen schrijver</p><p class="w-groot">${veilig(k.top.naam)}</p>
            <p class="w-tekst">${k.top.aantal} boeken dit jaar. Daar zat duidelijk een klik.</p>
            ${van.length ? `<div class="w-waaier">${covers(van, 'w-waaier-cover')}</div>` : ''}` : ''}
          ${k.nieuw ? `<p class="w-label${k.top ? ' w-ruimte' : ''}">Nieuw voor jou</p><p class="w-reuze w-middel">${k.nieuw}</p><p class="w-tekst">${k.nieuw === 1 ? 'schrijver die je nog niet eerder las.' : 'schrijvers die je nog niet eerder las.'}</p>` : ''}`;
      }
      case 'quote': {
        const b = boek(k.id);
        return `<p class="w-label">In je eigen woorden</p>
          <blockquote class="w-quote">${veilig(k.zin)}</blockquote>
          <div class="w-bron">${b ? coverHtml(b, 'w-bron-cover') : ''}<span>Over <strong>${veilig(titelDelen(k.titel).hoofd)}</strong>${b?.sterren ? `<br />${'★'.repeat(b.sterren)}` : ''}</span></div>`;
      }
      case 'langste': {
        const b = k.langste && boek(k.langste.id);
        return `${k.langste ? `<p class="w-label">Je dikste boek</p>
            ${b ? `<div class="w-een">${coverHtml(b, 'w-een-cover')}</div>` : ''}
            <p class="w-groot">${veilig(titelDelen(k.langste.titel).hoofd)}</p><p class="w-tekst">${getal(k.langste.paginas)} bladzijden. En je hebt hem uit.${k.dunste && k.dunste.paginas < k.langste.paginas ? ` Je dunste: ${veilig(titelDelen(k.dunste.titel).hoofd)}, ${getal(k.dunste.paginas)} bladzijden.` : ''}</p>` : ''}
          ${k.vorm ? `<p class="w-label${k.langste ? ' w-ruimte' : ''}">Je las vooral</p><p class="w-groot">${veilig(k.vorm.naam.toLowerCase())}</p><p class="w-tekst">${k.vorm.procent}% van je boeken.</p>` : ''}`;
      }
      case 'hoogtepunten': {
        const lijst = k.boeken.map((b) => boek(b.id)).filter(Boolean);
        return `<p class="w-label">${k.vijf ? (lijst.length === 1 ? 'Je vijfsterrenboek' : 'Je vijfsterrenboeken') : 'Je beste boeken'}</p>
          <p class="w-groot">${k.vijf ? 'De boeken die bleven hangen' : 'Dit vond je het mooist'}</p>
          <div class="w-covers${lijst.length <= 2 ? ' groot' : ''}">${lijst.map((b) => `<figure>${coverHtml(b, 'w-cover')}<figcaption>${veilig(titelDelen(b.titel).hoofd)}</figcaption></figure>`).join('')}</div>
          ${k.sterren ? `<p class="w-tekst w-zacht">Gemiddeld gaf je ${komma(k.sterren)} ★</p>` : ''}`;
      }
      case 'type':
        return `<div class="w-midden"><p class="w-label">Jouw lezerstype</p><p class="w-type">${veilig(k.naam)}</p><p class="w-tekst">${veilig(k.zin)}</p></div>`;
      case 'vooruit': {
        const lijst = k.ids.map(boek).filter(Boolean);
        return `<p class="w-label">Op naar ${k.volgendJaar}</p>
          <p class="w-groot">Er ${k.aantal === 1 ? 'wacht nog één boek' : `wachten nog ${k.aantal} boeken`} op je</p>
          <div class="w-plank">${covers(lijst, 'w-plank-cover')}</div>
          <p class="w-tekst w-zacht">Welke pak je als eerste?</p>`;
      }
      case 'slot':
        return `<p class="w-label">Boeken Wrapped ${veilig(k.jaar)}</p>
          <div id="wrapped-beeld" class="w-beeld"><p class="w-tekst">De samenvatting wordt gemaakt…</p></div>
          <p class="w-citaat">“${veilig(LEESCITAAT.tekst)}”<span>${veilig(LEESCITAAT.bron)}</span></p>
          <div class="w-knoppen">
            <button class="w-knop" id="wrapped-deel" disabled>Deel</button>
            <a class="w-knop w-licht" href="#/jaar/${veilig(k.jaar)}">Meer details</a>
          </div>`;
      default:
        return '';
    }
  };

  app.innerHTML = `
    <div class="wrapped" id="wrapped">
      <div class="w-voortgang">${kaarten.map(() => '<span></span>').join('')}</div>
      <a class="w-sluit" href="#/" aria-label="Sluiten">×</a>
      ${kaarten
        .map((k, i) => {
          const achter = sfeerVan(k);
          return `<section class="w-kaart w-k-${k.soort}" data-nr="${i}" style="background-color:${WRAPPED_KLEUREN[i % WRAPPED_KLEUREN.length]}"${i ? ' hidden' : ''}>
            ${achter ? `<img class="w-achter" src="${veilig(achter)}" alt="" />` : ''}
            <div class="w-inhoud">${inhoud(k)}</div>
          </section>`;
        })
        .join('')}
    </div>`;

  let nu = 0;
  const balkjes = [...document.querySelectorAll('.w-voortgang span')];
  const toon = (i) => {
    nu = Math.max(0, Math.min(kaarten.length - 1, i));
    document.querySelectorAll('.w-kaart').forEach((el) => (el.hidden = Number(el.dataset.nr) !== nu));
    balkjes.forEach((b, j) => b.classList.toggle('vol', j <= nu));
    // Op de race- en stapelkaart groeien de balken en de toren even op (alleen binnen de kaart).
    const kaart = document.querySelector(`.w-kaart[data-nr="${nu}"]`);
    if (kaart && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      kaart.querySelectorAll('.w-balk').forEach((el, i) =>
        el.animate?.([{ width: '8%' }, { width: getComputedStyle(el).width }], { duration: 900, delay: i * 120, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'backwards' })
      );
      kaart.querySelectorAll('.w-toren i').forEach((el, i, alle) =>
        el.animate?.([{ opacity: 0, transform: 'translateY(-40px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: (alle.length - 1 - i) * 70, easing: 'ease-out', fill: 'backwards' })
      );
    }
  };
  toon(0);
  document.getElementById('wrapped').addEventListener('click', (e) => {
    // Quiz: een keuze laat het goede antwoord zien.
    const optie = e.target.closest('.w-optie');
    if (optie) {
      const vak = optie.closest('.w-quiz');
      if (vak.classList.contains('klaar')) return;
      const goed = optie.dataset.id === vak.dataset.winnaar;
      vak.classList.add('klaar');
      optie.classList.add('gekozen');
      vak.querySelector(`[data-id="${vak.dataset.winnaar}"]`).classList.add('winnaar');
      vak.nextElementSibling.textContent = goed ? 'Goed! Die bleef je het best bij.' : 'Bijna. Dit was je favoriet.';
      return;
    }
    if (e.target.closest('a, button')) return;
    toon(e.clientX < window.innerWidth / 3 ? nu - 1 : nu + 1);
  });

  // De deelbare samenvatting op de laatste kaart, met covers die op de telefoon zelf staan.
  const slot = kaarten.at(-1);
  if (slot.soort !== 'slot') return;
  let bestand = null;
  const laad = (b) =>
    new Promise((klaar) => {
      const img = new Image();
      const src = URL.createObjectURL(b.cover);
      coverLinks.add(src);
      img.onload = () => klaar(img);
      img.onerror = () => klaar(null);
      img.src = src;
    });
  Promise.all(jaarBoeken.filter((b) => b.cover instanceof Blob).slice(0, 4).map(laad))
    .then((imgs) => maakWrappedAfbeelding(slot, imgs.filter(Boolean)))
    .then((blob) => {
      if (nr !== schermNr) return;
      bestand = new File([blob], `boeken-wrapped-${jaar}.jpg`, { type: 'image/jpeg' });
      const adres = URL.createObjectURL(blob);
      coverLinks.add(adres);
      document.getElementById('wrapped-beeld').innerHTML = `<img src="${adres}" alt="Samenvatting van je leesjaar ${veilig(jaar)}" />`;
      document.getElementById('wrapped-deel').disabled = false;
    })
    .catch(() => {
      document.getElementById('wrapped-beeld').innerHTML = '<p class="w-tekst">De samenvatting maken lukte niet.</p>';
    });
  document.getElementById('wrapped-deel').addEventListener('click', async () => {
    if (!bestand) return;
    if (navigator.canShare?.({ files: [bestand] })) {
      try {
        await navigator.share({ files: [bestand] });
      } catch (e) {
        if (e.name !== 'AbortError') melding('Delen lukt hier niet');
      }
    } else {
      melding('Houd de afbeelding vast en kies Bewaar of Deel');
    }
  });
}

async function toonKoboCheck() {
  const nr = schermNr;
  ruimCoversOp();
  const wachtend = (await alleBoeken())
    .filter((b) => b.koboWacht)
    .sort((a, b) => kaal(a.titel).localeCompare(kaal(b.titel), 'nl'));
  if (nr !== schermNr) return;
  const laatst = leesDatum('koboCheck');
  app.innerHTML = `
    <header class="kop">
      <a class="terug" href="${terugNaar.href}"><span class="pijl" aria-hidden="true">‹</span> ${terugNaar.naam}</a>
      <h1>${tweeKleur('Kobo', '-check')}</h1>
    </header>
    <p class="zacht">Tik op <b>Bekijk bij Kobo</b> om het boek op kobo.com te zien. Staat er dat het bij Kobo Plus hoort, download het dan en tik hier op <b>Gedownload</b>.</p>
    <p class="zacht klein">${laatst ? `Vorige check: ${laatst.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })}.` : 'Nog niet eerder gecontroleerd.'}</p>
    ${
      wachtend.length
        ? `<ul class="lijst" id="kobo-lijst">${wachtend
            .map(
              (b) => `
          <li class="kobo-regel" data-id="${b.id}">
            <div class="cover-vak">${coverHtml(b, 'cover-klein', lijstLinks)}</div>
            <div class="kobo-inhoud">
              <div class="boek-tekst"><strong>${veilig(b.titel)}</strong><span>${veilig(auteurTekst(b))}</span></div>
              <div class="kobo-knoppen">
                <a class="kobo-bekijk" href="${koboZoekUrl(b)}" target="_blank" rel="noopener">Bekijk bij Kobo ↗</a>
                <button class="kobo-gedownload" data-gedownload="${b.id}">Gedownload</button>
              </div>
            </div>
          </li>`
            )
            .join('')}</ul>
           <button class="hoofdknop" id="kobo-klaar">Klaar, volgende maand weer</button>`
        : '<p class="leeg">Er wachten geen boeken op Kobo Plus.</p>'
    }`;
  document.getElementById('kobo-lijst')?.addEventListener('click', async (e) => {
    const knop = e.target.closest('[data-gedownload]');
    if (!knop) return;
    const id = Number(knop.dataset.gedownload);
    const boek = await haalBoek(id);
    // Net als op de boekpagina: gedownload in Kobo = e-book, als je nog niets had gekozen.
    await boekBijwerken(id, { koboWacht: false, koboGedownload: true, ...(boek && !boek.leesvorm ? { leesvorm: 'ebook' } : {}) });
    const li = knop.closest('li');
    li.classList.add('klaar');
    knop.outerHTML = '<span class="kobo-gedownload klaar">Gedownload ✓</span>';
    melding('Op Gedownload in Kobo gezet');
  });
  document.getElementById('kobo-klaar')?.addEventListener('click', () => {
    zetDatum('koboCheck');
    location.hash = '#/';
    melding('Fijn. Over een maand weer een seintje');
  });
}

const INRICHTEN = maakInrichten(localStorage);
const PROFIEL_INRICHTEN = maakInrichten(localStorage, PROFIEL_BLOKKEN, 'profielBlokken');
try {
  // Eén keer (december 2026): het Bijbelkaartje werd een blok van Actueel. In een eigen indeling
  // komt het bovenaan, zoals het altijd stond.
  if (!localStorage.getItem('bijbelBlok')) {
    try {
      const bewaard = JSON.parse(localStorage.getItem('actueelBlokken') || 'null');
      if (Array.isArray(bewaard) && !bewaard.some((x) => x?.id === 'bijbel')) localStorage.setItem('actueelBlokken', JSON.stringify(zetBijbelBlok(bewaard, true)));
      localStorage.setItem('bijbelBlok', 'ja');
    } catch {
      // Geen opslag: dan de vaste volgorde, met de Bijbel bovenaan.
    }
  }
  // Eén keer: Terugblikken boven de vijfsterrenboeken, ook als je het profiel al had ingericht.
  if (!localStorage.getItem('terugblikVoorTop')) {
    const bewaard = JSON.parse(localStorage.getItem('profielBlokken') || 'null');
    if (Array.isArray(bewaard)) localStorage.setItem('profielBlokken', JSON.stringify(terugblikVoorTop(bewaard)));
    localStorage.setItem('terugblikVoorTop', 'ja');
  }
} catch {
  // Geen opslag: dan de vaste volgorde.
}
let profielInrichtenOpen = false;

// Nieuw ontwerp: de titel bij Nu aan het lezen wordt kleiner tot het langste woord heel past,
// in plaats van dat een woord als RADIOJAAR halverwege wordt afgebroken.
function pasHeldTitels() {
  if (!proefAan()) return;
  const pas = () =>
    document.querySelectorAll('.held:not(.tip-held) .held-tekst strong').forEach((el) => {
      el.style.fontSize = '';
      el.style.overflowWrap = '';
      if (!el.clientWidth) return;
      let px = parseFloat(getComputedStyle(el).fontSize);
      while (el.scrollWidth > el.clientWidth + 1 && px > 18) {
        px -= 1;
        el.style.fontSize = `${px}px`;
      }
      if (el.scrollWidth > el.clientWidth + 1) el.style.overflowWrap = 'anywhere';
    });
  pas();
  document.fonts?.ready.then(pas);
}

// De payoff van Uitgelezen (nieuw ontwerp).
const PAYOFF = 'Het verhaal blijft.';

// Het ontwerp 'Uitgelezen' staat altijd aan (de klasse 'proef' op <html> zet public/thema.js).
const proefAan = () => document.documentElement.classList.contains('proef');
let actueelInrichtenOpen = false;

function startHtml(boeken, profiel = {}) {
  const nu = boeken.filter((b) => b.status === 'Bezig');
  const gelezen = boeken
    .filter((b) => b.status === 'Gelezen')
    .sort((a, b) => laatsteLeesdatum(b).localeCompare(laatsteLeesdatum(a)) || b.toegevoegdOp.localeCompare(a.toegevoegdOp))
    .slice(0, 12);
  const wil = boeken
    .filter((b) => b.status === 'Wil ik lezen')
    .sort((a, b) => b.toegevoegdOp.localeCompare(a.toegevoegdOp))
    .slice(0, 12);
  // De blokken van Actueel; de volgorde en wat aan staat kies je zelf (Actueel inrichten).
  const blokken = {
    nu: (eerste) => `
      <div class="rij-kop${eerste ? ' eerste-kop' : ' kop-ruimte'}"><h2>Nu aan het lezen</h2>${nu.length > 1 ? `<span class="zacht">${nu.length} boeken</span>` : ''}</div>
      ${
        nu.length
          ? `<div class="helden${nu.length > 1 ? ' meer' : ''}">${nu.map(heldHtml).join('')}</div>`
          : `<div class="held leeg-held">
               <div class="held-tekst">
                 <strong>Wat ga je hierna lezen?</strong>
                 <span>Open een boek en kies <b>Aan het lezen</b>, dan staat het hier.</span>
               </div>
             </div>`
      }`,
    bijbel: () => (LEESPLAN_AAN ? '<div id="bijbel-vak"></div>' : ''),
    nieuws: () => '<section class="nieuws" id="nieuws-rij" hidden></section>',
    gelezen: () => rijHtml('<span class="naam-nu">Onlangs gelezen</span><span class="naam-proef">Gelezen</span>', gelezen, 'Gelezen'),
    tips: () => '<section class="rij" id="tips-rij" hidden></section>',
    wil: () => rijHtml('Wil ik lezen', wil, 'Wil ik lezen'),
    // Vandaag, jaren geleden: één rustige regel als je op deze datum eerder een boek uitlas.
    opdezedag: () => {
      const nu = vandaag();
      const treffers = boeken
        .flatMap((b) => (b.leesdata ?? []).filter((d) => d.slice(5) === nu.slice(5) && d < nu.slice(0, 4)).map((d) => ({ b, jaar: Number(d.slice(0, 4)) })))
        .sort((x, y) => y.jaar - x.jaar);
      if (!treffers.length) return '';
      const { b, jaar } = treffers[0];
      const jaren = Number(nu.slice(0, 4)) - jaar;
      return `<a class="op-deze-dag" href="#/boek/${b.id}">
          <span class="odd-teken" aria-hidden="true">↺</span>
          <span>${jaren === 1 ? 'Een jaar' : `${jaren} jaar`} geleden las je <b>${veilig(titelDelen(b.titel).hoofd)}</b> uit${b.sterren ? ` <span class="klein-ster">${'★'.repeat(b.sterren)}</span>` : ''}</span>
          <b aria-hidden="true">›</b>
        </a>`;
    },
    // Onderdelen van het profiel, naar keuze ook hier.
    leesdoel: () => leesdoelHtml(boeken, profiel, false, true),
    top: () =>
      rijHtml(
        'Mijn vijfsterrenboeken',
        boeken.filter((b) => b.sterren === 5).sort((a, b) => laatsteLeesdatum(b).localeCompare(laatsteLeesdatum(a))).slice(0, 12),
        'Gelezen'
      ),
    cijfers: () => {
      const vanaf = geldigeStartmaand(profiel.statsVanaf) || huidigeMaand();
      const st = berekenStatistieken(boeken, vanaf);
      if (!st.gelezen) return '';
      const komma = (x) => x.toLocaleString('nl-NL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      return `
        <section class="actueel-cijfers">
          <div class="rij-kop kop-ruimte"><h2>Sinds ${maandTekst(vanaf)}</h2><a class="link-knop" href="#/profiel">Meer ›</a></div>
          <div class="tegels">
            <div class="tegel"><strong>${st.gelezen}</strong><span>gelezen</span></div>
            <div class="tegel"><strong>${st.dezeMaand}</strong><span>deze maand</span></div>
            <div class="tegel"><strong>${st.gemiddeld ? `${komma(st.gemiddeld)}<small>★</small>` : '–'}</strong><span>gemiddeld</span></div>
          </div>
        </section>`;
    },
    profiel: () => `<div class="rij-kop kop-ruimte"><h2>Jij als lezer</h2></div>${profielTegels(profiel, boeken)}`,
    terugblik: () => {
      const html = terugblikHtml(boeken);
      return html ? `<section class="actueel-terugblik">${html.replace('<h2 class="stat-kop">Terugblikken</h2>', '<div class="rij-kop kop-ruimte"><h2>Terugblikken</h2></div>')}</section>` : '';
    },
  };
  return `
    <section class="start">
      ${inSafari() ? safariHtml() : ''}
      ${moetHerinneren() ? herinneringHtml() : ''}
      ${jaarKaartHtml(boeken)}
      ${analyseKaartHtml(boeken)}
      ${koboSeintjeHtml(boeken)}
      ${INRICHTEN.indeling()
        .filter((b) => b.aan)
        // 'Eerste' (kop zonder ruimte erboven) is het eerste blok met een kop; het Bijbelkaartje telt niet mee.
        .map((b, i, rij) => blokken[b.id]?.(i === rij.findIndex((x) => x.id !== 'bijbel')) ?? '')
        .join('')}
      <div class="inrichten-onder">
        <button class="link-knop stil-link" id="inrichten-knop" aria-expanded="${actueelInrichtenOpen}">${actueelInrichtenOpen ? 'Klaar met inrichten' : 'Actueel inrichten ›'}</button>
        ${
          actueelInrichtenOpen
            ? `<div class="inrichten-vak" id="inrichten">
                 <p class="zacht klein">Zet blokken aan of uit. Houd ⠿ vast en sleep een blok naar zijn plek.</p>
                 ${inrichtenHtml(INRICHTEN.indeling().filter((b) => LEESPLAN_AAN || b.id !== 'bijbel'), veilig)}
               </div>`
            : ''
        }
      </div>
    </section>`;
}

async function toonLijst(pagina = 'start') {
  const nr = schermNr;
  ruimCoversOp();
  const [boeken, profiel, foto] = await Promise.all([alleBoeken(), haalProfiel(), profielFotoAdres()]);
  // Intussen naar een ander scherm gegaan? Dan dit scherm niet meer tekenen.
  if (nr !== schermNr) return;
  const leeg = `<p class="leeg">Nog geen boeken.<br />Tik onderin op <b>Toevoegen</b> om je eerste boek toe te voegen.</p>`;

  // Actueel (de startpagina): wat je nu leest, tips, je rijen en het nieuws.
  if (pagina === 'start') {
    app.innerHTML = `
    <header class="woordmerk">
      <a class="instellingen-icoon" href="#/instellingen" aria-label="Instellingen">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 0 0-1.7-1l-.4-2.7h-4l-.4 2.7a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.5L4.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.4 7.4 0 0 0 1.7 1l.4 2.7h4l.4-2.7a7.4 7.4 0 0 0 1.7-1l2.5 1 2-3.5zM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" /></svg>
      </a>
      <div class="kop-naam">
        <h1><span class="naam-nu">Boeken</span><span class="naam-proef"><span class="uit">Uit</span>gelezen</span></h1>
      </div>
      <a class="profiel-icoon${foto ? ' met-foto' : ''}" href="#/profiel" aria-label="Mijn profiel">${
        foto
          ? `<img src="${veilig(foto)}" alt="" />`
          : profiel.naam
            ? veilig(profiel.naam.charAt(0).toUpperCase())
            : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm0 2c-4.4 0-8 2.2-8 5v1h16v-1c0-2.8-3.6-5-8-5z" /></svg>'
      }</a>
    </header>
    ${boeken.length ? startHtml(boeken, profiel) : `${inSafari() ? safariHtml() : ''}${LEESPLAN_AAN && INRICHTEN.indeling().find((b) => b.id === 'bijbel')?.aan ? '<div id="bijbel-vak"></div>' : ''}${leeg}`}
  `;
    if (!boeken.length) return void vulBijbelKaart().catch(() => {});
  document.getElementById('jaar-later')?.addEventListener('click', (e) => {
    e.preventDefault();
    zetDatum('jaarLater');
    document.getElementById('jaar-kaart')?.remove();
  });
  document.getElementById('analyse-later')?.addEventListener('click', (e) => {
    e.preventDefault();
    zetDatum('analyseLater');
    document.getElementById('analyse-kaart')?.remove();
  });
  document.getElementById('kobo-later')?.addEventListener('click', () => {
    zetDatum('koboLater');
    document.getElementById('kobo-seintje')?.remove();
  });
  document.getElementById('later')?.addEventListener('click', () => {
    herinnerLater();
    document.querySelector('.herinnering').remove();
  });

    document.getElementById('inrichten-knop')?.addEventListener('click', () => {
      actueelInrichtenOpen = !actueelInrichtenOpen;
      const y = window.scrollY;
      herteken().then(() => window.scrollTo(0, y));
    });
    const inrichtVak = document.getElementById('inrichten');
    if (inrichtVak) {
      koppelInrichten(inrichtVak, INRICHTEN, (focus) => {
        const y = window.scrollY;
        herteken().then(() => {
          window.scrollTo(0, y);
          if (focus) document.querySelector(`#inrichten ${focus}`)?.focus();
        });
      });
    }
    document.querySelectorAll('[data-achtergrond]').forEach((el) => {
      el.style.backgroundImage = `url(${JSON.stringify(el.dataset.achtergrond)})`;
    });
    document.querySelectorAll('.held').forEach((held) => kleurVlakNaarCover(held, held.querySelector('img.held-cover')));
    // Het kaartje 'Je leesmaand' in de kleur van de boeken van die maand (de middelste cover).
    const maandTegel = document.getElementById('analyse-kaart');
    if (maandTegel) {
      const tc = maandTegel.querySelectorAll('img.tegel-cover');
      kleurVlakNaarCover(maandTegel, tc[1] ?? tc[0]);
    }
    vulBijbelKaart().catch(() => {});
    pasHeldTitels();
    // 'Alles ›' bij een rij: naar die tab op de pagina Boeken.
    document.querySelector('.start')?.addEventListener('click', (e) => {
      const knop = e.target.closest('[data-naar-tab]');
      if (!knop) return;
      tab = knop.dataset.naarTab;
      try {
        localStorage.setItem('tab', tab);
      } catch {
        // Niet erg.
      }
      location.hash = '#/boeken';
    });
    // Tips en nieuws komen van buiten; gaat daar iets mis, dan blijft de rest gewoon werken.
    await toonTipsRij(boeken).catch(() => {});
    toonNieuws(boeken).catch(() => {});
    return;
  }

  // De pagina Boeken: al je boeken, met zoeken, tabjes, sorteren en kiezen.
  app.innerHTML = `
    <header class="kop boeken-kop"><h1><span class="naam-nu">Boeken</span><span class="naam-proef">${tweeKleur('Mijn', ' boeken')}</span></h1>${boeken.length ? weergaveKeuze('boeken') : ''}</header>
    ${
      boeken.length
        ? `<div class="lijst-bediening zoek-vak">
             <input id="lijst-zoek" type="search" placeholder="Zoek op titel, auteur, genre of reeks" value="${veilig(zoekterm)}" autocomplete="off" enterkeyhint="search" />
           </div>
           <nav class="tabs" id="tabs">${TABS.map(
            (t) => `<button class="tab${t === tab ? ' actief' : ''}" data-tab="${t}">${statusNaam(t)}</button>`
          ).join('')}</nav>
           <div class="lijst-bediening">
             <div class="lijst-regel">
               <span class="aantal" id="aantal"></span>
               <label class="pil" aria-label="Sorteer">${ICOON_SORTEER}<span class="pil-tekst" id="sorteer-tekst">${veilig(sorteerKort(sortering))}</span>
                 <select id="sorteer">
                   ${Object.entries(SORTERINGEN)
                     .map(([k, v]) => `<option value="${k}"${k === sortering ? ' selected' : ''}>${v}</option>`)
                     .join('')}
                 </select>
               </label>
               <label class="pil${toon ? ' aan' : ''}" id="toon-pil" aria-label="Toon">${ICOON_TOON}<span class="pil-tekst" id="toon-tekst">${veilig(toon ? (BEZIT[toon]?.naam ?? (toon === 'geen' ? 'Nog geen categorie' : toon.split(' & ')[0])) : 'Alles')}</span>
                 <select id="toon">
                   <option value="">Alles</option>
                   ${CATEGORIEEN.map((c) => `<option value="${veilig(c)}"${c === toon ? ' selected' : ''}>${veilig(c)}</option>`).join('')}
                   <option value="geen"${toon === 'geen' ? ' selected' : ''}>Nog geen categorie</option>
                   ${Object.entries(BEZIT).map(([k, x]) => `<option value="${k}"${toon === k ? ' selected' : ''}>${x.naam}</option>`).join('')}
                 </select>
               </label>
             </div>
           </div>
           <ul class="lijst bijbel-lijst" id="bijbel-rij" hidden></ul>
           <ul class="lijst" id="lijst"></ul>`
        : leeg
    }
  `;
  if (!boeken.length) return;

  // De Bijbel als vaste regel bovenaan (bij Alles en Aan het lezen), als je meedoet met het
  // leesplan. Geen boek in je kast: telt niet mee in aantallen, statistieken of Wrapped.
  const bijbelRij = !LEESPLAN_AAN || INRICHTEN.indeling().find((b) => b.id === 'bijbel')?.aan ? await bijbelRegel().catch(() => '') : '';
  if (nr !== schermNr) return;

  const teken = () => {
    ruimOp(lijstLinks);
    const zichtbaar = sorteer(filter(boeken));
    document.getElementById('lijst').innerHTML = zichtbaar.length
      ? zichtbaar.map(boekRegel).join('')
      : `<li class="leeg">${zoekterm ? `Geen boek gevonden voor "${veilig(zoekterm)}".` : toon ? 'Geen boeken met deze keuze.' : `Nog geen boeken bij ${veilig(statusNaam(tab))}.`}</li>`;
    const bijbel = document.getElementById('bijbel-rij');
    bijbel.innerHTML = bijbelRij;
    bijbel.hidden = !bijbelRij || !['Alles', 'Bezig'].includes(tab) || Boolean(toon) || !(!zoekterm.trim() || kaal('de bijbel nbv').includes(kaal(zoekterm).trim()));
    zetAlfabet(document.getElementById('lijst'), zichtbaar, sortering === 'titel' ? (b) => b.titel : sortering === 'auteur' ? (b) => achternaam(b) : null);
    document.getElementById('aantal').textContent = zichtbaar.length === 1 ? '1 boek' : `${zichtbaar.length} boeken`;
  };

  const kiesTab = (nieuw) => {
    tab = nieuw;
    try {
      localStorage.setItem('tab', tab);
    } catch {
      // Niet erg.
    }
    document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('actief', t.dataset.tab === tab));
    teken();
  };
  document.getElementById('tabs').addEventListener('click', (e) => {
    const knop = e.target.closest('.tab');
    if (knop) kiesTab(knop.dataset.tab);
  });
  teken();

  const zetAantal = () => {
    const zichtbaar = filter(boeken).length;
    document.getElementById('aantal').textContent = zichtbaar === 1 ? '1 boek' : `${zichtbaar} boeken`;
  };
  maakVeegbaar(document.getElementById('lijst'), async (li) => {
    const id = Number(li.dataset.id);
    // De nieuwste versie bewaren voor 'Ongedaan maken' (met covers en synopsis van daarnet).
    const boek = (await haalBoek(id)) ?? boeken.find((b) => b.id === id);
    if (!boek) return;
    await boekVerwijderen(id);
    const plek = boeken.findIndex((b) => b.id === id);
    if (plek !== -1) boeken.splice(plek, 1);
    li.classList.add('weg');
    setTimeout(() => li.remove(), 250);
    zetAantal();
    melding(`"${boek.titel}" verwijderd`, {
      tekst: 'Ongedaan maken',
      actie: async () => {
        await boekTerugzetten(boek);
        // Staat de lijst nog open, dan bijwerken; anders komt hij straks vanzelf.
        if (!document.getElementById('lijst')) return;
        boeken.push(boek);
        zetAantal();
        teken();
      },
    });
  });

  document.getElementById('lijst-zoek').addEventListener('input', (e) => {
    zoekterm = e.target.value;
    teken();
  });
  document.getElementById('lijst-zoek').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') e.target.blur();
  });
  document.getElementById('lijst-zoek').addEventListener('focus', zoekveldErbij);
  document.getElementById('lijst-zoek').addEventListener('blur', () => document.body.classList.remove('zoekt'));
  document.getElementById('toon').addEventListener('change', (e) => {
    toon = e.target.value;
    document.getElementById('toon-pil').classList.toggle('aan', Boolean(toon));
    const gekozen = e.target.selectedOptions[0]?.textContent ?? 'Alles';
    document.getElementById('toon-tekst').textContent = toon && !BEZIT[toon] && toon !== 'geen' ? gekozen.split(' & ')[0] : gekozen;
    try {
      localStorage.setItem('toon', toon);
    } catch {
      // Niet erg; dan geldt de keuze alleen nu.
    }
    teken();
  });
  document.getElementById('sorteer').addEventListener('change', (e) => {
    sortering = e.target.value;
    document.getElementById('sorteer-tekst').textContent = sorteerKort(sortering);
    try {
      localStorage.setItem('sortering', sortering);
    } catch {
      // Niet erg; dan geldt de keuze alleen nu.
    }
    teken();
  });
}

// Op de iPhone hebben Safari en de app op het beginscherm elk hun eigen opslag.
function inSafari() {
  const iPhone = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const losseApp = navigator.standalone || window.matchMedia('(display-mode: standalone)').matches;
  return iPhone && !losseApp;
}

function safariHtml() {
  return `
    <div class="herinnering safari">
      <p><strong>Je gebruikt de app nu in Safari.</strong> Safari en de app op je beginscherm bewaren elk hun eigen boeken. Open de app vanaf je beginscherm.</p>
    </div>`;
}

function herinneringHtml() {
  const dagen = dagenSindsBackup();
  const n = wijzigingenSindsBackup();
  const tekst =
    dagen === null
      ? 'Je hebt nog geen backup van je boeken.'
      : dagen >= 7
        ? `Je laatste backup is ${dagen} dagen oud.`
        : `Sinds je laatste backup heb je ${n} boeken toegevoegd of bijgewerkt.`;
  return `
    <div class="herinnering">
      <p>${tekst}</p>
      <div class="herinnering-knoppen">
        <a href="#/instellingen">Backup maken</a>
        <button class="link-knop" id="later">Later</button>
      </div>
    </div>`;
}

// --- Instellingen ---

// Kort, voor naast de kop van het ingeklapte blok: 'Vandaag', '3 dagen geleden'.
function backupKort() {
  if (!laatsteBackup()) return 'Nog geen';
  const dagen = dagenSindsBackup();
  return dagen === 0 ? 'Vandaag' : dagen === 1 ? 'Gisteren' : `${dagen} dagen geleden`;
}

function backupTekst() {
  const laatste = laatsteBackup();
  if (!laatste) return 'Nog geen backup';
  const dagen = dagenSindsBackup();
  const wanneer = dagen === 0 ? 'vandaag' : dagen === 1 ? 'gisteren' : `${dagen} dagen geleden`;
  return `Laatste backup: ${wanneer}`;
}

// Licht of donker. Het wisselen zelf gebeurt in thema.js, dat al laadt vóór de app.
const WEERGAVEN = { avond: "Donker 's avonds", iphone: 'Zoals mijn iPhone', licht: 'Altijd licht', donker: 'Altijd donker' };

function weergave() {
  try {
    return localStorage.getItem('weergave') || 'avond';
  } catch {
    return 'avond';
  }
}

// Uitleg in gewone taal: hoe de app werkt, waar je gegevens staan, wat wel en niet kan.
function overDezeAppHtml() {
  return `
    <section class="blok over-app">
      <details class="inklap">
      <summary><h2>Over deze app</h2></summary>
      <div class="payoff-blok"><p class="payoff-naam"><span class="kg">Uit</span>gelezen</p><p class="payoff">Het verhaal blijft.</p></div>
      <details>
        <summary>Waar staan mijn gegevens?</summary>
        <p>Alles wat je invult staat alleen op deze telefoon, in de app op je beginscherm: je boeken, covers, sterren, recensies, je profiel en je foto. Er is geen account en geen server. Niemand anders kan erbij, ook Claude niet. Alleen als je zelf koppelt met Notitie (hierboven), gaan je recensies en aantekeningen versleuteld naar jouw eigen account van die app.</p>
        <p>Safari en de app op je beginscherm bewaren elk hun eigen gegevens. Gebruik daarom altijd de app op je beginscherm.</p>
        <p>Een backup is één bestand met alles erin. Jij bepaalt waar het staat, bijvoorbeeld in iCloud Drive. Verlies je je telefoon, dan zet je met dat bestand alles terug.</p>
        <p>Naar een andere telefoon: maak een backup, zet de app op het beginscherm van de nieuwe telefoon, open hem vanaf het beginscherm en kies Backup terugzetten. Bij Backup zie je wat er meegaat. Covers legt de app vanzelf als plaatje vast, zodat ze meegaan.</p>
      </details>
      <details>
        <summary>Wat gaat er over internet?</summary>
        <p>Bij zoeken en toevoegen vraagt de app gegevens op bij Open Library, Google Books en de Koninklijke Bibliotheek: de titel, auteur of ISBN waarnaar je zoekt. Covers van Nederlandse uitgaven komen ook van Biblion, de dienst van de bibliotheken; daar gaat alleen het ISBN heen. Op de achtergrond doet de app dat ook voor de boeken in je lijst, om ontbrekende covers, gegevens en de synopsis op te halen; dan gaan per boek de titel, auteur en het ISBN mee, los van elkaar en zonder naam. Je sterren, recensies en profiel gaan daarbij nooit mee.</p>
        <p>Open je een boek, dan vraagt de app bij Wikipedia en Wikidata een korte tekst en foto van de schrijver en de verfilmingen op. Daarvoor gaat alleen de naam van de schrijver mee; het antwoord blijft een maand op je telefoon bewaard.</p>
        <p>De boekentips komen uit een openbare lijst op de site van de app. Die wordt elke zaterdagochtend vernieuwd door een geplande taak van Claude. Wat je met een tip doet, blijft op je telefoon.</p>
        <p>Het boekennieuws komt, net als de tips, uit een openbare lijst; elke ochtend komen er een of twee berichten bij, in het Nederlands samengevat. Alle berichten blijven op je telefoon bewaard. Of een bericht over een schrijver uit je lijst gaat, bekijkt de app op je telefoon zelf.</p>
        <p>Delen gaat alleen als jij op Deel tikt, en dan via het gewone deelmenu van je iPhone.</p>
        <p>Hulp van Claude bij een recensie: pas als jij op Open Claude tikt, gaan de titel, je sterren, je steekwoorden en wat je zelf al schreef naar je eigen Claude-account. De app praat zelf met geen enkele AI-dienst.</p>
        <p>Leesanalyse en leesprofiel: de cijfers rekent de app zelf uit, op je telefoon. Pas als jij op Open Claude tikt, gaan je titels, schrijvers, categorieën, sterren en een paar zinnen uit je recensies naar je eigen Claude-account.</p>
      </details>
      <details>
        <summary>Hoe werkt het ophalen van covers en synopsis?</summary>
        <p>Na een import of bij nieuwe boeken zoekt de app op de achtergrond covers, gegevens en een korte synopsis. Dat gaat alleen door zolang de app open is.</p>
        <p>Google Books beantwoordt 1.000 vragen per dag. Het werk op de achtergrond gebruikt er hooguit 600, zodat zoeken altijd blijft werken. Is het op, dan gaat het de volgende ochtend vanaf 9:00 of 10:00 verder.</p>
        <p>Covers van Open Library worden als plaatje op je telefoon bewaard. Covers van Google bewaart de app zo goed als het gaat, zodat ze snel verschijnen.</p>
        <p>Geen cover gevonden? Via Covers zelf nalopen zoek je per boek in Google Afbeeldingen, kopieer je het plaatje en plak je het in de app. Automatisch de eerste hit van Google gebruiken kan niet: Google biedt daar geen gratis koppeling meer voor.</p>
      </details>
      <details>
        <summary>Hoe leren de tips?</summary>
        <p>Elke week komen er 16 tips; je ziet er 8 tegelijk. Kies je Wil ik lezen of Al gelezen, dan komen tips uit die categorie hoger. Niet voor mij laat ze zakken. Je vijfsterrenboeken tellen een beetje mee.</p>
        <p>Wil je dat de tips zelf beter worden, deel dan af en toe een backup met Claude in een sessie. Dan wordt je lezersprofiel voor de wekelijkse taak bijgewerkt.</p>
      </details>
      <details>
        <summary>Wat kan de app niet?</summary>
        <p>Er is geen koppeling met je Kobo of Kobo Plus: daar biedt Kobo geen mogelijkheid voor. Wel kun je een boek markeren als Wacht op Kobo Plus en het met één tik opzoeken bij Kobo. Eens per maand geeft de app een seintje voor de Kobo-check: een lijst van al die boeken, zodat je snel ziet wat er nu te downloaden is. Automatisch kijken kan niet, omdat Kobo dat blokkeert.</p>
        <p>Er is geen automatische backup naar de cloud: een backup maak je zelf. Na 7 dagen herinnert de app je eraan, of eerder als je sinds je laatste backup tien boeken hebt toegevoegd of bijgewerkt.</p>
        <p>Je boeken staan niet op meerdere apparaten tegelijk. Op een nieuwe telefoon zet je een backup terug.</p>
      </details>
      <details>
        <summary>Waarom is het zo gebouwd?</summary>
        <p>De app is een webapp op je beginscherm: geen App Store en geen kosten. Hij werkt ook zonder internet. Je gegevens blijven van jou, en de app gebruikt alleen gratis bronnen.</p>
      </details>
      </details>
    </section>`;
}

// Wie al boeken heeft, maakt eerst een backup (vandaag of gisteren) voor een import.
function backupNodig(aantal) {
  const dagen = dagenSindsBackup();
  return aantal > 0 && (dagen === null || dagen > 1);
}

async function toonInstellingen() {
  const nr = schermNr;
  ruimCoversOp();
  const [aantal, profielNu] = await Promise.all([alleBoeken().then((l) => l.length), haalProfiel()]);
  if (nr !== schermNr) return;
  app.innerHTML = `
    <header class="kop">
      <a class="terug" href="${terugNaar.href}"><span class="pijl" aria-hidden="true">‹</span> ${terugNaar.naam}</a>
      <h1>${tweeKleur('In', 'stellingen')}</h1>
    </header>

    <a class="wn-ingang" href="#/watisnieuw">
      <i aria-hidden="true">✦</i>
      <span><strong>Wat is nieuw</strong><small>Alle vernieuwingen in de app, maand voor maand</small></span>
      <b aria-hidden="true">›</b>
    </a>
    <a class="wn-ingang" href="#/voorkeuren">
      <i aria-hidden="true">☺</i>
      <span><strong>Voorkeuren doorlopen</strong><small>Naam en foto, bibliotheek en je leesdoel, in drie stappen</small></span>
      <b aria-hidden="true">›</b>
    </a>

    <section class="blok" id="backup-blok">
      <details class="inklap"${backupNodig(aantal) ? ' open' : ''}>
      <summary><h2>Backup</h2><span class="zacht" id="backup-kort">${backupKort()}</span></summary>
      <p class="backup-regel"><span id="backup-status">${backupTekst()}</span>${aantal ? ` · ${aantal === 1 ? '1 boek' : `${aantal} boeken`}` : ''}</p>
      <button class="hoofdknop backup-knop" id="backup-maken"${aantal ? '' : ' disabled'}>Backup maken</button>
      <label class="link-knop backup-terug">Backup terugzetten
        <input type="file" id="backup-bestand" accept="application/json,.json" hidden />
      </label>
      <div id="terugzet-vak"></div>
      <details class="uitleg">
        <summary>Hoe werkt het en wat zit erin?</summary>
        <p>Je boeken staan alleen op deze telefoon. Tik op Backup maken en kies in het deelmenu <b>Bewaar in Bestanden</b> en dan iCloud Drive. De telefoon onthoudt de map, dus de volgende keer gaat het in twee tikken.</p>
        <div class="verhuis" id="verhuis"></div>
      </details>
      </details>
    </section>

    <section class="blok">
      <details class="inklap">
      <summary><h2>Excel-lijst importeren</h2></summary>
      <p>Kies een Excel-bestand (.xlsx) met de kolommen Auteur en Titel, en eventueel Gelezen (maand), Sterren en Opmerking. Een kolom Status mag ook (Gelezen, Aan het lezen, Wil ik lezen of Niet uitgelezen). Je ziet eerst wat er wordt toegevoegd.</p>
      ${
        backupNodig(aantal)
          ? '<p class="zacht">Maak eerst hierboven een backup. Dan kun je na de import altijd terug.</p>'
          : `<label class="tweede-knop bestand-knop">Kies Excel-bestand
               <input type="file" id="excel-bestand" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden />
             </label>`
      }
      <div id="import-vak"></div>
      </details>
    </section>

    <section class="blok">
      <details class="inklap">
      <summary><h2>Excel-export</h2></summary>
      <p>Je hele lijst als Excel-bestand, met sterren, leesdata en recensies. Handig om te bewaren, te delen of op je laptop te bekijken.</p>
      <button class="tweede-knop" id="export"${aantal ? '' : ' disabled'}>Maak Excel-bestand</button>
      </details>
    </section>

    <section class="blok">
      <details class="inklap" id="covers-blok" open>
      <summary><h2>Covers en synopsis</h2><span class="zacht" id="covers-samen"></span></summary>
      <p id="cover-telling" class="zacht">&nbsp;</p>
      <p id="synopsis-telling" class="zacht"></p>
      <p class="verrijk-status" id="verrijk-status" hidden></p>
      <button class="tweede-knop" id="covers-opnieuw" hidden>Zoek opnieuw naar ontbrekende covers</button>
      <a class="tweede-knop" id="covers-nalopen" href="#/covers" hidden>Covers zelf nalopen</a>
      <button class="tweede-knop" id="synopsis-opnieuw" hidden>Zoek de ontbrekende synopsissen</button>
      <div id="schrijvers-vak" hidden>
        <p class="zacht klein" id="schrijvers-telling"></p>
        <button class="tweede-knop" id="schrijvers-aanvullen">Zoek de ontbrekende schrijvers</button>
      </div>
      <button class="tweede-knop" id="fotos-zoeken">Zoek de ontbrekende foto's van schrijvers</button>
      <p class="zacht klein" id="fotos-uitslag" hidden></p>
      <button class="link-knop" id="bronnen-test">Test de verbinding met de boekenbronnen</button>
      <p class="zacht" id="bronnen-uitslag"></p>
      </details>
    </section>

    <section class="blok">
      <a class="blok-link" href="#/kobo"><h2>Kobo-check</h2><span class="zacht">Kobo Plus nalopen</span></a>
    </section>

    <section class="blok">
      <details class="inklap" id="bijbel-blok">
      <summary><h2>Bijbel</h2><span class="zacht" id="bijbel-nu"></span></summary>
      <div id="bijbel-inst"></div>
      </details>
    </section>

    <section class="blok">
      <details class="inklap">
      <summary><h2>Notitie</h2><span class="zacht">Je recensies ook daar</span></summary>
      <div id="koppeling"></div>
      </details>
    </section>

    <section class="blok bieb-blok">
      <details class="inklap">
      <summary><h2>Bibliotheek</h2><span class="zacht" id="bieb-nu">${profielNu.bieb ? 'Aan' : 'Uit'}</span></summary>
      <div class="bieb-regel">
        <p class="zacht klein">Lid van de bibliotheek? Zet dit aan, dan staat bij elk boek een knop om het te lenen bij de online bibliotheek.</p>
        <button class="inrichten-aan" id="bieb-aan" role="switch" aria-checked="${Boolean(profielNu.bieb)}" aria-label="Abonnement bij de bibliotheek"><span></span></button>
      </div>
      </details>
    </section>

    <section class="blok">
      <details class="inklap">
      <summary><h2>Weergave</h2><span class="zacht" id="weergave-nu">${veilig(WEERGAVEN[weergave()] ?? '')}</span></summary>
      <div class="keuzes" id="weergave">
        ${Object.entries(WEERGAVEN)
          .map(([k, naam]) => `<button class="keuze${k === weergave() ? ' actief' : ''}" data-weergave="${k}">${naam}</button>`)
          .join('')}
      </div>
      <p class="zacht klein">Donker 's avonds: van 20:00 tot 7:00 donker, en altijd als je iPhone op donker staat.</p>
      </details>
    </section>

    ${overDezeAppHtml()}

    <p class="versie">Versie van ${__VERSIE__}</p>
  `;
  koppeling.toon(document.getElementById('koppeling'), { aan: 'hoofdknop', los: 'tweede-knop' });
  document.getElementById('bieb-aan').addEventListener('click', async (e) => {
    const knop = e.currentTarget;
    const profiel = await haalProfiel();
    profiel.bieb = !profiel.bieb;
    await bewaarProfiel(profiel);
    knop.setAttribute('aria-checked', String(profiel.bieb));
    document.getElementById('bieb-nu').textContent = profiel.bieb ? 'Aan' : 'Uit';
    melding(profiel.bieb ? 'Bij elk boek staat nu Leen bij de bibliotheek' : 'Bibliotheek uitgezet');
  });

  // Het deelmenu van de iPhone opent alleen direct na een tik. Daarom maakt de app de backup
  // al klaar zodra dit scherm opent; dan is één tik genoeg. Is hij nog niet klaar, dan eerst
  // klaarmaken en daarna nog een tik.
  const maakKnop = document.getElementById('backup-maken');
  let bestand = null;
  // Wat op dit scherm kan veranderen en in de backup gaat (weergave en andere keuzes) staat in
  // de voorkeuren. Alleen als die veranderen, wordt de backup opnieuw klaargemaakt: met veel
  // covers is dat zwaar werk.
  const ONBELANGRIJK = ['tipCovers', 'coverVastGeprobeerd', 'googleTeller'];
  const vingerafdruk = () => {
    try {
      return JSON.stringify(Object.entries(localStorage).filter(([k]) => !ONBELANGRIJK.includes(k)).sort());
    } catch {
      return '';
    }
  };
  let klaarVoor = '';
  const klaarmaken = () => (
    (klaarVoor = vingerafdruk()),
    maakBackupBestand().then(
      (b) => (bestand = b),
      () => (bestand = null)
    )
  );
  if (aantal) klaarmaken();
  // Verandert er iets op dit scherm (weergave, profiel…), dan een verse backup klaarmaken,
  // zodat dat er ook in zit.
  let backupTimer;
  const stop = new AbortController();
  const verversBackup = (e) => {
    if (nr !== schermNr) return stop.abort();
    if (!aantal || e.target.closest?.('#backup-blok')) return;
    clearTimeout(backupTimer);
    backupTimer = setTimeout(() => {
      if (nr !== schermNr || maakKnop.disabled || vingerafdruk() === klaarVoor) return;
      bestand = null;
      maakKnop.textContent = 'Backup maken';
      klaarmaken();
    }, 800);
  };
  app.addEventListener('click', verversBackup, { signal: stop.signal });
  app.addEventListener('change', verversBackup, { signal: stop.signal });
  maakKnop.addEventListener('click', async () => {
    if (!bestand) {
      maakKnop.disabled = true;
      maakKnop.textContent = 'Backup klaarmaken…';
      await klaarmaken();
      maakKnop.disabled = false;
      if (!bestand) {
        maakKnop.textContent = 'Backup maken';
        melding('Backup klaarmaken lukte niet. Probeer het nog eens.');
        return;
      }
      maakKnop.textContent = 'Bewaar backup';
      return;
    }
    try {
      if (await bewaarBackup(bestand)) {
        maakKnop.textContent = 'Backup maken';
        document.getElementById('backup-status').textContent = backupTekst();
        document.getElementById('backup-kort').textContent = backupKort();
        melding('Backup bewaard');
        bestand = null;
        klaarmaken(); // een verse voor de volgende keer
      }
    } catch {
      melding('Bewaren lukte niet. Probeer het nog eens.');
    }
  });

  toonVerhuis();

  document.getElementById('weergave').addEventListener('click', (e) => {
    const knop = e.target.closest('[data-weergave]');
    if (!knop) return;
    try {
      localStorage.setItem('weergave', knop.dataset.weergave);
    } catch {
      // Niet erg; dan geldt de keuze alleen nu.
    }
    window.boekenThema?.toepassen();
    document.querySelectorAll('#weergave .keuze').forEach((k) => k.classList.toggle('actief', k === knop));
    document.getElementById('weergave-nu').textContent = WEERGAVEN[knop.dataset.weergave] ?? '';
  });

  const telling = await coverTelling();
  const zonder = telling.totaal - telling.met;
  document.getElementById('cover-telling').textContent = telling.totaal
    ? `${telling.met} van de ${telling.totaal} boeken hebben een cover.`
    : 'Nog geen boeken.';
  const syn = await synopsisTelling();
  document.getElementById('synopsis-telling').textContent = syn.totaal
    ? `${syn.met} van de ${syn.totaal} boeken hebben een synopsis${
        syn.open ? ` (nog ${syn.open} te zoeken${(await aantalTeVerrijken()) ? '; begint zodra de boekgegevens zijn aangevuld' : ''})` : ''
      }.`
    : '';
  const opnieuw = document.getElementById('covers-opnieuw');
  opnieuw.hidden = !zonder;
  // Nalopen: boeken zonder cover en covers die alleen via internet bestaan.
  const stand = await coverStand();
  const nalopen = document.getElementById('covers-nalopen');
  nalopen.hidden = !(stand.geen + stand.internet);
  nalopen.textContent = `Covers zelf nalopen (${stand.geen + stand.internet})`;
  opnieuw.textContent = `Zoek opnieuw naar ontbrekende covers (${zonder})`;
  // Alles binnen? Dan het blok dicht, met één regel als samenvatting. Tikken klapt het open.
  if (telling.totaal && !zonder && !syn.open && !(await aantalTeVerrijken())) {
    document.getElementById('covers-blok').open = false;
    document.getElementById('covers-samen').textContent = 'Alles binnen ✓';
  }
  // Boeken zonder schrijver ('Onbekende auteur'): alleen dat lege veld wordt aangevuld.
  const zonderSchrijver = await aantalZonderSchrijver();
  if (zonderSchrijver) {
    document.getElementById('schrijvers-vak').hidden = false;
    document.getElementById('covers-blok').open = true;
    document.getElementById('covers-samen').textContent = '';
    document.getElementById('schrijvers-telling').textContent = `${zonderSchrijver === 1 ? '1 boek heeft' : `${zonderSchrijver} boeken hebben`} geen schrijver. De app zoekt hem op (op ISBN of op precies dezelfde titel) en vult alleen dat lege veld in. Maak voor de zekerheid eerst een backup.`;
    document.getElementById('schrijvers-aanvullen').addEventListener('click', async (e) => {
      const knop = e.currentTarget;
      knop.disabled = true;
      const uit = await vulSchrijversAan(({ klaar, totaal }) => (knop.textContent = `Bezig… ${klaar} van ${totaal}`));
      knop.textContent = uit.gevonden ? `✓ Bij ${uit.gevonden} van de ${uit.totaal} boeken gevonden` : 'Geen schrijvers gevonden';
      melding(uit.gevonden ? `Schrijver aangevuld bij ${uit.gevonden} ${uit.gevonden === 1 ? 'boek' : 'boeken'}` : 'Geen schrijvers gevonden');
    });
  }
  // Foto's van schrijvers: iedereen zonder foto nog eens opzoeken (Wikipedia, Wikidata, Open Library).
  document.getElementById('fotos-zoeken').addEventListener('click', async (e) => {
    const knop = e.currentTarget;
    const uitslag = document.getElementById('fotos-uitslag');
    knop.disabled = true;
    knop.textContent = 'Bezig met zoeken…';
    const namen = sorteerSchrijvers(schrijversUit(await alleBoeken()), 'boeken').map((x) => x.naam);
    const uit = await zoekOntbrekendeFotos(namen, (n, totaal) => {
      if (knop.isConnected) knop.textContent = `Bezig… ${n} van ${totaal}`;
    }).catch(() => null);
    if (!knop.isConnected) return melding(uit?.gevonden ? `${uit.gevonden} nieuwe foto's van schrijvers gevonden` : 'Klaar met zoeken naar foto\'s');
    knop.disabled = false;
    knop.textContent = "Zoek de ontbrekende foto's van schrijvers";
    uitslag.hidden = false;
    if (!uit) uitslag.textContent = 'Zoeken lukte nu niet. Probeer het later nog eens.';
    else if (!uit.gezocht) uitslag.textContent = 'Alle schrijvers hebben al een foto.';
    else
      uitslag.textContent = `${uit.gevonden} van de ${uit.gezocht} schrijvers zonder foto gevonden.${uit.klaar ? ' Wie nu nog geen foto heeft, staat niet in de open bronnen (Wikipedia, Wikidata, Open Library).' : ' De bronnen waren even te druk; tik later nog eens om verder te gaan.'}`;
  });
  const synKnop = document.getElementById('synopsis-opnieuw');
  synKnop.hidden = !(syn.totaal - syn.met);
  synKnop.addEventListener('click', async () => {
    synKnop.disabled = true;
    const n = await zoekSynopsisOpnieuw();
    synKnop.textContent = n ? `Bezig met ${n} ${n === 1 ? 'boek' : 'boeken'}…` : 'Alle boeken zijn al nagelopen';
    melding(n ? 'De app zoekt nu op de achtergrond, ook bij Apple Books. Laat hem even open staan.' : 'Er staan al boeken in de wachtrij.');
  });
  opnieuw.addEventListener('click', async () => {
    opnieuw.disabled = true;
    const n = await zonderCoverOpnieuw();
    const el = document.getElementById('verrijk-status');
    el.textContent = `Bezig met ${n} boeken…`;
    el.hidden = false;
  });

  // Net als bij de backup: eerst klaarmaken, dan delen (iOS opent het deelmenu alleen direct na een tik).
  const exportKnop = document.getElementById('export');
  let excel = null;
  exportKnop.addEventListener('click', async () => {
    if (!excel) {
      exportKnop.disabled = true;
      exportKnop.textContent = 'Excel-bestand maken…';
      try {
        excel = await maakExcel();
      } catch {
        exportKnop.disabled = false;
        exportKnop.textContent = 'Maak Excel-bestand';
        melding('Excel-bestand maken lukte niet. Probeer het nog eens.');
        return;
      }
      exportKnop.disabled = false;
      exportKnop.className = 'hoofdknop';
      exportKnop.textContent = `Deel Excel-bestand (${excel.aantal} boeken)`;
      return;
    }
    try {
      await deelBestand(excel.bestand);
    } catch {
      melding('Delen lukte niet. Probeer het nog eens.');
    }
  });

  document.getElementById('bronnen-test').addEventListener('click', async () => {
    const uitslag = document.getElementById('bronnen-uitslag');
    uitslag.textContent = 'Testen…';
    const { openLibrary, google } = await testBronnen();
    const regel = (naam, r) =>
      r.ok
        ? `${naam}: werkt`
        : `${naam}: werkt niet${
            r.daglimiet
              ? ` (daglimiet bereikt, weer beschikbaar om ${googleWeerOm().toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })})`
              : r.status === 429
                ? ' (even te druk, probeer het zo nog eens)'
                : r.status === 403 ? ' (sleutel geweigerd)' : r.status ? ` (fout ${r.status})` : ' (geen verbinding)'
          }`;
    uitslag.textContent = `${regel('Open Library', openLibrary)}. ${regel('Google Books', google)}. Vandaag ${googleStand().gebruikt} van de 1.000 Google-vragen gebruikt.`;
  });

  const verrijkOpen = await aantalTeVerrijken();
  if (verrijkOpen) {
    const el = document.getElementById('verrijk-status');
    el.textContent = `Bij ${verrijkOpen} ${verrijkOpen === 1 ? 'boek worden' : 'boeken worden'} de gegevens nog aangevuld (zoals ISBN, uitgever en jaar). Dit gaat vanzelf verder zolang de app open is.`;
    el.hidden = false;
  }

  tekenBijbelInstelling().catch(() => {});

  document.getElementById('excel-bestand')?.addEventListener('change', async (e) => {
    const gekozen = e.target.files?.[0];
    e.target.value = '';
    if (!gekozen) return;
    const vak = document.getElementById('import-vak');
    vak.innerHTML = '<p class="bezig">Bestand lezen…</p>';
    let plan;
    try {
      plan = planImport(await leesExcel(gekozen), await alleBoeken());
    } catch (fout) {
      vak.innerHTML = `<div class="waarschuwing"><p>${veilig(fout.message)}</p></div>`;
      return;
    }
    const { toevoegen, bijwerken, overslaan, nietGevonden } = plan;
    const n = toevoegen.length;
    const m = bijwerken.length;
    const boekTekst = (x) => (x === 1 ? '1 boek' : `${x} boeken`);
    // Wat er bij bestaande boeken wordt aangevuld: sterren, categorie of allebei.
    const velden = [
      bijwerken.some((b) => b.wijzigingen.sterren) && 'sterren',
      bijwerken.some((b) => b.wijzigingen.categorie) && 'categorie',
      bijwerken.some((b) => b.wijzigingen.reeks || b.wijzigingen.reeksDeel || b.wijzigingen.reeksTotaal || b.wijzigingen.reeksVolgende) && 'reeks',
    ].filter(Boolean).join(' en ').replace(/ en (?=.* en )/, ', ');
    const knopTekst = [n && `importeer ${boekTekst(n)}`, m && `vul ${velden} aan bij ${boekTekst(m)}`].filter(Boolean).join(' en ');
    const aanvulling = ({ sterren, categorie, reeks, reeksDeel }, al) =>
      [
        sterren && sterrenTekst(sterren),
        categorie && veilig(categorie),
        (reeks || reeksDeel) && veilig(reeksTekst({ reeks: reeks || al.reeks, reeksDeel: reeksDeel || al.reeksDeel })),
      ]
        .filter(Boolean)
        .join(' · ') || 'reeks bijgewerkt';
    vak.innerHTML = `
      <div class="waarschuwing">
        ${
          n
            ? `<p><strong>${boekTekst(n)} om toe te voegen</strong><br />
               ${toevoegen.filter((b) => b.sterren).length} met sterren, ${toevoegen.filter((b) => b.leesdata.length).length} met leesdatum.
               Covers en verdere gegevens worden daarna op de achtergrond opgehaald.</p>`
            : ''
        }
        ${
          m
            ? `<details${n ? '' : ' open'}><summary><strong>Bij ${boekTekst(m)} die je al hebt, wordt ${velden === 'sterren' ? 'het aantal sterren' : velden} aangevuld</strong></summary>
                 <ul class="overslaan">${bijwerken
                   .map(({ al, wijzigingen }) => `<li>${veilig(al.titel)} <span class="zacht">→ ${aanvulling(wijzigingen, al)}</span></li>`)
                   .join('')}</ul></details>`
            : ''
        }
        ${
          overslaan.length
            ? `<details><summary>${overslaan.length} ${overslaan.length === 1 ? 'boek staat' : 'boeken staan'} al in je lijst en ${overslaan.length === 1 ? 'wordt' : 'worden'} overgeslagen</summary>
                 <ul class="overslaan">${overslaan
                   .map(({ boek, al }) => `<li>${veilig(boek.titel)} <span class="zacht">(al in je lijst als "${veilig(al.titel)}")</span></li>`)
                   .join('')}</ul></details>`
            : ''
        }
        ${
          nietGevonden.length
            ? `<details><summary>${boekTekst(nietGevonden.length)} niet gevonden in je lijst (${nietGevonden.length === 1 ? 'wordt' : 'worden'} niet toegevoegd)</summary>
                 <ul class="overslaan">${nietGevonden
                   .map((boek) => `<li>${veilig(boek.titel)} <span class="zacht">${veilig(auteurTekst(boek))}</span></li>`)
                   .join('')}</ul></details>`
            : ''
        }
        ${!n && !m ? '<p>Er is niets toe te voegen of bij te werken.</p>' : ''}
        ${knopTekst ? `<button class="hoofdknop" id="importeren">${knopTekst.charAt(0).toUpperCase() + knopTekst.slice(1)}</button>` : ''}
        <button class="link-knop" id="import-annuleer">${knopTekst ? 'Annuleren' : 'Sluiten'}</button>
      </div>`;
    document.getElementById('import-annuleer').addEventListener('click', () => (vak.innerHTML = ''));
    document.getElementById('importeren')?.addEventListener('click', async (k) => {
      k.currentTarget.disabled = true;
      k.currentTarget.textContent = 'Bezig…';
      try {
        if (n) await boekenImporteren(toevoegen);
        if (m) await boekenAanvullen(bijwerken.map(({ al, wijzigingen }) => ({ id: al.id, wijzigingen })));
      } catch {
        vak.innerHTML = '<div class="waarschuwing"><p>Importeren is (deels) mislukt. Kijk in je lijst wat er al bij staat, en zet zo nodig je backup terug.</p></div>';
        return;
      }
      zoekterm = '';
      location.hash = '#/';
      melding([n && `${boekTekst(n)} toegevoegd`, m && `${velden} bij ${boekTekst(m)}`].filter(Boolean).join(', '));
      if (n) {
        verrijkAlles();
        vulReeksenAan().catch(() => {});
      }
    });
  });

  document.getElementById('backup-bestand').addEventListener('change', async (e) => {
    const gekozen = e.target.files?.[0];
    e.target.value = '';
    if (!gekozen) return;
    const vak = document.getElementById('terugzet-vak');
    let inhoud;
    try {
      inhoud = await leesBackup(gekozen);
    } catch (fout) {
      vak.innerHTML = `<div class="waarschuwing"><p>${veilig(fout.message)}</p></div>`;
      return;
    }
    const gemaakt = new Date(inhoud.gemaakt).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
    // Terugzetten vervangt alles. Staat er al een lijst, dan eerst nu een backup daarvan
    // (in het afgelopen kwartier), zodat een verkeerd gekozen bestand nooit werk kost.
    const laatste = laatsteBackup();
    if (aantal > 0 && (!laatste || Date.now() - laatste > 15 * 60000)) {
      vak.innerHTML = `
        <div class="waarschuwing">
          <p><strong>Backup van ${gemaakt} met ${inhoud.boeken.length} boeken</strong><br />
          Terugzetten vervangt je huidige lijst van ${aantal === 1 ? '1 boek' : `${aantal} boeken`}. Maak daarom eerst nu hierboven een backup van je huidige lijst (Backup maken, dan Bewaar backup) en kies daarna dit bestand opnieuw.</p>
          <button class="link-knop" id="annuleer">Sluiten</button>
        </div>`;
      document.getElementById('annuleer').addEventListener('click', () => (vak.innerHTML = ''));
      return;
    }
    vak.innerHTML = `
      <div class="waarschuwing">
        <p><strong>Backup van ${gemaakt} met ${inhoud.boeken.length} boeken</strong><br />
        ${aantal ? `Je huidige lijst van ${aantal === 1 ? '1 boek' : `${aantal} boeken`} wordt hierdoor <b>vervangen</b>. Maak eerst een backup als je twijfelt.` : 'Je lijst is nu leeg.'}</p>
        <button class="gevaar-knop" id="terugzetten">${aantal ? 'Ja, vervang mijn lijst' : 'Terugzetten'}</button>
        <button class="link-knop" id="annuleer">Annuleren</button>
      </div>`;
    document.getElementById('annuleer').addEventListener('click', () => (vak.innerHTML = ''));
    document.getElementById('terugzetten').addEventListener('click', async (k) => {
      k.currentTarget.disabled = true;
      k.currentTarget.textContent = 'Bezig met terugzetten…';
      try {
        const n = await zetBackupTerug(inhoud);
        location.hash = '#/';
        melding(`${n} boeken teruggezet`);
        // Wat de teruggezette lijst nog mist (covers, gegevens, synopsis, reeksen) meteen aanvullen.
        verrijkAlles();
        vulReeksenAan().catch(() => {});
      } catch {
        vak.innerHTML = '<div class="waarschuwing"><p>Terugzetten is mislukt. Je lijst is niet veranderd.</p></div>';
      }
    });
  });
}

// --- Toevoegen ---

let laatsteZoekterm = '';
let laatsteResultaten = [];

function toonToevoegen() {
  ruimCoversOp();
  app.innerHTML = `
    <header class="kop">
      <a class="terug" href="#/"><span class="pijl" aria-hidden="true">‹</span> Terug</a>
      <h1>${tweeKleur('Toe', 'voegen')}</h1>
    </header>
    <div class="toevoeg-tegels">
      <button class="toevoeg-tegel hoofd" id="scan">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h2v14H3zM7 5h1v14H7zM10 5h2v14h-2zM14 5h1v14h-1zM17 5h1v14h-1zM20 5h1v14h-1z" /></svg>
        <strong>Scan</strong>
        <small>de streepjescode</small>
      </button>
      <a class="toevoeg-tegel" href="#/meerdere">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h2v14H4zM8 4h3v16H8zM13 6h2v13h-2zM16.4 6.6l1.9-.6 3.6 12.3-1.9.6z" /></svg>
        <strong>Meerdere</strong>
        <small>boeken tegelijk</small>
      </a>
    </div>
    <form class="toevoeg-zoek" id="zoekform" role="search">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 0 1 5.2 10.4l4.4 4.4-1.4 1.4-4.4-4.4A6.5 6.5 0 1 1 10.5 4zm0 2a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z" /></svg>
      <input id="zoekveld" type="search" enterkeyhint="search" placeholder="Titel, auteur of ISBN" aria-label="Zoek op titel, auteur of ISBN" value="${veilig(laatsteZoekterm)}" autocomplete="off" />
      <button type="submit">Zoek</button>
    </form>
    <p class="toevoeg-hint">Een Kobo-link plakken in het zoekveld kan ook.</p>
    <div id="resultaten"></div>
    <section class="toevoeg-tips" id="toevoeg-tips" hidden></section>
  `;
  document.getElementById('scan').addEventListener('click', toonScanner);
  toonToevoegTips();
  const veld = document.getElementById('zoekveld');
  document.getElementById('zoekform').addEventListener('submit', (e) => {
    e.preventDefault();
    veld.blur();
    zoek(veld.value.trim());
  });
  // Een Kobo-link plakken is genoeg: dan meteen zoeken.
  veld.addEventListener('paste', (e) => {
    const geplakt = e.clipboardData?.getData('text') ?? '';
    if (!isKoboLink(geplakt)) return;
    e.preventDefault();
    veld.blur();
    zoek(geplakt.trim());
  });
  if (laatsteResultaten.length) toonResultaten(laatsteResultaten);
}

// --- Meerdere boeken tegelijk ---

let meerdereTekst = '';

async function toonMeerdere() {
  const nr = schermNr;
  ruimCoversOp();
  app.innerHTML = `
    <header class="kop">
      <a class="terug" href="#/toevoegen"><span class="pijl" aria-hidden="true">‹</span> Toevoegen</a>
      <h1>${tweeKleur('Meerdere', ' boeken')}</h1>
    </header>
    <p class="zacht">Zet hier een rijtje titels neer, één per regel. "Titel – schrijver" mag ook.</p>
    <details class="meer-uitleg">
      <summary>Titels scannen met je camera</summary>
      <ol>
        <li>Open de Camera-app en richt op de ruggen in je boekenkast of op het bibliotheekscherm van je e-reader.</li>
        <li>Tik op het tekstknopje rechtsonder in beeld (een vierkantje met streepjes) en daarna op <b>Kopieer alles</b>.</li>
        <li>Kom terug en tik hieronder op <b>Plak</b>. Haal regels weg die geen titel zijn.</li>
      </ol>
      <p class="zacht">Op sommige iPhones kan het ook in het vak zelf: maak het leeg, tik erin, tik nog eens en kies <b>Scan tekst</b> (soms onder Automatisch invullen).</p>
    </details>
    <div class="meer-knoppen">
      <button class="tweede-knop" id="meer-plak" type="button">Plak</button>
      <button class="link-knop" id="meer-leeg" type="button">Leegmaken</button>
    </div>
    <textarea id="meer-tekst" rows="7" placeholder="De vrouw in de kooi&#10;Inferno – Dan Brown">${veilig(meerdereTekst)}</textarea>
    <button class="hoofdknop" id="meer-zoek">Zoek deze boeken</button>
    <div id="meer-uitslag"></div>`;
  const veld = document.getElementById('meer-tekst');
  laatMeegroeien(veld);
  veld.addEventListener('input', () => (meerdereTekst = veld.value));
  // Plak: de gekopieerde tekst (bijvoorbeeld van Kopieer alles in de Camera-app) onder wat er al staat.
  document.getElementById('meer-plak').addEventListener('click', async () => {
    let tekst = '';
    try {
      tekst = await navigator.clipboard.readText();
    } catch {
      melding('Plakken lukte niet. Tik in het vak, houd vast en kies Plak.');
      return;
    }
    if (!tekst.trim()) {
      melding('Er staat geen tekst op het klembord');
      return;
    }
    veld.value = [veld.value.trim(), tekst.trim()].filter(Boolean).join('\n');
    meerdereTekst = veld.value;
    veld.dispatchEvent(new Event('input'));
  });
  document.getElementById('meer-leeg').addEventListener('click', () => {
    veld.value = '';
    meerdereTekst = '';
    veld.dispatchEvent(new Event('input'));
    veld.focus();
  });
  document.getElementById('meer-zoek').addEventListener('click', async (e) => {
    const regels = leesRegels(veld.value);
    const vak = document.getElementById('meer-uitslag');
    if (!regels.length) {
      vak.innerHTML = '<p class="leeg">Geen titels gevonden. Zet elke titel op een eigen regel.</p>';
      return;
    }
    const knop = e.currentTarget;
    knop.disabled = true;
    const mijnBoeken = await alleBoeken();
    // Eén voor één zoeken, zodat de bronnen niet overbelast raken; je ziet de voortgang.
    const rijen = [];
    for (const [i, regel] of regels.entries()) {
      if (nr !== schermNr) return;
      knop.textContent = `Zoeken… ${i + 1} van ${regels.length}`;
      let gevonden = [];
      try {
        gevonden = ordenOpPassend(regel, await zoekBoeken(regel.auteur ? `${regel.titel} ${regel.auteur}` : regel.titel)).slice(0, 5);
      } catch {
        // Geen antwoord: deze regel als 'niet gevonden'.
      }
      rijen.push({ regel, gevonden, keuze: 0, aan: Boolean(gevonden[0]) && !vindDubbel(gevonden[0], mijnBoeken) });
    }
    if (nr !== schermNr) return;
    knop.disabled = false;
    knop.textContent = 'Zoek opnieuw';
    tekenMeerdere(rijen, mijnBoeken, nr);
  });
}

function tekenMeerdere(rijen, mijnBoeken, nr) {
  const vak = document.getElementById('meer-uitslag');
  if (!vak) return;
  ruimOp(lijstLinks);
  // Status en Kobo-keuzes op de lijst zelf bewaren, zodat ze blijven staan als je 'Ander resultaat' kiest.
  rijen.status ??= 'Wil ik lezen';
  rijen.bezit ??= {};
  const bezitZichtbaar = () => ['Wil ik lezen', 'Bezig'].includes(rijen.status);
  const aantal = () => rijen.filter((r) => r.aan).length;
  vak.innerHTML = `
    <p class="label">Gevonden</p>
    <ul class="lijst meer-lijst">
      ${rijen
        .map((r, i) => {
          const b = r.gevonden[r.keuze];
          if (!b) {
            return `<li class="meer-rij"><label class="meer-kies"><input type="checkbox" data-i="${i}" ${r.aan ? 'checked' : ''} /></label>
              <div class="cover-klein geen-cover">?</div>
              <div class="boek-tekst"><strong>${veilig(r.regel.titel)}</strong><span class="zacht">Niet gevonden · aanvinken voegt hem toe zoals getypt</span></div></li>`;
          }
          const dubbel = vindDubbel(b, mijnBoeken);
          return `<li class="meer-rij"><label class="meer-kies"><input type="checkbox" data-i="${i}" ${r.aan ? 'checked' : ''} /></label>
            ${coverHtml(b, 'cover-klein', lijstLinks)}
            <div class="boek-tekst">
              <strong>${veilig(b.titel)}</strong>
              <span>${veilig(auteurTekst(b))}${b.jaar ? ` · ${veilig(b.jaar)}` : ''}</span>
              ${dubbel ? `<span class="al-in-lijst">Staat al in je lijst · ${veilig(statusNaam(dubbel.status))}</span>` : ''}
              ${r.gevonden.length > 1 ? `<button class="link-knop meer-ander" data-ander="${i}">Ander resultaat (${r.keuze + 1}/${r.gevonden.length}) ›</button>` : ''}
            </div></li>`;
        })
        .join('')}
    </ul>
    <p class="label">Zet ze op</p>
    <div class="keuzes" id="meer-status">
      ${['Wil ik lezen', 'Bezig', 'Gelezen'].map((s) => `<button class="keuze${s === rijen.status ? ' actief' : ''}" data-s="${s}">${statusNaam(s)}</button>`).join('')}
    </div>
    <div id="meer-bezit-blok"${bezitZichtbaar() ? '' : ' hidden'}>
      <p class="label">Kobo en boek <span class="zacht">(voor alle aangevinkte boeken)</span></p>
      <div class="keuzes" id="meer-bezit">
        ${Object.values(BEZIT).map((x) => `<button class="keuze${rijen.bezit[x.veld] ? ' actief' : ''}" data-veld="${x.veld}">${x.naam}</button>`).join('')}
      </div>
    </div>
    <button class="hoofdknop" id="meer-voeg">Voeg ${aantal()} ${aantal() === 1 ? 'boek' : 'boeken'} toe</button>`;
  const voegKnop = document.getElementById('meer-voeg');
  const zetKnop = () => {
    voegKnop.textContent = `Voeg ${aantal()} ${aantal() === 1 ? 'boek' : 'boeken'} toe`;
    voegKnop.disabled = !aantal();
  };
  zetKnop();
  // Via onchange (niet addEventListener): bij opnieuw tekenen komt er dan geen tweede bij.
  vak.onchange = (e) => {
    const vink = e.target.closest('input[data-i]');
    if (!vink) return;
    rijen[Number(vink.dataset.i)].aan = vink.checked;
    zetKnop();
  };
  vak.querySelectorAll('[data-ander]').forEach((k) =>
    k.addEventListener('click', () => {
      const r = rijen[Number(k.dataset.ander)];
      r.keuze = (r.keuze + 1) % r.gevonden.length;
      r.aan = !vindDubbel(r.gevonden[r.keuze], mijnBoeken);
      tekenMeerdere(rijen, mijnBoeken, nr);
    })
  );
  document.getElementById('meer-status').addEventListener('click', (e) => {
    const k = e.target.closest('.keuze');
    if (!k) return;
    rijen.status = k.dataset.s;
    document.querySelectorAll('#meer-status .keuze').forEach((x) => x.classList.toggle('actief', x === k));
    document.getElementById('meer-bezit-blok').hidden = !bezitZichtbaar();
  });
  // Net als bij één boek toevoegen: elk aan of uit, meerdere tegelijk kan.
  document.getElementById('meer-bezit').addEventListener('click', (e) => {
    const knop = e.target.closest('[data-veld]');
    if (!knop) return;
    rijen.bezit[knop.dataset.veld] = !rijen.bezit[knop.dataset.veld];
    knop.classList.toggle('actief', rijen.bezit[knop.dataset.veld]);
  });
  voegKnop.addEventListener('click', async () => {
    voegKnop.disabled = true;
    voegKnop.textContent = 'Bezig met toevoegen…';
    const gekozen = rijen.filter((r) => r.aan);
    // Twee regels die op hetzelfde boek uitkomen ('Inferno' en 'Inferno – Dan Brown'): één keer toevoegen.
    const toegevoegd = [];
    const status = rijen.status;
    const labels = bezitZichtbaar() ? Object.fromEntries(Object.entries(rijen.bezit).filter(([, aan]) => aan)) : {};
    try {
      for (const r of gekozen) {
        const b = r.gevonden[r.keuze] ?? { titel: r.regel.titel, auteurs: r.regel.auteur ? [r.regel.auteur] : [] };
        if (vindDubbel(b, toegevoegd)) continue;
        toegevoegd.push(b);
        // Cover, gegevens, synopsis en reeks komen daarna vanzelf op de achtergrond.
        await boekToevoegen({ ...b, ...labels, status, categorie: raadCategorie(b, mijnBoeken), bron: 'meerdere', verrijkt: false });
      }
    } catch {
      melding('Toevoegen lukte niet helemaal. Kijk even in je lijst wat er al staat.');
      return;
    }
    meerdereTekst = '';
    verrijkAlles();
    vulReeksenAan().catch(() => {});
    if (nr === schermNr) location.hash = '#/';
    melding(`${toegevoegd.length} ${toegevoegd.length === 1 ? 'boek' : 'boeken'} toegevoegd`);
  });
}

// --- Scannen ---

let stopCamera = null;

// Telt op bij elk openen en sluiten, zodat een camera die nog aan het opstarten was
// meteen weer uitgaat als je intussen op Annuleren tikte.
let scanBeurt = 0;

function sluitScanner() {
  scanBeurt += 1;
  stopCamera?.();
  stopCamera = null;
  document.getElementById('scanner')?.remove();
}

async function toonScanner() {
  sluitScanner();
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div class="scanner" id="scanner">
       <video id="scan-video" playsinline muted autoplay></video>
       <div class="scan-kader"></div>
       <p class="scan-tekst" id="scan-tekst">Richt op de streepjescode achterop het boek</p>
       <button class="scan-sluit" id="scan-sluit">Annuleren</button>
     </div>`
  );
  document.getElementById('scan-sluit').addEventListener('click', sluitScanner);
  const tekst = document.getElementById('scan-tekst');
  const beurt = scanBeurt;
  try {
    const stop = await startScanner(document.getElementById('scan-video'), async (isbn) => {
      tekst.textContent = `ISBN ${isbn} gevonden. Gegevens ophalen…`;
      await zoekGescandBoek(isbn, 'scan');
      sluitScanner();
    });
    if (beurt !== scanBeurt) stop();
    else stopCamera = stop;
  } catch (fout) {
    tekst.textContent =
      fout?.name === 'NotAllowedError'
        ? 'De app mag de camera niet gebruiken. Sta het toe in Instellingen van je iPhone, of zoek op ISBN.'
        : 'De camera start niet. Probeer het opnieuw, of typ het ISBN in het zoekveld.';
  }
}

// Boek opzoeken met een ISBN (gescand of getypt) en het voorstel tonen.
async function zoekGescandBoek(isbn, bron) {
  let boek = null;
  let reden = 'onbekend';
  try {
    boek = await zoekOpIsbn(isbn);
  } catch (fout) {
    if (!(fout instanceof GoogleWeigert)) {
      melding('Geen verbinding. Probeer het zo nog eens.');
      const vak = document.getElementById('resultaten');
      if (vak) {
        vak.innerHTML = `<p class="leeg">Opzoeken lukt nu niet. Controleer je internetverbinding.</p>${zelfInvullenKnop()}`;
        laatsteZoekterm = '';
        koppelZelfInvullen();
      }
      return;
    }
    reden = 'google';
  }
  if (boek) kiesBoek({ ...boek, bron });
  else kiesBoek({ titel: '', auteurs: [], isbn, handmatig: true, bron, reden });
}

let zoekBron = 'getypt';
// Telt elke zoekopdracht; een tragere, oudere zoekopdracht toont dan niets meer.
let zoekNr = 0;

async function zoek(tekst, bron = 'getypt') {
  zoekBron = bron;
  if (!tekst) return;
  const nr = ++zoekNr;
  // Een geplakte Kobo-link: zoeken op de titel die in de link staat.
  if (isKoboLink(tekst)) {
    const titel = titelUitKoboLink(tekst);
    const veld = document.getElementById('zoekveld');
    if (!titel) {
      document.getElementById('resultaten').innerHTML = `<p class="leeg">In deze link staat geen titel. Typ de titel even zelf.</p>`;
      return;
    }
    if (veld) veld.value = titel;
    tekst = titel;
    zoekBron = 'kobo';
  }
  // Een getypt ISBN direct opzoeken.
  const cijfers = tekst.replace(/[\s-]/g, '');
  if (geldigIsbn13(cijfers) || /^\d{9}[\dX]$/i.test(cijfers)) {
    document.getElementById('resultaten').innerHTML = `<p class="bezig">ISBN opzoeken…</p>`;
    await zoekGescandBoek(cijfers.toUpperCase(), 'getypt');
    return;
  }
  laatsteZoekterm = tekst;
  const vak = document.getElementById('resultaten');
  vak.innerHTML = `<p class="bezig">Zoeken…</p>`;
  try {
    const resultaten = await zoekBoeken(tekst);
    if (nr !== zoekNr) return;
    laatsteResultaten = resultaten;
    await toonResultaten(laatsteResultaten);
  } catch {
    if (nr !== zoekNr || !vak.isConnected) return;
    vak.innerHTML = `
      <p class="leeg">Zoeken lukt nu niet. Controleer je internetverbinding.</p>
      ${zelfInvullenKnop()}`;
    koppelZelfInvullen();
  }
}

function zelfInvullenKnop() {
  return `<button class="link-knop" id="zelf">Niet gevonden? Zelf invullen</button>`;
}

function koppelZelfInvullen() {
  document.getElementById('zelf').addEventListener('click', () =>
    kiesBoek({ titel: laatsteZoekterm, auteurs: [], handmatig: true })
  );
}

async function toonResultaten(resultaten) {
  const vak = document.getElementById('resultaten');
  if (!vak) return;
  const mijnBoeken = await alleBoeken();
  vak.innerHTML = `
    ${resultaten.length ? '' : zoekBron === 'kobo' ? '<p class="leeg">Open Library, Google Books en de Koninklijke Bibliotheek kennen dit boek niet; dat gebeurt vaker bij e-books die alleen bij Kobo verschijnen. Vul het zelf in: de titel staat al klaar.</p>' : '<p class="leeg">Niets gevonden. Probeer andere woorden.</p>'}
    <ul class="lijst">
      ${resultaten
        .map(
          (b, i) => `
        <li><button class="boek resultaat" data-i="${i}">
          ${coverHtml(b, 'cover-klein')}
          <div class="boek-tekst">
            <strong>${veilig(b.titel)}</strong>
            <span>${veilig(auteurTekst(b))}${b.jaar ? ` · ${veilig(b.jaar)}` : ''}${b.taal ? ` · ${veilig(b.taal.toUpperCase())}` : ''}</span>
            ${((al) => (al ? `<span class="al-in-lijst">Staat al in je lijst · ${veilig(statusNaam(al.status))}</span>` : ''))(vindDubbel(b, mijnBoeken))}
          </div>
        </button></li>`
        )
        .join('')}
    </ul>
    ${zelfInvullenKnop()}
  `;
  vak.querySelectorAll('.resultaat').forEach((knop) =>
    knop.addEventListener('click', () => kiesBoek({ ...resultaten[Number(knop.dataset.i)], bron: zoekBron }))
  );
  koppelZelfInvullen();
}

// Een gekozen boek (uit zoeken, scannen of zelf invullen) op een eigen adres, zodat terugswipen
// weer bij de zoekresultaten uitkomt in plaats van de Toevoegen-pagina te verlaten.
let gekozenBoek = null;
function kiesBoek(boek) {
  gekozenBoek = boek;
  if (location.hash === '#/toevoegen/boek') toonBevestigen(boek);
  else location.hash = '#/toevoegen/boek';
}

async function toonBevestigen(boek) {
  const nr = schermNr;
  ruimCoversOp();
  let status = 'Wil ik lezen';
  const mijnBoeken = await alleBoeken();
  if (nr !== schermNr) return;
  // Een voorstel, op basis van je andere boeken van deze schrijver of de onderwerpen.
  let categorie = raadCategorie(boek, mijnBoeken);
  const dubbel = boek.handmatig ? null : vindDubbel(boek, mijnBoeken);
  app.innerHTML = `
    <header class="kop">
      <button class="terug link-knop" id="anders"><span class="pijl" aria-hidden="true">‹</span> Ander boek</button>
      <h1>${boek.handmatig ? 'Zelf invullen' : 'Bedoel je dit boek?'}</h1>
    </header>
    <section class="bevestig">
      ${
        boek.handmatig
          ? `<label>Titel<input id="titel" value="${veilig(boek.titel)}" /></label>
             <label>Auteur<input id="auteur" placeholder="Bijvoorbeeld Toon Tellegen" /></label>
             ${boek.isbn ? `<p class="details">ISBN ${veilig(boek.isbn)}</p>` : ''}
             ${
               boek.reden === 'google'
                 ? '<p class="details">Open Library en de Koninklijke Bibliotheek kennen dit ISBN niet, en Google Books gaf geen antwoord (storing of daglimiet). Vul titel en auteur zelf in; cover en gegevens worden later aangevuld.</p>'
                 : boek.reden === 'onbekend'
                   ? '<p class="details">Dit ISBN is bij Open Library, Google Books en de Koninklijke Bibliotheek niet bekend. Vul titel en auteur zelf in.</p>'
                   : ''
             }`
          : `${coverHtml(boek, 'cover-groot')}
             <h2>${veilig(boek.titel)}</h2>
             <p>${veilig(auteurTekst(boek))}</p>
             <p class="details">${[boek.jaar, boek.paginas && `${boek.paginas} blz.`, boek.isbn && `ISBN ${boek.isbn}`]
               .filter(Boolean)
               .map(veilig)
               .join(' · ')}</p>
             ${boek.synopsis ? `<div class="synopsis kort voorproef">${synopsisHtml(boek.synopsis)}</div>` : ''}`
      }
      ${dubbel ? waarschuwingHtml(dubbel) : ''}
      <p class="label">Status</p>
      <div class="keuzes" id="statussen">
        ${STATUSSEN.map((s) => `<button class="keuze${s === status ? ' actief' : ''}" data-s="${s}">${statusNaam(s)}</button>`).join('')}
      </div>
      <div id="bezit-blok">
        <p class="label">Kobo en boek</p>
        <div class="keuzes" id="bezit">
          ${Object.values(BEZIT).map((x) => `<button class="keuze" data-veld="${x.veld}">${x.naam}</button>`).join('')}
        </div>
      </div>
      <p class="label">Categorie${categorie ? ' <span class="zacht">(voorstel)</span>' : ''}</p>
      <div class="keuzes" id="categorieen">${categorieKnoppen(categorie)}</div>
      <button class="${dubbel ? 'tweede-knop' : 'hoofdknop'}" id="opslaan">${dubbel ? 'Toch toevoegen' : 'Toevoegen'}</button>
    </section>
  `;

  document.getElementById('anders').addEventListener('click', () => toonToevoegen());

  // Resultaten van Google Books kennen hun werk niet; zoek het op via het ISBN.
  // Blijkt het een vertaling van een boek dat je al hebt, dan alsnog waarschuwen.
  if (!boek.handmatig && !boek.werk && boek.isbn) {
    zoekWerk(boek.isbn).then((werk) => {
      boek.werk = werk;
      const knop = document.getElementById('opslaan');
      if (dubbel || !werk || !knop || knop.disabled) return;
      const vertaling = vindDubbel(boek, mijnBoeken);
      if (!vertaling) return;
      document.querySelector('.bevestig .label').insertAdjacentHTML('beforebegin', waarschuwingHtml(vertaling));
      knop.textContent = 'Toch toevoegen';
      knop.className = 'tweede-knop';
    });
  }
  // Kobo en boek: alleen bij Wil ik lezen en Aan het lezen, net als op de boekpagina
  // (daar staan ze niet bij een gelezen boek). Meerdere tegelijk kan.
  const bezit = {};
  const bezitBlok = document.getElementById('bezit-blok');
  const toonBezit = () => (bezitBlok.hidden = !['Wil ik lezen', 'Bezig'].includes(status));
  toonBezit();
  document.getElementById('bezit').addEventListener('click', (e) => {
    const knop = e.target.closest('[data-veld]');
    if (!knop) return;
    bezit[knop.dataset.veld] = !bezit[knop.dataset.veld];
    knop.classList.toggle('actief', bezit[knop.dataset.veld]);
  });

  document.querySelectorAll('#statussen .keuze').forEach((knop) =>
    knop.addEventListener('click', () => {
      status = knop.dataset.s;
      document.querySelectorAll('#statussen .keuze').forEach((k) => k.classList.toggle('actief', k === knop));
      toonBezit();
    })
  );

  document.getElementById('categorieen').addEventListener('click', (e) => {
    const knop = e.target.closest('.keuze');
    if (!knop) return;
    categorie = categorie === knop.dataset.c ? '' : knop.dataset.c;
    document.querySelectorAll('#categorieen .keuze').forEach((k) => k.classList.toggle('actief', k.dataset.c === categorie));
  });

  document.getElementById('opslaan').addEventListener('click', async (e) => {
    const knop = e.currentTarget;
    let gegevens = boek;
    if (boek.handmatig) {
      const titel = document.getElementById('titel').value.trim();
      const auteur = document.getElementById('auteur').value.trim();
      if (!titel) {
        melding('Vul een titel in');
        return;
      }
      gegevens = { titel, auteurs: auteur ? [auteur] : [], isbn: boek.isbn ?? '' };
      // Bij zelf invullen pas na het typen controleren, en één keer waarschuwen.
      const zelfDubbel = vindDubbel(gegevens, await alleBoeken());
      if (zelfDubbel && !knop.dataset.gewaarschuwd) {
        knop.dataset.gewaarschuwd = 'ja';
        knop.insertAdjacentHTML('beforebegin', waarschuwingHtml(zelfDubbel));
        knop.textContent = 'Toch toevoegen';
        knop.className = 'tweede-knop';
        return;
      }
    }
    knop.disabled = true;
    knop.textContent = 'Bezig met opslaan…';
    const cover = await zoekCover(gegevens);
    if (!gegevens.werk && gegevens.isbn) gegevens.werk = await zoekWerk(gegevens.isbn);
    // Zelf ingevuld zonder cover: later op de achtergrond nog eens zoeken.
    const verrijkt = !(boek.handmatig && !cover.cover && !cover.coverUrl);
    const labels = bezitBlok.hidden ? {} : Object.fromEntries(Object.entries(bezit).filter(([, aan]) => aan));
    const id = await boekToevoegen({ ...gegevens, ...cover, ...labels, status, categorie, bron: boek.bron ?? 'getypt', verrijkt });
    vulReeksenAan().catch(() => {});
    if (!verrijkt) verrijkAlles();
    laatsteZoekterm = '';
    laatsteResultaten = [];
    // Intussen ergens anders heen gegaan? Dan daar blijven.
    if (!knop.isConnected) return melding('Toegevoegd');
    // Al gelezen: meteen naar het boek, om sterren te geven en een recensie te schrijven.
    // Het bevestigscherm vervangen (niet erbovenop): terugswipen komt dan niet meer bij een
    // boek uit dat al is toegevoegd.
    gekozenBoek = null;
    if (status === 'Gelezen') {
      location.replace(`#/boek/${id}`);
      melding('Toegevoegd als gelezen. Geef je oordeel!');
    } else {
      location.replace('#/');
      melding('Toegevoegd');
    }
  });
}

// Een rustige, gedempte kleur per categorie, voor een bolletje in de lijst en de knoppen.
const CATEGORIE_KLEUR = {
  'Thriller & spanning': '#8e3b46',
  'Oorlog & geschiedenis': '#7a6542',
  Sport: '#2f6f8f',
  'Biografie & levensverhaal': '#b0682c',
  'Journalistiek & samenleving': '#4c5c8c',
  'Roman & humor': '#b8891f',
  'Geloof & zingeving': '#5c7f4f',
  Overig: '#8a8680',
};

function categorieStip(categorie) {
  if (!CATEGORIE_KLEUR[categorie]) return '';
  return `<span class="cat"><i style="--c:${CATEGORIE_KLEUR[categorie]}"></i>${veilig(categorie.split(' & ')[0])}</span>`;
}

function categorieKnoppen(gekozen = '') {
  return CATEGORIEEN.map(
    (c) => `<button class="keuze${c === gekozen ? ' actief' : ''}" data-c="${veilig(c)}" style="--c:${CATEGORIE_KLEUR[c]}">${veilig(c)}</button>`
  ).join('');
}

function waarschuwingHtml(bestaand) {
  const oordeel = bestaand.sterren ? `, ${bestaand.sterren} ${bestaand.sterren === 1 ? 'ster' : 'sterren'}` : '';
  const gelezen = bestaand.leesdata?.length ? `, gelezen ${datumTekst(bestaand.leesdata[bestaand.leesdata.length - 1])}` : '';
  return `
    <div class="waarschuwing">
      <p><strong>Dit boek staat al in je lijst</strong><br />
      ${veilig(bestaand.titel)} · ${veilig(statusNaam(bestaand.status))}${oordeel}${gelezen}</p>
      <a class="hoofdknop" href="#/boek/${bestaand.id}">Open dat boek</a>
    </div>`;
}

function synopsisHtml(tekst) {
  return tekst
    .split(/\n{2,}/)
    .map((alinea) => `<p>${veilig(alinea).replace(/\n/g, '<br />')}</p>`)
    .join('');
}

// --- Profiel ---

// Eén adres voor de profielfoto, hergebruikt op elk scherm; nieuw bij een andere foto.
let fotoAdres = null;
let fotoVan = null;
async function profielFotoAdres() {
  const foto = await haalProfielFoto();
  if (foto !== fotoVan || (foto && !fotoAdres)) {
    if (fotoAdres) URL.revokeObjectURL(fotoAdres);
    fotoAdres = foto ? URL.createObjectURL(foto) : null;
    fotoVan = foto;
  }
  return fotoAdres;
}

// Rondje met foto, of anders de eerste letter van de naam (of een poppetje).
function avatarHtml(klasse, profiel, foto, reserve) {
  if (foto) return `<img class="${klasse} met-foto" src="${veilig(foto)}" alt="" />`;
  return `<div class="${klasse}">${profiel.naam ? veilig(profiel.naam.charAt(0).toUpperCase()) : reserve}</div>`;
}

// Voorkeuren doorlopen (via Instellingen): drie korte stappen met wat in deze app echt iets doet.
// Elke stap wordt meteen bewaard; alleen het profiel verandert, je boeken niet.
const VOORKEUR_STAPPEN = 5;
async function toonVoorkeuren(stap = 1) {
  const nr = schermNr;
  const [profiel, foto, boeken] = await Promise.all([haalProfiel(), profielFotoAdres(), alleBoeken()]);
  if (nr !== schermNr) return;
  const jaar = String(new Date().getFullYear());
  const doel = profiel.leesdoelen?.[jaar];
  const vorig = jaarRapport(boeken, String(Number(jaar) - 1)).aantal;
  const bijbelAan = INRICHTEN.indeling().find((b) => b.id === 'bijbel')?.aan !== false;
  const meeBijbel = profiel.bijbelPlan ?? bijbelAan;
  const vertaald = stap === 5 ? await bijbelVertalingen().catch(() => []) : [];
  if (nr !== schermNr) return;
  // Wie niet meedoet met het leesrooster, is na stap 4 klaar.
  const laatste = !LEESPLAN_AAN ? 3 : stap >= 4 && !meeBijbel ? 4 : VOORKEUR_STAPPEN;
  const inhoud = {
    1: `
      <h1>Hoe heet je?</h1>
      <p>Je naam en foto staan op je profiel en op je lezerskaart.</p>
      <label class="veld">Naam<input id="v-naam" value="${veilig(profiel.naam ?? '')}" placeholder="Je voornaam" autocomplete="given-name" /></label>
      <div class="welkom-foto">
        <label class="profiel-foto-kiezen" aria-label="Kies een foto">
          <span>${avatarHtml('profiel-groot', profiel, foto, '?')}</span>
          <input type="file" accept="image/*" id="v-foto" hidden />
        </label>
        <div>
          <label class="link-knop" for="v-foto">${foto ? 'Andere foto' : 'Foto toevoegen'}</label>
          <p class="zacht">Niet verplicht.</p>
        </div>
      </div>`,
    2: `
      <h1>Ben je lid van de bibliotheek?</h1>
      <p>Dan staat bij elk boek een knop om het te lenen bij de online bibliotheek.</p>
      <div class="keuzes" id="v-bieb">
        <button class="keuze${profiel.bieb === true ? ' actief' : ''}" data-ja="1">Ja</button>
        <button class="keuze${profiel.bieb !== true ? ' actief' : ''}" data-ja="0">Nee</button>
      </div>`,
    3: `
      <h1>Je leesdoel voor ${jaar}</h1>
      <p>${vorig ? `Vorig jaar las je ${vorig === 1 ? '1 boek' : `${vorig} boeken`}. ` : ''}Geen druk, alleen een richting.</p>
      <div class="doel-kiezer">
        <button class="keuze" data-stap="-1" aria-label="Eén minder">−</button>
        <input type="number" id="v-doel" inputmode="numeric" min="1" max="999" value="${doel ?? (vorig || 12)}" aria-label="Aantal boeken" />
        <button class="keuze" data-stap="1" aria-label="Eén meer">+</button>
      </div>
      <p class="doel-eenheid">boeken</p>
      <p class="ld-cijfers doel-midden" id="v-cijfers"></p>
      <p class="doel-zin" id="v-zin"></p>
      <label class="v-geen"><input type="checkbox" id="v-geen-doel"${profiel.leesdoelen && !doel ? ' checked' : ''} /> Liever geen leesdoel</label>`,
    4: `
      <h1>Doe je mee met De Bijbel in twee jaar?</h1>
      <p>Elke dag een gedeelte uit het Oude en het Nieuwe Testament, met de podcast van Groot Nieuws Radio erbij. Je begint wanneer je wilt; het plan loopt op dagen, niet op de kalender.</p>
      <div class="keuzes" id="v-bijbel">
        <button class="keuze${meeBijbel ? ' actief' : ''}" data-ja="1">Ja, doe mee</button>
        <button class="keuze${!meeBijbel ? ' actief' : ''}" data-ja="0">Nee</button>
      </div>
      <p class="zacht klein">Ja: het kaartje staat bovenaan Actueel. Nee: het verdwijnt. Je kunt het later aan- of uitzetten via Actueel inrichten.</p>`,
    5: `
      <h1>Heb je zelf een Bijbel als e-book?</h1>
      <p>Met een eigen epub-bestand lees je in de app zelf: vers voor vers, met aantekeningen bij een vers. Zonder epub opent de BasisBijbel in een venster.</p>
      ${
        vertaald.length
          ? `<p class="v-bijbel-heb">✓ In de app: <strong>${veilig(vertaald.map((v) => v.kort).join(' · '))}</strong></p>
             <label class="tweede-knop bestand-knop">+ Nog een vertaling<input type="file" id="v-epub" accept=".epub,application/epub+zip" hidden /></label>`
          : `<div class="keuzes" id="v-bron">
               <button class="keuze${profiel.bijbelBron === 'epub' ? ' actief' : ''}" data-bron="epub">Ja, ik heb een epub</button>
               <button class="keuze${profiel.bijbelBron !== 'epub' ? ' actief' : ''}" data-bron="bb">Nee, gebruik de BasisBijbel</button>
             </div>
             <div id="v-epub-vak"${profiel.bijbelBron === 'epub' ? '' : ' hidden'}>
               <label class="tweede-knop bestand-knop">Kies epub-bestand<input type="file" id="v-epub" accept=".epub,application/epub+zip" hidden /></label>
               <p class="zacht klein">Zonder kopieerbeveiliging. De tekst blijft op deze telefoon: niet in de backup, niet online.</p>
             </div>
             <p class="zacht klein" id="v-bb-uitleg"${profiel.bijbelBron === 'epub' ? ' hidden' : ''}>De BasisBijbel is gratis en in eenvoudig Nederlands. Je leest elk hoofdstuk in een venster in de app (internet nodig). Later een epub inladen kan altijd via Instellingen.</p>`
      }
      <p class="zacht klein" id="v-epub-status" hidden></p>`,
  }[stap];
  app.innerHTML = `
    <section class="welkom">
      <p class="welkom-stap">Stap ${stap} van ${laatste}</p>
      ${inhoud}
      <button class="hoofdknop" id="v-verder">${stap === laatste ? 'Klaar' : 'Volgende'}</button>
      ${stap > 1 ? '<button class="link-knop" id="v-terug">‹ Terug</button>' : '<a class="link-knop zacht welkom-backup" href="#/instellingen">Terug naar Instellingen</a>'}
    </section>`;

  const bewaar = async () => {
    const p = await haalProfiel();
    if (stap === 1) p.naam = document.getElementById('v-naam').value.trim();
    if (stap === 2) p.bieb = document.querySelector('#v-bieb .keuze.actief')?.dataset.ja === '1';
    if (stap === 3) {
      const n = Number(document.getElementById('v-doel').value);
      p.leesdoelen = { ...(p.leesdoelen ?? {}) };
      if (document.getElementById('v-geen-doel').checked) delete p.leesdoelen[jaar];
      else if (Number.isInteger(n) && n >= 1 && n <= 999) p.leesdoelen[jaar] = n;
    }
    if (stap === 4) {
      p.bijbelPlan = document.querySelector('#v-bijbel .keuze.actief')?.dataset.ja === '1';
      INRICHTEN.bewaar(zetBijbelBlok(INRICHTEN.indeling(), p.bijbelPlan));
    }
    if (stap === 5) {
      const bron = document.querySelector('#v-bron .keuze.actief')?.dataset.bron;
      if (bron) p.bijbelBron = bron;
    }
    await bewaarProfiel(p);
  };

  // Ja/Nee bij de Bijbelvragen. Bij 'Nee, niet meedoen' wordt de knop 'Klaar'.
  document.getElementById('v-bijbel')?.addEventListener('click', (e) => {
    const knop = e.target.closest('.keuze');
    if (!knop) return;
    document.querySelectorAll('#v-bijbel .keuze').forEach((k) => k.classList.toggle('actief', k === knop));
    const klaar = knop.dataset.ja !== '1';
    document.getElementById('v-verder').textContent = klaar ? 'Klaar' : 'Volgende';
    document.querySelector('.welkom-stap').textContent = `Stap 4 van ${klaar ? 4 : VOORKEUR_STAPPEN}`;
  });
  document.getElementById('v-bron')?.addEventListener('click', (e) => {
    const knop = e.target.closest('.keuze');
    if (!knop) return;
    document.querySelectorAll('#v-bron .keuze').forEach((k) => k.classList.toggle('actief', k === knop));
    document.getElementById('v-epub-vak').hidden = knop.dataset.bron !== 'epub';
    document.getElementById('v-bb-uitleg').hidden = knop.dataset.bron === 'epub';
  });
  document.getElementById('v-epub')?.addEventListener('change', async (e) => {
    const bestand = e.target.files?.[0];
    e.target.value = '';
    if (!bestand) return;
    const status = document.getElementById('v-epub-status');
    status.hidden = false;
    status.textContent = 'Bijbel inlezen…';
    try {
      const uit = await laadBijbel(await bestand.arrayBuffer(), (n, totaal) => {
        status.textContent = `Bijbel inlezen… ${Math.round((n / totaal) * 100)}%`;
      });
      const p = await haalProfiel();
      p.bijbelBron = 'epub';
      await bewaarProfiel(p);
      melding(`${uit.titel} staat in de app.`);
      toonVoorkeuren(5);
    } catch (fout) {
      status.textContent = `Dat lukte niet: ${fout?.message || 'onbekende fout'} Heeft het bestand misschien kopieerbeveiliging?`;
    }
  });

  document.getElementById('v-bieb')?.addEventListener('click', (e) => {
    const knop = e.target.closest('.keuze');
    if (knop) document.querySelectorAll('#v-bieb .keuze').forEach((k) => k.classList.toggle('actief', k === knop));
  });
  const veld = document.getElementById('v-doel');
  if (veld) {
    const geen = document.getElementById('v-geen-doel');
    const teken = () => {
      const n = Number(veld.value);
      const geldig = !geen.checked && Number.isInteger(n) && n >= 1 && n <= 999;
      document.getElementById('v-cijfers').innerHTML = geldig ? doelCijfersHtml(n, boeken) : '';
      document.getElementById('v-zin').textContent = geldig ? doelAanmoediging(n, doelInCijfers(n, gemiddeldeBladzijden(boeken)), vorig) : '';
      document.querySelector('.doel-kiezer').classList.toggle('uit', geen.checked);
    };
    teken();
    veld.addEventListener('input', teken);
    geen.addEventListener('change', teken);
    app.querySelectorAll('[data-stap]').forEach((k) =>
      k.addEventListener('click', () => {
        veld.value = Math.min(999, Math.max(1, (Number(veld.value) || 0) + Number(k.dataset.stap)));
        geen.checked = false;
        teken();
      })
    );
  }
  document.getElementById('v-foto')?.addEventListener('change', async (e) => {
    const bestand = e.target.files?.[0];
    if (!bestand) return;
    try {
      await bewaar();
      await bewaarProfielFoto(await vierkanteFoto(bestand));
    } catch {
      melding('Deze foto kan ik niet lezen. Kies een andere.');
      return;
    }
    toonVoorkeuren(1);
  });
  document.getElementById('v-terug')?.addEventListener('click', async () => {
    await bewaar();
    toonVoorkeuren(stap - 1);
  });
  document.getElementById('v-verder').addEventListener('click', async () => {
    await bewaar();
    const doorgaan = stap === 4 ? document.querySelector('#v-bijbel .keuze.actief')?.dataset.ja === '1' : stap < VOORKEUR_STAPPEN;
    if (doorgaan) return toonVoorkeuren(stap + 1);
    melding('Je voorkeuren zijn bewaard');
    location.hash = '#/instellingen';
  });
  window.scrollTo(0, 0);
}

// Een rij staafjes: label, staaf naar verhouding, aantal. De grootste staaf is vol.
// Paginakop in twee kleuren, zoals Uitgelezen: het eerste deel groen (alleen in het nieuwe ontwerp).
function tweeKleur(groen, rest) {
  return `<span class="kg">${groen}</span>${rest}`;
}

function stavenHtml(rijen) {
  const max = Math.max(1, ...rijen.map((r) => r.aantal));
  return `<ul class="staven">${rijen
    .map(
      (r) => `
      <li>
        <span class="staaf-label">${veilig(r.label)}</span>
        <span class="staaf"><span style="width:${Math.max(2, Math.round((r.aantal / max) * 100))}%${r.kleur ? `;--c:${r.kleur}` : ''}"></span></span>
        <span class="staaf-aantal">${r.aantal}${r.extra ? ` <span class="zacht">${r.extra}</span>` : ''}</span>
      </li>`
    )
    .join('')}</ul>`;
}

function maandTekst(maand, kort = false) {
  const [j, m] = maand.split('-').map(Number);
  return new Date(j, m - 1, 15).toLocaleDateString('nl-NL', { month: kort ? 'short' : 'long', year: 'numeric' });
}

// Een zacht leesdoel: alleen een richting, zonder streaks, meldingen of 'achter op schema'.
// Met een rijtje covers van je leeslijst: wat er nog op je wacht.
function leesdoelHtml(boeken, profiel, wijzigen = false, opActueel = false) {
  const jaar = String(new Date().getFullYear());
  const doel = profiel.leesdoelen?.[jaar];
  const gelezen = jaarRapport(boeken, jaar).aantal;
  const lijst = boeken.filter((b) => b.status === 'Wil ik lezen').sort((a, b) => b.toegevoegdOp.localeCompare(a.toegevoegdOp));
  const stapel = lijst.length
    ? `<div class="ld-leeslijst">
         <div class="ld-stapel">${lijst
           .slice(0, 6)
           .map((b) => `<a class="ld-boek" href="#/boek/${b.id}" aria-label="${veilig(b.titel)}">${coverHtml(b, 'ld-cover')}</a>`)
           .join('')}</div>
         <button class="link-knop ld-alles" data-naar-tab="Wil ik lezen">Op je leeslijst: ${lijst.length === 1 ? '1 boek' : `${lijst.length} boeken`} ›</button>
       </div>`
    : '';
  // Op Actueel alleen als je een doel hebt: geen herinnering of aansporing.
  if (opActueel && !doel) return '';
  if (!doel || wijzigen) {
    return `
      <section class="leesdoel" id="leesdoel">
        <h2 class="stat-kop">Leesdoel ${jaar}</h2>
        <p class="zacht">Geen druk, alleen een richting. Hoeveel boeken wil je dit jaar lezen?</p>
        <div class="leesdoel-invoer">
          <input type="number" id="leesdoel-aantal" inputmode="numeric" min="1" max="999" placeholder="Bijvoorbeeld 20" value="${doel ?? ''}" />
          <button class="keuze actief" id="leesdoel-bewaar">Bewaar</button>
        </div>
        <p class="ld-cijfers" id="leesdoel-cijfers">${doelCijfersHtml(doel, boeken)}</p>
        ${doel ? '<button class="link-knop zacht" id="leesdoel-weg">Geen leesdoel</button>' : ''}
        ${stapel}
      </section>`;
  }
  const deel = Math.min(100, Math.round((gelezen / doel) * 100));
  const nog = doel - gelezen;
  return `
    <section class="leesdoel${opActueel ? ' op-actueel' : ''}"${opActueel ? '' : ' id="leesdoel"'}>
      <div class="ld-kop">
        <h2 class="stat-kop">Leesdoel ${jaar}</h2>
        ${opActueel ? '<a class="link-knop zacht" href="#/profiel">Profiel ›</a>' : '<button class="link-knop zacht" id="leesdoel-wijzig">Wijzig</button>'}
      </div>
      <p class="leesdoel-stand"><strong>${gelezen}</strong> van ${doel} boeken <span class="zacht">· ${nog > 0 ? `nog ${nog} te gaan` : 'gehaald'}</span></p>
      <span class="staaf leesdoel-staaf"><span style="width:${Math.max(2, deel)}%"></span></span>
      ${opActueel ? '' : `<p class="ld-cijfers">${doelCijfersHtml(doel, boeken)}</p>`}
      <p class="ld-aanmoediging">${aanmoediging(gelezen, doel)}</p>
      ${stapel}
    </section>`;
}

// Het doel als tempo: per maand en bladzijden per dag (twee staat rustiger dan drie).
function doelCijfersHtml(doel, boeken) {
  const c = doelInCijfers(doel, gemiddeldeBladzijden(boeken));
  if (!c) return '';
  return `<span>${veilig(c.perMaand)}</span><span>${c.bladzijdenPerDag} bladzijden per dag</span>`;
}

// Een vriendelijk zinnetje bij het leesdoel; nooit 'achter op schema'.
function aanmoediging(gelezen, doel) {
  const deel = gelezen / doel;
  if (deel >= 1) return gelezen > doel ? `Gehaald, en al ${gelezen - doel} extra. Alles wat je nu leest is mooi meegenomen.` : 'Gehaald! Alles wat je nu leest is mooi meegenomen.';
  if (doel - gelezen === 1) return 'Nog één boek. Je bent er bijna!';
  if (deel >= 0.85) return 'Je bent er bijna.';
  if (deel >= 0.7) return 'Het eind komt in zicht.';
  if (deel >= 0.5) return 'Halverwege je doel. Mooi zo.';
  if (deel >= 0.25) return 'Een mooi stuk op weg.';
  if (gelezen > 0) return 'Een goed begin.';
  return 'Elk boek telt.';
}

function statistiekenHtml(st, vanaf) {
  const komma = (x) => x.toLocaleString('nl-NL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  if (!st.gelezen) {
    return `
      <section class="statistieken" id="statistieken">
        <h2 class="stat-kop">Je leesjaar</h2>
        <p class="zacht">Vul bij een uitgelezen boek de datum in, dan verschijnt hier je overzicht.</p>
      </section>`;
  }
  return `
    <section class="statistieken" id="statistieken">
      <h2 class="stat-kop">Sinds ${maandTekst(vanaf)}</h2>
      <div class="tegels">
        <div class="tegel"><strong>${st.gelezen}</strong><span>gelezen</span></div>
        <div class="tegel"><strong>${st.dezeMaand}</strong><span>deze maand</span></div>
        <div class="tegel"><strong>${st.gemiddeld ? `${komma(st.gemiddeld)}<small>★</small>` : '–'}</strong><span>gemiddeld</span></div>
      </div>
      ${st.gemiddeld ? `<p class="zacht klein">Gemiddelde over ${st.metSterren} ${st.metSterren === 1 ? 'boek' : 'boeken'} met sterren.</p>` : ''}

      ${(() => {
        // Per maand: de laatste twaalf maanden als kolommen; de hele lijst klap je open.
        const twaalf = st.perMaand.slice(0, 12).reverse();
        const max = Math.max(1, ...twaalf.map((m) => m.aantal));
        const drukste = [...st.perMaand].sort((a, b) => b.aantal - a.aantal)[0];
        return `
        <details class="stat-inklap maand-inklap">
          <summary>
            <span class="inklap-kop"><h2 class="stat-kop">Per maand</h2><span class="zacht">${drukste?.aantal ? `Drukst: ${maandTekst(drukste.maand)}` : ''}</span></span>
            <span class="kolommen" aria-hidden="true">${twaalf
              .map((m) => `<span class="kolom"><i style="height:${m.aantal ? Math.max(8, Math.round((m.aantal / max) * 100)) : 3}%"></i><b>${m.aantal || ''}</b><small>${maandTekst(m.maand, true).slice(0, 1)}</small></span>`)
              .join('')}</span>
            <span class="inklap-meer">Alle maanden</span>
          </summary>
          ${stavenHtml(st.perMaand.map((m) => ({ label: maandTekst(m.maand, true), aantal: m.aantal })))}
        </details>`;
      })()}

      ${leestijdHtml(st.leestijd)}

      ${
        st.perJaar.length > 1
          ? `<h2 class="stat-kop">Per jaar</h2>
             ${stavenHtml(st.perJaar.map((j) => ({ label: String(j.jaar), aantal: j.aantal })))}`
          : ''
      }

      <h2 class="stat-kop">Wat je leest</h2>
      ${stavenHtml(st.perCategorie.map((c) => ({ label: c.categorie, aantal: c.aantal, kleur: CATEGORIE_KLEUR[c.categorie], extra: c.gemiddeld ? `${komma(c.gemiddeld)}★` : '' })))}

      ${
        st.perVorm.length
          ? `<details class="stat-inklap"><summary><span class="inklap-kop"><h2 class="stat-kop">Gelezen als</h2><span class="zacht">Meest: ${LEESVORMEN[st.perVorm[0].vorm]}</span></span></summary>
             ${stavenHtml(st.perVorm.map((v) => ({ label: LEESVORMEN[v.vorm], aantal: v.aantal })))}</details>`
          : ''
      }

      ${
        st.schrijvers.length
          ? `<details class="stat-inklap"><summary><span class="inklap-kop"><h2 class="stat-kop">Je schrijvers</h2><span class="zacht">${veilig(st.schrijvers[0].naam)}</span></span></summary>
             ${stavenHtml(st.schrijvers.map((a) => ({ label: a.naam, aantal: a.aantal })))}
             <a class="link-knop" href="#/schrijvers">Alle schrijvers ›</a></details>`
          : ''
      }
    </section>`;
}

// Leestempo: hoe lang je over een boek doet, uit de start- en leesdatums.
function leestijdHtml(lt) {
  if (!lt) return '';
  const dagen = (n) => (n === 1 ? '1 dag' : `${n} dagen`);
  const rond = (x) => Math.round(x).toLocaleString('nl-NL');
  const boekRegel = (l) => `<a class="lt-boek" href="#/boek/${l.boek.id}"><span>${veilig(l.boek.titel)}</span><b>${dagen(l.dagen)}</b></a>`;
  return `
    <details class="stat-inklap leestijd">
      <summary><span class="inklap-kop"><h2 class="stat-kop">Leestempo</h2><span class="zacht">Gemiddeld ${dagen(Math.max(1, Math.round(lt.gemiddeldDagen)))}</span></span></summary>
      <div class="tegels">
        <div class="tegel"><strong>${rond(lt.gemiddeldDagen)}</strong><span>dagen per boek</span></div>
        ${lt.paginasPerDag ? `<div class="tegel"><strong>${rond(lt.paginasPerDag)}</strong><span>bladzijden per dag</span></div>` : ''}
        <div class="tegel"><strong>${lt.aantal}</strong><span>${lt.aantal === 1 ? 'boek' : 'boeken'} gemeten</span></div>
      </div>
      <p class="label">Snelst uit</p>${boekRegel(lt.snelste)}
      ${lt.langste ? `<p class="label">Langst mee bezig</p>${boekRegel(lt.langste)}` : ''}
      <p class="zacht klein">Alleen boeken met een startdatum en een leesdatum tellen mee${lt.paginasPerDag && lt.metPaginas < lt.aantal ? `; bladzijden per dag over ${lt.metPaginas} met een bekend aantal bladzijden` : ''}.</p>
    </details>`;
}

// Recensies elders: zoekknoppen naar critici, duidelijk apart van je eigen oordeel.
function externeRecensiesHtml(boek) {
  const url = recensieLink(boek);
  if (!url) return '';
  return `
    <section class="extern-recensies" aria-label="Wat recensenten vinden">
      <a class="extern-knop recensie-ai" href="${veiligeUrl(url)}" target="_blank" rel="noopener">Wat recensenten vinden <span class="extern-label">AI</span> <span aria-hidden="true">↗</span></a>
    </section>`;
}

// Vanaf welke maand de statistieken tellen; helemaal onderaan het profiel.
function statVanafHtml(vanaf) {
  return `
    <label class="stat-vanaf stat-vanaf-onder">Statistieken tellen vanaf
      <input type="month" id="stat-vanaf" value="${vanaf}" max="${huidigeMaand()}" />
    </label>`;
}

// --- Aantekeningen ---

// In leesvolgorde: op bladzijde, dan wanneer je ze schreef.
function gesorteerdeAantekeningen(lijst) {
  return [...(lijst ?? [])].sort((a, b) => (a.pagina ?? Infinity) - (b.pagina ?? Infinity) || a.op.localeCompare(b.op));
}
const DEEL_ICOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4M6 11H5v9h14v-9h-1"/></svg>';
const POTLOOD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19.5 8.5l-4-4L4 16v4zM13.5 6.5l4 4"/></svg>';

// Een aantekening; bewerkbaar met rondjes Deel, Wijzig en een prullenbakje, of naar links vegen om te verwijderen.
function aantekeningHtml(a, bewerkbaar) {
  const wanneer = new Date(a.op).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' });
  const kaart = `
    <blockquote class="aantekening${bewerkbaar ? ' veeg-deel' : ''}">
      <p>${opmaakHtml(a.tekst)}</p>
      <footer>
        <span>${a.pagina ? `<b class="aant-blz">Blz. ${veilig(String(a.pagina))}</b>` : ''}${wanneer}</span>
        ${bewerkbaar ? `<button class="aant-icoon" data-aant="${a.id}" data-doe="deel" aria-label="Deel">${DEEL_ICOON}</button><button class="aant-icoon" data-aant="${a.id}" data-doe="wijzig" aria-label="Wijzig">${POTLOOD}</button><button class="aant-icoon aant-weg-knop" data-aant="${a.id}" data-doe="weg" aria-label="Verwijder">${PRULLENBAK}</button>` : ''}
      </footer>
    </blockquote>`;
  return bewerkbaar
    ? `<div class="veeg aant-veeg" data-aant-id="${a.id}"><button class="veeg-actie" tabindex="-1" aria-label="Verwijder">${PRULLENBAK}<span>Verwijder</span></button>${kaart}</div>`
    : kaart;
}
function profielTegels(profiel, boeken) {
  const met = boeken.filter((b) => b.aantekeningen?.length);
  const aantal = met.reduce((n, b) => n + b.aantekeningen.length, 0);
  // De eerste woorden van Over mij; nog niets ingevuld, dan het begin van je lezersprofiel.
  const bron = profiel.overMij || profiel.lezersprofiel || '';
  const proef = zonderOpmaak(bron).replace(/[#*_>-]/g, ' ').replace(/\s+/g, ' ').trim();
  return `
    <div class="profiel-tegels">
      <a class="p-tegel p-tegel-lezer" href="#/lezer">
        <i aria-hidden="true">✦</i>
        <strong>Lezers&shy;profiel</strong>
        <small>${proef ? veilig(proef.length > 70 ? `${proef.slice(0, 70).replace(/\s+\S*$/, '')}…` : proef) : 'Wat voor lezer ben jij?'}</small>
      </a>
      <a class="p-tegel p-tegel-aant" href="#/aantekeningen">
        <i aria-hidden="true">❝</i>
        <strong>Aantekeningen</strong>
        <small>${aantal ? `${aantal} uit ${met.length === 1 ? '1 boek' : `${met.length} boeken`}` : 'Mooie passages en wijze lessen'}</small>
      </a>
    </div>`;
}
// Sortering van het aantekeningen-overzicht, bewaard op de telefoon.
const AANT_SORTERINGEN = { datum: 'Nieuwste', schrijver: 'Schrijver', serie: 'Serie', alfabet: 'Titel' };
let aantSortering = 'datum';
try {
  aantSortering = localStorage.getItem('aantSortering') || aantSortering;
} catch {
  // Zonder opslag gewoon de standaard.
}

// Boeken met aantekeningen in de gekozen volgorde; bij schrijver en serie met een kopje per groep.
function sorteerAantekeningBoeken(boeken, keuze) {
  const laatste = (b) => b.aantekeningen.reduce((m, a) => (a.op > m ? a.op : m), '');
  const opTitel = (a, b) => kaal(a.titel).localeCompare(kaal(b.titel), 'nl');
  const auteurs = (b) => (b.auteurs ?? []).join(' & ') || 'Onbekende schrijver';
  const regels = {
    datum: (a, b) => laatste(b).localeCompare(laatste(a)),
    alfabet: opTitel,
    schrijver: (a, b) => achternaam(a).localeCompare(achternaam(b), 'nl') || auteurs(a).localeCompare(auteurs(b), 'nl') || (a.reeks && a.reeks === b.reeks ? (a.reeksDeel ?? 0) - (b.reeksDeel ?? 0) : 0) || opTitel(a, b),
    // Boeken zonder serie achteraan.
    serie: (a, b) => (a.reeks ? 0 : 1) - (b.reeks ? 0 : 1) || (a.reeks ?? '').localeCompare(b.reeks ?? '', 'nl') || (a.reeksDeel ?? 0) - (b.reeksDeel ?? 0) || opTitel(a, b),
  };
  const groepVan = { schrijver: auteurs, serie: (b) => b.reeks || 'Geen serie' }[keuze];
  let vorige = null;
  return [...boeken].sort(regels[keuze] || regels.datum).map((b) => {
    const g = groepVan ? groepVan(b) : null;
    const groep = g !== vorige ? g : null;
    vorige = g;
    return { b, groep };
  });
}

async function toonAantekeningen() {
  const nr = schermNr;
  ruimCoversOp();
  const boeken = await alleBoeken();
  if (nr !== schermNr) return;
  const met = boeken.filter((b) => b.aantekeningen?.length);
  const alle = met.flatMap((b) => b.aantekeningen.map((a) => ({ a, b })));
  const keuze = AANT_SORTERINGEN[aantSortering] ? aantSortering : 'datum';
  const n = (x, een, meer) => `${x} ${x === 1 ? een : meer}`;
  app.innerHTML = `
    ${
      aantVanBoeken
        ? `<header class="kop boeken-kop"><h1><span class="naam-nu">Aantekeningen</span><span class="naam-proef">${tweeKleur('Aan', 'tekeningen')}</span></h1>${weergaveKeuze('aantekeningen')}</header>`
        : `<header class="kop">
      <a class="terug" href="#/profiel"><span class="pijl" aria-hidden="true">‹</span> Profiel</a>
      <h1>${tweeKleur('Aan', 'tekeningen')}</h1>
    </header>`
    }
    ${BIJBEL_AANT_AAN && ((await bijbelAantekeningen().catch(() => [])).length || (await bijbelInfo().catch(() => null))) ? aantKeuze('boeken') : ''}
    ${
      met.length
        ? `<div class="aant-bediening">
             <p class="aant-telling">${n(alle.length, 'aantekening', 'aantekeningen')} uit ${n(met.length, 'boek', 'boeken')}</p>
           </div>
           ${met.length > 1 ? `<div class="bb-sorteer aant-sorteer" role="group" aria-label="Volgorde">${Object.entries(AANT_SORTERINGEN).map(([k, v]) => `<button data-aant-sorteer="${k}"${k === keuze ? ' class="aan" aria-pressed="true"' : ' aria-pressed="false"'}>${v}</button>`).join('')}</div>` : ''}
           ${alle.length >= 8 ? '<input type="search" class="aant-zoek" id="aant-zoek" placeholder="Zoek in je aantekeningen" enterkeyhint="search" />' : ''}
           ${sorteerAantekeningBoeken(met, keuze)
             .map(
               ({ b, groep }) => `${groep ? `<h2 class="aant-groep">${veilig(groep)}</h2>` : ''}
           <section class="aant-boek" data-boek="${b.id}">
             <a class="aant-boekkop" href="#/boek/${b.id}">
               ${coverHtml(b, 'aant-cover')}
               <span><strong>${veilig(b.titel)}</strong><small>${veilig((b.auteurs ?? []).join(', '))}</small><em>${n(b.aantekeningen.length, 'aantekening', 'aantekeningen')}</em></span>
               <b aria-hidden="true">›</b>
             </a>
             <div class="aant-kaarten">${gesorteerdeAantekeningen(b.aantekeningen).map((a) => aantekeningHtml(a, true)).join('')}</div>
           </section>`
             )
             .join('')}
           <p class="zacht aant-geen" id="aant-geen" hidden>Niets gevonden.</p>`
        : `<div class="aant-leegpagina"><p class="aant-groot">❝</p><p>Nog geen aantekeningen. Open een boek en tik op <b>Aantekening toevoegen</b> om een mooie passage of wijze les te bewaren.</p></div>`
    }`;
  // De kopstrook van elk boek in de kleur van zijn cover.
  app.querySelectorAll('.aant-boekkop').forEach((kop) => kleurVlakNaarCover(kop, kop.querySelector('img.aant-cover')));
  app.querySelectorAll('[data-aant-sorteer]').forEach((k) => k.addEventListener('click', () => {
    aantSortering = k.dataset.aantSorteer;
    try {
      localStorage.setItem('aantSortering', aantSortering);
    } catch {
      // Niet erg; dan geldt de keuze alleen nu.
    }
    toonAantekeningen();
  }));
  // Zoeken: alleen de aantekeningen (en boeken) die het woord bevatten.
  document.getElementById('aant-zoek')?.addEventListener('input', (e) => {
    const woorden = kaal(e.target.value).split(/\s+/).filter(Boolean);
    let iets = false;
    app.querySelectorAll('.aant-boek').forEach((vak) => {
      const titel = kaal(vak.querySelector('.aant-boekkop').textContent);
      let zichtbaar = 0;
      vak.querySelectorAll('.aantekening').forEach((k) => {
        const tekst = `${titel} ${kaal(k.textContent)}`;
        const past = woorden.every((w) => tekst.includes(w));
        k.hidden = !past;
        if (past) zichtbaar += 1;
      });
      vak.hidden = !zichtbaar;
      if (zichtbaar) iets = true;
    });
    document.getElementById('aant-geen').hidden = iets;
    // Een kopje (schrijver of serie) alleen tonen als er iets onder staat.
    app.querySelectorAll('.aant-groep').forEach((kop) => {
      let el = kop.nextElementSibling;
      let zichtbaar = false;
      while (el && !el.classList.contains('aant-groep')) {
        if (el.classList.contains('aant-boek') && !el.hidden) zichtbaar = true;
        el = el.nextElementSibling;
      }
      kop.hidden = !zichtbaar;
    });
  });
  // Meteen bewerken in het overzicht: Wijzig zet het vak op zijn plek open, Verwijder vraagt het eerst.
  const opnieuw = async () => {
    const y = window.scrollY;
    await toonAantekeningen();
    window.scrollTo(0, y);
  };
  app.querySelectorAll('.aant-boek').forEach((vak) => {
    const id = Number(vak.dataset.boek);
    const boek = met.find((b) => b.id === id);
    maakVeegbaar(vak.querySelector('.aant-kaarten'), async (kaart) => {
      const a = boek?.aantekeningen.find((x) => x.id === kaart.dataset.aantId);
      if (!a) return;
      await boekBijwerken(id, { aantekeningen: boek.aantekeningen.filter((x) => x.id !== a.id) });
      kaart.classList.add('weg');
      setTimeout(opnieuw, 250);
      melding('Aantekening verwijderd', {
        tekst: 'Ongedaan maken',
        actie: async () => {
          const nu = (await haalBoek(id))?.aantekeningen ?? [];
          await boekBijwerken(id, { aantekeningen: [...nu.filter((x) => x.id !== a.id), a] });
          if (location.hash === '#/aantekeningen') opnieuw();
        },
      });
    });
    vak.addEventListener('click', async (e) => {
      const knop = e.target.closest('[data-aant]');
      if (!knop || !boek) return;
      const a = boek.aantekeningen.find((x) => x.id === knop.dataset.aant);
      if (!a) return;
      if (knop.dataset.doe === 'deel') return deelAantekening(a, boek);
      if (knop.dataset.doe === 'weg') {
        if (!confirm('Deze aantekening verwijderen?')) return;
        await boekBijwerken(id, { aantekeningen: boek.aantekeningen.filter((x) => x.id !== a.id) });
        return opnieuw();
      }
      const uit = await openNotitie({ kop: boek.titel, sub: (boek.auteurs ?? []).join(', '), tekst: a.tekst, op: a.op, pagina: a.pagina ?? null, plaatshouder: 'Een mooie passage of wijze les…', verwijder: true });
      if (!uit) return;
      if (uit.verwijder) {
        await boekBijwerken(id, { aantekeningen: boek.aantekeningen.filter((x) => x.id !== a.id) });
        return opnieuw();
      }
      const nieuw = { ...a, tekst: uit.tekst, pagina: uit.pagina };
      await boekBijwerken(id, { aantekeningen: boek.aantekeningen.map((x) => (x.id === a.id ? nieuw : x)) });
      await opnieuw();
      if (uit.deel) return deelAantekening(nieuw, { ...boek, aantekeningen: boek.aantekeningen.map((x) => (x.id === a.id ? nieuw : x)) });
      melding('Aantekening bewaard');
    });
  });
}

// Je lezersprofiel als nette pagina: foto, naam, over mij en het profiel zelf, met eenvoudige opmaak.
function opmaakTekst(tekst) {
  const regels = veilig(tekst).split('\n').map(inlineOpmaak);
  let html = '';
  let lijst = false;
  let alinea = [];
  const sluitAlinea = () => {
    if (alinea.length) html += `<p>${alinea.join('<br>')}</p>`;
    alinea = [];
  };
  for (const r of regels) {
    const t = r.trim();
    const punt = t.match(/^[-•*]\s+(.*)/);
    if (!punt && lijst) {
      html += '</ul>';
      lijst = false;
    }
    if (!t) sluitAlinea();
    else if (/^#{1,4}\s/.test(t)) {
      sluitAlinea();
      html += `<h3>${t.replace(/^#+\s*/, '')}</h3>`;
    } else if (punt) {
      sluitAlinea();
      if (!lijst) html += '<ul>';
      lijst = true;
      html += `<li>${punt[1]}</li>`;
    } else alinea.push(t);
  }
  sluitAlinea();
  if (lijst) html += '</ul>';
  return html;
}
async function toonLezer(bewerken = false) {
  const nr = schermNr;
  ruimCoversOp();
  const [profiel, boeken, foto] = await Promise.all([haalProfiel(), alleBoeken(), profielFotoAdres()]);
  if (nr !== schermNr) return;
  const gelezen = boeken.filter((b) => b.status === 'Gelezen').length;
  const leeg = !profiel.lezersprofiel && !profiel.overMij;
  if (leeg && !profiel.naam) bewerken = true;
  app.innerHTML = `
    <header class="kop">
      <a class="terug" href="#/profiel"><span class="pijl" aria-hidden="true">‹</span> Profiel</a>
    </header>
    <section class="profiel lezer">
      <div class="profiel-kop lezer-kop">
        ${avatarHtml('profiel-groot', profiel, foto, '?')}
        <div>
          <p class="lezer-label">Lezersprofiel</p>
          <h1 id="lezer-naam">${veilig(profiel.naam || 'Mijn profiel')}</h1>
          <p class="zacht">${gelezen === 1 ? '1 boek' : `${gelezen} boeken`} gelezen</p>
        </div>
      </div>
      ${
        bewerken
          ? `<div class="lezer-bewerk">
               <label class="veld">Naam<input id="p-naam" value="${veilig(profiel.naam)}" placeholder="Je voornaam" autocomplete="given-name" /></label>
               <div class="veld"><span>Over mij</span>${opmaakVeldHtml('p-over', profiel.overMij, 'Bijvoorbeeld wat je doet, waar en wanneer je leest', 'over-veld')}</div>
               <div class="veld"><span>Mijn lezersprofiel</span>${opmaakVeldHtml('p-profiel', profiel.lezersprofiel, "Wat lees je graag, en waarom? Welke schrijvers of thema's raken je?", 'profiel-veld')}</div>
               <button class="link-knop" id="p-leesprofiel">✎ Maak mijn leesprofiel met Claude</button>
               <p class="opgeslagen" id="p-opgeslagen">&nbsp;</p>
               <button class="hoofdknop lezer-klaar" id="lezer-klaar">Klaar</button>
             </div>`
          : `${profiel.overMij ? `<h2 class="stat-kop">Over mij</h2><div class="lezer-tekst">${opmaakTekst(profiel.overMij)}</div>` : ''}
             <h2 class="stat-kop">Mijn lezersprofiel</h2>
             ${
               profiel.lezersprofiel
                 ? `<div class="lezer-tekst">${opmaakTekst(profiel.lezersprofiel)}</div>`
                 : '<p class="zacht">Nog geen lezersprofiel. Schrijf het zelf of laat Claude het maken op basis van wat je las.</p>'
             }
             <button class="tweede-knop lezer-wijzig" id="lezer-wijzig">${leeg ? 'Lezersprofiel maken' : 'Wijzigen'}</button>`
      }
    </section>`;
  if (!bewerken) {
    document.getElementById('lezer-wijzig').addEventListener('click', () => toonLezer(true));
    return;
  }

  // Vanzelf bewaren, kort nadat je stopt met typen.
  const naam = document.getElementById('p-naam');
  const over = document.getElementById('p-over');
  const tekst = document.getElementById('p-profiel');
  const opgeslagen = document.getElementById('p-opgeslagen');
  let timer;
  const bewaar = async () => {
    clearTimeout(timer);
    const nieuw = { naam: naam.value.trim(), overMij: opmaakUitHtml(over).trim(), lezersprofiel: opmaakUitHtml(tekst).trim() };
    if (Object.keys(nieuw).every((k) => nieuw[k] === (profiel[k] ?? ''))) return;
    Object.assign(profiel, nieuw);
    await bewaarProfiel(profiel);
    document.getElementById('lezer-naam').textContent = profiel.naam || 'Mijn profiel';
    opgeslagen.textContent = 'Opgeslagen';
  };
  for (const veld of [naam, over, tekst]) {
    veld.addEventListener('input', () => {
      opgeslagen.innerHTML = '&nbsp;';
      clearTimeout(timer);
      timer = setTimeout(bewaar, 800);
    });
    veld.addEventListener('blur', bewaar);
  }
  toonBoek.bewaarOpenstaand = bewaar;
  document.getElementById('lezer-klaar').addEventListener('click', async () => {
    await bewaar();
    toonLezer();
    window.scrollTo(0, 0);
  });

  // Leesprofiel: Claude schrijft het op basis van alles wat je las; het komt in het vak hierboven.
  document.getElementById('p-leesprofiel').addEventListener('click', async () => {
    await bewaar();
    toonClaudeHulp({
      kop: 'Je leesprofiel',
      uitleg: 'Claude schrijft een profiel op basis van alles wat je las: titels, schrijvers, categorieën, sterren en een paar zinnen uit je beste recensies. Plak het hier terug; het komt in Mijn lezersprofiel.',
      opdracht: profielOpdracht(boeken),
      plakKnop: 'Plak het profiel van Claude',
      opPlak: async (nieuw) => {
        const veld = document.getElementById('p-profiel');
        if (!veld) return;
        const huidig = opmaakUitHtml(veld).trim();
        if (huidig && huidig !== nieuw && !confirm('Je huidige lezersprofiel vervangen door de tekst van Claude?')) return;
        veld.innerHTML = opmaakHtml(nieuw);
        await bewaar();
        melding('Lezersprofiel bijgewerkt');
      },
    });
  });
}

// Terugblikken op het profiel (en op Actueel): de laatste drie maanden als kaarten met covers,
// daaronder de laatste drie jaren. Bewust geen lange lijst: oudere maanden zie je in het jaaroverzicht.
function terugblikHtml(boeken) {
  const maanden = maandenMetLezen(boeken).slice(0, 3);
  const jaren = jarenMetLezen(boeken).slice(0, 3);
  if (!jaren.length && !maanden.length) return '';
  const ditJaar = String(new Date().getFullYear());
  const aantal = (n) => (n === 1 ? '1 boek' : `${n} boeken`);
  const laatste = (b) => [...(b.leesdata ?? [])].sort().at(-1) ?? '';
  const maandKaart = (m) => {
    const lijst = gelezenIn(boeken, m).sort((a, b) => laatste(b).localeCompare(laatste(a)));
    const covers = lijst.slice(0, 3).map((b) => coverHtml(b, 'tb-cover')).join('');
    return `<a class="tb-kaart" href="#/analyse/${m}">
        <span class="tb-covers tb-n${Math.min(lijst.length, 3)}">${covers}</span>
        <strong>${veilig(maandNaam(m, false))}</strong>
        <span class="tb-onder">${m.slice(0, 4) === ditJaar ? '' : `${m.slice(0, 4)} · `}${aantal(lijst.length)}</span>
      </a>`;
  };
  const jaarKaart = (j) => {
    const n = boeken.filter((b) => b.status !== 'Gestopt' && (b.leesdata ?? []).some((d) => d.slice(0, 4) === j)).length;
    return `<a class="tb-jaar" href="#/jaar/${j}"><strong>${j}</strong><span>${aantal(n)}</span><span class="tb-pijl" aria-hidden="true">›</span></a>`;
  };
  return `<h2 class="stat-kop">Terugblikken</h2>
    ${maanden.length ? `<div class="tb-maanden">${maanden.map(maandKaart).join('')}</div>` : ''}
    ${jaren.length ? `<div class="tb-jaren">${jaren.map(jaarKaart).join('')}</div>` : ''}`;
}

// Op het profiel: 'Alles ›' bij een rij en de leeslijst bij het leesdoel openen die tab op Boeken.
function profielNaarTab(e) {
  const knop = e.target.closest('[data-naar-tab]');
  if (!knop || location.hash !== '#/profiel') return;
  app.removeEventListener('click', profielNaarTab);
  tab = knop.dataset.naarTab;
  try {
    localStorage.setItem('tab', tab);
  } catch {
    // Niet erg.
  }
  location.hash = '#/boeken';
}

async function toonProfiel() {
  const nr = schermNr;
  ruimCoversOp();
  const [profiel, boeken, foto] = await Promise.all([haalProfiel(), alleBoeken(), profielFotoAdres()]);
  if (nr !== schermNr) return;
  // De statistieken tellen vanaf de maand waarin het bijhouden begon.
  // Nog niet gekozen: deze maand, en die keuze wordt bewaard zodat hij niet elke maand verschuift.
  if (!geldigeStartmaand(profiel.statsVanaf)) {
    profiel.statsVanaf = huidigeMaand();
    await bewaarProfiel(profiel);
    if (nr !== schermNr) return;
  }
  const top = boeken
    .filter((b) => b.sterren === 5)
    .sort((a, b) => laatsteLeesdatum(b).localeCompare(laatsteLeesdatum(a)) || a.titel.localeCompare(b.titel, 'nl'));
  app.innerHTML = `
    <header class="kop">
      <a class="terug" href="${terugNaar.href}"><span class="pijl" aria-hidden="true">‹</span> ${terugNaar.naam}</a>
    </header>
    <section class="profiel">
      <div class="profiel-kop">
        <div class="avatar-vak">
          <a class="profiel-foto-kiezen" href="#/lezer" aria-label="Mijn lezersprofiel">
            <span id="avatar">${avatarHtml('profiel-groot', profiel, foto, '?')}</span>
          </a>
          <input type="file" accept="image/*" id="p-foto" hidden />
          ${foto
            ? `<button class="foto-bewerk" id="p-foto-bewerk" aria-label="Profielfoto wijzigen" aria-expanded="false"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M13.5 6.5l4 4" stroke="currentColor" stroke-width="2.2"/></svg></button>`
            : `<label class="foto-bewerk" for="p-foto" aria-label="Profielfoto toevoegen"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M13.5 6.5l4 4" stroke="currentColor" stroke-width="2.2"/></svg></label>`}
        </div>
        ${foto ? `<div class="foto-menu" id="foto-menu" hidden>
          <label class="foto-menu-knop" for="p-foto">Andere foto</label>
          <button class="foto-menu-knop" data-foto-weg>Weghalen</button>
        </div>` : ''}
        <div>
          <h1 id="profiel-naam-kop">${veilig(profiel.naam || 'Mijn profiel')}</h1>
          <p class="zacht">${(() => {
            const n = boeken.filter((b) => b.status === 'Gelezen').length;
            return `${n === 1 ? '1 boek' : `${n} boeken`} gelezen${top.length ? ` · ${top.length} met vijf sterren` : ''}`;
          })()}</p>
          <div class="foto-knoppen naam-nu">
            <label class="link-knop" for="p-foto">${foto ? 'Andere foto' : 'Foto toevoegen'}</label>
            ${foto ? '<button class="link-knop zacht" data-foto-weg>Weghalen</button>' : ''}
          </div>
        </div>
      </div>

      ${(() => {
        // De blokken van het profiel; de volgorde en wat aan staat kies je zelf (Profiel inrichten).
        const blok = {
          tegels: () => profielTegels(profiel, boeken),
          leesdoel: () => leesdoelHtml(boeken, profiel),
          statistieken: () => statistiekenHtml(berekenStatistieken(boeken, profiel.statsVanaf), profiel.statsVanaf),
          terugblik: () => terugblikHtml(boeken),
          top: () => `</section>${rijHtml('Mijn vijfsterrenboeken', top, 'Gelezen')}<section class="profiel profiel-vervolg">`,
        };
        return PROFIEL_INRICHTEN.indeling()
          .filter((x) => x.aan)
          .map((x) => blok[x.id]?.() ?? '')
          .join('');
      })()}
      ${PROFIEL_INRICHTEN.indeling().some((x) => x.id === 'statistieken' && x.aan) ? statVanafHtml(profiel.statsVanaf) : ''}
      <div class="inrichten-onder">
        <button class="link-knop stil-link" id="p-inrichten-knop" aria-expanded="${profielInrichtenOpen}">${profielInrichtenOpen ? 'Klaar met inrichten' : 'Profiel inrichten ›'}</button>
        ${
          profielInrichtenOpen
            ? `<div class="inrichten-vak" id="p-inrichten">
                 <p class="zacht klein">Zet blokken aan of uit. Houd ⠿ vast en sleep een blok naar zijn plek.</p>
                 ${inrichtenHtml(PROFIEL_INRICHTEN.indeling(), veilig)}
               </div>`
            : ''
        }
      </div>
    </section>
  `;
  // 'Alles ›' en de leeslijst bij het leesdoel: naar die tab op de pagina Boeken.
  app.removeEventListener('click', profielNaarTab);
  app.addEventListener('click', profielNaarTab);
  document.getElementById('p-inrichten-knop').addEventListener('click', () => {
    profielInrichtenOpen = !profielInrichtenOpen;
    const y = window.scrollY;
    toonProfiel().then(() => window.scrollTo(0, y));
  });
  const pInricht = document.getElementById('p-inrichten');
  if (pInricht) {
    koppelInrichten(pInricht, PROFIEL_INRICHTEN, (focus) => {
      const y = window.scrollY;
      toonProfiel().then(() => {
        window.scrollTo(0, y);
        if (focus) document.querySelector(`#p-inrichten ${focus}`)?.focus();
      });
    });
  }

  document.getElementById('p-foto').addEventListener('change', async (e) => {
    const bestand = e.target.files?.[0];
    if (!bestand) return;
    try {
      await bewaarProfielFoto(await vierkanteFoto(bestand));
    } catch {
      melding('Deze foto kan ik niet lezen. Kies een andere.');
      return;
    }
    melding('Profielfoto bewaard');
    toonProfiel();
  });
  document.querySelectorAll('[data-foto-weg]').forEach((knop) =>
    knop.addEventListener('click', async () => {
      await bewaarProfielFoto(null);
        toonProfiel();
    })
  );
  // Het potloodje bij de foto: toont of verbergt 'Andere foto' en 'Weghalen'.
  document.getElementById('p-foto-bewerk')?.addEventListener('click', (e) => {
    const menu = document.getElementById('foto-menu');
    menu.hidden = !menu.hidden;
    e.currentTarget.setAttribute('aria-expanded', String(!menu.hidden));
  });

  // Leesdoel instellen, wijzigen of weghalen.
  const tekenDoel = (wijzigen = false) => {
    document.getElementById('leesdoel').outerHTML = leesdoelHtml(boeken, profiel, wijzigen);
    koppelDoel();
  };
  const koppelDoel = () => {
    const jaar = String(new Date().getFullYear());
    document.getElementById('leesdoel-wijzig')?.addEventListener('click', () => tekenDoel(true));
    document.getElementById('leesdoel-aantal')?.addEventListener('input', (e) => {
      document.getElementById('leesdoel-cijfers').innerHTML = doelCijfersHtml(Number(e.target.value), boeken);
    });
    document.getElementById('leesdoel-bewaar')?.addEventListener('click', async () => {
      const aantal = Number(document.getElementById('leesdoel-aantal').value);
      if (!Number.isInteger(aantal) || aantal < 1 || aantal > 999) return melding('Vul een aantal boeken in');
      profiel.leesdoelen = { ...(profiel.leesdoelen ?? {}), [jaar]: aantal };
      await bewaarProfiel(profiel);
      tekenDoel();
    });
    document.getElementById('leesdoel-weg')?.addEventListener('click', async () => {
      if (profiel.leesdoelen) delete profiel.leesdoelen[jaar];
      await bewaarProfiel(profiel);
      tekenDoel();
    });
  };
  koppelDoel();

  // Andere startmaand: bewaren en de cijfers opnieuw tekenen.
  const koppelVanaf = () =>
    document.getElementById('stat-vanaf')?.addEventListener('change', async (e) => {
      const vanaf = geldigeStartmaand(e.target.value);
      if (!vanaf || vanaf > huidigeMaand()) return;
      profiel.statsVanaf = vanaf;
      await bewaarProfiel(profiel);
      document.getElementById('statistieken').outerHTML = statistiekenHtml(berekenStatistieken(boeken, vanaf), vanaf);
      koppelVanaf();
    });
  koppelVanaf();
}

// Schrijverspagina: foto en korte levensloop (Wikipedia), al zijn boeken in je kast en je gemiddelde sterren.
let schrijverTerug = { href: '#/', naam: 'Actueel' };
let boekVanSchrijver = false;
async function toonSchrijver(naam) {
  const nr = schermNr;
  ruimCoversOp();
  const boeken = (await alleBoeken())
    .filter((b) => (b.auteurs ?? []).some((a) => a.split('&').some((x) => kaal(x.trim()) === kaal(naam))))
    .sort((a, b) => laatsteLeesdatum(b).localeCompare(laatsteLeesdatum(a)) || (Number(b.jaar) || 0) - (Number(a.jaar) || 0));
  if (nr !== schermNr) return;
  const gelezen = boeken.filter((b) => b.status === 'Gelezen');
  const metSterren = boeken.filter((b) => b.sterren);
  const gem = metSterren.length ? metSterren.reduce((t, b) => t + b.sterren, 0) / metSterren.length : 0;
  const n = (x, een, meer) => `${x} ${x === 1 ? een : meer}`;
  // Boeken die je wilt lezen als kaarten in een eigen blok; de lijst houdt de rest.
  const wil = boeken.filter((b) => b.status === 'Wil ik lezen').sort((a, b) => (Number(a.reeksDeel) || 0) - (Number(b.reeksDeel) || 0) || (Number(a.jaar) || 0) - (Number(b.jaar) || 0));
  const kast = boeken.filter((b) => b.status !== 'Wil ik lezen');
  app.innerHTML = `
    <header class="kop">
      <a class="terug" href="${schrijverTerug.href}"><span class="pijl" aria-hidden="true">‹</span> ${schrijverTerug.naam}</a>
    </header>
    <section class="schrijver-pagina">
      <div class="sp-kop">
        <div class="sp-foto" id="sp-foto">${veilig(initialen(naam))}</div>
        <div>
          <p class="lezer-label">Schrijver</p>
          <h1>${veilig(naam)}</h1>
          <p class="sp-cijfers">${n(boeken.length, 'boek', 'boeken')} in je kast${gelezen.length ? ` · ${gelezen.length} gelezen` : ''}${gem ? ` · gemiddeld ${gem.toLocaleString('nl-NL', { maximumFractionDigits: 1 })} <span class="klein-ster">★</span>` : ''}</p>
        </div>
      </div>
      <div class="sp-tekst" id="sp-tekst"></div>
      ${kast.length ? '<h2 class="stat-kop">In je kast</h2>' : ''}
    </section>
    ${kast.length ? `<ul class="lijst">${kast.map(boekRegel).join('')}</ul>` : ''}
    ${
      wil.length
        ? `<section class="sp-meer sp-leeslijst">
             <h2 class="stat-kop">Op je leeslijst</h2>
             <div class="sp-meer-rij">${wil
               .map(
                 (b) => `<a class="sp-meer-boek sp-wil" href="#/boek/${b.id}">
                   <span class="sp-meer-label">Wil ik lezen</span>
                   ${coverHtml(b, 'sp-meer-cover')}
                   <strong>${veilig(titelDelen(b.titel).hoofd)}</strong>
                   ${b.jaar ? `<small>${veilig(b.jaar)}</small>` : ''}
                 </a>`
               )
               .join('')}</div>
           </section>`
        : ''
    }
    <section class="sp-meer" id="sp-meer" hidden>
      <h2 class="stat-kop">Nog niet in je kast</h2>
      <p class="zacht klein">Andere boeken van ${veilig(naam)}. Ze staan nog niet op je lijst; tik op een boek voor meer informatie, of zet het met <b>+ Wil ik lezen</b> op je leeslijst.</p>
      <div class="sp-meer-rij" id="sp-meer-rij"></div>
    </section>`;
  toonAndereBoeken(naam, boeken, nr);
  const gegevens = await schrijverGegevens(naam).catch(() => null);
  if (!gegevens || nr !== schermNr) return;
  const info = gegevens.info;
  const foto = gegevens.foto || info?.foto;
  // De initialen blijven eronder staan: laadt de foto niet, dan haalt de app hem weg.
  if (foto) document.getElementById('sp-foto').insertAdjacentHTML('beforeend', `<img src="${veilig(foto)}" alt="" data-bij-fout="weg" />`);
  if (!info) return;
  const tekst = await nederlandseTekst(naam, info, localStorage);
  if (nr !== schermNr) return;
  document.getElementById('sp-tekst').innerHTML = `
    <p>${vetgedrukt(tekst.tekst, veilig)}</p>
    ${tekst.vertaald ? '<p class="zacht vertaald">Automatisch vertaald</p>' : ''}
    ${info.url ? `<a class="link-knop" href="${veilig(info.url)}" target="_blank" rel="noopener">Meer over ${veilig(naam)} ↗</a>` : ''}`;
}

// Op de schrijverspagina: boeken van deze schrijver die nog niet in je kast staan.
async function toonAndereBoeken(naam, eigen, nr) {
  const lijst = await andereBoeken(naam, eigen).catch(() => []);
  const vak = document.getElementById('sp-meer');
  if (!lijst.length || nr !== schermNr || !vak) return;
  document.getElementById('sp-meer-rij').innerHTML = lijst
    .map(
      (b, i) => `<div class="sp-meer-boek" data-boek="${i}" role="button" tabindex="0">
        <span class="sp-meer-label">Niet in je kast</span>
        ${coverHtml(b, 'sp-meer-cover', lijstLinks)}
        <strong>${veilig(titelDelen(b.titel).hoofd)}</strong>
        ${b.jaar ? `<small>${veilig(b.jaar)}</small>` : ''}
        <button class="keuze sp-plus" data-i="${i}">+ Wil ik lezen</button>
      </div>`
    )
    .join('');
  vak.hidden = false;
  // Op je leeslijst zetten, vanaf de kaart of vanuit het venster met meer informatie.
  const opLeeslijst = async (i) => {
    const b = lijst[i];
    const knop = vak.querySelector(`.sp-plus[data-i="${i}"]`);
    if (knop) knop.disabled = true;
    const mijn = await alleBoeken();
    const al = vindDubbel(b, mijn);
    if (!al) {
      await boekToevoegen({ ...b, status: 'Wil ik lezen', categorie: raadCategorie(b, mijn), bron: 'schrijver', verrijkt: false });
      verrijkAlles();
    }
    if (knop) {
      knop.textContent = al ? 'Staat al in je lijst' : '✓ Op je leeslijst';
      knop.closest('.sp-meer-boek').classList.add('toegevoegd');
    }
    melding(al ? 'Dat boek staat al in je lijst' : `"${titelDelen(b.titel).hoofd}" op je leeslijst gezet`);
  };
  vak.addEventListener('click', (e) => {
    const knop = e.target.closest('.sp-plus');
    if (knop) {
      if (!knop.disabled) opLeeslijst(Number(knop.dataset.i));
      return;
    }
    const kaart = e.target.closest('[data-boek]');
    if (kaart) toonSuggestie(lijst[Number(kaart.dataset.boek)], naam, kaart.classList.contains('toegevoegd'), () => opLeeslijst(Number(kaart.dataset.boek)));
  });
  vak.addEventListener('keydown', (e) => {
    const kaart = e.target.closest?.('[data-boek]');
    if (kaart && e.target === kaart && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      kaart.click();
    }
  });
}

// Meer informatie over een boek dat nog niet in je kast staat: cover, gegevens en waar het over gaat.
function toonSuggestie(b, naam, alToegevoegd, opLeeslijst) {
  document.getElementById('suggestie-laag')?.remove();
  const { hoofd, onder } = titelDelen(b.titel);
  const cover = veiligeUrl(b.coverUrl);
  const gegevens = [b.jaar, b.uitgever, b.paginas ? `${b.paginas} blz.` : '', b.taal === 'en' ? 'Engelstalig' : ''].filter(Boolean).map(veilig).join(' · ');
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div class="laag" id="suggestie-laag">
       <div class="laag-blad tip-blad">
         <div class="laag-kop"><span class="status status-1">Niet in je kast</span><button class="link-knop" id="laag-sluit">Sluiten</button></div>
         <div class="tip-boven">
           ${cover ? `<img class="held-cover" src="${veilig(cover)}" alt="" data-letter="${veilig(hoofd.charAt(0))}" data-bij-fout="letter" />` : `<div class="held-cover geen-cover">${veilig(hoofd.charAt(0))}</div>`}
           <div>
             <h2>${veilig(hoofd)}</h2>
             ${onder ? `<p class="tip-onder">${veilig(onder)}</p>` : ''}
             <p class="zacht">${veilig(naam)}${gegevens ? `<br />${gegevens}` : ''}</p>
           </div>
         </div>
         <div class="synopsis" id="suggestie-tekst"><p class="zacht">Even kijken waar het over gaat…</p></div>
         <button class="hoofdknop" id="suggestie-wil"${alToegevoegd ? ' disabled' : ''}>${alToegevoegd ? '✓ Op je leeslijst' : '+ Wil ik lezen'}</button>
         <a class="link-knop tip-kobo" href="${bolZoekUrl(b)}" target="_blank" rel="noopener">Bekijk bij bol.com ↗</a>
         <a class="link-knop tip-kobo" href="${koboZoekUrl(b)}" target="_blank" rel="noopener">Zoek bij Kobo ↗</a>
       </div>
     </div>`
  );
  const laag = document.getElementById('suggestie-laag');
  const sluit = () => laag.remove();
  document.getElementById('laag-sluit').addEventListener('click', sluit);
  laag.addEventListener('click', (e) => {
    if (e.target === laag) sluit();
  });
  window.addEventListener('hashchange', sluit, { once: true });
  document.getElementById('suggestie-wil').addEventListener('click', async (e) => {
    e.target.disabled = true;
    await opLeeslijst();
    sluit();
  });
  vulSuggestieTekst(b);
}

async function vulSuggestieTekst(b) {
  let tekst = b.synopsis || '';
  if (!tekst) tekst = await zoekSynopsis(b).catch(() => '');
  if (tekst) b.synopsis = tekst;
  let vertaald = false;
  const taal = tekst ? vreemdeTaal(tekst) : '';
  if (taal) {
    if (b.synopsisNl) [tekst, vertaald] = [b.synopsisNl, true];
    else {
      try {
        // Hooguit zo'n 1000 tekens, tot een hele zin: de vertaaldienst heeft een daglimiet.
        const stuk = tekst.length > 1000 ? tekst.slice(0, tekst.lastIndexOf('. ', 1000) + 1 || 1000) : tekst;
        b.synopsisNl = await vertaalNaarNl(stuk, localStorage, fetch, taal);
        [tekst, vertaald] = [b.synopsisNl, true];
      } catch {
        // Dan maar de Engelse tekst.
      }
    }
  }
  const vak = document.getElementById('suggestie-tekst');
  if (!vak) return;
  vak.innerHTML = tekst
    ? `${synopsisHtml(tekst)}${vertaald ? '<p class="zacht vertaald">Automatisch vertaald</p>' : ''}`
    : '<p class="zacht">Er is (nog) geen beschrijving van dit boek gevonden.</p>';
}

// --- Alle schrijvers: een tweede kijk op je kast (bereikbaar via de keuze bovenaan Boeken) ---

// Initialen van een schrijver voor het bolletje zonder foto: 'John Mark Comer' → JC.
function initialen(naam) {
  const woorden = String(naam ?? '').trim().split(/\s+/).filter((w) => /\p{L}/u.test(w));
  if (!woorden.length) return '?';
  const eerste = woorden[0].match(/\p{L}/u)[0];
  const laatste = woorden.length > 1 ? woorden.at(-1).match(/\p{L}/u)[0] : '';
  return (eerste + laatste).toUpperCase();
}

// Aantekeningen: Boeken of Bijbel, op één plek.
function aantKeuze(actief) {
  return `<nav class="weergave aant-weergave" aria-label="Kies welke aantekeningen">
    <a href="#/aantekeningen"${actief === 'boeken' ? ' class="actief" aria-current="page"' : ''}>Uit boeken</a>
    <a href="#/bijbel/aantekeningen"${actief === 'bijbel' ? ' class="actief" aria-current="page"' : ''}>Bijbel</a>
  </nav>`;
}

// Bovenaan Mijn boeken: Boeken, Schrijvers of Aantekeningen, als brede schakelaar met een icoontje,
// zodat hij duidelijk anders is dan de filterknopjes eronder.
const WEERGAVE_ICOON = {
  boeken: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H9v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M9 4h4v16H9z"/><path d="m14.5 5.2 3.4-.9 3 13.9-3.4.9z"/>',
  schrijvers: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>',
  aantekeningen: '<path d="M6 3.5h9l4 4v13H6z"/><path d="M15 3.5v4h4"/><path d="M9 12h7M9 15.5h5"/>',
};
function weergaveKeuze(actief) {
  const knop = (id, href, naam) =>
    `<a href="${href}"${actief === id ? ' class="actief" aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${WEERGAVE_ICOON[id]}</svg><span>${naam}</span></a>`;
  return `<nav class="weergave" aria-label="Kies wat je ziet">
    ${knop('boeken', '#/boeken', 'Boeken')}${knop('schrijvers', '#/schrijvers', 'Schrijvers')}${knop('aantekeningen', '#/aantekeningen', 'Aantekeningen')}
  </nav>`;
}

// De knop Boeken in de balk opent de weergave waar je het laatst was: Boeken, Schrijvers of Aantekeningen.
// Aantekeningen hoort bij Boeken als je er niet via het profiel kwam.
let aantVanBoeken = false;
function onthoudBoekenWeergave() {
  const keuze = { '#/boeken': 'boeken', '#/zoek': 'boeken', '#/schrijvers': 'schrijvers', '#/aantekeningen': aantVanBoeken ? 'aantekeningen' : '' }[location.hash];
  let laatst = 'boeken';
  try {
    if (keuze) localStorage.setItem('boekenWeergave', keuze);
    laatst = localStorage.getItem('boekenWeergave') || 'boeken';
  } catch {
    // Geen opslag: dan gewoon de boekenlijst.
  }
  document.querySelector('.balk [data-plek="boeken"]')?.setAttribute('href', { schrijvers: '#/schrijvers', aantekeningen: '#/aantekeningen' }[laatst] ?? '#/boeken');
}

let schrijverZoek = '';
// Tabjes zoals bij Boeken: alleen schrijvers van boeken met die status (keuze onthouden).
let schrijverTab = (() => {
  try {
    const t = localStorage.getItem('schrijverTab');
    return TABS.includes(t) ? t : 'Alles';
  } catch {
    return 'Alles';
  }
})();
let schrijverSortering = (() => {
  try {
    return localStorage.getItem('schrijverSortering') || 'boeken';
  } catch {
    return 'boeken';
  }
})();
if (!SCHRIJVER_SORTERINGEN[schrijverSortering]) schrijverSortering = 'boeken';

function schrijverRegel(s, foto = '') {
  const delen = [`${s.boeken} ${s.boeken === 1 ? 'boek' : 'boeken'}`];
  if (s.gelezen && s.gelezen !== s.boeken) delen.push(`${s.gelezen} gelezen`);
  if (s.sterren) delen.push(`${s.sterren.toLocaleString('nl-NL', { maximumFractionDigits: 1 })} <span class="klein-ster">★</span>`);
  return `<li><a class="schrijver-regel" href="${schrijverHref(s.naam)}">
    <span class="sr-foto" data-sleutel="${veilig(s.sleutel)}">${veilig(initialen(s.naam))}${foto ? `<img src="${veilig(foto)}" alt="" loading="lazy" decoding="async" data-bij-fout="weg" />` : ''}</span>
    <span class="sr-tekst"><strong>${veilig(s.naam)}</strong><small>${delen.join(' · ')}</small></span>
    <span class="sr-pijl" aria-hidden="true">›</span>
  </a></li>`;
}

async function toonSchrijvers() {
  const nr = schermNr;
  const boeken = await alleBoeken();
  if (nr !== schermNr) return;
  let alle = schrijversUit(schrijverTab === 'Alles' ? boeken : boeken.filter((b) => b.status === schrijverTab));
  // Bekende foto's eerst uit de opslag, zodat ze er meteen staan (niet eerst de letters).
  let fotos = await bewaardeFotos(schrijversUit(boeken).map((x) => x.naam)).catch(() => new Map());
  if (nr !== schermNr) return;
  const heeftBoeken = boeken.length > 0;
  app.innerHTML = `
    <header class="kop boeken-kop"><h1><span class="naam-nu">Schrijvers</span><span class="naam-proef">${tweeKleur('Mijn', ' schrijvers')}</span></h1>${weergaveKeuze('schrijvers')}</header>
    ${
      heeftBoeken
        ? `<nav class="tabs" id="schrijver-tabs">${TABS.map((t) => `<button class="tab${t === schrijverTab ? ' actief' : ''}" data-tab="${t}">${statusNaam(t)}</button>`).join('')}</nav>
           <div class="lijst-bediening">
             <input id="schrijver-zoek" type="search" placeholder="Zoek een schrijver" value="${veilig(schrijverZoek)}" autocomplete="off" enterkeyhint="search" />
             <div class="lijst-regel">
               <label class="sorteer">Sorteer
                 <select id="schrijver-sorteer">
                   ${Object.entries(SCHRIJVER_SORTERINGEN).map(([k, v]) => `<option value="${k}"${k === schrijverSortering ? ' selected' : ''}>${v}</option>`).join('')}
                 </select>
               </label>
               <span class="aantal" id="schrijver-aantal"></span>
             </div>
           </div>
           <ul class="lijst schrijver-lijst" id="schrijver-lijst"></ul>`
        : '<p class="leeg">Nog geen schrijvers. Voeg eerst een boek toe.</p>'
    }`;
  if (!heeftBoeken) return;
  document.getElementById('schrijver-tabs').addEventListener('click', (e) => {
    const knop = e.target.closest('[data-tab]');
    if (!knop || knop.dataset.tab === schrijverTab) return;
    schrijverTab = knop.dataset.tab;
    try {
      localStorage.setItem('schrijverTab', schrijverTab);
    } catch {
      // Niet erg; dan geldt de keuze alleen nu.
    }
    document.querySelectorAll('#schrijver-tabs .tab').forEach((t) => t.classList.toggle('actief', t === knop));
    alle = schrijversUit(schrijverTab === 'Alles' ? boeken : boeken.filter((b) => b.status === schrijverTab));
    teken();
  });

  const zetFotos = () => {
    for (const vak of document.querySelectorAll('#schrijver-lijst .sr-foto[data-sleutel]')) {
      const s = alle.find((x) => x.sleutel === vak.dataset.sleutel);
      const foto = s && fotos.get(s.naam);
      if (!foto || vak.querySelector('img')) continue;
      // De letter blijft eronder staan: laadt de foto niet, dan haalt de app hem weg.
      vak.insertAdjacentHTML('beforeend', `<img src="${veilig(foto)}" alt="" loading="lazy" data-bij-fout="weg" />`);
    }
  };
  const teken = () => {
    const zoek = kaal(schrijverZoek).trim();
    const zichtbaar = sorteerSchrijvers(zoek ? alle.filter((s) => kaal(s.naam).includes(zoek)) : alle, schrijverSortering);
    document.getElementById('schrijver-lijst').innerHTML = zichtbaar.length
      ? zichtbaar.map((x) => schrijverRegel(x, fotos.get(x.naam))).join('')
      : `<li class="leeg">${zoek ? `Geen schrijver gevonden voor "${veilig(schrijverZoek)}".` : `Geen schrijvers bij ${veilig(statusNaam(schrijverTab))}.`}</li>`;
    zetAlfabet(document.getElementById('schrijver-lijst'), zichtbaar, schrijverSortering === 'naam' ? (x) => x.achternaam : null);
    document.getElementById('schrijver-aantal').textContent = zichtbaar.length === 1 ? '1 schrijver' : `${zichtbaar.length} schrijvers`;
    zetFotos();
  };
  teken();

  const zoekVeld = document.getElementById('schrijver-zoek');
  zoekVeld.addEventListener('input', (e) => {
    schrijverZoek = e.target.value;
    teken();
  });
  zoekVeld.addEventListener('keydown', (e) => e.key === 'Enter' && e.target.blur());
  document.getElementById('schrijver-sorteer').addEventListener('change', (e) => {
    schrijverSortering = e.target.value;
    try {
      localStorage.setItem('schrijverSortering', schrijverSortering);
    } catch {
      // Niet erg; dan geldt de keuze alleen nu.
    }
    teken();
  });

  // Foto's op de achtergrond, in groepjes; wat binnen is, verschijnt meteen.
  schrijverFotos(sorteerSchrijvers(schrijversUit(boeken), 'boeken').map((s) => s.naam), (tussen) => {
    if (nr !== schermNr) return;
    fotos = tussen;
    zetFotos();
  })
    .then((klaar) => {
      if (nr !== schermNr) return;
      fotos = klaar;
      zetFotos();
    })
    .catch(() => {});
}

// --- Boekennieuws ---

const NIEUWS_ZICHTBAAR = 2;

function nieuwsDatum(iso) {
  const d = new Date(`${iso}T12:00:00`);
  return isNaN(d) ? '' : d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });
}

function nieuwsKop(b, boeken) {
  return `${overMijnSchrijver(b, boeken) ? '<b>Schrijver die je leest</b> · ' : ''}${veilig(b.bron)}${b.datum ? ` · ${veilig(nieuwsDatum(b.datum))}` : ''}`;
}

// Welke berichten al gelezen zijn, zoals in een nieuwsapp: ongelezen vet, gelezen niet meer.
// Alleen de id's, op de telefoon; gaat mee in de backup.
const NIEUWS_GELEZEN_MAX = 500;

function gelezenNieuws() {
  try {
    const lijst = JSON.parse(localStorage.getItem('nieuwsGelezen') || '[]');
    return new Set(Array.isArray(lijst) ? lijst.filter((id) => typeof id === 'string') : []);
  } catch {
    return new Set();
  }
}

function markeerGelezen(id) {
  const gelezen = gelezenNieuws();
  if (gelezen.has(id)) return;
  gelezen.add(id);
  try {
    localStorage.setItem('nieuwsGelezen', JSON.stringify([...gelezen].slice(-NIEUWS_GELEZEN_MAX)));
  } catch {
    // Geen opslag (privévenster): dan blijft het bericht vet, verder niets aan de hand.
  }
}

// Tikken opent het bericht in de app; daar staat de knop naar de website.
function nieuwsHtml(b, boeken, gelezen = gelezenNieuws()) {
  return `
    <li${gelezen.has(b.id) ? ' class="gelezen"' : ''}>
      <a class="nieuws-bericht" href="#/nieuws/${encodeURIComponent(b.id)}">
        <span class="nieuws-beeld" data-nieuws="${veilig(b.id)}" hidden></span>
        <span class="nieuws-kop">${nieuwsKop(b, boeken)}</span>
        <strong>${veilig(b.titel)}</strong>
        <span class="nieuws-tekst">${veilig(b.tekst)}</span>
      </a>
    </li>`;
}

// Op het startscherm: de drie belangrijkste uit het recente nieuws, en een link naar alles.
async function toonNieuws(boeken) {
  const vak = document.getElementById('nieuws-rij');
  if (!vak) return;
  const alle = await haalNieuws();
  const berichten = ordenNieuws(alle.slice(0, 10), boeken).slice(0, NIEUWS_ZICHTBAAR);
  if (!berichten.length || !document.body.contains(vak)) return;
  const gelezen = gelezenNieuws();
  vak.hidden = false;
  vak.innerHTML = `
    <div class="rij-kop"><h2>Boekennieuws</h2><a class="link-knop" href="#/nieuws">Alle nieuws ›</a></div>
    <ul class="nieuws-lijst">${berichten.map((b) => nieuwsHtml(b, boeken, gelezen)).join('')}</ul>`;
  vulNieuwsBeelden(vak, berichten);
}

// --- Beeld bij het nieuws (nieuw ontwerp) ---
// Gaat een bericht over één boek (veld 'boek' in nieuws.json), dan de cover; anders een foto van
// de schrijver van Wikipedia (vrij te gebruiken, met bronvermelding). Nooit foto's van nieuwssites.
// Onthouden per bericht; lukte het niet, dan na drie dagen opnieuw proberen.
const NIEUWS_BEELD_OPNIEUW = 3 * 86400000;

function nieuwsBeeldCache() {
  try {
    const c = JSON.parse(localStorage.getItem('nieuwsBeelden') || '{}');
    return c && typeof c === 'object' ? c : {};
  } catch {
    return {};
  }
}

async function nieuwsBeeld(b) {
  const cache = nieuwsBeeldCache();
  const bewaard = cache[b.id];
  if (bewaard?.src && veiligeUrl(bewaard.src)) return bewaard;
  if (bewaard?.mislukt && Date.now() - bewaard.mislukt < NIEUWS_BEELD_OPNIEUW) return null;
  let beeld = null;
  const boek = b.boek && typeof b.boek.titel === 'string' ? b.boek : null;
  if (boek) {
    const isbn = String(boek.isbn ?? '').replace(/[^0-9X]/gi, '');
    const { coverUrl } = await zoekCover({ titel: boek.titel, auteurs: boek.auteur ? [String(boek.auteur)] : [], isbn }, { opTitel: true }).catch(() => ({}));
    if (veiligeUrl(coverUrl)) beeld = { src: coverUrl, soort: 'cover' };
  }
  for (const naam of beeld ? [] : (b.schrijvers ?? []).slice(0, 2)) {
    const info = (await schrijverGegevens(naam).catch(() => null))?.info;
    if (info?.foto) {
      beeld = { src: info.foto, soort: 'foto', url: info.url || '' };
      break;
    }
  }
  const nu = nieuwsBeeldCache();
  nu[b.id] = beeld ?? { mislukt: Date.now() };
  // Alleen de berichten van de laatste tijd onthouden.
  const ids = Object.keys(nu);
  for (const id of ids.slice(0, Math.max(0, ids.length - 60))) delete nu[id];
  try {
    localStorage.setItem('nieuwsBeelden', JSON.stringify(nu));
  } catch {
    // Niet erg: dan zoeken we het de volgende keer opnieuw.
  }
  return beeld;
}

function nieuwsBeeldHtml(beeld, groot = false) {
  const src = veilig(veiligeUrl(beeld.src));
  return `<img class="nb-${beeld.soort}${groot ? ' nb-groot' : ''}" src="${src}" alt="" loading="lazy" referrerpolicy="no-referrer" data-bij-fout="weg" />`;
}

// Een foto van een andere schrijver uit het bericht dan 'vermijd' (niet bewaard).
async function anderNieuwsBeeld(b, vermijd) {
  for (const naam of (b.schrijvers ?? []).slice(0, 4)) {
    const info = (await schrijverGegevens(naam).catch(() => null))?.info;
    if (info?.foto && info.foto !== vermijd && veiligeUrl(info.foto)) return { src: info.foto, soort: 'foto', url: info.url || '' };
  }
  return null;
}

// Vult de beeldvakjes in een lijst, één voor één (rustig voor Wikipedia en Google).
async function vulNieuwsBeelden(vak, berichten) {
  if (!proefAan()) return;
  let vorige = null;
  for (const b of berichten) {
    const plek = vak.querySelector(`.nieuws-beeld[data-nieuws="${CSS.escape(b.id)}"]`);
    if (!plek) continue;
    let beeld = await nieuwsBeeld(b);
    // Twee berichten onder elkaar met dezelfde foto staat rommelig: dan een andere schrijver
    // uit het bericht, en anders geen beeld.
    if (beeld && beeld.src === vorige) beeld = await anderNieuwsBeeld(b, vorige);
    vorige = beeld?.src ?? null;
    if (!beeld || !plek.isConnected) continue;
    plek.innerHTML = nieuwsBeeldHtml(beeld);
    plek.hidden = false;
    plek.closest('.nieuws-bericht')?.classList.add('met-beeld');
  }
}

// De nieuwspagina: alle berichten die de app ooit kreeg, per maand.
async function toonNieuwsPagina() {
  const nr = schermNr;
  ruimCoversOp();
  const [berichten, boeken] = await Promise.all([haalNieuws(), alleBoeken()]);
  if (nr !== schermNr) return;
  const gelezen = gelezenNieuws();
  const perMaand = new Map();
  for (const b of berichten) {
    const tekst = b.datum ? maandTekst(b.datum.slice(0, 7)) : 'Eerder';
    const maand = tekst.charAt(0).toUpperCase() + tekst.slice(1);
    if (!perMaand.has(maand)) perMaand.set(maand, []);
    perMaand.get(maand).push(b);
  }
  app.innerHTML = `
    <header class="kop">
      <a class="terug" href="${terugNaar.href}"><span class="pijl" aria-hidden="true">‹</span> ${terugNaar.naam}</a>
      <h1>${tweeKleur('Boeken', 'nieuws')}</h1>
    </header>
    ${
      berichten.length
        ? [...perMaand]
            .map(
              ([maand, lijst]) => `
          <h2 class="stat-kop">${veilig(maand)}</h2>
          <ul class="nieuws-lijst">${lijst.map((b) => nieuwsHtml(b, boeken, gelezen)).join('')}</ul>`
            )
            .join('')
        : '<p class="leeg">Nog geen nieuws. Elke ochtend komen er nieuwe berichten.</p>'
    }`;
  vulNieuwsBeelden(app, berichten.slice(0, 30));
}

// Eén bericht, in het Nederlands in de app, met een knop naar het hele bericht op de website.
async function toonNieuwsBericht(id) {
  const nr = schermNr;
  ruimCoversOp();
  const [berichten, boeken] = await Promise.all([nieuwsArchief(), alleBoeken()]);
  if (nr !== schermNr) return;
  const b = berichten.find((x) => x.id === id);
  if (!b) {
    location.hash = '#/nieuws';
    return;
  }
  markeerGelezen(b.id);
  const alineas = b.artikel.length ? b.artikel : [b.tekst];
  app.innerHTML = `
    <header class="kop">
      <a class="terug" href="#/nieuws"><span class="pijl" aria-hidden="true">‹</span> Alle nieuws</a>
    </header>
    <article class="nieuws-artikel">
      <figure class="nieuws-figuur" id="nieuws-figuur" hidden></figure>
      <span class="nieuws-kop">${nieuwsKop(b, boeken)}<span class="naam-proef"> · ${Math.max(1, Math.round(alineas.join(' ').split(/\s+/).length / 200))} min lezen</span></span>
      <h1>${veilig(b.titel)}</h1>
      ${alineas.map((a) => `<p>${veilig(a)}</p>`).join('')}
      <a class="hoofdknop" href="${veilig(b.url)}" target="_blank" rel="noopener">Lees het hele bericht${b.bron ? ` bij ${veilig(b.bron)}` : ''} ↗</a>
      <p class="zacht klein">Dit is een samenvatting in eigen woorden. Het volledige bericht staat op de website van ${veilig(b.bron || 'de bron')}.</p>
    </article>`;
  if (proefAan()) {
    nieuwsBeeld(b).then((beeld) => {
      const fig = document.getElementById('nieuws-figuur');
      if (!beeld || !fig || nr !== schermNr) return;
      const bron = beeld.soort === 'foto' ? (veiligeUrl(beeld.url) ? `<a href="${veilig(veiligeUrl(beeld.url))}" target="_blank" rel="noopener">Foto: Wikipedia</a>` : 'Foto: Wikipedia') : '';
      fig.innerHTML = `<div class="nb-vlak">${nieuwsBeeldHtml(beeld, true)}</div>${bron ? `<figcaption>${bron}</figcaption>` : ''}`;
      // Cover of schrijversfoto: klein naast de eerste alinea, de tekst loopt eromheen.
      fig.classList.add('naast');
      fig.parentElement.querySelector('h1 + p')?.before(fig);
      fig.hidden = false;
    });
  }
}

// --- Boekentips ---

// Covers van tips onthouden, zodat ze niet elke keer opnieuw gezocht worden.
function tipCoverCache() {
  try {
    return JSON.parse(localStorage.getItem('tipCovers') || '{}');
  } catch {
    return {};
  }
}

// Een mislukte zoekpoging (bijvoorbeeld bij de Google-daglimiet) na drie dagen opnieuw proberen.
const TIP_COVER_OPNIEUW = 3 * 86400000;

async function tipCover(tip) {
  if (veiligeUrl(tip.coverUrl)) return veiligeUrl(tip.coverUrl);
  const cache = tipCoverCache();
  const bewaard = cache[tip.id];
  if (typeof bewaard === 'string' && veiligeUrl(bewaard)) return veiligeUrl(bewaard);
  if (bewaard?.mislukt && Date.now() - bewaard.mislukt < TIP_COVER_OPNIEUW) return '';
  const { coverUrl } = await zoekCover(tip, { opTitel: true });
  cache[tip.id] = coverUrl || { mislukt: Date.now() };
  try {
    localStorage.setItem('tipCovers', JSON.stringify(cache));
  } catch {
    // Niet erg; dan zoeken we hem de volgende keer opnieuw.
  }
  return coverUrl || '';
}

// Eerst de tips die het toestel al heeft (meteen, zodat het scherm niet verspringt),
// daarna op de achtergrond kijken of er een nieuwe ronde is.
async function toonTipsRij(boeken, verversen = true) {
  const vak = document.getElementById('tips-rij');
  if (!vak) return;
  const tips = await tipsUitArchief(boeken);
  if (verversen) {
    verversTips().then((veranderd) => {
      if (veranderd && document.body.contains(vak)) toonTipsRij(boeken, false);
    });
  }
  if (!tips.length || !document.body.contains(vak)) return;
  vak.hidden = false;
  vak.innerHTML = `
    <div class="rij-kop"><h2>Tips voor jou</h2><span class="zacht">${tips.length} ${tips.length === 1 ? 'tip' : 'tips'}</span></div>
    <div class="helden meer tip-helden">
      ${tips
        .map(
          (t) => `
        <button class="held tip-held" data-tip="${veilig(t.id)}" style="--c:${CATEGORIE_KLEUR[t.categorie] ?? '#2a6b52'}">
          <div class="held-achtergrond" data-tip-achter="${veilig(t.id)}"></div>
          <div class="held-cover geen-cover" data-cover-voor="${veilig(t.id)}">${veilig(t.titel.charAt(0))}</div>
          <div class="held-tekst">
            <span class="status">${t.soort === 'parel' ? 'Parel' : 'Nieuw'}${t.categorie ? ` · ${veilig(t.categorie.split(" & ")[0])}` : ''}</span>
            <strong>${veilig(titelDelen(t.titel).hoofd)}</strong>
            <span>${veilig(t.auteurs?.length > 2 ? `${t.auteurs[0]} e.a.` : auteurTekst(t))}</span>
            ${t.reden ? `<span class="tip-held-reden">${veilig(t.reden)}</span>` : ''}
          </div>
        </button>`
        )
        .join('')}
    </div>`;
  vak.onclick = (e) => {
    const knop = e.target.closest('[data-tip]');
    if (knop) toonTip(tips.find((t) => t.id === knop.dataset.tip), boeken);
  };
  // Covers één voor één erbij zetten, zonder het scherm op te houden; met de cover komt ook de sfeer.
  vulTipCovers(vak, tips, 'held-cover');

}

async function vulTipCovers(vak, tips, klasse = 'rij-cover') {
  for (const t of tips) {
    const url = await tipCover(t);
    const plek = vak.querySelector(`[data-cover-voor="${CSS.escape(t.id)}"]`);
    if (url && plek) {
      plek.outerHTML = `<img class="${klasse}" src="${veilig(url)}" alt="" data-letter="${veilig(t.titel.charAt(0))}" data-bij-fout="letter" />`;
      t.coverUrl = url;
      const achter = vak.querySelector(`[data-tip-achter="${CSS.escape(t.id)}"]`);
      if (achter) achter.style.backgroundImage = `url(${JSON.stringify(url)})`;
    }
  }
}

function toonTip(tip, boeken, opnieuw = herteken) {
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div class="laag" id="tip-laag">
       <div class="laag-blad tip-blad">
         <div class="laag-kop"><span class="status status-1">${tip.soort === 'parel' ? 'Parel die je misschien gemist hebt' : 'Nieuw verschenen'}</span><button class="link-knop" id="laag-sluit">Sluiten</button></div>
         <div class="tip-boven">
           ${veiligeUrl(tip.coverUrl) ? `<img class="held-cover" src="${veilig(veiligeUrl(tip.coverUrl))}" alt="" />` : `<div class="held-cover geen-cover">${veilig(tip.titel.charAt(0))}</div>`}
           <div>
             <h2>${veilig(tip.titel)}</h2>
             <p class="zacht">${veilig(auteurTekst(tip))}${tip.jaar ? ` · ${veilig(tip.jaar)}` : ''}</p>
           </div>
         </div>
         <p class="tip-reden">${veilig(tip.reden)}</p>
         ${tip.synopsis ? `<div class="synopsis">${synopsisHtml(tip.synopsis)}</div>` : ''}
         <button class="hoofdknop" data-reactie="wil">Wil ik lezen</button>
         <div class="tip-knoppen">
           <button class="tweede-knop" data-reactie="gelezen">Al gelezen</button>
           <button class="tweede-knop" data-reactie="nee">Niet voor mij</button>
         </div>
         <a class="link-knop tip-kobo" href="${koboZoekUrl(tip)}" target="_blank" rel="noopener">Zoek bij Kobo ↗</a>
       </div>
     </div>`
  );
  const laag = document.getElementById('tip-laag');
  const sluit = () => laag.remove();
  document.getElementById('laag-sluit').addEventListener('click', sluit);
  laag.addEventListener('click', async (e) => {
    if (e.target === laag) return sluit();
    const knop = e.target.closest('[data-reactie]');
    if (!knop) return;
    laag.querySelectorAll('[data-reactie]').forEach((k) => (k.disabled = true));
    const reactie = knop.dataset.reactie;
    let id;
    try {
      if (reactie === 'nee') {
        await zetTipReactie(tip, reactie);
        sluit();
        melding('Deze tip zie je niet meer');
        opnieuw();
        return;
      }
      knop.textContent = 'Bezig…';
      // Eerst het boek, dan pas de reactie: mislukt het toevoegen, dan blijft de tip staan.
      id = await voegTipToe(tip, reactie, boeken);
      await zetTipReactie(tip, reactie);
    } catch {
      sluit();
      melding('Dat lukte niet. Probeer het nog eens.');
      return;
    }
    sluit();
    if (reactie === 'gelezen') {
      // Meteen naar het boek, om sterren te geven.
      location.hash = `#/boek/${id}`;
      melding('Toegevoegd als gelezen. Geef je oordeel!');
    } else {
      melding('Op je lijst gezet: Wil ik lezen');
      opnieuw();
    }
  });
}

// Een tip als boek in de lijst zetten, met een voorstel voor de categorie.
async function voegTipToe(tip, reactie, boeken) {
  // Staat het boek er intussen al (bijvoorbeeld na een eerdere poging), dan dat boek gebruiken.
  const al = vindDubbel(tip, await alleBoeken());
  if (al) return al.id;
  const cover = await zoekCover(tip);
  const id = await boekToevoegen({
    titel: tip.titel,
    auteurs: tip.auteurs ?? [],
    isbn: tip.isbn ?? '',
    uitgever: tip.uitgever ?? '',
    jaar: tip.jaar ?? null,
    synopsis: tip.synopsis || undefined,
    ...cover,
    status: reactie === 'gelezen' ? 'Gelezen' : 'Wil ik lezen',
    // De tip zegt zelf in welke categorie hij hoort; anders een voorstel.
    categorie: CATEGORIEEN.includes(tip.categorie) ? tip.categorie : raadCategorie(tip, boeken),
    bron: 'tip',
    verrijkt: false,
  });
  verrijkAlles();
  return id;
}

// Op de Toevoegen-pagina: de tips onder elkaar, met de reden erbij en een knop
// om ze meteen op je lijst te zetten. Tikken op een tip opent hem helemaal.
async function toonToevoegTips(verversen = true) {
  const vak = document.getElementById('toevoeg-tips');
  if (!vak) return;
  const boeken = await alleBoeken();
  const tips = await tipsUitArchief(boeken);
  if (verversen) {
    verversTips().then((veranderd) => {
      if (veranderd && document.body.contains(vak)) toonToevoegTips(false);
    });
  }
  if (!document.body.contains(vak)) return;
  vak.hidden = false;
  if (!tips.length) {
    vak.innerHTML = `
      <h2 class="stat-kop">Tips voor jou</h2>
      <p class="zacht">Je hebt op alle tips gereageerd. Elke zaterdagochtend komen er nieuwe.</p>`;
    return;
  }
  vak.innerHTML = `
    <h2 class="stat-kop">Tips voor jou</h2>
    <ul class="lijst">
      ${tips
        .map(
          (t) => `
        <li class="tip-regel">
          <button class="boek" data-tip="${veilig(t.id)}">
            <div class="cover-klein geen-cover" data-cover-voor="${veilig(t.id)}">${veilig(t.titel.charAt(0))}</div>
            <div class="boek-tekst">
              <strong>${veilig(t.titel)}</strong>
              <span>${veilig(auteurTekst(t))}</span>
              <span class="zacht tip-kort">${veilig(t.reden)}</span>
            </div>
          </button>
          <button class="tip-plus" data-plus="${veilig(t.id)}" aria-label="Zet ${veilig(t.titel)} op Wil ik lezen">+</button>
        </li>`
        )
        .join('')}
    </ul>`;
  const vind = (id) => tips.find((t) => t.id === id);
  vak.onclick = async (e) => {
    const plus = e.target.closest('[data-plus]');
    if (plus) {
      plus.disabled = true;
      const tip = vind(plus.dataset.plus);
      try {
        await voegTipToe(tip, 'wil', boeken);
        await zetTipReactie(tip, 'wil');
      } catch {
        plus.disabled = false;
        melding('Dat lukte niet. Probeer het nog eens.');
        return;
      }
      plus.closest('li').classList.add('weg');
      melding(`"${tip.titel}" op je lijst gezet: Wil ik lezen`);
      setTimeout(() => toonToevoegTips(false), 250);
      return;
    }
    const knop = e.target.closest('[data-tip]');
    if (knop) toonTip(vind(knop.dataset.tip), boeken, () => toonToevoegTips(false));
  };
  await vulTipCovers(vak, tips, 'cover-klein');
}

// --- Hulp bij de recensie (via de Claude-app) ---

function toonRecensieHulp(boek, plakTerug) {
  const gekozen = new Set();
  let lengte = 'kort';
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div class="laag" id="hulp-laag">
       <div class="laag-blad">
         <div class="laag-kop"><h2>Hulp bij je recensie</h2><button class="link-knop" id="laag-sluit">Sluiten</button></div>
         <p class="zacht">Kies wat het boek voor je was en zeg er eventueel iets bij. Claude maakt er een recensie van; die plak je hier terug.</p>
         <p class="label">Het boek was</p>
         <div class="keuzes" id="steekwoorden">${STEEKWOORDEN.map((w) => `<button class="keuze" data-w="${veilig(w)}">${veilig(w)}</button>`).join('')}</div>
         <label class="veld">Een paar woorden van jezelf<input id="hulp-eigen" placeholder="Bijvoorbeeld: in één weekend uitgelezen" /></label>
         <p class="label">Lengte</p>
         <div class="keuzes" id="hulp-lengte">
           <button class="keuze actief" data-l="kort">Kort</button>
           <button class="keuze" data-l="lang">Uitgebreider</button>
         </div>
         <button class="hoofdknop" id="hulp-open">Open Claude</button>
         <p class="zacht klein" id="hulp-uitleg">De opdracht wordt ook gekopieerd. Staat hij niet vanzelf in Claude, plak hem daar dan zelf.</p>
         <button class="tweede-knop" id="hulp-plak">Plak de recensie van Claude</button>
         <p class="zacht klein">Kopieer in Claude de recensie, kom terug naar deze app en tik hierboven. Je kunt de tekst daarna gewoon nog aanpassen.</p>
       </div>
     </div>`
  );
  const laag = document.getElementById('hulp-laag');
  const sluit = () => laag.remove();
  document.getElementById('laag-sluit').addEventListener('click', sluit);
  laag.addEventListener('click', (e) => {
    if (e.target === laag) sluit();
  });
  document.getElementById('steekwoorden').addEventListener('click', (e) => {
    const knop = e.target.closest('.keuze');
    if (!knop) return;
    const w = knop.dataset.w;
    if (gekozen.has(w)) gekozen.delete(w);
    else gekozen.add(w);
    knop.classList.toggle('actief', gekozen.has(w));
  });
  document.getElementById('hulp-lengte').addEventListener('click', (e) => {
    const knop = e.target.closest('.keuze');
    if (!knop) return;
    lengte = knop.dataset.l;
    document.querySelectorAll('#hulp-lengte .keuze').forEach((k) => k.classList.toggle('actief', k === knop));
  });
  let laatsteOpdracht = '';
  document.getElementById('hulp-open').addEventListener('click', () => {
    const opdracht = recensieOpdracht({
      boek,
      woorden: STEEKWOORDEN.filter((w) => gekozen.has(w)),
      eigen: document.getElementById('hulp-eigen').value,
      lengte,
    });
    // Eerst openen (iOS wil dat direct na de tik), daarna kopiëren als reserve.
    window.open(claudeAdres(opdracht), '_blank', 'noopener');
    laatsteOpdracht = opdracht.trim();
    navigator.clipboard?.writeText(opdracht).catch(() => {});
  });
  document.getElementById('hulp-plak').addEventListener('click', async () => {
    let tekst = '';
    try {
      tekst = (await navigator.clipboard.readText()).trim();
    } catch {
      // Geen toestemming of niet mogelijk: dan zelf plakken.
    }
    // Staat de opdracht zelf nog op het klembord, dan is er nog geen recensie gekopieerd.
    if (tekst && tekst === laatsteOpdracht) {
      melding('Op het klembord staat nog de opdracht. Kopieer eerst de recensie in Claude.');
      return;
    }
    // Een recensie die er al staat, niet zonder te vragen vervangen.
    const vak = document.getElementById('recensie');
    const huidig = vak ? zonderOpmaak(opmaakUitHtml(vak)).trim() : '';
    if (tekst && huidig && huidig !== tekst && !confirm('Je huidige recensie vervangen door de tekst van het klembord?')) return;
    sluit();
    if (!tekst) {
      document.getElementById('recensie')?.focus();
      melding('Plak de tekst zelf in het vak Recensie');
      return;
    }
    await plakTerug(tekst);
    melding('Recensie geplakt en bewaard');
  });
}

// --- Cover kiezen ---

async function toonCoverKeuze(boek, bewaar, klaar) {
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div class="laag" id="cover-laag">
       <div class="laag-blad">
         <div class="laag-kop"><h2>Kies een cover</h2><button class="link-knop" id="laag-sluit">Sluiten</button></div>
         <div id="keuzes"><p class="bezig">Covers zoeken bij Google Books en Open Library…</p></div>
         <a class="tweede-knop" target="_blank" rel="noopener" href="${googleAfbeeldingenUrl(boek)}">Zelf zoeken op internet ↗</a>
         <button class="tweede-knop" id="cover-plak">Plak gekopieerde cover</button>
         <p class="zacht klein">Gevonden op internet? Houd het plaatje vast, kies <b>Kopieer</b>, kom terug en tik op <b>Plak gekopieerde cover</b>.</p>
       </div>
     </div>`
  );
  const laag = document.getElementById('cover-laag');
  const sluit = () => laag.remove();
  document.getElementById('laag-sluit').addEventListener('click', sluit);
  laag.addEventListener('click', (e) => e.target === laag && sluit());
  document.getElementById('cover-plak').addEventListener('click', async () => {
    const cover = await plakCover();
    if (!cover) return;
    await bewaar(cover);
    klaar();
    sluit();
    melding('Cover bewaard');
  });

  const urls = (await zoekCoverKeuzes(boek)).map(veiligeUrl).filter(Boolean);
  // Intussen gesloten (of een nieuwe keuze geopend)? Dan niets meer doen.
  if (!laag.isConnected) return;
  const vak = laag.querySelector('#keuzes');
  if (!urls.length) {
    vak.innerHTML = '<p class="leeg">Geen covers gevonden voor dit boek. Probeer zelf te zoeken, of maak een eigen foto.</p>';
    return;
  }
  vak.innerHTML = `<div class="keuze-raster">${urls
    .map((u, i) => `<button class="keuze-cover" data-i="${i}"><img src="${veilig(veiligeUrl(u))}" alt="" loading="lazy" data-bij-fout="weg" /></button>`)
    .join('')}</div>`;
  vak.addEventListener('click', async (e) => {
    const knop = e.target.closest('.keuze-cover');
    if (!knop) return;
    knop.classList.add('gekozen');
    const gekozen = await bewaarbareCover(urls[Number(knop.dataset.i)]);
    await bewaar(gekozen);
    if (!gekozen.cover) coverZelfGekozen(boek.id, gekozen.coverUrl);
    klaar();
    sluit();
    melding('Cover bewaard');
  });
}

// Leest een gekopieerde cover uit het klembord, met een duidelijke melding als dat niet lukt.
async function plakCover() {
  try {
    const cover = await coverUitKlembord();
    if (cover.cover) return cover;
    const soorten = [...new Set(cover.gevonden)].join(', ') || 'niets';
    melding(`Geen plaatje in het klembord (wel: ${soorten}). Gebruik Foto: bewaar de cover eerst in Foto's.`);
  } catch {
    melding('Plakken lukt niet. Houd het plaatje vast en kies Kopieer, of gebruik Eigen foto.');
  }
  return null;
}

// Wat komt er mee als je naar een andere telefoon gaat? Covers die alleen een internetadres
// hebben, gaan als adres mee; die kunnen hier alsnog als plaatje worden vastgelegd.
async function toonVerhuis() {
  const vak = document.getElementById('verhuis');
  if (!vak) return;
  const st = await coverStand();
  if (!st.totaal || !document.body.contains(vak)) return;
  const n = (x, een, meer) => `${x} ${x === 1 ? een : meer}`;
  vak.innerHTML = `
    <p class="label">Wat er in je backup zit</p>
    <p class="zacht">${n(st.totaal, 'boek', 'boeken')} met al je sterren, leesdata, recensies en categorieën. Covers: ${st.plaatje} als plaatje${
      st.internet ? `, ${st.internet} alleen als internetadres` : ''
    }${st.geen ? `, ${st.geen} zonder cover` : ''}. Ook je profiel, profielfoto, reacties op tips en je keuzes in de lijst.</p>
    ${
      st.internet
        ? `<p class="zacht">De app legt covers vanzelf als plaatje vast, zodat ze echt in je backup zitten. Lukt dat bij een boek niet, dan kun je die cover zelf vastleggen via Covers zelf nalopen.</p>`
        : st.plaatje
          ? '<p class="zacht">Alle covers zitten als plaatje in je backup.</p>'
          : ''
    }`;
}

// --- Covers nalopen: alle boeken zonder cover op een rij ---

async function toonCoversNalopen() {
  const nr = schermNr;
  ruimCoversOp();
  const opNaam = (a, b) => achternaam(a).localeCompare(achternaam(b), 'nl') || a.titel.localeCompare(b.titel, 'nl');
  const alle = await alleBoeken();
  const zonder = alle.filter((b) => !(b.cover instanceof Blob) && !b.coverUrl).sort(opNaam);
  const internet = alle.filter((b) => !(b.cover instanceof Blob) && b.coverUrl).sort(opNaam);
  if (nr !== schermNr) return;
  const regel = (b, metCover) => `
    <li class="nalopen-regel" data-id="${b.id}">
      <div class="cover-vak">${metCover ? `<img class="cover-klein vasthouden" src="${veilig(veiligeUrl(b.coverUrl))}" alt="Cover van ${veilig(b.titel)}" data-letter="${veilig(b.titel.charAt(0))}" data-bij-fout="letter" />` : coverHtml(b, 'cover-klein')}</div>
      <div class="boek-tekst"><strong>${veilig(b.titel)}</strong><span>${veilig(auteurTekst(b))}</span></div>
      <div class="nalopen-knoppen">
        ${metCover ? '' : `<a class="link-knop" href="${googleAfbeeldingenUrl(b)}" target="_blank" rel="noopener">Zoek ↗</a>`}
        <button class="keuze" data-plak="${b.id}">Plak</button>
        <label class="keuze">Foto<input type="file" accept="image/*" data-foto="${b.id}" hidden /></label>
      </div>
    </li>`;
  app.innerHTML = `
    <header class="kop">
      <a class="terug" href="#/instellingen"><span class="pijl" aria-hidden="true">‹</span> Instellingen</a>
      <h1>${tweeKleur('Covers', ' nalopen')}</h1>
    </header>
    <p class="zacht" id="nalopen-aantal"></p>
    ${
      zonder.length
        ? `<h2 class="stat-kop">Zonder cover</h2>
           <p class="zacht">Tik op <b>Zoek</b> en houd in Google het juiste plaatje vast. Kies <b>Kopieer</b> en tik hier op <b>Plak</b>, of kies <b>Voeg toe aan Foto's</b> en tik hier op <b>Foto</b>.</p>
           <ul class="lijst nalopen">${zonder.map((b) => regel(b, false)).join('')}</ul>`
        : ''
    }
    ${
      internet.length
        ? `<h2 class="stat-kop">Alleen via internet</h2>
           <p class="zacht">Deze covers staan nog niet als plaatje op je telefoon. Houd de cover hieronder vast en kies <b>Voeg toe aan Foto's</b>. Tik dan op <b>Foto</b> en kies hem. Dan zit hij in je backup.</p>
           <ul class="lijst nalopen">${internet.map((b) => regel(b, true)).join('')}</ul>`
        : ''
    }`;
  const zetAantal = () => {
    const over = document.querySelectorAll('.nalopen-regel:not(.klaar)').length;
    document.getElementById('nalopen-aantal').textContent = over
      ? `Nog ${over === 1 ? '1 boek' : `${over} boeken`} om na te lopen.`
      : 'Alle covers staan als plaatje op je telefoon.';
  };
  zetAantal();
  const bewaarCover = async (li, id, cover) => {
    await boekBijwerken(id, cover);
    li.querySelector('.cover-vak').innerHTML = coverHtml(await haalBoek(id), 'cover-klein', lijstLinks);
    li.querySelector('.nalopen-knoppen').innerHTML = '<span class="keuze actief">✓</span>';
    li.classList.add('klaar');
    zetAantal();
    melding('Cover bewaard');
  };
  app.querySelectorAll('.nalopen').forEach((lijst) => {
    lijst.addEventListener('click', async (e) => {
      const knop = e.target.closest('[data-plak]');
      if (!knop) return;
      const cover = await plakCover();
      if (cover) await bewaarCover(knop.closest('li'), Number(knop.dataset.plak), cover);
    });
    lijst.addEventListener('change', async (e) => {
      const invoer = e.target.closest('[data-foto]');
      const bestand = invoer?.files?.[0];
      if (!bestand) return;
      let cover;
      try {
        cover = await verkleinFoto(bestand);
      } catch {
        melding('Deze foto kan de app niet lezen. Probeer een andere.');
        return;
      }
      await bewaarCover(invoer.closest('li'), Number(invoer.dataset.foto), { cover, coverUrl: '' });
    });
  });
}

// --- Boek ---

async function toonBoek(id) {
  const nr = schermNr;
  ruimCoversOp();
  const [boek, profiel] = await Promise.all([haalBoek(id), haalProfiel()]);
  if (nr !== schermNr) return;
  if (!boek) {
    location.hash = '#/';
    return;
  }

  const bewaar = async (wijzigingen) => {
    Object.assign(boek, wijzigingen);
    await boekBijwerken(id, wijzigingen);
  };

  app.innerHTML = `
    <div class="boek-kop">
      <header class="kop">
        <a class="terug" href="${terugNaar.href}"><span class="pijl" aria-hidden="true">‹</span> ${terugNaar.naam}</a>
        <button class="deel-knop rond-knop" id="deel" aria-label="Deel dit boek">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l4 4-1.4 1.4L13 6.8V15h-2V6.8L9.4 8.4 8 7zM5 11h3v2H7v6h10v-6h-1v-2h3v10H5z" /></svg>
        </button>
      </header>
      <div class="cover-houder">
        <div id="cover-vak">${coverHtml(boek, 'cover-groot')}</div>
        <button class="cover-bewerk" id="cover-bewerk" aria-label="Cover wijzigen" aria-expanded="false"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M13.5 6.5l4 4" stroke="currentColor" stroke-width="2.2"/></svg></button>
      </div>
      <div class="foto-menu cover-menu" id="cover-menu" hidden>
        <button class="foto-menu-knop" id="cover-kiezen">Andere cover</button>
        <label class="foto-menu-knop">Eigen foto<input type="file" accept="image/*" id="cover-foto" hidden /></label>
      </div>
      <h2>${veilig(titelDelen(boek.titel).hoofd)}</h2>
      ${titelDelen(boek.titel).onder ? `<p class="boek-kop-onder">${veilig(titelDelen(boek.titel).onder)}</p>` : ''}
      <p class="boek-kop-auteur">${eersteAuteur(boek) ? `<a href="${schrijverHref(eersteAuteur(boek))}">${veilig(auteurTekst(boek))}</a>` : veilig(auteurTekst(boek))}</p>
      ${boek.leesdata?.length > 1 ? `<p class="herlees-label">${boek.leesdata.length}× gelezen</p>` : ''}
    </div>
    <section class="bevestig">
      <div class="snel-oordeel">
        <div class="sterren" id="sterren" role="radiogroup" aria-label="Sterren"></div>
        <div class="keuzes" id="statussen">
          ${STATUSSEN.map((s) => `<button class="keuze" data-s="${s}">${statusNaam(s)}</button>`).join('')}
        </div>
      </div>
      <p class="details">${[boek.uitgever, boek.jaar, boek.paginas && `${boek.paginas} blz.`, boek.isbn && `ISBN ${boek.isbn}`]
        .filter(Boolean)
        .map(veilig)
        .join(' · ')}</p>
      ${boek.opmerking ? `<p class="details">${veilig(boek.opmerking)}</p>` : ''}
      <div class="reeks" id="reeks"></div>
      <p class="details verfilming" id="verfilming" hidden></p>
      ${
        boek.synopsis
          ? `<p class="label">Over het boek</p>
             <div class="synopsis kort" id="synopsis">${synopsisHtml(boek.synopsis)}</div>
             <button class="link-knop meer" id="synopsis-meer">Lees meer</button>
             ${boek.synopsisVertaald ? '<p class="zacht vertaald">Automatisch vertaald</p>' : ''}`
          : ''
      }

      <div class="schrijver" id="schrijver" hidden></div>

      <p class="label">Recensie</p>
      ${opmaakVeldHtml('recensie', boek.recensie, 'Wat vond je ervan?', 'recensie-veld')}
      <div class="recensie-regel">
        <button class="link-knop" id="recensie-hulp">✎ Hulp van Claude</button>
        <p class="opgeslagen" id="opgeslagen">&nbsp;</p>
      </div>

      ${externeRecensiesHtml(boek)}

      <p class="label">Aantekeningen</p>
      <div class="aantekeningen" id="aantekeningen"></div>
      <div id="aant-vak"></div>
      <button class="aant-nieuw" id="aant-nieuw"><span aria-hidden="true">❝</span> Aantekening toevoegen</button>

      <p class="label">Gelezen als</p>
      <div class="keuzes" id="leesvorm">
        ${Object.entries(LEESVORMEN).map(([k, naam]) => `<button class="keuze" data-vorm="${k}">${naam}</button>`).join('')}
      </div>

      <p class="label">Begonnen op</p>
      <p class="details" id="leesduur" hidden></p>
      <ul class="leesdata" id="startdata"></ul>
      <div class="datum-toevoegen">
        <input type="date" id="nieuwe-start" value="${vandaag()}" max="${vandaag()}" />
        <button class="keuze" id="start-knop">Toevoegen</button>
      </div>

      <p class="label">Gelezen op</p>
      <p class="details eerste-keer" id="eerste-keer" hidden></p>
      <ul class="leesdata" id="leesdata"></ul>
      <div class="datum-toevoegen">
        <input type="date" id="nieuwe-datum" value="${vandaag()}" max="${vandaag()}" />
        <button class="keuze" id="datum-knop">Toevoegen</button>
      </div>

      <p class="label">Categorie</p>
      <div class="keuzes" id="categorieen">${categorieKnoppen()}</div>

      <div id="kobo-blok">
      <p class="label">Kobo en boek</p>
      <div class="keuzes" id="bezit">
        ${Object.values(BEZIT).map((x) => `<button class="keuze${boek[x.veld] ? ' actief' : ''}" data-veld="${x.veld}">${x.naam}</button>`).join('')}
      </div>
      <a class="kobo-zoek" href="${koboZoekUrl(boek)}" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4a6 6 0 1 0 3.7 10.7l4.8 4.8 1.4-1.4-4.8-4.8A6 6 0 0 0 10 4zm0 2a4 4 0 1 1 0 8 4 4 0 0 1 0-8z" /></svg>
        Zoek dit boek bij Kobo ↗
      </a>
      </div>
      ${
        profiel.bieb
          ? `<a class="kobo-zoek bieb-zoek" href="${biebZoekUrl(boek)}" target="_blank" rel="noopener">
               <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h4v16H4zm6 0h4v16h-4zm5.5 1.2l3.9-1 3.6 15.5-3.9.9z" /></svg>
               Leen bij de bibliotheek ↗
             </a>`
          : ''
      }

      <div class="erbij" id="erbij"></div>

      <button class="verwijder" id="verwijder">Boek verwijderen</button>
    </section>
  `;

  const kleurBoekKop = () => kleurVlakNaarCover(document.querySelector('.boek-kop'), document.querySelector('#cover-vak img'));
  kleurBoekKop();

  // Reeks: één regel, de delen uit je lijst als kleine knopjes, en zelf aan te passen.
  const reeksVak = document.getElementById('reeks');
  const tekenReeks = async () => {
    const [boeken, reeksen] = await Promise.all([alleBoeken(), reeksLijst()]);
    if (!reeksVak.isConnected) return;
    if (!boek.reeks) {
      reeksVak.innerHTML = '<button class="link-knop" id="reeks-wijzig">+ Reeks toevoegen</button>';
      return;
    }
    const delen = delenInLijst(boek, boeken);
    const teken = { Gelezen: '✓', Bezig: '◐', Gestopt: '×' };
    reeksVak.innerHTML = `
      <p class="reeks-regel"><span>${veilig(reeksTekst(boek))}</span> <button class="link-knop" id="reeks-wijzig">Wijzig</button></p>
      ${(() => {
        // Eén korte regel: het volgende deel dat je nog niet hebt, of anders wat er is aangekondigd.
        const volgend = volgendDeel(boek, reeksOpNaam(boek.reeks, reeksen), boeken);
        if (volgend) return '';
        return boek.reeksVolgende ? `<p class="details">Aangekondigd: ${veilig(boek.reeksVolgende)}</p>` : '';
      })()}
      ${
        delen.length > 1
          ? `<div class="reeks-delen" aria-label="Delen in je lijst">${delen
              .map(
                (b) =>
                  `<a class="reeks-deel${b.id === boek.id ? ' dit' : ''}" href="#/boek/${b.id}" title="${veilig(`${b.titel} (${statusNaam(b.status)})`)}">${
                    b.reeksDeel ?? veilig(b.titel.slice(0, 12))
                  }${teken[b.status] ? ` ${teken[b.status]}` : ''}</a>`
              )
              .join('')}</div>`
          : ''
      }`;
  };
  reeksVak.addEventListener('click', async (e) => {
    if (e.target.closest('#reeks-wijzig')) {
      const namen = bekendeReeksen(await alleBoeken());
      reeksVak.innerHTML = `
        <div class="reeks-invul">
          <input id="reeks-naam" list="reeks-namen" placeholder="Naam van de reeks" value="${veilig(boek.reeks)}" autocomplete="off" />
          <datalist id="reeks-namen">${namen.map((n) => `<option value="${veilig(n)}"></option>`).join('')}</datalist>
          <input id="reeks-nr" type="number" inputmode="numeric" min="1" max="999" placeholder="Deel" value="${boek.reeksDeel ?? ''}" />
        </div>
        <div class="reeks-knoppen">
          <button class="keuze" id="reeks-bewaar">Bewaar</button>
          <button class="link-knop" id="reeks-annuleer">Annuleren</button>
        </div>`;
      document.getElementById('reeks-naam').focus();
    } else if (e.target.closest('#reeks-annuleer')) {
      tekenReeks();
    } else if (e.target.closest('#reeks-bewaar')) {
      const reeks = document.getElementById('reeks-naam').value.trim();
      const reeksDeel = reeks ? leesDeel(document.getElementById('reeks-nr').value) : null;
      // Een andere reeks: dan horen het aantal delen en het volgende deel er niet meer bij.
      const anders = reeks !== boek.reeks;
      await bewaar({ reeks, reeksDeel, reeksZelf: true, ...(anders || !reeks ? { reeksTotaal: null, reeksVolgende: '' } : {}) });
      tekenReeks();
    }
  });
  tekenReeks();

  // Wat erbij hoort: meer van deze schrijver in je kast, en het volgende deel van de reeks.
  const erbij = document.getElementById('erbij');
  const tekenErbij = async () => {
    const [boeken, reeksen] = await Promise.all([alleBoeken(), reeksLijst()]);
    if (!erbij.isConnected) return;
    const naam = eersteAuteur(boek);
    const meer = naam
      ? boeken.filter((b) => b.id !== boek.id && kaal(eersteAuteur(b)) === kaal(naam)).sort((a, b) => (Number(b.jaar) || 0) - (Number(a.jaar) || 0))
      : [];
    const volgend = boek.reeks ? volgendDeel(boek, reeksOpNaam(boek.reeks, reeksen), boeken) : null;
    if (!meer.length && !volgend) {
      erbij.innerHTML = '';
      return;
    }
    erbij.innerHTML = `
      ${
        volgend
          ? `<p class="label">Volgende deel</p>
             <div class="erbij-volgend">
               <span><small>Deel ${volgend.deel}</small><strong>${veilig(volgend.titels[0])}</strong></span>
               <button class="keuze" id="volgend-toevoegen">+ Wil ik lezen</button>
             </div>`
          : ''
      }
      ${
        meer.length
          ? `<p class="label">Meer van ${veilig(naam)} in je kast</p>
             <div class="erbij-covers">${meer
               .slice(0, 8)
               .map((b) => `<a class="erbij-boek" href="#/boek/${b.id}">${coverHtml(b, 'erbij-cover')}<span>${veilig(titelDelen(b.titel).hoofd)}</span></a>`)
               .join('')}</div>
             <a class="link-knop erbij-alles" href="${schrijverHref(naam)}">Alles over ${veilig(naam)} ›</a>`
          : ''
      }`;
    document.getElementById('volgend-toevoegen')?.addEventListener('click', async (e) => {
      e.currentTarget.disabled = true;
      const nieuw = { titel: volgend.titels[0], auteurs: boek.auteurs ?? [] };
      const al = vindDubbel(nieuw, await alleBoeken());
      if (!al) {
        await boekToevoegen({
          ...nieuw,
          ...(await zoekCover(nieuw).catch(() => ({}))),
          reeks: boek.reeks,
          reeksDeel: volgend.deel,
          status: 'Wil ik lezen',
          categorie: boek.categorie,
          bron: 'reeks',
          verrijkt: false,
        });
        verrijkAlles();
      }
      melding(al ? 'Dat deel staat al in je lijst' : 'Op je leeslijst gezet');
      tekenErbij();
      tekenReeks();
    });
  };
  tekenErbij();

  // Over de schrijver en verfilmingen: op de achtergrond, zonder het scherm op te houden.
  (async () => {
    const naam = eersteAuteur(boek);
    const gegevens = await schrijverGegevens(naam).catch(() => null);
    if (!gegevens || !reeksVak.isConnected) return;
    const reeks = reeksOpNaam(boek.reeks, await reeksLijst());
    const extra = reeks?.delen.find((d) => d.deel === boek.reeksDeel)?.titels ?? [];
    const films = filmsVoorBoek(boek, gegevens.films ?? [], extra).slice(0, 3);
    const film = document.getElementById('verfilming');
    if (films.length) {
      film.textContent = `Verfilmd: ${films.map((f) => `${f.titel} (${f.serie ? 'serie' : 'film'}${f.jaar ? `, ${f.jaar}` : ''})`).join(' · ')}`;
      film.hidden = false;
    }
    const info = gegevens.info;
    if (!info) return;
    const tekst = await nederlandseTekst(naam, info, localStorage);
    const foto = gegevens.foto || info.foto;
    const vak = document.getElementById('schrijver');
    if (!vak) return;
    info.naam = String(info.naam ?? naam).replace(/_/g, ' ');
    vak.innerHTML = `
      <p class="label">Over de schrijver</p>
      <div class="schrijver-kaart">
        <span class="schrijver-foto">${veilig(initialen(info.naam))}${foto ? `<img src="${veilig(foto)}" alt="" loading="lazy" data-bij-fout="weg" />` : ''}</span>
        <div>
          <strong>${veilig(info.naam)}</strong>
          <p class="schrijver-tekst">${vetgedrukt(tekst.tekst, veilig)}</p>
          <a class="link-knop" href="${schrijverHref(naam)}">Alles van deze schrijver ›</a>
        </div>
      </div>`;
    vak.hidden = false;
  })();

  document.getElementById('deel').addEventListener('click', () => {
    // De recensie zoals hij nu in het vak staat, ook als hij nog niet bewaard is.
    toonDeelkaart(boek, opmaakUitHtml(document.getElementById('recensie')));
  });

  const synopsisVak = document.getElementById('synopsis');
  const meer = document.getElementById('synopsis-meer');
  if (synopsisVak) {
    // Alleen 'Lees meer' tonen als de tekst echt langer is dan het stukje dat je ziet.
    if (synopsisVak.scrollHeight <= synopsisVak.clientHeight + 4) meer.remove();
    else
      meer.addEventListener('click', () => {
        synopsisVak.classList.remove('kort');
        meer.remove();
      });
  }

  const toonNieuweCover = () => {
    document.getElementById('cover-vak').innerHTML = coverHtml(boek, 'cover-groot');
    kleurBoekKop();
  };
  // Het potloodje op de cover opent de keuze Andere cover / Eigen foto, net als bij de profielfoto.
  const coverMenu = document.getElementById('cover-menu');
  const coverBewerk = document.getElementById('cover-bewerk');
  const zetCoverMenu = (open) => {
    coverMenu.hidden = !open;
    coverBewerk.setAttribute('aria-expanded', String(open));
  };
  coverBewerk.addEventListener('click', () => zetCoverMenu(coverMenu.hidden));
  coverMenu.addEventListener('click', (e) => { if (e.target.closest('button, label')) setTimeout(() => zetCoverMenu(false), 0); });
  document.getElementById('cover-kiezen').addEventListener('click', () => toonCoverKeuze(boek, bewaar, toonNieuweCover));
  document.getElementById('cover-foto').addEventListener('change', async (e) => {
    const bestand = e.target.files?.[0];
    if (!bestand) return;
    let cover;
    try {
      cover = await verkleinFoto(bestand);
    } catch {
      melding('Deze foto kan de app niet lezen. Probeer een andere.');
      return;
    }
    await bewaar({ cover, coverUrl: '' });
    toonNieuweCover();
    melding('Cover bewaard');
  });

  const tekenSterren = () => {
    document.getElementById('sterren').innerHTML = [1, 2, 3, 4, 5]
      .map(
        (n) =>
          `<button class="ster${boek.sterren >= n ? ' aan' : ''}" data-n="${n}" role="radio" aria-checked="${boek.sterren === n}" aria-label="${n} ${n === 1 ? 'ster' : 'sterren'}">★</button>`
      )
      .join('');
  };
  tekenSterren();
  document.getElementById('sterren').addEventListener('click', async (e) => {
    const knop = e.target.closest('.ster');
    if (!knop) return;
    const n = Number(knop.dataset.n);
    // Nog een keer op dezelfde ster tikken haalt het oordeel weg.
    await bewaar({ sterren: boek.sterren === n ? null : n });
    tekenSterren();
  });

  const tekenStatus = () => {
    document.querySelectorAll('#statussen .keuze').forEach((k) => k.classList.toggle('actief', k.dataset.s === boek.status));
    // Kobo en boek is alleen handig zolang je het boek nog moet lezen.
    document.getElementById('kobo-blok').hidden = boek.status === 'Gelezen';
    // Nieuw ontwerp: een gouden legger op de cover zolang je het boek leest.
    document.getElementById('cover-vak').classList.toggle('leest', boek.status === 'Bezig');
  };
  tekenStatus();
  document.getElementById('statussen').addEventListener('click', async (e) => {
    const knop = e.target.closest('.keuze');
    if (!knop) return;
    const wijziging = { status: knop.dataset.s };
    // Aan het lezen: vandaag is je startdatum, tenzij je al bezig was.
    if (wijziging.status === 'Bezig') {
      const start = startBijBezig(boek);
      if (start) wijziging.startdata = start;
    }
    await bewaar(wijziging);
    tekenStatus();
    tekenStartdata();
  });

  const tekenCategorie = () =>
    document.querySelectorAll('#categorieen .keuze').forEach((k) => k.classList.toggle('actief', k.dataset.c === boek.categorie));
  tekenCategorie();
  document.getElementById('categorieen').addEventListener('click', async (e) => {
    const knop = e.target.closest('.keuze');
    if (!knop) return;
    // Nog een keer op dezelfde tikken haalt de categorie weg.
    await bewaar({ categorie: boek.categorie === knop.dataset.c ? '' : knop.dataset.c });
    tekenCategorie();
  });

  // Wacht op Kobo Plus, Gedownload in Kobo, Papieren boek gekocht: elk aan of uit.
  // Gedownload betekent dat het wachten voorbij is, dus dat label gaat dan uit.
  document.getElementById('bezit').addEventListener('click', async (e) => {
    const knop = e.target.closest('[data-veld]');
    if (!knop) return;
    const veld = knop.dataset.veld;
    const wijziging = { [veld]: !boek[veld] };
    if (veld === 'koboGedownload' && wijziging.koboGedownload) wijziging.koboWacht = false;
    if (veld === 'koboWacht' && wijziging.koboWacht) wijziging.koboGedownload = false;
    // Nog niet gekozen hoe je het leest? Dan alvast een voorstel uit het label.
    if (!boek.leesvorm && wijziging[veld]) wijziging.leesvorm = leesvormUitLabels({ ...boek, ...wijziging });
    await bewaar(wijziging);
    document.querySelectorAll('#bezit .keuze').forEach((k) => k.classList.toggle('actief', Boolean(boek[k.dataset.veld])));
    tekenVorm();
  });

  const tekenVorm = () =>
    document.querySelectorAll('#leesvorm .keuze').forEach((k) => k.classList.toggle('actief', k.dataset.vorm === boek.leesvorm));
  tekenVorm();
  document.getElementById('leesvorm').addEventListener('click', async (e) => {
    const knop = e.target.closest('[data-vorm]');
    if (!knop) return;
    // Nog een keer tikken haalt de keuze weg.
    await bewaar({ leesvorm: boek.leesvorm === knop.dataset.vorm ? '' : knop.dataset.vorm });
    tekenVorm();
  });

  const tekenLeesdata = () => {
    // Vaker gelezen: noem het jaar van de eerste keer.
    const eerste = document.getElementById('eerste-keer');
    const data = [...boek.leesdata].sort();
    eerste.hidden = data.length < 2;
    if (data.length > 1) eerste.textContent = `${data.length}× gelezen · de eerste keer in ${data[0].slice(0, 4)}`;
    const lijst = document.getElementById('leesdata');
    lijst.innerHTML = boek.leesdata.length
      ? boek.leesdata
          .map(
            (d, i) => `<li><span>${datumTekst(d)}</span><button class="link-knop weg" data-i="${i}" aria-label="Datum weghalen">Weghalen</button></li>`
          )
          .join('')
      : '<li class="zacht">Nog geen datum</li>';
  };
  tekenLeesdata();

  // Begonnen op: vanzelf bij Aan het lezen, of zelf invullen; bij herlezen meer dan één.
  function tekenStartdata() {
    const data = [...(boek.startdata ?? [])].sort();
    document.getElementById('startdata').innerHTML = data.length
      ? data.map((d) => `<li><span>${datumTekst(d)}</span><button class="link-knop weg" data-d="${d}" aria-label="Startdatum weghalen">Weghalen</button></li>`).join('')
      : '<li class="zacht">Nog geen datum</li>';
    // Hoe lang je erover deed, of hoe lang je al bezig bent.
    const duur = document.getElementById('leesduur');
    const loopt = boek.status === 'Bezig' ? lopendeStart(boek) : '';
    const laatste = lezingenMetDuur(boek).at(-1);
    const dagen = (n) => (n === 1 ? '1 dag' : `${n} dagen`);
    duur.textContent = loopt
      ? `Je leest het nu ${dagen(dagenTussen(loopt, vandaag()))}`
      : laatste
        ? `Uitgelezen in ${dagen(laatste.dagen)}`
        : '';
    duur.hidden = !duur.textContent;
  }
  tekenStartdata();
  document.getElementById('start-knop').addEventListener('click', async () => {
    const datum = document.getElementById('nieuwe-start').value;
    if (!datum || (boek.startdata ?? []).includes(datum)) return;
    await bewaar({ startdata: [...(boek.startdata ?? []), datum].sort() });
    tekenStartdata();
    melding('Startdatum toegevoegd');
  });
  document.getElementById('startdata').addEventListener('click', async (e) => {
    const knop = e.target.closest('.weg');
    if (!knop) return;
    await bewaar({ startdata: (boek.startdata ?? []).filter((d) => d !== knop.dataset.d) });
    tekenStartdata();
  });

  document.getElementById('datum-knop').addEventListener('click', async () => {
    const datum = document.getElementById('nieuwe-datum').value;
    if (!datum) return;
    const leesdata = [...boek.leesdata, datum].sort();
    // Een leesdatum betekent dat het boek uit is.
    await bewaar({ leesdata, status: 'Gelezen' });
    tekenLeesdata();
    tekenStatus();
    tekenStartdata();
    melding(leesdata.length > 1 ? `${leesdata.length}e keer gelezen` : 'Leesdatum toegevoegd');
  });
  document.getElementById('leesdata').addEventListener('click', async (e) => {
    const knop = e.target.closest('.weg');
    if (!knop) return;
    const leesdata = boek.leesdata.filter((_, i) => i !== Number(knop.dataset.i));
    await bewaar({ leesdata });
    tekenLeesdata();
    tekenStartdata();
  });

  // Recensie bewaart vanzelf, kort nadat je stopt met typen.
  const recensie = document.getElementById('recensie');
  const opgeslagen = document.getElementById('opgeslagen');
  let timer;
  let recensieGeteld = false;
  const bewaarRecensie = async () => {
    clearTimeout(timer);
    const tekst = opmaakUitHtml(recensie);
    if (tekst === (boek.recensie ?? '')) return;
    await bewaar({ recensie: tekst });
    if (!recensieGeteld) {
      recensieGeteld = true;
      telWijziging();
    }
    opgeslagen.textContent = 'Opgeslagen';
  };
  recensie.addEventListener('input', () => {
    opgeslagen.innerHTML = '&nbsp;';
    clearTimeout(timer);
    timer = setTimeout(bewaarRecensie, 800);
  });
  recensie.addEventListener('blur', bewaarRecensie);
  toonBoek.bewaarOpenstaand = bewaarRecensie;

  // Aantekeningen: mooie passages en wijze lessen, los van de recensie.
  const aantLijst = document.getElementById('aantekeningen');
  const aantNieuw = document.getElementById('aant-nieuw');
  const tekenAantekeningen = () => {
    const lijst = gesorteerdeAantekeningen(boek.aantekeningen);
    aantLijst.innerHTML = lijst.length
      ? lijst.map((a) => aantekeningHtml(a, true)).join('')
      : '';
  };
  const aantFormulier = async (a) => {
    const uit = await openNotitie({
      kop: boek.titel,
      sub: (boek.auteurs ?? []).join(', '),
      tekst: a?.tekst ?? '',
      op: a?.op,
      pagina: a?.pagina ?? null,
      plaatshouder: 'Een mooie passage of wijze les…',
      verwijder: Boolean(a),
    });
    if (!uit) return;
    const lijst = (boek.aantekeningen ?? []).filter((x) => x.id !== a?.id);
    if (uit.verwijder) {
      await bewaar({ aantekeningen: lijst });
      tekenAantekeningen();
      return melding('Aantekening verwijderd');
    }
    const nieuw = { id: a?.id ?? nieuwAantekeningId(), tekst: uit.tekst, pagina: uit.pagina, op: a?.op ?? new Date().toISOString() };
    await bewaar({ aantekeningen: [...lijst, nieuw] });
    tekenAantekeningen();
    if (uit.deel) return deelAantekening(nieuw, boek);
    melding('Aantekening bewaard');
  };
  aantNieuw.addEventListener('click', () => aantFormulier(null));
  maakVeegbaar(aantLijst, async (vak) => {
    const a = (boek.aantekeningen ?? []).find((x) => x.id === vak.dataset.aantId);
    if (!a) return;
    const voor = boek.aantekeningen;
    await bewaar({ aantekeningen: voor.filter((x) => x.id !== a.id) });
    vak.classList.add('weg');
    setTimeout(tekenAantekeningen, 250);
    melding('Aantekening verwijderd', {
      tekst: 'Ongedaan maken',
      actie: async () => {
        await bewaar({ aantekeningen: [...(boek.aantekeningen ?? []).filter((x) => x.id !== a.id), a] });
        tekenAantekeningen();
      },
    });
  });
  aantLijst.addEventListener('click', async (e) => {
    const knop = e.target.closest('[data-aant]');
    if (!knop) return;
    const a = (boek.aantekeningen ?? []).find((x) => x.id === knop.dataset.aant);
    if (!a) return;
    if (knop.dataset.doe === 'wijzig') aantFormulier(a);
    if (knop.dataset.doe === 'deel') deelAantekening(a, boek);
    if (knop.dataset.doe === 'weg' && confirm('Deze aantekening verwijderen?')) {
      await bewaar({ aantekeningen: boek.aantekeningen.filter((x) => x.id !== a.id) });
      tekenAantekeningen();
    }
  });
  tekenAantekeningen();

  document.getElementById('recensie-hulp').addEventListener('click', async () => {
    await bewaarRecensie();
    toonRecensieHulp(boek, async (tekst) => {
      recensie.innerHTML = opmaakHtml(tekst);
      await bewaarRecensie();
    });
  });

  document.getElementById('verwijder').addEventListener('click', async () => {
    if (!confirm(`"${boek.titel}" verwijderen? Dit kan niet ongedaan worden gemaakt.`)) return;
    await boekVerwijderen(id);
    location.hash = '#/';
    melding('Verwijderd');
  });
}

// --- Navigatie ---

// Waar je op elke pagina was, zodat 'terug' je daar weer neerzet.
const scrollPlekken = {};
let vorigeHash = location.hash || '#/';
let bijbelAantVanProfiel = false;

// Elk nieuw scherm krijgt een volgnummer; een trager, ouder scherm tekent dan niet meer.
let schermNr = 0;

// Het startscherm opnieuw tekenen (na aanvullen of een tip). Met een nieuw volgnummer,
// zodat een tekenbeurt die nog bezig was niet ook nog eens tekent.
function herteken() {
  schermNr += 1;
  return toonLijst(['#/boeken', '#/zoek'].includes(location.hash) ? 'boeken' : 'start');
}

// Naar een plek op de pagina springen en daar blijven terwijl erboven nog nieuws, tips en
// covers verschijnen (die duwen de pagina anders omlaag). Scrolt de gebruiker zelf, dan stopt het.
let stopInBeeld = null;
function houdInBeeld(el, { behavior = 'auto', block = 'start', duur = 2500 } = {}) {
  stopInBeeld?.();
  if (!el) return;
  el.scrollIntoView({ behavior, block });
  // De eerste melding komt meteen bij het beginnen met kijken: die telt niet.
  let eerste = true;
  const opnieuw = () => {
    if (eerste) return (eerste = false);
    if (el.isConnected) el.scrollIntoView({ block });
  };
  const kijker = new ResizeObserver(opnieuw);
  kijker.observe(document.getElementById('app'));
  const stop = () => {
    kijker.disconnect();
    clearTimeout(timer);
    ['touchstart', 'wheel', 'keydown'].forEach((t) => window.removeEventListener(t, stop));
    if (stopInBeeld === stop) stopInBeeld = null;
  };
  const timer = setTimeout(stop, duur);
  ['touchstart', 'wheel', 'keydown'].forEach((t) => window.addEventListener(t, stop, { passive: true }));
  stopInBeeld = stop;
}

// Zoekveld in de lijst: op de iPhone schuift het toetsenbord (met de balk met pijltjes) over de
// pagina heen en blijft er boven het toetsenbord maar weinig ruimte over. Daarom zet de app het
// zoekveld, zodra je erin tikt, helemaal bovenaan het zichtbare stuk, net onder de statusbalk.
function zoekveldInBeeld() {
  const veld = document.getElementById('lijst-zoek');
  if (!veld || document.activeElement !== veld) return;
  const boven = window.visualViewport ? window.visualViewport.offsetTop : 0;
  const marge = parseFloat(getComputedStyle(document.getElementById('app')).paddingTop) || 0;
  const verschil = veld.getBoundingClientRect().top - marge - boven;
  if (Math.abs(verschil) > 4) window.scrollBy(0, verschil);
}

function zoekveldErbij() {
  stopInBeeld?.();
  // Ruimte onderin, zodat de pagina ook bij een korte lijst ver genoeg kan schuiven.
  document.body.classList.add('zoekt');
  zoekveldInBeeld();
  // Het toetsenbord komt in stapjes omhoog en iOS schuift zelf ook nog even: anderhalve seconde
  // meekijken en bijsturen. Begin je zelf te schuiven, dan stopt het meteen.
  const vv = window.visualViewport;
  const kijk = () => requestAnimationFrame(zoekveldInBeeld);
  const timers = [150, 400, 800, 1300].map((ms) => setTimeout(zoekveldInBeeld, ms));
  vv?.addEventListener('resize', kijk);
  const stop = () => {
    timers.forEach(clearTimeout);
    vv?.removeEventListener('resize', kijk);
    window.removeEventListener('touchmove', stop);
  };
  window.addEventListener('touchmove', stop, { passive: true });
  setTimeout(stop, 1500);
}

// Waar '‹ terug' naartoe gaat: naar de pagina Boeken als je daarvandaan kwam, anders naar Actueel.
let terugNaar = { href: '#/', naam: 'Actueel' };
let bovenaan = null;

async function route({ naarBoven = false } = {}) {
  schermNr += 1;
  if (location.hash === '#/aantekeningen' && vorigeHash !== location.hash && !/^#\/boek\/\d+$/.test(vorigeHash) && vorigeHash !== '#/bijbel/aantekeningen')
    aantVanBoeken = vorigeHash !== '#/profiel';
  onthoudBoekenWeergave();
  if (vorigeHash === '#/aantekeningen' && /^#\/boek\/\d+$/.test(location.hash)) terugNaar = { href: '#/aantekeningen', naam: 'Aantekeningen' };
  else if (['#/boeken', '#/zoek'].includes(vorigeHash)) terugNaar = { href: '#/boeken', naam: 'Boeken' };
  else if (!/^#\/boek\/\d+$/.test(vorigeHash) && vorigeHash !== location.hash) terugNaar = { href: '#/', naam: 'Actueel' };
  // De schrijverspagina: terug naar waar je vandaan kwam; een boek dat je daar opent, gaat terug naar de schrijver.
  const isBoek = (h) => /^#\/boek\/\d+$/.test(h);
  if (location.hash.startsWith('#/schrijver/') && !(boekVanSchrijver && isBoek(vorigeHash))) {
    schrijverTerug = isBoek(vorigeHash)
      ? { href: vorigeHash, naam: 'Boek' }
      : vorigeHash === '#/profiel'
        ? { href: '#/profiel', naam: 'Profiel' }
        : vorigeHash === '#/schrijvers'
          ? { href: '#/schrijvers', naam: 'Schrijvers' }
          : { href: '#/', naam: 'Actueel' };
  }
  boekVanSchrijver = vorigeHash.startsWith('#/schrijver/') && isBoek(location.hash);
  if (boekVanSchrijver) terugNaar = { href: vorigeHash, naam: 'Schrijver' };
  // Aantekeningen bij de Bijbel: terug naar het profiel als je via de boekaantekeningen kwam.
  if (location.hash === '#/bijbel/aantekeningen' && vorigeHash !== location.hash) bijbelAantVanProfiel = ['#/aantekeningen', '#/profiel'].includes(vorigeHash);
  if (location.hash === '#/bijbel/aantekeningen' && vorigeHash === '#/profiel') aantVanBoeken = false;
  scrollPlekken[vorigeHash] = window.scrollY;
  const vanBoek = Number(vorigeHash.match(/^#\/boek\/(\d+)$/)?.[1]) || 0;
  const vanSchrijver = vorigeHash.startsWith('#/schrijver/');
  vorigeHash = location.hash || '#/';
  sluitScanner();
  stopInBeeld?.();
  // Een open laag (tip, cover kiezen) hoort bij het vorige scherm.
  document.querySelectorAll('.laag').forEach((laag) => laag.remove());
  // Een recensie die nog niet bewaard is, eerst opslaan.
  if (toonBoek.bewaarOpenstaand) {
    const bewaarNog = toonBoek.bewaarOpenstaand;
    toonBoek.bewaarOpenstaand = null;
    // Lukt bewaren niet, dan toch verder: anders blijft de app op dit scherm hangen.
    await bewaarNog().catch(() => melding('Je recensie kon niet worden bewaard.'));
  }
  // Pas naar boven zodra het nieuwe scherm er staat; anders zie je eerst even de bovenkant
  // van het vorige scherm (een flits van Actueel als je op Boeken tikt).
  bovenaan?.disconnect();
  bovenaan = new MutationObserver(() => {
    bovenaan.disconnect();
    window.scrollTo(0, 0);
  });
  bovenaan.observe(app, { childList: true });
  const boekId = location.hash.match(/^#\/boek\/(\d+)$/);
  const plek = { '#/toevoegen': 'toevoegen', '#/toevoegen/boek': 'toevoegen', '#/meerdere': 'toevoegen', '#/instellingen': 'instellingen', '#/covers': 'instellingen', '#/watisnieuw': 'instellingen', '#/voorkeuren': 'instellingen', '#/zoek': 'boeken', '#/boeken': 'boeken', '#/schrijvers': 'boeken', '#/aantekeningen': aantVanBoeken ? 'boeken' : '', '#/bijbel/aantekeningen': aantVanBoeken && bijbelAantVanProfiel ? 'boeken' : '' }[location.hash] || 'lijst';
  document.querySelectorAll('.balk a').forEach((a) => a.classList.toggle('actief', a.dataset.plek === plek));
  if (location.hash === '#/toevoegen') toonToevoegen();
  else if (location.hash === '#/toevoegen/boek') gekozenBoek ? toonBevestigen(gekozenBoek) : toonToevoegen();
  else if (location.hash === '#/instellingen') toonInstellingen();
  else if (location.hash === '#/meerdere') toonMeerdere();
  else if (location.hash === '#/profiel') toonProfiel();
  else if (location.hash === '#/covers') toonCoversNalopen();
  else if (location.hash === '#/nieuws') toonNieuwsPagina();
  else if (location.hash === '#/watisnieuw') toonWatIsNieuwPagina();
  else if (location.hash === '#/aantekeningen') toonAantekeningen();
  else if (location.hash === '#/voorkeuren') toonVoorkeuren(1);
  else if (location.hash === '#/schrijvers') {
    const nr = schermNr;
    await toonSchrijvers();
    // Terug van een schrijver: weer op dezelfde plek in de lijst.
    if (nr === schermNr && vanSchrijver && scrollPlekken['#/schrijvers']) window.scrollTo(0, scrollPlekken['#/schrijvers']);
  }
  else if (location.hash === '#/bijbel') toonBijbel();
  else if (location.hash === '#/bijbel/rooster') LEESPLAN_AAN ? toonBijbelRooster() : location.replace('#/bijbel');
  else if (location.hash === '#/bijbel/aantekeningen') BIJBEL_AANT_AAN ? toonBijbelAantekeningen() : location.replace('#/aantekeningen');
  else if (location.hash === '#/lezer') toonLezer();
  else if (location.hash === '#/kobo') toonKoboCheck();
  else if (location.hash.startsWith('#/schrijver/')) {
    let naam = '';
    try {
      naam = decodeURIComponent(location.hash.slice('#/schrijver/'.length));
    } catch {
      // Onleesbaar adres: dan naar Actueel.
    }
    naam ? toonSchrijver(naam) : (location.hash = '#/');
  }
  else if (geldigeMaand(location.hash.slice('#/analyse/'.length)) && location.hash.startsWith('#/analyse/')) toonAnalyse(location.hash.slice('#/analyse/'.length));
  else if (location.hash.startsWith('#/jaar/') && geldigJaar(location.hash.slice('#/jaar/'.length))) toonJaar(location.hash.slice('#/jaar/'.length));
  else if (location.hash.startsWith('#/wrapped/') && geldigJaar(location.hash.slice('#/wrapped/'.length))) toonWrapped(location.hash.slice('#/wrapped/'.length));
  else if (location.hash.startsWith('#/nieuws/')) {
    let id = '';
    try {
      id = decodeURIComponent(location.hash.slice('#/nieuws/'.length));
    } catch {
      // Een kapot adres: dan gewoon de nieuwspagina.
    }
    toonNieuwsBericht(id);
  }
  else if (boekId) toonBoek(Number(boekId[1]));
  else if (location.hash === '#/boeken' || location.hash === '#/zoek') {
    // De pagina Boeken; via #/zoek (oude snelkoppeling) meteen met de cursor in het zoekveld.
    await toonLijst('boeken');
    // Terug van een boek: weer bij dat boek in de lijst, met het zoekwoord nog ingevuld.
    const terugBij = vanBoek && document.querySelector(`#lijst [data-id="${vanBoek}"]`);
    if (terugBij) return houdInBeeld(terugBij, { block: 'center' });
    if (location.hash === '#/zoek') document.getElementById('lijst-zoek')?.focus({ preventScroll: true });
  } else {
    const nr = schermNr;
    await toonLijst('start');
    // Terug op het startscherm: verder waar je was. Onderin op Boeken tikken: naar boven.
    if (nr === schermNr && !naarBoven && scrollPlekken['#/']) window.scrollTo(0, scrollPlekken['#/']);
  }
}

// Na herladen hoort er geen venster meer bij de huidige stap in de geschiedenis.
if (history.state?.venster) history.replaceState(null, '');
// Recensies en aantekeningen gaan vanzelf naar Notitie, als je dat in Instellingen hebt gekoppeld.
const koppeling = maakKoppeling({
  app: 'uitgelezen',
  instellingen: db.instellingen,
  items: async () => [...uitBoeken(await alleBoeken()), ...uitBijbel(await bijbelAantekeningen())],
  volgt: [
    [db.boeken, () => true],
    [db.instellingen, (sleutel) => sleutel === 'bijbelAantekeningen'],
  ],
  klein: async (cover) => (cover instanceof Blob && /^image\/(?!svg)/.test(cover.type) ? fotoVoorNotitie(cover) : ''),
  wat: { een: 'een recensie', uitleg: 'Elk boek met een recensie of aantekeningen komt vanzelf ook in je app Notitie, met de cover erbij. Ze gaan versleuteld over internet. Wis je hier iets, dan blijft het in Notitie staan.' },
});
window.addEventListener('hashchange', route);

// Gaat de app naar de achtergrond, dan een half getypte recensie of profieltekst meteen bewaren.
const bewaarNu = () => toonBoek.bewaarOpenstaand?.();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') bewaarNu();
});
window.addEventListener('pagehide', bewaarNu);

// Een tik op de balk onderin begint altijd schoon: een leeg zoekveld bij Zoek, Toevoegen en
// Boeken. (Terugswipen vanaf een boek houdt je zoekwoord wel vast.) Tik je op de plek waar je
// al bent, dan begint die opnieuw.
document.querySelector('.balk').addEventListener('click', (e) => {
  const a = e.target.closest('a');
  if (!a) return;
  if (a.dataset.plek === 'toevoegen') {
    laatsteZoekterm = '';
    laatsteResultaten = [];
  } else {
    zoekterm = '';
  }
  if (a.getAttribute('href') === (location.hash || '#/')) {
    e.preventDefault();
    route({ naarBoven: true });
  }
});
// Op 31 december (en in januari, als je hem nog niet zag) opent Boeken Wrapped vanzelf, één keer.
async function wrappedOpenen() {
  if (location.hash && location.hash !== '#/') return false;
  let gezien = '';
  try {
    gezien = localStorage.getItem('wrappedVanzelf') || '';
  } catch {
    return false;
  }
  const jaar = wrappedVanzelf(new Date(), gezien);
  if (!jaar || !jaarRapport(await alleBoeken(), jaar).aantal) return false;
  try {
    localStorage.setItem('wrappedVanzelf', jaar);
  } catch {
    return false;
  }
  location.hash = `#/wrapped/${jaar}`;
  return true;
}
// Op 1 januari (of later in januari) één keer: wat wordt je leesdoel voor dit jaar?
async function vraagLeesdoel(jaar) {
  const boeken = await alleBoeken();
  if (!boeken.length || !['', '#/'].includes(location.hash) || document.querySelector('.laag, .wn-laag')) return;
  try {
    localStorage.setItem('leesdoelGevraagd', jaar);
  } catch {
    return;
  }
  const vorig = jaarRapport(boeken, String(Number(jaar) - 1)).aantal;
  const voorstel = vorig || 12;
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div class="laag" id="doel-laag">
       <div class="laag-blad doel-blad">
         <div class="laag-kop"><span class="status status-1">Nieuw leesjaar</span><button class="link-knop" id="laag-sluit">Nu niet</button></div>
         <h2>Wat wordt je leesdoel voor ${jaar}?</h2>
         <p class="zacht">${vorig ? `Vorig jaar las je ${vorig === 1 ? '1 boek' : `${vorig} boeken`}. ` : ''}Geen druk, alleen een richting.</p>
         <div class="doel-kiezer">
           <button class="keuze" data-stap="-1" aria-label="Eén minder">−</button>
           <input type="number" id="doel-aantal" inputmode="numeric" min="1" max="999" value="${voorstel}" aria-label="Aantal boeken" />
           <button class="keuze" data-stap="1" aria-label="Eén meer">+</button>
         </div>
         <p class="doel-eenheid">boeken</p>
         <p class="ld-cijfers" id="doel-cijfers"></p>
         <p class="doel-zin" id="doel-zin"></p>
         <button class="hoofdknop" id="doel-bewaar">Dit wordt mijn doel</button>
       </div>
     </div>`
  );
  const laag = document.getElementById('doel-laag');
  const veld = document.getElementById('doel-aantal');
  const sluit = () => laag.remove();
  const teken = () => {
    const n = Number(veld.value);
    const geldig = Number.isInteger(n) && n >= 1 && n <= 999;
    document.getElementById('doel-cijfers').innerHTML = geldig ? doelCijfersHtml(n, boeken) : '';
    document.getElementById('doel-zin').textContent = geldig ? doelAanmoediging(n, doelInCijfers(n, gemiddeldeBladzijden(boeken)), vorig) : '';
  };
  teken();
  veld.addEventListener('input', teken);
  laag.querySelectorAll('[data-stap]').forEach((k) =>
    k.addEventListener('click', () => {
      veld.value = Math.min(999, Math.max(1, (Number(veld.value) || 0) + Number(k.dataset.stap)));
      teken();
    })
  );
  document.getElementById('laag-sluit').addEventListener('click', () => {
    sluit();
    melding('Een leesdoel kun je altijd nog instellen op je profiel');
  });
  laag.addEventListener('click', (e) => {
    if (e.target === laag) sluit();
  });
  document.getElementById('doel-bewaar').addEventListener('click', async () => {
    const n = Number(veld.value);
    if (!Number.isInteger(n) || n < 1 || n > 999) return melding('Vul een aantal boeken in');
    const profiel = await haalProfiel();
    profiel.leesdoelen = { ...(profiel.leesdoelen ?? {}), [jaar]: n };
    await bewaarProfiel(profiel);
    sluit();
    melding(`Op naar ${n} ${n === 1 ? 'boek' : 'boeken'} in ${jaar}. Veel leesplezier!`);
    route();
  });
}

// Wat is nieuw terugzien via Instellingen: alle rondes, per maand door te bladeren.
function toonWatIsNieuwPagina() {
  ruimCoversOp();
  app.innerHTML = `
    <header class="kop">
      <a class="terug" href="#/instellingen"><span class="pijl" aria-hidden="true">‹</span> Instellingen</a>
      <h1>${tweeKleur('Wat is', ' nieuw')}</h1>
    </header>
    <p class="zacht wn-intro">Tik op een maand of een onderdeel om erdoor te bladeren.</p>
    ${archiefHtml()}`;
}
document.addEventListener('click', (e) => {
  const knop = e.target.closest('[data-wn-maand]');
  if (!knop) return;
  const ronde = archief().find((r) => r.uitgave === knop.dataset.wnMaand);
  if (!ronde) return;
  const naam = uitgaveNaam(ronde.uitgave);
  toonWatIsNieuw(localStorage, { app: 'Uitgelezen', schermen: ronde.schermen, start: Number(knop.dataset.wnStart) || 0, kop: `Nieuw in ${naam}` });
});
// Ook als de app de hele nacht openstond en je hem op 31 december weer voor je haalt.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') wrappedOpenen();
});
// Startscherm (nieuw ontwerp): licht, in de achtergrondkleur van de app, zodat de overgang vanaf
// het lege scherm van iOS niet opvalt. De naam wordt getypt, daarna staat de payoff er in één keer; na zo'n 2 seconden schuift UITGELEZEN naar zijn
// plek bovenin Actueel, terwijl logo, payoff en achtergrond wegvallen: het startscherm wordt de app.
// Met de Web Animations-functie van de browser (betrouwbaarder op de iPhone dan een CSS-overgang).
function startschermWeg() {
  const scherm = document.getElementById('startscherm');
  if (!scherm) return;
  if (!proefAan() || !scherm.animate || document.documentElement.classList.contains('zonder-start')) return scherm.remove();
  setTimeout(() => {
    scherm.style.pointerEvents = 'none';
    scherm.classList.add('gaat');
    const naam = scherm.querySelector('.st-naam');
    const doel = document.querySelector('.woordmerk .naam-proef');
    const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const zacht = 'cubic-bezier(0.4, 0, 0.2, 1)';
    const duur = 700;
    const klaar = () => {
      if (doel) doel.style.opacity = '';
      scherm.remove();
    };
    // Beide namen meten als regel tekst (niet als blok), zodat ze precies op elkaar vallen.
    const bereik = document.createRange();
    bereik.selectNodeContents(naam);
    const a = bereik.getBoundingClientRect();
    const blok = naam.getBoundingClientRect();
    const b = doel?.getBoundingClientRect();
    if (rustig || !b?.height || !a.height) {
      scherm.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, easing: zacht, fill: 'forwards' }).finished.then(klaar, klaar);
      return;
    }
    // De echte kop blijft even onzichtbaar; de naam van het startscherm vliegt erheen en neemt zijn plek in.
    doel.style.opacity = '0';
    const schaal = parseFloat(getComputedStyle(doel).fontSize) / parseFloat(getComputedStyle(naam).fontSize);
    naam.style.transformOrigin = `${a.left - blok.left}px ${a.top - blok.top}px`;
    naam.animate([{ transform: 'none' }, { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${schaal})` }], {
      duration: duur,
      easing: zacht,
      fill: 'forwards',
    });
    for (const el of scherm.querySelectorAll('.st-logo, .st-payoff')) {
      el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-12px)' }], { duration: 300, easing: zacht, fill: 'forwards' });
    }
    scherm
      .animate([{ backgroundColor: getComputedStyle(scherm).backgroundColor }, { backgroundColor: 'transparent' }], {
        duration: duur - 150,
        delay: 150,
        easing: zacht,
        fill: 'forwards',
      })
      .finished.then(klaar, klaar);
  }, Math.max(0, 2000 - performance.now()));
}

// --- De Bijbel in twee jaar ---------------------------------------------------------------
// Kaartje bovenaan Actueel met het gedeelte van vandaag: lezen in een venster (bible.com,
// BasisBijbel) en luisteren naar de Bijbelpodcast in de app zelf.
let bijbelRooster = null;
function haalBijbelRooster() {
  if (!bijbelRooster) {
    bijbelRooster = fetch(`${import.meta.env.BASE_URL}bijbel.json`)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((lijst) => {
        if (!lijst) bijbelRooster = null;
        return lijst;
      });
  }
  return bijbelRooster;
}

const LEES_LABEL = { ot: 'Oude Testament', nt: 'Nieuwe Testament' };
const datumLang = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' });

// Het moment van de dag kleurt het kaartje: dageraad, dag, avondrood of nacht.
function dagdeel(uur = new Date().getHours()) {
  if (uur >= 5 && uur < 11) return 'ochtend';
  if (uur >= 11 && uur < 17) return 'middag';
  if (uur >= 17 && uur < 22) return 'avond';
  return 'nacht';
}

async function vulBijbelKaart() {
  const vak = document.getElementById('bijbel-vak');
  if (!vak) return;
  const rooster = await haalBijbelRooster();
  if (!rooster || !vak.isConnected) return;
  const v = await bijbelVoortgang();
  // Op dagen, niet op de kalender: de eerste ongelezen dag, of de dag die je vandaag hebt voltooid.
  const nu = huidigeDag(rooster, v);
  const e = rooster[nu.dag - 1];
  if (!e) return;
  const gelezenDagen = telKlaar(rooster, v);
  const info = await bijbelInfo().catch(() => null);
  const plek = bijbelLeesplek();
  const omtrek = 2 * Math.PI * 24;
  const deel = Math.max(0.015, gelezenDagen / 730);
  const status = nu.klaar ? `Dag ${e.d} gelezen` : `Dag ${e.d} van 730`;
  // Ingeklapt: alleen de kop (ring, dag en Leesplan); de keuze blijft bewaard.
  // Is de dag gelezen, dan is het kaartje altijd een smalle balk met Lees verder en Bijbel.
  let dicht = false;
  try {
    dicht = !nu.klaar && localStorage.getItem('bijbelKaartDicht') === 'ja';
  } catch {
    // Niet erg.
  }
  const openBijbel = `<a class="bk-open" href="#/bijbel"${plek && boekNaam(plek.code) ? ` aria-label="Open de Bijbel, verder bij ${veilig(boekNaam(plek.code))} ${plek.hoofdstuk}"` : ''}>Open de Bijbel <b aria-hidden="true">›</b></a>`;
  vak.innerHTML = `
    <section class="bijbel-kaart ${dagdeel()}${nu.klaar ? ' voltooid' : ''}${dicht ? ' dicht' : ''}" data-dag="${e.d}">
      <svg class="bk-watermerk" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5C10 5 7 4.5 3 5v13c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5Z"/><path d="M12 6.5v13"/></svg>
      <div class="bk-kop">
        <div class="bk-ring" aria-hidden="true">
          <svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="24" class="bk-ring-spoor"/><circle cx="28" cy="28" r="24" class="bk-ring-vol" stroke-dasharray="${(deel * omtrek).toFixed(1)} ${omtrek.toFixed(1)}"/></svg>
          <span>${nu.klaar ? '✓' : e.d}</span>
        </div>
        <div class="bk-koptekst">
          <span class="bk-label">Bijbel in twee jaar</span>
          <span class="bk-dag">${veilig(status)}</span>
        </div>
        ${
          nu.klaar
            ? `${nu.volgende ? `<button class="bk-plan bk-verder" data-alvast="${nu.volgende}" aria-label="Lees verder met dag ${nu.volgende}">Lees verder <span aria-hidden="true">›</span></button>` : ''}<a class="bk-plan bk-bijbel" href="#/bijbel" aria-label="Open de Bijbel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5C10.3 5.2 7.9 4.6 4 4.6v13.3c3.9 0 6.3.6 8 1.9 1.7-1.3 4.1-1.9 8-1.9V4.6c-3.9 0-6.3.6-8 1.9Z"/><path d="M12 6.5v13.3"/></svg></a>`
            : `<a class="bk-plan" href="#/bijbel/rooster" aria-label="Leesplan, ${gelezenDagen} van 730 dagen gelezen">Leesplan <span aria-hidden="true">›</span></a>
        <button class="bk-klap" aria-expanded="${dicht ? 'false' : 'true'}" aria-label="${dicht ? 'Uitklappen' : 'Inklappen'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg></button>`
        }
      </div>
      ${nu.klaar ? '' : `
      <div class="bk-delen">
        ${['ot', 'nt']
          .filter((k) => e[k])
          .map(
            (k) => `<button class="bk-gedeelte${gedeelteGelezen(v, e.d, k) ? ' gelezen' : ''}" data-lees="${k}">
              <span class="bk-rij"><span class="bk-soort">${LEES_LABEL[k]}</span><span class="bk-lees" aria-hidden="true">${gedeelteGelezen(v, e.d, k) ? '✓' : '›'}</span></span>
              <strong>${veilig(e[k]).replace(/(\d+:\s*\d+(?:-\d+)?)/g, '<span class="heel">$1</span>')}</strong>
            </button>`
          )
          .join('')}
      </div>
      ${
        e.a
          ? `<div class="bk-speler">
               <button class="bk-speel" aria-label="Luister">${bijbelSpeelt(e.d) ? '❚❚' : '▶'}</button>
               <div class="bk-spoor"><span class="bk-tekst">Luister · ${bijbelMinuten(e.s)} min</span><span class="bk-balk"><i></i></span></div>
               <div class="bk-knoppen">
                 <button class="bk-begin" aria-label="Terug naar het begin"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5v14M19 6l-9 6 9 6z"/></svg></button>
                 <button class="bk-terug" aria-label="15 seconden terug"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v4.5h4.5"/></svg></button>
                 <button class="bk-vooruit" aria-label="15 seconden vooruit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v4.5h-4.5"/></svg></button>
               </div>
             </div>`
          : '<p class="bk-geen">Van deze dag is geen aflevering van de podcast.</p>'
      }
      <div class="bk-voet">
        ${
          nu.klaar
            ? nu.volgende
              ? `<button class="bk-alvast" data-alvast="${nu.volgende}" aria-label="Lees alvast dag ${nu.volgende}">Morgen dag ${nu.volgende} <b aria-hidden="true">›</b></button>`
              : '<span class="bk-gedaan">Je hebt de hele Bijbel gelezen!</span>'
            : `<button class="bk-vink">✓ Gelezen of geluisterd</button>`
        }
        ${openBijbel}
      </div>`}
    </section>`;
  const leesDag = async (dagE, soort) => {
    const info = await bijbelInfo().catch(() => null);
    if (!info) return openBijbelVenster(dagE[soort] || dagE.ot);
    const reeks = bijbelReeks(dagE, info);
    openBijbelLezer({ reeks, start: Math.max(0, reeks.findIndex((d) => d.soort === soort)), e: dagE });
  };
  vak.querySelector('.bk-klap')?.addEventListener('click', (ev) => {
    const kaart = vak.querySelector('.bijbel-kaart');
    const nuDicht = kaart.classList.toggle('dicht');
    ev.currentTarget.setAttribute('aria-expanded', nuDicht ? 'false' : 'true');
    ev.currentTarget.setAttribute('aria-label', nuDicht ? 'Uitklappen' : 'Inklappen');
    try {
      localStorage.setItem('bijbelKaartDicht', nuDicht ? 'ja' : 'nee');
    } catch {
      // Niet erg.
    }
  });
  vak.querySelectorAll('[data-lees]').forEach((knop) => knop.addEventListener('click', () => leesDag(e, knop.dataset.lees)));
  vak.querySelector('[data-alvast]')?.addEventListener('click', (ev) => leesDag(rooster[Number(ev.currentTarget.dataset.alvast) - 1], 'ot'));
  // Gelezen in de Basisbijbel of je papieren Bijbel, of geluisterd: de hele dag in één keer afvinken.
  vak.querySelector('.bk-vink')?.addEventListener('click', async () => {
    const soorten = ['ot', 'nt'].filter((k) => e[k]);
    await markeerBijbelGelezen(e.d, soorten);
    await registreerBijbel(e.d, soorten, { hoe: hoeAfgevinkt(await bijbelStatistiek(), e) }).catch(() => {});
    melding(`Dag ${e.d} gelezen`);
    vulBijbelKaart();
  });
  vak.querySelector('.bk-speel')?.addEventListener('click', () => speelBijbel(e));
  const dezeDag = () => bijbelAudio.dataset.dag === String(e.d);
  vak.querySelector('.bk-terug')?.addEventListener('click', () => {
    if (dezeDag()) bijbelAudio.currentTime = Math.max(0, bijbelAudio.currentTime - 15);
  });
  vak.querySelector('.bk-vooruit')?.addEventListener('click', () => {
    if (dezeDag()) bijbelAudio.currentTime = Math.min((bijbelAudio.duration || Infinity) - 1, bijbelAudio.currentTime + 15);
  });
  vak.querySelector('.bk-begin')?.addEventListener('click', () => {
    if (dezeDag()) {
      bijbelAudio.currentTime = 0;
      werkBijbelSpelerBij();
    } else bewaarBijbelPlek(e.d, 0);
  });
  werkBijbelSpelerBij();
}

// Een venster over de pagina krijgt een eigen stap in de geschiedenis: terugswipen (of de
// terugknop van de browser) sluit dan het venster in plaats van niets te doen.
function vensterGeschiedenis(laag, opruimen) {
  const vorige = document.querySelector('.bijbel-venster');
  if (vorige?._los) vorige._los();
  else vorige?.remove();
  if (history.state?.venster) history.replaceState({ venster: true }, '');
  else history.pushState({ venster: true }, '');
  let dicht = false;
  const bijTerug = () => {
    if (dicht) return;
    dicht = true;
    opruimen();
  };
  window.addEventListener('popstate', bijTerug);
  const klaar = () => window.removeEventListener('popstate', bijTerug);
  // Een nieuw venster neemt de plek in de geschiedenis over.
  laag._los = () => {
    dicht = true;
    klaar();
    laag.remove();
  };
  const sluit = (naar = '') => {
    if (dicht) return;
    dicht = true;
    klaar();
    opruimen();
    if (history.state?.venster) {
      if (naar) window.addEventListener('popstate', () => (location.hash = naar), { once: true });
      history.back();
    } else if (naar) location.hash = naar;
  };
  laag._sluit = sluit;
  return sluit;
}

// Leesvenster: bible.com (BasisBijbel) binnen de app; bij meer hoofdstukken een knopje per hoofdstuk.
function openBijbelVenster(gedeelte) {
  const stukken = bijbelDelen(gedeelte);
  if (!stukken.length) return;
  const laag = document.createElement('div');
  laag.className = 'bijbel-venster';
  laag.innerHTML = `
    <div class="bv-kop">
      <button class="bv-sluit" aria-label="Sluiten">×</button>
      <strong>${veilig(gedeelte)}</strong>
      <a class="bv-extern" href="${veilig(bibleUrl(stukken[0]))}" target="_blank" rel="noopener" aria-label="Open in Safari">↗</a>
    </div>
    ${
      stukken.length > 1
        ? `<div class="bv-tabs">${stukken.map((d, i) => `<button class="bv-tab${i ? '' : ' aan'}" data-i="${i}">${veilig(d.tekst)}</button>`).join('')}</div>`
        : ''
    }
    <iframe class="bv-frame" src="${veilig(bibleUrl(stukken[0]))}" title="${veilig(gedeelte)}" referrerpolicy="no-referrer"></iframe>`;
  const sluit = vensterGeschiedenis(laag, () => {
    laag.remove();
    document.body.classList.remove('venster-open');
  });
  document.body.append(laag);
  document.body.classList.add('venster-open');
  laag.querySelector('.bv-sluit').addEventListener('click', () => sluit());
  laag.querySelectorAll('.bv-tab').forEach((tab) =>
    tab.addEventListener('click', () => {
      const d = stukken[Number(tab.dataset.i)];
      laag.querySelector('.bv-frame').src = bibleUrl(d);
      laag.querySelector('.bv-extern').href = bibleUrl(d);
      laag.querySelectorAll('.bv-tab').forEach((t) => t.classList.toggle('aan', t === tab));
    })
  );
}

// Waar je in de Bijbel was (voor 'Verder lezen'); alleen op deze telefoon.
function bijbelLeesplek() {
  try {
    return JSON.parse(localStorage.getItem('bijbelLeesplek') || 'null');
  } catch {
    return null;
  }
}
// Per Bijbelboek wanneer je het voor het laatst opende (alleen op de telefoon), voor 'Laatst gelezen'.
function bijbelGelezenOp() {
  try {
    const op = JSON.parse(localStorage.getItem('bijbelGelezenOp') || 'null');
    if (op && typeof op === 'object') return op;
  } catch {
    // Dan leeg.
  }
  const plek = bijbelLeesplek();
  return plek?.code ? { [plek.code]: '' } : {};
}
function bewaarLeesplek(code, hoofdstuk) {
  try {
    localStorage.setItem('bijbelGelezenOp', JSON.stringify({ ...bijbelGelezenOp(), [code]: new Date().toISOString() }));
  } catch {
    // Niet erg.
  }
  try {
    localStorage.setItem('bijbelLeesplek', JSON.stringify({ code, hoofdstuk }));
  } catch {
    // Geen opslag: dan begint Verder lezen bij Genesis.
  }
}

// De gedeelten van één roosterdag achter elkaar (eerst het Oude, dan het Nieuwe Testament),
// omgerekend naar de telling van de ingeladen Bijbel.
function bijbelReeks(e, info) {
  return ['ot', 'nt'].flatMap((k) => naarTelling(bijbelDelen(e[k]).map((d) => ({ ...d, bb: bibleUrl(d), soort: k })), info.telling));
}

// Hoeveel woorden een gedeelte van een dag heeft in de ingeladen vertaling (voor de bladzijden).
async function woordenVanGedeelte(e, soort, info) {
  let n = 0;
  for (const d of bijbelReeks(e, info).filter((x) => x.soort === soort)) n += telWoorden(await bijbelHoofdstuk(d.code, d.hoofdstuk), d.verzen);
  return n;
}

// Gelezen in de lezer zelf: vastleggen met de vertaling en het aantal woorden.
async function registreerGelezenInLezer(e, soort, info) {
  try {
    await registreerBijbel(e.d, [soort], { hoe: 'gelezen', vertaling: info?.kort ?? '', woorden: await woordenVanGedeelte(e, soort, info) });
  } catch {
    // De statistiek is bijzaak: lezen gaat altijd voor.
  }
}

// Keuze van de vertaling (alleen als er meer dan één is): een knopje met de afkorting en een pijltje.
async function vertalingKeuze(info, klasse = '') {
  const alle = await bijbelVertalingen().catch(() => []);
  if (alle.length < 2) return `<span class="bv-vertaling ${klasse}">${veilig(info.kort)}</span>`;
  return `<button type="button" class="bv-vertaling bv-kies vertaling-kies ${klasse}" aria-label="Kies een vertaling, nu ${veilig(info.kort)}"><span>${veilig(info.kort)}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>`;
}

// Korte uitleg bij bekende vertalingen, voor het keuzevenster.
const VERTALING_UITLEG = {
  NBV21: 'Goed leesbaar, herzien in 2021',
  NBV: 'Goed leesbaar en dicht bij de brontekst',
  BGT: 'Eenvoudig en helder Nederlands',
  BB: 'Makkelijk te lezen, met uitleg in de tekst',
  HSV: 'Herziene Statenvertaling',
  SV: 'Statenvertaling',
  NBG51: 'NBG-vertaling uit 1951',
  WV: 'Willibrordvertaling',
  NB: 'Naardense Bijbel, dicht bij de grondtekst',
};
function vertalingUitleg(v) {
  return VERTALING_UITLEG[v.kort] ?? v.titel;
}

// Venster onderin met een kaart per vertaling; geeft de gekozen id terug (of null).
async function kiesVertalingVenster() {
  const [alle, info] = await Promise.all([bijbelVertalingen().catch(() => []), bijbelInfo().catch(() => null)]);
  document.querySelector('.vk-laag')?.remove();
  const laag = document.createElement('div');
  laag.className = 'vk-laag';
  laag.innerHTML = `
    <div class="vk-vak" role="dialog" aria-label="Kies een vertaling">
      <div class="vk-kop"><strong>Kies een vertaling</strong><button class="vk-sluit" aria-label="Sluiten">×</button></div>
      <div class="vk-lijst">${alle
        .map(
          (v) => `<button class="vk-kaart${v.id === info?.id ? ' aan' : ''}" data-id="${veilig(v.id)}">
            <span class="vk-letters">${veilig(v.kort)}</span>
            <span class="vk-tekst"><strong>${veilig(v.titel)}</strong><small>${veilig(vertalingUitleg(v) === v.titel ? `${v.hoofdstukken} hoofdstukken` : vertalingUitleg(v))}</small></span>
            <span class="vk-vink" aria-hidden="true">${v.id === info?.id ? '✓' : ''}</span>
          </button>`
        )
        .join('')}</div>
      <a class="vk-erbij" href="#/instellingen">+ Vertaling toevoegen</a>
    </div>`;
  document.body.append(laag);
  requestAnimationFrame(() => laag.classList.add('open'));
  return new Promise((klaar) => {
    const sluit = (id) => {
      laag.remove();
      klaar(id);
    };
    laag.addEventListener('click', (ev) => {
      if (ev.target === laag || ev.target.closest('.vk-sluit')) return sluit(null);
      if (ev.target.closest('.vk-erbij')) {
        ev.preventDefault();
        sluit(null);
        const lezer = document.querySelector('.bijbel-venster');
        if (lezer?._sluit) lezer._sluit('#/instellingen');
        else location.hash = '#/instellingen';
        return;
      }
      const k = ev.target.closest('.vk-kaart');
      if (k) sluit(k.dataset.id === info?.id ? null : k.dataset.id);
    });
  });
}
// Eén kaart voor een Bijbelaantekening, in de lezer en in het overzicht: plek, het vers zelf, je woorden.
// Een Bijbelaantekening delen: het vers in sierschrift op een achtergrond naar keuze (de app
// onthoudt de laatste), of als tekst. Werkt overal waar een aantekening staat.
function bewaardeAchtergrond() {
  try {
    const id = localStorage.getItem('bijbelAchtergrond');
    return ACHTERGRONDEN.some((a) => a.id === id) ? id : 'sterren';
  } catch {
    return 'sterren';
  }
}
async function deelBijbelAantekening(id) {
  const a = (await bijbelAantekeningen()).find((x) => x.id === id);
  if (!a) return;
  const info = await bijbelInfo().catch(() => null);
  const blokken = info ? await bijbelHoofdstuk(a.code, a.hoofdstuk).catch(() => null) : null;
  const vers = a.vers && blokken ? versTekst(blokken, a.vers) : '';
  const plek = `${boekNaam(a.code)} ${a.hoofdstuk}${a.vers ? `:${a.vers}` : ''}`;
  const vertaling = a.vertaling || info?.kort || '';
  const notitie = zonderOpmaak(a.tekst).trim();
  const tekst = [vers ? `‘${vers}’` : '', `${plek}${vertaling ? ` (${vertaling})` : ''}`, notitie].filter(Boolean).join('\n\n');
  toonBeeldDelen({
    kop: 'Aantekening delen',
    naam: `${plek.replace(/[^\w]+/g, '-').toLowerCase()}.jpg`,
    bijschrift: tekst,
    tekst,
    uitleg: 'Valt de tekst weg bij de afbeelding? Plak hem dan zelf: hij staat op het klembord.',
    keuzes: ACHTERGRONDEN,
    keuze: bewaardeAchtergrond(),
    opKeuze: (k) => {
      try {
        localStorage.setItem('bijbelAchtergrond', k);
      } catch {
        // Niet erg.
      }
    },
    maak: (achtergrond) => maakBijbelkaart({ plek, vers, notitie: a.tekst, vertaling, achtergrond }),
  });
}
document.addEventListener(
  'click',
  (e) => {
    // Prullenbakje: na een vraag hetzelfde als vegen (met Ongedaan maken).
    const weg = e.target.closest('[data-bn-weg]');
    if (weg) {
      e.preventDefault();
      e.stopPropagation();
      if (confirm('Deze aantekening verwijderen?')) weg.closest('.veeg')?.querySelector('.veeg-actie')?.click();
      return;
    }
    const knop = e.target.closest('[data-bn-deel]');
    if (!knop) return;
    e.preventDefault();
    e.stopPropagation();
    deelBijbelAantekening(knop.dataset.bnDeel);
  },
  true
);

function bijbelNotitieKaart(a, { plek, vers = '', wijzig }) {
  const kort = vers.length > 170 ? `${vers.slice(0, 165).replace(/\s+\S*$/, '')} …` : vers;
  return `
    <article class="bn-kaart veeg-deel">
      <div class="bn-kop">${plek}<span class="bn-datum">${veilig(notitieVoet(a))}</span></div>
      ${kort ? `<p class="bn-vers">${veilig(kort)}</p>` : ''}
      <div class="bn-tekst">${opmaakHtml(a.tekst)}</div>
      <div class="bn-voet"><button class="bn-weg" data-bn-weg aria-label="Verwijder">${PRULLENBAK}</button><button class="bn-knop" data-bn-deel="${veilig(a.id)}">Deel</button><button class="bn-knop" ${wijzig}>Wijzig</button></div>
    </article>`;
}
const notitieVoet = (a) => `${korteDatum(a.datum)}${a.vertaling ? ` · ${a.vertaling}` : ''}`;

const korteDatum = (iso) => (iso ? new Date(iso).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

// Lezen in de app, uit de eigen Bijbel (epub) op de telefoon.
// reeks: de gedeelten van een roosterdag (e: die dag uit het rooster), start: waar je begint.
// los: één hoofdstuk om vrij te lezen ({ code, hoofdstuk }), met bladeren naar het vorige en volgende.
async function openBijbelLezer({ reeks = [], start = 0, los = null, e = null }) {
  const info = await bijbelInfo();
  if (!info) return;
  const aantallen = await hoofdstukAantallen();
  const rooster = e ? await haalBijbelRooster() : null;
  const dagNaam = e ? (huidigeDag(rooster, await bijbelVoortgang()).dag === e.d ? 'van vandaag' : `van dag ${e.d}`) : '';
  const laag = document.createElement('div');
  laag.className = 'bijbel-venster bijbel-lezer';
  laag.innerHTML = `
    <div class="bv-kop">
      <button class="bv-sluit" aria-label="Sluiten">×</button>
      <strong class="bl-kopnaam"></strong>
      ${await vertalingKeuze(info)}
    </div>
    ${
      reeks.length > 1
        ? `<div class="bv-tabs">${reeks.map((d, i) => `<button class="bv-tab" data-i="${i}">${veilig(d.tekst)}</button>`).join('')}</div>`
        : ''
    }
    <div class="bl-tekst"></div>
    <div class="bl-keuze" hidden><span></span><button class="bl-keuze-maak">+ Aantekening</button><button class="bl-keuze-weg" aria-label="Keuze opheffen">×</button></div>`;
  const sluit = vensterGeschiedenis(laag, () => {
    laag.remove();
    document.body.classList.remove('venster-open');
    // De pagina eronder laat zien wat er veranderd is (gelezen, aantekeningen, waar je was).
    if (location.hash === '#/bijbel') toonBijbel();
    else if (location.hash === '#/bijbel/rooster') toonBijbelRooster(true);
    else if (location.hash === '#/bijbel/aantekeningen') toonBijbelAantekeningen();
    else if (document.getElementById('bijbel-vak')) {
      vulBijbelKaart().catch(() => {});
    }
  });
  document.body.append(laag);
  document.body.classList.add('venster-open');
  const vak = laag.querySelector('.bl-tekst');
  const keuzeBalk = laag.querySelector('.bl-keuze');

  let gekozen = new Set(); // gekozen verzen voor een aantekening
  let nu = null; // { d, i, heel }

  // d: { code, hoofdstuk, verzen?, bb?, soort? }, i: plek in de reeks (of -1 bij vrij lezen)
  const toon = async (d, i, heel = false, { blijf = false, open = null } = {}) => {
    nu = { d, i, heel };
    gekozen = new Set();
    keuzeBalk.hidden = true;
    const scroll = vak.scrollTop;
    const naam = boekNaam(d.code);
    const blokken = await bijbelHoofdstuk(d.code, d.hoofdstuk);
    const bereik = heel ? '' : d.verzen || '';
    laag.querySelector('.bl-kopnaam').textContent = `${naam} ${d.hoofdstuk}${bereik ? `: ${bereik}` : ''}`;
    laag.querySelectorAll('.bv-tab').forEach((t) => t.classList.toggle('aan', Number(t.dataset.i) === i));
    laag.querySelector('.bv-tab.aan')?.scrollIntoView({ inline: 'center', block: 'nearest' });
    const bbUrl = d.bb || bibleUrl({ ...d, verzen: bereik });
    const bbLink = `<a class="bl-verder bl-extern" href="${veilig(bbUrl)}" target="_blank" rel="noopener"><span>Liever een andere vertaling?</span><strong>Lees dit ${i >= 0 ? 'gedeelte' : 'hoofdstuk'} in de Basisbijbel</strong><b aria-hidden="true">↗</b></a>`;
    if (!blokken) {
      vak.innerHTML = `<p class="zacht">Dit hoofdstuk staat niet in je ingeladen Bijbel.</p><p>${bbLink}</p>`;
      return;
    }
    bewaarLeesplek(d.code, d.hoofdstuk);
    const notities = sorteerAantekeningen((await bijbelAantekeningen()).filter((a) => a.code === d.code && a.hoofdstuk === d.hoofdstuk));
    const metNotitie = (v) => BIJBEL_AANT_AAN && notities.some((a) => a.vers && inBereik(v, a.vers));

    let laatste = null;
    const binnen = (v) => {
      if (v !== null) laatste = v;
      return inBereik(laatste ?? 0, bereik);
    };
    const vers = (v, t) => {
      if (!binnen(v)) return '';
      const nr = laatste ?? 0;
      return `<span class="bl-vers${nr && metNotitie(nr) ? ' notitie' : ''}" data-v="${veilig(String(nr))}">${v !== null ? `<sup>${veilig(String(v))}</sup>` : ''}${veilig(t)}</span> `;
    };
    let html = '';
    let kop = '';
    for (const b of blokken) {
      if (b.k === 'kop' || b.k === 'spreker') {
        kop = `<h3 class="${b.k === 'kop' ? 'bl-kop' : 'bl-spreker'}">${veilig(b.t)}</h3>`;
        continue;
      }
      const inhoud =
        b.k === 'p'
          ? b.v.map(([v, t]) => vers(v, t)).join('')
          : b.r
              .map((regel) => regel.map(([v, t]) => vers(v, t)).join(''))
              .filter((r) => r.trim())
              .map((r) => `<span class="bl-regel">${r}</span>`)
              .join('');
      if (!inhoud.trim()) continue;
      html += kop + (b.k === 'p' ? `<p>${inhoud}</p>` : `<p class="bl-poezie">${inhoud}</p>`);
      kop = '';
    }

    // Aantekeningen bij dit hoofdstuk.
    const plekTekst = (a) => `${naam} ${d.hoofdstuk}${a.vers ? `:${a.vers}` : ''}`;
    const notitiesHtml = !BIJBEL_AANT_AAN ? '' : `
      <section class="bl-notities">
        <div class="bl-notities-kop"><h3>Aantekeningen</h3><button class="link-knop" data-notitie-nieuw>+ Aantekening</button></div>
        ${notities
          .map(
            (a) => `
          <div class="veeg bijbel-veeg" data-notitie-id="${veilig(a.id)}">
            <button class="veeg-actie" tabindex="-1" aria-label="Verwijder">${PRULLENBAK}<span>Verwijder</span></button>
            ${bijbelNotitieKaart(a, { plek: `<span class="bn-plek">${veilig(plekTekst(a))}</span>`, vers: versTekst(blokken, a.vers), wijzig: `data-notitie-wijzig="${veilig(a.id)}"` })}
          </div>`
          )
          .join('')}
      </section>`;

    // Onderaan: verder met het rooster van deze dag, of bladeren door de Bijbel.
    const volgende = buurHoofdstuk(d.code, d.hoofdstuk, 1, aantallen);
    const vorige = buurHoofdstuk(d.code, d.hoofdstuk, -1, aantallen);
    const knopNaar = (x, tekst, klasse) => (x ? `<button class="${klasse}" data-naar="${x.code}.${x.hoofdstuk}">${tekst}</button>` : '');
    // Grote knop zoals 'Tweede gedeelte', voor het volgende hoofdstuk.
    const grootNaar = (x, label) =>
      x
        ? `<button class="bl-verder" data-naar="${x.code}.${x.hoofdstuk}"><span>${label}</span><strong>${veilig(x.boek)} ${x.hoofdstuk}</strong><b aria-hidden="true">›</b></button>`
        : '';
    let verder = '';
    if (i >= 0 && e) {
      const v = await bijbelVoortgang();
      const na = reeks[i + 1];
      const ander = d.soort === 'ot' ? 'nt' : 'ot';
      const eersteAnder = reeks.findIndex((x) => x.soort === ander);
      if (na && na.soort === d.soort) {
        verder = `<button class="bl-verder" data-reeks="${i + 1}"><span>Verder met dit gedeelte</span><strong>${veilig(na.tekst)}</strong><b aria-hidden="true">›</b></button>`;
      } else if (dagKlaar(v, e)) {
        verder = `<div class="bl-klaar"><span aria-hidden="true">✓</span> Bijbellezing ${dagNaam} voltooid.</div>`;
      } else if (eersteAnder >= 0 && !gedeelteGelezen(v, e.d, ander)) {
        verder = `<button class="bl-verder" data-gelezen="${eersteAnder}">
            <span>Gelezen, lees het ${ander === 'nt' ? 'tweede' : 'eerste'} Bijbelgedeelte</span>
            <strong>${veilig(reeks[eersteAnder].tekst)}</strong><b aria-hidden="true">›</b>
          </button>`;
      } else {
        verder = `<button class="bl-verder bl-voltooi" data-voltooi><span>Klaar met lezen?</span><strong>Voltooi de Bijbellezing ${dagNaam}</strong><b aria-hidden="true">✓</b></button>`;
      }
      verder += grootNaar(volgende, 'Lees verder');
    } else {
      verder = grootNaar(volgende, 'Volgend hoofdstuk') + knopNaar(vorige, `‹ Vorig hoofdstuk: ${veilig(vorige?.boek ?? '')} ${vorige?.hoofdstuk ?? ''}`, 'link-knop bl-vorige');
    }
    // Onderaan altijd een kaart naar het leesplan, met je voortgang.
    const planRooster = rooster ?? (await haalBijbelRooster());
    const planKlaar = planRooster ? telKlaar(planRooster, await bijbelVoortgang()) : 0;
    const planKaart = LEESPLAN_AAN ? leesplanKaart(planKlaar) : '';
    vak.innerHTML = `
      <h2 class="bl-titel">${veilig(naam)} ${d.hoofdstuk}${bereik ? `<small>: ${veilig(bereik)}</small>` : ''}</h2>
      ${html}
      ${bereik ? '<button class="link-knop bl-heel">Lees het hele hoofdstuk</button>' : ''}
      ${notitiesHtml}
      <div class="bl-onder">${verder}${planKaart}</div>`;
    vak.scrollTop = blijf ? scroll : 0;
    if (open) schrijfNotitie(open);
  };

  // Het bewerkvak voor een aantekening, in plaats van het blok Aantekeningen.
  const schrijfNotitie = async ({ vers = '', id = null }) => {
    const { d } = nu;
    const bestaand = id ? (await bijbelAantekeningen()).find((a) => a.id === id) : null;
    const v = bestaand ? bestaand.vers : vers;
    const opnieuw = () => toon(nu.d, nu.i, nu.heel, { blijf: true });
    const plekTekst = `${boekNaam(d.code)} ${d.hoofdstuk}${v ? `:${v}` : ''}`;
    const uit = await openNotitie({
      kop: plekTekst,
      sub: bestaand?.vertaling || info.kort,
      tekst: bestaand?.tekst ?? '',
      op: bestaand?.datum,
      plaatshouder: 'Wat raakt je, wat neem je mee?',
      verwijder: Boolean(bestaand),
    });
    if (!uit) return opnieuw();
    if (uit.verwijder) await verwijderBijbelAantekening(bestaand.id);
    else {
      const nieuwId = await bewaarBijbelAantekening({ id: bestaand?.id, code: d.code, hoofdstuk: d.hoofdstuk, vers: v, tekst: uit.tekst, vertaling: bestaand?.vertaling || info.kort });
      if (uit.deel) {
        await opnieuw();
        return deelBijbelAantekening(nieuwId);
      }
      melding('Aantekening bewaard');
    }
    opnieuw();
  };

  // Verzen kiezen: tik op een vers (nog een keer tikken haalt hem weg).
  const nummers = (v) => {
    const [a, b = a] = String(v).split('-').map(Number);
    return Array.from({ length: Math.max(1, b - a + 1) }, (_, n) => a + n);
  };
  const werkKeuzeBij = () => {
    vak.querySelectorAll('.bl-vers').forEach((s) => s.classList.toggle('gekozen', nummers(s.dataset.v).some((n) => gekozen.has(n))));
    keuzeBalk.hidden = !gekozen.size;
    keuzeBalk.querySelector('span').textContent = gekozen.size ? `${boekNaam(nu.d.code)} ${nu.d.hoofdstuk}:${versLabel([...gekozen])}` : '';
  };

  vak.addEventListener('click', async (ev) => {
    const t = ev.target;
    // Naar het leesplan: eerst de lezer dicht, dan gaat de link zijn gang.
    if (t.closest('.bl-plan')) {
      ev.preventDefault();
      return sluit('#/bijbel/rooster');
    }
    const versEl = BIJBEL_AANT_AAN && t.closest('.bl-vers');
    if (versEl && !t.closest('a, button')) {
      if (window.getSelection()?.toString()) return; // tekst aan het selecteren
      const ns = nummers(versEl.dataset.v).filter((n) => n > 0);
      if (!ns.length) return;
      const weg = ns.every((n) => gekozen.has(n));
      ns.forEach((n) => (weg ? gekozen.delete(n) : gekozen.add(n)));
      // Aaneengesloten: kies je vers 3 en 5, dan hoort vers 4 er ook bij.
      if (!weg && gekozen.size > 1) {
        const lijst = [...gekozen];
        for (let n = Math.min(...lijst); n <= Math.max(...lijst); n++) gekozen.add(n);
      }
      return werkKeuzeBij();
    }
    const knop = t.closest('button');
    if (!knop) return;
    const { d, i, heel } = nu;
    if (knop.classList.contains('bl-heel')) return toon(d, i, true);
    if (knop.dataset.reeks) return toon(reeks[Number(knop.dataset.reeks)], Number(knop.dataset.reeks));
    if (knop.dataset.naar) {
      const [code, h] = knop.dataset.naar.split('.');
      return toon({ code, hoofdstuk: Number(h) }, -1);
    }
    if (knop.dataset.gelezen) {
      await markeerBijbelGelezen(e.d, [d.soort]);
      await registreerGelezenInLezer(e, d.soort, info);
      const j = Number(knop.dataset.gelezen);
      return toon(reeks[j], j);
    }
    if (knop.hasAttribute('data-voltooi')) {
      await markeerBijbelGelezen(e.d, [d.soort]);
      await registreerGelezenInLezer(e, d.soort, info);
      melding(`Bijbellezing ${dagNaam} voltooid`);
      await toon(d, i, heel, { blijf: true });
      vak.querySelector('.bl-klaar')?.scrollIntoView({ block: 'center' });
      return;
    }
    if (knop.hasAttribute('data-notitie-nieuw')) return schrijfNotitie({});
    if (knop.dataset.notitieWijzig) return schrijfNotitie({ id: knop.dataset.notitieWijzig });
  });
  // Aantekening wissen door naar links te vegen, met 'Ongedaan maken'.
  maakVeegbaar(vak, (rij) => verwijderBijbelNotitie(rij, () => toon(nu.d, nu.i, nu.heel, { blijf: true })));
  keuzeBalk.querySelector('.bl-keuze-weg').addEventListener('click', () => {
    gekozen = new Set();
    werkKeuzeBij();
  });
  keuzeBalk.querySelector('.bl-keuze-maak').addEventListener('click', () => {
    const vers = versLabel([...gekozen]);
    gekozen = new Set();
    werkKeuzeBij();
    schrijfNotitie({ vers });
  });
  laag.querySelector('.bv-sluit').addEventListener('click', () => sluit());
  laag.querySelectorAll('.bv-tab').forEach((tab) => tab.addEventListener('click', () => toon(reeks[Number(tab.dataset.i)], Number(tab.dataset.i))));
  // Andere vertaling gekozen: het venster opnieuw openen op dezelfde plek.
  laag.querySelector('.vertaling-kies')?.addEventListener('click', async () => {
    const id = await kiesVertalingVenster();
    if (id == null) return;
    kiesVertaling(id);
    const nieuw = await bijbelInfo();
    const nieuweReeks = e ? bijbelReeks(e, nieuw) : reeks;
    const plekIn = nu && nu.i >= 0 ? Math.min(nu.i, nieuweReeks.length - 1) : start;
    openBijbelLezer({ reeks: nieuweReeks, start: plekIn, los: !nu || nu.i < 0 ? { code: nu?.d.code ?? los?.code, hoofdstuk: nu?.d.hoofdstuk ?? los?.hoofdstuk } : null, e });
  });
  if (los) await toon(los, -1, false, { open: los.open ?? null });
  else if (reeks[start]) await toon(reeks[start], start);
}

// Een aantekening bij de Bijbel verwijderen (na vegen), met 'Ongedaan maken'.
async function verwijderBijbelNotitie(rij, daarna) {
  const a = (await bijbelAantekeningen()).find((x) => x.id === rij.dataset.notitieId);
  if (!a) return;
  await verwijderBijbelAantekening(a.id);
  rij.classList.add('weg');
  setTimeout(daarna, 250);
  melding('Aantekening verwijderd', {
    tekst: 'Ongedaan maken',
    actie: async () => {
      await herstelBijbelAantekening(a);
      daarna();
    },
  });
}

// De pagina De Bijbel: verder lezen waar je was, of een boek en hoofdstuk kiezen.
function bewaardTestament() {
  try {
    return localStorage.getItem('bijbelTestament') === 'nt' ? 'nt' : 'ot';
  } catch {
    return 'ot';
  }
}

// Groene kaart naar het leesplan, met een ring voor je voortgang (lezer en De Bijbel).
function leesplanKaart(klaar, extra = '') {
  const omtrek = 2 * Math.PI * 15;
  return `<a class="bl-plan${extra}" href="#/bijbel/rooster">
        <svg class="bl-plan-ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15"/><circle cx="20" cy="20" r="15" class="vol" stroke-dasharray="${(Math.max(0.02, klaar / 730) * omtrek).toFixed(1)} ${omtrek.toFixed(1)}"/></svg>
        <span><small>Bijbel in twee jaar</small><strong>Naar het leesplan</strong><em>${klaar} van 730 dagen gelezen</em></span>
        <b aria-hidden="true">›</b>
      </a>`;
}

async function toonBijbel() {
  ruimCoversOp();
  const info = await bijbelInfo().catch(() => null);
  // Zonder eigen epub: de hele Bijbel via de BasisBijbel, elk hoofdstuk in een venster.
  const aantallen = info ? await hoofdstukAantallen() : HOOFDSTUKKEN_BB;
  const plek = bijbelLeesplek();
  const boeken = BIJBELBOEKEN.filter(([c]) => aantallen[c]);
  const keuzeVertaling = info ? await vertalingKeuze(info, 'bb-kies') : '';
  // Rustige kop: de vertaling als klein knopje naast de titel (tik: kies een andere).
  const kop = `
    <header class="kop">
      ${LEESPLAN_AAN ? '<a class="terug" href="#/"><span class="pijl" aria-hidden="true">‹</span> Actueel</a>' : '<a class="terug" href="#/boeken"><span class="pijl" aria-hidden="true">‹</span> Boeken</a>'}
      <div class="bb-titelrij"><h1>${tweeKleur('De ', 'Bijbel')}</h1>${info ? keuzeVertaling : ''}</div>
    </header>`;
  const nt = Math.max(0, boeken.findIndex(([c]) => c === EERSTE_NT));
  const plekInNt = plek && boeken.findIndex(([c]) => c === plek.code) >= nt;
  const pijl = '<svg class="bb-pijl" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  // Volgorde: zoals in de Bijbel, op alfabet, of laatst gelezen (daarna de rest in Bijbelvolgorde).
  const sortering = (() => {
    try {
      return ['bijbel', 'alfabet', 'laatst'].includes(localStorage.getItem('bijbelSortering')) ? localStorage.getItem('bijbelSortering') : 'bijbel';
    } catch {
      return 'bijbel';
    }
  })();
  const gelezenOp = bijbelGelezenOp();
  const wanneer = (iso) => {
    if (!iso) return '';
    const dagen = Math.round((new Date(vandaagIso()) - new Date(iso.slice(0, 10))) / 86400000);
    return dagen <= 0 ? 'vandaag' : dagen === 1 ? 'gisteren' : new Date(iso).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });
  };
  const sorteer = (rij) => {
    if (sortering === 'alfabet') return [...rij].sort((a, b) => kaal(a[1].replace(/^\d\s*/, '')).localeCompare(kaal(b[1].replace(/^\d\s*/, ''))) || a[1].localeCompare(b[1]));
    if (sortering === 'laatst') {
      const gelezen = rij.filter(([c]) => c in gelezenOp).sort((a, b) => String(gelezenOp[b[0]]).localeCompare(String(gelezenOp[a[0]])));
      return [...gelezen, ...rij.filter(([c]) => !(c in gelezenOp))];
    }
    return rij;
  };
  const lijst = (rij) =>
    sorteer(rij)
      .map(
        ([c, naam]) => `
        <details class="bb-boek" data-code="${c}" data-zoek="${veilig(kaal(naam))}"${plek?.code === c ? ' open' : ''}>
          <summary><span>${veilig(naam)}</span>${sortering === 'laatst' && gelezenOp[c] ? `<small class="bb-wanneer">${veilig(wanneer(gelezenOp[c]))}</small>` : ''}${pijl}</summary>
          <div class="bb-hoofdstukken">${Array.from({ length: aantallen[c] }, (_, n) => `<button data-h="${n + 1}"${plek?.code === c && plek.hoofdstuk === n + 1 ? ' class="hier"' : ''}>${n + 1}</button>`).join('')}</div>
        </details>`
      )
      .join('');
  // Oude en Nieuwe Testament als twee knoppen naast elkaar; je ziet er één tegelijk.
  // Standaard het deel waar je het laatst las, anders je laatste keuze.
  let testament = plek && aantallen[plek.code] ? (plekInNt ? 'nt' : 'ot') : bewaardTestament();
  const deel = (soort, titel, rij) => `
    <div class="bb-deel" data-deel="${soort}"${soort === testament ? '' : ' hidden'}>
      <h3 class="bb-deelkop">${titel}</h3>
      <div class="bb-lijst">${lijst(rij)}</div>
    </div>`;
  const planKlaar = telKlaar((await haalBijbelRooster()) ?? [], await bijbelVoortgang());
  const aantN = (await bijbelAantekeningen()).length;
  app.innerHTML = `${kop}
    ${LEESPLAN_AAN ? leesplanKaart(planKlaar, ' bb-plan') : ''}
    ${!info ? `<p class="zacht bb-vertaling">BasisBijbel · opent in een venster · <a href="#/instellingen" class="bb-eigen">eigen Bijbel inladen</a></p>` : ''}
    ${
      plek && aantallen[plek.code]
        ? `<button class="bb-verder" data-code="${plek.code}" data-h="${plek.hoofdstuk}">
             <span>Verder lezen</span><strong>${veilig(boekNaam(plek.code))} ${plek.hoofdstuk}</strong><b aria-hidden="true">›</b>
           </button>`
        : ''
    }
    ${
      BIJBEL_AANT_AAN
        ? `<div class="bb-snel">
      <a href="#/bijbel/aantekeningen">Aantekeningen <small>${aantN}</small> <b aria-hidden="true">›</b></a>
    </div>`
        : ''
    }
    <div class="zoek-vak bb-zoek"><input type="search" id="bb-zoek" placeholder="Zoek, bijvoorbeeld Jesaja 58" autocomplete="off" enterkeyhint="search" /></div>
    <div id="bb-sprong"></div>
    <nav class="weergave bb-testament" aria-label="Kies Oude of Nieuwe Testament">
      <button data-testament="ot"${testament === 'ot' ? ' class="actief" aria-pressed="true"' : ' aria-pressed="false"'}>Oude Testament</button>
      <button data-testament="nt"${testament === 'nt' ? ' class="actief" aria-pressed="true"' : ' aria-pressed="false"'}>Nieuwe Testament</button>
    </nav>
    <div class="bb-volgorde" role="group" aria-label="Volgorde van de boeken"><span>Volgorde:</span>
      ${[['bijbel', 'Bijbel'], ['alfabet', 'A–Z'], ['laatst', 'Laatst gelezen']].map(([id, naam]) => `<button data-sorteer="${id}"${sortering === id ? ' class="aan" aria-pressed="true"' : ' aria-pressed="false"'}>${naam}</button>`).join('')}
    </div>
    ${deel('ot', 'Oude Testament', boeken.slice(0, nt))}
    ${deel('nt', 'Nieuwe Testament', boeken.slice(nt))}
    <p class="zacht klein bb-leeg" hidden>Geen boek gevonden.</p>`;
  app.querySelectorAll('[data-sorteer]').forEach((b) =>
    b.addEventListener('click', () => {
      try {
        localStorage.setItem('bijbelSortering', b.dataset.sorteer);
      } catch {
        // Niet erg.
      }
      toonBijbel();
    })
  );
  app.querySelector('.bb-titelrij .vertaling-kies')?.addEventListener('click', async () => {
    const id = await kiesVertalingVenster();
    if (id == null) return;
    kiesVertaling(id);
    toonBijbel();
  });
  const lees = (code, h) => {
    if (info) return openBijbelLezer({ los: { code, hoofdstuk: h } });
    bewaarLeesplek(code, h);
    openBijbelVenster(`${boekNaam(code)} ${h}`);
    toonBijbel();
  };
  app.querySelectorAll('[data-testament]').forEach((k) =>
    k.addEventListener('click', () => {
      testament = k.dataset.testament;
      try {
        localStorage.setItem('bijbelTestament', testament);
      } catch {
        // Geen opslag: dan alleen voor nu.
      }
      app.querySelectorAll('[data-testament]').forEach((x) => {
        x.classList.toggle('actief', x === k);
        x.setAttribute('aria-pressed', String(x === k));
      });
      app.querySelectorAll('.bb-deel').forEach((d) => (d.hidden = d.dataset.deel !== testament));
    })
  );
  // Eén boek tegelijk open.
  app.querySelectorAll('.bb-boek').forEach((d) =>
    d.addEventListener('toggle', () => {
      if (d.open && !app.querySelector('#bb-zoek').value) app.querySelectorAll('.bb-boek[open]').forEach((x) => x !== d && (x.open = false));
    })
  );
  app.querySelectorAll('.bb-hoofdstukken button').forEach((b) => b.addEventListener('click', () => lees(b.closest('.bb-boek').dataset.code, Number(b.dataset.h))));
  app.querySelector('.bb-verder')?.addEventListener('click', (e) => lees(e.currentTarget.dataset.code, Number(e.currentTarget.dataset.h)));
  app.querySelector(`.bb-boek[open]`)?.scrollIntoView({ block: 'center' });
  window.scrollTo(0, 0);

  // Zoeken: boeken filteren; met een nummer erachter ('jes 58') meteen een knop naar dat hoofdstuk.
  const veld = app.querySelector('#bb-zoek');
  veld.addEventListener('input', () => {
    const m = kaal(veld.value).match(/^(.*?)\s*(\d+)?$/);
    const woord = (m?.[1] ?? '').trim();
    const nr = Number(m?.[2]) || 0;
    // '1 kon' en '1kon': het nummer vooraan hoort bij de naam.
    const zoek = kaal(veld.value).replace(/^([1-3])\s*/, '$1 ');
    let treffers = 0;
    let eerste = null;
    app.querySelectorAll('.bb-boek').forEach((d) => {
      const raak = !zoek || d.dataset.zoek.includes(zoek) || (woord && d.dataset.zoek.startsWith(woord.replace(/^([1-3])\s*/, '$1 ')));
      d.hidden = !raak;
      if (raak) {
        treffers++;
        eerste ??= d;
      }
    });
    // Tijdens het zoeken: beide delen (met een kopje), alleen waar iets gevonden is.
    app.querySelector('.bb-testament').hidden = Boolean(zoek);
    app.querySelectorAll('.bb-deel').forEach((d) => {
      const zichtbaar = d.querySelector('.bb-boek:not([hidden])');
      d.classList.toggle('met-kop', Boolean(zoek));
      d.hidden = zoek ? !zichtbaar : d.dataset.deel !== testament;
    });
    app.querySelector('.bb-leeg').hidden = treffers > 0;
    const sprong = app.querySelector('#bb-sprong');
    const code = eerste?.dataset.code;
    if (zoek && treffers === 1) eerste.open = true;
    sprong.innerHTML =
      zoek && code && nr >= 1 && nr <= aantallen[code]
        ? `<button class="bb-verder bb-sprong-knop"><span>Lees</span><strong>${veilig(boekNaam(code))} ${nr}</strong><b aria-hidden="true">›</b></button>`
        : '';
    sprong.querySelector('button')?.addEventListener('click', () => lees(code, nr));
  });
}

// Leesplan per maand, geteld vanaf de dag waarop je begon (Maand 1 tot 24; nog niet begonnen:
// vanaf vandaag). Bovenaan een raster met alle maanden (hoe ver je in elke maand bent); daaronder
// alleen de dagen van de gekozen maand, standaard de maand waarin je nu leest.
// Tik op een dag om te lezen, op het rondje om hem (weer) af te vinken.
let lpBlok = null;
let lpStatsOpen = false;
// --- Statistieken bij het leesplan ---

const MAANDEN_NL = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const dagMaand = (iso) => (iso ? new Date(`${iso}T12:00:00`).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' }) : '');
const DAGDEEL_ZIN = { ochtend: "Je leest het vaakst 's ochtends", middag: "Je leest het vaakst 's middags", avond: "Je leest het vaakst 's avonds", nacht: "Je leest het vaakst 's nachts" };

// Woorden aanvullen voor gedeelten die je buiten de lezer afvinkte (in de vertaling die nu ingeladen is).
async function vulBijbelWoordenAan(rooster, v, stats) {
  const info = await bijbelInfo().catch(() => null);
  if (!info) return stats;
  const nieuw = {};
  let n = 0;
  for (const e of rooster) {
    for (const k of ['ot', 'nt']) {
      const sleutel = `${e.d}:${k}`;
      if (!e[k] || !v[e.d]?.[k] || stats.woorden[sleutel] || stats.gedeelten[sleutel]?.hoe === 'geluisterd') continue;
      const w = await woordenVanGedeelte(e, k, info).catch(() => 0);
      if (w) nieuw[sleutel] = w;
      if (++n >= 60) break;
    }
    if (n >= 60) break;
  }
  if (!Object.keys(nieuw).length) return stats;
  await bewaarWoorden(nieuw);
  return { ...stats, woorden: { ...stats.woorden, ...nieuw } };
}

async function bijbelStatsVoor(periode = {}) {
  const rooster = (await haalBijbelRooster()) ?? [];
  const v = await bijbelVoortgang();
  const stats = await vulBijbelWoordenAan(rooster, v, await bijbelStatistiek());
  return berekenStatistiek({ rooster, voortgang: v, stats, aantekeningen: await bijbelAantekeningen(), ...periode });
}

const getal = (n) => Number(n).toLocaleString('nl-NL');
function vertalingenRegel(st) {
  return Object.entries(st.vertalingen)
    .sort((a, b) => b[1] - a[1])
    .map(([k, n]) => `${veilig(k)} ${n}×`)
    .join(' · ');
}

function hoeBalk(st) {
  const delen = [
    ['gelezen', 'Gelezen in de app'],
    ['geluisterd', 'Geluisterd'],
    ['elders', 'Elders gelezen'],
    ['onbekend', 'Van vóór de statistieken'],
  ].filter(([k]) => st.hoe[k]);
  if (!st.gedeelten) return '';
  return `<div class="bs-balk">${delen.map(([k]) => `<i class="bs-${k}" style="flex:${st.hoe[k]}"></i>`).join('')}</div>
    <ul class="bs-legenda">${delen.map(([k, naam]) => `<li><i class="bs-${k}"></i>${naam} <strong>${st.hoe[k]}</strong></li>`).join('')}</ul>`;
}

function bijbelStatsHtml(st) {
  if (!st.start) return '<p class="zacht klein">Zodra je gaat lezen of luisteren, verschijnen hier je statistieken.</p>';
  const p = st.langstePauze;
  const regels = [
    ['Geluisterd', st.minuten ? `${getal(st.minuten)} minuten` : '—', 'Basisbijbel, via de podcast'],
    ['Gelezen', st.bladzijden ? `ongeveer ${getal(st.bladzijden)} ${st.bladzijden === 1 ? 'bladzijde' : 'bladzijden'}` : '—', st.woorden ? `${getal(st.woorden)} woorden` : 'telt zodra een vertaling is ingeladen'],
    ['Vertalingen', vertalingenRegel(st) || '—', ''],
    ['Leesdagen', `${st.leesdagen} van ${st.periodeDagen}`, `sinds ${dagMaand(st.start)}`],
    ['Even niet gelezen', st.zonderLezen ? `${st.zonderLezen} ${st.zonderLezen === 1 ? 'dag' : 'dagen'}` : 'geen dag', p ? `langste pauze ${p.dagen} ${p.dagen === 1 ? 'dag' : 'dagen'} (${p.van === p.tot ? dagMaand(p.van) : `${dagMaand(p.van)} – ${dagMaand(p.tot)}`})` : ''],
    ['Tempo', `${getal(st.perWeek)} dagen per week`, st.klaarOp ? `zo ben je rond ${new Date(`${st.klaarOp}T12:00:00`).toLocaleDateString('nl-NL', { month: 'long', year: 'numeric' })} klaar` : ''],
    ['Bijbelboeken uit', st.boekenUit.length ? st.boekenUit.map((b) => veilig(b.naam)).join(', ') : 'nog geen', ''],
    ['Aantekeningen', String(st.aantekeningen), ''],
  ];
  return `
    ${hoeBalk(st)}
    <dl class="bs-lijst">${regels.map(([k, w, z]) => `<div><dt>${k}</dt><dd>${w}${z ? `<small>${z}</small>` : ''}</dd></div>`).join('')}</dl>
    ${st.vaakst ? `<p class="zacht klein bs-moment">${DAGDEEL_ZIN[st.vaakst]}.</p>` : ''}
    ${st.hoe.onbekend ? `<div class="bs-achteraf"><p>Hoe deed je de ${st.hoe.onbekend} gedeelten van vóór de statistieken?</p><div><button class="tweede-knop" data-achteraf="geluisterd">Geluisterd</button><button class="tweede-knop" data-achteraf="elders">Gelezen</button></div><small>Bij geluisterd telt de lengte van de podcast mee in je minuten.</small></div>` : ''}`;
}

// Het maandoverzicht: wat je in een maand las en luisterde, met een aanmoediging.
async function toonBijbelMaand(jaarMaand) {
  const [j, m] = jaarMaand.split('-').map(Number);
  const laatste = new Date(j, m, 0).getDate();
  const st = await bijbelStatsVoor({ van: `${jaarMaand}-01`, tot: `${jaarMaand}-${String(laatste).padStart(2, '0')}` });
  const lopend = jaarMaand === vandaagIso().slice(0, 7);
  const laag = document.createElement('div');
  laag.className = 'bijbel-venster bm-venster';
  laag.innerHTML = `
    <div class="bv-kop"><button class="bv-sluit" aria-label="Sluiten">×</button><strong>Je Bijbelmaand</strong><span></span></div>
    <div class="bm-inhoud">
      <p class="bm-label">De Bijbel in twee jaar</p>
      <h2 class="bm-titel">${MAANDEN_NL[m - 1]} ${j}${lopend ? '<small>tot nu toe</small>' : ''}</h2>
      <div class="bm-groot"><strong>${st.dagen}</strong><span>${st.dagen === 1 ? 'dag' : 'dagen'} van het leesplan gelezen</span></div>
      <div class="tegels bm-tegels">
        <div class="tegel"><strong>${getal(st.minuten)}</strong><span>minuten geluisterd</span></div>
        <div class="tegel"><strong>${getal(st.bladzijden)}</strong><span>bladzijden gelezen</span></div>
        <div class="tegel"><strong>${st.leesdagen}</strong><span>van ${st.periodeDagen || laatste} dagen gelezen</span></div>
      </div>
      ${hoeBalk(st)}
      ${vertalingenRegel(st) ? `<p class="bm-regel"><span>Vertalingen</span>${vertalingenRegel(st)}</p>` : ''}
      ${st.boekenUit.length ? `<p class="bm-regel"><span>Helemaal uit</span>${st.boekenUit.map((b) => veilig(b.naam)).join(', ')}</p>` : ''}
      ${st.zonderLezen ? `<p class="bm-regel"><span>Even niet gelezen</span>${st.zonderLezen} ${st.zonderLezen === 1 ? 'dag' : 'dagen'}</p>` : ''}
      ${st.aantekeningen ? `<p class="bm-regel"><span>Aantekeningen</span>${st.aantekeningen}</p>` : ''}
      <div class="bm-aanmoediging">${veilig(maandAanmoediging(st))}</div>
      <a class="hoofdknop bm-verder" href="#/bijbel/rooster">Naar het leesplan</a>
    </div>`;
  const sluit = vensterGeschiedenis(laag, () => {
    laag.remove();
    document.body.classList.remove('venster-open');
  });
  document.body.append(laag);
  document.body.classList.add('venster-open');
  laag.querySelector('.bv-sluit').addEventListener('click', () => sluit());
  laag.querySelector('.bm-verder').addEventListener('click', (ev) => {
    ev.preventDefault();
    sluit(location.hash === '#/bijbel/rooster' ? '' : '#/bijbel/rooster');
  });
}

// Eén keer per nieuwe maand het overzicht van de vorige maand, als je toen iets las of luisterde.
async function bijbelMaandVanzelf() {
  const vandaag = vandaagIso();
  const d = new Date(`${vandaag.slice(0, 7)}-01T12:00:00`);
  d.setMonth(d.getMonth() - 1);
  const vorige = vandaagIso(d).slice(0, 7);
  let gezien = '';
  try {
    gezien = localStorage.getItem('bijbelMaandGezien') || '';
  } catch {
    return false;
  }
  if (gezien >= vorige) return false;
  const v = await bijbelVoortgang();
  const begin = startDatum(v);
  const zet = () => {
    try {
      localStorage.setItem('bijbelMaandGezien', vorige);
    } catch {
      // Niet erg.
    }
  };
  // Nog niet begonnen, of pas deze maand begonnen: niets te laten zien.
  if (!Object.keys(v).length || begin.slice(0, 7) > vorige) {
    if (begin.slice(0, 7) >= vandaag.slice(0, 7)) zet();
    return false;
  }
  zet();
  await toonBijbelMaand(vorige);
  return true;
}

async function toonBijbelRooster(blijf = false) {
  const scroll = window.scrollY;
  ruimCoversOp();
  const rooster = (await haalBijbelRooster()) ?? [];
  const v = await bijbelVoortgang();
  // Op dagen, niet op de kalender: 'nu' is de dag die je nu leest (of vandaag hebt voltooid).
  const nu = huidigeDag(rooster, v);
  const vandaagDag = nu.dag;
  const klaar = telKlaar(rooster, v);
  const procent = Math.round((klaar / 730) * 1000) / 10;
  const maanden = leesplanMaanden(startDatum(v), rooster.length);
  const st = await bijbelStatsVoor();
  const statsKort = st.start ? [st.minuten ? `${getal(st.minuten)} min geluisterd` : '', st.bladzijden ? `± ${getal(st.bladzijden)} blz gelezen` : ''].filter(Boolean).join(' · ') || `sinds ${dagMaand(st.start)}` : '';
  const blokVan = (d) => Math.max(0, maanden.findIndex((m) => d >= m.van && d <= m.tot));
  const blokken = maanden.length;
  if (!blijf || lpBlok === null) lpBlok = blokVan(vandaagDag);
  let raster = '';
  maanden.forEach((m, b) => {
    if (b % 12 === 0) raster += `${b ? '</div>' : ''}<span class="lp-jaar">Jaar ${b / 12 + 1}</span><div class="lp-raster">`;
    const dagen = rooster.slice(m.van - 1, m.tot);
    const af = dagen.filter((e) => dagKlaar(v, e)).length;
    raster += `<button class="lp-blok${b === lpBlok ? ' gekozen' : ''}${b === blokVan(vandaagDag) ? ' nu' : ''}${af === dagen.length ? ' vol' : ''}" data-blok="${b}" aria-label="Maand ${m.nr}, dag ${m.van} tot ${m.tot}">
        <span>${m.nr}</span><i style="height:${Math.round((af / dagen.length) * 100)}%"></i>
      </button>`;
  });
  raster += '</div>';
  const gekozen = maanden[lpBlok];
  const rijen = rooster
    .slice(gekozen.van - 1, gekozen.tot)
    .map((e) => {
      const af = dagKlaar(v, e);
      const half = !af && (v[e.d]?.ot || v[e.d]?.nt);
      return `
      <div class="lp-dag${af ? ' klaar' : half ? ' half' : ''}${e.d === vandaagDag ? ' vandaag' : ''}" id="lp-${e.d}">
        <button class="lp-vink" data-vink="${e.d}" aria-label="${af ? 'Dag ' + e.d + ' niet gelezen' : 'Dag ' + e.d + ' gelezen'}">${af ? '✓' : half ? '½' : ''}</button>
        <button class="lp-open" data-dag="${e.d}">
          <span class="lp-datum">Dag ${e.d}${e.d === vandaagDag ? (nu.klaar ? ' · vandaag gelezen' : ' · nu aan de beurt') : ''}</span>
          <span class="lp-delen">${veilig([e.ot, e.nt].filter(Boolean).join(' · '))}</span>
        </button>
      </div>`;
    })
    .join('');
  app.innerHTML = `
    <header class="kop">
      <a class="terug" href="#/bijbel"><span class="pijl" aria-hidden="true">‹</span> De Bijbel</a>
      <h1>${tweeKleur('Lees', 'plan')}</h1>
    </header>
    <p class="zacht lp-intro">De Bijbel in twee jaar, met Groot Nieuws Radio: 730 dagen, elke dag een gedeelte uit het Oude en het Nieuwe Testament. Je leest in je eigen tempo; mis je een dag, dan ga je gewoon verder waar je was.</p>
    <div class="tegels lp-tegels">
      <div class="tegel"><strong>${klaar}</strong><span>van 730 gelezen</span></div>
      <div class="tegel"><strong>${procent.toLocaleString('nl-NL')}<small>%</small></strong><span>van de Bijbel</span></div>
      <div class="tegel"><strong>${730 - klaar}</strong><span>dagen te gaan</span></div>
    </div>
    <details class="lp-stats"${lpStatsOpen ? ' open' : ''}>
      <summary><h3 class="lp-maand">Statistieken</h3><span class="zacht klein">${statsKort}</span></summary>
      ${bijbelStatsHtml(st)}
      <button class="tweede-knop lp-maandknop">Je Bijbelmaand ${MAANDEN_NL[new Date().getMonth()]} ›</button>
    </details>
    <div class="lp-raster-kop"><h3 class="lp-maand">Per maand</h3><span class="zacht klein">${klaar ? 'vanaf je eerste leesdag' : 'begint als je gaat lezen'}</span></div>
    ${raster}
    <div class="lp-blokkop">
      <button class="lp-pijl" data-stap="-1" aria-label="Vorige maand"${lpBlok === 0 ? ' disabled' : ''}>‹</button>
      <h3>Maand ${gekozen.nr}<small>Dag ${gekozen.van} – ${gekozen.tot}</small></h3>
      <button class="lp-pijl" data-stap="1" aria-label="Volgende maand"${lpBlok >= blokken - 1 ? ' disabled' : ''}>›</button>
    </div>
    ${lpBlok !== blokVan(vandaagDag) ? `<button class="link-knop lp-naar-vandaag">Terug naar dag ${vandaagDag}</button>` : ''}
    <div class="lp-lijst"><div class="lp-groep">${rijen}</div></div>`;
  const kiesBlok = (b) => {
    lpBlok = Math.max(0, Math.min(blokken - 1, b));
    toonBijbelRooster(true).then(() => app.querySelector('.lp-blokkop')?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  };
  app.querySelectorAll('[data-blok]').forEach((k) => k.addEventListener('click', () => kiesBlok(Number(k.dataset.blok))));
  app.querySelectorAll('[data-stap]').forEach((k) => k.addEventListener('click', () => kiesBlok(lpBlok + Number(k.dataset.stap))));
  app.querySelector('.lp-naar-vandaag')?.addEventListener('click', () => kiesBlok(blokVan(vandaagDag)));
  app.querySelector('.lp-stats').addEventListener('toggle', (ev) => (lpStatsOpen = ev.currentTarget.open));
  app.querySelectorAll('[data-achteraf]').forEach((k) =>
    k.addEventListener('click', async () => {
      await zetOnbekend(rooster, v, k.dataset.achteraf);
      lpStatsOpen = true;
      toonBijbelRooster(true);
    })
  );
  app.querySelector('.lp-maandknop').addEventListener('click', () => toonBijbelMaand(vandaagIso().slice(0, 7)));
  // Na het wisselen van scherm zet de app de pagina bovenaan; daarna pas naar de juiste plek.
  setTimeout(() => {
    if (blijf) window.scrollTo(0, scroll);
    else if (vandaagDag - gekozen.van > 4) document.getElementById(`lp-${vandaagDag}`)?.scrollIntoView({ block: 'center' });
  }, 60);
  app.querySelector('.lp-lijst').addEventListener('click', async (ev) => {
    const vink = ev.target.closest('[data-vink]');
    if (vink) {
      const e = rooster[Number(vink.dataset.vink) - 1];
      const soorten = ['ot', 'nt'].filter((k) => e[k]);
      const aan = !dagKlaar(await bijbelVoortgang(), e);
      await markeerBijbelGelezen(e.d, soorten, aan);
      await registreerBijbel(e.d, soorten, { aan, hoe: hoeAfgevinkt(await bijbelStatistiek(), e) }).catch(() => {});
      return toonBijbelRooster(true);
    }
    const open = ev.target.closest('[data-dag]');
    if (!open) return;
    const info = await bijbelInfo().catch(() => null);
    const e = rooster[Number(open.dataset.dag) - 1];
    if (!info) return openBijbelVenster(e.ot || e.nt);
    openBijbelLezer({ reeks: bijbelReeks(e, info), start: 0, e });
  });
}

// Al je aantekeningen bij de Bijbel, in de volgorde van de Bijbel, met zoeken.
async function toonBijbelAantekeningen() {
  ruimCoversOp();
  // Volgorde: zoals in de Bijbel, op alfabet van het Bijbelboek, of de nieuwste eerst.
  let baSort = 'bijbel';
  try {
    baSort = ['bijbel', 'alfabet', 'nieuwste'].includes(localStorage.getItem('bijbelAantSortering')) ? localStorage.getItem('bijbelAantSortering') : 'bijbel';
  } catch {
    // Dan de Bijbelvolgorde.
  }
  const opBijbel = sorteerAantekeningen(await bijbelAantekeningen());
  const lijst =
    baSort === 'alfabet'
      ? [...opBijbel].sort((a, b) => kaal(boekNaam(a.code).replace(/^\d\s*/, '')).localeCompare(kaal(boekNaam(b.code).replace(/^\d\s*/, ''))) || boekNaam(a.code).localeCompare(boekNaam(b.code)))
      : baSort === 'nieuwste'
        ? [...opBijbel].sort((a, b) => String(b.gewijzigd || b.datum).localeCompare(String(a.gewijzigd || a.datum)))
        : opBijbel;
  // Het vers zelf boven elke aantekening (uit de ingeladen Bijbel, als die er is).
  const hoofdstukken = {};
  if (await bijbelInfo().catch(() => null))
    await Promise.all(
      [...new Set(lijst.filter((a) => a.vers).map((a) => `${a.code}.${a.hoofdstuk}`))].map(async (k) => {
        const [c, h] = k.split('.');
        hoofdstukken[k] = await bijbelHoofdstuk(c, Number(h)).catch(() => null);
      })
    );
  const zoekterm = document.getElementById('ba-zoek')?.value ?? '';
  let boek = '';
  const kaarten = lijst
    .map((a) => {
      const naam = boekNaam(a.code);
      const kop = baSort !== 'nieuwste' && naam !== boek ? `<h3 class="ba-boek">${veilig(naam)}</h3>` : '';
      boek = naam;
      return `${kop}
        <div class="veeg bijbel-veeg" data-notitie-id="${veilig(a.id)}" data-zoek="${veilig(kaal(`${naam} ${a.hoofdstuk} ${zonderOpmaak(a.tekst)}`))}">
        <button class="veeg-actie" tabindex="-1" aria-label="Verwijder">${PRULLENBAK}<span>Verwijder</span></button>
        ${bijbelNotitieKaart(a, {
          plek: `<button class="bn-plek ba-plek" data-code="${a.code}" data-h="${a.hoofdstuk}">${veilig(naam)} ${a.hoofdstuk}${a.vers ? `:${veilig(a.vers)}` : ''} <b aria-hidden="true">›</b></button>`,
          vers: versTekst(hoofdstukken[`${a.code}.${a.hoofdstuk}`], a.vers),
          wijzig: `data-wijzig="${veilig(a.id)}" data-code="${a.code}" data-h="${a.hoofdstuk}"`,
        })}
        </div>`;
    })
    .join('');
  // Via Boeken › Aantekeningen: dezelfde kop met de balk Boeken | Schrijvers | Aantekeningen,
  // zodat de pagina niet verspringt als je naar Bijbel wisselt.
  const viaBoeken = bijbelAantVanProfiel && aantVanBoeken;
  app.innerHTML = `
    ${viaBoeken ? `<header class="kop boeken-kop"><h1><span class="naam-nu">Aantekeningen</span><span class="naam-proef">${tweeKleur('Aan', 'tekeningen')}</span></h1>${weergaveKeuze('aantekeningen')}</header>` : `<header class="kop">
      <a class="terug" href="${bijbelAantVanProfiel ? (aantVanBoeken ? '#/aantekeningen' : '#/profiel') : '#/bijbel'}"><span class="pijl" aria-hidden="true">‹</span> ${bijbelAantVanProfiel ? (aantVanBoeken ? 'Aantekeningen' : 'Profiel') : 'De Bijbel'}</a>
      <h1>${tweeKleur('Aan', 'tekeningen')}</h1>
    </header>`}
    ${aantKeuze('bijbel')}
    ${
      lijst.length
        ? `<p class="zacht">${lijst.length === 1 ? 'Eén aantekening' : `${lijst.length} aantekeningen`} bij de Bijbel.</p>
           ${lijst.length > 1 ? `<div class="bb-sorteer" role="group" aria-label="Volgorde">${[['bijbel', 'Bijbel'], ['alfabet', 'A–Z'], ['nieuwste', 'Nieuwste']].map(([k, v]) => `<button data-ba-sorteer="${k}"${k === baSort ? ' class="aan" aria-pressed="true"' : ' aria-pressed="false"'}>${v}</button>`).join('')}</div>` : ''}
           ${lijst.length >= 6 ? `<div class="zoek-vak bb-zoek"><input type="search" id="ba-zoek" placeholder="Zoek in je aantekeningen" value="${veilig(zoekterm)}" autocomplete="off" /></div>` : ''}
           <div class="ba-lijst">${kaarten}</div>
           <p class="zacht klein ba-leeg" hidden>Niets gevonden.</p>`
        : '<section class="blok"><p>Nog geen aantekeningen. Tik in de Bijbel op een vers, of kies onderaan een hoofdstuk <b>+ Aantekening</b>.</p></section>'
    }`;
  app.querySelectorAll('[data-ba-sorteer]').forEach((k) =>
    k.addEventListener('click', () => {
      try {
        localStorage.setItem('bijbelAantSortering', k.dataset.baSorteer);
      } catch {
        // Niet erg.
      }
      toonBijbelAantekeningen();
    })
  );
  const filter = () => {
    const q = kaal(app.querySelector('#ba-zoek')?.value ?? '');
    let n = 0;
    app.querySelectorAll('.ba-lijst .bijbel-veeg').forEach((k) => {
      k.hidden = Boolean(q) && !k.dataset.zoek.includes(q);
      if (!k.hidden) n++;
    });
    app.querySelectorAll('.ba-boek').forEach((h) => {
      let x = h.nextElementSibling;
      let zichtbaar = false;
      while (x && !x.classList.contains('ba-boek')) {
        if (!x.hidden) zichtbaar = true;
        x = x.nextElementSibling;
      }
      h.hidden = !zichtbaar;
    });
    const leeg = app.querySelector('.ba-leeg');
    if (leeg) leeg.hidden = n > 0;
  };
  const baLijst = app.querySelector('.ba-lijst');
  if (baLijst) maakVeegbaar(baLijst, (rij) => verwijderBijbelNotitie(rij, toonBijbelAantekeningen));
  app.querySelector('#ba-zoek')?.addEventListener('input', filter);
  filter();
  app.querySelector('.ba-lijst')?.addEventListener('click', (ev) => {
    const k = ev.target.closest('[data-code]');
    if (!k) return;
    openBijbelLezer({ los: { code: k.dataset.code, hoofdstuk: Number(k.dataset.h), open: k.dataset.wijzig ? { id: k.dataset.wijzig } : null } });
  });
}

// Instellingen: eigen Bijbel (epub) inladen of verwijderen. Alleen op deze telefoon.
async function tekenBijbelInstelling() {
  const vak = document.getElementById('bijbel-inst');
  if (!vak) return;
  const info = await bijbelInfo();
  const alle = await bijbelVertalingen();
  const nuLabel = document.getElementById('bijbel-nu');
  if (nuLabel) nuLabel.textContent = alle.map((v) => v.kort).join(' · ');
  vak.innerHTML = info
    ? `<ul class="bv-lijst">${alle
        .map(
          (v) => `<li class="${v.id === info.id ? 'aan' : ''}">
            <button class="bv-lijst-kies" data-vertaling="${veilig(v.id)}" aria-pressed="${v.id === info.id}">
              <b>${veilig(v.kort)}</b><span>${veilig(v.titel)}<small>${v.hoofdstukken} hoofdstukken${v.id === info.id ? ' · hierin lees je nu' : alle.length > 1 ? ' · tik om hierin te lezen' : ''}</small></span>
            </button>
            <button class="bv-lijst-weg" data-weg="${veilig(v.id)}" aria-label="Verwijder ${veilig(v.kort)}">${PRULLENBAK}</button>
          </li>`
        )
        .join('')}</ul>
       <label class="tweede-knop bestand-knop">+ Vertaling toevoegen<input type="file" id="bijbel-bestand" accept=".epub,application/epub+zip" hidden /></label>
       <p class="zacht klein">Via Open de Bijbel (of De Bijbel bovenaan Mijn boeken) lees je in de gekozen vertaling; in de lezer wissel je bovenaan. De tekst staat alleen op deze telefoon: niet in de backup en niet online; na een nieuwe telefoon laad je de bestanden opnieuw in.</p>
       <p><a class="link-knop" href="#/bijbel">Open de Bijbel ›</a></p>`
    : `<p>Heb je een Bijbel als e-book (epub, zonder kopieerbeveiliging)? Laad hem hier in, dan lees je de Bijbel in de app zelf. Anders opent de BasisBijbel in een venster. Later kun je er meer vertalingen bij zetten.</p>
       <p class="zacht klein">De tekst blijft op deze telefoon: niet in de backup, niet online.</p>
       <label class="tweede-knop bestand-knop">Kies epub-bestand<input type="file" id="bijbel-bestand" accept=".epub,application/epub+zip" hidden /></label>`;
  vak.querySelectorAll('[data-vertaling]').forEach((k) =>
    k.addEventListener('click', async () => {
      kiesVertaling(k.dataset.vertaling);
      await tekenBijbelInstelling();
    })
  );
  vak.querySelectorAll('[data-weg]').forEach((k) =>
    k.addEventListener('click', async () => {
      const v = alle.find((x) => x.id === k.dataset.weg);
      if (!v || !confirm(`${v.kort} uit de app verwijderen? Je aantekeningen blijven staan. Je kunt het bestand later opnieuw inladen.`)) return;
      await verwijderBijbel(v.id);
      await tekenBijbelInstelling();
    })
  );
  vak.insertAdjacentHTML('beforeend', '<p class="zacht klein" id="bijbel-voortgang" hidden></p>');
  vak.querySelector('#bijbel-bestand')?.addEventListener('change', async (e) => {
    const bestand = e.target.files?.[0];
    e.target.value = '';
    if (!bestand) return;
    const status = document.getElementById('bijbel-voortgang');
    status.hidden = false;
    status.textContent = 'Bijbel inlezen…';
    try {
      const uit = await laadBijbel(await bestand.arrayBuffer(), (n, totaal) => {
        status.textContent = `Bijbel inlezen… ${Math.round((n / totaal) * 100)}%`;
      });
      melding(`${uit.titel} staat in de app${(await bijbelVertalingen()).length > 1 ? '; je leest nu hierin' : ''}.`);
      await tekenBijbelInstelling();
    } catch (fout) {
      status.textContent = `Dat lukte niet: ${fout?.message || 'onbekende fout'} Heeft het bestand misschien kopieerbeveiliging?`;
    }
  });

}

// De speler: één geluid voor de hele app, zodat het doorspeelt als je naar een andere pagina gaat.
// Waar je was, wordt per dag onthouden.
const bijbelAudio = new Audio();
bijbelAudio.preload = 'none';
const bijbelSpeelt = (dag) => bijbelAudio.dataset.dag === String(dag) && !bijbelAudio.paused;
function bijbelPlek() {
  try {
    return JSON.parse(localStorage.getItem('bijbelPlek') || 'null');
  } catch {
    return null;
  }
}
function bewaarBijbelPlek(dag, t) {
  try {
    localStorage.setItem('bijbelPlek', JSON.stringify({ dag, t: Math.floor(t) }));
  } catch {
    // Niet erg.
  }
}
function speelBijbel(e) {
  if (bijbelAudio.dataset.dag !== String(e.d)) {
    bewaarGehoord();
    bijbelVorigeTijd = null;
    bijbelAudio.src = e.a;
    bijbelAudio.dataset.dag = String(e.d);
    const plek = bijbelPlek();
    if (plek?.dag === e.d && plek.t > 5) bijbelAudio.addEventListener('loadedmetadata', () => (bijbelAudio.currentTime = plek.t - 3), { once: true });
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: `Dag ${e.d}: ${e.ot} · ${e.nt}`, artist: 'Bijbelpodcast', album: 'De Bijbel in twee jaar' });
    }
  }
  if (bijbelAudio.paused) bijbelAudio.play().catch(() => {});
  else bijbelAudio.pause();
}
function werkBijbelSpelerBij() {
  const kaart = document.querySelector(`.bijbel-kaart[data-dag="${bijbelAudio.dataset.dag}"]`);
  document.querySelectorAll('.bijbel-kaart .bk-speel').forEach((k) => (k.textContent = '▶'));
  if (!kaart) return;
  const knop = kaart.querySelector('.bk-speel');
  if (knop) knop.textContent = bijbelAudio.paused ? '▶' : '❚❚';
  const duur = bijbelAudio.duration;
  if (!Number.isFinite(duur) || !duur) return;
  kaart.querySelector('.bk-balk i')?.style.setProperty('width', `${(bijbelAudio.currentTime / duur) * 100}%`);
  const rest = Math.max(0, Math.round(duur - bijbelAudio.currentTime));
  const tekst = kaart.querySelector('.bk-tekst');
  if (tekst) tekst.textContent = `${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')} te gaan`;
}
let bijbelLaatstBewaard = 0;
// Geluisterde tijd bijhouden: alleen gewoon doorspelen telt (geen sprongen vooruit).
let bijbelVorigeTijd = null;
let bijbelGehoord = 0;
function bewaarGehoord() {
  const dag = Number(bijbelAudio.dataset.dag);
  if (bijbelGehoord >= 1 && dag) telGeluisterd(dag, bijbelGehoord).catch(() => {});
  bijbelGehoord = 0;
}
bijbelAudio.addEventListener('timeupdate', () => {
  const t = bijbelAudio.currentTime;
  if (!bijbelAudio.paused && bijbelVorigeTijd != null) {
    const stap = t - bijbelVorigeTijd;
    if (stap > 0 && stap < 2) bijbelGehoord += stap;
  }
  bijbelVorigeTijd = t;
  if (bijbelGehoord >= 30) bewaarGehoord();
  werkBijbelSpelerBij();
  if (Date.now() - bijbelLaatstBewaard > 5000) {
    bijbelLaatstBewaard = Date.now();
    bewaarBijbelPlek(Number(bijbelAudio.dataset.dag), bijbelAudio.currentTime);
  }
});
['play', 'pause'].forEach((n) => bijbelAudio.addEventListener(n, werkBijbelSpelerBij));
document.addEventListener('visibilitychange', () => document.hidden && bewaarGehoord());
['pause', 'ended'].forEach((n) => bijbelAudio.addEventListener(n, () => {
  bewaarGehoord();
  bijbelVorigeTijd = null;
}));
bijbelAudio.addEventListener('seeking', () => (bijbelVorigeTijd = null));
bijbelAudio.addEventListener('pause', () => bewaarBijbelPlek(Number(bijbelAudio.dataset.dag), bijbelAudio.currentTime));
bijbelAudio.addEventListener('ended', () => bewaarBijbelPlek(Number(bijbelAudio.dataset.dag), 0));
// Podcast helemaal beluisterd: de knop om af te vinken licht op.
bijbelAudio.addEventListener('ended', () => {
  const knop = document.querySelector(`.bijbel-kaart[data-dag="${bijbelAudio.dataset.dag}"] .bk-vink`);
  if (knop) {
    knop.textContent = '✓ Geluisterd? Vink dag af';
    knop.classList.add('licht-op');
  }
});

// Schrijversinformatie (tekst en foto) op de achtergrond aanvullen: kort na het openen een
// groepje, en opnieuw als je de app na een paar uur weer voor je haalt. Wie nog niets heeft,
// komt elke week opnieuw aan de beurt.
let schrijversLaatst = 0;
function schrijversBijwerken() {
  if (Date.now() - schrijversLaatst < 3 * 3600000 || !navigator.onLine) return;
  schrijversLaatst = Date.now();
  setTimeout(async () => {
    const namen = sorteerSchrijvers(schrijversUit(await alleBoeken()), 'boeken').map((x) => x.naam);
    await schrijversAanvullen(namen).catch(() => 0);
  }, 8000);
}
schrijversBijwerken();
wrappedVoorbereiden();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    schrijversBijwerken();
    wrappedVoorbereiden();
  }
});

wrappedOpenen()
  .catch(() => false)
  .then(async (open) => {
    // Het startscherm gaat pas weg als Actueel er staat (dan weet het waar de kop is).
    Promise.resolve(open ? null : route()).finally(startschermWeg);
    // Wat is nieuw: één keer per ronde, alleen voor wie al boeken heeft, alleen op Actueel,
    // en niet als Boeken Wrapped net vanzelf openging.
    if (open) return;
    // In januari eerst de vraag naar een nieuw leesdoel; Wat is nieuw komt dan een volgende keer.
    let doelJaar = '';
    try {
      const leesdoelen = (await haalProfiel())?.leesdoelen;
      doelJaar = moetDoelVragen(new Date(), leesdoelen, localStorage.getItem('leesdoelGevraagd') || '');
    } catch {
      doelJaar = '';
    }
    if (doelJaar) return setTimeout(() => vraagLeesdoel(doelJaar).catch(() => {}), 2500);
    // Anders, aan het begin van een nieuwe maand: het overzicht van je Bijbelmaand.
    if (!moetWatIsNieuwTonen(localStorage)) {
      return setTimeout(() => {
        if (LEESPLAN_AAN && ['', '#/'].includes(location.hash) && !document.querySelector('.wn-laag, .bijbel-venster')) bijbelMaandVanzelf().catch(() => {});
      }, 1500);
    }
    setTimeout(async () => {
      if (!['', '#/'].includes(location.hash) || document.querySelector('.wn-laag')) return;
      if ((await alleBoeken()).length) toonWatIsNieuw(localStorage, { app: 'Uitgelezen', schermen: teTonenSchermen(localStorage) });
    }, 1200);
  });

