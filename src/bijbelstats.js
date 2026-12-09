// Statistieken bij De Bijbel in twee jaar: hoe je elk gedeelte deed (gelezen in de app, geluisterd,
// of elders), in welke vertaling, hoeveel minuten je luisterde en hoeveel tekst je las.
// Alles staat op de telefoon en gaat mee in de backup. Geen reeksen of druk: alleen terugkijken.
import { db } from './db.js';
import { delen, DAGEN, BIJBELBOEKEN, boekNaam } from './bijbel.js';
import { vandaagIso, dagKlaar, voltooidOp } from './bijbelplan.js';

const SLEUTEL = 'bijbelStatistiek';
export const WOORDEN_PER_BLZ = 450; // ongeveer een bladzijde van een gewone Bijbel
const HOE = new Set(['gelezen', 'geluisterd', 'elders']);

// { gedeelten: { '5:ot': { hoe, vertaling?, tijd, woorden? } }, luisteren: { 'jjjj-mm-dd': sec }, podcast: { '5': sec }, woorden: { '5:ot': n } }
export function leegStatistiek() {
  return { gedeelten: {}, luisteren: {}, podcast: {}, woorden: {} };
}

export async function bijbelStatistiek() {
  return { ...leegStatistiek(), ...((await db.instellingen.get(SLEUTEL))?.waarde ?? {}) };
}

async function bewaar(s) {
  await db.instellingen.put({ sleutel: SLEUTEL, waarde: s });
  return s;
}

// Hoe je een hele dag afvinkte zonder de lezer: heb je de podcast (bijna) helemaal gehoord, dan geluisterd.
export function hoeAfgevinkt(s, e) {
  const gehoord = s?.podcast?.[e.d] ?? 0;
  return e.s && gehoord >= e.s * 0.8 ? 'geluisterd' : 'elders';
}

// Vastleggen wanneer je een gedeelte afvinkt (aan) of weer weghaalt (uit). De eerste keer telt.
export async function registreer(dag, soorten, { aan = true, hoe = 'elders', vertaling = '', woorden = 0, nu = new Date() } = {}) {
  const s = await bijbelStatistiek();
  for (const k of soorten) {
    const sleutel = `${dag}:${k}`;
    if (!aan) {
      delete s.gedeelten[sleutel];
      continue;
    }
    if (s.gedeelten[sleutel]) continue;
    s.gedeelten[sleutel] = {
      hoe,
      tijd: nu.toISOString(),
      ...(hoe === 'gelezen' && vertaling ? { vertaling: String(vertaling).slice(0, 20) } : {}),
      ...(hoe === 'geluisterd' ? { vertaling: 'BB' } : {}),
    };
    if (woorden > 0) s.woorden[sleutel] = Math.round(woorden);
  }
  return bewaar(s);
}

// Geluisterde seconden optellen (per datum en per dag van het plan).
export async function telGeluisterd(dag, seconden, datum = vandaagIso()) {
  if (!(seconden > 0) || !dag) return;
  const s = await bijbelStatistiek();
  s.luisteren[datum] = Math.round((s.luisteren[datum] ?? 0) + seconden);
  s.podcast[dag] = Math.round((s.podcast[dag] ?? 0) + seconden);
  return bewaar(s);
}

export async function bewaarWoorden(lijst) {
  if (!Object.keys(lijst).length) return;
  const s = await bijbelStatistiek();
  Object.assign(s.woorden, lijst);
  return bewaar(s);
}

// Woorden in een hoofdstuk (of alleen de gekozen verzen).
export function telWoorden(blokken, verzen = '') {
  if (!Array.isArray(blokken)) return 0;
  const [van, tot = van] = verzen ? verzen.split('-').map(Number) : [];
  let n = 0;
  let nu = null;
  const neem = (rij) => {
    for (const [v, t] of rij ?? []) {
      if (v != null) nu = Number(String(v).split('-')[0]);
      if (!t || (verzen && (nu == null || nu < van || nu > tot))) continue;
      n += String(t).split(/\s+/).filter(Boolean).length;
    }
  };
  for (const b of blokken) {
    if (b.k === 'p') neem(b.v);
    else if (b.k === 'q') (b.r ?? []).forEach(neem);
  }
  return n;
}

const dagVerschil = (a, b) => Math.round((Date.parse(`${b}T12:00:00`) - Date.parse(`${a}T12:00:00`)) / 864e5);
const plusDagen = (iso, n) => {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + n);
  return vandaagIso(d);
};

export function dagdeel(iso) {
  const u = new Date(iso).getHours();
  if (u >= 5 && u < 12) return 'ochtend';
  if (u >= 12 && u < 18) return 'middag';
  if (u >= 18 && u < 24) return 'avond';
  return 'nacht';
}

// Alles uitrekenen. van/tot (jjjj-mm-dd) beperkt de telling tot een periode (de maand).
export function berekenStatistiek({ rooster, voortgang = {}, stats = leegStatistiek(), aantekeningen = [], vandaag = vandaagIso(), van = '', tot = '' }) {
  const binnen = (datum) => Boolean(datum) && (!van || datum >= van) && (!tot || datum <= tot);
  const gedeelten = [];
  for (const e of rooster) {
    for (const k of ['ot', 'nt']) {
      const datum = e[k] && voortgang[e.d]?.[k];
      if (!datum) continue;
      const info = stats.gedeelten?.[`${e.d}:${k}`];
      gedeelten.push({ e, k, datum, hoe: info?.hoe && HOE.has(info.hoe) ? info.hoe : 'onbekend', vertaling: info?.vertaling ?? '', tijd: info?.tijd ?? '', woorden: stats.woorden?.[`${e.d}:${k}`] ?? 0 });
    }
  }
  const inPeriode = gedeelten.filter((g) => binnen(g.datum));
  const dagenKlaar = rooster.filter((e) => dagKlaar(voortgang, e));
  const dagenInPeriode = dagenKlaar.filter((e) => binnen(voltooidOp(voortgang, e)));

  const hoe = { gelezen: 0, geluisterd: 0, elders: 0, onbekend: 0 };
  const vertalingen = {};
  const dagdelen = { ochtend: 0, middag: 0, avond: 0, nacht: 0 };
  let woorden = 0;
  for (const g of inPeriode) {
    hoe[g.hoe]++;
    if (g.vertaling) vertalingen[g.vertaling] = (vertalingen[g.vertaling] ?? 0) + 1;
    if (g.tijd) dagdelen[dagdeel(g.tijd)]++;
    if (g.hoe !== 'geluisterd') woorden += g.woorden;
  }
  // Gemeten luistertijd, aangevuld tot de lengte van de aflevering voor dagen die als geluisterd
  // zijn afgevinkt (geluisterd buiten de app, of van vóór de statistieken).
  let seconden = Object.entries(stats.luisteren ?? {})
    .filter(([d]) => binnen(d))
    .reduce((a, [, s]) => a + (Number(s) || 0), 0);
  const geluisterdeDagen = new Map();
  for (const g of inPeriode) if (g.hoe === 'geluisterd') geluisterdeDagen.set(g.e.d, g.e);
  for (const [d, e] of geluisterdeDagen) seconden += Math.max(0, (Number(e.s) || 0) - (Number(stats.podcast?.[d]) || 0));

  // Leesdagen en pauzes (dagen zonder lezen) tussen je eerste leesdag en vandaag.
  const leesdagen = [...new Set(gedeelten.map((g) => g.datum))].sort();
  const start = leesdagen[0] ?? '';
  const pauzes = [];
  for (let i = 1; i <= leesdagen.length; i++) {
    const vorige = leesdagen[i - 1];
    const volgende = leesdagen[i] ?? (vorige < vandaag ? plusDagen(vandaag, 1) : null);
    if (!volgende) continue;
    const gat = dagVerschil(vorige, volgende) - 1;
    if (gat > 0) pauzes.push({ van: plusDagen(vorige, 1), tot: plusDagen(volgende, -1), dagen: gat, loopt: !leesdagen[i] });
  }
  const pauzesIn = pauzes
    .map((p) => {
      const a = van && p.van < van ? van : p.van;
      const b = tot && p.tot > tot ? tot : p.tot;
      return a <= b ? { ...p, van: a, tot: b, dagen: dagVerschil(a, b) + 1 } : null;
    })
    .filter(Boolean);
  const leesdagenIn = leesdagen.filter(binnen);
  const periodeStart = van && start && van > start ? van : start;
  const periodeEind = tot && tot < vandaag ? tot : vandaag;
  const periodeDagen = periodeStart && periodeStart <= periodeEind ? dagVerschil(periodeStart, periodeEind) + 1 : 0;

  // Bijbelboeken die je helemaal uit hebt (alle gedeelten met dat boek gelezen).
  const perBoek = new Map();
  for (const e of rooster) {
    for (const k of ['ot', 'nt']) {
      for (const code of new Set(delen(e[k]).map((d) => d.code))) {
        const lijst = perBoek.get(code) ?? [];
        lijst.push(voortgang[e.d]?.[k] ?? '');
        perBoek.set(code, lijst);
      }
    }
  }
  const boekenUit = [];
  for (const [code, datums] of perBoek) {
    if (datums.every(Boolean)) {
      const op = datums.sort().at(-1);
      if (binnen(op)) boekenUit.push({ code, naam: boekNaam(code), op });
    }
  }
  boekenUit.sort((a, b) => BIJBELBOEKEN.findIndex(([c]) => c === a.code) - BIJBELBOEKEN.findIndex(([c]) => c === b.code));

  // Tempo en verwachte einddatum, over de hele periode sinds je begon.
  const sindsStart = start ? dagVerschil(start, vandaag) + 1 : 0;
  const perWeek = sindsStart ? (dagenKlaar.length / sindsStart) * 7 : 0;
  const rest = DAGEN - dagenKlaar.length;
  const klaarOp = perWeek > 0 && rest > 0 ? plusDagen(vandaag, Math.ceil(rest / (perWeek / 7))) : '';

  const aantekeningenIn = aantekeningen.filter((a) => binnen(String(a.datum ?? '').slice(0, 10)));
  const vaakst = Object.entries(dagdelen).sort((a, b) => b[1] - a[1])[0];

  return {
    dagen: dagenInPeriode.length,
    totaalDagen: dagenKlaar.length,
    gedeelten: inPeriode.length,
    hoe,
    vertalingen,
    minuten: Math.round(seconden / 60),
    woorden,
    bladzijden: Math.round(woorden / WOORDEN_PER_BLZ),
    leesdagen: leesdagenIn.length,
    periodeDagen,
    pauzes: pauzesIn,
    zonderLezen: pauzesIn.reduce((a, p) => a + p.dagen, 0),
    langstePauze: pauzesIn.reduce((a, p) => (p.dagen > (a?.dagen ?? 0) ? p : a), null),
    start,
    sindsStart,
    perWeek: Math.round(perWeek * 10) / 10,
    klaarOp,
    boekenUit,
    aantekeningen: aantekeningenIn.length,
    dagdelen,
    vaakst: vaakst && vaakst[1] ? vaakst[0] : '',
  };
}

// Een aanmoediging bij het maandoverzicht: vriendelijk, zonder druk, afhankelijk van hoe het ging.
export function maandAanmoediging(st, totaal = st.totaalDagen) {
  const helft = DAGEN / 2;
  if (totaal >= DAGEN) return 'Je hebt de hele Bijbel gelezen. Wat een reis. Neem de tijd om terug te kijken.';
  if (!st.dagen) return 'Deze maand kwam het lezen er niet van. Dat geeft niets: je pakt het gewoon op waar je was. Eén gedeelte is genoeg om weer te beginnen.';
  if (st.boekenUit.length) {
    const namen = st.boekenUit.map((b) => b.naam);
    const lijst = namen.length > 1 ? `${namen.slice(0, -1).join(', ')} en ${namen.at(-1)}` : namen[0];
    return `Je las deze maand ${lijst} helemaal uit. Mooi om zo stap voor stap door de Bijbel te gaan.`;
  }
  if (totaal < helft && totaal + 30 >= helft) return `Nog ${helft - totaal} dagen tot de helft van het leesplan. Rustig doorlezen, het komt vanzelf dichterbij.`;
  if (st.zonderLezen === 0 && st.dagen >= 20) return 'Je las deze maand zonder een dag over te slaan. Fijn ritme; houd het licht en blijf genieten.';
  if (st.minuten >= 60) return `Je luisterde ${st.minuten} minuten naar de Bijbel. Ook luisteren is lezen: het woord komt binnen.`;
  if (st.dagen >= 20) return `${st.dagen} dagen gelezen deze maand. Elke dag een stukje, zo kom je er vanzelf.`;
  return `${st.dagen} ${st.dagen === 1 ? 'dag' : 'dagen'} gelezen deze maand. Elke dag telt, ook de kleine. Lees verder waar je bent.`;
}

export function schoneStatistiek(x) {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return null;
  const s = leegStatistiek();
  for (const [k, g] of Object.entries(x.gedeelten ?? {})) {
    if (!/^\d{1,3}:(ot|nt)$/.test(k) || !g || !HOE.has(g.hoe)) continue;
    s.gedeelten[k] = { hoe: g.hoe, tijd: typeof g.tijd === 'string' ? g.tijd.slice(0, 30) : '', ...(typeof g.vertaling === 'string' && g.vertaling ? { vertaling: g.vertaling.slice(0, 20) } : {}) };
  }
  for (const [d, n] of Object.entries(x.luisteren ?? {})) if (/^\d{4}-\d{2}-\d{2}$/.test(d) && Number(n) > 0) s.luisteren[d] = Math.round(Number(n));
  for (const [d, n] of Object.entries(x.podcast ?? {})) if (/^\d{1,3}$/.test(d) && Number(n) > 0) s.podcast[d] = Math.round(Number(n));
  for (const [k, n] of Object.entries(x.woorden ?? {})) if (/^\d{1,3}:(ot|nt)$/.test(k) && Number(n) > 0) s.woorden[k] = Math.round(Number(n));
  return s;
}

// De gedeelten van vóór de statistieken achteraf invullen: allemaal geluisterd of allemaal gelezen.
export async function zetOnbekend(rooster, voortgang, hoe) {
  if (!['geluisterd', 'elders'].includes(hoe)) return;
  const s = await bijbelStatistiek();
  for (const e of rooster) {
    for (const k of ['ot', 'nt']) {
      const sleutel = `${e.d}:${k}`;
      if (!e[k] || !voortgang[e.d]?.[k] || s.gedeelten[sleutel]) continue;
      s.gedeelten[sleutel] = { hoe, tijd: '', ...(hoe === 'geluisterd' ? { vertaling: 'BB' } : {}) };
    }
  }
  return bewaar(s);
}
