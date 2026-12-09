import { vindDubbel, kaal, eersteAuteur } from './dubbel.js';
import { kbOpIsbn, kbZoek, kbOrigineel, kbBoekenVan } from './kb.js';

// Boekgegevens ophalen bij Open Library en Google Books (gratis).

// Eigen, gratis Google-sleutel (met toestemming, 23 okt 2026). Hij werkt alleen
// vanaf https://wfrd1978.github.io en alleen voor de Books API, dus openbaar zichtbaar is geen
// probleem. Zonder sleutel deel je de daglimiet met iedereen en krijg je vaak geen antwoord.
const GOOGLE_SLEUTEL = 'AIzaSyBqtajJfZxGfc6wMAAYVOsIDOoUjaexDq4';

// country=NL: Google wil weten voor welk land de gegevens zijn.
function googleUrl(zoekvraag, extra = '') {
  return `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(zoekvraag)}${extra}&country=NL&key=${GOOGLE_SLEUTEL}`;
}

const WACHTTIJD = 10000;

// Alleen een echt Open Library-adres ('/works/OL123W', '/authors/OL45A') achter openlibrary.org
// plakken; iets anders zou de vraag naar een andere site kunnen sturen.
function olPad(sleutel) {
  return /^\/(works|authors|books)\/OL\d+[WAM]$/.test(String(sleutel ?? '')) ? sleutel : '';
}

// --- Zuinig met Google ---
// De sleutel mag 1.000 vragen per dag doen. De teller gaat op nul om middernacht in
// Californië (in Nederland 9:00 of 10:00). Het werk op de achtergrond mag er hooguit 600
// gebruiken, zodat er altijd genoeg overblijft om boeken te zoeken en toe te voegen.
const ACHTERGROND_BUDGET = 600;

function googleDag(nu = new Date()) {
  return nu.toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
}

function leesTeller() {
  try {
    const teller = JSON.parse(localStorage.getItem('googleTeller') || 'null');
    if (teller?.dag === googleDag()) return teller;
  } catch {
    // Geen opslag: dan tellen we vanaf nul.
  }
  return { dag: googleDag(), n: 0, op: false };
}

function bewaarTeller(teller) {
  try {
    localStorage.setItem('googleTeller', JSON.stringify(teller));
  } catch {
    // Niet erg; dan is de telling minder precies.
  }
}

// Wanneer Google weer vragen aanneemt: de eerstvolgende middernacht in Californië.
export function googleWeerOm(nu = new Date()) {
  const [uur, minuut] = nu
    .toLocaleTimeString('en-GB', { timeZone: 'America/Los_Angeles', hour12: false })
    .split(':')
    .map(Number);
  return new Date(nu.getTime() + ((24 - uur) * 60 - minuut) * 60000);
}

export function googleStand() {
  const { n, op } = leesTeller();
  return { gebruikt: n, op, achtergrondMag: !op && n < ACHTERGROND_BUDGET };
}

function daglimietFout() {
  return Object.assign(new Error('Google: daglimiet bereikt'), { status: 429, daglimiet: true });
}

async function haalJson(url) {
  const google = url.startsWith('https://www.googleapis.com/');
  const teller = google ? leesTeller() : null;
  // Daglimiet bereikt: niet eens meer vragen, dat scheelt wachten.
  if (teller?.op) throw daglimietFout();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), WACHTTIJD);
  try {
    if (teller) bewaarTeller({ ...teller, n: teller.n + 1 });
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) {
      if (google && res.status === 429) {
        const tekst = await res.text().catch(() => '');
        // Google zegt erbij of het om de limiet per dag of per minuut gaat.
        if (/per day/i.test(tekst)) {
          bewaarTeller({ ...leesTeller(), op: true });
          throw daglimietFout();
        }
      }
      throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status });
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

// Een werk heeft vaak tientallen ISBN's (alle vertalingen). Kies bij voorkeur een Nederlandse.
function kiesIsbn(isbns = []) {
  const dertien = isbns.filter((i) => i.length === 13);
  return (
    dertien.find((i) => i.startsWith('97890') || i.startsWith('97894')) ||
    dertien[0] ||
    isbns[0] ||
    ''
  );
}

const TAAL = { dut: 'nl', eng: 'en', ger: 'de', fre: 'fr' };

// Met lang=nl geeft Open Library waar mogelijk de Nederlandse uitgave mee.
// 'zoekvraag' is vrije tekst, of los titel en auteur voor een preciezere zoekopdracht.
async function zoekOpenLibrary(zoekvraag, limiet = 10) {
  const velden = [
    'key,title,author_name,isbn,cover_i,first_publish_year,number_of_pages_median,language,subject',
    'editions,editions.title,editions.isbn,editions.cover_i,editions.language,editions.publisher',
  ].join(',');
  const vraag =
    typeof zoekvraag === 'string'
      ? `q=${encodeURIComponent(zoekvraag)}`
      : zoekvraag.isbn
        ? `isbn=${encodeURIComponent(zoekvraag.isbn)}`
        : `title=${encodeURIComponent(zoekvraag.titel)}${zoekvraag.auteur ? `&author=${encodeURIComponent(zoekvraag.auteur)}` : ''}`;
  const url = `https://openlibrary.org/search.json?${vraag}&lang=nl&limit=${limiet}&fields=${velden}`;
  const data = await haalJson(url);
  return (data.docs ?? []).map((d) => {
    const uitgave = d.editions?.docs?.[0] ?? {};
    const cover = uitgave.cover_i || d.cover_i;
    const talen = uitgave.language ?? (d.language?.length === 1 ? d.language : []);
    return {
      werk: d.key,
      titel: uitgave.title || d.title,
      auteurs: d.author_name ?? [],
      isbn: kiesIsbn(uitgave.isbn ?? d.isbn),
      coverUrl: cover ? `https://covers.openlibrary.org/b/id/${cover}-M.jpg` : '',
      uitgever: uitgave.publisher?.[0] ?? '',
      jaar: d.first_publish_year ?? null,
      paginas: d.number_of_pages_median ?? null,
      taal: TAAL[talen[0]] ?? '',
      // Alleen voor het categorievoorstel; wordt niet bewaard.
      onderwerpen: (d.subject ?? []).slice(0, 15),
    };
  });
}

// Het zoeken bij Google geeft soms zomaar een storing (503), afgewisseld met goede antwoorden.
// Daarom bij een storing na een korte pauze nog twee keer proberen.
const GOOGLE_POGINGEN = 3;

async function zoekGoogleBooks(tekst, alleenNederlands = false, limiet = 10) {
  const taal = alleenNederlands ? '&langRestrict=nl' : '';
  const url = googleUrl(tekst, `&maxResults=${limiet}${taal}`);
  let data;
  for (let poging = 1; ; poging += 1) {
    try {
      data = await haalJson(url);
      break;
    } catch (fout) {
      if (fout.status !== 503 || poging >= GOOGLE_POGINGEN) throw fout;
      await new Promise((klaar) => setTimeout(klaar, 800 * poging));
    }
  }
  return (data.items ?? []).map(({ volumeInfo: v }) => {
    const ids = v.industryIdentifiers ?? [];
    const isbn = (ids.find((i) => i.type === 'ISBN_13') || ids.find((i) => i.type === 'ISBN_10'))?.identifier ?? '';
    const plaatje = v.imageLinks?.thumbnail || v.imageLinks?.smallThumbnail || '';
    return {
      titel: v.subtitle ? `${v.title}: ${v.subtitle}` : v.title,
      auteurs: v.authors ?? [],
      isbn,
      coverUrl: plaatje.replace('http://', 'https://'),
      uitgever: v.publisher ?? '',
      jaar: v.publishedDate ? Number(v.publishedDate.slice(0, 4)) : null,
      paginas: v.pageCount ?? null,
      taal: v.language ?? '',
      synopsis: schoneTekst(v.description),
      onderwerpen: v.categories ?? [],
    };
  });
}

// Google geeft beschrijvingen soms met HTML (<p>, <br>, <b>). Maak er gewone tekst van,
// met witregels tussen alinea's.
function schoneTekst(html) {
  if (!html) return '';
  const metRegels = String(html)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>\s*/gi, '\n\n');
  const tekst = new DOMParser().parseFromString(metRegels, 'text/html').body.textContent || '';
  return tekst
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n\s*/g, '\n\n')
    .trim();
}

// Het nummer van het boek bij Google, uit een Google-cover: books.google.com/books/content?id=…
export function googleId(coverUrl) {
  try {
    const url = new URL(coverUrl);
    if (!/(^|\.)google(usercontent)?\.com$/.test(url.hostname)) return '';
    const id = url.searchParams.get('id') ?? '';
    return /^[\w-]{6,20}$/.test(id) ? id : '';
  } catch {
    return '';
  }
}

// Blijft het zoeken bij Google ook na een paar pogingen een storing geven (fout 503), dan tien
// minuten niet meer zoeken voor de synopsis: dat spaart vragen. Rechtstreeks opvragen (met het
// Google-nummer) gaat wel door.
let googleZoekenStoringTot = 0;
const GOOGLE_STORING_PAUZE = 10 * 60000;

// Lijkt deze tekst Nederlands? Telt een paar heel gewone Nederlandse woorden.
export function lijktNederlands(tekst) {
  const woorden = kaal(tekst).split(/[^a-z']+/).filter(Boolean);
  if (woorden.length < 12) return false;
  const nl = woorden.filter((w) => ['de', 'het', 'een', 'en', 'van', 'is', 'dat', 'zijn', 'met', 'op', 'niet', 'hij', 'zij', 'wordt'].includes(w)).length;
  const en = woorden.filter((w) => ['the', 'and', 'of', 'is', 'to', 'his', 'her', 'with', 'that', 'he', 'she', 'was'].includes(w)).length;
  return nl > en && nl / woorden.length > 0.06;
}

// Synopsis zoeken: eerst Google Books (meestal de achterflaptekst van de Nederlandse
// uitgave), anders de beschrijving van het werk bij Open Library.
// Geeft '' als niemand er een heeft; een TijdelijkeFout als Google even weigert.
export async function zoekSynopsis(boek) {
  const auteur = eersteAuteur(boek);
  // Komt de cover van Google, dan dat boek rechtstreeks opvragen: één vraag, en dat werkt
  // ook als het zoeken bij Google een storing heeft.
  const id = googleId(boek.coverUrl);
  if (id) {
    try {
      const v = (await haalJson(`https://www.googleapis.com/books/v1/volumes/${id}?country=NL&key=${GOOGLE_SLEUTEL}`)).volumeInfo ?? {};
      const tekst = schoneTekst(v.description);
      if (tekst) return tekst;
    } catch {
      // Dan gewoon verder met zoeken.
    }
  }
  let google = [];
  let storing = Date.now() < googleZoekenStoringTot ? { status: 503 } : null;
  // Zoeken op ISBN geeft bij Google vaak een storing; dan gewoon door op titel en auteur.
  if (boek.isbn && !storing) {
    try {
      google = await zoekGoogleBooks(`isbn:${boek.isbn}`, false, 3);
    } catch (fout) {
      google = [];
      if (fout.status === 503) googleZoekenStoringTot = Date.now() + GOOGLE_STORING_PAUZE;
    }
  }
  if (!storing && !google.some((k) => k.synopsis)) {
    try {
      // Op de hoofdtitel: een lange ondertitel maakt de zoekvraag alleen maar strenger.
      const hoofdtitel = boek.titel.split(':')[0].trim() || boek.titel;
      const opTitel = await zoekGoogleBooks(`intitle:${hoofdtitel}${auteur ? ` inauthor:${auteur}` : ''}`, false, 10);
      google = google.concat(opTitel.filter((k) => vindDubbel(boek, [k])));
    } catch (fout) {
      if (tijdelijk(fout)) storing = fout;
      if (fout.status === 503) googleZoekenStoringTot = Date.now() + GOOGLE_STORING_PAUZE;
    }
  }
  // Liefst een Nederlandse beschrijving.
  const metTekst = google.filter((k) => k.synopsis);
  const nl = metTekst.find((k) => k.taal === 'nl');
  if (nl) return nl.synopsis;
  // Geen Nederlandse tekst bij Google: eerst de flaptekst bij Apple Books (meestal Nederlands).
  const apple = await zoekAppleSynopsis(boek);
  if (apple) return apple;
  if (metTekst[0]) return metTekst[0].synopsis;
  let werkTekst = '';
  if (olPad(boek.werk)) {
    try {
      const werk = await haalJson(`https://openlibrary.org${olPad(boek.werk)}.json`);
      const d = werk.description;
      werkTekst = schoneTekst(typeof d === 'string' ? d : d?.value);
    } catch (fout) {
      // Een storing is geen 'geen synopsis': dan later opnieuw proberen.
      if (tijdelijk(fout)) throw new TijdelijkeFout('Open Library tijdelijk niet bereikbaar', fout.status ?? 0);
    }
  }
  // Heeft Google een storing, dan alleen een Nederlandse tekst van Open Library nemen;
  // anders later bij Google opnieuw proberen.
  if (storing) {
    if (werkTekst && lijktNederlands(werkTekst)) return werkTekst;
    throw new TijdelijkeFout('Google weigert even', storing.status ?? 0);
  }
  if (werkTekst) return werkTekst;
  // Niets voor deze uitgave? Dan de oorspronkelijke uitgave van een vertaald boek proberen
  // (de KB weet welke dat is). Die beschrijving is meestal Engels; de app vertaalt hem later.
  return zoekOrigineleSynopsis(boek, auteur);
}

async function zoekOrigineleSynopsis(boek, auteur) {
  const origineel = await kbOrigineel(boek.isbn);
  if (!origineel || origineel.taal === 'nl') return '';
  try {
    const gevonden = await zoekGoogleBooks(`intitle:${origineel.titel}${auteur ? ` inauthor:${auteur}` : ''}`, false, 5);
    const titelKaal = kaal(origineel.titel);
    const passend = gevonden.find((k) => k.synopsis && kaal(k.titel).startsWith(titelKaal.slice(0, 20)));
    return passend?.synopsis ?? '';
  } catch (fout) {
    if (tijdelijk(fout)) throw new TijdelijkeFout('Google weigert even', fout.status ?? 0);
    return '';
  }
}

function sleutel(boek) {
  const kort = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
  return `${kort(boek.titel)}|${kort(boek.auteurs[0])}`;
}

// Zoekt bij beide bronnen tegelijk, voegt samen zonder dubbelingen en zet Nederlandse uitgaven bovenaan.
export async function zoekBoeken(tekst) {
  // De KB krijgt alles wat op titel of schrijver past; alleen boeken waarin alle
  // zoekwoorden voorkomen, blijven over.
  const woorden = kaal(tekst).split(/\s+/).filter(Boolean);
  const kb = kbZoek(tekst).then((lijst) =>
    lijst.filter((b) => {
      const inhoud = kaal(`${b.titel} ${b.auteurs.join(' ')}`);
      return woorden.every((w) => inhoud.includes(w));
    })
  );
  const pogingen = await Promise.allSettled([zoekGoogleBooks(tekst, true), kb, zoekOpenLibrary(tekst), zoekGoogleBooks(tekst)]);
  if (pogingen.every((p) => p.status === 'rejected')) {
    throw new Error('Geen verbinding met de boekenbronnen');
  }
  const alle = pogingen.flatMap((p) => p.value ?? []);
  const gezien = new Map();
  for (const boek of alle) {
    if (!boek.titel) continue;
    const k = sleutel(boek);
    const eerder = gezien.get(k);
    if (!eerder) gezien.set(k, boek);
    // Vul ontbrekende cover of ISBN aan uit de andere bron.
    else {
      for (const veld of ['coverUrl', 'isbn', 'uitgever', 'jaar', 'paginas']) {
        if (!eerder[veld] && boek[veld]) eerder[veld] = boek[veld];
      }
    }
  }
  const resultaten = [...gezien.values()];
  for (const boek of resultaten) if (!boek.coverUrl && boek.isbn) boek.coverUrl = biblionCoverUrl(boek.isbn);
  // Stabiele sortering: Nederlands eerst, verder de volgorde van de bronnen.
  resultaten.sort((a, b) => (b.taal === 'nl') - (a.taal === 'nl'));
  return resultaten.slice(0, 15);
}

// Apple Books: de boekwinkel van Apple heeft een open zoekdienst (gratis, zonder sleutel) met de
// flaptekst van de uitgever, ook van veel Nederlandse boeken. Alleen een treffer waarvan titel én
// schrijver kloppen telt. Rustig aan: Apple staat ongeveer twintig vragen per minuut toe.
const APPLE_PAUZE = 3200;
let appleVolgende = 0;
export function appleZoekUrl(term, media) {
  return `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=nl&media=${media}&limit=10`;
}
export function kiesAppleTekst(boek, resultaten = []) {
  for (const r of resultaten) {
    const kandidaat = { titel: r.trackName || r.collectionName || '', auteurs: [r.artistName || ''] };
    if (!kandidaat.auteurs[0] || !vindDubbel(boek, [kandidaat])) continue;
    const tekst = schoneTekst(r.description || r.longDescription || '');
    if (tekst.length >= 40) return tekst;
  }
  return '';
}
export async function zoekAppleSynopsis(boek) {
  const auteur = eersteAuteur(boek);
  // Zonder schrijver is een treffer op alleen de titel te onzeker.
  if (!boek.titel || !auteur) return '';
  const hoofdtitel = boek.titel.split(':')[0].trim() || boek.titel;
  for (const media of ['ebook', 'audiobook']) {
    const wachten = appleVolgende - Date.now();
    if (wachten > 0) await new Promise((r) => setTimeout(r, wachten));
    appleVolgende = Date.now() + APPLE_PAUZE;
    let res;
    try {
      res = await fetch(appleZoekUrl(`${hoofdtitel} ${auteur}`, media));
    } catch {
      throw new TijdelijkeFout('Apple Books niet bereikbaar', 0);
    }
    if (res.status === 403 || res.status === 429 || res.status >= 500) {
      appleVolgende = Date.now() + 60000;
      throw new TijdelijkeFout('Apple Books even te druk', res.status);
    }
    if (!res.ok) return '';
    const tekst = kiesAppleTekst(boek, (await res.json().catch(() => ({}))).results);
    if (tekst) return tekst;
  }
  return '';
}

// Tijdelijk: geen verbinding (0), sleutel of limiet (403), te druk (429), storing (5xx).
function tijdelijk(fout) {
  const status = fout?.status ?? 0;
  return status === 0 || status === 403 || status === 429 || status >= 500;
}

export class TijdelijkeFout extends Error {
  constructor(bericht, status = 0) {
    super(bericht);
    this.status = status;
  }
}

// Google Books gaf geen antwoord (bijvoorbeeld de daglimiet) en Open Library kende het boek niet.
export class GoogleWeigert extends Error {}

// Open Library per uitgave: kent soms ISBN's die de zoekfunctie nog niet heeft.
async function openLibraryUitgave(isbn) {
  const uitgave = await haalJson(`https://openlibrary.org/isbn/${encodeURIComponent(isbn)}.json`);
  const namen = await Promise.all(
    (uitgave.authors ?? []).slice(0, 3).map((a) =>
      (olPad(a.key) ? haalJson(`https://openlibrary.org${olPad(a.key)}.json`).then((x) => x.name) : Promise.resolve('')).catch(() => '')
    )
  );
  const cover = uitgave.covers?.find((c) => c > 0);
  return {
    werk: uitgave.works?.[0]?.key ?? '',
    titel: uitgave.subtitle && !/^roman$/i.test(uitgave.subtitle) ? `${uitgave.title}: ${uitgave.subtitle}` : uitgave.title,
    auteurs: namen.filter(Boolean),
    coverUrl: cover ? `https://covers.openlibrary.org/b/id/${cover}-M.jpg` : '',
    uitgever: uitgave.publishers?.[0] ?? '',
    jaar: Number(String(uitgave.publish_date ?? '').match(/\d{4}/)?.[0]) || null,
    paginas: uitgave.number_of_pages ?? null,
    taal: { '/languages/dut': 'nl', '/languages/eng': 'en' }[uitgave.languages?.[0]?.key] ?? '',
  };
}

// Een boek opzoeken met een gescand of getypt ISBN. Geeft null als geen bron het kent.
export async function zoekOpIsbn(isbn) {
  const [pogingOl, pogingGb, pogingKb] = await Promise.allSettled([
    zoekOpenLibrary({ isbn }, 1),
    zoekGoogleBooks(`isbn:${isbn}`, false, 3),
    kbOpIsbn(isbn),
  ]);
  const pogingen = [pogingOl, pogingGb];
  const [ol, gb] = pogingen.map((p) => p.value ?? []);
  // De KB kent vrijwel elk Nederlands boek: als reserve, en om gaten te vullen.
  const kb = pogingKb.value ?? null;
  let beste = gb[0] ?? ol[0] ?? kb;
  let ander = gb[0] ? ol[0] : null;
  if (!beste) {
    // Tweede kans bij Open Library, per uitgave.
    try {
      beste = await openLibraryUitgave(isbn);
    } catch {
      beste = null;
    }
  }
  if (!beste?.titel) {
    if (pogingen.every((p) => p.status === 'rejected')) throw new TijdelijkeFout('Geen verbinding');
    if (pogingen[1].status === 'rejected') throw new GoogleWeigert('Google Books antwoordt niet');
    return null;
  }
  for (const bron of [ander, kb]) {
    if (!bron || bron === beste) continue;
    // Google kent soms geen schrijver (bijvoorbeeld 'Wat als we gewoon gaan'); de KB wel.
    if (!beste.auteurs?.length && bron.auteurs?.length) beste.auteurs = bron.auteurs;
    for (const veld of ['werk', 'coverUrl', 'uitgever', 'jaar', 'paginas', 'taal', 'synopsis']) {
      if (!beste[veld] && bron[veld]) beste[veld] = bron[veld];
    }
  }
  return { ...beste, isbn };
}

// Voor de test in Instellingen: antwoordt elke bron?
export async function testBronnen() {
  const proef = async (url) => {
    try {
      await haalJson(url);
      return { ok: true };
    } catch (fout) {
      return { ok: false, status: fout.status ?? 0, daglimiet: fout.daglimiet === true };
    }
  };
  const [openLibrary, google] = await Promise.all([
    proef('https://openlibrary.org/search.json?q=harry+potter&limit=1&fields=key'),
    proef(googleUrl('isbn:9789025444112', '&maxResults=1')),
  ]);
  return { openLibrary, google };
}

// Zoekt de gegevens bij een boek waarvan titel en auteur bekend zijn (bijvoorbeeld uit
// de Excel-lijst). Alleen een resultaat dat echt hetzelfde boek is, telt; Nederlandse
// uitgaven eerst. Geeft null als niets past, en een fout als geen bron bereikbaar is.
export async function zoekBijpassend(boek, { heeftCover = false } = {}) {
  const auteur = eersteAuteur(boek);
  // Zonder auteur en ISBN is een gelijke titel te weinig zekerheid: dan niets aanvullen.
  if (!auteur && !boek.isbn) return null;
  // Heeft het boek al een cover, dan zijn alleen de gegevens nodig (ISBN, uitgever, jaar):
  // Open Library en de Koninklijke Bibliotheek, en Google blijft gespaard voor de synopsis.
  const pogingen = await Promise.allSettled([
    zoekOpenLibrary({ titel: boek.titel, auteur }, 5),
    kbZoek(`${boek.titel} ${auteur}`),
    heeftCover ? Promise.resolve([]) : zoekGoogleBooks(`intitle:${boek.titel}${auteur ? ` inauthor:${auteur}` : ''}`, false, 5),
  ]);
  if (pogingen.every((p) => p.status === 'rejected')) throw new TijdelijkeFout('Geen verbinding');
  const passend = pogingen.flatMap((p) => p.value ?? []).filter((k) => vindDubbel(boek, [k]));
  passend.sort((a, b) => (b.taal === 'nl') - (a.taal === 'nl') || Boolean(b.coverUrl) - Boolean(a.coverUrl));
  // Weigerde een bron (bijvoorbeeld Google bij de daglimiet) en hebben we nog geen
  // cover, dan later opnieuw proberen in plaats van 'niets gevonden' te concluderen.
  // Alleen echte weigeringen tellen: te druk (429), storing (5xx) of geen verbinding (0).
  const weigering = pogingen.find((p) => p.status === 'rejected' && tijdelijk(p.reason))?.reason;
  // Heeft het boek al een cover en vond Open Library het wel, dan is dat genoeg: niet wachten op Google.
  if (weigering && !passend.some((k) => k.coverUrl) && !heeftCover) {
    throw new TijdelijkeFout('Bron tijdelijk niet beschikbaar', weigering.status ?? 0);
  }
  const beste = passend[0];
  if (!beste) return null;
  // Ontbrekende gegevens aanvullen uit de andere passende resultaten.
  for (const ander of passend.slice(1)) {
    for (const veld of ['isbn', 'werk', 'coverUrl', 'uitgever', 'jaar', 'paginas', 'taal', 'synopsis']) {
      if (!beste[veld] && ander[veld]) beste[veld] = ander[veld];
    }
  }
  return beste;
}

// Zoekt bij Open Library bij welk 'werk' een ISBN hoort. Alle vertalingen van
// een boek hangen aan hetzelfde werk. Geeft '' als het niet gevonden wordt.
export async function zoekWerk(isbn) {
  if (!isbn) return '';
  try {
    const data = await haalJson(`https://openlibrary.org/search.json?isbn=${encodeURIComponent(isbn)}&fields=key&limit=1`);
    return data.docs?.[0]?.key ?? '';
  } catch {
    // null = niet gelukt (anders dan '' = niet bekend), zodat het later opnieuw kan.
    return null;
  }
}

// Covers van Nederlandse uitgaven via Biblion, de dienst waar bibliotheken hun covers vandaan
// halen. Gratis en zonder sleutel, maar geen officieel aangeboden koppeling: valt hij weg, dan
// vallen we terug op de andere bronnen. Alleen het ISBN gaat mee. Kent Biblion het boek niet,
// dan geeft hij een piepklein leeg plaatje (zie MIN_COVER_BREEDTE).
export const MIN_COVER_BREEDTE = 40;

export function biblionCoverUrl(isbn) {
  const schoon = String(isbn ?? '').replace(/[^0-9X]/gi, '');
  if (!/^(97[89]\d{10}|\d{9}[\dX])$/i.test(schoon)) return '';
  return `https://cover.biblion.nl/coverlist.dll/?doctype=morebutton&bibliotheek=oba&style=0&ppn=&isbn=${schoon}&lid=&aut=&ti=&size=150`;
}

// Is dit adres een echte cover? Via een gewoon plaatje, want Biblion staat ophalen als bestand niet toe.
function isEchteCover(url, wacht = 8000) {
  return new Promise((klaar) => {
    const img = new Image();
    const timer = setTimeout(() => klaar(false), wacht);
    img.onload = () => {
      clearTimeout(timer);
      klaar(img.naturalWidth >= MIN_COVER_BREEDTE);
    };
    img.onerror = () => {
      clearTimeout(timer);
      klaar(false);
    };
    img.src = url;
  });
}

// Haal een plaatje op als bestand, zodat het ook offline zichtbaar blijft.
// Lukt dat niet (Google Books staat het niet toe), dan bewaren we alleen het adres.
export async function haalPlaatje(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    // Een piepklein plaatje is een lege plek, geen cover.
    if (blob.size < 1000 || !blob.type.startsWith('image/')) return null;
    return blob;
  } catch {
    return null;
  }
}

async function googleCoverUrl(zoekvraag) {
  try {
    const data = await haalJson(
      googleUrl(zoekvraag, '&maxResults=5')
    );
    const met = (data.items ?? []).find((i) => i.volumeInfo?.imageLinks);
    const links = met?.volumeInfo.imageLinks;
    return (links?.thumbnail || links?.smallThumbnail || '').replace('http://', 'https://');
  } catch {
    return '';
  }
}

// Zoekt een cover in een vaste volgorde: het gevonden plaatje, Open Library via ISBN,
// Google Books via ISBN, en tot slot Google Books via titel en auteur.
// 'opTitel: false' slaat de laatste stap over, als daar net al op gezocht is.
export async function zoekCover(boek, { opTitel = true } = {}) {
  const kandidaten = [
    // Een Biblion-adres uit de zoekresultaten is nog niet gecontroleerd: eerst kijken of er echt een cover is.
    async () => (boek.coverUrl?.includes('cover.biblion.nl') && !(await isEchteCover(boek.coverUrl)) ? '' : boek.coverUrl),
    () => boek.isbn && `https://covers.openlibrary.org/b/isbn/${boek.isbn}-M.jpg?default=false`,
    () => boek.isbn && googleCoverUrl(`isbn:${boek.isbn}`),
    async () => {
      const url = biblionCoverUrl(boek.isbn);
      return url && (await isEchteCover(url)) ? url : '';
    },
    () => opTitel && googleCoverUrl(`intitle:${boek.titel}${boek.auteurs?.[0] ? ` inauthor:${boek.auteurs[0]}` : ''}`),
  ];
  let reserve = '';
  for (const kandidaat of kandidaten) {
    const url = await kandidaat();
    if (!url) continue;
    const blob = await haalPlaatje(url);
    if (blob) return { cover: blob, coverUrl: url };
    // Google-plaatjes (en een cover die al bij het boek zat, zoals bij een tip) kunnen we
    // niet altijd opslaan, maar wel tonen.
    if (!reserve && (url.includes('books.google') || url.includes('cover.biblion.nl') || url === boek.coverUrl)) reserve = url;
  }
  return { cover: null, coverUrl: reserve };
}

// Alle covers die de bronnen van dit boek kennen, van verschillende uitgaven, om uit te kiezen.
export async function zoekCoverKeuzes(boek) {
  const auteur = eersteAuteur(boek);
  const vragen = [
    haalJson(googleUrl(`intitle:${boek.titel}${auteur ? ` inauthor:${auteur}` : ''}`, '&maxResults=20')).then((d) =>
      (d.items ?? [])
        .filter((i) => vindDubbel(boek, [{ titel: i.volumeInfo.title, auteurs: i.volumeInfo.authors ?? [] }]))
        .map((i) => i.volumeInfo.imageLinks?.thumbnail)
    ),
    boek.isbn
      ? haalJson(googleUrl(`isbn:${boek.isbn}`, '&maxResults=3')).then((d) => (d.items ?? []).map((i) => i.volumeInfo.imageLinks?.thumbnail))
      : [],
    zoekOpenLibrary({ titel: boek.titel, auteur }, 5).then((r) => r.filter((k) => vindDubbel(boek, [k])).map((k) => k.coverUrl)),
    // Bij Open Library hangen alle uitgaven (en hun covers) aan het werk.
    olPad(boek.werk)
      ? haalJson(`https://openlibrary.org${olPad(boek.werk)}/editions.json?limit=60`).then((d) =>
          (d.entries ?? []).flatMap((e) => (e.covers ?? []).filter((c) => c > 0).slice(0, 1)).map((c) => `https://covers.openlibrary.org/b/id/${c}-M.jpg`)
        )
      : [],
  ];
  const uitkomsten = await Promise.allSettled(vragen);
  const urls = uitkomsten.flatMap((u) => u.value ?? []).filter(Boolean).map((u) => u.replace('http://', 'https://'));
  // Google-plaatjes zonder randje (edge=curl) en zonder dubbelen.
  return [...new Set(urls.map((u) => u.replace('&edge=curl', '')))].slice(0, 30);
}

// Een gekozen cover bewaren: Open Library als bestand (ook offline zichtbaar),
// Google alleen als adres (Google staat opslaan niet toe).
export async function bewaarbareCover(url) {
  const blob = await haalPlaatje(url);
  return blob ? { cover: blob, coverUrl: url } : { cover: null, coverUrl: url };
}

// Verkleint een eigen foto tot een nette cover, zodat de opslag niet volloopt.
export async function verkleinFoto(bestand) {
  const bitmap = await createImageBitmap(bestand);
  const schaal = Math.min(1, 600 / bitmap.height);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * schaal);
  canvas.height = Math.round(bitmap.height * schaal);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  // Lukt het omzetten niet, dan een fout, zodat een bestaande cover nooit leeg wordt gemaakt.
  return new Promise((klaar, fout) =>
    canvas.toBlob((blob) => (blob ? klaar(blob) : fout(new Error('Foto niet te lezen'))), 'image/jpeg', 0.85)
  );
}

// Een profielfoto: vierkant uit het midden, 400 bij 400 pixels. Via een gewoon plaatje
// ingelezen, zodat een foto die rechtop is gemaakt ook rechtop blijft.
export async function vierkanteFoto(bestand, maat = 400) {
  const url = URL.createObjectURL(bestand);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const kant = Math.min(img.naturalWidth, img.naturalHeight);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = Math.min(maat, kant);
    canvas
      .getContext('2d')
      .drawImage(img, (img.naturalWidth - kant) / 2, (img.naturalHeight - kant) / 2, kant, kant, 0, 0, canvas.width, canvas.height);
    // Lukt het omzetten niet, dan een fout: een bestaande foto mag nooit leeg worden.
    return await new Promise((klaar, fout) =>
      canvas.toBlob((blob) => (blob ? klaar(blob) : fout(new Error('Foto niet te lezen'))), 'image/jpeg', 0.85)
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Zelf zoeken: Google Afbeeldingen met titel en auteur.
export function googleAfbeeldingenUrl(boek) {
  const zoek = `${boek.titel} ${boek.auteurs?.[0] ?? ''} boek cover`;
  return `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(zoek)}`;
}

// Een gekopieerde afbeelding (of het adres ervan) uit het klembord als cover.
// Lukt dat niet, dan { cover: null, gevonden: [...] }: welke soorten inhoud er wel in stonden.
export async function coverUitKlembord() {
  const gevonden = [];
  for (const item of await navigator.clipboard.read()) {
    gevonden.push(...item.types);
    const type = item.types.find((t) => t.startsWith('image/'));
    if (type) return { cover: await verkleinFoto(await item.getType(type)), coverUrl: '' };
    for (const tekstType of ['text/uri-list', 'text/plain']) {
      if (!item.types.includes(tekstType)) continue;
      const tekst = (await (await item.getType(tekstType)).text()).trim().split(/\s+/)[0];
      if (!/^https:\/\/\S+$/.test(tekst)) continue;
      // Alleen een adres waarvan we het plaatje echt kunnen bewaren.
      const bewaard = await bewaarbareCover(tekst);
      if (bewaard.cover) return bewaard;
    }
  }
  return { cover: null, gevonden };
}

// --- Andere boeken van een schrijver (voor de schrijverspagina) ---
// Eerst alle Nederlandse uitgaven bij de KB, aangevuld met Nederlandse uitgaven van Google Books
// (die hebben vaak een cover en soms een boek dat de KB nog niet heeft). Zijn dat er weinig, dan
// ook Engelse bij Google, en lukt Google niet (daglimiet), dan Open Library. Bundels en boxen vallen weg, net als dubbele titels.
const BUNDEL = /\b(omnibus|box ?set|boxset|verzamel|bundel|collection|trilogie|trilogy|\d\s*-?\s*in\s*-?\s*1|deel \d+\s*(t\/m|-)\s*\d+|books? \d+\s*-\s*\d+)\b/i;

export function boekenVanSchrijver(resultaten, naam, eigen = []) {
  const gezocht = kaal(naam).trim();
  const kort = (t) => kaal(String(t ?? '').split(/[:(]/)[0]).trim();
  const eigenTitels = new Set(eigen.map((b) => kort(b.titel)).filter(Boolean));
  const gezien = new Map();
  for (const b of resultaten) {
    if (!b?.titel || BUNDEL.test(b.titel)) continue;
    if (!(b.auteurs ?? []).some((a) => kaal(a).trim() === gezocht)) continue;
    const k = kort(b.titel);
    if (!k || eigenTitels.has(k) || vindDubbel(b, eigen)) continue;
    const eerder = gezien.get(k);
    if (!eerder) gezien.set(k, { ...b });
    else for (const veld of ['coverUrl', 'isbn', 'jaar', 'synopsis', 'taal']) if (!eerder[veld] && b[veld]) eerder[veld] = b[veld];
  }
  // Nederlands eerst, dan Engels, dan de rest; daarbinnen met cover eerst en het nieuwste bovenaan.
  const voorkeur = (b) => (b.taal === 'nl' ? 0 : b.taal === 'en' ? 1 : 2);
  return [...gezien.values()].sort((a, b) => voorkeur(a) - voorkeur(b) || Boolean(b.coverUrl) - Boolean(a.coverUrl) || (b.jaar ?? 0) - (a.jaar ?? 0));
}

// Vertalingen van hetzelfde boek maar één keer tonen. `origineel` koppelt een ISBN aan de
// oorspronkelijke titel (van de KB). Een Nederlandse vertaling van een boek dat je al hebt
// (in welke taal ook) valt weg, en een Engelse uitgave valt weg als de Nederlandse er al staat.
export function zonderVertalingen(lijst, eigen = [], origineel = {}) {
  const kort = (t) => kaal(String(t ?? '').split(/[:(]/)[0]).replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
  const bezet = new Set();
  for (const b of eigen) {
    if (kort(b.titel)) bezet.add(kort(b.titel));
    if (origineel[b.isbn]) bezet.add(kort(origineel[b.isbn]));
  }
  const weg = new Set();
  for (const b of lijst) {
    const o = origineel[b.isbn];
    if (!o) continue;
    if (bezet.has(kort(o))) weg.add(b);
    else bezet.add(kort(o));
  }
  return lijst.filter((b) => !weg.has(b) && (origineel[b.isbn] || !bezet.has(kort(b.titel))));
}

export async function zoekVanSchrijver(naam, eigen = []) {
  const vraag = `inauthor:"${naam.trim()}"`;
  let lijst = [];
  // Voorkeur voor Nederlandse uitgaven. Pas als die er (bijna) niet zijn, ook andere talen,
  // en dan alleen Engels: Duitse of Franse uitgaven zijn voor een Nederlandse lezer ruis.
  const nlOfEn = (b) => b.taal === 'nl' || b.taal === 'en';
  const kb = await kbBoekenVan(naam).catch(() => []);
  lijst = boekenVanSchrijver(kb, naam, eigen);
  try {
    // Google houdt zich niet altijd aan de taalkeuze: daarom zelf nog eens op taal filteren.
    const nl = (await zoekGoogleBooks(vraag, true, 40)).map((b) => ({ ...b, taal: b.taal || 'nl' })).filter((b) => b.taal === 'nl');
    lijst = boekenVanSchrijver([...kb, ...nl], naam, eigen);
    if (lijst.length < 4) lijst = boekenVanSchrijver([...lijst, ...(await zoekGoogleBooks(vraag, false, 40)).filter(nlOfEn)], naam, eigen);
  } catch {
    // Google lukt niet: dan Open Library.
  }
  if (lijst.length < 4) {
    const ol = await zoekOpenLibrary(`author:"${naam.trim()}"`, 30).catch(() => []);
    lijst = boekenVanSchrijver([...lijst, ...ol.filter(nlOfEn)], naam, eigen);
  }
  for (const b of lijst) if (!b.coverUrl && b.isbn) b.coverUrl = biblionCoverUrl(b.isbn);
  return lijst.slice(0, 40);
}
