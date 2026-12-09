// Backup: alle boeken (met covers) in één JSON-bestand, en weer terugzetten.
import { db, normaliseerBoek, WIJZIGINGEN } from './db.js';
import { stopAchtergrond } from './verrijken.js';
import { normaliseerTip } from './tips.js';
import { normaliseerBericht } from './nieuws.js';
import { schoneVoortgang, schoneBijbelAantekeningen } from './bijbelplan.js';
import { schoneStatistiek } from './bijbelstats.js';

const SLEUTEL = 'laatsteBackup';
const HERINNER_NA_DAGEN = 7;
// Of eerder: na zoveel nieuwe boeken of beoordelingen sinds de laatste backup.
const HERINNER_NA_WIJZIGINGEN = 10;

function blobNaarTekst(blob) {
  return new Promise((klaar, fout) => {
    const lezer = new FileReader();
    lezer.onload = () => klaar(lezer.result);
    lezer.onerror = () => fout(lezer.error);
    lezer.readAsDataURL(blob);
  });
}

// Zelf ontleden in plaats van fetch(): de veiligheidsregels van de app staan fetch van
// 'data:'-adressen bewust niet toe.
async function tekstNaarBlob(dataUrl) {
  // Een beschadigd plaatje wordt 'geen cover', zodat de rest van de backup gewoon terugkomt.
  try {
    const [kop, gegevens = ''] = dataUrl.split(',');
    const opgegeven = kop.match(/^data:([^;,]+)/)?.[1] ?? 'image/jpeg';
    // Een SVG kan code bevatten: die nooit terugzetten. Andere soorten worden gewoon een foto,
    // zodat covers uit oudere backups (soms zonder nette soort) niet verloren gaan.
    if (/svg|xml|html|javascript/i.test(opgegeven)) return null;
    const type = /^image\/[\w.+-]+$/.test(opgegeven) ? opgegeven : 'image/jpeg';
    const bytes = /;base64$/.test(kop) ? atob(gegevens) : decodeURIComponent(gegevens);
    return new Blob([Uint8Array.from(bytes, (c) => c.charCodeAt(0))], { type });
  } catch {
    return null;
  }
}

// Keuzes in de lijst (sorteren, tab, filter): klein, maar fijn om mee te verhuizen.
const VOORKEUREN = ['sortering', 'tab', 'toon', 'weergave', 'koboCheck', 'nieuwsGelezen', 'actueelBlokken', 'profielBlokken'];

function leesVoorkeuren() {
  try {
    return Object.fromEntries(VOORKEUREN.map((k) => [k, localStorage.getItem(k)]).filter(([, v]) => typeof v === 'string'));
  } catch {
    return null;
  }
}

function zetVoorkeuren(v) {
  if (!v || typeof v !== 'object') return;
  try {
    for (const k of VOORKEUREN) if (typeof v[k] === 'string') localStorage.setItem(k, v[k]);
  } catch {
    // Niet erg: dan gelden de standaardkeuzes.
  }
}

// Alleen tips met een id en titel; de rest van een tip is gewone tekst.
function schoonArchief(a) {
  if (!Array.isArray(a)) return null;
  return a.map(normaliseerTip).filter(Boolean);
}

async function fotoAlsTekst() {
  const foto = (await db.instellingen.get('profielFoto'))?.waarde;
  return foto instanceof Blob ? blobNaarTekst(foto) : null;
}

export async function maakBackupBestand() {
  const boeken = await db.boeken.toArray();
  const metCovers = await Promise.all(
    boeken.map(async (b) => ({ ...b, cover: b.cover instanceof Blob ? await blobNaarTekst(b.cover) : null }))
  );
  const nu = new Date();
  const inhoud = {
    app: 'boeken-app',
    // Versie 2 bevat ook het profiel. Backups van versie 1 blijven gewoon terug te zetten.
    versie: 2,
    gemaakt: nu.toISOString(),
    aantal: boeken.length,
    boeken: metCovers,
    profiel: (await db.instellingen.get('profiel'))?.waarde ?? null,
    tipReacties: (await db.instellingen.get('tipReacties'))?.waarde ?? null,
    profielFoto: await fotoAlsTekst(),
    tipArchief: (await db.instellingen.get('tipArchief'))?.waarde ?? null,
    nieuwsArchief: (await db.instellingen.get('nieuwsArchief'))?.waarde ?? null,
    leesrapporten: (await db.instellingen.get('leesrapporten'))?.waarde ?? null,
    voorkeuren: leesVoorkeuren(),
    // De Bijbel in twee jaar: wat je gelezen hebt en je aantekeningen (niet de Bijbeltekst zelf).
    bijbelVoortgang: (await db.instellingen.get('bijbelVoortgang'))?.waarde ?? null,
    bijbelAantekeningen: (await db.instellingen.get('bijbelAantekeningen'))?.waarde ?? null,
    bijbelStatistiek: (await db.instellingen.get('bijbelStatistiek'))?.waarde ?? null,
  };
  const datum = nu.toISOString().slice(0, 10);
  const bestand = new File([JSON.stringify(inhoud)], `boeken-backup-${datum}.json`, { type: 'application/json' });
  // Het moment van de momentopname, en hoeveel wijzigingen er toen waren: wat je daarna nog
  // verandert (vóór je op Bewaar tikt), zit niet in de backup en telt dus gewoon door.
  bestand.momentopname = { tijd: nu.toISOString(), wijzigingen: wijzigingenSindsBackup() };
  return bestand;
}

// Via het deelmenu (iPhone: 'Bewaar in Bestanden'), anders als download.
// Geeft true als de backup bewaard is, false bij annuleren.
export async function bewaarBackup(bestand) {
  if (navigator.canShare?.({ files: [bestand] })) {
    try {
      await navigator.share({ files: [bestand] });
    } catch (e) {
      if (e.name === 'AbortError') return false;
      throw e;
    }
  } else {
    const url = URL.createObjectURL(bestand);
    const a = Object.assign(document.createElement('a'), { href: url, download: bestand.name });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  try {
    const opname = bestand.momentopname ?? { tijd: new Date().toISOString(), wijzigingen: wijzigingenSindsBackup() };
    localStorage.setItem(SLEUTEL, opname.tijd);
    localStorage.setItem(WIJZIGINGEN, String(Math.max(0, wijzigingenSindsBackup() - opname.wijzigingen)));
  } catch {
    // Dan herinnert de app er later nog eens aan; geen probleem.
  }
  return true;
}

export function laatsteBackup() {
  try {
    const waarde = localStorage.getItem(SLEUTEL);
    return waarde ? new Date(waarde) : null;
  } catch {
    return null;
  }
}

export function dagenSindsBackup() {
  const laatste = laatsteBackup();
  return laatste ? Math.floor((Date.now() - laatste) / 86400000) : null;
}

export function wijzigingenSindsBackup() {
  try {
    return Number(localStorage.getItem(WIJZIGINGEN)) || 0;
  } catch {
    return 0;
  }
}

// Herinnering: nog nooit een backup, langer dan 7 dagen geleden, of al 10 wijzigingen sinds de
// laatste backup. 'Later' stelt de herinnering een dag uit.
export function moetHerinneren() {
  try {
    const uitgesteld = localStorage.getItem('backupLater');
    if (uitgesteld && Date.now() - new Date(uitgesteld) < 86400000) return false;
  } catch {
    // Geen opslag: gewoon herinneren.
  }
  const dagen = dagenSindsBackup();
  return dagen === null || dagen >= HERINNER_NA_DAGEN || wijzigingenSindsBackup() >= HERINNER_NA_WIJZIGINGEN;
}

export function herinnerLater() {
  try {
    localStorage.setItem('backupLater', new Date().toISOString());
  } catch {
    // Niet erg.
  }
}

// Leest een backupbestand en controleert of het echt een backup van deze app is.
export async function leesBackup(bestand) {
  // Een backup met veel covers is groot, maar boven de 300 MB is het vrijwel zeker geen backup.
  if (bestand.size > 300 * 1024 * 1024) throw new Error('Dit bestand is te groot voor een backup.');
  let inhoud;
  try {
    inhoud = JSON.parse(await bestand.text());
  } catch {
    throw new Error('Dit bestand is geen backup van de boeken-app.');
  }
  if (inhoud?.app !== 'boeken-app' || !Array.isArray(inhoud.boeken)) {
    throw new Error('Dit bestand is geen backup van de boeken-app.');
  }
  if (inhoud.versie > 2) {
    throw new Error('Deze backup is gemaakt met een nieuwere versie van de app. Werk de app eerst bij.');
  }
  // Elk boek nu al controleren, zodat een kapotte backup vóór het vervangen wordt geweigerd.
  inhoud.boeken.forEach(normaliseerBoek);
  return inhoud;
}

// Leesdoelen per jaar ('jjjj' → aantal boeken, 1 tot 999). Al het andere valt weg.
export function schoneLeesdoelen(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return {};
  const schoon = {};
  for (const [jaar, aantal] of Object.entries(d)) if (/^\d{4}$/.test(jaar) && Number.isInteger(aantal) && aantal >= 1 && aantal <= 999) schoon[jaar] = aantal;
  return schoon;
}

export function schoonProfiel(p) {
  if (!p || typeof p !== 'object') return null;
  const tekst = (v) => (typeof v === 'string' ? v : '');
  const profiel = { naam: tekst(p.naam) };
  // Staat een veld niet in de backup (bijvoorbeeld een oudere backup), dan blijft wat je nu hebt staan.
  if (typeof p.overMij === 'string') profiel.overMij = p.overMij;
  if (typeof p.lezersprofiel === 'string') profiel.lezersprofiel = p.lezersprofiel;
  if (/^\d{4}-\d{2}$/.test(p.statsVanaf)) profiel.statsVanaf = p.statsVanaf;
  if (p.leesdoelen && typeof p.leesdoelen === 'object') profiel.leesdoelen = schoneLeesdoelen(p.leesdoelen);
  if (typeof p.bieb === 'boolean') profiel.bieb = p.bieb;
  return profiel;
}

// Maand- en jaaranalyses: per maand ('jjjj-mm') of jaar ('jjjj') alleen de tekst van Claude en wanneer die kwam.
export function schoneRapporten(r) {
  if (!r || typeof r !== 'object' || Array.isArray(r)) return null;
  const schoon = {};
  for (const [maand, v] of Object.entries(r)) {
    if (/^\d{4}(-\d{2})?$/.test(maand) && typeof v?.tekst === 'string' && v.tekst.trim()) {
      schoon[maand] = { tekst: v.tekst.slice(0, 20000), gemaakt: typeof v.gemaakt === 'string' ? v.gemaakt : '' };
    }
  }
  return schoon;
}

function schoneReacties(r) {
  if (!r || typeof r !== 'object') return null;
  const schoon = {};
  for (const [id, v] of Object.entries(r)) {
    if (v && ['wil', 'gelezen', 'nee'].includes(v.reactie)) {
      schoon[id] = {
        reactie: v.reactie,
        titel: String(v.titel ?? ''),
        auteurs: Array.isArray(v.auteurs) ? v.auteurs.map(String) : [],
        op: String(v.op ?? ''),
        categorie: String(v.categorie ?? ''),
        soort: String(v.soort ?? ''),
      };
    }
  }
  return schoon;
}

// Vervangt de hele lijst door de backup, in één keer: lukt iets niet, dan blijft alles zoals het was.
export async function zetBackupTerug(inhoud) {
  const boeken = await Promise.all(
    inhoud.boeken.map(async (b) => {
      // Alleen echte ingebakken plaatjes worden weer een cover.
      const cover = typeof b.cover === 'string' && b.cover.startsWith('data:image/') ? await tekstNaarBlob(b.cover) : null;
      return normaliseerBoek({ ...b, cover });
    })
  );
  const profiel = schoonProfiel(inhoud.profiel);
  const reacties = schoneReacties(inhoud.tipReacties);
  const archief = schoonArchief(inhoud.tipArchief);
  const nieuws = Array.isArray(inhoud.nieuwsArchief) ? inhoud.nieuwsArchief.map(normaliseerBericht).filter(Boolean) : null;
  const rapporten = schoneRapporten(inhoud.leesrapporten);
  const bijbelVoortgang = schoneVoortgang(inhoud.bijbelVoortgang);
  const bijbelAantekeningen = schoneBijbelAantekeningen(inhoud.bijbelAantekeningen);
  const bijbelStatistiek = schoneStatistiek(inhoud.bijbelStatistiek);
  const foto =
    typeof inhoud.profielFoto === 'string' && inhoud.profielFoto.startsWith('data:image/') ? await tekstNaarBlob(inhoud.profielFoto) : null;
  // Werk op de achtergrond (covers, synopsis) eerst stoppen: dat hoort bij de oude lijst.
  stopAchtergrond();
  await db.transaction('rw', db.boeken, db.instellingen, async () => {
    await db.boeken.clear();
    await db.boeken.bulkAdd(boeken);
    // Wat de backup over het profiel zegt, gaat voor; de rest blijft zoals het nu is.
    const nu = (await db.instellingen.get('profiel'))?.waarde ?? { naam: '' };
    await db.instellingen.put({ sleutel: 'profiel', waarde: { ...nu, ...(profiel ?? {}) } });
    if (reacties) await db.instellingen.put({ sleutel: 'tipReacties', waarde: reacties });
    // Een backup zonder foto laat de huidige foto staan.
    if (foto) await db.instellingen.put({ sleutel: 'profielFoto', waarde: foto });
    if (archief) await db.instellingen.put({ sleutel: 'tipArchief', waarde: archief });
    if (nieuws) await db.instellingen.put({ sleutel: 'nieuwsArchief', waarde: nieuws });
    if (rapporten) await db.instellingen.put({ sleutel: 'leesrapporten', waarde: rapporten });
    // Een oudere backup zonder Bijbelgegevens laat wat je nu hebt staan.
    if (bijbelVoortgang) await db.instellingen.put({ sleutel: 'bijbelVoortgang', waarde: bijbelVoortgang });
    if (bijbelAantekeningen) await db.instellingen.put({ sleutel: 'bijbelAantekeningen', waarde: bijbelAantekeningen });
    if (bijbelStatistiek) await db.instellingen.put({ sleutel: 'bijbelStatistiek', waarde: bijbelStatistiek });
  });
  zetVoorkeuren(inhoud.voorkeuren);
  // Covers opnieuw laten vastleggen: de teruggezette boeken kunnen andere zijn met dezelfde nummers.
  try {
    localStorage.removeItem('coverVastGeprobeerd');
  } catch {
    // Niet erg.
  }
  return boeken.length;
}
