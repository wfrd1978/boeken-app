import { kaal } from './opmaak.js';
// Een boek delen via het deelmenu (WhatsApp, Berichten, LinkedIn, mail).

import { eersteAuteur } from './dubbel.js';
import { koboZoekUrl } from './kobo.js';

export const OPENING = 'Hé, hier een leuke boekentip voor je:';

// Korter maken tot hele zinnen, zodat een lange tekst niet midden in een zin stopt.
function inkorten(tekst, max) {
  const schoon = (tekst || '').replace(/\s+/g, ' ').trim();
  if (schoon.length <= max) return schoon;
  const stuk = schoon.slice(0, max);
  const einde = Math.max(stuk.lastIndexOf('. '), stuk.lastIndexOf('! '), stuk.lastIndexOf('? '));
  return einde > max / 2 ? stuk.slice(0, einde + 1) : `${stuk.trimEnd()}…`;
}

export function bolZoekUrl(boek) {
  const auteur = eersteAuteur(boek);
  const zoek = boek.isbn || `${boek.titel} ${auteur}`.trim();
  return `https://www.bol.com/nl/nl/s/?searchtext=${encodeURIComponent(zoek)}`;
}

// Opening, titel en auteur, categorie en oordeel, je recensie, waar het over gaat en waar je het koopt.
export function deelTekst(boek, recensieMetOpmaak = boek.recensie) {
  const recensie = kaal(recensieMetOpmaak);
  const auteurs = (boek.auteurs ?? []).join(' & ');
  const blokken = [OPENING, auteurs ? `${boek.titel}, van ${auteurs}` : boek.titel];

  const sterren = boek.status === 'Gelezen' && boek.sterren ? '★'.repeat(boek.sterren) + '☆'.repeat(5 - boek.sterren) : '';
  const regel = [boek.categorie, sterren].filter(Boolean).join(' · ');
  if (regel) blokken[1] += `\n${regel}`;
  if (boek.status === 'Bezig') blokken.push('Ik ben het nu zelf aan het lezen.');
  if (boek.status === 'Wil ik lezen') blokken.push('Het staat op mijn leeslijst.');

  const mijn = boek.status === 'Gelezen' ? inkorten(recensie, 600) : '';
  if (mijn) blokken.push(`Wat ik ervan vond:\n"${mijn}"`);
  const synopsis = inkorten(boek.synopsis, 350);
  if (synopsis) blokken.push(`Waar het over gaat:\n${synopsis}`);
  blokken.push(winkels(boek));
  return blokken.join('\n\n');
}

// Het korte bijschrift bij een deelkaart: één zin als tip, en waar je het boek vindt.
export function tipBericht(boek) {
  const auteurs = (boek.auteurs ?? []).join(' & ');
  const t = auteurs ? `${boek.titel} van ${auteurs}` : boek.titel;
  const sterren = boek.sterren ? ` ${'★'.repeat(boek.sterren)}${'☆'.repeat(5 - boek.sterren)}` : '';
  const zin =
    boek.status === 'Bezig'
      ? `Hier een leuke tip, ik lees nu ${t}.`
      : boek.status === 'Gelezen'
        ? `Hier een leuke tip, ik heb net ${t} uitgelezen.${sterren}`
        : boek.status === 'Wil ik lezen'
          ? `Hier een leuke tip, ${t} staat op mijn leeslijst.`
          : `Hier een leuke tip: ${t}.`;
  return `${zin}\n\n${winkels(boek)}`;
}

// Bij een aantekening: waar de passage vandaan komt, en waar je het boek vindt.
export function passageBericht(boek) {
  const auteurs = (boek.auteurs ?? []).join(' & ');
  return `Een mooie passage uit ${auteurs ? `${boek.titel} van ${auteurs}` : boek.titel}.\n\n${winkels(boek)}`;
}

function winkels(boek) {
  return `Kobo: ${koboZoekUrl(boek)}\nBol.com: ${bolZoekUrl(boek)}`;
}

// Een deelkaart delen, met het bijschrift erbij. Sommige apps (zoals WhatsApp) laten de tekst
// bij een foto weg; daarom staat het bijschrift ook op het klembord, om zelf te plakken.
// Geeft 'gedeeld', 'geannuleerd' of 'kan niet'.
export async function deelBeeld(bestand, bijschrift = '') {
  if (!navigator.canShare?.({ files: [bestand] })) return 'kan niet';
  if (bijschrift) await navigator.clipboard?.writeText(bijschrift).catch(() => {});
  const metTekst = bijschrift && navigator.canShare({ text: bijschrift, files: [bestand] });
  try {
    await navigator.share(metTekst ? { text: bijschrift, files: [bestand] } : { files: [bestand] });
    return 'gedeeld';
  } catch (e) {
    if (e.name === 'AbortError') return 'geannuleerd';
    throw e;
  }
}

// Geeft 'gedeeld', 'gekopieerd' of 'geannuleerd'.
// Met een afbeelding erbij (de deelkaart) als het toestel tekst en foto samen kan delen.
export async function deelBoek(tekst, bestand = null) {
  if (navigator.share) {
    try {
      const metFoto = bestand && navigator.canShare?.({ text: tekst, files: [bestand] });
      await navigator.share(metFoto ? { text: tekst, files: [bestand] } : { text: tekst });
      return 'gedeeld';
    } catch (e) {
      if (e.name === 'AbortError') return 'geannuleerd';
    }
  }
  await navigator.clipboard.writeText(tekst);
  return 'gekopieerd';
}

