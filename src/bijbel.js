// De Bijbel in twee jaar (leesplan van Groot Nieuws Radio): elke dag een gedeelte uit het Oude
// en uit het Nieuwe Testament. Het rooster staat in public/bijbel.json (730 dagen, met de
// aflevering van de Bijbelpodcast). Lezen gaat via bible.com (BasisBijbel), in een venster.

export const START = '2027-01-01';
export const DAGEN = 730;

// Boeken van de Bijbel naar de afkortingen die bible.com gebruikt.
const BOEKEN = {
  genesis: 'GEN', exodus: 'EXO', leviticus: 'LEV', numeri: 'NUM', deuteronomium: 'DEU', jozua: 'JOS',
  richteren: 'JDG', richters: 'JDG', ruth: 'RUT', '1 samuel': '1SA', '2 samuel': '2SA',
  '1 koningen': '1KI', '2 koningen': '2KI', '1 kronieken': '1CH', '2 kronieken': '2CH', ezra: 'EZR',
  nehemia: 'NEH', ester: 'EST', esther: 'EST', job: 'JOB', psalmen: 'PSA', psalm: 'PSA', spreuken: 'PRO',
  prediker: 'ECC', hooglied: 'SNG', jesaja: 'ISA', jeremia: 'JER', klaagliederen: 'LAM', ezechiel: 'EZK',
  daniel: 'DAN', hosea: 'HOS', joel: 'JOL', amos: 'AMO', obadja: 'OBA', jona: 'JON', micha: 'MIC',
  nahum: 'NAM', habakuk: 'HAB', sefanja: 'ZEP', haggai: 'HAG', zacharia: 'ZEC', maleachi: 'MAL',
  matteus: 'MAT', mattheus: 'MAT', marcus: 'MRK', markus: 'MRK', lucas: 'LUK', lukas: 'LUK', johannes: 'JHN',
  handelingen: 'ACT', romeinen: 'ROM', '1 korintiers': '1CO', '2 korintiers': '2CO', galaten: 'GAL',
  efeziers: 'EPH', filippenzen: 'PHP', kolossenzen: 'COL', '1 tessalonicenzen': '1TH', '2 tessalonicenzen': '2TH',
  '1 timoteus': '1TI', '2 timoteus': '2TI', titus: 'TIT', filemon: 'PHM', hebreeen: 'HEB', jakobus: 'JAS',
  '1 petrus': '1PE', '2 petrus': '2PE', '1 johannes': '1JN', '2 johannes': '2JN', '3 johannes': '3JN',
  judas: 'JUD', openbaring: 'REV',
};

function boekCode(naam) {
  const kaal = naam
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/th/g, 't')
    .replace(/\s+/g, ' ')
    .trim();
  return BOEKEN[kaal] ?? BOEKEN[kaal.replace(/t/g, 'th')] ?? '';
}

// 'Leviticus 11, 12' -> twee hoofdstukken; 'Handelingen 8: 26-40' -> één hoofdstuk met verzen;
// 'Genesis 4-5' -> twee hoofdstukken. Uitkomst: [{ boek, code, hoofdstuk, verzen, tekst }].
export function delen(gedeelte) {
  const uit = [];
  let boek = '';
  for (const stuk of String(gedeelte ?? '').split(/\s*[,;]\s*|\s+en\s+/)) {
    const m = stuk.trim().match(/^((?:[1-3]\s*)?[A-Za-zÀ-ÿ]+(?:\s+[A-Za-zÀ-ÿ]+)?)?\s*(\d+)(?:\s*:\s*(\d+(?:\s*-\s*\d+)?))?(?:\s*-\s*(\d+))?$/);
    if (!m) continue;
    if (m[1]) boek = m[1].replace(/\s+/g, ' ').trim();
    const code = boekCode(boek);
    if (!code) continue;
    const van = Number(m[2]);
    const tot = m[4] && !m[3] ? Number(m[4]) : van;
    for (let h = van; h <= tot; h++) {
      const verzen = h === van && m[3] ? m[3].replace(/\s+/g, '') : '';
      uit.push({ boek, code, hoofdstuk: h, verzen, tekst: `${boek} ${h}${verzen ? `: ${verzen}` : ''}` });
    }
  }
  return uit;
}

export function bibleUrl(deel) {
  return `https://www.bible.com/nl/bible/1276/${deel.code}.${deel.hoofdstuk}${deel.verzen ? `.${deel.verzen}` : ''}.BB`;
}

const dagNr = (iso) => Math.round(Date.UTC(...iso.split('-').map((x, i) => Number(x) - (i === 1 ? 1 : 0))) / 86400000);
const isoVan = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Welke roosterdag hoort bij deze datum? 29 februari telt niet mee (het rooster kent hem niet):
// dat is een inhaaldag. Vóór de start: dag 1 (met voor: true); na afloop: dag 730.
export function roosterDag(datum = new Date(), start = START) {
  const vandaag = typeof datum === 'string' ? datum : isoVan(datum);
  if (vandaag < start) return { dag: 1, voor: true, inhaal: false };
  let schrikkel = 0;
  const [j0] = start.split('-').map(Number);
  const [j1] = vandaag.split('-').map(Number);
  for (let j = j0; j <= j1; j++) {
    const f = `${j}-02-29`;
    if (new Date(Date.UTC(j, 1, 29)).getUTCMonth() === 1 && f >= start && f < vandaag) schrikkel++;
  }
  const inhaal = vandaag.endsWith('-02-29');
  const dag = dagNr(vandaag) - dagNr(start) - schrikkel + 1 - (inhaal ? 1 : 0);
  return { dag: Math.min(DAGEN, Math.max(1, dag)), voor: false, inhaal, klaar: dag > DAGEN };
}

// De datum van een roosterdag (voor het rooster): de dag zelf, 29 februari overgeslagen.
export function datumVanDag(dag, start = START) {
  const d = new Date(`${start}T12:00:00`);
  let n = 1;
  while (n < dag) {
    d.setDate(d.getDate() + 1);
    if (!(d.getMonth() === 1 && d.getDate() === 29)) n++;
  }
  return isoVan(d);
}

export function minuten(seconden) {
  return Math.max(1, Math.round((seconden || 0) / 60));
}
