// Recensies elders: zoekknoppen naar recensies van kranten en boekensites.
// De app haalt zelf niets op en neemt geen tekst over; een knop opent de zoekresultaten bij de bron.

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

// Elke bron met zijn site, in deze volgorde. Thrillzone alleen bij thrillers.
const BRONNEN = [
  // Eerst de kranten van DPG: daar heeft de gebruiker een abonnement.
  { naam: 'de Volkskrant', site: 'volkskrant.nl' },
  { naam: 'Trouw', site: 'trouw.nl' },
  { naam: 'NRC', site: 'nrc.nl' },
  { naam: 'Nederlands Dagblad', site: 'nd.nl' },
  { naam: 'Tzum', site: 'tzum.info' },
  { naam: 'Literair Nederland', site: 'literairnederland.nl' },
  { naam: 'Thrillzone', site: 'thrillzone.nl', alleen: (b) => b.categorie === 'Thriller & spanning' },
];

export function recensieLinks(boek) {
  const titel = kaleTitel(boek.titel);
  if (!titel) return [];
  const wie = achternaam(boek);
  const links = BRONNEN.filter((b) => !b.alleen || b.alleen(boek)).map((b) => ({
    naam: b.naam,
    url: direct(`recensie "${titel}" ${wie} site:${b.site}`.replace(/\s+/g, ' ')),
  }));
  // Tot slot overal tegelijk zoeken: een lijst om zelf te kiezen.
  links.push({ naam: 'Overal', url: google(`recensie "${titel}" ${wie}`.replace(/\s+/g, ' ')) });
  return links;
}
