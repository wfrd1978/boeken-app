// Deelkaart: een afbeelding van een boek om te delen (WhatsApp, Instagram, LinkedIn).
// Alle kaarten in één stijl, de "zaterdagkrant": licht papier, de naam Uitgelezen bovenaan,
// covers als echte boeken, sterren in goud en een zin in een cursieve letter.
// Alles wordt op de telefoon getekend; er gaat niets naar een dienst.

import { sfeerKleur } from './kleur.js';
import { titelDelen } from './dubbel.js';
import { eersteZin, maandNaam } from './analyse.js';
export { eersteZin, maandNaam };
import { kaal } from './opmaak.js';

export const BREED = 1080;
export const HOOG = 1350;

// Welke zin komt op de kaart? De eerste zin van je recensie, niet te lang.
export function kaartZin(recensie) {
  return eersteZin(recensie, 150);
}

// Het regeltje onderaan: wanneer gelezen, of dat je het nu leest.
export function kaartVoet(boek) {
  if (boek.status === 'Bezig') return 'Nu aan het lezen';
  if (boek.status === 'Wil ik lezen') return 'Op mijn leeslijst';
  const laatste = [...(boek.leesdata ?? [])].sort().at(-1);
  if (boek.status === 'Gelezen' && /^\d{4}-\d{2}/.test(laatste ?? '')) return `Gelezen in ${maandNaam(laatste.slice(0, 7))}`;
  return boek.status === 'Gelezen' ? 'Gelezen' : '';
}

// Tekst in regels knippen die passen, hooguit `max` regels (de laatste met … als het niet past).
export function regels(ctx, tekst, breedte, max) {
  const woorden = String(tekst || '').split(/\s+/).filter(Boolean);
  const uit = [];
  let regel = '';
  for (const w of woorden) {
    const proef = regel ? `${regel} ${w}` : w;
    if (ctx.measureText(proef).width <= breedte || !regel) regel = proef;
    else {
      uit.push(regel);
      regel = w;
    }
  }
  if (regel) uit.push(regel);
  if (uit.length > max) {
    uit.length = max;
    let laatste = uit[max - 1];
    while (laatste && ctx.measureText(`${laatste}…`).width > breedte) laatste = laatste.slice(0, -1);
    uit[max - 1] = `${laatste.trimEnd()}…`;
  }
  return uit;
}

export function afgerond(ctx, x, y, b, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + b, y, x + b, y + h, r);
  ctx.arcTo(x + b, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + b, y, r);
  ctx.closePath();
}

// De sfeerkleur van de cover; lukt dat niet, dan het groen van de app.
export function kleurVan(cover) {
  try {
    const c = document.createElement('canvas');
    c.width = 24;
    c.height = 36;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(cover, 0, 0, 24, 36);
    return sfeerKleur(g.getImageData(0, 0, 24, 36).data);
  } catch {
    return null;
  }
}

// --- De vaste stijl: papier, kop met de naam, voet met de payoff ---

const PAPIER = '#f7f5f0';
const INKT = '#141414';
const GROEN = '#0f6b4a';
const GRIJS = '#5d5d58';
const LIJN = '#d8d4ca';
const GOUD = '#d9a514';
const ZINKLEUR = '#2b2b28';
const LETTER = "'Archivo', -apple-system, system-ui, sans-serif";
const SCHREEF = "Georgia, 'Times New Roman', serif";
const RAND = 80;
export const PAYOFF = 'Het verhaal blijft.';

// De payoff kwam vroeger met 'Uitgelezen · ' ervoor; de naam staat nu bovenaan.
const zonderNaam = (p) => String(p || '').replace(/^Uitgelezen\s*·\s*/, '');

// Letter kiezen. `smal`: de smalle krantenletter (lukt dat niet, dan gewoon breed).
function letter(ctx, gewicht, maat, smal = '') {
  ctx.font = `${gewicht} ${maat}px ${LETTER}`;
  if ('fontStretch' in ctx) {
    try {
      ctx.fontStretch = smal || 'normal';
    } catch {
      /* oudere browser: gewone breedte */
    }
  }
}

// Wacht kort tot de eigen letter (Archivo) klaarstaat, anders tekent het canvas een andere.
export async function letterKlaar() {
  try {
    await Promise.race([document.fonts.load(`900 80px 'Archivo'`), new Promise((k) => setTimeout(k, 1500))]);
  } catch {
    /* geen probleem: dan de letter van het systeem */
  }
}

// Tekst zo groot als past binnen `breedte`, tussen `max` en `min`.
function passend(ctx, tekst, breedte, gewicht, max, min, smal = '') {
  let maat = max;
  for (; maat > min; maat -= 4) {
    letter(ctx, gewicht, maat, smal);
    if (ctx.measureText(tekst).width <= breedte) break;
  }
  letter(ctx, gewicht, maat, smal);
  return maat;
}

// Licht papier met bovenaan UITGELEZEN ('Uit' in groen), rechts het label en een zwarte lijn.
export function papier(ctx, label, breed = BREED, hoog = HOOG) {
  ctx.fillStyle = PAPIER;
  ctx.fillRect(0, 0, breed, hoog);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  letter(ctx, 900, 62, 'extra-condensed');
  ctx.fillStyle = GROEN;
  ctx.fillText('UIT', RAND, 128);
  const w = ctx.measureText('UIT').width;
  ctx.fillStyle = INKT;
  ctx.fillText('GELEZEN', RAND + w, 128);
  if (label) {
    letter(ctx, 600, 28);
    ctx.fillStyle = GRIJS;
    ctx.textAlign = 'right';
    ctx.fillText(label.toUpperCase(), breed - RAND, 124);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = INKT;
  ctx.fillRect(RAND, 150, breed - 2 * RAND, 3);
}

// Onderaan een dunne lijn met één regel, bijvoorbeeld 'Gelezen in november 2026 · payoff'.
export function voet(ctx, delen, breed = BREED, hoog = HOOG) {
  const tekst = delen.filter(Boolean).join('  ·  ');
  ctx.fillStyle = LIJN;
  ctx.fillRect(RAND, hoog - 112, breed - 2 * RAND, 2);
  if (!tekst) return;
  passend(ctx, tekst, breed - 2 * RAND, 500, 28, 20);
  ctx.fillStyle = GRIJS;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(tekst, breed / 2, hoog - 62);
}

// Een cover als echt boek: schaduw eronder en een rug links. Zonder plaatje een nette
// titelcover in het groen van de app (met titel en schrijver als die er zijn).
export function boekObject(ctx, cover, boek, x, y, b, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(20,20,20,0.30)';
  ctx.shadowBlur = b * 0.12;
  ctx.shadowOffsetY = b * 0.06;
  ctx.shadowOffsetX = b * 0.015;
  afgerond(ctx, x, y, b, h, Math.max(3, b * 0.015));
  ctx.fillStyle = '#d9d5cb';
  ctx.fill();
  ctx.restore();
  ctx.save();
  afgerond(ctx, x, y, b, h, Math.max(3, b * 0.015));
  ctx.clip();
  if (cover) {
    const schaal = Math.max(b / cover.naturalWidth, h / cover.naturalHeight);
    const w = cover.naturalWidth * schaal;
    const hh = cover.naturalHeight * schaal;
    ctx.drawImage(cover, x + (b - w) / 2, y + (h - hh) / 2, w, hh);
  } else {
    const vlak = ctx.createLinearGradient(x, y, x + b, y + h);
    vlak.addColorStop(0, '#17805a');
    vlak.addColorStop(1, '#0a4a33');
    ctx.fillStyle = vlak;
    ctx.fillRect(x, y, b, h);
    const titel = titelDelen(boek?.titel ?? '').hoofd;
    if (titel) {
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      const maat = Math.round(b * 0.14);
      letter(ctx, 900, maat, 'extra-condensed');
      const r = regels(ctx, titel.toUpperCase(), b * 0.8, 5);
      let ty = y + h * 0.42 - ((r.length - 1) * maat * 1.02) / 2;
      for (const regel of r) {
        ctx.fillText(regel, x + b / 2, ty);
        ty += maat * 1.02;
      }
      ctx.fillStyle = '#f3cf6e';
      ctx.fillRect(x + b / 2 - b * 0.08, ty - maat * 0.4, b * 0.16, Math.max(2, b * 0.008));
      const schrijver = (boek?.auteurs ?? []).join(' & ');
      if (schrijver) {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        letter(ctx, 500, Math.round(b * 0.06));
        ctx.fillText(regels(ctx, schrijver, b * 0.84, 1)[0], x + b / 2, ty + b * 0.07);
      }
    }
  }
  // De rug: een donkere en een lichte streep links, zoals bij een echt boek.
  const rug = ctx.createLinearGradient(x, 0, x + b * 0.09, 0);
  rug.addColorStop(0, 'rgba(0,0,0,0.32)');
  rug.addColorStop(0.35, 'rgba(255,255,255,0.14)');
  rug.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rug;
  ctx.fillRect(x, y, b * 0.09, h);
  ctx.restore();
}

// Covers als een waaier (gedraaid, licht naar beneden aan de randen), hooguit vijf.
function waaier(ctx, covers, midden, y, cb, breed = BREED) {
  const n = Math.min(5, Math.max(covers.length, 1));
  const ch = cb * 1.5;
  const stap = n > 1 ? Math.min(cb * 0.72, (breed - 2 * RAND - cb) / (n - 1)) : 0;
  const start = midden - ((n - 1) * stap) / 2;
  const graden = n > 1 ? Math.min(5, 16 / (n - 1)) : 0;
  for (let i = 0; i < n; i++) {
    const d = i - (n - 1) / 2;
    ctx.save();
    ctx.translate(start + i * stap, y + ch / 2 + Math.abs(d) * 16);
    ctx.rotate((d * graden * Math.PI) / 180);
    boekObject(ctx, covers[i] ?? null, null, -cb / 2, -ch / 2, cb, ch);
    ctx.restore();
  }
  return y + ch + Math.abs((n - 1) / 2) * 16;
}

// Grote cijfers naast elkaar met een klein label eronder: [[waarde, label], …].
function cijfers(ctx, rij, y, breed = BREED, maat = 120) {
  const kolom = (breed - 2 * RAND) / rij.length;
  rij.forEach(([waarde, label], i) => {
    const mx = RAND + kolom * (i + 0.5);
    ctx.textAlign = 'center';
    ctx.fillStyle = INKT;
    passend(ctx, waarde, kolom - 24, 900, maat, 48, 'extra-condensed');
    ctx.fillText(waarde, mx, y);
    ctx.fillStyle = GRIJS;
    letter(ctx, 600, 26);
    ctx.fillText(label.toUpperCase(), mx, y + 46);
  });
}

// Een zin in de cursieve letter, gecentreerd; stopt boven `tot`.
function zinRegels(ctx, zin, y, tot, max = 3, breed = BREED) {
  if (!zin) return y;
  ctx.font = `italic 400 40px ${SCHREEF}`;
  ctx.fillStyle = ZINKLEUR;
  ctx.textAlign = 'center';
  for (const r of regels(ctx, `“${zin}”`, breed - 2 * RAND - 40, max)) {
    if (y > tot) break;
    ctx.fillText(r, breed / 2, y);
    y += 56;
  }
  return y;
}

const getal = (n) => Number(n).toLocaleString('nl-NL', { maximumFractionDigits: 1 });

function nieuwCanvas(breed = BREED, hoog = HOOG) {
  const c = document.createElement('canvas');
  c.width = breed;
  c.height = hoog;
  return c;
}

// --- Boek ---

function boekLabel(boek) {
  if (boek.status === 'Bezig') return 'Nu aan het lezen';
  if (boek.status === 'Wil ik lezen') return 'Op mijn leeslijst';
  return boek.status === 'Gelezen' ? 'Net uit' : 'Boek';
}

function teken(boek, recensie, cover, payoff = '') {
  const c = nieuwCanvas();
  const ctx = c.getContext('2d');
  papier(ctx, boekLabel(boek));

  const cb = 340;
  const ch = 510;
  const cy = 210;
  boekObject(ctx, cover, boek, (BREED - cb) / 2, cy, cb, ch);

  ctx.textAlign = 'center';
  let y = cy + ch + 92;
  if (boek.status === 'Gelezen' && boek.sterren) {
    ctx.font = `52px ${LETTER}`;
    const ster = 60;
    const begin = BREED / 2 - (5 * ster) / 2 + ster / 2;
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i < boek.sterren ? GOUD : LIJN;
      ctx.fillText('★', begin + i * ster, y);
    }
    y += 86;
  }

  ctx.fillStyle = INKT;
  letter(ctx, 800, 58);
  for (const r of regels(ctx, titelDelen(boek.titel).hoofd, BREED - 2 * RAND - 40, 2)) {
    ctx.fillText(r, BREED / 2, y);
    y += 66;
  }
  const schrijver = (boek.auteurs ?? []).join(' & ');
  if (schrijver) {
    ctx.fillStyle = GRIJS;
    letter(ctx, 500, 34);
    ctx.fillText(regels(ctx, schrijver, BREED - 2 * RAND, 1)[0], BREED / 2, y - 6);
    y += 70;
  }
  zinRegels(ctx, boek.status === 'Gelezen' ? kaartZin(recensie) : '', y, HOOG - 170);
  voet(ctx, [kaartVoet(boek), zonderNaam(payoff)]);
  return c;
}

export const naarBlob = (c) =>
  new Promise((klaar, fout) => {
    try {
      c.toBlob((b) => (b ? klaar(b) : fout(new Error('leeg'))), 'image/jpeg', 0.9);
    } catch (e) {
      fout(e);
    }
  });

// Maakt de kaart als jpg. `cover` is het plaatje dat op de boekpagina staat (of niets).
// Een cover van een andere website mag soms niet in een afbeelding: dan een titelcover.
export async function maakDeelkaart(boek, recensie, cover, payoff = '') {
  await letterKlaar();
  const bruikbaar = cover?.tagName === 'IMG' && cover.naturalWidth > 0 ? cover : null;
  try {
    return await naarBlob(teken(boek, recensie, bruikbaar, payoff));
  } catch {
    return naarBlob(teken(boek, recensie, null, payoff));
  }
}

// --- Aantekening: de passage groot, het boek en de schrijver eronder ---

function tekenCitaat(a, boek, cover, payoff) {
  const c = nieuwCanvas();
  const ctx = c.getContext('2d');
  papier(ctx, 'Aantekening');

  // De tekst: zo groot als past.
  const tekst = kaal(a.tekst).replace(/\s+/g, ' ').trim();
  const ruimte = 480;
  let maat = 60;
  let r = [];
  for (; maat >= 34; maat -= 4) {
    ctx.font = `400 ${maat}px ${SCHREEF}`;
    r = regels(ctx, tekst, BREED - 2 * RAND, 99);
    if (r.length * maat * 1.42 <= ruimte) break;
  }
  ctx.font = `400 ${maat}px ${SCHREEF}`;
  r = regels(ctx, tekst, BREED - 2 * RAND, Math.floor(ruimte / (maat * 1.42)));
  // Het blok tekst in het midden van de ruimte, met een groot groen aanhalingsteken erboven.
  const blok = r.length * maat * 1.42;
  let y = 420 + Math.max(0, (ruimte - blok) / 2) + maat * 0.4;
  ctx.fillStyle = GROEN;
  ctx.font = `700 220px ${SCHREEF}`;
  ctx.textAlign = 'left';
  ctx.fillText('“', RAND - 8, y - 50);
  ctx.font = `400 ${maat}px ${SCHREEF}`;
  ctx.fillStyle = INKT;
  for (const regel of r) {
    ctx.fillText(regel, RAND, y);
    y += maat * 1.42;
  }

  // Onderaan: dunne lijn, cover klein, titel en schrijver.
  const by = HOOG - 360;
  ctx.fillStyle = LIJN;
  ctx.fillRect(RAND, by - 40, BREED - 2 * RAND, 2);
  const cb = 110;
  const ch = 165;
  boekObject(ctx, cover, boek, RAND, by, cb, ch);
  const tx = RAND + cb + 36;
  ctx.textAlign = 'left';
  ctx.fillStyle = INKT;
  letter(ctx, 800, 44);
  let ty = by + 56;
  for (const regel of regels(ctx, titelDelen(boek.titel).hoofd, BREED - tx - RAND, 2)) {
    ctx.fillText(regel, tx, ty);
    ty += 52;
  }
  ctx.fillStyle = GRIJS;
  letter(ctx, 500, 32);
  ctx.fillText([(boek.auteurs ?? []).join(' & '), a.pagina ? `blz. ${a.pagina}` : ''].filter(Boolean).join(' · '), tx, ty + 4);
  voet(ctx, [zonderNaam(payoff)]);
  return c;
}

export async function maakCitaatkaart(a, boek, cover, payoff = '') {
  await letterKlaar();
  return naarBlob(tekenCitaat(a, boek, cover, payoff)).catch(() => naarBlob(tekenCitaat(a, boek, null, payoff)));
}

// --- Leesmaand: de maand groot, een waaier van covers, cijfers en één zin ---

function kopMetJaar(ctx, tekst, y, breed, max) {
  // 'november 2026' → NOVEMBER in zwart, 2026 in groen; '2026' → 20 groen, 26 zwart.
  const m = /^(.*?)(\d{4})$/.exec(tekst.trim());
  const delen = m && m[1].trim() ? [[`${m[1].trim().toUpperCase()} `, INKT], [m[2], GROEN]] : m ? [[m[2].slice(0, 2), GROEN], [m[2].slice(2), INKT]] : [[tekst.toUpperCase(), INKT]];
  const heel = delen.map((d) => d[0]).join('');
  passend(ctx, heel, breed - 2 * RAND, 900, max, 60, 'extra-condensed');
  let x = (breed - ctx.measureText(heel).width) / 2;
  ctx.textAlign = 'left';
  for (const [t, kleur] of delen) {
    ctx.fillStyle = kleur;
    ctx.fillText(t, x, y);
    x += ctx.measureText(t).width;
  }
}

function tekenMaand(r, covers, zin, payoff) {
  const c = nieuwCanvas();
  const ctx = c.getContext('2d');
  papier(ctx, 'Mijn leesmaand');
  kopMetJaar(ctx, maandNaam(r.maand), 310, BREED, 150);
  let y = waaier(ctx, covers, BREED / 2, 380, covers.length > 3 ? 220 : 250);
  y += 120;
  const rij = [[getal(r.aantal), r.aantal === 1 ? 'boek' : 'boeken']];
  if (r.bladzijden) rij.push([getal(r.bladzijden), 'bladzijden']);
  if (r.sterren) rij.push([`${getal(r.sterren)}★`, 'sterren gemiddeld']);
  cijfers(ctx, rij, y);
  zinRegels(ctx, zin, y + 130, HOOG - 170, 2);
  voet(ctx, [zonderNaam(payoff)]);
  return c;
}

export async function maakMaandkaart(r, covers = [], zin = '', payoff = '') {
  await letterKlaar();
  return naarBlob(tekenMaand(r, covers, zin, payoff)).catch(() => naarBlob(tekenMaand(r, [], zin, payoff)));
}

// --- Leesjaar (Wrapped), staand voor een story: het jaar groot, cijfers, covers en je lezerstype ---

export function tekenJaarkaart(slot, covers, overig, breed, hoog) {
  const c = nieuwCanvas(breed, hoog);
  const ctx = c.getContext('2d');
  papier(ctx, 'Mijn leesjaar', breed, hoog);
  kopMetJaar(ctx, String(slot.jaar), 440, breed, 320);
  const rij = [[getal(slot.aantal), slot.aantal === 1 ? 'boek gelezen' : 'boeken gelezen']];
  if (slot.bladzijden) rij.push([getal(slot.bladzijden), 'bladzijden']);
  cijfers(ctx, rij, 620, breed, 130);
  let y = 740;
  if (covers.length) y = waaier(ctx, covers, breed / 2, y + 20, covers.length > 3 ? 240 : 270, breed) + 100;
  else y += 40;
  if (slot.type) {
    ctx.textAlign = 'center';
    ctx.fillStyle = GRIJS;
    letter(ctx, 600, 28);
    ctx.fillText('MIJN LEZERSTYPE', breed / 2, y);
    ctx.fillStyle = INKT;
    passend(ctx, slot.type.naam, breed - 2 * RAND, 900, 92, 48, 'extra-condensed');
    ctx.fillText(slot.type.naam, breed / 2, y + 90);
    y += 160;
  }
  // De rest als een rustig lijstje, zoals een tabel in de krant.
  for (const [label, waarde] of overig) {
    if (y > hoog - 220) break;
    ctx.fillStyle = LIJN;
    ctx.fillRect(RAND, y, breed - 2 * RAND, 2);
    ctx.textAlign = 'left';
    ctx.fillStyle = GRIJS;
    letter(ctx, 600, 26);
    ctx.fillText(label.toUpperCase(), RAND, y + 58);
    const lw = ctx.measureText(label.toUpperCase()).width;
    ctx.textAlign = 'right';
    ctx.fillStyle = INKT;
    letter(ctx, 800, 40);
    ctx.fillText(regels(ctx, waarde, breed - 2 * RAND - lw - 40, 1)[0], breed - RAND, y + 60);
    y += 92;
  }
  voet(ctx, [`Gelezen in ${slot.jaar}`, PAYOFF], breed, hoog);
  return c;
}
