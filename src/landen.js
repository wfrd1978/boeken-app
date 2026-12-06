// Uit welk land komen je schrijvers? Voor de kaart 'Je las de wereld rond' in Wrapped.
// Eerst de KB (die kent de schrijver als persoon, soms met nationaliteit en bijna altijd met
// een koppeling naar Wikidata); ontbreekt het land, dan Wikidata via die koppeling: precies deze
// persoon, geen naamgenoot. Een half jaar bewaard (niet in de backup).
import { db } from './db.js';
import { kaal } from './dubbel.js';
import { kbPersoon } from './kb.js';

const SLEUTEL = 'schrijverLanden';
const DAGEN = 180;
const MISLUKT_DAGEN = 7;

// 'SE' -> '🇸🇪'
export function vlag(code) {
  return /^[A-Z]{2}$/.test(code ?? '') ? String.fromCodePoint(...[...code].map((c) => 127397 + c.charCodeAt(0))) : '';
}

export function landNaam(code) {
  try {
    return new Intl.DisplayNames(['nl'], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}

// In een zin: 'uit de Verenigde Staten', 'uit het Verenigd Koninkrijk'.
const MET_LIDWOORD = { US: 'de Verenigde Staten', GB: 'het Verenigd Koninkrijk', AE: 'de Verenigde Arabische Emiraten', PH: 'de Filipijnen', DO: 'de Dominicaanse Republiek', CZ: 'Tsjechië', CF: 'de Centraal-Afrikaanse Republiek' };
export function landInZin(code) {
  return MET_LIDWOORD[code] ?? landNaam(code);
}

// Landen tellen: per land het aantal schrijvers, meeste eerst.
export function telLanden(landPerSchrijver) {
  const tel = new Map();
  for (const code of Object.values(landPerSchrijver)) if (code) tel.set(code, (tel.get(code) ?? 0) + 1);
  return [...tel.entries()].map(([code, aantal]) => ({ code, aantal })).sort((a, b) => b.aantal - a.aantal || landNaam(a.code).localeCompare(landNaam(b.code), 'nl'));
}

async function wikidataLanden(qids) {
  if (!qids.length) return {};
  // Land via staatsburgerschap (P27); heeft dat land geen landcode (zoals 'Koninkrijk Denemarken'),
  // dan de code van het land waar het bij hoort (P17).
  // Lukt dat niet, dan het land van de geboorteplaats (Kopenhagen -> Denemarken).
  const vraag = `SELECT ?p ?iso ?geb WHERE { VALUES ?p { ${qids.map((q) => `wd:${q}`).join(' ')} }
  OPTIONAL { ?p wdt:P27 ?land . { ?land wdt:P297 ?iso } UNION { ?land wdt:P17 ?staat . ?staat wdt:P297 ?iso } }
  OPTIONAL { ?p wdt:P19 ?plaats . ?plaats wdt:P17 ?gland . ?gland wdt:P297 ?geb } }`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(vraag)}`, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`Wikidata ${res.status}`);
    const uit = {};
    const voorkeur = {};
    for (const r of (await res.json())?.results?.bindings ?? []) {
      const q = r.p.value.match(/Q\d+$/)?.[0];
      const iso = r.iso?.value;
      if (q && iso && !voorkeur[q]) {
        uit[q] = iso.toUpperCase();
        voorkeur[q] = true;
      } else if (q && !uit[q] && r.geb?.value) uit[q] = r.geb.value.toUpperCase();
    }
    return uit;
  } finally {
    clearTimeout(timer);
  }
}

// { naam: 'SE' | '' } voor deze schrijvers; wat bewaard is meteen, de rest opgezocht (vier tegelijk).
export async function landenVan(namen) {
  const bewaard = (await db.instellingen.get(SLEUTEL))?.waarde ?? {};
  const geldig = (v) => v && Date.now() - Date.parse(v.op) < (v.land || v.zeker ? DAGEN : MISLUKT_DAGEN) * 86400000;
  const uniek = [...new Set(namen.filter(Boolean))];
  const open = navigator.onLine ? uniek.filter((n) => !geldig(bewaard[kaal(n).trim()])) : [];
  if (open.length) {
    const gevonden = {};
    const rij = [...open];
    const werker = async () => {
      while (rij.length) {
        const naam = rij.shift();
        try {
          gevonden[naam] = (await kbPersoon(naam)) ?? { land: '', wikidata: '', zeker: true };
        } catch {
          // Later opnieuw.
        }
      }
    };
    await Promise.all([werker(), werker(), werker(), werker()]);
    const zonder = Object.values(gevonden).filter((g) => !g.land && g.wikidata).map((g) => g.wikidata);
    let wd = {};
    let wdGelukt = true;
    try {
      wd = await wikidataLanden([...new Set(zonder)]);
    } catch {
      wdGelukt = false;
    }
    const nu = (await db.instellingen.get(SLEUTEL))?.waarde ?? {};
    const op = new Date().toISOString();
    for (const [naam, g] of Object.entries(gevonden)) {
      const land = g.land || wd[g.wikidata] || '';
      // Wikidata gaf een storing: niets bewaren, de volgende keer opnieuw.
      if (!land && g.wikidata && !wdGelukt) continue;
      // Wel een koppeling maar geen land, of de KB kent hem niet: zeker (een half jaar).
      // Gevonden zonder koppeling en zonder land: over een week nog eens.
      nu[kaal(naam).trim()] = { land, op, zeker: Boolean(land) || g.zeker || Boolean(g.wikidata) };
    }
    await db.instellingen.put({ sleutel: SLEUTEL, waarde: nu });
    Object.assign(bewaard, nu);
  }
  return Object.fromEntries(uniek.map((n) => [n, bewaard[kaal(n).trim()]?.land ?? '']));
}
