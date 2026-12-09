// Op de achtergrond covers en gegevens ophalen voor geïmporteerde boeken.
// Titel en auteur uit de lijst blijven altijd zoals ze zijn ingevuld.
import { db } from './db.js';
import { vertaalNaarNl, vreemdeTaal, VertaalPauze } from './vertalen.js';
import { zoekBijpassend, zoekCover, zoekWerk, zoekSynopsis, TijdelijkeFout, googleStand, haalPlaatje, googleId, zoekBoeken } from './zoeken.js';
import { kbOpIsbn } from './kb.js';
import { titelKern, eersteAuteur } from './dubbel.js';

// Waar de vertaalteller staat (in de deelbare app: het eigen 'lokaal').
const OPSLAG = () => globalThis.localStorage;

const AANVULLEN = ['isbn', 'werk', 'coverUrl', 'uitgever', 'jaar', 'paginas', 'taal', 'synopsis'];
// Rustig tempo: Google heeft naast een daglimiet ook een limiet per minuut.
const PAUZE = 1500;
// 'Te veel vragen' (429): steeds langer wachten (20 s, 40 s, 80 s, 160 s) en hetzelfde
// boek opnieuw proberen. Een storing (503) of geen verbinding: na 3 seconden nog één
// keer proberen, en anders dit boek voorlopig overslaan; het komt later terug.
const WACHTTIJDEN = [20000, 40000, 80000, 160000];
const MAX_OVERGESLAGEN_OP_RIJ = 8;

// Geeft { uitkomst }, of { overslaan: true }, of null (pauzeren tot de volgende keer).
async function metGeduld(taak, soort, stand) {
  let storingen = 0;
  for (let poging = 0; ; poging += 1) {
    try {
      return { uitkomst: await taak() };
    } catch (fout) {
      stand.laatsteFout = fout.status ?? 0;
      // Daglimiet van Google: vandaag niet meer proberen.
      if (fout.daglimiet || !googleStand().achtergrondMag) {
        stand.googleOp = true;
        return null;
      }
      if (!(fout instanceof TijdelijkeFout)) return null;
      if (fout.status === 429) {
        if (poging >= WACHTTIJDEN.length) return null;
        luisteraar({ soort, ...stand, wacht: WACHTTIJDEN[poging] / 1000 });
        await wacht(WACHTTIJDEN[poging]);
      } else {
        storingen += 1;
        if (storingen > 1) return { overslaan: true };
        await wacht(3000);
      }
    }
  }
}

let bezig = false;
let nogEenRonde = false;

// Verhoogd bij het terugzetten van een backup: lopend werk hoort dan bij een oude lijst en stopt.
let generatie = 0;
export function stopAchtergrond() {
  generatie += 1;
}
let luisteraar = () => {};

export function opVoortgang(functie) {
  luisteraar = functie;
}

const wacht = (ms) => new Promise((klaar) => setTimeout(klaar, ms));

function schud(lijst) {
  for (let i = lijst.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [lijst[i], lijst[j]] = [lijst[j], lijst[i]];
  }
  return lijst;
}

// Werkt de wachtrij af. Komen er tijdens het werk nieuwe boeken bij (bijvoorbeeld via
// 'Zoek opnieuw naar ontbrekende covers'), dan gaat hij daar meteen mee verder.
export async function verrijkAlles() {
  if (bezig) {
    nogEenRonde = true;
    return;
  }
  bezig = true;
  const mijnGeneratie = generatie;
  const geprobeerd = new Set();
  let klaar = 0;
  let totaal = 0;
  let gestopt = false;
  let laatsteFout = 0;
  let overgeslagen = 0;
  let googleOp = false;
  try {
    do {
      nogEenRonde = false;
      const open = schud(await db.boeken.filter((b) => b.verrijkt === false && !geprobeerd.has(b.id)).toArray());
      totaal += open.length;
      for (const boek of open) {
        geprobeerd.add(boek.id);
        if (mijnGeneratie !== generatie) return;
        if (!navigator.onLine) {
          gestopt = true;
          break;
        }
        // Boeken met een cover hebben Google niet nodig. Zonder cover: is het achtergronddeel
        // van de Google-vragen voor vandaag op, dan dit boek morgen.
        const heeftCover = Boolean(boek.cover || boek.coverUrl);
        if (!heeftCover && !googleStand().achtergrondMag) {
          googleOp = true;
          totaal -= 1;
          continue;
        }
        const stand = { klaar, totaal };
        const poging = await metGeduld(() => zoekBijpassend(boek, { heeftCover }), 'covers', stand);
        laatsteFout = stand.laatsteFout;
        if (stand.googleOp) googleOp = true;
        if (!poging || (poging.overslaan && ++overgeslagen >= MAX_OVERGESLAGEN_OP_RIJ)) {
          gestopt = true;
          break;
        }
        if (poging.overslaan) {
          totaal -= 1;
          continue;
        }
        overgeslagen = 0;
        const gevonden = poging.uitkomst;
        const actueel = await db.boeken.get(boek.id);
        if (!actueel || mijnGeneratie !== generatie) continue;
        const aanvulling = {};
        for (const veld of AANVULLEN) {
          if (!actueel[veld] && gevonden?.[veld]) aanvulling[veld] = gevonden[veld];
        }
        let nieuweCover = null;
        if (!actueel.cover && !actueel.coverUrl) {
          nieuweCover = await zoekCover({ ...actueel, ...aanvulling }, { opTitel: false });
        }
        // Geen schrijver bekend? Dan opzoeken (alleen een leeg veld wordt gevuld).
        if (!actueel.auteurs?.length) aanvulling.auteurs = await schrijverVoor({ ...actueel, ...aanvulling }).catch(() => []);
        const isbn = aanvulling.isbn || actueel.isbn;
        if (!actueel.werk && !aanvulling.werk && isbn) aanvulling.werk = (await zoekWerk(isbn)) || '';
        if (mijnGeneratie !== generatie) return;
        // Controle en schrijven in één handeling: alleen velden die nog steeds leeg zijn,
        // en alleen als het nog hetzelfde boek is. Wat intussen zelf is gekozen, blijft staan.
        await db.boeken.where('id').equals(boek.id).modify((b) => {
          if (b.titel !== boek.titel || b.toegevoegdOp !== boek.toegevoegdOp) return;
          for (const veld of AANVULLEN) {
            if (veld !== 'coverUrl' && !b[veld] && aanvulling[veld]) b[veld] = aanvulling[veld];
          }
          if (!b.cover && !b.coverUrl) {
            if (nieuweCover?.cover) b.cover = nieuweCover.cover;
            b.coverUrl = nieuweCover?.coverUrl || aanvulling.coverUrl || '';
          }
          if (!b.werk) b.werk = aanvulling.werk || b.werk || '';
          if (!b.auteurs?.length && aanvulling.auteurs?.length) b.auteurs = aanvulling.auteurs;
          b.verrijkt = true;
        });
        klaar += 1;
        luisteraar({ klaar, totaal });
        await wacht(PAUZE);
      }
    } while (nogEenRonde && !gestopt);
    luisteraar({ klaar, totaal, gestopt: gestopt || klaar < totaal, laatsteFout, googleOp });
  } finally {
    bezig = false;
    // Gestopt voor een teruggezette backup terwijl er al om een nieuwe ronde was gevraagd: nu alsnog.
    if (mijnGeneratie !== generatie && nogEenRonde) {
      nogEenRonde = false;
      setTimeout(verrijkAlles, 0);
    }
  }
  // De synopsis kijkt zelf of er vandaag nog Google-vragen over zijn.
  // Daarna de synopsis bij boeken die er nog geen hebben, en dan de covers als plaatje vastleggen.
  vulSynopsisAan().then(vertaalSynopsissen).finally(legCoversVanzelfVast);
}

// --- Schrijver bij boeken zonder schrijver ---

// Zoekt de schrijver van een boek: eerst op ISBN bij de KB, anders op precies dezelfde titel,
// en dan alleen als alle gevonden uitgaven het over de schrijver eens zijn. Geeft [] als het niet zeker is.
export async function schrijverVoor(boek) {
  if (boek.isbn) {
    const kb = await kbOpIsbn(boek.isbn).catch(() => null);
    if (kb?.auteurs?.length) return kb.auteurs;
  }
  if (!boek.titel) return [];
  const kern = titelKern(String(boek.titel).split(/[:(]/)[0]);
  const gevonden = (await zoekBoeken(boek.titel).catch(() => [])).filter(
    (k) => k.auteurs?.length && titelKern(String(k.titel).split(/[:(]/)[0]) === kern
  );
  const namen = new Set(gevonden.map((k) => eersteAuteur(k).toLowerCase()));
  return namen.size === 1 ? gevonden[0].auteurs : [];
}

export async function aantalZonderSchrijver() {
  return db.boeken.filter((b) => !b.auteurs?.length).count();
}

// Alle boeken zonder schrijver nalopen. Alleen een leeg schrijversveld wordt gevuld; verder blijft
// alles staan. Geeft { gevonden, totaal }.
export async function vulSchrijversAan(bijStap = () => {}) {
  const lijst = await db.boeken.filter((b) => !b.auteurs?.length).toArray();
  let gevonden = 0;
  for (const [i, boek] of lijst.entries()) {
    if (!navigator.onLine) break;
    const auteurs = await schrijverVoor(boek).catch(() => []);
    if (auteurs.length) {
      await db.boeken.where('id').equals(boek.id).modify((b) => {
        if (!b.auteurs?.length) b.auteurs = auteurs;
      });
      gevonden += 1;
    }
    bijStap({ klaar: i + 1, totaal: lijst.length, gevonden });
    await wacht(800);
  }
  return { gevonden, totaal: lijst.length };
}

// --- Synopsis ---

let synopsisBezig = false;

// Nog een synopsis zoeken: nog nooit gezocht, of eerder niets gevonden en nog niet bij de
// oorspronkelijke uitgave of bij Apple Books gekeken.
function synopsisTeZoeken(b) {
  return b.synopsis === undefined || (b.synopsis === '' && (!b.origineelGeprobeerd || !b.appleGeprobeerd));
}

// Boeken zonder synopsis-veld (undefined) krijgen er een, of '' als niemand er een heeft.
// Een synopsis die al bestaat, wordt nooit overschreven.
async function vulSynopsisAan() {
  if (synopsisBezig || bezig) return;
  synopsisBezig = true;
  const mijnGeneratie = generatie;
  try {
    // Elke keer in een andere volgorde, zodat een paar lastige boeken de rest niet ophouden.
    // Boeken met een Google-cover eerst: die kunnen rechtstreeks, ook bij een storing in het zoeken.
    // Ook boeken waar eerder niets gevonden werd, één keer opnieuw: nu met de oorspronkelijke uitgave erbij.
    const zonder = schud(await db.boeken.filter(synopsisTeZoeken).toArray()).sort(
      (a, b) => Boolean(googleId(b.coverUrl)) - Boolean(googleId(a.coverUrl))
    );
    let totaal = zonder.length;
    let overgeslagen = 0;
    let klaar = 0;
    let gestopt = false;
    let laatsteFout = 0;
    let googleOp = false;
    for (const boek of zonder) {
      // Covers gaan voor; die roepen de synopsis daarna vanzelf weer aan.
      if (bezig || mijnGeneratie !== generatie) return;
      if (!navigator.onLine) {
        gestopt = true;
        break;
      }
      if (!googleStand().achtergrondMag) {
        gestopt = true;
        googleOp = true;
        break;
      }
      const stand = { klaar, totaal };
      const poging = await metGeduld(() => zoekSynopsis(boek), 'synopsis', stand);
      laatsteFout = stand.laatsteFout;
      if (stand.googleOp) googleOp = true;
      if (!poging || (poging.overslaan && ++overgeslagen >= MAX_OVERGESLAGEN_OP_RIJ)) {
        gestopt = true;
        break;
      }
      if (poging.overslaan) {
        totaal -= 1;
        continue;
      }
      overgeslagen = 0;
      const synopsis = poging.uitkomst;
      if (mijnGeneratie !== generatie) return;
      await db.boeken.where('id').equals(boek.id).modify((b) => {
        if ((b.synopsis === undefined || b.synopsis === '') && b.titel === boek.titel && b.toegevoegdOp === boek.toegevoegdOp) {
          b.synopsis = synopsis;
          b.origineelGeprobeerd = true;
          b.appleGeprobeerd = true;
        }
      });
      klaar += 1;
      luisteraar({ soort: 'synopsis', klaar, totaal });
      await wacht(PAUZE);
    }
    // Overgeslagen boeken (storing bij Google) komen bij de volgende keer openen terug.
    if (zonder.length) luisteraar({ soort: 'synopsis', klaar, totaal, gestopt: gestopt || klaar < totaal, laatsteFout, googleOp });
  } finally {
    synopsisBezig = false;
  }
}

// Engelse synopsissen vertalen naar het Nederlands (gratis vertaaldienst, met een daglimiet).
// De vertaling vervangt de Engelse tekst; 'synopsisVertaald' onthoudt dat, voor het regeltje
// 'Automatisch vertaald' op de boekpagina. Lukt het vandaag niet meer, dan morgen verder.
let vertalenBezig = false;
export async function vertaalSynopsissen() {
  if (vertalenBezig || !navigator.onLine) return;
  vertalenBezig = true;
  const mijnGeneratie = generatie;
  try {
    const anderstalig = await db.boeken.filter((b) => typeof b.synopsis === 'string' && !b.synopsisVertaald && Boolean(vreemdeTaal(b.synopsis))).toArray();
    for (const boek of anderstalig) {
      if (mijnGeneratie !== generatie) return;
      let nl;
      try {
        nl = await vertaalNaarNl(boek.synopsis, OPSLAG(), fetch, vreemdeTaal(boek.synopsis));
      } catch (fout) {
        if (fout instanceof VertaalPauze) return;
        continue;
      }
      if (!nl) continue;
      await db.boeken.where('id').equals(boek.id).modify((b) => {
        if (b.synopsis === boek.synopsis) {
          b.synopsis = nl;
          b.synopsisVertaald = true;
        }
      });
      luisteraar({ soort: 'vertaald', id: boek.id });
      await wacht(PAUZE);
    }
  } finally {
    vertalenBezig = false;
  }
}

export async function synopsisTelling() {
  const alle = await db.boeken.toArray();
  return { totaal: alle.length, met: alle.filter((b) => b.synopsis).length, open: alle.filter(synopsisTeZoeken).length };
}

// Knop in Instellingen: bij alle boeken zonder synopsis nog eens in alle bronnen zoeken.
// Alleen lege synopsissen; een bestaande tekst wordt nooit overschreven.
export async function zoekSynopsisOpnieuw() {
  const leeg = await db.boeken.filter((b) => b.synopsis === '').primaryKeys();
  await db.boeken.where('id').anyOf(leeg).modify((b) => {
    delete b.origineelGeprobeerd;
    delete b.appleGeprobeerd;
  });
  if (!bezig) vulSynopsisAan().then(vertaalSynopsissen);
  return leeg.length;
}

// Boeken zonder cover opnieuw in de wachtrij zetten (knop in Instellingen).
export async function zonderCoverOpnieuw() {
  const zonder = await db.boeken.filter((b) => !b.cover && !b.coverUrl).primaryKeys();
  await db.boeken.where('id').anyOf(zonder).modify({ verrijkt: false });
  verrijkAlles();
  return zonder.length;
}

export async function coverTelling() {
  const alle = await db.boeken.toArray();
  return { totaal: alle.length, met: alle.filter((b) => b.cover || b.coverUrl).length };
}

export async function aantalTeVerrijken() {
  return db.boeken.filter((b) => b.verrijkt === false).count();
}

// --- Covers vastleggen voor een verhuizing ---

// Hoeveel covers staan als plaatje op de telefoon (en gaan dus mee in de backup),
// hoeveel alleen als internetadres, en hoeveel boeken hebben er geen.
export async function coverStand() {
  const alle = await db.boeken.toArray();
  const plaatje = alle.filter((b) => b.cover instanceof Blob).length;
  const internet = alle.filter((b) => !(b.cover instanceof Blob) && b.coverUrl).length;
  return { totaal: alle.length, plaatje, internet, geen: alle.length - plaatje - internet };
}

// Covers die alleen als adres bestaan, vanzelf als plaatje bewaren: dan zitten ze echt in de
// backup. Google staat dat niet toe; daarvoor zoeken we dezelfde uitgave (zelfde ISBN) bij
// Open Library. Het adres blijft staan, er komt alleen het plaatje bij. Elk boek één keer per
// cover-adres; wat niet lukt, kun je zelf vastleggen via Covers zelf nalopen.
const VASTLEGGEN_GEPROBEERD = 'coverVastGeprobeerd';
let vastleggenBezig = false;

function vastleggenGeprobeerd() {
  try {
    return JSON.parse(localStorage.getItem(VASTLEGGEN_GEPROBEERD) || '{}');
  } catch {
    return {};
  }
}

async function coverAlsPlaatje(boek) {
  let blob = boek.coverUrl.includes('books.google') ? null : await haalPlaatje(boek.coverUrl);
  if (!blob && boek.isbn) blob = await haalPlaatje(`https://covers.openlibrary.org/b/isbn/${boek.isbn}-M.jpg?default=false`);
  return blob;
}

// Zelf een cover van internet gekozen: niet vervangen door het plaatje van Open Library
// (dat kan een andere uitgave zijn).
export function coverZelfGekozen(id, coverUrl) {
  const geprobeerd = vastleggenGeprobeerd();
  geprobeerd[id] = coverUrl;
  try {
    localStorage.setItem(VASTLEGGEN_GEPROBEERD, JSON.stringify(geprobeerd));
  } catch {
    // Niet erg.
  }
}

async function legCoversVanzelfVast() {
  if (vastleggenBezig || bezig || synopsisBezig) return;
  vastleggenBezig = true;
  const mijnGeneratie = generatie;
  try {
    const geprobeerd = vastleggenGeprobeerd();
    const lijst = await db.boeken
      .filter((b) => !(b.cover instanceof Blob) && Boolean(b.coverUrl) && geprobeerd[b.id] !== b.coverUrl)
      .toArray();
    for (const boek of lijst) {
      // Ander werk (covers zoeken, een teruggezette backup) gaat voor; dit komt later terug.
      if (!navigator.onLine || bezig || mijnGeneratie !== generatie) break;
      const blob = await coverAlsPlaatje(boek);
      if (mijnGeneratie !== generatie) break;
      if (blob) {
        await db.boeken.where('id').equals(boek.id).modify((b) => {
          if (b.titel !== boek.titel || b.toegevoegdOp !== boek.toegevoegdOp) return;
          if (!(b.cover instanceof Blob) && b.coverUrl === boek.coverUrl) b.cover = blob;
        });
      }
      geprobeerd[boek.id] = boek.coverUrl;
      try {
        localStorage.setItem(VASTLEGGEN_GEPROBEERD, JSON.stringify(geprobeerd));
      } catch {
        // Niet erg; dan probeert hij dit boek de volgende keer opnieuw.
      }
      await wacht(300);
    }
  } finally {
    vastleggenBezig = false;
  }
}
