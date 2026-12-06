// Eigen Bijbel (epub) op de telefoon: de gebruiker kiest één keer het bestand, de app haalt per
// hoofdstuk de kopjes, alinea's, poëzieregels en versnummers eruit en bewaart dat alleen op de
// telefoon (niet in de backup, niet online). Voetnoten en het watermerk van de uitgever laat hij weg.
import { db } from './db.js';
import { leesZip, leesTekst } from './epub.js';
import { boekCode, inBereik } from './bijbel.js';

// Meerdere vertalingen. De eerste ingeladen Bijbel staat onder de oude sleutels (id ''), zodat er aan
// bestaande gegevens niets verandert; elke volgende vertaling krijgt een eigen id.
const META = 'bijbelTekst';
const LIJST = 'bijbelVertalingen';
const BOEK = (code, id = '') => (id ? `bijbelTekst:${id}:${code}` : `bijbelTekst:${code}`);
const ACTIEF = 'bijbelActief';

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

// Een stuk lopende tekst -> een alinea, of (BasisBijbel) dichtregels: daar staat elke regel van een
// psalm of lied op een eigen regel in de HTML, en een alinea proza op één regel.
function tekstBlok(html, regels) {
  if (regels && html.split(/\n/).filter((x) => /[\p{L}\d]/u.test(tekstVan(x))).length > 1) {
    const r = html
      .split(/\n|(?=<span class="verseNum">)/)
      .map(verzen)
      .map((rij) => rij.filter(([v, t]) => v != null || /[\p{L}\d]/u.test(t)))
      .filter((rij) => rij.length);
    if (r.length > 1) return { k: 'q', r };
  }
  const v = verzen(html);
  return v.length ? { k: 'p', v } : null;
}

// Eén hoofdstuk (XHTML uit de epub) -> { boek, code, hoofdstuk, blokken }.
// Blokken: { k: 'kop', t } | { k: 'spreker', t } | { k: 'p', v: [[vers, tekst]] } | { k: 'q', r: [[[vers, tekst]], ...] }
// regels: losse regels in de HTML zijn dichtregels (BasisBijbel).
export function leesHoofdstuk(xhtml, { regels = false } = {}) {
  const titel = tekstVan(xhtml.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)?.[1] ?? '').trim();
  const m = titel.match(/^(.*?)(?:\s+(\d+))?$/);
  const code = boekCode(kaleBoeknaam(m?.[1] ?? ''));
  if (!code) return null;
  let lijf = xhtml.slice(xhtml.indexOf('</h2>') + 5);
  // Voetnoten en de regel van de uitgever ('bedankt … voor het aanschaffen') horen niet bij de tekst.
  lijf = lijf.replace(/<div class="notesContainer">[\s\S]*$/, '').replace(/<div class="socont">[\s\S]*$/, '');
  lijf = lijf.replace(/<\/body>[\s\S]*$/, '');
  const blokken = [];
  const voeg = (b) => b && blokken.push(b);
  // Tekst die niet in een blok staat (bij de BasisBijbel het begin van elk hoofdstuk) telt ook mee.
  const los = (html) => {
    if (/class="verseNum"/.test(html)) voeg(tekstBlok(html.replace(/<\/?div[^>]*>/g, ''), regels));
  };
  const patroon = /<h3[^>]*>([\s\S]*?)<\/h3>|<h4[^>]*>([\s\S]*?)<\/h4>|<div class="pogroup">([\s\S]*?)<\/div>\s*<\/div>|<div class="(?:ppar|blockindent|x-continued)">([\s\S]*?)<\/div>/g;
  let r;
  let vorige = 0;
  while ((r = patroon.exec(lijf))) {
    los(lijf.slice(vorige, r.index));
    vorige = patroon.lastIndex;
    if (r[1] != null) blokken.push({ k: 'kop', t: tekstVan(r[1]).trim() });
    else if (r[2] != null) blokken.push({ k: 'spreker', t: tekstVan(r[2]).trim() });
    else if (r[3] != null) {
      const rg = [...(r[3] + '</div>').matchAll(/<div class="poline\d*">([\s\S]*?)<\/div>/g)].map((x) => verzen(x[1]));
      if (rg.length) blokken.push({ k: 'q', r: rg });
    } else if (r[4] != null) voeg(tekstBlok(r[4], regels));
  }
  los(lijf.slice(vorige));
  return { boek: m[1], code, hoofdstuk: Number(m[2] ?? 1), blokken };
}

export function vertalingNaam(titel) {
  if (/gewone taal/i.test(titel)) return { kort: 'BGT', telling: 'nbg' };
  if (/nieuwe bijbelvertaling|nbv/i.test(titel)) return { kort: /21/.test(titel) ? 'NBV21' : 'NBV', telling: 'nbg' };
  if (/basisbijbel/i.test(titel)) return { kort: 'BB', telling: 'bb' };
  if (/herziene statenvertaling|\bhsv\b/i.test(titel)) return { kort: 'HSV', telling: 'bb' };
  if (/statenvertaling/i.test(titel)) return { kort: 'SV', telling: 'bb' };
  if (/nbg.?51|nbg-vertaling 1951/i.test(titel)) return { kort: 'NBG51', telling: 'nbg' };
  if (/willibrord/i.test(titel)) return { kort: 'WV', telling: 'nbg' };
  if (/naardense/i.test(titel)) return { kort: 'NB', telling: 'nbg' };
  return { kort: titel.replace(/^(de\s+)?bijbel\s*[-:–]?\s*/i, '').slice(0, 14) || 'Bijbel', telling: 'nbg' };
}

// Telt Joël vier hoofdstukken (NBV, BGT) of drie (BasisBijbel, Statenvertaling)? Dat bepaalt de telling.
export function tellingUit(aantallen, gok) {
  if (aantallen.JOL === 4 || aantallen.MAL === 3) return 'nbg';
  if (aantallen.JOL === 3 || aantallen.MAL === 4) return 'bb';
  return gok;
}

const lees = async (sleutel) => (await db.instellingen.get(sleutel))?.waarde ?? null;

// Alle ingeladen vertalingen: [{ id, titel, kort, telling, boeken, aantallen, hoofdstukken, op }]
export async function vertalingen() {
  const eerste = await lees(META);
  const rest = (await lees(LIJST)) ?? [];
  return [...(eerste ? [{ ...eerste, id: '' }] : []), ...rest];
}

function actiefId() {
  try {
    return localStorage.getItem(ACTIEF) ?? '';
  } catch {
    return '';
  }
}
export function kiesVertaling(id) {
  try {
    localStorage.setItem(ACTIEF, id);
  } catch {
    // Niet erg: dan de eerste.
  }
}
async function actief(id = actiefId()) {
  const alle = await vertalingen();
  return alle.find((v) => v.id === id) ?? alle[0] ?? null;
}

// De epub inlezen en bewaren. voortgang(n, totaal) houdt het scherm op de hoogte.
export async function laadBijbel(buffer, voortgang = () => {}) {
  const bestanden = leesZip(buffer);
  const opf = [...bestanden.keys()].find((n) => n.endsWith('.opf'));
  const titel = tekstVan((await leesTekst(bestanden, opf)).match(/<dc:title[^>]*>([\s\S]*?)<\/dc:title>/)?.[1] ?? 'Bijbel').trim();
  const html = [...bestanden.keys()].filter((n) => /\.x?html?$/i.test(n));
  const regels = vertalingNaam(titel).kort === 'BB';
  const boeken = {};
  let hoofdstukken = 0;
  for (let i = 0; i < html.length; i++) {
    const h = leesHoofdstuk(await leesTekst(bestanden, html[i]), { regels });
    if (h?.blokken.length) {
      (boeken[h.code] ??= {})[h.hoofdstuk] = h.blokken;
      hoofdstukken++;
    }
    if (i % 40 === 0) voortgang(i, html.length);
  }
  if (hoofdstukken < 50) throw new Error('In dit bestand vond de app geen Bijbelhoofdstukken.');
  const naam = vertalingNaam(titel);
  const aantallen = Object.fromEntries(Object.entries(boeken).map(([c, h]) => [c, Math.max(...Object.keys(h).map(Number))]));
  naam.telling = tellingUit(aantallen, naam.telling);
  const meta = { titel, ...naam, boeken: Object.keys(boeken), aantallen, hoofdstukken, op: new Date().toISOString() };
  // Dezelfde vertaling opnieuw: die vervangen. Een nieuwe: erbij (de eerste onder de oude sleutels).
  const alle = await vertalingen();
  const zelfde = alle.find((v) => v.titel === titel || v.kort === naam.kort);
  const id = zelfde ? zelfde.id : alle.length ? `v${Date.now().toString(36)}` : '';
  await db.transaction('rw', db.instellingen, async () => {
    for (const code of zelfde?.boeken ?? []) await db.instellingen.delete(BOEK(code, id));
    for (const [code, h] of Object.entries(boeken)) await db.instellingen.put({ sleutel: BOEK(code, id), waarde: h });
    if (id === '') await db.instellingen.put({ sleutel: META, waarde: meta });
    else {
      const rest = ((await db.instellingen.get(LIJST))?.waarde ?? []).filter((v) => v.id !== id);
      await db.instellingen.put({ sleutel: LIJST, waarde: [...rest, { ...meta, id }] });
    }
  });
  kiesVertaling(id);
  aantallenCache = null;
  return { titel, ...naam, hoofdstukken };
}

// De vertaling waarin je nu leest (of de eerste).
export async function bijbelInfo(id) {
  return actief(id);
}

export async function hoofdstuk(code, nr, id) {
  const v = await actief(id);
  if (!v) return null;
  return (await db.instellingen.get(BOEK(code, v.id)))?.waarde?.[nr] ?? null;
}

// Eén vertaling verwijderen. Was het de eerste, dan schuift de volgende niet op (die houdt zijn eigen id).
export async function verwijderBijbel(id) {
  const oud = await actief(id);
  if (!oud) return;
  await db.transaction('rw', db.instellingen, async () => {
    for (const code of oud.boeken ?? []) await db.instellingen.delete(BOEK(code, oud.id));
    if (oud.id === '') await db.instellingen.delete(META);
    else {
      const rest = ((await db.instellingen.get(LIJST))?.waarde ?? []).filter((v) => v.id !== oud.id);
      await db.instellingen.put({ sleutel: LIJST, waarde: rest });
    }
  });
  if (actiefId() === oud.id) kiesVertaling((await vertalingen())[0]?.id ?? '');
}

// Hoeveel hoofdstukken elk boek in de ingeladen Bijbel heeft (één keer uitgerekend en onthouden).
let aantallenCache = null;
export async function hoofdstukAantallen() {
  const info = await bijbelInfo();
  if (!info) return {};
  if (info.aantallen) return info.aantallen;
  if (info.id) return {};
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

// De tekst van een paar verzen uit een hoofdstuk ('15' of '14-16'), als één regel. Zonder verzen: ''.
export function versTekst(blokken, verzen) {
  if (!blokken || !verzen) return '';
  const uit = [];
  let nu = null;
  const neem = (rij) => {
    for (const [v, t] of rij) {
      if (v != null) nu = v;
      if (nu != null && t && inBereik(nu, verzen)) uit.push(t);
    }
  };
  for (const b of blokken) {
    if (b.k === 'p') neem(b.v);
    else if (b.k === 'q') b.r.forEach(neem);
  }
  return uit.join(' ').replace(/\s+/g, ' ').trim();
}
