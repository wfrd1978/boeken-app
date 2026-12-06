// De Koninklijke Bibliotheek (data.bibliotheken.nl): open en gratis, en kent bijna elk
// Nederlands boek, ook nieuwe. Reserve als Google Books uitvalt en Open Library het boek niet kent.
// Geen covers; die komen van de andere bronnen.

const KB = 'https://data.bibliotheken.nl/sparql';
const WACHTTIJD = 10000;

const KLEINE_WOORDEN = new Set(['van', 'de', 'der', 'den', 'het', 'ten', 'ter', 'te', 'in', 'op', 'von', "'t"]);

// "frits spits" -> "Frits Spits", "michel van egmond" -> "Michel van Egmond".
function alsNaam(tekst) {
  return tekst
    .split(/\s+/)
    .map((w, i, alle) => (i > 0 && i < alle.length - 1 && KLEINE_WOORDEN.has(w.toLowerCase()) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()))
    .join(' ');
}

function alsTitel(tekst) {
  return tekst.charAt(0).toUpperCase() + tekst.slice(1);
}

// De KB zoekt alleen op precies dezelfde titel of naam. Daarom maken we van de zoektekst een
// paar mogelijke titels en schrijvers: alles als titel, en de eerste of laatste woorden als naam.
export function kandidaten(tekst) {
  const schoon = tekst.trim().replace(/\s+/g, ' ');
  const woorden = schoon.split(' ');
  const titels = new Set([schoon, alsTitel(schoon), alsTitel(schoon.toLowerCase())]);
  const namen = new Set([alsNaam(schoon)]);
  for (let i = 1; i < woorden.length && i <= 4; i += 1) {
    const voor = woorden.slice(0, i).join(' ');
    const achter = woorden.slice(i).join(' ');
    namen.add(alsNaam(voor));
    titels.add(alsTitel(achter));
    titels.add(alsTitel(woorden.slice(0, woorden.length - i).join(' ')));
    namen.add(alsNaam(woorden.slice(woorden.length - i).join(' ')));
  }
  return { titels: [...titels].filter((t) => t.length > 1), namen: [...namen].filter((n) => n.includes(' ')) };
}

// Tekst veilig in een zoekvraag zetten.
function letterlijk(tekst) {
  return `"${tekst.replace(/["\\\n\r]/g, ' ')}"`;
}

function vraag(kern) {
  return `PREFIX schema: <http://schema.org/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
SELECT ?boek (SAMPLE(?t) AS ?titel) (SAMPLE(?l) AS ?label) (SAMPLE(?i) AS ?isbn) (SAMPLE(?p) AS ?paginas)
       (SAMPLE(?u) AS ?uitgever) (SAMPLE(?j) AS ?jaar) (SAMPLE(?an) AS ?auteur) WHERE {
  ${kern}
  ?boek schema:name ?t .
  OPTIONAL { ?boek rdfs:label ?l }
  OPTIONAL { ?boek schema:isbn ?i }
  OPTIONAL { ?boek schema:numberOfPages ?p }
  OPTIONAL { ?boek <http://purl.org/dc/terms#issued> ?j }
  OPTIONAL { ?boek schema:author ?aa . ?aa schema:name ?an }
  OPTIONAL { ?boek schema:publication ?pub . ?pub schema:publishedBy ?org . ?org schema:name ?u }
} GROUP BY ?boek LIMIT 60`;
}

async function vraagKB(kern) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), WACHTTIJD);
  try {
    const res = await fetch(`${KB}?query=${encodeURIComponent(vraag(kern))}&format=json`, { signal: ctrl.signal });
    if (!res.ok) throw Object.assign(new Error(`KB ${res.status}`), { status: res.status });
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } finally {
    clearTimeout(timer);
  }
}

// "President vermist / Bill Clinton & James Patterson ; vertaald ..." -> ["Bill Clinton", "James Patterson"]
function auteursUitLabel(label) {
  // Soms staat er "door" of "tekst" voor de naam ("door John Mark Comer"): dat hoort er niet bij.
  const deel = String(label ?? '').split(' / ')[1]?.split(' ; ')[0]?.replace(/^(door|tekst:?|geschreven door)\s+/i, '');
  return deel ? deel.split(/\s*(?:&|,|\sen\s)\s*/).map((a) => a.trim()).filter(Boolean) : [];
}

export function kbNaarBoek(r) {
  const getal = (v, min, max) => {
    const n = Number(v);
    return Number.isInteger(n) && n >= min && n <= max ? n : null;
  };
  const auteurs = auteursUitLabel(r.label);
  return {
    titel: String(r.titel ?? '').replace(/\s+:\s+/g, ': ').trim(),
    auteurs: auteurs.length ? auteurs : r.auteur ? [String(r.auteur)] : [],
    isbn: String(r.isbn ?? '').replace(/[^0-9X]/gi, ''),
    coverUrl: '',
    uitgever: String(r.uitgever ?? '').replace(/^Uitgeverij\s+/i, ''),
    jaar: getal(r.jaar, 1000, 3000),
    // Soms staat hier de bestandsgrootte van een e-book in plaats van het aantal bladzijden.
    paginas: getal(r.paginas, 10, 3000),
    taal: 'nl',
  };
}

export async function kbOpIsbn(isbn) {
  const rijen = await vraagKB(`?boek schema:isbn ${letterlijk(isbn)} .`);
  const boek = rijen.map(kbNaarBoek).find((b) => b.titel);
  return boek ? { ...boek, isbn } : null;
}

export async function kbZoek(tekst) {
  const { titels, namen } = kandidaten(tekst);
  const delen = [`{ VALUES ?zoek { ${titels.map(letterlijk).join(' ')} } ?boek schema:name ?zoek . }`];
  if (namen.length) delen.push(`{ VALUES ?naam { ${namen.map(letterlijk).join(' ')} } ?a schema:name ?naam . ?boek schema:author ?a . }`);
  const rijen = await vraagKB(delen.join(' UNION '));
  return rijen.map(kbNaarBoek).filter((b) => b.titel);
}

// De oorspronkelijke uitgave van een vertaald boek (de KB legt die vaak vast):
// 'The ruthless elimination of hurry. - Waterbrook, ©2019' -> { titel: 'The ruthless elimination of hurry', taal: 'en' }.
export function origineleTitel(label) {
  const t = String(label ?? '').split(' - ')[0].split(' / ')[0].replace(/[.\s]+$/, '').trim();
  return t || '';
}

// Met `streng` gooit hij bij een storing, zodat de vraag later opnieuw kan.
export async function kbOrigineel(isbn, { streng = false } = {}) {
  if (!/^\d{9}[\dX]$|^\d{13}$/.test(String(isbn ?? ''))) return null;
  const vraag = `PREFIX schema: <http://schema.org/> PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
SELECT ?label ?taal WHERE { ?b schema:isbn ${letterlijk(isbn)} . ?b schema:translationOfWork ?w . ?w rdfs:label ?label . OPTIONAL { ?w schema:inLanguage ?taal } } LIMIT 1`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), WACHTTIJD);
  try {
    const res = await fetch(`${KB}?query=${encodeURIComponent(vraag)}`, { signal: ctrl.signal, headers: { Accept: 'application/sparql-results+json' } });
    if (!res.ok) {
      if (streng) throw new Error(`KB ${res.status}`);
      return null;
    }
    const rij = (await res.json())?.results?.bindings?.[0];
    const titel = origineleTitel(rij?.label?.value);
    return titel ? { titel, taal: rij?.taal?.value ?? '' } : null;
  } catch (fout) {
    if (streng) throw fout;
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// --- Alle Nederlandse uitgaven van een schrijver ---
// De KB kent elke schrijver als vaste persoon in haar register (id/thes/…). Die persoon vinden we
// op de hele naam, of op achternaam met de voornaam als controle (de KB schrijft soms alle
// voornamen uit: 'Carl Valdemar Jussi Henry Adler-Olsen'). Bij meer personen met die naam: wie de
// meeste Nederlandse boeken heeft. Letters als de ä staan er op twee manieren in, dus beide vragen.
const TUSSEN = new Set(['van', 'de', 'der', 'den', 'het', 'ten', 'ter', 'te', "'t", 'von', 'du', 'le', 'la']);

export function naamDelen(naam) {
  const woorden = String(naam ?? '').trim().replace(/\s+/g, ' ').split(' ').filter(Boolean);
  if (woorden.length < 2) return null;
  const voornaam = woorden[0];
  let i = 1;
  while (i < woorden.length - 1 && TUSSEN.has(woorden[i].toLowerCase())) i += 1;
  const tussen = woorden.slice(1, i).join(' ');
  const achter = woorden.slice(i).join(' ');
  const familie = new Set([achter]);
  if (tussen) {
    familie.add(`${tussen} ${achter}`);
    familie.add(`${achter}, ${tussen}`);
  }
  return { voornaam, familie: [...familie] };
}

const vormen = (t) => [...new Set([t.normalize('NFC'), t.normalize('NFD')])];

export async function kbPersoon(naam) {
  const delen = naamDelen(naam);
  if (!delen) return null;
  const namen = vormen(naam.trim().replace(/\s+/g, ' '));
  const families = delen.familie.flatMap(vormen);
  // Voornaam met en zonder accenten (de KB schrijft soms 'Mariette' voor 'Mariëtte').
  const kaleVoornaam = delen.voornaam.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const voor = [...new Set([delen.voornaam, kaleVoornaam])].map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\\\$&')).join('|');
  // Ook via de Wikipedia-pagina die de KB als bron noemt, en via een andere schrijfwijze
  // ('Stieg Larsson' staat er als 'Karl Stig-Erland Larsson', met bron nl.wikipedia.org/wiki/Stieg_Larsson).
  const pagina = naam.trim().replace(/\s+/g, '_');
  const bronnen = ['nl', 'en'].map((t) => `bron: https://${t}.wikipedia.org/wiki/${pagina}`);
  const anders = delen.familie.map((f) => `${f}, ${delen.voornaam}`);
  const vraag = `PREFIX schema: <http://schema.org/>
SELECT ?p (SAMPLE(?nat) AS ?land) (SAMPLE(?wd) AS ?wikidata) (COUNT(DISTINCT ?b) AS ?n) WHERE {
  { VALUES ?nm { ${namen.map(letterlijk).join(' ')} } ?p schema:name ?nm . }
  UNION
  { VALUES ?f { ${families.map(letterlijk).join(' ')} } ?p schema:familyName ?f ; schema:givenName ?g .
    FILTER(REGEX(STR(?g), "(^|[ -])(${voor})([ -]|$)", "i")) }
  UNION
  { VALUES ?bron { ${bronnen.map(letterlijk).join(' ')} } ?p schema:description ?bron . }
  UNION
  { VALUES ?ander { ${anders.flatMap(vormen).map(letterlijk).join(' ')} } ?p schema:alternateName ?ander . }
  FILTER(STRSTARTS(STR(?p), "http://data.bibliotheken.nl/id/thes/"))
  ?b schema:author ?p ; schema:inLanguage "nl" .
  OPTIONAL { ?p schema:nationality ?nat }
  OPTIONAL { ?p schema:sameAs ?wd FILTER(STRSTARTS(STR(?wd), "http://www.wikidata.org/entity/Q")) }
} GROUP BY ?p ORDER BY DESC(?n) LIMIT 1`;
  const rij = (await vraagRuw(vraag))[0];
  if (!rij?.p?.value) return null;
  return {
    id: rij.p.value,
    land: /^[a-z]{2}$/i.test(rij.land?.value ?? '') ? rij.land.value.toUpperCase() : '',
    wikidata: (rij.wikidata?.value ?? '').match(/Q\d+$/)?.[0] ?? '',
  };
}

// Per titel één boek: het eerste jaar van verschijnen en het ISBN van de nieuwste uitgave (voor de cover).
export async function kbBoekenVan(naam) {
  const persoon = (await kbPersoon(naam))?.id;
  if (!persoon) return [];
  const vraag = `PREFIX schema: <http://schema.org/>
SELECT ?t ?j ?i ?pag WHERE {
  ?b schema:author <${persoon}> ; schema:inLanguage "nl" ; schema:name ?t ; schema:isbn ?i .
  OPTIONAL { ?b <http://purl.org/dc/terms#issued> ?j }
  OPTIONAL { ?b schema:numberOfPages ?pag }
} LIMIT 1500`;
  const perTitel = new Map();
  for (const r of await vraagRuw(vraag)) {
    // 'Het Bernini mysterie = Angels & demons' -> 'Het Bernini mysterie'.
    const titel = String(r.t?.value ?? '').split(/\s+=\s+/)[0].replace(/\s+:\s+/g, ': ').trim();
    const isbn = String(r.i?.value ?? '').replace(/[^0-9X]/gi, '');
    if (!titel || !/^\d{13}$|^\d{9}[\dX]$/.test(isbn)) continue;
    // Bundels ('Versplinterd ; Gevallen ; Genadeloos') en Engelse uitgaven die in Nederland verschenen.
    if (/\s;\s/.test(titel) || /^the\s/i.test(titel)) continue;
    const jaar = Number(r.j?.value) || null;
    const paginas = Number(r.pag?.value);
    // 'De jaloezieman: en zes andere verhalen' en 'De jaloezieman en zes andere verhalen' zijn één boek.
    const k = titel.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    const b = perTitel.get(k) ?? { titel, auteurs: [naam.trim()], isbn, isbnJaar: 0, jaar, paginas: null, coverUrl: '', uitgever: '', taal: 'nl' };
    if (jaar && (!b.jaar || jaar < b.jaar)) b.jaar = jaar;
    // Nieuwste uitgave met een 13-cijferig ISBN: daar is het vaakst een cover bij.
    const score = (jaar ?? 0) + (isbn.length === 13 ? 10000 : 0);
    if (score > b.isbnJaar) {
      b.isbn = isbn;
      b.isbnJaar = score;
    }
    if (!b.paginas && Number.isInteger(paginas) && paginas >= 40 && paginas <= 3000) b.paginas = paginas;
    perTitel.set(k, b);
  }
  return [...perTitel.values()].map(({ isbnJaar, ...b }) => b);
}

async function vraagRuw(vraag) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), WACHTTIJD);
  try {
    const res = await fetch(`${KB}?query=${encodeURIComponent(vraag)}`, { signal: ctrl.signal, headers: { Accept: 'application/sparql-results+json' } });
    if (!res.ok) throw Object.assign(new Error(`KB ${res.status}`), { status: res.status });
    return (await res.json())?.results?.bindings ?? [];
  } finally {
    clearTimeout(timer);
  }
}
