// Engelse synopsissen vertalen naar het Nederlands, met de gratis dienst MyMemory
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

// Lijkt dit Engels? Telt gewone Engelse en Nederlandse woordjes.
export function lijktEngels(tekst) {
  const woorden = String(tekst ?? '').toLowerCase().split(/[^a-z']+/).filter(Boolean);
  if (woorden.length < 6) return false;
  const en = woorden.filter((w) => ENGELS.includes(w)).length;
  const nl = woorden.filter((w) => NEDERLANDS.includes(w)).length;
  return en > nl * 1.5 && en / woorden.length > 0.06;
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

// Vertaalt Engels naar Nederlands. Gooit VertaalPauze als het vandaag niet (meer) kan:
// dan blijft de Engelse tekst staan en probeert de app het later opnieuw.
export async function vertaalNaarNl(tekst, opslag = localStorage, haal = fetch) {
  const stukken = inStukken(tekst);
  const lengte = stukken.reduce((s, x) => s + x.length, 0);
  const t = teller(opslag);
  if (!lengte || t.tekens + lengte > DAGLIMIET) throw new VertaalPauze('Daglimiet voor vertalen bereikt');
  const uit = [];
  for (const stuk of stukken) {
    let res;
    try {
      res = await haal(`${DIENST}?q=${encodeURIComponent(stuk)}&langpair=en|nl`);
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
