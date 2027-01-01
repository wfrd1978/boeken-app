// Recensies elders: één knop naar Google, die bovenaan vaak een samenvatting door AI geeft
// van wat recensenten over het boek schreven, met daaronder de recensies zelf.
// De app haalt zelf niets op en neemt geen tekst over (keuze van de gebruiker, 1 jan 2027).

// Titel zonder ondertitel ('Titel: ondertitel' of 'Titel - ondertitel'), zodat het zoeken ruimer is.
export function kaleTitel(titel = '') {
  return titel.split(/\s*[:–—]\s+|\s+-\s+/)[0].trim();
}

function achternaam(boek) {
  const naam = (boek.auteurs ?? [])[0] ?? '';
  // 'Achternaam, Voornaam' of 'Voornaam Achternaam'.
  return naam.includes(',') ? naam.split(',')[0].trim() : naam.trim().split(/\s+/).at(-1) ?? '';
}

export function recensieLink(boek) {
  const titel = kaleTitel(boek.titel);
  if (!titel) return '';
  const zoek = `recensie "${titel}" ${achternaam(boek)}`.replace(/\s+/g, ' ').trim();
  return `https://www.google.com/search?q=${encodeURIComponent(zoek)}`;
}
