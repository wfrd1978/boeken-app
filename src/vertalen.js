// Anderstalige synopsissen (meestal Engels, soms Frans of Duits) vertalen naar het Nederlands, met de gratis dienst MyMemory
// (geen account, geen sleutel). Alleen de Engelse boektekst gaat erheen, nooit iets van jou.
// MyMemory geeft zonder account zo'n 5.000 tekens per dag; de app houdt er zelf 4.000 aan,
// zodat het er nooit tegenaan loopt. Wat vandaag niet lukt, gaat morgen door.

const DIENST = 'https://api.mymemory.translated.net/get';
const DAGLIMIET = 4000;
const STUK = 450; // MyMemory neemt hooguit 500 tekens per vraag
const SLEUTEL = 'vertaalTeller';

export class VertaalPauze extends Error {}

const ENGELS = ['the', 'and', 'of', 'to', 'his', 'her', 'with', 'that', 'he', 'she', 'was', 'is', 'in', 'a', 'for', 'this', 'it', 'you', 'their', 'from'];
const NEDERLANDS = ['de', 'het', 'een', 'en', 'van', 'is', 'dat', 'zijn', 'met', 'op', 'niet', 'hij', 'zij', 'wordt', 'voor', 'naar', 'ook', 'die', 'in', 'je'];
// Gewone woordjes per taal; woorden die ook veel in het Nederlands voorkomen ('de', 'en', 'in') staan er niet in.
const TALEN = {
  en: ENGELS,
  fr: ['le', 'la', 'les', 'une', 'des', 'du', 'et', 'est', 'dans', 'pour', 'qui', 'que', 'sur', 'pas', 'avec', 'son', 'sa', 'ses', 'il', 'elle', 'au', 'aux', 'ce', 'cette', 'mais', 'leur', 'par', 'à', 'où', 'très'],
  de: ['der', 'die', 'das', 'und', 'ist', 'nicht', 'ein', 'eine', 'mit', 'sich', 'auf', 'für', 'dem', 'den', 'des', 'auch', 'es', 'sie', 'er', 'wird', 'wie', 'nach', 'aus', 'bei', 'über', 'noch', 'zu'],
  es: ['el', 'la', 'los', 'las', 'y', 'es', 'del', 'que', 'una', 'con', 'por', 'para', 'su', 'sus', 'se', 'como', 'más', 'pero', 'lo', 'al', 'sobre', 'entre', 'cuando', 'muy'],
  it: ['il', 'la', 'gli', 'le', 'che', 'di', 'della', 'del', 'una', 'con', 'per', 'non', 'è', 'si', 'sono', 'nel', 'nella', 'alla', 'anche', 'come', 'più', 'questo', 'suo', 'sua'],
  pt: ['o', 'os', 'as', 'uma', 'que', 'do', 'da', 'dos', 'das', 'com', 'para', 'não', 'é', 'se', 'seu', 'sua', 'mais', 'como', 'mas', 'ao', 'pelo', 'pela', 'num', 'numa'],
  sv: ['och', 'att', 'det', 'som', 'är', 'på', 'för', 'med', 'han', 'hon', 'inte', 'av', 'till', 'den', 'ett', 'har', 'men', 'om', 'sig', 'var', 'när', 'efter'],
  da: ['og', 'at', 'det', 'som', 'er', 'på', 'for', 'med', 'han', 'hun', 'ikke', 'af', 'til', 'den', 'et', 'har', 'men', 'om', 'sig', 'var', 'når', 'efter'],
};
export const TAALNAAM = { en: 'Engels', fr: 'Frans', de: 'Duits', es: 'Spaans', it: 'Italiaans', pt: 'Portugees', sv: 'Zweeds', da: 'Deens' };

// In welke taal is dit (als het geen Nederlands is)? Telt gewone woordjes per taal.
// Geeft 'en', 'fr', 'de', … of '' (Nederlands, te kort of niet zeker).
export function vreemdeTaal(tekst) {
  const woorden = String(tekst ?? '')
    .toLowerCase()
    .normalize('NFC')
    .split(/[^\p{L}']+/u)
    .map((w) => w.replace(/^(?:l|d|qu|n|s|c|j|m|t)'/, '').replace(/'s$/, ''))
    .filter(Boolean);
  if (woorden.length < 6) return '';
  const nl = woorden.filter((w) => NEDERLANDS.includes(w)).length;
  let beste = '';
  let max = 0;
  for (const [taal, lijst] of Object.entries(TALEN)) {
    const n = woorden.filter((w) => lijst.includes(w)).length;
    if (n > max) [beste, max] = [taal, n];
  }
  return max > nl * 1.5 && max / woorden.length > 0.06 ? beste : '';
}

// Lijkt dit Engels? (Blijft voor bestaande aanroepen; nieuwe code gebruikt vreemdeTaal.)
export function lijktEngels(tekst) {
  return vreemdeTaal(tekst) === 'en';
}

// Tekst in stukken van hooguit STUK tekens, liefst op een zinseinde.
export function inStukken(tekst, max = STUK) {
  const zinnen = String(tekst).replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) ?? [];
  const stukken = [];
  let huidig = '';
  for (let zin of zinnen) {
    // Een heel lange zin zonder punt: hard afknippen op een spatie.
    while (zin.length > max) {
      const knip = zin.lastIndexOf(' ', max) > 0 ? zin.lastIndexOf(' ', max) : max;
      if (huidig) stukken.push(huidig.trim());
      huidig = '';
      stukken.push(zin.slice(0, knip).trim());
      zin = zin.slice(knip);
    }
    if ((huidig + zin).length > max) {
      stukken.push(huidig.trim());
      huidig = '';
    }
    huidig += zin;
  }
  if (huidig.trim()) stukken.push(huidig.trim());
  return stukken.filter(Boolean);
}

function ontcijfer(tekst) {
  return tekst
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function teller(opslag) {
  const vandaag = new Date().toISOString().slice(0, 10);
  try {
    const t = JSON.parse(opslag.getItem(SLEUTEL) || 'null');
    if (t?.dag === vandaag && Number.isFinite(t.tekens)) return t;
  } catch {
    // Kapotte teller: opnieuw beginnen.
  }
  return { dag: vandaag, tekens: 0 };
}

// Vertaalt naar het Nederlands (van: 'en', 'fr', 'de', …). Gooit VertaalPauze als het vandaag niet (meer) kan:
// dan blijft de Engelse tekst staan en probeert de app het later opnieuw.
export async function vertaalNaarNl(tekst, opslag = localStorage, haal = fetch, van = 'en') {
  const stukken = inStukken(tekst);
  const lengte = stukken.reduce((s, x) => s + x.length, 0);
  const t = teller(opslag);
  if (!lengte || t.tekens + lengte > DAGLIMIET) throw new VertaalPauze('Daglimiet voor vertalen bereikt');
  const uit = [];
  for (const stuk of stukken) {
    let res;
    try {
      res = await haal(`${DIENST}?q=${encodeURIComponent(stuk)}&langpair=${van}|nl`);
    } catch {
      throw new VertaalPauze('Vertaaldienst niet bereikbaar');
    }
    if (!res.ok) throw new VertaalPauze(`Vertaaldienst ${res.status}`);
    const data = await res.json().catch(() => null);
    const vertaald = data?.responseData?.translatedText;
    if (Number(data?.responseStatus) !== 200 || typeof vertaald !== 'string' || /MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID/i.test(vertaald)) {
      throw new VertaalPauze('Vertaaldienst weigert even');
    }
    uit.push(ontcijfer(vertaald).trim());
  }
  t.tekens += lengte;
  try {
    opslag.setItem(SLEUTEL, JSON.stringify(t));
  } catch {
    // Niet erg.
  }
  return uit.join(' ');
}
