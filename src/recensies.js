// Recensies elders: zoekknoppen naar recensies van kranten en boekensites.
// De app haalt zelf niets op en neemt geen tekst over; een knop opent de recensie of de zoekfunctie bij de bron.

// Titel zonder ondertitel ('Titel: ondertitel' of 'Titel - ondertitel'), zodat het zoeken ruimer is.
export function kaleTitel(titel = '') {
  return titel.split(/\s*[:–—]\s+|\s+-\s+/)[0].trim();
}

function achternaam(boek) {
  const naam = (boek.auteurs ?? [])[0] ?? '';
  // 'Achternaam, Voornaam' of 'Voornaam Achternaam'.
  return naam.includes(',') ? naam.split(',')[0].trim() : naam.trim().split(/\s+/).at(-1) ?? '';
}

const google = (zoek) => `https://www.google.com/search?q=${encodeURIComponent(zoek)}`;
// DuckDuckGo met een \ voor de vraag stuurt meteen door naar de eerste treffer:
// zo kom je direct op de recensie bij de bron, niet op een lijst met zoekresultaten.
const direct = (zoek) => `https://duckduckgo.com/?q=${encodeURIComponent('\\' + zoek)}`;

// Elke bron met zijn site, in deze volgorde (keuze van de gebruiker, 1 jan 2027):
// de kranten van DPG (abonnement), dan christelijke kranten en sites.
const DPG = (site) => `https://www.${site}/zoeken/resultaten/?type=all_articles&sortBy=relevance&query=`;
const BRONNEN = [
  // Altijd zichtbaar: Google, bovenaan vaak een samenvatting door AI.
  { naam: 'Google (AI)', google: true },
  // DPG zoekt op de eigen site: je komt meteen bij de krant waar je bent ingelogd.
  { naam: 'de Volkskrant', site: 'volkskrant.nl', eigen: DPG('volkskrant.nl') },
  { naam: 'Trouw', site: 'trouw.nl', eigen: DPG('trouw.nl') },
  // Achter 'Meer', zodat je zelf kunt doorklikken.
  { naam: 'AD', site: 'ad.nl', eigen: 'https://www.ad.nl/zoeken/?query=' },
  { naam: 'Het Parool', site: 'parool.nl', eigen: DPG('parool.nl') },
  { naam: 'Nederlands Dagblad', site: 'nd.nl' },
  { naam: 'Reformatorisch Dagblad', site: 'rd.nl' },
  { naam: 'CIP', site: 'cip.nl' },
  { naam: 'De Nieuwe Koers', site: 'denieuwekoers.nl' },
  { naam: 'EO Visie', site: 'eo.nl' },
  { naam: 'CVandaag', site: 'cvandaag.nl' },
  { naam: 'Hebban', site: 'hebban.nl' },
  { naam: 'Thrillzone', site: 'thrillzone.nl' },
];

// Zoveel knoppen staan er meteen (Google); gevonden recensies komen ervoor, de rest zit achter 'Meer'.
export const ZICHTBAAR = 1;

export function recensieLinks(boek) {
  const titel = kaleTitel(boek.titel);
  if (!titel) return [];
  const wie = achternaam(boek);
  const kaal = (t) => t.replace(/\s+/g, ' ').trim();
  return BRONNEN.map((b) => ({
    naam: b.naam,
    url: b.google
      // Google: bovenaan vaak een samenvatting door AI, daaronder alle recensies.
      ? google(kaal(`recensie "${titel}" ${wie}`))
      : b.eigen
        ? b.eigen + encodeURIComponent(kaal(`${titel} ${wie}`))
        : direct(kaal(`recensie "${titel}" ${wie} site:${b.site}`)),
  }));
}

// Tzum en Literair Nederland laten de app vooraf zoeken (open WordPress-zoekfunctie, gratis,
// zonder sleutel). Alleen als daar echt een recensie van dit boek staat, komt er een knop,
// die meteen naar die recensie gaat. De app leest alleen de kop en de link, geen tekst.
export const GECONTROLEERD = [
  { naam: 'Tzum', api: 'https://www.tzum.info/wp-json/wp/v2/posts' },
  { naam: 'Literair Nederland', api: 'https://www.literairnederland.nl/wp-json/wp/v2/posts' },
];

// 'Het ultieme geheim' → 'het-ultieme-geheim', zonder accenten.
export function slug(t = '') {
  return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&[^;\s]+;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

// Is dit bericht een recensie van dit boek? Titel én achternaam moeten in de kop of het adres staan.
export function isRecensie(bericht, boek) {
  const titel = slug(kaleTitel(boek.titel));
  const wie = slug(achternaam(boek));
  if (!titel) return false;
  const tekst = `${slug(bericht.title?.rendered ?? '')}-${slug(bericht.link ?? '')}`;
  return tekst.includes('recensie') && tekst.includes(titel) && (!wie || tekst.includes(wie));
}

const gevonden = new Map();
export async function gevondenRecensies(boek, haal = fetch) {
  const titel = kaleTitel(boek.titel);
  if (!titel) return [];
  const sleutel = `${titel}|${achternaam(boek)}`;
  if (gevonden.has(sleutel)) return gevonden.get(sleutel);
  const uit = await Promise.all(GECONTROLEERD.map(async (b) => {
    try {
      const r = await haal(`${b.api}?search=${encodeURIComponent(titel)}&per_page=10&_fields=title,link`);
      if (!r.ok) return null;
      const treffer = (await r.json()).find((x) => isRecensie(x, boek));
      return treffer && /^https:\/\//.test(treffer.link) ? { naam: b.naam, url: treffer.link } : null;
    } catch { return null; }
  }));
  const lijst = uit.filter(Boolean);
  gevonden.set(sleutel, lijst);
  return lijst;
}
