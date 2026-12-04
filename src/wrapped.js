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
    return { kop: 'Je leesjaar in kaarten', regel: `Klaar op 31 december${dagen === 1 ? ', morgen al' : `, over ${dagen} dagen`}`, knop: 'Alvast kijken' };
  }
  return { kop: 'Je leesjaar staat klaar', regel: 'Je mooiste boeken en je eigen woorden', knop: 'Bekijk' };
}

const procent = (deel, geheel) => Math.round((deel / geheel) * 100);

// --- Extra kaarten (naar de lessen van Spotify Wrapped: één groot feit per kaart, een spelletje,
// iets om je mee te vereenzelvigen). Alles uit je eigen gegevens, op de telefoon zelf.

// Je boeken op papier op elkaar: zo'n 0,075 millimeter per bladzijde (een paperback van 300
// bladzijden is ruim 2 centimeter dik). Met iets bekends om de hoogte voor je te zien.
const HOOGTES = [
  { cm: 30, wat: 'een liniaal' },
  { cm: 75, wat: 'een keukentafel' },
  { cm: 120, wat: 'een kind van acht' },
  { cm: 180, wat: 'een volwassen man' },
  { cm: 211, wat: 'een voordeur' },
  { cm: 305, wat: 'een basketbalring' },
  { cm: 550, wat: 'een giraf' },
  { cm: 1000, wat: 'een huis van drie verdiepingen' },
];
export function stapel(bladzijden) {
  if (!(bladzijden >= 300)) return null;
  const cm = Math.round(bladzijden * 0.0075);
  const onder = [...HOOGTES].reverse().find((h) => h.cm <= cm);
  const boven = HOOGTES.find((h) => h.cm > cm);
  const zin = boven && cm >= boven.cm * 0.85 ? `Bijna zo hoog als ${boven.wat}.` : onder ? `Hoger dan ${onder.wat}.` : `Zo hoog als ${boven.wat}? Nog even doorlezen.`;
  return { cm, tekst: cm >= 100 ? `${(cm / 100).toLocaleString('nl-NL', { maximumFractionDigits: 2 })} meter` : `${cm} centimeter`, zin, hoogte: Math.min(1, cm / ((boven ?? onder).cm * 1.05)) };
}

// De leesdatum van een boek in dit jaar (bij herlezen de eerste in dit jaar).
const datumIn = (b, jaar) => (b.leesdata ?? []).filter((d) => d.slice(0, 4) === jaar).sort()[0] ?? '';

// Waarmee je het jaar begon en waarmee je het afsloot.
export function beginEnEind(volledig, jaar) {
  const lijst = volledig.filter((b) => datumIn(b, jaar)).sort((a, b) => datumIn(a, jaar).localeCompare(datumIn(b, jaar)));
  if (lijst.length < 2) return null;
  return { eerste: { id: lijst[0].id, datum: datumIn(lijst[0], jaar) }, laatste: { id: lijst.at(-1).id, datum: datumIn(lijst.at(-1), jaar) } };
}

// De genre-race: per maand de stand van je vier grootste genres, en wie er wanneer voorop lag.
export function genreRace(volledig, jaar) {
  const telling = {};
  for (const b of volledig) if (b.categorie && b.categorie !== 'Nog geen categorie' && datumIn(b, jaar)) telling[b.categorie] = (telling[b.categorie] ?? 0) + 1;
  const top = Object.entries(telling).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([naam]) => naam);
  if (top.length < 2) return null;
  const stand = Object.fromEntries(top.map((g) => [g, 0]));
  const leiders = [];
  for (let m = 1; m <= 12; m++) {
    const maand = `${jaar}-${String(m).padStart(2, '0')}`;
    for (const b of volledig) if (top.includes(b.categorie) && datumIn(b, jaar).slice(0, 7) === maand) stand[b.categorie]++;
    const max = Math.max(...Object.values(stand));
    // Bij gelijke stand blijft de vorige leider voorop.
    const vorige = leiders.at(-1)?.genre;
    const leider = max === 0 ? null : stand[vorige] === max ? vorige : top.find((g) => stand[g] === max);
    if (leider && leider !== vorige) leiders.push({ genre: leider, maand });
  }
  return { genres: top.map((g) => ({ naam: g, aantal: telling[g] })), wissels: leiders };
}

// Je dunste boek (naast het dikste).
export function dunste(volledig, langsteId) {
  const lijst = volledig.filter((b) => Number.isInteger(b.paginas) && b.paginas > 0 && b.id !== langsteId).sort((a, b) => a.paginas - b.paginas);
  return lijst[0] ? { id: lijst[0].id, titel: lijst[0].titel, paginas: lijst[0].paginas } : null;
}

// Je leesleeftijd (zoals 'Listening Age' bij Spotify): hoe oud de boeken zijn die je las.
// Alleen als van de meeste boeken het jaar van uitgave bekend is.
export function leesLeeftijd(volledig, jaar) {
  const j = Number(jaar);
  const met = volledig.filter((b) => Number.isInteger(b.jaar) && b.jaar > 1400 && b.jaar <= j);
  if (met.length < 3 || met.length < volledig.length * 0.5) return null;
  const leeftijd = Math.round(met.reduce((s, b) => s + (j - b.jaar), 0) / met.length);
  const oudste = [...met].sort((a, b) => a.jaar - b.jaar)[0];
  const nieuw = met.filter((b) => b.jaar >= j - 1).length;
  const zin =
    leeftijd <= 3
      ? 'Je leest wat net uit is: jij loopt voorop.'
      : leeftijd <= 15
        ? 'Een mooie mix van nieuw en wat zich al bewezen heeft.'
        : 'Je houdt van boeken die de tijd doorstaan.';
  return { leeftijd, zin, oudste: { id: oudste.id, titel: oudste.titel, jaar: oudste.jaar }, nieuw };
}

// Quiz: welk boek gaf je het hoogst? Alleen als er één duidelijke winnaar is en twee boeken
// met minder sterren om uit te kiezen. 'kies' maakt de volgorde vast per jaar (geen toeval).
export function quiz(volledig, jaar) {
  const met = volledig.filter((b) => b.sterren).sort((a, b) => b.sterren - a.sterren || (b.recensie?.length ?? 0) - (a.recensie?.length ?? 0));
  if (met.length < 3 || met[0].sterren === met[1].sterren) return null;
  const anderen = met.filter((b) => b.sterren < met[0].sterren);
  // Twee anderen, liefst verschillend van oordeel: de eerste na de winnaar en de laagste.
  const keuze = [met[0], anderen[0], anderen.at(-1) === anderen[0] ? anderen[1] : anderen.at(-1)].filter(Boolean);
  if (keuze.length < 3) return null;
  const plek = Number(jaar) % 3;
  const opties = [keuze[1], keuze[2]];
  opties.splice(plek, 0, keuze[0]);
  return { opties: opties.map((b) => ({ id: b.id, titel: b.titel, sterren: b.sterren })), winnaar: met[0].id };
}
const getal = (n) => n.toLocaleString('nl-NL');

// De kaarten, in volgorde. Een kaart zonder genoeg gegevens valt weg.
// Elke kaart: { soort, ... } met wat main.js nodig heeft om hem te tekenen.
export function wrappedKaarten(r, { wil = [], volledig = [] } = {}) {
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
  const hoog = stapel(r.bladzijden);
  if (hoog) kaarten.push({ soort: 'stapel', bladzijden: r.bladzijden, ...hoog });

  if (r.drukste?.aantal) {
    kaarten.push({ soort: 'maanden', perMaand: r.perMaand, drukste: maandNaam(r.drukste.maand, false), druksteAantal: r.drukste.aantal });
  }

  const begin = beginEnEind(volledig, r.jaar);
  if (begin) kaarten.push({ soort: 'begin', ...begin });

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

  const race = genreRace(volledig, r.jaar);
  if (race && race.wissels.length) kaarten.push({ soort: 'race', ...race });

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
      dunste: r.langste ? dunste(volledig, r.langste.id) : null,
      vorm: vorm ? { naam: vorm.naam, procent: procent(vorm.aantal, r.vormen.reduce((s, v) => s + v.aantal, 0)) } : null,
    });
  }

  const oud = leesLeeftijd(volledig, r.jaar);
  if (oud) kaarten.push({ soort: 'leeftijd', ...oud });

  const raad = quiz(volledig, r.jaar);
  if (raad) kaarten.push({ soort: 'quiz', ...raad });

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
