import Dexie from 'dexie';
import { leesKoboOpmerking } from './kobo.js';

// Alle boeken staan in IndexedDB op het toestel zelf.
export const db = new Dexie('boeken');

db.version(1).stores({
  boeken: '++id, isbn, titel, toegevoegdOp, status',
});

// Versie 2: een vakje voor persoonlijke gegevens (profiel). De boeken blijven ongewijzigd.
db.version(2).stores({
  boeken: '++id, isbn, titel, toegevoegdOp, status',
  instellingen: 'sleutel',
});

export const STATUSSEN = ['Wil ik lezen', 'Bezig', 'Gelezen', 'Gestopt'];

// Hoe je het boek las. Leeg = nog niet gekozen.
export const LEESVORMEN = { papier: 'Papier', ebook: 'E-book', luisterboek: 'Luisterboek' };

// Een voorstel op basis van de labels: gedownload in Kobo = e-book, papieren boek = papier.
export function leesvormUitLabels(b) {
  if (b.koboGedownload && !b.papierGekocht) return 'ebook';
  if (b.papierGekocht && !b.koboGedownload) return 'papier';
  return '';
}

// Zo heet een status in beeld. In de opslag blijft de oorspronkelijke naam staan,
// zodat bestaande boeken en backups gewoon blijven werken.
const STATUS_IN_BEELD = { Bezig: 'Aan het lezen', Gestopt: 'Niet uitgelezen' };

export function statusNaam(status) {
  return STATUS_IN_BEELD[status] ?? status;
}

// De gekozen indeling. Elk boek heeft er één (of nog geen).
export const CATEGORIEEN = [
  'Thriller & spanning',
  'Oorlog & geschiedenis',
  'Sport',
  'Biografie & levensverhaal',
  'Journalistiek & samenleving',
  'Roman & humor',
  'Geloof & zingeving',
  'Overig',
];

// Vraag de browser om de opslag niet zomaar op te ruimen.
export async function vraagBlijvendeOpslag() {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) {
      await navigator.storage.persist();
    }
  } catch {
    // Niet elke browser ondersteunt dit; de app werkt ook zonder.
  }
}

export function alleBoeken() {
  return db.boeken.orderBy('toegevoegdOp').reverse().toArray();
}

const DATUM = /^\d{4}-\d{2}(-\d{2})?$/;

// '2025-10' of '2025-10-14', en een datum die echt bestaat (geen 31 februari).
export function echteDatum(d) {
  if (typeof d !== 'string' || !DATUM.test(d)) return false;
  const [j, m, dag = '1'] = d.split('-').map(Number);
  const datum = new Date(j, m - 1, dag);
  return datum.getFullYear() === j && datum.getMonth() === m - 1 && datum.getDate() === Number(dag);
}

// Controleert een boek uit een backup en zet het in de vaste vorm. Onbekende velden
// vallen weg, verkeerde soorten gegevens worden leeg. Zonder titel: een fout.
// Aantekeningen bij een boek: mooie passages en wijze lessen, los van de recensie.
// Elk: { id, tekst, pagina (of null), op (datum en tijd) }.
export function nieuwAantekeningId() {
  return `a${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
export function schoneAantekeningen(lijst) {
  if (!Array.isArray(lijst)) return [];
  return lijst
    .filter((a) => a && typeof a.tekst === 'string' && a.tekst.trim())
    .slice(0, 1000)
    .map((a) => ({
      id: typeof a.id === 'string' && /^[\w-]{1,40}$/.test(a.id) ? a.id : nieuwAantekeningId(),
      tekst: a.tekst.trim().slice(0, 5000),
      pagina: Number.isInteger(a.pagina) && a.pagina > 0 && a.pagina < 50000 ? a.pagina : null,
      op: typeof a.op === 'string' && !isNaN(Date.parse(a.op)) ? a.op : new Date().toISOString(),
    }));
}

export function normaliseerBoek(b) {
  if (!b || typeof b !== 'object') throw new Error('Ongeldig boek in de backup.');
  const titel = typeof b.titel === 'string' ? b.titel.trim() : '';
  if (!titel) throw new Error('Er staat een boek zonder titel in de backup.');
  const tekst = (v) => (typeof v === 'string' ? v : '');
  const getal = (v, min, max) => (Number.isInteger(v) && v >= min && v <= max ? v : null);
  return {
    ...(Number.isInteger(b.id) && b.id > 0 ? { id: b.id } : {}),
    titel,
    auteurs: Array.isArray(b.auteurs) ? b.auteurs.filter((a) => typeof a === 'string' && a.trim()) : [],
    isbn: tekst(b.isbn).replace(/[^0-9X]/gi, ''),
    // Alleen een echt Open Library-werk ('/works/OL123W'); al het andere wordt opnieuw opgezocht.
    werk: typeof b.werk === 'string' && /^(\/works\/OL\d+W)?$/.test(b.werk) ? b.werk : undefined,
    cover: b.cover instanceof Blob ? b.cover : null,
    coverUrl: tekst(b.coverUrl),
    uitgever: tekst(b.uitgever),
    jaar: getal(b.jaar, 0, 3000),
    paginas: getal(b.paginas, 1, 50000),
    taal: tekst(b.taal),
    status: STATUSSEN.includes(b.status) ? b.status : 'Wil ik lezen',
    sterren: getal(b.sterren, 1, 5),
    leesdata: Array.isArray(b.leesdata) ? b.leesdata.filter(echteDatum) : [],
    recensie: tekst(b.recensie),
    aantekeningen: schoneAantekeningen(b.aantekeningen),
    opmerking: tekst(b.opmerking),
    koboWacht: b.koboWacht === true,
    koboGedownload: b.koboGedownload === true,
    papierGekocht: b.papierGekocht === true,
    categorie: CATEGORIEEN.includes(b.categorie) ? b.categorie : '',
    leesvorm: Object.hasOwn(LEESVORMEN, b.leesvorm ?? '') ? b.leesvorm : b.leesvorm === undefined ? leesvormUitLabels(b) : '',
    reeks: tekst(b.reeks).trim(),
    reeksDeel: getal(b.reeksDeel, 1, 999),
    reeksTotaal: getal(b.reeksTotaal, 1, 999),
    reeksVolgende: tekst(b.reeksVolgende).trim(),
    reeksZelf: b.reeksZelf === true,
    synopsis: typeof b.synopsis === 'string' ? b.synopsis : undefined,
    synopsisVertaald: b.synopsisVertaald === true || undefined,
    origineelGeprobeerd: b.origineelGeprobeerd === true || undefined,
    toegevoegdOp: typeof b.toegevoegdOp === 'string' && !isNaN(Date.parse(b.toegevoegdOp)) ? b.toegevoegdOp : new Date().toISOString(),
    bron: tekst(b.bron) || 'backup',
    verrijkt: b.verrijkt !== false,
  };
}

// Een compleet boek met alle velden, zodat elk boek dezelfde vorm heeft.
function nieuwBoek(boek, toegevoegdOp = new Date().toISOString()) {
  return {
    titel: boek.titel,
    auteurs: boek.auteurs ?? [],
    isbn: boek.isbn ?? '',
    // Onbekend werk leeg laten (undefined), dan vult de app het later aan.
    werk: boek.werk || undefined,
    cover: boek.cover ?? null,
    coverUrl: boek.coverUrl ?? '',
    uitgever: boek.uitgever ?? '',
    jaar: boek.jaar ?? null,
    paginas: boek.paginas ?? null,
    taal: boek.taal ?? '',
    status: boek.status ?? 'Wil ik lezen',
    sterren: boek.sterren ?? null,
    leesdata: boek.leesdata ?? [],
    recensie: boek.recensie ?? '',
    opmerking: boek.opmerking ?? '',
    // Leeg laten (undefined) als we hem nog niet hebben, dan haalt de app hem later op.
    synopsis: boek.synopsis || undefined,
    koboWacht: boek.koboWacht ?? false,
    koboGedownload: boek.koboGedownload ?? false,
    papierGekocht: boek.papierGekocht ?? false,
    categorie: boek.categorie ?? '',
    leesvorm: Object.hasOwn(LEESVORMEN, boek.leesvorm ?? '') ? boek.leesvorm : leesvormUitLabels(boek),
    reeks: boek.reeks ?? '',
    reeksDeel: boek.reeksDeel ?? null,
    reeksTotaal: boek.reeksTotaal ?? null,
    reeksVolgende: boek.reeksVolgende ?? '',
    // true = zelf ingevuld of weggehaald: dan vult de reekslijst niets meer in.
    reeksZelf: boek.reeksZelf ?? false,
    toegevoegdOp,
    bron: boek.bron ?? 'getypt',
    // false = cover en gegevens moeten nog op de achtergrond worden opgehaald.
    verrijkt: boek.verrijkt ?? true,
  };
}

// Telt wijzigingen sinds de laatste backup (nieuwe boeken, sterren, recensie, status,
// leesdata), zodat de app na een flink aantal om een backup vraagt.
export const WIJZIGINGEN = 'wijzigingenSindsBackup';
// De recensie telt hier niet: die wordt tijdens het typen steeds bewaard. De boekpagina telt
// hem één keer per bezoek (telWijziging).
const TELT_MEE = ['sterren', 'status', 'leesdata', 'leesvorm'];

export function telWijziging(n = 1) {
  try {
    localStorage.setItem(WIJZIGINGEN, String((Number(localStorage.getItem(WIJZIGINGEN)) || 0) + n));
  } catch {
    // Geen opslag: dan alleen de herinnering op tijd.
  }
}

export async function boekToevoegen(boek) {
  const id = await db.boeken.add(nieuwBoek(boek));
  telWijziging();
  return id;
}

// Alle boeken uit een import in één keer: lukt het niet, dan wordt er niets toegevoegd.
// Elk boek krijgt een eigen tijdstip, zodat de volgorde van het bestand bewaard blijft.
export async function boekenImporteren(boeken) {
  const nu = Date.now();
  await db.boeken.bulkAdd(boeken.map((b, i) => nieuwBoek({ ...b, verrijkt: false }, new Date(nu - i).toISOString())));
  telWijziging(boeken.length);
}

// Sterren of categorie aanvullen bij bestaande boeken, allemaal tegelijk: lukt het niet,
// dan verandert er niets. Alleen lege velden worden gevuld, ook als er intussen iets veranderde.
// Hoeveel delen een reeks heeft en wat het volgende deel is, verandert met de tijd:
// die twee mag een nieuwe import bijwerken. Al het andere vult alleen lege velden.
const BIJ_TE_WERKEN = ['reeksTotaal', 'reeksVolgende'];

export function boekenAanvullen(lijst) {
  return db.transaction('rw', db.boeken, () =>
    Promise.all(
      lijst.map(({ id, wijzigingen }) =>
        db.boeken.where('id').equals(id).modify((b) => {
          for (const [veld, waarde] of Object.entries(wijzigingen)) if (!b[veld] || BIJ_TE_WERKEN.includes(veld)) b[veld] = waarde;
        })
      )
    )
  );
}

// Eenmalig: boeken van vóór 'Gelezen als' krijgen het veld, met een voorstel uit de labels.
// Alleen boeken die het veld nog helemaal niet hebben; een keuze blijft altijd staan.
export function vulLeesvormAan() {
  return db.boeken
    .filter((b) => b.leesvorm === undefined)
    .modify((b) => {
      b.leesvorm = leesvormUitLabels(b);
    });
}

// Oudere boeken krijgen op de achtergrond hun Open Library-werk erbij, zodat
// de dubbel-waarschuwing ook vertalingen herkent. Alleen dit ene veld wordt
// toegevoegd; de rest van het boek blijft onaangeroerd.
export async function vulWerkenAan(zoekWerk) {
  // Boeken die nog verrijkt worden, krijgen hun werk daar al.
  const zonder = await db.boeken.filter((b) => b.werk === undefined && b.verrijkt !== false).toArray();
  for (const boek of zonder) {
    if (!navigator.onLine) return;
    const werk = boek.isbn ? await zoekWerk(boek.isbn) : '';
    // null = opzoeken lukte niet (bijvoorbeeld geen internet): later opnieuw.
    if (werk === null) continue;
    // Alleen als het nog hetzelfde boek is (na een teruggezette backup kan een id een ander boek zijn).
    await db.boeken.where('id').equals(boek.id).modify((b) => {
      if (b.werk === undefined && b.titel === boek.titel && b.toegevoegdOp === boek.toegevoegdOp) b.werk = werk;
    });
  }
}

// Boeken die al geïmporteerd waren met "Kobo Plus: ja/nee" in de opmerking krijgen
// het label 'Wacht op Kobo Plus'; die tekst verdwijnt dan uit de opmerking.
export async function zetKoboOm() {
  const kandidaten = await db.boeken.filter((b) => /kobo plus:/i.test(b.opmerking || '')).toArray();
  for (const boek of kandidaten) {
    const kobo = leesKoboOpmerking(boek.opmerking);
    if (kobo) await db.boeken.update(boek.id, kobo);
  }
}

export function haalBoek(id) {
  return db.boeken.get(id);
}

export async function boekBijwerken(id, wijzigingen) {
  // Safari kan een opgeslagen cover soms niet meer lezen nadat het boek opnieuw is weggeschreven
  // met datzelfde plaatje erin (bijvoorbeeld na het geven van sterren). Daarom bij elke wijziging
  // een verse kopie van het plaatje meegeven. Lukt het lezen niet, dan blijft alles zoals het was.
  if (!('cover' in wijzigingen)) {
    const huidig = await db.boeken.get(id);
    if (huidig?.cover instanceof Blob) {
      try {
        const kopie = new Blob([await huidig.cover.arrayBuffer()], { type: huidig.cover.type || 'image/jpeg' });
        wijzigingen = { ...wijzigingen, cover: kopie };
      } catch {
        // Het plaatje is nu al niet te lezen: dan niets aan de cover veranderen.
      }
    }
  }
  const n = await db.boeken.update(id, wijzigingen);
  if (n && Object.keys(wijzigingen).some((v) => TELT_MEE.includes(v))) telWijziging();
  return n;
}

export function boekVerwijderen(id) {
  return db.boeken.delete(id);
}

// Voor 'Ongedaan maken': zet een verwijderd boek precies terug, met hetzelfde id.
export function boekTerugzetten(boek) {
  return db.boeken.put(boek);
}

// --- Leesanalyse: per maand alleen de tekst die Claude schreef (de cijfers rekent de app opnieuw uit) ---

export async function haalLeesRapporten() {
  return (await db.instellingen.get('leesrapporten'))?.waarde ?? {};
}

export async function bewaarLeesRapport(maand, tekst) {
  const rapporten = await haalLeesRapporten();
  rapporten[maand] = { tekst, gemaakt: new Date().toISOString() };
  await db.instellingen.put({ sleutel: 'leesrapporten', waarde: rapporten });
}

// --- Profiel ---

export async function haalProfiel() {
  return (await db.instellingen.get('profiel'))?.waarde ?? { naam: '', overMij: '', lezersprofiel: '' };
}

export async function bewaarProfiel(profiel) {
  await db.instellingen.put({ sleutel: 'profiel', waarde: profiel });
}

// Profielfoto apart bewaard (een plaatje), zodat het profiel zelf gewone tekst blijft.
export async function haalProfielFoto() {
  const foto = (await db.instellingen.get('profielFoto'))?.waarde;
  return foto instanceof Blob ? foto : null;
}

export async function bewaarProfielFoto(foto) {
  if (foto) await db.instellingen.put({ sleutel: 'profielFoto', waarde: foto });
  else await db.instellingen.delete('profielFoto');
}

// Eigen foto's van schrijvers (zelf gekozen als er online geen foto is): per schrijver
// (kale naam) één vierkant plaatje. Gaat mee in de backup.
export async function haalEigenSchrijverFotos() {
  const alle = (await db.instellingen.get('schrijverFotosEigen'))?.waarde;
  return alle && typeof alle === 'object' ? alle : {};
}

export async function bewaarEigenSchrijverFoto(sleutel, foto) {
  const alle = { ...(await haalEigenSchrijverFotos()) };
  if (foto instanceof Blob) alle[sleutel] = foto;
  else delete alle[sleutel];
  await db.instellingen.put({ sleutel: 'schrijverFotosEigen', waarde: alle });
}
