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
  // DPG zoekt op de eigen site: je komt meteen bij de krant waar je bent ingelogd.
  { naam: 'de Volkskrant', site: 'volkskrant.nl', eigen: DPG('volkskrant.nl') },
  { naam: 'Trouw', site: 'trouw.nl', eigen: DPG('trouw.nl') },
  { naam: 'AD', site: 'ad.nl', eigen: 'https://www.ad.nl/zoeken/?query=' },
  { naam: 'Het Parool', site: 'parool.nl', eigen: DPG('parool.nl') },
  { naam: 'Google (AI)', google: true },
  // Achter 'Meer'.
  { naam: 'Nederlands Dagblad', site: 'nd.nl' },
  { naam: 'Reformatorisch Dagblad', site: 'rd.nl' },
  { naam: 'CIP', site: 'cip.nl' },
  { naam: 'De Nieuwe Koers', site: 'denieuwekoers.nl' },
  { naam: 'EO Visie', site: 'eo.nl' },
  { naam: 'CVandaag', site: 'cvandaag.nl' },
  { naam: 'Hebban', site: 'hebban.nl' },
  { naam: 'Tzum', site: 'tzum.info' },
  { naam: 'Literair Nederland', site: 'literairnederland.nl' },
  { naam: 'Thrillzone', site: 'thrillzone.nl' },
];

// Zoveel knoppen staan er meteen; de rest zit achter 'Meer'.
export const ZICHTBAAR = 5;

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
