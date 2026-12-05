// Het overzicht van alle schrijvers in je kast: per schrijver hoeveel boeken, hoeveel gelezen,
// gemiddelde sterren en wanneer je voor het laatst iets van hem of haar las.
import { kaal } from './dubbel.js';

export const SCHRIJVER_SORTERINGEN = {
  boeken: 'Meeste boeken',
  naam: 'Achternaam (A-Z)',
  sterren: 'Hoogste sterren',
  recent: 'Laatst gelezen',
};

// Sorteren op het laatste woord van de naam, zonder tussenvoegsel: 'Herman de Vries' bij de V.

export function achternaam(naam) {
  const woorden = String(naam ?? '').trim().split(/\s+/).filter(Boolean);
  if (woorden.length < 2) return woorden[0] ?? '';
  // Achtervoegsels als 'Jr.' overslaan.
  const eind = /^(jr|sr)\.?$/i.test(woorden.at(-1)) ? woorden.length - 1 : woorden.length;
  return woorden[eind - 1] ?? woorden.at(-1);
}

// Alle schrijvers uit de boeken; samenwerkingen ('A & B') tellen bij allebei.
export function schrijversUit(boeken) {
  const perSleutel = new Map();
  for (const b of boeken) {
    const namen = new Set();
    for (const a of b.auteurs ?? []) for (const x of String(a).split('&')) if (x.trim()) namen.add(x.trim().replace(/\s+/g, ' '));
    const gezien = new Set();
    for (const naam of namen) {
      const sleutel = kaal(naam).trim();
      if (!sleutel || gezien.has(sleutel)) continue;
      gezien.add(sleutel);
      const s = perSleutel.get(sleutel) ?? { sleutel, spellingen: new Map(), boeken: 0, gelezen: 0, sterSom: 0, sterAantal: 0, laatst: '' };
      s.spellingen.set(naam, (s.spellingen.get(naam) ?? 0) + 1);
      s.boeken += 1;
      if (b.status === 'Gelezen') s.gelezen += 1;
      if (b.sterren) {
        s.sterSom += b.sterren;
        s.sterAantal += 1;
      }
      const datum = [...(b.leesdata ?? [])].sort().at(-1) ?? '';
      if (datum > s.laatst) s.laatst = datum;
      perSleutel.set(sleutel, s);
    }
  }
  return [...perSleutel.values()].map((s) => {
    const naam = [...s.spellingen].sort((a, b) => b[1] - a[1])[0][0];
    return {
      naam,
      sleutel: s.sleutel,
      boeken: s.boeken,
      gelezen: s.gelezen,
      sterren: s.sterAantal ? s.sterSom / s.sterAantal : 0,
      laatst: s.laatst,
      achternaam: achternaam(naam),
    };
  });
}

export function sorteerSchrijvers(lijst, keuze = 'boeken') {
  const opNaam = (a, b) => kaal(a.achternaam).localeCompare(kaal(b.achternaam), 'nl') || kaal(a.naam).localeCompare(kaal(b.naam), 'nl');
  const regels = {
    boeken: (a, b) => b.boeken - a.boeken || b.gelezen - a.gelezen || opNaam(a, b),
    naam: opNaam,
    sterren: (a, b) => b.sterren - a.sterren || b.boeken - a.boeken || opNaam(a, b),
    recent: (a, b) => b.laatst.localeCompare(a.laatst) || b.boeken - a.boeken || opNaam(a, b),
  };
  return [...lijst].sort(regels[keuze] ?? regels.boeken);
}
