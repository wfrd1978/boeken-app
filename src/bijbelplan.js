// De Bijbel in twee jaar: wat je gelezen hebt (per dag het Oude en Nieuwe Testament) en je
// aantekeningen bij Bijbelgedeelten. Beide staan in de app en gaan mee in de backup.
import { db } from './db.js';
import { BIJBELBOEKEN, DAGEN } from './bijbel.js';

const VOORTGANG = 'bijbelVoortgang';
const AANTEKENINGEN = 'bijbelAantekeningen';
const CODES = new Set(BIJBELBOEKEN.map(([c]) => c));
// De datum van vandaag op de telefoon zelf (niet in Londense tijd).
export function vandaagIso(nu = new Date()) {
  return `${nu.getFullYear()}-${String(nu.getMonth() + 1).padStart(2, '0')}-${String(nu.getDate()).padStart(2, '0')}`;
}

// --- Voortgang: { '12': { ot: '2027-01-12', nt: '2027-01-12' }, ... } ---

export async function bijbelVoortgang() {
  return (await db.instellingen.get(VOORTGANG))?.waarde ?? {};
}

// soorten: ['ot'], ['nt'] of beide; aan: gelezen of weer ongelezen.
export async function markeerGelezen(dag, soorten, aan = true) {
  const v = await bijbelVoortgang();
  const d = { ...(v[dag] ?? {}) };
  for (const s of soorten) {
    if (aan) d[s] ??= vandaagIso();
    else delete d[s];
  }
  if (Object.keys(d).length) v[dag] = d;
  else delete v[dag];
  await db.instellingen.put({ sleutel: VOORTGANG, waarde: v });
  return v;
}

const delenVan = (e) => ['ot', 'nt'].filter((k) => e?.[k]);

export function gedeelteGelezen(v, dag, soort) {
  return Boolean(v?.[dag]?.[soort]);
}

export function dagKlaar(v, e) {
  return Boolean(e) && delenVan(e).every((k) => v?.[e.d]?.[k]);
}

// Het plan loopt op dagen, niet op de kalender: je leest dag 1, dan dag 2, enzovoort.
// Heb je vandaag een dag voltooid, dan blijft die staan (met een vinkje) tot morgen;
// anders is het de eerste dag die nog niet gelezen is.
export function voltooidOp(v, e) {
  if (!dagKlaar(v, e)) return '';
  return delenVan(e)
    .map((k) => v[e.d][k])
    .sort()
    .at(-1);
}

export function huidigeDag(rooster, v, vandaag = vandaagIso()) {
  let vandaagKlaar = 0;
  for (const e of rooster) if (voltooidOp(v, e) === vandaag) vandaagKlaar = Math.max(vandaagKlaar, e.d);
  const eersteOpen = rooster.find((e) => !dagKlaar(v, e))?.d ?? 0;
  if (vandaagKlaar) return { dag: vandaagKlaar, klaar: true, volgende: eersteOpen };
  return { dag: eersteOpen || rooster.length, klaar: !eersteOpen, volgende: eersteOpen };
}

// Wanneer je begon met het leesplan: de vroegste datum waarop je iets afvinkte. Nog niet
// begonnen? Dan vandaag (de maanden schuiven mee tot je start).
export function startDatum(v, vandaag = vandaagIso()) {
  const datums = Object.values(v ?? {}).flatMap((d) => [d?.ot, d?.nt]).filter((x) => typeof x === 'string');
  return datums.length ? datums.sort()[0] : vandaag;
}

export function telKlaar(rooster, v) {
  return rooster.filter((e) => dagKlaar(v, e)).length;
}

export function schoneVoortgang(x) {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return null;
  const schoon = {};
  for (const [dag, d] of Object.entries(x)) {
    const nr = Number(dag);
    if (!Number.isInteger(nr) || nr < 1 || nr > DAGEN || !d || typeof d !== 'object') continue;
    const s = {};
    for (const k of ['ot', 'nt']) if (typeof d[k] === 'string' && /^\d{4}-\d{2}-\d{2}/.test(d[k])) s[k] = d[k].slice(0, 10);
    if (Object.keys(s).length) schoon[nr] = s;
  }
  return schoon;
}

// --- Aantekeningen: [{ id, code, hoofdstuk, vers ('5' of '5-7', of '' voor het hele hoofdstuk), tekst, datum }] ---

export async function bijbelAantekeningen() {
  return (await db.instellingen.get(AANTEKENINGEN))?.waarde ?? [];
}

async function bewaarAantekeningen(lijst) {
  await db.instellingen.put({ sleutel: AANTEKENINGEN, waarde: lijst });
  return lijst;
}

export async function bewaarBijbelAantekening(a) {
  const lijst = await bijbelAantekeningen();
  const nu = new Date().toISOString();
  if (a.id && lijst.some((x) => x.id === a.id)) {
    await bewaarAantekeningen(lijst.map((x) => (x.id === a.id ? { ...x, tekst: a.tekst, gewijzigd: nu } : x)));
    return a.id;
  }
  const nieuw = { id: `b${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, code: a.code, hoofdstuk: a.hoofdstuk, vers: a.vers || '', tekst: a.tekst, datum: nu, ...(a.vertaling ? { vertaling: String(a.vertaling).slice(0, 20) } : {}) };
  await bewaarAantekeningen([...lijst, nieuw]);
  return nieuw.id;
}

export async function verwijderBijbelAantekening(id) {
  return bewaarAantekeningen((await bijbelAantekeningen()).filter((x) => x.id !== id));
}

// Verzen samenvatten: [5, 6, 7] -> '5-7', [3] -> '3'.
export function versLabel(nummers) {
  const n = [...new Set(nummers.map(Number).filter((x) => x > 0))].sort((a, b) => a - b);
  if (!n.length) return '';
  return n.length === 1 ? String(n[0]) : `${n[0]}-${n.at(-1)}`;
}

// Gesorteerd in de volgorde van de Bijbel, dan hoofdstuk en vers.
export function sorteerAantekeningen(lijst) {
  const plek = Object.fromEntries(BIJBELBOEKEN.map(([c], i) => [c, i]));
  const eersteVers = (a) => Number(String(a.vers || '0').split('-')[0]);
  return [...lijst].sort((a, b) => plek[a.code] - plek[b.code] || a.hoofdstuk - b.hoofdstuk || eersteVers(a) - eersteVers(b) || a.datum.localeCompare(b.datum));
}

export function schoneBijbelAantekeningen(x) {
  if (!Array.isArray(x)) return null;
  return x
    .filter(
      (a) =>
        a &&
        CODES.has(a.code) &&
        Number.isInteger(a.hoofdstuk) &&
        a.hoofdstuk >= 1 &&
        a.hoofdstuk <= 150 &&
        typeof a.tekst === 'string' &&
        a.tekst.trim()
    )
    .map((a) => ({
      id: typeof a.id === 'string' && a.id ? a.id.slice(0, 40) : `b${Math.random().toString(36).slice(2, 10)}`,
      code: a.code,
      hoofdstuk: a.hoofdstuk,
      vers: typeof a.vers === 'string' && /^\d{1,3}(-\d{1,3})?$/.test(a.vers) ? a.vers : '',
      tekst: a.tekst.slice(0, 20000),
      datum: typeof a.datum === 'string' ? a.datum : '',
      ...(typeof a.gewijzigd === 'string' ? { gewijzigd: a.gewijzigd } : {}),
      ...(typeof a.vertaling === 'string' && a.vertaling ? { vertaling: a.vertaling.slice(0, 20) } : {}),
    }));
}

// De cover van de Bijbel bij Nu aan het lezen: de NBV21 Standaardeditie (ISBN 9789089124005),
// één keer opgehaald en op de telefoon bewaard. zoek: functie die een cover zoekt (zoeken.js).
const COVER = 'bijbelCover';
const NBV_ISBN = '9789089124005';
const coverAdres = new Map();
// isbn: een andere uitgave (bijvoorbeeld de BGT), apart bewaard onder bijbelCover:ISBN.
export async function bijbelCover(zoek, haal, isbn = NBV_ISBN) {
  if (coverAdres.has(isbn)) return coverAdres.get(isbn);
  const sleutel = isbn === NBV_ISBN ? COVER : `${COVER}:${isbn}`;
  const klaar = (adres) => (coverAdres.set(isbn, adres), adres);
  const op = (await db.instellingen.get(sleutel))?.waarde;
  if (op?.cover instanceof Blob) return klaar(URL.createObjectURL(op.cover));
  if (op?.coverUrl) return klaar(op.coverUrl);
  if (op?.geprobeerd && Date.now() - op.geprobeerd < 7 * 86400000) return '';
  let gevonden = await zoek({ isbn, titel: isbn === NBV_ISBN ? 'NBV21 Standaardeditie' : 'Bijbel', auteurs: [] }, { opTitel: false }).catch(() => ({}));
  // Reserve voor de NBV21: dezelfde kaft (de editie met deuterocanonieke boeken) bij Open Library.
  if (!gevonden?.cover && !gevonden?.coverUrl && isbn === NBV_ISBN) {
    const url = 'https://covers.openlibrary.org/b/id/13175340-L.jpg';
    const blob = await haal(url).catch(() => null);
    gevonden = blob ? { cover: blob, coverUrl: url } : {};
  }
  if (gevonden?.cover || gevonden?.coverUrl) {
    await db.instellingen.put({ sleutel, waarde: { cover: gevonden.cover ?? null, coverUrl: gevonden.coverUrl ?? '' } });
    return klaar(gevonden.cover ? URL.createObjectURL(gevonden.cover) : gevonden.coverUrl);
  }
  await db.instellingen.put({ sleutel, waarde: { geprobeerd: Date.now() } });
  return '';
}

// 'Ongedaan maken' na verwijderen: de aantekening precies zo terugzetten.
export async function herstelBijbelAantekening(a) {
  const lijst = (await bijbelAantekeningen()).filter((x) => x.id !== a.id);
  return bewaarAantekeningen([...lijst, a]);
}
