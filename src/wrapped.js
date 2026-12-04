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

// Voor op de laatste kaart.
export const LEESCITAAT = {
  tekst: 'Een lezer leeft duizend levens voordat hij sterft. Wie nooit leest, leeft er maar één.',
  bron: 'George R.R. Martin',
};

// Op 31 december en in januari opent Wrapped vanzelf, één keer per jaar.
// Geeft het jaar terug als dat nu moet, anders ''.
export function wrappedVanzelf(nu = new Date(), gezien = '') {
  let jaar = '';
  if (nu.getMonth() === 11 && nu.getDate() === 31) jaar = String(nu.getFullYear());
  if (nu.getMonth() === 0) jaar = String(nu.getFullYear() - 1);
  return jaar && jaar !== gezien ? jaar : '';
}

// Tekst op de tegel op het startscherm. In december voor de 31e: alvast een kijkje.
export function tegelTekst(nu = new Date()) {
  if (nu.getMonth() === 11 && nu.getDate() < 31) {
    const dagen = 31 - nu.getDate();
    return { kop: 'Je leesjaar in kaarten', regel: `Officieel klaar op 31 december${dagen === 1 ? ', morgen al' : `, over ${dagen} dagen`}. Nu alvast kijken?`, knop: 'Alvast kijken' };
  }
  return { kop: 'Je leesjaar staat klaar', regel: 'Je mooiste boeken, je eigen woorden en wat er nog op je wacht.', knop: 'Bekijk' };
}

const procent = (deel, geheel) => Math.round((deel / geheel) * 100);
const getal = (n) => n.toLocaleString('nl-NL');

// De kaarten, in volgorde. Een kaart zonder genoeg gegevens valt weg.
// Elke kaart: { soort, ... } met wat main.js nodig heeft om hem te tekenen.
export function wrappedKaarten(r, { wil = [] } = {}) {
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
    // De boeken van je topschrijver, beste eerst: hun covers komen op de kaart.
    const vanTop = topSchrijver
      ? r.boeken.filter((b) => b.auteurs.includes(topSchrijver.naam)).sort((a, b) => (b.sterren ?? 0) - (a.sterren ?? 0))
      : [];
    kaarten.push({
      soort: 'schrijvers',
      top: topSchrijver ? { naam: topSchrijver.naam, aantal: topSchrijver.aantal } : null,
      ids: vanTop.map((b) => b.id),
      nieuw: r.nieuweSchrijvers.length,
    });
  }

  // Je eigen woorden: hooguit twee zinnen uit je recensies, elk op een eigen kaart.
  for (const z of r.zinnen.slice(0, 2)) kaarten.push({ soort: 'quote', id: z.id, titel: z.titel, zin: z.zin });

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

  // Vooruitkijken: wat er nog op je ligt te wachten.
  if (wil.length) kaarten.push({ soort: 'vooruit', volgendJaar: Number(r.jaar) + 1, aantal: wil.length, ids: wil.slice(0, 6) });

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

function afgerond(ctx, x, y, b, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + b, y, x + b, y + h, r);
  ctx.arcTo(x + b, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + b, y, r);
  ctx.closePath();
}

// Een plaatje bijsnijden zoals object-fit: cover.
function tekenGevuld(ctx, img, x, y, b, h) {
  const schaal = Math.max(b / img.naturalWidth, h / img.naturalHeight);
  const w = img.naturalWidth * schaal;
  const hh = img.naturalHeight * schaal;
  ctx.drawImage(img, x + (b - w) / 2, y + (h - hh) / 2, w, hh);
}

// covers: geladen <img>'s van boeken uit dit jaar (alleen eigen, opgeslagen plaatjes).
function tekenSamenvatting(slot, covers = []) {
  const c = document.createElement('canvas');
  c.width = BREED;
  c.height = HOOG;
  const ctx = c.getContext('2d');
  const letters = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';
  const schreef = 'Georgia, "Times New Roman", serif';

  // Achtergrond: donkergroen, met daaroverheen een vage, wazige cover voor sfeer.
  ctx.fillStyle = '#0d2a20';
  ctx.fillRect(0, 0, BREED, HOOG);
  if (covers[0]) {
    ctx.save();
    ctx.filter = 'blur(60px) saturate(1.3)';
    ctx.globalAlpha = 0.55;
    tekenGevuld(ctx, covers[0], -200, -200, BREED + 400, HOOG + 400);
    ctx.restore();
  }
  const donker = ctx.createLinearGradient(0, 0, 0, HOOG);
  donker.addColorStop(0, 'rgba(8,24,18,0.35)');
  donker.addColorStop(0.55, 'rgba(8,24,18,0.75)');
  donker.addColorStop(1, 'rgba(8,24,18,0.95)');
  ctx.fillStyle = donker;
  ctx.fillRect(0, 0, BREED, HOOG);

  const x = 96;
  let y = 200;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#e3b23c';
  ctx.font = `700 40px ${letters}`;
  ctx.fillText('BOEKEN WRAPPED', x, y);
  y += 160;
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 170px ${schreef}`;
  ctx.fillText(slot.jaar, x - 6, y);
  y += 120;

  if (slot.type) {
    ctx.globalAlpha = 0.75;
    ctx.font = `400 38px ${letters}`;
    ctx.fillText('Mijn lezerstype', x, y);
    ctx.globalAlpha = 1;
    y += 84;
    ctx.fillStyle = '#f3cf6e';
    ctx.font = `800 80px ${schreef}`;
    ctx.fillText(slot.type.naam, x, y);
    y += 110;
  }

  // Cijfers in twee kolommen.
  const regels = samenvattingRegels(slot);
  const kolom = (BREED - 2 * x) / 2;
  regels.forEach(([label, waarde], i) => {
    const kx = x + (i % 2) * kolom;
    const ky = y + Math.floor(i / 2) * 170;
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 ${waarde.length > 12 ? 46 : 76}px ${letters}`;
    let w = waarde;
    while (ctx.measureText(w).width > kolom - 30 && w.length > 4) w = `${w.slice(0, -2).trimEnd()}…`;
    ctx.fillText(w, kx, ky);
    ctx.globalAlpha = 0.7;
    ctx.font = `400 32px ${letters}`;
    ctx.fillText(label, kx, ky + 50);
    ctx.globalAlpha = 1;
  });
  y += Math.ceil(regels.length / 2) * 170 + 20;

  // Een rij covers van de mooiste boeken.
  const rij = covers.slice(0, 4);
  if (rij.length) {
    const cb = 190;
    const ch = 285;
    const tussen = 26;
    const start = (BREED - (rij.length * cb + (rij.length - 1) * tussen)) / 2;
    const cy = Math.min(y + 20, HOOG - 330 - ch);
    rij.forEach((img, i) => {
      const cx = start + i * (cb + tussen);
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 30;
      ctx.shadowOffsetY = 12;
      afgerond(ctx, cx, cy, cb, ch, 8);
      ctx.fillStyle = '#222';
      ctx.fill();
      ctx.restore();
      ctx.save();
      afgerond(ctx, cx, cy, cb, ch, 8);
      ctx.clip();
      tekenGevuld(ctx, img, cx, cy, cb, ch);
      ctx.restore();
    });
  }

  ctx.textAlign = 'center';
  ctx.globalAlpha = 0.85;
  ctx.font = `italic 400 34px ${schreef}`;
  ctx.fillText('Een lezer leeft duizend levens voordat hij sterft.', BREED / 2, HOOG - 150);
  ctx.globalAlpha = 0.55;
  ctx.font = `600 28px ${letters}`;
  ctx.fillText('George R.R. Martin', BREED / 2, HOOG - 100);
  ctx.globalAlpha = 1;
  return c;
}

export function maakWrappedAfbeelding(slot, covers = []) {
  const naarBlob = (c) =>
    new Promise((klaar, fout) => c.toBlob((b) => (b ? klaar(b) : fout(new Error('leeg'))), 'image/jpeg', 0.9));
  // Lukt het met covers niet (een plaatje van een andere website), dan zonder.
  return naarBlob(tekenSamenvatting(slot, covers)).catch(() => naarBlob(tekenSamenvatting(slot, [])));
}
