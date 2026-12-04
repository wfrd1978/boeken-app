// Boeken Wrapped: je leesjaar als reeks schermvullende kaarten, zoals Spotify Wrapped.
// De cijfers komen uit jaarRapport (analyse.js); hier staat wat er op elke kaart komt,
// je lezerstype en de deelbare afbeelding. Alles gebeurt op de telefoon zelf.

import { maandNaam } from './analyse.js';

// Lezerstype op basis van je meest gelezen genre. Lees je breed, dan ben je een alleslezer.
export const LEZERSTYPES = {
  'Thriller & spanning': { naam: 'De speurneus', zin: 'Je zoekt de spanning op en wilt weten hoe het afloopt.' },
  'Oorlog & geschiedenis': { naam: 'De tijdreiziger', zin: 'Je stapt graag in een ander tijdperk en kijkt hoe mensen het toen redden.' },
  Sport: { naam: 'De doorzetter', zin: 'Je leest over afzien, vallen en weer opstaan.' },
  'Biografie & levensverhaal': { naam: 'De mensenkenner', zin: 'Je bent nieuwsgierig naar echte levens en wat mensen drijft.' },
  'Journalistiek & samenleving': { naam: 'De onderzoeker', zin: 'Je wilt weten hoe het echt zit, ook achter de schermen.' },
  'Roman & humor': { naam: 'De levensgenieter', zin: 'Je houdt van een goed verhaal en een glimlach onderweg.' },
  'Geloof & zingeving': { naam: 'De zoeker', zin: 'Je leest om stil te staan bij wat er echt toe doet.' },
  Overig: { naam: 'De ontdekker', zin: 'Je laat je niet vangen in één hokje.' },
};
const ALLESLEZER = { naam: 'De alleslezer', zin: 'Je leest van alles door elkaar en laat je graag verrassen.' };

// Alleen echte genres tellen mee (niet 'Nog geen categorie').
export function genres(r) {
  return r.categorieen.filter((c) => c.naam !== 'Nog geen categorie');
}

export function lezersType(r) {
  const lijst = genres(r);
  const totaal = lijst.reduce((s, c) => s + c.aantal, 0);
  if (!totaal) return null;
  const top = lijst[0];
  // Breed gelezen: het grootste genre is minder dan een derde en er zijn minstens drie genres.
  if (lijst.length >= 3 && top.aantal / totaal < 0.34) return ALLESLEZER;
  return LEZERSTYPES[top.naam] ?? ALLESLEZER;
}

const procent = (deel, geheel) => Math.round((deel / geheel) * 100);
const getal = (n) => n.toLocaleString('nl-NL');

// De kaarten, in volgorde. Een kaart zonder genoeg gegevens valt weg.
// Elke kaart: { soort, ... } met wat main.js nodig heeft om hem te tekenen.
export function wrappedKaarten(r) {
  const kaarten = [{ soort: 'intro', jaar: r.jaar }];
  if (!r.aantal) return kaarten;

  let vergelijking = '';
  if (r.vorigJaar) {
    const verschil = r.aantal - r.vorigJaar;
    vergelijking =
      verschil > 0
        ? `${verschil} meer dan in ${Number(r.jaar) - 1}`
        : verschil < 0
          ? `${-verschil} minder dan in ${Number(r.jaar) - 1}`
          : `Net zoveel als in ${Number(r.jaar) - 1}`;
  }
  kaarten.push({ soort: 'aantal', aantal: r.aantal, bladzijden: r.bladzijden, vergelijking });

  if (r.drukste?.aantal) {
    kaarten.push({ soort: 'maanden', perMaand: r.perMaand, drukste: maandNaam(r.drukste.maand, false), druksteAantal: r.drukste.aantal });
  }

  const lijst = genres(r);
  const totaalGenres = lijst.reduce((s, c) => s + c.aantal, 0);
  if (lijst.length) {
    kaarten.push({
      soort: 'genre',
      naam: lijst[0].naam,
      procent: procent(lijst[0].aantal, totaalGenres),
      rest: lijst.slice(1, 4).map((c) => ({ naam: c.naam, procent: procent(c.aantal, totaalGenres) })),
    });
  }

  const topSchrijver = r.schrijvers.find((s) => s.aantal > 1);
  if (topSchrijver || r.nieuweSchrijvers.length) {
    kaarten.push({
      soort: 'schrijvers',
      top: topSchrijver ? { naam: topSchrijver.naam, aantal: topSchrijver.aantal } : null,
      nieuw: r.nieuweSchrijvers.length,
    });
  }

  const vorm = r.vormen[0];
  if (r.langste || vorm) {
    kaarten.push({
      soort: 'langste',
      langste: r.langste,
      vorm: vorm ? { naam: vorm.naam, procent: procent(vorm.aantal, r.vormen.reduce((s, v) => s + v.aantal, 0)) } : null,
    });
  }

  const hoogtepunten = r.vijfSterren.length ? r.vijfSterren : r.beste;
  if (hoogtepunten.length || r.sterren) {
    kaarten.push({ soort: 'hoogtepunten', vijf: r.vijfSterren.length > 0, boeken: hoogtepunten.slice(0, 6), sterren: r.sterren });
  }

  const type = lezersType(r);
  if (type) kaarten.push({ soort: 'type', ...type });

  kaarten.push({ soort: 'slot', jaar: r.jaar, aantal: r.aantal, bladzijden: r.bladzijden, type, genre: lijst[0]?.naam ?? '', schrijver: topSchrijver?.naam ?? '', vijf: r.vijfSterren.length, sterren: r.sterren });
  return kaarten;
}

// --- Deelbare afbeelding (staand, voor een story of chat) ---

export const BREED = 1080;
export const HOOG = 1920;

// De regels tekst op de samenvatting: [label, waarde].
export function samenvattingRegels(slot) {
  const regels = [[slot.aantal === 1 ? 'boek gelezen' : 'boeken gelezen', getal(slot.aantal)]];
  if (slot.bladzijden) regels.push(['bladzijden', getal(slot.bladzijden)]);
  if (slot.genre) regels.push(['topgenre', slot.genre]);
  if (slot.schrijver) regels.push(['meest gelezen schrijver', slot.schrijver]);
  if (slot.vijf) regels.push([slot.vijf === 1 ? 'boek met vijf sterren' : 'boeken met vijf sterren', String(slot.vijf)]);
  return regels;
}

function tekenSamenvatting(slot) {
  const c = document.createElement('canvas');
  c.width = BREED;
  c.height = HOOG;
  const ctx = c.getContext('2d');
  const letters = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';

  const verloop = ctx.createLinearGradient(0, 0, BREED * 0.5, HOOG);
  verloop.addColorStop(0, '#1d5a45');
  verloop.addColorStop(1, '#0b2a20');
  ctx.fillStyle = verloop;
  ctx.fillRect(0, 0, BREED, HOOG);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const x = 100;
  let y = 230;
  ctx.fillStyle = '#e3b23c';
  ctx.font = `700 44px ${letters}`;
  ctx.fillText('BOEKEN WRAPPED', x, y);
  y += 150;
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 150px ${letters}`;
  ctx.fillText(slot.jaar, x, y);
  y += 150;

  if (slot.type) {
    ctx.globalAlpha = 0.75;
    ctx.font = `400 40px ${letters}`;
    ctx.fillText('Jouw lezerstype', x, y);
    ctx.globalAlpha = 1;
    y += 80;
    ctx.font = `800 78px ${letters}`;
    ctx.fillText(slot.type.naam, x, y);
    y += 130;
  }

  for (const [label, waarde] of samenvattingRegels(slot)) {
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 ${waarde.length > 14 ? 58 : 84}px ${letters}`;
    let w = waarde;
    while (ctx.measureText(w).width > BREED - 2 * x && w.length > 4) w = `${w.slice(0, -2).trimEnd()}…`;
    ctx.fillText(w, x, y);
    y += 56;
    ctx.globalAlpha = 0.75;
    ctx.font = `400 38px ${letters}`;
    ctx.fillText(label, x, y);
    ctx.globalAlpha = 1;
    y += 110;
  }

  ctx.globalAlpha = 0.6;
  ctx.font = `600 32px ${letters}`;
  ctx.fillText('Mijn boekenjaar', x, HOOG - 100);
  ctx.globalAlpha = 1;
  return c;
}

export function maakWrappedAfbeelding(slot) {
  return new Promise((klaar, fout) => {
    try {
      tekenSamenvatting(slot).toBlob((b) => (b ? klaar(b) : fout(new Error('leeg'))), 'image/jpeg', 0.9);
    } catch (e) {
      fout(e);
    }
  });
}
