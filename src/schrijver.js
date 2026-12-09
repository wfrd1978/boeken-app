// Over de schrijver (Wikipedia: korte tekst en foto) en verfilmingen (Wikidata: films en
// series die op een boek zijn gebaseerd). Gratis en zonder sleutel. Alleen de naam van de
// schrijver gaat naar Wikipedia en Wikidata; per schrijver een maand op de telefoon bewaard.
import { db } from './db.js';
import { kaal, titelKern as kern } from './dubbel.js';
import { veiligeUrl } from './veilig.js';
import { zoekVanSchrijver, boekenVanSchrijver, zonderVertalingen } from './zoeken.js';
import { kbOrigineel } from './kb.js';
import { vertaalNaarNl, vreemdeTaal } from './vertalen.js';

const BEWAARDAGEN = 30;
// Niets gevonden (geen tekst of geen foto): na een week opnieuw zoeken, want Wikipedia,
// Wikidata en Open Library worden steeds aangevuld.
const OPNIEUW_ZOEKEN_DAGEN = 7;
// Hoger zetten als de opgeslagen gegevens anders worden: dan wordt alles opnieuw opgehaald.
const VERSIE = 10;
// Verhoogd als alleen de verfilmingen opnieuw moeten (december 2026: titels onder 'mul').
const FILMS_VERSIE = 2;
// Lukte het ophalen (deels) niet, bijvoorbeeld door een trage verbinding: na een uur opnieuw.
const OPNIEUW_NA = 3600000;
// Korter dan dit (vaak één zin): dan de eerste drie zinnen van het artikel erbij halen.
const KORT = 220;
const WACHTTIJD = 20000;

// Is dit een pagina over een schrijver? Anders liever niets dan de verkeerde persoon.
// Ook in andere talen (omschrijvingen van Wikidata) en beroepen van schrijvers van non-fictie.
const SCHRIJVERWOORDEN = new RegExp(
  [
    'schrijver', 'schrijfster', 'auteur', 'romancier', 'journalist', 'columnist', 'dichter', 'biograaf', 'writer', 'novelist', 'author', 'poet',
    'schriftsteller', 'autor', 'écrivain', 'ecrivain', 'romancière', 'författare', 'forfatter', 'forfattar', 'kirjailija', 'escritor', 'scrittore', 'scrittrice',
    'theoloog', 'theologian', 'predikant', 'pastor', 'dominee', 'historicus', 'historian', 'filosoof', 'philosopher', 'essayist', 'publicist', 'presentator',
    'presentatrice', 'cabaretier', 'politicus', 'politica', 'psycholoog', 'psychiater', 'wetenschapper', 'hoogleraar', 'ondernemer', 'evangelist',
    'presenter', 'broadcaster', 'comedian', 'politician', 'psychologist', 'psychiatrist', 'scientist', 'professor', 'entrepreneur', 'preacher',
  ].join('|'),
  'i'
);

// Zo zoeken we: 'Koch, Herman' (zoals in sommige Excel-lijsten) wordt 'Herman Koch'.
export function zoekNaam(naam) {
  const m = /^([^,]+),\s*([^,]+)$/.exec(String(naam ?? '').trim());
  return (m ? `${m[2]} ${m[1]}` : String(naam ?? '')).replace(/\s+/g, ' ').trim();
}

async function haal(url, poging = 1) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), WACHTTIJD);
  let res;
  try {
    res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
    // Niet gevonden is een antwoord; elke andere fout (te druk, storing) telt als 'mislukt'.
    if (res.status === 404) return null;
    if (res.ok) return await res.json();
  } finally {
    clearTimeout(timer);
  }
  // 'Te druk' (Wikipedia beperkt het aantal vragen per minuut): even wachten en één keer opnieuw.
  if ((res.status === 429 || res.status === 503) && poging === 1) {
    const wacht = Math.min(8, Math.max(2, Number(res.headers.get('Retry-After')) || 3));
    await new Promise((k) => setTimeout(k, wacht * 1000));
    return haal(url, 2);
  }
  throw new Error(`fout ${res.status}`);
}

// `mens`: Wikidata bevestigde al dat de pagina over een persoon gaat (bijvoorbeeld een sporter
// die een boek schreef); dan hoeft de omschrijving geen schrijver te noemen.
export function wikiNaarInfo(d, taal, { mens = false } = {}) {
  if (!d || d.type === 'disambiguation' || typeof d.extract !== 'string' || !d.extract.trim()) return null;
  if (!mens && !SCHRIJVERWOORDEN.test(`${d.description ?? ''} ${d.extract}`)) return null;
  const pagina = veiligeUrl(d.content_urls?.mobile?.page || d.content_urls?.desktop?.page);
  return {
    // De REST-samenvatting geeft de paginanaam soms met lage streepjes ('Mélissa_Da_Costa').
    naam: String(d.titles?.normalized || d.title || '').replace(/_/g, ' '),
    tekst: d.extract.trim(),
    foto: veiligeUrl(d.thumbnail?.source)?.startsWith('https://') ? d.thumbnail.source : '',
    url: pagina?.startsWith('https://') ? pagina : '',
    taal,
  };
}

// De eerste zinnen van een artikel (de samenvatting is soms maar één zin).
async function eersteZinnen(titel, taal) {
  const d = await haal(
    `https://${taal}.wikipedia.org/w/api.php?action=query&prop=extracts&exsentences=3&explaintext=1&redirects=1&format=json&origin=*&titles=${encodeURIComponent(titel)}`
  ).catch(() => null);
  const pagina = Object.values(d?.query?.pages ?? {})[0];
  return zinnenUitExtract(pagina?.extract);
}

// Platte tekst van Wikipedia: kopjes ('Biografie', '== Leven ==') eruit, alinea's achter elkaar.
export function zinnenUitExtract(tekst) {
  if (typeof tekst !== 'string') return '';
  return tekst
    .split('\n')
    .map((r) => r.trim())
    .filter((r) => r && !/^=+.*=+$/.test(r) && /[.!?]["')]?$/.test(r))
    .join(' ')
    .trim();
}

// Geeft de info, null als Wikipedia geen schrijver met deze naam kent, of undefined als het
// ophalen mislukte (dan later opnieuw proberen).
async function wikipedia(naam) {
  const pad = encodeURIComponent(naam.trim().replace(/\s+/g, '_'));
  let mislukt = false;
  for (const taal of ['nl', 'en']) {
    let pagina;
    try {
      pagina = await haal(`https://${taal}.wikipedia.org/api/rest_v1/page/summary/${pad}`);
    } catch {
      mislukt = true;
      continue;
    }
    let info = await aanvullen(wikiNaarInfo(pagina, taal), pagina);
    // Geen schrijver genoemd (zoals 'Amerikaans tennisser'): wel goed als het een persoon is.
    if (!info && pagina?.type === 'standard' && /^Q\d+$/.test(pagina.wikibase_item ?? '')) {
      try {
        if ((await mensen([pagina.wikibase_item])).has(pagina.wikibase_item)) info = await aanvullen(wikiNaarInfo(pagina, taal, { mens: true }), pagina);
      } catch {
        mislukt = true;
      }
    }
    if (info) return info;
  }
  // Niets gevonden: misschien een schuilnaam of een naam met meerdere betekenissen
  // (zoals Arne Dahl). Wikidata kent ook schuilnamen.
  let kort = null;
  try {
    const info = await viaWikidata(naam);
    if (info && !info.kort) return info;
    kort = info;
  } catch {
    mislukt = true;
  }
  // Nog geen echte tekst: de levensbeschrijving van Open Library, anders de korte omschrijving.
  try {
    const info = await openLibraryBio(naam);
    if (info) return { ...info, foto: kort?.foto || '' };
  } catch {
    mislukt = true;
  }
  if (kort) {
    delete kort.kort;
    return kort;
  }
  return mislukt ? undefined : null;
}

async function artikelFoto(titel, taal) {
  const d = await haal(
    `https://${taal}.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=400&pilicense=any&redirects=1&format=json&formatversion=2&origin=*&titles=${encodeURIComponent(titel)}`
  );
  const foto = veiligeUrl(d?.query?.pages?.[0]?.thumbnail?.source);
  return foto.startsWith('https://') ? foto : '';
}

// Een te korte tekst aanvullen en, zonder foto bij het artikel, de vrije foto van Wikidata nemen.
async function aanvullen(info, pagina, foto = '') {
  if (!info) return null;
  if (info.tekst.length < KORT) {
    const langer = await eersteZinnen(info.naam, info.taal);
    if (langer.length > info.tekst.length) info.tekst = langer;
  }
  if (!info.foto && foto) info.foto = foto;
  // De samenvatting geeft alleen vrije foto's; bij sommige schrijvers (vaak overleden) heeft
  // Wikipedia alleen een niet-vrije foto. Die ook nemen: dit is een persoonlijke app.
  if (!info.foto) {
    try {
      info.foto = await artikelFoto(info.naam, info.taal);
    } catch {
      // Niet gelukt: dan de andere bronnen hieronder.
    }
  }
  if (!info.foto && /^Q\d+$/.test(pagina?.wikibase_item ?? '')) {
    try {
      info.foto = await wikidataFoto(pagina.wikibase_item);
    } catch {
      // Foto ophalen mislukte: dan straks opnieuw proberen in plaats van een maand zonder foto.
      info.fotoMislukt = true;
    }
  }
  return info;
}

// Uit de zoekresultaten van Wikidata het eerste dat een schrijver is.
// Alleen bij precies dezelfde naam of schuilnaam, zodat 'Dahl' niet bij Roald Dahl uitkomt.
export function kiesSchrijver(resultaten, naam) {
  if (!Array.isArray(resultaten) || !naam) return null;
  const gezocht = kaal(naam).trim();
  return resultaten.find((r) => /^Q\d+$/.test(r?.id ?? '') && SCHRIJVERWOORDEN.test(r?.description ?? '')
    && [r?.match?.text, r?.label].some((t) => typeof t === 'string' && kaal(t).trim() === gezocht))?.id ?? null;
}

// Alle treffers met precies deze naam (ook als de omschrijving geen schrijver noemt).
export function kiesOpNaam(resultaten, naam) {
  if (!Array.isArray(resultaten) || !naam) return [];
  const gezocht = kaal(naam).trim();
  return resultaten
    .filter((r) => /^Q\d+$/.test(r?.id ?? '') && [r?.match?.text, r?.label].some((t) => typeof t === 'string' && kaal(t).trim() === gezocht))
    .map((r) => r.id);
}

// Welke van deze Wikidata-nummers zijn personen (en dus geen plaats, band of boek)?
// Eén vraag voor allemaal. Gooit een fout als het ophalen mislukte.
export async function mensen(ids) {
  const geldig = [...new Set(ids)].filter((id) => /^Q\d+$/.test(id ?? ''));
  if (!geldig.length) return new Set();
  const vraag = `SELECT ?x WHERE { VALUES ?x { ${geldig.map((id) => `wd:${id}`).join(' ')} } ?x wdt:P31 wd:Q5 }`;
  const d = await haal(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(vraag)}`);
  if (!Array.isArray(d?.results?.bindings)) throw new Error('geen antwoord');
  return new Set(d.results.bindings.map((r) => String(r?.x?.value ?? '').split('/').pop()));
}

async function viaWikidata(naam) {
  let id = null;
  const namen = [];
  for (const taal of ['nl', 'en']) {
    const zoek = await haal(`https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(naam.trim())}&language=${taal}&uselang=${taal}&type=item&limit=7&format=json&origin=*`);
    id = kiesSchrijver(zoek?.search, naam);
    if (id) break;
    namen.push(...kiesOpNaam(zoek?.search, naam));
  }
  // Geen schrijver gevonden: dan de eerste persoon met precies deze naam (een sporter, een spreker).
  if (!id && namen.length) {
    const echt = await mensen(namen);
    id = namen.find((x) => echt.has(x)) ?? null;
  }
  if (!id) return null;
  const persoon = (await haal(`https://www.wikidata.org/wiki/Special:EntityData/${id}.json`))?.entities?.[id];
  const foto = commonsFotoUrl(persoon?.claims?.P18?.[0]?.mainsnak?.datavalue?.value);
  for (const taal of ['nl', 'en']) {
    const titel = persoon?.sitelinks?.[`${taal}wiki`]?.title;
    if (typeof titel !== 'string' || !titel) continue;
    const pagina = await haal(`https://${taal}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(titel.replace(/ /g, '_'))}`).catch(() => null);
    const info = await aanvullen(wikiNaarInfo(pagina, taal, { mens: true }), pagina, foto);
    if (info) return info;
  }
  // Geen Wikipedia-pagina: dan in elk geval de korte omschrijving van Wikidata ('Nederlands schrijver').
  const kort = persoon?.descriptions?.nl?.value || persoon?.descriptions?.en?.value;
  if (typeof kort !== 'string' || !kort.trim()) return null;
  return { naam: String(persoon?.labels?.nl?.value || persoon?.labels?.en?.value || naam), tekst: `${kort.trim().replace(/^./, (c) => c.toUpperCase())}.`, foto, url: '', taal: 'nl', kort: true };
}

// De korte levensbeschrijving bij Open Library (vaak Engels), voor schrijvers zonder Wikipedia-pagina.
export function bioUit(a) {
  const bio = typeof a?.bio === 'string' ? a.bio : a?.bio?.value;
  if (typeof bio !== 'string') return '';
  // Zonder bronvermeldingen en links ('([Source][1])', '[1]: https://…').
  return bio.replace(/\(\[[^\]]*\]\[\d+\]\)/g, '').replace(/^\s*\[\d+\]:.*$/gm, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\s+/g, ' ').trim();
}

async function openLibraryBio(naam) {
  const zoek = await haal(`https://openlibrary.org/search/authors.json?q=${encodeURIComponent(naam.trim())}&limit=10`);
  const gezocht = kaal(naam).trim();
  const k = (zoek?.docs ?? [])
    .filter((d) => /^OL\d+A$/.test(d?.key ?? '') && [d.name, ...(d.alternate_names ?? [])].some((n) => typeof n === 'string' && kaal(n).trim() === gezocht))
    .sort((a, b) => (b.work_count ?? 0) - (a.work_count ?? 0))[0];
  if (!k) return null;
  const tekst = bioUit(await haal(`https://openlibrary.org/authors/${k.key}.json`));
  if (tekst.length < 40) return null;
  return { naam, tekst: tekst.length > 900 ? `${tekst.slice(0, tekst.lastIndexOf('. ', 900) + 1) || tekst.slice(0, 900)}` : tekst, foto: '', url: `https://openlibrary.org/authors/${k.key}`, taal: 'en' };
}

// De foto (eigenschap P18) van een persoon op Wikidata, als kleine afbeelding van Commons.
export function commonsFotoUrl(bestand) {
  if (typeof bestand !== 'string' || !bestand.trim()) return '';
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(bestand.trim().replace(/ /g, '_'))}?width=400`;
}

async function wikidataFoto(id) {
  const d = await haal(`https://www.wikidata.org/wiki/Special:EntityData/${id}.json`);
  return commonsFotoUrl(d?.entities?.[id]?.claims?.P18?.[0]?.mainsnak?.datavalue?.value);
}

// Een foto bij Open Library: de schrijver met precies deze naam (bij meerdere: met de meeste
// boeken). Geen foto daar, maar wel een koppeling naar Wikidata, dan de foto van Wikidata.
async function openLibraryFoto(naam) {
  const zoek = await haal(`https://openlibrary.org/search/authors.json?q=${encodeURIComponent(naam.trim())}&limit=10`);
  const gezocht = kaal(naam).trim();
  const kandidaten = (zoek?.docs ?? [])
    .filter((d) => /^OL\d+A$/.test(d?.key ?? '') && [d.name, ...(d.alternate_names ?? [])].some((n) => typeof n === 'string' && kaal(n).trim() === gezocht))
    .sort((a, b) => (b.work_count ?? 0) - (a.work_count ?? 0))
    .slice(0, 2);
  for (const k of kandidaten) {
    const a = await haal(`https://openlibrary.org/authors/${k.key}.json`);
    const id = (a?.photos ?? []).find((x) => Number.isInteger(x) && x > 0);
    if (id) return `https://covers.openlibrary.org/a/id/${id}-M.jpg`;
    const wd = a?.remote_ids?.wikidata;
    if (/^Q\d+$/.test(wd ?? '')) {
      const foto = await wikidataFoto(wd);
      if (foto) return foto;
    }
  }
  return '';
}

// Uiterste poging voor één schrijver zonder foto: Wikidata (ook schuilnamen), dan Open Library.
// Geeft '' als er echt niets is; gooit een fout als het ophalen mislukte (dan later opnieuw).
export async function extraFoto(naam, { wikidata = true } = {}) {
  if (wikidata) {
    for (const taal of ['nl', 'en']) {
      const zoek = await haal(`https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(naam.trim())}&language=${taal}&uselang=${taal}&type=item&limit=7&format=json&origin=*`);
      const id = kiesSchrijver(zoek?.search, naam);
      if (id) {
        const foto = await wikidataFoto(id);
        if (foto) return foto;
        break;
      }
      // Geen schrijver gevonden: de eerste persoon met precies deze naam die een foto heeft.
      for (const ander of kiesOpNaam(zoek?.search, naam).slice(0, 2)) {
        const d = await haal(`https://www.wikidata.org/wiki/Special:EntityData/${ander}.json`);
        const persoon = d?.entities?.[ander];
        if (!persoon?.claims?.P31?.some((c) => c?.mainsnak?.datavalue?.value?.id === 'Q5')) continue;
        const foto = commonsFotoUrl(persoon.claims.P18?.[0]?.mainsnak?.datavalue?.value);
        if (foto) return foto;
      }
    }
  }
  return openLibraryFoto(naam);
}

// Films en series op basis van werken van deze schrijver, met de titels van het boek (nl en en).
async function wikidata(naam) {
  const letterlijk = JSON.stringify(naam.trim());
  // Bekende titels staan in Wikidata soms alleen onder 'mul' (alle talen), niet onder Engels.
  const vraag = `SELECT ?werkNl ?werkEn ?werkMul ?filmNl ?filmEn ?filmMul ?jaar ?serie WHERE {
  { ?a rdfs:label ${letterlijk}@en } UNION { ?a rdfs:label ${letterlijk}@nl }
  ?werk wdt:P50 ?a . ?film wdt:P144 ?werk .
  { ?film wdt:P31/wdt:P279* wd:Q11424 } UNION { ?film wdt:P31/wdt:P279* wd:Q5398426 } UNION { ?film wdt:P31 wd:Q3464665 . BIND(true AS ?serie) }
  OPTIONAL { ?werk rdfs:label ?werkNl FILTER(lang(?werkNl) = "nl") }
  OPTIONAL { ?werk rdfs:label ?werkEn FILTER(lang(?werkEn) = "en") }
  OPTIONAL { ?film rdfs:label ?filmNl FILTER(lang(?filmNl) = "nl") }
  OPTIONAL { ?film rdfs:label ?filmEn FILTER(lang(?filmEn) = "en") }
  OPTIONAL { ?werk rdfs:label ?werkMul FILTER(lang(?werkMul) = "mul") }
  OPTIONAL { ?film rdfs:label ?filmMul FILTER(lang(?filmMul) = "mul") }
  OPTIONAL { ?film wdt:P577 ?d . BIND(YEAR(?d) AS ?jaar) }
  OPTIONAL { ?film wdt:P31 wd:Q5398426 . BIND(true AS ?serie) }
} LIMIT 200`;
  const d = await haal(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(vraag)}`);
  return Array.isArray(d?.results?.bindings) ? leesFilms(d.results.bindings) : null;
}

// Rijen van Wikidata samenvatten: per film of serie één regel, seizoenen samengevoegd.
export function leesFilms(rijen) {
  const w = (r, k) => (typeof r[k]?.value === 'string' ? r[k].value : '');
  const perTitel = new Map();
  for (const r of rijen) {
    const titel = (w(r, 'filmNl') || w(r, 'filmEn') || w(r, 'filmMul')).replace(/,?\s*(season|seizoen)\s*\d+$/i, '').trim();
    if (!titel) continue;
    const jaar = Number(w(r, 'jaar')) || null;
    const k = kaal(titel);
    const al = perTitel.get(k) ?? { titel, jaar, serie: false, werken: [] };
    if (jaar && (!al.jaar || jaar < al.jaar)) al.jaar = jaar;
    if (w(r, 'serie') === 'true' || /season|seizoen/i.test(w(r, 'filmEn'))) al.serie = true;
    for (const t of [w(r, 'werkNl'), w(r, 'werkEn'), w(r, 'werkMul')]) if (t && !al.werken.includes(t)) al.werken.push(t);
    perTitel.set(k, al);
  }
  return [...perTitel.values()];
}

// Verfilmingen van dit boek: het werk heeft dezelfde titel als het boek, of als een andere
// titel van hetzelfde deel in de reekslijst (zo vinden we ook de oorspronkelijke titel).
export function filmsVoorBoek(boek, films, extraTitels = []) {
  // Ook zonder ondertitel: "Pogingen iets van het leven te maken: Het geheime dagboek …".
  const varianten = (t) => [kern(t), kern(String(t).split(/[:(]/)[0])];
  const titels = new Set([boek.titel, ...extraTitels].flatMap(varianten).filter(Boolean));
  // Ook als de film precies zo heet als het boek ('De vrouw in de kooi'), want van sommige boeken
  // kent Wikidata alleen de Engelse titel.
  return films
    .filter((f) => [...f.werken, f.titel].some((t) => varianten(t).some((v) => titels.has(v))))
    .sort((a, b) => (a.jaar ?? 9999) - (b.jaar ?? 9999));
}

// Info over de schrijver en zijn verfilmingen, uit de opslag of opnieuw opgehaald.
// Moet deze schrijver (opnieuw) opgezocht worden?
export function verlopen(bewaard, nu = Date.now()) {
  if (!bewaard || bewaard.v !== VERSIE) return true;
  const compleet = bewaard.info && (bewaard.foto || bewaard.info.foto);
  const houdbaar = bewaard.onvolledig ? OPNIEUW_NA : (compleet ? BEWAARDAGEN : OPNIEUW_ZOEKEN_DAGEN) * 86400000;
  return !(nu - Date.parse(bewaard.op) < houdbaar);
}

// Op de achtergrond, bij het openen van de app: een paar schrijvers opzoeken die nog niet (of
// te lang geleden) zijn opgezocht, eerst wie nog nooit is opgezocht. Eén tegelijk met een pauze,
// zodat Wikipedia niet 'te druk' zegt. Stopt zonder internet of als de app naar de achtergrond gaat.
export async function schrijversAanvullen(namen, { max = 12, pauze = 2500 } = {}) {
  const alle = (await db.instellingen.get('schrijvers'))?.waarde ?? {};
  const open = namen
    .filter((n, i) => n && namen.indexOf(n) === i && verlopen(alle[kaal(n).trim()]))
    .sort((a, b) => Number(Boolean(alle[kaal(a).trim()])) - Number(Boolean(alle[kaal(b).trim()])))
    .slice(0, max);
  let gedaan = 0;
  for (const naam of open) {
    if (!navigator.onLine || document.visibilityState === 'hidden') break;
    await schrijverGegevens(naam).catch(() => null);
    gedaan += 1;
    await new Promise((k) => setTimeout(k, pauze));
  }
  return gedaan;
}

// Opmaaktekens van Open Library gelijktrekken: '**Titel**' en '_Titel_' worden '*Titel*'.
// Bij het tonen wordt *Titel* vetgedrukt (zie vetgedrukt()).
export function schoneTekst(tekst) {
  return String(tekst ?? '').replace(/\*\*([^*]+?)\*\*/g, '*$1*').replace(/(^|\s)_([^_]+)_(?=[\s.,;:!?]|$)/g, '$1*$2*').trim();
}

// Veilige HTML met *woorden* vetgedrukt. `veilig` maakt de tekst eerst onschadelijk.
export function vetgedrukt(tekst, veilig) {
  return veilig(tekst).replace(/\*([^*\s][^*]*?)\*/g, '<strong>$1</strong>');
}

// De tekst over de schrijver in het Nederlands. Engelse tekst (Engelse Wikipedia, Open Library)
// wordt pas vertaald als je hem bekijkt, één keer, en de vertaling wordt bewaard. Lukt vertalen
// even niet (daglimiet van de gratis dienst), dan de Engelse tekst; later opnieuw.
// Geeft { tekst, vertaald }.
export async function nederlandseTekst(naam, info, opslag) {
  const schoon = schoneTekst(info?.tekst);
  if (!schoon) return { tekst: '', vertaald: false };
  if (info.tekstNl) return { tekst: info.tekstNl, vertaald: true };
  const taal = info.taal === 'nl' ? '' : vreemdeTaal(schoon);
  if (!taal) return { tekst: schoon, vertaald: false };
  // Hooguit zo'n 900 tekens (twee vragen aan de vertaaldienst), afgekapt op een zinseinde.
  const kort = schoon.length > 900 ? schoon.slice(0, schoon.lastIndexOf('. ', 900) + 1 || 900) : schoon;
  let nl;
  try {
    nl = await vertaalNaarNl(kort, opslag, fetch, taal);
  } catch {
    return { tekst: schoon, vertaald: false };
  }
  const sleutel = kaal(naam).trim();
  const alle = (await db.instellingen.get('schrijvers'))?.waarde ?? {};
  if (alle[sleutel]?.info) {
    alle[sleutel].info.tekstNl = nl;
    await db.instellingen.put({ sleutel: 'schrijvers', waarde: alle });
  }
  return { tekst: nl, vertaald: true };
}

// Alleen de verfilmingen (voor Wrapped): wat bewaard is meteen, ook als foto of tekst nog
// onvolledig is; anders opnieuw ophalen.
// Met snel: wat al bewaard is meteen (ook als het wat ouder is); bijwerken gebeurt dan op de
// achtergrond, zonder erop te wachten.
export async function filmsVanSchrijver(naam, { snel = false } = {}) {
  const bewaard = (await db.instellingen.get('schrijvers'))?.waarde?.[kaal(naam).trim()];
  if (bewaard?.v === VERSIE && bewaard.fv === FILMS_VERSIE) return bewaard.films ?? [];
  if (snel && bewaard?.films?.length) {
    schrijverGegevens(naam).catch(() => null);
    return bewaard.films;
  }
  return (await schrijverGegevens(naam))?.films ?? [];
}

export async function schrijverGegevens(naam) {
  if (!naam) return null;
  const sleutel = kaal(naam).trim();
  const alle = (await db.instellingen.get('schrijvers'))?.waarde ?? {};
  const bewaard = alle[sleutel];
  if (!verlopen(bewaard)) {
    if (bewaard.fv === FILMS_VERSIE || !navigator.onLine) return bewaard;
    // Alleen de verfilmingen vernieuwen; foto en tekst blijven staan (Wikipedia niet extra belasten).
    const films = await wikidata(zoekNaam(naam)).catch(() => null);
    if (films === null) return bewaard;
    const nu = (await db.instellingen.get('schrijvers'))?.waarde ?? {};
    const bijgewerkt = { ...(nu[sleutel] ?? bewaard), films, fv: FILMS_VERSIE };
    nu[sleutel] = bijgewerkt;
    await db.instellingen.put({ sleutel: 'schrijvers', waarde: nu });
    return bijgewerkt;
  }
  if (!navigator.onLine) return bewaard ?? null;
  const [info, films] = await Promise.all([wikipedia(zoekNaam(naam)).catch(() => undefined), wikidata(zoekNaam(naam)).catch(() => null)]);
  const fotoMislukt = Boolean(info?.fotoMislukt);
  if (info) delete info.fotoMislukt;
  if (fotoMislukt && bewaard?.info?.foto) info.foto = bewaard.info.foto;
  const infoMislukt = info === undefined;
  const filmsMislukt = films === null;
  // Mislukt allebei (geen verbinding), dan niets bewaren: de volgende keer opnieuw proberen.
  if (infoMislukt && filmsMislukt && !bewaard) return null;
  // Geen foto bij Wikipedia: dan Open Library (en bij geen Wikipedia-pagina ook Wikidata).
  let foto = info?.foto || '';
  let extraMislukt = false;
  if (!foto && !infoMislukt) {
    try {
      foto = await extraFoto(zoekNaam(naam), { wikidata: false });
    } catch {
      extraMislukt = true;
    }
  }
  if (!foto && bewaard?.foto) foto = bewaard.foto;
  const nieuw = {
    v: VERSIE,
    fv: filmsMislukt ? bewaard?.fv : FILMS_VERSIE,
    op: new Date().toISOString(),
    foto,
    info: infoMislukt ? (bewaard?.info ?? null) : info,
    films: filmsMislukt ? (bewaard?.films ?? []) : films,
    onvolledig: infoMislukt || filmsMislukt || fotoMislukt || extraMislukt,
  };
  // Opnieuw lezen vlak voor het schrijven (een ander boek kan intussen een schrijver hebben
  // bewaard), en wat ouder is dan de bewaartijd weggooien, zodat de lijst niet blijft groeien.
  const nu = (await db.instellingen.get('schrijvers'))?.waarde ?? {};
  for (const [k, v] of Object.entries(nu)) if (!(Date.now() - Date.parse(v?.op) < BEWAARDAGEN * 86400000)) delete nu[k];
  nu[sleutel] = nieuw;
  await db.instellingen.put({ sleutel: 'schrijvers', waarde: nu });
  return nieuw;
}

// --- Foto's voor het overzicht van alle schrijvers ---
// Per vijftig namen één vraag aan Wikipedia (eerst Nederlands, dan Engels), zodat een grote
// kast niet tegen de grens van het aantal vragen per minuut loopt. Alleen een foto als de
// korte omschrijving zegt dat het om een schrijver gaat. Per naam een maand bewaard.
const FOTOS = 'schrijverFotos5';
const OUDE_FOTOS = ['schrijverFotos', 'schrijverFotos2', 'schrijverFotos3', 'schrijverFotos4'];
const TALEN = ['nl', 'en', 'de', 'sv', 'no', 'da', 'fr'];
const PER_KEER = 50;
const PER_START = 25;

export function fotosUitAntwoord(d, namen) {
  const q = d?.query ?? {};
  const naar = new Map();
  for (const x of [...(q.normalized ?? []), ...(q.redirects ?? [])]) if (typeof x?.from === 'string' && typeof x?.to === 'string') naar.set(x.from, x.to);
  const paginas = new Map((Array.isArray(q.pages) ? q.pages : []).map((p) => [p?.title, p]));
  const uit = new Map();
  for (const naam of namen) {
    let titel = naam;
    for (let i = 0; i < 3 && naar.has(titel); i++) titel = naar.get(titel);
    const p = paginas.get(titel);
    if (!p || p.missing) continue;
    const foto = veiligeUrl(p.thumbnail?.source);
    if (foto.startsWith('https://') && SCHRIJVERWOORDEN.test(p.description ?? '')) uit.set(naam, foto);
  }
  return uit;
}

// Pagina's met een foto maar zonder 'schrijver' in de omschrijving (zoals een sporter):
// naam → { foto, id }. Die gaan nog langs Wikidata: alleen een persoon telt.
export function teControleren(d, namen) {
  const q = d?.query ?? {};
  const naar = new Map();
  for (const x of [...(q.normalized ?? []), ...(q.redirects ?? [])]) if (typeof x?.from === 'string' && typeof x?.to === 'string') naar.set(x.from, x.to);
  const paginas = new Map((Array.isArray(q.pages) ? q.pages : []).map((p) => [p?.title, p]));
  const uit = new Map();
  for (const naam of namen) {
    let titel = naam;
    for (let i = 0; i < 3 && naar.has(titel); i++) titel = naar.get(titel);
    const p = paginas.get(titel);
    if (!p || p.missing || SCHRIJVERWOORDEN.test(p.description ?? '')) continue;
    const foto = veiligeUrl(p.thumbnail?.source);
    const id = p.pageprops?.wikibase_item;
    if (foto.startsWith('https://') && /^Q\d+$/.test(id ?? '') && !('disambiguation' in (p.pageprops ?? {}))) uit.set(naam, { foto, id });
  }
  return uit;
}

// Geeft een Map naam → foto. `tussendoor` krijgt na elk groepje wat er al is, om meteen te tonen.
export async function schrijverFotos(namen, tussendoor = () => {}, { perStart = PER_START, pauze = 0, stap = () => {} } = {}) {
  const gegevens = (await db.instellingen.get('schrijvers'))?.waarde ?? {};
  const bewaard = (await db.instellingen.get(FOTOS))?.waarde ?? {};
  const vers = (op) => Date.now() - Date.parse(op) < BEWAARDAGEN * 86400000;
  const uit = new Map();
  const zoek = [];
  for (const naam of namen) {
    const k = kaal(naam).trim();
    const uitPagina = gegevens[k]?.foto || gegevens[k]?.info?.foto;
    if (uitPagina) uit.set(naam, uitPagina);
    else if (bewaard[k] && vers(bewaard[k].op)) {
      if (bewaard[k].foto) uit.set(naam, bewaard[k].foto);
    } else if (naam && !naam.includes('|')) zoek.push(naam);
  }
  if (!zoek.length || !navigator.onLine) return uit;

  const gevonden = new Map();
  let mislukt = false;
  for (const taal of TALEN) {
    const open = zoek.filter((n) => !gevonden.has(n));
    if (!open.length) break;
    for (let i = 0; i < open.length; i += PER_KEER) {
      const groep = open.slice(i, i + PER_KEER);
      try {
        const titels = groep.map(zoekNaam);
        const d = await haal(
          `https://${taal}.wikipedia.org/w/api.php?action=query&prop=pageimages|description|pageprops&ppprop=wikibase_item|disambiguation&piprop=thumbnail&pithumbsize=200&pilicense=any&redirects=1&format=json&formatversion=2&origin=*&titles=${encodeURIComponent(titels.join('|'))}`
        );
        const antwoord = fotosUitAntwoord(d, titels);
        const twijfel = teControleren(d, titels);
        if (twijfel.size) {
          const echt = await mensen([...twijfel.values()].map((x) => x.id));
          for (const [t, x] of twijfel) if (echt.has(x.id)) antwoord.set(t, x.foto);
        }
        groep.forEach((n, i) => {
          const f = antwoord.get(titels[i]);
          if (!f) return;
          gevonden.set(n, f);
          uit.set(n, f);
        });
      } catch {
        mislukt = true;
      }
      tussendoor(new Map(uit));
    }
  }
  // Nog steeds niets: per schrijver Wikidata en Open Library, één tegelijk en hooguit
  // PER_START namen per keer, zodat we niet tegen de grens van Wikipedia lopen. Zegt een bron
  // toch 'te druk', dan stoppen we; de rest komt de volgende keer aan de beurt.
  const rest = zoek.filter((n) => !gevonden.has(n));
  const misluktPer = new Set(rest.slice(perStart));
  let volgende = 0;
  let teDruk = false;
  const werker = async () => {
    while (volgende < Math.min(rest.length, perStart)) {
      const n = rest[volgende++];
      stap(volgende, Math.min(rest.length, perStart));
      if (pauze && volgende > 1 && !teDruk) await new Promise((k) => setTimeout(k, pauze));
      if (teDruk) {
        misluktPer.add(n);
        continue;
      }
      try {
        const f = await extraFoto(zoekNaam(n));
        if (f) {
          gevonden.set(n, f);
          uit.set(n, f);
          tussendoor(new Map(uit));
        }
      } catch (e) {
        misluktPer.add(n);
        if (/429|503/.test(e?.message ?? '')) teDruk = true;
      }
    }
  };
  await werker();

  // Bewaren: gevonden foto's altijd, 'geen foto' alleen als niets mislukte (anders later opnieuw).
  const nu = (await db.instellingen.get(FOTOS))?.waarde ?? {};
  for (const [k, v] of Object.entries(nu)) if (!vers(v?.op)) delete nu[k];
  const op = new Date().toISOString();
  for (const n of zoek) if (gevonden.has(n) || (!mislukt && !misluktPer.has(n))) nu[kaal(n).trim()] = { foto: gevonden.get(n) ?? '', op };
  await db.instellingen.put({ sleutel: FOTOS, waarde: nu });
  // Gevonden foto's ook bij de schrijversgegevens (voor de schrijverspagina en de boekpagina).
  if (gevonden.size) {
    const g = (await db.instellingen.get('schrijvers'))?.waarde ?? {};
    let veranderd = false;
    for (const [n, f] of gevonden) {
      const k = kaal(n).trim();
      if (g[k] && !g[k].foto && !g[k].info?.foto) {
        g[k] = { ...g[k], foto: f };
        veranderd = true;
      }
    }
    if (veranderd) await db.instellingen.put({ sleutel: 'schrijvers', waarde: g });
  }
  // De oude lijst (van voor de extra bronnen) opruimen.
  for (const oud of OUDE_FOTOS) await db.instellingen.delete(oud).catch(() => {});
  return uit;
}

// --- Andere boeken van de schrijver, die nog niet in je kast staan ---
// De zoekresultaten twee weken bewaard (per schrijver, niet in de backup); je eigen boeken
// gaan er bij het tonen af, zodat een boek dat je net toevoegde meteen verdwijnt.
const ANDERE = 'schrijverBoeken4';
const OUD_ANDERE = ['schrijverBoeken', 'schrijverBoeken2', 'schrijverBoeken3'];
const ANDERE_DAGEN = 14;

export async function andereBoeken(naam, eigen = []) {
  const sleutel = kaal(naam).trim();
  const alle = (await db.instellingen.get(ANDERE))?.waarde ?? {};
  let lijst = alle[sleutel];
  if (!(lijst && Date.now() - Date.parse(lijst.op) < ANDERE_DAGEN * 86400000)) {
    const boeken = navigator.onLine ? await zoekVanSchrijver(naam, []).catch(() => []) : [];
    if (boeken.length) {
      lijst = { op: new Date().toISOString(), boeken: boeken.map(({ onderwerpen, werk, ...b }) => b) };
      const nu = (await db.instellingen.get(ANDERE))?.waarde ?? {};
      for (const [k, v] of Object.entries(nu)) if (!(Date.now() - Date.parse(v?.op) < ANDERE_DAGEN * 86400000)) delete nu[k];
      nu[sleutel] = lijst;
      await db.instellingen.put({ sleutel: ANDERE, waarde: nu });
      // Oude lijsten (van vóór Nederlands eerst en zonder vertalingen) opruimen.
      await db.instellingen.bulkDelete(OUD_ANDERE).catch(() => {});
    }
  }
  const kandidaten = boekenVanSchrijver(lijst?.boeken ?? [], naam, eigen);
  // Vertalingen eruit: de KB weet van een Nederlandse uitgave wat het origineel is.
  const teVragen = [...eigen, ...kandidaten.filter((b) => b.taal === 'nl')].map((b) => b.isbn).filter(Boolean);
  const origineel = await origineleTitels(teVragen).catch(() => ({}));
  return zonderVertalingen(kandidaten, eigen, origineel).slice(0, 18);
}

// Oorspronkelijke titels per ISBN, voorgoed bewaard ('' = geen vertaling of onbekend).
const ORIGINEEL = 'origineleTitels';
async function origineleTitels(isbns) {
  const bewaard = (await db.instellingen.get(ORIGINEEL))?.waarde ?? {};
  const nieuw = [...new Set(isbns)].filter((i) => !(i in bewaard)).slice(0, 40);
  if (nieuw.length && navigator.onLine) {
    // Vier tegelijk; bij een storing niets bewaren voor dat boek, dan volgende keer opnieuw.
    const werker = async () => {
      while (nieuw.length) {
        const isbn = nieuw.shift();
        try {
          bewaard[isbn] = (await kbOrigineel(isbn, { streng: true }))?.titel ?? '';
        } catch {
          // Later opnieuw.
        }
      }
    };
    await Promise.all([werker(), werker(), werker(), werker()]);
    await db.instellingen.put({ sleutel: ORIGINEEL, waarde: bewaard });
  }
  return Object.fromEntries(Object.entries(bewaard).filter(([, t]) => t));
}

// Knop in Instellingen: alle schrijvers zonder foto nog eens zoeken, ook wie onlangs niets
// opleverde. Rustig, één tegelijk; zegt een bron 'te druk', dan stopt hij en kun je later verder.
export async function zoekOntbrekendeFotos(namen, stap = () => {}) {
  const k = (n) => kaal(n).trim();
  const g = (await db.instellingen.get('schrijvers'))?.waarde ?? {};
  const bewaard = (await db.instellingen.get(FOTOS))?.waarde ?? {};
  const zonder = [...new Set(namen)].filter((n) => n && !n.includes('|') && !g[k(n)]?.foto && !g[k(n)]?.info?.foto && !bewaard[k(n)]?.foto);
  for (const n of zonder) delete bewaard[k(n)];
  await db.instellingen.put({ sleutel: FOTOS, waarde: bewaard });
  if (!zonder.length || !navigator.onLine) return { gezocht: zonder.length, gevonden: 0, klaar: true };
  const uit = await schrijverFotos(zonder, () => {}, { perStart: Infinity, pauze: 1500, stap });
  const nu = (await db.instellingen.get(FOTOS))?.waarde ?? {};
  const nietGedaan = zonder.filter((n) => !nu[k(n)]).length;
  return { gezocht: zonder.length, gevonden: zonder.filter((n) => uit.get(n)).length, klaar: !nietGedaan };
}

// Foto's die al bekend zijn (op de telefoon bewaard), zonder iets op te vragen: zo staan ze er
// meteen bij het openen van het overzicht.
export async function bewaardeFotos(namen) {
  const g = (await db.instellingen.get('schrijvers'))?.waarde ?? {};
  const bewaard = (await db.instellingen.get(FOTOS))?.waarde ?? {};
  const uit = new Map();
  for (const n of namen) {
    const k = kaal(n).trim();
    const f = g[k]?.foto || g[k]?.info?.foto || bewaard[k]?.foto;
    if (f) uit.set(n, f);
  }
  return uit;
}
