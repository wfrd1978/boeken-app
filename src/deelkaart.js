// Deelkaart: een afbeelding van een boek om te delen (WhatsApp, Instagram, LinkedIn).
// Cover, sterren, titel, schrijver en een zin uit je recensie, op de kleur van de cover.
// Alles wordt op de telefoon getekend; er gaat niets naar een dienst.

import { sfeerKleur } from './kleur.js';
import { titelDelen } from './dubbel.js';
import { eersteZin, maandNaam } from './analyse.js';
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

function teken(boek, recensie, cover, letter, payoff = '') {
  const c = document.createElement('canvas');
  c.width = BREED;
  c.height = HOOG;
  const ctx = c.getContext('2d');
  const letters = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';

  // Achtergrond: een verloop in de kleur van de cover.
  const kleur = cover ? kleurVan(cover) : null;
  const verloop = ctx.createLinearGradient(0, 0, BREED * 0.4, HOOG);
  verloop.addColorStop(0, kleur?.licht ?? '#1d5a45');
  verloop.addColorStop(1, kleur?.donker ?? '#0f3d2e');
  ctx.fillStyle = verloop;
  ctx.fillRect(0, 0, BREED, HOOG);

  // De cover, groot en met schaduw.
  const ch = 600;
  const cb = 400;
  const cx = (BREED - cb) / 2;
  const cy = 110;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  afgerond(ctx, cx, cy, cb, ch, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fill();
  ctx.restore();
  ctx.save();
  afgerond(ctx, cx, cy, cb, ch, 10);
  ctx.clip();
  if (cover && letter === null) {
    // Bijsnijden zoals op het scherm (object-fit: cover).
    const schaal = Math.max(cb / cover.naturalWidth, ch / cover.naturalHeight);
    const w = cover.naturalWidth * schaal;
    const h = cover.naturalHeight * schaal;
    ctx.drawImage(cover, cx + (cb - w) / 2, cy + (ch - h) / 2, w, h);
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(cx, cy, cb, ch);
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 200px ${letters}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((boek.titel || '?').charAt(0), BREED / 2, cy + ch / 2);
  }
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  let y = cy + ch + 100;

  // Sterren.
  if (boek.status === 'Gelezen' && boek.sterren) {
    ctx.font = `56px ${letters}`;
    const ster = 64;
    const begin = BREED / 2 - (5 * ster) / 2 + ster / 2;
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i < boek.sterren ? '#e3b23c' : 'rgba(255,255,255,0.25)';
      ctx.fillText('★', begin + i * ster, y);
    }
    y += 90;
  }

  // Titel en schrijver.
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 60px ${letters}`;
  for (const r of regels(ctx, titelDelen(boek.titel).hoofd, BREED - 160, 2)) {
    ctx.fillText(r, BREED / 2, y);
    y += 70;
  }
  ctx.globalAlpha = 0.8;
  ctx.font = `400 38px ${letters}`;
  ctx.fillText((boek.auteurs ?? []).join(' & '), BREED / 2, y);
  ctx.globalAlpha = 1;
  y += 80;

  // Een zin uit de recensie.
  const zin = boek.status === 'Gelezen' ? kaartZin(recensie) : '';
  if (zin) {
    ctx.font = `italic 400 38px ${letters}`;
    ctx.globalAlpha = 0.92;
    for (const r of regels(ctx, `“${zin}”`, BREED - 200, 3)) {
      if (y > HOOG - (payoff ? 160 : 110)) break;
      ctx.fillText(r, BREED / 2, y);
      y += 52;
    }
    ctx.globalAlpha = 1;
  }

  // Onderaan: wanneer gelezen.
  const voet = kaartVoet(boek);
  if (voet) {
    ctx.globalAlpha = 0.65;
    ctx.font = `600 30px ${letters}`;
    ctx.fillText(voet, BREED / 2, HOOG - (payoff ? 104 : 56));
    ctx.globalAlpha = 1;
  }

  // Nieuw ontwerp: naam en payoff, klein onderaan.
  if (payoff) {
    ctx.globalAlpha = 0.55;
    ctx.font = `600 26px ${letters}`;
    ctx.fillText(payoff, BREED / 2, HOOG - 48);
    ctx.globalAlpha = 1;
  }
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
// Een cover van een andere website mag soms niet in een afbeelding: dan de beginletter.
// `payoff`: een regeltje onderaan (alleen in het nieuwe ontwerp), anders niets.
export async function maakDeelkaart(boek, recensie, cover, payoff = '') {
  const bruikbaar = cover?.tagName === 'IMG' && cover.naturalWidth > 0 ? cover : null;
  try {
    return await naarBlob(teken(boek, recensie, bruikbaar, bruikbaar ? null : 'letter', payoff));
  } catch {
    return naarBlob(teken(boek, recensie, null, 'letter', payoff));
  }
}

// --- Aantekening als kaart: de passage groot, het boek en de schrijver eronder ---

function tekenCitaat(a, boek, cover, payoff) {
  const c = document.createElement('canvas');
  c.width = BREED;
  c.height = HOOG;
  const ctx = c.getContext('2d');
  const letters = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';
  const schreef = "Georgia, 'Times New Roman', serif";
  const kleur = cover ? kleurVan(cover) : null;
  const verloop = ctx.createLinearGradient(0, 0, BREED * 0.4, HOOG);
  verloop.addColorStop(0, kleur?.licht ?? '#1d5a45');
  verloop.addColorStop(1, kleur?.donker ?? '#0b2219');
  ctx.fillStyle = verloop;
  ctx.fillRect(0, 0, BREED, HOOG);

  // Groot gouden aanhalingsteken.
  ctx.fillStyle = 'rgba(243,207,110,0.9)';
  ctx.font = `900 260px ${schreef}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('“', 90, 330);

  // De tekst: zo groot als past.
  const tekst = kaal(a.tekst).replace(/\s+/g, ' ').trim();
  let maat = 64;
  let r = [];
  for (; maat >= 36; maat -= 4) {
    ctx.font = `400 ${maat}px ${schreef}`;
    r = regels(ctx, tekst, BREED - 200, 99);
    if (r.length * maat * 1.42 <= 640) break;
  }
  ctx.font = `400 ${maat}px ${schreef}`;
  r = regels(ctx, tekst, BREED - 200, Math.floor(640 / (maat * 1.42)));
  ctx.fillStyle = '#ffffff';
  let y = 400;
  for (const regel of r) {
    ctx.fillText(regel, 100, y);
    y += maat * 1.42;
  }

  // Onderaan: cover klein, titel en schrijver.
  const by = HOOG - (payoff ? 330 : 280);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(100, by - 50, 120, 4);
  const cb = 120;
  const ch = 180;
  ctx.save();
  afgerond(ctx, 100, by, cb, ch, 6);
  ctx.clip();
  if (cover) {
    const schaal = Math.max(cb / cover.naturalWidth, ch / cover.naturalHeight);
    ctx.drawImage(cover, 100 + (cb - cover.naturalWidth * schaal) / 2, by + (ch - cover.naturalHeight * schaal) / 2, cover.naturalWidth * schaal, cover.naturalHeight * schaal);
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(100, by, cb, ch);
    ctx.fillStyle = '#fff';
    ctx.font = `800 80px ${letters}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((boek.titel || '?').charAt(0), 100 + cb / 2, by + ch / 2);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }
  ctx.restore();
  const tx = 100 + cb + 40;
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 46px ${letters}`;
  let ty = by + 60;
  for (const regel of regels(ctx, titelDelen(boek.titel).hoofd, BREED - tx - 90, 2)) {
    ctx.fillText(regel, tx, ty);
    ty += 54;
  }
  ctx.globalAlpha = 0.8;
  ctx.font = `400 34px ${letters}`;
  ctx.fillText([(boek.auteurs ?? []).join(' & '), a.pagina ? `blz. ${a.pagina}` : ''].filter(Boolean).join(' · '), tx, ty + 6);
  ctx.globalAlpha = 1;
  if (payoff) {
    ctx.globalAlpha = 0.55;
    ctx.font = `600 26px ${letters}`;
    ctx.textAlign = 'center';
    ctx.fillText(payoff, BREED / 2, HOOG - 48);
    ctx.globalAlpha = 1;
  }
  return c;
}

export function maakCitaatkaart(a, boek, cover, payoff = '') {
  return naarBlob(tekenCitaat(a, boek, cover, payoff)).catch(() => naarBlob(tekenCitaat(a, boek, null, payoff)));
}

// --- Je leesmaand als kaart: de covers van die maand en één zin ---
function tekenMaand(r, covers, zin, payoff) {
  const c = document.createElement('canvas');
  c.width = BREED;
  c.height = HOOG;
  const ctx = c.getContext('2d');
  const letters = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';
  const verloop = ctx.createLinearGradient(0, 0, BREED * 0.4, HOOG);
  verloop.addColorStop(0, '#1d5a45');
  verloop.addColorStop(1, '#0b2219');
  ctx.fillStyle = verloop;
  ctx.fillRect(0, 0, BREED, HOOG);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#f3cf6e';
  ctx.font = `800 34px ${letters}`;
  ctx.fillText('MIJN LEESMAAND', BREED / 2, 130);
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 84px ${letters}`;
  ctx.fillText(maandNaam(r.maand), BREED / 2, 230);

  // Covers als een waaier, hooguit vijf.
  const n = Math.min(5, Math.max(covers.length, 1));
  const cb = n > 3 ? 230 : 280;
  const ch = cb * 1.5;
  const stap = n > 1 ? Math.min(cb * 0.78, (BREED - 160 - cb) / (n - 1)) : 0;
  const start = BREED / 2 - ((n - 1) * stap) / 2;
  const cy = 330;
  for (let i = 0; i < n; i++) {
    const cover = covers[i];
    const x = start + i * stap;
    const hoek = ((i - (n - 1) / 2) * 4 * Math.PI) / 180;
    ctx.save();
    ctx.translate(x, cy + ch / 2 + Math.abs(i - (n - 1) / 2) * 14);
    ctx.rotate(hoek);
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 18;
    afgerond(ctx, -cb / 2, -ch / 2, cb, ch, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.clip();
    if (cover) {
      const schaal = Math.max(cb / cover.naturalWidth, ch / cover.naturalHeight);
      ctx.drawImage(cover, -cover.naturalWidth * schaal / 2, -cover.naturalHeight * schaal / 2, cover.naturalWidth * schaal, cover.naturalHeight * schaal);
    }
    ctx.restore();
  }

  let y = cy + ch + 150;
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 54px ${letters}`;
  const delen = [`${r.aantal} ${r.aantal === 1 ? 'boek' : 'boeken'}`];
  if (r.bladzijden) delen.push(`${r.bladzijden.toLocaleString('nl-NL')} blz.`);
  if (r.sterren) delen.push(`${r.sterren.toLocaleString('nl-NL', { maximumFractionDigits: 1 })} ★`);
  ctx.fillText(delen.join('  ·  '), BREED / 2, y);
  y += 90;
  if (zin) {
    ctx.font = `italic 400 40px Georgia, 'Times New Roman', serif`;
    ctx.globalAlpha = 0.92;
    for (const regel of regels(ctx, `“${zin}”`, BREED - 200, 3)) {
      ctx.fillText(regel, BREED / 2, y);
      y += 56;
    }
    ctx.globalAlpha = 1;
  }
  if (payoff) {
    ctx.globalAlpha = 0.55;
    ctx.font = `600 26px ${letters}`;
    ctx.fillText(payoff, BREED / 2, HOOG - 48);
    ctx.globalAlpha = 1;
  }
  return c;
}

export function maakMaandkaart(r, covers = [], zin = '', payoff = '') {
  return naarBlob(tekenMaand(r, covers, zin, payoff)).catch(() => naarBlob(tekenMaand(r, [], zin, payoff)));
}
