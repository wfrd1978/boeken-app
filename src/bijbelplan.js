// De Bijbel in twee jaar: wat je gelezen hebt (per dag het Oude en Nieuwe Testament) en je
// aantekeningen bij Bijbelgedeelten. Beide staan in de app en gaan mee in de backup.
import { db } from './db.js';
import { BIJBELBOEKEN, DAGEN } from './bijbel.js';

const VOORTGANG = 'bijbelVoortgang';
const AANTEKENINGEN = 'bijbelAantekeningen';
const CODES = new Set(BIJBELBOEKEN.map(([c]) => c));
const vandaagIso = () => new Date().toISOString().slice(0, 10);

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

// De eerste dag tot en met vandaag die nog niet helemaal gelezen is; anders vandaag zelf.
export function dagOmTeLezen(rooster, v, vandaag) {
  for (let d = 1; d <= vandaag; d++) if (!dagKlaar(v, rooster[d - 1])) return d;
  return vandaag;
}

export function telKlaar(rooster, v) {
  return rooster.filter((e) => dagKlaar(v, e)).length;
}

// Hoeveel dagen tot en met vandaag nog niet gelezen zijn.
export function achterstand(rooster, v, vandaag) {
  let n = 0;
  for (let d = 1; d <= vandaag; d++) if (!dagKlaar(v, rooster[d - 1])) n++;
  return n;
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
    return bewaarAantekeningen(lijst.map((x) => (x.id === a.id ? { ...x, tekst: a.tekst, gewijzigd: nu } : x)));
  }
  const nieuw = { id: `b${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, code: a.code, hoofdstuk: a.hoofdstuk, vers: a.vers || '', tekst: a.tekst, datum: nu };
  return bewaarAantekeningen([...lijst, nieuw]);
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
    }));
}
