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

// Elke bron: naam, en hoe je er zoekt. Thrillzone alleen bij thrillers.
const BRONNEN = [
  { naam: 'NRC', site: 'nrc.nl' },
  { naam: 'de Volkskrant', site: 'volkskrant.nl' },
  { naam: 'Trouw', site: 'trouw.nl' },
  { naam: 'Nederlands Dagblad', site: 'nd.nl' },
  { naam: 'Tzum', zoek: (t) => `https://www.tzum.info/?s=${encodeURIComponent(t)}` },
  { naam: 'Literair Nederland', zoek: (t) => `https://www.literairnederland.nl/?s=${encodeURIComponent(t)}` },
  { naam: 'Thrillzone', site: 'thrillzone.nl', alleen: (b) => b.categorie === 'Thriller & spanning' },
];

export function recensieLinks(boek) {
  const titel = kaleTitel(boek.titel);
  if (!titel) return [];
  const wie = achternaam(boek);
  const links = BRONNEN.filter((b) => !b.alleen || b.alleen(boek)).map((b) => ({
    naam: b.naam,
    url: b.zoek ? b.zoek(titel) : google(`recensie "${titel}" ${wie} site:${b.site}`.replace(/\s+/g, ' ')),
  }));
  // Tot slot overal tegelijk zoeken.
  links.push({ naam: 'Overal', url: google(`recensie "${titel}" ${wie}`.replace(/\s+/g, ' ')) });
  return links;
}
