// Eigen Bijbel (epub) op de telefoon: de gebruiker kiest één keer het bestand, de app haalt per
// hoofdstuk de kopjes, alinea's, poëzieregels en versnummers eruit en bewaart dat alleen op de
// telefoon (niet in de backup, niet online). Voetnoten en het watermerk van de uitgever laat hij weg.
import { db } from './db.js';
import { leesZip, leesTekst } from './epub.js';
import { boekCode } from './bijbel.js';

const META = 'bijbelTekst';
const BOEK = (code) => `bijbelTekst:${code}`;

const ENTITEITEN = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
function tekstVan(html) {
  return html
    .replace(/<span class="noteref">[\s\S]*?<\/span>/g, '')
    .replace(/<br\s*\/?>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) =>
      e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENTITEITEN[e] ?? m
    )
    .replace(/\s+/g, ' ');
}

// Een stuk HTML met versnummers -> [[vers of null, tekst], ...] (vers: 3, of '1-2' als verzen samen genummerd zijn)
function verzen(html) {
  const uit = [];
  const delen = html.split(/<span class="verseNum">\s*(\d+(?:\s*-\s*\d+)?)\s*<\/span>/);
  for (let i = 0; i < delen.length; i++) {
    if (i % 2 === 1) continue;
    const t = tekstVan(delen[i]).trim();
    // Een los vers als getal, samen genummerde verzen als tekst ('1-2').
    const label = i === 0 ? null : delen[i - 1].replace(/\s+/g, '');
    const vers = label === null ? null : /-/.test(label) ? label : Number(label);
    if (t || vers) uit.push([vers, t]);
  }
  return uit;
}

// 'Het evangelie volgens Matteüs' -> 'Matteüs', 'De eerste brief aan de Korintiërs' -> '1 Korintiërs',
// 'De handelingen van de apostelen' -> 'Handelingen', 'Openbaring van Johannes' -> 'Openbaring'.
const RANG = { eerste: '1 ', tweede: '2 ', derde: '3 ' };
export function kaleBoeknaam(t) {
  return t
    .replace(/^het evangelie volgens\s+/i, '')
    .replace(/^de handelingen van de apostelen$/i, 'Handelingen')
    .replace(/^openbaring van johannes$/i, 'Openbaring')
    .replace(/^de\s+(?:(eerste|tweede|derde)\s+)?brief\s+(?:aan|van)\s+(?:de\s+)?/i, (_, r) => RANG[r?.toLowerCase()] ?? '')
    .trim();
}

// Eén hoofdstuk (XHTML uit de epub) -> { boek, code, hoofdstuk, blokken }.
// Blokken: { k: 'kop', t } | { k: 'spreker', t } | { k: 'p', v: [[vers, tekst]] } | { k: 'q', r: [[[vers, tekst]], ...] }
export function leesHoofdstuk(xhtml) {
  const titel = tekstVan(xhtml.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)?.[1] ?? '').trim();
  const m = titel.match(/^(.*?)(?:\s+(\d+))?$/);
  const code = boekCode(kaleBoeknaam(m?.[1] ?? ''));
  if (!code) return null;
  let lijf = xhtml.slice(xhtml.indexOf('</h2>') + 5);
  // Voetnoten en de regel van de uitgever ('bedankt … voor het aanschaffen') horen niet bij de tekst.
  lijf = lijf.replace(/<div class="notesContainer">[\s\S]*$/, '').replace(/<div class="socont">[\s\S]*$/, '');
  const blokken = [];
  const patroon = /<h3[^>]*>([\s\S]*?)<\/h3>|<h4[^>]*>([\s\S]*?)<\/h4>|<div class="pogroup">([\s\S]*?)<\/div>\s*<\/div>|<div class="(?:ppar|blockindent|x-continued)">([\s\S]*?)<\/div>/g;
  let r;
  while ((r = patroon.exec(lijf))) {
    if (r[1] != null) blokken.push({ k: 'kop', t: tekstVan(r[1]).trim() });
    else if (r[2] != null) blokken.push({ k: 'spreker', t: tekstVan(r[2]).trim() });
    else if (r[3] != null) {
      const regels = [...(r[3] + '</div>').matchAll(/<div class="poline\d*">([\s\S]*?)<\/div>/g)].map((x) => verzen(x[1]));
      if (regels.length) blokken.push({ k: 'q', r: regels });
    } else if (r[4] != null) {
      const v = verzen(r[4]);
      if (v.length) blokken.push({ k: 'p', v });
    }
  }
  return { boek: m[1], code, hoofdstuk: Number(m[2] ?? 1), blokken };
}

export function vertalingNaam(titel) {
  if (/gewone taal/i.test(titel)) return { kort: 'BGT', telling: 'nbg' };
  if (/nieuwe bijbelvertaling|nbv/i.test(titel)) return { kort: /21/.test(titel) ? 'NBV21' : 'NBV', telling: 'nbg' };
  if (/basisbijbel/i.test(titel)) return { kort: 'BB', telling: 'bb' };
  return { kort: titel.slice(0, 20), telling: 'nbg' };
}

// De epub inlezen en bewaren. voortgang(n, totaal) houdt het scherm op de hoogte.
export async function laadBijbel(buffer, voortgang = () => {}) {
  const bestanden = leesZip(buffer);
  const opf = [...bestanden.keys()].find((n) => n.endsWith('.opf'));
  const titel = tekstVan((await leesTekst(bestanden, opf)).match(/<dc:title[^>]*>([\s\S]*?)<\/dc:title>/)?.[1] ?? 'Bijbel').trim();
  const html = [...bestanden.keys()].filter((n) => /\.x?html?$/i.test(n));
  const boeken = {};
  let hoofdstukken = 0;
  for (let i = 0; i < html.length; i++) {
    const h = leesHoofdstuk(await leesTekst(bestanden, html[i]));
    if (h?.blokken.length) {
      (boeken[h.code] ??= {})[h.hoofdstuk] = h.blokken;
      hoofdstukken++;
    }
    if (i % 40 === 0) voortgang(i, html.length);
  }
  if (hoofdstukken < 50) throw new Error('In dit bestand vond de app geen Bijbelhoofdstukken.');
  const naam = vertalingNaam(titel);
  await db.transaction('rw', db.instellingen, async () => {
    const oud = (await db.instellingen.get(META))?.waarde;
    for (const code of oud?.boeken ?? []) await db.instellingen.delete(BOEK(code));
    for (const [code, h] of Object.entries(boeken)) await db.instellingen.put({ sleutel: BOEK(code), waarde: h });
    await db.instellingen.put({ sleutel: META, waarde: {
        titel,
        ...naam,
        boeken: Object.keys(boeken),
        aantallen: Object.fromEntries(Object.entries(boeken).map(([c, h]) => [c, Math.max(...Object.keys(h).map(Number))])),
        hoofdstukken,
        op: new Date().toISOString(),
      },
    });
  });
  return { titel, ...naam, hoofdstukken };
}

export async function bijbelInfo() {
  return (await db.instellingen.get(META))?.waarde ?? null;
}

export async function hoofdstuk(code, nr) {
  return (await db.instellingen.get(BOEK(code)))?.waarde?.[nr] ?? null;
}

export async function verwijderBijbel() {
  const oud = await bijbelInfo();
  await db.transaction('rw', db.instellingen, async () => {
    for (const code of oud?.boeken ?? []) await db.instellingen.delete(BOEK(code));
    await db.instellingen.delete(META);
  });
}

// Hoeveel hoofdstukken elk boek in de ingeladen Bijbel heeft (één keer uitgerekend en onthouden).
let aantallenCache = null;
export async function hoofdstukAantallen() {
  const info = await bijbelInfo();
  if (!info) return {};
  if (info.aantallen) return info.aantallen;
  if (aantallenCache?.op === info.op) return aantallenCache.a;
  const a = {};
  for (const code of info.boeken) {
    const h = (await db.instellingen.get(BOEK(code)))?.waarde ?? {};
    a[code] = Math.max(0, ...Object.keys(h).map(Number));
  }
  aantallenCache = { op: info.op, a };
  await db.instellingen.put({ sleutel: META, waarde: { ...info, aantallen: a } });
  return a;
}
